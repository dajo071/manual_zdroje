#!/usr/bin/env python3
"""Skontroluje všetky externé odkazy (https://…) v obsahu manuálu a zapíše stav do js/content/link-status.js.

Použitie:  python3 tools/check-links.py            (vyžaduje curl a sieťový prístup k odkazovaným serverom)
Stavy:
  ok   – server odpovedal 2xx/3xx
  bot  – server blokuje automatické nástroje (HTTP 401/403/429/503, často Cloudflare); v prehliadači zvyčajne funguje
  net  – server nebol z tohto prostredia dostupný (sieťová politika, DNS, timeout)
  fail – 404/410/5xx alebo iná chyba: odkaz treba opraviť
DOI odkazy (doi.org) sa kontrolujú bez nasledovania presmerovania (302 = DOI existuje).
Návratový kód 1, ak je niektorý odkaz v stave fail.
"""
import json, re, subprocess, sys, datetime
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor

ROOT = Path(__file__).resolve().parent.parent
UA = "Mozilla/5.0 (compatible; manual-zdroje-link-check)"
URL_RE = re.compile(r"https?://(?:[^\s\"'`()<>\]\\]|\([^\s()]*\))+")


def collect():
    urls = set()
    files = list((ROOT / "js").rglob("*.js")) + [ROOT / "index.html", ROOT / "tlac.html"]
    for f in files:
        if f.name == "link-status.js":
            continue
        for m in URL_RE.findall(f.read_text(encoding="utf-8")):
            u = m.rstrip(".,;:")
            if "<DOI>" in u or "127.0.0.1" in u or u.endswith("/") and u.count("/") < 3 and "schema.org" in u:
                continue
            if "www.w3.org" in u or "schema.org" in u or "example" in u or u.endswith("…") or len(u) < 12:
                continue
            urls.add(u)
    return sorted(urls)


def check(u):
    for attempt in range(2):
        res = check_once(u)
        if res[1]["state"] != "net":
            break
    return res


def check_once(u):
    follow = [] if u.startswith("https://doi.org/") else ["-L"]
    cmd = ["curl", "-s", "-o", "/dev/null", "-m", "30", "-A", UA, "-w", "%{http_code}", "-I"] + follow + [u]
    r = subprocess.run(cmd, capture_output=True, text=True)
    code = r.stdout.strip()[-3:] or "000"
    if code in ("405", "403", "400", "000", "501"):
        # niektoré servery nepodporujú HEAD – skús GET
        cmd = ["curl", "-s", "-o", "/dev/null", "-m", "30", "-A", UA, "-w", "%{http_code}"] + follow + [u]
        r = subprocess.run(cmd, capture_output=True, text=True)
        code = r.stdout.strip()[-3:] or "000"
    c = int(code)
    if 200 <= c < 400:
        state = "ok"
    elif c in (401, 403, 429, 503):
        state = "bot"
    elif c == 0:
        state = "net"
    else:
        state = "fail"
    return u, {"state": state, "code": c if c else "bez odpovede"}


def main():
    urls = collect()
    today = datetime.date.today().strftime("%-d. %-m. %Y")
    with ThreadPoolExecutor(6) as ex:
        res = dict(ex.map(check, urls))
    for u in urls:
        res[u]["date"] = today
    for state in ("ok", "bot", "net", "fail"):
        group = [u for u in urls if res[u]["state"] == state]
        print("\n== %s (%d) ==" % (state, len(group)))
        for u in group:
            print("  %s  %s" % (res[u]["code"], u))
    out = "/* Generuje tools/check-links.py. Stav odkazov z poslednej kontroly. */\n(function () { var MZ = (window.MZ = window.MZ || {}); MZ.linkStatus = " + json.dumps(res, ensure_ascii=False, indent=1) + "; })();\n"
    (ROOT / "js/content/link-status.js").write_text(out, encoding="utf-8")
    sys.exit(1 if any(v["state"] == "fail" for v in res.values()) else 0)


if __name__ == "__main__":
    main()
