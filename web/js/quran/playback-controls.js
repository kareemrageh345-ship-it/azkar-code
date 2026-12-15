// سرعة التلاوة ومؤقت النوم: تحكم واحد يسري على صوت البرنامج كله
// (مصحف وأذكار وأدعية) لأنه يخاطب مدير الصوت الموحد AzkarAudio.
(function (root) {
  "use strict";
  var RATES = [0.5, 0.75, 1, 1.25, 1.5, 2];
  var SLEEPS = [0, 5, 10, 15, 30, 45, 60, 90];

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }
  var built = false;
  function init(containerId) {
    var host = document.getElementById(containerId || "playbackBox");
    if (!host || built || !root.AzkarAudio) return;
    built = true;
    host.appendChild(el("h3", null, "🎧 سرعة التلاوة ومؤقت النوم"));

    var rateLabel = el("label", "reciter-label", "سرعة التلاوة");
    var rateSelect = el("select");
    rateSelect.setAttribute("aria-label", "سرعة التلاوة");
    RATES.forEach(function (r) {
      var opt = el("option", null, r === 1 ? "السرعة الطبيعية" : "×" + r);
      opt.value = String(r);
      rateSelect.appendChild(opt);
    });
    rateSelect.value = String(root.AzkarAudio.playbackRate());
    rateSelect.addEventListener("change", function () {
      root.AzkarAudio.setPlaybackRate(Number(rateSelect.value));
    });
    rateLabel.appendChild(rateSelect);
    host.appendChild(rateLabel);

    var sleepLabel = el("label", "reciter-label", "مؤقت النوم (إيقاف الصوت بعد)");
    var sleepSelect = el("select");
    sleepSelect.setAttribute("aria-label", "مؤقت النوم");
    SLEEPS.forEach(function (m) {
      var opt = el("option", null, m === 0 ? "بدون مؤقت" : m + " دقيقة");
      opt.value = String(m);
      sleepSelect.appendChild(opt);
    });
    var status = el("p", "muted small");
    status.setAttribute("role", "status");
    sleepSelect.addEventListener("change", function () {
      var ends = root.AzkarAudio.setSleepTimer(Number(sleepSelect.value), function () {
        sleepSelect.value = "0";
        status.textContent = "انتهى مؤقت النوم وتوقف الصوت 🌙";
      });
      status.textContent = ends
        ? "سيتوقف الصوت بعد " + sleepSelect.value + " دقيقة بإذن الله"
        : "";
    });
    sleepLabel.appendChild(sleepSelect);
    host.appendChild(sleepLabel);
    host.appendChild(status);
    host.appendChild(el("p", "muted small",
      "المؤقت يعمل ما دامت الواجهة غير مغلقة تمامًا؛ التصغير يبقي الصوت والمؤقت يعملان."));
  }

  root.PlaybackControls = { init: init, RATES: RATES, SLEEPS: SLEEPS };
  if (typeof module !== "undefined" && module.exports) module.exports = root.PlaybackControls;
})(typeof window !== "undefined" ? window : globalThis);
