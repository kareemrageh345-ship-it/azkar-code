
// إضافات رفيق المؤمن: أفكار عبادة مستوحاة من تطبيقات كبيرة، مبنية بهويتنا
// - صفحة جمعة بمهام وسجل أسابيع، نقاط حسنات وشجرة نمو وميداليات محلية بلا حساب ولا منافسة
// - شاشة أذان كاملة بثيمات، قبلة محسّنة بثيمات وتصحيح زاوية ومعايرة مصوّرة بالرسم
// - فحص صحة التنبيهات، صفحة الشهادة، اختصارات الشاشة الرئيسية
// كل البيانات على الجهاز فقط، بلا إعلانات ولا تتبع ولا دفع.
window.RafiqPlus = (function () {
  "use strict";
  function $(id){return document.getElementById(id);}
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function load(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}}
  function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  function todayKey(d){d=d||new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
  function toast(m){if(window.AzkarApp&&window.AzkarApp.toast)window.AzkarApp.toast(m);}

  /* ---------- نقاط الحسنات والشجرة والميداليات ---------- */
  var PTS_KEY="azkar_hasanat_v1";
  function pts(){return load(PTS_KEY,{total:0,log:{},collected:{},checkin:{},adhanDone:{},fridayAwarded:{}});}
  function addPoints(n,why){var p=pts();p.total+=n;var t=todayKey();p.log[t]=(p.log[t]||0)+n;save(PTS_KEY,p);var hb=$("hasanatBox");if(hb&&hb.children.length&&!hb.classList.contains("page-hidden"))renderHasanat();if(why)toast("+"+n+" نقطة حسنات — "+why);return p;}
  var MEDALS=[
    {id:"first",icon:"🌱",name:"أول خطوة",need:10,desc:"اجمع ١٠ نقاط حسنات"},
    {id:"week",icon:"🌿",name:"أسبوع النور",need:70,desc:"اجمع ٧٠ نقطة"},
    {id:"tree",icon:"🌳",name:"شجرة وارفة",need:200,desc:"اجمع ٢٠٠ نقطة"},
    {id:"moon",icon:"🌙",name:"قمر العبادة",need:500,desc:"اجمع ٥٠٠ نقطة"},
    {id:"star",icon:"⭐",name:"نجم الاستمرار",need:1000,desc:"اجمع ١٠٠٠ نقطة"},
    {id:"crown",icon:"👑",name:"تاج الثبات",need:2500,desc:"اجمع ٢٥٠٠ نقطة"}
  ];
  function treeStage(total){if(total>=1000)return["🌳","شجرة عظيمة مثمرة"];if(total>=500)return["🌲","شجرة قوية"];if(total>=200)return["🌳","شجرة وارفة"];if(total>=70)return["🌿","نبتة تنمو"];if(total>=10)return["🌱","بذرة نبتت"];return["🌰","بذرة تنتظر سقيها بالعبادة"];}
  var hasanatSig="";
  function renderHasanat(){
    var host=$("hasanatBox");if(!host)return;var p=pts();var st=treeStage(p.total);
    var sig=[todayKey(),p.total,Object.keys(p.collected||{}).length,
             Object.keys(p.checkin||{}).length].join("|");
    if(sig===hasanatSig&&host.children.length)return;
    hasanatSig=sig;
    host.innerHTML="";
    host.appendChild(el("h2",null,"🌳 شجرة الحسنات والميداليات"));
    var hero=el("div","rp-tree-hero");
    hero.appendChild(el("div","rp-tree-icon",st[0]));
    var info=el("div","rp-tree-info");
    info.appendChild(el("div","rp-points",p.total.toLocaleString("ar-EG")+" نقطة حسنات"));
    info.appendChild(el("div","muted small",st[1]+""));
    var next=MEDALS.filter(function(m){return p.total<m.need;})[0];
    if(next){var bar=el("div","rp-bar");var fill=el("div","rp-bar-fill");fill.style.width=Math.min(100,p.total/next.need*100)+"%";bar.appendChild(fill);info.appendChild(bar);
      info.appendChild(el("div","muted small","الميدالية التالية: "+next.icon+" "+next.name+" عند "+next.need.toLocaleString("ar-EG")+" نقطة"));}
    hero.appendChild(info);host.appendChild(hero);
    // فقاعات نقاط اليوم
    var t=todayKey();var bub=el("div","rp-bubbles");
    [5,5,10].forEach(function(n,i){
      var id=t+":"+i;var b=el("button","rp-bubble","+"+n);b.type="button";b.setAttribute("aria-label","اجمع "+n+" نقاط حسنات من نقاط اليوم");
      if(p.collected[id]){b.disabled=true;b.classList.add("done");b.textContent="✓";b.setAttribute("aria-label","جمعت "+n+" نقاط حسنات اليوم");}
      b.addEventListener("click",function(){var q=pts();if(q.collected[id])return;q.collected[id]=1;save(PTS_KEY,q);addPoints(n,"نقاط اليوم");});
      bub.appendChild(b);
    });
    var all=el("button","rp-collect-all","اجمع الكل");
    all.addEventListener("click",function(){var q=pts(),sum=0;[5,5,10].forEach(function(n,i){var id=t+":"+i;if(!q.collected[id]){q.collected[id]=1;sum+=n;}});save(PTS_KEY,q);if(sum)addPoints(sum,"نقاط اليوم");else toast("جمعت نقاط اليوم كلها، بارك الله فيك");});
    bub.appendChild(all);host.appendChild(bub);
    // تسجيل يومي
    var ci=el("button","rp-checkin",p.checkin[t]?"✓ سجّلت حضورك اليوم":"📿 تسجيل حضور اليوم (+٥)");
    ci.disabled=!!p.checkin[t];
    ci.addEventListener("click",function(){var q=pts();q.checkin[t]=1;save(PTS_KEY,q);addPoints(5,"تسجيل الحضور اليومي");});
    host.appendChild(ci);
    var days=Object.keys(p.checkin).length;
    host.appendChild(el("p","muted small","أيام التسجيل المتراكمة: "+days.toLocaleString("ar-EG")+" يوم"));
    // الميداليات
    var wall=el("div","rp-medals");
    MEDALS.forEach(function(m){
      var got=p.total>=m.need;var card=el("div","rp-medal"+(got?" got":" locked"));
      card.appendChild(el("div","rp-medal-icon",got?m.icon:"🔒"));
      card.appendChild(el("div","rp-medal-name",m.name));
      card.appendChild(el("div","muted small",m.desc));
      wall.appendChild(card);
    });
    host.appendChild(wall);
  }

  /* ---------- صفحة الجمعة ---------- */
  var FRI_KEY="azkar_friday_v1";
  var FRI_TASKS=[
    {id:"prayer",icon:"🕌",name:"صلاة الجمعة",desc:"احضر الخطبة وصلِّ الجمعة في المسجد"},
    {id:"kahf",icon:"📖",name:"سورة الكهف",desc:"اقرأ سورة الكهف، نورٌ ما بين الجمعتين"},
    {id:"duas",icon:"🤲",name:"الدعاء",desc:"تحرَّ ساعة الإجابة وادعُ لنفسك وأهلك"},
    {id:"bless",icon:"💚",name:"الصلاة على النبي ﷺ",desc:"أكثِر من الصلاة على النبي يوم الجمعة"}
  ];
  function fridayKey(d){d=new Date(d||new Date());var day=d.getDay();var diff=(day>=5)?day-5:day+2;d.setDate(d.getDate()-diff);return todayKey(d);}
  var fridaySig="";
  function renderFriday(){
    var host=$("fridayBox");if(!host)return;
    var data=load(FRI_KEY,{});var wk=fridayKey();var done=data[wk]||{};
    var sig=wk+"|"+Object.keys(done).sort().join(",");
    if(sig===fridaySig&&host.children.length)return;
    fridaySig=sig;
    host.innerHTML="";
    host.appendChild(el("h2",null,"🕌 صفحة الجمعة"));
    FRI_TASKS.forEach(function(task){
      var row=el("button","rp-task"+(done[task.id]?" done":""));row.type="button";row.setAttribute("aria-pressed",done[task.id]?"true":"false");row.setAttribute("aria-label",task.name+" — "+(done[task.id]?"تمت، اضغط للإلغاء":"اضغط للتعليم"));
      row.appendChild(el("span","rp-task-icon",task.icon));
      var tx=el("span","rp-task-text");tx.appendChild(el("strong",null,task.name));tx.appendChild(el("small","muted",task.desc));row.appendChild(tx);
      row.appendChild(el("span","rp-task-check",done[task.id]?"✓":"○"));
      row.addEventListener("click",function(){
        var d=load(FRI_KEY,{});d[wk]=d[wk]||{};
        if(d[wk][task.id]){delete d[wk][task.id];save(FRI_KEY,d);renderFriday();}
        else{d[wk][task.id]=1;save(FRI_KEY,d);var p=pts(),aid=wk+":"+task.id;if(!p.fridayAwarded[aid]){p.fridayAwarded[aid]=1;save(PTS_KEY,p);addPoints(10,"مهمة جمعة: "+task.name);}renderFriday();}
      });
      host.appendChild(row);
    });
    var allBtn=el("button","rp-collect-all","سجّل الكل");
    allBtn.addEventListener("click",function(){var d=load(FRI_KEY,{});d[wk]=d[wk]||{};var p=pts(),n=0;FRI_TASKS.forEach(function(t){if(!d[wk][t.id])d[wk][t.id]=1;var aid=wk+":"+t.id;if(!p.fridayAwarded[aid]){p.fridayAwarded[aid]=1;n++;}});save(FRI_KEY,d);save(PTS_KEY,p);if(n)addPoints(n*10,"مهام الجمعة");renderFriday();});
    host.appendChild(allBtn);
    // سجل آخر ٤ جمعات
    var hist=el("div","rp-fri-history");hist.appendChild(el("h3",null,"سجل الجمعات"));
    for(var i=0;i<4;i++){var d=new Date();d.setDate(d.getDate()-i*7);var k=fridayKey(d);var c=Object.keys(data[k]||{}).length;
      hist.appendChild(el("div","rp-fri-week",(i===0?(new Date().getDay()===5?"هذه الجمعة":"أحدث جمعة"):"قبل "+i+" أسبوع")+" — "+c.toLocaleString("ar-EG")+" من ٤ مهام"));}
    host.appendChild(hist);
    var kahf=el("button","rp-checkin","📖 افتح سورة الكهف الآن");
    kahf.addEventListener("click",function(){if(window.AzkarApp&&window.AzkarApp.openSurah)window.AzkarApp.openSurah(18);else if(window.AzkarApp&&window.AzkarApp.show)window.AzkarApp.show("quran");});
    host.appendChild(kahf);
  }

  /* ---------- فحص صحة التنبيهات ---------- */
  function renderHealth(){
    var host=$("healthBox");if(!host)return;host.innerHTML="";
    host.appendChild(el("h2",null,"🩺 فحص صحة التنبيهات والأذان"));
    var list=el("div","rp-health-list");host.appendChild(list);
    function row(name,ok,note){var r=el("div","rp-health-row");r.appendChild(el("span",null,ok===null?"⏳":ok?"✅":"⚠️"));var tx=el("span","rp-task-text");tx.appendChild(el("strong",null,name));tx.appendChild(el("small","muted",note));r.appendChild(tx);list.appendChild(r);return r;}
    var notif=("Notification" in window)?Notification.permission:"unsupported";
    row("إذن الإشعارات",notif==="granted",notif==="granted"?"ممنوح، التنبيهات تصل":notif==="denied"?"مرفوض — فعّله من إعدادات المتصفح/التطبيق":"لم يُطلب بعد — فعّل الأذان وسيُطلب منك");
    row("الموقع المحفوظ",!!localStorage.getItem("azkar_prayer_place")||!!localStorage.getItem("azkar_city")||!!(window.PrayerPlace&&window.PrayerPlace()),"المواقيت تحتاج مكانًا محفوظًا أو مدينة مختارة");
    row("الاتصال بالإنترنت",navigator.onLine,navigator.onLine?"متصل — الأصوات والمواقيت تُحدَّث":"غير متصل — المحتوى المحفوظ يعمل، والأصوات قد تتوقف");
    row("حساس البوصلة","DeviceOrientationEvent" in window,"لازم لاتجاه القبلة الحي");
    var storageOk=false;try{localStorage.setItem("azkar_health_probe","1");storageOk=localStorage.getItem("azkar_health_probe")==="1";localStorage.removeItem("azkar_health_probe");}catch(e){}
    row("التخزين المحلي",storageOk,storageOk?"تقدمك ونقاطك محفوظة على الجهاز":"المتصفح يمنع الحفظ المحلي الآن");
    if(navigator.getBattery){var br=row("البطارية",null,"جارٍ الفحص…");navigator.getBattery().then(function(b){br.querySelector("span").textContent=b.level>0.15?"✅":"⚠️";br.querySelector("small").textContent="مستوى البطارية "+Math.round(b.level*100)+"٪"+(b.charging?" — تُشحن الآن":"");}).catch(function(){br.querySelector("span").textContent="⚠️";br.querySelector("small").textContent="تعذر قراءة البطارية من هذا المتصفح";});}else row("البطارية",false,"هذا المتصفح لا يتيح قراءة مستوى البطارية");
    var btn=el("button","rp-checkin","🔄 إعادة الفحص");
    btn.addEventListener("click",renderHealth);host.appendChild(btn);
  }

  /* ---------- الشهادة ---------- */
  function renderShahada(){
    var host=$("shahadaBox");if(!host||host.children.length)return;host.innerHTML="";
    host.appendChild(el("h2",null,"☪️ الشهادتان"));
    var card=el("div","rp-shahada-card");
    card.appendChild(el("p","rp-shahada-text","أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُولُ اللَّهِ"));
    card.appendChild(el("p","muted","أشهد أن لا إله إلا الله، وأشهد أن محمدًا رسول الله ﷺ — كلمة التوحيد، أول أركان الإسلام الخمسة."));
    host.appendChild(card);
    var share=el("button","rp-checkin","📤 مشاركة / نسخ الشهادة");
    share.addEventListener("click",function(){
      var text="أشهد أن لا إله إلا الله، وأشهد أن محمدًا رسول الله ﷺ\n— من تطبيق رفيق المؤمن، بدون إعلانات لوجه الله";
      if(navigator.share)navigator.share({text:text}).catch(function(){});
      else if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(function(){toast("نُسخت الشهادة، الصقها أين تشاء");}).catch(function(){toast("تعذر النسخ التلقائي في هذا المتصفح");});
      else toast("المشاركة والنسخ التلقائي غير متاحين في هذا المتصفح");
    });
    host.appendChild(share);
  }

  /* ---------- اختصارات الشاشة الرئيسية (بديل الويدجت في المساحة) ---------- */
  var deferredInstall=null;
  window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferredInstall=e;renderWidget();});
  function renderWidget(){
    var host=$("widgetBox");if(!host)return;host.innerHTML="";
    host.appendChild(el("h2",null,"📱 على شاشتك الرئيسية"));
    var previews=el("div","rp-widget-previews");
    var nextText="مواقيت وأذان";try{var rows=window.PrayerSchedule?window.PrayerSchedule():[];var nx=rows.filter(function(r){return r.epoch>Date.now();})[0]||rows[0];if(nx)nextText=nx.name+" · "+(nx.time||"");}catch(e){}
    var verseText="جارٍ جلب آية اليوم من المصحف العثماني…";
    var qiblaText="اتجاه الكعبة";var qd=$("qiblaDeg");if(qd&&qd.textContent.trim())qiblaText=qd.textContent.trim();
    [["🕌","الصلاة التالية",nextText],["📖","آية اليوم",verseText],["🧭","القبلة",qiblaText],["📿","المسبحة","عدّ وذكر"]].forEach(function(w,i){
      var c=el("div","rp-widget-card");c.appendChild(el("div","rp-widget-icon",w[0]));c.appendChild(el("strong",null,w[1]));var sm=el("small","muted",w[2]);if(i===1)sm.id="rpDailyVerse";c.appendChild(sm);previews.appendChild(c);
    });
    (function(){
      var out=$("rpDailyVerse");if(!out)return;var t=todayKey();var cached=load("azkar_daily_verse_v1",null);
      if(cached&&cached.date===t&&cached.text){out.textContent=cached.text;return;}
      var now=new Date();var start=new Date(now.getFullYear(),0,0);var day=Math.floor((now-start)/86400000);var ayahNo=((now.getFullYear()*366+day)%6236)+1;
      /* آية اليوم من المصحف المدمج أولًا (Quran.fetchSurah محلي أولًا)،
         والواجهة احتياط فقط إن غاب النص المدمج والكاش معًا */
      var localVerse=Promise.reject(new Error("verse"));
      if(window.Quran&&Quran.fetchSurah&&window.SURAHS){
        var rest=ayahNo,surahNo=1,ayahInSurah=1;
        for(var si=0;si<SURAHS.length;si++){if(rest<=SURAHS[si].ayahs){surahNo=SURAHS[si].n;ayahInSurah=rest;break;}rest-=SURAHS[si].ayahs;}
        localVerse=Quran.fetchSurah(surahNo).then(function(data){
          var a=data[ayahInSurah-1];if(!a||!a.text)throw new Error("verse");
          return {text:a.text.replace(/^\uFEFF/,""),surahName:SURAHS[surahNo-1].name,numberInSurah:ayahInSurah};
        });
      }
      localVerse.catch(function(){
        return fetch("https://api.alquran.cloud/v1/ayah/"+ayahNo+"/quran-uthmani").then(function(r){if(!r.ok)throw new Error("verse");return r.json();}).then(function(j){
          var d=j&&j.data;if(!d||!d.text)throw new Error("verse");
          return {text:d.text,surahName:(d.surah&&d.surah.name)||"",numberInSurah:d.numberInSurah||""};
        });
      }).then(function(v){
        var text="﴿"+v.text+"﴾ — "+v.surahName+" "+v.numberInSurah;
        save("azkar_daily_verse_v1",{date:t,text:text});var live=$("rpDailyVerse");if(live)live.textContent=text;
      }).catch(function(){var live=$("rpDailyVerse");if(live)live.textContent="تظهر آية اليوم عند توفر الاتصال، والمصحف كامل داخل البرنامج";});
    })();
    host.appendChild(previews);
    if(deferredInstall){
      var b=el("button","rp-checkin","⬇️ تثبيت على الشاشة الرئيسية");
      b.addEventListener("click",function(){var showInstallPrompt=deferredInstall["prompt"].bind(deferredInstall);showInstallPrompt();deferredInstall.userChoice.then(function(){deferredInstall=null;renderWidget();});});
      host.appendChild(b);
    }else if(window.matchMedia&&window.matchMedia("(display-mode: standalone)").matches){
    }else{
      host.appendChild(el("p","muted small","للتثبيت: افتح قائمة المتصفح ⋮ ثم «إضافة إلى الشاشة الرئيسية» أو «تثبيت التطبيق». على آيفون: زر المشاركة ثم «إضافة إلى الشاشة الرئيسية»."));
    }
  }

  /* ---------- شاشة الأذان الكاملة ---------- */
  var adhanTheme=load("azkar_adhan_theme","emerald");
  function showAdhan(prayerName,timeText,opts){opts=opts||{};
    var old=$("rpAdhanOverlay");if(old)old.remove();
    var ov=el("div","rp-adhan-overlay theme-"+adhanTheme);ov.id="rpAdhanOverlay";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","شاشة الأذان");
    ov.appendChild(el("div","rp-adhan-moon","🌙"));
    ov.appendChild(el("div","rp-adhan-label","حان وقت صلاة"));
    ov.appendChild(el("div","rp-adhan-name",prayerName||"الصلاة"));
    if(timeText)ov.appendChild(el("div","rp-adhan-time",timeText));
    ov.appendChild(el("p","rp-adhan-dua","اللهم رب هذه الدعوة التامة، والصلاة القائمة، آتِ محمدًا الوسيلة والفضيلة، وابعثه مقامًا محمودًا الذي وعدته"));
    var row=el("div","rp-adhan-actions");
    var stop=el("button","rp-adhan-btn","⏹ إيقاف الصوت");
    stop.addEventListener("click",function(){var b=$("adhanStopBtn");if(b)b.click();});
    var qibla=el("button","rp-adhan-btn","🧭 القبلة");
    qibla.addEventListener("click",function(){ov.remove();if(window.AzkarApp&&window.AzkarApp.goTo)window.AzkarApp.goTo("prayerpage","qiblaBtn","القبلة");});
    var done=el("button","rp-adhan-btn primary","✓ أتممت الصلاة");
    done.addEventListener("click",function(){if(opts.preview){toast("دي معاينة للشاشة والثيمات فقط");ov.remove();return;}var p=pts(),aid=todayKey()+":"+(prayerName||"الصلاة");if(p.adhanDone[aid])toast("سجّلت إتمام هذه الصلاة اليوم بالفعل");else{p.adhanDone[aid]=1;save(PTS_KEY,p);addPoints(15,"إتمام صلاة "+(prayerName||""));}ov.remove();});
    var close=el("button","rp-adhan-btn","إغلاق");
    close.addEventListener("click",function(){ov.remove();});
    row.appendChild(stop);row.appendChild(qibla);row.appendChild(done);row.appendChild(close);
    ov.appendChild(row);
    var themes=el("div","rp-adhan-themes");
    [["emerald","زمردي"],["night","ليلي"],["sand","رملي"],["sky","سماوي"]].forEach(function(t){
      var tb=el("button","rp-theme-dot"+(adhanTheme===t[0]?" active":""),t[1]);
      tb.addEventListener("click",function(){adhanTheme=t[0];save("azkar_adhan_theme",t[0]);ov.className="rp-adhan-overlay theme-"+t[0];themes.querySelectorAll(".rp-theme-dot").forEach(function(x){x.classList.remove("active");});tb.classList.add("active");});
      themes.appendChild(tb);
    });
    ov.appendChild(themes);
    document.body.appendChild(ov);
    ov.addEventListener("keydown",function(e){if(e.key==="Escape")ov.remove();});
    setTimeout(function(){done.focus();},60);
  }

  /* ---------- تحسين القبلة: قرص درجات وجهات وثيمات وتصحيح زاوية ومعايرة ---------- */
  function enhanceQibla(){
    var dial=document.querySelector(".qibla-dial");if(!dial||dial.getAttribute("data-rp"))return;
    dial.setAttribute("data-rp","1");dial.classList.add("rp-qibla-dial");
    var theme=load("azkar_qibla_theme","emerald");dial.classList.add("qtheme-"+theme);
    // علامات الدرجات والجهات الثماني
    var dirs=["N","NE","E","SE","S","SW","W","NW"];
    for(var i=0;i<72;i++){var tick=el("span","rp-tick"+(i%18===0?" major":i%6===0?" mid":""));tick.style.transform="rotate("+(i*5)+"deg) translateY(-88px)";dial.appendChild(tick);}
    dirs.forEach(function(d,i){var s=el("span","rp-dir"+(d==="N"?" north":""),d);var a=i*45*Math.PI/180;s.style.left=(50+42*Math.sin(a))+"%";s.style.top=(50-42*Math.cos(a))+"%";dial.appendChild(s);});
    var needle=$("qiblaNeedle");
    if(needle){needle.innerHTML='<span class="rp-needle-arrow">▲</span><span class="rp-needle-kaaba">🕋</span>';}
    var wrap=el("div","rp-qibla-controls");var dialWrap=dial.parentElement;dialWrap.parentNode.insertBefore(wrap,dialWrap.nextSibling);
    // ثيمات القبلة المجانية
    var themes=el("div","rp-qibla-themes");
    [["emerald","زمردي"],["night","ليلي"],["gold","ذهبي"]].forEach(function(t){
      var b=el("button","rp-theme-dot"+(theme===t[0]?" active":""),t[1]);
      b.addEventListener("click",function(){dial.classList.remove("qtheme-emerald","qtheme-night","qtheme-gold");dial.classList.add("qtheme-"+t[0]);save("azkar_qibla_theme",t[0]);themes.querySelectorAll(".rp-theme-dot").forEach(function(x){x.classList.remove("active");});b.classList.add("active");});
      themes.appendChild(b);
    });
    wrap.appendChild(themes);
    // تصحيح زاوية يدوي محفوظ
    var fix=Number(load("azkar_qibla_fix",0))||0;
    var fixBox=el("div","rp-qibla-fix");
    fixBox.appendChild(el("label",null,"تصحيح انحراف البوصلة يدويًا: "));
    var val=el("strong",null,fix+"°");fixBox.appendChild(val);
    var range=document.createElement("input");range.type="range";range.min=-30;range.max=30;range.step=1;range.value=fix;
    range.setAttribute("aria-label","تصحيح زاوية القبلة");
    range.addEventListener("input",function(){val.textContent=range.value+"°";save("azkar_qibla_fix",Number(range.value));applyFix();});
    fixBox.appendChild(range);
    fixBox.appendChild(el("p","muted small","لو بوصلة هاتفك منحرفة بدرجات ثابتة، حرّك المؤشر حتى تستقيم الإبرة، وسيُحفظ التصحيح."));
    wrap.appendChild(fixBox);
    function applyFix(){var n=$("qiblaNeedle");if(!n)return;var m=/rotate\(([-\d.]+)deg\)/.exec(n.style.transform||"");var base=m?parseFloat(m[1]):0;var prev=Number(n.getAttribute("data-rp-fix")||0);n.style.transform="rotate("+(base-prev+Number(load("azkar_qibla_fix",0)||0))+"deg)";n.setAttribute("data-rp-fix",String(load("azkar_qibla_fix",0)||0));}
    if(needle&&window.MutationObserver){new MutationObserver(function(){applyFix();}).observe(needle,{attributes:true,attributeFilter:["style"]});}
    // معايرة مصوّرة بالرسم المتحرك
    var cal=el("div","rp-calibration");
    cal.appendChild(el("h3",null,"معايرة البوصلة خطوة خطوة"));
    var phone=el("div","rp-cal-phone","📱");cal.appendChild(phone);
    ["١. ابتعد عن المعدن والمغناطيس","٢. أمسك الهاتف أفقيًا","٣. حرّكه على شكل 8","٤. أدره حتى تشير الإبرة للأعلى"].forEach(function(s){cal.appendChild(el("p","muted small",s));});
    wrap.appendChild(cal);
    // خريطة الاتجاه
    var mapBtn=el("button","rp-checkin","🗺️ عرض خط الاتجاه إلى الكعبة على الخريطة");
    mapBtn.addEventListener("click",function(){
      var p=null;try{p=window.PrayerPlace&&window.PrayerPlace();}catch(e){}
      if(p&&isFinite(Number(p.lat))){window.open("https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route="+p.lat+"%2C"+p.lon+"%3B21.4225%2C39.8262","_blank","noopener");}
      else toast("حدّد موقعك أولًا من زر البوصلة والموقع");
    });
    wrap.appendChild(mapBtn);
  }

  function init(){
    /* الصفحات المخفية تُرسم عند أول فتح لها عبر PageHooks، لا كلها عند الإقلاع */
    var preview=$("adhanScreenPreviewBtn");
    if(preview&&!preview.getAttribute("data-rp")){preview.setAttribute("data-rp","1");preview.addEventListener("click",function(){var name="الصلاة",time="";try{var rows=window.PrayerSchedule?window.PrayerSchedule():[];var nx=rows.filter(function(r){return r.epoch>Date.now();})[0]||rows[0];if(nx){name=nx.name;time=nx.time||"";}}catch(e){}showAdhan(name,time,{preview:true});});}
    var prevHooks=window.PageHooks;
    window.PageHooks={apply:function(screen,mode){if(prevHooks&&prevHooks.apply)prevHooks.apply(screen,mode);if(!screen)return;if(screen.key==="feat:fridayBox")renderFriday();else if(screen.key==="feat:hasanatBox")renderHasanat();else if(screen.key==="feat:healthBox")renderHealth();else if(screen.key==="feat:shahadaBox")renderShahada();else if(screen.key==="feat:widgetBox")renderWidget();else if(screen.key==="qibla")enhanceQibla();}};
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
  return {init:init,showAdhan:showAdhan,addPoints:addPoints,renderFriday:renderFriday,renderHasanat:renderHasanat,renderHealth:renderHealth,renderShahada:renderShahada,renderWidget:renderWidget,enhanceQibla:enhanceQibla};
})();

