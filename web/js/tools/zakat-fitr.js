// زكاة الفطر وفدية الصيام: حسابان نقيان قابلان للاختبار في
// window.ZakatFitr._test، وواجهة مستقلة window.ZakatFitr.init("zakatFitrBox").
// الأصل في زكاة الفطر صاع من طعام عن كل شخص (نحو 2.5 كجم افتراضيًا وقابل
// للتعديل)، والقيمة النقدية خيار بسعر الكجم الذي يدخله المستخدم بنفسه.
// هذه أداة إرشادية للحساب فقط وليست فتوى؛ المقادير والقيم تختلف باختلاف
// البلد والمذهب، فاسأل أهل العلم أو جهة بلدك. تُحفظ المدخلات على الجهاز فقط.
(function (root) {
  "use strict";

  var KEY = "azkar_zakat_fitr_v1";
  var DEFAULT_SA_KG = 2.5; // مقدار الصاع التقريبي بالكيلو، قابل للتعديل

  // رقم آمن: الفارغ وغير الرقمي يُعامل صفرًا، والسالب صفر مع تحذير،
  // وبسقف معقول حتى لا تخرج نتائج لا نهائية من إدخال عبثي.
  function num(value, warnings, field, max) {
    if (value === "" || value == null) return 0;
    var n = Number(value);
    if (!isFinite(n)) return 0;
    if (n < 0) { if (warnings) warnings.push("negative:" + field); return 0; }
    return Math.min(n, max);
  }
  // عدد صحيح آمن للأشخاص والأيام: الكسري يُقتطع لجزئه الصحيح.
  function count(value, warnings, field) {
    return Math.floor(num(value, warnings, field, 100000));
  }

  // زكاة الفطر: أشخاص × كجم الصاع للشخص = مجموع الكجم،
  // وإن أُدخل سعر الكجم حُسبت القيمة النقدية أيضًا (وإلا فهي null).
  // input: { people, kgPerPerson, pricePerKg }
  // kgPerPerson الفارغ أو غير الرقمي يرجع للافتراضي 2.5، والسالب صفر بتحذير.
  function calculateFitr(input) {
    input = input || {};
    var warnings = [];
    var people = count(input.people, warnings, "people");
    var kgPerPerson;
    if (input.kgPerPerson === "" || input.kgPerPerson == null ||
        !isFinite(Number(input.kgPerPerson))) {
      kgPerPerson = DEFAULT_SA_KG;
    } else {
      kgPerPerson = num(input.kgPerPerson, warnings, "kgPerPerson", 100);
    }
    var pricePerKg = num(input.pricePerKg, warnings, "pricePerKg", 1000000);
    var totalKg = people * kgPerPerson;
    var totalValue = pricePerKg > 0 ? totalKg * pricePerKg : null;
    if (!isFinite(totalKg)) { warnings.push("too-large"); totalKg = 0; totalValue = null; }
    if (totalValue !== null && !isFinite(totalValue)) {
      warnings.push("too-large"); totalValue = null;
    }
    return {
      people: people, kgPerPerson: kgPerPerson, totalKg: totalKg,
      pricePerKg: pricePerKg, totalValue: totalValue, warnings: warnings
    };
  }

  // فدية الصيام: أيام × إطعام مسكين، بقيمة نقدية يدخلها المستخدم
  // أو بكجم لليوم أو بهما معًا؛ ما لم يُدخل منهما يرجع مجموعه null.
  // input: { days, valuePerDay, kgPerDay }
  function calculateFidyah(input) {
    input = input || {};
    var warnings = [];
    var days = count(input.days, warnings, "days");
    var valuePerDay = num(input.valuePerDay, warnings, "valuePerDay", 1000000);
    var kgPerDay = num(input.kgPerDay, warnings, "kgPerDay", 100);
    var totalValue = valuePerDay > 0 ? days * valuePerDay : null;
    var totalKg = kgPerDay > 0 ? days * kgPerDay : null;
    if (totalValue !== null && !isFinite(totalValue)) {
      warnings.push("too-large"); totalValue = null;
    }
    if (totalKg !== null && !isFinite(totalKg)) {
      warnings.push("too-large"); totalKg = null;
    }
    return {
      days: days, valuePerDay: valuePerDay, totalValue: totalValue,
      kgPerDay: kgPerDay, totalKg: totalKg, warnings: warnings
    };
  }

  // ---------- الواجهة ----------
  function el(tag, cls, text) {
    var node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    return node;
  }
  function fmt(n) {
    return new Intl.NumberFormat("ar-EG-u-nu-latn", {
      minimumFractionDigits: 0, maximumFractionDigits: 2
    }).format(n);
  }
  function loadSaved() {
    try {
      var saved = JSON.parse(root.localStorage.getItem(KEY) || "null");
      return saved && typeof saved === "object" ? saved : {};
    } catch (e) { return {}; }
  }

  function init(containerId) {
    if (typeof document === "undefined") return false;
    var host = document.getElementById(containerId || "zakatFitrBox");
    if (!host) return false;
    host.textContent = "";
    var saved = loadSaved();

    host.appendChild(el("h2", null, "زكاة الفطر وفدية الصيام"));

    // حقل رقمي واحد مسؤول عن نفسه: عنوان وقيمة محفوظة وخطوة مناسبة.
    var fields = {};
    function addField(id, label, step, fallback) {
      var row = el("label", "plus-row");
      row.appendChild(el("span", null, label));
      var input = el("input");
      input.type = "number";
      input.min = "0";
      input.step = step;
      input.inputMode = step === "1" ? "numeric" : "decimal";
      input.value = saved[id] != null && saved[id] !== "" ? String(saved[id])
        : (fallback || "");
      input.setAttribute("aria-label", label);
      row.appendChild(input);
      host.appendChild(row);
      fields[id] = input;
      return input;
    }
    // بطاقة نتيجة واحدة: قيمة كبيرة ووصف صغير تحتها.
    function addStat(grid, label) {
      var box = el("div", "plus-stat");
      var value = el("b", null, "—");
      box.appendChild(value);
      box.appendChild(el("span", null, label));
      grid.appendChild(box);
      return value;
    }

    // ----- زكاة الفطر -----
    host.appendChild(el("h3", null, "زكاة الفطر"));
    addField("people", "عدد الأشخاص", "1");
    addField("kgPerPerson", "مقدار الصاع للشخص (كجم)", "any", String(DEFAULT_SA_KG));
    addField("pricePerKg", "سعر الكجم بعملتك (اختياري، للقيمة النقدية)", "any");
    var fitrGrid = el("div", "plus-grid");
    var fitrKgValue = addStat(fitrGrid, "المجموع طعامًا");
    var fitrMoneyValue = addStat(fitrGrid, "القيمة النقدية (إن أُدخل السعر)");
    host.appendChild(fitrGrid);
    var fitrNote = el("p", "plus-note",
      "الأصل أن زكاة الفطر صاع من طعام عن كل شخص. مقدار الصاع بالكيلو تقريبي " +
      "ويختلف باختلاف نوع الطعام، والقيمة النقدية تختلف باختلاف البلد والمذهب " +
      "وفي جواز إخراجها نقدًا خلاف معتبر، فاسأل أهل العلم أو جهة بلدك عن " +
      "المقدار والقيمة عندكم. السعر هنا تدخله بنفسك، والبرنامج لا يجلب أسعارًا.");
    fitrNote.setAttribute("data-no-i18n", "");
    host.appendChild(fitrNote);

    // ----- فدية الصيام -----
    host.appendChild(el("h3", null, "فدية الصيام"));
    addField("fidyahDays", "عدد الأيام", "1");
    addField("fidyahValuePerDay", "قيمة إطعام مسكين لليوم بعملتك (اختياري)", "any");
    addField("fidyahKgPerDay", "أو إطعام اليوم بالكيلو (اختياري)", "any");
    var fidyahGrid = el("div", "plus-grid");
    var fidyahMoneyValue = addStat(fidyahGrid, "مجموع القيمة");
    var fidyahKgValue = addStat(fidyahGrid, "مجموع الكيلو");
    host.appendChild(fidyahGrid);
    var fidyahNote = el("p", "plus-note",
      "الفدية إطعام مسكين عن كل يوم لمن لا يستطيع الصيام ولا يُرجى قضاؤه، " +
      "ومقدار الإطعام وقيمته يختلفان باختلاف البلد والمذهب. هذه الحاسبة " +
      "إرشادية لضرب الأيام في ما تدخله فقط وليست فتوى، فاسأل أهل العلم عن حالتك.");
    fidyahNote.setAttribute("data-no-i18n", "");
    host.appendChild(fidyahNote);

    var status = el("p", "plus-status");
    status.setAttribute("role", "status");
    host.appendChild(status);

    var clearRow = el("div", "plus-row");
    var clearBtn = el("button", null, "↺ مسح كل الحقول");
    clearBtn.type = "button";
    clearRow.appendChild(clearBtn);
    host.appendChild(clearRow);

    function render() {
      var fitr = calculateFitr({
        people: fields.people.value,
        kgPerPerson: fields.kgPerPerson.value,
        pricePerKg: fields.pricePerKg.value
      });
      var fidyah = calculateFidyah({
        days: fields.fidyahDays.value,
        valuePerDay: fields.fidyahValuePerDay.value,
        kgPerDay: fields.fidyahKgPerDay.value
      });

      fitrKgValue.textContent = fmt(fitr.totalKg) + " كجم";
      fitrMoneyValue.textContent = fitr.totalValue === null
        ? "—" : fmt(fitr.totalValue);
      fidyahMoneyValue.textContent = fidyah.totalValue === null
        ? "—" : fmt(fidyah.totalValue);
      fidyahKgValue.textContent = fidyah.totalKg === null
        ? "—" : fmt(fidyah.totalKg) + " كجم";

      var hasNegative = fitr.warnings.concat(fidyah.warnings).some(function (w) {
        return w.indexOf("negative:") === 0;
      });
      status.textContent = hasNegative
        ? "تنبيه: أدخلت قيمة سالبة، فعوملت كصفر. راجع الأرقام." : "";

      // حفظ المدخلات كما هي على الجهاز فقط، لتجدها عند عودتك.
      try {
        root.localStorage.setItem(KEY, JSON.stringify({
          people: fields.people.value,
          kgPerPerson: fields.kgPerPerson.value,
          pricePerKg: fields.pricePerKg.value,
          fidyahDays: fields.fidyahDays.value,
          fidyahValuePerDay: fields.fidyahValuePerDay.value,
          fidyahKgPerDay: fields.fidyahKgPerDay.value
        }));
      } catch (e) {}
    }

    Object.keys(fields).forEach(function (id) {
      fields[id].addEventListener("input", render);
    });
    clearBtn.addEventListener("click", function () {
      Object.keys(fields).forEach(function (id) { fields[id].value = ""; });
      fields.kgPerPerson.value = String(DEFAULT_SA_KG);
      render();
    });

    render();
    return true;
  }

  var api = {
    init: init,
    DEFAULT_SA_KG: DEFAULT_SA_KG,
    _test: { calculateFitr: calculateFitr, calculateFidyah: calculateFidyah }
  };
  root.ZakatFitr = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
