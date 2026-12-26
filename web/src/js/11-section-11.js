
/* ================= المسبحة الكاملة (من نسخة GitHub: tasbih-data.js + tasbih.js) =================
   37 ذكرًا موثقًا في 5 تصنيفات، بحث وتصنيفات، هدف 33/100/مفتوح/مخصص،
   حفظ آخر ذكر وهدف وعدّ وتصنيف وذكر مخصص، وتصفير بتأكيد بضغطة ثانية.
   الصوت تسجيل حصن المسلم البشري للعشرة المطابقة الموثقة فقط — لا قراءة آلية أبدًا،
   ويمر بنفس مشغّل الصوت: التصغير يبقيه شغالًا والإغلاق التام فقط يوقفه. */
// بيانات المسبحة: أذكار ثابتة مصنفة، منفصلة عن منطق العدّ حتى يسهل مراجعتها وتوسيعها.
// audio لا يوضع إلا إذا كان تسجيل حصن المسلم مطابقًا للنص نفسه وموثقًا في بيانات البرنامج.
var TASBIH_DATA = [
  { id: "tasbih", title: "التسبيح والتحميد والتهليل والتكبير", icon: "🌿", items: [
    { id: "subhanallah", text: "سُبْحَانَ اللَّهِ", target: 33, source: "من الباقيات الصالحات؛ رواه مسلم" },
    { id: "alhamdulillah", text: "الْحَمْدُ لِلَّهِ", target: 33, source: "من الباقيات الصالحات؛ رواه مسلم" },
    { id: "allahu-akbar", text: "اللَّهُ أَكْبَرُ", target: 33, source: "من الباقيات الصالحات؛ رواه مسلم" },
    { id: "la-ilaha-illallah", text: "لَا إِلَهَ إِلَّا اللَّهُ", target: 100, source: "أفضل الذكر؛ رواه الترمذي وابن ماجه" },
    { id: "subhanallah-wa-bihamdih", text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", target: 100, audio: { hisn: 91 }, source: "رواه مسلم — حصن المسلم" },
    { id: "subhanallah-al-azim", text: "سُبْحَانَ اللَّهِ الْعَظِيمِ", target: 100, source: "كلمتان خفيفتان على اللسان ثقيلتان في الميزان؛ متفق عليه" },
    { id: "two-words", text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ", target: 100, source: "متفق عليه" },
    { id: "subhanallah-alhamdulillah", text: "سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ", target: 100, source: "تملآن ما بين السماوات والأرض؛ رواه مسلم" },
    { id: "baqiyat", text: "سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ", target: 100, source: "أحب الكلام إلى الله؛ رواه مسلم" },
    { id: "tahlil-complete", text: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ", target: 100, audio: { hisn: 93 }, source: "متفق عليه — حصن المسلم" },
    { id: "subhanallah-count", text: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ: عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ", target: 3, audio: { hisn: 94 }, source: "رواه مسلم — حصن المسلم" },
    { id: "raditu", text: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا", target: 3, audio: { hisn: 87 }, source: "رواه أبو داود — حصن المسلم" }
  ]},
  { id: "istighfar", title: "الاستغفار والتوبة", icon: "🤲", items: [
    { id: "astaghfirullah", text: "أَسْتَغْفِرُ اللَّهَ", target: 100, source: "كان النبي ﷺ يستغفر في اليوم أكثر من سبعين مرة؛ رواه البخاري" },
    { id: "astaghfirullah-wa-atub", text: "أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ", target: 100, audio: { hisn: 96 }, source: "متفق عليه — حصن المسلم" },
    { id: "astaghfirullah-al-azim", text: "أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ، الْحَيَّ الْقَيُّومَ، وَأَتُوبُ إِلَيْهِ", target: 100, source: "رواه أبو داود والترمذي" },
    { id: "rabbi-ighfir-li", text: "رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ، إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ", target: 100, source: "رواه أبو داود والترمذي وابن ماجه" },
    { id: "sayyid-istighfar", text: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ", target: 1, audio: { hisn: 79 }, source: "سيد الاستغفار — رواه البخاري، حصن المسلم" },
    { id: "ghufranak", text: "غُفْرَانَكَ", target: 100, source: "كان النبي ﷺ يقولها عند الخروج من الخلاء؛ رواه أبو داود والترمذي" },
    { id: "allahumma-ighfir-li", text: "اللَّهُمَّ اغْفِرْ لِي وَارْحَمْنِي وَاهْدِنِي وَعَافِنِي وَارْزُقْنِي", target: 100, source: "رواه مسلم" }
  ]},
  { id: "hawqala", title: "الحوقلة والحسبلة والتوكل", icon: "🛡️", items: [
    { id: "hawqala", text: "لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", target: 100, source: "كنز من كنوز الجنة؛ متفق عليه" },
    { id: "hasbunallah", text: "حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ", target: 100, source: "آل عمران 173؛ وقالها النبي ﷺ وأصحابه، رواه البخاري" },
    { id: "hasbiyallah", text: "حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ", target: 7, audio: { hisn: 83 }, source: "حصن المسلم" },
    { id: "tawakkaltu", text: "بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ", target: 100, source: "رواه أبو داود والترمذي — حصن المسلم" },
    { id: "mashaallah", text: "مَا شَاءَ اللَّهُ، لَا قُوَّةَ إِلَّا بِاللَّهِ", target: 100, source: "الكهف 39" },
    { id: "innalillah", text: "إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ", target: 100, source: "البقرة 156؛ وفي المصيبة رواه مسلم" }
  ]},
  { id: "salawat", title: "الصلاة على النبي ﷺ", icon: "ﷺ", items: [
    { id: "salat-salam", text: "اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ", target: 100, audio: { hisn: 98 }, source: "حصن المسلم" },
    { id: "salat-barakat", text: "اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ", target: 100, source: "صيغة ثابتة المعنى في الصلاة والسلام والبركة عليه ﷺ" },
    { id: "salat-ibrahimiyya", text: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ. اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ", target: 10, source: "متفق عليه" }
  ]},
  { id: "dua", title: "أدعية وأذكار جامعة", icon: "✨", items: [
    { id: "bismillah", text: "بِسْمِ اللَّهِ", target: 100, source: "التسمية ثابتة في مواضع كثيرة من السنة" },
    { id: "hamd-rabb", text: "الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ", target: 100, source: "الفاتحة 2" },
    { id: "yunus", text: "لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ، إِنِّي كُنْتُ مِنَ الظَّالِمِينَ", target: 100, source: "دعوة ذي النون؛ رواه الترمذي" },
    { id: "ya-dhal-jalal", text: "يَا ذَا الْجَلَالِ وَالْإِكْرَامِ", target: 100, source: "ألظّوا بها؛ رواه الترمذي" },
    { id: "ya-hayy", text: "يَا حَيُّ يَا قَيُّومُ، بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ", target: 100, audio: { hisn: 88 }, source: "رواه الحاكم وصححه ووافقه الذهبي — حصن المسلم" },
    { id: "ya-muqallib", text: "يَا مُقَلِّبَ الْقُلُوبِ، ثَبِّتْ قَلْبِي عَلَى دِينِكَ", target: 100, source: "رواه الترمذي" },
    { id: "kaffarat-majlis", text: "سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ", target: 100, source: "كفارة المجلس؛ رواه أبو داود والترمذي" },
    { id: "allahumma-ainni", text: "اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ", target: 100, audio: { hisn: 59 }, source: "رواه أبو داود — حصن المسلم" },
    { id: "afw-afiya", text: "اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ", target: 100, source: "رواه أبو داود وابن ماجه — حصن المسلم" }
  ]}
];

var tbResetArmed = false, tbResetTimer = null;
var tb = load(LS.tasbeeh, {});
if (!tb || typeof tb !== "object") tb = {};
var tbHadSaved = Object.keys(tb).length > 0;
/* ترحيل الحالة القديمة {text,target,count}: نص غير الافتراضي = ذكر مخصص محفوظ */
if (!tb.id) {
  if (typeof tb.text === "string" && tb.text.trim() && tb.text.trim() !== "سُبْحَانَ اللَّهِ") {
    tb.id = "custom"; tb.customText = tb.text.trim(); tb.source = "ذكر مخصص منك"; tb.audio = null;
  } else tb.id = "subhanallah";
}
if (typeof tb.text !== "string" || !tb.text) tb.text = "سُبْحَانَ اللَّهِ";
if (typeof tb.source !== "string") tb.source = "";
if (!tb.audio || typeof tb.audio !== "object") tb.audio = null;
if (typeof tb.category !== "string" || !tb.category) tb.category = "all";
if (typeof tb.customText !== "string") tb.customText = "";
tb.target = (tb.target === 0) ? 0 : Math.max(1, Math.min(100000, Math.floor(Number(tb.target)) || 100));
tb.count = Math.max(0, Math.floor(Number(tb.count)) || 0);
if (!tb.counts || typeof tb.counts !== "object") tb.counts = {};
if (tb.count > 0 && !tb.counts[tb.id]) tb.counts[tb.id] = tb.count;
if (tb.target > 0 && tb.count > tb.target) tb.count = tb.target;

var tbItemsCache = null;
function tbAllItems(){
  if (tbItemsCache) return tbItemsCache;
  var out = [];
  TASBIH_DATA.forEach(function(cat){
    cat.items.forEach(function(item){
      out.push({ cat:cat, item:item,
        hay: tbNormalize(item.text + " " + cat.title + " " + item.source) });
    });
  });
  tbItemsCache = out;
  return out;
}
function tbFind(id){
  var found = null;
  tbAllItems().forEach(function(e){ if (e.item.id === id) found = e; });
  return found;
}
function tbNormalize(t){
  return String(t || "").replace(/[٠-٩]/g, function(d){ return "٠١٢٣٤٥٦٧٨٩".indexOf(d); })
    .replace(/[۰-۹]/g, function(d){ return "۰۱۲۳۴۵۶۷۸۹".indexOf(d); })
    .replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g, "")
    .replace(/[ٱإأآ]/g, "ا").replace(/ؤ/g, "و").replace(/ئ/g, "ي").replace(/ء/g, "")
    .replace(/ى/g, "ي").replace(/ة/g, "ه").trim();
}
/* إن كان المحفوظ ذكرًا جاهزًا، حدّث نصه ومصدره وصوته من البيانات الحالية */
(function(){
  var cur = tbFind(tb.id);
  if (cur){ tb.text = cur.item.text; tb.source = cur.item.source || ""; tb.audio = cur.item.audio || null;
    if (!tbHadSaved) tb.target = cur.item.target || 100; }
  else if (tb.id !== "custom"){ tb.id = "subhanallah"; var d = tbFind(tb.id);
    if (d){ tb.text = d.item.text; tb.source = d.item.source || ""; tb.audio = d.item.audio || null; } }
  if (!TASBIH_DATA.some(function(c){ return c.id === tb.category; })) tb.category = "all";
})();

var tbTargetBtns = null, tbEls = null;
/* رسم العدّة وحدها: الرقم والحلقة وكلمة الإتمام، بعناصر مخزنة مرة واحدة.
   هذا كل ما يحدث مع كل ضغطة، فيظهر الرقم الجديد في إطار اللمس نفسه. */
function tbPaintCount(){
  if (!tbEls) tbEls = { num:$("tbNum"), of:$("tbOf"), word:$("tbWord"),
                        btn:$("tbBtn"), ring:$("tbRing") };
  var finished = tb.target > 0 && tb.count >= tb.target;
  setTextIfChanged(tbEls.num, finished ? "✓" : String(tb.count));
  setTextIfChanged(tbEls.of, tb.target > 0 ? "من " + tb.target : "عدّ مفتوح ∞");
  setTextIfChanged(tbEls.word, finished ? "تمّ بحمد الله" : "سَبِّح");
  if (tbEls.btn.classList.contains("done") !== finished)
    tbEls.btn.classList.toggle("done", finished);
  tbEls.btn.setAttribute("aria-label", "عَدّ المسبحة، " + tb.count +
    (tb.target > 0 ? " من " + tb.target : "، عدّ مفتوح"));
  var ratio = tb.target > 0 ? Math.min(1, tb.count / tb.target) : (tb.count % 100) / 100;
  tbEls.ring.style.strokeDashoffset = CIRC * (1 - ratio);
  return finished;
}
function renderTasbeeh(){
  var cur = $("tbCurrentText");
  setTextIfChanged(cur, tb.text);
  var curCls = "tb-text" + (tb.text.length > 90 ? " long" : "");
  if (cur.className !== curCls) cur.className = curCls;
  setTextIfChanged($("tbCurrentSource"), tb.source ? "المصدر: " + tb.source : "");
  tbPaintCount();
  var targetInput = $("tbTarget"), textInput = $("tbText");
  var targetVal = tb.target > 0 ? String(tb.target) : "";
  if (document.activeElement !== targetInput && targetInput.value !== targetVal)
    targetInput.value = targetVal;
  if (document.activeElement !== textInput && textInput.value !== (tb.customText || ""))
    textInput.value = tb.customText || "";
  var audioBtn = $("tbAudioBtn");
  if (audioBtn.hidden === !!tb.audio) audioBtn.hidden = !tb.audio;
  audioBtn.dataset.playKey = "tasbih:" + tb.id;
  audioBtn.dataset.ppBase = "استمع";
  if (window.PlayState) PlayState.paint();

  var resetBtn = $("tbReset");
  setTextIfChanged(resetBtn, tbResetArmed ? "اضغط مرة أخرى للتأكيد" : "↺ تصفير المسبحة");
  if (resetBtn.classList.contains("armed") !== tbResetArmed)
    resetBtn.classList.toggle("armed", tbResetArmed);
  if (!tbTargetBtns)
    tbTargetBtns = Array.prototype.slice.call(document.querySelectorAll("[data-tb-target]"));
  tbTargetBtns.forEach(function(btn){
    var active = Number(btn.getAttribute("data-tb-target")) === tb.target;
    var pressed = active ? "true" : "false";
    if (btn.getAttribute("aria-pressed") !== pressed)
      btn.setAttribute("aria-pressed", pressed);
  });
  save(LS.tasbeeh, tb);
}
function tbRenderCats(){
  var box = $("tbCats");
  box.textContent = "";
  var frag = document.createDocumentFragment();
  [{ id:"all", title:"الكل", icon:"📿" }].concat(TASBIH_DATA).forEach(function(cat){
    var btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = cat.icon + " " + cat.title;
    btn.className = "tb-chip" + (tb.category === cat.id ? " active" : "");
    btn.setAttribute("aria-pressed", tb.category === cat.id ? "true" : "false");
    btn.addEventListener("click", function(){
      tb.category = cat.id;
      tbRenderCats(); tbRenderList(); save(LS.tasbeeh, tb);
    });
    frag.appendChild(btn);
  });
  box.appendChild(frag);
}
function tbRenderList(){
  var query = tbNormalize($("tbSearch").value);
  var entries = tbAllItems().filter(function(e){
    var inCat = tb.category === "all" || e.cat.id === tb.category;
    return inCat && (!query || e.hay.indexOf(query) !== -1);
  });
  var list = $("tbList");
  list.textContent = "";
  $("tbCount").textContent = entries.length + " ذكرًا";
  if (!entries.length){
    var empty = document.createElement("p");
    empty.className = "tb-empty";
    empty.textContent = "لا توجد نتائج مطابقة، جرّب كلمة أخرى.";
    list.appendChild(empty);
    return;
  }
  var frag = document.createDocumentFragment();
  entries.forEach(function(e){
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "tb-item" + (tb.id === e.item.id ? " active" : "");
    var text = document.createElement("span");
    text.textContent = e.item.text;
    var meta = document.createElement("small");
    meta.textContent = e.cat.title + " · هدف مقترح " + e.item.target +
      " · " + e.item.source + (e.item.audio ? " · 🔊" : "");
    btn.appendChild(text); btn.appendChild(meta);
    btn.addEventListener("click", function(){ tbSelect(e); });
    frag.appendChild(btn);
  });
  list.appendChild(frag);
}
function tbSelect(entry){
  if (typeof AzkarAudio !== "undefined") AzkarAudio.stop();
  tb.counts[tb.id] = tb.count; /* حفظ العد الجزئي قبل الانتقال */
  tb.id = entry.item.id;
  tb.text = entry.item.text;
  tb.source = entry.item.source || "";
  tb.audio = entry.item.audio || null;
  tb.target = entry.item.target || 100;
  tb.count = Math.min(tb.target, Math.max(0, Math.floor(Number(tb.counts[tb.id])) || 0));
  tbResetArmed = false;
  renderTasbeeh(); tbRenderList();
}
press($("tbBtn"), function(){
  if (tb.target > 0 && tb.count >= tb.target){ toast("أتممت الهدف، تقبّل الله منك 🌿"); return; }
  tb.count++;
  tb.counts[tb.id] = tb.count;
  var wasArmed = tbResetArmed;
  tbResetArmed = false;
  /* الرقم والحلقة فورًا في نفس إطار اللمس؛ الحفظ مجمّع ومؤجل،
     والصوت والاهتزاز لا يحجزان العدّ ولا يتراكمان. */
  var finishedNow = tbPaintCount();
  buzz(finishedNow ? [60, 60, 120] : 18);
  if (typeof AppSounds !== "undefined"){
    if (finishedNow || tb.count % 33 === 0 || tb.count % 100 === 0)
      AppSounds.complete();
    else AppSounds.tick();
  }
  if (finishedNow){ toast("أتممت المسبحة، تقبّل الله منك 🌿"); renderTasbeeh(); }
  else if (wasArmed) renderTasbeeh();
  else save(LS.tasbeeh, tb);
});
document.querySelectorAll("[data-tb-target]").forEach(function(btn){
  btn.addEventListener("click", function(){
    tb.target = Number(btn.getAttribute("data-tb-target")) || 0;
    if (tb.target > 0) tb.count = Math.min(tb.count, tb.target);
    tb.counts[tb.id] = tb.count;
    tbResetArmed = false; renderTasbeeh();
  });
});
$("tbTarget").addEventListener("change", function(e){
  var v = Math.floor(Number(e.target.value));
  tb.target = (isFinite(v) && v > 0) ? Math.min(v, 100000) : 0; /* فارغ/صفر = عدّ مفتوح */
  if (tb.target > 0) tb.count = Math.min(tb.count, tb.target);
  tb.counts[tb.id] = tb.count;
  tbResetArmed = false; renderTasbeeh();
});
$("tbUseCustom").addEventListener("click", function(){
  var text = AzkarSecurity.cleanText($("tbText").value, 200).trim();
  if (!text){ toast("اكتب الذكر المخصص أولًا"); return; }
  if (typeof AzkarAudio !== "undefined") AzkarAudio.stop();
  tb.counts[tb.id] = tb.count;
  tb.id = "custom"; tb.text = text; tb.source = "ذكر مخصص منك";
  tb.audio = null; tb.customText = text;
  tb.count = Math.max(0, Math.floor(Number(tb.counts.custom)) || 0);
  tbResetArmed = false;
  renderTasbeeh(); tbRenderList();
});
$("tbAudioBtn").addEventListener("click", function(){
  if (!tb.audio || typeof AzkarAudio === "undefined") return;
  AzkarAudio.playItem({ audio: tb.audio }, "tasbih:" + tb.id);
  renderTasbeeh();
});
$("tbReset").addEventListener("click", function(){
  if (!tbResetArmed){
    tbResetArmed = true; renderTasbeeh();
    clearTimeout(tbResetTimer);
    tbResetTimer = setTimeout(function(){ tbResetArmed = false; renderTasbeeh(); }, 3000);
    return;
  }
  clearTimeout(tbResetTimer);
  tbResetArmed = false; tb.count = 0; tb.counts[tb.id] = 0; renderTasbeeh();
  toast("تم تصفير المسبحة");
});
var tbSearchRaf = 0;
$("tbSearch").addEventListener("input", function(){
  /* تجميع ضربات المفاتيح: إعادة بناء القائمة مرة واحدة في الإطار التالي */
  if (tbSearchRaf) return;
  tbSearchRaf = requestAnimationFrame(function(){ tbSearchRaf = 0; tbRenderList(); });
});
tbRenderCats();
tbRenderList();

/* ================= prayer times + location =================
   ترتيب أول فتح: بوابة الموقع أولًا (صفحة كاملة وحدها)، ثم صفحة
   التسجيل، ثم الرئيسية. عند السماح نعرف المنطقة والمدينة والدولة بعكس
   ترميز OpenStreetMap/Photon، ونجلب المواقيت من Aladhan بالإحداثيات
   وطريقة حساب بلدك (مصر/قطر/السعودية/المغرب/الإمارات وغيرها) ومنطقتك
   الزمنية، ونعرض تأكيدًا بالمكان والمواقيت قبل التسجيل، ونحفظ كل ذلك
   على الجهاز للحساب المحلي دون اتصال بعدها. لو موقع الهاتف مقفول أو
   الإذن مرفوض نقف عند البوابة برسالة تفعيل وزر «حاول تاني» يعيد الكشف
   فورًا، بلا تقدم تلقائي وبلا رفض نهائي محفوظ وبلا مواقيت عشوائية؛
   والمخرج الوحيد غير النجاح اختيار صريح: مدينة يدوية أو «ليس الآن». */
var Prayer = (function () {
  "use strict";
  var NAMES = { Fajr:"الفجر", Sunrise:"الشروق", Dhuhr:"الظهر", Asr:"العصر", Maghrib:"المغرب", Isha:"العشاء" };
  var ORDER = ["Fajr","Sunrise","Dhuhr","Asr","Maghrib","Isha"];
  /* أيقونة هادئة لكل صلاة في شريط الرئيسية */
  var PRAYER_ICONS = {
    Fajr:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><path d="M5 18a7 7 0 0 1 14 0"/><path d="M12 5V3M5.6 8.6L4.2 7.2M18.4 8.6l1.4-1.4M3 21h18"/></svg>',
    Sunrise:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18a6 6 0 0 1 12 0"/><path d="M12 9V4M9 6.5L12 3.5l3 3M3 21h18"/></svg>',
    Dhuhr:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4"/></svg>',
    Asr:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="9" cy="9" r="3.4"/><path d="M9 2.8v1.7M2.8 9h1.7M4.6 4.6l1.2 1.2"/><path d="M7 20h13a4 4 0 0 0-.6-7.9A5.5 5.5 0 0 0 8.6 14 3.6 3.6 0 0 0 7 20z"/></svg>',
    Maghrib:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 18a6 6 0 0 1 12 0"/><path d="M12 4v5M9 6.5l3 3 3-3M3 21h18"/></svg>',
    Isha:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M20 13.5A8.5 8.5 0 1 1 10.5 4 6.8 6.8 0 0 0 20 13.5z"/></svg>'
  };
  var CACHE_KEY = "azkar_prayer_cache_v2";
  var PLACE_KEY = "azkar_prayer_place";
  var METHOD_KEY = "azkar_prayer_method";
  var SCHOOL_KEY = "azkar_prayer_school";
  var ADJUST_KEY = "azkar_prayer_adjust";
  var CONSENT_KEY = "azkar_location_consent_v1";
  function savedSchool(){ try { return localStorage.getItem(SCHOOL_KEY) === "1" ? 1 : 0; } catch(e){ return 0; } }
  function savedAdjust(){
    var out = {};
    try {
      var raw = JSON.parse(localStorage.getItem(ADJUST_KEY) || "{}") || {};
      ORDER.forEach(function(k){
        var v = Math.round(Number(raw[k])) || 0;
        out[k] = Math.max(-30, Math.min(30, v));
      });
    } catch(e){ ORDER.forEach(function(k){ out[k] = 0; }); }
    return out;
  }
  var TZ_METHOD = {
    "Asia/Dubai":16, "Africa/Cairo":5, "Asia/Riyadh":4,
    "Asia/Qatar":10, "Asia/Kuwait":9, "Asia/Bahrain":8, "Asia/Muscat":8,
    "Asia/Karachi":1, "Asia/Dhaka":1, "Asia/Kolkata":1, "Asia/Calcutta":1,
    "Asia/Kabul":1, "Asia/Singapore":11,
    "Europe/Istanbul":13, "Asia/Istanbul":13, "Europe/Moscow":14,
    "Asia/Kuala_Lumpur":17, "Asia/Jakarta":20, "Africa/Tunis":18,
    "Africa/Algiers":19, "Africa/Casablanca":21, "Asia/Amman":23,
    "Europe/Paris":12, "Europe/Lisbon":22, "Asia/Tehran":7,
    "Europe/London":15
  };
  var COUNTRY_METHOD = {
    AE:16, EG:5, SA:4, QA:10, KW:9, BH:8, OM:8, JO:23,
    TN:18, DZ:19, MA:21, TR:13, MY:17, ID:20, SG:11,
    PK:1, BD:1, IN:1, AF:1, IR:7, RU:14, FR:12, PT:22,
    US:2, CA:2, GB:15, AU:15, NZ:15
  };
  var COUNTRY_NAME_CODE = {
    "uae":"AE", "united arab emirates":"AE", "الإمارات":"AE", "الامارات":"AE",
    "الإمارات العربية المتحدة":"AE", "egypt":"EG", "مصر":"EG",
    "saudi arabia":"SA", "ksa":"SA", "السعودية":"SA", "المملكة العربية السعودية":"SA",
    "qatar":"QA", "قطر":"QA", "kuwait":"KW", "الكويت":"KW",
    "bahrain":"BH", "البحرين":"BH", "oman":"OM", "عمان":"OM", "عُمان":"OM",
    "jordan":"JO", "الأردن":"JO", "الاردن":"JO", "tunisia":"TN", "تونس":"TN",
    "algeria":"DZ", "الجزائر":"DZ", "morocco":"MA", "المغرب":"MA",
    "turkey":"TR", "türkiye":"TR", "تركيا":"TR", "malaysia":"MY", "ماليزيا":"MY",
    "indonesia":"ID", "إندونيسيا":"ID", "اندونيسيا":"ID",
    "singapore":"SG", "سنغافورة":"SG", "pakistan":"PK", "باكستان":"PK",
    "bangladesh":"BD", "بنغلاديش":"BD", "india":"IN", "الهند":"IN",
    "afghanistan":"AF", "أفغانستان":"AF", "iran":"IR", "إيران":"IR", "ايران":"IR",
    "russia":"RU", "روسيا":"RU", "france":"FR", "فرنسا":"FR",
    "portugal":"PT", "البرتغال":"PT", "united states":"US", "usa":"US",
    "us":"US", "أمريكا":"US", "امريكا":"US", "الولايات المتحدة":"US",
    "canada":"CA", "كندا":"CA", "united kingdom":"GB", "uk":"GB",
    "بريطانيا":"GB", "المملكة المتحدة":"GB", "australia":"AU", "أستراليا":"AU",
    "new zealand":"NZ", "نيوزيلندا":"NZ"
  };
  var COUNTRY_QUERY_NAME = {
    AE:"United Arab Emirates", EG:"Egypt", SA:"Saudi Arabia", QA:"Qatar",
    KW:"Kuwait", BH:"Bahrain", OM:"Oman", JO:"Jordan", TN:"Tunisia",
    DZ:"Algeria", MA:"Morocco", TR:"Turkey", MY:"Malaysia", ID:"Indonesia",
    SG:"Singapore", PK:"Pakistan", BD:"Bangladesh", IN:"India", AF:"Afghanistan",
    IR:"Iran", RU:"Russia", FR:"France", PT:"Portugal", US:"United States",
    CA:"Canada", GB:"United Kingdom", AU:"Australia", NZ:"New Zealand"
  };
  /* منطقة زمنية مبدئية لمدينة مختارة يدويًا، حتى تُحسب المواقيت فورًا
     ولو تأخر خادم المواقيت؛ ويؤكدها Aladhan ويستبدلها عند وصوله. */
  var COUNTRY_TZ = {
    AE:"Asia/Dubai", EG:"Africa/Cairo", SA:"Asia/Riyadh", QA:"Asia/Qatar",
    KW:"Asia/Kuwait", BH:"Asia/Bahrain", OM:"Asia/Muscat", JO:"Asia/Amman",
    TN:"Africa/Tunis", DZ:"Africa/Algiers", MA:"Africa/Casablanca",
    TR:"Europe/Istanbul", MY:"Asia/Kuala_Lumpur", SG:"Asia/Singapore",
    PK:"Asia/Karachi", BD:"Asia/Dhaka", IN:"Asia/Kolkata", AF:"Asia/Kabul",
    IR:"Asia/Tehran", FR:"Europe/Paris", PT:"Europe/Lisbon", GB:"Europe/London"
  };
  var METHOD_NAMES = { 0:"الجعفري (قم)", 1:"كراتشي", 2:"أمريكا الشمالية ISNA", 3:"رابطة العالم الإسلامي", 4:"أم القرى", 5:"الهيئة المصرية", 7:"طهران", 8:"الخليج", 9:"الكويت", 10:"قطر", 11:"سنغافورة", 12:"اتحاد منظمات فرنسا UOIF", 13:"تركيا", 14:"روسيا", 15:"لجنة رؤية الهلال", 16:"دبي (الإمارات)", 17:"ماليزيا JAKIM", 18:"تونس", 19:"الجزائر", 20:"إندونيسيا", 21:"المغرب", 22:"لشبونة (البرتغال)", 23:"الأردن" };

  var state = {
    timings:null, label:"", timezone:null, method:null,
    dateISO:null, fetchedAt:null, fromCache:false,
    tomorrowFajrEpoch:null, tomorrowFajrTime:null,
    fetching:false, lastFetchAt:0, place:null,
    consent:null, locating:false, watchId:null, clearArmed:false,
    locationBlocked:false, citySearching:false,
    locationMessage:"", refreshQueuedReason:null, refreshWaiters:[]
  };

  function el(id){ return document.getElementById(id); }
  function pad(n){ return String(n).padStart(2,"0"); }
  function deviceTz(){
    try { return Intl.DateTimeFormat().resolvedOptions().timeZone || null; } catch(e){ return null; }
  }
  var dtfCache = {};
  function dtf(key, locale, opts){
    if (!dtfCache[key]) dtfCache[key] = new Intl.DateTimeFormat(locale, opts);
    return dtfCache[key];
  }
  function dateISOInTz(tz, when){
    var d = when || new Date();
    if (!tz) return d.getFullYear() + "-" + pad(d.getMonth()+1) + "-" + pad(d.getDate());
    try {
      var parts = dtf("iso|" + tz, "en-CA", { timeZone:tz, year:"numeric", month:"2-digit", day:"2-digit" }).formatToParts(d);
      var m = {};
      parts.forEach(function(p){ m[p.type] = p.value; });
      return m.year + "-" + m.month + "-" + m.day;
    } catch(e){ return dateISOInTz(null, d); }
  }
  function addDaysISO(iso, days){
    var p = iso.split("-").map(Number);
    var d = new Date(Date.UTC(p[0], p[1]-1, p[2]+days));
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth()+1) + "-" + pad(d.getUTCDate());
  }
  function apiDate(iso){ var p = iso.split("-"); return p[2] + "-" + p[1] + "-" + p[0]; }

  var zonedMemo = {};
  function zonedEpoch(iso, hhmm, tz){
    var memoKey = iso + "|" + hhmm + "|" + (tz || "");
    if (memoKey in zonedMemo) return zonedMemo[memoKey];
    var result = zonedEpochCalc(iso, hhmm, tz);
    if (Object.keys(zonedMemo).length > 400) zonedMemo = {};
    zonedMemo[memoKey] = result;
    return result;
  }
  function zonedEpochCalc(iso, hhmm, tz){
    var dp = iso.split("-").map(Number), tp = hhmm.split(":").map(Number);
    if (!tz) return new Date(dp[0], dp[1]-1, dp[2], tp[0], tp[1], 0, 0).getTime();
    var guess = Date.UTC(dp[0], dp[1]-1, dp[2], tp[0], tp[1], 0);
    try {
      for (var i = 0; i < 2; i++){
        var parts = dtf("zoned|" + tz, "en-US", {
          timeZone:tz, hourCycle:"h23", year:"numeric", month:"2-digit",
          day:"2-digit", hour:"2-digit", minute:"2-digit", second:"2-digit"
        }).formatToParts(new Date(guess));
        var m = {};
        parts.forEach(function(p){ m[p.type] = Number(p.value); });
        var asUTC = Date.UTC(m.year, m.month-1, m.day, m.hour, m.minute, m.second);
        var diff = Date.UTC(dp[0], dp[1]-1, dp[2], tp[0], tp[1], 0) - asUTC;
        if (diff === 0) break;
        guess += diff;
      }
    } catch(e){ return new Date(dp[0], dp[1]-1, dp[2], tp[0], tp[1], 0, 0).getTime(); }
    return guess;
  }

  function savedMethod(){
    try { return localStorage.getItem(METHOD_KEY); } catch(e){ return null; }
  }
  function countryCodeOf(place){
    if (!place) return "";
    var code = String(place.countryCode || "").trim().toUpperCase();
    if (/^[A-Z]{2}$/.test(code)) return code;
    var country = String(place.country || "").trim().toLowerCase();
    return COUNTRY_NAME_CODE[country] || "";
  }
  function methodForCountry(code){
    code = String(code || "").trim().toUpperCase();
    return COUNTRY_METHOD[code] || null;
  }
  function chosenMethod(tzHint, placeHint){
    var saved = savedMethod();
    if (saved && saved !== "auto" && METHOD_NAMES[Number(saved)]) return Number(saved);
    var place = placeHint || state.place;
    var byCountry = methodForCountry(countryCodeOf(place));
    if (byCountry) return byCountry;
    var tz = tzHint || (place && place.timezone) || state.timezone || deviceTz();
    if (tz && TZ_METHOD[tz]) return TZ_METHOD[tz];
    if (tz && /^(America|Canada)\//.test(tz)) return 2;
    if (tz && /^Australia\//.test(tz)) return 15;
    if (tz && /^Europe\//.test(tz)) return 3;
    return 3;
  }

  /* حساب المواقيت محليًا على الجهاز من آخر إحداثيات محفوظة، بنفس طريقة
     الحساب والمذهب المختارين؛ التعديلات بالدقائق تُطبق في prayerEpochs.
     الصوت وحده يبقى خارجيًا، أما المواقيت فلا تحتاج نت بعد حفظ الموقع. */
  var METHOD_PARAMS = {
    0:{fajr:16,maghribAngle:4,isha:14}, 1:{fajr:18,isha:18},
    2:{fajr:15,isha:15}, 3:{fajr:18,isha:17},
    4:{fajr:18.5,ishaMinutes:90,ramadanIshaMinutes:120},
    5:{fajr:19.5,isha:17.5}, 7:{fajr:17.7,maghribAngle:4.5,isha:14},
    8:{fajr:19.5,ishaMinutes:90}, 9:{fajr:18,isha:17.5},
    10:{fajr:18,ishaMinutes:90}, 11:{fajr:20,isha:18},
    12:{fajr:12,isha:12}, 13:{fajr:18,isha:17,offsets:{Sunrise:-7,Dhuhr:5,Asr:4,Maghrib:7}},
    14:{fajr:16,isha:15}, 15:{fajr:18,isha:18},
    16:{fajr:18.2,isha:18.2,offsets:{Dhuhr:3,Maghrib:3}}, 17:{fajr:20,isha:18},
    18:{fajr:18,isha:18}, 19:{fajr:18,isha:17},
    20:{fajr:20,isha:18}, 21:{fajr:19,isha:17,offsets:{Dhuhr:5,Maghrib:5}},
    22:{fajr:18,maghribMinutes:3,ishaMinutes:77,offsets:{Dhuhr:5}},
    23:{fajr:18,maghribMinutes:5,isha:18}
  };
  function rad(d){ return d * Math.PI / 180; }
  function deg(r){ return r * 180 / Math.PI; }
  function fixAngle(a){ a = a % 360; return a < 0 ? a + 360 : a; }
  function fixHour(h){ h = h % 24; return h < 0 ? h + 24 : h; }
  function tzOffsetHours(iso, tz){
    if (!tz) return -new Date().getTimezoneOffset() / 60;
    var p = iso.split("-").map(Number);
    var noonUtc = Date.UTC(p[0], p[1] - 1, p[2], 12, 0, 0);
    return (noonUtc - zonedEpoch(iso, "12:00", tz)) / 3600000;
  }
  function isRamadanIso(iso){
    try {
      var p = iso.split("-").map(Number);
      var parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", { month:"numeric" })
        .formatToParts(new Date(Date.UTC(p[0], p[1] - 1, p[2], 12)));
      for (var i = 0; i < parts.length; i++)
        if (parts[i].type === "month") return parseInt(parts[i].value, 10) === 9;
    } catch (e) {}
    return false;
  }
  function localCalc(iso, lat, lon, method, school, tz){
    lat = Number(lat); lon = Number(lon);
    if (!iso || !isFinite(lat) || !isFinite(lon) ||
        lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
    var params = METHOD_PARAMS[Number(method)] || METHOD_PARAMS[3];
    var p = iso.split("-").map(Number);
    var julian = Date.UTC(p[0], p[1] - 1, p[2], 12) / 86400000 + 2440587.5;
    var d = julian - 2451545;
    var g = fixAngle(357.529 + 0.98560028 * d);
    var q = fixAngle(280.459 + 0.98564736 * d);
    var l = fixAngle(q + 1.915 * Math.sin(rad(g)) + 0.020 * Math.sin(rad(2 * g)));
    var e = 23.439 - 0.00000036 * d;
    var ra = fixHour(deg(Math.atan2(Math.cos(rad(e)) * Math.sin(rad(l)),
      Math.cos(rad(l)))) / 15);
    var decl = deg(Math.asin(Math.sin(rad(e)) * Math.sin(rad(l))));
    var eqt = q / 15 - ra;
    if (eqt > 12) eqt -= 24;
    if (eqt < -12) eqt += 24;
    var dhuhr = 12 + tzOffsetHours(iso, tz) - lon / 15 - eqt;
    function hourAngle(altitude){
      var cosH = (Math.sin(rad(altitude)) - Math.sin(rad(decl)) * Math.sin(rad(lat))) /
        (Math.cos(rad(decl)) * Math.cos(rad(lat)));
      if (cosH < -1 || cosH > 1) return null;
      return deg(Math.acos(cosH)) / 15;
    }
    function angleTime(angle, morning){
      var h = hourAngle(-angle);
      return h === null ? null : morning ? dhuhr - h : dhuhr + h;
    }
    var sunrise = angleTime(0.833, true);
    var sunset = angleTime(0.833, false);
    if (sunrise === null || sunset === null) return null;
    var night = fixHour(sunrise - sunset);
    function highLatitude(time, angle, morning, base){
      var portion = angle / 60 * night;
      if (time === null) return morning ? base - portion : base + portion;
      var diff = morning ? fixHour(base - time) : fixHour(time - base);
      return diff > portion ? (morning ? base - portion : base + portion) : time;
    }
    var fajr = highLatitude(angleTime(params.fajr, true), params.fajr, true, sunrise);
    var maghrib = params.maghribAngle ?
      highLatitude(angleTime(params.maghribAngle, false), params.maghribAngle, false, sunset) :
      sunset + (params.maghribMinutes || 0) / 60;
    var isha;
    if (params.ishaMinutes) {
      var mins = params.ishaMinutes;
      if (params.ramadanIshaMinutes && isRamadanIso(iso)) mins = params.ramadanIshaMinutes;
      isha = maghrib + mins / 60;
    } else {
      isha = highLatitude(angleTime(params.isha, false), params.isha, false, sunset);
    }
    var asrFactor = Number(school) === 1 ? 2 : 1;
    var asrAltitude = deg(Math.atan(1 /
      (asrFactor + Math.tan(rad(Math.abs(lat - decl))))));
    var asrAngle = hourAngle(asrAltitude);
    if (asrAngle === null) return null;
    var raw = { Fajr:fajr, Sunrise:sunrise, Dhuhr:dhuhr,
                Asr:dhuhr + asrAngle, Maghrib:maghrib, Isha:isha };
    if (params.offsets) {
      ORDER.forEach(function (key) {
        if (params.offsets[key]) raw[key] += params.offsets[key] / 60;
      });
    }
    var out = {};
    for (var i = 0; i < ORDER.length; i++) {
      var key = ORDER[i], value = raw[key];
      if (!isFinite(value)) return null;
      var totalMinutes = Math.round(fixHour(value) * 60) % 1440;
      out[key] = pad(Math.floor(totalMinutes / 60)) + ":" + pad(totalMinutes % 60);
    }
    return out;
  }
  function placeCoords(place){
    if (!place) return null;
    var lat = Number(place.lat), lon = Number(place.lon);
    if (!isFinite(lat) || !isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) return null;
    /* Aladhan timingsByCity كان يرجع 8.8888888/7.7777777 كقيم وهمية؛ لا نعاملها كمكان. */
    if (Math.abs(lat - 8.8888888) < 0.000001 && Math.abs(lon - 7.7777777) < 0.000001) return null;
    return { lat:lat, lon:lon };
  }
  function cleanPlaceText(value, maxLen){
    var text = String(value == null ? "" : value).replace(/[\u0000-\u001F\u007F-\u009F<>\u200E\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g, "").trim();
    return text.slice(0, maxLen || 90);
  }
  function uniquePlaceParts(parts){
    var out = [], seen = {};
    (parts || []).forEach(function(part){
      part = cleanPlaceText(part, 90);
      if (!part) return;
      var key = part.toLowerCase().replace(/\s+/g, " ");
      if (seen[key]) return;
      /* لا نكرر «الرياض» داخل «محافظة الرياض/منطقة الرياض» في اسم العرض. */
      for (var i = 0; i < out.length; i++){
        var prev = out[i].toLowerCase();
        if (key.indexOf(prev) !== -1 && /(محافظة|منطقة|إمارة|امارة|ولاية|province|region|governorate)/i.test(part)) return;
      }
      seen[key] = true;
      out.push(part);
    });
    return out;
  }
  function buildPlaceLabel(place){
    if (!place) return "";
    if (place.label) return cleanPlaceText(place.label, 180);
    var parts = uniquePlaceParts([place.locality, place.city, place.region, place.country]);
    if (parts.length) return parts.join("، ");
    return place.type === "coords" ? "حسب موقعك" : cleanPlaceText(place.city || "", 90);
  }
  function placeIdentity(place){
    if (!place) return "";
    var coords = placeCoords(place);
    return [place.type || "", coords ? coords.lat.toFixed(3) + "," + coords.lon.toFixed(3) : "",
      place.city || "", place.countryCode || place.country || "", place.timezone || ""].join("|");
  }
  function sameFetchPlace(a, b){
    if (!a || !b) return false;
    var ac = placeCoords(a), bc = placeCoords(b);
    if (ac && bc) return distanceKm(ac.lat, ac.lon, bc.lat, bc.lon) < 1;
    return String(a.city || "").toLowerCase() === String(b.city || "").toLowerCase() &&
      String(a.country || "").toLowerCase() === String(b.country || "").toLowerCase() &&
      !!a.city;
  }
  function dispatchLocationUpdated(){
    try {
      window.dispatchEvent(new CustomEvent("azkar:location-updated", { detail:{
        place:state.place, label:state.label, timezone:state.timezone,
        method:state.method, consent:state.consent
      }}));
    } catch(e){}
  }
  function saveConsent(status){
    state.consent = status || null;
    try {
      if (status) localStorage.setItem(CONSENT_KEY, JSON.stringify({ status:status, at:Date.now() }));
      else localStorage.removeItem(CONSENT_KEY);
    } catch(e){}
  }
  function loadConsent(){
    try {
      var saved = JSON.parse(localStorage.getItem(CONSENT_KEY) || "null");
      state.consent = saved && saved.status ? String(saved.status) : null;
    } catch(e){ state.consent = null; }
    return state.consent;
  }
  function applyLocalTimings(iso, statusText){
    var coords = placeCoords(state.place);
    if (!coords) return false;
    var method = chosenMethod(state.timezone || state.place.timezone, state.place);
    var timings = localCalc(iso || dateISOInTz(state.timezone || state.place.timezone),
      coords.lat, coords.lon, method, savedSchool(), state.timezone || state.place.timezone);
    if (!timings) return false;
    state.timings = timings;
    state.method = method;
    state.dateISO = iso || dateISOInTz(state.timezone || state.place.timezone);
    state.label = placeLabel(state.place);
    state.fetchedAt = Date.now();
    state.fromCache = false;
    state.localCalc = true;
    state.staleFrom = null;
    state.tomorrowFajrEpoch = null;
    state.tomorrowFajrTime = null;
    state.tomorrowFajrApprox = false;
    if (state.place){
      state.place.method = method;
      if (!state.place.timezone) state.place.timezone = state.timezone || deviceTz() || "";
    }
    saveCache(); savePlace();
    lastRenderSig = "";
    render();
    if (statusText) setStatus(statusText);
    dispatchLocationUpdated();
    return true;
  }

  function cleanTime(t){
    var m = String(t || "").match(/^(\d{1,2}):(\d{2})/);
    if (!m) return null;
    var h = Number(m[1]), min = Number(m[2]);
    if (h > 23 || min > 59) return null;
    return pad(h) + ":" + pad(min);
  }
  function fmt12(hhmm){
    var t = cleanTime(hhmm);
    if (!t) return "--:--";
    var h = Number(t.slice(0,2)), min = t.slice(3,5);
    var suffix = h < 12 ? "ص" : "م";
    var h12 = h % 12; if (h12 === 0) h12 = 12;
    return h12 + ":" + min + " " + suffix;
  }

  function setStatus(text){
    var s = el("prayerStatus"); if (s) s.textContent = text;
    var hs = el("homePrayerStatus"); if (hs) hs.textContent = text;
  }
  function setInfo(text){
    var i = el("prayerInfo"); if (i) i.textContent = text;
    if (!state.timings){
      if (!state.place) renderNoPlace(text);
      else renderPlaceLoading(text);
    }
  }
  function renderLocationUI(){
    var actions = el("homeLocationActions");
    /* زر الموقع يبقى ظاهرًا دائمًا على الرئيسية ليقدر المستخدم يطلب الإذن أو
       يحدّث مكانه في أي وقت، حتى لو كان عنده مكان محفوظ من قبل. */
    if (actions){
      actions.hidden = false;
      actions.style.gridTemplateColumns = state.place ? "1fr" : "";
    }
    var homeLocate = el("homeLocateBtn");
    if (homeLocate) homeLocate.textContent = !state.place ?
      (state.locationBlocked ? "📍 فعّلت الإذن — حاول تاني" : "📍 تحديد موقعي") :
      state.place.type === "city" ? "📍 تغيير إلى موقعي الحالي" : "📍 تحديث موقعي";
    var homeManual = el("homeManualBtn");
    if (homeManual) homeManual.hidden = !!state.place;
    var locBtn = el("locBtn");
    if (locBtn) locBtn.textContent = !state.place ?
      (state.locationBlocked ? "📍 فعّلت الإذن — حاول تاني" : "📍 تحديد موقعي") :
      state.place.type === "city" ? "📍 تغيير إلى موقعي الحالي" : "📍 تحديث موقعي";
    var help = el("prayerLocationHelp");
    if (help) help.hidden = !(state.locationBlocked && !state.place);
    var refreshBtn = el("refreshBtn");
    if (refreshBtn) refreshBtn.disabled = !state.place;
    var clearBtn = el("clearLocationBtn");
    if (clearBtn){
      clearBtn.disabled = !state.place;
      clearBtn.textContent = state.clearArmed ? "اضغط ثانية لمسح الموقع المحفوظ" : "مسح الموقع المحفوظ";
    }
    var details = el("prayerPlaceDetails");
    if (details){
      if (!state.place) details.textContent = "";
      else {
        var bits = [];
        if (state.label) bits.push(state.label);
        if (state.timezone || state.place.timezone) bits.push("المنطقة الزمنية: " + (state.timezone || state.place.timezone));
        var method = state.method || chosenMethod(state.timezone, state.place);
        if (METHOD_NAMES[method]) bits.push("طريقة الحساب: " + METHOD_NAMES[method]);
        details.textContent = bits.join(" — ");
      }
    }
  }
  function renderNoPlace(message){
    state.locationMessage = message || state.locationMessage ||
      "حدّد موقعك أو أدخل مدينتك لتظهر مواقيت مكانك بالضبط.";
    var hp = el("homePlace"); if (hp) hp.textContent = "📍 الموقع غير محدد";
    var hn = el("homeNextName"); if (hn){ hn.textContent = "مواقيت الصلاة"; delete hn.dataset.loaded; }
    var ht = el("homeNextTime"); if (ht) ht.textContent = "";
    var hc = el("homeCountdown"); if (hc) hc.textContent = "";
    var grid = el("homePrayers");
    if (grid){
      grid.textContent = "";
      var empty = document.createElement("div");
      empty.className = "home-prayers-loading";
      empty.textContent = "حدّد موقعك أو اختر مدينتك لتظهر مواقيت الصلاة هنا.";
      grid.appendChild(empty);
    }
    var info = el("prayerInfo"); if (info) info.textContent = state.locationMessage;
    var box = el("prayerTimes"); if (box) box.textContent = "";
    var cd = el("prayerCountdown"); if (cd) cd.textContent = "";
    renderLocationUI();
  }
  function renderPlaceLoading(message){
    var label = state.label || placeLabel(state.place);
    var hp = el("homePlace"); if (hp) hp.textContent = "📍 " + label;
    var hn = el("homeNextName"); if (hn){ hn.textContent = "جارٍ جلب المواقيت…"; delete hn.dataset.loaded; }
    var ht = el("homeNextTime"); if (ht) ht.textContent = "";
    var hc = el("homeCountdown"); if (hc) hc.textContent = "";
    var grid = el("homePrayers");
    if (grid){
      grid.textContent = "";
      var loading = document.createElement("div");
      loading.className = "home-prayers-loading";
      loading.textContent = message || "جارٍ ضبط المواقيت على مكانك…";
      grid.appendChild(loading);
    }
    var info = el("prayerInfo");
    if (info) info.textContent = (label ? label + " — " : "") + (message || "جارٍ جلب المواقيت…");
    var box = el("prayerTimes"); if (box) box.textContent = "";
    var cd = el("prayerCountdown"); if (cd) cd.textContent = "";
    renderLocationUI();
  }
  function prayerName(key){ return NAMES[key]; }
  /* الواجهة الرئيسية الزجاجية: الصلاة التالية بارزة وتحتها باقي الصلوات مرتبة بأوقاتها */
  function renderHome(now, next){
    var nameEl = el("homeNextName"), timeEl = el("homeNextTime"),
        grid = el("homePrayers"), placeEl = el("homePlace");
    if (!nameEl || !grid) return;
    var placeText = "📍 " + (state.label || placeLabel(state.place));
    if (placeEl && placeEl.textContent !== placeText) placeEl.textContent = placeText;
    renderLocationUI();
    nameEl.dataset.loaded = "1";
    var nextName = next ? prayerName(next.key) : prayerName("Fajr");
    var nextTime = next ? fmt12(next.time) :
      uiT("tomorrowGodWilling","غدًا بإذن الله") +
        (state.tomorrowFajrTime ? " " + fmt12(state.tomorrowFajrTime) : "");
    if (nameEl.textContent !== nextName) nameEl.textContent = nextName;
    if (timeEl && timeEl.textContent !== nextTime) timeEl.textContent = nextTime;
    grid.textContent = "";
    var rows = prayerEpochs(), currentKey = null;
    rows.forEach(function(r){ if (r.key !== "Sunrise" && r.epoch <= now) currentKey = r.key; });
    rows.forEach(function(r){
      var cell = document.createElement("div");
      cell.className = "home-prayer" +
        (next && r.key === next.key ? " next" : "") +
        (r.key === currentKey ? " current" : "") +
        (r.epoch <= now && r.key !== currentKey ? " passed" : "");
      var ic = document.createElement("div"); ic.className = "hp-icon"; ic.innerHTML = PRAYER_ICONS[r.key] || "";
      var nm = document.createElement("div"); nm.className = "hp-nm"; nm.textContent = prayerName(r.key);
      var tm = document.createElement("b"); tm.textContent = fmt12(r.time);
      cell.appendChild(ic); cell.appendChild(nm); cell.appendChild(tm);
      grid.appendChild(cell);
    });
    tickCountdown();
  }

  function saveCache(){
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        dateISO:state.dateISO, timings:state.timings, label:state.label,
        timezone:state.timezone, method:state.method, fetchedAt:state.fetchedAt
      }));
    } catch(e){}
  }
  function savePlace(){
    try {
      if (state.place) localStorage.setItem(PLACE_KEY, JSON.stringify(state.place));
      else localStorage.removeItem(PLACE_KEY);
    } catch(e){}
  }
  function normalizeSavedPlace(place){
    if (!place || (place.type !== "coords" && place.type !== "city")) return null;
    var out = Object.assign({}, place);
    ["locality","city","region","country","label","timezone"].forEach(function(key){
      if (out[key] != null) out[key] = cleanPlaceText(out[key], key === "label" ? 180 : 90);
    });
    out.countryCode = countryCodeOf(out);
    out.method = METHOD_NAMES[Number(out.method)] ? Number(out.method) : null;
    if (!out.method) delete out.method;
    var coords = placeCoords(out);
    if (coords){ out.lat = coords.lat; out.lon = coords.lon; }
    else { delete out.lat; delete out.lon; }
    if (out.type === "coords" && !coords) return null;
    if (out.type === "city" && !out.city) return null;
    out.label = buildPlaceLabel(out);
    return out;
  }
  function loadSaved(){
    loadConsent();
    try {
      state.place = normalizeSavedPlace(JSON.parse(localStorage.getItem(PLACE_KEY) || "null"));
      if (!state.place){
        var city = JSON.parse(localStorage.getItem("azkar_city") || "null");
        if (city && city.city) state.place = normalizeSavedPlace({ type:"city", city:city.city, country:city.country || "", source:"manual" });
      }
      if (state.place){
        state.label = placeLabel(state.place);
        state.timezone = state.place.timezone || null;
        if (!state.consent) saveConsent(state.place.type === "city" ? "manual" : "granted");
      }
      var c = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
      if (state.place && c && c.timings){
        state.timings = c.timings;
        state.label = placeLabel(state.place) || c.label || "";
        state.timezone = c.timezone || state.timezone || null;
        state.method = c.method || null;
        state.dateISO = c.dateISO || null; state.fetchedAt = c.fetchedAt || null;
        state.fromCache = true;
        var todayISO = dateISOInTz(state.timezone);
        if (state.dateISO && state.dateISO !== todayISO){
          state.staleFrom = state.dateISO;
          state.dateISO = todayISO;
        }
      }
      if (state.place && !state.timings){
        var old = JSON.parse(localStorage.getItem("azkar_prayer_cache") || "null");
        if (old && old.timings){
          var t = {}, ok = true;
          ORDER.forEach(function(k){ t[k] = cleanTime(old.timings[k]); if (!t[k]) ok = false; });
          if (ok){
            state.timings = t; state.label = placeLabel(state.place);
            state.dateISO = old.date || null; state.fromCache = true;
            var todayISO2 = dateISOInTz(state.timezone);
            if (state.dateISO && state.dateISO !== todayISO2){
              state.staleFrom = state.dateISO;
              state.dateISO = todayISO2;
            }
          }
        }
      }
      if (!state.place){
        /* بلا مكان محفوظ لا نعرض كاشًا قديمًا كأنه مواقيت المستخدم. */
        state.timings = null; state.label = ""; state.timezone = null;
        state.method = null; state.dateISO = null;
      }
    } catch(e){}
  }
  var epochsCache = { sig:"", rows:[] };
  function prayerEpochs(){
    if (!state.place || !state.timings || !state.dateISO) return [];
    var adjust = savedAdjust();
    var sig = state.dateISO + "|" + (state.timezone || "") + "|" +
      ORDER.map(function(k){ return state.timings[k] + "+" + (adjust[k] || 0); }).join(",");
    if (sig === epochsCache.sig) return epochsCache.rows;
    var rows = ORDER.map(function(k){
      var t = cleanTime(state.timings[k]);
      if (!t) return { key:k, time:t, epoch:null };
      var mins = Number(t.slice(0,2)) * 60 + Number(t.slice(3,5)) + (adjust[k] || 0);
      var dayShift = Math.floor(mins / 1440);
      mins = ((mins % 1440) + 1440) % 1440;
      var adjTime = pad(Math.floor(mins / 60)) + ":" + pad(mins % 60);
      var iso = dayShift ? addDaysISO(state.dateISO, dayShift) : state.dateISO;
      return { key:k, time:adjTime, epoch: zonedEpoch(iso, adjTime, state.timezone) };
    }).filter(function(r){ return r.time && r.epoch; });
    epochsCache = { sig:sig, rows:rows };
    return rows;
  }
  function nextPrayer(now){
    var rows = prayerEpochs();
    for (var i = 0; i < rows.length; i++){
      if (rows[i].key !== "Sunrise" && rows[i].epoch > now) return rows[i];
    }
    return null;
  }

  var lastRenderSig = "";
  function render(){
    var box = el("prayerTimes");
    if (!box) return;
    if (!state.place){ renderNoPlace(); return; }
    if (!state.timings){ renderPlaceLoading(); return; }
    var now = Date.now();
    var next = nextPrayer(now);
    var sig = JSON.stringify(state.timings) + "|" + (next ? next.key : "done") + "|" +
      state.label + "|" + (state.tomorrowFajrTime || "") + "|" +
      JSON.stringify(savedAdjust()) + "|" + (state.staleFrom || "");
    if (sig === lastRenderSig){ tickCountdown(); return; }
    lastRenderSig = sig;
    box.textContent = "";
    prayerEpochs().forEach(function(r){
      var isNext = !!(next && r.key === next.key);
      var cell = document.createElement("div");
      cell.className = "p" + (isNext ? " next" : "");
      var nm = document.createElement("div"); nm.className = "nm"; nm.textContent = NAMES[r.key];
      var tm = document.createElement("div"); tm.className = "tm"; tm.textContent = fmt12(r.time);
      cell.appendChild(nm); cell.appendChild(tm);
      if (isNext){
        var tag = document.createElement("span"); tag.className = "tag"; tag.textContent = "القادمة";
        cell.appendChild(tag);
      }
      box.appendChild(cell);
    });
    renderHome(now, next);
    var label = state.label ? state.label + " — " : "";
    var info = el("prayerInfo");
    if (next){
      if (info){
        info.textContent = "";
        info.appendChild(document.createTextNode(label + "الصلاة القادمة: "));
        var b1 = document.createElement("b"); b1.textContent = NAMES[next.key];
        info.appendChild(b1);
        info.appendChild(document.createTextNode(" الساعة "));
        var b2 = document.createElement("b"); b2.textContent = fmt12(next.time);
        info.appendChild(b2);
      }
    } else {
      var doneText = label + "انتهت صلوات اليوم، والفجر غدًا بإذن الله" +
        (state.tomorrowFajrTime ? " الساعة " + fmt12(state.tomorrowFajrTime) : "");
      if (info) info.textContent = doneText;
      ensureTomorrowFajr();
    }
    tickCountdown();
  }

  function fmtCountdown(ms){
    if (ms < 0) ms = 0;
    var s = Math.floor(ms / 1000);
    return pad(Math.floor(s/3600)) + ":" + pad(Math.floor((s%3600)/60)) + ":" + pad(s%60);
  }
  function tickCountdown(){
    if (document.hidden) return;
    var homeView = el("view-home"), prayerView = el("view-prayer");
    var visible = (homeView && homeView.classList.contains("show")) ||
                  (prayerView && prayerView.classList.contains("show"));
    if (!visible) return;
    var cd = el("prayerCountdown"), hc = el("homeCountdown");
    var text = "", homeText = "";
    if (state.place && state.timings){
      var now = Date.now();
      var next = nextPrayer(now);
      if (next){
        text = uiT("remainingOn","متبقي على") + " " + prayerName(next.key) + ": " + fmtCountdown(next.epoch - now);
        homeText = fmtCountdown(next.epoch - now);
      } else if (!state.tomorrowFajrEpoch || state.tomorrowFajrEpoch <= now ||
                 state.tomorrowFajrApprox){
        ensureTomorrowFajr();
        if (state.tomorrowFajrEpoch && state.tomorrowFajrEpoch > now){
          text = uiT("remainingOn","متبقي على") + " " + prayerName("Fajr") + ": " + fmtCountdown(state.tomorrowFajrEpoch - now);
          homeText = fmtCountdown(state.tomorrowFajrEpoch - now);
        }
      } else if (state.tomorrowFajrEpoch && state.tomorrowFajrEpoch > now){
        text = uiT("remainingOn","متبقي على") + " " + prayerName("Fajr") + ": " + fmtCountdown(state.tomorrowFajrEpoch - now);
        homeText = fmtCountdown(state.tomorrowFajrEpoch - now);
      }
    }
    if (cd && cd.textContent !== text) cd.textContent = text;
    if (hc && hc.textContent !== homeText) hc.textContent = homeText;
  }

  function fetchTimings(place, iso, methodOverride){
    var method = methodOverride || chosenMethod(place.timezone || state.timezone, place);
    var school = savedSchool();
    var coords = placeCoords(place);
    var url;
    if (coords){
      url = "https://api.aladhan.com/v1/timings/" + apiDate(iso) +
        "?latitude=" + encodeURIComponent(coords.lat) + "&longitude=" + encodeURIComponent(coords.lon) +
        "&method=" + method + "&school=" + school;
    } else {
      url = "https://api.aladhan.com/v1/timingsByCity/" + apiDate(iso) +
        "?city=" + encodeURIComponent(place.city) + "&country=" + encodeURIComponent(place.country || "") +
        "&method=" + method + "&school=" + school;
    }
    var ctrl = ("AbortController" in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function(){ ctrl.abort(); }, 12000) : null;
    return fetch(url, ctrl ? { signal:ctrl.signal } : undefined)
      .then(function(r){ if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function(j){
        if (timer) clearTimeout(timer);
        if (!j || !j.data || !j.data.timings) throw new Error("bad response");
        var timings = {};
        ORDER.forEach(function(k){
          var t = cleanTime(j.data.timings[k]);
          if (!t) throw new Error("missing " + k);
          timings[k] = t;
        });
        return {
          timings:timings,
          timezone:(j.data.meta && j.data.meta.timezone) || null,
          method:(j.data.meta && j.data.meta.method && j.data.meta.method.id) || method,
          lat:coords ? coords.lat : null,
          lon:coords ? coords.lon : null
        };
      })
      .catch(function(e){ if (timer) clearTimeout(timer); throw e; });
  }

  function placeLabel(place){ return buildPlaceLabel(place); }

  function refresh(reason){
    if (!state.place) return Promise.resolve(false);
    if (state.fetching){
      state.refreshQueuedReason = reason || "queued";
      return new Promise(function(resolve){ state.refreshWaiters.push(resolve); });
    }
    return refreshOnce(reason).then(function(ok){
      var waiters = state.refreshWaiters;
      state.refreshWaiters = [];
      if (state.refreshQueuedReason && state.place){
        var queuedReason = state.refreshQueuedReason;
        state.refreshQueuedReason = null;
        return refresh(queuedReason).then(function(nextOk){
          waiters.forEach(function(resolve){ resolve(nextOk); });
          return ok;
        });
      }
      state.refreshQueuedReason = null;
      waiters.forEach(function(resolve){ resolve(ok); });
      return ok;
    });
  }
  function refreshOnce(reason){
    if (!state.place) return Promise.resolve(false);
    if (!navigator.onLine){
      var localOk = applyLocalTimings(dateISOInTz(state.timezone || state.place.timezone),
        "أنت دون اتصال — مواقيت " + placeLabel(state.place) + "");
      if (!localOk) {
        if (state.timings){
          setStatus("أنت دون اتصال — تُعرض آخر مواقيت محفوظة لـ" + placeLabel(state.place) + ".");
          render();
        } else {
          renderPlaceLoading("أنت دون اتصال، وهذا المكان يحتاج اتصالًا مرة واحدة لجلب مواقيته أو إحداثياته.");
          setStatus("باقي البرنامج يعمل عادي دون اتصال.");
        }
      }
      return Promise.resolve(localOk);
    }
    if (!state.timings || state.dateISO !== dateISOInTz(state.timezone || state.place.timezone) || state.staleFrom) {
      applyLocalTimings(dateISOInTz(state.timezone || state.place.timezone), "جارٍ تحديث المواقيت…");
    }
    state.fetching = true;
    if (!state.timings) renderPlaceLoading("جارٍ جلب مواقيت مكانك…");
    setStatus("جارٍ تحديث المواقيت…");
    var place = state.place;
    var iso = dateISOInTz(state.timezone || place.timezone);
    return fetchTimings(place, iso).then(function(res){
      var auto = !savedMethod() || savedMethod() === "auto";
      var desired = auto ? chosenMethod(res.timezone || place.timezone, place) : res.method;
      if (auto && desired && desired !== res.method){
        state.timezone = res.timezone || state.timezone;
        return fetchTimings(place, dateISOInTz(res.timezone || place.timezone), desired);
      }
      return res;
    }).then(function(res){
      if (!sameFetchPlace(state.place, place)) return false;
      state.timings = res.timings;
      state.timezone = res.timezone || state.timezone;
      state.method = res.method;
      state.dateISO = dateISOInTz(state.timezone);
      state.label = placeLabel(place);
      state.fetchedAt = Date.now();
      state.lastFetchAt = Date.now();
      state.fromCache = false;
      state.localCalc = false;
      state.staleFrom = null;
      state.tomorrowFajrEpoch = null;
      state.tomorrowFajrTime = null;
      state.place = Object.assign({}, state.place, {
        timezone:state.timezone || state.place.timezone || place.timezone || "",
        method:state.method,
        updatedAt:Date.now()
      });
      state.place.label = buildPlaceLabel(state.place);
      state.label = state.place.label;
      saveCache(); savePlace();
      lastRenderSig = "";
      render();
      dispatchLocationUpdated();
      var autoMethod = !savedMethod() || savedMethod() === "auto";
      if (autoMethod && chosenMethod(state.timezone, state.place) !== state.method){
        setTimeout(function(){ refresh("method-correct"); }, 60);
      }
      var when = new Date(state.fetchedAt).toLocaleTimeString("ar-EG", { hour:"2-digit", minute:"2-digit" });
      setStatus("محدّثة الآن (" + when + ")" +
        (state.timezone ? " — المنطقة الزمنية: " + state.timezone : "") +
        (METHOD_NAMES[state.method] ? " — طريقة الحساب: " + METHOD_NAMES[state.method] : ""));
      return true;
    }).catch(function(){
      if (!sameFetchPlace(state.place, place)) return false;
      if (applyLocalTimings(dateISOInTz(state.timezone || state.place.timezone),
          "مواقيت " + placeLabel(state.place) + "")) {
        return true;
      }
      if (state.timings){
        setStatus("تعذر التحديث الآن — تُعرض آخر مواقيت محفوظة لـ" + placeLabel(state.place) +
          (state.dateISO ? " بتاريخ " + state.dateISO : "") + "، وستتحدث فور عودة الاتصال.");
        render();
      } else {
        renderPlaceLoading("تعذر جلب المواقيت الآن. تحقق من الاتصال أو راجع اسم المدينة والدولة.");
        setStatus("");
      }
      return false;
    }).then(function(ok){ state.fetching = false; renderLocationUI(); return ok; });
  }

  var tomorrowFetching = false, tomorrowRetryAt = 0;
  function estimateTomorrowFajr(){
    /* تقدير فوري من فجر اليوم (+24 ساعة تقريبًا) حتى لا يختفي العدّاد بعد العشاء
       أو دون اتصال، ويُستبدل بالوقت الدقيق فور وصوله */
    if (!state.timings || !state.timings.Fajr || !state.dateISO) return;
    var iso = addDaysISO(state.dateISO, 1);
    var t = cleanTime(state.timings.Fajr);
    if (!t) return;
    var adjust = savedAdjust();
    var mins = Number(t.slice(0,2)) * 60 + Number(t.slice(3,5)) + (adjust.Fajr || 0);
    mins = ((mins % 1440) + 1440) % 1440;
    var adjTime = pad(Math.floor(mins / 60)) + ":" + pad(mins % 60);
    state.tomorrowFajrTime = adjTime;
    state.tomorrowFajrEpoch = zonedEpoch(iso, adjTime, state.timezone);
    state.tomorrowFajrApprox = true;
  }
  function ensureTomorrowFajr(){
    if (state.tomorrowFajrEpoch && state.tomorrowFajrEpoch > Date.now() &&
        !state.tomorrowFajrApprox) return;
    if (!navigator.onLine) {
      var coords = placeCoords(state.place);
      var isoLocal = addDaysISO(dateISOInTz(state.timezone), 1);
      var local = coords && localCalc(isoLocal, coords.lat, coords.lon,
        chosenMethod(state.timezone, state.place), savedSchool(), state.timezone);
      if (local && local.Fajr) {
        var adj = savedAdjust();
        var minsLocal = Number(local.Fajr.slice(0,2)) * 60 +
          Number(local.Fajr.slice(3,5)) + (adj.Fajr || 0);
        minsLocal = ((minsLocal % 1440) + 1440) % 1440;
        state.tomorrowFajrTime = pad(Math.floor(minsLocal / 60)) + ":" + pad(minsLocal % 60);
        state.tomorrowFajrEpoch = zonedEpoch(isoLocal, state.tomorrowFajrTime, state.timezone);
        state.tomorrowFajrApprox = false;
        return;
      }
    }
    if (!state.tomorrowFajrEpoch || state.tomorrowFajrEpoch <= Date.now())
      estimateTomorrowFajr();
    if (tomorrowFetching || !state.place || !navigator.onLine) return;
    if (Date.now() < tomorrowRetryAt) return;
    tomorrowFetching = true;
    var iso = addDaysISO(dateISOInTz(state.timezone), 1);
    var placeAtStart = state.place;
    fetchTimings(state.place, iso).then(function(res){
      if (!sameFetchPlace(state.place, placeAtStart)) return;
      var adjust = savedAdjust();
      var t = cleanTime(res.timings.Fajr);
      var mins = Number(t.slice(0,2)) * 60 + Number(t.slice(3,5)) + (adjust.Fajr || 0);
      mins = ((mins % 1440) + 1440) % 1440;
      var adjTime = pad(Math.floor(mins / 60)) + ":" + pad(mins % 60);
      state.tomorrowFajrTime = adjTime;
      state.tomorrowFajrEpoch = zonedEpoch(iso, adjTime, res.timezone || state.timezone);
      state.tomorrowFajrApprox = false;
      lastRenderSig = "";
      render();
    }).catch(function(){
      tomorrowRetryAt = Date.now() + 5 * 60000; /* إعادة محاولة بعد 5 دقائق لا تعليق */
    }).then(function(){ tomorrowFetching = false; });
  }

  function distanceKm(aLat, aLon, bLat, bLon){
    var R = 6371, dLat = (bLat-aLat)*Math.PI/180, dLon = (bLon-aLon)*Math.PI/180;
    var x = Math.sin(dLat/2)*Math.sin(dLat/2) +
      Math.cos(aLat*Math.PI/180)*Math.cos(bLat*Math.PI/180)*Math.sin(dLon/2)*Math.sin(dLon/2);
    return 2 * R * Math.asin(Math.sqrt(x));
  }

  function fetchJsonTimeout(url, timeoutMs){
    var ctrl = ("AbortController" in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function(){ ctrl.abort(); }, timeoutMs || 8000) : null;
    return fetch(url, ctrl ? { signal:ctrl.signal } : undefined)
      .then(function(r){ if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function(j){ if (timer) clearTimeout(timer); return j; })
      .catch(function(e){ if (timer) clearTimeout(timer); throw e; });
  }
  function photonPlace(props, useName){
    props = props || {};
    var locality = cleanPlaceText(props.district || props.locality || props.neighbourhood ||
      props.suburb || props.town || props.village || "", 90);
    /* في بحث مدينة يدوي اسم النتيجة نفسه هو المدينة (القاهرة/الدوحة)،
       أما عكس الترميز فقد يكون الاسم شارعًا فلا نستخدمه إلا عند البحث. */
    var nameAsCity = (useName || props.type === "city" || props.type === "district" ||
      props.type === "locality") ? props.name : "";
    var city = cleanPlaceText(props.city || props.town || props.village || props.municipality ||
      nameAsCity || props.county || "", 90);
    var region = cleanPlaceText(props.county || props.state || "", 90);
    var country = cleanPlaceText(props.country || "", 90);
    var countryCode = cleanPlaceText(props.countrycode || props.countryCode || "", 2).toUpperCase();
    var place = {
      locality:locality, city:city, region:region, country:country,
      countryCode:/^[A-Z]{2}$/.test(countryCode) ? countryCode : ""
    };
    place.label = buildPlaceLabel(place);
    return place;
  }
  function reverseGeocode(lat, lon){
    var url = "https://photon.komoot.io/reverse?lat=" + encodeURIComponent(lat) +
      "&lon=" + encodeURIComponent(lon) + "&limit=1";
    return fetchJsonTimeout(url, 8000).then(function(j){
      var feature = j && j.features && j.features[0];
      if (!feature || !feature.properties) throw new Error("empty reverse geocode");
      var place = photonPlace(feature.properties);
      if (!place.city && !place.locality && !place.country) throw new Error("empty place");
      return place;
    });
  }
  function forwardGeocode(city, country){
    var expectedCode = countryCodeOf({ country:country });
    var queryCountry = COUNTRY_QUERY_NAME[expectedCode] || country;
    var query = city + (queryCountry ? ", " + queryCountry : "");
    var url = "https://photon.komoot.io/api/?q=" + encodeURIComponent(query) + "&limit=10";
    return fetchJsonTimeout(url, 8000).then(function(j){
      var features = (j && j.features) || [];
      var typeRank = { city:0, district:1, locality:2, county:3, state:4, other:5 };
      var candidates = features.filter(function(f){
        var props = f && f.properties, coords = f && f.geometry && f.geometry.coordinates;
        if (!props || !coords || !isFinite(Number(coords[0])) || !isFinite(Number(coords[1]))) return false;
        if (!(props.type in typeRank)) return false;
        if (expectedCode && String(props.countrycode || "").toUpperCase() !== expectedCode) return false;
        return true;
      }).sort(function(a, b){
        return typeRank[a.properties.type] - typeRank[b.properties.type];
      });
      if (!candidates.length) throw new Error("city not found");
      var chosen = candidates[0], coords = chosen.geometry.coordinates;
      var place = photonPlace(chosen.properties, true);
      place.lat = Number(Number(coords[1]).toFixed(4));
      place.lon = Number(Number(coords[0]).toFixed(4));
      if (!place.city) place.city = cleanPlaceText(city, 90);
      if (!place.country && country) place.country = cleanPlaceText(country, 90);
      if (!place.countryCode) place.countryCode = expectedCode;
      place.label = buildPlaceLabel(place);
      return place;
    });
  }
  /* ===== بحث مدينة يدوي: حل فوري لو حظر المتصفح إذن الموقع =====
     يكتب المستخدم «القاهرة» فتظهر نتائج Photon ليختار منها بنفسه،
     فلا نختار مدينة مشابهة الاسم في بلد آخر نيابة عنه أبدًا. */
  function normalizePlaceQuery(text){
    return String(text || "").toLowerCase()
      .replace(/[\u064B-\u0652\u0640]/g, "")
      .replace(/[إأآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي")
      .replace(/\s+/g, " ").trim();
  }
  function searchCities(query, countryHint){
    query = cleanPlaceText(query, 80);
    countryHint = cleanPlaceText(countryHint || "", 80);
    if (!query) return Promise.resolve([]);
    var expectedCode = countryCodeOf({ country:countryHint });
    var queryCountry = COUNTRY_QUERY_NAME[expectedCode] || countryHint;
    var q = query + (queryCountry ? ", " + queryCountry : "");
    var url = "https://photon.komoot.io/api/?q=" + encodeURIComponent(q) + "&limit=10";
    return fetchJsonTimeout(url, 8000).then(function(j){
      var features = (j && j.features) || [];
      var typeRank = { city:0, district:1, locality:2, county:3, state:4, other:5 };
      var wanted = normalizePlaceQuery(query);
      var results = [];
      features.forEach(function(f, index){
        var props = f && f.properties, coords = f && f.geometry && f.geometry.coordinates;
        if (!props || !coords || !(props.type in typeRank)) return;
        var lat = Number(coords[1]), lon = Number(coords[0]);
        if (!isFinite(lat) || !isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180) return;
        var place = photonPlace(props, true);
        if (!place.city || !place.country) return;
        place.lat = Number(lat.toFixed(4));
        place.lon = Number(lon.toFixed(4));
        place.label = buildPlaceLabel(place);
        var exact = normalizePlaceQuery(props.name || "") === wanted ||
          normalizePlaceQuery(place.city) === wanted;
        var valueRank = (props.osm_value === "city" || props.osm_value === "town") ? 0 :
          (props.osm_value === "village" || props.osm_value === "suburb" ||
           props.osm_value === "district" || props.osm_value === "neighbourhood") ? 1 : 2;
        place._score = (exact ? 0 : 10) + typeRank[props.type] * 3 + valueRank;
        place._index = index;
        results.push(place);
      });
      if (expectedCode){
        var inCountry = results.filter(function(r){ return r.countryCode === expectedCode; });
        if (inCountry.length) results = inCountry;
      }
      results.sort(function(a, b){
        return a._score - b._score || a._index - b._index;
      });
      var seen = {}, out = [];
      results.forEach(function(place){
        var key = normalizePlaceQuery(place.label) + "|" + place.countryCode;
        if (seen[key]) return;
        seen[key] = true;
        delete place._score; delete place._index;
        out.push(place);
      });
      return out.slice(0, 6);
    });
  }
  function renderCityResults(container, results, onPick){
    if (!container) return;
    container.textContent = "";
    (results || []).forEach(function(found){
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "city-result";
      var main = document.createElement("b");
      main.textContent = "📍 " + found.label;
      var meta = document.createElement("small");
      var bits = [];
      if (found.country) bits.push(found.country);
      var method = methodForCountry(found.countryCode);
      if (method && METHOD_NAMES[method]) bits.push("طريقة الحساب: " + METHOD_NAMES[method]);
      if (COUNTRY_TZ[found.countryCode]) bits.push(COUNTRY_TZ[found.countryCode]);
      meta.textContent = bits.join(" — ");
      btn.appendChild(main);
      if (meta.textContent) btn.appendChild(meta);
      btn.addEventListener("click", function(){ onPick(found, btn); });
      container.appendChild(btn);
    });
  }
  /* اختيار نتيجة بحث: يُحفظ المكان وبلده ومنطقته وطريقة حسابه، وتُجلب
     المواقيت (أو تُحسب فورًا على الجهاز) فيُضبط الأذان والتقويم والقبلة
     عليها عبر حدث تحديث الموقع، ولا يُطلب إذن الموقع ثانية. */
  function adoptSearchedPlace(found){
    if (!found || !found.city) return Promise.resolve(false);
    var previous = state.place;
    var next = {
      type:"city", locality:found.locality || "", city:found.city,
      region:found.region || "", country:found.country || "",
      countryCode:found.countryCode || countryCodeOf(found),
      lat:found.lat, lon:found.lon, source:"manual", updatedAt:Date.now(),
      timezone:COUNTRY_TZ[found.countryCode] || ""
    };
    var method = methodForCountry(next.countryCode);
    if (method) next.method = method;
    next.label = buildPlaceLabel(next);
    var same = previous && sameFetchPlace(previous, next);
    state.place = next;
    state.label = next.label;
    state.timezone = next.timezone || state.timezone;
    state.clearArmed = false;
    state.locationBlocked = false;
    if (!same) clearTimingsForNewPlace();
    state.timezone = next.timezone || null;
    saveConsent("manual");
    savePlace();
    try { localStorage.setItem("azkar_city", JSON.stringify({ city:next.city, country:next.country || "" })); } catch(e){}
    try {
      el("cityInput").value = next.city;
      el("countryInput").value = next.country || "";
      el("gateCityInput").value = next.city;
      el("gateCountryInput").value = next.country || "";
      el("homeCityInput").value = next.city;
      el("homeCountryInput").value = next.country || "";
    } catch(e){}
    renderPlaceLoading(navigator.onLine ?
      "تم اختيار مكانك: " + next.label + " — جارٍ جلب المواقيت…" :
      "تم حفظ مكانك: " + next.label + " — جارٍ حساب المواقيت على جهازك…");
    dispatchLocationUpdated();
    return refresh("city-search").then(function(ok){
      renderLocationUI();
      dispatchLocationUpdated();
      return ok;
    });
  }
  function clearTimingsForNewPlace(){
    state.timings = null; state.dateISO = null; state.method = null;
    state.timezone = null; state.staleFrom = null; state.fromCache = false;
    state.tomorrowFajrEpoch = null; state.tomorrowFajrTime = null;
    state.tomorrowFajrApprox = false; lastRenderSig = "";
    try { localStorage.removeItem(CACHE_KEY); } catch(e){}
  }
  function ensurePlaceName(){
    if (!state.place || state.place.type !== "coords" || !navigator.onLine) return Promise.resolve(false);
    if (state.place.countryCode && state.place.label && state.place.label !== "حسب موقعك")
      return Promise.resolve(false);
    var placeAtStart = state.place, coords = placeCoords(placeAtStart);
    if (!coords) return Promise.resolve(false);
    return reverseGeocode(coords.lat, coords.lon).then(function(named){
      if (state.place !== placeAtStart) return false;
      var oldMethod = state.method;
      state.place = Object.assign({}, placeAtStart, named, {
        type:"coords", lat:coords.lat, lon:coords.lon,
        timezone:placeAtStart.timezone || state.timezone || "", source:placeAtStart.source || "gps"
      });
      state.place.label = buildPlaceLabel(state.place);
      state.label = state.place.label;
      savePlace();
      if (state.timings) { lastRenderSig = ""; render(); }
      dispatchLocationUpdated();
      var desired = chosenMethod(state.timezone, state.place);
      if (!state.timings || (oldMethod && desired !== oldMethod)) return refresh("place-name");
      return true;
    }).catch(function(){ return false; });
  }
  function ensureManualCoords(){
    if (!state.place || state.place.type !== "city" || placeCoords(state.place) || !navigator.onLine)
      return Promise.resolve(false);
    var placeAtStart = state.place;
    return forwardGeocode(placeAtStart.city, placeAtStart.country || "").then(function(found){
      if (state.place !== placeAtStart) return false;
      state.place = Object.assign({}, placeAtStart, found, {
        type:"city", city:found.city || placeAtStart.city,
        country:found.country || placeAtStart.country, source:"manual",
        timezone:placeAtStart.timezone || state.timezone || ""
      });
      state.place.label = buildPlaceLabel(state.place);
      state.label = state.place.label;
      savePlace();
      dispatchLocationUpdated();
      return refresh("manual-coords");
    }).catch(function(){ return false; });
  }

  function useCoords(lat, lon, reason){
    lat = Number(lat); lon = Number(lon);
    if (!isFinite(lat) || !isFinite(lon) || lat < -90 || lat > 90 || lon < -180 || lon > 180)
      return Promise.resolve(false);
    state.locationBlocked = false;
    var previous = state.place, previousCoords = placeCoords(previous);
    var moved = !previous || previous.type !== "coords" || !previousCoords ||
      distanceKm(previousCoords.lat, previousCoords.lon, lat, lon) > 10;
    var nextPlace = {
      type:"coords", lat:Number(lat.toFixed(4)), lon:Number(lon.toFixed(4)),
      source:"gps", updatedAt:Date.now(), timezone:deviceTz() || ""
    };
    if (!moved && previous){
      ["locality","city","region","country","countryCode","label","timezone","method"].forEach(function(key){
        if (previous[key]) nextPlace[key] = previous[key];
      });
    }
    state.place = nextPlace;
    state.place.label = buildPlaceLabel(state.place);
    state.label = state.place.label;
    state.clearArmed = false;
    saveConsent("granted");
    savePlace();
    watchLocation(true);
    if (moved) clearTimingsForNewPlace();
    renderPlaceLoading(navigator.onLine ?
      "جارٍ التعرف على منطقتك ومدينتك ودولتك وضبط المواقيت…" :
      "جارٍ حساب المواقيت…");
    setStatus(navigator.onLine ? "جارٍ ضبط البرنامج على مكانك…" :
      "أنت دون اتصال الآن.");
    dispatchLocationUpdated();

    if (!navigator.onLine) return refresh(reason || "location");
    if (!moved && state.place.countryCode) return refresh(reason || "location");
    var placeAtStart = state.place;
    return reverseGeocode(lat, lon).then(function(named){
      if (state.place !== placeAtStart) return false;
      state.place = Object.assign({}, placeAtStart, named, {
        type:"coords", lat:placeAtStart.lat, lon:placeAtStart.lon,
        source:"gps", updatedAt:Date.now(), timezone:placeAtStart.timezone || ""
      });
      state.place.label = buildPlaceLabel(state.place);
      state.label = state.place.label;
      savePlace();
      renderPlaceLoading("تم التعرف على مكانك: " + state.label + " — جارٍ جلب المواقيت…");
      dispatchLocationUpdated();
      return refresh(reason || "location");
    }).catch(function(){
      if (state.place !== placeAtStart) return false;
      setStatus("تعذر معرفة اسم المنطقة الآن.");
      return refresh(reason || "location");
    });
  }

  function permissionState(){
    try {
      if (navigator.permissions && navigator.permissions.query) {
        return navigator.permissions.query({ name:"geolocation" })
          .then(function(result){ return result && result.state; })
          .catch(function(){ return null; });
      }
    } catch(e){}
    return Promise.resolve(null);
  }
  /* ===== بوابة الموقع (أول خطوة في أول فتح) =====
     صفحة كاملة وحدها: الرئيسية والتسجيل مخفيتان أثناءها. لا خروج منها
     إلا بنجاح التحديد وجلب المواقيت وعرض التأكيد ثم «متابعة»، أو اختيار
     صريح من المستخدم: مدينة يدوية أو «ليس الآن». فشل الإذن أو موقع
     الهاتف المقفول يبقي المستخدم عند نفس البوابة برسالة تفعيل وزر
     إعادة محاولة يعيد الكشف فورًا، ولا يُحفظ رفض نهائي أبدًا. */
  var gateActive = false;
  var gateToken = 0; /* يبطل نتائج محاولة تجاوزها المستخدم باختيار صريح */
  function profileExists(){
    try {
      var data = JSON.parse(localStorage.getItem("azkar_profile_v1") || "null");
      return !!(data && typeof data === "object" && !Array.isArray(data) &&
        String(data.firstName || "").trim() && String(data.lastName || "").trim());
    } catch(e){ return false; }
  }
  function locationStepNeeded(){
    return !state.place && state.consent !== "declined" &&
      state.consent !== "manual" && state.consent !== "cleared";
  }
  function gateProceedLabel(){
    return profileExists() ? "متابعة إلى الرئيسية" : "متابعة إلى التسجيل";
  }
  function setGateStatus(kind, message){
    var box = el("locationGateStatus");
    if (!box) return;
    if (!message){ box.hidden = true; box.textContent = ""; return; }
    box.className = "location-gate-status " + (kind || "info");
    box.setAttribute("role", kind === "error" ? "alert" : "status");
    box.textContent = message;
    box.hidden = false;
  }
  /* عروض البوابة: initial / loading / error / unsupported / manual /
     manual-loading / confirm / degraded / degraded-loading */
  function setGateView(view){
    var allow = el("locationAllowBtn"), manual = el("locationManualBtn"),
        decline = el("locationDeclineBtn"), cont = el("locationContinueBtn"),
        retryTimes = el("locationRetryTimesBtn"), form = el("locationManualForm"),
        confirmBox = el("locationConfirm"), cityBtn = el("gateCityBtn"),
        help = el("locationGateHelp");
    if (!allow) return;
    var loading = view === "loading" || view === "manual-loading";
    allow.hidden = !(view === "initial" || view === "loading" ||
                     view === "error" || view === "manual" || view === "manual-loading");
    allow.disabled = loading;
    if (view === "loading") allow.textContent = "جارٍ تحديد موقعك…";
    else if (view === "initial") allow.textContent = "أنا موافق — حدّد موقعي";
    /* في error يبقى نص الزر كما ضبطته رسالة الخطأ: «فعّلت… — حاول تاني» */
    /* عند الحظر يظهر بحث المدينة فورًا تحت الخطوات، فلا يحتاج ضغطة إضافية. */
    manual.hidden = view !== "initial";
    if (help) help.hidden = !(view === "error" || view === "unsupported");
    manual.disabled = false;
    decline.hidden = !(view === "initial" || view === "loading" || view === "error" ||
                       view === "unsupported" || view === "manual" || view === "manual-loading");
    decline.disabled = false; /* «ليس الآن» اختيار صريح متاح دائمًا قبل النجاح */
    cont.hidden = !(view === "confirm" || view === "degraded" || view === "degraded-loading");
    cont.disabled = false;
    cont.textContent = gateProceedLabel();
    retryTimes.hidden = !(view === "degraded" || view === "degraded-loading");
    retryTimes.disabled = view === "degraded-loading";
    retryTimes.textContent = view === "degraded-loading" ?
      "جارٍ جلب المواقيت…" : "حاول جلب المواقيت تاني";
    form.hidden = !(view === "manual" || view === "manual-loading" ||
                    view === "error" || view === "unsupported");
    if (cityBtn) cityBtn.disabled = view === "manual-loading";
    confirmBox.hidden = !(view === "confirm" || view === "degraded" || view === "degraded-loading");
  }
  function resetGateView(){
    var step = el("locationGateStep");
    if (step) step.textContent = profileExists() ?
      "تحديد الموقع" : "الخطوة الأولى من خطوتين — تحديد الموقع";
    setGateStatus("", "");
    var results = el("gateCityResults"); if (results) results.textContent = "";
    var searchStatus = el("gateCitySearchStatus"); if (searchStatus) searchStatus.textContent = "";
    setGateView("initial");
  }
  function hideLocationPrompt(){
    var prompt = el("locationPrompt");
    if (prompt) prompt.hidden = true;
  }
  function setGateMainHidden(hidden){
    var main = document.querySelector("main.wrap");
    if (!main) return;
    if (hidden){
      if (document.activeElement && main.contains(document.activeElement)){
        try { document.activeElement.blur(); } catch(e){}
      }
      main.setAttribute("aria-hidden", "true");
      try { main.inert = true; } catch(e){}
    } else {
      main.removeAttribute("aria-hidden");
      try { main.inert = false; } catch(e){}
    }
  }
  function showLocationPrompt(){
    var prompt = el("locationPrompt");
    if (!prompt || state.place || gateActive) return;
    gateActive = true;
    document.documentElement.classList.add("location-pending");
    if (document.body) document.body.classList.add("location-gate-open");
    setGateMainHidden(true);
    resetGateView();
    prompt.hidden = false;
    prompt.scrollTop = 0;
    var allow = el("locationAllowBtn");
    if (allow) {
      var focusAllow = function(){
        setTimeout(function(){
          if (gateActive && !allow.disabled) try { allow.focus(); } catch(e){}
        }, 50);
      };
      /* التركيز ينتظر شاشة البداية حتى لا يحدث خلفها دون أن يراه المستخدم. */
      if (window.AzkarSplash && AzkarSplash.whenDone) AzkarSplash.whenDone(focusAllow);
      else focusAllow();
    }
  }
  /* الخروج الوحيد من البوابة: بعدها التسجيل إن لم يسجل، أو الرئيسية إن سجل. */
  function finishLocationStep(){
    gateToken++;
    gateActive = false;
    hideLocationPrompt();
    if (document.body) document.body.classList.remove("location-gate-open");
    if (!profileExists()){
      /* التسجيل يظهر وحده ملء الشاشة بلا وميض الرئيسية بين الخطوتين. */
      document.documentElement.classList.add("profile-pending");
      document.documentElement.classList.remove("location-pending");
      if (window.AzkarProfile && window.AzkarProfile.openGate)
        window.AzkarProfile.openGate(false);
      /* إن لم تُبنَ وحدة التسجيل بعد، تهيئتها ستفتحها لأن البوابة انتهت. */
    } else {
      document.documentElement.classList.remove("location-pending");
      setGateMainHidden(false);
      try { window.dispatchEvent(new Event("resize")); } catch(e){}
    }
  }
  /* تأكيد النجاح داخل البوابة نفسها: المكان بالضبط + مواقيت اليوم فيه
     بطريقة حساب بلده وتوقيته، ولا تسجيل قبل أن يراه ويضغط متابعة. */
  function showGateConfirmation(){
    if (!state.place || !state.timings) return false;
    var label = state.label || placeLabel(state.place);
    el("locationConfirmPlace").textContent = "✓ تم تحديد موقعك: " + label;
    var grid = el("locationConfirmTimes");
    grid.textContent = "";
    prayerEpochs().forEach(function(r){
      var cell = document.createElement("div");
      cell.className = "lt";
      var nm = document.createElement("span"); nm.textContent = NAMES[r.key];
      var tm = document.createElement("b"); tm.textContent = fmt12(r.time);
      cell.appendChild(nm); cell.appendChild(tm);
      grid.appendChild(cell);
    });
    var bits = [];
    var method = state.method || chosenMethod(state.timezone, state.place);
    if (METHOD_NAMES[method]) bits.push("طريقة الحساب: " + METHOD_NAMES[method]);
    var tz = state.timezone || state.place.timezone;
    if (tz) bits.push("المنطقة الزمنية: " + tz);
    bits.push("حسب مكانك");
    el("locationConfirmMeta").textContent = bits.join(" — ");
    setGateStatus("success",
      "تمام، مواقيتك مضبوطة على مكانك بالضبط. دوس «" + gateProceedLabel() + "» للخطوة اللي بعدها.");
    setGateView("confirm");
    if (window.AppSounds) AppSounds.chime();
    var cont = el("locationContinueBtn");
    if (cont) setTimeout(function(){ try { cont.focus(); } catch(e){} }, 50);
    return true;
  }
  /* المكان اتحدد لكن المواقيت لم تصل بعد: نقف عند البوابة بإعادة محاولة
     جلب المواقيت، و«متابعة» اختيار صريح منه لا تقدم تلقائي. */
  function showGateDegraded(){
    var label = state.label || placeLabel(state.place);
    el("locationConfirmPlace").textContent = "✓ تم تحديد موقعك: " + label;
    el("locationConfirmTimes").textContent = "";
    el("locationConfirmMeta").textContent = "";
    setGateStatus("error",
      "مكانك اتحدد واتحفظ على جهازك، لكن مواقيته لسه ما وصلتش. " +
      "اتأكد من النت ودوس «حاول جلب المواقيت تاني»، أو دوس «" +
      gateProceedLabel() + "» وستظهر المواقيت في الرئيسية فور وصولها.");
    setGateView("degraded");
  }
  function gateAfterPlace(token){
    if (!gateActive || token !== gateToken) return;
    if (state.place && state.timings) showGateConfirmation();
    else if (state.place) showGateDegraded();
  }
  function declineLocation(status, message){
    var wasGate = gateActive;
    state.locationBlocked = false;
    saveConsent(status || "declined");
    if (!state.place) renderNoPlace(message ||
      "لم يُحدد الموقع بعد. لن تظهر مواقيت عشوائية. حدّد موقعك أو أدخل مدينتك متى شئت.");
    setStatus("");
    dispatchLocationUpdated();
    /* «ليس الآن» اختيار صريح: نكمل للتسجيل ثم الرئيسية بلا مواقيت
       عشوائية، ويبقى زر «تحديد موقعي» في الرئيسية لوقت لاحق. */
    if (wasGate) finishLocationStep();
    else hideLocationPrompt();
  }
  function openManualCity(fromPrompt){
    if (gateActive){
      /* المدينة اليدوية داخل البوابة نفسها، لا نفتح الرئيسية قبل التسجيل. */
      setGateStatus("", "");
      setGateView("manual");
      var input = el("gateCityInput");
      if (input) setTimeout(function(){
        try { input.scrollIntoView({ behavior:"smooth", block:"center" }); } catch(e){}
        try { input.focus(); } catch(e){}
      }, 50);
      return;
    }
    if (fromPrompt && !state.place) saveConsent("declined");
    hideLocationPrompt();
    openLocationSettings();
    setTimeout(function(){
      var input = el("cityInput");
      if (input){
        try { input.scrollIntoView({ behavior:"smooth", block:"center" }); } catch(e){}
        try { input.focus(); } catch(e){}
      }
    }, 350);
  }
  function submitGateManual(ev){
    if (ev) ev.preventDefault();
    if (!gateActive || state.citySearching) return;
    var city = AzkarSecurity.cleanText(el("gateCityInput").value, 80).trim();
    var country = AzkarSecurity.cleanText(el("gateCountryInput").value, 80).trim();
    var searchStatus = el("gateCitySearchStatus");
    if (!city){
      setGateStatus("error", "اكتب اسم المدينة الأول، مثل «القاهرة»، وبعدين دوس «ابحث عن المدينة».");
      try { el("gateCityInput").focus(); } catch(e){}
      return;
    }
    if (!navigator.onLine){
      setGateStatus("error", "بحث المدينة يحتاج نت مرة واحدة لعرض النتائج. اتصل بالنت وحاول تاني، أو دوس «ليس الآن» وتكمل من غير مواقيت عشوائية.");
      return;
    }
    var token = gateToken;
    state.citySearching = true;
    if (searchStatus) searchStatus.textContent = "جارٍ البحث عن «" + city + "»…";
    el("gateCityResults").textContent = "";
    setGateView("manual-loading");
    searchCities(city, country).then(function(results){
      state.citySearching = false;
      if (!gateActive || token !== gateToken) return;
      setGateView("manual");
      if (!results.length){
        if (searchStatus) searchStatus.textContent =
          "لم نجد مدينة بهذا الاسم. راجع الإملاء أو أضف الدولة، مثل: القاهرة — مصر.";
        return;
      }
      if (searchStatus) searchStatus.textContent = "اختار مدينتك الصحيحة من النتائج:";
      renderCityResults(el("gateCityResults"), results, function(found){
        if (!gateActive || token !== gateToken) return;
        setGateStatus("info", "تم اختيار " + found.label + " — جارٍ ضبط المواقيت والأذان والقبلة والتقويم عليها…");
        if (searchStatus) searchStatus.textContent = "";
        el("gateCityResults").textContent = "";
        setGateView("manual-loading");
        Promise.resolve(adoptSearchedPlace(found)).then(function(){
          if (!gateActive || token !== gateToken) return;
          gateAfterPlace(token);
        }).catch(function(){
          if (!gateActive || token !== gateToken) return;
          gateAfterPlace(token);
        });
      });
    }).catch(function(){
      state.citySearching = false;
      if (!gateActive || token !== gateToken) return;
      setGateView("manual");
      if (searchStatus) searchStatus.textContent =
        "تعذر البحث الآن. اتأكد من النت وحاول تاني، أو فعّل إذن الموقع ودوس «حاول تاني» فوق.";
    });
  }
  function retryGateTimings(){
    if (!gateActive || !state.place) return;
    var token = gateToken;
    setGateStatus("info", "جارٍ جلب مواقيت مكانك…");
    setGateView("degraded-loading");
    Promise.resolve(refresh("gate-retry")).then(function(){
      if (!gateActive || token !== gateToken) return;
      if (state.timings) showGateConfirmation();
      else showGateDegraded();
    }).catch(function(){
      if (!gateActive || token !== gateToken) return;
      showGateDegraded();
    });
  }

  function loadByLocation(manual){
    var fromGate = gateActive;
    var token = gateToken;
    if (state.locating) return;
    if (!navigator.geolocation){
      if (fromGate){
        setGateStatus("error",
          "هذا الجهاز أو المتصفح لا يدعم تحديد الموقع تلقائيًا. " +
          "أدخل مدينتك ودولتك يدويًا لتظهر مواقيتها بالضبط، أو دوس «ليس الآن» وتكمل من غير مواقيت عشوائية.");
        setGateView("unsupported");
      } else {
        if (!state.place) state.locationBlocked = true;
        renderNoPlace("هذا الجهاز أو المتصفح لا يدعم تحديد الموقع. افتح الرابط في Chrome أو Safari، أو ابحث عن مدينتك يدويًا من الإعدادات ← المدينة والموقع فتظهر مواقيتك فورًا.");
        setStatus("");
      }
      return;
    }
    state.locating = true;
    if (!state.place && !state.consent) saveConsent("asked");
    if (fromGate){
      setGateStatus("info",
        "جارٍ طلب إذن الموقع وتحديد مكانك بالضبط… لو ظهر طلب إذن من تلفونك وافق عليه.");
      setGateView("loading");
    } else {
      hideLocationPrompt();
      if (!state.place) renderNoPlace("جارٍ طلب إذن الموقع وتحديد مكانك…");
      setStatus(navigator.onLine ? "جارٍ تحديد موقعك بدقة…" :
        "جارٍ تحديد موقعك لحساب المواقيت على جهازك دون اتصال…");
    }
    navigator.geolocation.getCurrentPosition(
      function(pos){
        state.locating = false;
        saveConsent("granted");
        var done = useCoords(pos.coords.latitude, pos.coords.longitude, manual ? "manual" : "auto");
        watchLocation(true);
        if (fromGate){
          /* لا تسجيل إلا بعد وصول المكان والمواقيت وعرض التأكيد هنا. */
          Promise.resolve(done).then(function(){ gateAfterPlace(token); })
            .catch(function(){ gateAfterPlace(token); });
        }
      },
      function(err){
        state.locating = false;
        /* تجاوز المستخدم المحاولة باختيار صريح («ليس الآن»/مدينة يدوية):
           لا نعيد فتح البوابة ولا نغيّر اختياره. */
        if (fromGate && (!gateActive || token !== gateToken)) return;
        var denied = err && err.code === 1;
        /* داخل البوابة لا نحفظ رفضًا نهائيًا أبدًا: نبقى عندها حتى يفعّل
           المستخدم الموقع/الإذن ويدوس «حاول تاني» فيعيد الكشف فورًا،
           أو يختار بنفسه مدينة يدوية أو «ليس الآن». */
        if (!fromGate && denied) saveConsent("denied");
        else if (!state.place && !state.consent) saveConsent("asked");
        if (denied) state.locationBlocked = true;
        if (state.place){
          setStatus(denied ?
            "المتصفح حظر إذن الموقع، فتعذر تحديثه؛ تبقى المواقيت على مكانك المحفوظ: " + placeLabel(state.place) + ". الضغط المتكرر لن يفتح الإذن — فعّله من إعدادات المتصفح أو ابحث عن مدينتك يدويًا من الإعدادات ← المدينة والموقع." :
            "تعذر تحديد موقع جديد الآن؛ تبقى المواقيت على مكانك المحفوظ: " + placeLabel(state.place) + ".");
          if (state.timings) render(); else renderPlaceLoading();
        } else if (fromGate){
          var allow = el("locationAllowBtn");
          if (denied){
            if (allow) allow.textContent = "فعّلت الإذن — حاول تاني";
            setGateStatus("error",
              "المتصفح حظر إذن الموقع، ومش هنعرض مواقيت عشوائية. " +
              "الضغط المتكرر لن يعيد فتح نافذة الإذن — اتبع الخطوات تحت، أو ابحث عن مدينتك يدويًا فتظهر مواقيتك فورًا.");
            renderNoPlace("المتصفح حظر إذن الموقع، فلن تظهر مواقيت عشوائية. اتبع خطوات تفعيل الإذن أو ابحث عن مدينتك يدويًا — الحل الفوري.");
          } else {
            if (allow) allow.textContent = "فعّلت الموقع — حاول تاني";
            setGateStatus("error",
              "تعذر الحصول على إحداثيات مكانك، فمش هنعرض مواقيت عشوائية. " +
              "غالبًا موقع تلفونك نفسه مقفول من الإعدادات: فعّل الموقع (GPS) واتبع الخطوات تحت، " +
              "وبعدين دوس «فعّلت الموقع — حاول تاني». أو ابحث عن مدينتك يدويًا فتظهر مواقيتك فورًا.");
            renderNoPlace("تعذر تحديد موقعك الآن، فلن تظهر مواقيت عشوائية. فعّل موقع الهاتف أو ابحث عن مدينتك يدويًا — الحل الفوري.");
          }
          setGateView("error");
          if (allow) setTimeout(function(){ try { allow.focus(); } catch(e){} }, 50);
        } else {
          renderNoPlace(denied ?
            "المتصفح حظر إذن الموقع، فلن تظهر مواقيت عشوائية. اتبع خطوات تفعيل الإذن في الإعدادات ← المدينة والموقع، أو ابحث عن مدينتك يدويًا هناك — الحل الفوري." :
            "تعذر تحديد موقعك الآن، فلن تظهر مواقيت عشوائية. فعّل موقع الهاتف (GPS) أو ابحث عن مدينتك يدويًا — الحل الفوري.");
          setStatus(denied ?
            "الضغط المتكرر على «تحديد موقعي» لن يعيد فتح نافذة الإذن. فعّل الإذن من إعدادات المتصفح ثم دوس «فعّلت الإذن — حاول تاني»، أو ابحث عن مدينتك يدويًا من الإعدادات ← المدينة والموقع." : "");
        }
        dispatchLocationUpdated();
      },
      { enableHighAccuracy:true, timeout:12000, maximumAge:0 }
    );
  }

  function loadByCity(){
    if (state.citySearching) return Promise.resolve(false);
    var city = AzkarSecurity.cleanText(el("cityInput").value, 80).trim();
    var country = AzkarSecurity.cleanText(el("countryInput").value, 80).trim();
    var searchStatus = el("prayerCitySearchStatus");
    var resultsBox = el("prayerCityResults");
    if (!city){
      if (searchStatus) searchStatus.textContent = "اكتب اسم المدينة الأول، مثل «القاهرة»، وبعدين دوس ابحث.";
      try { el("cityInput").focus(); } catch(e){}
      return Promise.resolve(false);
    }
    if (!navigator.onLine){
      if (searchStatus) searchStatus.textContent =
        "بحث المدينة يحتاج نت مرة واحدة لعرض النتائج وحفظ المكان. بعد حفظه تعمل المواقيت دون اتصال.";
      return Promise.resolve(false);
    }
    state.citySearching = true;
    var btn = el("cityBtn");
    if (btn) btn.disabled = true;
    if (searchStatus) searchStatus.textContent = "جارٍ البحث عن «" + city + "»…";
    if (resultsBox) resultsBox.textContent = "";
    return searchCities(city, country).then(function(results){
      state.citySearching = false;
      if (btn) btn.disabled = false;
      if (!results.length){
        if (searchStatus) searchStatus.textContent =
          "لم نجد مدينة بهذا الاسم. راجع الإملاء أو أضف الدولة، مثل: القاهرة — مصر.";
        return false;
      }
      if (searchStatus) searchStatus.textContent = "اختار مدينتك الصحيحة من النتائج:";
      renderCityResults(resultsBox, results, function(found){
        if (searchStatus) searchStatus.textContent =
          "تم اختيار " + found.label + " — جارٍ ضبط المواقيت والأذان والقبلة والتقويم عليها…";
        if (resultsBox) resultsBox.textContent = "";
        Promise.resolve(adoptSearchedPlace(found)).then(function(){
          if (searchStatus) searchStatus.textContent = state.timings ?
            "✓ تم حفظ مكانك: " + state.label + " — المواقيت والأذان والتقويم والقبلة مضبوطة عليه، ولن نطلب الموقع ثانية." :
            "تم حفظ مكانك: " + state.label + " — ستظهر المواقيت فور وصولها، ولن نطلب الموقع ثانية.";
        });
      });
      return true;
    }).catch(function(){
      state.citySearching = false;
      if (btn) btn.disabled = false;
      if (searchStatus) searchStatus.textContent =
        "تعذر البحث الآن. اتأكد من النت وحاول تاني، أو فعّل إذن الموقع من الخطوات فوق.";
      return false;
    });
  }

  function stopWatchLocation(){
    if (state.watchId != null && navigator.geolocation && navigator.geolocation.clearWatch) {
      try { navigator.geolocation.clearWatch(state.watchId); } catch(e){}
    }
    state.watchId = null;
  }
  function watchLocation(forceGranted){
    if (state.watchId != null || !navigator.geolocation || !navigator.geolocation.watchPosition) return;
    function start(){
      if (state.watchId != null) return;
      state.watchId = navigator.geolocation.watchPosition(
        function(pos){
          var coords = placeCoords(state.place);
          if (state.place && state.place.type === "coords" && coords &&
              distanceKm(coords.lat, coords.lon, pos.coords.latitude, pos.coords.longitude) > 10){
            useCoords(pos.coords.latitude, pos.coords.longitude, "moved");
          }
        },
        function(err){
          if (err && err.code === 1){ stopWatchLocation(); saveConsent("denied"); }
        },
        { timeout:20000, maximumAge:0 }
      );
    }
    if (forceGranted) start();
    else permissionState().then(function(permission){ if (permission === "granted") start(); });
  }
  function clearLocation(){
    stopWatchLocation();
    state.place = null;
    state.label = ""; state.clearArmed = false; state.locationBlocked = false;
    var cityResults = el("prayerCityResults"); if (cityResults) cityResults.textContent = "";
    var cityStatus = el("prayerCitySearchStatus"); if (cityStatus) cityStatus.textContent = "";
    var homeForm = el("homeCitySearchForm"); if (homeForm) homeForm.hidden = true;
    var homeResults = el("homeCityResults"); if (homeResults) homeResults.textContent = "";
    var homeStatus = el("homeCitySearchStatus"); if (homeStatus) homeStatus.textContent = "";
    clearTimingsForNewPlace();
    try {
      localStorage.removeItem(PLACE_KEY);
      localStorage.removeItem(CACHE_KEY);
      localStorage.removeItem("azkar_prayer_cache");
      localStorage.removeItem("azkar_city");
    } catch(e){}
    saveConsent("cleared");
    try { el("cityInput").value = ""; el("countryInput").value = ""; } catch(e){}
    renderNoPlace("تم مسح الموقع المحفوظ. لن تظهر مواقيت حتى تحدّد موقعك أو تدخل مدينتك.");
    setStatus("");
    dispatchLocationUpdated();
  }
  function maybeShowLocationPrompt(){
    /* بوابة الموقع قبل التسجيل والرئيسية، إلا أثناء تعديل ملف موجود. */
    if (document.body && document.body.classList.contains("profile-gate-open")) return;
    if (gateActive) return;
    /* نطلب الموقع عند كل فتح حتى يحسمه المستخدم بنفسه: نجاح التحديد، أو
       مدينة يدوية، أو «ليس الآن». حالتا «asked» و«denied» لا تمنعان
       البوابة أبدًا، لأن موقع الهاتف قد يكون مقفولًا أو الإذن محظورًا
       من بيئة العرض دون أن يختار المستخدم شيئًا أصلًا. */
    if (!locationStepNeeded()) return;
    var settled = false;
    function decide(permission){
      if (settled) return;
      settled = true;
      if (state.place || state.locating || gateActive) return;
      showLocationPrompt();
      /* الإذن ممنوح أصلًا: نكشف فورًا، والتأكيد يظهر في البوابة قبل التسجيل. */
      if (permission === "granted") loadByLocation(false);
    }
    permissionState().then(decide);
    /* بعض بيئات العرض لا ترد على فحص الإذن أصلًا، فلا نعلّق البوابة عليها. */
    setTimeout(function(){ decide(null); }, 1200);
  }

  function init(){
    loadSaved();
    try {
      if (state.place && state.place.type === "city"){
        el("cityInput").value = state.place.city || "";
        el("countryInput").value = state.place.country || "";
      }
      var sel = el("methodSelect");
      if (sel) sel.value = savedMethod() || "auto";
    } catch(e){}

    if (state.place && state.timings){
      render();
      setStatus(state.staleFrom ?
        "مواقيت " + state.label + " المحفوظة من " + state.staleFrom + " تُعرض تقريبًا لليوم حتى يصل التحديث." :
        navigator.onLine ? "جارٍ تحديث مواقيت " + state.label + "…" :
        "أنت دون اتصال — مواقيت " + state.label + " من المكان المحفوظ على جهازك.");
    } else if (state.place){
      renderPlaceLoading(navigator.onLine ? "جارٍ جلب مواقيت مكانك المحفوظ…" :
        "أنت دون اتصال — جارٍ حساب مواقيت مكانك المحفوظ على جهازك…");
    } else {
      if (state.consent === "denied") state.locationBlocked = true;
      renderNoPlace(state.consent === "denied" ?
        "المتصفح حظر إذن الموقع، فلن تظهر مواقيت عشوائية. اتبع خطوات تفعيل الإذن في الإعدادات ← المدينة والموقع، أو ابحث عن مدينتك يدويًا هناك — الحل الفوري." :
        state.consent ?
        "لم يُحدد الموقع بعد. لن تظهر مواقيت عشوائية. حدّد موقعك أو أدخل مدينتك متى شئت." :
        "حدّد موقعك أو أدخل مدينتك لتظهر مواقيت مكانك بالضبط.");
    }
    renderLocationUI();

    el("locBtn").addEventListener("click", function(){ loadByLocation(true); });
    el("homeLocateBtn").addEventListener("click", function(){ loadByLocation(true); });
    el("homeManualBtn").addEventListener("click", function(){
      var form = el("homeCitySearchForm");
      if (!form){ openManualCity(false); return; }
      form.hidden = false;
      setTimeout(function(){
        try { form.scrollIntoView({ behavior:"smooth", block:"center" }); } catch(e){}
        var input = el("homeCityInput");
        if (input) try { input.focus(); } catch(e){}
      }, 50);
    });
    el("homeCitySearchForm").addEventListener("submit", function(ev){
      ev.preventDefault();
      if (state.citySearching) return;
      var city = AzkarSecurity.cleanText(el("homeCityInput").value, 80).trim();
      var country = AzkarSecurity.cleanText(el("homeCountryInput").value, 80).trim();
      var searchStatus = el("homeCitySearchStatus");
      var resultsBox = el("homeCityResults");
      if (!city){
        if (searchStatus) searchStatus.textContent = "اكتب اسم المدينة الأول، مثل «القاهرة»، وبعدين دوس ابحث.";
        try { el("homeCityInput").focus(); } catch(e){}
        return;
      }
      if (!navigator.onLine){
        if (searchStatus) searchStatus.textContent =
          "بحث المدينة يحتاج نت مرة واحدة لعرض النتائج وحفظ المكان. بعد حفظه تعمل المواقيت دون اتصال.";
        return;
      }
      state.citySearching = true;
      var btn = el("homeCityBtn");
      if (btn) btn.disabled = true;
      if (searchStatus) searchStatus.textContent = "جارٍ البحث عن «" + city + "»…";
      if (resultsBox) resultsBox.textContent = "";
      searchCities(city, country).then(function(results){
        state.citySearching = false;
        if (btn) btn.disabled = false;
        if (!results.length){
          if (searchStatus) searchStatus.textContent =
            "لم نجد مدينة بهذا الاسم. راجع الإملاء أو أضف الدولة، مثل: القاهرة — مصر.";
          return;
        }
        if (searchStatus) searchStatus.textContent = "اختار مدينتك الصحيحة من النتائج:";
        renderCityResults(resultsBox, results, function(found){
          if (searchStatus) searchStatus.textContent =
            "تم اختيار " + found.label + " — جارٍ ضبط المواقيت والأذان والقبلة والتقويم عليها…";
          if (resultsBox) resultsBox.textContent = "";
          Promise.resolve(adoptSearchedPlace(found)).then(function(){
            if (searchStatus) searchStatus.textContent = state.timings ?
              "✓ تم حفظ مكانك: " + state.label + " — المواقيت والأذان والتقويم والقبلة مضبوطة عليه، ولن نطلب الموقع ثانية." :
              "تم حفظ مكانك: " + state.label + " — ستظهر المواقيت فور وصولها، ولن نطلب الموقع ثانية.";
            var form = el("homeCitySearchForm");
            if (form) try { form.scrollIntoView({ behavior:"smooth", block:"center" }); } catch(e){}
          });
        });
      }).catch(function(){
        state.citySearching = false;
        if (btn) btn.disabled = false;
        if (searchStatus) searchStatus.textContent =
          "تعذر البحث الآن. اتأكد من النت وحاول تاني، أو فعّل إذن الموقع من خطوات الإعدادات ← المدينة والموقع.";
      });
    });
    el("locationAllowBtn").addEventListener("click", function(){ loadByLocation(true); });
    el("locationManualBtn").addEventListener("click", function(){ openManualCity(true); });
    el("locationDeclineBtn").addEventListener("click", function(){ declineLocation("declined"); });
    el("locationContinueBtn").addEventListener("click", function(){
      if (gateActive) finishLocationStep();
    });
    el("locationRetryTimesBtn").addEventListener("click", retryGateTimings);
    el("locationManualForm").addEventListener("submit", submitGateManual);
    el("prayerCitySearchForm").addEventListener("submit", function(ev){
      ev.preventDefault(); loadByCity();
    });
    el("prayerRetryLocateBtn").addEventListener("click", function(){ loadByLocation(true); });
    el("clearLocationBtn").addEventListener("click", function(){
      if (!state.place) return;
      if (!state.clearArmed){
        state.clearArmed = true;
        renderLocationUI();
        setStatus("سيُمسح المكان والمواقيت المحفوظة من هذا الجهاز فقط. اضغط الزر ثانية للتأكيد.");
        setTimeout(function(){ state.clearArmed = false; renderLocationUI(); }, 5000);
        return;
      }
      clearLocation();
    });
    el("refreshBtn").addEventListener("click", function(){
      if (state.place) refresh("manual");
    });
    el("methodSelect").addEventListener("change", function(){
      try { localStorage.setItem(METHOD_KEY, el("methodSelect").value); } catch(e){}
      if (state.place) refresh("method"); else renderNoPlace();
    });
    var schoolEl = el("schoolSelect");
    if (schoolEl){
      schoolEl.value = String(savedSchool());
      schoolEl.addEventListener("change", function(){
        try { localStorage.setItem(SCHOOL_KEY, schoolEl.value === "1" ? "1" : "0"); } catch(e){}
        state.tomorrowFajrEpoch = null; state.tomorrowFajrTime = null;
        if (state.place) refresh("school"); else { lastRenderSig = ""; renderNoPlace(); }
      });
    }
    var adjust = savedAdjust();
    document.querySelectorAll("[data-adjust]").forEach(function(inp){
      var k = inp.getAttribute("data-adjust");
      inp.value = adjust[k] || 0;
      inp.addEventListener("change", function(){
        var cur = savedAdjust();
        var v = Math.round(Number(inp.value)) || 0;
        cur[k] = Math.max(-30, Math.min(30, v));
        inp.value = cur[k];
        try { localStorage.setItem(ADJUST_KEY, JSON.stringify(cur)); } catch(e){}
        state.tomorrowFajrEpoch = null; state.tomorrowFajrTime = null;
        lastRenderSig = ""; if (state.place) render(); else renderNoPlace();
      });
    });
    el("homePrayer").addEventListener("click", function(){ openPrayerSettings(); });
    el("afterPrayerBtn").addEventListener("click", function(){ openCategory("prayer"); });

    window.addEventListener("online", function(){
      if (!state.place) return; /* عودة النت لا تعيد طلب إذن الموقع أبدًا */
      ensurePlaceName().then(ensureManualCoords).then(function(){ refresh("online"); });
    });
    window.addEventListener("offline", function(){
      if (!state.place){
        renderNoPlace("أنت دون اتصال ولم يُحدد الموقع بعد. لن تظهر مواقيت عشوائية.");
        return;
      }
      if (!applyLocalTimings(dateISOInTz(state.timezone || state.place.timezone),
          "أنت دون اتصال — مواقيت " + placeLabel(state.place) + "")) {
        if (state.timings){
          setStatus("أنت دون اتصال — تُعرض آخر مواقيت محفوظة لـ" + placeLabel(state.place) + ".");
          render();
        } else {
          renderPlaceLoading("أنت دون اتصال، وهذا المكان يحتاج اتصالًا مرة واحدة لجلب مواقيته أو إحداثياته.");
        }
      }
    });
    document.addEventListener("visibilitychange", function(){
      if (document.hidden || !state.place) return;
      watchLocation(false);
      if (dateISOInTz(state.timezone || state.place.timezone) !== state.dateISO ||
          Date.now() - state.lastFetchAt > 3600000){
        refresh("visible");
      }
    });

    setInterval(tickCountdown, 1000);
    document.addEventListener("visibilitychange", function(){
      if (!document.hidden) tickCountdown();
    });
    setInterval(function(){
      if (state.place && state.timings) render();
      if (state.place && state.dateISO &&
          dateISOInTz(state.timezone || state.place.timezone) !== state.dateISO) refresh("newday");
    }, 60000);

    if (state.place){
      ensurePlaceName().then(ensureManualCoords).then(function(){ refresh("init"); });
      watchLocation(false); /* فقط إن كان الإذن ممنوحًا أصلًا، بلا طلب جديد */
    } else {
      maybeShowLocationPrompt();
    }
  }


  function schedule(){
    if (!state.place) return [];
    var rows = prayerEpochs().filter(function(r){ return r.key !== "Sunrise"; })
      .map(function(r){ return { key:r.key, name:NAMES[r.key], epoch:r.epoch, time:r.time, dateISO:state.dateISO }; });
    if (rows.length && !nextPrayer(Date.now())){
      ensureTomorrowFajr();
      if (state.tomorrowFajrEpoch && state.tomorrowFajrEpoch > Date.now())
        rows.push({ key:"Fajr", name:NAMES.Fajr, epoch:state.tomorrowFajrEpoch,
                    time:state.tomorrowFajrTime,
                    dateISO:addDaysISO(state.dateISO, 1) });
    }
    return rows;
  }
  function place(){
    return placeCoords(state.place);
  }
  window.PrayerSchedule = schedule;
  window.PrayerLocalCalc = localCalc;
  window.PrayerPlace = place;
  window.PrayerInfo = function(){
    return { place: state.place, method: state.method || chosenMethod(state.timezone, state.place),
             timezone: state.timezone || (state.place && state.place.timezone) || null,
             label: state.label || placeLabel(state.place), consent: state.consent,
             timings: state.timings,
             school: savedSchool(), adjust: savedAdjust() };
  };
  window.PrayerLocate = function(){ loadByLocation(true); };
  window.PrayerMaybeShowLocationPrompt = maybeShowLocationPrompt;
  window.PrayerFinishLocationStep = finishLocationStep;
  window.PrayerAdoptCoords = function(lat, lon, reason){ return useCoords(lat, lon, reason || "manual"); };
  window.PrayerClearLocation = clearLocation;
  return { init:init, refresh:refresh, schedule:schedule, place:place,
           localCalc:localCalc, applyLocalTimings:applyLocalTimings,
           locate:function(){ loadByLocation(true); }, adoptCoords:useCoords,
           clearLocation:clearLocation,
           rerender:function(){ lastRenderSig = ""; if (state.place) render(); else renderNoPlace(); },
           _test:{ photonPlace:photonPlace, buildPlaceLabel:buildPlaceLabel,
                   methodForCountry:methodForCountry, countryCodeOf:countryCodeOf,
                   chosenMethod:chosenMethod, placeIdentity:placeIdentity,
                   profileExists:profileExists, locationStepNeeded:locationStepNeeded,
                   showLocationPrompt:showLocationPrompt,
                   searchCities:searchCities, adoptSearchedPlace:adoptSearchedPlace,
                   loadByCity:loadByCity,
                   finishLocationStep:finishLocationStep,
                   get gateActive(){ return gateActive; } } };
})();


window.AzkarApp = { toast: toast, show: function(v){ showView(v); },
  goTo: function(view, panelId){ if (panelId === "qiblaBtn" || view === "qibla") showView("qibla"); else showView(view); },
  openSurah: function(n){ Nav.push(baseScreen("surah:" + n)); },
  openDhikr: function(catId, index){
    var c = catById(catId); if (!c) return;
    state[catId].index = Math.max(0, Math.min(c.items.length - 1, index || 0));
    openCategory(catId);
  },
  openTasbeeh: function(id){
    var e = tbFind(id);
    if (e) tbSelect(e);
    showView("tasbeeh");
  }
};

/* ===== adhan.js (مزامنة GitHub: أذان وتنبيه لكل صلاة) ===== */
// الأذان التلقائي عند دخول وقت الصلاة + تنبيه قبلها + دعاء بعد الأذان
// - الأصوات من مكتبة Aladhan الموثقة (cdn.aladhan.com/audio/adhans).
// - يعتمد على window.PrayerSchedule() من prayer.js: [{key,name,epoch,time}] للصلوات الخمس.
// - حدّ المتصفح بصراحة: التشغيل التلقائي للصوت قد يتطلب تفاعلًا أولًا مع الصفحة،
//   والتصغير لا يوقفه من جهة الكود، لكن إغلاق الصفحة تمامًا يوقفه؛
//   وليس بديلًا عن تطبيق أذان أصلي والهاتف مقفل.
window.Adhan = (function () {
  "use strict";

  var SETTINGS_KEY = "azkar_adhan";
  var FIRED_KEY = "azkar_adhan_fired";
  var CHECK_MS = 20000;        // فحص كل 20 ثانية
  var WINDOW_MS = 300000;      // نافذة 5 دقائق بعد دخول الوقت (لا نشغّل قبل الوقت أبدًا)

  // a9 موثق في صفحة aladhan.com/download-adhans باسم مشاري راشد العفاسي.
  // الباقي خيارات إضافية من نفس المكتبة دون نسبة لمؤذن لم يثبت اسمه.
  var VOICES = [
    { id: "a9", label: "مشاري راشد العفاسي", url: "https://cdn.aladhan.com/audio/adhans/a9.mp3" },
    { id: "a1", label: "أذان إضافي ١", url: "https://cdn.aladhan.com/audio/adhans/a1.mp3" },
    { id: "a2", label: "أذان إضافي ٢", url: "https://cdn.aladhan.com/audio/adhans/a2.mp3" },
    { id: "a3", label: "أذان إضافي ٣", url: "https://cdn.aladhan.com/audio/adhans/a3.mp3" },
    { id: "a4", label: "أذان إضافي ٤", url: "https://cdn.aladhan.com/audio/adhans/a4.mp3" }
  ];
  var PRE_OPTIONS = [0, 5, 10, 15, 30];

  var DUA_TEXT = "اللَّهُمَّ رَبَّ هَذِهِ الدَّعْوَةِ التَّامَّةِ، وَالصَّلَاةِ الْقَائِمَةِ، " +
    "آتِ مُحَمَّدًا الْوَسِيلَةَ وَالْفَضِيلَةَ، وَابْعَثْهُ مَقَامًا مَحْمُودًا الَّذِي وَعَدْتَهُ";
  var DUA_SOURCE = "دعاء بعد الأذان — رواه البخاري";
  // لا يوجد رقم تسجيل حصن مسلم مؤكد لهذا الدعاء في بيانات المشروع، لذا يُعرض نصًا فقط.

  var HONEST_NOTE = "الأذان التلقائي مفعّل.";

  var PRAYERS = [
    { key: "Fajr", name: "الفجر" }, { key: "Dhuhr", name: "الظهر" },
    { key: "Asr", name: "العصر" }, { key: "Maghrib", name: "المغرب" },
    { key: "Isha", name: "العشاء" }
  ];
  // إعداد لكل صلاة: تفعيلها وصوتها وتنبيهها، و«افتراضي» يعني اتباع الإعداد العام
  function defaultPerPrayer() {
    var out = {};
    PRAYERS.forEach(function (p) {
      out[p.key] = { enabled: true, sound: "default", pre: "default" };
    });
    return out;
  }
  function normalizeSettings(raw) {
    var out = { enabled: false, sound: "a9", pre: 15, perPrayer: defaultPerPrayer() };
    if (!raw || typeof raw !== "object") return out;
    out.enabled = !!raw.enabled;
    if (VOICES.some(function (v) { return v.id === raw.sound; })) out.sound = raw.sound;
    if (PRE_OPTIONS.indexOf(Number(raw.pre)) >= 0) out.pre = Number(raw.pre);
    if (raw.perPrayer && typeof raw.perPrayer === "object") {
      PRAYERS.forEach(function (p) {
        var r = raw.perPrayer[p.key];
        if (!r || typeof r !== "object") return;
        out.perPrayer[p.key].enabled = r.enabled !== false;
        if (r.sound === "default" || VOICES.some(function (v) { return v.id === r.sound; })) {
          out.perPrayer[p.key].sound = r.sound;
        }
        if (r.pre === "default" || PRE_OPTIONS.indexOf(Number(r.pre)) >= 0) {
          out.perPrayer[p.key].pre = r.pre === "default" ? "default" : Number(r.pre);
        }
      });
    }
    return out;
  }
  // الإعداد الفعلي لصلاة: العام مفتاح رئيسي، والخاص يتغلب عند اختياره
  function resolvePrayer(cfg, key) {
    var c = normalizeSettings(cfg);
    var per = c.perPrayer[key] || { enabled: true, sound: "default", pre: "default" };
    return {
      enabled: c.enabled && per.enabled,
      sound: per.sound === "default" ? c.sound : per.sound,
      pre: per.pre === "default" ? c.pre : per.pre
    };
  }
  var settings = normalizeSettings(null);
  var previewVoiceId = null; // صوت المعاينة الحالي لتبديل الإيقاف/الاستئناف
  var ownAudio = null;       // بديل عند غياب AzkarAudio
  var duaBuilt = false;
  var lastStatusKey = "";

  function $(id) { return document.getElementById(id); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function dateKey(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }

  function loadSettings() {
    try {
      settings = normalizeSettings(JSON.parse(localStorage.getItem(SETTINGS_KEY) || "null"));
    } catch (e) { settings = normalizeSettings(null); }
  }
  function saveSettings() {
    try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings)); } catch (e) {}
  }

  // سجل منع التكرار: { "YYYY-MM-DD:Fajr": {adhan:true, pre:true}, ... }
  // يُنظَّف من الأيام الأقدم من أمس حتى لا يكبر بلا حد.
  function loadFired() {
    try {
      var f = JSON.parse(localStorage.getItem(FIRED_KEY) || "null");
      return (f && typeof f === "object") ? f : {};
    } catch (e) { return {}; }
  }
  function saveFired(fired) {
    var cutoff = dateKey(new Date(Date.now() - 86400000)); // أمس
    Object.keys(fired).forEach(function (k) {
      if (k.slice(0, 10) < cutoff) delete fired[k];
    });
    try { localStorage.setItem(FIRED_KEY, JSON.stringify(fired)); } catch (e) {}
  }
  function firedFlag(prayer, kind) {
    var fired = loadFired();
    var rec = fired[dateKey(new Date(prayer.epoch)) + ":" + prayer.key];
    return !!(rec && rec[kind]);
  }
  function markFired(prayer, kind) {
    var fired = loadFired();
    var k = dateKey(new Date(prayer.epoch)) + ":" + prayer.key;
    if (!fired[k]) fired[k] = {};
    fired[k][kind] = true;
    saveFired(fired);
  }

  function setStatus(text, key) {
    if (key && key === lastStatusKey) return;
    lastStatusKey = key || "";
    var el = $("adhanStatus");
    if (el) el.textContent = text;
  }
  function toast(msg) {
    if (window.AzkarApp && window.AzkarApp.toast) window.AzkarApp.toast(msg);
  }
  function notify(title, body) {
    try {
      if ("Notification" in window && Notification.permission === "granted") {
        new Notification(title, { body: body });
        return true;
      }
    } catch (e) {}
    return false;
  }
  function requestNotifyPermission() {
    try {
      if ("Notification" in window && Notification.permission === "default") {
        var p = Notification.requestPermission();
        if (p && p.catch) p.catch(function () {});
      }
    } catch (e) {}
  }

  function selectedVoice(soundId) {
    var id = soundId || settings.sound;
    return VOICES.filter(function (v) { return v.id === id; })[0] || VOICES[0];
  }

  function showDua() {
    var box = $("duaAfterAdhan");
    if (!box) return;
    if (!duaBuilt) {
      box.textContent = "";
      var title = document.createElement("p");
      title.textContent = DUA_SOURCE;
      var text = document.createElement("p");
      text.textContent = "«" + DUA_TEXT + "»";
      box.appendChild(title);
      box.appendChild(text);
      duaBuilt = true;
    }
    box.hidden = false;
    box.style.display = "";
  }
  function hideDua() {
    var box = $("duaAfterAdhan");
    if (box) { box.hidden = true; box.style.display = "none"; }
  }

  // تشغيل رابط صوتي: عبر AzkarAudio إن وجد، وإلا عنصر Audio خاص بهذا الموديول.
  function playUrl(url, key) {
    if (!navigator.onLine) {
      setStatus("الأذان يحتاج إنترنت.", "offline-audio");
      return false;
    }
    if (window.AzkarAudio && window.AzkarAudio.playQueue) {
      if (window.AzkarAudio.playQueue([url], key)) return true;
    }
    try {
      if (!ownAudio) {
        ownAudio = new Audio(); ownAudio.preload = "auto";
        window.__adhanOwnAudio = ownAudio;
        // تحكم النظام أثناء التصغير حيث تسمح البيئة، من غير وعد باستمرار مضمون.
        try {
          if ("mediaSession" in navigator) {
            if ("MediaMetadata" in window) {
              navigator.mediaSession.metadata = new MediaMetadata({
                title: "الأذان", artist: selectedVoice().label, album: "رفيق المؤمن"
              });
            }
            navigator.mediaSession.setActionHandler("pause", function () { ownAudio.pause(); });
            navigator.mediaSession.setActionHandler("play", function () { ownAudio.play(); });
            navigator.mediaSession.setActionHandler("stop", stopAdhan);
          }
        } catch (e) {}
      }
      ownAudio.src = url;
      var p = ownAudio.play();
      if (p && p.catch) p.catch(function () {
        setStatus("تعذر تشغيل الأذان تلقائيًا — قد يمنع المتصفح الصوت قبل أي تفاعل مع الصفحة. " +
          "المس أي زر في الصفحة ثم جرّب زر المعاينة.", "blocked");
      });
      return true;
    } catch (e) { return false; }
  }

  function stopAdhan() {
    if (window.AzkarAudio && window.AzkarAudio.stop) {
      // لا نوقف تلاوة/ذكرًا آخر لا علاقة له بالأذان إن أمكن معرفة ما يُشغَّل الآن
      var cur = window.AzkarAudio.currentKey ? window.AzkarAudio.currentKey() : null;
      if (!cur || String(cur).indexOf("adhan:") === 0) window.AzkarAudio.stop();
    }
    if (ownAudio) {
      try { ownAudio.pause(); ownAudio.removeAttribute("src"); ownAudio.load(); } catch (e) {}
    }
  }

  function playAdhan(prayer) {
    // التسجيل قبل التشغيل: يمنع إعادة المحاولة كل 20 ثانية (والتشغيل/الإيقاف المتناوب)
    markFired(prayer, "adhan");
    var name = prayer.name || prayer.key;
    showDua(); // يظهر الدعاء فورًا ليُقرأ بعد انتهاء الأذان
    if (window.RafiqPlus && RafiqPlus.showAdhan) RafiqPlus.showAdhan(name, prayer.time || "");
    var played = playUrl(selectedVoice(resolvePrayer(settings, prayer.key).sound).url, "adhan:" + prayer.key);
    notify("حان وقت صلاة " + name, "تقبل الله منك — " + (prayer.time || ""));
    toast("حان وقت صلاة " + name);
    setStatus(played ?
      "حان وقت صلاة " + name + " — يُشغَّل الأذان الآن، ودعاء بعد الأذان معروض بالأسفل." :
      "حان وقت صلاة " + name + " — الأذان يحتاج إنترنت.",
      "playing:" + prayer.key);
  }

  function preAlert(prayer, now) {
    markFired(prayer, "pre");
    var name = prayer.name || prayer.key;
    var mins = Math.max(1, Math.ceil((prayer.epoch - now) / 60000));
    var msg = "بقي نحو " + mins + (mins === 1 ? " دقيقة" : mins === 2 ? " دقيقتين" : " دقائق") +
      " على صلاة " + name + (prayer.time ? " (" + prayer.time + ")" : "");
    notify("تنبيه قبل الصلاة", msg);
    toast(msg);
    if (window.AppSounds) AppSounds.ring();
  }

  function schedule() {
    try {
      if (typeof window.PrayerSchedule !== "function") return null;
      var rows = window.PrayerSchedule();
      if (!rows || !rows.length) return null;
      return rows.filter(function (r) {
        return r && r.key && typeof r.epoch === "number" && isFinite(r.epoch);
      });
    } catch (e) { return null; }
  }

  function tick() {
    if (!settings.enabled) return;
    var rows = schedule();
    if (!rows || !rows.length) {
      setStatus("الأذان التلقائي مفعّل، بانتظار مواقيت الصلاة… " + HONEST_NOTE, "waiting");
      return;
    }
    var now = Date.now();
    rows.forEach(function (prayer) {
      var cfg = resolvePrayer(settings, prayer.key);
      if (!cfg.enabled) return; // صلاة أوقفها المستخدم من إعدادها الخاص
      var diff = now - prayer.epoch;
      if (diff >= 0 && diff <= WINDOW_MS) {
        if (!firedFlag(prayer, "adhan")) playAdhan(prayer);
      } else if (cfg.pre > 0 && diff < 0 && now >= prayer.epoch - cfg.pre * 60000) {
        if (!firedFlag(prayer, "pre")) preAlert(prayer, now);
      }
    });
  }

  function refreshStatus() {
    if (settings.enabled) setStatus(HONEST_NOTE, "on");
    else setStatus("الأذان التلقائي غير مفعّل.", "off");
  }

  // واجهة إعداد كل صلاة على حدة داخل بطاقة الأذان إن وُجدت الحاوية
  function buildPerPrayer() {
    var host = $("adhanPerPrayer");
    if (!host || host.getAttribute("data-built")) return;
    host.setAttribute("data-built", "1");
    host.className = "adhan-per-prayer";
    var title = document.createElement("h3");
    title.textContent = "إعداد كل صلاة على حدة";
    host.appendChild(title);
    PRAYERS.forEach(function (p) {
      var per = settings.perPrayer[p.key];
      var box = document.createElement("div");
      box.className = "adhan-prayer-row";
      var h = document.createElement("h4");
      h.textContent = "صلاة " + p.name;
      box.appendChild(h);

      var row1 = document.createElement("label");
      row1.className = "plus-row";
      var check = document.createElement("input");
      check.type = "checkbox"; check.checked = per.enabled; check.style.width = "auto";
      check.setAttribute("aria-label", "تشغيل أذان " + p.name);
      check.addEventListener("change", function () {
        settings.perPrayer[p.key].enabled = check.checked;
        saveSettings();
      });
      row1.appendChild(check);
      row1.appendChild(document.createTextNode("تشغيل أذان " + p.name));
      box.appendChild(row1);

      var row2 = document.createElement("div");
      row2.className = "plus-row";
      var soundSel = document.createElement("select");
      soundSel.setAttribute("aria-label", "صوت أذان " + p.name);
      var defOpt = document.createElement("option");
      defOpt.value = "default"; defOpt.textContent = "الصوت الافتراضي العام";
      soundSel.appendChild(defOpt);
      VOICES.forEach(function (v) {
        var o = document.createElement("option");
        o.value = v.id; o.textContent = v.label;
        soundSel.appendChild(o);
      });
      soundSel.value = per.sound;
      soundSel.addEventListener("change", function () {
        settings.perPrayer[p.key].sound = soundSel.value;
        saveSettings();
      });
      var preSel = document.createElement("select");
      preSel.setAttribute("aria-label", "تنبيه قبل صلاة " + p.name);
      var defPre = document.createElement("option");
      defPre.value = "default"; defPre.textContent = "التنبيه الافتراضي العام";
      preSel.appendChild(defPre);
      PRE_OPTIONS.forEach(function (m) {
        var o = document.createElement("option");
        o.value = String(m);
        o.textContent = m === 0 ? "بدون تنبيه" : "قبلها بـ" + m + " دقيقة";
        preSel.appendChild(o);
      });
      preSel.value = String(per.pre);
      preSel.addEventListener("change", function () {
        settings.perPrayer[p.key].pre =
          preSel.value === "default" ? "default" : Number(preSel.value);
        saveSettings();
      });
      row2.appendChild(soundSel);
      row2.appendChild(preSel);
      box.appendChild(row2);
      host.appendChild(box);
    });
  }

  function init() {
    loadSettings();

    var enabledEl = $("adhanEnabled");
    var selectEl = $("adhanSelect");
    var preEl = $("prePrayerSelect");
    var previewBtn = $("adhanPreviewBtn");
    var stopBtn = $("adhanStopBtn");
    var duaBtn = $("duaAfterAdhanBtn");

    if (selectEl) {
      selectEl.textContent = "";
      VOICES.forEach(function (v) {
        var opt = document.createElement("option");
        opt.value = v.id;
        opt.textContent = v.label;
        selectEl.appendChild(opt);
      });
      selectEl.value = settings.sound;
      selectEl.addEventListener("change", function () {
        settings.sound = selectEl.value;
        saveSettings();
      });
    }
    if (preEl) {
      if (!preEl.options || !preEl.options.length) {
        PRE_OPTIONS.forEach(function (m) {
          var opt = document.createElement("option");
          opt.value = String(m);
          opt.textContent = m === 0 ? "بدون تنبيه قبل الصلاة" : "قبل الصلاة بـ" + m + " دقيقة";
          preEl.appendChild(opt);
        });
      }
      preEl.value = String(settings.pre);
      preEl.addEventListener("change", function () {
        var v = Number(preEl.value);
        settings.pre = PRE_OPTIONS.indexOf(v) >= 0 ? v : 0;
        saveSettings();
      });
    }
    if (enabledEl) {
      enabledEl.checked = settings.enabled;
      enabledEl.addEventListener("change", function () {
        settings.enabled = !!enabledEl.checked;
        saveSettings();
        if (settings.enabled) {
          requestNotifyPermission();
          refreshStatus();
          tick();
        } else {
          refreshStatus();
        }
      });
    }
    if (previewBtn) {
      previewBtn.addEventListener("click", function () {
        // نفس الصوت الشغال: ضغطة توقفه مؤقتًا وضغطة تستأنفه.
        // صوت مختلف عن الشغال: نوقف القديم ونبدأ الجديد من الأول.
        var curKey = window.AzkarAudio && AzkarAudio.currentKey
          ? AzkarAudio.currentKey() : null;
        if (curKey === "adhan:preview" && previewVoiceId === settings.sound) {
          AzkarAudio.playQueue([], "adhan:preview");
          return;
        }
        stopAdhan();
        if (!navigator.onLine) {
          setStatus("يحتاج إنترنت.", "offline-audio");
          toast("الأذان يحتاج إنترنت");
          return;
        }
        previewVoiceId = settings.sound;
        playUrl(selectedVoice().url, "adhan:preview");
        setStatus("معاينة: " + selectedVoice().label + " — اضغط «إيقاف» لإنهائها.", "preview");
      });
    }
    if (stopBtn) {
      stopBtn.addEventListener("click", function () {
        stopAdhan();
        refreshStatus();
      });
    }
    if (duaBtn) {
      duaBtn.addEventListener("click", function () {
        var box = $("duaAfterAdhan");
        if (box && duaBuilt && !box.hidden) { hideDua(); return; }
        showDua();
        toast("دعاء بعد الأذان");
      });
    }

    buildPerPrayer();
    hideDua();
    refreshStatus();
    setInterval(tick, CHECK_MS);
    // التصغير/الإخفاء: لا نوقف الأذان؛ نفحص المواعيد فقط عند الرجوع للواجهة.
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden) tick();
    });
    // الإغلاق التام فقط يوقف صوت الأذان الاحتياطي أيضًا.
    window.addEventListener("pagehide", stopAdhan);
    window.addEventListener("beforeunload", stopAdhan);
    tick();
  }

  return { init: init,
           _test: { normalizeSettings: normalizeSettings, resolvePrayer: resolvePrayer } };
})();


/* ===== qibla.js (من النسخة النهائية على GitHub) ===== */
// اتجاه القبلة: حساب كروي لاتجاه الكعبة + بوصلة الجهاز إن توفرت
// - الموقع من window.PrayerPlace() إن وجد، أو geolocation عند ضغط الزر.
// - بدون بوصلة: اتجاه ثابت بالدرجات من الشمال (يُستخدم مع بوصلة خارجية أو معرفة الشمال).
// - دقة البوصلة تعتمد على الجهاز ومعايرته، وتتأثر بالمعدن والمغناطيس القريب.
window.Qibla = (function () {
  "use strict";

  var KAABA = { lat: 21.422487, lon: 39.826206 };
  var CARDINALS = ["الشمال", "الشمال الشرقي", "الشرق", "الجنوب الشرقي",
    "الجنوب", "الجنوب الغربي", "الغرب", "الشمال الغربي"];

  var place = null;          // {lat, lon}
  var bearingDeg = null;     // اتجاه القبلة من الشمال
  var heading = null;        // اتجاه أعلى الهاتف من الشمال (من البوصلة)
  var smoothHeading = null;  // تنعيم اهتزاز البوصلة
  var gotAbsolute = false;   // وصل حدث deviceorientationabsolute (أدق من النسبي)
  var compassListening = false;
  var compassTimer = null;

  function $(id) { return document.getElementById(id); }
  function toRad(d) { return d * Math.PI / 180; }
  function validCoords(lat, lon) {
    return typeof lat === "number" && typeof lon === "number" &&
      isFinite(lat) && isFinite(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;
  }

  // الاتجاه الابتدائي (bearing) من نقطة إلى الكعبة بالصيغة الكروية، 0..360 من الشمال
  function bearing(lat, lon) {
    if (!validCoords(lat, lon)) return null;
    var phi1 = toRad(lat), phi2 = toRad(KAABA.lat);
    var dLambda = toRad(KAABA.lon - lon);
    var y = Math.sin(dLambda) * Math.cos(phi2);
    var x = Math.cos(phi1) * Math.sin(phi2) -
      Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLambda);
    return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
  }

  // المسافة إلى الكعبة بالكيلومتر (haversine)
  function distanceKm(lat, lon) {
    if (!validCoords(lat, lon)) return null;
    var R = 6371;
    var dLat = toRad(KAABA.lat - lat), dLon = toRad(KAABA.lon - lon);
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(toRad(lat)) * Math.cos(toRad(KAABA.lat)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 2 * R * Math.asin(Math.min(1, Math.sqrt(a)));
  }

  function cardinal(deg) {
    return CARDINALS[Math.round(deg / 45) % 8];
  }
  function fmtNum(n) {
    try { return Math.round(n).toLocaleString("ar-EG"); }
    catch (e) { return String(Math.round(n)); }
  }
  function setStatus(text) {
    var el = $("qiblaStatus");
    if (el) el.textContent = text;
  }

  function render() {
    var needle = $("qiblaNeedle");
    var degEl = $("qiblaDeg");
    var distEl = $("qiblaDist");
    if (bearingDeg === null) {
      if (needle) needle.style.transform = "rotate(0deg)";
      if (degEl) degEl.textContent = "";
      if (distEl) distEl.textContent = "";
      return;
    }
    var rotation = bearingDeg - (smoothHeading === null ? 0 : smoothHeading);
    if (needle) needle.style.transform = "rotate(" + rotation.toFixed(1) + "deg)";
    if (degEl) {
      degEl.textContent = "اتجه " + fmtNum(Math.round(bearingDeg) % 360) + "° من الشمال" +
        " (نحو " + cardinal(bearingDeg) + ")" +
        (smoothHeading === null ? "" : " — أدر الهاتف حتى تشير الإبرة إلى الأعلى");
    }
    if (distEl && place) {
      distEl.textContent = "المسافة إلى الكعبة: نحو " + fmtNum(distanceKm(place.lat, place.lon)) + " كم";
    }
  }

  function setPlace(lat, lon, sourceLabel) {
    if (!validCoords(lat, lon)) return false;
    place = { lat: lat, lon: lon };
    bearingDeg = bearing(lat, lon);
    render();
    if (sourceLabel) setStatus(sourceLabel);
    return true;
  }

  function placeFromPrayer() {
    try {
      if (typeof window.PrayerPlace !== "function") return null;
      var p = window.PrayerPlace();
      if (p && validCoords(Number(p.lat), Number(p.lon))) {
        return { lat: Number(p.lat), lon: Number(p.lon) };
      }
    } catch (e) {}
    return null;
  }
  function prayerLabel() {
    try {
      var info = typeof window.PrayerInfo === "function" ? window.PrayerInfo() : null;
      return info && info.label ? info.label : "";
    } catch (e) { return ""; }
  }
  function syncFromPrayer() {
    var saved = placeFromPrayer();
    if (saved) {
      var label = prayerLabel();
      setPlace(saved.lat, saved.lon,
        "اتجاه القبلة محسوب من مكانك المحفوظ" + (label ? ": " + label : "") +
        ". اضغط الزر لتفعيل البوصلة وتحديث الموقع.");
    } else {
      place = null; bearingDeg = null; render();
      setStatus("حدّد موقعك أو أدخل مدينتك أولًا ليُحسب اتجاه القبلة من مكانك بالضبط.");
    }
  }

  function onOrientation(e) {
    var h = null;
    if (typeof e.webkitCompassHeading === "number" && isFinite(e.webkitCompassHeading)) {
      h = e.webkitCompassHeading; // iOS: درجات من الشمال مباشرة
    } else if (typeof e.alpha === "number" && isFinite(e.alpha)) {
      if (e.type === "deviceorientationabsolute") gotAbsolute = true;
      else if (gotAbsolute) return; // الحدث المطلق أدق، تجاهل النسبي بعده
      h = (360 - e.alpha) % 360;
      // تعويض دوران الشاشة (وضع أفقي)
      var ang = 0;
      try {
        ang = (window.screen && screen.orientation && screen.orientation.angle) ||
          window.orientation || 0;
      } catch (err) {}
      h = (h + ang + 360) % 360;
    }
    if (h === null) return;
    if (compassTimer) { clearTimeout(compassTimer); compassTimer = null; }
    heading = h;
    if (smoothHeading === null) smoothHeading = h;
    else {
      var diff = ((h - smoothHeading + 540) % 360) - 180; // أقصر فرق زاوي
      smoothHeading = (smoothHeading + diff * 0.25 + 360) % 360;
    }
    render();
  }

  function startCompass() {
    if (compassListening) return;
    compassListening = true;
    window.addEventListener("deviceorientationabsolute", onOrientation, true);
    window.addEventListener("deviceorientation", onOrientation, true);
    // إن لم تصل قراءة بوصلة خلال ثوانٍ، وضّح أن الاتجاه ثابت بلا بوصلة
    compassTimer = setTimeout(function () {
      compassTimer = null;
      if (heading === null && bearingDeg !== null) {
        setStatus("الإبرة ثابتة على افتراض أن " +
          "أعلى الشاشة نحو الشمال. استخدم الدرجات المعروضة مع بوصلة. " +
          "دقة البوصلة عمومًا تعتمد على الجهاز ومعايرته.");
      }
    }, 4000);
  }

  function requestCompassPermission() {
    // iOS 13+: إذن صريح لبيانات الحركة/الاتجاه، ولا يُطلب إلا بضغطة المستخدم
    try {
      if (typeof DeviceOrientationEvent !== "undefined" &&
          typeof DeviceOrientationEvent.requestPermission === "function") {
        return DeviceOrientationEvent.requestPermission().then(function (res) {
          return res === "granted";
        }).catch(function () { return false; });
      }
    } catch (e) {}
    return Promise.resolve(true);
  }

  function locate(fallbackPlace) {
    if (!navigator.geolocation) {
      if (fallbackPlace) {
        setPlace(fallbackPlace.lat, fallbackPlace.lon,
          "المتصفح لا يدعم تحديد الموقع، فاستُخدم آخر مكان محفوظ للمواقيت.");
      } else {
        setStatus("المتصفح لا يدعم تحديد الموقع، ولا يوجد مكان محفوظ بعد. حدّد موقعك أو مدينتك من الإعدادات ← المدينة والموقع أولًا.");
      }
      return;
    }
    setStatus("جارٍ تحديد موقعك لحساب اتجاه القبلة…");
    navigator.geolocation.getCurrentPosition(
      function (pos) {
        setPlace(pos.coords.latitude, pos.coords.longitude,
          "الاتجاه من موقعك الحالي. " +
          "أبعد الهاتف عن المعدن وحرّكه على شكل 8 للمعايرة.");
        if (typeof window.PrayerAdoptCoords === "function") {
          window.PrayerAdoptCoords(pos.coords.latitude, pos.coords.longitude, "qibla");
        }
      },
      function () {
        if (fallbackPlace) {
          setPlace(fallbackPlace.lat, fallbackPlace.lon,
            "تعذر تحديد موقع جديد (قد يكون الإذن مرفوضًا)، فاستُخدم آخر مكان محفوظ للمواقيت.");
        } else {
          setStatus("تم رفض إذن الموقع ولا يوجد مكان محفوظ. حدّد موقعك أو مدينتك من الإعدادات ← المدينة والموقع أولًا.");
        }
      },
      { enableHighAccuracy:true, timeout: 12000, maximumAge: 0 }
    );
  }

  function init() {
    // عرض فوري من المكان المحفوظ إن وجد، دون طلب إذن موقع تلقائيًا
    syncFromPrayer();
    window.addEventListener("azkar:location-updated", syncFromPrayer);

    var btn = $("qiblaBtn");
    if (btn) {
      btn.addEventListener("click", function () {
        requestCompassPermission().then(function (granted) {
          if (granted) startCompass();
          else setStatus("لم يُمنح إذن البوصلة، سيُعرض الاتجاه الثابت بالدرجات من الشمال فقط.");
          locate(place || placeFromPrayer());
        });
      });
    }
  }

  return { init: init, bearing: bearing, distanceKm: distanceKm, syncFromPrayer: syncFromPrayer };
})();


/* ===== hijri.js (من النسخة النهائية على GitHub) ===== */
// التاريخ الهجري + عدّاد رمضان + تنبيهات المواسم (العشر، عرفة، عاشوراء، العشر الأواخر)
// - التاريخ اليومي من Intl بتقويم أم القرى، وعند تعذره من Aladhan gToH.
// - عدّاد رمضان من Aladhan hToG (1 رمضان)، مع كاش محلي وتقدير تقريبي موضّح عند انقطاع النت.
// - كل التواريخ الهجرية قد تختلف بيوم حسب رؤية الهلال في بلدك.
window.Hijri = (function () {
  "use strict";

  var CACHE_KEY = "azkar_ramadan_cache";
  var MONTHS = ["محرم", "صفر", "ربيع الأول", "ربيع الآخر", "جمادى الأولى", "جمادى الآخرة",
    "رجب", "شعبان", "رمضان", "شوال", "ذو القعدة", "ذو الحجة"];
  var SYNODIC = 29.53059; // متوسط طول الشهر القمري بالأيام (للتقديرات التقريبية فقط)

  var renderedDateKey = "";

  function $(id) { return document.getElementById(id); }
  function pad(n) { return String(n).padStart(2, "0"); }
  function daysText(n) {
    if (n === 0) return "اليوم";
    if (n === 1) return "يوم واحد";
    if (n === 2) return "يومان";
    if (n >= 3 && n <= 10) return n + " أيام";
    return n + " يومًا";
  }

  // أجزاء التاريخ الهجري (أم القرى) عبر Intl، أو null إن لم يدعمه المتصفح
  function adjustDays() {
    try {
      var v = Math.round(Number(localStorage.getItem("azkar_hijri_adjust"))) || 0;
      return Math.max(-2, Math.min(2, v));
    } catch (e) { return 0; }
  }
  function gregToJdn(y, m, d) {
    var a = Math.floor((14 - m) / 12), y2 = y + 4800 - a, m2 = m + 12 * a - 3;
    return d + Math.floor((153 * m2 + 2) / 5) + 365 * y2 +
      Math.floor(y2 / 4) - Math.floor(y2 / 100) + Math.floor(y2 / 400) - 32045;
  }
  function hijriToJdn(y, m, d) {
    return d + Math.ceil(29.5 * (m - 1)) + (y - 1) * 354 +
      Math.floor((3 + 11 * y) / 30) + 1948439;
  }
  function tabularHijri(date) {
    var shifted = new Date(date.getTime() + adjustDays() * 86400000);
    var jdn = gregToJdn(shifted.getFullYear(), shifted.getMonth() + 1, shifted.getDate());
    var y = Math.floor((30 * (jdn - 1948440)) / 10631) + 1;
    while (hijriToJdn(y + 1, 1, 1) <= jdn) y++;
    while (hijriToJdn(y, 1, 1) > jdn) y--;
    var m = 1;
    while (m < 12 && hijriToJdn(y, m + 1, 1) <= jdn) m++;
    return { day: jdn - hijriToJdn(y, m, 1) + 1, month: m, year: y };
  }
  function hijriParts(date) {
    try {
      var shifted = new Date(date.getTime() + adjustDays() * 86400000);
      var parts = new Intl.DateTimeFormat("en-u-ca-islamic-umalqura", {
        day: "numeric", month: "numeric", year: "numeric"
      }).formatToParts(shifted);
      var m = {};
      parts.forEach(function (p) { m[p.type] = p.value; });
      var day = parseInt(m.day, 10), month = parseInt(m.month, 10), year = parseInt(m.year, 10);
      if (!day || month < 1 || month > 12 || !year) return tabularHijri(date);
      return { day: day, month: month, year: year };
    } catch (e) { return tabularHijri(date); }
  }

  function fetchJSON(url) {
    var ctrl = ("AbortController" in window) ? new AbortController() : null;
    var timer = ctrl ? setTimeout(function () { ctrl.abort(); }, 12000) : null;
    return fetch(url, ctrl ? { signal: ctrl.signal } : undefined)
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) { if (timer) clearTimeout(timer); return j; })
      .catch(function (e) { if (timer) clearTimeout(timer); throw e; });
  }

  // بديل gToH عند تعذر Intl: يرجع {day, month, year} أو يرفض
  function hijriFromApi(date) {
    var dmy = pad(date.getDate()) + "-" + pad(date.getMonth() + 1) + "-" + date.getFullYear();
    return fetchJSON("https://api.aladhan.com/v1/gToH/" + dmy).then(function (j) {
      var h = j && j.data && j.data.hijri;
      if (!h || !h.month) throw new Error("bad response");
      return { day: Number(h.day), month: Number(h.month.number), year: Number(h.year) };
    });
  }

  function setAll(cls, text) {
    document.querySelectorAll("." + cls).forEach(function (n) { n.textContent = text; });
  }
  function renderDate(h, date) {
    var weekday = "";
    try { weekday = date.toLocaleDateString("ar-EG", { weekday: "long" }); } catch (e) {}
    var greg = "";
    try {
      greg = date.toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" });
    } catch (e) {}
    setAll("hijri-date", (weekday ? weekday + "، " : "") +
      h.day + " " + MONTHS[h.month - 1] + " " + h.year + " هـ" +
      (greg ? " — الموافق " + greg + " م" : ""));
  }

  // فرق الأيام بين تاريخين ميلاديين (باليوم المحلي، بلا أثر للساعة/التوقيت الصيفي)
  function dayDiff(fromDate, toY, toM, toD) {
    var a = Date.UTC(fromDate.getFullYear(), fromDate.getMonth(), fromDate.getDate());
    var b = Date.UTC(toY, toM - 1, toD);
    return Math.round((b - a) / 86400000);
  }

  function loadCache() {
    try {
      var c = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
      return (c && c.hijriYear && c.gregorianISO) ? c : null;
    } catch (e) { return null; }
  }
  function saveCache(hijriYear, gregorianISO) {
    try {
      localStorage.setItem(CACHE_KEY, JSON.stringify({
        hijriYear: hijriYear, gregorianISO: gregorianISO, fetchedAt: Date.now()
      }));
    } catch (e) {}
  }

  function ramadanTargetYear(h) {
    // في رمضان نفسه نعرض رسالة الشهر، والعدّاد للسنة التالية عند الحاجة
    return h.month < 9 ? h.year : h.year + 1;
  }

  function renderCountdown(h, today, gregorianISO, approximate) {
    if (h.month === 9) {
      setAll("ramadan-countdown", "رمضان مبارك 🌙 نحن في اليوم " + h.day + " من رمضان " + h.year +
        " هـ، تقبل الله منا ومنكم.");
      return;
    }
    var targetYear = ramadanTargetYear(h);
    var days, whenText = "";
    if (gregorianISO) {
      var p = gregorianISO.split("-").map(Number);
      days = dayDiff(today, p[0], p[1], p[2]);
      try {
        whenText = " (نحو " + new Date(p[0], p[1] - 1, p[2])
          .toLocaleDateString("ar-EG", { day: "numeric", month: "long", year: "numeric" }) + " م)";
      } catch (e) {}
    } else {
      // تقدير بلا نت: أشهر قمرية متوسطة من اليوم حتى 1 رمضان
      var monthsDiff = (targetYear * 12 + 9) - (h.year * 12 + h.month);
      days = Math.max(0, Math.round(monthsDiff * SYNODIC - (h.day - 1)));
    }
    if (days <= 0) {
      setAll("ramadan-countdown", "رمضان على الأبواب بإذن الله — تحرَّ هلال رمضان " + targetYear + " هـ.");
      return;
    }
    setAll("ramadan-countdown", "متبقٍّ على رمضان " + targetYear + " هـ: " + daysText(days) + whenText +
      (approximate ? " — تقديري، قد يختلف بيوم" :
        " — وقد يختلف بيوم حسب رؤية الهلال"));
  }

  function updateCountdown(h, today) {
    if (h.month === 9) { renderCountdown(h, today, null, false); return; }
    var targetYear = ramadanTargetYear(h);
    var cache = loadCache();
    var cachedISO = (cache && cache.hijriYear === targetYear) ? cache.gregorianISO : null;
    if (cachedISO) renderCountdown(h, today, cachedISO, false);
    var fresh = cache && cache.hijriYear === targetYear &&
      Date.now() - (cache.fetchedAt || 0) < 12 * 3600000;
    if (fresh || !navigator.onLine) {
      if (!cachedISO) renderCountdown(h, today, null, true);
      return;
    }
    fetchJSON("https://api.aladhan.com/v1/hToG/01-09-" + targetYear)
      .then(function (j) {
        var g = j && j.data && j.data.gregorian;
        var m = g && String(g.date || "").match(/^(\d{2})-(\d{2})-(\d{4})$/);
        if (!m) throw new Error("bad response");
        var iso = m[3] + "-" + m[2] + "-" + m[1];
        saveCache(targetYear, iso);
        renderCountdown(h, today, iso, false);
      })
      .catch(function () {
        if (!cachedISO) renderCountdown(h, today, null, true);
      });
  }

  // أيام تقريبية حتى حدث هجري (شهر/يوم) من اليوم، بمتوسط الشهر القمري
  function daysUntil(h, month, day) {
    var cur = (h.month - 1) * SYNODIC + h.day;
    var evt = (month - 1) * SYNODIC + day;
    var diff = evt - cur;
    if (diff < 0) diff += 12 * SYNODIC;
    return Math.round(diff);
  }

  function seasonMessages(h) {
    var msgs = [];
    var inDhulHijjahTen = h.month === 12 && h.day <= 10;
    var inRamadan = h.month === 9;
    var inLastTen = inRamadan && h.day >= 21;

    if (h.month === 12 && h.day === 9) {
      msgs.push({
        title: "اليوم يوم عرفة",
        body: "أكثِر من الدعاء، وخير الدعاء دعاء يوم عرفة: «لا إله إلا الله وحده لا شريك له، " +
          "له الملك وله الحمد وهو على كل شيء قدير» (رواه الترمذي). " +
          "وصيام عرفة لغير الحاج يُكفِّر السنة الماضية والباقية (رواه مسلم)."
      });
    } else if (inDhulHijjahTen) {
      msgs.push({
        title: "نحن في العشر الأوائل من ذي الحجة",
        body: "أيام عظيمة، أكثِر فيها من التكبير والتهليل والتحميد: «الله أكبر، الله أكبر، " +
          "لا إله إلا الله، والله أكبر، الله أكبر، ولله الحمد»، ومن العمل الصالح عمومًا."
      });
    }
    if (h.month === 1 && h.day === 10) {
      msgs.push({
        title: "اليوم عاشوراء (10 محرم)",
        body: "صيام عاشوراء يُكفِّر السنة الماضية (رواه مسلم)، ويُستحب أن يُصام معه يوم قبله أو بعده."
      });
    }
    if (inLastTen) {
      msgs.push({
        title: "العشر الأواخر من رمضان",
        body: "تحرَّ ليلة القدر في الليالي الوتر من هذه العشر، وأكثِر من: «اللهم إنك عفو تحب العفو " +
          "فاعفُ عني» (رواه الترمذي)، ومن قيام الليل والدعاء."
      });
    } else if (inRamadan) {
      msgs.push({
        title: "شهر رمضان المبارك",
        body: "حافظ على أذكار الصباح والمساء، وأكثِر من الاستغفار والصلاة على النبي ﷺ وتلاوة القرآن."
      });
    }

    // تنبيهات الاقتراب (خلال 10 أيام تقريبًا) لما لم يدخل بعد
    if (!inDhulHijjahTen) {
      var dTen = daysUntil(h, 12, 1);
      if (dTen > 0 && dTen <= 10) {
        msgs.push({
          title: "اقتربت العشر الأوائل من ذي الحجة",
          body: "بعد نحو " + daysText(dTen) + " تبدأ العشر بإذن الله، فاستعد بالإكثار من " +
            "التكبير والتهليل والتحميد والعمل الصالح."
        });
      }
    }
    if (!(h.month === 1 && h.day === 10)) {
      var dAshura = daysUntil(h, 1, 10);
      if (dAshura > 0 && dAshura <= 10) {
        msgs.push({
          title: "اقترب يوم عاشوراء",
          body: "بعد نحو " + daysText(dAshura) + " يكون 10 محرم بإذن الله، وصيامه يُكفِّر " +
            "السنة الماضية (رواه مسلم)."
        });
      }
    }
    if (!inRamadan) {
      var dRamadan = daysUntil(h, 9, 1);
      if (dRamadan > 0 && dRamadan <= 10) {
        msgs.push({
          title: "اقترب شهر رمضان",
          body: "بعد نحو " + daysText(dRamadan) + " يبدأ رمضان بإذن الله، فاستعد بالتوبة " +
            "وقضاء ما عليك من صيام إن وجد."
        });
      }
    } else if (!inLastTen) {
      var dLast = daysUntil(h, 9, 21);
      if (dLast > 0 && dLast <= 10) {
        msgs.push({
          title: "اقتربت العشر الأواخر من رمضان",
          body: "بعد نحو " + daysText(dLast) + " تبدأ العشر الأواخر بإذن الله، وفيها ليلة القدر " +
            "تُتحرّى في الليالي الوتر."
        });
      }
    }
    return msgs;
  }

  function renderSeasons(h) {
    var msgs = seasonMessages(h);
    document.querySelectorAll(".season-box").forEach(function (box) {
      box.textContent = "";
      if (!msgs.length) { box.style.display = "none"; return; }
      box.style.display = "";
      msgs.forEach(function (m) {
        var item = document.createElement("div");
        var title = document.createElement("strong");
        title.textContent = m.title;
        var body = document.createElement("p");
        body.textContent = m.body;
        item.appendChild(title);
        item.appendChild(body);
        box.appendChild(item);
      });
    });
  }

  function placeToday() {
    var now = new Date(), tz = null;
    try {
      var info = typeof window.PrayerInfo === "function" ? window.PrayerInfo() : null;
      tz = info && info.place ? info.timezone : null;
    } catch (e) {}
    if (!tz) return now;
    try {
      var parts = new Intl.DateTimeFormat("en-CA", {
        timeZone:tz, year:"numeric", month:"2-digit", day:"2-digit"
      }).formatToParts(now);
      var map = {};
      parts.forEach(function (part) { map[part.type] = Number(part.value); });
      if (map.year && map.month && map.day) return new Date(map.year, map.month - 1, map.day, 12);
    } catch (e) {}
    return now;
  }
  function placeDateKey() {
    var today = placeToday();
    return today.getFullYear() + "-" + pad(today.getMonth() + 1) + "-" + pad(today.getDate());
  }
  function renderAll() {
    var today = placeToday();
    renderedDateKey = today.getFullYear() + "-" + pad(today.getMonth() + 1) + "-" + pad(today.getDate());
    var h = hijriParts(today);
    if (h) {
      renderDate(h, today);
      updateCountdown(h, today);
      renderSeasons(h);
      return;
    }
    // متصفح بلا تقويم إسلامي في Intl: بديل Aladhan
    setAll("hijri-date", "جارٍ جلب التاريخ الهجري…");
    hijriFromApi(today).then(function (apiH) {
      renderDate(apiH, today);
      updateCountdown(apiH, today);
      renderSeasons(apiH);
    }).catch(function () {
      setAll("hijri-date", "تعذر عرض التاريخ الهجري الآن (المتصفح لا يدعمه ولا يوجد اتصال).");
      setAll("ramadan-countdown", "");
      document.querySelectorAll(".season-box").forEach(function (box) { box.style.display = "none"; });
    });
  }

  function init() {
    var adjEl = $("hijriAdjust");
    if (adjEl) {
      adjEl.value = String(adjustDays());
      adjEl.addEventListener("change", function () {
        try { localStorage.setItem("azkar_hijri_adjust", adjEl.value); } catch (e) {}
        renderedDateKey = "";
        renderAll();
      });
    }
    renderAll();
    window.addEventListener("azkar:location-updated", function () {
      if (placeDateKey() !== renderedDateKey) renderAll();
    });
    // إعادة العرض عند تغيّر اليوم في مكانك والصفحة مفتوحة
    setInterval(function () {
      if (placeDateKey() !== renderedDateKey) renderAll();
    }, 30 * 60000);
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && placeDateKey() !== renderedDateKey) renderAll();
    });
  }

  return { init: init, refresh: renderAll, adjust: adjustDays };
})();


/* ===== hifz.js (من النسخة النهائية على GitHub) ===== */
// وضع الحفظ: تكرار نطاق آيات بصوت القارئ المختار + إخفاء تدريجي للكلمات للمراجعة من الذاكرة.
// يعتمد على واجهة Quran الموعودة: current() و ayahs() و playRange(start,end,repeat,trackCb)
// و highlight(n)، ويتعامل بأمان عند غياب أيٍّ منها (بديله: بناء قائمة الصوت بنفسه).
// عقد playRange المتوقع من quran.js: تكرار كل آية repeat مرات متتالية قبل الانتقال لما بعدها،
// و trackCb يُستدعى برقم الآية الجارية (ayahNumber) عند بدء كل مقطع.
window.Hifz = (function () {
  "use strict";
  var active = false;
  var bound = false;
  var lastSurah = null;
  var originals = {}; // "surah:ayah" -> innerHTML الأصلي لاستعادته حرفيًا عند الإيقاف
  var toastFn = function (m) { if (window.AzkarApp && window.AzkarApp.toast) window.AzkarApp.toast(m); };

  function $(id) { return document.getElementById(id); }
  function status(msg) { var s = $("hifzStatus"); if (s) s.textContent = msg || ""; }
  function currentSurah() {
    return (window.Quran && typeof window.Quran.current === "function") ? window.Quran.current() : null;
  }
  function totalAyahs() {
    if (window.Quran && typeof window.Quran.ayahs === "function") {
      var a = window.Quran.ayahs();
      if (a && a.length) return a.length;
    }
    var box = $("ayahs");
    var n = box ? box.querySelectorAll("span.ayah[data-ayah]").length : 0;
    if (n) return n;
    var s = currentSurah();
    return (s && window.SURAHS && window.SURAHS[s - 1]) ? window.SURAHS[s - 1].ayahs : 0;
  }

  // ---------- إخفاء الكلمات ----------
  function hideLevel() {
    var sel = $("hifzHideLevel");
    var v = sel ? parseInt(sel.value, 10) : 0;
    return isNaN(v) ? 0 : Math.max(0, Math.min(3, v));
  }
  // مستوى 1: كلمة ظاهرة وكلمة مخفية بالتناوب، 2: إخفاء أغلب الكلمات (تظهر كل رابعة)، 3: الكل
  function shouldHide(level, i) {
    if (level === 1) return i % 2 === 1;
    if (level === 2) return i % 4 !== 0;
    if (level === 3) return true;
    return false;
  }

  function transformAyah(span, surah, level) {
    var ayahNum = span.getAttribute("data-ayah");
    var key = surah + ":" + ayahNum;
    if (!(key in originals)) originals[key] = span.innerHTML;
    // رقم الآية يبقى ظاهرًا دائمًا ولا يُخفى
    var numEl = span.querySelector(".ayah-num");
    var numClone = numEl ? numEl.cloneNode(true) : null;
    if (numEl) numEl.remove();
    var words = span.textContent.split(/\s+/).filter(function (w) { return w.length; });
    span.textContent = "";
    words.forEach(function (w, i) {
      var ws = document.createElement("span");
      ws.className = "hifz-word" + (shouldHide(level, i) ? " hifz-hidden" : "");
      ws.textContent = w;
      if (shouldHide(level, i)) ws.title = "اضغط لكشف الكلمة مؤقتًا";
      span.appendChild(ws);
      span.appendChild(document.createTextNode(" "));
    });
    if (numClone) span.appendChild(numClone);
  }

  function restoreAll() {
    var box = $("ayahs"); if (!box) return;
    var surah = currentSurah();
    box.querySelectorAll("span.ayah[data-ayah]").forEach(function (span) {
      var key = surah + ":" + span.getAttribute("data-ayah");
      if (key in originals) span.innerHTML = originals[key];
    });
    originals = {};
  }

  function applyHide() {
    var box = $("ayahs"); if (!box || !active) return;
    var level = hideLevel();
    if (level === 0) { restoreAll(); return; }
    var surah = currentSurah();
    box.querySelectorAll("span.ayah[data-ayah]").forEach(function (span) {
      transformAyah(span, surah, level);
    });
  }

  function revealAll() {
    var box = $("ayahs"); if (!box) return;
    box.querySelectorAll(".hifz-hidden").forEach(function (w) { w.classList.remove("hifz-hidden"); });
    status("أُظهرت كل الكلمات. غيّر مستوى الإخفاء لإعادة الإخفاء.");
  }

  // ---------- النطاق والتشغيل ----------
  function syncRange(reset) {
    var total = totalAyahs();
    var fromEl = $("hifzFrom"), toEl = $("hifzTo");
    if (!total || !fromEl || !toEl) return;
    fromEl.min = 1; fromEl.max = total; toEl.min = 1; toEl.max = total;
    if (reset || !fromEl.value) fromEl.value = 1;
    if (reset || !toEl.value) toEl.value = Math.min(5, total);
  }
  function readRange() {
    var total = totalAyahs();
    var from = parseInt(($("hifzFrom") || {}).value, 10);
    var to = parseInt(($("hifzTo") || {}).value, 10);
    if (isNaN(from)) from = 1;
    if (isNaN(to)) to = from;
    from = Math.max(1, Math.min(total || from, from));
    to = Math.max(1, Math.min(total || to, to));
    if (to < from) { var t = from; from = to; to = t; }
    var f = $("hifzFrom"), te = $("hifzTo");
    if (f) f.value = from;
    if (te) te.value = to;
    return { from: from, to: to };
  }

  function play() {
    var surah = currentSurah();
    if (!surah) { status("افتح سورة أولًا ثم فعّل وضع الحفظ."); return; }
    var r = readRange();
    var repeat = parseInt(($("hifzRepeat") || {}).value, 10);
    if (isNaN(repeat) || repeat < 1) repeat = 1;
    // التوضيح في الواجهة: كل آية تُكرَّر متتاليةً قبل الانتقال لما بعدها
    status("يُشغَّل الآن: الآيات " + r.from + "–" + r.to + "، كل آية تُكرَّر " +
      repeat + " مرات متتالية قبل الانتقال لما بعدها، بصوت قارئ التلاوة آية بآية.");
    var track = function (ayahNum) {
      if (window.Quran && typeof window.Quran.highlight === "function") window.Quran.highlight(ayahNum);
    };
    if (window.Quran && typeof window.Quran.playRange === "function") {
      window.Quran.playRange(r.from, r.to, repeat, track);
      return;
    }
    // بديل آمن عند غياب playRange: نفس المنطق بقائمة صوت مباشرة
    if (!window.AzkarAudio) { status("الصوت غير متاح حاليًا."); return; }
    var urls = [], nums = [];
    for (var a = r.from; a <= r.to; a++) {
      for (var k = 0; k < repeat; k++) {
        urls.push(window.AzkarAudio.ayahUrl(surah, a));
        nums.push(a);
      }
    }
    window.AzkarAudio.playQueue(urls, "hifz:" + surah + ":" + r.from + "-" + r.to + "x" + repeat,
      function (idx) { track(nums[idx]); });
  }

  // ---------- التفعيل والإيقاف ----------
  function setActive(on) {
    active = !!on;
    var panel = $("hifzPanel"), toggle = $("hifzToggle");
    if (panel) panel.hidden = !active;
    if (toggle) {
      toggle.setAttribute("aria-pressed", active ? "true" : "false");
      toggle.classList.toggle("active", active);
      toggle.textContent = active ? "🧠 الحفظ: مفعّل" : "🧠 الحفظ والتسميع";
    }
    if (active) {
      lastSurah = currentSurah();
      syncRange(true);
      applyHide();
      status("اختر النطاق وعدد التكرار: كل آية تُكرَّر متتاليةً قبل الانتقال لما بعدها. " +
        "الكلمة المخفية تُكشف بالضغط عليها مؤقتًا.");
    } else {
      restoreAll();
      if (window.AzkarAudio) window.AzkarAudio.stop();
      if (window.Quran && typeof window.Quran.highlight === "function") window.Quran.highlight(null);
      status("");
    }
  }

  function onAyahsClick(e) {
    if (!active) return; // خارج وضع الحفظ لا نلمس ضغطة الآية الأصلية إطلاقًا
    var word = e.target.closest ? e.target.closest(".hifz-word") : null;
    if (word && word.classList.contains("hifz-hidden")) {
      // كشف مؤقت ثم عودة للإخفاء
      e.preventDefault(); e.stopPropagation();
      word.classList.remove("hifz-hidden");
      word.classList.add("hifz-revealed");
      setTimeout(function () {
        word.classList.remove("hifz-revealed");
        if (active && hideLevel() > 0) word.classList.add("hifz-hidden");
      }, 2500);
      return;
    }
    // إن كان وضع التفسير مفعّلًا فالضغطة له (إلا على كلمة مخفية، عولجت أعلاه)
    if (window.Tafsir && typeof window.Tafsir.isActive === "function" && window.Tafsir.isActive()) return;
    // داخل وضع الحفظ الضغطة لا تُشغّل من الآية (التشغيل من زر اللوحة بالنطاق المحدد)
    if (e.target.closest && e.target.closest("span.ayah")) {
      e.preventDefault(); e.stopPropagation();
    }
  }

  function observeSurahChange() {
    var box = $("ayahs");
    if (!box || typeof MutationObserver === "undefined") return;
    var pending = false;
    new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () {
        pending = false;
        var surah = currentSurah();
        if (surah !== lastSurah) {
          lastSurah = surah;
          originals = {}; // آيات السورة الجديدة لم تُحوَّل بعد
          if (active) { syncRange(true); applyHide(); }
        } else if (active && hideLevel() > 0 && box.querySelector("span.ayah") &&
                   !box.querySelector(".hifz-word")) {
          originals = {}; // أُعيد رسم نفس السورة (نص جديد بلا تحويل)
          applyHide();
        }
      }, 60);
    }).observe(box, { childList: true });
  }

  function setup() {
    if (bound) return;
    bound = true;
    var toggle = $("hifzToggle"), panel = $("hifzPanel");
    if (panel) panel.hidden = true;
    if (toggle) toggle.addEventListener("click", function () { setActive(!active); });
    var playBtn = $("hifzPlayBtn");
    if (playBtn) {
      playBtn.title = "كل آية تُكرَّر متتاليةً قبل الانتقال لما بعدها";
      playBtn.addEventListener("click", play);
    }
    var revealBtn = $("hifzRevealBtn");
    if (revealBtn) revealBtn.addEventListener("click", revealAll);
    var levelSel = $("hifzHideLevel");
    if (levelSel) levelSel.addEventListener("change", function () { if (active) applyHide(); });
    ["hifzFrom", "hifzTo"].forEach(function (id) {
      var el = $(id);
      if (el) el.addEventListener("change", readRange);
    });
    var box = $("ayahs");
    if (box) box.addEventListener("click", onAyahsClick, true); // capture قبل معالج الآية الأصلي
    observeSurahChange();
  }

  function init(toast) {
    if (typeof toast === "function") toastFn = toast;
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
    else setup();
  }

  return { init: init, isActive: function () { return active; } };
})();


/* ===== tafsir.js (من النسخة النهائية على GitHub) ===== */
// التفسير الميسّر (مجمع الملك فهد) مدمج في البرنامج
// (./data/tafsir-muyassar.json) ويُقرأ أولًا دون اتصال؛ AlQuran Cloud
// (ar.muyassar) احتياط فقط إن غاب الملف المدمج، ويُحفظ حينها محليًا.
// أسلوب العرض (الأبسط موثوقية): عند تفعيل الوضع، الضغط على الآية يعرض تفسيرها
// في tafsirBox بدل تشغيل الصوت، ويُوضَّح ذلك في الزر وفي الصندوق نفسه.
window.Tafsir = (function () {
  "use strict";
  var CACHE_PREFIX = "azkar_tafsir_";
  var active = false;
  var bound = false;
  var inflight = {}; // رقم سورة -> Promise، لمنع جلب مكرر
  var lastSurah = null;
  var toastFn = function (m) { if (window.AzkarApp && window.AzkarApp.toast) window.AzkarApp.toast(m); };

  function $(id) { return document.getElementById(id); }
  function currentSurah() {
    return (window.Quran && typeof window.Quran.current === "function") ? window.Quran.current() : null;
  }
  function surahName(n) {
    return (window.SURAHS && window.SURAHS[n - 1]) ? window.SURAHS[n - 1].name : String(n);
  }

  function validTafsir(n, v) {
    var meta = window.SURAHS && window.SURAHS[n - 1];
    if (!meta || !Array.isArray(v) || v.length !== meta.ayahs) return false;
    for (var i = 0; i < v.length; i++)
      if (!v[i] || v[i].n !== i + 1 || typeof v[i].text !== "string" || !v[i].text.trim())
        return false;
    return true;
  }
  function loadCache(n) {
    try {
      var v = JSON.parse(localStorage.getItem(CACHE_PREFIX + n) || "null");
      if (validTafsir(n, v)) return v;
      if (v) localStorage.removeItem(CACHE_PREFIX + n);
    } catch (e) {}
    return null;
  }
  function cachedTafsir(n) {
    var local = loadCache(n);
    if (local) return Promise.resolve(local);
    if (!window.caches) return Promise.resolve(null);
    return caches.open("azkar-tafsir-v1")
      .then(function (c) { return c.match("https://tafsir.local/" + n); })
      .then(function (hit) { return hit ? hit.json() : null; })
      .then(function (data) { return validTafsir(n, data) ? data : null; })
      .catch(function () { return null; });
  }
  function bundledTafsir(n) {
    if (!window.RafiqLocalData) return Promise.resolve(null);
    return RafiqLocalData.loadSurahBundle("tafsir", n)
      .then(function (data) { return validTafsir(n, data) ? data : null; })
      .catch(function () { return null; });
  }
  function fetchTafsir(n) {
    if (inflight[n]) return inflight[n];
    inflight[n] = cachedTafsir(n)
      .then(function (data) { return data || bundledTafsir(n); })
      .then(function (data) { return data || fetchTafsirRemote(n); })
      .then(function (data) { delete inflight[n]; return data; },
            function (err) { delete inflight[n]; throw err; });
    return inflight[n];
  }
  var tafsirStoreWarned = false;
  function storeTafsir(n, data) {
    var text = JSON.stringify(data);
    function mirror() {
      try { localStorage.setItem(CACHE_PREFIX + n, text); return true; }
      catch (e) { return false; }
    }
    function warn() {
      if (tafsirStoreWarned) return;
      tafsirStoreWarned = true;
      toastFn("تعذر حفظ التفسير على الجهاز — مساحة التخزين ممتلئة غالبًا. التفسير يعمل الآن، لكنه قد يحتاج نت بعد إغلاق البرنامج.");
    }
    if (!window.caches) { if (!mirror()) warn(); return; }
    caches.open("azkar-tafsir-v1").then(function (c) {
      return c.put("https://tafsir.local/" + n,
        new Response(text, { headers: { "Content-Type": "application/json; charset=utf-8" } }));
    }).then(function () { mirror(); })
      .catch(function () { if (!mirror()) warn(); });
  }
  function fetchTafsirRemote(n) {
    return fetch("https://api.alquran.cloud/v1/surah/" + n + "/ar.muyassar")
      .then(function (r) { if (!r.ok) throw new Error("HTTP " + r.status); return r.json(); })
      .then(function (j) {
        if (!j || !j.data || !j.data.ayahs || !j.data.ayahs.length) throw new Error("bad response");
        var data = j.data.ayahs.map(function (a) { return { n: a.numberInSurah, text: a.text }; });
        if (!validTafsir(n, data)) throw new Error("incomplete tafsir");
        storeTafsir(n, data);
        return data;
      });
  }

  function renderBox(title, body) {
    var box = $("tafsirBox"); if (!box) return;
    box.hidden = false;
    box.textContent = "";
    var h = document.createElement("strong");
    h.textContent = title;
    var p = document.createElement("p");
    p.textContent = body;
    box.appendChild(h); box.appendChild(p);
  }

  function showAyah(surah, ayahNum) {
    renderBox("📚 التفسير الميسّر — سورة " + surahName(surah) + "، الآية " + ayahNum, "جارٍ جلب التفسير…");
    fetchTafsir(surah).then(function (data) {
      if (!active || currentSurah() !== surah) return; // تغيّرت السورة أثناء الجلب
      var item = null;
      for (var i = 0; i < data.length; i++) if (data[i].n === ayahNum) { item = data[i]; break; }
      if (!item) {
        renderBox("📚 التفسير الميسّر", "لا يوجد تفسير لهذه الآية.");
        return;
      }
      renderBox("📚 التفسير الميسّر — سورة " + surahName(surah) + "، الآية " + ayahNum, item.text);
      var box = $("tafsirBox");
      if (box) box.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }).catch(function () {
      if (!active || currentSurah() !== surah) return;
      renderBox("📚 التفسير الميسّر", navigator.onLine ?
        "تعذر جلب التفسير، حاول مرة أخرى." :
        "أنت دون اتصال الآن.");
    });
  }

  function setActive(on) {
    active = !!on;
    var toggle = $("tafsirToggle"), box = $("tafsirBox");
    if (toggle) {
      toggle.setAttribute("aria-pressed", active ? "true" : "false");
      toggle.classList.toggle("active", active);
      toggle.textContent = active ? "📚 التفسير: مفعّل" : "📚 التفسير";
    }
    if (active) {
      lastSurah = currentSurah();
      renderBox("📚 وضع التفسير مفعّل",
        "اضغط أي آية لعرض تفسيرها.");
      // تجهيز تفسير السورة الحالية في الخلفية لتكون أول ضغطة فورية
      if (lastSurah) fetchTafsir(lastSurah).catch(function () {});
    } else if (box) {
      box.hidden = true;
      box.textContent = "";
    }
  }

  function onAyahsClick(e) {
    if (!active) return;
    // الكلمة المخفية في وضع الحفظ لها الأولوية (يكشفها hifz.js)
    if (e.target.closest && e.target.closest(".hifz-hidden")) return;
    var span = e.target.closest ? e.target.closest("span.ayah[data-ayah]") : null;
    if (!span) return;
    var surah = currentSurah();
    if (!surah) return;
    e.preventDefault(); e.stopPropagation(); // تفسير بدل تشغيل الصوت
    showAyah(surah, parseInt(span.getAttribute("data-ayah"), 10));
  }

  function observeSurahChange() {
    var box = $("ayahs");
    if (!box || typeof MutationObserver === "undefined") return;
    var pending = false;
    new MutationObserver(function () {
      if (pending) return;
      pending = true;
      setTimeout(function () {
        pending = false;
        var surah = currentSurah();
        if (active && surah !== lastSurah) {
          lastSurah = surah;
          renderBox("📚 وضع التفسير مفعّل",
            "اضغط على أي آية من سورة " + surahName(surah) + " لعرض تفسيرها هنا.");
          if (surah) fetchTafsir(surah).catch(function () {});
        }
      }, 60);
    }).observe(box, { childList: true });
  }

  function setup() {
    if (bound) return;
    bound = true;
    var box = $("tafsirBox");
    if (box) box.hidden = true;
    var toggle = $("tafsirToggle");
    if (toggle) toggle.addEventListener("click", function () { setActive(!active); });
    var ayahs = $("ayahs");
    if (ayahs) ayahs.addEventListener("click", onAyahsClick, true); // capture قبل معالج الآية الأصلي
    observeSurahChange();
  }

  function init(toast) {
    if (typeof toast === "function") toastFn = toast;
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
    else setup();
  }

  return { init: init, isActive: function () { return active; } };
})();


/* ===== khatmah.js (من النسخة النهائية على GitHub) ===== */
// خطة ختمة: المصحف 604 صفحات / 30 جزءًا. الورد اليومي = ceil(الصفحات المتبقية / الأيام المتبقية)
// فيتعدّل تلقائيًا عند التأخر أو التقدم. الحفظ محليًا: azkar_khatmah.
// التذكير اليومي بالورد يعمل والصفحة مفتوحة فقط (Notification أو تنبيه داخل الصفحة)، مرة يوميًا.
window.Khatmah = (function () {
  "use strict";
  var KEY = "azkar_khatmah";
  var TOTAL_PAGES = 604;
  var TOTAL_AJZA = 30;
  var bound = false;
  var timer = null;
  var toastFn = function (m) { if (window.AzkarApp && window.AzkarApp.toast) window.AzkarApp.toast(m); };

  function $(id) { return document.getElementById(id); }

  // تواريخ محلية بصيغة YYYY-MM-DD (لا UTC حتى لا ينزاح اليوم قرب منتصف الليل)
  function todayStr(d) {
    d = d || new Date();
    return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" +
      String(d.getDate()).padStart(2, "0");
  }
  function parseDate(s) {
    if (!s) return null;
    var p = String(s).split("-");
    if (p.length !== 3) return null;
    return new Date(Number(p[0]), Number(p[1]) - 1, Number(p[2]), 12); // ظهرًا تجنبًا لانزياح التوقيت الصيفي
  }
  function addDays(s, n) {
    var d = parseDate(s); if (!d) return null;
    d.setDate(d.getDate() + n);
    return todayStr(d);
  }
  function diffDays(a, b) { // b - a بالأيام
    var da = parseDate(a), db = parseDate(b);
    if (!da || !db) return 0;
    return Math.round((db - da) / 86400000);
  }
  function fmtDate(s) {
    var d = parseDate(s); if (!d) return "";
    try {
      return d.toLocaleDateString("ar-EG", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
    } catch (e) { return s; }
  }

  function load() {
    var st = { days: 30, customDays: 40, startDate: null, pagesDone: 0,
               reminderTime: "07:00", reminderEnabled: false,
               lastDoneDate: null, lastWard: 0, lastReminderDate: null };
    try {
      var saved = JSON.parse(localStorage.getItem(KEY) || "null");
      if (saved) for (var k in st) if (k in saved) st[k] = saved[k];
    } catch (e) {}
    st.pagesDone = Math.max(0, Math.min(TOTAL_PAGES, Number(st.pagesDone) || 0));
    st.days = Math.max(1, Math.min(3650, Math.floor(Number(st.days)) || 30));
    st.customDays = Math.max(1, Math.min(3650, Math.floor(Number(st.customDays)) || 40));
    if (st.startDate && st.startDate > todayStr()) st.startDate = todayStr();
    return st;
  }
  function save(st) { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} }

  // حساب نقي قابل للاختبار: حالة + تاريخ اليوم -> أرقام الخطة
  function calc(st, today) {
    var days = Math.max(1, Math.min(3650, Math.floor(Number(st.days)) || 30));
    var done = Math.max(0, Math.min(TOTAL_PAGES, Number(st.pagesDone) || 0));
    var remaining = TOTAL_PAGES - done;
    var out = { days: days, done: done, remaining: remaining,
                pct: Math.round((done / TOTAL_PAGES) * 100),
                complete: remaining === 0, started: !!st.startDate,
                ward: 0, wardAjza: 0, dayIndex: 0, daysLeft: days,
                endDate: null, overdue: false, doneToday: st.lastDoneDate === today };
    if (!st.startDate) {
      out.ward = Math.ceil(TOTAL_PAGES / days);
    } else {
      out.dayIndex = diffDays(st.startDate, today) + 1; // يوم البدء = اليوم الأول
      out.endDate = addDays(st.startDate, days - 1);
      out.overdue = out.dayIndex > days && !out.complete;
      out.daysLeft = Math.max(1, days - out.dayIndex + 1); // شاملًا اليوم؛ وبعد الموعد: كل المتبقي اليوم
      out.ward = remaining ? Math.ceil(remaining / out.daysLeft) : 0;
    }
    out.wardAjza = Math.round((out.ward / (TOTAL_PAGES / TOTAL_AJZA)) * 10) / 10;
    return out;
  }

  function selectedDays() {
    var sel = $("khatmahDays");
    var v = sel ? String(sel.value) : "30";
    var n = parseInt(v, 10);
    if (!isNaN(n) && n > 0 && String(n) === v.trim()) return { days: n, custom: false };
    // قيمة غير رقمية (مثل custom أو مخصص) = مدة مخصصة
    var custom = parseInt(($("khatmahCustomDays") || {}).value, 10);
    return { days: (!isNaN(custom) && custom > 0) ? Math.min(3650, custom) : 40, custom: true };
  }

  function render() {
    var st = load();
    var c = calc(st, todayStr());
    var sel = $("khatmahDays"), customEl = $("khatmahCustomDays");
    if (sel && document.activeElement !== sel) {
      var wanted = [30, 60, 90].indexOf(st.days) !== -1 ? String(st.days) : null;
      // طابق قيمة الخيار المخصص مهما كانت صيغتها في الصفحة
      var has = false;
      for (var i = 0; i < sel.options.length; i++) if (sel.options[i].value === wanted) has = true;
      if (wanted && has) sel.value = wanted;
      else for (var j = 0; j < sel.options.length; j++) {
        if (isNaN(parseInt(sel.options[j].value, 10))) { sel.value = sel.options[j].value; break; }
      }
    }
    if (customEl) {
      if (document.activeElement !== customEl) customEl.value = st.customDays || st.days;
      customEl.hidden = !selectedDays().custom;
      customEl.disabled = !selectedDays().custom;
    }
    var pagesEl = $("khatmahPagesDone");
    if (pagesEl && document.activeElement !== pagesEl) pagesEl.value = c.done;
    if (pagesEl) { pagesEl.min = 0; pagesEl.max = TOTAL_PAGES; }
    var bar = $("khatmahProgressBar");
    if (bar) {
      bar.style.transform = "scaleX(" + (c.pct / 100) + ")";
      bar.setAttribute("role", "progressbar");
      bar.setAttribute("aria-valuenow", c.pct);
      bar.setAttribute("aria-valuemin", "0");
      bar.setAttribute("aria-valuemax", "100");
    }
    var pct = $("khatmahPct");
    if (pct) pct.textContent = c.pct + "% — أتممت " + c.done + " من " + TOTAL_PAGES + " صفحة";
    var doneBtn = $("khatmahDoneTodayBtn");
    if (doneBtn) {
      doneBtn.disabled = !c.started || c.complete || c.doneToday;
      doneBtn.textContent = c.complete ? "🎉 أتممت الختمة" :
        c.doneToday ? "✅ أتممت ورد اليوم" : "أتممت ورد اليوم (+" + c.ward + " صفحة)";
    }
    var timeEl = $("khatmahReminderTime");
    if (timeEl && document.activeElement !== timeEl) timeEl.value = st.reminderTime || "07:00";
    var remToggle = $("khatmahReminderToggle");
    if (remToggle) {
      if (remToggle.type === "checkbox") remToggle.checked = !!st.reminderEnabled;
      else {
        remToggle.setAttribute("aria-pressed", st.reminderEnabled ? "true" : "false");
        remToggle.classList.toggle("active", !!st.reminderEnabled);
        remToggle.textContent = st.reminderEnabled ? "🔔 تذكير الورد: مفعّل" : "🔕 تذكير الورد: متوقف";
      }
    }
    var info = $("khatmahInfo");
    if (!info) return;
    if (c.complete) {
      info.textContent = "🎉 ما شاء الله، أتممت ختمة المصحف كاملة (" + TOTAL_PAGES + " صفحة). " +
        "ابدأ ختمة جديدة بزر بدء الخطة متى شئت.";
    } else if (!c.started) {
      info.textContent = "خطة " + c.days + " يومًا: الورد اليومي نحو " + c.ward + " صفحة" +
        " (≈ " + c.wardAjza + " جزء) يوميًا. اضغط «بدء الخطة» ليبدأ العد من اليوم.";
    } else {
      info.textContent =
        "اليوم " + Math.min(c.dayIndex, c.days) + " من " + c.days +
        " · بدأت " + fmtDate(st.startDate) + " · الانتهاء المخطط " + fmtDate(c.endDate) +
        " · المتبقي " + c.remaining + " صفحة" +
        (c.doneToday ?
          " · ✅ أتممت ورد اليوم (" + (st.lastWard || c.ward) + " صفحة)، ورد الغد يُحسب من المتبقي" :
          " · ورد اليوم " + c.ward + " صفحة (≈ " + c.wardAjza + " جزء)") +
        (c.overdue ? " · ⚠️ تجاوزت الموعد المخطط، الورد الآن كل المتبقي — أو أعد بدء الخطة بمدة أطول" : "");
    }
  }

  var armedAction = "", armedAt = 0;
  function armConfirm(action, msg) {
    var now = Date.now();
    if (armedAction === action && now - armedAt < 6000) { armedAction = ""; return true; }
    armedAction = action; armedAt = now; toastFn(msg); return false;
  }
  function startPlan() {
    var st = load();
    if (st.startDate && st.pagesDone > 0 && st.pagesDone < TOTAL_PAGES &&
        !armConfirm("start", "بدء خطة جديدة سيصفّر الصفحات المنجزة الحالية (" + st.pagesDone + "). دوس «بدء الخطة» مرة تانية للتأكيد")) return;
    var sel = selectedDays();
    st.days = sel.days;
    if (sel.custom) st.customDays = sel.days;
    st.startDate = todayStr();
    st.pagesDone = 0;
    st.lastDoneDate = null;
    st.lastWard = 0;
    save(st); render();
    var c = calc(st, todayStr());
    toastFn("بدأت خطة الختمة: " + c.days + " يومًا، ورد اليوم " + c.ward + " صفحة 🌿");
  }

  function doneToday() {
    var st = load();
    var today = todayStr();
    var c = calc(st, today);
    if (!c.started || c.complete) return;
    if (c.doneToday) { toastFn("سجّلت ورد اليوم بالفعل ✅"); return; }
    st.pagesDone = Math.min(TOTAL_PAGES, st.pagesDone + c.ward);
    st.lastDoneDate = today;
    st.lastWard = c.ward;
    save(st); render();
    toastFn(st.pagesDone >= TOTAL_PAGES ? "🎉 أتممت الختمة، تقبل الله منك" :
      "أحسنت، أضيف ورد اليوم (" + c.ward + " صفحة) 🌿");
  }

  function resetPlan() {
    if (!armConfirm("reset", "تصفير خطة الختمة والتقدم؟ دوس «إعادة الخطة» مرة تانية للتأكيد")) return;
    var st = load();
    st.startDate = null; st.pagesDone = 0; st.lastDoneDate = null; st.lastWard = 0;
    save(st); render();
    toastFn("صُفّرت خطة الختمة");
  }

  // ---------- التذكير اليومي (والصفحة مفتوحة، مرة يوميًا) ----------
  function checkReminder() {
    if (window.AzkarDND && window.AzkarDND.active()) return; /* كتم عدم الإزعاج */
    var st = load();
    if (!st.reminderEnabled || !st.startDate) return;
    var today = todayStr();
    if (st.lastReminderDate === today || st.lastDoneDate === today) return;
    var now = new Date();
    var hhmm = String(now.getHours()).padStart(2, "0") + ":" + String(now.getMinutes()).padStart(2, "0");
    var remT = (st.reminderTime || "07:00").split(":");
    var remMins = Number(remT[0]) * 60 + Number(remT[1]);
    var nowMins = now.getHours() * 60 + now.getMinutes();
    if (nowMins < remMins || nowMins - remMins > 120) return; /* مهلة تعويض ساعتين */
    var c = calc(st, today);
    if (c.complete) return;
    st.lastReminderDate = today;
    save(st);
    var body = "ورد اليوم من الختمة: " + c.ward + " صفحة (≈ " + c.wardAjza + " جزء)، تقبل الله منك";
    if ("Notification" in window && Notification.permission === "granted") {
      try { new Notification("📖 ورد الختمة اليومي", { body: body }); return; } catch (e) {}
    }
    toastFn(body);
  }

  function setReminder(enabled) {
    var st = load();
    var timeEl = $("khatmahReminderTime");
    if (timeEl && timeEl.value) st.reminderTime = timeEl.value;
    st.reminderEnabled = !!enabled;
    save(st); render();
    toastFn(enabled ? "فُعّل تذكير الورد اليومي الساعة " + st.reminderTime + " (والصفحة مفتوحة)" :
      "أُوقف تذكير الورد");
    if (enabled) checkReminder();
  }

  function setup() {
    if (bound) return;
    bound = true;
    var startBtn = $("khatmahStartBtn");
    if (startBtn) startBtn.addEventListener("click", startPlan);
    var doneBtn = $("khatmahDoneTodayBtn");
    if (doneBtn) doneBtn.addEventListener("click", doneToday);
    var resetBtn = $("khatmahResetBtn");
    if (resetBtn) resetBtn.addEventListener("click", resetPlan);
    var sel = $("khatmahDays"), customEl = $("khatmahCustomDays");
    function onDaysChange() {
      var st = load();
      var s = selectedDays();
      st.days = s.days;
      if (s.custom) st.customDays = s.days;
      // تغيير المدة قبل البدء يحدّث المعاينة فقط؛ وبعد البدء يعيد حساب الورد على المتبقي
      save(st); render();
    }
    if (sel) sel.addEventListener("change", onDaysChange);
    if (customEl) customEl.addEventListener("change", onDaysChange);
    var pagesEl = $("khatmahPagesDone");
    if (pagesEl) pagesEl.addEventListener("change", function () {
      var st = load();
      var v = parseInt(pagesEl.value, 10);
      st.pagesDone = isNaN(v) ? st.pagesDone : Math.max(0, Math.min(TOTAL_PAGES, v));
      save(st); render();
    });
    var timeEl = $("khatmahReminderTime");
    if (timeEl) timeEl.addEventListener("change", function () {
      var st = load();
      st.reminderTime = timeEl.value || st.reminderTime;
      st.lastReminderDate = null; // اسمح بتذكير اليوم بالوقت الجديد إن لم يحن بعد
      save(st); render();
    });
    var remToggle = $("khatmahReminderToggle");
    if (remToggle) {
      if (remToggle.type === "checkbox") {
        remToggle.addEventListener("change", function () {
          if (remToggle.checked && "Notification" in window && Notification.permission === "default") {
            Notification.requestPermission().then(function () { setReminder(true); });
          } else setReminder(remToggle.checked);
        });
      } else {
        remToggle.addEventListener("click", function () {
          var enabling = !load().reminderEnabled;
          if (enabling && "Notification" in window && Notification.permission === "default") {
            Notification.requestPermission().then(function () { setReminder(true); });
          } else setReminder(enabling);
        });
      }
    }
    render();
    checkReminder();
    if (timer) clearInterval(timer);
    timer = setInterval(function () { checkReminder(); }, 30000);
  }

  function init(toast) {
    if (typeof toast === "function") toastFn = toast;
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
    else setup();
  }

  return { init: init, _calc: calc };
})();


/* ===== kids.js (من النسخة النهائية على GitHub) ===== */
// أذكار الأطفال: بطاقات ملونة كبيرة بأذكار قصيرة وعداد بسيط، ونجمة عند إتمام كل بطاقة.
// النجوم محفوظة محليًا: azkar_kids_stars. بلا صوت آلي وبلا تسجيلات غير مؤكدة —
// يقرأ الطفل أو يردّد مع وليّه، والعدّ بالضغط على البطاقة نفسها.
window.Kids = (function () {
  "use strict";
  var KEY = "azkar_kids_stars";
  var bound = false;
  var counts = {}; // index -> العدد الحالي، محفوظ حتى لا يضيع تقدم الطفل
  try { counts = JSON.parse(localStorage.getItem("azkar_kids_counts") || "{}") || {}; } catch (e) { counts = {}; }
  var countsSaveTimer = null;
  function flushCounts() {
    if (countsSaveTimer) { clearTimeout(countsSaveTimer); countsSaveTimer = null; }
    try { localStorage.setItem("azkar_kids_counts", JSON.stringify(counts)); } catch (e) {}
  }
  function saveCounts() {
    /* مجمّع ومؤجل: لا كتابة تخزين مع كل ضغطة سريعة */
    if (countsSaveTimer) clearTimeout(countsSaveTimer);
    countsSaveTimer = setTimeout(flushCounts, 600);
  }
  window.addEventListener("pagehide", flushCounts);
  document.addEventListener("visibilitychange", function () {
    if (document.visibilityState === "hidden") flushCounts();
  });
  var toastFn = function (m) { if (window.AzkarApp && window.AzkarApp.toast) window.AzkarApp.toast(m); };

  var ITEMS = [
    { text: "سُبْحَانَ الله", hint: "ننزّه الله عن كل نقص", icon: "🌿", target: 33, color: "#1e7a4f" },
    { text: "الْحَمْدُ لِلَّه", hint: "نشكر الله على نعمه", icon: "💛", target: 33, color: "#9a6b00" },
    { text: "اللهُ أَكْبَر", hint: "الله أكبر من كل شيء", icon: "🌙", target: 33, color: "#5b6ee1" },
    { text: "لَا إِلَهَ إِلَّا الله", hint: "أفضل الذكر", icon: "☀️", target: 10, color: "#c24e33" },
    { text: "أَسْتَغْفِرُ الله", hint: "نطلب من الله المغفرة", icon: "🤲", target: 33, color: "#8e5bb5" },
    { text: "اللَّهُمَّ صَلِّ عَلَى مُحَمَّد", hint: "نصلّي على نبينا ﷺ", icon: "🕌", target: 10, color: "#146b6b" },
    { text: "بِسْمِ الله", hint: "نقولها قبل الأكل والشرب", icon: "🍎", target: 10, color: "#b83a5c" },
    { text: "الْحَمْدُ لِلَّهِ الَّذِي أَطْعَمَنَا وَسَقَانَا", hint: "نقولها بعد الأكل", icon: "🍽️", target: 10, color: "#9a5a10" },
    { text: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا", hint: "دعاء قبل النوم", icon: "⭐", target: 10, color: "#3d5a99" }
  ];

  function $(id) { return document.getElementById(id); }
  function loadStars() {
    try {
      var raw = localStorage.getItem(KEY);
      var v = JSON.parse(raw || "0");
      var n = (v && typeof v === "object") ? Number(v.stars) : Number(v);
      return isNaN(n) || n < 0 ? 0 : Math.floor(n);
    } catch (e) { return 0; }
  }
  function saveStars(n) { try { localStorage.setItem(KEY, JSON.stringify(n)); } catch (e) {} }

  function renderStars() {
    var el = $("kidsStars"); if (!el) return;
    var n = loadStars();
    var row = "";
    for (var i = 0; i < Math.min(n, 20); i++) row += "⭐";
    el.textContent = "نجومي: " + n + (row ? "  " + row : "") + (n > 20 ? " …" : "");
  }

  // تنسيق ذاتي محدود النطاق حتى تعمل البطاقات حتى قبل إضافة CSS في الصفحة
  function injectStyle() {
    if (document.getElementById("kids-style")) return;
    var style = document.createElement("style");
    style.id = "kids-style";
    style.textContent =
      "#kidsGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:12px}" +
      ".kids-card{position:relative;border:none;border-radius:20px;padding:18px 10px 14px;color:#fff;" +
      "cursor:pointer;font-family:inherit;text-align:center;box-shadow:0 4px 14px rgba(0,0,0,.18);" +
      "transition:transform .09s ease;-webkit-tap-highlight-color:transparent}" +
      ".kids-card:active{transform:scale(.96)}" +
      ".kids-icon{font-size:2.2rem;display:block}" +
      ".kids-text{font-size:1.35rem;font-weight:700;line-height:1.7;display:block}" +
      ".kids-hint{font-size:.85rem;opacity:.92;display:block}" +
      ".kids-count{font-size:1.15rem;font-weight:700;display:block;margin-top:6px}" +
      ".kids-bar{height:8px;border-radius:99px;background:rgba(255,255,255,.35);margin-top:8px;overflow:hidden}" +
      ".kids-bar i{display:block;height:100%;width:100%;background:#fff;border-radius:99px;transform:scaleX(0);transform-origin:right;transition:transform .12s ease}" +
      "html[dir=ltr] .kids-bar i{transform-origin:left}" +
      ".kids-burst{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;" +
      "font-size:2.6rem;pointer-events:none;animation:kids-pop .7s ease forwards}" +
      "@keyframes kids-pop{0%{opacity:0;transform:scale(.4)}35%{opacity:1;transform:scale(1.25)}" +
      "100%{opacity:0;transform:scale(1.5) translateY(-18px)}}" +
      ".kids-celebrate{animation:kids-wiggle .45s ease}" +
      "@keyframes kids-wiggle{0%,100%{transform:rotate(0)}25%{transform:rotate(-2deg) scale(1.03)}" +
      "75%{transform:rotate(2deg) scale(1.03)}}";
    document.head.appendChild(style);
  }

  function paintCard(card, item, i) {
    var count = counts[i] || 0;
    var done = count >= item.target;
    if (!card._countEl){
      card._countEl = card.querySelector(".kids-count");
      card._barEl = card.querySelector(".kids-bar i");
    }
    var countText = done ?
      "⭐ أحسنت! اضغط للعب من جديد" : count + " / " + item.target;
    if (card._countEl.textContent !== countText) card._countEl.textContent = countText;
    card._barEl.style.transform =
      "scaleX(" + Math.min(1, count / item.target) + ")";
    card.setAttribute("aria-label", item.text + "، " + count + " من " + item.target);
  }

  function tap(card, item, i) {
    var count = counts[i] || 0;
    if (count >= item.target) { counts[i] = 0; saveCounts(); paintCard(card, item, i); return; }
    counts[i] = count + 1; saveCounts();
    if (typeof buzz === "function") buzz(10);
    paintCard(card, item, i);
    if (counts[i] >= item.target) {
      var stars = loadStars() + 1;
      saveStars(stars);
      renderStars();
      card.classList.remove("kids-celebrate"); void card.offsetWidth;
      card.classList.add("kids-celebrate");
      var burst = document.createElement("span");
      burst.className = "kids-burst";
      burst.textContent = "⭐🎉⭐";
      card.appendChild(burst);
      setTimeout(function () { burst.remove(); }, 750);
      toastFn("⭐ أحسنت! أتممت «" + item.text + "» وكسبت نجمة");
    }
  }

  function buildGrid() {
    var grid = $("kidsGrid"); if (!grid) return;
    grid.textContent = "";
    var frag = document.createDocumentFragment();
    ITEMS.forEach(function (item, i) {
      var card = document.createElement("button");
      card.type = "button";
      card.className = "kids-card";
      card.style.background = "linear-gradient(150deg," + item.color + "," + item.color + "bb)";
      var icon = document.createElement("span"); icon.className = "kids-icon"; icon.textContent = item.icon;
      var text = document.createElement("span"); text.className = "kids-text"; text.textContent = item.text;
      var count = document.createElement("span"); count.className = "kids-count";
      var bar = document.createElement("span"); bar.className = "kids-bar";
      bar.appendChild(document.createElement("i"));
      card.appendChild(icon); card.appendChild(text);
      card.appendChild(count); card.appendChild(bar);
      // لمس فوري بلا تأخير، ومنع العد المكرر من click التالي (نفس أسلوب العداد الرئيسي)
      var pendingClicks = 0;
      card.addEventListener("pointerdown", function (e) {
        if (e.pointerType === "mouse" && e.button !== 0) return;
        e.preventDefault(); pendingClicks++; tap(card, item, i);
      }, { passive: false });
      card.addEventListener("click", function (e) {
        if (pendingClicks > 0) { pendingClicks--; e.preventDefault(); return; }
        tap(card, item, i); // لوحة مفاتيح/إمكانية وصول
      });
      paintCard(card, item, i);
      frag.appendChild(card);
    });
    grid.appendChild(frag);
  }

  function setup() {
    if (bound) return;
    bound = true;
    injectStyle();
    buildGrid();
    renderStars();
    var reset = $("kidsResetStars");
    if (reset) reset.addEventListener("click", function () {
      if (reset.dataset.armed !== "1") {
        reset.dataset.armed = "1";
        toastFn("تصفير نجوم الأطفال؟ دوس الزر مرة تانية للتأكيد");
        setTimeout(function () { delete reset.dataset.armed; }, 6000);
        return;
      }
      delete reset.dataset.armed;
      saveStars(0);
      counts = {}; saveCounts();
      buildGrid();
      renderStars();
      toastFn("صُفّرت النجوم، بداية جديدة ⭐");
    });
  }

  function init(toast) {
    if (typeof toast === "function") toastFn = toast;
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", setup);
    else setup();
  }

  return { init: init };
})();


/* ===== share.js (من النسخة النهائية على GitHub) ===== */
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
      while (w.length > 1 && measure(w) > maxWidth) {
        var cut = w.length - 1;
        while (cut > 1 && measure(w.slice(0, cut)) > maxWidth) cut--;
        if (line) { lines.push(line); line = ""; }
        lines.push(w.slice(0, cut));
        w = w.slice(cut);
      }
      var candidate = line ? line + " " + w : w;
      if (line && measure(candidate) > maxWidth) { lines.push(line); line = w; }
      else line = candidate;
    });
    if (line) lines.push(line);
    return lines;
  }

  function formatText(item, heading) {
    return "🌿 " + heading + "\n\n" + item.text +
      (item.source ? "\n\nالمصدر: " + item.source : "") + "\n\n— من رفيق المؤمن";
  }
  function shareWhatsApp(item, heading) {
    window.open("https://wa.me/?text=" + encodeURIComponent(formatText(item, heading)), "_blank", "noopener,noreferrer");
  }

  // ---------- صورة canvas ‏1080×1080 ----------
  function drawImage(item, heading) {
    var S = 1080;
    /* قياس أولي: النص الطويل يأخذ بطاقة أطول بدل أن يفيض خارج الصورة */
    var probe = document.createElement("canvas").getContext("2d");
    var pSize = 76, pLines = [];
    while (pSize >= 30) {
      probe.font = "700 " + pSize + "px 'Segoe UI', Tahoma, Arial, sans-serif";
      pLines = wrapText(item.text, S - 220, function (t) { return probe.measureText(t).width; });
      if (pLines.length * pSize * 1.75 <= 520) break;
      pSize -= 6;
    }
    var H = Math.max(S, Math.ceil(pLines.length * pSize * 1.75) + 560);
    var canvas = document.createElement("canvas");
    canvas.width = S; canvas.height = H;
    var ctx = canvas.getContext("2d");
    var grad = ctx.createLinearGradient(0, 0, S, H);
    grad.addColorStop(0, "#0d5c3f");
    grad.addColorStop(0.55, "#12805c");
    grad.addColorStop(1, "#0a4630");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, S, H);
    // زخرفة هادئة: دوائر شفافة وإطار داخلي
    ctx.fillStyle = "rgba(255,255,255,0.06)";
    [[150, 140, 210], [950, 200, 260], [880, H - 120, 230], [120, H - 150, 180]].forEach(function (c) {
      ctx.beginPath(); ctx.arc(c[0], c[1], c[2], 0, Math.PI * 2); ctx.fill();
    });
    ctx.strokeStyle = "rgba(255,235,190,0.55)";
    ctx.lineWidth = 3;
    ctx.strokeRect(48, 48, S - 96, H - 96);
    ctx.direction = "rtl";
    ctx.textAlign = "center";
    ctx.fillStyle = "#ffe9b8";
    ctx.font = "700 52px 'Segoe UI', Tahoma, Arial, sans-serif";
    ctx.fillText("🌿 " + heading, S / 2, 190);
    // خط فاصل مزخرف
    ctx.fillStyle = "rgba(255,233,184,0.8)";
    ctx.fillRect(S / 2 - 90, 225, 180, 4);

    // نص الذكر: تصغير الخط تدريجيًا حتى يتسع في المنطقة الوسطى
    var maxWidth = S - 220, maxHeight = H - 560, size = 76, lines = [];
    while (size >= 30) {
      ctx.font = "700 " + size + "px 'Segoe UI', Tahoma, Arial, sans-serif";
      lines = wrapText(item.text, maxWidth, function (t) { return ctx.measureText(t).width; });
      if (lines.length * size * 1.75 <= maxHeight) break;
      size -= 6;
    }
    ctx.fillStyle = "#ffffff";
    var lineHeight = size * 1.75;
    var y = H / 2 - ((lines.length - 1) * lineHeight) / 2 + size * 0.35;
    lines.forEach(function (line) { ctx.fillText(line, S / 2, y); y += lineHeight; });

    if (item.source) {
      ctx.fillStyle = "#d9f2e4";
      ctx.font = "400 40px 'Segoe UI', Tahoma, Arial, sans-serif";
      ctx.fillText("المصدر: " + item.source, S / 2, H - 200);
    }
    ctx.fillStyle = "rgba(255,233,184,0.9)";
    ctx.font = "600 38px 'Segoe UI', Tahoma, Arial, sans-serif";
    ctx.fillText("📿 رفيق المؤمن", S / 2, H - 105);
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
    var t = $("zikrText") || $("dhikrText"), s = $("zikrSource");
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

/* ================= reminders (Notification API, page open) ================= */
var REM_DEFAULTS = {
  morning:{ label:"أذكار الصباح", time:"06:00", enabled:false },
  evening:{ label:"أذكار المساء", time:"17:00", enabled:false },
  sleep:{ label:"أذكار قبل النوم", time:"22:00", enabled:false }
};
function loadReminders(){
  var saved = load(LS.reminders, {});
  var cfg = {};
  Object.keys(REM_DEFAULTS).forEach(function(k){
    cfg[k] = {
      label: REM_DEFAULTS[k].label,
      time: (saved[k] && /^\d{2}:\d{2}$/.test(saved[k].time)) ? saved[k].time : REM_DEFAULTS[k].time,
      enabled: !!(saved[k] && saved[k].enabled)
    };
  });
  return cfg;
}
function renderReminders(){
  var cfg = loadReminders();
  var box = $("remindersBox");
  box.innerHTML = "";
  Object.keys(cfg).forEach(function(k){
    var r = cfg[k];
    var row = document.createElement("div");
    row.className = "rem-row";
    row.innerHTML = '<span class="rem-label"></span>';
    row.querySelector(".rem-label").textContent = r.label;
    var input = document.createElement("input");
    input.type = "time"; input.value = r.time;
    input.setAttribute("aria-label", "وقت تذكير " + r.label);
    input.addEventListener("change", function(){
      var c = loadReminders();
      if (/^\d{2}:\d{2}$/.test(input.value)) c[k].time = input.value;
      save(LS.reminders, c);
      toast("اتحفظ وقت تذكير " + r.label);
    });
    var btn = document.createElement("button");
    btn.type = "button";
    btn.className = "rem-toggle" + (r.enabled ? " on" : "");
    btn.textContent = r.enabled ? "مفعّل ✓" : "تفعيل";
    btn.setAttribute("aria-pressed", r.enabled ? "true" : "false");
    btn.addEventListener("click", function(){ toggleReminder(k); });
    row.appendChild(input);
    row.appendChild(btn);
    box.appendChild(row);
  });
}
function toggleReminder(k){
  var cfg = loadReminders();
  var turningOn = !cfg[k].enabled;
  function apply(){
    cfg[k].enabled = turningOn;
    save(LS.reminders, cfg);
    renderReminders();
    if (turningOn){
      if ("Notification" in window && Notification.permission === "denied"){
        toast("الإشعارات محظورة من المتصفح، هننبهك هنا والصفحة مفتوحة");
      }else{
        toast("تم تفعيل تذكير " + cfg[k].label + " الساعة " + cfg[k].time);
      }
    }else{
      toast("تم إيقاف تذكير " + cfg[k].label);
    }
  }
  if (turningOn && "Notification" in window && Notification.permission === "default"){
    Notification.requestPermission().then(apply, apply);
  }else{
    apply();
  }
}
function checkReminders(){
  if (window.AzkarDND && window.AzkarDND.active()) return; /* عدم إزعاج وقت الصلاة */
  var cfg = loadReminders();
  var now = new Date();
  var hhmm = String(now.getHours()).padStart(2,"0") + ":" + String(now.getMinutes()).padStart(2,"0");
  var fired = load(LS.remindersFired, {});
  if (!fired || typeof fired !== "object") fired = {};
  var changed = false;
  Object.keys(cfg).forEach(function(k){
    var r = cfg[k];
    var remParts = r.time.split(":"), nowMins = now.getHours()*60 + now.getMinutes();
    var remMins = Number(remParts[0])*60 + Number(remParts[1]);
    /* مهلة تعويض ساعتين بعد الموعد، ولو عبرت منتصف الليل تُنسب لليوم السابق */
    var diff = nowMins - remMins, fireDate = todayStr();
    if (diff < -720){ diff += 1440; var yd = new Date(now); yd.setDate(yd.getDate() - 1); fireDate = todayStr(yd); }
    if (r.enabled && diff >= 0 && diff <= 120 && fired[k] !== fireDate){
      fired[k] = fireDate; changed = true;
      buzz([120, 80, 120]);
      var shown = false;
      if ("Notification" in window && Notification.permission === "granted"){
        try{ new Notification("تذكير: " + r.label, { body:"حان وقت " + r.label + "، تقبّل الله منك" }); shown = true; }catch(e){}
      }
      if (!shown) toast("حان وقت " + r.label + " 🌿");
    }
  });
  if (changed) save(LS.remindersFired, fired);
}

/* ================= init ================= */
applySettings();
buildReciterSelects();
AzkarAudio.onState(onAudioState);
try {
  var exitState = JSON.parse(localStorage.getItem("azkar_audio_exit_state") || "null");
  if (exitState && exitState.key && Date.now() - (exitState.savedAt || 0) < 86400000) {
    $("audioStatus").textContent = "توقف الصوت عند إغلاق الواجهة تمامًا — اضغط «استمع» أو «تشغيل» للبدء من جديد بضغطتك.";
  }
} catch (e) {}
Quran.init(toast);
Nav.init();
render(false);
renderTasbeeh();
renderReminders();
updateStats();
checkReminders();
setInterval(checkReminders, 30000);

/* مواقيت الصلاة: عرض المحفوظ فورًا ثم جلب تلقائي من Aladhan API */
Prayer.init();

/* المزايا الكاملة */
window.Adhan.init();
window.Qibla.init();
window.Hijri.init();
window.Hifz.init(toast);
window.Tafsir.init(toast);
window.Khatmah.init(toast);
window.Kids.init(toast);
window.ShareZikr.init(toast);
