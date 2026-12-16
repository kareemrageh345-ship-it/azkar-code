// أدعية مصنفة بالموضوع: رزق، شفاء، سفر، هم وحزن، زواج وذرية، والدين، علم، مغفرة.
// window.TopicDuas.init("topicDuasHost") يبني الواجهة داخل الحاوية،
// والصوت مسجل في مدير الصوت الموحد window.AzkarAudio (لا مشغّل مستقل)،
// فيقف عند التنقل/الرجوع/إغلاق الصفحة كباقي الأصوات، ويكمل عند التصغير فقط.
// البيانات أولًا منفصلة عن منطق العرض، ولكل دعاء مصدره من القرآن أو السنة بلا درجات مخترعة.
// الصوت فقط حيث ثبت تسجيل «حصن المسلم» مطابق للنص نفسه (نفس أرقام التسجيلات
// المستعملة والمتحقق منها أصلًا في data.js/extra-data.js، وتُبنى روابطها مثل audio.js)؛
// وما لا تسجيل مؤكد له فلا زر صوت له، ولا قراءة آلية أبدًا.
(function (global) {
  "use strict";

  // ---------- البيانات: تصنيفات وأدعية بمصادرها ----------
  // hisn: رقم تسجيل حصن المسلم المطابق للنص، أو غيابه يعني لا صوت.
  var CATEGORIES = [
    { id: "rizq", title: "الرزق", icon: "🌾", items: [
      { text: "اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ، وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ",
        source: "رواه الترمذي — حصن المسلم", hisn: 136 },
      { text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا",
        source: "رواه ابن ماجه — حصن المسلم", hisn: 95 },
      { text: "﴿رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ﴾",
        source: "سورة البقرة، الآية 201" },
      { text: "﴿رَبِّ إِنِّي لِمَا أَنزَلْتَ إِلَيَّ مِنْ خَيْرٍ فَقِيرٌ﴾",
        source: "سورة القصص، الآية 24 — دعاء موسى عليه السلام" }
    ]},
    { id: "shifa", title: "الشفاء", icon: "🩺", items: [
      { text: "اللَّهُمَّ رَبَّ النَّاسِ، أَذْهِبِ الْبَأْسَ، اشْفِ أَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا",
        source: "متفق عليه — كان النبي ﷺ يعوّذ بها بعض أهله" },
      { text: "أَسْأَلُ اللَّهَ الْعَظِيمَ رَبَّ الْعَرْشِ الْعَظِيمِ أَنْ يَشْفِيَكَ",
        source: "رواه أبو داود والترمذي — حصن المسلم (تقال سبع مرات للمريض)", hisn: 148 },
      { text: "﴿وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ﴾",
        source: "سورة الشعراء، الآية 80 — على لسان إبراهيم عليه السلام" },
      { text: "ضَعْ يَدَكَ عَلَى الَّذِي تَأَلَّمَ مِنْ جَسَدِكَ وَقُلْ: بِسْمِ اللَّهِ (ثلاثًا)، وَقُلْ سَبْعَ مَرَّاتٍ: أَعُوذُ بِاللَّهِ وَقُدْرَتِهِ مِنْ شَرِّ مَا أَجِدُ وَأُحَاذِرُ",
        source: "رواه مسلم — حصن المسلم", hisn: 243 }
    ]},
    { id: "safar", title: "السفر", icon: "🧳", items: [
      { text: "اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، اللَّهُ أَكْبَرُ، سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَى رَبِّنَا لَمُنقَلِبُونَ، اللَّهُمَّ إِنَّا نَسْأَلُكَ فِي سَفَرِنَا هَذَا الْبِرَّ وَالتَّقْوَى، وَمِنَ الْعَمَلِ مَا تَرْضَى، اللَّهُمَّ هَوِّنْ عَلَيْنَا سَفَرَنَا هَذَا وَاطْوِ عَنَّا بُعْدَهُ، اللَّهُمَّ أَنْتَ الصَّاحِبُ فِي السَّفَرِ وَالْخَلِيفَةُ فِي الْأَهْلِ",
        source: "رواه مسلم — حصن المسلم", hisn: 207 },
      { text: "بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ",
        source: "رواه أبو داود والترمذي — حصن المسلم (عند الخروج من البيت)", hisn: 16 },
      { text: "﴿سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَٰذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ * وَإِنَّا إِلَىٰ رَبِّنَا لَمُنقَلِبُونَ﴾",
        source: "سورة الزخرف، الآيتان 13-14" }
    ]},
    { id: "hamm", title: "الهم والحزن", icon: "🌤️", items: [
      { text: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ",
        source: "رواه البخاري — حصن المسلم", hisn: 121 },
      { text: "لَا إِلَهَ إِلَّا اللَّهُ الْعَظِيمُ الْحَلِيمُ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ الْعَرْشِ الْعَظِيمِ، لَا إِلَهَ إِلَّا اللَّهُ رَبُّ السَّمَاوَاتِ وَرَبُّ الْأَرْضِ وَرَبُّ الْعَرْشِ الْكَرِيمِ",
        source: "متفق عليه — حصن المسلم (دعاء الكرب)", hisn: 122 },
      { text: "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ",
        source: "رواه الحاكم — حصن المسلم", hisn: 88 },
      { text: "﴿لَا إِلَٰهَ إِلَّا أَنتَ سُبْحَانَكَ إِنِّي كُنتُ مِنَ الظَّالِمِينَ﴾",
        source: "سورة الأنبياء، الآية 87 — دعاء يونس عليه السلام" }
    ]},
    { id: "zawaj", title: "الزواج والذرية", icon: "💍", items: [
      { text: "﴿رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا﴾",
        source: "سورة الفرقان، الآية 74" },
      { text: "﴿رَبِّ هَبْ لِي مِن لَّدُنكَ ذُرِّيَّةً طَيِّبَةً ۖ إِنَّكَ سَمِيعُ الدُّعَاءِ﴾",
        source: "سورة آل عمران، الآية 38 — دعاء زكريا عليه السلام" },
      { text: "﴿رَبِّ لَا تَذَرْنِي فَرْدًا وَأَنتَ خَيْرُ الْوَارِثِينَ﴾",
        source: "سورة الأنبياء، الآية 89 — دعاء زكريا عليه السلام" },
      { text: "﴿رَبِّ هَبْ لِي مِنَ الصَّالِحِينَ﴾",
        source: "سورة الصافات، الآية 100 — دعاء إبراهيم عليه السلام" }
    ]},
    { id: "walidayn", title: "الوالدين", icon: "🤲", items: [
      { text: "﴿وَقُل رَّبِّ ارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا﴾",
        source: "سورة الإسراء، الآية 24" },
      { text: "﴿رَبَّنَا اغْفِرْ لِي وَلِوَالِدَيَّ وَلِلْمُؤْمِنِينَ يَوْمَ يَقُومُ الْحِسَابُ﴾",
        source: "سورة إبراهيم، الآية 41" },
      { text: "﴿رَّبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَلِمَن دَخَلَ بَيْتِيَ مُؤْمِنًا وَلِلْمُؤْمِنِينَ وَالْمُؤْمِنَاتِ﴾",
        source: "سورة نوح، الآية 28 — دعاء نوح عليه السلام" }
    ]},
    { id: "ilm", title: "العلم", icon: "📚", items: [
      { text: "﴿وَقُل رَّبِّ زِدْنِي عِلْمًا﴾",
        source: "سورة طه، الآية 114" },
      { text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا",
        source: "رواه ابن ماجه — حصن المسلم", hisn: 95 },
      { text: "اللَّهُمَّ انْفَعْنِي بِمَا عَلَّمْتَنِي، وَعَلِّمْنِي مَا يَنْفَعُنِي، وَزِدْنِي عِلْمًا",
        source: "رواه الترمذي وابن ماجه" },
      { text: "﴿رَبِّ اشْرَحْ لِي صَدْرِي * وَيَسِّرْ لِي أَمْرِي * وَاحْلُلْ عُقْدَةً مِّن لِّسَانِي * يَفْقَهُوا قَوْلِي﴾",
        source: "سورة طه، الآيات 25-28 — دعاء موسى عليه السلام" }
    ]},
    { id: "maghfira", title: "المغفرة", icon: "🌙", items: [
      { text: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
        source: "رواه البخاري — حصن المسلم (سيد الاستغفار)", hisn: 79 },
      { text: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ",
        source: "متفق عليه — حصن المسلم", hisn: 96 },
      { text: "رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ، إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ",
        source: "رواه أبو داود والترمذي" },
      { text: "﴿رَبَّنَا ظَلَمْنَا أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ﴾",
        source: "سورة الأعراف، الآية 23 — دعاء آدم وحواء عليهما السلام" }
    ]}
  ];

  // ---------- منطق صغير نقي: بحث وتطبيع وبناء رابط الصوت والمشاركة ----------
  function normalize(text) {
    return String(text || "")
      .replace(/[\u064B-\u065F\u0670]/g, "")
      .replace(/[إأآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .trim();
  }
  // نفس بناء audio.js لروابط تسجيلات حصن المسلم البشرية.
  function hisnUrl(id) { return "audio/hisn/" + id + ".mp3"; } // تسجيلات حصن المسلم داخل التطبيق
  function shareText(category, item) {
    return "🤲 دعاء " + category.title + "\n\n" + item.text +
      "\n\nالمصدر: " + item.source + "\n\n— من رفيق المؤمن";
  }
  function allItems() {
    var out = [];
    CATEGORIES.forEach(function (cat) {
      cat.items.forEach(function (item) { out.push({ cat: cat, item: item }); });
    });
    return out;
  }

  // تنظيف تهيئة سابقة عند إعادة init: إلغاء مستمع الحالة وإيقاف صوتنا فقط.
  var activeCleanup = null;
  var activeStopAudio = null;

  // ---------- العرض: يبني الواجهة داخل الحاوية المطلوبة فقط ----------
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
    var activeCat = "all";
    if (activeCleanup) activeCleanup();
    // لا مشغّل خاص هنا: التشغيل عبر AzkarAudio.playQueue بمفتاح topic-dua:...
    // فيخضع لقاعدة الصوت نفسها: تصغير يكمل، تنقل/رجوع/إغلاق كامل يقف ولا يستأنف تلقائيًا.
    var playingBtn = null;
    var playingKey = null;
    function audioKey(cat, item) { return "topic-dua:" + cat.id + ":" + item.hisn; }
    function resetBtn() {
      if (playingBtn) playingBtn.textContent = "🔊 استمع";
      playingBtn = null; playingKey = null;
    }
    function stopAudio() {
      // نوقف صوت الأدعية المصنفة فقط، ولا نمس صوتًا آخر (أذان/مصحف) في المدير.
      if (global.AzkarAudio && playingKey &&
          global.AzkarAudio.currentKey() === playingKey) {
        global.AzkarAudio.stop(); // يشعرنا بـ stopped فيعيد الزر لحالته
      } else resetBtn();
    }
    function onAudioState(state, msg, key) {
      if (!playingKey || key !== playingKey) return;
      if (state === "playing" && playingBtn) playingBtn.textContent = "⏸️ إيقاف مؤقت";
      else if (state === "paused" && playingBtn) playingBtn.textContent = "▶️ استئناف";
      else if (state === "loading" && playingBtn) playingBtn.textContent = "⏳ جارٍ التحميل…";
      else if (state === "error") {
        if (playingBtn) playingBtn.textContent = "تعذر تشغيل الصوت";
        playingBtn = null; playingKey = null;
      } else if (state === "ended" || state === "stopped") resetBtn();
    }
    var unsubscribe = global.AzkarAudio && global.AzkarAudio.onState ?
      global.AzkarAudio.onState(onAudioState) : null;
    activeStopAudio = stopAudio;
    activeCleanup = function () {
      stopAudio();
      if (typeof unsubscribe === "function") unsubscribe();
      if (activeStopAudio === stopAudio) activeStopAudio = null;
    };

    var wrap = el("div", "fa-wrap");
    wrap.appendChild(el("h2", null, "أدعية مصنفة"));
    wrap.appendChild(el("p", "fa-intro",
      "أدعية من القرآن والسنة مرتبة بالموضوع، ولكل دعاء مصدره."));
    var search = el("input", "fa-search");
    search.type = "search";
    search.placeholder = "ابحث في الأدعية أو مصادرها…";
    search.setAttribute("aria-label", "بحث في الأدعية المصنفة");
    wrap.appendChild(search);
    var chips = el("div", "fa-chips");
    chips.setAttribute("aria-label", "تصنيفات الأدعية");
    wrap.appendChild(chips);
    var countLine = el("p", "fa-count-line");
    countLine.setAttribute("role", "status");
    wrap.appendChild(countLine);
    var list = el("div");
    wrap.appendChild(list);
    wrap.appendChild(el("p", "fa-source-note",
      "الصوت يظهر فقط حيث يوجد تسجيل بشري مطابق من «حصن المسلم» (حمد الدريهم)، " +
      "وما لا تسجيل مؤكد له يُقرأ نصًا بلا زر صوت."));
    host.appendChild(wrap);

    function renderChips() {
      chips.textContent = "";
      var frag = document.createDocumentFragment();
      [{ id: "all", title: "الكل", icon: "🤲" }].concat(CATEGORIES).forEach(function (cat) {
        var btn = el("button", "fa-chip" + (activeCat === cat.id ? " active" : ""),
          cat.icon + " " + cat.title);
        btn.type = "button";
        btn.setAttribute("aria-pressed", activeCat === cat.id ? "true" : "false");
        btn.addEventListener("click", function () {
          activeCat = cat.id; stopAudio(); renderChips(); renderList();
        });
        frag.appendChild(btn);
      });
      chips.appendChild(frag);
    }

    function renderList() {
      var query = normalize(search.value);
      var entries = allItems().filter(function (entry) {
        var inCat = activeCat === "all" || entry.cat.id === activeCat;
        var haystack = normalize(
          entry.item.text + " " + entry.item.source + " " + entry.cat.title);
        return inCat && (!query || haystack.indexOf(query) !== -1);
      });
      countLine.textContent = entries.length + " دعاءً";
      list.textContent = "";
      if (!entries.length) {
        list.appendChild(el("p", "fa-empty", "لا توجد نتائج مطابقة، جرّب كلمة أخرى."));
        return;
      }
      var frag = document.createDocumentFragment();
      entries.forEach(function (entry) {
        var card = el("article", "fa-dua-card");
        card.appendChild(el("p", "fa-dua-cat", entry.cat.icon + " " + entry.cat.title));
        card.appendChild(el("p", "fa-dua-text", entry.item.text));
        card.appendChild(el("p", "fa-dua-source", "المصدر: " + entry.item.source));
        var actions = el("div", "fa-dua-actions");
        if (entry.item.hisn) {
          var audioBtn = el("button", null, "🔊 استمع");
          audioBtn.type = "button";
          audioBtn.addEventListener("click", function () {
            if (!global.AzkarAudio || !global.AzkarAudio.playQueue) {
              audioBtn.textContent = "تعذر تشغيل الصوت";
              return;
            }
            var key = audioKey(entry.cat, entry.item);
            var same = playingKey === key &&
              global.AzkarAudio.currentKey() === key;
            var wasPlaying = same && global.AzkarAudio.isPlaying();
            // نثبّت الزر/المفتاح قبل التشغيل حتى تصلنا إشعارات الحالة لهذا الدعاء،
            // والمدير نفسه يوقف أي صوت سابق. الضغط ثانية: إيقاف مؤقت/استئناف كباقي الأصوات.
            playingBtn = audioBtn; playingKey = key;
            var ok = global.AzkarAudio.playQueue(
              [hisnUrl(entry.item.hisn)], key, null, "دعاء " + entry.cat.title);
            if (!ok) {
              audioBtn.textContent = "تعذر تشغيل الصوت";
              playingBtn = null; playingKey = null;
              return;
            }
            if (same) audioBtn.textContent = wasPlaying ? "▶️ استئناف" : "⏸️ إيقاف مؤقت";
            // دعاء جديد: إشعار loading من المدير ضبط نص الزر، وplaying يحدّثه بعدها.
          });
          actions.appendChild(audioBtn);
        }
        var shareBtn = el("button", null, "مشاركة واتساب");
        shareBtn.type = "button";
        shareBtn.addEventListener("click", function () {
          global.open("https://wa.me/?text=" +
            encodeURIComponent(shareText(entry.cat, entry.item)), "_blank", "noopener,noreferrer");
        });
        actions.appendChild(shareBtn);
        card.appendChild(actions);
        if (entry.item.hisn) {
          card.appendChild(el("p", "fa-audio-note", "🎙️ تسجيل حصن المسلم (حمد الدريهم)"));
        }
        frag.appendChild(card);
      });
      list.appendChild(frag);
    }

    search.addEventListener("input", function () { stopAudio(); renderList(); });
    renderChips();
    renderList();
    return true;
  }

  global.TopicDuas = {
    init: init,
    // إيقاف صوت الأدعية المصنفة الحالي فقط إن وجد (للتنقلات التي لا تمر بالمدير).
    stopAudio: function () { if (activeStopAudio) activeStopAudio(); },
    CATEGORIES: CATEGORIES,
    count: allItems().length,
    _normalize: normalize,
    _hisnUrl: hisnUrl,
    _shareText: shareText
  };
})(typeof window !== "undefined" ? window : globalThis);
