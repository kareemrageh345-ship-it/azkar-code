// وضع عدم الاتصال الواسع بطلب كريم: الأساسيات كلها تعمل دون إنترنت بعد
// أول زيارة، والصوت وحده يبقى بثًا بالنت حتى لا تكبر مساحة البرنامج.
// - هيكل البرنامج: Service Worker (sw.js) يحفظ كل الملفات ويحدّث نفسه.
// - النصوص الكبيرة باختيار المستخدم: المصحف كاملًا في IndexedDB على الجهاز،
//   وكل مصدر حديث على حدة في Cache API، مع بيان الحجم قبل التحميل وحذف متاح.
// - لا صوت يُحمَّل إطلاقًا هنا. دون اتصال تظهر رسالة بسيطة ويكمل الباقي.
// حدّ صادق: أول فتح في العمر يحتاج اتصالًا، وبعض بيئات العرض قد تمنع
// Service Worker فتُقال الحقيقة في القسم بدل وعد كاذب.
(function (root) {
  "use strict";

  var DB_NAME = "azkar-offline-texts-v1";
  var STORE = "texts";
  var QURAN_URL = "https://api.alquran.cloud/v1/quran/quran-uthmani";
  // المصحف العثماني كاملًا والبخاري ومسلم والترمذي مضمّنة داخل التطبيق نفسه
  // بطلب كريم، فتعمل بنت أو من دون نت ودون أي تحميل إضافي.
  var BUNDLED_QURAN_URL = "data/quran-uthmani.json";
  var BUNDLED_HADITH = { bukhari: true, muslim: true, abudawud: true, tirmidhi: true, nasai: true, ibnmajah: true, malik: true, riyad: true, nawawi: true, qudsi: true };
  var QURAN_APPROX_MB = 2.1; // قيس فعليًا من المصدر
  var HADITH_CDN = "https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/";
  var HADITH_CACHE = "azkar-hadith-v1"; // نفس كاش hadith.js
  // أحجام تقريبية قيس أكبرها فعليًا (البخاري 9.4 ومسلم 8.3 ميغابايت)
  var HADITH_SOURCES = [
    { id: "bukhari", edition: "ara-bukhari", title: "صحيح البخاري", mb: 9.4 },
    { id: "muslim", edition: "ara-muslim", title: "صحيح مسلم", mb: 8.3 },
    { id: "abudawud", edition: "ara-abudawud", title: "سنن أبي داود", mb: 5.8 },
    { id: "tirmidhi", edition: "ara-tirmidhi", title: "جامع الترمذي", mb: 4.3 },
    { id: "nasai", edition: "ara-nasai", title: "سنن النسائي", mb: 6.2 },
    { id: "ibnmajah", edition: "ara-ibnmajah", title: "سنن ابن ماجه", mb: 4.8 },
    { id: "malik", edition: "ara-malik", title: "موطأ مالك", mb: 2.0 },
    { id: "riyad", edition: null, title: "رياض الصالحين", mb: 2.0 },
    { id: "nawawi", edition: "ara-nawawi", title: "الأربعون النووية", mb: 0.05 },
    { id: "qudsi", edition: "ara-qudsi", title: "الأحاديث القدسية", mb: 0.05 }
  ];
  var OFFLINE_AUDIO_MSG = "الصوت يحتاج اتصالًا بالإنترنت";

  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function toast(msg) { if (root.AzkarApp && root.AzkarApp.toast) root.AzkarApp.toast(msg); }
  function isOnline() { return typeof navigator === "undefined" || navigator.onLine !== false; }

  // ---------- IndexedDB: نص المصحف المحمّل ----------
  var dbPromise = null;
  function openDb() {
    if (dbPromise) return dbPromise;
    dbPromise = new Promise(function (resolve, reject) {
      if (!root.indexedDB) { reject(new Error("no indexeddb")); return; }
      var req = root.indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function () {
        if (!req.result.objectStoreNames.contains(STORE)) req.result.createObjectStore(STORE);
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error || new Error("idb")); };
    });
    return dbPromise;
  }
  function idb(mode, run) {
    return openDb().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE, mode);
        var store = tx.objectStore(STORE);
        var req = run(store);
        tx.oncomplete = function () { resolve(req ? req.result : undefined); };
        tx.onerror = function () { reject(tx.error || new Error("idb tx")); };
        tx.onabort = function () { reject(tx.error || new Error("idb abort")); };
      });
    });
  }
  var bundledQuranPromise = null;
  function loadBundledQuran() {
    if (bundledQuranPromise) return bundledQuranPromise;
    bundledQuranPromise = fetch(BUNDLED_QURAN_URL).then(function (res) {
      if (!res.ok) throw new Error("bundled quran http " + res.status);
      return res.json();
    }).then(function (j) {
      var surahs = j && j.surahs;
      if (!Array.isArray(surahs) || surahs.length !== 114) throw new Error("bad bundled quran");
      surahs.forEach(function (surah, i) {
        var meta = root.SURAHS && root.SURAHS[i];
        if (!surah || surah.number !== i + 1 || !Array.isArray(surah.ayahs) ||
            (meta && surah.ayahs.length !== meta.ayahs)) throw new Error("incomplete bundled quran");
        surah.ayahs.forEach(function (a, j2) {
          if (!a || a.n !== j2 + 1 || typeof a.text !== "string" || !a.text.trim()) {
            throw new Error("bad bundled ayah");
          }
        });
      });
      return surahs;
    }).catch(function (err) { bundledQuranPromise = null; throw err; });
    return bundledQuranPromise;
  }
  function getSurahText(n) {
    return loadBundledQuran().then(function (surahs) {
      var surah = surahs[n - 1];
      return surah ? surah.ayahs : null;
    }).catch(function () {
      return idb("readonly", function (s) { return s.get("surah:" + n); })
        .then(function (v) { return Array.isArray(v) && v.length ? v : null; })
        .catch(function () { return null; });
    });
  }
  function quranStatus() {
    return loadBundledQuran().then(function () {
      return { supported: true, surahs: 114, complete: true, bundled: true };
    }).catch(function () {
    return idb("readonly", function (s) { return s.getAllKeys(); })
      .then(function (keys) {
        var count = (keys || []).filter(function (k) {
          return String(k).indexOf("surah:") === 0;
        }).length;
        return { supported: true, surahs: count, complete: count >= 114 };
      })
      .catch(function () { return { supported: false, surahs: 0, complete: false }; });
    });
  }
  function deleteQuran() {
    return idb("readwrite", function (s) { return s.clear(); })
      .then(function () { return true; }).catch(function () { return false; });
  }

  // تحميل نص المصحف كاملًا مرة واحدة (نحو 2.1 ميغابايت) وتخزينه سورة سورة،
  // بعد فحص اكتمال كل سورة مقابل عدد آياتها المعروف، فلا يُحفظ نص ناقص.
  function downloadQuran(onProgress) {
    // المضمّن داخل التطبيق هو الأصل؛ لا نت ولا تحميل إضافي
    return loadBundledQuran().then(function () {
      if (onProgress) { try { onProgress(1, 0, 0); } catch (e) {} }
      return { surahs: 114, bundled: true };
    }).catch(function () {
    if (!isOnline()) return Promise.reject(new Error("offline"));
    return fetch(QURAN_URL).then(function (res) {
      if (!res.ok) throw new Error("http " + res.status);
      var total = Number(res.headers.get("content-length")) || 0;
      if (!res.body || !res.body.getReader) return res.json();
      var reader = res.body.getReader();
      var chunks = [], received = 0;
      function pump() {
        return reader.read().then(function (part) {
          if (part.done) {
            var blob = new Blob(chunks, { type: "application/json" });
            return blob.text().then(function (t) { return JSON.parse(t); });
          }
          chunks.push(part.value);
          received += part.value.length;
          if (onProgress) {
            try { onProgress(total ? received / total : 0, received, total); } catch (e) {}
          }
          return pump();
        });
      }
      return pump();
    }).then(function (j) {
      var surahs = j && j.data && j.data.surahs;
      if (!Array.isArray(surahs) || surahs.length !== 114) throw new Error("bad quran");
      var prepared = surahs.map(function (s) {
        var data = (s.ayahs || []).map(function (a) {
          return { n: a && a.numberInSurah, text: a && a.text };
        });
        var meta = root.SURAHS && root.SURAHS[s.number - 1];
        if (meta && data.length !== meta.ayahs) throw new Error("incomplete " + s.number);
        data.forEach(function (a, i) {
          if (!a || a.n !== i + 1 || typeof a.text !== "string" || !a.text.trim()) {
            throw new Error("bad ayah " + s.number);
          }
        });
        return { n: s.number, data: data };
      });
      return idb("readwrite", function (store) {
        prepared.forEach(function (p) { store.put(p.data, "surah:" + p.n); });
        store.put({ at: Date.now(), surahs: 114 }, "meta:quran");
        return null;
      }).then(function () { return { surahs: 114 }; });
    });
    });
  }

  // بحث محلي في المصحف المحمّل: يطابق كلمات العبارة بعد إزالة التشكيل،
  // فيعمل دون شبكة بنفس روح بحث الخدمة (بدائل إملائية بسيطة).
  function normalizeAr(t) {
    return String(t || "")
      .replace(/\u0670/g, "ا") // الألف الخنجرية في العثماني = ألف في الإملاء العادي
      .replace(/[\u064B-\u065F\u0640\u06D6-\u06ED]/g, "")
      .replace(/[ٱإأآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/\s+/g, " ").trim();
  }
  function searchQuranLocal(query, limit) {
    var q = normalizeAr(query);
    if (q.length < 2) return Promise.resolve([]);
    var max = limit || 100;
    // نقرأ كل سورة بمفتاحها بترتيب المصحف، حتى تخرج النتائج مرتبة
    return Promise.resolve().then(function () {
      var chain = Promise.resolve([]);
      var results = [];
      for (var n = 1; n <= 114; n++) {
        (function (surahNum) {
          chain = chain.then(function () {
            if (results.length >= max) return null;
            return getSurahText(surahNum).then(function (data) {
              if (!data) return;
              data.forEach(function (a) {
                // الرحمن بالألف الخنجرية تُكتب الرحمن في الإملاء العادي:
                // نطابق الصورتين (خنجرية=ألف، وخنجرية محذوفة) فلا تضيع نتيجة
                var norm = normalizeAr(a.text);
                var normNoDagger = normalizeAr(String(a.text).replace(/\u0670/g, ""));
                if (results.length < max && (norm.indexOf(q) !== -1 || normNoDagger.indexOf(q) !== -1)) {
                  results.push({
                    surah: surahNum, ayah: a.n, text: a.text,
                    surahName: root.SURAHS && root.SURAHS[surahNum - 1]
                      ? root.SURAHS[surahNum - 1].name.replace(/[\u064B-\u065F\u0670]/g, "")
                      : String(surahNum)
                  });
                }
              });
            });
          });
        })(n);
      }
      return chain.then(function () { return results; });
    });
  }

  // ---------- الأحاديث: تحميل كل مصدر على حدة ----------
  function hadithUrl(src) { return src.edition ? HADITH_CDN + src.edition + ".min.json" : null; }
  function hadithDownloaded(src) {
    if (BUNDLED_HADITH[src.id]) return Promise.resolve(true);
    if (src.id === "riyad") {
      try {
        var manifest = JSON.parse(root.localStorage.getItem("azkar_riyad_manifest_v1") || "null");
        return Promise.resolve(!!(manifest && manifest.books && manifest.books.length));
      } catch (e) { return Promise.resolve(false); }
    }
    if (!root.caches) return Promise.resolve(false);
    return root.caches.open(HADITH_CACHE)
      .then(function (c) { return c.match(hadithUrl(src)); })
      .then(function (hit) { return !!hit; })
      .catch(function () { return false; });
  }
  function downloadHadith(src, onProgress) {
    if (!isOnline()) return Promise.reject(new Error("offline"));
    var api = root.AzkarHadith;
    if (!api || !api.loadSource) return Promise.reject(new Error("hadith unavailable"));
    var full = api.SOURCES.filter(function (s) { return s.id === src.id; })[0];
    if (!full) return Promise.reject(new Error("unknown source"));
    // loadSource نفسه يحفظ في Cache API (ورياض الصالحين أجزاؤه محليًا)،
    // فالتحميل هنا هو فتح المصدر مرة واحدة باختيار صريح من المستخدم.
    return api.loadSource(full, onProgress).then(function (data) {
      return { items: data.items.length, partial: !!data.partial };
    });
  }
  function deleteHadith(src) {
    if (BUNDLED_HADITH[src.id]) return Promise.resolve(false); // مضمّن داخل التطبيق
    if (src.id === "riyad") {
      try {
        var keys = [];
        for (var i = 0; i < root.localStorage.length; i++) {
          var k = root.localStorage.key(i);
          if (k && (k.indexOf("azkar_riyad_chunk_v1:") === 0 || k === "azkar_riyad_manifest_v1")) keys.push(k);
        }
        keys.forEach(function (k) { root.localStorage.removeItem(k); });
      } catch (e) {}
      return Promise.resolve(true);
    }
    if (!root.caches) return Promise.resolve(false);
    return root.caches.open(HADITH_CACHE)
      .then(function (c) { return c.delete(hadithUrl(src)); })
      .catch(function () { return false; });
  }

  // ---------- Service Worker: تسجيل وتحديث ----------
  var swState = { supported: false, registered: false, controlled: false, error: null };
  function registerServiceWorker() {
    // داخل تطبيق أندرويد الأصول محلية أصلًا، وعامل خدمة قديم يطلب
    // الملفات من النطاق الوهمي عبر الشبكة الحقيقية فيكسر CSS والصور.
    // الحل: لا تسجيل داخل التطبيق، وإلغاء أي عامل قديم ومسح كاشه.
    var nativeApp = false;
    try {
      nativeApp = !!(root.AndroidBridge && root.AndroidBridge.isNative &&
                     root.AndroidBridge.isNative()) ||
                  root.location.hostname === "rafiq.app";
    } catch (e) {}
    if (nativeApp) {
      swState.supported = false;
      try {
        if ("serviceWorker" in navigator &&
            navigator.serviceWorker.getRegistrations) {
          // لا تسجيل لأي عامل داخل التطبيق أبدًا: تسجيل عامل إلغاء كل
          // فتح كان يعيد تفعيله وإعادة تحميل الصفحة في حلقة لا تنتهي،
          // وسيطرته تحجب CSS والصور عن اعتراض الأصول الأصيل فتظهر
          // الواجهة سوداء مكسورة. نلغي أي عامل قديم فقط، بلا تسجيل.
          navigator.serviceWorker.getRegistrations().then(function (regs) {
            regs.forEach(function (r) { r.unregister().catch(function () {}); });
          }).catch(function () {});
        }
        if (root.caches && root.caches.keys) {
          root.caches.keys().then(function (names) {
            names.forEach(function (n) {
              if (n.indexOf("azkar-shell-") === 0) root.caches.delete(n);
            });
          }).catch(function () {});
        }
      } catch (e) {}
      return Promise.resolve(swState);
    }
    if (!("serviceWorker" in navigator)) {
      swState.supported = false;
      return Promise.resolve(swState);
    }
    swState.supported = true;
    swState.controlled = !!navigator.serviceWorker.controller;
    var hadController = swState.controlled;
    var reloading = false;
    navigator.serviceWorker.addEventListener("controllerchange", function () {
      // نسخة جديدة تولّت: إعادة تحميل واحدة لتصل الواجهة الجديدة فورًا
      if (!hadController || reloading) return;
      reloading = true;
      try {
        if (root.sessionStorage.getItem("azkar_sw_reloaded")) return;
        root.sessionStorage.setItem("azkar_sw_reloaded", "1");
      } catch (e) {}
      root.location.reload();
    });
    return navigator.serviceWorker.register("sw.js").then(function (reg) {
      swState.registered = true;
      function promote(worker) {
        if (worker) worker.postMessage({ type: "SKIP_WAITING" });
      }
      if (reg.waiting) promote(reg.waiting);
      reg.addEventListener("updatefound", function () {
        var worker = reg.installing;
        if (!worker) return;
        worker.addEventListener("statechange", function () {
          if (worker.state === "installed" && navigator.serviceWorker.controller) {
            promote(worker);
            toast("وصلت نسخة جديدة من البرنامج، جارٍ تحديثها…");
          }
        });
      });
      root.addEventListener("online", function () { reg.update().catch(function () {}); });
      return swState;
    }).catch(function (err) {
      // بيئة عرض تمنع العامل: لا نكسر البرنامج، ونقول الحقيقة في القسم
      swState.error = String((err && err.message) || err || "sw error");
      return swState;
    });
  }

  // ---------- مؤشر اتصال هادئ ----------
  var indicator = null, indicatorTimer = null;
  function renderIndicator() {
    if (!indicator) return;
    if (!isOnline()) {
      indicator.hidden = false;
      indicator.textContent = "غير متصل بالإنترنت";
      clearTimeout(indicatorTimer);
      indicatorTimer = setTimeout(function () { indicator.hidden = true; }, 2000);
    } else {
      indicator.textContent = "عاد الاتصال";
      indicator.hidden = false;
      clearTimeout(indicatorTimer);
      indicatorTimer = setTimeout(function () { indicator.hidden = true; }, 2000);
    }
  }
  function buildIndicator() {
    if (indicator || typeof document === "undefined" || !document.body) return;
    indicator = el("div", "offline-indicator");
    indicator.setAttribute("role", "status");
    indicator.hidden = isOnline();
    document.body.appendChild(indicator);
    root.addEventListener("online", renderIndicator);
    root.addEventListener("offline", renderIndicator);
    if (!isOnline()) renderIndicator();
  }

  // ---------- قسم «تحميل النصوص للاستخدام دون اتصال» ----------
  var built = false;
  function fmtMb(mb) {
    return mb < 0.1 ? "أقل من ٠٫١ ميغابايت" : "نحو " + mb.toFixed(1).replace(".", "٫") + " ميغابايت";
  }
  function buildSection(host) {
    host.textContent = "";
    host.appendChild(el("h2", null, "📥 تحميل النصوص للاستخدام دون اتصال"));
    host.appendChild(el("p", "muted small",
      "الأذكار والتسبيح وأسماء الله والأدعية والرقية والقصص والزكاة والمتابعات " +
      "والتقويم والثيمات واللغات كلها داخل البرنامج وتعمل دون اتصال بعد أول زيارة. " +
      "مواقيت الصلاة تُحسب على جهازك من آخر موقع محفوظ، والقبلة كذلك. " +
      "الصوت وحده يبقى بالإنترنت من مصدره حتى لا تكبر المساحة، ولا يُحمَّل أي صوت هنا."));

    var swStatus = el("p", "muted small");
    swStatus.setAttribute("role", "status");
    host.appendChild(swStatus);
    function renderSw() {
      swStatus.textContent = !swState.supported
        ? "⚠️ هذا المتصفح أو بيئة العرض لا تدعم حفظ البرنامج كاملًا دون اتصال (Service Worker)؛ " +
          "يعمل البرنامج بكاش المتصفح والتخزين المحلي، وقد لا يفتح دون اتصال إن مُسح الكاش. " +
          "افتحه مرة بالإنترنت من متصفح عادي ليُحفظ كاملًا."
        : swState.registered
          ? "✓ البرنامج محفوظ على جهازك: يفتح دون اتصال بعد أول زيارة، ويُحدَّث وحده عند وصول نسخة جديدة."
          : "جارٍ تجهيز حفظ البرنامج على الجهاز…";
    }
    renderSw();
    registerServiceWorker().then(renderSw);

    // المصحف
    host.appendChild(el("h3", null, "📖 نص المصحف الكامل (114 سورة)"));
    var qStatus = el("p", "muted small");
    qStatus.setAttribute("role", "status");
    host.appendChild(qStatus);
    var qRow = el("div", "row");
    var qBtn = el("button", null, "تحميل المصحف (" + fmtMb(QURAN_APPROX_MB) + ")");
    qBtn.type = "button";
    var qDel = el("button", null, "حذف المحمّل");
    qDel.type = "button";
    qRow.appendChild(qBtn); qRow.appendChild(qDel);
    host.appendChild(qRow);
    function renderQuran() {
      quranStatus().then(function (st) {
        qStatus.textContent = !st.supported
          ? "هذا المتصفح لا يدعم تخزين النصوص الكبيرة؛ ما تقرؤه من سور يبقى محفوظًا محليًا كما هو."
          : st.complete
            ? "✓ المصحف كاملًا داخل التطبيق نفسه (114 سورة بالرسم العثماني): القراءة والبحث والتنقل بالأجزاء تعمل بنت أو من دون نت ودون تحميل."
            : st.surahs
              ? "محمّل جزئيًا: " + st.surahs + " من 114 سورة. أكمل التحميل بالإنترنت."
              : "غير محمّل بعد. حمّله مرة واحدة بالإنترنت (" + fmtMb(QURAN_APPROX_MB) +
                ") ثم اقرأ وابحث دون اتصال.";
        qDel.hidden = !st.surahs || !!st.bundled;
        qBtn.hidden = !!st.bundled;
        qBtn.textContent = st.complete ? "إعادة تحميل المصحف" : "تحميل المصحف (" + fmtMb(QURAN_APPROX_MB) + ")";
      });
    }
    qBtn.addEventListener("click", function () {
      if (!isOnline()) { qStatus.textContent = "التحميل يحتاج اتصالًا بالإنترنت مرة واحدة."; return; }
      qBtn.disabled = true;
      qStatus.textContent = "جارٍ تحميل نص المصحف…";
      downloadQuran(function (ratio, received, total) {
        qStatus.textContent = "جارٍ تحميل نص المصحف… " +
          (total ? Math.round(ratio * 100) + "٪" : Math.round(received / 1024) + " كيلوبايت");
      }).then(function () {
        qBtn.disabled = false;
        toast("تم تحميل المصحف كاملًا للاستخدام دون اتصال ✓");
        renderQuran();
      }).catch(function () {
        qBtn.disabled = false;
        qStatus.textContent = "تعذر إكمال التحميل الآن. تحقق من الاتصال وحاول ثانية؛ ما وصل محفوظ.";
        renderQuran();
      });
    });
    qDel.addEventListener("click", function () {
      deleteQuran().then(function () { toast("حُذف نص المصحف المحمّل"); renderQuran(); });
    });
    renderQuran();

    // الأحاديث مصدرًا مصدرًا
    host.appendChild(el("h3", null, "📚 الأحاديث: كل المصادر العشرة داخل التطبيق"));
    host.appendChild(el("p", "muted small",
      "كل مصادر الأحاديث العشرة ملفاتها داخل التطبيق وتعمل بنت أو من دون نت ودون تحميل."));
    var list = el("div", "offline-hadith-list");
    host.appendChild(list);
    HADITH_SOURCES.forEach(function (src) {
      var row = el("div", "offline-hadith-row");
      var label = el("span", null, src.title + " — " + fmtMb(src.mb));
      var status = el("small", "muted");
      var btn = el("button", null, "تحميل");
      btn.type = "button";
      var del = el("button", null, "حذف");
      del.type = "button";
      row.appendChild(label); row.appendChild(status);
      row.appendChild(btn); row.appendChild(del);
      list.appendChild(row);
      function render() {
        hadithDownloaded(src).then(function (done) {
          var bundled = !!BUNDLED_HADITH[src.id];
          status.textContent = bundled ? "✓ داخل التطبيق نفسه — يعمل دون نت" : done ? "✓ محفوظ على الجهاز" : "غير محمّل";
          del.hidden = !done || bundled;
          btn.hidden = bundled;
          btn.textContent = done ? "تحديث" : "تحميل";
        });
      }
      btn.addEventListener("click", function () {
        if (!isOnline()) { status.textContent = "التحميل يحتاج اتصالًا بالإنترنت مرة واحدة."; return; }
        btn.disabled = true;
        status.textContent = "جارٍ التحميل…";
        downloadHadith(src, function (doneParts, totalParts) {
          status.textContent = "جارٍ التحميل… وصل " + doneParts + " من " + totalParts + " جزءًا";
        }).then(function (res) {
          btn.disabled = false;
          status.textContent = res.partial
            ? "وصل جزء منه وحُفظ؛ افتح المصدر مرة أخرى بالإنترنت لاستكمال الناقص."
            : "✓ حُفظ " + res.items + " حديثًا على جهازك";
          render();
        }).catch(function () {
          btn.disabled = false;
          status.textContent = "تعذر التحميل الآن. تحقق من الاتصال وحاول ثانية.";
          render();
        });
      });
      del.addEventListener("click", function () {
        deleteHadith(src).then(function () { toast("حُذف " + src.title + " من الجهاز"); render(); });
      });
      render();
    });

    host.appendChild(el("p", "muted small",
      "أقرب مسجد وتحديث المواقيت من الخدمة يحتاجان إنترنت بطبيعتهما، " +
      "وسيظهر لك ذلك بوضوح دون اتصال بدل انتظار لا ينتهي."));
  }

  function init(containerId) {
    buildIndicator();
    registerServiceWorker();
    var host = containerId ? $(containerId) : $("offlineBox");
    if (host && !built) { buildSection(host); built = true; }
  }

  var api = {
    init: init,
    registerServiceWorker: registerServiceWorker,
    swState: function () { return Object.assign({}, swState); },
    isOnline: isOnline,
    OFFLINE_AUDIO_MSG: OFFLINE_AUDIO_MSG,
    getSurahText: getSurahText,
    quranStatus: quranStatus,
    downloadQuran: downloadQuran,
    deleteQuran: deleteQuran,
    searchQuranLocal: searchQuranLocal,
    normalizeAr: normalizeAr,
    HADITH_SOURCES: HADITH_SOURCES.slice(),
    hadithDownloaded: hadithDownloaded,
    downloadHadith: downloadHadith,
    deleteHadith: deleteHadith
  };
  root.AzkarOffline = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
