// متتبع قضاء الصلوات والصيام: عدّادات بسيطة يديرها المستخدم بنفسه،
// لكل صلاة من الصلوات الخمس عدّاد فائتة، وعدّاد لأيام صيام القضاء.
// بصدق: هذه أداة عدّ وتنظيم فقط، وليست فتوى في وجوب القضاء أو ترتيبه
// أو كيفيته؛ من عنده سؤال عن حالته يرجع لأهل العلم.
// تُحفظ الأعداد على الجهاز فقط في localStorage ولا تُرسل لأي مكان.
(function (root) {
  "use strict";

  var KEY = "azkar_qada_v1";
  var MAX = 100000; // سقف صارم يمنع أرقامًا عبثية أو كسر التخزين

  // الصلوات الخمس بترتيب اليوم، ولكل واحدة مفتاح ثابت في التخزين.
  var PRAYERS = [
    { id: "fajr", label: "الفجر" },
    { id: "dhuhr", label: "الظهر" },
    { id: "asr", label: "العصر" },
    { id: "maghrib", label: "المغرب" },
    { id: "isha", label: "العشاء" }
  ];

  // تطبيع صارم لعدد واحد: صحيح بين صفر وMAX، وما عداه يرجع صفرًا.
  // الفارغ وغير الرقمي والسالب صفر، والكسري يُقتطع لجزئه الصحيح.
  function cleanCount(value) {
    var n = Number(value);
    if (!isFinite(n) || n <= 0) return 0;
    return Math.min(MAX, Math.floor(n));
  }

  // تطبيع الحالة كاملة: مفاتيح معروفة فقط، فلا تتسلل بيانات غريبة للتخزين.
  function normalize(raw) {
    var state = { fajr: 0, dhuhr: 0, asr: 0, maghrib: 0, isha: 0, fastingDays: 0 };
    if (!raw || typeof raw !== "object") return state;
    PRAYERS.forEach(function (prayer) {
      state[prayer.id] = cleanCount(raw[prayer.id]);
    });
    state.fastingDays = cleanCount(raw.fastingDays);
    return state;
  }

  // مجموع الصلوات الفائتة الخمس فقط، بلا أيام الصيام فهي وحدة مختلفة.
  function totalPrayers(state) {
    var clean = normalize(state);
    var total = 0;
    PRAYERS.forEach(function (prayer) { total += clean[prayer.id]; });
    return total;
  }

  function load() {
    try { return normalize(JSON.parse(root.localStorage.getItem(KEY) || "null")); }
    catch (e) { return normalize(null); }
  }
  function save(state) {
    try { root.localStorage.setItem(KEY, JSON.stringify(normalize(state))); }
    catch (e) {}
  }

  // ---------- الواجهة ----------
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  function fmt(n) {
    return new Intl.NumberFormat("ar-EG-u-nu-latn").format(n);
  }

  function init(containerId) {
    if (typeof document === "undefined") return false;
    var host = document.getElementById(containerId || "qadaBox");
    if (!host) return false;
    host.textContent = "";
    var state = load();

    host.appendChild(el("h2", null, "قضاء الصلوات والصيام"));
    var intro = el("p", "muted small",
      "سجّل ما عليك من صلوات فائتة وأيام صيام قضاء، وكلما قضيت واحدة أنقص عدّادها.");
    intro.setAttribute("data-no-i18n", "");
    host.appendChild(intro);

    // ملخص سريع أعلى العدّادات: مجموع الصلوات وأيام الصيام.
    var grid = el("div", "plus-grid");
    var prayersStat = el("div", "plus-stat");
    var prayersValue = el("b", null, "0");
    prayersStat.appendChild(prayersValue);
    prayersStat.appendChild(el("span", null, "مجموع الصلوات الفائتة"));
    var fastingStat = el("div", "plus-stat");
    var fastingValue = el("b", null, "0");
    fastingStat.appendChild(fastingValue);
    fastingStat.appendChild(el("span", null, "أيام صيام القضاء"));
    grid.appendChild(prayersStat);
    grid.appendChild(fastingStat);
    host.appendChild(grid);

    // سطر تشجيع قصير يظهر بعد كل قضاء، بلا مبالغة.
    var status = el("p", "plus-status");
    status.setAttribute("role", "status");
    status.setAttribute("aria-live", "polite");
    host.appendChild(status);

    // كل صف عدّاد مسؤول عن نفسه: اسم، +1 لتصحيح/إضافة، إدخال مباشر،
    // −1 لتصحيح العد، وزر قضاء ينقص واحدة عند أدائها فعلًا.
    var rows = {}; // id -> { input, plusBtn, minusBtn, doneBtn }
    function addRow(id, label, doneLabel) {
      var row = el("div", "plus-row");
      row.appendChild(el("span", null, label));

      var plusBtn = el("button", null, "+1");
      plusBtn.type = "button";
      plusBtn.setAttribute("aria-label", "إضافة واحدة إلى عدّاد " + label);

      var input = el("input");
      input.type = "number";
      input.min = "0";
      input.max = String(MAX);
      input.step = "1";
      input.inputMode = "numeric";
      input.setAttribute("aria-label", "عدد " + label + " المتبقي");

      var minusBtn = el("button", null, "−1");
      minusBtn.type = "button";
      minusBtn.setAttribute("aria-label", "إنقاص عدّاد " + label + " واحدة لتصحيح العد");

      var doneBtn = el("button", null, doneLabel);
      doneBtn.type = "button";
      doneBtn.setAttribute("aria-label", doneLabel + " من عدّاد " + label);

      row.appendChild(plusBtn);
      row.appendChild(input);
      row.appendChild(minusBtn);
      row.appendChild(doneBtn);
      host.appendChild(row);
      rows[id] = { input: input, plusBtn: plusBtn, minusBtn: minusBtn, doneBtn: doneBtn };

      plusBtn.addEventListener("click", function () {
        state[id] = cleanCount(state[id] + 1);
        status.textContent = "";
        save(state);
        update();
      });
      minusBtn.addEventListener("click", function () {
        state[id] = cleanCount(state[id] - 1);
        status.textContent = "";
        save(state);
        update();
      });
      doneBtn.addEventListener("click", function () {
        if (state[id] <= 0) return;
        state[id] = cleanCount(state[id] - 1);
        status.textContent = "تقبل الله منك. المتبقي في عدّاد " + label + ": " +
          fmt(state[id]) + ".";
        save(state);
        update();
      });
      // أثناء الكتابة نحدّث المجموع والحفظ دون لمس قيمة الحقل نفسه،
      // حتى لا يقفز المؤشر؛ والتطبيع الظاهر يتم عند مغادرة الحقل.
      input.addEventListener("input", function () {
        state[id] = cleanCount(input.value);
        save(state);
        update(input);
      });
      input.addEventListener("change", function () { update(); });
    }

    // مزامنة الواجهة مع الحالة: الحقول والأزرار والمجموع.
    function update(exceptInput) {
      Object.keys(rows).forEach(function (id) {
        var row = rows[id];
        if (row.input !== exceptInput) row.input.value = String(state[id]);
        row.plusBtn.disabled = state[id] >= MAX;
        row.minusBtn.disabled = state[id] <= 0;
        row.doneBtn.disabled = state[id] <= 0;
      });
      prayersValue.textContent = fmt(totalPrayers(state));
      fastingValue.textContent = fmt(state.fastingDays);
    }

    PRAYERS.forEach(function (prayer) {
      addRow(prayer.id, prayer.label, "قضيت واحدة ✓");
    });
    host.appendChild(el("h3", null, "صيام القضاء"));
    addRow("fastingDays", "أيام الصيام", "صمت يومًا ✓");

    var note = el("p", "plus-note",
      "تنبيه صادق: هذه الصفحة أداة عدّ وتنظيم فقط، وليست فتوى في وجوب قضاء " +
      "الصلوات أو الصيام أو ترتيب القضاء وكيفيته، ففي ذلك تفاصيل وخلاف معتبر. " +
      "اسأل أهل العلم عن حالتك، وعدّل العدّادات هنا بما تقرره. " +
      "أعدادك محفوظة على جهازك فقط.");
    note.setAttribute("data-no-i18n", "");
    host.appendChild(note);

    update();
    return true;
  }

  var api = {
    init: init,
    _test: { normalize: normalize, totalPrayers: totalPrayers }
  };
  root.QadaTracker = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
