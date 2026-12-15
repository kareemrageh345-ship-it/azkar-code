// ذكر اليوم + مشاركة نص/صورة: اختيار حتمي بتاريخ اليوم من أذكار قصيرة موثوقة بمصادرها،
// مشاركة نص منسق لواتساب، وصورة PNG ‏1080×1080 (canvas) تُشارك كملف إن دُعم وإلا تُنزَّل.
// تنطبق الصورة على ذكر اليوم (dailyImageBtn) وعلى الذكر الحالي (shareImageBtn من #zikrText/#zikrSource).
window.ShareZikr = (function () {
  "use strict";
  var bound = false;
  var shownDate = null;
  var toastFn = function (m) { if (window.AzkarApp && window.AzkarApp.toast) window.AzkarApp.toast(m); };

  var ADHKAR = [
    { text: "سُبْحَانَ اللهِ وَبِحَمْدِهِ", source: "متفق عليه" },
    { text: "لَا إِلَهَ إِلَّا اللهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ", source: "متفق عليه" },
    { text: "سُبْحَانَ اللهِ وَبِحَمْدِهِ، سُبْحَانَ اللهِ الْعَظِيمِ", source: "متفق عليه" },
    { text: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللهِ", source: "متفق عليه" },
    { text: "أَسْتَغْفِرُ اللهَ وَأَتُوبُ إِلَيْهِ", source: "رواه البخاري" },
    { text: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ", source: "رواه مسلم" },
    { text: "حَسْبِيَ اللهُ لَا إِلَهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ، وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ", source: "رواه أبو داود" },
    { text: "بِسْمِ اللهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ، وَهُوَ السَّمِيعُ الْعَلِيمُ", source: "رواه أبو داود والترمذي" },
    { text: "رَضِيتُ بِاللهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا", source: "رواه أبو داود والترمذي" },
    { text: "يَا حَيُّ يَا قَيُّومُ، بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ", source: "رواه الترمذي" },
    { text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ", source: "رواه أبو داود وابن ماجه" },
    { text: "رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ", source: "سورة البقرة، الآية 201" },
    { text: "رَبَّنَا ظَلَمْنَا أَنْفُسَنَا وَإِنْ لَمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ", source: "سورة الأعراف، الآية 23" },
    { text: "لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ", source: "سورة الأنبياء، الآية 87" },
    { text: "حَسْبُنَا اللهُ وَنِعْمَ الْوَكِيلُ", source: "سورة آل عمران، الآية 173" },
    { text: "اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ، وَغَلَبَةِ الرِّجَالِ", source: "رواه البخاري" },
    { text: "اللَّهُمَّ مُصَرِّفَ الْقُلُوبِ، صَرِّفْ قُلُوبَنَا عَلَى طَاعَتِكَ", source: "رواه مسلم" },
    { text: "يَا مُقَلِّبَ الْقُلُوبِ، ثَبِّتْ قَلْبِي عَلَى دِينِكَ", source: "رواه الترمذي" },
    { text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا", source: "رواه ابن ماجه" },
    { text: "سُبْحَانَ اللهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللهُ، وَاللهُ أَكْبَرُ", source: "رواه مسلم" },
    { text: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا، وَإِلَيْهِ النُّشُورُ", source: "رواه البخاري" },
    { text: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا", source: "رواه البخاري" },
    { text: "اللَّهُمَّ بِكَ أَصْبَحْنَا، وَبِكَ أَمْسَيْنَا، وَبِكَ نَحْيَا، وَبِكَ نَمُوتُ، وَإِلَيْكَ الْمَصِيرُ", source: "رواه الترمذي" },
    { text: "أَعُوذُ بِكَلِمَاتِ اللهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ", source: "رواه مسلم" },
    { text: "الْحَمْدُ لِلَّهِ حَمْدًا كَثِيرًا طَيِّبًا مُبَارَكًا فِيهِ", source: "رواه البخاري" },
    { text: "رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ، إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ", source: "رواه أبو داود والترمذي" }
  ];

  function $(id) { return document.getElementById(id); }

  // اختيار حتمي: رقم اليوم (محليًا) منذ بداية العصر مقسومًا على عدد الأذكار
  function dailyIndex(date) {
    var d = date || new Date();
    var dayNum = Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
    return ((dayNum % ADHKAR.length) + ADHKAR.length) % ADHKAR.length;
  }
  function dailyZikr(date) {
    var i = dailyIndex(date);
    return { text: ADHKAR[i].text, source: ADHKAR[i].source, index: i };
  }

  // لفّ نصي نقي: measure(text) -> العرض، حتى يُختبر في Node بدالة قياس بديلة
  function wrapText(text, maxWidth, measure) {
    var words = String(text || "").split(/\s+/).filter(function (w) { return w.length; });
    var lines = [], line = "";
    words.forEach(function (w) {
      var candidate = line ? line + " " + w : w;
      if (line && measure(candidate) > maxWidth) { lines.push(line); line = w; }
      else line = candidate;
    });
    if (line) lines.push(line);
    return lines;
  }

  function formatText(item, heading) {
    return "🌿 " + heading + "\n\n" + item.text +
      (item.source ? "\n\nالمصدر: " + item.source : "") + "\n\n— من برنامج الأذكار";
  }
  function shareWhatsApp(item, heading) {
    window.open("https://wa.me/?text=" + encodeURIComponent(formatText(item, heading)), "_blank", "noopener,noreferrer");
  }

  // ---------- صورة canvas ‏1080×1080 ----------
  function drawImage(item, heading) {
    var S = 1080;
    var canvas = document.createElement("canvas");
    canvas.width = S; canvas.height = S;
    var ctx = canvas.getContext("2d");
    var grad = ctx.createLinearGradient(0, 0, S, S);
    grad.addColorStop(0, "#0d5c3f");
    grad.addColorStop(0.55, "#12805c");
    grad.addColorStop(1, "#0a4630");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, S);
    // زخرفة هادئة: دوائر شفافة وإطار داخلي
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    [[150, 140, 210], [950, 200, 260], [880, 960, 230], [120, 930, 180]].forEach(function (c) {
      ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, Math.PI * 2); ctx.fill();
    });
    ctx.strokeStyle = "rgba(255,235,190,0.55)";
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, S - 96, S - 96);
    ctx.direction = "rtl";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe9b8";
    ctx.font = "700 52px 'Segoe UI', Tahoma, Arial, sans-serif";
    ctx.fillText("🌿 " + heading, S / 2, 190);
    // خط فاصل مزخرف
    ctx.fillStyle = "rgba(255,233,184,0.8)";
    ctx.fillRect(S / 2 - 90, 225, 180, 4);

    // نص الذكر: تصغير الخط تدريجيًا حتى يتسع في المنطقة الوسطى
    var maxWidth = S - 220, maxHeight = 520, size = 76, lines = [];
    while (size >= 24) {
      ctx.font = "700 " + size + "px 'Segoe UI', Tahoma, Arial, sans-serif";
      lines = wrapText(item.text, maxWidth, function (t) { return ctx.measureText(t).width; });
      if (lines.length * size * 1.75 <= maxHeight) break;
      size -= 4;
    }
    // أطول ذكر لا يفيض أبدًا: اختصار واضح بعلامة بدل تداخل مع المصدر
    var maxLines = Math.max(1, Math.floor(maxHeight / (size * 1.75)));
    if (lines.length > maxLines) {
      lines = lines.slice(0, maxLines);
      lines[maxLines - 1] = lines[maxLines - 1] + " …";
    }
    ctx.fillStyle = "#ffffff";
    var lineHeight = size * 1.75;
    var y = S / 2 - ((lines.length - 1) * lineHeight) / 2 + size * 0.35;
    lines.forEach(function (line) { ctx.fillText(line, S / 2, y); y += lineHeight; });

    if (item.source) {
      ctx.fillStyle = "#d9f2e4";
      var srcSize = 40, srcText = "المصدر: " + item.source;
      while (srcSize > 22) {
        ctx.font = "400 " + srcSize + "px 'Segoe UI', Tahoma, Arial, sans-serif";
        if (ctx.measureText(srcText).width <= S - 160) break;
        srcSize -= 3;
      }
      ctx.fillText(srcText, S / 2, 880);
    }
    ctx.fillStyle = "rgba(255,233,184,0.9)";
    ctx.font = "600 38px 'Segoe UI', Tahoma, Arial, sans-serif";
    ctx.fillText("📿 برنامج الأذكار", S / 2, 975);
    return canvas;
  }

  function shareImage(item, heading) {
    if (!item || !item.text) { toastFn("لا يوجد ذكر لمشاركته الآن"); return; }
    var canvas;
    try { canvas = drawImage(item, heading); }
    catch (e) { toastFn("تعذر إنشاء الصورة على هذا الجهاز"); return; }
    canvas.toBlob(function (blob) {
      if (!blob) { toastFn("تعذر إنشاء الصورة على هذا الجهاز"); return; }
      var file = null;
      try { file = new File([blob], "zikr.png", { type: "image/png" }); } catch (e) {}
      if (file && navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
        navigator.share({ files: [file], title: heading, text: formatText(item, heading) })
          .catch(function (err) {
            if (err && err.name === "AbortError") return; // ألغى المستخدم بنفسه
            download(blob);
          });
      } else {
        download(blob);
      }
    }, "image/png");
    function download(blob) {
      var url = URL.createObjectURL(blob);
      var a = document.createElement("a");
      a.href = url;
      a.download = "zikr.png";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      toastFn("نُزّلت صورة الذكر 🌿");
    }
  }

  function currentZikr() {
    var t = $("zikrText"), s = $("zikrSource");
    var text = t ? t.textContent.trim() : "";
    var source = s ? s.textContent.trim().replace(/^المصدر:\s*/, "") : "";
    return { text: text, source: source };
  }

  function renderDaily() {
    var item = dailyZikr();
    shownDate = new Date().toDateString();
    var card = $("dailyZikrCard");
    if (card) card.hidden = false;
    var text = $("dailyZikrText");
    if (text) text.textContent = item.text;
    var source = $("dailyZikrSource");
    if (source) source.textContent = item.source ? "المصدر: " + item.source : "";
  }

  function setup() {
    if (bound) return;
    bound = true;
    renderDaily();
    var shareBtn = $("dailyShareBtn");
    if (shareBtn) shareBtn.addEventListener("click", function () {
      shareWhatsApp(dailyZikr(), "ذكر اليوم");
    });
    var imageBtn = $("dailyImageBtn");
    if (imageBtn) imageBtn.addEventListener("click", function () {
      shareImage(dailyZikr(), "ذكر اليوم");
    });
    var currentBtn = $("shareImageBtn");
    if (currentBtn) currentBtn.addEventListener("click", function () {
      shareImage(currentZikr(), "ذكرٌ من القلب");
    });
    // تبديل ذكر اليوم تلقائيًا عند منتصف الليل والصفحة مفتوحة
    setInterval(function () {
      if (new Date().toDateString() !== shownDate) renderDaily();
    }, 60000);
  }

  function init(toast) {
    if (typeof toast === "function") toastFn = toast;
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
    else setup();
  }

  return { init: init, dailyZikr: dailyZikr, _dailyIndex: dailyIndex, _wrapText: wrapText, _count: ADHKAR.length };
})();
