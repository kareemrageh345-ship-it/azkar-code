// الورد اليومي: أهداف عبادة يومية يختارها المستخدم ويعلّم إنجازها بنفسه.
// تشبيه بسيط: قائمة مهام روحية خفيفة، مثل «أهداف اليوم» في البرامج المشهورة،
// لكن بلا نقاط ولا منافسة ولا حساب؛ الحفظ على الجهاز فقط.
// لا نصوص شرعية جديدة هنا: أسماء أهداف عامة، والتفاصيل في أقسام البرنامج.
(function (root) {
  "use strict";

  var KEY = "azkar_daily_wird_v1";
  var DEFAULT_GOALS = [
    { id: "fajr-azkar", name: "أذكار الصباح" },
    { id: "evening-azkar", name: "أذكار المساء" },
    { id: "quran", name: "ورد القرآن" },
    { id: "tasbih", name: "التسبيح والاستغفار" },
    { id: "prayers", name: "الصلوات الخمس في وقتها" },
    { id: "sadaqah", name: "صدقة أو معروف" }
  ];

  function pad(n) { return String(n).padStart(2, "0"); }
  function dateKey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function addDays(key, days) {
    var p = key.split("-").map(Number);
    var d = new Date(p[0], p[1] - 1, p[2] + days);
    return dateKey(d);
  }

  // تطبيع الحالة: أهداف صالحة فقط، وأيام بصيغة تاريخ صحيحة، وسجل آخر 366 يومًا
  function normalize(raw) {
    var state = { goals: DEFAULT_GOALS.slice(), days: {} };
    if (!raw || typeof raw !== "object") return state;
    if (Array.isArray(raw.goals)) {
      var seen = {}, goals = [];
      raw.goals.forEach(function (g) {
        if (!g || typeof g.id !== "string" || typeof g.name !== "string") return;
        var name = g.name.trim().slice(0, 60);
        if (!name || seen[g.id]) return;
        seen[g.id] = true;
        goals.push({ id: g.id.slice(0, 40), name: name });
      });
      if (goals.length) state.goals = goals.slice(0, 20);
    }
    if (raw.days && typeof raw.days === "object") {
      var cutoff = addDays(dateKey(new Date()), -366);
      Object.keys(raw.days).forEach(function (k) {
        if (!/^\d{4}-\d{2}-\d{2}$/.test(k) || k < cutoff || k > dateKey(new Date())) return;
        var dp = k.split("-").map(Number);
        var probe = new Date(dp[0], dp[1] - 1, dp[2]);
        if (probe.getFullYear() !== dp[0] || probe.getMonth() !== dp[1] - 1 ||
            probe.getDate() !== dp[2]) return; // تاريخ مستحيل مثل 30 فبراير
        var done = raw.days[k];
        if (!Array.isArray(done)) return;
        var seenDay = {};
        state.days[k] = done.filter(function (id) {
          if (typeof id !== "string" || seenDay[id]) return false;
          seenDay[id] = true; return true;
        }).slice(0, 20);
      });
    }
    return state;
  }
  function load() {
    try { return normalize(JSON.parse(root.localStorage.getItem(KEY) || "null")); }
    catch (e) { return normalize(null); }
  }
  function save(state) {
    try { root.localStorage.setItem(KEY, JSON.stringify(normalize(state))); } catch (e) {}
  }
  function pct(state, key) {
    if (!state.goals.length) return 0;
    var done = (state.days[key] || []).filter(function (id) {
      return state.goals.some(function (g) { return g.id === id; });
    }).length;
    return Math.min(100, Math.round(done / state.goals.length * 100));
  }
  // سلسلة أيام كاملة الورد: اليوم إن اكتمل، وإلا نبدأ من أمس حتى لا تنكسر قبل انتهاء اليوم
  function streak(state, today) {
    var key = pct(state, today) === 100 ? today : addDays(today, -1);
    var n = 0;
    while (pct(state, key) === 100 && n < 366) { n++; key = addDays(key, -1); }
    return n;
  }
  function toggle(state, key, goalId) {
    var done = (state.days[key] || []).slice();
    var at = done.indexOf(goalId);
    if (at >= 0) done.splice(at, 1); else done.push(goalId);
    state.days[key] = done;
    return state;
  }

  // ---------- الواجهة ----------
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  var built = false;
  function init(containerId) {
    var host = document.getElementById(containerId || "dailyWirdBox");
    if (!host || built) return;
    built = true;
    var state = load();
    var today = dateKey(new Date());

    function render() {
      today = dateKey(new Date());
      host.textContent = "";
      host.appendChild(el("h2", null, "🌿 الورد اليومي"));
      var note = el("p", "muted small",
        "علّم ما أتممته اليوم بنفسك. الورد للمتابعة والتشجيع فقط، والحفظ على جهازك بلا حساب ولا نقاط.");
      note.setAttribute("data-no-i18n", "");
      host.appendChild(note);

      var p = pct(state, today);
      var stats = el("div", "plus-grid");
      [["ورد اليوم", p + "%"], ["أيام كاملة متتالية", String(streak(state, today))],
       ["أهداف اليوم", (state.days[today] || []).length + " / " + state.goals.length]
      ].forEach(function (pair) {
        var box = el("div", "plus-stat");
        box.appendChild(el("b", null, pair[1]));
        box.appendChild(el("span", null, pair[0]));
        stats.appendChild(box);
      });
      host.appendChild(stats);
      var bar = el("div", "plus-progress");
      var fill = el("div");
      fill.style.transform = "scaleX(" + (p / 100) + ")";
      bar.appendChild(fill);
      host.appendChild(bar);
      if (p === 100) host.appendChild(el("p", "center", "أتممت ورد اليوم كله، تقبل الله منك 🌿"));

      state.goals.forEach(function (g) {
        var done = (state.days[today] || []).indexOf(g.id) >= 0;
        var btn = el("button", "wird-goal" + (done ? " done" : ""));
        btn.type = "button";
        btn.setAttribute("aria-pressed", String(done));
        btn.appendChild(el("span", "wird-check", "✓"));
        btn.appendChild(el("span", "wird-name", g.name));
        btn.addEventListener("click", function () {
          toggle(state, today, g.id);
          save(state);
          render();
        });
        host.appendChild(btn);
      });

      // آخر 7 أيام في أعمدة صغيرة
      host.appendChild(el("h3", null, "آخر 7 أيام"));
      var hist = el("div", "wird-history");
      var names = ["الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة", "السبت"];
      for (var i = 6; i >= 0; i--) {
        var key = addDays(today, -i);
        var dayPct = pct(state, key);
        var cell = el("div", "wird-day");
        var col = el("i");
        col.style.setProperty("--fill", dayPct + "%");
        cell.appendChild(col);
        var dow = new Date(key + "T12:00:00").getDay();
        cell.appendChild(el("span", null, i === 0 ? "اليوم" : names[dow].slice(0, 6)));
        cell.title = key + " — " + dayPct + "%";
        hist.appendChild(cell);
      }
      host.appendChild(hist);

      // هدف مخصص من المستخدم
      var row = el("div", "plus-row");
      var input = el("input");
      input.type = "text"; input.maxLength = 60;
      input.placeholder = "أضف هدفًا من عندك…";
      input.setAttribute("aria-label", "هدف يومي مخصص");
      var addBtn = el("button", null, "إضافة هدف");
      addBtn.type = "button";
      addBtn.addEventListener("click", function () {
        var name = input.value.trim();
        if (!name || state.goals.length >= 20) return;
        state.goals.push({ id: "custom-" + Date.now().toString(36), name: name });
        save(state);
        render();
      });
      row.appendChild(input); row.appendChild(addBtn);
      host.appendChild(row);

      var actions = el("div", "plus-row");
      var printBtn = el("button", null, "🖨️ طباعة الورد");
      printBtn.type = "button";
      printBtn.addEventListener("click", function () { printCard(host); });
      var resetBtn = el("button", null, "↺ تصفير اليوم");
      resetBtn.type = "button";
      var armed = false;
      resetBtn.addEventListener("click", function () {
        if (!armed) { armed = true; resetBtn.textContent = "اضغط ثانية للتأكيد"; return; }
        state.days[today] = [];
        save(state);
        render();
      });
      actions.appendChild(printBtn); actions.appendChild(resetBtn);
      host.appendChild(actions);
    }
    render();
  }
  function printCard(host) {
    var card = host.closest(".card") || host;
    document.body.classList.add("printing-plus");
    card.classList.add("print-target");
    function cleanup() {
      document.body.classList.remove("printing-plus");
      card.classList.remove("print-target");
      window.removeEventListener("afterprint", cleanup);
    }
    window.addEventListener("afterprint", cleanup);
    window.print();
    setTimeout(cleanup, 1000);
  }

  root.DailyWird = {
    init: init,
    _test: { normalize: normalize, pct: pct, streak: streak, toggle: toggle, addDays: addDays }
  };
})(typeof window !== "undefined" ? window : globalThis);
