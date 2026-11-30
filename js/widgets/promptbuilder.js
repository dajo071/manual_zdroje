/* Konštruktor promptov (modul 4): študent zadá tému, vyberie cieľ, doplní chýbajúce časti a skopíruje hotový prompt.
   Prompt sa prispôsobuje téme a zvoleným úpravám. Nič sa neodosiela. */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  var U = MZ.util, S = MZ.store;
  var TOPIC_PH = /^\[(DOPLŇ TÉMU|TÉMA SLOVENSKY|TÉMA)\]$/;
  var PHASES = [
    { id: "plan", t: "Naplánovať", ic: "compass", x: "spresniť otázku, pojmy a reťazec", ids: ["p-otazka", "p-klucove", "p-retazec"] },
    { id: "find", t: "Vyhľadať", ic: "search", x: "nájsť zdroje na overenie", ids: ["p-najdi", "p-undermind"] },
    { id: "understand", t: "Pochopiť a overiť", ic: "shield", x: "porozumieť zdroju a posúdiť ho", ids: ["p-vysvetli", "p-zaznam", "p-limity", "p-statistika", "p-doveryhodnost"] },
    { id: "write", t: "Písať a citovať", ic: "pencil", x: "spätná väzba na vlastný text", ids: ["p-parafraza", "p-odsek", "p-literatura"] },
  ];
  var LONG = /TEXT|PARAFRÁZA|ODSEK|ZOZNAM|ČÍSLA|DEFINÍCIA|ZÁZNAM|POJMY/;
  var TOGGLES = [
    ["simple", "Jednoduchý jazyk", "Vysvetľuj jednoducho, vhodne pre stredoškoláka."],
    ["short", "Stručne", "Odpovedaj stručne, najviac v 5 bodoch."],
    ["ask", "Najprv sa opýtaj", "Ak ti niečo chýba alebo nie je jasné, najprv sa ma opýtaj."],
    ["noinvent", "Zákaz vymýšľania", "Nevymýšľaj údaje ani zdroje. Ak niečo nevieš overiť, výslovne to napíš."],
  ];
  var LABELS = { "ODKAZ ALEBO BIBLIOGRAFICKÝ ZÁZNAM": "Odkaz alebo citácia zdroja", "NÁZOV DATABÁZY": "Názov databázy (napr. Scopus)", "POJMY": "Pojmy a ich varianty", "NÁVRH": "Môj prvý návrh otázky", "PÔVODNÝ TEXT": "Originálny text zo zdroja", "MOJA PARAFRÁZA": "Moja parafráza", "ZOZNAM LITERATÚRY": "Môj zoznam literatúry", "TEXT ŠTÚDIE": "Text alebo abstrakt štúdie", "NÁZOV": "Názov ukazovateľa", "DEFINÍCIA": "Definícia z metadát", "ČÍSLA": "Údaje alebo čísla", "MÔJ ODSEK": "Môj odsek", "TOPIC IN ENGLISH": "Téma anglicky", "CONTEXT IN ENGLISH": "Kontext anglicky", "WHAT TO EXCLUDE": "Čo vylúčiť (anglicky)" };

  function find(id) { return (MZ.prompts || []).filter(function (p) { return p.id === id; })[0]; }
  function placeholders(p) {
    var seen = {}, out = [];
    (p.text.match(/\[[^\]]+\]/g) || []).forEach(function (m) { if (!TOPIC_PH.test(m) && !seen[m]) { seen[m] = 1; out.push(m); } });
    return out;
  }
  /* zloženie finálneho promptu */
  MZ.buildPrompt = function (p, st) {
    var topic = (st.topic || "").trim();
    var text = p.text.split(/(\[[^\]]+\])/).map(function (seg) {
      if (!/^\[[^\]]+\]$/.test(seg)) return seg;
      if (TOPIC_PH.test(seg)) return topic || seg;
      var v = (st.vals && st.vals[seg] || "").trim();
      return v || seg;
    }).join("");
    var head = (st.context || "").trim() ? "Kontext mojej témy: " + st.context.trim() + "\n\n" : "";
    var extra = TOGGLES.filter(function (t) { return st.tg && st.tg[t[0]]; }).map(function (t) { return t[2]; });
    return head + text + (extra.length ? "\n\n" + extra.join(" ") : "");
  };
  function missing(p, st) {
    var out = [];
    if (!(st.topic || "").trim() && /\[(DOPLŇ TÉMU|TÉMA SLOVENSKY|TÉMA)\]/.test(p.text)) out.push("téma");
    placeholders(p).forEach(function (ph) { if (!(st.vals && st.vals[ph] || "").trim()) out.push(ph); });
    return out;
  }
  function hl(text) {
    return text.split(/(\[[^\]]+\])/).map(function (seg) { return /^\[[^\]]+\]$/.test(seg) ? '<span class="ph">' + U.esc(seg) + "</span>" : U.esc(seg); }).join("");
  }

  MZ.widgets.promptBuilder = {
    title: "Konštruktor promptov", icon: "ai",
    printHtml: function () {
      return '<div class="widget"><div class="wh">Konštruktor promptov</div><div class="wb"><p>Interaktívny nástroj je dostupný vo web verzii: zadáš tému a postupne zostavíš prompt. Hotové prompty sú v tomto module vyššie.</p></div></div>';
    },
    mount: function (el) {
      var st = Object.assign({ step: 1, context: "", phase: "", pid: "", vals: {}, tg: { noinvent: true } }, S.get("pb.wiz", {}));
      st.topic = MZ.topic();
      var STEPS = ["Téma", "Cieľ", "Doplnenie", "Kontrola a kopírovanie"];
      function save() { S.set("pb.wiz", { step: st.step, context: st.context, phase: st.phase, pid: st.pid, vals: st.vals, tg: st.tg }); }
      function nav() {
        var done = [st.topic.trim().length >= 3, !!st.pid, st.pid ? missing(find(st.pid), st).length === 0 : false, false];
        return '<div class="pb-steps" role="group" aria-label="Kroky konštruktora">' + STEPS.map(function (s, i) {
          return '<button type="button" data-step="' + (i + 1) + '"' + (st.step === i + 1 ? ' aria-current="step"' : "") + (done[i] ? ' class="done"' : "") + '><span class="sn">' + (done[i] ? "✓" : i + 1) + "</span><span>" + s + "</span></button>";
        }).join("") + "</div>";
      }
      function s1() {
        return '<div class="pb-card"><h4>1. O čom je tvoja téma?</h4><p>Napíš tému slovensky, jednou vetou. Prompty sa podľa nej prispôsobia (zelené miesta v texte).</p>' +
          '<div class="f"><label for="pbt">Téma</label><input type="text" id="pbt" data-k="topic" value="' + U.esc(st.topic) + '" placeholder="napr. využitie AI pri vzdelávaní zamestnancov"></div>' +
          '<div class="f"><label for="pbc">Kontext <span class="hint">(voliteľné: kto, kde, v akej situácii)</span></label><input type="text" id="pbc" data-k="context" value="' + U.esc(st.context) + '" placeholder="napr. firmy na Slovensku, dospelí zamestnanci"></div>' +
          '<div class="btn-row"><button type="button" class="btn primary" data-go="2">Ďalej: vyber cieľ ' + MZ.ic("chev") + "</button></div></div>";
      }
      function s2() {
        return '<div class="pb-card"><h4>2. Čo teraz potrebuješ?</h4><p>Vyber fázu práce a potom konkrétny prompt.</p><div class="tiles c4">' + PHASES.map(function (ph) {
          return '<button type="button" class="tile ' + (st.phase === ph.id ? "on" : "") + '" data-phase="' + ph.id + '" aria-pressed="' + (st.phase === ph.id) + '"><span class="tile-ic" aria-hidden="true">' + MZ.ic(ph.ic) + '</span><span class="tile-t">' + ph.t + '</span><span class="tile-x">' + ph.x + "</span></button>";
        }).join("") + "</div>" +
          (st.phase ? '<div class="tiles c2" style="margin-top:12px">' + PHASES.filter(function (x) { return x.id === st.phase; })[0].ids.map(function (id) {
            var p = find(id);
            return '<button type="button" class="tile signal ' + (st.pid === id ? "on" : "") + '" data-pid="' + id + '" aria-pressed="' + (st.pid === id) + '"><span class="tile-t">' + U.inl(p.title) + '</span><span class="tile-x">' + U.inl(p.when) + "</span></button>";
          }).join("") + "</div>" : "") + "</div>";
      }
      function s3() {
        var p = find(st.pid);
        if (!p) return '<div class="pb-card"><p>Najprv vyber prompt v kroku 2.</p></div>';
        var phs = placeholders(p);
        return '<div class="pb-card"><h4>3. Doplň chýbajúce časti</h4><p>' + (phs.length ? "Prompt potrebuje ešte tieto údaje. Kým ich nedoplníš, zostanú v texte oranžovo." : "Tento prompt už nepotrebuje nič ďalšie.") + "</p>" +
          (phs.length ? '<div class="pb-ph">' + phs.map(function (ph) {
            var key = ph.slice(1, -1), v = st.vals[ph] || "", long = LONG.test(key);
            return '<div class="f"><label for="pbv' + U.esc(key) + '">' + U.esc(LABELS[key] || key) + "</label>" + (long ? '<textarea id="pbv' + U.esc(key) + '" rows="3" data-ph="' + U.esc(ph) + '">' + U.esc(v) + "</textarea>" : '<input type="text" id="pbv' + U.esc(key) + '" data-ph="' + U.esc(ph) + '" value="' + U.esc(v) + '">') + "</div>";
          }).join("") + "</div>" : "") +
          '<h4>Úpravy</h4><div class="pb-toggles" role="group" aria-label="Úpravy promptu">' + TOGGLES.map(function (t) { return '<label><input type="checkbox" data-tg="' + t[0] + '"' + (st.tg[t[0]] ? " checked" : "") + "> " + t[1] + "</label>"; }).join("") + "</div>" +
          '<h4>Náhľad</h4><div class="pb-out" data-prev></div><div class="btn-row"><button type="button" class="btn" data-go="2">← Iný prompt</button><button type="button" class="btn primary" data-go="4">Ďalej: kontrola ' + MZ.ic("chev") + "</button></div></div>";
      }
      function s4() {
        var p = find(st.pid);
        if (!p) return '<div class="pb-card"><p>Najprv vyber prompt v kroku 2.</p></div>';
        var miss = missing(p, st);
        return '<div class="pb-card"><h4>4. Skontroluj a skopíruj</h4>' + (miss.length ? '<div class="callout warn" style="margin-top:0">' + MZ.ic("alert") + "<div>Ešte chýba: <strong>" + U.esc(miss.join(", ")) + "</strong>. Doplň to v kroku 3, alebo si to doplníš ručne po vložení do nástroja.</div></div>" : '<div class="callout tip" style="margin-top:0">' + MZ.ic("bulb") + "<div>Prompt je kompletný.</div></div>") +
          '<div class="pb-out" id="pb-final" tabindex="0">' + hl(MZ.buildPrompt(p, st)) + "</div>" +
          '<h4>Pred odoslaním skontroluj</h4><ul class="checklist">' + ["Neobsahuje osobné údaje (meno, adresu, školu, fotky) ani dôverné texty.", "Používam AI nástroj, ktorého vekovým podmienkam vyhovujem (modul 4).", "Viem, ako overím odpoveď: názov → Google Scholar, DOI → Crossref."].map(function (c, i) { return '<li><label><input type="checkbox" data-sc="' + i + '"><span>' + c + "</span></label></li>"; }).join("") + "</ul>" +
          "<h4>Ako vyhodnotiť odpoveď</h4><p>" + U.inl(p.evaluate) + '</p><div class="btn-row"><button type="button" class="btn" data-go="3">← Späť</button><button type="button" class="btn primary" data-copy>' + MZ.ic("copy") + 'Skopírovať prompt</button><button type="button" class="btn" data-go="2">Zostaviť ďalší prompt</button></div></div>';
      }
      function render() {
        el.innerHTML = '<p>Postupne zostav prompt na mieru tvojej téme. Nič sa neodosiela a nič nemusíš registrovať.</p>' + nav() + [s1, s2, s3, s4][st.step - 1]();
        var prev = el.querySelector("[data-prev]");
        if (prev) prev.innerHTML = hl(MZ.buildPrompt(find(st.pid), st));
      }
      function refreshPreview() {
        var p = find(st.pid);
        var prev = el.querySelector("[data-prev]");
        if (prev && p) prev.innerHTML = hl(MZ.buildPrompt(p, st));
        el.querySelector(".pb-steps").outerHTML = nav();
      }
      el.addEventListener("input", function (e) {
        var t = e.target;
        if (t.getAttribute("data-k") === "topic") { st.topic = t.value; S.set("pb.topic", t.value); }
        else if (t.getAttribute("data-k") === "context") { st.context = t.value; save(); }
        else if (t.hasAttribute("data-ph")) { st.vals[t.getAttribute("data-ph")] = t.value; save(); refreshPreview(); }
      });
      el.addEventListener("change", function (e) {
        var t = e.target;
        if (t.hasAttribute("data-tg")) { st.tg[t.getAttribute("data-tg")] = t.checked; save(); refreshPreview(); }
      });
      el.addEventListener("click", function (e) {
        var b = e.target.closest("[data-go],[data-step],[data-phase],[data-pid],[data-copy]");
        if (!b) return;
        if (b.hasAttribute("data-copy")) { var p = find(st.pid); U.copyText(MZ.buildPrompt(p, st)).then(function (ok) { U.toast(ok ? "Prompt skopírovaný" : "Kopírovanie sa nepodarilo, označ text a skopíruj ho ručne"); }); return; }
        if (b.hasAttribute("data-phase")) { st.phase = b.getAttribute("data-phase"); if (st.pid && PHASES.filter(function (x) { return x.id === st.phase; })[0].ids.indexOf(st.pid) < 0) st.pid = ""; }
        else if (b.hasAttribute("data-pid")) { st.pid = b.getAttribute("data-pid"); st.step = 3; }
        else st.step = +(b.getAttribute("data-go") || b.getAttribute("data-step"));
        save(); render();
      });
      S.onChange(function (k) { if (k === "pb.topic") { st.topic = MZ.topic(); var inp = el.querySelector('[data-k="topic"]'); if (inp && inp !== document.activeElement) inp.value = st.topic; var pr = el.querySelector("[data-prev]"); if (pr) refreshPreview(); } });
      render();
    },
  };
})();
