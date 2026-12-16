// أذكار الأطفال: بطاقات ملونة كبيرة بأذكار قصيرة وعداد بسيط، ونجمة عند إتمام كل بطاقة.
// النجوم محفوظة محليًا: azkar_kids_stars. بلا صوت آلي وبلا تسجيلات غير مؤكدة —
// يقرأ الطفل أو يردّد مع وليّه، والعدّ بالضغط على البطاقة نفسها.
window.Kids = (function () {
  "use strict";
  var KEY = "azkar_kids_stars";
  var bound = false;
  var counts = {}; // index -> العدد الحالي في هذه الجلسة
  var toastFn = function (m) { if (window.AzkarApp && window.AzkarApp.toast) window.AzkarApp.toast(m); };

  var ITEMS = [
    { text: "سُبْحَانَ الله", hint: "ننزّه الله عن كل نقص", icon: "🌿", target: 33, color: "#1e7a4f" },
    { text: "الْحَمْدُ لِلَّه", hint: "نشكر الله على نعمه", icon: "💛", target: 33, color: "#9a6b00" },
    { text: "اللهُ أَكْبَر", hint: "الله أكبر من كل شيء", icon: "🌙", target: 33, color: "#4a5ac8" },
    { text: "لَا إِلَهَ إِلَّا الله", hint: "أفضل الذكر", icon: "☀️", target: 10, color: "#c24e32" },
    { text: "أَسْتَغْفِرُ الله", hint: "نطلب من الله المغفرة", icon: "🤲", target: 33, color: "#8e5bb5" },
    { text: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّد", hint: "نصلّي على نبينا ﷺ", icon: "🕌", target: 10, color: "#177070" },
    { text: "بِسْمِ الله", hint: "نقولها قبل الأكل والشرب", icon: "🍎", target: 10, color: "#c23a5c" },
    { text: "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا", hint: "نقولها بعد الأكل", icon: "🍽️", target: 10, color: "#9a5a12" },
    { text: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا", hint: "دعاء قبل النوم", icon: "⭐", target: 10, color: "#3d5a99" }
  ];

  function $(id) { return document.getElementById(id); }
  function loadStars() {
    try {
      var raw = localStorage.getItem(KEY);
      var v = JSON.parse(raw || "0");
      var n = (v && typeof v === "object") ? Number(v.stars) : Number(v);
      return isNaN(n) || n < 0 ? 0 : Math.floor(n);
    } catch (e) { return 0; }
  }
  function saveStars(n) { try { localStorage.setItem(KEY, JSON.stringify(n)); } catch (e) {} }

  function renderStars() {
    var el = $("kidsStars"); if (!el) return;
    var n = loadStars();
    var row = "";
    for (var i = 0; i < Math.min(n, 20); i++) row += "⭐";
    el.textContent = "نجومي: " + n + (row ? "  " + row : "") + (n > 20 ? " …" : "");
  }

  // تنسيق ذاتي محدود النطاق حتى تعمل البطاقات حتى قبل إضافة CSS في الصفحة
  function injectStyle() {
    if (document.getElementById("kids-style")) return;
    var style = document.createElement("style");
    style.id = "kids-style";
    style.textContent =
      "#kidsGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}" +
      ".kids-card{position:relative;border:none;border-radius:20px;padding:18px 10px 14px;color:#fff;" +
      "cursor:pointer;font-family:inherit;text-align:center;box-shadow:0 4px 14px rgba(0,0,0,.18);" +
      "transition:transform .1s cubic-bezier(.34,1.4,.64,1);-webkit-tap-highlight-color:transparent}" +
      ".kids-card:active{transform:scale(.96)}" +
      ".kids-icon{font-size:2.2rem;display:block}" +
      ".kids-text{font-size:1.35rem;font-weight:700;line-height:1.7;display:block}" +
      ".kids-hint{font-size:.85rem;opacity:.92;display:block}" +
      ".kids-count{font-size:1.15rem;font-weight:700;display:block;margin-top:6px}" +
      ".kids-bar{height:8px;border-radius:99px;background:rgba(255,255,255,.35);margin-top:8px;overflow:hidden}" +
      ".kids-bar i{display:block;height:100%;width:100%;background:#fff;border-radius:99px;transform:scaleX(0);transform-origin:right;transition:transform .12s ease}" +
      ".kids-burst{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;" +
      "font-size:2.6rem;pointer-events:none;animation:kids-pop .55s ease forwards}" +
      "@keyframes kids-pop{0%{opacity:0;transform:scale(.4)}35%{opacity:1;transform:scale(1.25)}" +
      "100%{opacity:0;transform:scale(1.5) translateY(-18px)}}" +
      ".kids-celebrate{animation:kids-wiggle .32s ease}" +
      "@keyframes kids-wiggle{0%,100%{transform:rotate(0)}25%{transform:rotate(-2deg) scale(1.03)}" +
      "75%{transform:rotate(2deg) scale(1.03)}}";
    document.head.appendChild(style);
  }

  function paintCard(card, item, i) {
    var count = counts[i] || 0;
    var done = count >= item.target;
    card.querySelector(".kids-count").textContent = done ?
      "⭐ أحسنت! اضغط للعب من جديد" : count + " / " + item.target;
    card.querySelector(".kids-bar i").style.transform =
      "scaleX(" + Math.min(1, count / item.target) + ")";
    card.setAttribute("aria-label", item.text + "، " + count + " من " + item.target);
  }

  function tap(card, item, i) {
    var count = counts[i] || 0;
    if (count >= item.target) { counts[i] = 0; paintCard(card, item, i); return; }
    counts[i] = count + 1;
    if (navigator.vibrate) navigator.vibrate(10);
    paintCard(card, item, i);
    if (counts[i] >= item.target) {
      var stars = loadStars() + 1;
      saveStars(stars);
      renderStars();
      if (card.animate) {
        card.animate(
          [{ transform: "scale(1)" },
           { transform: "scale(1.07) rotate(-1.5deg)", offset: 0.4 },
           { transform: "scale(1)" }],
          { duration: 280, easing: "cubic-bezier(.22,1,.36,1)" });
      }
      var burst = document.createElement("span");
      burst.className = "kids-burst";
      burst.textContent = "⭐🎉⭐";
      card.appendChild(burst);
      setTimeout(function () { burst.remove(); }, 600);
      toastFn("⭐ أحسنت! أتممت «" + item.text + "» وكسبت نجمة");
    }
  }

  function buildGrid() {
    var grid = $("kidsGrid"); if (!grid) return;
    grid.textContent = "";
    var frag = document.createDocumentFragment();
    ITEMS.forEach(function (item, i) {
      var card = document.createElement("button");
      card.type = "button";
      card.className = "kids-card";
      card.style.background = "linear-gradient(150deg," + item.color + "," + item.color + "bb)";
      var icon = document.createElement("span"); icon.className = "kids-icon"; icon.textContent = item.icon;
      var text = document.createElement("span"); text.className = "kids-text"; text.textContent = item.text;
      var hint = document.createElement("span"); hint.className = "kids-hint"; hint.textContent = item.hint;
      var count = document.createElement("span"); count.className = "kids-count";
      var bar = document.createElement("span"); bar.className = "kids-bar";
      bar.appendChild(document.createElement("i"));
      card.appendChild(icon); card.appendChild(text); card.appendChild(hint);
      card.appendChild(count); card.appendChild(bar);
      // لمس فوري بلا تأخير، ومنع العد المكرر من click التالي (نفس أسلوب العداد الرئيسي)
      var last = 0;
      card.addEventListener("pointerdown", function (e) {
        last = Date.now(); tap(card, item, i);
      });
      card.addEventListener("pointerup", function () { last = Date.now(); });
      card.addEventListener("click", function (e) {
        if (last && Date.now() - last < 1000) { e.preventDefault(); return; }
        tap(card, item, i); // لوحة مفاتيح/إمكانية وصول
      });
      paintCard(card, item, i);
      frag.appendChild(card);
    });
    grid.appendChild(frag);
  }

  function setup() {
    if (bound) return;
    bound = true;
    injectStyle();
    buildGrid();
    renderStars();
    var reset = $("kidsResetStars");
    if (reset) reset.addEventListener("click", function () {
      if (typeof confirm === "function" && !confirm("تصفير نجوم الأطفال؟")) return;
      saveStars(0);
      counts = {};
      buildGrid();
      renderStars();
      toastFn("صُفّرت النجوم، بداية جديدة ⭐");
    });
  }

  function init(toast) {
    if (typeof toast === "function") toastFn = toast;
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
    else setup();
  }

  return { init: init };
})();
