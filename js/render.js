/* Renderer: obsahové bloky (JS dáta) → HTML + hydratácia interakcií.
   Obsah žije v js/content/*.js, tu je len prezentačná logika. */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  MZ.modules = MZ.modules || [];
  MZ.widgets = MZ.widgets || {};
  var S = MZ.store;

  /* ---------- pomocné funkcie ---------- */
  var U = (MZ.util = {});
  U.esc = function (s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  };
  /* inline značkovanie: **tučné**, __kurzíva__, `kód`, [text](url) */
  U.inl = function (s) {
    var hold = [];
    function stash(h) {
      hold.push(h);
      return "\u0001" + (hold.length - 1) + "\u0002";
    }
    s = U.esc(s);
    s = s.replace(/`([^`]+)`/g, function (m, c) {
      return stash("<code>" + c + "</code>");
    });
    s = s.replace(/\[([^\]]+)\]\((https?:\/\/(?:[^()\s]|\([^()\s]*\))+|#[^)\s]*)\)/g, function (m, t, u) {
      var ext = /^https?:/.test(u);
      return stash('<a href="' + u + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + t + (ext ? '<span class="sr"> (otvorí sa v novom okne)</span>' : "") + "</a>");
    });
    s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    s = s.replace(/__([^_]+)__/g, "<em>$1</em>");
    s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?![*\w])/g, "$1<em>$2</em>");
    s = s.replace(/\u0001(\d+)\u0002/g, function (m, i) {
      return hold[+i];
    });
    return s;
  };
  /* inline značkovanie pre už bezpečné HTML (APA výstup) – bez escapovania */
  U.toast = function (msg) {
    var t = document.getElementById("toast");
    if (!t) return;
    t.textContent = msg;
    t.classList.add("show");
    clearTimeout(U._tt);
    U._tt = setTimeout(function () {
      t.classList.remove("show");
    }, 2200);
  };
  U.copyText = function (text) {
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.cssText = "position:fixed;top:0;left:0;opacity:0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try {
        ok = document.execCommand("copy");
      } catch (e) {}
      document.body.removeChild(ta);
      return ok;
    }
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(
        function () {
          return true;
        },
        function () {
          return fallback();
        }
      );
    }
    return Promise.resolve(fallback());
  };
  U.download = function (name, text, mime) {
    var blob = new Blob(["﻿" + text], { type: (mime || "text/plain") + ";charset=utf-8" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(function () {
      URL.revokeObjectURL(a.href);
      a.remove();
    }, 500);
  };
  U.csvCell = function (v) {
    v = v == null ? "" : String(v);
    return /[",;\n\r]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v;
  };
  /* Tlač časti stránky: klon uzla sa zobrazí v #print-root, zvyšok stránky sa v tlači skryje.
     Hodnoty formulárov sa prepíšu na text, aby sa vytlačilo aj to, čo študent vyplnil. */
  U.printNode = function (node, heading) {
    var root = document.getElementById("print-root");
    if (!root) {
      root = document.createElement("div");
      root.id = "print-root";
      document.body.appendChild(root);
    }
    var clone = node.cloneNode(true);
    var a = node.querySelectorAll("textarea,input,select");
    var b = clone.querySelectorAll("textarea,input,select");
    for (var i = 0; i < a.length; i++) {
      var o = a[i], c = b[i], rep = null;
      if (o.tagName === "TEXTAREA") {
        rep = document.createElement("div");
        rep.className = "pf-box";
        rep.textContent = o.value;
      } else if (o.tagName === "SELECT") {
        rep = document.createElement("span");
        rep.className = "pf-line";
        rep.textContent = o.options[o.selectedIndex] ? o.options[o.selectedIndex].text : "";
      } else if (o.type === "checkbox" || o.type === "radio") {
        rep = document.createElement("span");
        rep.textContent = o.checked ? "☒ " : "☐ ";
      } else {
        rep = document.createElement("span");
        rep.className = "pf-line";
        rep.textContent = o.value;
      }
      c.parentNode.replaceChild(rep, c);
    }
    clone.querySelectorAll("button,.btn-row,.no-print,.field-print").forEach(function (n) {
      n.remove();
    });
    clone.querySelectorAll("details").forEach(function (d) {
      d.open = true;
    });
    root.innerHTML = "";
    if (heading) {
      var h = document.createElement("h1");
      h.className = "print-heading";
      h.textContent = heading;
      root.appendChild(h);
    }
    root.appendChild(clone);
    document.body.classList.add("printing-clone");
    function done() {
      document.body.classList.remove("printing-clone");
      root.innerHTML = "";
      window.removeEventListener("afterprint", done);
    }
    window.addEventListener("afterprint", done);
    setTimeout(function () {
      window.print();
    }, 60);
  };
  U.today = function () {
    var d = new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  };

  /* ---------- ikony ---------- */
  var ICONS = {
    check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
    alert: '<path d="M12 4 3 20h18L12 4z"/><path d="M12 10v4.5M12 17.5v.01"/>',
    info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.01"/>',
    bulb: '<path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.5 10.9c.6.5 1 1.2 1 2.1h5c0-.9.4-1.6 1-2.1A6 6 0 0 0 12 3z"/>',
    x: '<path d="M6 6l12 12M18 6L6 18"/>',
    copy: '<path d="M9 9h11v12H9z"/><path d="M5 15H4V3h11v1"/>',
    print: '<path d="M7 9V3h10v6"/><path d="M7 17H4v-7h16v7h-3"/><path d="M7 14h10v7H7z"/>',
    download: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
    upload: '<path d="M12 16V5M7 9l5-5 5 5M5 20h14"/>',
    chev: '<path d="M9 6l6 6-6 6"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5H5V6h5"/>',
    search: '<circle cx="11" cy="11" r="6.5"/><path d="M16 16l5 5"/>',
    book: '<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2V5z"/><path d="M4 19h15"/>',
    shield: '<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6l8-3z"/><path d="M9 12l2.2 2.2L15.5 10"/>',
    db: '<path d="M4 6c0-1.7 3.6-3 8-3s8 1.3 8 3-3.6 3-8 3-8-1.3-8-3z"/><path d="M4 6v6c0 1.7 3.6 3 8 3s8-1.3 8-3V6M4 12v6c0 1.7 3.6 3 8 3s8-1.3 8-3v-6"/>',
    ai: '<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8L12 3z"/><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8L19 16z"/>',
    edit: '<path d="M4 20l4-1 11-11-3-3L5 16l-1 4z"/><path d="M14 7l3 3"/>',
    list: '<path d="M9 6h11M9 12h11M9 18h11M4 6h.01M4 12h.01M4 18h.01"/>',
    flag: '<path d="M5 21V4M5 4h12l-2 4 2 4H5"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    lock: '<path d="M6 11h12v9H6z"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
    globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18"/>',
    chart: '<path d="M4 20V4M4 20h16M8 16v-5M13 16V8M18 16v-8"/>',
    quote: '<path d="M7 7h4v5c0 3-1.5 4.5-4 5M15 7h4v5c0 3-1.5 4.5-4 5"/>',
    trash: '<path d="M5 7h14M9 7V4h6v3M7 7l1 13h8l1-13"/>',
    home: '<path d="M4 11l8-7 8 7"/><path d="M6 10v10h12V10"/>',
    target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="4"/>',
    doc: '<path d="M6 3h9l4 4v14H6z"/><path d="M15 3v4h4M9 12h7M9 16h7"/>',
    refresh: '<path d="M20 11a8 8 0 1 0-2.3 5.7M20 5v6h-6"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    save: '<path d="M5 3h12l3 3v15H5z"/><path d="M8 3v6h8V3M8 21v-7h8v7"/>',
  };
  MZ.ic = function (n, cls) {
    return '<svg class="ic' + (cls ? " " + cls : "") + '" viewBox="0 0 24 24" aria-hidden="true">' + (ICONS[n] || "") + "</svg>";
  };
  var ic = MZ.ic;

  var TAGS = { fakt: "Overený fakt", metodika: "Metodické odporúčanie", priklad: "Ilustračný príklad", vysvetlenie: "Vlastné vysvetlenie" };
  MZ.TAGS = TAGS;
  var CALLOUT_ICON = { info: "info", warn: "alert", bad: "alert", tip: "bulb" };

  /* ---------- bloky ---------- */
  var B = {};
  function many(arr, ctx) {
    return (arr || []).map(function (b) {
      return block(b, ctx);
    }).join("");
  }
  function block(b, ctx) {
    if (b == null) return "";
    if (typeof b === "string") b = { t: "p", x: b };
    var fn = B[b.t];
    if (!fn) return '<p class="mute">[neznámy blok: ' + U.esc(b.t) + "]</p>";
    var html = fn(b, ctx || {});
    if (b.tag && TAGS[b.tag]) html = '<div class="tagged ' + b.tag + '"><span class="tag ' + b.tag + '">' + TAGS[b.tag] + "</span>" + html + "</div>";
    return html;
  }
  MZ.block = block;
  MZ.blocks = many;

  B.p = function (b) {
    return "<p>" + U.inl(b.x) + "</p>";
  };
  B.h3 = function (b) {
    return "<h3>" + U.inl(b.x) + "</h3>";
  };
  B.h4 = function (b) {
    return "<h4>" + U.inl(b.x) + "</h4>";
  };
  B.ul = function (b) {
    return "<ul>" + b.items.map(function (i) { return "<li>" + U.inl(i) + "</li>"; }).join("") + "</ul>";
  };
  B.ol = function (b) {
    return "<ol>" + b.items.map(function (i) { return "<li>" + U.inl(i) + "</li>"; }).join("") + "</ol>";
  };
  B.html = function (b) {
    return b.x;
  };
  B.callout = function (b, ctx) {
    var k = b.kind || "info";
    var inner = "";
    if (b.title) inner += '<div class="ct">' + U.inl(b.title) + "</div>";
    if (b.x) inner += "<p>" + U.inl(b.x) + "</p>";
    if (b.items) inner += "<ul>" + b.items.map(function (i) { return "<li>" + U.inl(i) + "</li>"; }).join("") + "</ul>";
    if (b.blocks) inner += many(b.blocks, ctx);
    return '<div class="callout ' + k + '">' + ic(CALLOUT_ICON[k] || "info") + "<div>" + inner + "</div></div>";
  };
  B.example = function (b, ctx) {
    return '<div class="example"><div class="eh">' + ic("target") + U.esc(b.title || "Praktický príklad") + '</div><div class="eb">' + many(b.blocks, ctx) + "</div></div>";
  };
  B.compare = function (b, ctx) {
    return (
      '<div class="compare">' +
      b.cols.map(function (c) {
        var k = c.kind || "neutral";
        var icn = k === "good" ? "check" : k === "bad" ? "x" : "info";
        var inner = "";
        if (c.x) inner += "<p>" + U.inl(c.x) + "</p>";
        if (c.items) inner += "<ul>" + c.items.map(function (i) { return "<li>" + U.inl(i) + "</li>"; }).join("") + "</ul>";
        if (c.blocks) inner += many(c.blocks, ctx);
        return '<div class="' + k + '"><h4>' + ic(icn) + U.inl(c.t) + "</h4>" + inner + "</div>";
      }).join("") +
      "</div>"
    );
  };
  B.table = function (b) {
    var h = b.head ? "<thead><tr>" + b.head.map(function (c) { return "<th scope='col'>" + U.inl(c) + "</th>"; }).join("") + "</tr></thead>" : "";
    var r = "<tbody>" + b.rows.map(function (row) {
      return "<tr>" + row.map(function (c, i) { return (i === 0 && b.rowHead ? "<th scope='row'>" : "<td>") + U.inl(c) + (i === 0 && b.rowHead ? "</th>" : "</td>"); }).join("") + "</tr>";
    }).join("") + "</tbody>";
    return '<div class="tbl-wrap"><table>' + (b.cap ? "<caption class='sr'>" + U.esc(b.cap) + "</caption>" : "") + h + r + "</table></div>";
  };
  B.steps = function (b) {
    return '<ol class="steps">' + b.items.map(function (s) {
      return "<li><div>" + (s.h ? '<div class="sh">' + U.inl(s.h) + "</div>" : "") + (s.x ? "<p>" + U.inl(s.x) + "</p>" : "") + "</div></li>";
    }).join("") + "</ol>";
  };
  B.cards = function (b) {
    return '<div class="cards">' + b.items.map(function (c) {
      return '<div class="card"><h4>' + U.inl(c.t) + "</h4><p>" + U.inl(c.x) + "</p>" + (c.chips ? '<div class="meta">' + c.chips.map(function (x) { return '<span class="chip">' + U.esc(x) + "</span>"; }).join("") + "</div>" : "") + "</div>";
    }).join("") + "</div>";
  };
  B.details = function (b, ctx) {
    return '<details class="acc"' + (b.open || ctx.print ? " open" : "") + "><summary>" + ic("chev", "chev") + U.inl(b.title) + '</summary><div class="ab">' + many(b.blocks, ctx) + "</div></details>";
  };
  B.fig = function (b) {
    var f = MZ.diagrams[b.name];
    return '<figure class="fig">' + (f ? f() : "") + (b.cap ? "<figcaption>" + U.inl(b.cap) + "</figcaption>" : "") + "</figure>";
  };
  B.buttons = function (b) {
    return '<div class="btn-row">' + b.items.map(function (i) {
      var ext = /^https?:/.test(i.href);
      return '<a class="btn ' + (i.kind || "") + '" href="' + i.href + '"' + (ext ? ' target="_blank" rel="noopener noreferrer"' : "") + ">" + (i.icon ? ic(i.icon) : "") + U.esc(i.label) + "</a>";
    }).join("") + "</div>";
  };

  /* zaškrtávací zoznam (uložený) */
  B.check = function (b) {
    var st = S.get("chk." + b.id, []);
    return (
      (b.title ? "<h4>" + U.inl(b.title) + "</h4>" : "") +
      '<ul class="checklist" data-chk="' + b.id + '">' +
      b.items.map(function (it, i) {
        return '<li><label><input type="checkbox" data-i="' + i + '"' + (st[i] ? " checked" : "") + "><span>" + U.inl(it) + "</span></label></li>";
      }).join("") +
      '</ul><div class="prog-mini" data-chk-prog="' + b.id + '">' + st.filter(Boolean).length + " / " + b.items.length + " splnené</div>"
    );
  };

  /* pole s tlačidlom Kopírovať */
  B.copy = function (b) {
    return (
      '<div class="copybox"><div class="ch">' + ic("copy") + "<span>" + U.esc(b.title || "Text na skopírovanie") + '</span><span class="sp"></span>' +
      '<button class="btn sm on-dark" type="button" data-act="copy">' + ic("copy") + "Kopírovať</button></div><pre>" + U.esc(b.text) + "</pre></div>"
    );
  };

  B.prompt = function (b) {
    var p = (MZ.prompts || []).filter(function (x) { return x.id === b.ref; })[0];
    if (!p) return "<p>[prompt " + U.esc(b.ref) + " chýba]</p>";
    var n = (MZ.prompts || []).indexOf(p) + 1;
    return (
      '<div class="prompt" id="prompt-' + p.id + '"><div class="ph"><span class="pn">' + n + "</span><h4>" + U.inl(p.title) + "</h4></div><div class=\"pb\">" +
      "<dl><dt>Kedy ho použiť</dt><dd>" + U.inl(p.when) + "</dd><dt>Čo doplniť</dt><dd>" + U.inl(p.fill) + "</dd><dt>Ako vyhodnotiť odpoveď</dt><dd>" + U.inl(p.evaluate) + "</dd></dl>" +
      '<div class="copybox in-prompt"><div class="ch">' + ic("ai") + "<span>Prompt na skopírovanie</span><span class=\"sp\"></span>" +
      '<button class="btn sm on-dark" type="button" data-act="copy">' + ic("copy") + "Kopírovať</button></div><pre>" + U.esc(p.text) + "</pre></div></div></div>"
    );
  };

  /* mini kontrola vedomostí */
  B.mq = function (b, ctx) {
    var pick = S.get("mq." + b.id, null);
    var letters = "ABCDEFG";
    var html = '<div class="mq" data-mq="' + b.id + '"><div class="mqh">' + ic("target") + "Rýchla kontrola</div><div class=\"mqb\"><p class=\"q\">" + U.inl(b.q) + "</p>";
    if (b.material) html += '<div class="material" style="margin-top:12px;padding:12px;background:var(--paper);border:2px dashed var(--line-2)">' + U.inl(b.material) + "</div>";
    html += '<div class="opts" role="group" aria-label="Možnosti odpovede">' +
      b.opts.map(function (o, i) {
        var cls = "";
        if (pick != null) cls = i === b.correct ? " right" : i === pick ? " wrong" : "";
        return '<button type="button" class="opt' + cls + '" data-i="' + i + '"' + (pick != null ? " disabled" : "") + '><span class="k">' + letters[i] + "</span><span>" + U.inl(o) + "</span></button>";
      }).join("") + "</div>";
    html += '<div class="fb-wrap" aria-live="polite">' + (pick != null || ctx.print ? mqFeedback(b, pick) : "") + "</div></div></div>";
    return html;
  };
  function mqFeedback(b, pick) {
    var ok = pick === b.correct;
    var letters = "ABCDEFG";
    if (pick == null) return '<div class="fb"><b class="v">Správna odpoveď: ' + letters[b.correct] + "</b>" + U.inl(b.why) + "</div>";
    return '<div class="fb ' + (ok ? "ok" : "no") + '"><b class="v">' + (ok ? "Správne." : "Nesprávne. Správna odpoveď je " + letters[b.correct] + ".") + "</b>" + U.inl(b.why) + "</div>";
  }

  /* úloha s poľami (pracovný list) */
  B.task = function (b, ctx) {
    var done = S.get("task." + b.id, false);
    var n = b._n || "";
    var html = '<div class="task' + (done ? " is-done" : "") + '" data-task="' + b.id + '"><div class="th"><span class="tn">' + n + "</span><h4>" + U.inl(b.title) + "</h4>" +
      '<label class="done-toggle"><input type="checkbox" data-act="task-done"' + (done ? " checked" : "") + "> Hotovo</label></div><div class=\"tb\">";
    html += many(b.blocks, ctx);
    (b.fields || []).forEach(function (f) {
      var v = S.get("fld." + f.id, "");
      html += '<div class="f"><label for="' + f.id + '">' + U.inl(f.label) + (f.hint ? ' <span class="hint">' + U.inl(f.hint) + "</span>" : "") + "</label>";
      if (f.rows === 1) html += '<input type="text" id="' + f.id + '" data-fld="' + f.id + '" value="' + U.esc(v) + '" placeholder="' + U.esc(f.ph || "") + '">';
      else html += '<textarea id="' + f.id + '" data-fld="' + f.id + '" rows="' + (f.rows || 4) + '" placeholder="' + U.esc(f.ph || "") + '">' + U.esc(v) + "</textarea>";
      html += '<div class="field-print" data-fp="' + f.id + '">' + U.esc(v) + "</div></div>";
    });
    if (b.selfcheck) {
      html += '<details class="acc self-check"' + (ctx.print ? " open" : "") + "><summary>" + ic("chev", "chev") + "Over sa: ukážkové riešenie / na čo sa pozrieť</summary><div class=\"ab\">" + many(b.selfcheck, ctx) + "</div></details>";
    }
    return html + "</div></div>";
  };

  B.widget = function (b, ctx) {
    var w = MZ.widgets[b.name];
    if (!w) return "<p class='mute'>[nástroj " + U.esc(b.name) + " chýba]</p>";
    if (ctx.print && w.printHtml) return w.printHtml(b.args || {});
    var title = w.title || b.title || "Nástroj";
    return '<div class="widget" data-widget="' + b.name + '"><div class="wh">' + ic(w.icon || "search") + "<span>" + U.esc(title) + '</span><span class="sp"></span></div><div class="wb" data-wb></div></div>';
  };

  /* karty nástrojov / databáz */
  B.tools = function (b) {
    var all = MZ.tools || [];
    var list = b.ids.map(function (id) { return all.filter(function (t) { return t.id === id; })[0]; }).filter(Boolean);
    return list.map(toolCard).join("");
  };
  function toolCard(t) {
    var chips = (t.access || []).map(function (a) { return '<span class="chip ' + a.k + '">' + U.esc(a.t) + "</span>"; }).join(" ");
    var dl = (t.rows || []).map(function (r) {
      var v = r[1];
      var h = Array.isArray(v) ? "<ul>" + v.map(function (i) { return "<li>" + U.inl(i) + "</li>"; }).join("") + "</ul>" : U.inl(v);
      if (r[2] === "ol") h = "<ol>" + v.map(function (i) { return "<li>" + U.inl(i) + "</li>"; }).join("") + "</ol>";
      return "<dt>" + U.esc(r[0]) + "</dt><dd>" + h + "</dd>";
    }).join("");
    var links = '<a class="btn primary sm" href="' + t.url + '" target="_blank" rel="noopener noreferrer">' + ic("ext") + "Oficiálna stránka: " + U.esc(t.host || t.url) + "</a>" +
      (t.extra || []).map(function (l) { return ' <a class="btn sm" href="' + l.u + '" target="_blank" rel="noopener noreferrer">' + ic("ext") + U.esc(l.t) + "</a>"; }).join("");
    return '<details class="tool" id="tool-' + t.id + '"><summary><span class="ti" aria-hidden="true">' + U.esc(t.abbr || t.name.slice(0, 2)) + '</span><span><h3>' + U.esc(t.name) +
      '</h3><span class="sub">' + U.inl(t.sub || "") + '</span><span class="meta" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:6px">' + chips + "</span></span>" + ic("chev", "chev") + '</summary><div class="tb"><dl>' + dl + "</dl><div class=\"btn-row\" style=\"margin-top:0\">" + links + "</div>" +
      '<div class="verif">' + ic("clock") + " " + U.inl(t.verified || "") + "</div></div></details>";
  }

  /* ---------- stránka modulu ---------- */
  var SECTIONS = [
    ["learn", "Čo sa naučíš?"],
    ["explain", "Vysvetlenie problematiky"],
    ["example", "Praktický príklad"],
    ["watch", "Na čo si dať pozor?"],
    ["tryit", "Vyskúšaj si to"],
    ["remember", "Čo si zapamätať?"],
  ];
  MZ.SECTIONS = SECTIONS;

  function numberTasks(arr) {
    var n = 0;
    (arr || []).forEach(function (b) {
      if (b && b.t === "task") b._n = ++n;
    });
  }

  MZ.render = {
    modulePage: function (m, ctx) {
      ctx = ctx || {};
      numberTasks(m.tryit);
      var h = '<article class="page module" data-mod="' + m.id + '">';
      h += '<header class="mod-head"><div class="kicker"><span>Modul ' + m.id + "</span>" + (m.min ? '<span class="time">' + ic("clock") + " asi " + m.min + " min</span>" : "") + "</div><h1>" + U.inl(m.title) + '</h1><p class="lead">' + U.inl(m.lead) + "</p>";
      if (!ctx.print) h += '<div class="toc" aria-label="Rýchla navigácia po sekciách">' + SECTIONS.map(function (s, i) { return '<a href="#/modul/' + m.id + '" data-scroll="m' + m.id + "-s" + (i + 1) + '">' + (i + 1) + ". " + s[1] + "</a>"; }).join("") + "</div>";
      h += "</header>";
      SECTIONS.forEach(function (s, i) {
        var key = s[0];
        var body = "";
        if (key === "learn") body = '<ul class="learn-list">' + m.learn.map(function (x) { return "<li>" + ic("check") + "<span>" + U.inl(x) + "</span></li>"; }).join("") + "</ul>";
        else if (key === "remember") body = '<div class="remember"><ul>' + m.remember.map(function (x) { return "<li>" + ic("flag") + "<span>" + U.inl(x) + "</span></li>"; }).join("") + "</ul></div>";
        else body = many(m[key], ctx);
        var extra = "";
        if (key === "tryit" && !ctx.print) extra = '<div class="btn-row"><button type="button" class="btn sm" data-act="print-ws">' + ic("print") + "Vytlačiť pracovný list</button></div>";
        h += '<section class="sec sec-' + key + '" id="m' + m.id + "-s" + (i + 1) + '"><h2><span class="sn">' + (i + 1) + "</span>" + s[1] + '</h2><div class="body">' + body + extra + "</div></section>";
      });
      if (!ctx.print) {
        var idx = MZ.modules.indexOf(m);
        var prev = MZ.modules[idx - 1], next = MZ.modules[idx + 1];
        h += '<div class="finish"><span class="fs" id="finish-status"></span><button class="btn accent" type="button" data-act="mod-done">' + ic("check") + "Označiť modul ako dokončený</button></div>";
        h += '<nav class="pager" aria-label="Predchádzajúci a nasledujúci modul">' +
          (prev ? '<a class="prev" href="#/modul/' + prev.id + '"><div class="pl">← Predchádzajúci modul</div><div class="pt">' + prev.id + ". " + U.inl(prev.short || prev.title) + "</div></a>" : '<a class="prev" href="#/"><div class="pl">← Úvod</div><div class="pt">Späť na začiatok</div></a>') +
          (next ? '<a class="next" href="#/modul/' + next.id + '"><div class="pl">Nasledujúci modul →</div><div class="pt">' + next.id + ". " + U.inl(next.short || next.title) + "</div></a>" : '<a class="next" href="#/zdroje"><div class="pl">Ďalej →</div><div class="pt">Použité metodické a informačné zdroje</div></a>') + "</nav>";
      }
      return h + "</article>";
    },
    toolCard: toolCard,
  };

  /* ---------- hydratácia interakcií ---------- */
  MZ.hydrate = function (root) {
    // widgety
    root.querySelectorAll("[data-widget]").forEach(function (el) {
      if (el._mounted) return;
      el._mounted = true;
      var w = MZ.widgets[el.getAttribute("data-widget")];
      if (w && w.mount) w.mount(el.querySelector("[data-wb]"), {});
    });
  };

  /* delegované udalosti – jedna sada pre celú aplikáciu */
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target : e.target.parentElement;
    if (!t) return;
    var copyBtn = t.closest('.copybox [data-act="copy"]');
    if (copyBtn) {
      var pre = copyBtn.closest(".copybox").querySelector("pre");
      U.copyText(pre.textContent).then(function (ok) {
        U.toast(ok ? "Skopírované do schránky" : "Kopírovanie sa nepodarilo – označ text a skopíruj ho ručne (Ctrl+C)");
      });
      return;
    }
    var opt = t.closest("[data-mq] .opt");
    if (opt && !opt.disabled) {
      var box = opt.closest("[data-mq]");
      var id = box.getAttribute("data-mq");
      var q = MZ.findMQ(id);
      if (!q) return;
      var pick = +opt.getAttribute("data-i");
      S.set("mq." + id, pick);
      box.querySelectorAll(".opt").forEach(function (o, i) {
        o.disabled = true;
        if (i === q.correct) o.classList.add("right");
        else if (i === pick) o.classList.add("wrong");
      });
      box.querySelector(".fb-wrap").innerHTML = mqFeedback(q, pick);
      MZ.emit && MZ.emit("mq", id);
      return;
    }
    var sc = t.closest("[data-scroll]");
    if (sc) {
      e.preventDefault();
      var target = document.getElementById(sc.getAttribute("data-scroll"));
      if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
      return;
    }
  });
  document.addEventListener("change", function (e) {
    var t = e.target;
    var chk = t.closest && t.closest("[data-chk]");
    if (chk && t.matches('input[type="checkbox"]')) {
      var id = chk.getAttribute("data-chk");
      var arr = S.get("chk." + id, []);
      arr[+t.getAttribute("data-i")] = t.checked;
      S.set("chk." + id, arr);
      var n = chk.querySelectorAll("input").length;
      var p = document.querySelector('[data-chk-prog="' + id + '"]');
      if (p) p.textContent = arr.filter(Boolean).length + " / " + n + " splnené";
      return;
    }
    if (t.matches && t.matches('[data-act="task-done"]')) {
      var task = t.closest("[data-task]");
      S.set("task." + task.getAttribute("data-task"), t.checked);
      task.classList.toggle("is-done", t.checked);
    }
  });
  document.addEventListener("input", function (e) {
    var t = e.target;
    if (t.matches && t.matches("[data-fld]")) {
      var id = t.getAttribute("data-fld");
      S.set("fld." + id, t.value);
      var fp = document.querySelector('[data-fp="' + id + '"]');
      if (fp) fp.textContent = t.value;
    }
  });

  /* vyhľadanie mini-kvízu podľa id (z obsahu modulov) */
  MZ.findMQ = function (id) {
    for (var i = 0; i < MZ.modules.length; i++) {
      var m = MZ.modules[i];
      for (var k = 0; k < SECTIONS.length; k++) {
        var arr = m[SECTIONS[k][0]];
        if (!Array.isArray(arr)) continue;
        var f = scan(arr, id);
        if (f) return f;
      }
    }
    return null;
  };
  function scan(arr, id) {
    for (var i = 0; i < arr.length; i++) {
      var b = arr[i];
      if (!b || typeof b !== "object") continue;
      if (b.t === "mq" && b.id === id) return b;
      var sub = b.blocks || (b.cols && b.cols.reduce(function (a, c) { return a.concat(c.blocks || []); }, []));
      if (sub) {
        var r = scan(sub, id);
        if (r) return r;
      }
      if (b.selfcheck) {
        var r2 = scan(b.selfcheck, id);
        if (r2) return r2;
      }
    }
    return null;
  }
})();
