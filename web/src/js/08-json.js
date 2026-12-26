
/* ===== local-data.js: النصوص المدمجة أولًا (إصدار 2.3.1) =====
   المصحف العثماني والتفسير الميسّر والترجمة الإنجليزية وكتب الحديث العشرة
   مدمجة مع البرنامج في ./data/*.json وتُقرأ منها أولًا، فتعمل دون اتصال
   من أول فتح (أصول APK والويب المستضاف). إن لم توجد الملفات بجانب الصفحة
   (نسخة الملف الواحد في المساحة مثلًا) نرجع للواجهات العامة احتياطيًا فقط.
   شكل الملفات المدمجة: المصحف/التفسير/الإنجليزية {surahs:[{number,ayahs:[{n,text}]}]}
   والأحاديث {metadata:{name,sections},hadiths:[{hadithnumber,text,reference,grades}]}
   (ورياض الصالحين يزيد chapter لكل حديث). المحوّلات هنا توحّدها مع شكل العرض. */
window.RAFIQ_VERSION = "2.3.1";
window.RafiqLocalData = (function () {
  "use strict";
  var FILES = {
    quran: "./data/quran-uthmani.json",
    tafsir: "./data/tafsir-muyassar.json",
    english: "./data/quran-en-sahih.json"
  };
  var HADITH_FILES = {
    bukhari: "./data/ara-bukhari.min.json",
    muslim: "./data/ara-muslim.min.json",
    abudawud: "./data/ara-abudawud.min.json",
    tirmidhi: "./data/ara-tirmidhi.min.json",
    nasai: "./data/ara-nasai.min.json",
    ibnmajah: "./data/ara-ibnmajah.min.json",
    malik: "./data/ara-malik.min.json",
    riyad: "./data/ara-riyad.json",
    nawawi: "./data/ara-nawawi.min.json",
    qudsi: "./data/ara-qudsi.min.json"
  };
  var parsed = {};      /* ملف مدمج قُرئ وفُكّ: يبقى في الذاكرة طوال الجلسة */
  var inflight = {};    /* طلب جارٍ لكل ملف: لا جلب مكرر */
  var unavailable = {}; /* ملف ثبت غيابه في هذه الجلسة: لا إعادة محاولة مع كل سورة */
  var probes = {};      /* نتيجة فحص الوجود (HEAD) لكل ملف */

  function isNative() {
    try {
      return !!(window.AndroidBridge || window.__rafiqNative ||
        /(^|\.)rafiq\.app$/i.test(location.hostname || ""));
    } catch (e) { return false; }
  }
  function loadJson(path) {
    if (parsed[path]) return Promise.resolve(parsed[path]);
    if (unavailable[path]) return Promise.reject(new Error("bundled unavailable: " + path));
    if (inflight[path]) return inflight[path];
    inflight[path] = fetch(path).then(function (r) {
      if (!r.ok) throw new Error("http " + r.status);
      return r.json();
    }).then(function (j) {
      parsed[path] = j; delete inflight[path]; return j;
    }, function (err) {
      delete inflight[path]; unavailable[path] = true; throw err;
    });
    return inflight[path];
  }
  /* محوّل نقي: من حزمة {surahs:[...]} إلى آيات سورة واحدة [{n,text}]
     كما يعرضها المصحف والتفسير. نزيل BOM إن وُجد في أول آية فقط،
     ولا نمسّ أي حرف من النص نفسه. */
  function surahFromBundle(bundle, n) {
    if (!bundle || !Array.isArray(bundle.surahs)) return null;
    var found = null;
    for (var i = 0; i < bundle.surahs.length; i++) {
      if (Number(bundle.surahs[i].number) === Number(n)) { found = bundle.surahs[i]; break; }
    }
    if (!found || !Array.isArray(found.ayahs)) return null;
    return found.ayahs.map(function (a) {
      return { n: Math.floor(Number(a.n)),
               text: String(a.text == null ? "" : a.text).replace(/^\uFEFF/, "") };
    });
  }
  function loadSurahBundle(kind, n) {
    var path = FILES[kind];
    if (!path) return Promise.reject(new Error("unknown bundle " + kind));
    return loadJson(path).then(function (bundle) {
      var data = surahFromBundle(bundle, n);
      if (!data || !data.length) throw new Error("surah missing in bundle");
      return data;
    });
  }
  /* الترجمة الإنجليزية (Sahih International): مدمجة أولًا، والواجهة احتياط فقط */
  function englishSurah(n) {
    return loadSurahBundle("english", n).catch(function () {
      return fetch("https://api.alquran.cloud/v1/surah/" + n + "/en.sahih")
        .then(function (r) { if (!r.ok) throw new Error("http " + r.status); return r.json(); })
        .then(function (j) {
          if (!j || !j.data || !j.data.ayahs) throw new Error("bad response");
          return j.data.ayahs.map(function (a) {
            return { n: Math.floor(Number(a.numberInSurah)), text: a.text };
          });
        });
    });
  }
  function hadithPath(id) { return HADITH_FILES[id] || null; }
  function loadHadith(id) {
    var path = hadithPath(id);
    if (!path) return Promise.reject(new Error("unknown hadith source " + id));
    return loadJson(path);
  }
  /* فحص وجود خفيف لعرض حالة «مدمج» بصدق دون فكّ ملفات كبيرة:
     داخل APK الأصول مدمجة أصلًا، وعلى الويب طلب HEAD واحد لكل ملف.
     فشل HEAD لا يعني غياب الملف عند الجلب الفعلي، فلا نسجّله غائبًا. */
  function probe(path) {
    if (!path) return Promise.resolve(false);
    if (parsed[path]) return Promise.resolve(true);
    if (unavailable[path]) return Promise.resolve(false);
    if (isNative()) return Promise.resolve(true);
    if (probes[path]) return probes[path];
    probes[path] = fetch(path, { method: "HEAD" })
      .then(function (r) {
        /* مضيف يعيد صفحة HTML لأي مسار لا يعني أن الملف موجود فعلًا */
        var type = (r.headers && r.headers.get("content-type")) || "";
        return !!r.ok && /json/i.test(type);
      })
      .catch(function () { return false; });
    return probes[path];
  }
  return {
    FILES: FILES, HADITH_FILES: HADITH_FILES, isNative: isNative,
    loadJson: loadJson, loadSurahBundle: loadSurahBundle,
    surahFromBundle: surahFromBundle, englishSurah: englishSurah,
    hadithPath: hadithPath, loadHadith: loadHadith, probe: probe,
    probeBundle: function (kind) { return probe(FILES[kind]); },
    probeHadith: function (id) { return probe(hadithPath(id)); },
    _test: { surahFromBundle: surahFromBundle, isNative: isNative }
  };
})();
