// أسماء الله الحسنى التسعة والتسعون: عرض وبحث وعدّاد لكل اسم وحفظ محلي.
// ملف مستقل تمامًا: window.Names99.init("names99Host") يبني الواجهة داخل الحاوية.
// مصدر القائمة بصدق: أصل العدد في الحديث المتفق عليه «إن لله تسعة وتسعين اسمًا...»،
// وسرد الأسماء هنا هو السرد المشهور المروي عند الترمذي وابن ماجه، وفي ثبوت هذا
// السرد مرفوعًا كلام عند أهل العلم؛ والمعاني مختصرة مشهورة للتقريب لا شرحًا وافيًا.
// لا تسجيل مؤكد لكل اسم على حدة، ولا قراءة آلية أبدًا؛ زر الاستماع
// يشغّل آية الأسماء (الأعراف 180) بتلاوة القارئ المختار من مصدرها الموثق.
(function (global) {
  "use strict";
  var KEY = "azkar_names99_counts";

  // كل عنصر: [الاسم، معنى مختصر مشهور] — بالترتيب المشهور في رواية الترمذي.
  var NAMES = [
    ["الرحمن", "واسع الرحمة بخلقه جميعًا"],
    ["الرحيم", "المنعم برحمته على عباده المؤمنين"],
    ["الملك", "المتصرف في ملكه كيف يشاء"],
    ["القدوس", "المنزّه عن كل نقص وعيب"],
    ["السلام", "السالم من كل عيب، ومسلّم عباده"],
    ["المؤمن", "المصدّق وعده، ومؤمّن عباده من الظلم"],
    ["المهيمن", "الرقيب الحافظ على كل شيء"],
    ["العزيز", "الغالب الذي لا يُقهر"],
    ["الجبار", "العالي القاهر، وجابر الكسير"],
    ["المتكبر", "المتعالي عن صفات الخلق ونقائصهم"],
    ["الخالق", "المبدع لكل شيء من العدم"],
    ["البارئ", "الخالق المنشئ بلا مثال سابق"],
    ["المصور", "الذي صوّر الخلق كما شاء"],
    ["الغفار", "كثير المغفرة لذنوب عباده"],
    ["القهار", "الغالب لكل شيء، الخاضع له كل شيء"],
    ["الوهاب", "كثير العطاء بلا عوض"],
    ["الرزاق", "المتكفل بأرزاق العباد جميعًا"],
    ["الفتاح", "الذي يفتح أبواب الرحمة والرزق، ويحكم بالعدل"],
    ["العليم", "المحيط علمه بكل شيء"],
    ["القابض", "الذي يقبض الرزق والأرواح بحكمته"],
    ["الباسط", "الذي يبسط الرزق لمن يشاء"],
    ["الخافض", "الذي يخفض المتكبرين والجبارين"],
    ["الرافع", "الذي يرفع أولياءه بالطاعات"],
    ["المعز", "الذي يهب العزة لمن يشاء"],
    ["المذل", "الذي يذل من يشاء بعدله"],
    ["السميع", "الذي يسمع كل شيء لا يخفى عليه صوت"],
    ["البصير", "الذي يرى كل شيء لا يخفى عليه شيء"],
    ["الحكم", "العدل في قضائه بين عباده"],
    ["العدل", "المنزّه عن الظلم في أحكامه وأفعاله"],
    ["اللطيف", "الرفيق بعباده، العالم بدقائق الأمور"],
    ["الخبير", "العالم ببواطن الأمور وخفاياها"],
    ["الحليم", "الذي لا يعجّل العقوبة على العصاة"],
    ["العظيم", "ذو العظمة والجلال في ذاته وصفاته"],
    ["الغفور", "الساتر لذنوب عباده المتجاوز عنها"],
    ["الشكور", "الذي يجازي على العمل القليل بالثواب الكثير"],
    ["العلي", "المتعالي فوق خلقه بقهره وقدره"],
    ["الكبير", "الأكبر من كل شيء، ذو الكبرياء"],
    ["الحفيظ", "الحافظ لكل شيء، لا يعزب عنه شيء"],
    ["المقيت", "المتكفل بأقوات الخلق، المقتدر عليهم"],
    ["الحسيب", "الكافي عباده، والمحاسب لهم"],
    ["الجليل", "الموصوف بصفات الجلال والعظمة"],
    ["الكريم", "كثير الخير والعطاء بلا مقابل"],
    ["الرقيب", "المطلع على كل شيء لا يغيب عنه شيء"],
    ["المجيب", "الذي يجيب دعاء من دعاه"],
    ["الواسع", "الذي وسع كل شيء رحمة وعلمًا وفضلًا"],
    ["الحكيم", "المحكم لخلقه وأمره، يضع الشيء في موضعه"],
    ["الودود", "المحب لأوليائه، المحبوب لهم"],
    ["المجيد", "الواسع الكرم والشرف والعظمة"],
    ["الباعث", "الذي يبعث الخلق يوم القيامة، وباعث الرسل"],
    ["الشهيد", "الحاضر الذي لا يغيب عنه شيء"],
    ["الحق", "الثابت الذي لا يزول، وكل ما سواه باطل"],
    ["الوكيل", "المتكفل بأمور عباده القائم عليها"],
    ["القوي", "كامل القدرة لا يعجزه شيء"],
    ["المتين", "شديد القوة الذي لا يلحقه تعب"],
    ["الولي", "الناصر المتولي أمور عباده المؤمنين"],
    ["الحميد", "المستحق للحمد والثناء في كل حال"],
    ["المحصي", "الذي أحصى كل شيء عددًا وعلمًا"],
    ["المبدئ", "الذي بدأ الخلق وأنشأه أول مرة"],
    ["المعيد", "الذي يعيد الخلق بعد الموت للبعث"],
    ["المحيي", "الذي يهب الحياة لمن يشاء"],
    ["المميت", "الذي قدّر الموت على خلقه"],
    ["الحي", "كامل الحياة الذي لا يموت أبدًا"],
    ["القيوم", "القائم بنفسه، المقيم لشؤون خلقه"],
    ["الواجد", "الغني الذي لا يفتقر إلى شيء"],
    ["الماجد", "الواسع الكرم والشرف والمجد"],
    ["الواحد", "المتفرد بالألوهية والربوبية"],
    ["الأحد", "المتفرد بالكمال لا شريك له ولا مثيل"],
    ["الصمد", "السيد الذي يُقصد في الحوائج كلها"],
    ["القادر", "التام القدرة على كل شيء"],
    ["المقتدر", "كامل القدرة لا يمتنع عليه شيء"],
    ["المقدم", "الذي يقدم من يشاء بفضله وحكمته"],
    ["المؤخر", "الذي يؤخر من يشاء بعدله وحكمته"],
    ["الأول", "الذي ليس قبله شيء"],
    ["الآخر", "الذي ليس بعده شيء"],
    ["الظاهر", "الذي ليس فوقه شيء، الظاهر بآياته"],
    ["الباطن", "الذي ليس دونه شيء، المحتجب عن الأبصار"],
    ["الوالي", "المالك للأشياء المتصرف فيها"],
    ["المتعالي", "المنزّه عن كل نقص، المتعالي عن خلقه"],
    ["البر", "اللطيف بعباده، كثير الإحسان إليهم"],
    ["التواب", "الذي يقبل توبة عباده مرة بعد مرة"],
    ["المنتقم", "الذي ينتقم ممن عصاه بعدله"],
    ["العفو", "الذي يمحو الذنوب ويتجاوز عنها"],
    ["الرؤوف", "شديد الرأفة والرحمة بعباده"],
    ["مالك الملك", "المتصرف في الملك يؤتيه من يشاء"],
    ["ذو الجلال والإكرام", "المستحق للإجلال والإكرام وحده"],
    ["المقسط", "العدل في حكمه، المنصف للمظلوم"],
    ["الجامع", "الذي يجمع الخلق ليوم لا ريب فيه"],
    ["الغني", "المستغني عن كل شيء، وكل شيء مفتقر إليه"],
    ["المغني", "الذي يغني من يشاء من عباده"],
    ["المانع", "الذي يمنع العطاء عمن يشاء بحكمته"],
    ["الضار", "الذي يقدّر الضر على من يشاء بعدله"],
    ["النافع", "الذي يقدّر النفع لمن يشاء بفضله"],
    ["النور", "نور السماوات والأرض وهادي أهلهما"],
    ["الهادي", "الذي يهدي من يشاء إلى الحق"],
    ["البديع", "المبدع للخلق على غير مثال سابق"],
    ["الباقي", "الدائم الذي لا يفنى ولا يزول"],
    ["الوارث", "الباقي بعد فناء خلقه، وارث كل شيء"],
    ["الرشيد", "المرشد لخلقه، المحكم لتدبيره"],
    ["الصبور", "الذي لا يعجّل العقوبة على العصاة"]
  ];

  // تطبيع البحث: بلا تشكيل، وهمزات وألفات موحدة، مثل بقية البرنامج.
  function normalize(text) {
    return String(text || "")
      .replace(/[\u064B-\u065F\u0670]/g, "")
      .replace(/[إأآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .trim();
  }

  function loadCounts() {
    try {
      var saved = JSON.parse(localStorage.getItem(KEY)) || {};
      if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
      var out = {};
      NAMES.forEach(function (pair) {
        var v = Math.floor(Number(saved[pair[0]]));
        if (isFinite(v) && v > 0) out[pair[0]] = Math.min(v, 1000000);
      });
      return out;
    } catch (e) { return {}; }
  }
  function saveCounts(counts) {
    try { localStorage.setItem(KEY, JSON.stringify(counts)); } catch (e) {}
  }
  var countsTimer = null, pendingCounts = null;
  function saveCountsSoon(counts) {
    pendingCounts = counts;
    if (countsTimer) return;
    countsTimer = setTimeout(function () {
      countsTimer = null;
      if (pendingCounts) saveCounts(pendingCounts);
    }, 300);
  }
  function flushCounts() {
    if (countsTimer) { clearTimeout(countsTimer); countsTimer = null; }
    if (pendingCounts) saveCounts(pendingCounts);
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) flushCounts();
  });
  window.addEventListener("pagehide", flushCounts);

  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  function init(containerId) {
    var host = document.getElementById(containerId);
    if (!host) return false;
    host.textContent = "";
    var counts = loadCounts();
    var resetArmed = false, resetTimer = null;

    var wrap = el("div", "fa-wrap");
    wrap.appendChild(el("h2", null, "أسماء الله الحسنى"));
    wrap.appendChild(el("p", "fa-intro",
      "اضغط على أي اسم لعدّ ترديده، ويُحفظ عدّك على جهازك."));
    var listenBtn = el("button", "fa-listen-btn", "🔊 استمع لآية أسماء الله الحسنى (الأعراف 180)");
    listenBtn.type = "button";
    listenBtn.addEventListener("click", function () {
      if (window.AzkarAudio) {
        window.AzkarAudio.playQueue(
          [{ src: window.AzkarAudio.ayahUrl(7, 180), fallback: window.AzkarAudio.ayahFallbackUrl(7, 180) }],
          "names99-verse", null, "آية أسماء الله الحسنى — الأعراف 180");
      }
    });
    wrap.appendChild(listenBtn);
    var search = el("input", "fa-search");
    search.type = "search";
    search.placeholder = "ابحث عن اسم أو معنى…";
    search.setAttribute("aria-label", "بحث في أسماء الله الحسنى");
    wrap.appendChild(search);
    var countLine = el("p", "fa-count-line");
    countLine.setAttribute("role", "status");
    wrap.appendChild(countLine);
    var grid = el("div", "fa-names-grid");
    wrap.appendChild(grid);
    var row = el("div", "fa-row");
    var resetBtn = el("button", null, "↺ تصفير كل العدّادات");
    row.appendChild(resetBtn);
    wrap.appendChild(row);
    wrap.appendChild(el("p", "fa-source-note",
      "المصدر: أصل العدد في الحديث المتفق عليه: «إن لله تسعة وتسعين اسمًا، من أحصاها دخل الجنة». " +
      "وسرد الأسماء هنا هو السرد المشهور المروي عند الترمذي وابن ماجه، وفي ثبوت هذا السرد مرفوعًا " +
      "كلام عند أهل العلم، فليست القائمة قطعية. والمعاني مختصرة مشهورة للتقريب، وليست شرحًا وافيًا."));
    host.appendChild(wrap);

    function totalCount() {
      var sum = 0;
      NAMES.forEach(function (pair) { sum += Math.max(0, Number(counts[pair[0]]) || 0); });
      return sum;
    }

    function render() {
      var query = normalize(search.value);
      var shown = NAMES.filter(function (pair) {
        return !query || normalize(pair[0] + " " + pair[1]).indexOf(query) !== -1;
      });
      countLine.textContent = shown.length + " اسمًا · مجموع عدّك: " + totalCount();
      grid.textContent = "";
      if (!shown.length) {
        grid.appendChild(el("p", "fa-empty", "لا توجد نتائج مطابقة، جرّب كلمة أخرى."));
        return;
      }
      var frag = document.createDocumentFragment();
      shown.forEach(function (pair) {
        var name = pair[0], meaning = pair[1];
        var number = NAMES.indexOf(pair) + 1;
        var card = el("div", "fa-name-card");
        card.setAttribute("role", "button");
        card.setAttribute("tabindex", "0");
        var count = Math.max(0, Number(counts[name]) || 0);
        card.setAttribute("aria-label", name + "، " + meaning + "، العدّ " + count);
        card.appendChild(el("span", "fa-name-num", String(number)));
        card.appendChild(el("span", "fa-name", name));
        card.appendChild(el("span", "fa-name-meaning", meaning));
        card.appendChild(el("span", "fa-name-count", String(count)));
        var minus = el("button", "fa-name-minus", "−");
        minus.type = "button";
        minus.setAttribute("aria-label", "إنقاص عدّ " + name);
        minus.addEventListener("click", function (event) {
          event.stopPropagation();
          counts[name] = Math.max(0, (Number(counts[name]) || 0) - 1);
          saveCounts(counts); render();
        });
        card.appendChild(minus);
        var countEl = card.querySelector(".fa-name-count");
        var tapAnim = null;
        function tap() {
          counts[name] = (Number(counts[name]) || 0) + 1;
          // الرقم أولًا، والحفظ مجمّع، والنبضة WAAPI بلا إعادة تخطيط قسرية.
          countEl.textContent = String(counts[name]);
          saveCountsSoon(counts);
          if (card.animate) {
            if (tapAnim) tapAnim.cancel();
            tapAnim = card.animate(
              [{ transform: "scale(1)" }, { transform: "scale(.96)", offset: 0.35 },
               { transform: "scale(1)" }],
              { duration: 120, easing: "cubic-bezier(.22,1,.36,1)" });
          }
          card.setAttribute("aria-label",
            name + "، " + meaning + "، العدّ " + counts[name]);
          countLine.textContent = shown.length + " اسمًا · مجموع عدّك: " + totalCount();
        }
        card.addEventListener("click", tap);
        card.addEventListener("keydown", function (event) {
          if (event.target !== card) return; // زر الإنقاص يفعّل نفسه فقط
          if (event.key === "Enter" || event.key === " ") { event.preventDefault(); tap(); }
        });
        frag.appendChild(card);
      });
      grid.appendChild(frag);
    }

    var searchRaf = 0;
    search.addEventListener("input", function () {
      if (searchRaf) return;
      searchRaf = requestAnimationFrame(function () { searchRaf = 0; render(); });
    });
    resetBtn.addEventListener("click", function () {
      if (!resetArmed) {
        resetArmed = true;
        resetBtn.textContent = "اضغط مرة أخرى للتأكيد";
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          resetArmed = false; resetBtn.textContent = "↺ تصفير كل العدّادات";
        }, 3000);
        return;
      }
      clearTimeout(resetTimer); resetArmed = false;
      resetBtn.textContent = "↺ تصفير كل العدّادات";
      counts = {}; saveCounts(counts); render();
    });

    render();
    return true;
  }

  global.Names99 = {
    init: init,
    NAMES: NAMES,
    count: NAMES.length,
    _normalize: normalize
  };
})(typeof window !== "undefined" ? window : globalThis);
