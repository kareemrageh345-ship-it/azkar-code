// حاسبة زكاة المال والذهب والفضة وعروض التجارة: منطق حساب نقي قابل للاختبار
// في window.ZakatCalc.calculate، وواجهة مستقلة window.ZakatCalc.init("zakatHost").
// النصاب: ذهب 85 غرامًا أو فضة 595 غرامًا بسعر الغرام الذي يدخله المستخدم،
// والزكاة 2.5% من صافي المال بعد الديون إذا بلغ النصاب ومرّ عليه حول قمري.
// هذه أداة إرشادية للحساب فقط وليست فتوى؛ حالات خاصة كثيرة تحتاج أهل العلم.
(function (global) {
  "use strict";
  var KEY = "azkar_zakat";
  var GOLD_NISAB_GRAMS = 85;
  var SILVER_NISAB_GRAMS = 595;
  var RATE = 0.025;

  // رقم آمن: الفارغ وغير الرقمي والسالب يُعامل صفرًا، مع تسجيل تحذير عند السالب.
  function num(value, warnings, field) {
    var n = Number(value);
    if (!isFinite(n)) return 0;
    if (n < 0) { if (warnings) warnings.push("negative:" + field); return 0; }
    return n;
  }

  // الحساب النقي: يدخل كائنًا ويخرج تفصيلًا كاملًا بلا لمس الواجهة أو التخزين.
  // input: { cash, goldGrams, goldPricePerGram, silverGrams, silverPricePerGram,
  //          tradeGoods, debts, nisabBasis: "gold"|"silver", hawlComplete: bool }
  function calculate(input) {
    input = input || {};
    var warnings = [];
    var cash = num(input.cash, warnings, "cash");
    var goldGrams = num(input.goldGrams, warnings, "goldGrams");
    var goldPrice = num(input.goldPricePerGram, warnings, "goldPricePerGram");
    var silverGrams = num(input.silverGrams, warnings, "silverGrams");
    var silverPrice = num(input.silverPricePerGram, warnings, "silverPricePerGram");
    var tradeGoods = num(input.tradeGoods, warnings, "tradeGoods");
    var debts = num(input.debts, warnings, "debts");
    var basis = input.nisabBasis === "silver" ? "silver" : "gold";
    var hawlComplete = input.hawlComplete !== false;

    var goldValue = goldGrams * goldPrice;
    var silverValue = silverGrams * silverPrice;
    if (!isFinite(goldValue) || !isFinite(silverValue)) warnings.push("too-large");
    goldValue = isFinite(goldValue) ? goldValue : 0;
    silverValue = isFinite(silverValue) ? silverValue : 0;
    if (goldGrams > 0 && goldPrice === 0) warnings.push("missing-gold-price");
    if (silverGrams > 0 && silverPrice === 0) warnings.push("missing-silver-price");

    var totalAssets = cash + goldValue + silverValue + tradeGoods;
    if (!isFinite(totalAssets)) { warnings.push("too-large"); totalAssets = 0; }
    var net = Math.max(0, totalAssets - debts);

    var nisabGrams = basis === "silver" ? SILVER_NISAB_GRAMS : GOLD_NISAB_GRAMS;
    var nisabPrice = basis === "silver" ? silverPrice : goldPrice;
    // بلا سعر غرام لمرجع النصاب لا يمكن الحكم، فنقول ذلك صراحة بدل رقم مخترع.
    var nisab = nisabPrice > 0 ? nisabGrams * nisabPrice : null;
    if (nisab === null) warnings.push("missing-nisab-price");

    var reachesNisab = nisab === null ? null : net >= nisab;
    var due = Boolean(hawlComplete && reachesNisab);
    return {
      cash: cash, goldGrams: goldGrams, goldValue: goldValue,
      silverGrams: silverGrams, silverValue: silverValue,
      tradeGoods: tradeGoods, debts: debts,
      totalAssets: totalAssets, net: net,
      nisabBasis: basis, nisabGrams: nisabGrams, nisab: nisab,
      hawlComplete: hawlComplete, reachesNisab: reachesNisab,
      due: due, rate: RATE, zakat: due ? net * RATE : 0,
      warnings: warnings
    };
  }

  var CURRENCIES = [
    "درهم إماراتي", "ريال سعودي", "جنيه مصري", "دينار كويتي",
    "ريال قطري", "دولار أمريكي", "يورو", "أخرى (اكتبها بنفسك)"
  ];

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }
  function loadSaved() {
    try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
  }
  function fmt(n) {
    return new Intl.NumberFormat("ar-EG-u-nu-latn", {
      minimumFractionDigits: 0, maximumFractionDigits: 2
    }).format(n);
  }

  function init(containerId) {
    var host = document.getElementById(containerId);
    if (!host) return false;
    host.textContent = "";
    var saved = loadSaved();
    var basis = saved.nisabBasis === "silver" ? "silver" : "gold";

    var wrap = el("div", "fa-wrap");
    wrap.appendChild(el("h2", null, "حاسبة الزكاة"));
    wrap.appendChild(el("p", "fa-intro",
      "زكاة المال والذهب والفضة وعروض التجارة بنسبة 2.5% إذا بلغ المال النصاب ومرّ عليه حول قمري كامل."));

    // حقل رقمي واحد مسؤول عن نفسه: عنوان وتلميح وقيمة محفوظة.
    var fields = {};
    function addField(id, label, hint) {
      var wrapLabel = el("label", "fa-field", label);
      if (hint) wrapLabel.appendChild(el("small", null, hint));
      var input = el("input");
      input.type = "number"; input.min = "0"; input.step = "any";
      input.inputMode = "decimal";
      input.value = saved[id] != null ? saved[id] : "";
      input.setAttribute("aria-label", label);
      wrapLabel.appendChild(input);
      wrap.appendChild(wrapLabel);
      fields[id] = input;
      return input;
    }

    var currencyLabel = el("label", "fa-field", "العملة");
    var currencySelect = el("select");
    currencySelect.setAttribute("aria-label", "العملة");
    CURRENCIES.forEach(function (name) {
      var opt = el("option", null, name); opt.value = name;
      currencySelect.appendChild(opt);
    });
    currencySelect.value = CURRENCIES.indexOf(saved.currency) !== -1
      ? saved.currency : CURRENCIES[0];
    currencyLabel.appendChild(currencySelect);
    wrap.appendChild(currencyLabel);
    var customCurrency = addField("customCurrency", "عملة أخرى (اختياري)",
      "اكتب اسم العملة هنا إن اخترت «أخرى»، أو اتركه فارغًا.");
    customCurrency.type = "text"; customCurrency.inputMode = "text";
    customCurrency.removeAttribute("min"); customCurrency.removeAttribute("step");

    addField("cash", "النقود والمدخرات", "كل ما تملكه من مال نقدي وفي الحسابات.");
    addField("goldGrams", "الذهب (بالغرام)", "وزن الذهب الخاضع للزكاة عندك.");
    addField("goldPricePerGram", "سعر غرام الذهب اليوم", "أدخله بنفسك بعملتك؛ البرنامج لا يجلب أسعارًا.");
    addField("silverGrams", "الفضة (بالغرام)", "وزن الفضة الخاضعة للزكاة عندك.");
    addField("silverPricePerGram", "سعر غرام الفضة اليوم", "أدخله بنفسك بعملتك؛ البرنامج لا يجلب أسعارًا.");
    addField("tradeGoods", "عروض التجارة", "قيمة البضاعة المعدّة للبيع بسعر اليوم.");
    addField("debts", "الديون المستحقة عليك", "تُخصم من مجموع المال قبل حساب الزكاة.");

    wrap.appendChild(el("p", null, "مرجع النصاب:"));
    var basisRow = el("div", "fa-radio-row");
    var goldBtn = el("button", null, "نصاب الذهب (85 غرامًا)");
    var silverBtn = el("button", null, "نصاب الفضة (595 غرامًا)");
    goldBtn.type = silverBtn.type = "button";
    basisRow.appendChild(goldBtn); basisRow.appendChild(silverBtn);
    wrap.appendChild(basisRow);

    var hawlLabel = el("label", "fa-check");
    var hawlBox = el("input"); hawlBox.type = "checkbox";
    hawlBox.checked = saved.hawlComplete !== false;
    hawlLabel.appendChild(hawlBox);
    hawlLabel.appendChild(el("span", null,
      "مرّ حول قمري كامل (سنة هجرية) على هذا المال وهو بالغ النصاب"));
    wrap.appendChild(hawlLabel);

    var resultBox = el("div", "fa-result");
    resultBox.setAttribute("role", "status");
    wrap.appendChild(resultBox);
    var row = el("div", "fa-row");
    var clearBtn = el("button", null, "↺ مسح كل الحقول");
    clearBtn.type = "button";
    row.appendChild(clearBtn);
    wrap.appendChild(row);
    wrap.appendChild(el("p", "fa-source-note",
      "تنبيه: هذه الحاسبة إرشادية لتقريب الحساب فقط وليست فتوى. زكاة الحليّ والديون المؤجلة " +
      "والأموال المشتركة وغيرها فيها تفاصيل وخلاف معتبر، فراجع أهل العلم في حالتك. " +
      "تُحفظ مدخلاتك على جهازك فقط ولا تُرسل لأي مكان."));
    host.appendChild(wrap);

    function currencyName() {
      var custom = customCurrency.value.trim();
      if (currencySelect.value === CURRENCIES[CURRENCIES.length - 1] && custom) return custom;
      return currencySelect.value;
    }

    function render() {
      goldBtn.classList.toggle("active", basis === "gold");
      silverBtn.classList.toggle("active", basis === "silver");
      goldBtn.setAttribute("aria-pressed", basis === "gold" ? "true" : "false");
      silverBtn.setAttribute("aria-pressed", basis === "silver" ? "true" : "false");

      var input = {
        cash: fields.cash.value, goldGrams: fields.goldGrams.value,
        goldPricePerGram: fields.goldPricePerGram.value,
        silverGrams: fields.silverGrams.value,
        silverPricePerGram: fields.silverPricePerGram.value,
        tradeGoods: fields.tradeGoods.value, debts: fields.debts.value,
        nisabBasis: basis, hawlComplete: hawlBox.checked
      };
      var r = calculate(input);
      var cur = currencyName();
      try {
        localStorage.setItem(KEY, JSON.stringify({
          cash: input.cash, goldGrams: input.goldGrams,
          goldPricePerGram: input.goldPricePerGram, silverGrams: input.silverGrams,
          silverPricePerGram: input.silverPricePerGram, tradeGoods: input.tradeGoods,
          debts: input.debts, nisabBasis: basis, hawlComplete: hawlBox.checked,
          currency: currencySelect.value, customCurrency: customCurrency.value
        }));
      } catch (e) {}

      resultBox.textContent = "";
      var main = el("p", "fa-result-main");
      if (r.nisab === null) {
        main.appendChild(document.createTextNode(
          "أدخل سعر غرام " + (basis === "gold" ? "الذهب" : "الفضة") +
          " حتى نحسب النصاب ونحكم على الزكاة."));
      } else if (!r.hawlComplete) {
        main.appendChild(document.createTextNode(
          "لم يمرّ الحول بعد، فلا زكاة مستحقة الآن بهذا الحساب."));
        main.appendChild(el("b", null, "0 " + cur));
      } else if (r.due) {
        main.appendChild(document.createTextNode("الزكاة المستحقة (2.5%):"));
        main.appendChild(el("b", null, fmt(r.zakat) + " " + cur));
      } else {
        main.appendChild(document.createTextNode(
          "صافي مالك دون النصاب، فلا زكاة مستحقة بهذا الحساب."));
        main.appendChild(el("b", null, "0 " + cur));
      }
      resultBox.appendChild(main);

      if (r.warnings.indexOf("missing-gold-price") !== -1) {
        resultBox.appendChild(el("p", "fa-warn",
          "تنبيه: أدخلت ذهبًا بلا سعر غرام، فلم تُحسب قيمته."));
      }
      if (r.warnings.some(function (w) { return w.indexOf("negative:") === 0; })) {
        resultBox.appendChild(el("p", "fa-warn",
          "تنبيه: أدخلت قيمة سالبة، فعوملت كصفر. راجع الأرقام."));
      }
      if (r.warnings.indexOf("missing-silver-price") !== -1) {
        resultBox.appendChild(el("p", "fa-warn",
          "تنبيه: أدخلت فضة بلا سعر غرام، فلم تُحسب قيمتها."));
      }

      var lines = [
        ["النقود والمدخرات", r.cash],
        ["قيمة الذهب", r.goldValue],
        ["قيمة الفضة", r.silverValue],
        ["عروض التجارة", r.tradeGoods],
        ["مجموع المال", r.totalAssets],
        ["الديون المخصومة", r.debts],
        ["صافي المال الخاضع للحساب", r.net]
      ];
      if (r.nisab !== null) {
        lines.push([(basis === "gold"
          ? "النصاب (85 غرام ذهب)" : "النصاب (595 غرام فضة)"), r.nisab]);
      }
      var list = el("ul", "fa-breakdown");
      lines.forEach(function (line) {
        var li = el("li");
        li.appendChild(el("span", null, line[0]));
        li.appendChild(el("b", null, fmt(line[1]) + " " + cur));
        list.appendChild(li);
      });
      resultBox.appendChild(list);
    }

    Object.keys(fields).forEach(function (id) {
      fields[id].addEventListener("input", render);
    });
    currencySelect.addEventListener("change", render);
    hawlBox.addEventListener("change", render);
    goldBtn.addEventListener("click", function () { basis = "gold"; render(); });
    silverBtn.addEventListener("click", function () { basis = "silver"; render(); });
    clearBtn.addEventListener("click", function () {
      Object.keys(fields).forEach(function (id) { fields[id].value = ""; });
      hawlBox.checked = true; basis = "gold";
      currencySelect.selectedIndex = 0;
      if (typeof customCurrency !== "undefined") customCurrency.value = "";
      render();
    });

    render();
    return true;
  }

  global.ZakatCalc = {
    init: init,
    calculate: calculate,
    GOLD_NISAB_GRAMS: GOLD_NISAB_GRAMS,
    SILVER_NISAB_GRAMS: SILVER_NISAB_GRAMS,
    RATE: RATE
  };
})(typeof window !== "undefined" ? window : globalThis);
