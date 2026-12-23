/* ===== مكتبة القراء: ٢٤٦ قارئًا حقيقيًا من mp3quran.net =====
   التلاوة بالسورة كاملة بصوت القارئ المختار (ياسر الدوسري افتراضيًا)،
   بحث ومفضلة وحفظ اختيار، وتحميل مصحف القارئ على الجهاز في Cache
   Storage للاستماع دون نت، مع حجم محسوب قبل البدء وتقدم وإيقاف
   واستكمال وحذف، ولا علامة «محمّل» إلا بعد التحقق من كل السور. */
var ReciterLibrary = (function () {
  "use strict";
  var API = "https://www.mp3quran.net/api/v3/reciters?language=ar";
  var CACHE_NAME = "azkar-reciter-audio-v1";
  var LIST_KEY = "azkar_reciters_cache_v1";
  var SEL_KEY = "azkar_library_reciter";
  var FAV_KEY = "azkar_reciter_favs";
  var DL_KEY = "azkar_reciter_downloads";
  var DEFAULT = { id: 92, name: "ياسر الدوسري", moshaf: [{
    id: 92, name: "حفص عن عاصم - مرتل",
    server: "https://cdn.mp3quran.net/audio/yasser-dosari/r1/",
    surah_total: 114,
    surah_list: Array.from({ length: 114 }, function (_, i) { return i + 1; }).join(",")
  }] };
  var reciters = [DEFAULT];
  var selected = { reciter: DEFAULT, moshaf: DEFAULT.moshaf[0] };
  var favs = [], downloads = {}, filter = "all", query = "";
  var loaded = false, loading = null;
  var dl = { running: false, paused: false, abort: null, moshafId: null,
             totalBytes: 0, bytesDone: 0, doneCount: 0, totalCount: 0 };
  var renderQuickResultsRef = null;
  var panelTarget = null; /* {reciter, moshaf, estimate} */
  var lastBlobUrl = null;

  function $(id) { return document.getElementById(id); }
  function parse(key, fallback) {
    try { var v = JSON.parse(localStorage.getItem(key) || "null");
      return v == null ? fallback : v; } catch (e) { return fallback; }
  }
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  }
  function arNum(n) { return Number(n).toLocaleString("ar-EG"); }
  function fmtMB(bytes) {
    if (!bytes) return "غير معروف بعد";
    var mb = bytes / 1048576;
    if (mb < 1) return Math.max(1, Math.round(bytes / 1024)).toLocaleString("ar-EG") + " كيلوبايت تقريبًا";
    return (mb >= 1024 ? (mb / 1024).toLocaleString("ar-EG", { maximumFractionDigits: 2 }) + " جيجا"
                       : Math.round(mb).toLocaleString("ar-EG") + " ميجا") + " تقريبًا";
  }
  function norm(t) {
    return String(t || "")
      .replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g, "")
      .replace(/[ٱإأآ]/g, "ا").replace(/ؤ/g, "و").replace(/ئ/g, "ي")
      .replace(/ى/g, "ي").replace(/ة/g, "ه").replace(/\s+/g, " ").trim();
  }
  var surahsMemo = (typeof WeakMap !== "undefined") ? new WeakMap() : null;
  function surahsOf(moshaf) {
    if (!moshaf) return [];
    if (surahsMemo && surahsMemo.has(moshaf)) return surahsMemo.get(moshaf);
    var out = String(moshaf.surah_list || "").split(",")
      .map(Number).filter(function (n) { return n >= 1 && n <= 114; });
    if (surahsMemo) surahsMemo.set(moshaf, out);
    return out;
  }
  function surahUrl(moshaf, n) {
    return moshaf.server + String(n).padStart(3, "0") + ".mp3";
  }
  function chooseMoshaf(reciter, preferredId) {
    var list = reciter.moshaf || [];
    if (!list.length) return null;
    if (preferredId) {
      var pref = list.filter(function (m) { return m.id === preferredId; })[0];
      if (pref) return pref;
    }
    return list.filter(function (m) {
        return m.surah_total >= 114 && /حفص/.test(m.name); })[0] ||
      list.filter(function (m) { return m.surah_total >= 114; })[0] ||
      list.slice().sort(function (a, b) { return b.surah_total - a.surah_total; })[0];
  }
  function restoreSelection() {
    var saved = parse(SEL_KEY, null);
    var reciter = null;
    if (saved) reciters.forEach(function (r) { if (r.id === saved.reciterId) reciter = r; });
    if (!reciter) reciters.forEach(function (r) { if (r.id === DEFAULT.id) reciter = r; });
    reciter = reciter || reciters[0] || DEFAULT;
    selected = { reciter: reciter,
                 moshaf: chooseMoshaf(reciter, saved && saved.moshafId) };
  }
  function persistSelection() {
    save(SEL_KEY, { reciterId: selected.reciter.id, moshafId: selected.moshaf.id });
  }
  /* قارئ واحد بس يختاره المستخدم من المكتبة كلها، وهو قارئ المصحف
     والاستماع بالسورة كاملة والتحميل. التلاوة آية بآية ملفاتها عند
     مصدرها لقراء محددين، فلو الشيخ المختار منهم تتبدّل لصوته هو،
     ولو مش منهم تفضل بصوت قارئها الحالي مع توضيح صريح تحت المختار
     بدل ما نسمعه صوت شيخ غير اللي اختاره من غير ما يعرف.
     الربط برقم القارئ في mp3quran نفسه، متحقق منه من قائمته. */
  var AYAH_RECITER_BY_LIBRARY_ID = {
    92: "dussary", 123: "alafasy", 54: "sudais", 102: "muaiqly",
    30: "ghamdi", 51: "abdulbasit", 112: "minshawy", 118: "husary",
    74: "hudhaify", 81: "fares"
  };
  function syncAyahReciter() {
    if (!window.AzkarAudio) return;
    var ayahId = AYAH_RECITER_BY_LIBRARY_ID[selected.reciter.id];
    if (ayahId && AzkarAudio.reciter().id !== ayahId)
      AzkarAudio.setReciter(ayahId);
    var dhikrSel = $("reciterSelect");
    if (dhikrSel) dhikrSel.value = AzkarAudio.reciter().id;
    if (window.Quran && Quran.refreshMeta) Quran.refreshMeta();
    try { if (typeof updateSpeakBtn === "function") updateSpeakBtn(); }
    catch (e) {}
  }
  /* اختيار شيخ من مختار الأذكار يبدّل قارئ المكتبة لنفس الشيخ،
     فيفضل اختيار القارئ واحدًا في البرنامج كله. */
  function selectByAyahId(ayahId) {
    var libId = null;
    Object.keys(AYAH_RECITER_BY_LIBRARY_ID).forEach(function (k) {
      if (AYAH_RECITER_BY_LIBRARY_ID[k] === ayahId) libId = Number(k);
    });
    if (!libId) return;
    var apply = function () {
      var r = reciters.filter(function (x) { return x.id === libId; })[0];
      if (!r) { save(SEL_KEY, { reciterId: libId }); return; }
      selected = { reciter: r, moshaf: chooseMoshaf(r) };
      persistSelection(); renderAll();
    };
    if (reciters.length > 1) apply();
    else load().then(apply);
  }
  function dlMeta(moshafId) { return downloads[String(moshafId)] || null; }
  function reciterDlState(reciter) {
    var state = "";
    (reciter.moshaf || []).forEach(function (m) {
      var meta = dlMeta(m.id);
      if (!meta) return;
      if (meta.complete) state = "done";
      else if (meta.done && meta.done.length && state !== "done") state = "partial";
    });
    return state;
  }

  /* ---------- التحقق من المحمّل فعلًا في Cache Storage ---------- */
  function verifyDownloads() {
    if (!window.caches) return Promise.resolve(false);
    return caches.open(CACHE_NAME).then(function (cache) {
      return cache.keys();
    }).then(function (reqs) {
      var urls = {};
      reqs.forEach(function (r) { urls[r.url] = true; });
      var changed = false;
      Object.keys(downloads).forEach(function (id) {
        var meta = downloads[id];
        if (!meta || !meta.server || !meta.surahs) return;
        var done = meta.surahs.filter(function (n) {
          return urls[meta.server + String(n).padStart(3, "0") + ".mp3"];
        });
        var complete = done.length >= meta.surahs.length && meta.surahs.length > 0;
        if (JSON.stringify(done) !== JSON.stringify(meta.done || []) ||
            complete !== !!meta.complete) {
          meta.done = done; meta.complete = complete; changed = true;
        }
      });
      if (changed) save(DL_KEY, downloads);
      return changed;
    }).catch(function () { return false; });
  }

  /* ---------- جلب قائمة القراء وحفظها على الجهاز ---------- */
  /* ترتيب القراء بالأشهر والأكثر استماعًا عند الناس: أشهر خمسين في
     المقدمة مرتبين واحدًا واحدًا، وبعدهم باقي المشاهير المعروفين،
     ثم بقية الأسماء أبجديًا حتى لا يبقى اسم في مكان عشوائي.
     الأرقام هي أرقام القراء في مكتبة mp3quran نفسها. */
  var FAME_ORDER = [54,51,123,92,102,118,112,30,5,31,4,106,121,125,241,111,253,20,86,62,89,81,74,76,43,217,41,160,49,107,108,109,12,221,231,225,236,245,21,13,64,9,77,267,80,46,259,93,162,58,60,66,67,83,82,105,1,178,17,24,78,70,72,229,38,137,205,201,278,21203,32,96,94,95,152,240,226,218,159,22,23,139,100,149,127,39,37,36,87,90,84,55,56,59,57,63,68,69,71,85,88,98,115,134,135,138,163,164,165,166,167,181,188,193,197,198,202,203,204,207,208,212,216,219,227,228,230,237,243,244,246,247,248,250,251,252,254,255,256,257,260,263,264,265,268,271,272,273,274,275,277,280,281,282,283,284,285,286,287,288,289,290,300,301,302,303,304,305,306,307];
  var FAME_RANK = {};
  FAME_ORDER.forEach(function (id, i) { FAME_RANK[id] = i; });
  function sortByFame(list) {
    return list.slice().sort(function (a, b) {
      var ra = FAME_RANK[a.id], rb = FAME_RANK[b.id];
      if (ra != null && rb != null) return ra - rb;
      if (ra != null) return -1;
      if (rb != null) return 1;
      return String(a.name).localeCompare(String(b.name), "ar");
    });
  }
  var rankMap = {};
  function rankOf(reciter) {
    return rankMap[reciter.id] || 0;
  }
  function slim(list) {
    return list.filter(function (r) { return r && r.id && r.name && r.moshaf && r.moshaf.length; })
      .map(function (r) {
        return { id: r.id, name: String(r.name).trim(), moshaf: r.moshaf.map(function (m) {
          return { id: m.id, name: m.name, server: m.server,
                   surah_total: m.surah_total, surah_list: m.surah_list };
        }) };
      });
  }
  function applyList(list, fromCache) {
    var clean = slim(list || []);
    if (clean.length < 10) return false;
    reciters = sortByFame(clean);
    rankMap = {};
    reciters.forEach(function (r, i) { rankMap[r.id] = i + 1; });
    restoreSelection();
    renderAll();
    var count = $("reciterCount");
    if (count) count.textContent = arNum(reciters.length) +
      " قارئًا مرتبين من الأشهر";
    return true;
  }
  function load() {
    if (loaded) return Promise.resolve(reciters);
    if (loading) return loading;
    favs = parse(FAV_KEY, []);
    downloads = parse(DL_KEY, {});
    var cached = parse(LIST_KEY, null);
    if (cached && cached.reciters) applyList(cached.reciters, true);
    else { restoreSelection(); renderAll(); }
    /* قائمة محفوظة حديثة (أسبوع) تكفي: لا جلب شبكة ولا إعادة رسم
       ٢٤٦ صفًا مع كل دخول لخانة القرآن. */
    var cacheFresh = cached && cached.at &&
      (Date.now() - cached.at < 7 * 86400000) && reciters.length > 10;
    loading = verifyDownloads().then(function (dlChanged) {
      if (dlChanged) renderAll();
      if (cacheFresh) { loaded = true; return reciters; }
      if (!navigator.onLine) {
        if (!cached) {
          var countOff = $("reciterCount");
          if (countOff) countOff.textContent = "المكتبة كاملة تظهر عند الاتصال بالإنترنت";
          setStatus("أنت دون اتصال الآن.");
        }
        loaded = true;
        return reciters;
      }
      return fetch(API).then(function (r) {
        if (!r.ok) throw new Error("HTTP " + r.status);
        return r.json();
      }).then(function (j) {
        if (j && applyList(j.reciters, false)) {
          save(LIST_KEY, { at: Date.now(), reciters: reciters });
        }
        loaded = true;
        return reciters;
      }).catch(function () {
        if (!cached) {
          var countFail = $("reciterCount");
          if (countFail) countFail.textContent = "المكتبة كاملة تظهر عند الاتصال بالإنترنت";
          setStatus("تعذر جلب قائمة القراء. حاول تاني.");
        }
        loaded = true;
        return reciters;
      });
    });
    return loading;
  }
  function setStatus(text) {
    var el = $("reciterStatus");
    if (el) el.textContent = text || "";
  }

  /* ---------- العرض ---------- */
  var DL_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7 10l5 5 5-5"/><path d="M4 19h16"/></svg>';
  var CHECK_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12.5l5 5L20 6.5"/></svg>';
  var STAR_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z"/></svg>';

  function renderSelected() {
    var box = $("reciterSelected");
    if (!box) return;
    var r = selected.reciter, m = selected.moshaf;
    var meta = dlMeta(m.id);
    var dlText = meta && meta.complete ? (surahsOf(m).length >= 114 ? "✓ محمّل كاملًا" : "✓ السور المتاحة محمّلة")
      : meta && meta.done && meta.done.length
        ? "محمّل " + arNum(meta.done.length) + " من " + arNum(surahsOf(m).length) + " سورة"
        : "";
    box.textContent = "";
    var label = document.createElement("p");
    label.className = "rl-sel-label"; label.textContent = "القارئ المختار للاستماع";
    var h = document.createElement("h3");
    h.textContent = "الشيخ " + r.name;
    var metaP = document.createElement("p");
    metaP.className = "rl-sel-meta";
    metaP.textContent = m.name + " · " + arNum(surahsOf(m).length) + " سورة" + (dlText ? " · " + dlText : "");
    var actions = document.createElement("div");
    actions.className = "rl-sel-actions";
    if ((r.moshaf || []).length > 1) {
      var sel = document.createElement("select");
      sel.setAttribute("aria-label", "اختر الرواية أو المصحف");
      r.moshaf.forEach(function (mm) {
        var o = document.createElement("option");
        o.value = String(mm.id);
        o.textContent = mm.name + " (" + arNum(surahsOf(mm).length) + " سورة)";
        sel.appendChild(o);
      });
      sel.value = String(m.id);
      sel.addEventListener("change", function () {
        selected.moshaf = chooseMoshaf(r, Number(sel.value));
        persistSelection(); renderAll();
      });
      actions.appendChild(sel);
    }
    var favBtn = document.createElement("button");
    favBtn.type = "button"; favBtn.className = "rl-btn ghost";
    favBtn.textContent = favs.indexOf(r.id) !== -1 ? "⭐ في المفضلة" : "☆ أضف للمفضلة";
    favBtn.addEventListener("click", function () { toggleFav(r.id); });
    var dlBtn = document.createElement("button");
    dlBtn.type = "button"; dlBtn.className = "rl-btn gold";
    dlBtn.innerHTML = DL_ICON + "<span>" +
      (meta && meta.complete ? "محمّل ✓ إدارة التحميل"
        : surahsOf(m).length >= 114 ? "تحميل المصحف كاملًا"
        : "تحميل السور المتاحة (" + arNum(surahsOf(m).length) + " من ١١٤)") + "</span>";
    dlBtn.addEventListener("click", function () { openDownloadPanel(r, m); });
    actions.appendChild(favBtn); actions.appendChild(dlBtn);
    box.appendChild(label); box.appendChild(h); box.appendChild(metaP);
    box.appendChild(actions);
    document.querySelectorAll(".lux-reciter").forEach(function (node) {
      node.textContent = "بصوت الشيخ " + r.name;
    });
    var fullBtn = $("playFullSurahBtn");
    if (fullBtn) fullBtn.textContent = "🎧 استمع للسورة كاملة بصوت الشيخ " + r.name;
  }
  function nameMatches(name, q) {
    if (!q) return true;
    var n = norm(name), flat = n.replace(/\s+/g, "");
    var qq = q.replace(/^الشيخ\s+/, "");
    if (n.indexOf(qq) !== -1 || flat.indexOf(qq.replace(/\s+/g, "")) !== -1)
      return true;
    return qq.split(" ").every(function (w) {
      return !w || n.indexOf(w) !== -1 || flat.indexOf(w) !== -1;
    });
  }
  function visibleReciters() {
    var q = norm(query);
    return reciters.filter(function (r) {
      if (!nameMatches(r.name, q)) return false;
      if (filter === "fav") return favs.indexOf(r.id) !== -1;
      if (filter === "complete")
        return (r.moshaf || []).some(function (m) { return surahsOf(m).length >= 114; });
      if (filter === "downloaded") return !!reciterDlState(r);
      return true;
    });
  }
  /* قائمة القراء تحت قائمة السور بعيدًا عن الشاشة: لا نبني ٢٤٦ صفًا
     في لحظة دخول خانة القرآن، بل عند قربها من الشاشة أو في وقت
     خمول بعدها، فالدخول فوري والقائمة جاهزة قبل ما توصلها. */
  var listWanted = false, listIdleTimer = null;
  function wantList() {
    if (listWanted) return;
    listWanted = true;
    renderList();
  }
  function scheduleListIdle() {
    if (listWanted || listIdleTimer) return;
    var run = function () { listIdleTimer = null; wantList(); };
    if (window.requestIdleCallback)
      listIdleTimer = requestIdleCallback(run, { timeout: 1500 });
    else listIdleTimer = setTimeout(run, 900);
  }
  function renderList() {
    var list = $("reciterList");
    if (!list) return;
    if (!listWanted) {
      var qv = $("view-quran");
      if (qv && qv.classList.contains("show")) scheduleListIdle();
      return;
    }
    var rows = visibleReciters();
    var frag = document.createDocumentFragment();
    rows.forEach(function (r) {
      var m = chooseMoshaf(r, r.id === selected.reciter.id ? selected.moshaf.id : null);
      var state = reciterDlState(r);
      var row = document.createElement("div");
      var rank = rankOf(r);
      row.className = "reciter-row" + (rank <= 50 ? " top" : "") +
        (r.id === selected.reciter.id ? " selected" : "");
      var rankBadge = document.createElement("span");
      rankBadge.className = "reciter-rank";
      rankBadge.textContent = arNum(rank);
      rankBadge.setAttribute("aria-label", "ترتيبه " + arNum(rank) + " بالأشهر");
      row.appendChild(rankBadge);
      var main = document.createElement("button");
      main.type = "button"; main.className = "reciter-main";
      main.setAttribute("aria-label", "اختيار الشيخ " + r.name + " قارئًا للاستماع");
      var b = document.createElement("b"); b.textContent = r.name;
      var small = document.createElement("small");
      small.textContent = m.name + " · " + arNum(surahsOf(m).length) + " سورة" +
        ((r.moshaf || []).length > 1 ? " · " + arNum(r.moshaf.length) + " مصاحف وروايات" : "") +
        (state === "done" ? " · ✓ محمّل على فونك" : state === "partial" ? " · تحميل جزئي" : "");
      main.appendChild(b); main.appendChild(small);
      main.addEventListener("click", function () { select(r, m); });
      var fav = document.createElement("button");
      fav.type = "button";
      fav.className = "reciter-icon-btn reciter-fav" + (favs.indexOf(r.id) !== -1 ? " on" : "");
      fav.setAttribute("aria-label", (favs.indexOf(r.id) !== -1 ? "إزالة " : "إضافة ") + r.name + " من المفضلة");
      fav.innerHTML = STAR_ICON;
      fav.addEventListener("click", function () { toggleFav(r.id); });
      var dlBtn = document.createElement("button");
      dlBtn.type = "button";
      dlBtn.className = "reciter-icon-btn reciter-dl" + (state ? " " + state : "");
      var fullMoshaf = surahsOf(m).length >= 114;
      dlBtn.setAttribute("aria-label", state === "done"
        ? "تلاوة " + r.name + " محمّلة على فونك — إدارة التحميل"
        : fullMoshaf ? "تحميل المصحف كاملًا بصوت " + r.name + " على الفون"
        : "تحميل السور المتاحة بصوت " + r.name + " (" + arNum(surahsOf(m).length) + " من ١١٤) على الفون");
      dlBtn.title = state === "done" ? "محمّل على فونك"
        : fullMoshaf ? "تحميل المصحف كاملًا بصوت هذا القارئ"
        : "تحميل السور المتاحة بصوت هذا القارئ (" + arNum(surahsOf(m).length) + " من ١١٤)";
      dlBtn.innerHTML = state === "done" ? CHECK_ICON : DL_ICON;
      dlBtn.addEventListener("click", function () { openDownloadPanel(r, m); });
      row.appendChild(main); row.appendChild(fav); row.appendChild(dlBtn);
      frag.appendChild(row);
    });
    list.textContent = "";
    if (!rows.length) {
      var empty = document.createElement("p");
      empty.className = "fav-empty";
      empty.textContent = filter === "fav"
        ? "لا قراء في المفضلة بعد — دوس ☆ جنب أي قارئ لإضافته."
        : filter === "downloaded"
          ? "لا مصاحف محمّلة بعد — دوس علامة التحميل جنب أي قارئ."
          : "لا قارئ مطابق، جرّب اسمًا آخر.";
      list.appendChild(empty);
      return;
    }
    list.appendChild(frag);
  }
  var selectSig = "";
  function syncLibrarySelect() {
    var sel = $("libraryReciterSelect");
    if (!sel) return;
    var sig = reciters.length + ":" + reciters.slice(0, 60).map(function (r) {
      return r.id; }).join(",");
    if (sig !== selectSig) {
      selectSig = sig;
      var frag = document.createDocumentFragment();
      reciters.forEach(function (r, i) {
        var o = document.createElement("option");
        o.value = String(r.id);
        o.textContent = arNum(i + 1) + ". الشيخ " + r.name;
        frag.appendChild(o);
      });
      sel.textContent = "";
      sel.appendChild(frag);
    }
    sel.value = String(selected.reciter.id);
  }
  function renderDownloadSummary() {
    var box = $("downloadedSummary");
    if (!box) return;
    box.className = "dl-summary";
    box.textContent = "";
    var h = document.createElement("h3");
    h.textContent = "المصاحف المحمّلة على فونك";
    box.appendChild(h);
    var entries = Object.keys(downloads).map(function (k) { return downloads[k]; })
      .filter(function (meta) { return meta && meta.done && meta.done.length; });
    if (!entries.length) {
      var empty = document.createElement("p");
      empty.className = "dl-empty";
      empty.textContent = "لا مصاحف محمّلة بعد.";
      box.appendChild(empty);
      return;
    }
    entries.forEach(function (meta) {
      var total = (meta.surahs || []).length;
      var row = document.createElement("div"); row.className = "dl-row";
      var main = document.createElement("div"); main.className = "dl-row-main";
      var b = document.createElement("b"); b.textContent = "الشيخ " + meta.name;
      var small = document.createElement("small");
      small.textContent = (meta.moshafName || "") + " · " +
        (meta.complete ? "✓ محمّل كاملًا ويعمل دون نت"
          : "محمّل " + arNum(meta.done.length) + " من " + arNum(total) + " سورة");
      main.appendChild(b); main.appendChild(small);
      var manage = document.createElement("button");
      manage.type = "button"; manage.className = "rl-btn soft";
      manage.textContent = "إدارة التحميل";
      manage.setAttribute("aria-label", "إدارة تحميل مصحف الشيخ " + meta.name);
      manage.addEventListener("click", function () {
        var reciter = reciters.filter(function (r) { return r.id === meta.reciterId; })[0];
        var moshaf = reciter && (reciter.moshaf || []).filter(function (m) {
          return m.id === meta.moshafId; })[0];
        if (reciter && moshaf) openDownloadPanel(reciter, moshaf);
        else load();
      });
      row.appendChild(main); row.appendChild(manage);
      box.appendChild(row);
    });
  }
  function renderAll() {
    renderSelected(); renderList(); syncLibrarySelect(); renderDownloadSummary();
    if (renderQuickResultsRef) renderQuickResultsRef();
    syncAyahReciter();
  }
  function select(reciter, moshaf) {
    selected = { reciter: reciter, moshaf: moshaf || chooseMoshaf(reciter) };
    persistSelection(); renderAll();
    setStatus("القارئ الآن: الشيخ " + reciter.name + " — " + selected.moshaf.name + ". اختر سورة من المصحف فوق للاستماع.");
    if (typeof toast === "function") toast("القارئ الآن: الشيخ " + reciter.name);
  }
  function toggleFav(id) {
    var i = favs.indexOf(id);
    if (i === -1) favs.push(id); else favs.splice(i, 1);
    save(FAV_KEY, favs); renderAll();
  }

  /* ---------- تشغيل سورة كاملة (محمّلة أو بث) ---------- */
  function playSurah(n) {
    return load().then(function () {
      var r = selected.reciter, m = selected.moshaf;
      if (surahsOf(m).indexOf(n) === -1) {
        var msg = "سورة " + arNum(n) + " غير متاحة في مصحف الشيخ " + r.name +
          " (" + m.name + ")، جرّب قارئًا بمصحف كامل.";
        setStatus(msg);
        if (typeof toast === "function") toast(msg);
        return false;
      }
      var key = "library:" + m.id + ":" + n;
      if (window.AzkarAudio && AzkarAudio.currentKey() === key) {
        AzkarAudio.playQueue([], key, null, r.name);
        return true;
      }
      var url = surahUrl(m, n);
      function start(src, offline) {
        if (lastBlobUrl && src !== lastBlobUrl) {
          try { URL.revokeObjectURL(lastBlobUrl); } catch (e) {}
          lastBlobUrl = null;
        }
        if (offline) lastBlobUrl = src;
        var surahName = (window.SURAHS && SURAHS[n - 1]) ? SURAHS[n - 1].name : arNum(n);
        setStatus((offline ? "تشغيل من النسخة المحمّلة على فونك دون نت: " : "تشغيل بالبث: ") +
          "سورة " + surahName + " بصوت الشيخ " + r.name + ".");
        return AzkarAudio.playQueue([src], key, null, r.name);
      }
      if (!window.caches) {
        if (!navigator.onLine) {
          if (typeof toast === "function") toast("التلاوة تحتاج إنترنت، أو حمّل مصحف القارئ من صفحة القرآن");
          return false;
        }
        return start(url, false);
      }
      return caches.open(CACHE_NAME).then(function (cache) {
        return cache.match(url);
      }).then(function (hit) {
        if (hit) return hit.blob().then(function (blob) {
          return start(URL.createObjectURL(blob), true);
        });
        if (!navigator.onLine) {
          var msg = "هذه السورة غير محمّلة على فونك، والتلاوة بالبث تحتاج إنترنت. حمّل مصحف الشيخ " +
            r.name + " من علامة التحميل جنب اسمه.";
          setStatus(msg);
          if (typeof toast === "function") toast(msg);
          return false;
        }
        return start(url, false);
      }).catch(function () {
        return navigator.onLine ? start(url, false) : false;
      });
    });
  }

  /* ---------- تحميل مصحف قارئ على الفون ---------- */
  function estimateSize(moshaf, missing) {
    var sizes = {}, idx = 0, failed = 0;
    function worker() {
      if (idx >= missing.length) return Promise.resolve();
      var n = missing[idx++];
      return fetch(surahUrl(moshaf, n), { method: "HEAD" }).then(function (res) {
        var len = Number(res.headers.get("content-length")) || 0;
        if (res.ok && len) sizes[n] = len; else failed++;
      }).catch(function () { failed++; }).then(worker);
    }
    var workers = [];
    for (var i = 0; i < 6; i++) workers.push(worker());
    return Promise.all(workers).then(function () {
      var known = Object.keys(sizes).map(function (k) { return sizes[k]; });
      var sum = known.reduce(function (a, b) { return a + b; }, 0);
      var avg = known.length ? sum / known.length : 0;
      return { bytes: Math.round(sum + avg * failed), exact: failed === 0, sizes: sizes };
    });
  }
  function storageFree() {
    if (!navigator.storage || !navigator.storage.estimate) return Promise.resolve(null);
    return navigator.storage.estimate().then(function (est) {
      if (!est || !est.quota) return null;
      return { quota: est.quota, usage: est.usage || 0,
               free: Math.max(0, est.quota - (est.usage || 0)) };
    }).catch(function () { return null; });
  }
  function openDownloadPanel(reciter, moshaf) {
    load().then(function () {
      select(reciter, moshaf);
      panelTarget = { reciter: reciter, moshaf: moshaf, estimate: null };
      renderDownloadPanel("جارٍ حساب حجم التحميل قبل ما تبدأ…");
      var box = $("reciterDownload");
      if (box) box.scrollIntoView({ behavior: "smooth", block: "center" });
      else {
        var dlSection = $("quranDownload");
        if (dlSection) dlSection.scrollIntoView({ behavior: "smooth", block: "start" });
      }
      var meta = dlMeta(moshaf.id);
      var done = (meta && meta.done) || [];
      var missing = surahsOf(moshaf).filter(function (n) { return done.indexOf(n) === -1; });
      if (!missing.length) { renderDownloadPanel(""); return; }
      if (!navigator.onLine) {
        renderDownloadPanel("أنت دون اتصال الآن.");
        return;
      }
      Promise.all([estimateSize(moshaf, missing), storageFree()]).then(function (res) {
        if (!panelTarget || panelTarget.moshaf.id !== moshaf.id) return;
        panelTarget.estimate = res[0];
        panelTarget.storage = res[1];
        renderDownloadPanel("");
      });
    });
  }
  function renderDownloadPanel(note) {
    var box = $("reciterDownload");
    if (!box || !panelTarget) return;
    var r = panelTarget.reciter, m = panelTarget.moshaf;
    var surahs = surahsOf(m);
    var meta = dlMeta(m.id);
    var done = (meta && meta.done) || [];
    var complete = meta && meta.complete && done.length >= surahs.length;
    var running = dl.running && dl.moshafId === m.id;
    var pct = running && dl.totalCount
      ? Math.min(100, Math.round((dl.doneCount / dl.totalCount) * 100))
      : surahs.length ? Math.round((done.length / surahs.length) * 100) : 0;
    box.hidden = false;
    box.textContent = "";
    var h = document.createElement("h3");
    h.textContent = complete
      ? (surahs.length >= 114 ? "✓ مصحف الشيخ " + r.name + " محمّل كاملًا"
                               : "✓ السور المتاحة بصوت الشيخ " + r.name + " محمّلة")
      : surahs.length >= 114 ? "⬇ تحميل مصحف الشيخ " + r.name + " كاملًا"
      : "⬇ تحميل السور المتاحة بصوت الشيخ " + r.name + " (" + arNum(surahs.length) + " من ١١٤)";
    var p = document.createElement("p");
    var sizeText = panelTarget.estimate
      ? "حجم ما تبقى للتحميل: " + fmtMB(panelTarget.estimate.bytes) +
        (panelTarget.estimate.exact ? " (محسوب من أحجام الملفات نفسها)" : " (تقدير من أحجام الملفات المتاحة)") + ". "
      : "";
    var freeText = panelTarget.storage
      ? "المساحة المتاحة لتخزين المتصفح/التطبيق على فونك: " + fmtMB(panelTarget.storage.free) + ". "
      : "";
    p.textContent = m.name + " · " + arNum(surahs.length) + " سورة" +
      (surahs.length < 114 ? " (المتاح من هذا المصحف " +
        arNum(surahs.length) + " من ١١٤ سورة فقط)" : " كاملة") + ". " +
      sizeText + freeText +
      (complete
        ? (surahs.length >= 114
            ? "المصحف محمّل كاملًا ✅"
            : "كل السور محمّلة ✅")
        : "تقدر توقف التحميل وتكمله بعدين.");
    var warn = document.createElement("p");
    warn.className = "rl-warn";
    warn.textContent = complete ? "" :
      "المصاحف الصوتية كبيرة: ابدأ على واي فاي وتأكد من المساحة.";
    var bar = document.createElement("div");
    bar.className = "rl-progress";
    var fill = document.createElement("i");
    fill.style.transform = "scaleX(" + (pct / 100) + ")";
    bar.appendChild(fill);
    var prog = document.createElement("p");
    prog.textContent = running
      ? (dl.paused ? "متوقف مؤقتًا — " : "جارٍ التحميل — ") +
        arNum(dl.doneCount) + " من " + arNum(dl.totalCount) + " سورة (" + arNum(pct) + "٪)" +
        (dl.bytesDone ? " · نزل " + fmtMB(dl.bytesDone) : "") +
        ". سيب الصفحة مفتوحة أثناء التحميل."
      : complete ? "اكتمل تحميل المتاح وتم التحقق: " + arNum(done.length) + " من " + arNum(surahs.length) + " سورة على فونك."
      : done.length ? "محمّل حتى الآن: " + arNum(done.length) + " من " + arNum(surahs.length) +
          " سورة (" + arNum(pct) + "٪) — دوس استكمال لإكمال الباقي."
      : note || "لسه ما بدأش التحميل.";
    var actions = document.createElement("div");
    actions.className = "rl-dl-actions";
    function addBtn(text, cls, fn, disabled) {
      var b = document.createElement("button");
      b.type = "button"; b.className = "rl-btn " + cls; b.textContent = text;
      b.disabled = !!disabled;
      b.addEventListener("click", fn);
      actions.appendChild(b);
      return b;
    }
    if (running && !dl.paused)
      addBtn("⏸ إيقاف مؤقت", "soft", pauseDownload);
    else if (!complete)
      addBtn(done.length || (meta && meta.started) ? "▶ استكمال التحميل" : "⬇ ابدأ التحميل", "gold",
        function () { startDownload(r, m); },
        !navigator.onLine || !window.caches);
    if (done.length || complete)
      addBtn("🗑 حذف التحميل من الفون", "danger", function (ev) {
        var b = ev.currentTarget;
        if (b.dataset.armed !== "1") {
          b.dataset.armed = "1";
          b.textContent = "اضغط تاني لتأكيد الحذف";
          return;
        }
        deleteDownload(r, m);
      }, running);
    addBtn("إغلاق", "soft", function () { box.hidden = true; panelTarget = null; });
    box.appendChild(h); box.appendChild(p);
    if (warn.textContent) box.appendChild(warn);
    box.appendChild(bar); box.appendChild(prog); box.appendChild(actions);
    if (!window.caches) {
      var noCache = document.createElement("p");
      noCache.className = "rl-warn";
      noCache.textContent = "التحميل غير متاح هنا.";
      box.appendChild(noCache);
    }
  }
  function saveMeta(moshaf, reciter, patch) {
    var meta = dlMeta(moshaf.id) || {
      reciterId: reciter.id, moshafId: moshaf.id, name: reciter.name,
      moshafName: moshaf.name, server: moshaf.server,
      surahs: surahsOf(moshaf), done: [], bytesDone: 0, complete: false
    };
    Object.keys(patch || {}).forEach(function (k) { meta[k] = patch[k]; });
    meta.updatedAt = Date.now();
    downloads[String(moshaf.id)] = meta;
    save(DL_KEY, downloads);
    return meta;
  }
  function startDownload(reciter, moshaf) {
    if (dl.running) return;
    if (!window.caches) { renderDownloadPanel(""); return; }
    if (!navigator.onLine) {
      renderDownloadPanel("أنت دون اتصال، فلا يمكن بدء التحميل الآن.");
      return;
    }
    if (navigator.storage && navigator.storage.persist)
      navigator.storage.persist().catch(function () {});
    var surahs = surahsOf(moshaf);
    dl = { running: true, paused: false, abort: new AbortController(),
           moshafId: moshaf.id, totalBytes: panelTarget && panelTarget.estimate
             ? panelTarget.estimate.bytes : 0,
           bytesDone: 0, doneCount: 0, totalCount: surahs.length };
    var meta = saveMeta(moshaf, reciter, { started: true });
    var doneSet = {};
    (meta.done || []).forEach(function (n) { doneSet[n] = true; });
    dl.doneCount = Object.keys(doneSet).length;
    renderDownloadPanel("");
    var queue = surahs.filter(function (n) { return !doneSet[n]; });
    var idx = 0, lastPaint = 0;
    function paint() {
      var now = Date.now();
      if (now - lastPaint < 400) return;
      lastPaint = now;
      if (panelTarget && panelTarget.moshaf.id === moshaf.id) renderDownloadPanel("");
      renderList();
    }
    function worker() {
      if (dl.paused || idx >= queue.length) return Promise.resolve();
      var n = queue[idx++];
      var url = surahUrl(moshaf, n);
      return caches.open(CACHE_NAME).then(function (cache) {
        return cache.match(url).then(function (hit) {
          if (hit) {
            doneSet[n] = true; dl.doneCount++;
            saveMeta(moshaf, reciter, { done: Object.keys(doneSet).map(Number) });
            paint();
            return null;
          }
          return fetch(url, { signal: dl.abort.signal }).then(function (res) {
            if (!res.ok) throw new Error("HTTP " + res.status);
            if (!res.body || !res.body.getReader) return res.blob();
            var reader = res.body.getReader(), chunks = [];
            function read() {
              return reader.read().then(function (part) {
                if (part.done) return new Blob(chunks, { type: "audio/mpeg" });
                chunks.push(part.value);
                dl.bytesDone += part.value.length;
                paint();
                return read();
              });
            }
            return read();
          }).then(function (blob) {
            if (!blob || !blob.size) throw new Error("empty");
            return cache.put(url, new Response(blob, {
              headers: { "Content-Type": "audio/mpeg",
                         "Content-Length": String(blob.size) }
            }));
          }).then(function () {
            doneSet[n] = true; dl.doneCount++;
            saveMeta(moshaf, reciter, {
              done: Object.keys(doneSet).map(Number),
              bytesDone: (dlMeta(moshaf.id).bytesDone || 0) + 0
            });
            paint();
          });
        });
      }).catch(function (err) {
        if (err && err.name === "AbortError") return;
        dl.failed = (dl.failed || 0) + 1;
      }).then(worker);
    }
    var workers = [];
    for (var i = 0; i < 3; i++) workers.push(worker());
    Promise.all(workers).then(function () {
      var wasPaused = dl.paused;
      dl.running = false;
      return verifyDownloads().then(function () {
        var after = dlMeta(moshaf.id);
        renderAll();
        if (panelTarget && panelTarget.moshaf.id === moshaf.id)
          renderDownloadPanel(wasPaused
            ? "توقف التحميل مؤقتًا."
            : after && after.complete
              ? ""
              : "توقف التحميل قبل الاكتمال" + (dl.failed ? " وتعثرت " + arNum(dl.failed) + " سورة" : "") +
                "، وما اكتمل محفوظ. دوس استكمال عند ثبات الاتصال.");
        if (after && after.complete && typeof toast === "function")
          toast("✓ اكتمل تحميل تلاوة الشيخ " + reciter.name + " على فونك");
      });
    });
  }
  function pauseDownload() {
    if (!dl.running) return;
    dl.paused = true;
    if (dl.abort) dl.abort.abort();
    renderDownloadPanel("جارٍ الإيقاف المؤقت…");
  }
  function deleteDownload(reciter, moshaf) {
    var surahs = surahsOf(moshaf);
    var done = window.caches
      ? caches.open(CACHE_NAME).then(function (cache) {
          return Promise.all(surahs.map(function (n) {
            return cache.delete(surahUrl(moshaf, n));
          }));
        })
      : Promise.resolve();
    done.then(function () {
      delete downloads[String(moshaf.id)];
      save(DL_KEY, downloads);
      renderAll();
      renderDownloadPanel("اتحذف تحميل مصحف الشيخ " + reciter.name + " من فونك، والاستماع بالبث شغال عادي.");
      if (typeof toast === "function") toast("اتحذف التحميل من فونك");
    }).catch(function () {
      renderDownloadPanel("تعذر حذف التحميل الآن، حاول مرة أخرى.");
    });
  }

  /* ---------- الربط ---------- */
  function wire() {
    favs = parse(FAV_KEY, []);
    downloads = parse(DL_KEY, {});
    restoreSelection();
    renderAll();
    var search = $("reciterSearch"), quick = $("reciterQuickSearch"), raf = 0;
    function renderQuickResults() {
      var box = $("reciterQuickResults");
      if (!box) return;
      box.textContent = "";
      var q = norm(query);
      if (!q) return;
      var hits = reciters.filter(function (r) {
        return nameMatches(r.name, q);
      }).slice(0, 8);
      if (!hits.length) {
        var empty = document.createElement("p");
        empty.className = "rl-quick-empty";
        empty.textContent = "لا قارئ بهذا الاسم، جرّب كلمة من اسمه مثل: السديس أو عبد الباسط.";
        box.appendChild(empty);
        return;
      }
      hits.forEach(function (r) {
        var b = document.createElement("button");
        b.type = "button"; b.className = "rl-quick-item";
        b.setAttribute("role", "option");
        var badge = document.createElement("span");
        badge.className = "reciter-rank"; badge.textContent = arNum(rankOf(r));
        var label = document.createElement("span");
        label.textContent = "الشيخ " + r.name;
        var hint = document.createElement("small");
        hint.textContent = "دوس للاختيار";
        b.appendChild(badge); b.appendChild(label); b.appendChild(hint);
        b.addEventListener("click", function () {
          select(r, chooseMoshaf(r));
          query = "";
          if (search) search.value = "";
          if (quick) quick.value = "";
          renderList(); renderQuickResults();
        });
        box.appendChild(b);
      });
    }
    renderQuickResultsRef = renderQuickResults;
    var libPanel = $("reciterLibrary");
    if (libPanel && window.IntersectionObserver) {
      new IntersectionObserver(function (entries) {
        var qv = $("view-quran");
        if (qv && qv.classList.contains("show") &&
            entries.some(function (e) { return e.isIntersecting; })) wantList();
      }, { rootMargin: "700px 0px" }).observe(libPanel);
    } else listWanted = true;
    function onSearchInput(source) {
      listWanted = true;
      if (raf) return;
      raf = requestAnimationFrame(function () {
        raf = 0; query = source.value;
        if (search && source !== search) search.value = source.value;
        if (quick && source !== quick) quick.value = source.value;
        load(); renderList(); renderQuickResults();
      });
    }
    if (search) search.addEventListener("input", function () {
      onSearchInput(search);
    }, { passive: true });
    if (quick) quick.addEventListener("input", function () {
      onSearchInput(quick);
    }, { passive: true });
    document.querySelectorAll("[data-rl-filter]").forEach(function (chip) {
      chip.addEventListener("click", function () {
        listWanted = true;
        filter = chip.getAttribute("data-rl-filter");
        document.querySelectorAll("[data-rl-filter]").forEach(function (c) {
          c.classList.toggle("active", c === chip);
        });
        renderList();
      });
    });
    var libSel = $("libraryReciterSelect");
    if (libSel) {
      libSel.addEventListener("focus", function () { load(); });
      libSel.addEventListener("change", function () {
        var id = Number(libSel.value);
        var reciter = reciters.filter(function (r) { return r.id === id; })[0];
        if (reciter) select(reciter, chooseMoshaf(reciter));
        else load();
      });
    }
    var dlSelected = $("downloadSelectedBtn");
    if (dlSelected) dlSelected.addEventListener("click", function () {
      load().then(function () { openDownloadPanel(selected.reciter, selected.moshaf); });
    });
    var fullBtn = $("playFullSurahBtn");
    if (fullBtn) fullBtn.addEventListener("click", function () {
      var n = window.Quran && Quran.current ? Quran.current() : null;
      if (n) playSurah(n);
    });
    var prevHooks = window.PageHooks;
    window.PageHooks = { apply: function (screen, mode) {
      if (prevHooks && prevHooks.apply) prevHooks.apply(screen, mode);
      if (screen && (screen.key === "quran" || screen.view === "quran")) load();
    } };
  }
  if (document.readyState === "loading")
    document.addEventListener("DOMContentLoaded", wire);
  else wire();

  return {
    load: load,
    playSurah: playSurah,
    selectByAyahId: selectByAyahId,
    selectedName: function () { return selected.reciter.name; },
    selected: function () { return selected; },
    count: function () { return reciters.length; }
  };
})();
