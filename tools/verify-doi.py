#!/usr/bin/env python3
"""Overí všetky publikácie z js/content/pubs.js voči Crossref REST API.

Porovnáva: názov, autorov (priezviská), rok, časopis, ročník, číslo, strany / číslo článku.
Použitie:   python3 tools/verify-doi.py            (vyžaduje Node.js a prístup na api.crossref.org)
Výstup:     OK / ROZDIEL pre každý záznam; návratový kód 1, ak sa nájde rozdiel.
Dataset Eurostatu (DOI 10.2908/...) nie je v Crossrefe – kontroluje sa rozlíšenie DOI (HTTP 302).
"""
import json, re, subprocess, sys, time, unicodedata, urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


def load_pubs():
    js = (ROOT / "js/content/pubs.js").read_text(encoding="utf-8")
    code = "var window={};" + js + ";console.log(JSON.stringify(window.MZ.pubs))"
    out = subprocess.run(["node", "-e", code], capture_output=True, text=True, check=True).stdout
    return json.loads(out)


def norm(s):
    s = unicodedata.normalize("NFKD", s or "")
    s = "".join(c for c in s if not unicodedata.combining(c)).lower()
    s = re.sub(r"[‐-―−]", "-", s)
    return re.sub(r"[^a-z0-9]+", " ", s).strip()


def crossref(doi):
    url = "https://api.crossref.org/works/" + urllib.parse.quote(doi, safe="/")
    for _ in range(5):
        r = subprocess.run(["curl", "-s", "-m", "30", "-A", "manual-zdroje-verify", url], capture_output=True, text=True)
        try:
            return json.loads(r.stdout)["message"]
        except Exception:
            time.sleep(3)
    return None


def main():
    bad = 0
    for p in load_pubs():
        if p["type"] == "dataset":
            r = subprocess.run(["curl", "-s", "-m", "30", "-o", "/dev/null", "-w", "%{http_code}", "https://doi.org/" + p["doi"]], capture_output=True, text=True)
            ok = r.stdout.strip() in ("301", "302", "303", "200")
            print(("OK      " if ok else "ROZDIEL ") + p["id"] + "  DOI sa rozlišuje: HTTP " + r.stdout.strip())
            bad += 0 if ok else 1
            continue
        m = crossref(p["doi"])
        if not m:
            print("ROZDIEL " + p["id"] + "  DOI nenájdený v Crossrefe: " + p["doi"])
            bad += 1
            continue
        issues = []
        title = " ".join(m.get("title", [""]) + ([m["subtitle"][0]] if m.get("subtitle") else []))
        title = title.replace(" : ", ": ")
        if m.get("subtitle") and norm(title) != norm(p["title"]):
            title = m["title"][0] + ": " + m["subtitle"][0]
        if norm(title) != norm(p["title"]):
            issues.append("názov: Crossref=«%s»" % title)
        fam = [a.get("family") or a.get("name") for a in m.get("author", [])]
        mine = [a.get("f") or a.get("org") for a in p["authors"]]
        if [norm(x) for x in fam] != [norm(x) for x in mine]:
            if not (p["type"] == "report" and norm(fam[0]) == norm(mine[0])):
                issues.append("autori: Crossref=%s" % fam)
        years = set()
        for k in ("published-print", "published-online", "issued", "published"):
            dp = (m.get(k) or {}).get("date-parts")
            if dp and dp[0] and dp[0][0]:
                years.add(dp[0][0])
        if p["year"] not in years:
            issues.append("rok: Crossref=%s" % sorted(years))
        if p["type"] == "article":
            if norm((m.get("container-title") or [""])[0]) != norm(p["journal"]):
                issues.append("časopis: Crossref=«%s»" % (m.get("container-title") or [""])[0])
            for key, mk in (("volume", "volume"), ("issue", "issue")):
                if p.get(key) and str(m.get(mk)) != p[key]:
                    issues.append("%s: Crossref=%s" % (key, m.get(mk)))
            pg = (p.get("pages") or "").replace("–", "-")
            if pg and m.get("page") != pg:
                issues.append("strany: Crossref=%s" % m.get("page"))
            # niektorí vydavatelia (napr. MDPI) vedú číslo článku v poli „page“
            if p.get("article") and p["article"] not in (str(m.get("article-number")), str(m.get("page"))):
                issues.append("číslo článku: Crossref=%s / strany=%s" % (m.get("article-number"), m.get("page")))
        if p["type"] == "report" and norm(m.get("publisher", "")) != norm(p.get("publisher", "")):
            issues.append("vydavateľ: Crossref=%s" % m.get("publisher"))
        if issues:
            bad += 1
            print("ROZDIEL " + p["id"] + "  " + "; ".join(issues))
        else:
            print("OK      " + p["id"] + "  " + p["doi"])
    print("\nHotovo. Rozdielov: %d" % bad)
    sys.exit(1 if bad else 0)


if __name__ == "__main__":
    main()
