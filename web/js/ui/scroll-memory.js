// حفظ موضع التمرير لكل قسم على حدة
window.ScrollMemory = (function () {
  "use strict";
  var positions = {};
  var currentKey = "home";

  function currentY() {
    return window.scrollY || window.pageYOffset || 0;
  }

  function restore(y) {

    try { window.scrollTo({ top: y, left: 0, behavior: "instant" }); }
    catch (e) { window.scrollTo(0, y); }
  }

  function restoreWhenLaidOut(key, y) {
    restore(y);
    if (!window.requestAnimationFrame) return;
    window.requestAnimationFrame(function () {

      if (currentKey === key) restore(y);
    });
  }

  function remember() {
    positions[currentKey] = currentY();
    return positions[currentKey];
  }

  function switchTo(key, applyChange) {
    var yAtPress = remember();
    currentKey = key;
    applyChange();
    var target = Object.prototype.hasOwnProperty.call(positions, key)
      ? positions[key] : yAtPress;
    positions[key] = target;
    restoreWhenLaidOut(key, target);
    return target;
  }

  function stay(applyChange) {
    var key = currentKey;
    var yAtPress = remember();
    var result = applyChange();
    restoreWhenLaidOut(key, yAtPress);
    return result;
  }

  function restoreCurrent(y) {
    positions[currentKey] = y;
    restoreWhenLaidOut(currentKey, y);
  }

  return {
    switchTo: switchTo,
    stay: stay,
    remember: remember,
    restoreCurrent: restoreCurrent,
    currentY: currentY,
    currentKey: function () { return currentKey; },
    position: function (key) { return positions[key]; }
  };
})();
