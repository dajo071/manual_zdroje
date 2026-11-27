/* Tlačiteľná verzia celého manuálu (tlac.html): všetky moduly po sebe, bez interaktívnych prvkov. */
(function () {
  var MZ = window.MZ, U = MZ.util;
  var ctx = { print: true };
  var doc = document.getElementById("doc");
  var h = '<section class="cover"><div class="eyebrow" style="font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--signal-ink)">Vzdelávací manuál</div><h1>' + U.esc(MZ.meta.title) + '</h1><p class="lead">' + U.esc(MZ.meta.subtitle) + "</p><p>" + U.esc(MZ.meta.org) + " Údaje o nástrojoch overené " + U.esc(MZ.meta.verifiedDate) + ".</p>" +
    "<h2>Obsah</h2><ol>" + MZ.modules.map(function (m) { return "<li>" + U.inl(m.title) + "</li>"; }).join("") + "<li>Pomôcky: pracovné listy</li><li>Slovník pojmov</li><li>Použité metodické a informačné zdroje</li></ol></section>";
  h += '<section class="print-module"><article class="page"><header class="mod-head"><div class="kicker">Úvod</div><h1>Ako manuál používať</h1></header><div class="body">' + MZ.blocks(MZ.introBlocks, ctx) + "</div></article></section>";
  MZ.modules.forEach(function (m) { h += '<section class="print-module">' + MZ.render.modulePage(m, ctx) + "</section>"; });
  h += '<section class="print-module">' + MZ.views.tools(ctx) + "</section>";
  h += '<section class="print-module">' + MZ.views.glossary() + "</section>";
  h += '<section class="print-module">' + MZ.views.sources() + "</section>";
  doc.innerHTML = h;
  /* formuláre → statický text, aby sa vytlačilo aj vyplnené */
  doc.querySelectorAll("textarea").forEach(function (t) { var d = document.createElement("div"); d.className = "pf-box"; d.textContent = t.value; t.parentNode.replaceChild(d, t); });
  doc.querySelectorAll("input[type=text],input[type=search],input[type=date]").forEach(function (t) { var s = document.createElement("span"); s.className = "pf-line"; s.textContent = t.value; t.parentNode.replaceChild(s, t); });
  doc.querySelectorAll(".no-print,.btn-row,.f.no-print,.toc").forEach(function (n) { if (n.closest(".widget") || n.classList.contains("no-print") || n.classList.contains("toc")) n.remove(); });
  doc.querySelectorAll("a[data-scroll]").forEach(function (a) { a.removeAttribute("data-scroll"); });
  doc.querySelectorAll("details").forEach(function (d) { d.open = true; });
  document.getElementById("do-print").addEventListener("click", function () { window.print(); });
  document.title = "Tlač celého manuálu | " + MZ.meta.title;
})();
