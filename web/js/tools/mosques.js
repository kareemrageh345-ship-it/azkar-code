// أقرب مسجد إليك من بيانات OpenStreetMap عبر Overpass API (بلا مفتاح).
// الخصوصية: لا نطلب موقعك ولا نرسل أي إحداثيات إلا بعد أن تضغط زر البحث بنفسك،
// ولا نحفظ موقعك على الجهاز إطلاقًا (يبقى في ذاكرة الصفحة فقط ما دامت مفتوحة).
// الاستعمال: Mosques.init("معرّف الحاوية")
window.Mosques = (function () {
  "use strict";

  // مرايا Overpass العامة: نجربها بالترتيب، فأي منها قد تزدحم أو ترد بخطأ أحيانًا
  // (اختُبرت حقيقيًا: الرئيسية ردت 502 وقت الازدحام، ومرآة mail.ru ردت بنتائج صحيحة).
  var ENDPOINTS = [
    "https://overpass-api.de/api/interpreter",
    "https://maps.mail.ru/osm/tools/overpass/api/interpreter",
    "https://overpass.private.coffee/api/interpreter"
  ];
  var RADII = [500, 1000, 2000, 3000, 5000]; // بالمتر
  var DEFAULT_RADIUS = 2000;
  var MAX_SHOW = 20;
  var TIMEOUT_MS = 25000;

  // ---------- دوال نقية (قابلة للاختبار في Node) ----------

  // المسافة بالمتر بين نقطتين (صيغة هافرساين)
  function haversine(lat1, lon1, lat2, lon2) {
    var R = 6371000;
    var p = Math.PI / 180;
    var a = Math.sin((lat2 - lat1) * p / 2) * Math.sin((lat2 - lat1) * p / 2) +
      Math.cos(lat1 * p) * Math.cos(lat2 * p) *
      Math.sin((lon2 - lon1) * p / 2) * Math.sin((lon2 - lon1) * p / 2);
    return 2 * R * Math.asin(Math.sqrt(a));
  }

  // اتجاه المسجد من موقعك بالدرجات (0 = شمال، 90 = شرق)
  function bearing(lat1, lon1, lat2, lon2) {
    var p = Math.PI / 180;
    var y = Math.sin((lon2 - lon1) * p) * Math.cos(lat2 * p);
    var x = Math.cos(lat1 * p) * Math.sin(lat2 * p) -
      Math.sin(lat1 * p) * Math.cos(lat2 * p) * Math.cos((lon2 - lon1) * p);
    return (Math.atan2(y, x) / p + 360) % 360;
  }

  var COMPASS = ["شمال", "شمال شرق", "شرق", "جنوب شرق", "جنوب", "جنوب غرب", "غرب", "شمال غرب"];
  function compassName(deg) {
    return COMPASS[Math.round(((deg % 360) + 360) % 360 / 45) % 8];
  }

  function formatDistance(meters) {
    if (meters < 995) return "على بعد " + Math.round(meters) + " متر تقريبًا";
    return "على بعد " + (meters / 1000).toFixed(1).replace(".", "٫") + " كم تقريبًا";
  }

  // استعلام Overpass: أماكن عبادة المسلمين + مبانٍ موسومة مساجد (قد ينقصها وسم العبادة)
  function buildQuery(lat, lon, radius) {
    var around = "(around:" + radius + "," + lat + "," + lon + ")";
    return "[out:json][timeout:25];(" +
      'nwr["amenity"="place_of_worship"]["religion"="muslim"]' + around + ";" +
      'nwr["building"="mosque"]' + around + ";" +
      ");out center tags 200;";
  }

  // تحويل عناصر Overpass إلى قائمة مرتبة بالأقرب، بلا تكرار
  function parseElements(elements, lat, lon) {
    var seen = {};
    var list = [];
    (Array.isArray(elements) ? elements : []).forEach(function (e) {
      if (!e || typeof e !== "object") return;
      var point = e.center || e;
      point = { lat: Number(point.lat), lon: Number(point.lon) };
      if (!isFinite(point.lat) || !isFinite(point.lon) ||
          Math.abs(point.lat) > 90 || Math.abs(point.lon) > 180) return;
      if (["node", "way", "relation"].indexOf(e.type) === -1 ||
          !/^\d+$/.test(String(e.id))) return;
      var key = e.type + "/" + e.id;
      var coordKey = point.lat.toFixed(5) + "," + point.lon.toFixed(5);
      if (seen[key] || seen[coordKey]) return;
      seen[key] = true; seen[coordKey] = true;
      var tags = e.tags || {};
      var deg = bearing(lat, lon, point.lat, point.lon);
      list.push({
        id: e.id,
        type: e.type,
        name: String(tags["name:ar"] || tags.name || tags["name:en"] ||
          "مسجد (بلا اسم في الخريطة)"),
        lat: point.lat,
        lon: point.lon,
        distance: haversine(lat, lon, point.lat, point.lon),
        bearing: deg,
        direction: compassName(deg)
      });
    });
    list.sort(function (a, b) { return a.distance - b.distance; });
    return list;
  }

  // ---------- أدوات واجهة صغيرة ----------
  function el(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text != null) node.textContent = text;
    return node;
  }

  // طلب واحد لمرآة واحدة مع مهلة زمنية
  function fetchFrom(endpoint, query) {
    var controller = (typeof AbortController !== "undefined") ? new AbortController() : null;
    var timer = controller ? setTimeout(function () { controller.abort(); }, TIMEOUT_MS) : null;
    return fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "data=" + encodeURIComponent(query),
      signal: controller ? controller.signal : undefined
    }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status); // ازدحام/خطأ: نجرب المرآة التالية
      return r.json(); // رد غير JSON (صفحة خطأ) سيرمي هنا أيضًا
    }).then(function (j) {
      if (timer) clearTimeout(timer);
      if (!j || !Array.isArray(j.elements)) throw new Error("bad response");
      return j.elements;
    }).catch(function (err) {
      if (timer) clearTimeout(timer);
      throw err;
    });
  }

  // تجربة المرايا بالترتيب حتى تنجح واحدة
  function fetchMosques(lat, lon, radius) {
    var query = buildQuery(lat, lon, radius);
    var attempt = function (i) {
      if (i >= ENDPOINTS.length) return Promise.reject(new Error("all endpoints failed"));
      return fetchFrom(ENDPOINTS[i], query).catch(function () { return attempt(i + 1); });
    };
    return attempt(0);
  }

  // ---------- الوحدة ----------
  function init(containerId) {
    var container = document.getElementById(containerId);
    if (!container) return;
    container.textContent = "";
    container.classList.add("feat-c");

    var myLat = null, myLon = null; // في الذاكرة فقط، لا تُحفظ على الجهاز

    container.appendChild(el("h3", "fc-title", "🕌 أقرب مسجد إليك"));
    container.appendChild(el("p", "fc-hint",
      "لن نطلب موقعك إلا عندما تضغط الزر، ولن يُحفظ على جهازك. " +
      "تُرسل إحداثياتك وقتها فقط إلى خدمة خرائط OpenStreetMap للبحث حولك."));

    var controls = el("div", "mq-controls");
    var radiusSelect = el("select", "fc-input mq-radius");
    radiusSelect.setAttribute("aria-label", "نطاق البحث حولك");
    RADII.forEach(function (r) {
      var opt = el("option", null, r < 1000 ? "حتى " + r + " متر" : "حتى " + (r / 1000) + " كم");
      opt.value = String(r);
      if (r === DEFAULT_RADIUS) opt.selected = true;
      radiusSelect.appendChild(opt);
    });
    controls.appendChild(radiusSelect);

    var searchBtn = el("button", "fc-btn mq-search", "📍 ابحث عن أقرب مسجد");
    searchBtn.type = "button";
    controls.appendChild(searchBtn);
    container.appendChild(controls);

    var status = el("p", "fc-status");
    status.setAttribute("aria-live", "polite");
    container.appendChild(status);

    var resultsBox = el("div", "mq-results");
    container.appendChild(resultsBox);

    var credit = el("p", "fc-hint mq-credit", "بيانات المساجد من مساهمي ");
    var creditLink = el("a", null, "OpenStreetMap");
    creditLink.href = "https://www.openstreetmap.org/copyright";
    creditLink.target = "_blank";
    creditLink.rel = "noopener noreferrer";
    credit.appendChild(creditLink);
    credit.appendChild(document.createTextNode(" (ODbL)، وقد ينقصها مسجد أو اسم في منطقتك."));
    container.appendChild(credit);

    function setStatus(text) { status.textContent = text; }
    function setBusy(busy) {
      searchBtn.disabled = busy;
      searchBtn.textContent = busy ? "جارٍ البحث…" : "📍 ابحث عن أقرب مسجد";
    }

    function renderResults(list, radius) {
      resultsBox.textContent = "";
      if (!list.length) {
        setStatus("لم نجد مساجد مسجلة في الخريطة ضمن " +
          (radius < 1000 ? radius + " متر" : (radius / 1000) + " كم") +
          " حولك. جرّب نطاقًا أوسع، فقد تكون بيانات منطقتك ناقصة في OpenStreetMap.");
        return;
      }
      setStatus("وجدنا " + list.length + " مسجدًا حولك، مرتبة من الأقرب:");
      list.slice(0, MAX_SHOW).forEach(function (m, i) {
        var card = el("article", "fc-card mq-card");
        var head = el("div", "mq-card-head");
        head.appendChild(el("strong", "mq-name", (i + 1) + ". " + m.name));
        head.appendChild(el("span", "mq-dist", formatDistance(m.distance)));
        card.appendChild(head);
        card.appendChild(el("p", "fc-hint",
          "الاتجاه من موقعك: " + m.direction + " (" + (Math.round(m.bearing) % 360) + "°) — مسافة مستقيمة، والطريق الفعلي قد يطول."));

        var actions = el("div", "fc-actions");
        var gmaps = el("a", "fc-btn", "الاتجاهات في Google Maps");
        gmaps.href = "https://www.google.com/maps/dir/?api=1&destination=" + m.lat + "," + m.lon;
        gmaps.target = "_blank"; gmaps.rel = "noopener noreferrer";
        actions.appendChild(gmaps);

        var osm = el("a", "fc-btn fc-btn-ghost", "على خريطة OpenStreetMap");
        osm.href = "https://www.openstreetmap.org/" + m.type + "/" + m.id;
        osm.target = "_blank"; osm.rel = "noopener noreferrer";
        actions.appendChild(osm);

        card.appendChild(actions);
        resultsBox.appendChild(card);
      });
      if (list.length > MAX_SHOW) {
        resultsBox.appendChild(el("p", "fc-hint",
          "عرضنا أقرب " + MAX_SHOW + " مسجدًا من " + list.length + "."));
      }
    }

    function runSearch() {
      var radius = Number(radiusSelect.value) || DEFAULT_RADIUS;
      setBusy(true);
      setStatus("جارٍ البحث عن المساجد حولك…");
      fetchMosques(myLat, myLon, radius).then(function (elements) {
        setBusy(false);
        renderResults(parseElements(elements, myLat, myLon), radius);
      }).catch(function () {
        setBusy(false);
        resultsBox.textContent = "";
        setStatus(navigator.onLine
          ? "خدمة الخرائط مزدحمة الآن ولم ترد، حاول مرة أخرى بعد قليل."
          : "لا يوجد اتصال بالإنترنت، والبحث عن المساجد يحتاج اتصالًا.");
      });
    }

    searchBtn.addEventListener("click", function () {
      if (navigator.onLine === false) {
        setStatus("غير متصل بالإنترنت — البحث عن أقرب مسجد يحتاج اتصالًا لخدمة الخرائط، وباقي البرنامج يعمل دون اتصال.");
        return;
      }
      if (!navigator.geolocation) {
        setStatus("هذا الجهاز أو المتصفح لا يدعم تحديد الموقع.");
        return;
      }
      setBusy(true);
      setStatus("جارٍ تحديد موقعك… وافق على إذن الموقع إن ظهر لك.");
      navigator.geolocation.getCurrentPosition(
        function (pos) {
          myLat = pos.coords.latitude;
          myLon = pos.coords.longitude;
          runSearch();
        },
        function (err) {
          setBusy(false);
          if (err && err.code === 1) {
            setStatus("رفضت إذن الموقع، فلن نبحث. إن أردت لاحقًا، اسمح بالموقع من إعدادات المتصفح ثم اضغط الزر.");
          } else if (err && err.code === 3) {
            setStatus("تأخر تحديد موقعك، حاول مرة أخرى في مكان مفتوح.");
          } else {
            setStatus("تعذر تحديد موقعك الآن، تأكد أن خدمة الموقع مفعلة وحاول مرة أخرى.");
          }
        },
        { enableHighAccuracy: false, timeout: 15000, maximumAge: 60000 }
      );
    });

    // تغيير النطاق بعد معرفة الموقع يعيد البحث فورًا (بفعل صريح منك)، وقبلها لا يرسل شيئًا
    radiusSelect.addEventListener("change", function () {
      if (myLat != null && myLon != null) runSearch();
    });

    return { _searchAt: function (lat, lon, radius) { // للاختبار اليدوي فقط
      myLat = lat; myLon = lon;
      if (radius) radiusSelect.value = String(radius);
      runSearch();
    } };
  }

  return {
    init: init,
    // للاختبار في Node فقط
    _haversine: haversine,
    _bearing: bearing,
    _compassName: compassName,
    _formatDistance: formatDistance,
    _buildQuery: buildQuery,
    _parseElements: parseElements
  };
})();
