// لغات الواجهة: ملف مستقل مسؤول عن ترجمة واجهة البرنامج فقط.
// النصوص الشرعية (القرآن والأذكار والأحاديث والتفسير) تبقى بالعربية الأصلية دائمًا،
// ولا تُترجم هنا حتى لا ننسب ترجمة شرعية بلا مصدر موثق.
// ترتيب الترجمات في كل صف: en, ur, ms, id, tr, fa, bn, hi, fr, es, ru, sw, zh, pt, de, ja, ko
window.I18n = (function () {
  "use strict";
  var LANGS = [
    { code: "ar", name: "العربية", dir: "rtl" },
    { code: "en", name: "English", dir: "ltr" },
    { code: "ur", name: "اردو", dir: "rtl" },
    { code: "ms", name: "Bahasa Melayu", dir: "ltr" },
    { code: "id", name: "Bahasa Indonesia", dir: "ltr" },
    { code: "tr", name: "Türkçe", dir: "ltr" },
    { code: "fa", name: "فارسی", dir: "rtl" },
    { code: "bn", name: "বাংলা", dir: "ltr" },
    { code: "hi", name: "हिन्दी", dir: "ltr" },
    { code: "fr", name: "Français", dir: "ltr" },
    { code: "es", name: "Español", dir: "ltr" },
    { code: "ru", name: "Русский", dir: "ltr" },
    { code: "sw", name: "Kiswahili", dir: "ltr" },
    { code: "zh", name: "简体中文", dir: "ltr" },
    { code: "pt", name: "Português", dir: "ltr" },
    { code: "de", name: "Deutsch", dir: "ltr" },
    { code: "ja", name: "日本語", dir: "ltr" },
    { code: "ko", name: "한국어", dir: "ltr" }
  ];
  var KEY = "azkar_lang";
  var current = "ar";
  try { var saved = localStorage.getItem(KEY); if (saved) current = saved; } catch (e) {}
  if (!LANGS.some(function (l) { return l.code === current; })) current = "ar";

  // قاموس عبارات الواجهة العربية -> ترجماتها. الاستبدال بالأطول أولًا حتى لا
  // تلتهم عبارة قصيرة جزءًا من عبارة أطول.
  // البيانات في i18n-translations.js، والعبارات الجديدة تندمج عند التحميل.
  var T = Object.assign({}, window.I18N_TRANSLATIONS || {}, window.I18N_NEW_PHRASES || {}, window.I18N_PLUS_PHRASES || {}, window.I18N_SYNC_PHRASES || {});
  var phrases = Object.keys(T).sort(function (a, b) { return b.length - a.length; });
  var originals = new WeakMap();
  var attrOriginals = new WeakMap();
  // عناصر المحتوى الشرعي لا تُمس أبدًا
  var SKIP = ".zikr,.ayahs,.hadith-text,.source,#zikrText,#zikrList,#tbList,#tbCurrentText,#kidsGrid,#favList,#hadithList,#hadithFavs,#hadithDailyText,#duaAfterAdhan,#tafsirBox,#dailyZikrText,#surahList,#reciterSelect,#reciterSelectQuran,#adhanSelect,#langSelect,[data-no-i18n],.fa-name-card,.fa-dua-card,.qs-ayah,.qs-bookmark,.st-story,.st-card";

  function langIndex(code) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === code) return i;
    return 0;
  }
  // حرف عربي ملتصق بعد العبارة يعني أنها جزء من كلمة أطول (الكل في الكلمات،
  // كم في كما، مفتوح في مفتوحة) فلا نستبدلها ونتركها لعبارة أطول إن وُجدت.
  // الحركات لا تُعد التصاقًا. البادئات الملتصقة قبلها (و/ال/ب/ل) تبقى تعمل.
  function arabicLetter(ch) {
    if (!ch) return false;
    var c = ch.charCodeAt(0);
    // حروف عربية فقط؛ الأرقام العربية المشرقية (٠-٩) ليست التصاقًا بكلمة
    return (c >= 0x0621 && c <= 0x064A) || (c >= 0x066E && c <= 0x06D3 &&
      !(c >= 0x06F0 && c <= 0x06F9));
  }
  function replacePhrase(out, phrase, replacement) {
    var result = "", from = 0, at;
    while ((at = out.indexOf(phrase, from)) !== -1) {
      var next = out.charAt(at + phrase.length);
      // حركة بعد العبارة = نص مُشكَّل (دعاء/ذكر) لا نلمسه
      if (arabicLetter(next) || /[\u064B-\u065F\u0670]/.test(next)) {
        result += out.slice(from, at + phrase.length);
      } else {
        result += out.slice(from, at) + replacement;
      }
      from = at + phrase.length;
    }
    return result + out.slice(from);
  }
  function translateText(text, code) {
    if (code === "ar" || !text || !/[\u0600-\u06FF]/.test(text)) return text;
    var idx = langIndex(code) - 1, out = text;
    for (var i = 0; i < phrases.length; i++) {
      var p = phrases[i];
      if (out.indexOf(p) !== -1) out = replacePhrase(out, p, T[p][idx]);
    }
    // علامات الترقيم العربية تبقى كما هي في الأردية والفارسية، وتُبدَّل في غيرهما
    if (code !== "ur" && code !== "fa") {
      out = out.replace(/،/g, ",").replace(/؛/g, ";");
      out = out.replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); });
      // و/ف/ب/ل ملتصقة بكلمة تُرجمت فعلًا (والتلاوة -> وrecitation): هي حروف
      // عطف/جر في الأصل، فنبدلها بما يقابلها. قبل كلمة عربية باقية لا نلمسها.
      var CONJ = { en: "and ", ms: "dan ", id: "dan ", tr: "ve ", bn: "এবং ",
        hi: "और ", fr: "et ", es: "y ", ru: "и ", sw: "na ", zh: "和",
        pt: "e ", de: "und ", ja: "と", ko: "와 " };
      var conj = CONJ[code] || "and ";
      out = out.replace(/(^|\s)و(?=[^\u0600-\u06FF\s])/g, "$1" + conj);
      out = out.replace(/(^|\s)ف(?=[^\u0600-\u06FF\s])/g, "$1" + conj);
      out = out.replace(/(^|\s)ب(?=[^\u0600-\u06FF\s])/g, "$1");
      out = out.replace(/(^|\s)ل(?=[^\u0600-\u06FF\s])/g, "$1");
    }
    return out;
  }
  function skipped(node) {
    var el = node.nodeType === 1 ? node : node.parentElement;
    return !el || (el.closest && el.closest(SKIP));
  }
  function applyTo(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      if (skipped(node)) return;
      var rec = originals.get(node);
      // عقدة أعيد استخدامها بنص جديد (عدّاد/حالة): الجديد هو الأصل، لا القديم
      if (!rec || (node.nodeValue !== rec.applied && node.nodeValue !== rec.orig)) {
        rec = { orig: node.nodeValue, applied: node.nodeValue };
        originals.set(node, rec);
      }
      var next = translateText(rec.orig, current);
      rec.applied = next;
      if (node.nodeValue !== next) node.nodeValue = next;
    });
    var els = root.querySelectorAll ? root.querySelectorAll("[placeholder],[title],[aria-label]") : [];
    els.forEach(function (el) {
      if (skipped(el)) return;
      if (!attrOriginals.has(el)) attrOriginals.set(el, {});
      var store = attrOriginals.get(el);
      ["placeholder", "title", "aria-label"].forEach(function (attr) {
        if (!el.hasAttribute(attr)) return;
        var rec = store[attr];
        var val = el.getAttribute(attr);
        if (!rec || (val !== rec.applied && val !== rec.orig)) {
          rec = { orig: val, applied: val };
          store[attr] = rec;
        }
        var next = translateText(rec.orig, current);
        rec.applied = next;
        if (val !== next) el.setAttribute(attr, next);
      });
    });
  }
  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      var meta = LANGS[langIndex(current)];
      document.documentElement.lang = current;
      document.documentElement.dir = meta.dir;
      document.title = translateText("الأذكار والمصحف", current);
      applyTo(document.body);
      var sel = document.getElementById("langSelect");
      if (sel && sel.value !== current) sel.value = current;
    } finally { applying = false; }
  }
  function setLang(code) {
    if (!LANGS.some(function (l) { return l.code === code; })) return;
    current = code;
    try { localStorage.setItem(KEY, code); } catch (e) {}
    // تبديل فوري بلا إعادة تحميل وبلا لمس موضع التمرير
    applyAll();
  }
  function buildSelector() {
    var host = document.getElementById("langHost");
    if (!host || document.getElementById("langSelect")) return;
    var label = document.createElement("label");
    label.className = "reciter-label";
    label.setAttribute("data-no-i18n", "");
    var span = document.createElement("span");
    span.id = "langLabel";
    label.appendChild(span);
    var sel = document.createElement("select");
    sel.id = "langSelect";
    sel.setAttribute("aria-label", "Interface language");
    LANGS.forEach(function (l) {
      var o = document.createElement("option");
      o.value = l.code; o.textContent = l.name;
      sel.appendChild(o);
    });
    sel.value = current;
    sel.addEventListener("change", function () { setLang(sel.value); paintLabel(); });
    label.appendChild(sel);
    var note = document.createElement("p");
    note.className = "muted small";
    note.id = "langNote";
    host.appendChild(label);
    host.appendChild(note);
    paintLabel();
  }
  function paintLabel() {
    var span = document.getElementById("langLabel");
    var note = document.getElementById("langNote");
    var lt = "🌐 " + translateText("لغة الواجهة", current) + " ";
    if (span && span.textContent !== lt) span.textContent = lt;
    var nt = translateText("نصوص القرآن والأذكار والأحاديث تبقى بالعربية الأصلية، والترجمة لواجهة البرنامج فقط.", current);
    if (note && note.textContent !== nt) note.textContent = nt;
  }
  function init() {
    buildSelector();
    applyAll();
    paintLabel();
    // أي محتوى ديناميكي جديد يُترجم فور ظهوره، مع تجاهل تعديلاتنا نحن
    var obsTimer = null;
    var obs = new MutationObserver(function (muts) {
      if (applying || current === "ar") return;
      var need = muts.some(function (m) {
        if (m.addedNodes && m.addedNodes.length) return true;
        return m.type === "characterData" && !skipped(m.target) &&
          /[\u0600-\u06FF]/.test(m.target.nodeValue || "");
      });
      if (!need || obsTimer) return;
      // تجميع دفعات العدّادات كل ثانية في جولة واحدة بدل مسح كامل لكل تغيير
      obsTimer = setTimeout(function () {
        obsTimer = null; applyAll(); paintLabel();
      }, 60);
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  return {
    LANGS: LANGS,
    phrases: phrases,
    translations: T,
    get current() { return current; },
    setLang: setLang,
    translateText: translateText,
    applyAll: applyAll
  };
})();
