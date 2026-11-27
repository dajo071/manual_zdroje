/* Test parafrázy (modul 7): zvýrazní úseky parafrázy, ktoré sú príliš blízke originálu (zhoda 4 slov za sebou).
   Je to jednoduchá pomôcka, nie detektor plagiátorstva. Neposudzuje zmysel ani správnosť. */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  var U = MZ.util;
  var N = 4;
  var EX_ORIG = "Within this set of documents, 55% of the GPT-3.5 citations but just 18% of the GPT-4 citations are fabricated.";
  var EX_PARA = "In this set of documents, 55% of the GPT-3.5 citations but only 18% of the GPT-4 citations were fabricated.";

  function tokens(s) {
    var re = /[\p{L}\p{N}%]+/gu, m, out = [];
    while ((m = re.exec(s))) out.push({ w: m[0].toLowerCase().replace(/%/g, ""), i: m.index, e: m.index + m[0].length, raw: m[0] });
    return out;
  }
  function analyse(orig, para) {
    var to = tokens(orig), tp = tokens(para);
    var grams = {};
    for (var i = 0; i + N <= to.length; i++) grams[to.slice(i, i + N).map(function (t) { return t.w; }).join(" ")] = 1;
    var cov = tp.map(function () { return false; });
    for (var j = 0; j + N <= tp.length; j++) {
      if (grams[tp.slice(j, j + N).map(function (t) { return t.w; }).join(" ")]) for (var k = 0; k < N; k++) cov[j + k] = true;
    }
    var covered = cov.filter(Boolean).length;
    var pct = tp.length ? Math.round((100 * covered) / tp.length) : 0;
    /* zvýraznenie */
    var html = "", last = 0;
    tp.forEach(function (t, idx) {
      html += U.esc(para.slice(last, t.i));
      html += cov[idx] ? "<mark>" + U.esc(para.slice(t.i, t.e)) + "</mark>" : U.esc(para.slice(t.i, t.e));
      last = t.e;
    });
    html += U.esc(para.slice(last));
    var numRe = /\d+(?:[.,]\d+)?/g;
    var no = (orig.match(numRe) || []), np = (para.match(numRe) || []);
    var missing = no.filter(function (x) { return np.indexOf(x) < 0; });
    var extra = np.filter(function (x) { return no.indexOf(x) < 0; });
    var hasCite = /\([^()]*\d{4}[a-z]?[^()]*\)|[\p{L}-]+\s*\(\d{4}[a-z]?\)/u.test(para);
    return { pct: pct, html: html, missing: missing, extra: extra, hasCite: hasCite, words: tp.length, short: tp.length < N };
  }

  MZ.analyseParaphrase = analyse;
  MZ.widgets.paraphraseTest = {
    title: "Test parafrázy", icon: "edit",
    printHtml: function () {
      return '<div class="widget"><div class="wh">Test parafrázy</div><div class="wb"><p>Interaktívny nástroj je dostupný vo web verzii.</p></div></div>';
    },
    mount: function (el) {
      var st = MZ.store.get("pp.state", { orig: "", para: "" });
      el.innerHTML = '<p>Vlož **originálny text** a **svoju parafrázu**. Nástroj zvýrazní miesta, kde sa **štyri slová za sebou zhodujú** s originálom, a upozorní na chýbajúce číslo alebo citáciu. Je to len pomôcka: **nehodnotí správnosť ani zmysel**.</p>'.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>") +
        '<div class="row"><div class="f"><label for="pp-o">Originálny text</label><textarea id="pp-o" rows="5" placeholder="Vlož presný text zo zdroja…">' + U.esc(st.orig) + '</textarea></div><div class="f"><label for="pp-p">Moja parafráza <span class="hint">(s citáciou, napr. (Autor, 2023))</span></label><textarea id="pp-p" rows="5" placeholder="Napíš vlastnými slovami…">' + U.esc(st.para) + "</textarea></div></div>" +
        '<div class="btn-row"><button type="button" class="btn sm" data-act="ex">Vložiť ukážku: slabá parafráza</button><button type="button" class="btn sm danger" data-act="clear">Vymazať</button></div><div class="pp-out" aria-live="polite"></div>';
      var o = el.querySelector("#pp-o"), p = el.querySelector("#pp-p"), out = el.querySelector(".pp-out");
      function render() {
        st.orig = o.value; st.para = p.value;
        MZ.store.set("pp.state", st);
        if (!o.value.trim() || !p.value.trim()) { out.innerHTML = ""; return; }
        var r = analyse(o.value, p.value);
        var lvl = r.pct < 10 ? "green" : r.pct < 30 ? "amber" : "red";
        var msg = r.pct < 10 ? "Vyzerá dostatočne odlišne od originálu." : r.pct < 30 ? "Niektoré úseky sú blízke originálu. Prepíš ich vlastnou stavbou vety." : "Príliš blízke originálu. Prepíš vlastnými slovami a zmeň štruktúru vety.";
        out.innerHTML = '<div class="verdict ' + lvl + '"><div class="vt">Zhoda úsekov: ' + r.pct + " % slov parafrázy</div><p>" + msg + '</p></div>' +
          '<h4>Parafráza so zvýraznenou zhodou</h4><div class="out" style="font-family:var(--f);white-space:pre-wrap">' + r.html + "</div>" +
          '<ul style="margin-top:12px">' +
          (r.hasCite ? '<li>Našiel som citáciu (Autor, rok): v poriadku.</li>' : '<li><strong>Nenašiel som citáciu</strong> v tvare (Autor, rok). Parafráza bez zdroja je plagiát.</li>') +
          (r.missing.length ? "<li>Čísla z originálu, ktoré v parafráze chýbajú: <strong>" + U.esc(r.missing.join(", ")) + "</strong>. Nezmenil sa význam?</li>" : "") +
          (r.extra.length ? "<li>V parafráze sú čísla, ktoré v originále nie sú: <strong>" + U.esc(r.extra.join(", ")) + "</strong>. Over ich.</li>" : "") +
          (r.short ? "<li>Parafráza je veľmi krátka (menej než 4 slová); test nemá z čoho vychádzať.</li>" : "") +
          "<li>Skontroluj ručne: zachoval si **rozsah tvrdenia** (napr. „väčšina“ vs. „55 %“)?</li></ul>".replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      }
      el.addEventListener("input", render);
      el.addEventListener("click", function (e) {
        var a = e.target.closest("[data-act]");
        if (!a) return;
        if (a.getAttribute("data-act") === "ex") { o.value = EX_ORIG; p.value = EX_PARA; render(); }
        else if (a.getAttribute("data-act") === "clear") { o.value = ""; p.value = ""; render(); }
      });
      render();
    },
  };
})();
