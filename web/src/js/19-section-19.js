
/* صفحات «اكتشف والخدمات» بهوية رفيق المؤمن: أفكار عبادة وخدمة من تطبيقات
   كبيرة، مبنية عندنا من الصفر بلا نسخ كود أو صور أو أصوات، وبلا إعلانات
   أو تتبع أو دفع أو مجتمع. كل البيانات على الجهاز فقط. */
window.RafiqDiscover = (function () {
  "use strict";
  function $(id){return document.getElementById(id);}
  function el(tag,cls,text){var e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;return e;}
  function load(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v;}catch(e){return d;}}
  function save(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
  function todayKey(d){d=d||new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");}
  function toast(m){if(window.AzkarApp&&window.AzkarApp.toast)window.AzkarApp.toast(m);}
  function go(panel){if(typeof openFeature==="function")openFeature(panel);}
  function arNum(n){return Number(n||0).toLocaleString("ar-EG");}
  var THEMES=[["emerald","زمردي"],["night","ليلي"],["sand","رملي"],["sky","سماوي"]];
  var THEME_GRAD={emerald:["#10b981","#022c22"],night:["#1e3a5f","#020617"],
                  sand:["#b8912f","#33270a"],sky:["#38bdf8","#082f49"]};

  /* ---------- مشاركة/تنزيل بطاقة مرسومة بهويتنا ---------- */
  function wrapLines(ctx,text,maxW){
    var words=String(text||"").split(/\s+/),lines=[],line="";
    words.forEach(function(w){
      var test=line?line+" "+w:w;
      if(ctx.measureText(test).width>maxW&&line){lines.push(line);line=w;}
      else line=test;
    });
    if(line)lines.push(line);
    return lines;
  }
  function drawCard(title,text,source,theme){
    var c=document.createElement("canvas");c.width=1080;c.height=1080;
    var x=c.getContext("2d"),g=THEME_GRAD[theme]||THEME_GRAD.emerald;
    var grad=x.createRadialGradient(540,120,80,540,540,900);
    grad.addColorStop(0,g[0]);grad.addColorStop(1,g[1]);
    x.fillStyle=grad;x.fillRect(0,0,1080,1080);
    x.strokeStyle="rgba(212,175,55,.9)";x.lineWidth=6;
    x.strokeRect(36,36,1008,1008);
    x.textAlign="center";x.fillStyle="#fde68a";
    x.font="700 44px 'IBM Plex Sans Arabic',sans-serif";
    x.fillText(title||"",540,150);
    x.fillStyle="#ffffff";
    var size=text.length>220?40:text.length>120?48:58;
    x.font="700 "+size+"px Amiri,serif";
    var lines=wrapLines(x,text,880).slice(0,12);
    var lh=size*1.9,y=540-(lines.length*lh)/2+size*0.6;
    lines.forEach(function(l){x.fillText(l,540,y);y+=lh;});
    x.fillStyle="rgba(255,255,255,.88)";
    x.font="400 36px 'IBM Plex Sans Arabic',sans-serif";
    if(source)x.fillText(source,540,930);
    x.fillStyle="#fde68a";x.font="700 38px Amiri,serif";
    x.fillText("رفيق المؤمن — بلا إعلانات، لوجه الله",540,995);
    return c;
  }
  function shareCanvas(canvas,name,text){
    canvas.toBlob(function(blob){
      if(!blob){toast("تعذر تجهيز الصورة في هذا المتصفح");return;}
      var file=null;
      try{file=new File([blob],name,{type:"image/png"});}catch(e){}
      if(file&&navigator.canShare&&navigator.canShare({files:[file]})&&navigator.share){
        navigator.share({files:[file],text:text||""}).catch(function(){});
        return;
      }
      var url=URL.createObjectURL(blob),a=document.createElement("a");
      a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();
      setTimeout(function(){URL.revokeObjectURL(url);},3000);
      toast("نُزّلت البطاقة صورةً على جهازك");
    },"image/png");
  }
  function copyText(text,okMsg){
    if(navigator.clipboard&&navigator.clipboard.writeText)
      navigator.clipboard.writeText(text).then(function(){toast(okMsg||"نُسخ النص");})
        .catch(function(){toast("تعذر النسخ التلقائي في هذا المتصفح");});
    else toast("النسخ التلقائي غير متاح في هذا المتصفح");
  }
  function shareText(text){
    if(navigator.share)navigator.share({text:text}).catch(function(){});
    else copyText(text,"نُسخ النص، الصقه أين تشاء");
  }
  function themeChips(current,onPick){
    var row=el("div","rp2-chips");
    THEMES.forEach(function(t){
      var b=el("button","rp2-chip"+(current===t[0]?" active":""),t[1]);b.type="button";
      b.setAttribute("aria-pressed",current===t[0]?"true":"false");
      b.addEventListener("click",function(){onPick(t[0]);});
      row.appendChild(b);
    });
    return row;
  }
  function switchRow(title,desc,on,onToggle){
    var row=el("div","rp2-row");
    var tx=el("span","rp2-row-text");
    tx.appendChild(el("strong",null,title));
    row.appendChild(tx);
    var sw=el("button","rp2-switch");sw.type="button";
    sw.setAttribute("role","switch");sw.setAttribute("aria-checked",on?"true":"false");
    sw.setAttribute("aria-label",title);
    sw.addEventListener("click",function(){
      var next=sw.getAttribute("aria-checked")!=="true";
      sw.setAttribute("aria-checked",next?"true":"false");
      onToggle(next);
    });
    row.appendChild(sw);
    return row;
  }


  /* ---------- المناسبات الإسلامية: اليوم والقادمة ---------- */
  var OCCASIONS={"1-1":["رأس السنة الهجرية","🌙"],"1-9":["تاسوعاء","🌙"],
    "1-10":["عاشوراء","🌙"],"8-15":["ليلة النصف من شعبان","✨"],
    "9-1":["أول رمضان","🌙"],"9-21":["العشر الأواخر من رمضان","🌙"],
    "10-1":["عيد الفطر","🎉"],"12-8":["يوم التروية","🕋"],
    "12-9":["يوم عرفة","🕋"],"12-10":["عيد الأضحى","🎉"],
    "12-11":["أيام التشريق","🕋"],"12-12":["أيام التشريق","🕋"],
    "12-13":["أيام التشريق","🕋"]};
  var HIJRI_MONTHS=["محرم","صفر","ربيع الأول","ربيع الآخر","جمادى الأولى","جمادى الآخرة",
    "رجب","شعبان","رمضان","شوال","ذو القعدة","ذو الحجة"];
  var hijriFmt=null;
  try{hijriFmt=new Intl.DateTimeFormat("en-u-ca-islamic-umalqura",
    {day:"numeric",month:"numeric",year:"numeric"});}catch(e){}
  function hijriOf(date){
    if(!hijriFmt)return null;
    var d=0,m=0,y=0;
    hijriFmt.formatToParts(date).forEach(function(p){
      if(p.type==="day")d=parseInt(p.value,10);
      if(p.type==="month")m=parseInt(p.value,10);
      if(p.type==="year")y=parseInt(p.value,10);
    });
    return (d&&m&&y)?{day:d,month:m,year:y}:null;
  }
  function hijriAdjust(){
    var sel=$("hijriAdjust");
    var v=sel?Number(sel.value):0;
    return isFinite(v)?v:0;
  }
  var occasionCache={key:"",info:null};
  function occasionInfo(){
    var adj=hijriAdjust();
    var cacheKey=todayKey()+":"+adj;
    if(occasionCache.key===cacheKey&&occasionCache.info)return occasionCache.info;
    var base=new Date();base.setHours(12,0,0,0);
    var today=null,next=null;
    for(var i=0;i<400;i++){
      var d=new Date(base.getTime()+i*86400000);
      var h=hijriOf(new Date(d.getTime()+adj*86400000));
      if(!h)break;
      var occ=OCCASIONS[h.month+"-"+h.day];
      if(i===0)today={hijri:h,occasion:occ||null};
      if(occ&&i>0){next={inDays:i,occasion:occ,hijri:h,date:d};break;}
      if(occ&&i===0&&!next){/* مناسبة اليوم: نكمل للبحث عن التالية */}
    }
    var info={today:today,next:next};
    occasionCache={key:cacheKey,info:info};
    return info;
  }
  function occasionHTML(host){
    if(!host)return;
    var info=occasionInfo();
    host.innerHTML="";
    host.appendChild(el("h2",null,"⭐ المناسبات الإسلامية"));
    if(!info.today){
      return;
    }
    var h=info.today.hijri;
    var wrap=el("div","rp2-occasion");
    var icon=info.today.occasion?info.today.occasion[1]:"📅";
    wrap.appendChild(el("div","rp2-big",icon));
    var tx=el("div");
    tx.appendChild(el("strong",null,info.today.occasion?
      "اليوم: "+info.today.occasion[0]:"لا مناسبة خاصة اليوم"));
    tx.appendChild(el("div","muted small",
      arNum(h.day)+" "+HIJRI_MONTHS[h.month-1]+" "+arNum(h.year)+" هـ"+
      (info.next?" — القادمة: "+info.next.occasion[0]+" بعد "+
        arNum(info.next.inDays)+(info.next.inDays===1?" يوم":" أيام")+
        " ("+arNum(info.next.hijri.day)+" "+HIJRI_MONTHS[info.next.hijri.month-1]+")":"")));
    wrap.appendChild(tx);
    host.appendChild(wrap);
    var btn=el("button","rp-checkin","📅 افتح التقويم الهجري الكامل");
    btn.addEventListener("click",function(){go("featHijriCal");});
    host.appendChild(btn);
  }

  /* ---------- بطاقة النهار: شروق وغروب وطول النهار وإفطار ---------- */
  function fmt12(t){
    if(!t)return "";
    var p=String(t).split(":"),hh=Number(p[0]),mm=p[1]||"00";
    var ap=hh>=12?"م":"ص";var h12=hh%12||12;
    return h12+":"+mm+" "+ap;
  }
  function minsOf(t){if(!t)return null;var p=String(t).split(":");return Number(p[0])*60+Number(p[1]||0);}
  function isFastingToday(hijri){
    if(hijri&&hijri.month===9)return true;
    var t=todayKey();
    var a=load("azkar_fasting",{}),b=load("azkar_fasting_v1",{});
    return !!(a&&a[t])||!!(b&&(b[t]||(b.days&&b.days[t])));
  }
  function renderDayCard(){
    var host=$("dayCard");if(!host)return;
    host.innerHTML="";
    host.appendChild(el("h2",null,"☀️ بطاقة النهار"));
    var info=null;try{info=window.PrayerInfo?window.PrayerInfo():null;}catch(e){}
    var timings=info&&info.timings;
    if(!timings||!timings.Sunrise||!timings.Maghrib){
      host.appendChild(el("p","muted small",
        "حدّد موقعك أو أدخل مدينتك لتظهر هنا الشروق والغروب وطول نهارك بالضبط."));
      return;
    }
    var sunrise=minsOf(timings.Sunrise),sunset=minsOf(timings.Maghrib);
    var len=(sunset!=null&&sunrise!=null)?sunset-sunrise:null;
    var grid=el("div","rp2-day-grid");
    [["🌅","الشروق",fmt12(timings.Sunrise)],
     ["🌇","الغروب",fmt12(timings.Maghrib)],
     ["⏳","طول النهار",len!=null?arNum(Math.floor(len/60))+" س "+arNum(len%60)+" د":"—"]]
    .forEach(function(c){
      var cell=el("div","rp2-day-cell");
      cell.appendChild(el("div",null,c[0]+" "+c[1]));
      cell.appendChild(el("b",null,c[2]));
      grid.appendChild(cell);
    });
    host.appendChild(grid);
    /* تنبيه قبل الصلاة بشكل واضح */
    var rows=[];try{rows=window.PrayerSchedule?window.PrayerSchedule():[];}catch(e){}
    var now=Date.now();
    var next=rows.filter(function(r){return r.epoch>now;})[0];
    var preSel=$("prePrayerSelect");
    var preMin=preSel?Number(preSel.value):0;
    if(next&&preMin>0){
      var preAt=new Date(next.epoch-preMin*60000);
      host.appendChild(el("p","muted small","🔔 تنبيه قبل "+next.name+
        " بـ"+arNum(preMin)+" دقيقة، الساعة "+
        preAt.toLocaleTimeString("ar-EG",{hour:"numeric",minute:"2-digit"})+"."));
    }
    /* عدّاد الإفطار في رمضان وأيام الصيام */
    var hijri=hijriOf(new Date());
    var maghrib=rows.filter(function(r){return r.key==="Maghrib";})[0];
    if(maghrib&&isFastingToday(hijri)){
      var line=el("p",null,"");line.id="rp2IftarLine";
      host.appendChild(line);
      var paint=function(){
        var left=maghrib.epoch-Date.now();
        if(left>0){
          var s=Math.floor(left/1000);
          line.textContent="🌙 متبقي على الإفطار (المغرب "+fmt12(timings.Maghrib)+"): "+
            Math.floor(s/3600)+":"+String(Math.floor(s%3600/60)).padStart(2,"0")+
            ":"+String(s%60).padStart(2,"0");
        }else{
          line.textContent="🎉 حان وقت الإفطار، تقبل الله صيامك. ذهب الظمأ وابتلت العروق وثبت الأجر إن شاء الله.";
          var fired=load("azkar_iftar_fired_v1",{});
          if(!fired[todayKey()]&&left>-3600000){
            fired[todayKey()]=1;save("azkar_iftar_fired_v1",fired);
            toast("🌙 حان وقت الإفطار، تقبل الله صيامك");
          }
        }
      };
      paint();
      if(host._iftarTimer)clearInterval(host._iftarTimer);
      host._iftarTimer=setInterval(function(){
        var view=$("view-home");
        if(!view||!view.classList.contains("show"))return;
        paint();
      },1000);
    }
  }

  var homeCardsSig="";
  function renderHomeCards(){
    /* الرجوع للرئيسية لا يعيد بناء البطاقات إن لم يتغير اليوم أو المواقيت
       أو تنبيه ما قبل الصلاة أو الصيام — البناء الكامل عند التغير فقط */
    var info=null;try{info=window.PrayerInfo?window.PrayerInfo():null;}catch(e){}
    var tm=(info&&info.timings)||{};
    var pre=$("prePrayerSelect");
    var sig=[todayKey(),tm.Sunrise||"",tm.Maghrib||"",pre?pre.value:"",
             isFastingToday(hijriOf(new Date()))?"1":"0"].join("|");
    var day=$("dayCard");
    if(sig===homeCardsSig&&day&&day.children.length)return;
    homeCardsSig=sig;
    renderDayCard();
    occasionHTML($("calOccasionBanner"));
  }

  /* ---------- المعرض الإسلامي ---------- */
  var GALLERY_DUAS=[
    ["اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ","رواه أبو داود وابن ماجه"],
    ["رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ","البقرة ٢٠١"],
    ["لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ","الأنبياء ٨٧ — دعاء يونس عليه السلام"],
    ["اللَّهُمَّ رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِنْ لَدُنْكَ رَحْمَةً","آل عمران ٨"],
    ["يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ","رواه الترمذي"],
    ["اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ","رواه أبو داود والنسائي"]
  ];
  var galleryTheme=load("azkar_gallery_theme","emerald");
  var galleryFilter="all";
  function galleryItems(){
    var items=[];
    var verse=load("azkar_daily_verse_v1",null);
    if(verse&&verse.text)items.push({kind:"verse",title:"آية اليوم",text:verse.text,source:"من المصحف العثماني"});
    var names=(window.AzkarFeatures&&AzkarFeatures.NAMES)||[];
    var day=Math.floor(Date.now()/86400000);
    for(var i=0;i<6&&names.length;i++){
      var n=names[(day+i*16)%names.length];
      items.push({kind:"names",title:"من أسماء الله الحسنى",text:n[0],source:n[1]});
    }
    GALLERY_DUAS.forEach(function(d){
      items.push({kind:"duas",title:"دعاء",text:d[0],source:d[1]});
    });
    var cats=window.CATS||[];
    cats.slice(0,3).forEach(function(c){
      var item=c.items&&c.items[day%c.items.length];
      if(item&&item.text.length<200)
        items.push({kind:"azkar",title:c.title,text:item.text,source:item.source||""});
    });
    return items;
  }
  var gallerySig="";
  function renderGallery(){
    var host=$("galleryBox");if(!host)return;
    var verse=load("azkar_daily_verse_v1",null);
    var sig=[galleryTheme,galleryFilter,Math.floor(Date.now()/86400000),
             verse&&verse.text?verse.text.length:0].join("|");
    if(sig===gallerySig&&host.children.length)return;
    gallerySig=sig;
    host.innerHTML="";
    host.appendChild(el("h2",null,"🖼️ المعرض الإسلامي"));
    host.appendChild(themeChips(galleryTheme,function(t){
      galleryTheme=t;save("azkar_gallery_theme",t);renderGallery();
    }));
    var filters=[["all","الكل"],["verse","آية اليوم"],["names","أسماء الله"],
                 ["duas","أدعية"],["azkar","أذكار"]];
    var frow=el("div","rp2-chips");
    filters.forEach(function(f){
      var b=el("button","rp2-chip"+(galleryFilter===f[0]?" active":""),f[1]);b.type="button";
      b.addEventListener("click",function(){galleryFilter=f[0];renderGallery();});
      frow.appendChild(b);
    });
    host.appendChild(frow);
    var grid=el("div","rp2-gallery");
    galleryItems().filter(function(it){
      return galleryFilter==="all"||it.kind===galleryFilter;
    }).forEach(function(it){
      var card=el("div","rp2-gcard rp2-theme-"+galleryTheme);
      card.appendChild(el("div","muted small",it.title));
      card.appendChild(el("div","rp2-gtext",it.text));
      if(it.source)card.appendChild(el("div","rp2-gsrc",it.source));
      var actions=el("div","rp2-gactions");
      var dl=el("button",null,"⬇️ تنزيل");dl.type="button";
      dl.setAttribute("aria-label","تنزيل بطاقة "+it.title);
      dl.addEventListener("click",function(){
        shareCanvas(drawCard(it.title,it.text,it.source,galleryTheme),
          "rafiq-card.png",it.text);
      });
      var sh=el("button",null,"📤 مشاركة");sh.type="button";
      sh.setAttribute("aria-label","مشاركة بطاقة "+it.title);
      sh.addEventListener("click",function(){
        shareCanvas(drawCard(it.title,it.text,it.source,galleryTheme),
          "rafiq-card.png",it.text+"\n— رفيق المؤمن، بلا إعلانات لوجه الله");
      });
      actions.appendChild(dl);actions.appendChild(sh);
      card.appendChild(actions);
      grid.appendChild(card);
    });
    host.appendChild(grid);
  }

  /* ---------- مهام العبادة اليومية وسجل النقاط وشهادة الميدالية ---------- */
  var TASKS=[
    {id:"fajr",icon:"🌅",name:"صلاة الفجر في وقتها",desc:"ركعتا الفجر خير من الدنيا وما فيها",pts:15},
    {id:"morning",icon:"☀️",name:"أذكار الصباح",desc:"حصنك من أول اليوم",pts:10,go:function(){openCategory("morning");}},
    {id:"evening",icon:"🌇",name:"أذكار المساء",desc:"حصنك لليلة هادئة",pts:10,go:function(){openCategory("evening");}},
    {id:"wird",icon:"📖",name:"ورد القرآن اليومي",desc:"ولو صفحة واحدة بتدبر",pts:15,go:function(){if(window.AzkarApp)AzkarApp.show("quran");}},
    {id:"tasbeeh",icon:"📿",name:"مائة تسبيحة",desc:"سبحان الله وبحمده مائة مرة",pts:10,go:function(){if(window.AzkarApp)AzkarApp.show("tasbeeh");}},
    {id:"sadaqah",icon:"🌱",name:"صدقة اليوم",desc:"ولو بكلمة طيبة أو ابتسامة",pts:10,go:function(){go("sadaqahBox");}},
    {id:"dua",icon:"🤲",name:"دعاء لأهلك والمسلمين",desc:"بظهر الغيب، ولك بمثل",pts:5,go:function(){go("featDuas");}},
    {id:"bless",icon:"💚",name:"الصلاة على النبي ﷺ",desc:"عشر مرات على الأقل",pts:5}
  ];
  var MEDAL_TIERS=[[2500,"👑","تاج الثبات"],[1000,"⭐","نجم الاستمرار"],
    [500,"🌙","قمر العبادة"],[200,"🌳","شجرة وارفة"],[70,"🌿","أسبوع النور"],
    [10,"🌱","أول خطوة"]];
  var logMonthOffset=0;
  var tasksSig="";
  function renderTasks(){
    var host=$("tasksBox");if(!host)return;
    var store=load("azkar_tasks_v1",{done:{},awarded:{}});
    var t=todayKey();store.done[t]=store.done[t]||{};
    var has=load("azkar_hasanat_v1",{total:0,log:{}});
    var sig=[t,Object.keys(store.done[t]).sort().join(","),logMonthOffset,
             has.total||0,Object.keys(has.log||{}).length].join("|");
    if(sig===tasksSig&&host.children.length)return;
    tasksSig=sig;
    host.innerHTML="";
    host.appendChild(el("h2",null,"🎯 مهام العبادة اليومية"));
    TASKS.forEach(function(task){
      var done=!!store.done[t][task.id];
      var row=el("button","rp-task"+(done?" done":""));row.type="button";
      row.setAttribute("aria-pressed",done?"true":"false");
      row.setAttribute("aria-label",task.name+" — "+(done?"تمت، اضغط للإلغاء":"اضغط للتعليم"));
      row.appendChild(el("span","rp-task-icon",task.icon));
      var tx=el("span","rp-task-text");
      tx.appendChild(el("strong",null,task.name+" (+"+arNum(task.pts)+")"));
      tx.appendChild(el("small","muted",task.desc));
      row.appendChild(tx);
      row.appendChild(el("span","rp-task-check",done?"✓":"○"));
      row.addEventListener("click",function(){
        var st=load("azkar_tasks_v1",{done:{},awarded:{}});
        st.done[t]=st.done[t]||{};
        if(st.done[t][task.id]){delete st.done[t][task.id];save("azkar_tasks_v1",st);renderTasks();return;}
        st.done[t][task.id]=1;
        var aid=t+":"+task.id;
        if(!st.awarded[aid]){
          st.awarded[aid]=1;save("azkar_tasks_v1",st);
          if(window.RafiqPlus)RafiqPlus.addPoints(task.pts,"مهمة اليوم: "+task.name);
        }else save("azkar_tasks_v1",st);
        renderTasks();
      });
      host.appendChild(row);
      if(task.go){
        var open=el("button","rp2-chip","افتح "+task.name);open.type="button";
        open.style.margin="0 0 8px";
        open.addEventListener("click",task.go);
        host.appendChild(open);
      }
    });
    var doneCount=Object.keys(store.done[t]).length;
    host.appendChild(el("p","muted small","أتممت اليوم "+arNum(doneCount)+
      " من "+arNum(TASKS.length)+" مهام. تقبل الله منك."));
    /* سجل النقاط بالشهر */
    host.appendChild(el("h3",null,"🧾 سجل نقاط الشهر"));
    var nav=el("div","rp2-chips");
    var prev=el("button","rp2-chip","الشهر السابق");prev.type="button";
    prev.addEventListener("click",function(){logMonthOffset--;renderTasks();});
    var cur=el("button","rp2-chip"+(logMonthOffset===0?" active":""),"هذا الشهر");cur.type="button";
    cur.addEventListener("click",function(){logMonthOffset=0;renderTasks();});
    var nxt=el("button","rp2-chip","الشهر التالي");nxt.type="button";
    nxt.disabled=logMonthOffset>=0;
    nxt.addEventListener("click",function(){if(logMonthOffset<0){logMonthOffset++;renderTasks();}});
    nav.appendChild(prev);nav.appendChild(cur);nav.appendChild(nxt);
    host.appendChild(nav);
    var hasanat=load("azkar_hasanat_v1",{total:0,log:{}});
    var ref=new Date();ref.setDate(1);ref.setMonth(ref.getMonth()+logMonthOffset);
    var prefix=ref.getFullYear()+"-"+String(ref.getMonth()+1).padStart(2,"0")+"-";
    var monthName=ref.toLocaleDateString("ar-EG",{month:"long",year:"numeric"});
    var entries=Object.keys(hasanat.log||{}).filter(function(k){
      return k.indexOf(prefix)===0;
    }).sort().reverse();
    var monthTotal=0;
    if(!entries.length)
      host.appendChild(el("p","muted small","لا نقاط مسجلة في "+monthName+" بعد."));
    entries.forEach(function(k){
      monthTotal+=hasanat.log[k]||0;
      var r=el("div","rp2-log-row");
      r.appendChild(el("span",null,new Date(k+"T12:00:00").toLocaleDateString("ar-EG",
        {weekday:"long",day:"numeric",month:"long"})));
      r.appendChild(el("strong",null,"+"+arNum(hasanat.log[k])+" نقطة"));
      host.appendChild(r);
    });
    host.appendChild(el("p","muted small","مجموع "+monthName+": "+arNum(monthTotal)+
      " نقطة — ومجموعك الكلي "+arNum(hasanat.total||0)+" نقطة حسنات."));
    /* شهادة الميدالية */
    var medal=null;
    MEDAL_TIERS.forEach(function(m){if(!medal&&(hasanat.total||0)>=m[0])medal=m;});
    host.appendChild(el("h3",null,"🏅 شهادة الميدالية"));
    if(medal){
      host.appendChild(el("p","muted small","ميداليتك الحالية: "+medal[1]+" "+medal[2]+
        " — نزّل شهادتها أو شاركها تشجيعًا لغيرك."));
      var cert=el("button","rp-checkin","📜 تنزيل / مشاركة شهادة الميدالية");
      cert.addEventListener("click",function(){
        var profile=load("azkar_profile_v1",null);
        var name=(profile&&profile.name)?profile.name:"عبد الله";
        shareCanvas(drawCard("شهادة ميدالية حسنات",
          medal[1]+" "+medal[2]+"\n"+name+"\n"+arNum(hasanat.total||0)+" نقطة حسنات",
          "على جهازك فقط، بلا منافسة — رفيق المؤمن","emerald"),
          "rafiq-medal.png","ميداليتي في رفيق المؤمن: "+medal[2]);
      });
      host.appendChild(cert);
    }else{
    }
    var tree=el("button","rp-checkin","🌳 افتح شجرة الحسنات والميداليات");
    tree.addEventListener("click",function(){go("hasanatBox");});
    host.appendChild(tree);
  }

  /* ---------- إعدادات الأحاديث ---------- */
  var hadithPrefs=load("azkar_hadith_reader_v1",{size:19,layout:"comfortable",theme:"default"});
  function applyHadithPrefs(){
    var view=$("view-hadith");if(!view)return;
    view.classList.toggle("rp2-hadith-sepia",hadithPrefs.theme==="sepia");
    view.classList.toggle("rp2-hadith-night",hadithPrefs.theme==="night");
    view.classList.toggle("rp2-hadith-compact",hadithPrefs.layout==="compact");
    var st=$("rp2HadithStyle");
    if(!st){st=document.createElement("style");st.id="rp2HadithStyle";document.head.appendChild(st);}
    st.textContent="#view-hadith .hadith-text{font-size:"+hadithPrefs.size+
      "px!important;line-height:"+(hadithPrefs.layout==="compact"?"1.9":"2.05")+"!important}";
  }
  function renderHadithSettings(){
    var host=$("hadithSettingsBox");if(!host)return;
    host.innerHTML="";
    host.appendChild(el("h2",null,"📚 إعدادات الأحاديث"));
    host.appendChild(el("h3",null,"حجم خط الحديث: "+arNum(hadithPrefs.size)));
    var range=document.createElement("input");
    range.type="range";range.min=16;range.max=26;range.step=1;range.value=hadithPrefs.size;
    range.setAttribute("aria-label","حجم خط الأحاديث");range.style.width="100%";
    range.addEventListener("input",function(){
      hadithPrefs.size=Number(range.value);
      save("azkar_hadith_reader_v1",hadithPrefs);applyHadithPrefs();
      host.querySelector("h3").textContent="حجم خط الحديث: "+arNum(hadithPrefs.size);
      var sample=host.querySelector(".hadith-text");
      if(sample)sample.style.fontSize=hadithPrefs.size+"px";
    });
    host.appendChild(range);
    var preview=el("div","rp2-step");
    var ptx=el("div");
    ptx.appendChild(el("strong",null,"معاينة"));
    var sample=el("p","hadith-text","إِنَّمَا الأَعْمَالُ بِالنِّيَّاتِ، وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى");
    sample.style.fontSize=hadithPrefs.size+"px";
    ptx.appendChild(sample);
    ptx.appendChild(el("small","muted","متفق عليه — أول حديث في صحيح البخاري"));
    preview.appendChild(ptx);host.appendChild(preview);
    host.appendChild(el("h3",null,"تخطيط القراءة"));
    var layouts=[["comfortable","مريح — مسافات واسعة"],["compact","مضغوط — أحاديث أكثر في الشاشة"]];
    var lrow=el("div","rp2-chips");
    layouts.forEach(function(l){
      var b=el("button","rp2-chip"+(hadithPrefs.layout===l[0]?" active":""),l[1]);b.type="button";
      b.addEventListener("click",function(){
        hadithPrefs.layout=l[0];save("azkar_hadith_reader_v1",hadithPrefs);
        applyHadithPrefs();renderHadithSettings();
      });
      lrow.appendChild(b);
    });
    host.appendChild(lrow);
    host.appendChild(el("h3",null,"ثيم القراءة"));
    var themes=[["default","الافتراضي"],["sepia","ورقي دافئ"],["night","ليلي"]];
    var trow=el("div","rp2-chips");
    themes.forEach(function(t){
      var b=el("button","rp2-chip"+(hadithPrefs.theme===t[0]?" active":""),t[1]);b.type="button";
      b.addEventListener("click",function(){
        hadithPrefs.theme=t[0];save("azkar_hadith_reader_v1",hadithPrefs);
        applyHadithPrefs();renderHadithSettings();
      });
      trow.appendChild(b);
    });
    host.appendChild(trow);
    host.appendChild(el("h3",null,"اختيار الكتاب السريع"));
    var sources=(window.AzkarHadith&&AzkarHadith.SOURCES)||[];
    if(sources.length){
      var sel=document.createElement("select");
      sel.setAttribute("aria-label","اختر كتاب الحديث");
      sources.forEach(function(src){
        var o=document.createElement("option");
        o.value=src.id;o.textContent=src.icon+" "+src.title+" — "+src.author;
        sel.appendChild(o);
      });
      host.appendChild(sel);
      var open=el("button","rp-checkin","📖 افتح الكتاب المختار");
      open.addEventListener("click",function(){
        if(typeof Nav!=="undefined"&&typeof baseScreen==="function")
          Nav.push(baseScreen("hadith-src:"+sel.value));
      });
      host.appendChild(open);
    }
    host.appendChild(el("h3",null,"إجراءات القارئ"));
    var favs=el("button","rp-checkin","⭐ افتح الأحاديث والمفضلة");
    favs.addEventListener("click",function(){if(window.AzkarApp)AzkarApp.show("hadith");});
    host.appendChild(favs);
  }

  /* ---------- ثيمات الأذكار والمسبحة ---------- */
  var readerTheme=load("azkar_reader_theme","default");
  function applyReaderTheme(){
    var card=$("dhikrCard");
    var tb=$("view-tasbeeh");
    var tbPanel=tb?tb.querySelector("section.panel"):null;
    [card,tbPanel].forEach(function(node){
      if(!node)return;
      THEMES.forEach(function(t){node.classList.remove("rp2-reader-"+t[0]);});
      if(readerTheme!=="default")node.classList.add("rp2-reader-"+readerTheme);
    });
  }
  function renderReaderThemes(){
    var host=$("readerThemesBox");if(!host)return;
    host.innerHTML="";
    host.appendChild(el("h2",null,"🎨 ثيمات الأذكار والمسبحة"));
    var sw=el("div","rp2-swatches");
    [["default","الافتراضي","linear-gradient(140deg,#0e6b57,#d9ae5f)"]]
      .concat(THEMES.map(function(t){
        return [t[0],t[1],"radial-gradient(circle at 50% 0%,"+
          THEME_GRAD[t[0]][0]+","+THEME_GRAD[t[0]][1]+")"];
      })).forEach(function(t){
      var b=el("button","rp2-swatch"+(readerTheme===t[0]?" active":""),t[1]);b.type="button";
      b.style.background=t[2];
      b.setAttribute("aria-pressed",readerTheme===t[0]?"true":"false");
      b.addEventListener("click",function(){
        readerTheme=t[0];save("azkar_reader_theme",t[0]);
        applyReaderTheme();renderReaderThemes();
        toast("طُبّق ثيم «"+t[1]+"» على الأذكار والمسبحة");
      });
      sw.appendChild(b);
    });
    host.appendChild(sw);
    var preview=el("div","rp2-gcard rp2-theme-"+(readerTheme==="default"?"emerald":readerTheme));
    preview.appendChild(el("div","muted small","معاينة شاشة الذكر"));
    preview.appendChild(el("div","rp2-gtext","سُبْحَانَ اللَّهِ وَبِحَمْدِهِ"));
    preview.appendChild(el("div","rp2-gsrc","رواه مسلم"));
    host.appendChild(preview);
    var row=el("div","btn-row");
    var m=el("button","btn primary","افتح أذكار الصباح");m.type="button";
    m.addEventListener("click",function(){openCategory("morning");});
    var tb=el("button","btn","افتح المسبحة");tb.type="button";
    tb.addEventListener("click",function(){if(window.AzkarApp)AzkarApp.show("tasbeeh");});
    row.appendChild(m);row.appendChild(tb);host.appendChild(row);
  }

  /* ---------- ملف شخصي أكمل: غلاف وإشعارات مفصلة ---------- */
  var coverTheme=load("azkar_profile_cover","default");
  function applyCover(){
    var head=$("youHead");if(!head)return;
    THEMES.forEach(function(t){head.classList.remove("rp2-cover-"+t[0]);});
    if(coverTheme!=="default")head.classList.add("rp2-cover-"+coverTheme);
  }
  function renderProfilePlus(){
    var host=$("profilePlusBox");if(!host)return;
    host.innerHTML="";
    host.appendChild(el("h2",null,"👤 الملف الشخصي والإشعارات"));
    var profile=load("azkar_profile_v1",null);
    if(profile&&profile.name)
      host.appendChild(el("p","muted small","أهلًا "+profile.name));
    host.appendChild(el("h3",null,"غلاف الملف"));
    var sw=el("div","rp2-swatches");
    [["default","الافتراضي","linear-gradient(140deg,#0e6b57,#d9ae5f)"]]
      .concat(THEMES.map(function(t){
        return [t[0],t[1],"linear-gradient(140deg,"+THEME_GRAD[t[0]][0]+","+THEME_GRAD[t[0]][1]+")"];
      })).forEach(function(t){
      var b=el("button","rp2-swatch"+(coverTheme===t[0]?" active":""),t[1]);b.type="button";
      b.style.background=t[2];
      b.setAttribute("aria-pressed",coverTheme===t[0]?"true":"false");
      b.addEventListener("click",function(){
        coverTheme=t[0];save("azkar_profile_cover",t[0]);
        applyCover();renderProfilePlus();
        toast("طُبّق غلاف «"+t[1]+"» على ملفك في صفحة أنت");
      });
      sw.appendChild(b);
    });
    host.appendChild(sw);
    var edit=el("button","rp-checkin","✏️ تعديل الاسم والصورة");
    edit.addEventListener("click",function(){
      if(window.AzkarProfile&&AzkarProfile.openGate)AzkarProfile.openGate(!!profile);
    });
    host.appendChild(edit);
    host.appendChild(el("h3",null,"إشعارات كل نوع تنبيه"));
    var prefs=load("azkar_notif_prefs_v1",
      {adhan:true,pre:true,azkar:true,wird:true,sunnah:true,invite:false});
    var adhanChk=$("adhanEnabled");
    host.appendChild(switchRow("الأذان عند دخول الصلاة",
      "صوت الأذان وشاشته الكاملة عند كل وقت",
      adhanChk?!!adhanChk.checked:!!prefs.adhan,function(on){
        prefs.adhan=on;save("azkar_notif_prefs_v1",prefs);
        var chk=$("adhanEnabled");
        if(chk&&chk.checked!==on)chk.click();
      }));
    var preSel=$("prePrayerSelect");
    host.appendChild(switchRow("تنبيه قبل الصلاة",
      "تنبيه قبل الأذان بربع ساعة، وتقدر تغير المدة من دليل الأذان",
      preSel?Number(preSel.value)>0:!!prefs.pre,function(on){
        prefs.pre=on;save("azkar_notif_prefs_v1",prefs);
        var sel=$("prePrayerSelect");
        if(sel){sel.value=on?"15":"0";
          sel.dispatchEvent(new Event("change",{bubbles:true}));}
      }));
    host.appendChild(switchRow("تذكيرات الأذكار",
      "أوقات تذكير الصباح والمساء من قسم التذكيرات",
      !!prefs.azkar,function(on){prefs.azkar=on;save("azkar_notif_prefs_v1",prefs);}));
    host.appendChild(switchRow("تذكير ورد القرآن والختمة",
      "تذكير يومي بوردك من خطة الختمة",
      !!prefs.wird,function(on){prefs.wird=on;save("azkar_notif_prefs_v1",prefs);}));
    host.appendChild(switchRow("تذكير بالسنن",
      "صيام الاثنين والخميس وسورة الكهف يوم الجمعة",
      !!prefs.sunnah,function(on){
        prefs.sunnah=on;save("azkar_notif_prefs_v1",prefs);
        var chk=$("sunnahToggle");
        if(chk&&chk.checked!==on)chk.click();
      }));
    host.appendChild(switchRow("تذكير مشاركة التطبيق",
      "تذكير لطيف مرة أسبوعيًا كحد أقصى لدعوة غيرك، اختياري تمامًا",
      !!prefs.invite,function(on){prefs.invite=on;save("azkar_notif_prefs_v1",prefs);}));
    var health=el("button","rp-checkin","🩺 افحص صحة التنبيهات");
    health.addEventListener("click",function(){go("healthBox");});
    host.appendChild(health);
  }

  /* ---------- دليل الأذان والتنبيهات وتلميحات المواقيت ---------- */
  var adhanGuideTimer=null;
  function renderAdhanGuide(){
    var host=$("adhanGuideBox");if(!host)return;
    host.innerHTML="";
    host.appendChild(el("h2",null,"📣 دليل الأذان والتنبيهات"));
    var live=el("div","rp2-step");
    var ltx=el("div");
    ltx.appendChild(el("strong",null,"الصلاة القادمة والتنبيه قبلها"));
    var liveLine=el("p",null,"جارٍ قراءة مواقيتك…");liveLine.id="rp2AdhanLive";
    ltx.appendChild(liveLine);
    live.appendChild(el("span","rp2-step-icon","🕌"));
    live.appendChild(ltx);
    host.appendChild(live);
    function paintLive(){
      var line=$("rp2AdhanLive");if(!line)return;
      var rows=[];try{rows=window.PrayerSchedule?window.PrayerSchedule():[];}catch(e){}
      var now=Date.now();
      var next=rows.filter(function(r){return r.epoch>now;})[0];
      if(!next){line.textContent="حدّد موقعك أو أدخل مدينتك لتظهر مواقيتك وعدّاد التنبيه هنا بالضبط.";return;}
      var preSel=$("prePrayerSelect");
      var preMin=preSel?Number(preSel.value):0;
      var left=Math.floor((next.epoch-now)/1000);
      var txt="القادمة: "+next.name+" "+fmt12(next.time)+
        " — متبقي "+Math.floor(left/3600)+":"+
        String(Math.floor(left%3600/60)).padStart(2,"0")+":"+
        String(left%60).padStart(2,"0");
      if(preMin>0){
        var preLeft=next.epoch-preMin*60000-now;
        txt+="\n🔔 التنبيه قبلها بـ"+arNum(preMin)+" دقيقة"+
          (preLeft>0?" بعد "+Math.floor(preLeft/60000)+" دقيقة":" — حان وقت التنبيه");
      }else txt+="\nالتنبيه قبل الصلاة غير مفعّل، فعّله من الخطوات تحت.";
      line.textContent=txt;
      line.style.whiteSpace="pre-line";
    }
    paintLive();
    if(adhanGuideTimer)clearInterval(adhanGuideTimer);
    adhanGuideTimer=setInterval(function(){
      if(!host.classList.contains("page-hidden"))paintLive();
    },1000);
    host.appendChild(el("h3",null,"إعداد الأذان خطوة خطوة"));
    [["١","فعّل الأذان","زر «تفعيل الأذان» واسمح بالإشعارات."],
     ["٢","اختر صوت الأذان","خمسة أصوات أذان، وجرّبها بزر المعاينة قبل الحفظ."],
     ["٣","اضبط التنبيه قبل الصلاة","٥ أو ١٠ أو ١٥ أو ٣٠ دقيقة قبل الأذان."],
     ["٤","خصّص كل صلاة","لكل صلاة صوتها أو كتمها وحدها."],
     ["٥","شاشة الأذان الكاملة","شاشة كاملة باسم الصلاة ودعاء ما بعد الأذان."],
     ["٦","افحص الصحة","لو تأخر تنبيه، افتح فحص صحة التنبيهات."]]
    .forEach(function(s){
      var step=el("div","rp2-step");
      step.appendChild(el("span","rp2-step-icon",s[0]));
      var tx=el("div");
      tx.appendChild(el("h3",null,s[1]));
      tx.appendChild(el("p","muted small",s[2]));
      step.appendChild(tx);
      host.appendChild(step);
    });
    var open=el("button","rp-checkin","📣 افتح إعدادات الأذان والتنبيه");
    open.addEventListener("click",function(){
      if(typeof Nav!=="undefined"&&typeof baseScreen==="function")
        Nav.push(baseScreen("adhan"));
    });
    host.appendChild(open);
    var health=el("button","rp-checkin","🩺 فحص صحة التنبيهات");
    health.addEventListener("click",function(){go("healthBox");});
    host.appendChild(health);
  }

  /* ---------- صدقة جارية ---------- */
  var SADAQAH_IDEAS=[
    ["💧","سقيا الماء","ضع ماءً للطيور أو اسقِ عاملًا أو جارًا، وأفضل الصدقة سقي الماء."],
    ["📖","مصحف أو كتاب نافع","اهدِ مصحفًا لمسجد أو كتابًا نافعًا لمن يقرأه، يبقى أجره ما قُرئ."],
    ["🌱","غرس شجرة","ازرع شجرة يأكل منها إنسان أو طير، فهي صدقة ما بقيت."],
    ["🤲","دعاء بظهر الغيب","ادعُ لميت أو مريض أو مهموم لا يعلم، ولك بمثل ما دعوت."],
    ["😊","كلمة طيبة وابتسامة","تبسمك في وجه أخيك صدقة، والكلمة الطيبة صدقة."],
    ["🧹","إماطة الأذى","أزل أذى عن طريق الناس، فهي شعبة من شعب الإيمان."],
    ["📤","نشر علم نافع","شارك ذكرًا أو آية أو حديثًا صحيحًا، فمن دل على خير فله مثل أجر فاعله."],
    ["👨‍👩‍👧","بر الوالدين","اتصل بهما أو ادعُ لهما أو تصدق عنهما، برًا في الحياة وبعد الممات."]
  ];
  var sadaqahSig="";
  function renderSadaqah(){
    var host=$("sadaqahBox");if(!host)return;
    var sig=todayKey()+"|"+(load("azkar_sadaqah_v1",{})[todayKey()]?"1":"0");
    if(sig===sadaqahSig&&host.children.length)return;
    sadaqahSig=sig;
    host.innerHTML="";
    host.appendChild(el("h2",null,"🌱 صدقة جارية"));
    SADAQAH_IDEAS.forEach(function(idea){
      var step=el("div","rp2-step");
      step.appendChild(el("span","rp2-step-icon",idea[0]));
      var tx=el("div");
      tx.appendChild(el("h3",null,idea[1]));
      tx.appendChild(el("p","muted small",idea[2]));
      step.appendChild(tx);
      host.appendChild(step);
    });
    var card=el("div","rp-shahada-card");
    card.appendChild(el("p","rp-shahada-text",
      "اللَّهُمَّ تَقَبَّلْ صَدَقَتَنَا، وَاجْعَلْهَا جَارِيَةً لَنَا وَلِوَالِدَيْنَا إِلَى يَوْمِ الدِّينِ"));
    host.appendChild(card);
    var store=load("azkar_sadaqah_v1",{});
    var t=todayKey();
    var done=el("button","rp-checkin",store[t]?"✓ عملت صدقة اليوم، تقبل الله":"🌱 عملت صدقة اليوم (+١٠)");
    done.disabled=!!store[t];
    done.addEventListener("click",function(){
      var st=load("azkar_sadaqah_v1",{});
      if(st[t])return;
      st[t]=1;save("azkar_sadaqah_v1",st);
      if(window.RafiqPlus)RafiqPlus.addPoints(10,"صدقة اليوم");
      renderSadaqah();
    });
    host.appendChild(done);
    var share=el("button","rp-checkin","📤 شارك دعاء الصدقة");
    share.addEventListener("click",function(){
      shareText("اللهم تقبل صدقتنا، واجعلها جارية لنا ولوالدينا إلى يوم الدين\n— من رفيق المؤمن، بلا إعلانات لوجه الله");
    });
    host.appendChild(share);
  }

  /* ---------- دعوة ومشاركة التطبيق ---------- */
  var INVITE_TEXT="رفيق المؤمن — أذكار ومصحف ومواقيت صلاة وأذان وقبلة وأحاديث، "+
    "بدون إعلانات وبدون حسابات، لوجه الله. جرّبه وادعُ غيرك، فالدال على الخير كفاعله.";
  function renderInvite(){
    var host=$("inviteBox");if(!host||host.children.length)return;
    host.innerHTML="";
    host.appendChild(el("h2",null,"📤 ادعُ غيرك وشارك التطبيق"));
    var card=el("div","rp2-gcard rp2-theme-emerald");
    card.appendChild(el("div","rp2-gtext","رفيق المؤمن"));
    card.appendChild(el("div","rp2-gsrc","أذكار · مصحف · مواقيت وأذان · قبلة · أحاديث"));
    card.appendChild(el("div","rp2-gsrc","بلا إعلانات وبلا حسابات، لوجه الله"));
    host.appendChild(card);
    var share=el("button","rp-checkin","📤 مشاركة الدعوة");
    share.addEventListener("click",function(){shareText(INVITE_TEXT);});
    host.appendChild(share);
    var copy=el("button","rp-checkin","📋 نسخ نص الدعوة");
    copy.addEventListener("click",function(){copyText(INVITE_TEXT,"نُسخ نص الدعوة، الصقه أين تشاء");});
    host.appendChild(copy);
    var img=el("button","rp-checkin","🖼️ بطاقة دعوة كصورة");
    img.addEventListener("click",function(){
      shareCanvas(drawCard("رفيق المؤمن",
        "أذكار ومصحف ومواقيت صلاة وأذان وقبلة وأحاديث",
        "بلا إعلانات وبلا حسابات، لوجه الله","emerald"),
        "rafiq-invite.png",INVITE_TEXT);
    });
    host.appendChild(img);
    var prefs=load("azkar_notif_prefs_v1",{invite:false});
    host.appendChild(switchRow("تذكير مشاركة اختياري",
      "تذكير لطيف مرة أسبوعيًا كحد أقصى، وتقدر تقفله أي وقت",
      !!prefs.invite,function(on){
        prefs.invite=on;save("azkar_notif_prefs_v1",prefs);
        toast(on?"فعّلت تذكير المشاركة الأسبوعي":"أوقفت تذكير المشاركة");
      }));
  }
  function maybeInviteReminder(){
    var prefs=load("azkar_notif_prefs_v1",{invite:false});
    if(!prefs.invite)return;
    var last=Number(load("azkar_invite_reminded_at",0))||0;
    if(Date.now()-last<7*86400000)return;
    save("azkar_invite_reminded_at",Date.now());
    toast("📤 شارك رفيق المؤمن مع من تحب، فالدال على الخير كفاعله");
  }

  /* ---------- دليل المستخدم الجديد ---------- */
  function renderGuide(){
    var host=$("guideBox");if(!host||host.children.length)return;
    host.innerHTML="";
    host.appendChild(el("h2",null,"🧭 دليل المستخدم الجديد"));
    var steps=[
      ["🏠","الرئيسية","مواقيت يومك وذكر اليوم.",
        function(){if(typeof Nav!=="undefined")Nav.home();}],
      ["📿","الأذكار","دوس الدايرة مع كل ذكر، والسحب ينقلك للتالي.",
        function(){openCategory("morning");}],
      ["🕌","الصلاة والأذان","المواقيت والأذان والقبلة وأقرب مسجد.",
        function(){if(window.AzkarApp)AzkarApp.show("prayer");}],
      ["🧭","القبلة","اتجاه الكعبة من مكانك.",
        function(){if(typeof openQibla==="function")openQibla();}],
      ["📖","المصحف","القراءة والاستماع والتفسير وخطة الختمة.",
        function(){if(window.AzkarApp)AzkarApp.show("quran");}],
      ["📚","الأحاديث","ابحث برقم الحديث أو كلمة منه.",
        function(){if(window.AzkarApp)AzkarApp.show("hadith");}],
      ["🎯","مهام اليوم وشجرة الحسنات","مهام يومية ونقاط وميداليات.",
        function(){go("tasksBox");}],
      ["🖼️","المعرض الإسلامي","بطاقات للتنزيل والمشاركة.",
        function(){go("galleryBox");}],
      ["👤","أنت والإعدادات","بياناتك وإعداداتك.",
        function(){if(window.AzkarApp)AzkarApp.show("you");}],
      ["⬇️","دون اتصال","حمّل النصوص مرة، وبعدها تعمل دون نت.",
        function(){go("featOffline");}]
    ];
    steps.forEach(function(s){
      var step=el("div","rp2-step");
      step.appendChild(el("span","rp2-step-icon",s[0]));
      var tx=el("div");
      tx.appendChild(el("h3",null,s[1]));
      tx.appendChild(el("p","muted small",s[2]));
      var b=el("button","rp2-chip","افتحها");b.type="button";
      b.setAttribute("aria-label","افتح "+s[1]);
      b.addEventListener("click",s[3]);
      tx.appendChild(b);
      step.appendChild(tx);
      host.appendChild(step);
    });
  }

  /* ---------- حول التطبيق والحقوق وسياسة الخصوصية ---------- */
  function renderAbout(){
    var host=$("aboutBox");if(!host||host.children.length)return;
    host.innerHTML="";
    function section(title,icon,items){
      host.appendChild(el("h3",null,title));
      items.forEach(function(t){
        var r=el("div","rp2-row");
        r.appendChild(el("span",null,icon));
        r.appendChild(el("span","rp2-row-text",t));
        host.appendChild(r);
      });
    }
    function contactLink(href,text,blank){
      var a=el("a","rp-checkin",text);
      a.href=href;a.style.textDecoration="none";a.style.textAlign="center";
      if(blank){a.target="_blank";a.rel="noopener noreferrer";}
      host.appendChild(a);
    }
    host.appendChild(el("h2",null,"ℹ️ حول رفيق المؤمن والحقوق والخصوصية"));
    var card=el("div","rp-shahada-card");
    card.appendChild(el("p","rp-shahada-text","رفيق المؤمن"));
    card.appendChild(el("p","muted","من تطوير وإنشاء وكتابة Karim Rageh (كريم راجح)"));
    card.appendChild(el("p","muted","© 2026 Karim Rageh — جميع الحقوق محفوظة"));
    host.appendChild(card);
    section("صاحب التطبيق والتواصل","👤",[
     "صاحب التطبيق ومطوّره: Karim Rageh (كريم راجح).",
     "البريد الإلكتروني: kareemrageh345@gmail.com",
     "الهاتف / واتساب: ‎+971 50 755 7140",
     "سنة الإنشاء: 2026."]);
    contactLink("mailto:kareemrageh345@gmail.com","✉️ راسل صاحب التطبيق بالبريد",false);
    contactLink("https://wa.me/971507557140","💬 تواصل مع صاحب التطبيق واتساب",true);
    section("الحقوق والترخيص","⚖️",[
     "© 2026 Karim Rageh (كريم راجح). جميع الحقوق محفوظة في كود التطبيق وتصميمه وترتيبه واسمه «رفيق المؤمن» وأيقونته.",
     "النصوص الدينية ليست ملكًا لأحد؛ الحقوق على التطبيق نفسه فقط.",
     "الاستخدام الشخصي للعبادة مجانًا، ومشاركة الرابط مرحّب بها.",
     "ممنوع إعادة نشر التطبيق أو بيعه أو نسخ كوده أو تصميمه أو نسبة العمل لغير صاحبه، دون إذن كتابي مسبق من Karim Rageh."]);
    section("سياسة الخصوصية — آخر تحديث: 21 ديسمبر 2026","🔒",[
     "لا إعلانات، لا تتبع، لا حسابات، لا تسجيل دخول، لا كلمات مرور، ولا جمع لبياناتك ولا بيع لها.",
     "بياناتك على جهازك فقط، وتقدر تمسحها من «بدء من جديد».",
     "الموقع بإذنك فقط، للمواقيت والقبلة وأقرب مسجد."]);

    var guide=el("button","rp-checkin","🧭 افتح دليل المستخدم الجديد");
    guide.addEventListener("click",function(){go("guideBox");});
    host.appendChild(guide);
    var invite=el("button","rp-checkin","📤 ادعُ غيرك وشارك التطبيق");
    invite.addEventListener("click",function(){go("inviteBox");});
    host.appendChild(invite);
  }

  /* ---------- الربط بالتنقل والتهيئة ---------- */
  var RENDERERS={
    "feat:galleryBox":renderGallery,"feat:tasksBox":renderTasks,
    "feat:hadithSettingsBox":renderHadithSettings,
    "feat:readerThemesBox":renderReaderThemes,
    "feat:profilePlusBox":renderProfilePlus,
    "feat:adhanGuideBox":renderAdhanGuide,
    "feat:sadaqahBox":renderSadaqah,"feat:inviteBox":renderInvite,
    "feat:guideBox":renderGuide,"feat:aboutBox":renderAbout
  };
  var HEAVY_PANELS=["feat:featNames","feat:featDuas","feat:featHijriCal",
                    "feat:featStories","feat:featSearchAll"];
  function init(){
    applyHadithPrefs();
    applyReaderTheme();
    applyCover();
    renderHomeCards();
    document.querySelectorAll("[data-rp-go]").forEach(function(btn){
      btn.addEventListener("click",function(){go(btn.getAttribute("data-rp-go"));});
    });
    var prevHooks=window.PageHooks;
    window.PageHooks={apply:function(screen,mode){
      if(prevHooks&&prevHooks.apply)prevHooks.apply(screen,mode);
      if(!screen)return;
      if((HEAVY_PANELS.indexOf(screen.key)!==-1||screen.key==="features")&&
         window.AzkarFeatures&&AzkarFeatures.ensureHeavy)
        AzkarFeatures.ensureHeavy(screen.key);
      if(screen.view==="quran"&&window.Quran&&Quran.ensureList)Quran.ensureList();
      if(screen.key==="home")renderHomeCards();
      if(screen.view==="you")applyCover();
      var render=RENDERERS[screen.key];
      if(render)render();
    }};
    if(window.AzkarSplash&&AzkarSplash.whenDone)
      AzkarSplash.whenDone(function(){setTimeout(maybeInviteReminder,1200);});
  }
  if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);
  else init();
  return {init:init,renderHomeCards:renderHomeCards,renderGallery:renderGallery,
          renderTasks:renderTasks,renderGuide:renderGuide,renderAbout:renderAbout,
          applyReaderTheme:applyReaderTheme,applyHadithPrefs:applyHadithPrefs};
})();
