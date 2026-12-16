// البحث السريع: اكتب اسم قسم أو سورة واذهب إليه بضغطة،
// أو اضغط Ctrl+K (أو /) من أي مكان. الفهرس من شريط الأيقونات نفسه
// وقائمة السور المحلية، فلا يتقادم عند إضافة أقسام جديدة للشريط.
(function (root) {
  "use strict";

  function norm(t) {
    return String(t || "")
      .replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g, "")
      .replace(/[٠-٩]/g, function (d) { return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
      .replace(/[ٱإأآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .trim().toLowerCase();
  }
  // ترتيب النتائج: يبدأ بالعبارة، ثم يحويها، ثم يحوي كل كلماتها
  function score(query, label) {
    var q = norm(query), l = norm(label);
    if (!q) return 1;
    if (l.indexOf(q) === 0) return 3;
    if (l.indexOf(q) >= 0) return 2;
    var words = q.split(/\s+/);
    return words.every(function (w) { return l.indexOf(w) >= 0; }) ? 1 : 0;
  }
  function searchEntries(entries, query, limit) {
    return entries
      .map(function (e) { return { entry: e, s: score(query, e.label + " " + (e.hint || "")) }; })
      .filter(function (r) { return r.s > 0; })
      .sort(function (a, b) { return b.s - a.s; })
      .slice(0, limit || 12)
      .map(function (r) { return r.entry; });
  }

  function buildEntries() {
    var entries = [];
    document.querySelectorAll("#tabs button[data-tab-label]").forEach(function (btn) {
      var label = btn.getAttribute("data-tab-label");
      entries.push({
        label: label, hint: "قسم في البرنامج",
        go: function () { btn.click(); }
      });
    });
    (root.SURAHS || []).forEach(function (s) {
      entries.push({
        label: "سورة " + s.name,
        hint: "المصحف — " + s.ayahs + " آية · رقم " + s.n,
        go: function () {
          if (root.AzkarApp) root.AzkarApp.show("quran");
          if (root.Quran) root.Quran.openSurah(s.n, 1);
        }
      });
    });
    return entries;
  }

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  var built = false, inputEl = null;
  function init(containerId) {
    var host = document.getElementById(containerId || "quickSearchBox");
    if (!host || built) return;
    built = true;
    host.appendChild(el("h2", null, "⚡ بحث سريع"));
    var note = el("p", "muted small",
      "اكتب اسم أي قسم أو سورة (مثال: الكهف، الزكاة، الصيام) واضغط النتيجة. " +
      "من لوحة المفاتيح: Ctrl+K أو / يفتح هذا البحث من أي مكان.");
    note.setAttribute("data-no-i18n", "");
    host.appendChild(note);

    inputEl = el("input");
    inputEl.type = "search";
    inputEl.placeholder = "ابحث عن قسم أو سورة…";
    inputEl.setAttribute("aria-label", "البحث السريع في الأقسام والسور");
    host.appendChild(inputEl);
    var list = el("ul", "qs-results");
    host.appendChild(list);

    function render() {
      var results = searchEntries(buildEntries(), inputEl.value, 12);
      list.textContent = "";
      if (!results.length) {
        list.appendChild(el("li", "muted", "لا نتيجة مطابقة. جرّب كلمة أقصر."));
        return;
      }
      results.forEach(function (entry) {
        var li = el("li");
        var btn = el("button");
        btn.type = "button";
        btn.appendChild(el("span", null, entry.label));
        btn.appendChild(el("small", null, entry.hint));
        btn.addEventListener("click", entry.go);
        li.appendChild(btn);
        list.appendChild(li);
      });
    }
    var searchRaf = 0;
    inputEl.addEventListener("input", function () {
      if (searchRaf) return;
      searchRaf = requestAnimationFrame(function () { searchRaf = 0; render(); });
    }, { passive: true });
    inputEl.addEventListener("keydown", function (e) {
      if (e.key === "Enter") {
        var first = list.querySelector("button");
        if (first) first.click();
      }
    });
    render();
  }
  function open() {
    // نفتح صفحة البحث السريع من شريط الأيقونات نفسه حتى يبقى الرجوع خطوة خطوة
    var btn = document.querySelector('#tabs button[data-tab-label="بحث سريع"]');
    if (btn) btn.click();
    requestAnimationFrame(function () { if (inputEl) inputEl.focus(); });
  }
  if (typeof document !== "undefined") {
    document.addEventListener("keydown", function (e) {
      var tag = document.activeElement && document.activeElement.tagName;
      var typing = /INPUT|TEXTAREA|SELECT/.test(tag || "");
      if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === "k") {
        e.preventDefault();
        open();
      } else if (e.key === "/" && !typing) {
        e.preventDefault();
        open();
      }
    });
  }

  root.QuickSearch = {
    init: init, open: open,
    _test: { norm: norm, score: score, searchEntries: searchEntries }
  };
})(typeof window !== "undefined" ? window : globalThis);
