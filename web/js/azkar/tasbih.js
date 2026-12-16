// منطق المسبحة فقط: اختيار الذكر من التصنيفات أو البحث، العدّ، الهدف، والحفظ المحلي.
// البيانات في tasbih-data.js، والصوت في audio.js؛ لا قراءة آلية هنا أبدًا.
window.Tasbih = (function () {
  "use strict";
  var KEY = "azkar_tasbeeh";
  var categories = window.TASBIH_DATA || [];
  var el = {};
  var toast = function () {};
  var resetArmed = false;
  var resetTimer = null;
  var state = loadState();

  function loadState() {
    var saved = {};
    try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) saved = {};
    // ترحيل الحالة القديمة التي كانت تحفظ النص والهدف والعد فقط.
    return {
      id: typeof saved.id === "string" ? saved.id : "subhanallah",
      text: typeof saved.text === "string" && saved.text ? saved.text : "سُبْحَانَ اللَّهِ",
      source: typeof saved.source === "string" ? saved.source : "",
      audio: null, // الصوت من بيانات الذكر المعروف فقط، لا من قيمة مستوردة
      category: typeof saved.category === "string" ? saved.category : "all",
      target: saved.target === 0 ? 0 :
        Math.min(100000, Math.max(1, Math.floor(Number(saved.target)) || 100)),
      count: Math.min(1000000, Math.max(0, Math.floor(Number(saved.count)) || 0)),
      customText: typeof saved.customText === "string" ? saved.customText : ""
    };
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }
  // الحفظ مجمّع ومؤجل: العدّ السريع لا يكتب التخزين مع كل عدّة،
  // ويُفرَّغ فورًا عند إخفاء الصفحة أو إغلاقها فلا تضيع عدّة.
  var saveTimer = null;
  function saveSoon() {
    if (saveTimer) return;
    saveTimer = setTimeout(function () { saveTimer = null; save(); }, 300);
  }
  function flushSave() {
    if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
    save();
  }
  var itemsCache = null;
  function allItems() {
    if (itemsCache) return itemsCache;
    var out = [];
    categories.forEach(function (cat) {
      cat.items.forEach(function (item) {
        out.push({ cat: cat, item: item,
          haystack: normalize(item.text + " " + cat.title + " " + item.source) });
      });
    });
    itemsCache = out;
    return out;
  }
  function findItem(id) {
    var found = null;
    allItems().forEach(function (entry) { if (entry.item.id === id) found = entry; });
    return found;
  }
  function normalize(text) {
    return String(text || "")
      .replace(/[\u064B-\u065F\u0670]/g, "")
      .replace(/[إأآ]/g, "ا").replace(/ى/g, "ي").replace(/ة/g, "ه")
      .trim();
  }
  // نبضة قصيرة بـWAAPI: بلا إعادة تخطيط قسرية، وتُلغى السابقة فتلاحق
  // أسرع ضغط متتالٍ، وحركة transform فقط.
  var pulseAnim = null;
  function pulse() {
    if (!el.tbBtn.animate) return;
    if (pulseAnim) pulseAnim.cancel();
    pulseAnim = el.tbBtn.animate(
      [{ transform: "scale(1)" }, { transform: "scale(.955)", offset: 0.35 },
       { transform: "scale(1)" }],
      { duration: 120, easing: "cubic-bezier(.22,1,.36,1)" });
  }
  function targetLabel() { return state.target === 0 ? "∞" : state.target; }

  // عرض العدّ فقط: رقمان وشريط، يحدث في نفس إطار اللمس مهما أسرع الضغط.
  function renderCount() {
    el.tbBtn.textContent = state.count + " / " + targetLabel();
    el.tbBar.style.transform = "scaleX(" + (state.target === 0
      ? (state.count % 100) / 100
      : Math.min(1, state.count / state.target)) + ")";
  }
  var targetBtns = null;
  function render() {
    el.tbCurrentText.textContent = state.text;
    el.tbCurrentSource.textContent = state.source ? "المصدر: " + state.source : "";
    renderCount();
    if (document.activeElement !== el.tbTarget) el.tbTarget.value = state.target || "";
    if (document.activeElement !== el.tbText) el.tbText.value = state.customText || "";
    el.tbAudioBtn.hidden = !state.audio;
    el.tbAudioSource.textContent = state.audio ? "🎙️ تسجيل حصن المسلم (حمد الدريهم)" : "";
    el.tbReset.textContent = resetArmed ? "اضغط مرة أخرى للتأكيد" : "↺ تصفير";
    if (!targetBtns) targetBtns = document.querySelectorAll("[data-tb-target]");
    targetBtns.forEach(function (btn) {
      var active = Number(btn.getAttribute("data-tb-target")) === state.target;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    saveSoon();
  }

  function renderCategories() {
    el.tbCats.textContent = "";
    var frag = document.createDocumentFragment();
    [{ id: "all", title: "الكل", icon: "📿" }].concat(categories).forEach(function (cat) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.textContent = cat.icon + " " + cat.title;
      btn.className = "tb-chip" + (state.category === cat.id ? " active" : "");
      btn.setAttribute("aria-pressed", state.category === cat.id ? "true" : "false");
      btn.addEventListener("click", function () {
        state.category = cat.id;
        renderCategories(); renderList(); save();
      });
      frag.appendChild(btn);
    });
    el.tbCats.appendChild(frag);
  }

  function renderList() {
    var query = normalize(el.tbSearch.value);
    var entries = allItems().filter(function (entry) {
      var inCategory = state.category === "all" || entry.cat.id === state.category;
      return inCategory && (!query || entry.haystack.indexOf(query) !== -1);
    });
    el.tbList.textContent = "";
    el.tbCount.textContent = entries.length + " ذكرًا";
    if (!entries.length) {
      var empty = document.createElement("p");
      empty.className = "muted center";
      empty.textContent = "لا توجد نتائج مطابقة، جرّب كلمة أخرى.";
      el.tbList.appendChild(empty);
      return;
    }
    var frag = document.createDocumentFragment();
    entries.forEach(function (entry) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tb-item" + (state.id === entry.item.id ? " active" : "");
      var text = document.createElement("span");
      text.textContent = entry.item.text;
      var meta = document.createElement("small");
      meta.textContent = entry.cat.title + " · هدف مقترح " + entry.item.target +
        (entry.item.audio ? " · 🔊" : "");
      btn.appendChild(text); btn.appendChild(meta);
      btn.addEventListener("click", function () { select(entry); });
      frag.appendChild(btn);
    });
    el.tbList.appendChild(frag);
  }

  function select(entry) {
    if (window.AzkarAudio) window.AzkarAudio.stop();
    state.id = entry.item.id;
    state.text = entry.item.text;
    state.source = entry.item.source || "";
    state.audio = entry.item.audio || null;
    state.target = entry.item.target || 100;
    state.count = 0;
    resetArmed = false;
    render(); renderList();
  }

  var lastVibrate = 0;
  function increment() {
    if (state.target > 0 && state.count >= state.target) {
      toast("أتممت الهدف، تقبل الله منك 🌿");
      return;
    }
    state.count++;
    resetArmed = false;
    renderCount(); // الرقم أولًا وفي نفس الإطار، قبل أي عمل آخر
    pulse();
    if (window.AppSounds) {
      window.AppSounds.play(state.target > 0 && state.count >= state.target ? "complete" : "tasbih");
    }
    // اهتزاز خفيف لا يتراكم مع الضغط السريع
    var now = Date.now();
    if (navigator.vibrate && now - lastVibrate >= 45) {
      lastVibrate = now; navigator.vibrate(8);
    }
    if (state.target > 0 && state.count >= state.target) {
      toast("أتممت المسبحة، تقبل الله منك 🌿");
      flushSave();
    } else saveSoon();
  }
  function press(node, fn) {
    var last = 0;
    node.addEventListener("pointerdown", function (e) {
      e.preventDefault(); last = Date.now(); fn();
    }, { passive: false });
    node.addEventListener("click", function (e) {
      if (Date.now() - last < 700) { e.preventDefault(); return; }
      fn();
    });
    node.addEventListener("contextmenu", function (e) { e.preventDefault(); });
  }

  function init(toastFn) {
    toast = toastFn || toast;
    ["tbSearch", "tbCats", "tbList", "tbCount", "tbCurrentText", "tbCurrentSource",
     "tbAudioBtn", "tbAudioSource", "tbText", "tbUseCustom", "tbTarget", "tbBtn", "tbBar", "tbReset"]
      .forEach(function (id) { el[id] = document.getElementById(id); });

    // إن كان المحفوظ ذكرًا جاهزًا، حدّث نصه ومصدره من البيانات الحالية.
    var current = findItem(state.id);
    if (current) {
      state.text = current.item.text;
      state.source = current.item.source || "";
      state.audio = current.item.audio || null;
    }

    renderCategories(); renderList(); render();
    flushSave();
    // بحث المسبحة مجمّع في إطار واحد مهما أسرعت الكتابة
    var searchRaf = 0;
    el.tbSearch.addEventListener("input", function () {
      if (searchRaf) return;
      searchRaf = requestAnimationFrame(function () { searchRaf = 0; renderList(); });
    });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) flushSave();
    });
    window.addEventListener("pagehide", flushSave);
    press(el.tbBtn, increment);
    document.querySelectorAll("[data-tb-target]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        state.target = Number(btn.getAttribute("data-tb-target")) || 0;
        state.count = 0; resetArmed = false; render();
      });
    });
    el.tbTarget.addEventListener("change", function () {
      var value = Number(el.tbTarget.value);
      state.target = value > 0 ? Math.floor(value) : 0; // فارغ/صفر = عدّ مفتوح
      state.count = 0; resetArmed = false; render();
    });
    el.tbUseCustom.addEventListener("click", function () {
      var text = el.tbText.value.trim();
      if (!text) { toast("اكتب الذكر المخصص أولًا"); return; }
      if (window.AzkarAudio) window.AzkarAudio.stop();
      state.id = "custom"; state.text = text; state.source = "ذكر مخصص منك";
      state.audio = null; state.customText = text; state.count = 0; resetArmed = false;
      render(); renderList();
    });
    el.tbAudioBtn.addEventListener("click", function () {
      if (!state.audio || !window.AzkarAudio) return;
      window.AzkarAudio.playItem({ audio: state.audio }, "tasbih:" + state.id);
    });
    el.tbReset.addEventListener("click", function () {
      if (!resetArmed) {
        resetArmed = true; render();
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () { resetArmed = false; render(); }, 3000);
        return;
      }
      clearTimeout(resetTimer);
      resetArmed = false; state.count = 0; render();
      toast("تم تصفير المسبحة");
    });
  }

  return { init: init, state: function () { return state; } };
})();
