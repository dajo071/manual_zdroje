/* Lokálne ukladanie (localStorage) s bezpečným fallbackom do pamäte.
   Nič sa neodosiela na server. Kľúče majú predponu "mz1.". */
(function () {
  var MZ = (window.MZ = window.MZ || {});
  var P = "mz1.";
  var mem = {};
  var ok = true;
  try {
    localStorage.setItem(P + "_t", "1");
    localStorage.removeItem(P + "_t");
  } catch (e) {
    ok = false;
  }
  var listeners = [];

  function rawGet(k) {
    if (Object.prototype.hasOwnProperty.call(mem, P + k)) return mem[P + k];
    if (!ok) return null;
    try {
      return localStorage.getItem(P + k);
    } catch (e) {
      return null;
    }
  }
  function rawSet(k, s) {
    try {
      if (ok) {
        localStorage.setItem(P + k, s);
        delete mem[P + k];
        return;
      }
    } catch (e) {
      /* kvóta / blokované – spadneme do pamäte */
    }
    mem[P + k] = s;
  }

  var Store = {
    get persistent() {
      return ok;
    },
    get: function (k, d) {
      var raw = rawGet(k);
      if (raw == null) return d;
      try {
        return JSON.parse(raw);
      } catch (e) {
        return d;
      }
    },
    set: function (k, v) {
      rawSet(k, JSON.stringify(v));
      listeners.forEach(function (fn) {
        try {
          fn(k, v);
        } catch (e) {}
      });
    },
    del: function (k) {
      delete mem[P + k];
      if (ok) {
        try {
          localStorage.removeItem(P + k);
        } catch (e) {}
      }
    },
    keys: function () {
      var out = {};
      Object.keys(mem).forEach(function (k) {
        out[k.slice(P.length)] = 1;
      });
      if (ok) {
        try {
          for (var i = 0; i < localStorage.length; i++) {
            var k = localStorage.key(i);
            if (k && k.indexOf(P) === 0) out[k.slice(P.length)] = 1;
          }
        } catch (e) {}
      }
      return Object.keys(out).filter(function (k) {
        return k.charAt(0) !== "_";
      });
    },
    onChange: function (fn) {
      listeners.push(fn);
    },
    /* export celého stavu (všetky kľúče) */
    exportAll: function () {
      var o = {};
      Store.keys().forEach(function (k) {
        o[k] = Store.get(k);
      });
      return o;
    },
    importAll: function (o) {
      Object.keys(o || {}).forEach(function (k) {
        Store.set(k, o[k]);
      });
    },
    clearAll: function () {
      Store.keys().forEach(Store.del);
    },
  };
  MZ.store = Store;
})();
