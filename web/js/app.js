// منطق التطبيق الرئيسي: العداد، الأقسام، المفضلة، المشاركة، الصوت، الإحصائيات، الإعدادات، المسبحة الحرة
window.AzkarApp = (function () {
  const DATA = window.AZKAR_DATA;
  const LS = {
    favs: "azkar_favs", stats: "azkar_stats", settings: "azkar_settings",
    done: "azkar_done_today", tasbeeh: "azkar_tasbeeh"
  };
  let section = defaultSection();
  let index = 0, count = 0;
  let favs = load(LS.favs, []);
  let settings = Object.assign({ dark: false, font: 1.6 }, load(LS.settings, {}));

  function load(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? d : v; } catch (e) { return d; } }
  function save(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function today() { return new Date().toISOString().slice(0, 10); }
  function defaultSection() { const h = new Date().getHours(); return h >= 4 && h < 15 ? "morning" : h < 22 ? "evening" : "sleep"; }
  function items() { return DATA[section].items; }
  function key(sec, i) { return sec + ":" + i; }

  function toast(msg) {
    const t = document.getElementById("toast");
    t.innerHTML = "<span>" + msg + "</span>";
    setTimeout(function () { t.innerHTML = ""; }, 2600);
  }

  // ---------- الإحصائيات ----------
  function doneToday() {
    const d = load(LS.done, { date: today(), keys: [] });
    return d.date === today() ? d : { date: today(), keys: [] };
  }
  function markDone(sec, i) {
    const d = doneToday();
    if (!d.keys.includes(key(sec, i))) { d.keys.push(key(sec, i)); save(LS.done, d); }
    updateStats();
  }
  function totalItems() { return Object.keys(DATA).reduce(function (s, k) { return s + DATA[k].items.length; }, 0); }
  function updateStats() {
    const d = doneToday();
    const pct = Math.round((d.keys.length / totalItems()) * 100);
    document.getElementById("todayPct").textContent = pct + "%";
    document.getElementById("todayCount").textContent = d.keys.length + " / " + totalItems() + " ذكرًا اليوم";
    // سلسلة الأيام: يوم يُحتسب عند إتمام ذكر واحد على الأقل
    const stats = load(LS.stats, { days: [] });
    if (d.keys.length > 0 && !stats.days.includes(today())) { stats.days.push(today()); save(LS.stats, stats); }
    let streak = 0; const cur = new Date();
    if (!stats.days.includes(today())) cur.setDate(cur.getDate() - 1);
    while (stats.days.includes(cur.toISOString().slice(0, 10))) { streak++; cur.setDate(cur.getDate() - 1); }
    document.getElementById("streak").textContent = streak;
  }

  // ---------- العداد الرئيسي ----------
  function renderTabs() {
    const nav = document.getElementById("tabs");
    nav.innerHTML = Object.keys(DATA).map(function (k) {
      return '<button data-sec="' + k + '" class="' + (k === section ? "active" : "") + '">' + DATA[k].icon + " " + DATA[k].title + "</button>";
    }).join("") + '<button data-view="tasbeeh">📿 المسبحة الحرة</button><button data-view="more">⚙️ المزيد</button>';
    nav.querySelectorAll("[data-sec]").forEach(function (b) {
      b.addEventListener("click", function () { section = b.getAttribute("data-sec"); index = 0; count = 0; show("main"); renderAll(); });
    });
    nav.querySelectorAll("[data-view]").forEach(function (b) {
      b.addEventListener("click", function () { show(b.getAttribute("data-view")); renderTabs(); });
    });
  }
  function show(view) {
    ["main", "tasbeeh", "more"].forEach(function (v) {
      document.getElementById("view-" + v).classList.toggle("show", v === view);
    });
  }
  function renderZikr() {
    const it = items()[index];
    document.getElementById("sectionTitle").textContent = DATA[section].icon + " " + DATA[section].title;
    document.getElementById("zikrText").textContent = it.text;
    document.getElementById("counterBtn").textContent = count + " / " + it.count;
    document.getElementById("zikrPos").textContent = "الذكر " + (index + 1) + " من " + items().length;
    document.getElementById("bar").style.width = Math.round((count / it.count) * 100) + "%";
    const isFav = favs.includes(key(section, index));
    document.getElementById("favBtn").textContent = isFav ? "⭐ في المفضلة" : "☆ المفضلة";
    renderList();
  }
  function renderList() {
    const d = doneToday();
    document.getElementById("zikrList").innerHTML = items().map(function (it, i) {
      const done = d.keys.includes(key(section, i));
      return '<li class="' + (done ? "done" : "") + '"><span>' + (done ? "✅ " : "") + it.text.slice(0, 60) + (it.text.length > 60 ? "…" : "") + '</span><button data-go="' + i + '">×' + it.count + "</button></li>";
    }).join("");
    document.querySelectorAll("[data-go]").forEach(function (b) {
      b.addEventListener("click", function () { index = Number(b.getAttribute("data-go")); count = 0; renderZikr(); window.scrollTo({ top: 0, behavior: "smooth" }); });
    });
  }
  function increment() {
    const it = items()[index];
    if (count < it.count) {
      count++;
      if (navigator.vibrate) navigator.vibrate(15);
      if (count >= it.count) {
        markDone(section, index);
        toast("أتممت الذكر، تقبل الله منك 🌿");
        if (index < items().length - 1) { index++; count = 0; }
      }
      renderZikr();
    }
  }
  function renderAll() { renderTabs(); renderZikr(); updateStats(); renderFavs(); }

  // ---------- المفضلة والمشاركة والصوت ----------
  function toggleFav() {
    const k = key(section, index);
    favs = favs.includes(k) ? favs.filter(function (x) { return x !== k; }) : favs.concat(k);
    save(LS.favs, favs); renderZikr(); renderFavs();
  }
  function renderFavs() {
    const box = document.getElementById("favList");
    if (!favs.length) { box.innerHTML = '<li class="muted">لا توجد أذكار مفضلة بعد، علّم على أي ذكر بزر ☆</li>'; return; }
    box.innerHTML = favs.map(function (k) {
      const p = k.split(":"); const it = DATA[p[0]].items[Number(p[1])];
      return "<li><span>" + it.text.slice(0, 70) + (it.text.length > 70 ? "…" : "") + '</span><button data-fav="' + k + '">فتح</button></li>';
    }).join("");
    box.querySelectorAll("[data-fav]").forEach(function (b) {
      b.addEventListener("click", function () {
        const p = b.getAttribute("data-fav").split(":");
        section = p[0]; index = Number(p[1]); count = 0; show("main"); renderAll(); window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });
  }
  function shareWhatsApp() {
    const it = items()[index];
    const text = it.text + "\n\n— من برنامج الأذكار";
    window.open("https://wa.me/?text=" + encodeURIComponent(text), "_blank");
  }
  function speak() {
    if (!("speechSynthesis" in window)) { toast("المتصفح لا يدعم القراءة الصوتية"); return; }
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(items()[index].text);
    u.lang = "ar-SA"; u.rate = 0.85;
    const voice = speechSynthesis.getVoices().find(function (v) { return v.lang && v.lang.startsWith("ar"); });
    if (voice) u.voice = voice;
    speechSynthesis.speak(u);
  }

  // ---------- المسبحة الحرة ----------
  let tb = Object.assign({ text: "سبحان الله", target: 100, count: 0 }, load(LS.tasbeeh, {}));
  function renderTasbeeh() {
    document.getElementById("tbText").value = tb.text;
    document.getElementById("tbTarget").value = tb.target;
    document.getElementById("tbBtn").textContent = tb.count + " / " + tb.target;
    document.getElementById("tbBar").style.width = Math.min(100, Math.round((tb.count / tb.target) * 100)) + "%";
    save(LS.tasbeeh, tb);
  }
  function initTasbeeh() {
    document.getElementById("tbBtn").addEventListener("click", function () {
      if (tb.count < tb.target) {
        tb.count++; if (navigator.vibrate) navigator.vibrate(15);
        if (tb.count >= tb.target) toast("أتممت المسبحة، تقبل الله منك 🌿");
        renderTasbeeh();
      }
    });
    document.getElementById("tbReset").addEventListener("click", function () { tb.count = 0; renderTasbeeh(); });
    document.getElementById("tbText").addEventListener("change", function (e) { tb.text = e.target.value; renderTasbeeh(); });
    document.getElementById("tbTarget").addEventListener("change", function (e) {
      tb.target = Math.max(1, Number(e.target.value) || 100); tb.count = 0; renderTasbeeh();
    });
    renderTasbeeh();
  }

  // ---------- الإعدادات ----------
  function applySettings() {
    document.body.classList.toggle("dark", !!settings.dark);
    document.documentElement.style.setProperty("--zikr-size", settings.font + "rem");
    document.getElementById("darkBtn").textContent = settings.dark ? "☀️ الوضع النهاري" : "🌙 الوضع الليلي";
    save(LS.settings, settings);
  }

  function init() {
    document.getElementById("counterBtn").addEventListener("click", increment);
    document.getElementById("nextBtn").addEventListener("click", function () { index = (index + 1) % items().length; count = 0; renderZikr(); });
    document.getElementById("prevBtn").addEventListener("click", function () { index = (index - 1 + items().length) % items().length; count = 0; renderZikr(); });
    document.getElementById("resetBtn").addEventListener("click", function () { count = 0; renderZikr(); });
    document.getElementById("favBtn").addEventListener("click", toggleFav);
    document.getElementById("shareBtn").addEventListener("click", shareWhatsApp);
    document.getElementById("speakBtn").addEventListener("click", speak);
    document.getElementById("afterPrayerBtn").addEventListener("click", function () {
      section = "afterPrayer"; index = 0; count = 0; show("main"); renderAll(); window.scrollTo({ top: 0, behavior: "smooth" });
    });
    document.getElementById("darkBtn").addEventListener("click", function () { settings.dark = !settings.dark; applySettings(); });
    document.getElementById("fontUp").addEventListener("click", function () { settings.font = Math.min(2.6, +(settings.font + 0.2).toFixed(1)); applySettings(); });
    document.getElementById("fontDown").addEventListener("click", function () { settings.font = Math.max(1.1, +(settings.font - 0.2).toFixed(1)); applySettings(); });
    document.addEventListener("keydown", function (e) {
      if (e.code === "Space" && document.getElementById("view-main").classList.contains("show") &&
          !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); increment(); }
    });
    applySettings();
    initTasbeeh();
    renderAll();
    if (window.Prayer) window.Prayer.init();
    if (window.Reminders) window.Reminders.init();
  }
  document.addEventListener("DOMContentLoaded", init);
  return { toast: toast };
})();
