/* E2E a jednotkové testy v reálnom prehliadači (Playwright).
   Spustenie:  node tests/e2e.js        (spustí lokálny server na porte 8765 a testuje cez http://127.0.0.1:8765)
   Každý test je nezávislý; na konci sa vypíše súhrn a nenulový návratový kód pri chybe. */
const { chromium } = require("playwright");
const { spawn } = require("child_process");
const path = require("path");
const fs = require("fs");
const assert = require("assert");

const ROOT = path.resolve(__dirname, "..");
const PORT = 8765;
const BASE = `http://127.0.0.1:${PORT}/`;
const results = [];
async function test(name, fn) {
  try { await fn(); results.push([true, name]); console.log("  ✓", name); }
  catch (e) { results.push([false, name, e]); console.log("  ✗", name, "\n     ", String(e.message).split("\n").slice(0, 4).join("\n      ")); }
}

(async () => {
  const server = spawn("python3", ["-m", "http.server", String(PORT), "--bind", "127.0.0.1"], { cwd: ROOT, stdio: "ignore" });
  await new Promise((r) => setTimeout(r, 800));
  const browser = await chromium.launch();
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  await ctx.grantPermissions(["clipboard-read", "clipboard-write"], { origin: BASE.slice(0, -1) });
  const errors = [];
  async function fresh(hash = "#/", opts = {}) {
    const p = await ctx.newPage();
    p.on("pageerror", (e) => errors.push(`[${hash}] ${e.message}`));
    p.on("console", (m) => { if (m.type() === "error") errors.push(`[${hash}] console: ${m.text()}`); });
    p.on("dialog", (d) => d.accept());
    await p.goto(BASE + "index.html" + hash);
    if (opts.clear) { await p.evaluate(() => { localStorage.clear(); }); await p.reload(); }
    await p.waitForSelector("main h1");
    return p;
  }

  console.log("\n== Navigácia a štruktúra ==");
  await test("všetky trasy sa načítajú a majú práve jeden h1", async () => {
    const p = await fresh("#/", { clear: true });
    for (const r of ["#/", "#/uvod", ...Array.from({ length: 10 }, (_, i) => "#/modul/" + (i + 1)), "#/pomocky", "#/slovnik", "#/zdroje"]) {
      await p.evaluate((h) => (location.hash = h), r);
      await p.waitForTimeout(80);
      assert.strictEqual(await p.locator("main h1").count(), 1, "h1 počet na " + r);
    }
    await p.close();
  });
  await test("moduly 1–8 majú všetkých 6 didaktických sekcií v správnom poradí", async () => {
    const p = await fresh("#/", { clear: true });
    const expected = ["Čo sa naučíš?", "Vysvetlenie problematiky", "Praktický príklad", "Na čo si dať pozor?", "Vyskúšaj si to", "Čo si zapamätať?"];
    for (let m = 1; m <= 10; m++) {
      await p.evaluate((h) => (location.hash = h), "#/modul/" + m);
      await p.waitForSelector(".module");
      const heads = await p.$$eval(".module .sec > h2", (els) => els.map((e) => e.textContent.replace(/^\d+/, "").trim()));
      assert.deepStrictEqual(heads, expected, "modul " + m);
    }
    await p.close();
  });
  await test("sidebar odkazy, pager (ďalší/predchádzajúci) a obnovenie stránky zachovajú polohu", async () => {
    const p = await fresh("#/modul/3", { clear: true });
    await p.click(".pager .next"); await p.waitForSelector('.module[data-mod="4"]');
    await p.click(".pager .prev"); await p.waitForSelector('.module[data-mod="3"]');
    await p.click('#side-nav a[data-m="6"]'); await p.waitForSelector('.module[data-mod="6"]');
    await p.reload(); await p.waitForSelector('.module[data-mod="6"]');
    assert.strictEqual(await p.getAttribute('#side-nav a[data-m="6"]', "aria-current"), "page");
    await p.close();
  });
  await test("indikátor postupu: označenie modulu dokončeného prežije obnovenie", async () => {
    const p = await fresh("#/modul/1", { clear: true });
    await p.click('[data-act="mod-done"]');
    assert.match(await p.textContent("#prog-txt"), /^1 \/ 10/);
    await p.reload(); await p.waitForSelector(".module");
    assert.match(await p.textContent("#prog-txt"), /^1 \/ 10/);
    assert.ok(await p.locator('#side-nav a[data-m="1"] .st.done').count());
    await p.close();
  });
  await test("tlačidlá a odkazy majú prístupný názov, interné odkazy vedú na platné trasy, externé majú rel=noopener", async () => {
    const p = await fresh("#/", { clear: true });
    const bad = [];
    for (const r of ["#/", "#/uvod", ...Array.from({ length: 10 }, (_, i) => "#/modul/" + (i + 1)), "#/pomocky", "#/slovnik", "#/zdroje"]) {
      await p.evaluate((h) => (location.hash = h), r);
      await p.waitForTimeout(60);
      const info = await p.evaluate(() => {
        const out = { noname: [], badInternal: [], badExt: [], badScroll: [], dupIds: [] };
        document.querySelectorAll("button, a").forEach((e) => {
          const name = (e.getAttribute("aria-label") || e.textContent || "").trim();
          if (!name) out.noname.push(e.outerHTML.slice(0, 80));
        });
        const routes = /^#(main$|\/($|uvod$|pomocky$|slovnik$|zdroje$|modul\/([1-9]|10)$))/;
        document.querySelectorAll('a[href^="#"]').forEach((a) => { if (!routes.test(a.getAttribute("href"))) out.badInternal.push(a.getAttribute("href")); });
        document.querySelectorAll('a[href^="http"]').forEach((a) => { if (a.target !== "_blank" || !/noopener/.test(a.rel)) out.badExt.push(a.href); });
        document.querySelectorAll("[data-scroll]").forEach((a) => { if (!document.getElementById(a.getAttribute("data-scroll"))) out.badScroll.push(a.getAttribute("data-scroll")); });
        const ids = {}; document.querySelectorAll("[id]").forEach((e) => { ids[e.id] = (ids[e.id] || 0) + 1; });
        Object.keys(ids).forEach((k) => { if (ids[k] > 1) out.dupIds.push(k); });
        return out;
      });
      for (const k of Object.keys(info)) if (info[k].length) bad.push(r + " " + k + ": " + info[k].slice(0, 3).join(" | "));
    }
    assert.strictEqual(bad.length, 0, bad.join("\n"));
    await p.close();
  });
  await test("v obsahu nie sú žiadne chýbajúce bloky, prompty ani nástroje", async () => {
    const p = await fresh("#/", { clear: true });
    for (const r of ["#/", "#/uvod", ...Array.from({ length: 10 }, (_, i) => "#/modul/" + (i + 1)), "#/pomocky", "#/slovnik", "#/zdroje"]) {
      await p.evaluate((h) => (location.hash = h), r);
      await p.waitForTimeout(60);
      const t = await p.textContent("main");
      assert.ok(!/neznámy blok|chýba\]|\[nástroj|\[prompt/.test(t), "chybný blok na " + r);
    }
    await p.close();
  });
  await test("unikátnosť id mini-kvízov, úloh, polí a zoznamov v obsahu", async () => {
    const p = await fresh("#/", { clear: true });
    const dup = await p.evaluate(() => {
      const ids = [];
      (function walk(a) { (a || []).forEach((b) => { if (!b || typeof b !== "object") return; if (b.t === "mq" || b.t === "task" || b.t === "check") ids.push(b.t + ":" + b.id); (b.fields || []).forEach((f) => ids.push("field:" + f.id)); walk(b.blocks); walk(b.selfcheck); (b.cols || []).forEach((c) => walk(c.blocks)); }); })(
        [].concat(...MZ.modules.map((m) => [].concat(m.explain || [], m.example || [], m.watch || [], m.tryit || []))).concat(MZ.introBlocks)
      );
      return { dups: ids.filter((x, i) => ids.indexOf(x) !== i), n: ids.length };
    });
    assert.deepStrictEqual(dup.dups, []);
    assert.ok(dup.n > 30, "málo interaktívnych prvkov: " + dup.n);
    await p.close();
  });

  console.log("\n== Kopírovanie promptov ==");
  await test("každý z 12 promptov sa dá skopírovať jedným klikom (obsah schránky = text promptu)", async () => {
    const p = await fresh("#/modul/4", { clear: true });
    const n = await p.locator(".prompt").count();
    assert.strictEqual(n, 12);
    const byId = await p.evaluate(() => Object.fromEntries(MZ.prompts.map((x) => [x.id, x.text])));
    const ids = await p.$$eval(".prompt", (els) => els.map((e) => e.id.replace("prompt-", "")));
    assert.strictEqual(new Set(ids).size, 12);
    for (let i = 0; i < n; i++) {
      await p.locator(".prompt").nth(i).locator('[data-act="copy"]').click();
      const clip = await p.evaluate(() => navigator.clipboard.readText());
      assert.strictEqual(clip, byId[ids[i]], "prompt " + ids[i]);
    }
    assert.ok(await p.locator("#toast.show").count());
    await p.close();
  });
  await test("tri prompty zo zadania majú presné znenie zo špecifikácie", async () => {
    const p = await fresh("#/", { clear: true });
    const t = await p.evaluate(() => Object.fromEntries(MZ.prompts.slice(0, 3).map((x) => [x.id, x.text])));
    assert.ok(t["p-najdi"].startsWith("Správaj sa ako akademický rešeršér. Hľadám odborné a vedecké publikácie na tému [DOPLŇ TÉMU]."));
    assert.ok(t["p-najdi"].endsWith("Ak nevieš niektorý údaj overiť, výslovne to označ."));
    assert.ok(t["p-vysvetli"].includes("Rozlišuj medzi tým, čo autori skutočne uvádzajú, a tvojou interpretáciou."));
    assert.ok(t["p-doveryhodnost"].includes("Rozdeľ overené údaje, neoverené údaje a potenciálne riziká."));
    await p.close();
  });
  await test("kopírovanie funguje aj bez Clipboard API (záložná metóda)", async () => {
    const p = await fresh("#/modul/3", { clear: true });
    await p.evaluate(() => { Object.defineProperty(navigator, "clipboard", { value: undefined, configurable: true }); document.execCommand = () => { window.__copied = document.activeElement && document.activeElement.value; return true; }; });
    await p.locator(".copybox").first().locator('[data-act="copy"]').click();
    await p.waitForTimeout(200);
    assert.ok((await p.evaluate(() => window.__copied)).includes("artificial intelligence"));
    await p.close();
  });

  console.log("\n== Mini-kvízy a úlohy ==");
  await test("mini-kvíz: správna aj nesprávna odpoveď ukáže vysvetlenie a prežije obnovenie", async () => {
    const p = await fresh("#/modul/1", { clear: true });
    const q = p.locator('[data-mq="m1-q1"]');
    await q.locator(".opt").nth(0).click();
    assert.match(await q.locator(".fb").textContent(), /Nesprávne\. Správna odpoveď je B/);
    assert.ok(await q.locator(".opt.right").count() === 1 && (await q.locator(".opt.wrong").count()) === 1);
    const q2 = p.locator('[data-mq="m1-q2"]'); await q2.locator(".opt").nth(1).click();
    assert.match(await q2.locator(".fb").textContent(), /^Správne/);
    await p.reload(); await p.waitForSelector(".module");
    assert.ok(await p.locator('[data-mq="m1-q1"] .fb.no').count());
    assert.ok(await p.locator('[data-mq="m1-q2"] .fb.ok').count());
    await p.close();
  });
  await test("úlohy: text sa ukladá, označenie „Hotovo“ a checklist prežijú obnovenie", async () => {
    const p = await fresh("#/modul/6", { clear: true });
    await p.fill("#m6-f1", "Cieľom bol prehľad výskumu AI vo vysokom školstve");
    await p.locator('[data-task="m6-t1"] [data-act="task-done"]').check();
    await p.locator('[data-chk="m6-triage"] input').nth(0).check();
    await p.reload(); await p.waitForSelector(".module");
    assert.strictEqual(await p.inputValue("#m6-f1"), "Cieľom bol prehľad výskumu AI vo vysokom školstve");
    assert.ok(await p.locator('[data-task="m6-t1"].is-done').count());
    assert.ok(await p.locator('[data-chk="m6-triage"] input').nth(0).isChecked());
    assert.match(await p.textContent('[data-chk-prog="m6-triage"]'), /^1 \/ 5/);
    await p.close();
  });

  console.log("\n== Generátor reťazca (modul 3) ==");
  await test("ukážka zo zadania vytvorí presne reťazec zo zadania", async () => {
    const p = await fresh("#/modul/3", { clear: true });
    await p.click('[data-act="example"]');
    const gen = await p.textContent(".sb-out");
    assert.strictEqual(gen, '("artificial intelligence" OR "generative AI") AND ("employee training" OR "workplace learning" OR "skills development")');
    await p.click('[data-sys="scopus"]');
    assert.strictEqual(await p.textContent(".sb-out"), 'TITLE-ABS-KEY(("artificial intelligence" OR "generative AI") AND ("employee training" OR "workplace learning" OR "skills development"))');
    await p.click('[data-sys="oa"]');
    assert.strictEqual(await p.textContent(".sb-out"), gen);
    await p.click('[data-sys="gs"]');
    const gs = await p.textContent(".sb-out");
    assert.ok(gs.split("\n").length >= 4 && gs.includes('"artificial intelligence" "employee training"'));
    await p.close();
  });
  await test("generátor: frázy sa doplnia do úvodzoviek, NOT sa zapíše podľa databázy, zlé vstupy dajú upozornenie", async () => {
    const r = await (await fresh("#/", { clear: true })).evaluate(() => {
      const b = MZ.searchBuild({ groups: [{ label: "a", variants: "machine learning, AI" }, { label: "b", variants: "employee training; workplace learning" }, { label: "", variants: "" }], exclude: "robotics" });
      const c = MZ.searchBuild({ groups: [{ label: "a", variants: "“deep learning”, AI" }, { label: "", variants: "" }], exclude: "" });
      return { gen: b.gen, scopus: b.scopus, wos: b.wos, gs: b.gs, curly: c.gen };
    });
    assert.strictEqual(r.gen, '("machine learning" OR AI) AND ("employee training" OR "workplace learning") NOT robotics');
    assert.ok(r.scopus.endsWith('AND NOT TITLE-ABS-KEY(robotics)'));
    assert.ok(r.wos.startsWith("TS=(") && r.wos.includes("NOT robotics"));
    assert.ok(r.gs.includes("-robotics"));
    assert.strictEqual(r.curly, '("deep learning" OR AI)');
  });

  console.log("\n== Kontrola zdroja (modul 5) ==");
  await test("hodnotenie zdroja: DOI = Nie → vysoké riziko; samé Áno → dôveryhodný; málo údajov → neutrálne", async () => {
    const p = await fresh("#/", { clear: true });
    const r = await p.evaluate(() => {
      const all = (v) => Object.fromEntries(MZ.criteria.map((c) => [c.id, v]));
      const good = MZ.credit.score(all("y"));
      const doiNo = MZ.credit.score(Object.assign(all("y"), { doi: "n" }));
      const few = MZ.credit.score({ autor: "y", doi: "y" });
      const mixed = MZ.credit.score(Object.assign(all("y"), { casopis: "p", metodika: "p", citacie: "u", transparentnost: "u", objektivita: "p" }));
      const bad = MZ.credit.score(all("n"));
      const unk = MZ.credit.score(all("u"));
      return { good: good.level, doiNo: doiNo.level, few: few.level, mixed: mixed.level, bad: bad.level, unk: unk.level, n: MZ.criteria.length };
    });
    assert.deepStrictEqual(r, { good: "green", doiNo: "red", few: "grey", mixed: "amber", bad: "red", unk: "amber", n: 10 });
    await p.close();
  });
  await test("interaktívny zoznam: klikanie mení hodnotenie a ukladá sa", async () => {
    const p = await fresh("#/modul/5", { clear: true });
    const w = p.locator('[data-widget="sourceCheck"]');
    await w.locator("#sc-name").fill("Callari & Puppione (2025)");
    for (const c of ["autor", "vydavatel", "casopis", "rok", "doi", "metodika", "citacie", "objektivita", "relevantnost", "transparentnost"]) await w.locator(`[data-c="${c}"] button.y`).click();
    assert.ok(await w.locator(".verdict.green").count());
    await w.locator('[data-c="doi"] button.n').click();
    assert.ok(await w.locator(".verdict.red").count());
    await p.reload(); await p.waitForSelector('[data-widget="sourceCheck"] .verdict');
    assert.ok(await p.locator('[data-widget="sourceCheck"] .verdict.red').count());
    assert.strictEqual(await p.inputValue("#sc-name"), "Callari & Puppione (2025)");
    await p.close();
  });

  console.log("\n== APA 7 (modul 7) ==");
  await test("generátor APA 7 vytvorí presne očakávané záznamy pre overené publikácie", async () => {
    const p = await fresh("#/", { clear: true });
    const got = await p.evaluate(() => Object.fromEntries(MZ.pubs.map((x) => [x.id, MZ.apa.plain(MZ.apa.reference(x))])));
    const exp = {
      gusenbauer2019: "Gusenbauer, M. (2019). Google Scholar to overshadow them all? Comparing the sizes of 12 academic search engines and bibliographic databases. Scientometrics, 118(1), 177–214. https://doi.org/10.1007/s11192-018-2958-5",
      walters2023: "Walters, W. H., & Wilder, E. I. (2023). Fabrication and errors in the bibliographic citations generated by ChatGPT. Scientific Reports, 13(1), Article 14045. https://doi.org/10.1038/s41598-023-41032-5",
      chen2020: "Chen, L., Chen, P., & Lin, Z. (2020). Artificial intelligence in education: A review. IEEE Access, 8, 75264–75278. https://doi.org/10.1109/ACCESS.2020.2988510",
      zawacki2019: "Zawacki-Richter, O., Marín, V. I., Bond, M., & Gouverneur, F. (2019). Systematic review of research on artificial intelligence applications in higher education – where are the educators? International Journal of Educational Technology in Higher Education, 16(1), Article 39. https://doi.org/10.1186/s41239-019-0171-0",
      callari2025: "Callari, T. C., & Puppione, L. (2025). Can generative artificial intelligence productivity tools support workplace learning? A qualitative study on employee perceptions in a multinational corporation. Journal of Workplace Learning, 37(3), 266–283. https://doi.org/10.1108/JWL-11-2024-0258",
      oecd2023: "OECD. (2023). Education at a glance 2023: OECD indicators. OECD Publishing. https://doi.org/10.1787/e13bef63-en",
      eurostat_trng: "Eurostat. (2026). Participation rate in education and training (last 4 weeks) [Data set]. https://doi.org/10.2908/TRNG_LFSE_01",
      grudniewicz2019: "Grudniewicz, A., Moher, D., Cobey, K. D., Bryson, G. L., Cukier, S., Allen, K., Ardern, C., Balcom, L., Barros, T., Berger, M., Ciro, J. B., Cugusi, L., Donaldson, M. R., Egger, M., Graham, I. D., Hodgkinson, M., Khan, K. M., Mabizela, M., Manca, A., . . . Lalu, M. M. (2019). Predatory journals: No definition, no defence. Nature, 576(7786), 210–212. https://doi.org/10.1038/d41586-019-03759-y",
      lancet2010: "The Editors of The Lancet. (2010). Retraction—Ileal-lymphoid-nodular hyperplasia, non-specific colitis, and pervasive developmental disorder in children. The Lancet, 375(9713), 445. https://doi.org/10.1016/S0140-6736(10)60175-4",
      tennant2020: "Tennant, J. P., & Ross-Hellauer, T. (2020). The limitations to our understanding of peer review. Research Integrity and Peer Review, 5(1), Article 6. https://doi.org/10.1186/s41073-020-00092-1",
    };
    for (const k of Object.keys(exp)) assert.strictEqual(got[k], exp[k], k);
    await p.close();
  });
  await test("citácie v texte: 1 autor, 2 autori, 3+ (et al.), inštitúcia, naratívne SK", async () => {
    const p = await fresh("#/", { clear: true });
    const r = await p.evaluate(() => {
      const t = (id, k, l) => MZ.apa.inText(MZ.pub(id).authors, MZ.pub(id).year, k, l || "sk");
      return [t("gusenbauer2019", "paren"), t("walters2023", "paren"), t("walters2023", "narr"), t("zawacki2019", "paren"), t("chen2020", "paren"), t("oecd2023", "paren"), t("eurostat_trng", "paren"), t("walters2023", "narr", "en")];
    });
    assert.deepStrictEqual(r, ["(Gusenbauer, 2019)", "(Walters & Wilder, 2023)", "Walters a Wilder (2023)", "(Zawacki-Richter et al., 2019)", "(Chen et al., 2020)", "(OECD, 2023)", "(Eurostat, 2026)", "Walters and Wilder (2023)"]);
    await p.close();
  });
  await test("statické ukážky v texte modulu 7 zodpovedajú generátoru (žiadny rozdiel medzi obsahom a nástrojom)", async () => {
    const p = await fresh("#/modul/7", { clear: true });
    const html = await p.evaluate(() => { const acc = []; (function w(o) { if (typeof o === "string") acc.push(o); else if (Array.isArray(o)) o.forEach(w); else if (o && typeof o === "object") Object.keys(o).forEach((k) => w(o[k])); })(MZ.modules.find((m) => m.id === 7)); return acc.join("\n"); });
    const plain = await p.evaluate((h) => h.replace(/<[^>]+>/g, "").replace(/&amp;/g, "&"), html);
    for (const id of ["gusenbauer2019", "walters2023", "chen2020", "zawacki2019", "oecd2023", "eurostat_trng", "grudniewicz2019"]) {
      const ref = await p.evaluate((i) => MZ.apa.plain(MZ.apa.reference(MZ.pub(i))), id);
      assert.ok(plain.replace(/\s+/g, " ").includes(ref), "v module 7 chýba/nesedí: " + id);
    }
    await p.close();
  });
  await test("widget generátora citácií: načítanie ukážky, kontrola chýbajúcich údajov a výstup", async () => {
    const p = await fresh("#/modul/7", { clear: true });
    const w = p.locator('[data-widget="citeBuilder"]');
    await w.locator(".cb-preset").selectOption("walters2023");
    assert.ok((await w.locator(".cb-out .apa").first().textContent()).startsWith("Walters, W. H., & Wilder, E. I. (2023)."));
    assert.match(await w.locator(".cb-out").textContent(), /\(Walters & Wilder, 2023\)/);
    await w.locator('[data-k="doi"]').fill("");
    assert.match(await w.locator(".cb-out .callout").textContent(), /Chýba DOI/);
    await w.locator('[data-k="doi"]').fill("https://doi.org/10.1038/s41598-023-41032-5");
    assert.ok((await w.locator(".cb-out .apa").first().textContent()).endsWith("https://doi.org/10.1038/s41598-023-41032-5"));
    await w.locator('[data-k="type"]').selectOption("dataset");
    await w.locator('[data-k="authors"]').fill(""); await w.locator('[data-k="org"]').fill("Eurostat");
    assert.match(await w.locator(".cb-out .apa").first().textContent(), /^Eurostat\. \(2023\)\./);
    await p.close();
  });
  await test("test parafrázy: slovný preklad ⇒ vysoká zhoda, vlastná parafráza ⇒ nízka; chýbajúca citácia a čísla sa hlásia", async () => {
    const p = await fresh("#/", { clear: true });
    const r = await p.evaluate(() => {
      const o = "Within this set of documents, 55% of the GPT-3.5 citations but just 18% of the GPT-4 citations are fabricated.";
      const bad = MZ.analyseParaphrase(o, "In this set of documents, 55% of the GPT-3.5 citations but only 18% of the GPT-4 citations were fabricated.");
      const good = MZ.analyseParaphrase(o, "Walters a Wilder (2023) nechali dva modely napísať literárne prehľady a skontrolovali 636 citácií. Staršiemu patrilo 55 % vymyslených citácií a novšiemu 18 %.");
      return { bad: bad.pct, good: good.pct, goodCite: good.hasCite, badCite: bad.hasCite, extra: good.extra };
    });
    assert.ok(r.bad >= 50, "slabá parafráza: " + r.bad);
    assert.ok(r.good < 15, "dobrá parafráza: " + r.good);
    assert.ok(r.goodCite && !r.badCite);
    assert.ok(r.extra.includes("636"));
    await p.close();
  });

  console.log("\n== Záverečný test (modul 10) ==");
  await test("test má ≥ 15 otázok, každá s vysvetlením a správnou odpoveďou, a všetky požadované typy", async () => {
    const p = await fresh("#/", { clear: true });
    const info = await p.evaluate(() => ({ n: MZ.quiz.length, types: [...new Set(MZ.quiz.map((q) => q.type))].sort(), ok: MZ.quiz.every((q) => q.why && q.opts.length >= 3 && q.correct >= 0 && q.correct < q.opts.length && q.mod >= 1 && q.mod <= 8), counts: MZ.quiz.reduce((a, q) => ((a[q.type] = (a[q.type] || 0) + 1), a), {}) }));
    assert.ok(info.n >= 15 && info.ok);
    assert.deepStrictEqual(info.types, ["ai", "cite", "decide", "mc", "spot"]);
    assert.deepStrictEqual(info.counts, { mc: 6, spot: 4, cite: 3, ai: 3, decide: 2 });
    await p.close();
  });
  await test("test: samé správne odpovede ⇒ 100 %; s chybami ⇒ odporúčanie modulov; výsledok prežije obnovenie; opakovanie", async () => {
    const p = await fresh("#/modul/10", { clear: true });
    const correct = await p.evaluate(() => MZ.quiz.map((q) => q.correct));
    async function run(answers) {
      for (let i = 0; i < answers.length; i++) {
        await p.locator(".qcard .opt").nth(answers[i]).click();
        assert.ok(await p.locator(".qcard .fb").count(), "spätná väzba po otázke " + (i + 1));
        assert.ok(await p.locator(".qcard .opt.right").count() === 1);
        await p.click('[data-a="next"]');
      }
    }
    // 1. beh: 4 zámerné chyby v otázkach modulov 5 a 7
    const wrongIdx = [7, 8, 10, 12];
    const first = correct.map((c, i) => (wrongIdx.includes(i) ? (c + 1) % 3 : c));
    await run(first);
    await p.waitForSelector(".score");
    assert.match(await p.textContent(".score .big"), /^14\/18$/);
    assert.match(await p.textContent(".score"), /78 %/);
    const recs = await p.$$eval(".rec-list li", (l) => l.map((x) => [x.className, x.textContent.slice(0, 12)]));
    assert.ok(recs.some((r) => r[0] === "mid" || r[0] === "low"));
    assert.ok(await p.locator('.rec-list li.mid a[href="#/modul/5"], .rec-list li.low a[href="#/modul/5"]').count(), "odporúčanie modulu 5");
    await p.reload(); await p.waitForSelector(".score");
    assert.match(await p.textContent(".score .big"), /^14\/18$/);
    assert.ok(await p.locator('#side-nav a[data-m="10"] .st.done').count());
    // opakovanie a 100 %
    await p.click('[data-a="again"]'); await p.waitForSelector(".qcard");
    await run(correct);
    await p.waitForSelector(".score");
    assert.match(await p.textContent(".score .big"), /^18\/18$/);
    assert.match(await p.textContent(".score"), /100 %/);
    await p.close();
  });

  console.log("\n== Pracovná plocha (modul 9): ukladanie, export, import ==");
  await test("ukážka naplní všetkých 10 krokov; zoznam literatúry je abecedne a vo forme APA 7", async () => {
    const p = await fresh("#/modul/9", { clear: true });
    await p.click('[data-a="sample"]');
    assert.match(await p.textContent(".ws-pct"), /^10 \/ 10/);
    await p.click('[data-step="10"]');
    const refs = await p.$$eval('[id$="refs"] p', (l) => l.map((x) => x.textContent));
    assert.strictEqual(refs.length, 3);
    assert.ok(refs[0].startsWith("Callari") && refs[1].startsWith("Walters") && refs[2].startsWith("Zawacki"), refs.map((r) => r.slice(0, 8)).join());
    await p.close();
  });
  await test("od nuly: workshop sa dá splniť krok za krokom (min. 3 zdroje, odsek z 2 zdrojov, AI záznam, overenie)", async () => {
    const p = await fresh("#/modul/9", { clear: true });
    const w = p.locator('[data-widget="workshop"]');
    await w.locator('[data-p="question.text"]').fill("Aké riziká prináša AI pri vzdelávaní zamestnancov?");
    await w.locator('[data-step="2"]').click();
    await w.locator('[data-p="keywords.0.concept"]').fill("AI"); await w.locator('[data-p="keywords.0.variants"]').fill('"artificial intelligence", "generative AI"');
    await w.locator('[data-p="keywords.1.concept"]').fill("vzdelávanie"); await w.locator('[data-p="keywords.1.variants"]').fill('"workplace learning", "employee training"');
    await w.locator('[data-step="3"]').click();
    await w.locator('[data-a="gen-chain"]').click();
    assert.match(await w.locator('[data-p="search.string"]').inputValue(), /AND/);
    await w.locator('[data-step="4"]').click();
    const src = [
      ["Gusenbauer, Michael", "2019", "Google Scholar to overshadow them all? Comparing the sizes of 12 academic search engines and bibliographic databases", "Scientometrics", "10.1007/s11192-018-2958-5"],
      ["Tennant, Jonathan P.\nRoss-Hellauer, Tony", "2020", "The limitations to our understanding of peer review", "Research Integrity and Peer Review", "10.1186/s41073-020-00092-1"],
      ["Hendricks, Ginny\nTkaczyk, Dominika\nLin, Jennifer\nFeeney, Patricia", "2020", "Crossref: The sustainable source of community-owned scholarly metadata", "Quantitative Science Studies", "10.1162/qss_a_00022"],
    ];
    for (let i = 0; i < src.length; i++) {
      await w.locator('[data-a="src-add"]').click();
      const d = w.locator("details.acc").nth(i);
      await d.locator(`[data-p="sources.${i}.authors"]`).fill(src[i][0]);
      await d.locator(`[data-p="sources.${i}.year"]`).fill(src[i][1]);
      await d.locator(`[data-p="sources.${i}.title"]`).fill(src[i][2]);
      await d.locator(`[data-p="sources.${i}.journal"]`).fill(src[i][3]);
      await d.locator(`[data-p="sources.${i}.doi"]`).fill(src[i][4]);
    }
    assert.match(await w.locator(".ws-pct").textContent(), /^4 \/ 10/); // 1,2,3,4
    await w.locator('[data-step="5"]').click();
    await w.locator('[data-p="ai.mode"]').selectOption("no");
    await w.locator('[data-p="ai.reason"]').fill("Mám 16 rokov, hľadal som v Google Scholar.");
    await w.locator('[data-step="6"]').click();
    for (let i = 0; i < 3; i++) {
      const d = w.locator(".src-list, .ws-panel").locator("> details.acc, > .src-list > details.acc").nth(i);
      if (!(await d.evaluate((e) => e.open))) await d.locator(":scope > summary").click();
      await d.locator(`[data-p="sources.${i}.exists"]`).selectOption("crossref");
      const d2 = w.locator(".ws-panel > details.acc").nth(i);
      if (!(await d2.evaluate((e) => e.open))) await d2.locator(":scope > summary").click();
      await d2.locator(`[data-pc="sources.${i}.match"]`).check();
      for (const c of ["autor", "vydavatel", "casopis", "rok", "doi", "metodika"]) await d2.locator(`[data-c="${c}"] button.y`).click();
    }
    await w.locator('[data-step="7"]').click();
    for (let i = 0; i < 3; i++) {
      const d = w.locator(".ws-panel > details.acc").nth(i);
      if (!(await d.evaluate((e) => e.open))) await d.locator(":scope > summary").click();
      await d.locator(`[data-p="sources.${i}.rec.metodika"]`).fill("Metodika opísaná v článku");
      await d.locator(`[data-p="sources.${i}.rec.zistenia"]`).fill("Hlavné zistenia");
    }
    await w.locator('[data-step="8"]').click();
    for (let i = 0; i < 2; i++) { await w.locator('[data-a="sel-add"]').click(); await w.locator(`[data-p="selections.${i}.text"]`).fill("Informácia " + (i + 1)); }
    await w.locator('[data-step="9"]').click();
    await w.locator('[data-p="paragraph"]').fill("Google Scholar nie je vhodný ako jediný vyhľadávací systém (Gusenbauer, 2019). Recenzia pritom nie je dokonalá, pretože jej chápanie má medzery (Tennant & Ross-Hellauer, 2020). Z toho vyplýva (vlastný záver), že zdroje treba kombinovať.");
    assert.match(await w.locator(".para-info").textContent(), /Citované zdroje: 2/);
    assert.ok(!/nie sú medzi tvojimi/.test(await w.locator(".para-info").textContent()));
    await w.locator('[data-p="paragraph"]').fill((await w.locator('[data-p="paragraph"]').inputValue()) + " Pozri aj (Neznámy, 2021).");
    assert.match(await w.locator(".para-info").textContent(), /Neznámy, 2021/);
    await w.locator('[data-step="10"]').click();
    assert.match(await w.locator(".ws-pct").textContent(), /^10 \/ 10/, await w.locator(".ws-steps").textContent());
    await p.close();
  });
  await test("export CSV: správne hlavičky, jeden riadok na zdroj, údaje s bodkočiarkou a úvodzovkami sú ošetrené", async () => {
    const p = await fresh("#/modul/9", { clear: true });
    await p.click('[data-a="sample"]');
    const [dl] = await Promise.all([p.waitForEvent("download"), p.click('[data-a="csv"]')]);
    const file = await dl.path();
    const txt = fs.readFileSync(file, "utf8");
    assert.ok(txt.startsWith("﻿"), "BOM");
    const lines = txt.replace("﻿", "").split("\r\n");
    assert.ok(lines[0].startsWith("č.;typ;autori / inštitúcia;rok;názov"));
    assert.strictEqual(lines.length, 4);
    assert.ok(lines[1].includes("10.1108/JWL-11-2024-0258"));
    assert.match(dl.suggestedFilename(), /^zdroje-workshop-.*\.csv$/);
    const edge = await p.evaluate(() => MZ.util.csvCell('a;b "c"\nd'));
    assert.strictEqual(edge, '"a;b ""c""\nd"');
    await p.close();
  });
  await test("export JSON → vymazanie → import obnoví údaje; neplatný súbor sa odmietne", async () => {
    const p = await fresh("#/modul/9", { clear: true });
    await p.click('[data-a="sample"]');
    const [dl] = await Promise.all([p.waitForEvent("download"), p.click('[data-a="json"]')]);
    const json = fs.readFileSync(await dl.path(), "utf8").replace("﻿", "");
    const obj = JSON.parse(json);
    assert.strictEqual(obj.sources.length, 3);
    await p.click('[data-a="reset"]');
    assert.match(await p.textContent(".ws-pct"), /^0 \/ 10/);
    const tmp = path.join(ROOT, "tests", "_tmp-import.json");
    fs.writeFileSync(tmp, json);
    await p.setInputFiles('input[type="file"]', tmp);
    await p.waitForFunction(() => /^10 \/ 10/.test(document.querySelector(".ws-pct").textContent));
    fs.writeFileSync(tmp, '{"neplatne":true}');
    await p.setInputFiles('input[type="file"]', tmp);
    await p.waitForTimeout(300);
    assert.match(await p.textContent("#toast"), /Import zlyhal/);
    assert.match(await p.textContent(".ws-pct"), /^10 \/ 10/);
    fs.unlinkSync(tmp);
    await p.close();
  });
  await test("údaje pracovnej plochy prežijú obnovenie stránky; rešeršný prehľad obsahuje všetky časti", async () => {
    const p = await fresh("#/modul/9", { clear: true });
    await p.click('[data-a="sample"]');
    await p.reload(); await p.waitForSelector('[data-widget="workshop"]');
    assert.match(await p.textContent(".ws-pct"), /^10 \/ 10/);
    await p.click('[data-a="summary"]');
    const s = await p.textContent(".summary-doc");
    for (const part of ["Rešeršný prehľad", "Výskumná otázka", "Kľúčové slová", "Vyhľadávací reťazec", "Zdroje a ich overenie", "Použitie AI", "Záznamy o zdrojoch", "Vybrané informácie", "Vlastný odsek", "Zoznam literatúry"]) assert.ok(s.includes(part), part);
    await p.evaluate(() => { window.__printed = 0; window.print = () => { window.__printed++; }; });
    await p.click('[data-a="print-sum"]'); await p.waitForTimeout(200);
    assert.strictEqual(await p.evaluate(() => window.__printed), 1);
    assert.ok((await p.evaluate(() => document.getElementById("print-root").textContent)).includes("Rešeršný prehľad"));
    await p.close();
  });
  await test("pracovný list modulu: tlačidlo vytvorí klon sekcie s vyplnenými hodnotami", async () => {
    const p = await fresh("#/modul/3", { clear: true });
    await p.fill("#m3-f1", "Moja otázka na tlač");
    await p.evaluate(() => { window.__p = 0; window.print = () => { window.__p++; }; });
    await p.click('[data-act="print-ws"]'); await p.waitForTimeout(200);
    assert.strictEqual(await p.evaluate(() => window.__p), 1);
    const t = await p.evaluate(() => document.getElementById("print-root").textContent);
    assert.ok(t.includes("Moja otázka na tlač") && t.includes("Pracovný list: modul 3"));
    await p.close();
  });

  console.log("\n== Ďalšie nástroje ==");
  await test("výber databázy: každá možnosť odporučí aspoň jeden nástroj a Crossref pri overovaní DOI", async () => {
    const p = await fresh("#/modul/2", { clear: true });
    const w = p.locator('[data-widget="toolPicker"]');
    const n = await w.locator(".pill").count();
    assert.ok(n >= 8);
    for (let i = 0; i < n; i++) { await w.locator(".pill").nth(i).click(); assert.ok(await w.locator(".reclist li").count() >= 1); }
    await w.locator(".pill", { hasText: "Overiť, či citácia alebo DOI existuje" }).click();
    assert.match(await w.locator(".reclist li").first().textContent(), /Crossref/);
    await w.locator('[data-open="crossref"]').first().click();
    assert.ok(await p.evaluate(() => document.getElementById("tool-crossref").open));
    await p.close();
  });
  await test("hlásenie o využití AI: vygeneruje text podľa zadaných údajov a zvládne variant „AI som nepoužil“", async () => {
    const p = await fresh("#/modul/8", { clear: true });
    const w = p.locator('[data-widget="aiDisclosure"]');
    await w.locator('[data-k="project"]').fill("Projekt X");
    await w.locator('select[data-k="tool"]').selectOption("ChatGPT (OpenAI)");
    await w.locator('select[data-k="purpose"]').selectOption("návrh kľúčových slov a synoným");
    await w.locator('[data-k="checked"]').fill("pojmy som otestoval v Google Scholar");
    const t = await w.locator(".ai-out").inputValue();
    assert.ok(t.includes("Projekt X") && t.includes("ChatGPT (OpenAI)") && t.includes("pojmy som otestoval"));
    await w.locator('input[type="checkbox"]').first().check();
    assert.match(await w.locator(".ai-out").inputValue(), /nepoužil\(a\) žiadny nástroj/);
    await p.close();
  });
  await test("šablóna záznamu o článku: ukážka, kopírovanie a ukladanie", async () => {
    const p = await fresh("#/modul/6", { clear: true });
    await p.locator('[data-widget="articleTemplate"] [data-act="sample"]').click();
    await p.locator('[data-widget="articleTemplate"] [data-act="copy"]').click();
    const clip = await p.evaluate(() => navigator.clipboard.readText());
    assert.ok(clip.includes("Walters, W. H.") && clip.includes("636"));
    await p.reload(); await p.waitForSelector('[data-widget="articleTemplate"]');
    assert.ok((await p.inputValue("#tpl-vzorka")).includes("636"));
    await p.close();
  });
  await test("slovník: vyhľadávanie filtruje pojmy", async () => {
    const p = await fresh("#/slovnik", { clear: true });
    const all = await p.locator("#gl-list > div").count();
    await p.fill("#gl-q", "DOI");
    const vis = await p.locator("#gl-list > div:not([hidden])").count();
    assert.ok(vis >= 1 && vis < all);
    await p.close();
  });
  await test("použité zdroje: všetky overené publikácie, odkazy a sekcia „Čo som nevedel overiť“", async () => {
    const p = await fresh("#/zdroje", { clear: true });
    const t = await p.textContent("main");
    assert.ok(t.includes("Čo som nevedel overiť"));
    assert.strictEqual(await p.locator('a[href^="https://doi.org/"]').count(), 13 - 0);
    await p.close();
  });

  console.log("\n== Odolnosť: localStorage blokovaný ==");
  await test("stránka funguje aj bez localStorage (súkromný režim), s upozornením pri pracovnej ploche", async () => {
    const c2 = await browser.newContext();
    await c2.addInitScript(() => { Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } }); });
    const p = await c2.newPage();
    const errs = []; p.on("pageerror", (e) => errs.push(e.message));
    await p.goto(BASE + "index.html#/modul/1"); await p.waitForSelector(".module");
    await p.locator('[data-mq="m1-q1"] .opt').nth(1).click();
    assert.ok(await p.locator('[data-mq="m1-q1"] .fb.ok').count());
    await p.goto(BASE + "index.html#/modul/9"); await p.waitForSelector('[data-widget="workshop"]');
    assert.match(await p.textContent('[data-widget="workshop"]'), /neumožňuje trvalé ukladanie/);
    assert.deepStrictEqual(errs, []);
    await c2.close();
  });

  console.log("\n== Responzivita a prístupnosť ==");
  for (const [w, h, label] of [[390, 800, "mobil 390 px"], [768, 1024, "tablet 768 px"], [1440, 900, "desktop 1440 px"]]) {
    await test(`bez vodorovného posúvania na všetkých stránkach (${label})`, async () => {
      const c = await browser.newContext({ viewport: { width: w, height: h } });
      const p = await c.newPage();
      p.on("dialog", (d) => d.accept());
      await p.goto(BASE + "index.html#/"); await p.waitForSelector("main h1");
      const over = [];
      for (const r of ["#/", "#/uvod", ...Array.from({ length: 10 }, (_, i) => "#/modul/" + (i + 1)), "#/pomocky", "#/slovnik", "#/zdroje"]) {
        await p.evaluate((x) => (location.hash = x), r); await p.waitForTimeout(80);
        const d = await p.evaluate(() => { const els = [...document.querySelectorAll("main *")].filter((e) => e.getBoundingClientRect().right > window.innerWidth + 2 && !e.closest(".tbl-wrap") && !e.closest("pre") && getComputedStyle(e).position !== "fixed"); return { sw: document.documentElement.scrollWidth, iw: window.innerWidth, bad: els.slice(0, 3).map((e) => e.tagName + "." + e.className) }; });
        if (d.sw > d.iw + 1) over.push(`${r}: scrollWidth ${d.sw} > ${d.iw} (${d.bad.join(",")})`);
      }
      assert.deepStrictEqual(over, []);
      await c.close();
    });
  }
  await test("mobilné menu sa otvorí, zavrie klávesom Esc a po výbere modulu", async () => {
    const c = await browser.newContext({ viewport: { width: 390, height: 800 } });
    const p = await c.newPage();
    await p.goto(BASE + "index.html#/"); await p.waitForSelector("main h1");
    assert.ok(!(await p.locator("#side").isVisible()) || (await p.locator("#side").boundingBox()).x < 0);
    await p.click("#menu-btn"); await p.waitForTimeout(350);
    assert.ok((await p.locator("#side").boundingBox()).x >= 0);
    await p.keyboard.press("Escape"); await p.waitForTimeout(350);
    assert.ok((await p.locator("#side").boundingBox()).x < 0);
    await p.click("#menu-btn"); await p.waitForTimeout(350);
    await p.click('#side-nav a[data-m="2"]'); await p.waitForSelector('.module[data-mod="2"]'); await p.waitForTimeout(350);
    assert.ok((await p.locator("#side").boundingBox()).x < 0);
    await c.close();
  });
  await test("klávesnica: skip-link a fokus na h1 po zmene stránky; viditeľný fokus na tlačidlách", async () => {
    const p = await fresh("#/", { clear: true });
    await p.keyboard.press("Tab");
    assert.strictEqual(await p.evaluate(() => document.activeElement.className), "skip");
    await p.keyboard.press("Enter"); await p.waitForTimeout(100);
    assert.strictEqual(await p.evaluate(() => document.activeElement.id), "main");
    assert.strictEqual(await p.evaluate(() => location.hash), "#/", "skip-link nesmie meniť trasu");
    await p.evaluate(() => (location.hash = "#/modul/2")); await p.waitForTimeout(150);
    assert.strictEqual(await p.evaluate(() => document.activeElement.tagName), "H1");
    await p.close();
  });
  await test("kontrast: hlavné texty majú aspoň 4.5:1 (ink na papieri, mute na bielej, biela na navy)", async () => {
    const p = await fresh("#/", { clear: true });
    const r = await p.evaluate(() => {
      const lum = (h) => { const c = h.match(/\w\w/g).map((x) => parseInt(x, 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4))); return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]; };
      const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05); };
      const s = getComputedStyle(document.documentElement);
      const g = (v) => s.getPropertyValue(v).trim().replace("#", "");
      return { ink: cr(g("--ink"), g("--paper")), mute: cr(g("--mute"), g("--surface")), mutePaper: cr(g("--mute"), g("--paper")), navy: cr("FFFFFF", g("--navy")), sig: cr(g("--signal-ink"), g("--surface")), blue: cr(g("--blue"), g("--surface")), ok: cr(g("--ok"), g("--ok-bg")), bad: cr(g("--bad"), g("--bad-bg")), warn: cr(g("--warn"), g("--warn-bg")), info: cr(g("--info"), g("--info-bg")), navyOnSignal: cr(g("--navy"), g("--signal")) };
    });
    for (const k of Object.keys(r)) assert.ok(r[k] >= 4.5, `${k}: ${r[k].toFixed(2)}`);
    await p.close();
  });

  console.log("\n== Tlačiteľná verzia ==");
  await test("tlac.html: všetky moduly, bez textarea, PDF sa vygeneruje a má viac strán", async () => {
    const p = await ctx.newPage();
    const errs = []; p.on("pageerror", (e) => errs.push(e.message));
    await p.goto(BASE + "tlac.html"); await p.waitForSelector(".print-module");
    assert.strictEqual(await p.locator(".print-module").count(), 14);
    assert.strictEqual(await p.locator("#doc textarea").count(), 0);
    const pdf = await p.pdf({ format: "A4", printBackground: true, margin: { top: "16mm", bottom: "16mm", left: "14mm", right: "14mm" } });
    const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) || []).length;
    assert.ok(pages >= 30, "strán v PDF: " + pages);
    assert.deepStrictEqual(errs, []);
    await p.close();
  });

  console.log("\n== Chyby v konzole počas celého testu ==");
  await test("žiadne chyby JavaScriptu ani konzoly", async () => { assert.deepStrictEqual(errors, [], errors.join("\n")); });

  await browser.close();
  server.kill();
  const fail = results.filter((r) => !r[0]);
  console.log(`\nVýsledok: ${results.length - fail.length}/${results.length} testov prešlo.`);
  process.exit(fail.length ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(2); });
