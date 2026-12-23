// صفحة التسجيل الأولية بنفس فكرة Tkinter
(function () {
  "use strict";
  var KEY = "azkar_profile_v1";
  var PLACE_KEY = "azkar_prayer_place";
  var MAX_PHOTO_BYTES = 5 * 1024 * 1024;
  var profile = null;
  var draftPhoto = "";
  var editing = false;
  function $(id) { return document.getElementById(id); }

  function currentPlaceLabel() {
    try {
      var p = JSON.parse(localStorage.getItem(PLACE_KEY) || "null");
      if (!p) return "";
      if (p.label) return String(p.label);
      var parts = [p.locality, p.city, p.region, p.country].filter(Boolean);
      if (parts.length) return parts.join("، ");
      if (p.type === "city" && p.city) return p.country ? p.city + "، " + p.country : p.city;
      return "";
    } catch (e) { return ""; }
  }

  function cleanName(value, field, label) {
    var name = String(value == null ? "" : value).replace(/\s+/g, " ").trim();
    if (!name) throw { field: field, message: "محتاجين ندخل " + label };
    if (name.length < 2) throw { field: field, message: label + " قصير قوي، اكتبه كاملًا" };
    if (name.length > 30) throw { field: field, message: label + " طويل قوي، اختصره شوية" };
    if (/[<>\u0000-\u001f\u007f]/.test(name)) throw { field: field, message: label + " فيه رموز مش مسموحة" };
    return name;
  }

  function loadProfile() {
    try {
      var raw = localStorage.getItem(KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      var first = cleanName(data && data.firstName, "first", "الاسم الأول");
      var last = cleanName(data && data.lastName, "last", "الاسم الثاني");
      return {
        firstName: first, lastName: last,
        photo: (data && typeof data.photo === "string" && data.photo.indexOf("data:image/") === 0) ? data.photo : "",
        place: (data && typeof data.place === "string") ? data.place : "",
        createdAt: (data && data.createdAt) || null,
        updatedAt: (data && data.updatedAt) || null
      };
    } catch (e) {
      return null;
    }
  }

  var msgCallback = null;
  function messageBox(text, options) {
    options = options || {};
    var box = $("msgBox"), msg = $("msgBoxText"), ok = $("msgBoxOk"), cancel = $("msgBoxCancel");
    if (!box || !msg || !ok) return;
    msg.textContent = text;
    box.className = "msgbox-overlay" + (options.danger ? " msgbox-danger" : "");
    ok.textContent = options.okText || "تمام";
    if (cancel) cancel.hidden = !options.confirm;
    box.hidden = false;
    msgCallback = options.onOk || null;
    try { ok.focus(); } catch (e) {}
  }
  function closeMessageBox(confirmed) {
    var box = $("msgBox");
    if (box) box.hidden = true;
    var cb = msgCallback; msgCallback = null;
    if (confirmed && cb) cb();
  }

  function setFieldError(field, message) {
    var input = $(field === "first" ? "profileFirst" : "profileLast");
    var err = $(field === "first" ? "profileFirstErr" : "profileLastErr");
    if (input) input.classList.toggle("profile-invalid", !!message);
    if (err) { err.textContent = message || ""; err.hidden = !message; }
    return input;
  }
  function clearErrors() { setFieldError("first", ""); setFieldError("last", ""); }

  function avatarHTML(el, photo, firstName) {
    if (!el) return;
    el.textContent = "";
    if (photo) {
      var img = document.createElement("img");
      img.src = photo; img.alt = "";
      el.appendChild(img);
    } else {
      el.textContent = firstName ? firstName.charAt(0) : "؟";
    }
  }

  function renderHeader() {
    var chip = $("profileChip");
    if (!chip) return;
    if (!profile) { chip.hidden = true; return; }
    chip.hidden = false;
    avatarHTML($("profileChipAvatar"), profile.photo, profile.firstName);
    $("profileChipName").textContent = profile.firstName;
  }

  function renderDraft() {
    avatarHTML($("profileAvatar"), draftPhoto,
      ($("profileFirst") && $("profileFirst").value.trim()) || (profile && profile.firstName) || "");
    var loc = $("profilePlaceLine");
    if (loc) loc.textContent = "📍 " + (currentPlaceLabel() || "لسه ما حددتش مكانك، تقدر تحدده من الرئيسية في أي وقت");
    var delPhoto = $("profileDeletePhotoBtn");
    if (delPhoto) delPhoto.hidden = !draftPhoto;
  }

  function openPage(isEdit) {
    editing = !!isEdit;
    clearErrors();
    draftPhoto = profile ? profile.photo : "";
    $("profileFirst").value = profile ? profile.firstName : "";
    $("profileLast").value = profile ? profile.lastName : "";
    $("profileTitle").textContent = editing ? "تعديل بياناتي" : "أهلًا بيك 🌿";
    $("profileDeleteBtn").hidden = !editing;
    renderDraft();

    document.documentElement.classList.add("profile-required");
    $("profilePage").hidden = false;
    window.scrollTo(0, 0);
    try { $("profileFirst").focus(); } catch (e) {}
  }
  function closePage() {
    $("profilePage").hidden = true;
    document.documentElement.classList.remove("profile-required");
  }

  function saveProfile() {
    var saved = null, failure = null;
    try {
      var first = cleanName($("profileFirst").value, "first", "الاسم الأول");
      var last = cleanName($("profileLast").value, "last", "الاسم الثاني");
      var now = new Date().toISOString();
      saved = {
        firstName: first, lastName: last, photo: draftPhoto || "",
        place: currentPlaceLabel(),
        createdAt: (profile && profile.createdAt) || now, updatedAt: now
      };
      localStorage.setItem(KEY, JSON.stringify(saved));
    } catch (e) {
      failure = e;
    }
    if (failure) {

      var input = failure.field ? setFieldError(failure.field, failure.message) : null;
      messageBox(failure.message || "حصلت مشكلة في الحفظ، جرب تاني", {
        danger: true,
        onOk: function () { if (input) try { input.focus(); } catch (e) {} }
      });
    } else {

      profile = saved;
      clearErrors();
      renderHeader();
      closePage();
      window.scrollTo(0, 0);
    }
  }

  function onPhotoChosen(file) {
    try {
      if (!file) return;
      if (!/^image\//.test(file.type || "")) throw new Error("الملف ده مش صورة، اختر صورة من جهازك");
      if (file.size > MAX_PHOTO_BYTES) throw new Error("الصورة كبيرة قوي، اختر صورة أصغر من 5 ميجا");
      var reader = new FileReader();
      reader.onerror = function () { messageBox("معرفناش نقرأ الصورة، جرب صورة تانية", { danger: true }); };
      reader.onload = function () {
        try {
          var img = new Image();
          img.onerror = function () { messageBox("الصورة دي مش سليمة، جرب صورة تانية", { danger: true }); };
          img.onload = function () {
            try {
              var size = 192, canvas = document.createElement("canvas");
              canvas.width = size; canvas.height = size;
              var ctx = canvas.getContext("2d");
              var side = Math.min(img.width, img.height);
              ctx.drawImage(img, (img.width - side) / 2, (img.height - side) / 2, side, side, 0, 0, size, size);
              draftPhoto = canvas.toDataURL("image/jpeg", 0.82);
              renderDraft();
            } catch (e) { messageBox("معرفناش نجهز الصورة، جرب صورة تانية", { danger: true }); }
          };
          img.src = String(reader.result || "");
        } catch (e) { messageBox("معرفناش نقرأ الصورة، جرب صورة تانية", { danger: true }); }
      };
      reader.readAsDataURL(file);
    } catch (e) {
      messageBox(e.message || "حصلت مشكلة في الصورة", { danger: true });
    }
  }

  function deleteProfile() {
    messageBox("هنمسح بياناتك وصورتك من الجهاز ده خالص، متأكد؟", {
      danger: true, confirm: true, okText: "أيوه، امسح",
      onOk: function () {
        try { localStorage.removeItem(KEY); } catch (e) {}
        profile = null; draftPhoto = "";
        renderHeader();
        openPage(false);
      }
    });
  }

  function init() {
    if (!$("profilePage") || $("profilePage").__profileBound) return;
    $("profilePage").__profileBound = true;
    profile = loadProfile();
    renderHeader();
    $("profileSaveBtn").addEventListener("click", saveProfile);

    $("profileBackBtn").addEventListener("click", function () {
      clearErrors();
      if (editing || profile) { closePage(); }
      else { closePage(); messageBox("تقدر تسجل في أي وقت من صورتك فوق لما تحب"); showGuestChip(); }
    });
    $("profileChip").addEventListener("click", function () { openPage(!!profile); });
    $("profilePhotoBtn").addEventListener("click", function () { $("profilePhotoInput").click(); });
    $("profilePhotoInput").addEventListener("change", function (ev) {
      onPhotoChosen(ev.target.files && ev.target.files[0]);
      ev.target.value = "";
    });
    $("profileDeletePhotoBtn").addEventListener("click", function () { draftPhoto = ""; renderDraft(); });
    $("profileDeleteBtn").addEventListener("click", deleteProfile);
    $("msgBoxOk").addEventListener("click", function () { closeMessageBox(true); });
    $("msgBoxCancel").addEventListener("click", function () { closeMessageBox(false); });
    ["profileFirst", "profileLast"].forEach(function (id, i) {
      $(id).addEventListener("input", function () {
        setFieldError(i === 0 ? "first" : "last", "");
        if (i === 0) renderDraft();
      });
      $(id).addEventListener("keydown", function (ev) { if (ev.key === "Enter") saveProfile(); });
    });

    window.addEventListener("azkar:place-changed", function () {
      renderHeader(); renderDraft();
      if (profile) { profile.place = currentPlaceLabel();
        try { localStorage.setItem(KEY, JSON.stringify(profile)); } catch (e) {} }
    });

    if (!profile && !document.documentElement.classList.contains("loc-required")) openPage(false);
    window.addEventListener("azkar:loc-gate-done", function () {
      if (!profile) openPage(false);
    });
  }

  function showGuestChip() {
    var chip = $("profileChip");
    if (!chip) return;
    chip.hidden = false;
    avatarHTML($("profileChipAvatar"), "", "؟");
    $("profileChipName").textContent = "سجّل بياناتك";
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  window.__azkarProfile = { cleanName: cleanName, loadProfile: loadProfile, KEY: KEY };
})();
