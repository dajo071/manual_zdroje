/* Interaktívny kontrolný zoznam dôveryhodnosti zdroja (modul 5) + zdieľané hodnotenie pre pracovnú plochu. */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  var U = MZ.util;
  var OPTS = [["y", "Áno", 2], ["p", "Čiastočne", 1], ["n", "Nie", 0], ["u", "Neviem", null]];

  /* Hodnotenie: answers = { kritérium: 'y'|'p'|'n'|'u' } */
  MZ.credit = {
    OPTS: OPTS,
    score: function (ans) {
      var sum = 0, answered = 0, unknown = 0, nCount = 0, unset = 0;
      MZ.criteria.forEach(function (c) {
        var a = ans && ans[c.id];
        if (!a) { unset++; return; }
        if (a === "u") { unknown++; return; }
        answered++;
        sum += a === "y" ? 2 : a === "p" ? 1 : 0;
        if (a === "n") nCount++;
      });
      var score = answered ? sum / (2 * answered) : 0;
      var level, title, text;
      if (answered + unknown < 5) {
        level = "grey"; title = "Zatiaľ málo údajov"; text = "Odpovedz aspoň na 5 kritérií, potom sa zobrazí zhrnutie.";
      } else if (ans.doi === "n") {
        level = "red"; title = "Vysoké riziko: citácia nesedí s DOI"; text = "DOI neexistuje alebo vedie na inú publikáciu. Zdroj nepoužívaj, kým ho nenájdeš vlastným vyhľadávaním v Crossrefe alebo Google Scholar.";
      } else if (answered < 4 || unknown + unset > 4) {
        level = "amber"; title = "Nedostatok informácií"; text = "Veľa kritérií je neoverených. Doplň, čo sa dá zistiť (plný text, web časopisu, Crossref), a hodnotenie zopakuj.";
      } else if (score < 0.45 || nCount >= 3) {
        level = "red"; title = "Vysoké riziko"; text = "Viacero kritérií nevyšlo. Ako dôkaz zdroj nepoužívaj, prípadne len s výhradou a nahraď ho kvalitnejším.";
      } else if (score >= 0.8 && nCount === 0 && unknown + unset <= 1 && answered >= 9) {
        level = "green"; title = "Zdroj vyzerá dôveryhodne"; text = "Väčšina kritérií vyšla dobre. Použi ho, ale zachovaj rozsah jeho tvrdení a uveď obmedzenia.";
      } else {
        level = "amber"; title = "Použi opatrne"; text = "Zdroj má silné aj slabé stránky. Použi ho s výhradou, uveď obmedzenia a ak môžeš, podlož ho ďalším zdrojom.";
      }
      return { level: level, title: title, text: text, score: score, answered: answered, unknown: unknown + unset, nCount: nCount };
    },
    badge: function (r) {
      var cls = r.level === "green" ? "ok" : r.level === "red" ? "bad" : r.level === "amber" ? "warn" : "";
      return '<span class="badge ' + cls + '">' + U.esc(r.title) + "</span>";
    },
    /* renderuje 10 kritérií do `host`; ans je objekt, onChange(ans) sa volá po zmene */
    renderForm: function (host, ans, onChange, idp) {
      host.innerHTML = MZ.criteria.map(function (c) {
        return '<div class="crit" data-c="' + c.id + '"><div class="cq"><span class="cn">' + c.n + '</span><div><div class="cname">' + U.esc(c.name) + '</div><div class="cask">' + U.inl(c.q) + '</div>' +
          '<div class="opts" role="group" aria-label="' + U.esc(c.name) + '">' + OPTS.map(function (o) { return '<button type="button" class="' + o[0] + '" data-v="' + o[0] + '" aria-pressed="' + (ans[c.id] === o[0]) + '">' + o[1] + "</button>"; }).join("") + "</div>" +
          '<details style="margin-top:6px"><summary class="small" style="cursor:pointer;color:var(--blue);font-weight:700">Kde to zistím a čo je signál?</summary><div class="tipline"><strong>Kde:</strong> ' + U.inl(c.where) + '<br><strong>Varovný signál:</strong> ' + U.inl(c.red) + '<br><strong>Dobrý signál:</strong> ' + U.inl(c.green) + "</div></details></div></div></div>";
      }).join("");
      host.addEventListener("click", function (e) {
        var b = e.target.closest(".opts button");
        if (!b) return;
        var c = b.closest("[data-c]").getAttribute("data-c");
        var v = b.getAttribute("data-v");
        ans[c] = ans[c] === v ? "" : v;
        b.parentNode.querySelectorAll("button").forEach(function (x) { x.setAttribute("aria-pressed", x.getAttribute("data-v") === ans[c]); });
        onChange(ans);
      });
    },
  };

  function summaryText(name, ans, r) {
    var lines = ["Hodnotenie dôveryhodnosti zdroja", "Zdroj: " + (name || "(bez názvu)"), ""];
    MZ.criteria.forEach(function (c) {
      var a = ans[c.id];
      var lab = a === "y" ? "Áno" : a === "p" ? "Čiastočne" : a === "n" ? "Nie" : a === "u" ? "Neviem" : "nevyplnené";
      lines.push(c.n + ". " + c.name + ": " + lab);
    });
    lines.push("", "Výsledok: " + r.title + ". " + r.text, "(Pomôcka, nie rozhodnutie: jeden varovný signál ešte neznamená nedôveryhodný zdroj.)");
    return lines.join("\n");
  }

  MZ.widgets.sourceCheck = {
    title: "Kontrolný zoznam dôveryhodnosti zdroja", icon: "shield",
    printHtml: function () {
      return '<div class="widget"><div class="wh">Kontrolný zoznam dôveryhodnosti zdroja (pracovný list)</div><div class="wb"><p><strong>Zdroj:</strong> ______________________________________________</p><table><thead><tr><th>Kritérium</th><th>Áno</th><th>Čiastočne</th><th>Nie</th><th>Neviem</th></tr></thead><tbody>' +
        MZ.criteria.map(function (c) { return "<tr><th scope='row'>" + c.n + ". " + U.esc(c.name) + "</th><td>☐</td><td>☐</td><td>☐</td><td>☐</td></tr>"; }).join("") + "</tbody></table></div></div>";
    },
    mount: function (el) {
      var st = MZ.store.get("sc.state", null) || { name: "", ans: {} };
      el.innerHTML = '<p>Vyhodnoť jeden zdroj podľa 10 kritérií. Ak niečo nevieš overiť, vyber „Neviem“. Nástroj spočíta orientačné hodnotenie. **Konečné rozhodnutie je tvoje.**</p>'.replace(/\*\*([^*]+)\*\*/, "<strong>$1</strong>") +
        '<div class="f"><label for="sc-name">Zdroj (autori, rok, názov alebo odkaz)</label><input type="text" id="sc-name" value="' + U.esc(st.name) + '"></div>' +
        '<div class="sc-form"></div><div class="verdict grey" aria-live="polite"></div>' +
        '<div class="btn-row"><button type="button" class="btn sm" data-act="copy-sum">' + MZ.ic("copy") + 'Kopírovať zhrnutie</button><button type="button" class="btn sm" data-act="print-sc">' + MZ.ic("print") + 'Vytlačiť</button><button type="button" class="btn sm danger" data-act="clear-sc">Vymazať hodnotenie</button></div>';
      var form = el.querySelector(".sc-form"), verdict = el.querySelector(".verdict");
      function update() {
        var r = MZ.credit.score(st.ans);
        verdict.className = "verdict " + r.level;
        verdict.innerHTML = '<div class="vt">' + U.esc(r.title) + "</div><p>" + U.esc(r.text) + '</p><p class="small mute">Vyplnené: ' + r.answered + " z 10, neoverené: " + r.unknown + ". Pomôcka, nie rozhodnutie: jeden varovný signál ešte neznamená nedôveryhodný zdroj.</p>";
        MZ.store.set("sc.state", st);
        return r;
      }
      MZ.credit.renderForm(form, st.ans, update);
      el.querySelector("#sc-name").addEventListener("input", function (e) { st.name = e.target.value; MZ.store.set("sc.state", st); });
      el.addEventListener("click", function (e) {
        var a = e.target.closest("[data-act]");
        if (!a) return;
        var act = a.getAttribute("data-act");
        if (act === "copy-sum") U.copyText(summaryText(st.name, st.ans, MZ.credit.score(st.ans))).then(function (ok) { U.toast(ok ? "Zhrnutie skopírované" : "Kopírovanie sa nepodarilo"); });
        else if (act === "print-sc") U.printNode(el.closest(".widget"), "Hodnotenie dôveryhodnosti zdroja");
        else if (act === "clear-sc") {
          if (!window.confirm("Vymazať celé hodnotenie tohto zdroja?")) return;
          st.ans = {}; st.name = ""; el.querySelector("#sc-name").value = "";
          form.querySelectorAll(".opts button").forEach(function (b) { b.setAttribute("aria-pressed", "false"); });
          update();
        }
      });
      update();
    },
  };
})();
