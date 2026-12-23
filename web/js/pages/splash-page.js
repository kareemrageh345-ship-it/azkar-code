// شاشة بداية «رفيق المؤمن»
(function () {
  "use strict";
  var SHOW_MS = 3000;
  var FADE_MS = 260;
  var template = null;
  var timer = null;

  function dismiss() {
    var splash = document.getElementById("splashPage");
    if (!splash || splash.classList.contains("splash-leaving")) return;
    splash.classList.add("splash-leaving");
    splash.setAttribute("aria-hidden", "true");
    setTimeout(function () {
      if (splash.parentNode) splash.parentNode.removeChild(splash);
    }, FADE_MS);
  }
  function schedule(fromLoad) {

    var elapsed = fromLoad && window.performance && performance.now
      ? performance.now() : 0;
    clearTimeout(timer);
    timer = setTimeout(dismiss, Math.max(0, SHOW_MS - elapsed));
  }
  function showAgain() {

    if (!template || document.getElementById("splashPage")) return;
    var splash = template.cloneNode(true);
    splash.classList.remove("splash-leaving");
    splash.removeAttribute("aria-hidden");
    document.body.insertBefore(splash, document.body.firstChild);
    schedule(false);
  }

  var first = document.getElementById("splashPage");
  if (first) template = first.cloneNode(true);
  schedule(true);
  window.addEventListener("pageshow", function (e) {
    if (e.persisted) showAgain();
  });
  window.__azkarSplash = { dismiss: dismiss, showMs: SHOW_MS };
})();
