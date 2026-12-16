// تنقل الصفحات المستقلة: كل خيار يفتح صفحته الخاصة، والرجوع خطوة خطوة.
// مثل تطبيقات الهاتف: زر رجوع واضح، سحب من حافة الشاشة، وزر رجوع الهاتف نفسه
// يرجع داخل البرنامج بدل الخروج منه، حتى في التنقل المتداخل (مصحف ← سورة).
window.PageRouter = (function () {
  "use strict";
  var stack = [];        // صفحات مفتوحة: {id, title, apply}
  var bar = null, titleEl = null;
  var suppressPop = false;

  function current() { return stack[stack.length - 1] || null; }
  function depth() { return stack.length; }

  // شريط الرجوع: يظهر في كل صفحة غير الرئيسية
  function buildBar() {
    bar = document.createElement("div");
    bar.className = "page-backbar";
    bar.hidden = true;
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "page-back-btn";
    btn.setAttribute("aria-label", "رجوع خطوة لورا");
    btn.textContent = "› رجوع";
    btn.addEventListener("click", function () { back(); });
    titleEl = document.createElement("span");
    titleEl.className = "page-back-title";
    var homeBtn = document.createElement("button");
    homeBtn.type = "button";
    homeBtn.className = "page-home-btn";
    homeBtn.setAttribute("aria-label", "الرئيسية");
    homeBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9h13v-9"/><path d="M9.5 19v-5h5v5"/></svg>';
    homeBtn.addEventListener("click", function () { goHome(); });
    bar.appendChild(btn);
    bar.appendChild(titleEl);
    bar.appendChild(homeBtn);
    var main = document.querySelector("main");
    if (main && main.parentNode) main.parentNode.insertBefore(bar, main);
    else document.body.appendChild(bar);
  }
  function paintBar() {
    if (!bar) buildBar();
    var page = current();
    var isHome = !page || page.id === "home";
    bar.hidden = isHome;
    titleEl.textContent = page ? page.title || "" : "";
    document.body.classList.toggle("on-page", !isHome);
  }

  function applyPage(page, direction) {
    if (page && page.apply) page.apply(direction);
    paintBar();
  }

  // فتح صفحة جديدة: تُحفظ في المكدس وفي تاريخ المتصفح ليعمل زر رجوع الهاتف.
  function navigate(id, title, apply) {
    var page = { id: id, title: title || "", apply: apply };
    if (current() && current().id === id) {
      stack[stack.length - 1] = page; // لا تبقى apply قديمة تعود لاحقًا
      applyPage(page, "forward"); return page;
    }
    stack.push(page);
    try { history.pushState({ azkarPage: id, depth: stack.length }, "", "#" + encodeURIComponent(id)); } catch (e) {}
    applyPage(page, "forward");
    return page;
  }

  // صفحة متداخلة داخل صفحة (سورة داخل المصحف، مصدر داخل الأحاديث):
  // apply يعيد عرضها، وonBack يعيد عرض الصفحة الأم عند الرجوع منها.
  function pushNested(id, title, apply, onBack) {
    var page = { id: id, title: title || "", apply: apply, onBack: onBack, nested: true };
    if (current() && current().id === id) return page;
    stack.push(page);
    try { history.pushState({ azkarPage: id, depth: stack.length }, "", "#" + encodeURIComponent(id)); } catch (e) {}
    paintBar();
    return page;
  }

  // رجوع خطوة واحدة: من زر الرجوع أو سحب الحافة، ويُزامن تاريخ المتصفح.
  function back() {
    if (stack.length <= 1) return false;
    suppressPop = true;
    try { history.back(); } catch (e) { suppressPop = false; stepBack(); }
    // إن لم يصل popstate (بيئة عرض بلا تاريخ حقيقي) نرجع بأنفسنا بعد لحظة.
    setTimeout(function () { if (suppressPop) { suppressPop = false; stepBack(); } }, 350);
    return true;
  }
  // الرئيسية قاعدة المكدس: تفريغ كل ما فوقها دفعة واحدة مع إغلاق المتداخل بترتيبه
  function goHome() {
    if (stack.length <= 1) return false;
    while (stack.length > 1) {
      var leaving = stack.pop();
      if (leaving.onBack) leaving.onBack();
    }
    try { history.pushState({ azkarPage: "home", depth: 1 }, "", "#home"); } catch (e) {}
    applyPage(current(), "back");
    return true;
  }
  function stepBack() {
    if (stack.length <= 1) return;
    var leaving = stack.pop();
    if (leaving.onBack) leaving.onBack();
    var page = current();
    if (page && !leaving.onBack) applyPage(page, "back");
    else paintBar();
  }

  // زر رجوع الهاتف/المتصفح: يرجع خطوة داخل البرنامج بدل الخروج منه.
  window.addEventListener("popstate", function (e) {
    if (suppressPop) { suppressPop = false; stepBack(); return; }
    var d = e.state && e.state.depth;
    if (typeof d === "number" && d >= stack.length) { paintBar(); return; } // Forward: لا نرجع خطوة
    if (stack.length > 1) stepBack();
  });

  // سحب من حافة الشاشة للرجوع بانسيابية، مثل تطبيقات الهاتف.
  function initEdgeSwipe() {
    var startX = 0, startY = 0, dx = 0, dragging = false, fromEdge = false, edgeSide = 0;
    var main = document.querySelector("main");
    document.addEventListener("pointerdown", function (e) {
      if (stack.length <= 1) return;
      var w = window.innerWidth || 360;
      fromEdge = e.clientX <= 28 || e.clientX >= w - 28;
      edgeSide = e.clientX <= 28 ? 1 : -1; // الرجوع سحب للداخل من الحافة
      if (!fromEdge) return;
      startX = e.clientX; startY = e.clientY; dx = 0; dragging = true;
      if (main) main.style.transition = "none";
    }, { passive: true });
    document.addEventListener("pointermove", function (e) {
      if (!dragging) return;
      dx = e.clientX - startX;
      var dy = e.clientY - startY;
      if (Math.abs(dy) > Math.abs(dx) * 1.6) { dragging = false; reset(); return; }
      if (main) main.style.transform = "translateX(" + dx * 0.45 + "px)";
    }, { passive: true });
    function reset() {
      if (!main) return;
      main.style.transition = "transform .16s cubic-bezier(.22,1,.36,1)";
      main.style.transform = "";
    }
    function end() {
      if (!dragging) return;
      dragging = false;
      var go = dx * edgeSide > 80;
      reset();
      dx = 0;
      if (go) back();
    }
    document.addEventListener("pointerup", end, { passive: true });
    document.addEventListener("pointercancel", end, { passive: true });
  }

  function init(homeApply) {
    buildBar();
    initEdgeSwipe();
    stack = [{ id: "home", title: "الرئيسية", apply: homeApply }];
    try { history.replaceState({ azkarPage: "home", depth: 1 }, "", "#home"); } catch (e) {}
    paintBar();
  }

  return { init: init, navigate: navigate, pushNested: pushNested, back: back, goHome: goHome,
           current: current, depth: depth, paintBar: paintBar };
})();
