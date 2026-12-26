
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
      icon: "data:image/webp;base64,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",
      badge: "data:image/webp;base64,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",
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
    icon.src = "data:image/webp;base64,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";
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
