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
  function allItems() {
    var out = [];
    categories.forEach(function (cat) {
      cat.items.forEach(function (item) { out.push({ cat: cat, item: item }); });
    });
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
  function pulse() {
    el.tbBtn.classList.remove("pulse"); void el.tbBtn.offsetWidth; el.tbBtn.classList.add("pulse");
  }
  function targetLabel() { return state.target === 0 ? "∞" : state.target; }

  function render() {
    el.tbCurrentText.textContent = state.text;
    el.tbCurrentSource.textContent = state.source ? "المصدر: " + state.source : "";
    el.tbBtn.textContent = state.count + " / " + targetLabel();
    el.tbBar.style.transform = "scaleX(" + (state.target === 0
      ? (state.count % 100) / 100
      : Math.min(1, state.count / state.target)) + ")";
    if (document.activeElement !== el.tbTarget) el.tbTarget.value = state.target || "";
    if (document.activeElement !== el.tbText) el.tbText.value = state.customText || "";
    el.tbAudioBtn.hidden = !state.audio;
    el.tbAudioSource.textContent = state.audio ? "🎙️ تسجيل حصن المسلم (حمد الدريهم)" : "";
    el.tbReset.textContent = resetArmed ? "اضغط مرة أخرى للتأكيد" : "↺ تصفير";
    document.querySelectorAll("[data-tb-target]").forEach(function (btn) {
      var active = Number(btn.getAttribute("data-tb-target")) === state.target;
      btn.classList.toggle("active", active);
      btn.setAttribute("aria-pressed", active ? "true" : "false");
    });
    save();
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
      var haystack = normalize(entry.item.text + " " + entry.cat.title + " " + entry.item.source);
      return inCategory && (!query || haystack.indexOf(query) !== -1);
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

  function increment() {
    if (state.target > 0 && state.count >= state.target) {
      toast("أتممت الهدف، تقبل الله منك 🌿");
      return;
    }
    state.count++;
    resetArmed = false;
    if (window.AppSounds) {
      window.AppSounds.play(state.target > 0 && state.count >= state.target ? "complete" : "tasbih");
    }
    if (navigator.vibrate) navigator.vibrate(12);
    pulse();
    if (state.target > 0 && state.count >= state.target) toast("أتممت المسبحة، تقبل الله منك 🌿");
    render();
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
    el.tbSearch.addEventListener("input", renderList);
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
