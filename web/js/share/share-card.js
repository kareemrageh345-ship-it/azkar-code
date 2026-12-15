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
    footer: "برنامج الأذكار",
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
    { id: "glass-green", name: "الزجاجية الخضراء", bg: ["#0f766e", "#134e4a", "#0b2e2a"],
      text: "#f2fff9", muted: "#b9ddd0", accent: "#2dd4a8", frame: "rgba(255,255,255,.45)" },
    { id: "sand-gold", name: "الرملية الذهبية", bg: ["#faf3e3", "#f3e2c2", "#e8cf9a"],
      text: "#4a3419", muted: "#7d6440", accent: "#9a6b1e", frame: "rgba(154,107,30,.55)" },
    { id: "ramadan-night", name: "ليلة رمضان", bg: ["#0b1026", "#1b2450", "#232c5c"],
      text: "#eef1ff", muted: "#aeb9e8", accent: "#f59e0b", frame: "rgba(245,158,11,.55)" },
    { id: "mint-clean", name: "النعناعية النظيفة", bg: ["#ecfdf5", "#d1fae5", "#a7e8c8"],
      text: "#064e3b", muted: "#3f6f5f", accent: "#065f46", frame: "rgba(6,95,70,.45)" },
    { id: "royal-purple", name: "الملكية البنفسجية", bg: ["#2e1065", "#4c1d95", "#7c2d12"],
      text: "#fff7ed", muted: "#e7d3ff", accent: "#fbbf24", frame: "rgba(253,224,171,.6)" }
  ];
  function themeById(id) {
    for (var i = 0; i < THEMES.length; i++) if (THEMES[i].id === id) return THEMES[i];
    return THEMES[0];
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

  // تصغير الخط حتى يتسع النص؛ إن بقي أطول من المنطقة يُختصر بعلامة حذف واضحة
  function fitText(text, maxWidth, maxHeight, measureForSize) {
    var size = 74, lines = [], lineHeight = 0;
    while (size >= 30) {
      lines = wrapText(text, maxWidth, measureForSize(size));
      lineHeight = size * 1.8;
      if (lines.length * lineHeight <= maxHeight || size === 30) break;
      size = Math.max(30, size - 4);
    }
    var maxLines = Math.max(1, Math.floor(maxHeight / lineHeight));
    var truncated = false;
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = lines[maxLines - 1].replace(/\s*\S*$/, "") + " …";
      truncated = true;
    }
    return { size: size, lines: lines, lineHeight: lineHeight, truncated: truncated };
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
    ctx.fillStyle = theme.accent;
    ctx.font = font(52);
    ctx.fillText("🌿 " + (item.title || STRINGS.defaultTitle), SIZE / 2, 185);
    ctx.fillRect(SIZE / 2 - 90, 220, 180, 4);

    var fit = fitText(item.text || "", SIZE - 220, 500, function (size) {
      return function (t) { ctx.font = font(size); return ctx.measureText(t).width; };
    });
    ctx.fillStyle = theme.text;
    ctx.font = font(fit.size);
    var y = SIZE / 2 - ((fit.lines.length - 1) * fit.lineHeight) / 2 + fit.size * 0.35;
    fit.lines.forEach(function (line) { ctx.fillText(line, SIZE / 2, y); y += fit.lineHeight; });

    if (item.source) {
      ctx.fillStyle = theme.muted;
      var srcFit = fitText("المصدر: " + item.source, SIZE - 240, 120, function (size) {
        return function (t) { ctx.font = font(Math.min(size, 42), 400); return ctx.measureText(t).width; };
      });
      ctx.font = font(Math.min(srcFit.size, 42), 400);
      var sy = 855 - ((srcFit.lines.length - 1) * 56) / 2;
      srcFit.lines.forEach(function (line) { ctx.fillText(line, SIZE / 2, sy); sy += 56; });
    }
    ctx.fillStyle = theme.accent;
    ctx.font = font(38, 600);
    ctx.fillText("📿 " + STRINGS.footer, SIZE / 2, 975);
    return { canvas: canvas, theme: theme.id, truncated: fit.truncated, lines: fit.lines.length };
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
    for (var i = 0; i < favs.length; i++) {
      if (favs[i].source === last.source && String(favs[i].number) === String(last.number) && favs[i].text) {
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
    a.href = url; a.download = "azkar-card.png";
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
    var draftItem = draft.item || {};

    var modeLabel = el("label", null, STRINGS.choose);
    els.modeSelect = el("select");
    [["ayah", STRINGS.lastAyah], ["hadith", STRINGS.lastHadith], ["manual", STRINGS.manual]]
      .forEach(function (o) {
        var opt = el("option", null, o[1]); opt.value = o[0]; els.modeSelect.appendChild(opt);
      });
    els.modeSelect.value = draft.mode || "manual";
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
        try { file = new File([blob], "azkar-card.png", { type: "image/png" }); } catch (e) {}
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
    _wrapText: wrapText, _fitText: fitText, _themeById: themeById
  };
  root.ShareCard = api;
  if (typeof module !== "undefined" && module.exports) module.exports = api;
})(typeof window !== "undefined" ? window : globalThis);
