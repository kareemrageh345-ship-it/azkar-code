// بدء من جديد كأول مرة بطلب كريم
(function (root) {
  "use strict";

  var KEY_PREFIX = "azkar_";
  var DB_PREFIX = "azkar-";
  var KNOWN_DBS = ["azkar-offline-texts-v1"];
  var CACHE_PREFIX = "azkar-";
  var SHELL_PREFIX = "azkar-shell-";
  var CONFIRM_MS = 6000;

  function $(id) { return document.getElementById(id); }

  function isProgramKey(key) {
    return typeof key === "string" && key.indexOf(KEY_PREFIX) === 0;
  }

  function clearStorage(storage) {
    var removed = 0;
    if (!storage) return removed;
    var keys = [];
    try {
      for (var i = 0; i < storage.length; i++) keys.push(storage.key(i));
    } catch (e) { return removed; }
    keys.forEach(function (key) {
      if (!isProgramKey(key)) return;
      try { storage.removeItem(key); removed++; } catch (e) {}
    });
    return removed;
  }

  function deleteDb(idb, name) {
    return new Promise(function (resolve) {
      var settled = false;
      function done(ok) { if (!settled) { settled = true; resolve(ok); } }
      var openReq;
      try { openReq = idb.open(name); } catch (e) { done(false); return; }
      openReq.onerror = function () { done(false); };
      openReq.onsuccess = function () {
        var db = openReq.result;
        var names = [];
        try {
          for (var i = 0; i < db.objectStoreNames.length; i++) {
            names.push(db.objectStoreNames[i]);
          }
        } catch (e) {}
        function drop() {
          try { db.close(); } catch (e) {}
          var del;
          try { del = idb.deleteDatabase(name); } catch (e) { done(true); return; }
          del.onsuccess = function () { done(true); };
          del.onerror = function () { done(true); };
          del.onblocked = function () { done(true); };
          setTimeout(function () { done(true); }, 1500);
        }
        if (!names.length) { drop(); return; }
        try {
          var tx = db.transaction(names, "readwrite");
          names.forEach(function (n) { tx.objectStore(n).clear(); });
          tx.oncomplete = drop;
          tx.onerror = drop;
          tx.onabort = drop;
        } catch (e) { drop(); }
      };
      setTimeout(function () { done(false); }, 3000);
    });
  }

  function clearDatabases(idb) {
    if (!idb) return Promise.resolve(0);
    var names = KNOWN_DBS.slice();
    var listed = (typeof idb.databases === "function")
      ? idb.databases().then(function (list) {
          (list || []).forEach(function (info) {
            var name = info && info.name;
            if (name && name.indexOf(DB_PREFIX) === 0 && names.indexOf(name) === -1) {
              names.push(name);
            }
          });
        }).catch(function () {})
      : Promise.resolve();
    return listed.then(function () {
      return Promise.all(names.map(function (name) { return deleteDb(idb, name); }));
    }).then(function (results) {
      return results.filter(Boolean).length;
    });
  }

  function clearCaches(cacheStorage) {
    if (!cacheStorage || typeof cacheStorage.keys !== "function") {
      return Promise.resolve(0);
    }
    return cacheStorage.keys().then(function (names) {
      var targets = (names || []).filter(function (name) {
        return name.indexOf(CACHE_PREFIX) === 0 &&
               name.indexOf(SHELL_PREFIX) !== 0;
      });
      return Promise.all(targets.map(function (name) {
        return cacheStorage.delete(name).catch(function () { return false; });
      })).then(function (results) {
        return results.filter(Boolean).length;
      });
    }).catch(function () { return 0; });
  }

  function clearProgramData(env) {
    env = env || {};
    var local = "localStorage" in env ? env.localStorage : root.localStorage;
    var session = "sessionStorage" in env ? env.sessionStorage : root.sessionStorage;
    var idb = "indexedDB" in env ? env.indexedDB : root.indexedDB;
    var cachesApi = "caches" in env ? env.caches : root.caches;
    var summary = {
      localKeys: clearStorage(local),
      sessionKeys: clearStorage(session),
      databases: 0,
      caches: 0
    };
    return clearDatabases(idb).then(function (n) {
      summary.databases = n;
      return clearCaches(cachesApi);
    }).then(function (n) {
      summary.caches = n;

      summary.localKeys += clearStorage(local);
      summary.sessionKeys += clearStorage(session);
      return summary;
    });
  }

  var armed = false;
  var armTimer = null;

  function disarm() {
    armed = false;
    if (armTimer) { clearTimeout(armTimer); armTimer = null; }
    var btn = $("factoryResetBtn");
    var cancel = $("factoryResetCancelBtn");
    var status = $("factoryResetStatus");
    if (btn) { btn.textContent = "↺ بدء من جديد كأول مرة"; btn.disabled = false; }
    if (cancel) cancel.hidden = true;
    if (status) status.textContent = "";
  }

  function arm() {
    armed = true;
    var btn = $("factoryResetBtn");
    var cancel = $("factoryResetCancelBtn");
    var status = $("factoryResetStatus");
    if (btn) btn.textContent = "⚠️ اضغط مرة ثانية لتأكيد المسح الكامل";
    if (cancel) cancel.hidden = false;
    if (status) {
      status.textContent = "سيُمسح المكان المحفوظ وكل الإعدادات والتقدم " +
        "والنصوص المحمّلة من هذا الجهاز، ولا يمكن التراجع. " +
        "إن لم تؤكد خلال ثوانٍ يُلغى الطلب ولا يُمسح شيء.";
    }
    if (armTimer) clearTimeout(armTimer);
    armTimer = setTimeout(disarm, CONFIRM_MS);
  }

  function runReset() {
    var btn = $("factoryResetBtn");
    var cancel = $("factoryResetCancelBtn");
    var status = $("factoryResetStatus");
    if (armTimer) { clearTimeout(armTimer); armTimer = null; }
    if (btn) btn.disabled = true;
    if (cancel) cancel.hidden = true;
    if (status) status.textContent = "جارٍ مسح كل شيء محفوظ على هذا الجهاز…";

    root.__azkarFactoryResetting = true;
    clearProgramData().then(function () {

      try {
        var url = root.location.pathname + root.location.search;
        root.location.replace(url);
      } catch (e) {
        root.location.reload();
      }
    }).catch(function () {
      root.__azkarFactoryResetting = false;
      disarm();
      if (status) {
        status.textContent = "تعذر إتمام المسح، لم يُحذف حساب لأنه لا يوجد " +
          "حساب أصلًا؛ جرّب مرة أخرى.";
      }
    });
  }

  function init() {
    var btn = $("factoryResetBtn");
    if (!btn || btn.__factoryResetBound) return;
    btn.__factoryResetBound = true;
    btn.addEventListener("click", function () {
      if (!armed) { arm(); return; }
      armed = false;
      runReset();
    });
    var cancel = $("factoryResetCancelBtn");
    if (cancel) cancel.addEventListener("click", disarm);
  }

  if (typeof document !== "undefined") {
    if (document.readyState === "loading") {
      document.addEventListener("DOMContentLoaded", init);
    } else {
      init();
    }
  }

  root.AzkarFactoryReset = {
    isProgramKey: isProgramKey,
    clearStorage: clearStorage,
    clearDatabases: clearDatabases,
    clearCaches: clearCaches,
    clearProgramData: clearProgramData
  };
})(typeof window !== "undefined" ? window : this);
