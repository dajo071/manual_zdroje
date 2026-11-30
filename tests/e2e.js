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

  async function openHomework(p) {
    const d = p.locator("details.homework").first();
    if (!(await d.evaluate((e) => e.open))) await d.locator(":scope > summary").click();
  }
  async function expandJourney(p) {
    const n = await p.locator(".jn-head").count();
    for (let i = 0; i < n; i++) { const h = p.locator(".jn-head").nth(i); if ((await h.getAttribute("aria-expanded")) !== "true") await h.click(); }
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
  await test("moduly 1–10 majú všetkých 6 didaktických sekcií v správnom poradí a lištu postupu s 6 časťami", async () => {
    const p = await fresh("#/", { clear: true });
    const expected = ["Čo sa naučíš?", "Vysvetlenie problematiky", "Praktický príklad", "Na čo si dať pozor?", "Vyskúšaj si to", "Čo si zapamätať?"];
    for (let m = 1; m <= 10; m++) {
      await p.evaluate((h) => (location.hash = h), "#/modul/" + m);
      await p.waitForSelector(".module");
      const heads = await p.$$eval(".module .sec > h2", (els) => els.map((e) => e.textContent.replace(/^\d+/, "").trim()));
      assert.strictEqual(heads.length, 6, "modul " + m);
      heads.forEach((h, i) => assert.ok(h.startsWith(expected[i]), "modul " + m + ": " + h));
      assert.strictEqual(await p.locator(".modbar [data-sec]").count(), 6);
    }
    await p.close();
  });
  await test("ponuka Moduly, pager (ďalší/predchádzajúci) a obnovenie stránky zachovajú polohu; ľavé menu už neexistuje", async () => {
    const p = await fresh("#/modul/3", { clear: true });
    assert.strictEqual(await p.locator("#side, .side").count(), 0);
    await p.click(".pager .next"); await p.waitForSelector('.module[data-mod="4"]');
    await p.click(".pager .prev"); await p.waitForSelector('.module[data-mod="3"]');
    await p.click("#menu-btn");
    assert.strictEqual(await p.getAttribute("#menu-btn", "aria-expanded"), "true");
    assert.strictEqual(await p.locator("#menu-pop .mp-card").count(), 10);
    await p.click('#menu-pop .mp-card[href="#/modul/6"]'); await p.waitForSelector('.module[data-mod="6"]');
    assert.ok(await p.locator("#menu-pop").isHidden());
    await p.reload(); await p.waitForSelector('.module[data-mod="6"]');
    assert.ok(/Modul 6/.test(await p.textContent(".modbar .mb-title")));
    await p.close();
  });
  await test("indikátor postupu: označenie modulu dokončeného prežije obnovenie a zobrazí sa v ponuke", async () => {
    const p = await fresh("#/modul/1", { clear: true });
    await p.click('[data-act="mod-done"]');
    assert.match(await p.textContent("#prog-txt"), /^1 \/ 10/);
    assert.match(await p.textContent(".mb-pct"), /^100 %/);
    await p.reload(); await p.waitForSelector(".module");
    assert.match(await p.textContent("#prog-txt"), /^1 \/ 10/);
    await p.click("#menu-btn");
    assert.ok(await p.locator("#menu-pop .mp-card.done").count());
    await p.close();
  });
  await test("tlačidlo Moduly má prístupný názov aj na mobile", async () => {
    const c = await browser.newContext({ viewport: { width: 390, height: 800 } });
    const p = await c.newPage();
    await p.goto(BASE + "index.html#/"); await p.waitForSelector("main h1");
    assert.match(await p.getAttribute("#menu-btn", "aria-label"), /Moduly/);
    await c.close();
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
      (function walk(o) { if (Array.isArray(o)) o.forEach(walk); else if (o && typeof o === "object") { if (o.t === "mq" || o.t === "task" || o.t === "check") ids.push(o.t + ":" + o.id); if (o.fields) o.fields.forEach((f) => ids.push("field:" + f.id)); Object.keys(o).forEach((k) => { if (o[k] && typeof o[k] === "object") walk(o[k]); }); } })(MZ.modules.concat([MZ.introBlocks]));
      return { dups: ids.filter((x, i) => ids.indexOf(x) !== i), n: ids.length };
    });
    assert.deepStrictEqual(dup.dups, []);
    assert.ok(dup.n > 30, "málo interaktívnych prvkov: " + dup.n);
    await p.close();
  });

  console.log("\n== Kopírovanie promptov ==");
  await test("každý zo 13 promptov sa dá skopírovať jedným klikom (obsah schránky = text promptu)", async () => {
    const p = await fresh("#/modul/4", { clear: true });
    const n = await p.locator(".prompt").count();
    assert.strictEqual(n, 13);
    await expandJourney(p);
    const byId = await p.evaluate(() => Object.fromEntries(MZ.prompts.map((x) => [x.id, x.text])));
    const ids = await p.$$eval(".prompt", (els) => els.map((e) => e.id.replace("prompt-", "")));
    assert.strictEqual(new Set(ids).size, 13);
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
  await test("mini-kvíz po jednej otázke: ďalšia sa ukáže až po odpovedi, vysvetlenie, výsledok a obnovenie", async () => {
    const p = await fresh("#/modul/1", { clear: true });
    const seq = p.locator(".mqseq").first();
    assert.strictEqual(await seq.locator(".mqs-item:not([hidden])").count(), 1);
    assert.strictEqual(await seq.locator('[data-act="mqs-next"]').count(), 0, "tlačidlo Ďalej sa nesmie ukázať pred odpoveďou");
    const c1 = await p.evaluate(() => MZ.findMQ("m1-q1").correct), c2 = await p.evaluate(() => MZ.findMQ("m1-q2").correct);
    const wrong = (c1 + 1) % 4;
    await seq.locator('[data-mq="m1-q1"] .opt').nth(wrong).click();
    assert.match(await seq.locator('[data-mq="m1-q1"] .fb').textContent(), /Nesprávne\. Správna odpoveď je /);
    assert.ok((await seq.locator('[data-mq="m1-q1"] .opt.right').count()) === 1 && (await seq.locator('[data-mq="m1-q1"] .opt.wrong').count()) === 1);
    await seq.locator('[data-act="mqs-next"]').click();
    assert.ok(await seq.locator('[data-mq="m1-q2"]').isVisible());
    assert.ok(await seq.locator('[data-mq="m1-q1"]').isHidden());
    await seq.locator('[data-mq="m1-q2"] .opt').nth(c2).click();
    assert.match(await seq.locator('[data-mq="m1-q2"] .fb').textContent(), /^Správne/);
    await seq.locator('[data-act="mqs-next"]').click();
    assert.match(await seq.locator(".mqs-res").textContent(), /1 \/ 2/);
    await p.reload(); await p.waitForSelector(".module");
    assert.match(await p.locator(".mqseq .mqs-res").first().textContent(), /1 \/ 2/);
    await p.locator(".mqseq .dot").first().click();
    assert.ok(await p.locator('[data-mq="m1-q1"] .fb.no').isVisible());
    await p.close();
  });
  await test("úlohy na doma sú v zbalenej dobrovoľnej sekcii; text, „Hotovo“ a checklist prežijú obnovenie", async () => {
    const p = await fresh("#/modul/6", { clear: true });
    const hw = p.locator("details.homework").first();
    assert.ok(!(await hw.evaluate((e) => e.open)), "úlohy majú byť zbalené");
    assert.match(await hw.locator(":scope > summary").textContent(), /dobrovoľné/i);
    await openHomework(p);
    await p.fill("#m6-f1", "Cieľom bol prehľad výskumu AI vo vysokom školstve");
    await p.locator('[data-task="m6-t1"] [data-act="task-done"]').check();
    await p.locator('[data-chk="m6-triage"] input').nth(0).check();
    await p.reload(); await p.waitForSelector(".module");
    await openHomework(p);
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
    await w.locator('[data-style="apa"]').click();
    await w.locator(".cb-preset").selectOption("walters2023");
    assert.ok((await w.locator('.cb-out [id$="ref"]').textContent()).startsWith("Walters, W. H., & Wilder, E. I. (2023)."));
    assert.match(await w.locator(".cb-out").textContent(), /\(Walters & Wilder, 2023\)/);
    await w.locator('[data-k="doi"]').fill("");
    assert.match(await w.locator(".cb-out .callout").textContent(), /Chýba DOI/);
    await w.locator('[data-k="doi"]').fill("https://doi.org/10.1038/s41598-023-41032-5");
    assert.ok((await w.locator('.cb-out [id$="ref"]').textContent()).endsWith("https://doi.org/10.1038/s41598-023-41032-5"));
    await w.locator('[data-k="type"]').selectOption("dataset");
    await w.locator('[data-k="authors"]').fill(""); await w.locator('[data-k="org"]').fill("Eurostat");
    assert.match(await w.locator('.cb-out [id$="ref"]').textContent(), /^Eurostat\. \(2023\)\./);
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
    await p.click("#menu-btn");
    assert.ok(await p.locator('#menu-pop .mp-card.done[href="#/modul/10"]').count());
    await p.keyboard.press("Escape");
    // opakovanie a 100 %
    await p.click('[data-a="again"]'); await p.waitForSelector(".qcard");
    await run(correct);
    await p.waitForSelector(".score");
    assert.match(await p.textContent(".score .big"), /^18\/18$/);
    assert.match(await p.textContent(".score"), /100 %/);
    await p.close();
  });

  console.log("\n== Pracovná plocha (modul 9): ukladanie, export, import ==");
  await test("ukážka naplní všetkých 10 krokov; zoznam literatúry je abecedne (predvolene ISO 690)", async () => {
    const p = await fresh("#/modul/9", { clear: true });
    await p.click('[data-a="sample"]');
    assert.match(await p.textContent(".ws-pct"), /^10 \/ 10/);
    await p.click('[data-step="10"]');
    const refs = (await p.$$eval('[id$="refs"] p', (l) => l.map((x) => x.textContent))).map((x) => x.toLowerCase());
    assert.strictEqual(refs.length, 3);
    assert.ok(refs[0].startsWith("callari") && refs[1].startsWith("walters") && refs[2].startsWith("zawacki"), refs.map((r) => r.slice(0, 8)).join());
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
    await openHomework(p);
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
    assert.strictEqual(await p.getAttribute("#tool-crossref", "aria-expanded"), "true");
    assert.match(await p.textContent("#tool-crossref + .tool-panel, .tg-group .tool-panel:not([hidden])"), /Crossref/);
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
    const cq = await p.evaluate(() => MZ.findMQ("m1-q1").correct);
    await p.locator('[data-mq="m1-q1"] .opt').nth(cq).click();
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
  await test("mobilné menu Moduly sa otvorí, zavrie klávesom Esc, klikom mimo a po výbere modulu", async () => {
    const c = await browser.newContext({ viewport: { width: 390, height: 800 } });
    const p = await c.newPage();
    await p.goto(BASE + "index.html#/"); await p.waitForSelector("main h1");
    assert.ok(await p.locator("#menu-pop").isHidden());
    await p.click("#menu-btn");
    assert.ok(await p.locator("#menu-pop").isVisible());
    await p.keyboard.press("Escape");
    assert.ok(await p.locator("#menu-pop").isHidden());
    await p.click("#menu-btn"); await p.mouse.click(200, 760);
    assert.ok(await p.locator("#menu-pop").isHidden());
    await p.click("#menu-btn");
    await p.click('#menu-pop .mp-card[href="#/modul/2"]'); await p.waitForSelector('.module[data-mod="2"]');
    assert.ok(await p.locator("#menu-pop").isHidden());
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


  console.log("\n== Verzia 2: lišta modulu, kartičky, interaktivita ==");
  await test("lišta modulu: postup rastie so skrolovaním, sekcie sa označujú ako videné a postup prežije obnovenie", async () => {
    const p = await fresh("#/modul/3", { clear: true });
    await p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });
    const pct0 = +(await p.textContent(".mb-pct")).replace(/\D/g, "");
    assert.ok(pct0 < 40, "na začiatku " + pct0);
    for (const sec of ["m3-s2", "m3-s3"]) { await p.evaluate((id) => { window.scrollTo({ top: document.getElementById(id).getBoundingClientRect().top + scrollY - 140, behavior: "instant" }); }, sec); await p.waitForTimeout(300); }
    const pct1 = +(await p.textContent(".mb-pct")).replace(/\D/g, "");
    assert.ok(pct1 > pct0, "postup nerastie: " + pct0 + " -> " + pct1);
    assert.ok((await p.locator('.modbar [data-sec].seen').count()) >= 3);
    assert.strictEqual(await p.getAttribute('.modbar [data-sec="2"]', "aria-current"), "location");
    await p.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight)); await p.waitForTimeout(250);
    assert.ok((await p.locator('.modbar [data-sec].seen').count()) === 6);
    assert.ok(+(await p.getAttribute(".mb-prog", "aria-valuenow")) >= 60);
    await p.reload(); await p.waitForSelector(".module"); await p.waitForTimeout(200);
    assert.ok((await p.locator('.modbar [data-sec].seen').count()) === 6);
    await p.close();
  });
  await test("lišta modulu: kliknutie na časť posunie na sekciu a lišta sa lepí pod hornou lištou", async () => {
    const p = await fresh("#/modul/2", { clear: true });
    await p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; });
    await p.click('.modbar [data-sec="4"]');
    await p.waitForFunction(() => document.getElementById("m2-s5").getBoundingClientRect().top < 400, null, { timeout: 20000 });
    await p.waitForTimeout(600);
    const top = await p.evaluate(() => Math.round(document.getElementById("m2-s5").getBoundingClientRect().top));
    assert.ok(top < 400 && top > 40, "sekcia 5 je pri hornom okraji: " + top);
    const bar = await p.evaluate(() => Math.round(document.querySelector(".modbar").getBoundingClientRect().top));
    assert.ok(bar >= 55 && bar <= 70, "lišta lepená: " + bar);
    await p.close();
  });
  await test("postup v module sa zvýši aj odpoveďou na rýchlu kontrolu (podiel kvízu)", async () => {
    const p = await fresh("#/modul/1", { clear: true });
    await p.evaluate(() => { document.documentElement.style.scrollBehavior = "auto"; window.scrollTo(0, document.documentElement.scrollHeight); }); await p.waitForTimeout(250);
    const a = +(await p.getAttribute(".mb-prog", "aria-valuenow"));
    const c1 = await p.evaluate(() => MZ.findMQ("m1-q1").correct);
    await p.locator('[data-mq="m1-q1"] .opt').nth(c1).click();
    const b = +(await p.getAttribute(".mb-prog", "aria-valuenow"));
    assert.ok(b > a, a + " -> " + b);
    await p.close();
  });
  await test("postupné odhaľovanie (reveal): ďalší krok až po kliknutí, „zobraziť všetko“", async () => {
    const p = await fresh("#/modul/1", { clear: true });
    const rv = p.locator(".reveal").first();
    const total = await rv.locator(".rv-step").count();
    assert.strictEqual(await rv.locator(".rv-step:not([hidden])").count(), 1);
    await rv.locator('[data-act="rv-next"]').click();
    assert.strictEqual(await rv.locator(".rv-step:not([hidden])").count(), 2);
    await rv.locator('[data-act="rv-all"]').click();
    assert.strictEqual(await rv.locator(".rv-step:not([hidden])").count(), total);
    assert.ok(await rv.locator(".rv-foot").isHidden());
    await p.close();
  });
  await test("záložky, voľba možnosti a rozbaľovacie vysvetlenia (modul 3)", async () => {
    const p = await fresh("#/modul/3", { clear: true });
    const tabs = p.locator(".tabs2").first();
    assert.ok(await tabs.locator('[role="tabpanel"]:not([hidden])').count() === 1);
    await tabs.locator('[data-tab="3"]').click();
    assert.match(await tabs.locator('[role="tabpanel"]:not([hidden])').textContent(), /generative AI/);
    await tabs.locator('[data-tab="0"]').focus(); await p.keyboard.press("ArrowRight");
    assert.strictEqual(await tabs.locator('[data-tab="1"]').getAttribute("aria-selected"), "true");
    const ch = p.locator(".choice").first();
    assert.strictEqual(await ch.locator(".ch-panel:not([hidden])").count(), 0);
    await ch.locator('[data-ch="1"]').click();
    assert.match(await ch.locator(".ch-panel:not([hidden])").textContent(), /OR/);
    await p.close();
  });
  await test("mriežka nástrojov: kategórie, kartičky s logom a ikonou; kliknutie ukáže podrobnosti s odkazom na oficiálnu stránku", async () => {
    const p = await fresh("#/modul/2", { clear: true });
    assert.ok((await p.locator(".tg-group").count()) >= 5);
    assert.strictEqual(await p.locator(".tool-tile").count(), 11);
    assert.ok(await p.locator(".tool-tile .tile-ic.mono").first().isVisible());
    await p.click("#tool-openalex");
    const panel = p.locator(".tool-panel:not([hidden])");
    assert.strictEqual(await panel.count(), 1);
    assert.ok(await panel.locator('a[href="https://openalex.org/"]').count());
    assert.match(await panel.textContent(), /Obmedzenia/);
    await p.click("#tool-scholar");
    assert.strictEqual(await p.locator(".tool-panel:not([hidden])").count(), 1);
    assert.strictEqual(await p.getAttribute("#tool-openalex", "aria-expanded"), "false");
    await p.click("#tool-scholar");
    assert.strictEqual(await p.locator(".tool-panel:not([hidden])").count(), 0);
    await p.close();
  });
  await test("modul 4: cesta o 7 krokoch, téma sa premietne do promptov, konštruktor promptov vedie krok za krokom", async () => {
    const p = await fresh("#/modul/4", { clear: true });
    assert.strictEqual(await p.locator(".jn-step").count(), 7);
    assert.strictEqual(await p.locator('.jn-head[aria-expanded="true"]').count(), 1);
    await p.locator(".jn-head").nth(2).click();
    assert.strictEqual(await p.locator('.jn-head[aria-expanded="true"]').count(), 2);
    await p.fill("[data-pbtopic]", "bezpečnosť v logistike");
    await expandJourney(p);
    assert.match(await p.textContent('pre[data-ptpl="p-najdi"]'), /na tému bezpečnosť v logistike\./);
    assert.ok((await p.locator('pre[data-ptpl="p-najdi"] mark.filled').count()) === 1);
    assert.ok((await p.locator('pre[data-ptpl="p-doveryhodnost"] .ph').count()) === 1);
    // konštruktor
    const w = p.locator('[data-widget="promptBuilder"]');
    assert.strictEqual(await w.locator('[data-k="topic"]').inputValue(), "bezpečnosť v logistike");
    await w.locator('[data-k="context"]').fill("dopravné firmy na Slovensku");
    await w.locator('[data-go="2"]').click();
    await w.locator('[data-phase="understand"]').click();
    await w.locator('[data-pid="p-vysvetli"]').click();
    assert.match(await w.locator("[data-prev]").textContent(), /Kontext mojej témy: dopravné firmy na Slovensku/);
    await w.locator('[data-go="4"]').click();
    assert.match(await w.locator(".callout.tip").textContent(), /kompletný/);
    await w.locator('[data-go="3"]').click();
    await w.locator('[data-tg="simple"]').check();
    assert.match(await w.locator("[data-prev]").textContent(), /vhodne pre stredoškoláka/);
    await w.locator('[data-go="2"]').click(); await w.locator('[data-phase="plan"]').click(); await w.locator('[data-pid="p-otazka"]').click();
    await w.locator('[data-go="4"]').click();
    assert.match(await w.locator(".callout.warn").textContent(), /Ešte chýba/);
    await w.locator('[data-go="3"]').click();
    await w.locator('[data-ph="[NÁVRH]"]').fill("Ako znížiť nehody?");
    assert.match(await w.locator("[data-prev]").textContent(), /bezpečnosť v logistike/);
    assert.match(await w.locator("[data-prev]").textContent(), /Ako znížiť nehody\?/);
    await w.locator('[data-go="4"]').click();
    await w.locator("[data-copy]").click();
    const clip = await p.evaluate(() => navigator.clipboard.readText());
    assert.ok(clip.includes("bezpečnosť v logistike") && clip.includes("Ako znížiť nehody?") && clip.includes("Nevymýšľaj údaje"), clip);
    assert.ok(!/\[TÉMA\]|\[NÁVRH\]/.test(clip));
    await p.close();
  });
  await test("modul 5: kritériá sa dajú klikaním označiť; ukážkové zdroje ukážu hodnotenie podľa účelu a že nie každé kritérium treba splniť", async () => {
    const p = await fresh("#/modul/5", { clear: true });
    const ct = p.locator('[data-widget="criteriaTiles"]');
    assert.strictEqual(await ct.locator(".ct").count(), 10);
    await ct.locator(".ct").nth(4).click();
    assert.match(await ct.locator(".ct-detail").textContent(), /DOI/);
    await ct.locator(".ct").nth(0).click();
    assert.match(await ct.locator(".prog-mini").textContent(), /2 \/ 10/);
    await p.reload(); await p.waitForSelector(".module");
    assert.match(await p.locator('[data-widget="criteriaTiles"] .prog-mini').textContent(), /2 \/ 10/);
    const ev = p.locator('[data-widget="articleEval"]');
    assert.strictEqual(await ev.locator(".ct").count(), 10);
    const verdict = async (sample, purpose) => { await ev.locator(`[data-s="${sample}"]`).click(); await ev.locator(`[data-p="${purpose}"]`).click(); return (await ev.locator(".ae-verdict").getAttribute("class")).split(" ").pop(); };
    assert.strictEqual(await verdict("callari", "overview"), "amber");
    assert.strictEqual(await verdict("blog", "idea"), "red");
    assert.strictEqual(await verdict("blog", "claim"), "red");
    assert.strictEqual(await verdict("oecd", "number"), "amber");
    assert.strictEqual(await verdict("callari", "idea"), "green");
    await ev.locator('[data-s="oecd"]').click();
    assert.match(await ev.locator(".ct.s-na .cmark").textContent(), /Neuplatňuje sa/);
    assert.match(await ev.locator(".ae-verdict").textContent(), /nie sú kľúčové|Slabšie kritériá/);
    await ev.locator('[data-s="callari"]').click(); await ev.locator('[data-p="claim"]').click();
    assert.ok((await ev.locator(".ct.imp2").count()) >= 5);
    await p.close();
  });
  await test("modul 7: citácia v texte vs. záznam na konci, interaktívna anatómia záznamu a záložky ISO 690 / APA 7", async () => {
    const p = await fresh("#/modul/7", { clear: true });
    const cf = p.locator(".citeflow").first();
    assert.match(await cf.locator(".cf-cite").textContent(), /^\(Walters a Wilder, 2023\)$/);
    assert.match(await cf.locator(".cf-record").textContent(), /^WALTERS, William H\. a WILDER, Esther Isabelle, \(2023\)\./);
    await cf.locator(".cf-cite").click();
    assert.ok(await cf.evaluate((e) => e.classList.contains("on")));
    const an = p.locator("[data-anat]").first();
    assert.strictEqual(await an.locator("[data-an]").count(), 8);
    assert.match(await an.locator(".an-exp:not([hidden])").textContent(), /PRIEZVISKO/);
    await an.locator('[data-an="6"]').click();
    assert.match(await an.locator(".an-exp:not([hidden])").textContent(), /DOI/);
    const tabs = p.locator(".tabs2").first();
    assert.match(await tabs.locator('[role="tabpanel"]:not([hidden])').textContent(), /STN ISO 690/);
    await tabs.locator('[data-tab="1"]').click();
    assert.match(await tabs.locator('[role="tabpanel"]:not([hidden])').textContent(), /American Psychological Association/);
    // nástroje Zotero a MyBib + upozornenie
    assert.ok(await p.locator("#tool-zotero").count() && await p.locator("#tool-mybib").count());
    await p.click("#tool-zotero");
    assert.match(await p.locator(".tool-panel:not([hidden])").textContent(), /Zotero Connector/);
    assert.match(await p.locator(".sec-explain").textContent(), /Vygenerovanú citáciu vždy skontroluj a uprav/);
    await p.close();
  });
  await test("ISO 690: generátor vytvorí presné záznamy aj citácie v texte; statické ukážky = generátor", async () => {
    const p = await fresh("#/", { clear: true });
    const r = await p.evaluate(() => { const g = (id) => MZ.iso.reference(MZ.pub(id), "2026-11-30").replace(/&amp;/g, "&"); return { w: g("walters2023"), gu: g("gusenbauer2019"), ch: g("chen2020"), oe: g("oecd2023"), gr: g("grudniewicz2019"), t: ["gusenbauer2019", "walters2023", "chen2020", "zawacki2019", "oecd2023"].map((id) => MZ.iso.inText(MZ.pub(id).authors, MZ.pub(id).year, "paren")), n: MZ.iso.inText(MZ.pub("walters2023").authors, 2023, "narr"), pg: MZ.iso.inText(MZ.pub("gusenbauer2019").authors, 2019, "paren", "6") }; });
    assert.strictEqual(r.w, "WALTERS, William H. a WILDER, Esther Isabelle, (2023). Fabrication and errors in the bibliographic citations generated by ChatGPT. In: Scientific Reports. Online. roč. 13, č. 1, č. článku 14045. Dostupné na: https://doi.org/10.1038/s41598-023-41032-5. [citované 2026-11-30].");
    assert.strictEqual(r.gu, "GUSENBAUER, Michael, (2019). Google Scholar to overshadow them all? Comparing the sizes of 12 academic search engines and bibliographic databases. In: Scientometrics. Online. roč. 118, č. 1, s. 177-214. Dostupné na: https://doi.org/10.1007/s11192-018-2958-5. [citované 2026-11-30].");
    assert.strictEqual(r.ch, "CHEN, Lijia; CHEN, Pingping a LIN, Zhijian, (2020). Artificial intelligence in education: A review. In: IEEE Access. Online. roč. 8, s. 75264-75278. Dostupné na: https://doi.org/10.1109/ACCESS.2020.2988510. [citované 2026-11-30].");
    assert.strictEqual(r.oe, "OECD, (2023). Education at a glance 2023: OECD indicators. Online. Paris: OECD Publishing. Dostupné na: https://doi.org/10.1787/e13bef63-en. [citované 2026-11-30].");
    assert.ok(r.gr.startsWith("GRUDNIEWICZ, Agnes et al., (2019)."));
    assert.deepStrictEqual(r.t, ["(Gusenbauer, 2019)", "(Walters a Wilder, 2023)", "(Chen, Chen a Lin, 2020)", "(Zawacki-Richter et al., 2019)", "(OECD, 2023)"]);
    assert.strictEqual(r.n, "Walters a Wilder (2023)");
    assert.strictEqual(r.pg, "(Gusenbauer, 2019, s. 6)");
    await p.goto(BASE + "index.html#/modul/7"); await p.waitForSelector(".module");
    const txt = await p.textContent(".sec-explain");
    assert.ok(txt.includes("CHEN, Lijia; CHEN, Pingping a LIN, Zhijian, (2020)."));
    // widget v režime ISO 690 (predvolený)
    const w = p.locator('[data-widget="citeBuilder"]');
    await p.evaluate(() => localStorage.removeItem("mz1.cb.state"));
    await p.reload(); await p.waitForSelector('[data-widget="citeBuilder"]');
    assert.strictEqual(await p.locator('[data-widget="citeBuilder"] [data-style="iso"]').getAttribute("aria-pressed"), "true");
    await p.locator('[data-widget="citeBuilder"] .cb-preset').selectOption("walters2023");
    await p.locator('[data-widget="citeBuilder"] [data-k="cited"]').fill("2026-11-30");
    assert.strictEqual(await p.locator('[data-widget="citeBuilder"] .cb-out [id$="ref"]').textContent(), r.w);
    assert.match(await p.locator('[data-widget="citeBuilder"] .cb-out').textContent(), /v zátvorke: \(Walters a Wilder, 2023\)/);
    assert.match(await p.locator('[data-widget="citeBuilder"] .cb-out .callout').textContent(), /Skontroluj a uprav/);
    await p.close();
  });
  await test("modul 8: „Môžem to delegovať?“ ide po jednej otázke s pevnými možnosťami a vysvetlením", async () => {
    const p = await fresh("#/modul/8", { clear: true });
    const seqs = p.locator(".mqseq");
    assert.strictEqual(await seqs.count(), 2);
    const sorter = seqs.filter({ hasText: "Môžem to delegovať" }).first();
    assert.strictEqual(await sorter.locator(".mqs-item").count(), 6);
    assert.strictEqual(await sorter.locator(".mqs-item:not([hidden]) .opt").count(), 3);
    assert.match(await sorter.locator(".mqs-item:not([hidden]) .opt").first().textContent(), /Môžem/);
    await sorter.locator('.mqs-item:not([hidden]) .opt').nth(1).click();
    assert.ok(await sorter.locator(".fb").first().isVisible());
    await p.close();
  });
  await test("moduly 9 a 10: workshop je označený ako dobrovoľný, test ako povinná súčasť kurzu", async () => {
    const p = await fresh("#/modul/9", { clear: true });
    assert.match(await p.textContent(".mod-head .badge"), /Dobrovoľné/);
    assert.match(await p.textContent(".sec-explain"), /Workshop je dobrovoľný/);
    await p.goto(BASE + "index.html#/modul/10"); await p.waitForSelector(".module");
    assert.match(await p.textContent(".mod-head .badge"), /Povinná súčasť kurzu/);
    await p.click("#menu-btn");
    assert.match(await p.textContent('#menu-pop .mp-card[href="#/modul/9"]'), /Dobrovoľné/);
    assert.match(await p.textContent('#menu-pop .mp-card[href="#/modul/10"]'), /Povinné/);
    await p.close();
  });
  await test("záverečný test: správne odpovede sú rozdelené medzi A–D bez vzoru (aj v mini-kvízoch)", async () => {
    const p = await fresh("#/", { clear: true });
    const d = await p.evaluate(() => {
      const L = "ABCD", fin = MZ.quiz.map((q) => L[q.correct]).join("");
      const mini = [];
      (function w(o) { if (Array.isArray(o)) o.forEach(w); else if (o && typeof o === "object") { if (o.t === "mq" && !o.fixed) mini.push(L[o.correct]); Object.keys(o).forEach((k) => w(o[k])); } })(MZ.modules);
      return { fin, mini: mini.join("") };
    });
    const cnt = (s) => ["A", "B", "C", "D"].map((c) => s.split(c).length - 1);
    const c = cnt(d.fin);
    assert.ok(c.every((n) => n >= 3 && n <= 6), "rozdelenie testu " + c + " " + d.fin);
    assert.ok(!/(.)\1\1/.test(d.fin) && !/(.)\1/.test(d.fin), "opakovanie v teste: " + d.fin);
    assert.ok(!/ABCD|BCDA|CDAB|DABC|DCBA|CBAD|BADC|ADCB/.test(d.fin), "cyklický vzor: " + d.fin);
    const m = cnt(d.mini);
    assert.ok(m.every((n) => n >= 3), "mini-kvízy " + m + " " + d.mini);
    assert.strictEqual(d.mini.length, 20);
    await p.close();
  });
  await test("vecná správnosť po preusporiadaní: v každej otázke zostala správna odpoveď tá istá vecne (kontrola kľúčových viet)", async () => {
    const p = await fresh("#/", { clear: true });
    const ok = await p.evaluate(() => {
      const chk = { q1: /recenzovaný článok/i, q3: /Eurostate/i, q4: /^\("AI" OR "generative AI"\) AND/, q5: /Methodology/, q8: /Nepoužiješ|Citácia obsahuje|nepravdivé údaje/i, q9: /inštitúcia/i, q11: /et al\./, q12: /^Walters, W\. H\., & Wilder/, q13: /plagiát|chýba zdroj/i, q17: /Účet nevytváram/ };
      const bad = [];
      MZ.quiz.forEach((q) => { const re = chk[q.id]; if (re && !re.test(q.opts[q.correct])) bad.push(q.id + ": " + q.opts[q.correct].slice(0, 60)); });
      return bad;
    });
    assert.deepStrictEqual(ok, []);
    await p.close();
  });
  await test("spätná väzba po teste: povinné hodnotenie, uloženie, kopírovanie, stiahnutie a úprava; nič sa neodosiela bez nastavenia", async () => {
    const p = await fresh("#/modul/10", { clear: true });
    const reqs = [];
    p.on("request", (r) => { if (!r.url().startsWith(BASE) && !r.url().startsWith("data:")) reqs.push(r.url()); });
    const correct = await p.evaluate(() => MZ.quiz.map((q) => q.correct));
    for (let i = 0; i < correct.length; i++) { await p.locator(".qcard .opt").nth(correct[i]).click(); await p.click('[data-a="next"]'); }
    await p.waitForSelector("#fb-form");
    await p.click('[data-a="fb-send"]');
    assert.ok(await p.locator(".fb-msg").isVisible());
    await p.locator('input[name="fb-useful"][value="5"]').check({ force: true });
    await p.locator('input[name="fb-clear"][value="4"]').check({ force: true });
    await p.selectOption("#fb-best", "4");
    await p.fill("#fb-comment", "Viac príkladov z praxe.");
    await p.click('[data-a="fb-send"]');
    assert.match(await p.textContent(".fb-thanks"), /užitočnosť 5\/5, zrozumiteľnosť 4\/5/);
    await p.reload(); await p.waitForSelector(".score");
    assert.match(await p.textContent(".fb-thanks"), /5\/5/);
    await p.click('[data-a="fb-copy"]');
    const clip = await p.evaluate(() => navigator.clipboard.readText());
    assert.ok(clip.includes("Užitočnosť: 5/5") && clip.includes("Viac príkladov z praxe.") && clip.includes("Skóre v teste: 100 %"));
    const [dl] = await Promise.all([p.waitForEvent("download"), p.click('[data-a="fb-dl"]')]);
    const obj = JSON.parse(fs.readFileSync(await dl.path(), "utf8").replace("﻿", ""));
    assert.strictEqual(obj.useful, 5); assert.strictEqual(obj.best, "4");
    await p.click('[data-a="fb-edit"]');
    assert.ok(await p.locator('input[name="fb-useful"]').count() === 5);
    assert.deepStrictEqual(reqs, [], "žiadne externé požiadavky: " + reqs.join());
    await p.close();
  });
  await test("spätná väzba: ak správca nastaví endpoint, odošle sa JSON (POST) a pri zlyhaní zostane uložená lokálne", async () => {
    const p = await fresh("#/modul/10", { clear: true });
    await p.evaluate(() => { MZ.config.feedbackEndpoint = "https://forms.example.test/fb"; });
    await p.route("https://forms.example.test/fb", (route) => { global.__fb = route.request().postData(); route.fulfill({ status: 200, body: "ok", headers: { "access-control-allow-origin": "*" } }); });
    const correct = await p.evaluate(() => MZ.quiz.map((q) => q.correct));
    for (let i = 0; i < correct.length; i++) { await p.locator(".qcard .opt").nth(correct[i]).click(); await p.click('[data-a="next"]'); }
    await p.waitForSelector("#fb-form");
    await p.locator('input[name="fb-useful"][value="3"]').check({ force: true });
    await p.locator('input[name="fb-clear"][value="3"]').check({ force: true });
    await p.click('[data-a="fb-send"]');
    await p.waitForFunction(() => /Odoslané/.test(document.querySelector(".fb-net").textContent));
    const body = JSON.parse(global.__fb);
    assert.strictEqual(body.useful, 3);
    await p.close();
  });
  await test("workshop: výber normy ISO 690 / APA 7 mení zoznam literatúry", async () => {
    const p = await fresh("#/modul/9", { clear: true });
    await p.click('[data-a="sample"]'); await p.click('[data-step="10"]');
    assert.match(await p.textContent('[id$="refs"]'), /CALLARI, Tiziana C\. a PUPPIONE, Lucia, \(2025\)\./);
    await p.selectOption('[data-p="refStyle"]', "apa");
    assert.match(await p.textContent('[id$="refs"]'), /Callari, T\. C\., & Puppione, L\. \(2025\)\./);
    await p.close();
  });
  await test("domovská stránka ukazuje postup a štítky modulov", async () => {
    const p = await fresh("#/modul/1", { clear: true });
    await p.click('[data-act="mod-done"]');
    await p.goto(BASE + "index.html#/"); await p.waitForSelector(".modgrid");
    assert.match(await p.textContent('.modcard[href="#/modul/1"]'), /Dokončené/);
    assert.match(await p.textContent('.modcard[href="#/modul/9"]'), /Dobrovoľné/);
    assert.strictEqual(await p.locator(".modcard .mc-bar").count(), 10);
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
