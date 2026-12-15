// ضبط رؤية الهلال: إزاحة التاريخ الهجري المعروض من -2 إلى +2 يوم
// لمطابقة الرؤية الشرعية المعلنة في بلد المستخدم إن خالفت الحساب.
// تشبيه بسيط: عدسة التقويم — لا تغيّر الحساب الفلكي، بل تقدّم العرض أو تؤخّره.
// تُطبق على التاريخ الهجري اليومي والتقويم الهجري وعدّاد رمضان والمواسم.
(function (root) {
  "use strict";
  var KEY = "azkar_hijri_offset";

  function normalize(raw) {
    var n = Math.round(Number(raw));
    return isFinite(n) ? Math.max(-2, Math.min(2, n)) : 0;
  }
  function get() {
    try { return normalize(root.localStorage.getItem(KEY)); } catch (e) { return 0; }
  }
  function set(value) {
    var n = normalize(value);
    try { root.localStorage.setItem(KEY, String(n)); } catch (e) {}
    return n;
  }
  // التاريخ الميلادي الذي نحسب هجريّه: الإزاحة الموجبة تقدّم الهجري يومًا.
  function shiftedDate(date) {
    var d = new Date(date.getTime());
    d.setDate(d.getDate() + get());
    return d;
  }
  // بداية الشهر الهجري ميلاديًا تنعكس: هجري متقدّم يعني بداية أبكر بيوم.
  function shiftISO(iso, days) {
    var p = iso.split("-").map(Number);
    var d = new Date(Date.UTC(p[0], p[1] - 1, p[2] + days));
    function pad(n) { return String(n).padStart(2, "0"); }
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
  }
  function monthStartISO(startISO) { return shiftISO(startISO, -get()); }

  root.HijriOffset = {
    get: get, set: set, shiftedDate: shiftedDate,
    monthStartISO: monthStartISO, shiftISO: shiftISO,
    _test: { normalize: normalize }
  };
  if (typeof module !== "undefined" && module.exports) module.exports = root.HijriOffset;
})(typeof window !== "undefined" ? window : globalThis);
