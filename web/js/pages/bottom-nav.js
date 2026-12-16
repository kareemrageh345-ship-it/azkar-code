// لوحة التحكم السفلية الثابتة، مثل التطبيقات الكبيرة: ثلاثة أزرار فقط.
// «الرئيسية» الصفحة الحالية كما هي، «الصلاة» كل ما يخص الصلاة،
// و«أنت» بصورة المستخدم الصغيرة وتحتها كلمة أنت.
// كل زر يفتح صفحته المستقلة، واللوحة تختفي أثناء بوابتي الموقع والتسجيل.
window.BottomNav = (function () {
  "use strict";
  var PAGES = ["home", "prayerpage", "you"];

  function profile() {
    try {
      var p = JSON.parse(localStorage.getItem("azkar_profile_v1") || "null");
      return p && typeof p === "object" ? p : null;
    } catch (e) { return null; }
  }

  var avatarSig = null;
  var glossGeom = {}; // قياسات اللمعة مخزنة: لا قراءة تخطيط مع كل تنقل
  function paintAvatar() {
    var slot = document.getElementById("bottomNavAvatar");
    if (!slot) return;
    var p = profile();
    var sig = p ? (p.photo || "") + "|" + (p.firstName || "") : "";
    if (sig === avatarSig) return; // لا إعادة إنشاء صورة بلا تغيير
    avatarSig = sig;
    slot.textContent = "";
    if (p && p.photo && String(p.photo).indexOf("data:image/") === 0) {
      var img = document.createElement("img");
      img.src = p.photo; img.alt = "";
      slot.appendChild(img);
    } else {
      slot.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.5"/><path d="M5 20c1.2-3.4 3.8-5 7-5s5.8 1.6 7 5"/></svg>';
    }
  }

  function currentPage() {
    for (var i = 0; i < PAGES.length; i++) {
      var node = document.getElementById("view-" + PAGES[i]);
      if (node && node.classList.contains("show")) return PAGES[i];
    }
    var settings = document.getElementById("view-settings");
    if (settings && settings.classList.contains("show")) return "you";
    return "";
  }

  function paint() {
    var nav = document.getElementById("bottomNav");
    if (!nav) return;
    // أثناء بوابة الموقع أو صفحة التسجيل لا لوحة تحت، فالصفحة الأولى وحدها.
    var locGate = document.getElementById("locGate");
    var profileGate = document.querySelector(".profile-page:not([hidden])");
    nav.hidden = !!((locGate && !locGate.hidden) || profileGate);
    var current = currentPage();
    var gloss = document.getElementById("bottomNavGloss");
    nav.querySelectorAll("button[data-page]").forEach(function (btn) {
      var on = btn.getAttribute("data-page") === current;
      btn.classList.toggle("active", on);
      btn.setAttribute("aria-current", on ? "page" : "false");
      // اللمعة تنزلق لمكان الزر المفتوح بعرضه نفسه، بحركة ناعمة واحدة.
      if (on && gloss) {
        // قياس حي كل رسم: التخزين كان يثبّت لمعة بعرض أو موضع قديم
        // بعد البوابات أو تحميل الخطوط فتختفي من أول فتح.
        if (!btn.offsetWidth) { gloss.style.opacity = "0"; return; }
        gloss.style.width = btn.offsetWidth + "px";
        gloss.style.transform = "translateX(" + btn.offsetLeft + "px)";
        gloss.style.opacity = "1";
      }
    });
    if (!current && gloss) gloss.style.opacity = "0";
    paintAvatar();
  }

  function go(page) {
    if (window.AzkarApp) window.AzkarApp.show(page);
    if (page === "you" && window.YouPage) window.YouPage.paint();
    if (page === "prayerpage" && window.PrayerPage) window.PrayerPage.paintTimer();
    requestAnimationFrame(paint);
  }

  function init() {
    var nav = document.getElementById("bottomNav");
    if (!nav) return;
    nav.querySelectorAll("button[data-page]").forEach(function (btn) {
      btn.addEventListener("click", function () { go(btn.getAttribute("data-page")); });
    });
    paint();
    // بلا مؤقت دوري: نرسم عند تغير الصفحة الظاهرة فقط، مجمعًا في إطار واحد.
    var queued = false;
    var obs = new MutationObserver(function () {
      if (queued) return; queued = true;
      requestAnimationFrame(function () { queued = false; paint(); });
    });
    PAGES.concat(["settings"]).forEach(function (id) {
      var node = document.getElementById("view-" + id);
      if (node) obs.observe(node, { attributes: true, attributeFilter: ["class"] });
    });
    var gate = document.getElementById("locGate");
    if (gate) obs.observe(gate, { attributes: true, attributeFilter: ["hidden"] });
    var profileGate = document.querySelector(".profile-page");
    if (profileGate) obs.observe(profileGate, { attributes: true, attributeFilter: ["hidden"] });
    // بوابتا أول فتح تفتحان وتغلقان بكلاسات على html: نرسم اللمعة بعدها
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    window.addEventListener("resize", function () { glossGeom = {}; paint(); });
    window.addEventListener("load", function () { requestAnimationFrame(paint); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { paint(); });
  }

  return { init: init, go: go, paint: paint };
})();
