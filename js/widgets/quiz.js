/* Záverečný test (modul 10): odpoveď → okamžitá spätná väzba → skóre, úspešnosť, odporúčanie modulov. */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  var U = MZ.util, S = MZ.store;
  var L = "ABCDEFG";

  MZ.quizScore = function (answers) {
    var Q = MZ.quiz, correct = 0, per = {}, wrong = [];
    Q.forEach(function (q) {
      per[q.mod] = per[q.mod] || { ok: 0, n: 0 };
      per[q.mod].n++;
      if (answers[q.id] === q.correct) { correct++; per[q.mod].ok++; } else if (answers[q.id] !== undefined) wrong.push(q);
    });
    return { correct: correct, total: Q.length, pct: Math.round((100 * correct) / Q.length), per: per, wrong: wrong };
  };

  MZ.widgets.quiz = {
    title: "Záverečný test", icon: "check",
    printHtml: function () {
      return '<div class="widget"><div class="wh">Záverečný test (ukážka vo web verzii je interaktívna)</div><div class="wb"><ol>' +
        MZ.quiz.map(function (q) { return "<li>" + U.inl(q.q) + "<ol type=\"A\">" + q.opts.map(function (o) { return "<li>" + U.inl(o) + "</li>"; }).join("") + "</ol></li>"; }).join("") + "</ol></div></div>";
    },
    mount: function (el) {
      var st = S.get("quiz.state", null) || { answers: {}, cur: 0, done: false };
      var Q = MZ.quiz;
      function save() { S.set("quiz.state", st); }
      /* ---------- spätná väzba ---------- */
      var FB_MODS = MZ.modules.filter(function (m) { return m.id <= 9; });
      function rate(name, val) {
        return '<div class="rate" role="radiogroup" aria-labelledby="fb-' + name + '-l">' + [1, 2, 3, 4, 5].map(function (n) { return '<label><input type="radio" name="fb-' + name + '" value="' + n + '"' + (val === n ? " checked" : "") + "><span>" + n + "</span></label>"; }).join("") + '</div><div class="rate-legend"><span>vôbec nie</span><span>veľmi</span></div>';
      }
      function fbHtml(pct) {
        var fb = S.get("fb.data", null);
        var c = MZ.config || {};
        var where = c.feedbackEndpoint ? "Po odoslaní sa spätná väzba pošle na server školy (adresu nastavil správca manuálu). Neobsahuje meno ani osobné údaje." : c.feedbackMailto ? "Spätná väzba sa uloží v tvojom prehliadači a môžeš ju odoslať e-mailom." : "Spätná väzba je anonymná a zostane len v tvojom prehliadači. Ak ju od teba učiteľ chce, skopíruj ju alebo si ju stiahni.";
        if (fb) {
          return '<div class="fb-form" id="fb-form"><div class="fh">' + MZ.ic("heart") + 'Spätná väzba</div><div class="fb"><div class="fb-thanks"><strong>Ďakujeme!</strong> Tvoja spätná väzba je uložená (užitočnosť ' + fb.useful + "/5, zrozumiteľnosť " + fb.clear + "/5).</div>" + fbActions(fb) + '<div class="btn-row"><button type="button" class="btn sm" data-a="fb-edit">Upraviť</button></div></div></div>';
        }
        return '<div class="fb-form" id="fb-form"><div class="fh">' + MZ.ic("heart") + 'Spätná väzba na kurz <span style="font-weight:500;font-size:.85rem;margin-left:8px">asi 1 minúta</span></div><div class="fb">' +
          '<div class="f"><label id="fb-useful-l">Ako užitočný pre teba kurz bol? <span class="hint">(povinné)</span></label>' + rate("useful", 0) + "</div>" +
          '<div class="f"><label id="fb-clear-l">Ako zrozumiteľný bol obsah? <span class="hint">(povinné)</span></label>' + rate("clear", 0) + "</div>" +
          '<div class="f"><label for="fb-best">Ktorý modul ti pomohol najviac? <span class="hint">(dobrovoľné)</span></label><select id="fb-best"><option value="">– nevyberám –</option>' + FB_MODS.map(function (m) { return '<option value="' + m.id + '">Modul ' + m.id + ": " + U.esc(m.short) + "</option>"; }).join("") + "</select></div>" +
          '<div class="f"><label for="fb-comment">Čo by sa dalo zlepšiť, alebo čo ti chýbalo? <span class="hint">(dobrovoľné; nepíš tam meno ani osobné údaje)</span></label><textarea id="fb-comment" rows="3" maxlength="800"></textarea></div>' +
          '<p class="small mute">' + U.esc(where) + '</p><div class="fb-msg callout warn" hidden>' + MZ.ic("alert") + "<div>Vyber hodnotenie užitočnosti aj zrozumiteľnosti (1 – 5).</div></div>" +
          '<div class="btn-row"><button type="button" class="btn primary" data-a="fb-send" data-pct="' + pct + '">' + MZ.ic("check") + "Uložiť spätnú väzbu</button></div></div></div>";
      }
      function fbText(fb) {
        return "Spätná väzba na kurz „Od informácie k poznaniu“\nUžitočnosť: " + fb.useful + "/5\nZrozumiteľnosť: " + fb.clear + "/5\nNajviac pomohol modul: " + (fb.best || "neuvedené") + "\nKomentár: " + (fb.comment || "–") + "\nSkóre v teste: " + fb.score + " %\nDátum: " + fb.date;
      }
      function fbActions(fb) {
        var c = MZ.config || {};
        return '<div class="btn-row"><button type="button" class="btn sm" data-a="fb-copy">' + MZ.ic("copy") + "Skopírovať</button><button type=\"button\" class=\"btn sm\" data-a=\"fb-dl\">" + MZ.ic("download") + "Stiahnuť (JSON)</button>" +
          (c.feedbackMailto ? '<a class="btn sm" href="mailto:' + U.esc(c.feedbackMailto) + "?subject=" + encodeURIComponent("Spätná väzba na kurz") + "&body=" + encodeURIComponent(fbText(fb)) + '">' + MZ.ic("ext") + "Odoslať e-mailom</a>" : "") + "</div>" + (c.feedbackEndpoint ? '<p class="small mute fb-net" aria-live="polite"></p>' : "");
      }

      function progressBar() {
        var n = Object.keys(st.answers).length;
        return '<div class="quiz-progress"><span>' + n + " / " + Q.length + '</span><div class="bar"><i style="width:' + (100 * n / Q.length) + '%"></i></div></div>';
      }
      function renderQ() {
        var q = Q[st.cur];
        var a = st.answers[q.id];
        var answered = a !== undefined;
        var h = progressBar() + '<div class="qcard"><div class="qh"><span>Otázka ' + (st.cur + 1) + " z " + Q.length + '</span><span class="sp"></span><span>' + U.esc(MZ.quizTypes[q.type]) + " · modul " + q.mod + '</span></div><div class="qb"><div class="qt">' + U.inl(q.q) + '</div><div class="mq"><div class="opts" role="group" aria-label="Možnosti odpovede" style="margin-top:16px">' +
          q.opts.map(function (o, i) {
            var cls = answered ? (i === q.correct ? " right" : i === a ? " wrong" : "") : "";
            return '<button type="button" class="opt' + cls + '" data-i="' + i + '"' + (answered ? " disabled" : "") + '><span class="k">' + L[i] + "</span><span>" + U.inl(o) + "</span></button>";
          }).join("") + "</div>" +
          '<div aria-live="polite">' + (answered ? '<div class="fb ' + (a === q.correct ? "ok" : "no") + '"><b class="v">' + (a === q.correct ? "Správne." : "Nesprávne. Správna odpoveď je " + L[q.correct] + ".") + "</b>" + U.inl(q.why) + "</div>" : "") + "</div></div>" +
          '<div class="btn-row">' + (st.cur > 0 ? '<button type="button" class="btn sm" data-a="prev">← Späť</button>' : "") +
          (answered ? '<button type="button" class="btn primary sm" data-a="next">' + (st.cur === Q.length - 1 ? "Zobraziť výsledok" : "Ďalšia otázka →") + "</button>" : (st.cur < Q.length - 1 && st.answers[Q[st.cur + 1].id] !== undefined ? '<button type="button" class="btn sm" data-a="skip">Preskočiť →</button>' : "")) + "</div></div></div>";
        el.innerHTML = h;
        var first = el.querySelector(".opt:not(:disabled)") || el.querySelector('[data-a="next"]');
        if (first && el._focusNext) first.focus();
        el._focusNext = false;
      }
      function renderResult() {
        var r = MZ.quizScore(st.answers);
        var msg = r.pct >= 85 ? "Výborne. Zvládaš prácu so zdrojmi samostatne a kriticky." : r.pct >= 60 ? "Dobrý základ. Pozri si odporúčania nižšie a zopakuj slabšie moduly." : "Zopakuj si príslušné moduly a skús test znova. Nejde o skóre, ale o to, aby si bol pri práci so zdrojmi samostatný.";
        var mods = Object.keys(r.per).map(Number).sort(function (a, b) { return a - b; });
        var h = '<div class="score"><div class="big">' + r.correct + "/" + r.total + '</div><div><div style="font-size:1.4rem;font-weight:800">Úspešnosť ' + r.pct + " %</div><div>" + msg + "</div></div></div>" +
          "<h3>Odporúčanie: čo zopakovať</h3><ul class=\"rec-list\">" + mods.map(function (m) {
            var p = r.per[m], pc = Math.round(100 * p.ok / p.n), mod = MZ.modules.filter(function (x) { return x.id === m; })[0];
            return '<li class="' + (pc < 50 ? "low" : pc < 100 ? "mid" : "high") + '"><span class="pct">' + pc + " %</span><span><strong>Modul " + m + ": " + U.esc(mod ? mod.short : "") + "</strong><br><span class=\"small\">" + p.ok + " z " + p.n + " správne" + (pc < 100 ? " – zopakuj" : " – v poriadku") + '</span></span><a class="btn sm" href="#/modul/' + m + '">' + (pc < 100 ? "Zopakovať" : "Otvoriť") + "</a></li>";
          }).join("") + "</ul>";
        if (r.wrong.length) {
          h += "<h3>Otázky, v ktorých si sa pomýlil</h3>" + r.wrong.map(function (q) {
            return '<details class="acc"><summary>' + MZ.ic("chev", "chev") + "Modul " + q.mod + ": " + U.inl(q.q.length > 110 ? q.q.slice(0, 110) + "…" : q.q) + '</summary><div class="ab"><p><strong>Tvoja odpoveď:</strong> ' + L[st.answers[q.id]] + ". " + U.inl(q.opts[st.answers[q.id]]) + "</p><p><strong>Správne riešenie:</strong> " + L[q.correct] + ". " + U.inl(q.opts[q.correct]) + "</p><p>" + U.inl(q.why) + "</p></div></details>";
          }).join("");
        }
        h += fbHtml(r.pct);
        h += '<div class="btn-row"><button type="button" class="btn primary" data-a="again">' + MZ.ic("refresh") + 'Zopakovať test</button><button type="button" class="btn" data-a="print">' + MZ.ic("print") + 'Vytlačiť výsledok</button><a class="btn" href="#/zdroje">Použité zdroje</a></div>';
        el.innerHTML = h;
        var mark = S.get("progress", {}); mark[10] = Object.assign({}, mark[10], { seen: true, done: true, score: r.pct }); S.set("progress", mark);
        MZ.emit && MZ.emit("progress");
      }
      function render() { if (st.done) renderResult(); else renderQ(); }
      el.addEventListener("click", function (e) {
        var opt = e.target.closest(".opt");
        if (opt && !opt.disabled) {
          var q = Q[st.cur];
          st.answers[q.id] = +opt.getAttribute("data-i");
          save(); el._focusNext = true; renderQ();
          MZ.emit && MZ.emit("quiz");
          return;
        }
        var b = e.target.closest("[data-a]");
        if (!b) return;
        var a = b.getAttribute("data-a");
        if (a === "next" || a === "skip") {
          if (st.cur < Q.length - 1) { st.cur++; el._focusNext = true; save(); renderQ(); }
          else { st.done = true; save(); render(); }
          el.scrollIntoView({ behavior: "smooth", block: "start" });
        } else if (a === "prev") { st.cur = Math.max(0, st.cur - 1); save(); renderQ(); }
        else if (a === "again") { if (!window.confirm("Začať test odznova? Predchádzajúce odpovede sa vymažú.")) return; st = { answers: {}, cur: 0, done: false }; save(); render(); el.scrollIntoView({ behavior: "smooth", block: "start" }); }
        else if (a === "print") U.printNode(el, "Záverečný test: výsledok");
        else if (a === "fb-send") {
          var useful = el.querySelector('input[name="fb-useful"]:checked'), clear = el.querySelector('input[name="fb-clear"]:checked');
          if (!useful || !clear) { el.querySelector(".fb-msg").hidden = false; return; }
          var fb = { useful: +useful.value, clear: +clear.value, best: el.querySelector("#fb-best").value, comment: el.querySelector("#fb-comment").value.trim(), score: +b.getAttribute("data-pct"), date: U.today() };
          S.set("fb.data", fb);
          var cfg = MZ.config || {};
          el.querySelector("#fb-form").outerHTML = fbHtml(fb.score);
          if (cfg.feedbackEndpoint && window.fetch) {
            var net = el.querySelector(".fb-net");
            fetch(cfg.feedbackEndpoint, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(fb) }).then(function (r) { if (net) net.textContent = r.ok ? "Odoslané. Ďakujeme." : "Odoslanie zlyhalo (" + r.status + "). Spätná väzba zostala uložená v prehliadači."; }, function () { if (net) net.textContent = "Odoslanie zlyhalo. Spätná väzba zostala uložená v prehliadači."; });
          }
          U.toast("Spätná väzba uložená");
        }
        else if (a === "fb-edit") { S.del("fb.data"); el.querySelector("#fb-form").outerHTML = fbHtml(MZ.quizScore(st.answers).pct); }
        else if (a === "fb-copy") U.copyText(fbText(S.get("fb.data", {}))).then(function (ok) { U.toast(ok ? "Spätná väzba skopírovaná" : "Kopírovanie sa nepodarilo"); });
        else if (a === "fb-dl") U.download("spatna-vazba-" + U.today() + ".json", JSON.stringify(S.get("fb.data", {}), null, 2), "application/json");
      });
      render();
    },
  };
})();
