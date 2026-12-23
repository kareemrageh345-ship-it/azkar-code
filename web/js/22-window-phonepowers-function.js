/* ===== phone-powers.js: الإشعارات والصلاحيات والودجت =====
   ما يعمل فعلًا في نسخة الويب: إذن إشعارات حقيقي، إشعارات نظام بأيقونة
   واهتزاز وفتح القسم الصحيح عند الضغط، تثبيت على الشاشة الرئيسية
   باختصارات، تشغيل قرآن/أذان في الخلفية أثناء تصغير التطبيق مع تحكم
   شاشة القفل، ومعاينة ودجت حية ببيانات المستخدم الحقيقية.
   ما يحتاج نسخة أندرويد أصلية (APK) ويُشرح للمستخدم بصراحة داخل
   الصفحة: ودجت نظام حقيقي على الشاشة الرئيسية، أذان مضمون والهاتف
   مقفل والتطبيق مغلق تمامًا، ومنبه دقيق بعد إعادة تشغيل الهاتف. */
window.PhonePowers = (function () {
  "use strict";
  function $(id) { return document.getElementById(id); }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }
  function load(k, d) {
    try { var v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; }
    catch (e) { return d; }
  }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function toast(m) { if (window.AzkarApp && AzkarApp.toast) AzkarApp.toast(m); }
  function go(panel) { if (typeof openFeature === "function") openFeature(panel); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function fmt12(t) {
    if (!t) return "";
    var p = String(t).split(":"), h = Number(p[0]), m = p[1] || "00";
    if (!isFinite(h)) return String(t);
    var ap = h >= 12 ? "م" : "ص";
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ":" + m + " " + ap;
  }
  function fmtCountdown(ms) {
    if (ms < 0) ms = 0;
    var s = Math.floor(ms / 1000);
    return pad(Math.floor(s / 3600)) + ":" + pad(Math.floor((s % 3600) / 60)) + ":" + pad(s % 60);
  }

  /* ---------- إشعارات نظام حقيقية عبر Service Worker عند توفره ----------
     أندرويد كروم يمنع new Notification مباشرة ويطلب
     registration.showNotification، فنوجّه كل إشعارات التطبيق
     (أذان، قبل الصلاة، أذكار، ورد، سنن) من هنا بأيقونة واهتزاز
     ورابط يفتح القسم الصحيح، مع رجوع للإشعار العادي إن تعذر. */
  var NativeNotification = ("Notification" in window) ? window.Notification : null;
  function notifTarget(title) {
    var t = String(title || "");
    if (/ورد|ختمة/.test(t)) return "./?go=wird";
    if (/تذكير:/.test(t)) return "./?go=dhikr";
    if (/سنة|بيض/.test(t)) return "./?go=prayer";
    return "./?go=prayer";
  }
  function showSystemNotification(title, body) {
    if (!NativeNotification || NativeNotification.permission !== "granted")
      return Promise.resolve(false);
    var opts = {
      body: body || "",
      icon: "images/img-ff551f73e1.webp",
      badge: "images/img-e7c20b0855.webp",
      tag: "rafiq-" + String(title || "").slice(0, 40),
      renotify: true,
      vibrate: [180, 80, 180],
      data: { url: notifTarget(title) }
    };
    function fallback() {
      try { new NativeNotification(title, { body: body || "" }); return true; }
      catch (e) { return false; }
    }
    if ("serviceWorker" in navigator && navigator.serviceWorker.getRegistration) {
      return navigator.serviceWorker.getRegistration().then(function (reg) {
        if (reg && reg.showNotification)
          return reg.showNotification(title, opts).then(function () { return true; });
        return fallback();
      }).catch(fallback);
    }
    return Promise.resolve(fallback());
  }
  if (NativeNotification) {
    try {
      var Patched = function (title, options) {
        showSystemNotification(title, options && options.body);
        return { close: function () {}, addEventListener: function () {},
                 removeEventListener: function () {} };
      };
      Object.defineProperty(Patched, "permission", {
        get: function () { return NativeNotification.permission; }
      });
      Patched.requestPermission = function () {
        return NativeNotification.requestPermission.apply(NativeNotification, arguments);
      };
      window.Notification = Patched;
    } catch (e) { /* بيئة تمنع الاستبدال: الإشعارات العادية تكمل كما هي */ }
  }
  function requestNotifications() {
    if (!NativeNotification) return Promise.resolve("unsupported");
    if (NativeNotification.permission !== "default")
      return Promise.resolve(NativeNotification.permission);
    try {
      var p = NativeNotification.requestPermission();
      return (p && p.then) ? p : Promise.resolve(NativeNotification.permission);
    } catch (e) { return Promise.resolve(NativeNotification.permission); }
  }
  function enableAdhan() {
    var chk = $("adhanEnabled");
    if (chk && !chk.checked) { chk.checked = true; chk.dispatchEvent(new Event("change")); }
    var prefs = load("azkar_notif_prefs_v1", {});
    prefs.adhan = true; save("azkar_notif_prefs_v1", prefs);
  }

  /* ---------- التثبيت على الشاشة الرئيسية ---------- */
  var deferredInstall = null, installed = false;
  window.addEventListener("beforeinstallprompt", function (e) {
    e.preventDefault(); deferredInstall = e; refreshOpenPages();
  });
  window.addEventListener("appinstalled", function () {
    installed = true; deferredInstall = null; refreshOpenPages();
    toast("اتثبّت رفيق المؤمن على شاشتك الرئيسية 📱");
  });
  function isStandalone() {
    return installed ||
      (window.matchMedia && window.matchMedia("(display-mode: standalone)").matches) ||
      window.navigator.standalone === true;
  }
  function promptInstall() {
    if (!deferredInstall) return Promise.resolve(false);
    var installEvent = deferredInstall;
    deferredInstall = null;
    installEvent["prompt"]();
    return installEvent.userChoice.then(function (choice) {
      refreshOpenPages();
      return !!(choice && choice.outcome === "accepted");
    }).catch(function () { return false; });
  }

  /* ---------- روابط الاختصارات والإشعارات: ?go= ---------- */
  function openTarget(target) {
    if (target === "prayer") { if (window.AzkarApp) AzkarApp.show("prayer"); }
    else if (target === "qibla") { if (typeof openQibla === "function") openQibla(); }
    else if (target === "ramadan") go("featRamadan");
    else if (target === "dhikr") { if (window.AzkarApp) AzkarApp.openDhikr("morning", 0); }
    else if (target === "wird") { if (window.AzkarApp) AzkarApp.show("quran"); }
    else if (target === "widgets") go("widgetBox");
    else if (target === "notifications") go("healthBox");
    else if (target === "adhan") {
      if (typeof Nav !== "undefined" && typeof baseScreen === "function")
        Nav.push(baseScreen("adhan"));
    }
  }
  function handleDeepLink() {
    var m = /[?&]go=([a-z]+)/.exec(window.location.search || "");
    if (!m) return;
    setTimeout(function () { openTarget(m[1]); }, 500);
  }

  /* ---------- بيانات الودجت الحية من مواقيت المستخدم نفسه ---------- */
  var ORDER = [
    ["Fajr", "الفجر"], ["Sunrise", "الشروق"], ["Dhuhr", "الظهر"],
    ["Asr", "العصر"], ["Maghrib", "المغرب"], ["Isha", "العشاء"]
  ];
  function prayerData() {
    var rows = [], info = null;
    try { rows = window.PrayerSchedule ? window.PrayerSchedule() : []; } catch (e) {}
    try { info = window.PrayerInfo ? window.PrayerInfo() : null; } catch (e) {}
    var now = Date.now();
    var next = rows.filter(function (r) { return r.epoch > now; })[0] || null;
    return { rows: rows, info: info, next: next,
             timings: (info && info.timings) || null,
             label: (info && info.label) || "" };
  }
  function qiblaBearing() {
    var p = null;
    try { p = window.PrayerPlace ? window.PrayerPlace() : null; } catch (e) {}
    if (!p || !isFinite(Number(p.lat)) || !isFinite(Number(p.lon))) return null;
    var kaabaLat = 21.422487 * Math.PI / 180, kaabaLon = 39.826206 * Math.PI / 180;
    var lat = Number(p.lat) * Math.PI / 180, lon = Number(p.lon) * Math.PI / 180;
    var dLon = kaabaLon - lon;
    var y = Math.sin(dLon);
    var x = Math.cos(lat) * Math.tan(kaabaLat) - Math.sin(lat) * Math.cos(dLon);
    var deg = Math.atan2(y, x) * 180 / Math.PI;
    return (deg + 360) % 360;
  }
  var CARDINALS = ["الشمال", "الشمال الشرقي", "الشرق", "الجنوب الشرقي",
                   "الجنوب", "الجنوب الغربي", "الغرب", "الشمال الغربي"];
  function textOf(id) {
    var n = $(id);
    return n ? (n.textContent || "").trim() : "";
  }

  function widgetButton(cls, label, target) {
    var b = el("button", "pp-widget " + cls);
    b.type = "button";
    b.setAttribute("aria-label", label);
    b.addEventListener("click", function () { openTarget(target); });
    return b;
  }
  function buildWidgets() {
    var d = prayerData();
    var wrap = el("div", "pp-widgets");

    /* ودجت الصلاة الكبير: نفس روح الجزء العلوي في الرئيسية */
    var prayer = widgetButton("wide", "ودجت مواقيت الصلاة", "prayer");
    prayer.appendChild(el("div", "pp-w-label",
      "🕌 رفيق المؤمن" + (d.label ? " · " + d.label : "")));
    if (d.next) {
      prayer.appendChild(el("div", "pp-w-title",
        "الصلاة التالية: " + d.next.name + " · " + fmt12(d.next.time)));
      var count = el("div", "pp-count", fmtCountdown(d.next.epoch - Date.now()));
      count.id = "ppWidgetCountdown";
      prayer.appendChild(count);
      prayer.appendChild(el("div", "pp-w-sub", "الوقت المتبقي على الأذان"));
    } else {
      prayer.appendChild(el("div", "pp-w-title", "مواقيت الصلاة"));
      prayer.appendChild(el("div", "pp-w-sub",
        "حدّد موقعك أو مدينتك مرة واحدة، وتظهر مواقيتك هنا بالضبط."));
    }
    if (d.timings) {
      var times = el("div", "pp-times");
      ORDER.forEach(function (pair) {
        var cell = el("div", d.next && d.next.key === pair[0] ? "next" : "");
        cell.appendChild(el("span", null, pair[1]));
        cell.appendChild(el("b", null, fmt12(d.timings[pair[0]])));
        times.appendChild(cell);
      });
      prayer.appendChild(times);
    }
    wrap.appendChild(prayer);

    /* ودجت القبلة */
    var qibla = widgetButton("qibla", "ودجت القبلة", "qibla");
    qibla.appendChild(el("div", "pp-w-label", "🧭 القبلة"));
    var bearing = qiblaBearing();
    var dial = el("div", "pp-qibla-dial");
    dial.appendChild(el("span", "pp-qibla-n", "N"));
    var needle = el("div", "pp-qibla-needle", "🕋");
    if (bearing != null) needle.style.transform = "rotate(" + bearing + "deg)";
    dial.appendChild(needle);
    qibla.appendChild(dial);
    qibla.appendChild(el("div", "pp-w-title",
      bearing != null ? Math.round(bearing) + "°" : "حدّد موقعك"));
    qibla.appendChild(el("div", "pp-w-sub",
      bearing != null
        ? "اتجاه الكعبة نحو " + CARDINALS[Math.round(bearing / 45) % 8]
        : "يظهر اتجاه الكعبة بعد تحديد المكان"));
    wrap.appendChild(qibla);

    /* ودجت إمساكية رمضان */
    var ramadan = widgetButton("ramadan", "ودجت إمساكية رمضان", "ramadan");
    ramadan.appendChild(el("div", "pp-w-label", "🌙 إمساكية رمضان"));
    if (d.timings) {
      ramadan.appendChild(el("div", "pp-w-title",
        "الإمساك " + fmt12(d.timings.Fajr)));
      ramadan.appendChild(el("div", "pp-w-sub",
        "الإفطار " + fmt12(d.timings.Maghrib) +
        (textOf("ramadanCountdown") ? "\n" + textOf("ramadanCountdown") : "")));
      ramadan.lastChild.style.whiteSpace = "pre-line";
    } else {
      ramadan.appendChild(el("div", "pp-w-title", "الإمساك والإفطار"));
      ramadan.appendChild(el("div", "pp-w-sub", "تظهر بعد تحديد موقعك أو مدينتك"));
    }
    wrap.appendChild(ramadan);

    /* ودجت ذكر اليوم */
    var dhikr = widgetButton("", "ودجت ذكر اليوم", "dhikr");
    dhikr.appendChild(el("div", "pp-w-label", "✨ ذكر اليوم"));
    var dhikrText = textOf("dailyZikrText");
    dhikr.appendChild(el("div", "pp-w-title",
      dhikrText ? dhikrText.slice(0, 90) : "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ"));
    dhikr.appendChild(el("div", "pp-w-sub", textOf("dailyZikrSource") || "اضغط لبدء أذكارك"));
    wrap.appendChild(dhikr);

    /* ودجت ورد القرآن */
    var wird = widgetButton("", "ودجت ورد القرآن", "wird");
    wird.appendChild(el("div", "pp-w-label", "📖 ورد القرآن"));
    wird.appendChild(el("div", "pp-w-title",
      textOf("homeContinueTitle") || "ابدأ قراءتك من الفاتحة"));
    wird.appendChild(el("div", "pp-w-sub",
      textOf("homeContinueMeta") || "متابعة القراءة من آخر موضع"));
    wrap.appendChild(wird);
    return wrap;
  }

  function renderWidgets() {
    var host = $("widgetBox");
    if (!host) return;
    host.innerHTML = "";
    host.appendChild(el("h2", null, "📱 الودجت والشاشة الرئيسية"));
    host.appendChild(el("p", "pp-lead",
      "دي معاينة حية بمواقيتك وبياناتك الحقيقية، بنفس شكل الودجتات " +
      "اللي هتكون على الشاشة الرئيسية. اضغط أي ودجت ليفتح قسمه."));

    var phone = el("div", "pp-phone");
    var screen = el("div", "pp-screen");
    var top = el("div", "pp-screen-top");
    var clock = el("span", null, "");
    clock.id = "ppWidgetClock";
    top.appendChild(clock);
    top.appendChild(el("span", null, textOf("homeHijri") || "رفيق المؤمن"));
    screen.appendChild(top);
    screen.appendChild(buildWidgets());
    var dock = el("div", "pp-dock");
    var icon = document.createElement("img");
    icon.src = "images/img-ff551f73e1.webp";
    icon.alt = "رفيق المؤمن";
    dock.appendChild(icon);
    ["📿", "📖", "🧭"].forEach(function (s) { dock.appendChild(el("span", null, s)); });
    screen.appendChild(dock);
    phone.appendChild(screen);
    host.appendChild(phone);
    paintWidgetClock();

    var list = el("div", "pp-widget-list");
    [
      ["🕌 ودجت الصلاة الكبير", "الصلاة التالية والعدّاد وكل مواقيت اليوم ورا بعضها", "prayer"],
      ["🧭 ودجت القبلة", "اتجاه الكعبة بالدرجات من مكانك", "qibla"],
      ["🌙 ودجت إمساكية رمضان", "الإمساك والإفطار وعدّاد رمضان", "ramadan"],
      ["✨ ودجت ذكر اليوم", "ذكر متجدد كل يوم على شاشتك", "dhikr"],
      ["📖 ودجت ورد القرآن", "متابعة القراءة من آخر موضع وصلت له", "wird"],
      ["🔔 ودجت التنبيهات", "حالة الأذان والإشعارات وصلاحيات الهاتف", "notifications"]
    ].forEach(function (w) {
      var b = el("button", "pp-widget-item");
      b.type = "button";
      b.appendChild(el("b", null, w[0]));
      b.appendChild(el("small", null, w[1]));
      b.addEventListener("click", function () { openTarget(w[2]); });
      list.appendChild(b);
    });
    host.appendChild(list);

    var actions = el("div", "pp-actions");
    if (isStandalone()) {
      var done = el("button", "pp-btn primary", "✓ التطبيق على شاشتك الرئيسية");
      done.type = "button"; done.disabled = true;
      actions.appendChild(done);
    } else if (deferredInstall) {
      var install = el("button", "pp-btn primary", "⬇️ تثبيت رفيق المؤمن على الشاشة الرئيسية");
      install.type = "button";
      install.addEventListener("click", function () { promptInstall(); });
      actions.appendChild(install);
    }
    var notif = el("button", "pp-btn", "🔔 الإشعارات وصلاحيات الهاتف");
    notif.type = "button";
    notif.addEventListener("click", function () { go("healthBox"); });
    actions.appendChild(notif);
    host.appendChild(actions);

    host.appendChild(el("h3", null, "إضافة التطبيق واختصاراته لشاشتك"));
    var steps = el("ol", "pp-steps");
    [
      ["أندرويد (Chrome): ", "قائمة ⋮ ← «تثبيت التطبيق» أو «إضافة إلى الشاشة الرئيسية». بعد التثبيت، الضغط المطوّل على أيقونة رفيق المؤمن يعرض اختصارات الصلاة والقبلة والإمساكية والأذكار."],
      ["آيفون (Safari): ", "زر المشاركة ← «إضافة إلى الشاشة الرئيسية»."],
      ["داخل Muse: ", "التطبيق يعمل كاملًا هنا، والتثبيت والودجت الحقيقي يكونان من الرابط العام أو نسخة APK."]
    ].forEach(function (s) {
      var li = el("li");
      li.appendChild(el("b", null, s[0]));
      li.appendChild(document.createTextNode(s[1]));
      steps.appendChild(li);
    });
    host.appendChild(steps);

    var note = el("div", "pp-note");
    note.appendChild(el("b", null, "الودجت الحقيقي على شاشة الهاتف: "));
    note.appendChild(document.createTextNode(
      "أندرويد وآيفون لا يسمحان لأي صفحة ويب بزرع ودجت حي على الشاشة " +
      "الرئيسية؛ الودجت الحقيقي جزء من نسخة التطبيق الأصلية (APK). " +
      "المعاينة اللي فوق هي نفس التصميم والبيانات اللي هتتنقل للودجتات " +
      "الأصلية: صلاة، قبلة، إمساكية، ذكر اليوم، وورد القرآن، وتتحدث " +
      "تلقائيًا حتى والتطبيق مقفول."));
    host.appendChild(note);
  }
  function paintWidgetClock() {
    var clock = $("ppWidgetClock");
    if (clock) {
      var now = new Date();
      clock.textContent = fmt12(pad(now.getHours()) + ":" + pad(now.getMinutes()));
    }
    var count = $("ppWidgetCountdown");
    if (count) {
      var d = prayerData();
      if (d.next) count.textContent = fmtCountdown(d.next.epoch - Date.now());
    }
  }

  /* ---------- مركز الإشعارات وصلاحيات الهاتف ---------- */
  function stateChip(text, kind) {
    return el("span", "pp-state" + (kind ? " " + kind : ""), text);
  }
  function permCard(title, desc, chip, actionLabel, action) {
    var card = el("div", "pp-card");
    card.appendChild(el("h3", null, title));
    card.appendChild(el("p", null, desc));
    card.appendChild(chip);
    if (actionLabel) {
      var row = el("div", "pp-actions");
      var b = el("button", "pp-btn", actionLabel);
      b.type = "button";
      b.addEventListener("click", action);
      row.appendChild(b);
      card.appendChild(row);
    }
    return card;
  }
  function switchRow(title, desc, on, change) {
    var row = el("div", "pp-switch-row");
    var tx = el("div", "pp-switch-text");
    tx.appendChild(el("b", null, title));
    tx.appendChild(el("small", null, desc));
    row.appendChild(tx);
    var sw = el("button", "pp-switch");
    sw.type = "button";
    sw.setAttribute("role", "switch");
    sw.setAttribute("aria-label", title);
    sw.setAttribute("aria-checked", on ? "true" : "false");
    sw.addEventListener("click", function () {
      var next = sw.getAttribute("aria-checked") !== "true";
      sw.setAttribute("aria-checked", next ? "true" : "false");
      change(next);
    });
    row.appendChild(sw);
    return row;
  }
  function renderPermissions() {
    var host = $("healthBox");
    if (!host) return;
    host.innerHTML = "";
    host.appendChild(el("h2", null, "🔔 الإشعارات وصلاحيات الهاتف"));
    host.appendChild(el("p", "pp-lead",
      "كل صلاحية هنا لسبب واضح، وتقدر تقفلها أي وقت من إعدادات هاتفك. " +
      "لا إعلانات ولا تتبع، وبياناتك على جهازك."));

    var perm = NativeNotification ? NativeNotification.permission : "unsupported";
    var adhanOn = !!($("adhanEnabled") && $("adhanEnabled").checked);
    var place = null;
    try { place = window.PrayerPlace ? window.PrayerPlace() : null; } catch (e) {}
    var profile = load("azkar_profile_v1", null);

    var grid = el("div", "pp-grid");
    grid.appendChild(permCard("🔔 إشعارات الهاتف",
      "تنبيه قبل الصلاة، وعند دخول وقتها، وتذكيرات الأذكار والورد.",
      perm === "granted" ? stateChip("✓ مفعّلة")
        : perm === "denied" ? stateChip("محظورة من الهاتف", "off")
        : perm === "unsupported" ? stateChip("غير متاحة هنا", "warn")
        : stateChip("لسه ما اتفعّلتش", "warn"),
      perm === "granted" ? "إرسال إشعار تجريبي" : "تفعيل الإشعارات",
      function () {
        if (perm === "granted") {
          showSystemNotification("رفيق المؤمن 🔔",
            "الإشعارات شغالة. هيوصلك تنبيه قبل الصلاة وعند الأذان بإذن الله.")
            .then(function (ok) {
              toast(ok ? "اتبعت إشعار تجريبي، شوفه فوق الشاشة 🔔"
                       : "تعذر إرسال الإشعار من هذه البيئة");
            });
        } else if (perm === "denied") {
          toast("الإشعارات محظورة: إعدادات الهاتف ← التطبيقات ← المتصفح/رفيق المؤمن ← الإشعارات ← سماح");
        } else {
          requestNotifications().then(function (result) {
            if (result === "granted") {
              enableAdhan();
              showSystemNotification("رفيق المؤمن 🔔",
                "تم تفعيل الإشعارات والأذان. تقبل الله منك.");
            }
            renderPermissions();
          });
        }
      }));
    grid.appendChild(permCard("📣 الأذان عند دخول الصلاة",
      "صوت الأذان وشاشته الكاملة في وقت كل صلاة، وتنبيه قبلها بالمدة اللي تختارها.",
      adhanOn ? stateChip("✓ مفعّل") : stateChip("غير مفعّل", "warn"),
      adhanOn ? "معاينة صوت الأذان" : "تفعيل الأذان والإشعارات",
      function () {
        if (adhanOn) {
          var preview = $("adhanPreviewBtn");
          if (preview) preview.click();
          toast("دي معاينة لصوت الأذان، تقدر توقفها من صفحة الأذان");
        } else {
          requestNotifications().then(function () {
            enableAdhan(); renderPermissions();
            toast("اتفعّل الأذان عند دخول كل صلاة 📣");
          });
        }
      }));
    grid.appendChild(permCard("📍 الموقع",
      "لمواقيت صلاة وقبلة وإمساكية مضبوطة على مكانك، أو اختر مدينتك يدويًا.",
      place ? stateChip("✓ مكانك محفوظ") : stateChip("غير محدد", "warn"),
      place ? "تحديث موقعي" : "تحديد موقعي",
      function () {
        if (window.PrayerLocate) window.PrayerLocate();
        else if (window.AzkarApp) AzkarApp.show("prayer");
      }));
    grid.appendChild(permCard("🖼️ المعرض والصور",
      "لاختيار صورتك في الملف الشخصي وحفظ بطاقات الأذكار والآيات كصور. لا نطّلع على معرضك؛ أنت تختار الصورة بنفسك.",
      profile && profile.photo ? stateChip("✓ صورتك مختارة")
        : stateChip("اختيارية", "warn"),
      "اختيار صورة من المعرض",
      function () {
        if (window.AzkarProfile && AzkarProfile.openGate)
          AzkarProfile.openGate(!!profile);
        setTimeout(function () {
          var input = $("profilePhotoInput");
          if (input) input.click();
        }, 350);
      }));
    grid.appendChild(permCard("🧭 بوصلة الهاتف",
      "لاتجاه قبلة حي يتحرك مع دوران الهاتف، مع درجة ثابتة من الشمال.",
      ("DeviceOrientationEvent" in window) ? stateChip("✓ متاحة")
        : stateChip("غير متاحة هنا", "warn"),
      "فتح القبلة وتفعيل البوصلة",
      function () { openTarget("qibla"); }));
    grid.appendChild(permCard("🎧 التشغيل في الخلفية",
      "شغّل القرآن أو الأذكار واخرج من التطبيق: الصوت يكمل، وتتحكم فيه من شاشة القفل والإشعارات. الإغلاق الكامل يوقفه ويحفظ موضعك.",
      ("mediaSession" in navigator) ? stateChip("✓ تحكم شاشة القفل متاح")
        : stateChip("حسب جهازك", "warn"),
      "تشغيل القرآن",
      function () { openTarget("wird"); }));
    grid.appendChild(permCard("📱 الشاشة الرئيسية والودجت",
      "ثبّت التطبيق واختصاراته، وشوف معاينة الودجتات الحية ببياناتك.",
      isStandalone() ? stateChip("✓ مثبّت")
        : deferredInstall ? stateChip("جاهز للتثبيت")
        : stateChip("من قائمة المتصفح", "warn"),
      deferredInstall && !isStandalone() ? "تثبيت الآن" : "عرض الودجتات",
      function () {
        if (deferredInstall && !isStandalone()) promptInstall();
        else go("widgetBox");
      }));
    grid.appendChild(permCard("🔋 البطارية والتنبيه الدقيق",
      "بعض الهواتف تؤخر التنبيهات لتوفير البطارية. لو تأخر الأذان، اسمح للتطبيق/المتصفح بالعمل في الخلفية من إعدادات البطارية.",
      stateChip("راجعها لو تأخر تنبيه", "warn"),
      "فتح دليل الأذان والتنبيهات",
      function () { go("adhanGuideBox"); }));
    host.appendChild(grid);

    host.appendChild(el("h3", null, "أنواع التنبيهات"));
    var preSel = $("prePrayerSelect");
    host.appendChild(switchRow("الأذان عند دخول الصلاة",
      "صوت الأذان وشاشته الكاملة وإشعار النظام",
      adhanOn, function (on) {
        var chk = $("adhanEnabled");
        if (chk && chk.checked !== on) { chk.checked = on; chk.dispatchEvent(new Event("change")); }
        if (on) requestNotifications();
      }));
    host.appendChild(switchRow("تنبيه قبل الصلاة",
      "قبل الأذان بربع ساعة، وتقدر تغيّر المدة من إعدادات الأذان",
      preSel ? Number(preSel.value) > 0 : true, function (on) {
        var sel = $("prePrayerSelect");
        if (sel) { sel.value = on ? "15" : "0"; sel.dispatchEvent(new Event("change", { bubbles: true })); }
        if (on) requestNotifications();
      }));
    var sunnah = $("sunnahToggle");
    host.appendChild(switchRow("تذكير بالسنن",
      "صيام الاثنين والخميس، وسورة الكهف يوم الجمعة",
      !!(sunnah && sunnah.checked), function (on) {
        var chk = $("sunnahToggle");
        if (chk && chk.checked !== on) chk.click();
      }));
    var dnd = $("dndToggle");
    host.appendChild(switchRow("عدم الإزعاج وقت الصلاة",
      "كتم التذكيرات ٢٠ دقيقة من دخول وقت الصلاة",
      !!(dnd && dnd.checked), function (on) {
        var chk = $("dndToggle");
        if (chk && chk.checked !== on) chk.click();
      }));

    var actions = el("div", "pp-actions");
    var adhanSettings = el("button", "pp-btn primary", "📣 إعدادات الأذان لكل صلاة");
    adhanSettings.type = "button";
    adhanSettings.addEventListener("click", function () { openTarget("adhan"); });
    actions.appendChild(adhanSettings);
    var widgets = el("button", "pp-btn", "📱 الودجت والشاشة الرئيسية");
    widgets.type = "button";
    widgets.addEventListener("click", function () { go("widgetBox"); });
    actions.appendChild(widgets);
    var refresh = el("button", "pp-btn", "🔄 إعادة فحص الصلاحيات");
    refresh.type = "button";
    refresh.addEventListener("click", renderPermissions);
    actions.appendChild(refresh);
    host.appendChild(actions);

    var note = el("div", "pp-note");
    note.appendChild(el("b", null, "بصراحة كاملة: "));
    note.appendChild(document.createTextNode(
      "في نسخة الويب، الأذان والإشعارات يعملان والتطبيق مفتوح أو مصغّر " +
      "في الخلفية، والقرآن يكمل برّه التطبيق مع تحكم شاشة القفل. " +
      "أما الأذان المضمون والهاتف مقفل والتطبيق مغلق تمامًا، والودجت " +
      "الحقيقي على الشاشة الرئيسية، فمحتاجين نسخة أندرويد أصلية (APK) " +
      "بمنبه دقيق وخدمة تشغيل خلفية وودجتات نظام، ودي خطوة التحويل " +
      "اللي بعد اعتمادك. هدف الحجم: التطبيق كله لا يتجاوز ٨٥ ميجا، " +
      "والصوتيات الكبيرة بالبث أو تحميل اختياري بدل تضخيم التثبيت."));
    host.appendChild(note);

    host.appendChild(el("h3", null, "خطة النسخة الأصلية (APK)"));
    var road = el("ul", "pp-road");
    [
      ["إذن الإشعارات ", "يُطلب أول فتح، مع شرح سبب كل صلاحية قبل طلبها."],
      ["منبه دقيق للأذان ", "يعمل في وقته حتى والهاتف مقفل، ويُعاد ضبطه بعد إعادة تشغيل الهاتف."],
      ["خدمة تشغيل خلفية ", "للقرآن والأذان مع إشعار تحكم ثابت وشاشة قفل."],
      ["ودجتات نظام حقيقية ", "صلاة كبيرة، قبلة، إمساكية رمضان، ذكر اليوم، وورد القرآن."],
      ["شاشة أذان كاملة ", "تظهر فوق شاشة القفل عند دخول الصلاة باختيارك."],
      ["حجم مضبوط ", "سقف ٨٥ ميجا، وتنبيه قبل أي زيادة عن الحد."]
    ].forEach(function (item) {
      var li = el("li");
      li.appendChild(el("b", null, item[0]));
      li.appendChild(document.createTextNode(item[1]));
      road.appendChild(li);
    });
    host.appendChild(road);
  }

  /* ---------- ورقة أول فتح: الصلاحيات بشرحها، مرة واحدة ---------- */
  var SHEET_KEY = "azkar_phone_powers_seen_v1";
  function gatesOpen() {
    var loc = $("locationPrompt"), prof = $("profileGate");
    return (loc && !loc.hidden) || (prof && !prof.hidden) ||
      document.body.classList.contains("location-gate-open") ||
      document.body.classList.contains("profile-gate-open");
  }
  function showFirstOpenSheet() {
    if ($("ppFirstSheet")) return;
    var backdrop = el("div", "pp-sheet-backdrop");
    backdrop.id = "ppFirstSheet";
    backdrop.setAttribute("role", "dialog");
    backdrop.setAttribute("aria-modal", "true");
    backdrop.setAttribute("aria-labelledby", "ppSheetTitle");
    var sheet = el("section", "pp-sheet");
    sheet.appendChild(el("h2", null, "🔔 خلّي رفيق المؤمن يوصلك في وقته"));
    sheet.children[0].id = "ppSheetTitle";
    sheet.appendChild(el("p", "pp-lead",
      "فعّل الإشعارات والأذان مرة واحدة، وهيوصلك تنبيه قبل الصلاة " +
      "وعند دخول وقتها، والقرآن يكمل شغال وانت برّه التطبيق."));
    [
      ["🔔", "الإشعارات والأذان",
       "تنبيه قبل الصلاة، وأذان وشاشة كاملة عند دخول وقتها."],
      ["🎧", "القرآن في الخلفية",
       "شغّل التلاوة واخرج، الصوت يكمل وتتحكم فيه من شاشة القفل."],
      ["📱", "الشاشة الرئيسية والودجت",
       "ثبّت التطبيق واختصاراته، وشوف ودجتات الصلاة والقبلة والإمساكية."],
      ["🖼️", "المعرض",
       "لصورتك وبطاقات الأذكار فقط، وانت اللي تختار الصورة بنفسك."]
    ].forEach(function (item) {
      var row = el("div", "pp-perm");
      row.appendChild(el("span", "pp-perm-icon", item[0]));
      var tx = el("div");
      tx.appendChild(el("b", null, item[1]));
      tx.appendChild(el("p", null, item[2]));
      row.appendChild(tx);
      sheet.appendChild(row);
    });
    var actions = el("div", "pp-actions");
    var enable = el("button", "pp-btn primary", "تفعيل الإشعارات والأذان");
    enable.type = "button";
    enable.addEventListener("click", function () {
      save(SHEET_KEY, true);
      requestNotifications().then(function (result) {
        enableAdhan();
        backdrop.remove();
        if (result === "granted") {
          showSystemNotification("رفيق المؤمن 🔔",
            "تم تفعيل الإشعارات والأذان. هيوصلك تنبيه قبل الصلاة وعند وقتها.");
          toast("اتفعّلت الإشعارات والأذان 📣");
        } else if (result === "denied") {
          toast("الإشعارات محظورة من الهاتف، تقدر تفعّلها من الإعدادات ← الإشعارات وصلاحيات الهاتف");
        } else {
          toast("اتفعّل الأذان داخل التطبيق، والإشعارات من الإعدادات متى ما تحب");
        }
      });
    });
    actions.appendChild(enable);
    var widgets = el("button", "pp-btn", "شوف الودجتات والتثبيت");
    widgets.type = "button";
    widgets.addEventListener("click", function () {
      save(SHEET_KEY, true);
      backdrop.remove();
      go("widgetBox");
    });
    actions.appendChild(widgets);
    sheet.appendChild(actions);
    var later = el("button", "pp-later", "ليس الآن");
    later.type = "button";
    later.addEventListener("click", function () {
      save(SHEET_KEY, true);
      backdrop.remove();
    });
    sheet.appendChild(later);
    backdrop.appendChild(sheet);
    document.body.appendChild(backdrop);
    setTimeout(function () { try { enable.focus(); } catch (e) {} }, 80);
  }
  function maybeShowFirstOpenSheet() {
    if (load(SHEET_KEY, false)) return;
    if (/[?&]go=/.test(window.location.search || "")) return;
    var tries = 0;
    var timer = setInterval(function () {
      tries++;
      if (tries > 90) { clearInterval(timer); return; }
      if (gatesOpen() || document.hidden) return;
      clearInterval(timer);
      showFirstOpenSheet();
    }, 800);
  }

  /* ---------- ربط الصفحتين بالتنقل الحالي ---------- */
  function refreshOpenPages() {
    var w = $("widgetBox"), h = $("healthBox");
    if (w && w.children.length && !w.classList.contains("page-hidden") &&
        w.closest(".view") && w.closest(".view").classList.contains("show"))
      renderWidgets();
    if (h && h.children.length && !h.classList.contains("page-hidden") &&
        h.closest(".view") && h.closest(".view").classList.contains("show"))
      renderPermissions();
  }
  function init() {
    var prevHooks = window.PageHooks;
    window.PageHooks = {
      apply: function (screen, mode) {
        if (screen && screen.key === "feat:widgetBox") { renderWidgets(); return; }
        if (screen && screen.key === "feat:healthBox") { renderPermissions(); return; }
        if (prevHooks && prevHooks.apply) prevHooks.apply(screen, mode);
      }
    };
    setInterval(function () {
      var w = $("widgetBox");
      if (w && !w.classList.contains("page-hidden") &&
          w.closest(".view") && w.closest(".view").classList.contains("show"))
        paintWidgetClock();
    }, 1000);
    handleDeepLink();
    if (window.AzkarSplash && AzkarSplash.whenDone)
      AzkarSplash.whenDone(maybeShowFirstOpenSheet);
    else setTimeout(maybeShowFirstOpenSheet, 1200);
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", init);
  else init();

  return {
    renderWidgets: renderWidgets,
    renderPermissions: renderPermissions,
    showNotification: showSystemNotification,
    requestNotifications: requestNotifications,
    openTarget: openTarget,
    _test: { qiblaBearing: qiblaBearing, prayerData: prayerData,
             isStandalone: isStandalone }
  };
})();
