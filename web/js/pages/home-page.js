// صفحة الرئيسية: محتواها كما هو بلا تغيير، ومسؤولية هذا الملف الوحيدة
// أيقونة البحث الصغيرة فوق على الشمال ولوحة البحث السريع التي تفتحها.
// البحث لا يشترط الكلمة كاملة: «صباح» تجد أذكار الصباح، و«مساء» أذكار المساء،
// لأنه يبحث في أسماء كل أقسام البرنامج وأزراره بحثًا جزئيًا فوريًا.
window.HomePage = (function () {
  "use strict";

  // تطبيع عربي بسيط: بلا تشكيل، وهمزات وألفات موحدة، حتى يجد البحث ما قُصد.
  function norm(text) {
    return String(text || "")
      .replace(/[ً-ٰٟ]/g, "")
      .replace(/[إأآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .replace(/\s+/g, " ").trim().toLowerCase();
  }

  // عناصر البحث: الصفحات الثلاث والإعدادات، ثم كل زر في شريط الأقسام العلوي
  // باسمه العربي الأصلي، فكل ما في التطبيق قابل للبحث والفتح بضغطة.
  var cachedEntries = null;
  function entries() {
    if (cachedEntries) return cachedEntries;
    var list = [
      { label: "الرئيسية", icon: "🏠", go: function () { window.BottomNav.go("home"); } },
      { label: "الصلاة ومواقيت الصلاة والأذان والقبلة", icon: "🕌", go: function () { window.BottomNav.go("prayerpage"); } },
      { label: "أنت وبياناتي وإحصائياتي", icon: "👤", go: function () { window.BottomNav.go("you"); } },
      { label: "الإعدادات والسمات واللغة وتوفير الطاقة والمزيد", icon: "⚙️", go: function () { window.AzkarApp.show("settings"); } }
    ];
    document.querySelectorAll("#tabs button[data-tab-label]").forEach(function (btn) {
      list.push({
        label: btn.getAttribute("data-tab-label"),
        icon: "🌿",
        go: function () { btn.click(); }
      });
    });
    cachedEntries = list;
    return list;
  }

  // بحث جزئي: كل كلمة كتبها المستخدم موجودة في الاسم، والترتيب بالأقرب أولًا.
  function search(query) {
    var q = norm(query);
    if (!q) return [];
    var words = q.split(" ");
    return entries().map(function (entry) {
      var hay = norm(entry.label);
      var score = 0;
      if (hay.indexOf(q) === 0) score = 3;
      else if (hay.indexOf(q) >= 0) score = 2;
      else if (words.every(function (w) { return hay.indexOf(w) >= 0; })) score = 1;
      return { entry: entry, score: score };
    }).filter(function (r) { return r.score > 0; })
      .sort(function (a, b) { return b.score - a.score; })
      .slice(0, 12).map(function (r) { return r.entry; });
  }

  function init() {
    var seniors = document.getElementById("seniorsBtn");
    if (seniors) seniors.addEventListener("click", function () {
      if (window.AzkarApp) window.AzkarApp.goTo("settings", "accessibilityBox", "وضع كبار السن");
    });
    var netDot = document.getElementById("netDot");
    function paintNet() {
      var on = navigator.onLine !== false;
      if (netDot) {
        netDot.classList.toggle("offline", !on);
        netDot.setAttribute("aria-label", on ? "متصل بالإنترنت" : "غير متصل بالإنترنت");
        netDot.title = on ? "متصل بالإنترنت" : "غير متصل بالإنترنت";
      }
    }
    paintNet();
    window.addEventListener("online", paintNet);
    window.addEventListener("offline", paintNet);
    var btn = document.getElementById("topSearchBtn");
    var panel = document.getElementById("topSearchPanel");
    var input = document.getElementById("topSearchInput");
    var results = document.getElementById("topSearchResults");
    if (!btn || !panel || !input || !results) return;

    function close() { panel.hidden = true; input.value = ""; results.textContent = ""; }
    function render() {
      var found = search(input.value);
      results.textContent = "";
      if (!norm(input.value)) return;
      if (!found.length) {
        var empty = document.createElement("p");
        empty.className = "muted small center";
        empty.textContent = "لا نتيجة مطابقة، جرّب كلمة أقصر مثل: صباح، مصحف، زكاة";
        results.appendChild(empty);
        return;
      }
      found.forEach(function (entry) {
        var item = document.createElement("button");
        item.type = "button";
        item.className = "top-search-item";
        item.textContent = entry.icon + " " + entry.label;
        item.addEventListener("click", function () { close(); entry.go(); });
        results.appendChild(item);
      });
    }

    btn.addEventListener("click", function () {
      panel.hidden = !panel.hidden;
      if (!panel.hidden) { render(); input.focus(); }
    });
    var searchRaf = 0;
    input.addEventListener("input", function () {
      if (searchRaf) return;
      searchRaf = requestAnimationFrame(function () { searchRaf = 0; render(); });
    });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Escape") close();
      if (e.key === "Enter") {
        var first = results.querySelector(".top-search-item");
        if (first) first.click();
      }
    });
  }

  return { init: init, search: search, norm: norm };
})();
