/* Nové UI bloky (verzia 2): kartičky, postupné odhaľovanie, záložky, voľba možností, „cesta“, anatómia citácie,
   mriežka nástrojov, sekvenčné mini-kvízy a nová stránka modulu s lištou postupu (nahrádza ľavé menu).
   Obsah naďalej žije v js/content/*.js, tu je len prezentácia a interakcie. */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  var U = MZ.util, S = MZ.store, ic = MZ.ic, B = MZ._B, many = MZ.many;
  var uid = 0;

  /* ---------- ďalšie ikony ---------- */
  Object.assign(MZ.icons, {
    layers: '<path d="M12 3l9 5-9 5-9-5 9-5z"/><path d="M3 13l9 5 9-5"/>',
    compass: '<circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5 5-2z"/>',
    link: '<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-6 8-6s8 2 8 6"/>',
    star: '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9L12 3z"/>',
    eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
    calendar: '<path d="M4 6h16v14H4z"/><path d="M4 10h16M8 3v4M16 3v4"/>',
    scale: '<path d="M12 3v18M5 21h14M5 8h14"/><path d="M5 8l-3 7a3 3 0 0 0 6 0L5 8zM19 8l-3 7a3 3 0 0 0 6 0l-3-7z"/>',
    bolt: '<path d="M13 3L5 14h6l-1 7 8-11h-6l1-7z"/>',
    pin: '<path d="M12 21s-6-5.5-6-11a6 6 0 0 1 12 0c0 5.5-6 11-6 11z"/><circle cx="12" cy="10" r="2"/>',
    grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>',
    pencil: '<path d="M4 20l4-1 11-11-3-3L5 16l-1 4z"/>',
    heart: '<path d="M12 20s-7-4.5-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.5-7 10-7 10z"/>',
  });

  /* ---------- prompty prispôsobené téme ---------- */
  var TOPIC_PH = /^\[(DOPLŇ TÉMU|TÉMA SLOVENSKY|TÉMA)\]$/;
  MZ.topic = function () {
    return String(S.get("pb.topic", "") || "").trim();
  };
  MZ.promptHtml = function (p) {
    var topic = MZ.topic();
    return p.text.split(/(\[[^\]]+\])/).map(function (seg) {
      if (/^\[[^\]]+\]$/.test(seg)) {
        if (topic && TOPIC_PH.test(seg)) return '<mark class="filled">' + U.esc(topic) + "</mark>";
        return '<span class="ph">' + U.esc(seg) + "</span>";
      }
      return U.esc(seg);
    }).join("");
  };
  S.onChange(function (k) {
    if (k !== "pb.topic") return;
    document.querySelectorAll("pre[data-ptpl]").forEach(function (pre) {
      var p = (MZ.prompts || []).filter(function (x) { return x.id === pre.getAttribute("data-ptpl"); })[0];
      if (p) pre.innerHTML = MZ.promptHtml(p);
    });
    document.querySelectorAll("input[data-pbtopic]").forEach(function (i) { if (i !== document.activeElement) i.value = MZ.topic(); });
  });

  /* ---------- kartičky ---------- */
  function tileInner(it) {
    var chips = (it.chips || []).map(function (c) { return '<span class="chip ' + (c.k || "") + '">' + U.esc(c.t) + "</span>"; }).join("");
    return '<span class="tile-ic' + (it.mono ? " mono" : "") + '" aria-hidden="true">' + (it.mono ? U.esc(it.mono) : ic(it.ic || "check")) + '</span><span class="tile-t">' + U.inl(it.t) + "</span>" +
      (it.x ? '<span class="tile-x">' + U.inl(it.x) + "</span>" : "") + (chips ? '<span class="tile-chips">' + chips + "</span>" : "");
  }
  B.tiles = function (b, ctx) {
    var items = b.items, id = "tl" + ++uid;
    var any = items.some(function (i) { return i.more; });
    var h = '<div class="tiles' + (b.cols ? " c" + b.cols : "") + (b.num ? " numbered" : "") + '"' + (any ? ' data-tiles="' + id + '"' : "") + ">";
    items.forEach(function (it, i) {
      var cls = "tile " + (it.kind || "") + (it.tag ? " tg-" + it.tag : "");
      if (it.more && !ctx.print) h += '<button type="button" class="' + cls + ' has-more" data-tile="' + i + '" aria-expanded="false" aria-controls="' + id + "-p" + i + '">' + tileInner(it) + '<span class="tile-cue">' + ic("chev") + "Viac</span></button>";
      else h += '<div class="' + cls + '">' + tileInner(it) + "</div>";
    });
    h += "</div>";
    if (any) {
      h += '<div class="tile-panels" aria-live="polite">' + items.map(function (it, i) {
        return it.more ? '<div class="tile-more" id="' + id + "-p" + i + '" data-ps' + (ctx.print ? "" : " hidden") + '><div class="tm-head">' + U.inl(it.t) + (!ctx.print ? '<button type="button" class="btn sm" data-act="tile-close">Zavrieť</button>' : "") + "</div>" + many(it.more, ctx) + "</div>" : "";
      }).join("") + "</div>";
    }
    return h;
  };

  /* ---------- tabuľky: ako kartičky alebo zbalené ---------- */
  var tableOrig = B.table;
  function tableCards(b) {
    return '<div class="tiles c2 table-cards">' + b.rows.map(function (row) {
      return '<div class="tile tc"><span class="tile-t">' + U.inl(row[0]) + "</span><dl>" + row.slice(1).map(function (c, i) {
        return "<dt>" + U.inl(b.head[i + 1] || "") + "</dt><dd>" + U.inl(c) + "</dd>";
      }).join("") + "</dl></div>";
    }).join("") + "</div>";
  }
  B.table = function (b, ctx) {
    var inner = b.as === "cards" ? tableCards(b) : tableOrig(b, ctx);
    if (b.fold) return '<details class="acc"' + (ctx.print ? " open" : "") + "><summary>" + ic("chev", "chev") + U.inl(b.fold) + '</summary><div class="ab">' + inner + "</div></details>";
    return inner;
  };
  B.tools = function (b, ctx) { return B.toolgrid({ groups: [{ t: "", ids: b.ids }] }, ctx); };

  /* ---------- postupné odhaľovanie ---------- */
  B.reveal = function (b, ctx) {
    var n = b.items.length;
    var h = '<div class="reveal" data-reveal="1"><ol class="rv-list">' + b.items.map(function (it, i) {
      return '<li class="rv-step" data-ps' + (i && !ctx.print ? " hidden" : "") + '><span class="rv-n">' + (i + 1) + '</span><div class="rv-b">' + (it.h ? '<div class="rv-h">' + U.inl(it.h) + "</div>" : "") + (it.x ? "<p>" + U.inl(it.x) + "</p>" : "") + (it.blocks ? many(it.blocks, ctx) : "") + "</div></li>";
    }).join("") + "</ol>";
    if (!ctx.print && n > 1) h += '<div class="rv-foot"><button type="button" class="btn sm primary" data-act="rv-next">' + ic("chev") + "<span>" + U.esc(b.label || "Ukáž ďalší krok") + '</span> (<span class="rv-c">1</span>/' + n + ')</button><button type="button" class="btn sm" data-act="rv-all">Zobraziť všetko</button></div>';
    return h + "</div>";
  };

  /* ---------- záložky ---------- */
  B.tabs = function (b, ctx) {
    var id = "tb" + ++uid;
    if (ctx.print) return b.tabs.map(function (t) { return '<div class="tab-print"><h4>' + U.inl(t.t) + "</h4>" + many(t.blocks, ctx) + "</div>"; }).join("");
    return '<div class="tabs2" data-tabs><div class="tab-list" role="tablist">' + b.tabs.map(function (t, i) {
      return '<button type="button" role="tab" id="' + id + "-t" + i + '" aria-controls="' + id + "-p" + i + '" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" data-tab="' + i + '">' + U.inl(t.t) + "</button>";
    }).join("") + "</div>" + b.tabs.map(function (t, i) {
      return '<div class="tab-panel" role="tabpanel" id="' + id + "-p" + i + '" aria-labelledby="' + id + "-t" + i + '" data-ps' + (i ? " hidden" : "") + ">" + many(t.blocks, ctx) + "</div>";
    }).join("") + "</div>";
  };

  /* ---------- voľba možnosti (bez hodnotenia) ---------- */
  B.choice = function (b, ctx) {
    var h = '<div class="choice" data-choice>' + (b.q ? '<p class="ch-q">' + U.inl(b.q) + "</p>" : "") + '<div class="pill-row" role="group" aria-label="' + U.esc(b.q || "Voľba") + '">' +
      b.options.map(function (o, i) { return '<button type="button" class="pill" data-ch="' + i + '" aria-pressed="false">' + U.inl(o.t) + "</button>"; }).join("") + '</div><div class="ch-out" aria-live="polite">' +
      b.options.map(function (o, i) {
        return '<div class="ch-panel" data-ch-p="' + i + '" data-ps' + (ctx.print ? "" : " hidden") + (ctx.print ? "" : "") + ">" + (ctx.print ? "<h4>" + U.inl(o.t) + "</h4>" : "") + (o.x ? "<p>" + U.inl(o.x) + "</p>" : "") + (o.items ? "<ul>" + o.items.map(function (x) { return "<li>" + U.inl(x) + "</li>"; }).join("") + "</ul>" : "") + (o.blocks ? many(o.blocks, ctx) : "") + "</div>";
      }).join("") + "</div></div>";
    return h;
  };

  /* ---------- cesta (vizuálna postupnosť krokov) ---------- */
  B.journey = function (b, ctx) {
    var id = "jn" + ++uid;
    var h = '<div class="journey-wrap">';
    if (b.topicInput && !ctx.print) h += '<div class="topic-box"><label for="' + id + 't">Moja téma <span class="hint">(voliteľné: prompty na ceste sa prispôsobia)</span></label><input type="text" id="' + id + 't" data-pbtopic placeholder="napr. využitie AI pri vzdelávaní zamestnancov" value="' + U.esc(MZ.topic()) + '"></div>';
    h += '<ol class="journey">' + b.steps.map(function (s, i) {
      var open = i === 0 && !ctx.print;
      return '<li class="jn-step"><span class="jn-node" aria-hidden="true">' + (i + 1) + '</span><div class="jn-card"><button type="button" class="jn-head" data-jn aria-expanded="' + (open || ctx.print) + '" aria-controls="' + id + "-b" + i + '"' + (ctx.print ? " tabindex=\"-1\"" : "") + '><span class="jn-ic" aria-hidden="true">' + ic(s.ic || "target") + '</span><span class="jn-tx"><span class="jn-t">' + U.inl(s.t) + '</span><span class="jn-x">' + U.inl(s.x || "") + '</span><span class="jn-roles">' +
        (s.ai ? '<span class="role ai">' + ic("ai") + "AI: " + U.inl(s.ai) + "</span>" : "") + (s.you ? '<span class="role you">' + ic("user") + "Ty: " + U.inl(s.you) + "</span>" : "") + '</span></span><span class="jn-chev" aria-hidden="true">' + ic("chev") + '</span></button><div class="jn-body" id="' + id + "-b" + i + '" data-ps' + (open || ctx.print ? "" : " hidden") + ">" + many(s.blocks, Object.assign({}, ctx, { nonum: true })) + "</div></div></li>";
    }).join("") + "</ol></div>";
    return h;
  };

  /* ---------- anatómia záznamu ---------- */
  B.anatomy = function (b, ctx) {
    if (ctx.print) return '<div class="anat"><p class="an-rec static">' + b.parts.map(function (p, i) { return '<span class="an-part an' + (i % 8) + '">' + U.esc(p.text) + "</span>"; }).join(" ") + "</p><ul>" + b.parts.map(function (p) { return "<li><strong>" + U.inl(p.label) + ":</strong> " + U.inl(p.x) + "</li>"; }).join("") + "</ul></div>";
    return '<div class="anat" data-anat><div class="an-rec" role="group" aria-label="Časti bibliografického záznamu">' + b.parts.map(function (p, i) {
      return '<button type="button" class="an-part an' + (i % 8) + '" data-an="' + i + '" aria-pressed="' + (i === 0) + '">' + U.esc(p.text) + "</button>";
    }).join(" ") + '</div><div class="an-out" aria-live="polite">' + b.parts.map(function (p, i) {
      return '<div class="an-exp" data-an-p="' + i + '" data-ps' + (i ? " hidden" : "") + "><strong>" + U.inl(p.label) + "</strong>" + U.inl(p.x) + "</div>";
    }).join("") + "</div></div>";
  };

  /* ---------- citácia v texte → záznam na konci ---------- */
  B.citeflow = function (b) {
    return '<div class="citeflow" data-citeflow><div class="cf-box cf-text"><div class="cf-label">' + ic("doc") + 'V TEXTE PRÁCE</div><p>' + U.esc(b.before) + ' <button type="button" class="cf-cite" aria-pressed="false">' + U.esc(b.cite) + "</button>" + U.esc(b.after || "") + '</p><div class="cf-note">' + U.inl(b.noteText || "Krátka značka: autor a rok.") + '</div></div><div class="cf-arrow" aria-hidden="true">' + ic("chev") + '<span>odkazuje na</span></div><div class="cf-box cf-rec"><div class="cf-label">' + ic("list") + 'NA KONCI DOKUMENTU: ZOZNAM POUŽITEJ LITERATÚRY</div><p class="cf-record">' + b.record + '</p><div class="cf-note">' + U.inl(b.noteRec || "Úplný bibliografický záznam: všetky údaje na dohľadanie zdroja.") + "</div></div></div>";
  };

  /* ---------- nástroje: kartičky s logom (monogram) a ikonou ---------- */
  var CAT_ICON = { scholar: "search", wos: "db", scopus: "db", s2: "search", openalex: "globe", crossref: "link", eurostat: "chart", susr: "chart", inst: "book", ukzu: "book", doaj: "shield", chatgpt: "ai", claude: "ai", perplexity: "search", undermind: "target", others: "layers", zotero: "list", mybib: "quote" };
  function toolBody(t) {
    var chips = (t.access || []).map(function (a) { return '<span class="chip ' + a.k + '">' + U.esc(a.t) + "</span>"; }).join(" ");
    var dl = (t.rows || []).map(function (r) {
      var v = r[1];
      var h = Array.isArray(v) ? "<ul>" + v.map(function (i) { return "<li>" + U.inl(i) + "</li>"; }).join("") + "</ul>" : U.inl(v);
      if (r[2] === "ol") h = "<ol>" + v.map(function (i) { return "<li>" + U.inl(i) + "</li>"; }).join("") + "</ol>";
      return "<dt>" + U.esc(r[0]) + "</dt><dd>" + h + "</dd>";
    }).join("");
    var links = '<a class="btn primary sm" href="' + t.url + '" target="_blank" rel="noopener noreferrer">' + ic("ext") + "Oficiálna stránka: " + U.esc(t.host || t.url) + "</a>" +
      (t.extra || []).map(function (l) { return ' <a class="btn sm" href="' + l.u + '" target="_blank" rel="noopener noreferrer">' + ic("ext") + U.esc(l.t) + "</a>"; }).join("");
    return '<div class="tp-head"><span class="tile-ic mono" aria-hidden="true">' + U.esc(t.abbr || t.name.slice(0, 2)) + '</span><div><h3>' + U.esc(t.name) + '</h3><div class="tp-sub">' + U.inl(t.sub || "") + '</div><div class="tile-chips">' + chips + "</div></div></div><dl>" + dl + '</dl><div class="btn-row" style="margin-top:12px">' + links + '</div><div class="verif">' + ic("clock") + " " + U.inl(t.verified || "") + "</div>";
  }
  MZ.render.toolBody = toolBody;
  B.toolgrid = function (b, ctx) {
    var h = "";
    b.groups.forEach(function (g) {
      var tools = g.ids.map(function (id) { return MZ.tool(id); }).filter(Boolean);
      h += '<section class="tg-group"><div class="tg-head"><h4 class="tg-h">' + U.inl(g.t) + "</h4>" + (g.x ? '<p class="tg-x">' + U.inl(g.x) + "</p>" : "") + '</div><div class="tiles tools c' + (g.cols || 3) + '">' + tools.map(function (t) {
        var chips = (t.access || []).slice(0, 2).map(function (a) { return '<span class="chip ' + a.k + '">' + U.esc(a.t) + "</span>"; }).join("");
        var inner = '<span class="tile-top"><span class="tile-ic mono" aria-hidden="true">' + U.esc(t.abbr || t.name.slice(0, 2)) + '</span><span class="tile-cat" aria-hidden="true">' + ic(CAT_ICON[t.id] || "globe") + '</span></span><span class="tile-t">' + U.esc(t.name) + '</span><span class="tile-x">' + U.inl(t.sub || "") + '</span><span class="tile-chips">' + chips + "</span>";
        return ctx.print ? '<div class="tile tool-tile">' + inner + "</div>" : '<button type="button" class="tile tool-tile has-more" id="tool-' + t.id + '" data-tool="' + t.id + '" aria-expanded="false">' + inner + '<span class="tile-cue">' + ic("chev") + "Podrobnosti</span></button>";
      }).join("") + "</div>";
      if (ctx.print) h += tools.map(function (t) { return '<div class="tool-panel print">' + toolBody(t) + "</div>"; }).join("");
      else h += '<div class="tool-panel" hidden aria-live="polite"></div>';
      h += "</section>";
    });
    return h;
  };
  MZ.openTool = function (id) {
    var tile = document.getElementById("tool-" + id);
    if (!tile) return false;
    if (tile.getAttribute("aria-expanded") !== "true") tile.click();
    tile.closest(".tg-group").scrollIntoView({ behavior: "smooth", block: "start" });
    return true;
  };

  /* ---------- mini-kvízy po jednom ---------- */
  B.mqseq = function (b, ctx) {
    var ids = b.items.map(function (i) { return i.id; });
    return '<div class="mqseq" data-mqseq="' + ids.join(",") + '"><div class="mqs-head"><span class="mqs-title">' + ic("target") + U.esc(b.title || "Rýchla kontrola") + ' <span class="mqs-sub">po jednej otázke</span></span><span class="mqs-dots"></span></div>' +
      b.items.map(function (it) { return '<div class="mqs-item" data-ps' + (ctx.print ? "" : " hidden") + ">" + B.mq(it, ctx) + "</div>"; }).join("") + '<div class="mqs-foot" aria-live="polite"></div></div>';
  };
  function seqState(el) {
    var ids = el.getAttribute("data-mqseq").split(",");
    var picks = ids.map(function (id) { return S.get("mq." + id, null); });
    return { ids: ids, picks: picks, firstOpen: picks.indexOf(null) };
  }
  function seqUpdate(el, goTo) {
    var st = seqState(el), n = st.ids.length;
    var cur = goTo !== undefined ? goTo : el.hasAttribute("data-cur") ? +el.getAttribute("data-cur") : st.firstOpen === -1 ? n : st.firstOpen;
    if (cur > n) cur = n;
    el.setAttribute("data-cur", cur);
    el.querySelectorAll(".mqs-item").forEach(function (it, i) { it.hidden = i !== cur; });
    var okN = 0;
    var dots = st.ids.map(function (id, i) {
      var q = MZ.findMQ(id), p = st.picks[i];
      var cls = p == null ? (i === cur ? "cur" : "todo") : p === q.correct ? "ok" : "bad";
      if (p != null && p === q.correct) okN++;
      var can = p != null || i === st.firstOpen;
      return '<button type="button" class="dot ' + cls + (i === cur ? " now" : "") + '" data-dot="' + i + '"' + (can ? "" : " disabled") + ' aria-label="Otázka ' + (i + 1) + (p == null ? "" : p === q.correct ? ": správne" : ": nesprávne") + '"' + (i === cur ? ' aria-current="step"' : "") + ">" + (p == null ? i + 1 : p === q.correct ? "✓" : "✗") + "</button>";
    }).join("");
    el.querySelector(".mqs-dots").innerHTML = dots;
    var foot = el.querySelector(".mqs-foot");
    if (cur >= n) {
      foot.innerHTML = '<div class="mqs-res"><span class="mqs-score">' + okN + " / " + n + '</span><span>správnych odpovedí. ' + (okN === n ? "Výborne!" : "Klikni na bodku hore a pozri si vysvetlenia, alebo si kontrolu zopakuj.") + '</span><button type="button" class="btn sm" data-act="mqs-reset">' + ic("refresh") + "Zopakovať kontrolu</button></div>";
      el.querySelectorAll(".mqs-item").forEach(function (it) { it.hidden = true; });
    } else if (st.picks[cur] != null) {
      foot.innerHTML = '<button type="button" class="btn primary sm" data-act="mqs-next">' + (cur === n - 1 ? "Zobraziť výsledok" : "Ďalšia otázka") + " " + ic("chev") + "</button>";
    } else {
      foot.innerHTML = '<span class="mqs-hint">Vyber odpoveď. Ďalšia otázka sa ukáže po odpovedi.</span>';
    }
  }
  MZ.onMQ = function (box) {
    var seq = box.closest(".mqseq");
    if (seq) seqUpdate(seq);
  };
  function initSeqs(root) {
    root.querySelectorAll(".mqseq").forEach(function (el) { if (!el.hasAttribute("data-init")) { el.setAttribute("data-init", "1"); seqUpdate(el); } });
  }

  /* ---------- sekcie modulu ---------- */
  var SEC_LABELS = ["Cieľ", "Vysvetlenie", "Príklad", "Pozor", "Vyskúšaj", "Zhrnutie"];
  function numberTasks(arr) {
    var n = 0;
    (arr || []).forEach(function (b) { if (b && b.t === "task") b._n = ++n; });
  }
  function calloutToPit(b, ctx) {
    var k = b.kind || "info";
    var inner = "";
    if (b.x) inner += "<p>" + U.inl(b.x) + "</p>";
    if (b.items) inner += "<ul>" + b.items.map(function (i) { return "<li>" + U.inl(i) + "</li>"; }).join("") + "</ul>";
    if (b.blocks) inner += many(b.blocks, ctx);
    var icn = { info: "info", warn: "alert", bad: "alert", tip: "bulb" }[k] || "info";
    return '<div class="pit ' + k + '"><span class="pit-ic" aria-hidden="true">' + ic(icn) + '</span><div class="pit-b"><div class="pit-t">' + U.inl(b.title || "") + "</div>" + inner + "</div></div>";
  }
  function tryitBody(m, ctx) {
    var out = "", groups = {}, order = [], tasks = [], placed = {};
    var items = m.tryit || [];
    items.forEach(function (b) {
      if (b.t === "mq") { var g = b.group || "main"; if (!groups[g]) { groups[g] = []; order.push(g); } groups[g].push(b); }
      else if (b.t === "task") tasks.push(b);
    });
    items.forEach(function (b) {
      if (b.t === "mq") {
        var g = b.group || "main";
        if (!placed[g]) { placed[g] = true; out += B.mqseq({ items: groups[g], title: groups[g][0].groupTitle }, ctx); }
      } else if (b.t !== "task") out += MZ.block(b, ctx);
    });
    if (tasks.length) {
      out += '<details class="acc homework"' + (ctx.print ? " open" : "") + '><summary>' + ic("chev", "chev") + '<span class="hw-t">' + ic("pencil") + 'Úlohy na doma</span><span class="badge opt">dobrovoľné</span><span class="hw-n">' + tasks.length + (tasks.length === 1 ? " úloha" : tasks.length < 5 ? " úlohy" : " úloh") + '</span></summary><div class="ab"><p class="mute hw-note">Tieto úlohy nie sú povinné. Pomôžu ti precvičiť si učivo vlastnou prácou. Odpovede sa ukladajú v prehliadači.</p>' + many(tasks, ctx) +
        (!ctx.print ? '<div class="btn-row"><button type="button" class="btn sm" data-act="print-ws">' + ic("print") + "Vytlačiť pracovný list</button></div>" : "") + "</div></details>";
    }
    return out;
  }
  function modbarHtml(m) {
    return '<div class="modbar" role="navigation" aria-label="Postup modulom"><div class="mb-top"><span class="mb-title"><span class="mb-no">Modul ' + m.id + "</span> " + U.inl(m.short || m.title) + '</span><div class="mb-prog" role="progressbar" aria-label="Postup v module" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0"><i></i></div><span class="mb-pct">0 %</span></div><ol class="mb-secs">' +
      SEC_LABELS.map(function (l, i) { return '<li><a href="#/modul/' + m.id + '" data-scroll="m' + m.id + "-s" + (i + 1) + '" data-sec="' + i + '"><span class="mb-n">' + (i + 1) + '</span><span class="mb-l">' + l + "</span></a></li>"; }).join("") + "</ol></div>";
  }
  MZ.render.modulePage = function (m, ctx) {
    ctx = ctx || {};
    numberTasks(m.tryit);
    var H = ["Čo sa naučíš?", "Vysvetlenie problematiky", "Praktický príklad", "Na čo si dať pozor?", "Vyskúšaj si to", "Čo si zapamätať?"];
    var h = '<article class="page module" data-mod="' + m.id + '"><header class="mod-head"><div class="kicker"><span>Modul ' + m.id + "</span>" + (m.min ? '<span class="time">' + ic("clock") + " asi " + m.min + " min</span>" : "") + (m.badge ? '<span class="badge ' + m.badge.k + '">' + U.esc(m.badge.t) + "</span>" : "") + "</div><h1>" + U.inl(m.title) + '</h1><p class="lead">' + U.inl(m.lead) + "</p></header>";
    if (!ctx.print) h += modbarHtml(m);
    H.forEach(function (title, i) {
      var key = MZ.SECTIONS[i][0], body;
      if (key === "learn") body = '<ul class="learn-tiles">' + m.learn.map(function (x) { return "<li>" + ic("check") + "<span>" + U.inl(x) + "</span></li>"; }).join("") + "</ul>";
      else if (key === "remember") body = '<ol class="sum-grid">' + m.remember.map(function (x, j) { return '<li><span class="sn">' + (j + 1) + "</span><span>" + U.inl(x) + "</span></li>"; }).join("") + "</ol>";
      else if (key === "watch") body = '<div class="pits">' + (m.watch || []).map(function (b) { return b.t === "callout" ? calloutToPit(b, ctx) : MZ.block(b, ctx); }).join("") + "</div>";
      else if (key === "tryit") body = tryitBody(m, ctx);
      else body = many(m[key], ctx);
      h += '<section class="sec sec-' + key + '" id="m' + m.id + "-s" + (i + 1) + '"><h2><span class="sn">' + (i + 1) + "</span>" + title + (key === "remember" ? ' <span class="h-sub">Zhrnutie modulu</span>' : "") + '</h2><div class="body">' + body + "</div></section>";
    });
    if (!ctx.print) {
      var idx = MZ.modules.indexOf(m), prev = MZ.modules[idx - 1], next = MZ.modules[idx + 1];
      h += '<div class="finish"><span class="fs" id="finish-status"></span><button class="btn accent" type="button" data-act="mod-done">' + ic("check") + "Označiť modul ako dokončený</button></div>";
      h += '<nav class="pager" aria-label="Predchádzajúci a nasledujúci modul">' +
        (prev ? '<a class="prev" href="#/modul/' + prev.id + '"><div class="pl">← Predchádzajúci modul</div><div class="pt">' + prev.id + ". " + U.inl(prev.short || prev.title) + "</div></a>" : '<a class="prev" href="#/"><div class="pl">← Úvod</div><div class="pt">Späť na začiatok</div></a>') +
        (next ? '<a class="next" href="#/modul/' + next.id + '"><div class="pl">Nasledujúci modul →</div><div class="pt">' + next.id + ". " + U.inl(next.short || next.title) + "</div></a>" : '<a class="next" href="#/zdroje"><div class="pl">Ďalej →</div><div class="pt">Použité metodické a informačné zdroje</div></a>') + "</nav>";
    }
    return h + "</article>";
  };

  /* ---------- postup modulom (lišta) ---------- */
  function prog() { return S.get("progress", {}); }
  function quizFrac(m) {
    var mqs = (m.tryit || []).filter(function (b) { return b.t === "mq"; });
    if (mqs.length) return mqs.filter(function (b) { return S.get("mq." + b.id, null) != null; }).length / mqs.length;
    if (m.id === 10) { var q = S.get("quiz.state", null); return q && q.answers ? Object.keys(q.answers).length / MZ.quiz.length : 0; }
    if (m.id === 9 && MZ._wsInternals) { try { var d = S.get("ws.data", null); if (!d) return 0; return MZ._wsInternals.stepDone(Object.assign(MZ._wsInternals.blank(), d)).filter(Boolean).length / 10; } catch (e) { return 0; } }
    return null;
  }
  MZ.modPct = function (id) {
    var m = MZ.modules.filter(function (x) { return x.id === id; })[0];
    var p = prog()[id] || {};
    if (p.done) return 100;
    var sec = (p.sec || []).filter(Boolean).length / 6;
    var qf = m ? quizFrac(m) : null;
    return Math.round(100 * (qf === null ? sec : 0.7 * sec + 0.3 * qf));
  };
  MZ.modbar = {
    init: function (article) {
      this.article = article;
      this.id = +article.getAttribute("data-mod");
      this.update(true);
    },
    scan: function () {
      var a = this.article;
      if (!a || !a.isConnected) return;
      var bar = a.querySelector(".modbar");
      if (!bar) return;
      var edge = bar.getBoundingClientRect().bottom + 24, vh = window.innerHeight;
      var secs = a.querySelectorAll(".sec"), active = 0, changed = false;
      var p = prog(), cur = p[this.id] || {}, seen = (cur.sec || [0, 0, 0, 0, 0, 0]).slice(0, 6);
      while (seen.length < 6) seen.push(0);
      secs.forEach(function (s, i) {
        var r = s.getBoundingClientRect();
        if (r.top <= edge) active = i;
        if (r.top < vh * 0.4 && !seen[i]) { seen[i] = 1; changed = true; }
      });
      // na konci stránky je aktívna posledná sekcia
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        active = secs.length - 1;
        if (!seen[secs.length - 1]) { seen[secs.length - 1] = 1; changed = true; }
      }
      this.active = active;
      if (changed) { p[this.id] = Object.assign({}, cur, { sec: seen, seen: true }); S.set("progress", p); }
      this.update();
    },
    update: function () {
      var a = this.article;
      if (!a || !a.isConnected) return;
      var bar = a.querySelector(".modbar");
      if (!bar) return;
      var pct = MZ.modPct(this.id), seen = (prog()[this.id] || {}).sec || [];
      bar.querySelector(".mb-prog i").style.width = pct + "%";
      bar.querySelector(".mb-prog").setAttribute("aria-valuenow", String(pct));
      bar.querySelector(".mb-pct").textContent = pct + " %";
      var act = this.active || 0;
      bar.querySelectorAll("[data-sec]").forEach(function (l, i) {
        l.classList.toggle("seen", !!seen[i]);
        l.classList.toggle("active", i === act);
        if (i === act) l.setAttribute("aria-current", "location"); else l.removeAttribute("aria-current");
      });
      if (MZ.chromeUpdate) MZ.chromeUpdate();
    },
  };
  var scrollT = null;
  window.addEventListener("scroll", function () {
    if (scrollT || !MZ.modbar.article) return;
    scrollT = requestAnimationFrame(function () { scrollT = null; MZ.modbar.scan(); });
  }, { passive: true });
  window.addEventListener("resize", function () { if (MZ.modbar.article) MZ.modbar.scan(); });

  /* ---------- hydratácia nových blokov ---------- */
  var hydrate0 = MZ.hydrate;
  MZ.hydrate = function (root) {
    hydrate0(root);
    initSeqs(root);
  };

  /* ---------- delegované udalosti nových blokov ---------- */
  document.addEventListener("click", function (e) {
    var t = e.target.closest ? e.target : e.target.parentElement;
    if (!t || !t.closest) return;
    var tile = t.closest("[data-tile]");
    if (tile) {
      var wrap = tile.closest(".tiles"), panels = wrap.nextElementSibling;
      var i = tile.getAttribute("data-tile"), was = tile.getAttribute("aria-expanded") === "true";
      wrap.querySelectorAll("[data-tile]").forEach(function (x) { x.setAttribute("aria-expanded", "false"); x.classList.remove("on"); });
      panels.querySelectorAll(".tile-more").forEach(function (x) { x.hidden = true; });
      if (!was) {
        tile.setAttribute("aria-expanded", "true"); tile.classList.add("on");
        var p = panels.querySelector("#" + wrap.getAttribute("data-tiles") + "-p" + i); p.hidden = false;
        p.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      return;
    }
    if (t.closest('[data-act="tile-close"]')) {
      var pan = t.closest(".tile-panels"), w2 = pan.previousElementSibling;
      pan.querySelectorAll(".tile-more").forEach(function (x) { x.hidden = true; });
      w2.querySelectorAll("[data-tile]").forEach(function (x) { x.setAttribute("aria-expanded", "false"); x.classList.remove("on"); });
      return;
    }
    var rv = t.closest('[data-act="rv-next"],[data-act="rv-all"]');
    if (rv) {
      var box = rv.closest(".reveal"), steps = box.querySelectorAll(".rv-step");
      var hid = Array.prototype.filter.call(steps, function (s) { return s.hidden; });
      if (rv.getAttribute("data-act") === "rv-all") hid.forEach(function (s) { s.hidden = false; });
      else if (hid.length) { hid[0].hidden = false; hid[0].scrollIntoView({ behavior: "smooth", block: "nearest" }); }
      var shown = Array.prototype.filter.call(steps, function (s) { return !s.hidden; }).length;
      var c = box.querySelector(".rv-c"); if (c) c.textContent = shown;
      if (shown === steps.length) { var f = box.querySelector(".rv-foot"); if (f) f.hidden = true; }
      return;
    }
    var tab = t.closest("[data-tab]");
    if (tab) { selectTab(tab); return; }
    var ch = t.closest("[data-ch]");
    if (ch) {
      var cw = ch.closest(".choice"), idx = ch.getAttribute("data-ch");
      cw.querySelectorAll("[data-ch]").forEach(function (b) { b.setAttribute("aria-pressed", String(b === ch)); });
      cw.querySelectorAll(".ch-panel").forEach(function (p) { p.hidden = p.getAttribute("data-ch-p") !== idx; });
      return;
    }
    var jn = t.closest("[data-jn]");
    if (jn) {
      var body = document.getElementById(jn.getAttribute("aria-controls")), open = jn.getAttribute("aria-expanded") === "true";
      jn.setAttribute("aria-expanded", String(!open)); body.hidden = open;
      return;
    }
    var an = t.closest("[data-an]");
    if (an) {
      var aw = an.closest("[data-anat]"), ai = an.getAttribute("data-an");
      aw.querySelectorAll("[data-an]").forEach(function (b) { b.setAttribute("aria-pressed", String(b === an)); });
      aw.querySelectorAll("[data-an-p]").forEach(function (p) { p.hidden = p.getAttribute("data-an-p") !== ai; });
      return;
    }
    var cite = t.closest(".cf-cite");
    if (cite) {
      var cf = cite.closest(".citeflow"), on = cite.getAttribute("aria-pressed") !== "true";
      cite.setAttribute("aria-pressed", String(on)); cf.classList.toggle("on", on);
      return;
    }
    var tool = t.closest("[data-tool]");
    if (tool) {
      var g = tool.closest(".tg-group"), pn = g.querySelector(".tool-panel"), tid = tool.getAttribute("data-tool"), was2 = tool.getAttribute("aria-expanded") === "true";
      g.querySelectorAll("[data-tool]").forEach(function (x) { x.setAttribute("aria-expanded", "false"); x.classList.remove("on"); });
      document.querySelectorAll(".tg-group .tool-panel").forEach(function (x) { if (x !== pn) x.hidden = true; });
      document.querySelectorAll(".tg-group [data-tool]").forEach(function (x) { if (x.closest(".tg-group") !== g) { x.setAttribute("aria-expanded", "false"); x.classList.remove("on"); } });
      if (was2) pn.hidden = true;
      else {
        pn.innerHTML = toolBody(MZ.tool(tid)) + '<div class="btn-row"><button type="button" class="btn sm" data-act="tool-close">Zavrieť</button></div>';
        pn.hidden = false; tool.setAttribute("aria-expanded", "true"); tool.classList.add("on");
        pn.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
      return;
    }
    if (t.closest('[data-act="tool-close"]')) {
      var pn2 = t.closest(".tool-panel"), g2 = pn2.closest(".tg-group");
      pn2.hidden = true; g2.querySelectorAll("[data-tool]").forEach(function (x) { x.setAttribute("aria-expanded", "false"); x.classList.remove("on"); });
      return;
    }
    var nx = t.closest('[data-act="mqs-next"]');
    if (nx) { var s1 = nx.closest(".mqseq"); seqUpdate(s1, +s1.getAttribute("data-cur") + 1); s1.scrollIntoView({ behavior: "smooth", block: "nearest" }); return; }
    var dot = t.closest("[data-dot]");
    if (dot && !dot.disabled) { seqUpdate(dot.closest(".mqseq"), +dot.getAttribute("data-dot")); return; }
    var rs = t.closest('[data-act="mqs-reset"]');
    if (rs) {
      var s2 = rs.closest(".mqseq");
      if (!window.confirm("Zopakovať rýchlu kontrolu? Predchádzajúce odpovede sa vymažú.")) return;
      var ids = s2.getAttribute("data-mqseq").split(",");
      ids.forEach(function (id) { S.del("mq." + id); });
      var wrap2 = document.createElement("div");
      wrap2.innerHTML = B.mqseq({ items: ids.map(function (id) { return MZ.findMQ(id); }) }, {});
      var fresh = wrap2.firstChild; s2.replaceWith(fresh); seqUpdate(fresh, 0);
      MZ.emit && MZ.emit("mq");
      return;
    }
  });
  function selectTab(tab) {
    var list = tab.closest(".tab-list"), box = tab.closest("[data-tabs]"), idx = tab.getAttribute("data-tab");
    list.querySelectorAll("[data-tab]").forEach(function (b) { var on = b === tab; b.setAttribute("aria-selected", String(on)); b.tabIndex = on ? 0 : -1; });
    box.querySelectorAll(":scope > .tab-panel").forEach(function (p, i) { p.hidden = String(i) !== idx; });
  }
  document.addEventListener("keydown", function (e) {
    var tab = e.target.closest && e.target.closest("[data-tab]");
    if (tab && (e.key === "ArrowRight" || e.key === "ArrowLeft")) {
      var tabs = Array.prototype.slice.call(tab.parentNode.querySelectorAll("[data-tab]"));
      var n = tabs[(tabs.indexOf(tab) + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
      n.focus(); selectTab(n); e.preventDefault();
    }
  });
  document.addEventListener("input", function (e) {
    if (e.target.matches && e.target.matches("input[data-pbtopic]")) S.set("pb.topic", e.target.value);
  });
})();
