/* Rýchly test: načíta každú stránku a zachytí chyby v konzole. Spustenie: node tests/smoke.js */
const { chromium } = require("playwright");
const path = require("path");
const url = "file://" + path.resolve(__dirname, "../index.html");
(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const errors = [];
  page.on("pageerror", (e) => errors.push("PAGEERROR " + e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push("CONSOLE " + m.text()); });
  await page.goto(url);
  const routes = ["#/", "#/uvod", ...Array.from({ length: 10 }, (_, i) => "#/modul/" + (i + 1)), "#/pomocky", "#/slovnik", "#/zdroje"];
  for (const r of routes) {
    await page.goto(url + r);
    await page.waitForSelector("main h1");
    const h1 = await page.textContent("main h1");
    const len = (await page.textContent("main")).length;
    console.log(r.padEnd(12), "OK", JSON.stringify(h1.slice(0, 60)), len);
  }
  const p2 = await browser.newPage();
  p2.on("pageerror", (e) => errors.push("PRINT PAGEERROR " + e.message));
  await p2.goto("file://" + path.resolve(__dirname, "../tlac.html"));
  await p2.waitForSelector(".print-module");
  console.log("tlac.html OK, moduly:", await p2.locator(".print-module").count());
  console.log(errors.length ? "CHYBY:\n" + errors.join("\n") : "Bez chýb v konzole.");
  await browser.close();
  process.exit(errors.length ? 1 : 0);
})();
