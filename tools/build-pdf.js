/* Vygeneruje PDF celého manuálu z tlac.html (Playwright / Chromium).
   Použitie: node tools/build-pdf.js   →   tlac/OD-INFORMACIE-K-POZNANIU.pdf */
const { chromium } = require("playwright");
const path = require("path");
(async () => {
  const root = path.resolve(__dirname, "..");
  const b = await chromium.launch();
  const p = await b.newPage();
  await p.goto("file://" + path.join(root, "tlac.html"));
  await p.waitForSelector(".print-module");
  const out = path.join(root, "tlac", "OD-INFORMACIE-K-POZNANIU.pdf");
  await p.pdf({ path: out, format: "A4", printBackground: true, margin: { top: "16mm", bottom: "16mm", left: "14mm", right: "14mm" }, displayHeaderFooter: true,
    headerTemplate: "<span></span>", footerTemplate: '<div style="font-size:8px;width:100%;text-align:center;color:#555">OD INFORMÁCIE K POZNANIU · <span class="pageNumber"></span> / <span class="totalPages"></span></div>' });
  await b.close();
  console.log("Vytvorené:", out);
})();
