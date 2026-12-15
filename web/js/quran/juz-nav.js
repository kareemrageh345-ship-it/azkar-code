// القفز بالأجزاء والذهاب لآية: بداية كل جزء من الأجزاء الثلاثين
// بسورة وآية معلومة، وذهاب مباشر لأي سورة وآية برقمها.
// تشبيه بسيط: فهرس المصحف الورقي — تفتح على الجزء أو الآية بضغطة.
(function (root) {
  "use strict";
  // [رقم الجزء، السورة، الآية] — بدايات الأجزاء المشهورة في المصحف
  var JUZ = [
    [1, 1, 1], [2, 2, 142], [3, 2, 253], [4, 3, 93], [5, 4, 24],
    [6, 4, 148], [7, 5, 82], [8, 6, 111], [9, 7, 88], [10, 8, 41],
    [11, 9, 93], [12, 11, 6], [13, 12, 53], [14, 15, 1], [15, 17, 1],
    [16, 18, 75], [17, 21, 1], [18, 23, 1], [19, 25, 21], [20, 27, 56],
    [21, 29, 46], [22, 33, 31], [23, 36, 28], [24, 39, 32], [25, 41, 47],
    [26, 46, 1], [27, 51, 31], [28, 58, 1], [29, 67, 1], [30, 78, 1]
  ];

  function clampAyah(surah, ayah) {
    var meta = root.SURAHS && root.SURAHS[surah - 1];
    var max = meta ? meta.ayahs : 286;
    var a = Math.floor(Number(ayah));
    if (!isFinite(a)) a = 1;
    return Math.max(1, Math.min(max, a));
  }
  function go(surah, ayah) {
    var s = Math.max(1, Math.min(114, Math.floor(Number(surah)) || 1));
    if (root.AzkarApp) root.AzkarApp.show("quran");
    if (root.Quran) root.Quran.openSurah(s, clampAyah(s, ayah));
  }
  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  var built = false;
  function init(containerId) {
    var host = document.getElementById(containerId || "juzNavBox");
    if (!host || built) return;
    built = true;
    host.appendChild(el("h3", null, "🧭 الأجزاء والذهاب لآية"));

    var juzLabel = el("label", "reciter-label", "القفز لبداية جزء");
    var juzSelect = el("select");
    juzSelect.setAttribute("aria-label", "اختر الجزء");
    JUZ.forEach(function (j) {
      var meta = root.SURAHS && root.SURAHS[j[1] - 1];
      var opt = el("option", null, "الجزء " + j[0] + " — سورة " +
        (meta ? meta.name : j[1]) + "، آية " + j[2]);
      opt.value = String(j[0]);
      juzSelect.appendChild(opt);
    });
    juzLabel.appendChild(juzSelect);
    host.appendChild(juzLabel);
    var juzBtn = el("button", null, "اذهب للجزء");
    juzBtn.type = "button";
    juzBtn.addEventListener("click", function () {
      var j = JUZ[Number(juzSelect.value) - 1];
      if (j) go(j[1], j[2]);
    });
    var row1 = el("div", "row"); row1.appendChild(juzBtn); host.appendChild(row1);

    var surahInput = el("input"); surahInput.type = "number";
    surahInput.min = "1"; surahInput.max = "114"; surahInput.placeholder = "رقم السورة";
    surahInput.setAttribute("aria-label", "رقم السورة");
    var ayahInput = el("input"); ayahInput.type = "number";
    ayahInput.min = "1"; ayahInput.placeholder = "رقم الآية";
    ayahInput.setAttribute("aria-label", "رقم الآية");
    var goBtn = el("button", null, "اذهب للآية");
    goBtn.type = "button";
    goBtn.addEventListener("click", function () { go(surahInput.value, ayahInput.value); });
    var row2 = el("div", "row");
    row2.appendChild(surahInput); row2.appendChild(ayahInput); row2.appendChild(goBtn);
    host.appendChild(row2);
    host.appendChild(el("p", "muted small",
      "مثال: سورة 2 وآية 255 تفتح آية الكرسي مباشرة. أرقام خارج النطاق تُقرَّب لأقرب حد صحيح."));
  }

  root.JuzNav = { init: init, JUZ: JUZ, go: go,
    _test: { clampAyah: clampAyah } };
  if (typeof module !== "undefined" && module.exports) module.exports = root.JuzNav;
})(typeof window !== "undefined" ? window : globalThis);
