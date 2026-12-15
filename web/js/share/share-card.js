// بطاقة مشاركة آية/حديث كصورة: canvas ‏1080×1080 بخلفيات الثيمات الخمسة نفسها.
// تشبيه بسيط: «بطاقة معايدة» نرسمها على ورقة مربعة؛ النص يُلفّ ويُصغَّر حتى يتسع.
// آخر آية من azkar_quran_pos + كاش السورة azkar_surah_<رقم>، وآخر حديث من
// azkar_hadith_last (النص إن وُجد في المفضلة أو حديث اليوم المعروض، وإلا يُكتب يدويًا:
// لا نخترع نص آية أو حديث أبدًا).
(function (root) {
  "use strict";

  var DRAFT_KEY = "azkar_share_card_draft_v1";
  var SIZE = 1080;

  var STRINGS = {
    title: "🖼️ بطاقة آية أو حديث للمشاركة",
    choose: "اختر النص",
    lastAyah: "آخر آية قرأتها",
    lastHadith: "آخر حديث محفوظ",
    manual: "نص أكتبه بنفسي",
    cardTitle: "عنوان البطاقة",
    cardText: "النص",
    cardSource: "المصدر (سورة ورقم الآية، أو كتاب الحديث ورقمه)",
    theme: "خلفية البطاقة",
    preview: "معاينة",
    download: "⬇️ تنزيل الصورة",
    share: "مشاركة الصورة",
    footer: "رفيق المؤمن",
    defaultTitle: "من القرآن والسنة",
    noText: "اكتب النص أولًا أو اختر آخر آية/حديث محفوظ",
    noSavedAyah: "لا توجد آية محفوظة بعد؛ افتح سورة في المصحف أولًا أو اكتب النص بنفسك",
    ayahNotCached: "موضعك محفوظ لكن نص السورة غير محفوظ على الجهاز؛ افتح السورة مرة واحدة أو اكتب الآية بنفسك",
    noSavedHadith: "لا يوجد حديث محفوظ بعد؛ افتح حديثًا في قسم الأحاديث أولًا أو اكتب النص بنفسك",
    hadithTextMissing: "موضع الحديث محفوظ لكن نصه غير محفوظ على الجهاز؛ افتحه في قسم الأحاديث أو الصق نصه هنا",
    downloaded: "نُزّلت صورة البطاقة 🌿",
    shareFallback: "المشاركة المباشرة غير مدعومة هنا، فنُزّلت الصورة بدلًا من ذلك",
    drawFailed: "تعذر إنشاء الصورة على هذا الجهاز",
    note: "تُصنع الصورة على جهازك ولا تُرفع لأي خادم. تأكد من النص والمصدر قبل المشاركة."
  };

  // ألوان الثيمات الخمسة من css/themes.css (نفس الدرجات حتى تطابق مظهر البرنامج)
  var THEMES = [
    { id: "glass-green", name: "الزجاجية الخضراء", bg: ["#0d6a5e", "#134e4a", "#0b2e2a"],
      text: "#f2fff9", muted: "#cdeee0", accent: "#2dd4a8", frame: "rgba(255,255,255,.45)" },
    { id: "sand-gold", name: "الرملية الذهبية", bg: ["#faf3e3", "#f3e2c2", "#e8cf9a"],
      text: "#4a3419", muted: "#6e5636", accent: "#855a16", frame: "rgba(133,90,22,.55)" },
    { id: "ramadan-night", name: "ليلة رمضان", bg: ["#0b1026", "#1b2450", "#232c5c"],
      text: "#eef1ff", muted: "#aeb9e8", accent: "#f59e0b", frame: "rgba(245,158,11,.55)" },
    { id: "mint-clean", name: "النعناعية النظيفة", bg: ["#ecfdf5", "#d1fae5", "#a7e8c8"],
      text: "#064e3b", muted: "#2f5f4f", accent: "#065f46", frame: "rgba(6,95,70,.45)" },
    { id: "apple-sky-blue", name: "أزرق آبل السماوي", bg: ["#f2f9ff", "#d9eefe", "#bfe3fb"],
      text: "#0b3556", muted: "#3d647f", accent: "#0a6ebd", frame: "rgba(10,110,189,.5)" }
  ];
  function themeById(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i];
    // مسودة محفوظة بثيم لم يعد موجودًا تأخذ الثيم الأزرق الذي حلّ مكانه
    return id ? THEMES[THEMES.length - 1] : THEMES[0];
  }
  function currentThemeId() {
    try {
      if (root.Themes && root.Themes.current) return root.Themes.current;
      if (typeof document !== "undefined" && document.body) {
        return document.body.getAttribute("data-theme") || THEMES[0].id;
      }
    } catch (e) {}
    return THEMES[0].id;
  }

  // لفّ نصي نقي (measure يقيس العرض)، مع كسر الكلمة الطويلة جدًا حرفيًا عند الحاجة
  function wrapText(text, maxWidth, measure) {
    var words = String(text || "").replace(/\s+/g, " ").trim().split(" ").filter(Boolean);
    var lines = [], line = "";
    function pushLong(word) {
      var chunk = "";
      for (var i = 0; i < word.length; i++) {
        if (chunk && measure(chunk + word[i]) > maxWidth) { lines.push(chunk); chunk = word[i]; }
        else chunk += word[i];
      }
      return chunk;
    }
    words.forEach(function (w) {
      var candidate = line ? line + " " + w : w;
      if (measure(candidate) <= maxWidth) { line = candidate; return; }
      if (line) { lines.push(line); line = ""; }
      line = measure(w) <= maxWidth ? w : pushLong(w);
    });
    if (line) lines.push(line);
    return lines;
  }

  // تصغير الخط حتى يتسع النص داخل المنطقة؛ إن بقي أطول يُختصر آخره بعلامة
  // حذف واضحة (….) مع ضمان أن السطر الأخير نفسه لا يتجاوز العرض المتاح.
  // opts: {maxSize, minSize, lineFactor} — القيم الافتراضية للنص الرئيسي.
  function fitText(text, maxWidth, maxHeight, measureForSize, opts) {
    opts = opts || {};
    var maxSize = opts.maxSize || 74, minSize = opts.minSize || 26;
    var factor = opts.lineFactor || 1.72;
    var size = maxSize, lines = [], lineHeight = 0, measure = null;
    while (true) {
      measure = measureForSize(size);
      lines = wrapText(text, maxWidth, measure);
      lineHeight = Math.round(size * factor);
      if (lines.length * lineHeight <= maxHeight || size <= minSize) break;
      size = Math.max(minSize, size - 2);
    }
    var maxLines = Math.max(1, Math.floor(maxHeight / lineHeight));
    var truncated = false;
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      var last = lines[maxLines - 1];
      // نقصّ كلمة كلمة (ثم حرفًا حرفًا عند الحاجة) حتى يتسع السطر مع العلامة
      while (last && measure(last + " …") > maxWidth) {
        var cut = last.replace(/\s+\S+$/, "");
        last = cut === last ? last.slice(0, -1) : cut;
      }
      lines[maxLines - 1] = last ? last + " …" : "…";
      truncated = true;
    }
    return { size: size, lines: lines, lineHeight: lineHeight, truncated: truncated,
             height: lines.length * lineHeight };
  }

  // عنوان البطاقة: سطر واحد يُصغَّر من 52 حتى 28، ويُقصّ بعلامة إن بقي أعرض
  // من البطاقة (العنوان الطويل كان يخرج عن الإطار قبل ذلك).
  function fitTitle(title, maxWidth, measureForSize) {
    var size = 52, text = String(title || "").replace(/\s+/g, " ").trim();
    while (size > 28 && measureForSize(size)(text) > maxWidth) size -= 2;
    var measure = measureForSize(size), truncated = false;
    if (measure(text) > maxWidth) {
      while (text && measure(text + " …") > maxWidth) {
        var cut = text.replace(/\s+\S+$/, "");
        text = cut === text ? text.slice(0, -1) : cut;
      }
      text = text ? text + " …" : "…";
      truncated = true;
    }
    return { size: size, text: text, truncated: truncated };
  }

  function font(size, weight) {
    return (weight || 700) + " " + size + "px 'Segoe UI', Tahoma, Arial, sans-serif";
  }

  // الرسم على canvas جاهز (يُمرَّر من الواجهة، أو وهمي في الاختبار)
  function drawCard(canvas, item, themeId) {
    var theme = themeById(themeId);
    canvas.width = SIZE; canvas.height = SIZE;
    var ctx = canvas.getContext("2d");
    var grad = ctx.createLinearGradient(0, 0, SIZE, SIZE);
    grad.addColorStop(0, theme.bg[0]);
    grad.addColorStop(0.55, theme.bg[1]);
    grad.addColorStop(1, theme.bg[2]);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, SIZE, SIZE);

    // زخرفة هادئة: دوائر شفافة وإطار داخلي بلون الثيم
    ctx.fillStyle = "rgba(255,255,255,0.07)";
    [[150, 140, 210], [950, 200, 260], [880, 960, 230], [120, 930, 180]].forEach(function (c) {
      ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, Math.PI * 2); ctx.fill();
    });
    ctx.strokeStyle = theme.frame;
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, SIZE - 96, SIZE - 96);

    ctx.direction = "rtl";
    ctx.textAlign = "center";
    // مناطق آمنة داخل الإطار (48..1032): عنوان أعلى، نص وسط، مصدر، تذييل
    var titleFit = fitTitle("🌿 " + (item.title || STRINGS.defaultTitle), SIZE - 200,
      function (size) {
        return function (t) { ctx.font = font(size); return ctx.measureText(t).width; };
      });
    ctx.fillStyle = theme.accent;
    ctx.font = font(titleFit.size);
    ctx.fillText(titleFit.text, SIZE / 2, 185);
    ctx.fillRect(SIZE / 2 - 90, 220, 180, 4);

    var hasSource = !!(item.source && String(item.source).trim());
    // النص الرئيسي بين 255 و795 (أو 875 بلا مصدر): لا يلمس العنوان ولا المصدر
    var textTop = 255, textBottom = hasSource ? 795 : 875;
    var fit = fitText(item.text || "", SIZE - 220, textBottom - textTop, function (size) {
      return function (t) { ctx.font = font(size); return ctx.measureText(t).width; };
    });
    ctx.fillStyle = theme.text;
    ctx.font = font(fit.size);
    var blockTop = textTop + ((textBottom - textTop) - fit.height) / 2;
    var y = blockTop + fit.lineHeight / 2 + fit.size * 0.35;
    fit.lines.forEach(function (line) { ctx.fillText(line, SIZE / 2, y); y += fit.lineHeight; });

    var sourceTruncated = false;
    if (hasSource) {
      ctx.fillStyle = theme.muted;
      var srcFit = fitText("المصدر: " + item.source, SIZE - 240, 104, function (size) {
        return function (t) { ctx.font = font(size, 400); return ctx.measureText(t).width; };
      }, { maxSize: 42, minSize: 26, lineFactor: 1.45 });
      sourceTruncated = srcFit.truncated;
      ctx.font = font(srcFit.size, 400);
      var sy = 862 - srcFit.height / 2 + srcFit.lineHeight / 2 + srcFit.size * 0.35;
      srcFit.lines.forEach(function (line) { ctx.fillText(line, SIZE / 2, sy); sy += srcFit.lineHeight; });
    }
    ctx.fillStyle = theme.accent;
    ctx.font = font(38, 600);
    ctx.fillText("📿 " + STRINGS.footer, SIZE / 2, 975);
    return { canvas: canvas, theme: theme.id, truncated: fit.truncated || sourceTruncated || titleFit.truncated,
             lines: fit.lines.length, fontSize: fit.size };
  }

  // ---------- آخر آية / حديث محفوظ ----------
  function readJson(key) {
    try { return JSON.parse(root.localStorage.getItem(key) || "null"); } catch (e) { return null; }
  }
  function lastAyah() {
    var pos = readJson("azkar_quran_pos");
    if (!pos || !pos.surah || !pos.ayah) return { error: STRINGS.noSavedAyah };
    var meta = (root.SURAHS && root.SURAHS[pos.surah - 1]) || null;
    var source = "سورة " + (meta ? meta.name : pos.surah) + "، الآية " + pos.ayah;
    var cached = readJson("azkar_surah_" + pos.surah);
    var ayah = null;
    if (cached && cached.length) {
      for (var i = 0; i < cached.length; i++) if (cached[i].n === pos.ayah) ayah = cached[i];
    }
    if (!ayah || !ayah.text) return { error: STRINGS.ayahNotCached, source: source, title: "آية من القرآن الكريم" };
    return { text: ayah.text, source: source, title: "آية من القرآن الكريم" };
  }
  var HADITH_TITLES = { bukhari: "صحيح البخاري", muslim: "صحيح مسلم", abudawud: "سنن أبي داود",
    tirmidhi: "جامع الترمذي", nasai: "سنن النسائي", ibnmajah: "سنن ابن ماجه", malik: "موطأ مالك",
    riyad: "رياض الصالحين", nawawi: "الأربعون النووية", qudsi: "الأحاديث القدسية" };
  function lastHadith() {
    var last = readJson("azkar_hadith_last");
    if (!last || !last.source || last.number == null) return { error: STRINGS.noSavedHadith };
    var title = HADITH_TITLES[last.source] || last.source;
    var source = title + "، حديث رقم " + last.number;
    // النص إن كان الحديث في المفضلة (محفوظ حتى 400 حرف) — ننبّه إن بدا مقطوعًا
    var favs = readJson("azkar_hadith_favs") || [];
    if (!Array.isArray(favs)) favs = [];
    for (var i = 0; i < favs.length; i++) {
      if (favs[i] && favs[i].source === last.source && String(favs[i].number) === String(last.number) && favs[i].text) {
        return { text: favs[i].text, source: source, title: "حديث نبوي",
                 warning: favs[i].text.length >= 400 ? STRINGS.hadithTextMissing : null };
      }
    }
    return { error: STRINGS.hadithTextMissing, source: source, title: "حديث نبوي" };
  }

  // ---------- الواجهة ----------
  var els = {};
  function toast(msg) { if (root.AzkarApp && root.AzkarApp.toast) root.AzkarApp.toast(msg); }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  function currentItem() {
    return {
      title: els.titleInput.value.trim() || STRINGS.defaultTitle,
      text: els.textInput.value.trim(),
      source: els.sourceInput.value.trim()
    };
  }
  function saveDraft() {
    try {
      root.localStorage.setItem(DRAFT_KEY, JSON.stringify({
        item: currentItem(), theme: els.themeSelect.value, mode: els.modeSelect.value
      }));
    } catch (e) {}
  }
  function refreshPreview() {
    var item = currentItem();
    if (!item.text) { els.status.textContent = STRINGS.noText; return null; }
    try {
      var res = drawCard(els.canvas, item, els.themeSelect.value);
      els.status.textContent = res.truncated
        ? "النص طويل فاخُتصر آخره في الصورة؛ قصّره ليظهر كاملًا"
        : "";
      saveDraft();
      return els.canvas;
    } catch (e) {
      els.status.textContent = STRINGS.drawFailed;
      return null;
    }
  }
  function applyChoice(mode) {
    if (mode === "manual") { refreshPreview(); return; }
    var item = mode === "ayah" ? lastAyah() : lastHadith();
    if (item.title) els.titleInput.value = item.title;
    if (item.source) els.sourceInput.value = item.source;
    if (item.text) els.textInput.value = item.text;
    else if (mode !== "manual") els.textInput.value = "";
    els.status.textContent = item.error || item.warning || "";
    if (item.text) refreshPreview();
    saveDraft();
  }
  function downloadBlob(blob) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement("a");
    a.href = url; a.download = "rafiq-al-mumin-card.png";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    toast(STRINGS.downloaded);
  }
  function withBlob(cb) {
    var canvas = refreshPreview();
    if (!canvas) return;
    if (canvas.toBlob) canvas.toBlob(function (b) { if (b) cb(b); else toast(STRINGS.drawFailed); }, "image/png");
    else toast(STRINGS.drawFailed);
  }

  function build(container) {
    container.textContent = "";
    container.classList.add("sc-box");
    container.appendChild(el("h2", null, STRINGS.title));

    var draft = readJson(DRAFT_KEY) || {};
    if (!draft || typeof draft !== "object") draft = {};
    var draftItem = (draft.item && typeof draft.item === "object") ? draft.item : {};
    ["title", "text", "source"].forEach(function (k) {
      if (typeof draftItem[k] !== "string") draftItem[k] = "";
    });

    var modeLabel = el("label", null, STRINGS.choose);
    els.modeSelect = el("select");
    [["ayah", STRINGS.lastAyah], ["hadith", STRINGS.lastHadith], ["manual", STRINGS.manual]]
      .forEach(function (o) {
        var opt = el("option", null, o[1]); opt.value = o[0]; els.modeSelect.appendChild(opt);
      });
    els.modeSelect.value = ["ayah", "hadith", "manual"].indexOf(draft.mode) !== -1 ? draft.mode : "manual";
    modeLabel.appendChild(els.modeSelect);
    container.appendChild(modeLabel);

    var titleLabel = el("label", null, STRINGS.cardTitle);
    els.titleInput = el("input");
    els.titleInput.type = "text";
    els.titleInput.value = draftItem.title || STRINGS.defaultTitle;
    titleLabel.appendChild(els.titleInput);
    container.appendChild(titleLabel);

    var textLabel = el("label", null, STRINGS.cardText);
    els.textInput = el("textarea", "sc-text");
    els.textInput.rows = 4;
    els.textInput.value = draftItem.text || "";
    textLabel.appendChild(els.textInput);
    container.appendChild(textLabel);

    var sourceLabel = el("label", null, STRINGS.cardSource);
    els.sourceInput = el("input");
    els.sourceInput.type = "text";
    els.sourceInput.value = draftItem.source || "";
    sourceLabel.appendChild(els.sourceInput);
    container.appendChild(sourceLabel);

    var themeLabel = el("label", null, STRINGS.theme);
    els.themeSelect = el("select");
    THEMES.forEach(function (t) {
      var opt = el("option", null, t.name); opt.value = t.id; els.themeSelect.appendChild(opt);
    });
    els.themeSelect.value = themeById(draft.theme || currentThemeId()).id;
    themeLabel.appendChild(els.themeSelect);
    container.appendChild(themeLabel);

    els.canvas = el("canvas", "sc-preview");
    els.canvas.width = SIZE; els.canvas.height = SIZE;
    els.canvas.setAttribute("role", "img");
    els.canvas.setAttribute("aria-label", STRINGS.preview);
    container.appendChild(els.canvas);

    var row = el("div", "row");
    var previewBtn = el("button", null, STRINGS.preview); previewBtn.type = "button";
    previewBtn.addEventListener("click", refreshPreview);
    var downloadBtn = el("button", null, STRINGS.download); downloadBtn.type = "button";
    downloadBtn.addEventListener("click", function () { withBlob(downloadBlob); });
    var shareBtn = el("button", null, STRINGS.share); shareBtn.type = "button";
    shareBtn.addEventListener("click", function () {
      withBlob(function (blob) {
        var file = null;
        try { file = new File([blob], "rafiq-al-mumin-card.png", { type: "image/png" }); } catch (e) {}
        if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
          var item = currentItem();
          navigator.share({ files: [file], title: item.title,
            text: item.text + (item.source ? "\n\nالمصدر: " + item.source : "") })
            .catch(function (err) {
              if (err && err.name === "AbortError") return;
              downloadBlob(blob);
            });
        } else {
          toast(STRINGS.shareFallback);
          downloadBlob(blob);
        }
      });
    });
    row.appendChild(previewBtn); row.appendChild(downloadBtn); row.appendChild(shareBtn);
    container.appendChild(row);

    els.status = el("p", "muted small sc-status");
    els.status.setAttribute("role", "status");
    container.appendChild(els.status);
    container.appendChild(el("p", "muted small", STRINGS.note));

    els.modeSelect.addEventListener("change", function () { applyChoice(els.modeSelect.value); });
    [els.titleInput, els.textInput, els.sourceInput, els.themeSelect].forEach(function (input) {
      input.addEventListener("input", refreshPreview);
      input.addEventListener("change", refreshPreview);
    });

    if (els.modeSelect.value !== "manual" && !els.textInput.value) applyChoice(els.modeSelect.value);
    else refreshPreview();
  }

  function init(containerId) {
    var container = containerId ? document.getElementById(containerId) : null;
    if (container) build(container);
  }

  var api = {
    init: init, STRINGS: STRINGS, THEMES: THEMES, SIZE: SIZE,
    drawCard: drawCard, lastAyah: lastAyah, lastHadith: lastHadith,
    _wrapText: wrapText, _fitText: fitText, _fitTitle: fitTitle, _themeById: themeById
  };
  root.ShareCard = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
