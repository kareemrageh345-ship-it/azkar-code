
/* ===== المميزات الإضافية: أسماء الله، زكاة، رمضان، متتبع، بحث قرآني، أدعية، مساجد، تقويم، قصص، تنبيهات ذكية ===== */
window.AzkarFeatures = (function(){
  "use strict";
  function $(id){ return document.getElementById(id); }
  function load(k,d){ try{ var v=JSON.parse(localStorage.getItem(k)); return v==null?d:v; }catch(e){ return d; } }
  function save(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
  function esc(s){ return String(s==null?"":s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }
  function todayKey(d){ d=d||new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }

  /* ---------- أسماء الله الحسنى 99 ---------- */
  var NAMES = [
  ["الرحمن","واسع الرحمة بكل خلقه"],["الرحيم","المنعم برحمته على عباده المؤمنين"],["الملك","المتصرف في ملكه كيف يشاء"],["القدوس","المنزه عن كل نقص"],["السلام","السالم من العيوب، المسلم عباده"],
  ["المؤمن","المصدق رسله، المؤمن عباده من الخوف"],["المهيمن","الرقيب الحافظ على كل شيء"],["العزيز","الغالب الذي لا يُقهر"],["الجبار","العالي القاهر، الجابر للكسير"],["المتكبر","المتعالي عن صفات الخلق"],
  ["الخالق","المبدع للخلق من العدم"],["البارئ","المنشئ للخلق بلا مثال سابق"],["المصور","المصور خلقه كيف يشاء"],["الغفار","كثير المغفرة لعباده"],["القهار","الغالب لكل شيء"],
  ["الوهاب","كثير العطاء بلا عوض"],["الرزاق","المتكفل بأرزاق العباد"],["الفتاح","الحاكم بين عباده، فاتح أبواب الرزق"],["العليم","المحيط علمه بكل شيء"],["القابض","يقبض الرزق والأرواح بحكمته"],
  ["الباسط","يبسط الرزق لمن يشاء"],["الخافض","يخفض الجبارين والمتكبرين"],["الرافع","يرفع أولياءه بالطاعات"],["المعز","يُعز من يشاء بطاعته"],["المذل","يُذل من يشاء بعدله"],
  ["السميع","الذي يسمع كل شيء"],["البصير","الذي يرى كل شيء"],["الحكم","العدل في حكمه وقضائه"],["العدل","المنزه عن الظلم في أحكامه"],["اللطيف","الرفيق بعباده، الخبير بدقائق الأمور"],
  ["الخبير","العالم ببواطن الأمور"],["الحليم","لا يعجل بالعقوبة على العصاة"],["العظيم","ذو العظمة والجلال"],["الغفور","يغفر الذنوب ويستر العيوب"],["الشكور","يجازي على العمل القليل بالثواب الكثير"],
  ["العلي","المتعالي فوق خلقه"],["الكبير","الأكبر من كل شيء"],["الحفيظ","الحافظ لكل شيء من الزوال"],["المقيت","الموصل لكل مخلوق رزقه"],["الحسيب","الكافي عباده، المحاسب لهم"],
  ["الجليل","الموصوف بصفات الجلال"],["الكريم","كثير الخير والعطاء"],["الرقيب","المطلع على كل شيء"],["المجيب","يجيب دعاء من دعاه"],["الواسع","واسع العلم والرزق والمغفرة"],
  ["الحكيم","المحكم لخلقه وأمره"],["الودود","المحب لعباده الصالحين"],["المجيد","واسع الكرم والشرف"],["الباعث","يبعث الخلق يوم القيامة"],["الشهيد","الحاضر الذي لا يغيب عنه شيء"],
  ["الحق","الثابت الذي لا يزول"],["الوكيل","المتكفل بأمور عباده"],["القوي","كامل القدرة"],["المتين","شديد القوة لا يضعف"],["الولي","الناصر لعباده المؤمنين"],
  ["الحميد","المستحق للحمد والثناء"],["المحصي","أحصى كل شيء عددًا"],["المبدئ","بدأ الخلق واخترعه"],["المعيد","يعيد الخلق بعد الموت"],["المحيي","يهب الحياة لمن يشاء"],
  ["المميت","يقدر الموت على خلقه"],["الحي","الدائم الحياة الكاملة"],["القيوم","القائم بنفسه، المقيم لغيره"],["الواجد","الغني الذي لا يفتقر"],["الماجد","واسع المجد والكرم"],
  ["الواحد","المتفرد بالألوهية والربوبية"],["الأحد","المنفرد بالكمال لا شريك له"],["الصمد","المقصود في الحوائج"],["القادر","كامل القدرة على كل شيء"],["المقتدر","التام القدرة لا يمتنع عليه شيء"],["المقدم","يقدم من يشاء بفضله"],
  ["المؤخر","يؤخر من يشاء بعدله"],["الأول","الذي ليس قبله شيء"],["الآخر","الذي ليس بعده شيء"],["الظاهر","الذي ليس فوقه شيء"],["الباطن","الذي ليس دونه شيء"],
  ["الوالي","المالك للأشياء المتصرف فيها"],["المتعالي","المنزه عن صفات المخلوقين"],["البر","اللطيف بعباده المحسن إليهم"],["التواب","يقبل توبة عباده مرة بعد مرة"],["المنتقم","ينتقم ممن عصاه بعدله"],
  ["العفو","يمحو السيئات ويتجاوز عنها"],["الرؤوف","شديد الرحمة والرأفة"],["مالك الملك","يؤتي الملك من يشاء وينزعه ممن يشاء"],["ذو الجلال والإكرام","المستحق للتعظيم والإكرام"],["المقسط","العدل في حكمه"],
  ["الجامع","يجمع الخلائق ليوم الحساب"],["الغني","المستغني عن كل ما سواه"],["المغني","يغني من يشاء من عباده"],["المانع","يمنع العطاء عمن يشاء بحكمته"],["الضار","يقدر الضر على من يشاء بعدله"],
  ["النافع","يقدر النفع لمن يشاء بفضله"],["النور","نور السماوات والأرض وهادي أهلها"],["الهادي","يهدي من يشاء إلى الحق"],["البديع","المبدع للخلق على غير مثال"],["الباقي","الدائم الذي لا يفنى"],
  ["الوارث","الباقي بعد فناء خلقه"],["الرشيد","المرشد لخلقه إلى مصالحهم"],["الصبور","لا يعجل بالعقوبة على العصاة"]];
  var nameCounts = load("azkar_names_counts", {});
  var currentName = Math.max(0, Math.min(98, Math.floor(Number(load("azkar_name_current", 0))) || 0));
  function renderNames(filter){
    var grid = $("namesGrid"); if (!grid) return;
    grid.innerHTML = "";
    function normName(t){
      return String(t||"").replace(/[ً-ٰٟـ]/g,"").replace(/[إأآٱ]/g,"ا")
        .replace(/ى/g,"ي").replace(/ة/g,"ه").trim();
    }
    var q = normName(filter);
    NAMES.forEach(function(n,i){
      if (q && normName(n[0]).indexOf(q)===-1 && normName(n[1]).indexOf(q)===-1) return;
      var b = document.createElement("button");
      b.type="button"; b.className="feat-item"+(i===currentName?" active":"");
      var t=document.createElement("b"); t.textContent=(i+1)+". "+n[0];
      var m=document.createElement("small"); m.textContent=n[1]+(nameCounts[i]?" · عُدّ "+nameCounts[i]:"");
      b.appendChild(t); b.appendChild(m);
      b.addEventListener("click",function(){ currentName=i; save("azkar_name_current",i); renderNameCurrent(); renderNames($("nameSearch").value); });
      grid.appendChild(b);
    });
    if (!grid.children.length) grid.innerHTML = '<p class="fav-empty">لا نتائج مطابقة.</p>';
  }
  function renderNameCurrent(){
    var n = NAMES[currentName] || NAMES[0];
    $("nameTitle").textContent = n[0];
    $("nameMeaning").textContent = n[1];
    $("nameCount").textContent = nameCounts[currentName]||0;
  }
  function initNames(){
    if (!$("namesGrid")) return;
    renderNameCurrent(); renderNames("");
    var nameSearchRaf = 0;
    $("nameSearch").addEventListener("input",function(){
      var v = this.value;
      if (nameSearchRaf) return;
      nameSearchRaf = requestAnimationFrame(function(){
        nameSearchRaf = 0; renderNames(v);
      });
    });
    /* العدّ بلحظة اللمس مثل المسبحة، والحفظ مجمّع ومؤجل */
    press($("nameTap"), function(){
      nameCounts[currentName]=(nameCounts[currentName]||0)+1;
      save("azkar_names_counts",nameCounts);
      setTextIfChanged($("nameCount"), String(nameCounts[currentName]));
      buzz(12);
    });
    $("nameReset").addEventListener("click",function(){
      nameCounts[currentName]=0; save("azkar_names_counts",nameCounts);
      renderNameCurrent(); renderNames($("nameSearch").value);
    });
    $("nameShare").addEventListener("click",function(){
      var n=NAMES[currentName];
      window.open("https://wa.me/?text="+encodeURIComponent(n[0]+": "+n[1]),"_blank", "noopener,noreferrer");
    });
  }

  /* ---------- حاسبة الزكاة ---------- */
  function num(id){
    var raw=String(($(id)||{}).value||"")
      .replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);})
      .replace(/[۰-۹]/g,function(d){return "۰۱۲۳۴۵۶۷۸۹".indexOf(d);})
      .replace(/[٬,\s]/g,"").replace("٫",".");
    var v=parseFloat(raw); return isFinite(v)&&v>0?v:0;
  }
  function fmt(n){ return n.toLocaleString("ar-EG",{maximumFractionDigits:2}); }
  function rawNum(id){
    var raw=String(($(id)||{}).value||"")
      .replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);})
      .replace(/[۰-۹]/g,function(d){return "۰۱۲۳۴۵۶۷۸۹".indexOf(d);})
      .replace(/[٬,\s]/g,"").replace("٫",".");
    var v=parseFloat(raw); return isFinite(v)?v:0;
  }
  function initZakat(){
    var fitrBtn=$("fitrCalc");
    if(fitrBtn) fitrBtn.addEventListener("click",function(){
      var box=$("fitrResult"); box.hidden=false;
      var ids=["fitrPersons","fitrPrice","fidyaDays","fidyaPrice"];
      if(ids.some(function(id){return rawNum(id)<0;})){
        box.innerHTML="⚠️ توجد قيمة سالبة؛ صحّح الأرقام أولًا، فلا تُحسب الزكاة بقيم سالبة.";
        return;
      }
      var persons=Math.floor(num("fitrPersons")), fitr=persons*num("fitrPrice");
      if(!isFinite(fitr)||!isFinite(Math.floor(num("fidyaDays"))*num("fidyaPrice"))){ box.innerHTML="الأرقام كبيرة جدًا؛ راجع القيم المدخلة."; return; }
      var days=Math.floor(num("fidyaDays")), fidya=days*num("fidyaPrice");
      if(!persons && !days){ box.innerHTML="أدخل عدد الأشخاص أو أيام الفدية أولًا."; return; }
      box.innerHTML=(persons?"زكاة الفطر عن <b>"+persons+"</b> شخصًا = <b>"+fmt(fitr)+"</b> (صاع طعام عن كل شخص، وتُخرج طعامًا أو قيمته حسب فتوى بلدك).":"")+
        (persons&&days?"<br>":"")+
        (days?"الفدية عن <b>"+days+"</b> يومًا = <b>"+fmt(fidya)+"</b> (إطعام مسكين عن كل يوم).":"");
    });
    var btn=$("zkCalc"); if(!btn) return;
    btn.addEventListener("click",function(){
      var zkIds=["zkCash","zkGoldG","zkGoldPrice","zkSilver","zkTrade","zkDebts"];
      if(zkIds.some(function(id){return rawNum(id)<0;})){
        var warnBox=$("zkResult"); warnBox.hidden=false;
        warnBox.innerHTML="⚠️ توجد قيمة سالبة في أحد الحقول؛ صحّحها أولًا. الديون تُدخل موجبة وتُخصم تلقائيًا.";
        return;
      }
      var goldValue=num("zkGoldG")*num("zkGoldPrice");
      var total=num("zkCash")+goldValue+num("zkSilver")+num("zkTrade")-num("zkDebts");
      var nisab=85*num("zkGoldPrice");
      var box=$("zkResult"); box.hidden=false;
      if(!isFinite(total)||!isFinite(nisab)){ box.innerHTML="الأرقام كبيرة جدًا؛ راجع القيم المدخلة."; return; }
      if (!num("zkGoldPrice")){
        box.innerHTML="أدخل سعر جرام الذهب اليوم لحساب النصاب (85 جرامًا) بدقة.";
        return;
      }
      if (total<nisab){
        box.innerHTML="مجموع مالك الزكوي <b>"+fmt(Math.max(total,0))+"</b> دون النصاب (<b>"+fmt(nisab)+"</b>)، فلا زكاة واجبة فيه الآن، والصدقة بابها مفتوح.";
      } else {
        box.innerHTML="مجموع مالك الزكوي <b>"+fmt(total)+"</b> بلغ النصاب (<b>"+fmt(nisab)+"</b>).<br>زكاتك الواجبة 2.5% = <b>"+fmt(total*0.025)+"</b>";
      }
    });
  }

  /* ---------- رمضان: عدّاد إفطار/سحور + إمساكية ---------- */
  function prayerRows(){ return (typeof window.PrayerSchedule==="function") ? window.PrayerSchedule() : []; }
  function fmtDur(ms){
    if (ms<0) ms=0;
    var s=Math.floor(ms/1000), h=Math.floor(s/3600), m=Math.floor((s%3600)/60), sec=s%60;
    function p(n){ return String(n).padStart(2,"0"); }
    return p(h)+":"+p(m)+":"+p(sec);
  }
  function tickRamadan(){
    var el=$("iftarCountdown"); if(!el) return;
    var panel=$("featRamadan");
    var view=panel&&panel.closest?panel.closest(".view"):null;
    if(!view||!view.classList.contains("show")||panel.classList.contains("page-hidden")) return;
    var setText=function(t){ if(el.textContent!==t) el.textContent=t; };
    var rows=prayerRows(), now=Date.now();
    var maghrib=rows.filter(function(r){return r.key==="Maghrib";})[0];
    var fajr=rows.filter(function(r){return r.key==="Fajr";})[0];
    if (!maghrib){ setText("حدّد موقعك أو أدخل مدينتك ليظهر عدّاد الإفطار والسحور لمواقيت مكانك بالضبط."); return; }
    if (now<maghrib.epoch) setText("متبقي على الإفطار (المغرب "+maghrib.time+"): "+fmtDur(maghrib.epoch-now));
    else if (fajr && now<fajr.epoch) setText("متبقي على السحور/الفجر ("+fajr.time+"): "+fmtDur(fajr.epoch-now));
    else if (fajr) setText("متبقي على سحور/فجر الغد ("+fajr.time+" تقريبًا): "+fmtDur(fajr.epoch+86400000-now));
    else setText("انتهى يومك؛ تقبل الله صيامك وقيامك.");
  }
  function placeTodayForFeatures(){
    var now=new Date(), tz=null;
    try{
      var info=(typeof window.PrayerInfo==="function")?window.PrayerInfo():null;
      tz=info&&info.place?info.timezone:null;
    }catch(e){}
    if(!tz) return now;
    try{
      var parts=new Intl.DateTimeFormat("en-CA",{timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit"}).formatToParts(now);
      var map={}; parts.forEach(function(part){map[part.type]=Number(part.value);});
      if(map.year&&map.month&&map.day) return new Date(map.year,map.month-1,map.day,12);
    }catch(e){}
    return now;
  }
  function hijriYearMonth(){
    try{
      var parts=new Intl.DateTimeFormat("en-u-ca-islamic-umalqura",{year:"numeric",month:"numeric"}).formatToParts(placeTodayForFeatures());
      var y=0,m=0; parts.forEach(function(p){ if(p.type==="year")y=parseInt(p.value,10); if(p.type==="month")m=parseInt(p.value,10); });
      return {year:y,month:m};
    }catch(e){ return {year:1447,month:1}; }
  }
  function initRamadan(){
    tickRamadan(); setInterval(tickRamadan,1000);
    var btn=$("imsakiyaBtn"); if(!btn) return;
    var imsakSeq = 0;
    var lastImsakPlaceKey = null;
    function imsakPlaceKey(){
      var info=(typeof window.PrayerInfo==="function")?window.PrayerInfo():null;
      var place=info&&info.place;
      if(!place) return "";
      var coords=(isFinite(Number(place.lat))&&isFinite(Number(place.lon)))?
        Number(place.lat).toFixed(3)+","+Number(place.lon).toFixed(3):"";
      return [place.type||"",coords,place.city||"",place.countryCode||place.country||"",
        info.timezone||"",info.method||"",info.school||0].join("|");
    }
    lastImsakPlaceKey = imsakPlaceKey();
    window.addEventListener("azkar:location-updated",function(){
      tickRamadan();
      var key=imsakPlaceKey();
      if(key===lastImsakPlaceKey) return;
      lastImsakPlaceKey=key;
      imsakSeq++;
      var box=$("imsakiyaBox"), st=$("ramadanStatus");
      if(box&&box.children.length) box.innerHTML="";
      if(st) st.textContent=key?
        "تغيّر المكان المحفوظ؛ اضغط زر الإمساكية لجلبها لمكانك الحالي.":
        "لا يوجد مكان محفوظ، فلن تظهر إمساكية عشوائية. حدّد موقعك أو أدخل مدينتك أولًا.";
    });
    function renderImsakiya(days,year,info){
      var box=$("imsakiyaBox");
      box.innerHTML="";
      var head=document.createElement("p"); head.className="sub";
      head.textContent="إمساكية رمضان "+year+" هـ"+(info&&info.label?" — "+info.label:"")+" — الإمساك والفجر والمغرب والعشاء:";
      box.appendChild(head);
      days.forEach(function(d){
        var t=d.timings||{};
        var card=document.createElement("div"); card.className="story-card";
        function clean(x,key){
          var t2=String(x||"").replace(/\s*\(.*\)/,"").trim();
          var adj=(info&&info.adjust&&key)?(info.adjust[key]||0):0;
          var m=t2.match(/^(\d{1,2}):(\d{2})/);
          if(!m||!adj)return t2;
          var mins=((Number(m[1])*60+Number(m[2])+adj)%1440+1440)%1440;
          return String(Math.floor(mins/60)).padStart(2,"0")+":"+String(mins%60).padStart(2,"0");
        }
        card.innerHTML="<h4></h4><p></p>";
        card.querySelector("h4").textContent=(d.hijriDay||"")+" رمضان — "+(d.readable||"");
        card.querySelector("p").textContent="الإمساك "+clean(t.Imsak||t.Fajr,"Fajr")+" · الفجر "+clean(t.Fajr,"Fajr")+" · المغرب/الإفطار "+clean(t.Maghrib,"Maghrib")+" · العشاء "+clean(t.Isha,"Isha");
        box.appendChild(card);
      });
    }
    function localImsakiya(year,info){
      var place=info&&info.place;
      var lat=place&&Number(place.lat), lon=place&&Number(place.lon);
      if(!isFinite(lat)||!isFinite(lon)||typeof window.PrayerLocalCalc!=="function") return null;
      var dc=window.DateConverter&&DateConverter._test;
      if(!dc||!dc.hijriToGreg||!dc.monthLength) return null;
      var first=dc.hijriToGreg(year,9,1), len=dc.monthLength(year,9);
      if(!first||!len) return null;
      var days=[], p=first.split("-").map(Number);
      for(var i=0;i<len;i++){
        var date=new Date(Date.UTC(p[0],p[1]-1,p[2]+i));
        var iso=date.getUTCFullYear()+"-"+String(date.getUTCMonth()+1).padStart(2,"0")+"-"+String(date.getUTCDate()).padStart(2,"0");
        var timings=window.PrayerLocalCalc(iso,lat,lon,(info&&info.method)||3,
          (info&&info.school)||0,info&&info.timezone);
        if(!timings) return null;
        timings.Imsak=timings.Fajr;
        var readable="";
        try{ readable=date.toLocaleDateString("ar-EG",{day:"numeric",month:"long",year:"numeric",timeZone:"UTC"}); }catch(e){ readable=iso; }
        days.push({hijriDay:i+1,readable:readable,timings:timings});
      }
      return days;
    }
    btn.addEventListener("click",function(){
      var seq = ++imsakSeq;
      var box=$("imsakiyaBox"), st=$("ramadanStatus");
      var hm=hijriYearMonth();
      var year = hm.month>9 ? hm.year+1 : hm.year;
      var info=(typeof window.PrayerInfo==="function")?window.PrayerInfo():null;
      var place=info&&info.place, method=(info&&info.method)||3, school=(info&&info.school)||0;
      if(!place){
        box.innerHTML="";
        st.textContent="حدّد موقعك أو أدخل مدينتك أولًا؛ لن نعرض إمساكية مدينة عشوائية.";
        return;
      }
      var hasCoords=isFinite(Number(place.lat))&&isFinite(Number(place.lon))&&
        !(Math.abs(Number(place.lat)-8.8888888)<0.000001&&Math.abs(Number(place.lon)-7.7777777)<0.000001);
      var cacheKey="azkar_ramadan_imsakiya_"+year+"_"+method+"s"+school+"_"+
        (hasCoords?Number(place.lat).toFixed(2)+","+Number(place.lon).toFixed(2):
          String(place.city||"").toLowerCase()+","+String(place.country||"").toLowerCase());
      if(!navigator.onLine){
        var local=localImsakiya(year,info);
        if(local){
          renderImsakiya(local,year,info);
          st.textContent="إمساكية رمضان "+year+" هـ لـ"+(info.label||"مكانك المحفوظ")+" — قد تختلف بيوم عن الرؤية.";
          return;
        }
        try{
          var cached=JSON.parse(localStorage.getItem(cacheKey)||"null");
          if(cached&&cached.days&&cached.days.length){
            renderImsakiya(cached.days,year,info);
            st.textContent="إمساكية رمضان "+year+" هـ لـ"+(info.label||"مكانك المحفوظ");
            return;
          }
        }catch(e){}
        box.innerHTML="";
        st.textContent="أنت دون اتصال الآن.";
        return;
      }
      var url, where="";
      if (hasCoords){
        url="https://api.aladhan.com/v1/hijriCalendar/"+year+"/9?latitude="+place.lat+"&longitude="+place.lon+"&method="+method+"&school="+school;
        where="لـ"+(info.label||"مكانك المحفوظ")+" وطريقة حسابك";
      } else {
        url="https://api.aladhan.com/v1/hijriCalendarByCity/"+year+"/9?city="+encodeURIComponent(place.city)+"&country="+encodeURIComponent(place.country||"")+"&method="+method+"&school="+school;
        where="لـ"+(info.label||place.city)+" وطريقة حسابك";
      }
      st.textContent="جارٍ جلب إمساكية رمضان "+year+" هـ "+where+"…";
      var ctrl=("AbortController" in window)?new AbortController():null;
      var timer=ctrl?setTimeout(function(){ctrl.abort();},20000):null;
      fetch(url,ctrl?{signal:ctrl.signal}:undefined).then(function(r){ if(timer)clearTimeout(timer); if(!r.ok)throw new Error("http"); return r.json(); }).then(function(j){
        if(seq!==imsakSeq) return;
        var days=(j.data||[]).map(function(d){
          var hd=(d.date&&d.date.hijri)||{};
          return {hijriDay:hd.day||"",readable:(d.date&&d.date.readable)||"",timings:d.timings||{}};
        });
        if(!days.length) throw new Error("empty");
        try{ localStorage.setItem(cacheKey,JSON.stringify({days:days,savedAt:Date.now()})); }catch(e){}
        renderImsakiya(days,year,info);
        st.textContent="إمساكية رمضان "+year+" هـ لـ"+(info.label||"مكانك")+" — قد تختلف بيوم عن الرؤية.";
      }).catch(function(){
        if(seq!==imsakSeq) return;
        var local=localImsakiya(year,info);
        if(local){
          renderImsakiya(local,year,info);
          st.textContent="إمساكية رمضان "+year+" هـ لـ"+(info.label||"مكانك المحفوظ");
          return;
        }
        st.textContent="تعذر جلب الإمساكية الآن. تحقق من الاتصال وحاول مرة أخرى.";
      });
    });
  }

  /* ---------- متتبع الصلوات ---------- */
  var PRAYERS=[["Fajr","الفجر"],["Dhuhr","الظهر"],["Asr","العصر"],["Maghrib","المغرب"],["Isha","العشاء"]];
  function trackerData(){ return load("azkar_prayer_tracker",{}); }
  function renderTracker(){
    var row=$("trackerRow"); if(!row) return;
    var data=trackerData(), today=data[todayKey()]||{};
    row.innerHTML="";
    PRAYERS.forEach(function(p){
      var b=document.createElement("button");
      b.type="button"; b.className="track-btn";
      b.setAttribute("aria-pressed",today[p[0]]?"true":"false");
      b.textContent=(today[p[0]]?"✅ ":"")+p[1];
      b.addEventListener("click",function(){
        var d=trackerData(), k=todayKey();
        d[k]=d[k]||{}; d[k][p[0]]=!d[k][p[0]];
        save("azkar_prayer_tracker",d); renderTracker();
      });
      row.appendChild(b);
    });
    function stats(days){
      var done=0,total=days*5;
      for(var i=0;i<days;i++){
        var d=new Date(); d.setDate(d.getDate()-i);
        var day=data[todayKey(d)]||{};
        PRAYERS.forEach(function(p){ if(day[p[0]])done++; });
      }
      return {done:done,total:total,pct:total?Math.round(done/total*100):0};
    }
    var streak=0;
    for(var i=0;i<365;i++){
      var d=new Date(); d.setDate(d.getDate()-i);
      var day=data[todayKey(d)]||{};
      var all=PRAYERS.every(function(p){return day[p[0]];});
      if (all) streak++;
      else if (i===0) continue;
      else break;
    }
    var w=stats(7), mo=stats(30);
    $("trackerStats").innerHTML="اليوم: <b>"+PRAYERS.filter(function(p){return today[p[0]];}).length+" / 5</b>"+
      "<br>آخر 7 أيام: <b>"+w.pct+"%</b> ("+w.done+"/"+w.total+")"+
      "<br>آخر 30 يومًا: <b>"+mo.pct+"%</b> ("+mo.done+"/"+mo.total+")"+
      "<br>سلسلة أيام كاملة: <b>"+streak+"</b> يوم";
  }

  /* ---------- بحث القرآن والعلامات ---------- */
  function bookmarks(){ return load("azkar_quran_bookmarks",[]); }
  function renderBookmarks(){
    var box=$("qBookmarks"); if(!box) return;
    var list=bookmarks();
    box.innerHTML="";
    if(!list.length){ box.innerHTML='<p class="fav-empty">لا علامات بعد. ابحث عن آية واحفظها هنا.</p>'; return; }
    list.slice().reverse().forEach(function(bm){
      var card=document.createElement("div"); card.className="story-card";
      var h=document.createElement("h4"); h.textContent="سورة "+bm.surahName+" — آية "+bm.ayah;
      var p=document.createElement("p"); p.className="hadith-text"; p.textContent=bm.text;
      var row=document.createElement("div"); row.className="btn-row";
      var open=document.createElement("button"); open.type="button"; open.className="btn primary"; open.textContent="فتح الآية في المصحف";
      open.addEventListener("click",function(){
        if (typeof showView==="function") showView("quran");
        if (window.Quran && Quran.openSurah) Quran.openSurah(bm.surah,bm.ayah);
      });
      var del=document.createElement("button"); del.type="button"; del.className="btn"; del.textContent="حذف العلامة";
      del.addEventListener("click",function(){
        save("azkar_quran_bookmarks",bookmarks().filter(function(x){return !(x.surah===bm.surah&&x.ayah===bm.ayah);}));
        renderBookmarks();
      });
      row.appendChild(open); row.appendChild(del);
      card.appendChild(h); card.appendChild(p); card.appendChild(row);
      box.appendChild(card);
    });
  }
  function initQSearch(){
    renderBookmarks();
    var btn=$("qSearchBtn"); if(!btn) return;
    var matches=[], shown=0;
    function renderPage(){
      var st=$("qSearchStatus"), box=$("qSearchResults");
      var oldMore=$("qSearchMore"); if(oldMore) oldMore.remove();
      var end=Math.min(shown+30,matches.length);
      for(var i=shown;i<end;i++){
        (function(m){
          var card=document.createElement("div"); card.className="story-card";
          var h=document.createElement("h4");
          h.textContent="سورة "+(m.surah&&m.surah.name||"")+" — آية "+m.numberInSurah;
          var p=document.createElement("p"); p.className="hadith-text";
          p.textContent=String(m.text||"").replace(/^﻿/,"");
          var row=document.createElement("div"); row.className="btn-row";
          var open=document.createElement("button"); open.type="button"; open.className="btn primary"; open.textContent="فتح في المصحف";
          open.addEventListener("click",function(){
            if (typeof showView==="function") showView("quran");
            if (window.Quran && Quran.openSurah) Quran.openSurah(m.surah.number,m.numberInSurah);
          });
          var saveBtn=document.createElement("button"); saveBtn.type="button"; saveBtn.className="btn"; saveBtn.textContent="🔖 حفظ علامة";
          saveBtn.addEventListener("click",function(){
            var list=bookmarks();
            if(!list.some(function(x){return x.surah===m.surah.number&&x.ayah===m.numberInSurah;})){
              list.push({surah:m.surah.number,surahName:m.surah.name,ayah:m.numberInSurah,text:m.text});
              save("azkar_quran_bookmarks",list);
            }
            saveBtn.textContent="✅ محفوظة"; renderBookmarks();
          });
          row.appendChild(open); row.appendChild(saveBtn);
          card.appendChild(h); card.appendChild(p); card.appendChild(row);
          box.appendChild(card);
        })(matches[i]);
      }
      shown=end;
      st.textContent=matches.length?
        ("وجدنا "+matches.length+" نتيجة، معروض منها "+shown+" حتى الآن:"):
        "لا نتائج لهذه الكلمة.";
      if(shown<matches.length){
        var more=document.createElement("button");
        more.type="button"; more.className="btn primary"; more.id="qSearchMore";
        more.style.width="100%"; more.style.marginTop="12px";
        more.textContent="عرض المزيد ("+shown+" من "+matches.length+")";
        more.addEventListener("click",renderPage);
        box.appendChild(more);
      }
    }
    function qVariants(q){
      var out=[q];
      /* الهاء بدل التاء المربوطة والعكس، وهمزات مبسطة: جرّب الصيغ حتى تجد */
      var v1=q.replace(/ه(?=\s|$)/g,"ة"), v2=q.replace(/ة/g,"ه");
      var v3=q.replace(/[إأآ]/g,"ا");
      [v1,v2,v3].forEach(function(v){ if(v&&out.indexOf(v)===-1)out.push(v); });
      return out;
    }
    function qCacheKey(q){ return "azkar_qsearch_"+q.replace(/\s+/g," "); }
    function fetchSearch(q,edition){
      return fetch("https://api.alquran.cloud/v1/search/"+encodeURIComponent(q)+"/all/"+(edition||"quran-uthmani"))
        .then(function(r){ if(r.status===404)return []; if(!r.ok)throw new Error("http"); return r.json(); })
        .then(function(j){ return (j&&j.data&&j.data.matches)||[]; });
    }
    function search(){
      var q=$("qSearchInput").value.trim(), st=$("qSearchStatus"), box=$("qSearchResults");
      if(!q){ st.textContent="اكتب كلمة للبحث أولًا."; return; }
      st.textContent="جارٍ البحث في المصحف…"; box.innerHTML=""; matches=[]; shown=0;
      if(window.Quran && Quran.searchLocal){
        Quran.searchLocal(q).then(function(local){
          if(local.complete || !navigator.onLine){
            matches=local.matches; shown=0; box.innerHTML="";
            if(!local.searchedSurahs){
              st.textContent="أنت دون اتصال، ونص المصحف غير محمّل.";
              return;
            }
            renderPage();
            st.textContent=(local.complete?
              "بحث محلي في المصحف كله دون اتصال: ":
              "بحث محلي في "+local.searchedSurahs+" سورة محمّلة فقط؛ حمّل المصحف كاملًا لبحث شامل دون اتصال. ")+
              (matches.length?("وجدنا "+matches.length+" نتيجة، معروض منها "+shown+" حتى الآن:"):"لا نتائج لهذه الكلمة.");
            return;
          }
          searchOnline(q,st,box);
        }).catch(function(){
          if(navigator.onLine) searchOnline(q,st,box);
          else st.textContent="أنت دون اتصال الآن.";
        });
        return;
      }
      searchOnline(q,st,box);
    }
    function searchOnline(q,st,box){
      var variants=qVariants(q), chain=Promise.resolve([]);
      variants.forEach(function(v){
        chain=chain.then(function(found){
          if(found.length) return found;
          return fetchSearch(v,"quran-uthmani");
        });
      });
      /* كلمات بالتاء المربوطة كالصلاة والزكاة رسمها العثماني مختلف (الصلوة)،
         فنبحث في الرسم الإملائي احتياطيًا ونفتح النتيجة في المصحف العثماني */
      variants.forEach(function(v){
        chain=chain.then(function(found){
          if(found.length) return found;
          return fetchSearch(v,"quran-simple");
        });
      });
      chain.then(function(found){
        matches=found; shown=0; box.innerHTML="";
        try{
          if(matches.length&&matches.length<=200)
            localStorage.setItem(qCacheKey(q),JSON.stringify(matches));
        }catch(e){}
        renderPage();
      }).catch(function(){
        try{
          var cached=JSON.parse(localStorage.getItem(qCacheKey(q))||"null");
          if(cached&&cached.length){
            matches=cached; shown=0; box.innerHTML=""; renderPage();
            st.textContent="نتائج محفوظة من بحث سابق (لا اتصال الآن): "+matches.length+" نتيجة، معروض منها "+shown+":";
            return;
          }
        }catch(e){}
        st.textContent=navigator.onLine?"تعذر البحث الآن. تحقق من الاتصال وحاول مرة أخرى.":
          "أنت دون اتصال، ونص المصحف غير محمّل كاملًا.";
      });
    }
    btn.addEventListener("click",search);
    $("qSearchInput").addEventListener("keydown",function(e){ if(e.key==="Enter")search(); });
  }

  /* ---------- أدعية مصنفة ---------- */
  var DUAS=[
   ["الهم والحزن",[
     ["لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّي كُنْتُ مِنَ الظَّالِمِينَ","الأنبياء 87 — دعاء يونس عليه السلام؛ رواه الترمذي"],
     ["اللَّهُمَّ إِنِّي أَعُوذُ بِكَ مِنَ الْهَمِّ وَالْحَزَنِ، وَالْعَجْزِ وَالْكَسَلِ، وَالْبُخْلِ وَالْجُبْنِ، وَضَلَعِ الدَّيْنِ وَغَلَبَةِ الرِّجَالِ","رواه البخاري"]]],
   ["الرزق وقضاء الدين",[
     ["اللَّهُمَّ اكْفِنِي بِحَلَالِكَ عَنْ حَرَامِكَ، وَأَغْنِنِي بِفَضْلِكَ عَمَّنْ سِوَاكَ","رواه الترمذي"],
     ["رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ","البقرة 201"]]],
   ["الشفاء",[
     ["اللَّهُمَّ رَبَّ النَّاسِ، أَذْهِبِ الْبَاسَ، اشْفِ أَنْتَ الشَّافِي، لَا شِفَاءَ إِلَّا شِفَاؤُكَ، شِفَاءً لَا يُغَادِرُ سَقَمًا","متفق عليه"],
     ["أَسْأَلُ اللهَ الْعَظِيمَ رَبَّ الْعَرْشِ الْعَظِيمِ أَنْ يَشْفِيَكَ","رواه أبو داود والترمذي"]]],
   ["السفر",[
     ["سُبْحَانَ الَّذِي سَخَّرَ لَنَا هَذَا وَمَا كُنَّا لَهُ مُقْرِنِينَ، وَإِنَّا إِلَى رَبِّنَا لَمُنْقَلِبُونَ","الزخرف 13-14؛ رواه مسلم"],
     ["اللَّهُمَّ أَنْتَ الصَّاحِبُ فِي السَّفَرِ، وَالْخَلِيفَةُ فِي الْأَهْلِ","رواه مسلم"]]],
   ["الأهل والذرية",[
     ["رَبَّنَا هَبْ لَنَا مِنْ أَزْوَاجِنَا وَذُرِّيَّاتِنَا قُرَّةَ أَعْيُنٍ وَاجْعَلْنَا لِلْمُتَّقِينَ إِمَامًا","الفرقان 74"],
     ["رَبِّ اجْعَلْنِي مُقِيمَ الصَّلَاةِ وَمِنْ ذُرِّيَّتِي، رَبَّنَا وَتَقَبَّلْ دُعَاءِ","إبراهيم 40"]]],
   ["المغفرة والتوبة",[
     ["رَبَّنَا ظَلَمْنَا أَنْفُسَنَا وَإِنْ لَمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ الْخَاسِرِينَ","الأعراف 23"],
     ["سَيِّدُ الِاسْتِغْفَارِ: اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ","رواه البخاري"]]],
   ["الثبات على الدين",[
     ["يَا مُقَلِّبَ الْقُلُوبِ ثَبِّتْ قَلْبِي عَلَى دِينِكَ","رواه الترمذي"],
     ["رَبَّنَا لَا تُزِغْ قُلُوبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِنْ لَدُنْكَ رَحْمَةً، إِنَّكَ أَنْتَ الْوَهَّابُ","آل عمران 8"]]]
  ];
  function initDuas(){
    var box=$("duasBox"); if(!box) return;
    DUAS.forEach(function(cat){
      var h=document.createElement("h3"); h.textContent=cat[0]; h.style.marginTop="18px";
      box.appendChild(h);
      cat[1].forEach(function(d){
        var card=document.createElement("div"); card.className="story-card";
        var p=document.createElement("p"); p.className="hadith-text"; p.textContent=d[0];
        var src=document.createElement("p"); src.className="source"; src.textContent="المصدر: "+d[1];
        var row=document.createElement("div"); row.className="btn-row single";
        var share=document.createElement("button"); share.type="button"; share.className="btn"; share.textContent="مشاركة واتساب";
        share.addEventListener("click",function(){
          window.open("https://wa.me/?text="+encodeURIComponent(d[0]+"\n\n— "+d[1]),"_blank", "noopener,noreferrer");
        });
        row.appendChild(share);
        card.appendChild(p); card.appendChild(src); card.appendChild(row);
        box.appendChild(card);
      });
    });
  }

  /* ---------- أقرب مسجد ---------- */
  function distKm(a,b,c,d){
    var R=6371,x=(c-a)*Math.PI/180,y=(d-b)*Math.PI/180;
    var h=Math.sin(x/2)*Math.sin(x/2)+Math.cos(a*Math.PI/180)*Math.cos(c*Math.PI/180)*Math.sin(y/2)*Math.sin(y/2);
    return 2*R*Math.asin(Math.min(1,Math.sqrt(h)));
  }
  function initMosque(){
    var btn=$("mosqueBtn"); if(!btn) return;
    btn.addEventListener("click",function(){
      var st=$("mosqueStatus"), box=$("mosqueList");
      if(!navigator.onLine){
        box.innerHTML="";
        st.textContent="أقرب مسجد يحتاج إنترنت.";
        return;
      }
      if(!navigator.geolocation){ st.textContent="المتصفح لا يدعم تحديد الموقع."; return; }
      st.textContent="جارٍ تحديد موقعك والبحث عن المساجد القريبة…"; box.innerHTML="";
      navigator.geolocation.getCurrentPosition(function(pos){
        var lat=pos.coords.latitude, lon=pos.coords.longitude;
        if(typeof window.PrayerAdoptCoords==="function") window.PrayerAdoptCoords(lat,lon,"mosque");
        function queryMosques(radius){
          var q="[out:json][timeout:25];(node[\"amenity\"=\"place_of_worship\"][\"religion\"=\"muslim\"](around:"+radius+","+lat+","+lon+");way[\"amenity\"=\"place_of_worship\"][\"religion\"=\"muslim\"](around:"+radius+","+lat+","+lon+");relation[\"amenity\"=\"place_of_worship\"][\"religion\"=\"muslim\"](around:"+radius+","+lat+","+lon+"););out center;";
          return fetch("https://overpass-api.de/api/interpreter",{method:"POST",body:"data="+encodeURIComponent(q)})
          .then(function(r){ if(!r.ok)throw new Error("http"); return r.json(); })
          .then(function(j){
            var seen={}, out=[];
            (j.elements||[]).forEach(function(e){
              var la=(e.lat!=null?e.lat:(e.center&&e.center.lat));
              var lo=(e.lon!=null?e.lon:(e.center&&e.center.lon));
              if(la==null||lo==null||!isFinite(la)||!isFinite(lo))return;
              var name=(e.tags&&(e.tags["name:ar"]||e.tags.name))||"مسجد";
              /* إزالة التكرار: نفس المسجد عقدة ومبنى وعلاقة في بيانات الخريطة */
              var key=name+"|"+Number(la).toFixed(4)+"|"+Number(lo).toFixed(4);
              if(seen[key])return;
              var dup=out.some(function(x){return x.name===name&&distKm(x.lat,x.lon,la,lo)<0.08;});
              if(dup)return;
              seen[key]=true;
              out.push({name:name,lat:la,lon:lo,dist:distKm(lat,lon,la,lo)});
            });
            return out.sort(function(a,b){return a.dist-b.dist;});
          });
        }
        queryMosques(2000).then(function(found){
          if(found.length>=10) return {items:found.slice(0,10),radius:2};
          st.textContent="نوسّع البحث حولك لإيجاد أقرب المساجد…";
          return queryMosques(5000).then(function(wider){
            if(wider.length>=10||wider.length) return {items:wider.slice(0,10),radius:5};
            return queryMosques(15000).then(function(widest){
              return {items:widest.slice(0,10),radius:15};
            });
          });
        })
        .then(function(res){
          var items=res.items;
          if(!items.length){ st.textContent="لم نجد مساجد ضمن 15 كم؛ قد لا تظهر كل المساجد، فجرّب نطاقًا أوسع."; return; }
          st.textContent="أقرب "+items.length+" مساجد مسجلة حولك (ضمن "+res.radius+" كم):";
          items.forEach(function(m){
            var card=document.createElement("div"); card.className="story-card";
            var h=document.createElement("h4"); h.textContent="🕌 "+m.name;
            var p=document.createElement("p"); p.textContent="على بعد "+(m.dist<1?Math.round(m.dist*1000)+" متر":m.dist.toFixed(1)+" كم")+" تقريبًا";
            var row=document.createElement("div"); row.className="btn-row single";
            var a=document.createElement("a"); a.className="btn primary"; a.target="_blank"; a.rel="noopener noreferrer";
            a.href="https://www.google.com/maps/dir/?api=1&destination="+m.lat+","+m.lon;
            a.textContent="الاتجاهات في الخرائط";
            row.appendChild(a); card.appendChild(h); card.appendChild(p); card.appendChild(row);
            box.appendChild(card);
          });
        }).catch(function(){ st.textContent=navigator.onLine?
          "تعذر البحث الآن. تحقق من الاتصال وحاول مرة أخرى.":
          "أقرب مسجد يحتاج إنترنت."; });
      },function(){ st.textContent="تم رفض إذن الموقع؛ فعّله من إعدادات المتصفح للبحث عن أقرب مسجد."; },
      {enableHighAccuracy:true,timeout:12000,maximumAge:0});
    });
  }

  /* ---------- التقويم الهجري الكامل: 12 شهرًا × 100 سنة قدام، حساب محلي بلا نت ----------
     السبب القديم لنقص الشهور: كان البحث عن أيام الشهر محصورًا في نافذة
     ‎-45..+75 يومًا حول اليوم، فأي شهر أبعد من شهرين/ثلاثة يظهر فارغًا.
     الآن: نحسب أول كل شهر هجري مباشرة من تقويم أم القرى في المتصفح (Intl)
     بتقدير قمري ثم تصحيح تكراري، لأي سنة من الحالية حتى +100، وإن غاب دعم
     المتصفح نستخدم الحساب المدني الجدولي محليًا مع تنبيه صادق أنه تقريبي. */
  var HIJRI_MONTHS=["محرم","صفر","ربيع الأول","ربيع الآخر","جمادى الأولى","جمادى الآخرة","رجب","شعبان","رمضان","شوال","ذو القعدة","ذو الحجة"];
  var OCCASIONS={"1-1":"رأس السنة الهجرية","1-9":"تاسوعاء","1-10":"عاشوراء","8-15":"ليلة النصف من شعبان","9-1":"أول رمضان","9-21":"العشر الأواخر من رمضان (تحرَّ ليلة القدر في الوتر منها)","10-1":"عيد الفطر","12-8":"يوم التروية","12-9":"يوم عرفة","12-10":"عيد الأضحى","12-11":"أيام التشريق","12-12":"أيام التشريق","12-13":"أيام التشريق"};
  var CAL_YEARS_AHEAD=100;
  var calYear=null, calMonth=null, calMinYear=null, calMaxYear=null;
  var calFormatter=null, calApprox=false, calMonthCache={};

  function calDigits(s){
    return String(s==null?"":s).replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);})
      .replace(/[۰-۹]/g,function(d){return "۰۱۲۳۴۵۶۷۸۹".indexOf(d);});
  }
  function calNorm(s){
    return calDigits(s).replace(/[ً-ٰٟـ]/g,"").replace(/[إأآٱ]/g,"ا")
      .replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/\s+/g," ").trim().toLowerCase();
  }
  /* بديل جدولي (مدني) عند غياب تقويم إسلامي في المتصفح: تحويلات JDN قياسية */
  function gregToJdn(y,m,d){
    var a=Math.floor((14-m)/12), y2=y+4800-a, m2=m+12*a-3;
    return d+Math.floor((153*m2+2)/5)+365*y2+Math.floor(y2/4)-Math.floor(y2/100)+Math.floor(y2/400)-32045;
  }
  function hijriToJdn(y,m,d){
    return d+Math.ceil(29.5*(m-1))+(y-1)*354+Math.floor((3+11*y)/30)+1948439;
  }
  function tabularParts(date){
    var jdn=gregToJdn(date.getFullYear(),date.getMonth()+1,date.getDate());
    var y=Math.floor((30*(jdn-1948440))/10631)+1;
    while(hijriToJdn(y+1,1,1)<=jdn)y++;
    while(hijriToJdn(y,1,1)>jdn)y--;
    var m=1;
    while(m<12&&hijriToJdn(y,m+1,1)<=jdn)m++;
    return {day:jdn-hijriToJdn(y,m,1)+1,month:m,year:y};
  }
  function hijriParts(date){
    if(!calFormatter&&!calApprox){
      var cals=["islamic-umalqura","islamic","islamic-civil","islamic-tbla"];
      for(var i=0;i<cals.length;i++){
        try{
          var f=new Intl.DateTimeFormat("en-u-ca-"+cals[i],{day:"numeric",month:"numeric",year:"numeric"});
          var test=f.formatToParts(new Date());
          if(test&&test.length){ calFormatter=f; break; }
        }catch(e){}
      }
      if(!calFormatter) calApprox=true;
    }
    if(calApprox) return tabularParts(date);
    try{
      var parts=calFormatter.formatToParts(date), o={};
      parts.forEach(function(p){ o[p.type]=p.value; });
      var h={day:parseInt(o.day,10),month:parseInt(o.month,10),year:parseInt(o.year,10)};
      return (h.day&&h.month>=1&&h.month<=12&&h.year)?h:tabularParts(date);
    }catch(e){ return tabularParts(date); }
  }
  function calAddDays(date,n){
    return new Date(date.getFullYear(),date.getMonth(),date.getDate()+n);
  }
  function calSerial(y,m,d){ return (y*12+(m-1))*29.530589+d; }
  /* أول يوم ميلادي في شهر هجري معين، لأي سنة مهما بعدت */
  function calFirstDay(year,month){
    var today=new Date(), cur=hijriParts(today);
    var guess=calAddDays(today,Math.round(calSerial(year,month,1)-calSerial(cur.year,cur.month,cur.day)));
    for(var i=0;i<14;i++){
      var h=hijriParts(guess);
      if(h.year===year&&h.month===month&&h.day===1) return guess;
      var diff=Math.round(calSerial(year,month,1)-calSerial(h.year,h.month,h.day));
      if(diff===0) diff=calSerial(year,month,1)>calSerial(h.year,h.month,h.day)?1:-1;
      guess=calAddDays(guess,diff);
    }
    return guess;
  }
  function calMonthInfo(year,month){
    var key=year+"-"+month;
    if(calMonthCache[key]) return calMonthCache[key];
    var first=calFirstDay(year,month), days=[];
    for(var i=0;i<31;i++){
      var d=calAddDays(first,i), h=hijriParts(d);
      if(h.year!==year||h.month!==month) break;
      days.push({date:d,h:h,occasion:OCCASIONS[month+"-"+h.day]||null});
    }
    var info={year:year,month:month,first:first,last:days.length?days[days.length-1].date:first,
      days:days,occasions:days.filter(function(x){return x.occasion;})};
    calMonthCache[key]=info;
    return info;
  }
  function calDayDiff(from,to){
    var a=Date.UTC(from.getFullYear(),from.getMonth(),from.getDate());
    var b=Date.UTC(to.getFullYear(),to.getMonth(),to.getDate());
    return Math.round((b-a)/86400000);
  }
  function calFmtGreg(date){
    try{ return date.toLocaleDateString("ar-EG",{day:"numeric",month:"long",year:"numeric"}); }
    catch(e){ return date.getDate()+"/"+(date.getMonth()+1)+"/"+date.getFullYear(); }
  }
  function calDaysText(n){
    n=Math.abs(n);
    if(n===0)return "اليوم";
    if(n===1)return "يوم واحد";
    if(n===2)return "يومان";
    if(n>=3&&n<=10)return n+" أيام";
    return n.toLocaleString("ar-EG")+" يومًا";
  }
  function calCountdown(info,cur,today){
    if(info.year===cur.year&&info.month===cur.month)
      return "الشهر الحالي — اليوم "+cur.day+" من "+info.days.length;
    var diff=calDayDiff(today,info.first);
    if(diff>0){
      var years=diff>370?" (نحو "+(Math.round(diff/354.37*10)/10).toLocaleString("ar-EG")+" سنة هجرية)":"";
      return "يبدأ بعد "+calDaysText(diff)+years;
    }
    var ended=calDayDiff(info.last,today);
    return ended>0?"انتهى منذ "+calDaysText(ended):"جارٍ الآن";
  }
  function calClamp(){
    if(calYear<calMinYear){ calYear=calMinYear; }
    if(calYear>calMaxYear){ calYear=calMaxYear; }
    if(calMonth<1){ calMonth=1; }
    if(calMonth>12){ calMonth=12; }
  }
  function calStatus(msg){ var st=$("calSearchStatus"); if(st) st.textContent=msg||""; }
  function renderCalendar(){
    var grid=$("calGrid"); if(!grid) return;
    var today=placeTodayForFeatures(), cur=hijriParts(today);
    if(calYear===null){ calYear=cur.year; calMonth=cur.month; }
    calMinYear=cur.year; calMaxYear=cur.year+CAL_YEARS_AHEAD;
    calClamp();
    var info=calMonthInfo(calYear,calMonth);
    /* عناصر التحكم بالسنة */
    var yearInput=$("calYearInput");
    yearInput.min=calMinYear; yearInput.max=calMaxYear;
    if(document.activeElement!==yearInput) yearInput.value=calYear;
    $("calYearLabel").textContent="اذهب إلى سنة هجرية (من "+calMinYear+" إلى "+calMaxYear+")";
    var slider=$("calYearSlider");
    slider.min=0; slider.max=CAL_YEARS_AHEAD;
    if(document.activeElement!==slider) slider.value=calYear-calMinYear;
    $("calRangeMin").textContent=calMinYear+" هـ";
    $("calRangeNow").textContent=calYear+" هـ";
    $("calRangeMax").textContent=calMaxYear+" هـ";
    $("calYearPrev").disabled=calYear<=calMinYear;
    $("calYearNext").disabled=calYear>=calMaxYear;
    $("calPrev").disabled=calYear===calMinYear&&calMonth===1;
    $("calNext").disabled=calYear===calMaxYear&&calMonth===12;
    /* رقائق الشهور الـ12 للسنة المعروضة */
    var chips=$("calMonths"); chips.innerHTML="";
    for(var m=1;m<=12;m++){
      (function(mm){
        var mi=calMonthInfo(calYear,mm);
        var b=document.createElement("button");
        b.type="button";
        b.className="cal-month-chip"+(mm===calMonth?" selected":"")+
          (calYear===cur.year&&mm===cur.month?" current":"");
        b.setAttribute("aria-pressed",mm===calMonth?"true":"false");
        b.innerHTML="";
        b.appendChild(document.createTextNode(HIJRI_MONTHS[mm-1]));
        var sm=document.createElement("small");
        sm.textContent=mi.days.length+" يومًا"+(mi.occasions.length?" · ⭐":"");
        b.appendChild(sm);
        b.addEventListener("click",function(){ calMonth=mm; calStatus(""); renderCalendar(); });
        chips.appendChild(b);
      })(m);
    }
    /* الشهر المختار: عنوان وعدّاد وشبكة أيام */
    $("calTitle").textContent=HIJRI_MONTHS[calMonth-1]+" "+calYear+" هـ"+
      (calYear===cur.year&&calMonth===cur.month?" — الشهر الحالي ⭐":"");
    $("calMonthMeta").textContent=info.days.length+" يومًا · من "+calFmtGreg(info.first)+
      " إلى "+calFmtGreg(info.last)+" م · "+calCountdown(info,cur,today)+
      (calApprox?" · حساب مدني تقريبي لأن المتصفح لا يدعم تقويم أم القرى":"");
    grid.innerHTML="";
    ["الأحد","الاثنين","الثلاثاء","الأربعاء","الخميس","الجمعة","السبت"].forEach(function(d){
      var h=document.createElement("div"); h.className="cal-head"; h.textContent=d; grid.appendChild(h);
    });
    var firstDow=info.first.getDay();
    for(var b2=0;b2<firstDow;b2++) grid.appendChild(document.createElement("div"));
    info.days.forEach(function(x){
      var cell=document.createElement("div");
      var isToday=calDayDiff(today,x.date)===0;
      cell.className="cal-cell"+(isToday?" today":"")+(x.occasion?" occasion":"");
      cell.innerHTML=x.h.day+"<small>"+x.date.getDate()+"/"+(x.date.getMonth()+1)+"</small>";
      cell.title=calFmtGreg(x.date)+" م"+(x.occasion?" — "+x.occasion:"");
      grid.appendChild(cell);
    });
    var occBox=$("calOccasions");
    if(info.occasions.length){
      var lines=info.occasions.map(function(x){
        var diff=calDayDiff(today,x.date);
        var when=diff===0?" — اليوم ⭐":diff>0?" — بعد "+calDaysText(diff):" — منذ "+calDaysText(diff);
        return x.h.day+" "+HIJRI_MONTHS[calMonth-1]+": "+x.occasion+" ("+calFmtGreg(x.date)+" م)"+when;
      });
      occBox.innerHTML='<div class="story-card"><h4>مناسبات هذا الشهر</h4><p>'+lines.join("<br>")+"</p></div>";
    }else{
      occBox.innerHTML='<p class="fav-empty">لا مناسبات كبرى مسجلة في هذا الشهر.</p>';
    }
    /* كل شهور السنة الـ12 ببطاقاتها: أيام ومناسبات وعدّاد */
    $("calYearTitle").textContent="شهور سنة "+calYear+" هـ كلها";
    var yearGrid=$("calYearGrid"); yearGrid.innerHTML="";
    for(var m2=1;m2<=12;m2++){
      (function(mm){
        var mi=calMonthInfo(calYear,mm);
        var card=document.createElement("button");
        card.type="button";
        card.className="cal-month-card"+(mm===calMonth?" selected":"")+
          (calYear===cur.year&&mm===cur.month?" current":"");
        var title=document.createElement("b");
        title.textContent=(mm)+". "+HIJRI_MONTHS[mm-1]+" "+calYear+" هـ"+
          (calYear===cur.year&&mm===cur.month?" ⭐ الشهر الحالي":"");
        card.appendChild(title);
        var meta=document.createElement("small");
        meta.textContent=mi.days.length+" يومًا · "+calFmtGreg(mi.first)+" — "+calFmtGreg(mi.last)+
          " م · "+calCountdown(mi,cur,today);
        card.appendChild(meta);
        var occ=document.createElement("small");
        occ.textContent=mi.occasions.length?
          "المناسبات: "+mi.occasions.map(function(x){return x.h.day+" "+HIJRI_MONTHS[mm-1]+" "+x.occasion;}).join(" · "):
          "لا مناسبات كبرى مسجلة";
        card.appendChild(occ);
        card.addEventListener("click",function(){
          calMonth=mm; calStatus(""); renderCalendar();
          var t=$("calTitle");
          if(t&&t.scrollIntoView) t.scrollIntoView({behavior:"smooth",block:"start"});
        });
        yearGrid.appendChild(card);
      })(m2);
    }
  }
  function calGoTo(year,month,msg){
    var cur=hijriParts(placeTodayForFeatures());
    calMinYear=cur.year; calMaxYear=cur.year+CAL_YEARS_AHEAD;
    var clamped=false;
    if(year<calMinYear){ year=calMinYear; clamped=true; }
    if(year>calMaxYear){ year=calMaxYear; clamped=true; }
    calYear=year; calMonth=Math.max(1,Math.min(12,month));
    renderCalendar();
    calStatus(clamped?
      "النطاق المتاح من "+calMinYear+" إلى "+calMaxYear+" هـ (100 سنة قدام)، فعرضنا أقرب سنة متاحة: "+HIJRI_MONTHS[calMonth-1]+" "+calYear+" هـ.":
      (msg||("عرضنا "+HIJRI_MONTHS[calMonth-1]+" "+calYear+" هـ.")));
  }
  function calSearch(){
    var raw=$("calSearch").value, q=calNorm(raw), cur=hijriParts(placeTodayForFeatures());
    if(!q){ calStatus("اكتب شهرًا أو سنة للبحث، مثال: رمضان 1450."); return; }
    var month=null, bestLen=0;
    HIJRI_MONTHS.forEach(function(name,i){
      var n=calNorm(name);
      if(q.indexOf(n)!==-1&&n.length>bestLen){ month=i+1; bestLen=n.length; }
    });
    var nums=(calDigits(raw).match(/\d+/g)||[]).map(Number);
    var year=null;
    if(nums.length>=2){
      if(nums[0]>=1&&nums[0]<=12&&nums[1]>12){ month=nums[0]; year=nums[1]; }
      else if(nums[1]>=1&&nums[1]<=12&&nums[0]>12){ year=nums[0]; month=nums[1]; }
      else year=nums.filter(function(n){return n>12;})[0]||null;
    }else if(nums.length===1){
      if(nums[0]>12) year=nums[0];
      else if(!month) month=nums[0];
      else year=nums[0];
    }
    if(month===null&&year===null){
      calStatus("لم نفهم البحث. جرّب: رمضان 1450، أو 9/1450، أو سنة فقط مثل 1500.");
      return;
    }
    if(year===null){
      year=cur.year;
      if(month<cur.month) year=cur.year+1; /* أقرب مرة جاية للشهر ده */
    }
    if(month===null) month=calMonth||cur.month;
    calGoTo(year,month);
  }
  function initCalendar(){
    if(!$("calGrid")) return;
    renderCalendar();
    var lastCalPlaceKey=(function(){
      var info=(typeof window.PrayerInfo==="function")?window.PrayerInfo():null;
      var today=placeTodayForFeatures();
      return (info&&info.timezone||"")+"|"+today.getFullYear()+"-"+today.getMonth()+"-"+today.getDate();
    })();
    window.addEventListener("azkar:location-updated",function(){
      var info=(typeof window.PrayerInfo==="function")?window.PrayerInfo():null;
      var today=placeTodayForFeatures();
      var key=(info&&info.timezone||"")+"|"+today.getFullYear()+"-"+today.getMonth()+"-"+today.getDate();
      if(key===lastCalPlaceKey) return;
      lastCalPlaceKey=key;
      renderCalendar();
    });
    $("calPrev").addEventListener("click",function(){
      if(calMonth>1) calMonth--; else if(calYear>calMinYear){ calYear--; calMonth=12; }
      calStatus(""); renderCalendar();
    });
    $("calNext").addEventListener("click",function(){
      if(calMonth<12) calMonth++; else if(calYear<calMaxYear){ calYear++; calMonth=1; }
      calStatus(""); renderCalendar();
    });
    function goToday(){
      var cur=hijriParts(placeTodayForFeatures());
      calGoTo(cur.year,cur.month,"رجعنا لشهر اليوم: "+HIJRI_MONTHS[cur.month-1]+" "+cur.year+" هـ، واليوم مميز في الشبكة.");
    }
    $("calToday").addEventListener("click",goToday);
    $("calThisMonth").addEventListener("click",goToday);
    $("calYearPrev").addEventListener("click",function(){ calGoTo(calYear-1,calMonth,""); });
    $("calYearNext").addEventListener("click",function(){ calGoTo(calYear+1,calMonth,""); });
    function goYearInput(){
      var v=parseInt(calDigits($("calYearInput").value),10);
      if(!v){ calStatus("اكتب سنة هجرية صحيحة بين "+calMinYear+" و"+calMaxYear+"."); return; }
      calGoTo(v,calMonth);
    }
    $("calYearGo").addEventListener("click",goYearInput);
    $("calYearInput").addEventListener("keydown",function(e){ if(e.key==="Enter") goYearInput(); });
    var sliderTimer=null;
    $("calYearSlider").addEventListener("input",function(){
      var target=calMinYear+Number(this.value);
      $("calRangeNow").textContent=target+" هـ";
      clearTimeout(sliderTimer);
      sliderTimer=setTimeout(function(){ calYear=target; calStatus(""); renderCalendar(); },50);
    });
    $("calSearchBtn").addEventListener("click",calSearch);
    $("calSearch").addEventListener("keydown",function(e){ if(e.key==="Enter") calSearch(); });
  }

  /* ---------- قصص الأنبياء والسيرة ----------
     خمسة وعشرون نبيًا ذُكروا في القرآن بأسمائهم، مرتبين زمنيًا، وخاتمهم
     محمد ﷺ بسيرته كاملة. المنهج: القرآن أولًا، ثم الصحيح المتفق عليه
     من الحديث والسيرة، ومصدر كل جزء مكتوب تحته. لا إسرائيليات ولا
     روايات ضعيفة، وما اختُلف فيه أو لم يثبت يُنبَّه عليه بصراحة في
     آخر الصفحة بدل أن يُكتب كحقيقة. نص الآيات بالرسم العثماني. */
  var PROPHETS=[
  {id:"adam",n:"آدم",t:"أبو البشر وأول الأنبياء",p:"أبو البشر جميعًا",
   d:"خلقه الله بيده وعلّمه الأسماء، وأسكنه الجنة ثم أهبطه إلى الأرض فتاب عليه.",
   v:[["قَالَا رَبَّنَا ظَلَمْنَآ أَنفُسَنَا وَإِن لَّمْ تَغْفِرْ لَنَا وَتَرْحَمْنَا لَنَكُونَنَّ مِنَ ٱلْخَٰسِرِينَ","سورة الأعراف، الآية 23"]],
   s:[["الخلق وتعليم الأسماء","أخبر الله الملائكة أنه جاعل في الأرض خليفة، وخلق آدم من طين ونفخ فيه من روحه، وعلّمه أسماء الأشياء كلها ثم عرضها على الملائكة فعجزوا عنها وعرفها آدم، فظهر فضله بالعلم الذي علّمه الله إياه.","البقرة 30–33، ص 71–72، الحجر 28–29"],
      ["سجود الملائكة وامتناع إبليس","أمر الله الملائكة أن يسجدوا لآدم سجود تحية وتكريم لا سجود عبادة، فسجدوا كلهم أجمعون إلا إبليس، أبى واستكبر وقال إنه خير من آدم لأنه خُلق من نار وآدم من طين، فطرده الله من رحمته، وطلب إبليس الإمهال إلى يوم البعث ليغوي ذرية آدم، فأمهله الله وحذّر عباده منه.","البقرة 34، الأعراف 11–18، ص 73–83"],
      ["الجنة والشجرة والهبوط","أسكن الله آدم وزوجه الجنة وأباح لهما كل ما فيها إلا شجرة واحدة نهاهما عن القرب منها، فوسوس لهما الشيطان حتى أكلا منها، فبدت لهما سوءاتهما وطفقا يخصفان عليهما من ورق الجنة، فناداهما ربهما واعترفا بظلمهما لأنفسهما، ثم أهبطهما الله إلى الأرض ليكون فيها مستقرهم ومتاعهم إلى حين، ووعدهم أن من اتبع هداه فلا خوف عليهم ولا هم يحزنون.","البقرة 35–39، الأعراف 19–25، طه 115–123"],
      ["التوبة","تلقّى آدم من ربه كلمات فتاب عليه، إنه هو التواب الرحيم؛ فكان آدم أول من تاب إلى الله من البشر، وعلّم ذريته أن باب التوبة مفتوح لمن ندم واستغفر.","البقرة 37، الأعراف 23"],
      ["ابنا آدم وأول قتل في الأرض","قصّ الله علينا نبأ ابني آدم بالحق: قرّب كل منهما قربانًا فتُقبّل من أحدهما ولم يُتقبّل من الآخر، فقال الذي لم يُتقبّل لأخيه: لأقتلنك، فقال أخوه: إنما يتقبل الله من المتقين، لئن بسطت إليّ يدك لتقتلني ما أنا بباسط يدي إليك لأقتلك، إني أخاف الله رب العالمين. فطوّعت له نفسه قتل أخيه فقتله فأصبح من الخاسرين، ثم بعث الله غرابًا يبحث في الأرض ليريه كيف يواري سوءة أخيه، فقال: يا ويلتا أعجزت أن أكون مثل هذا الغراب فأواري سوءة أخي، فأصبح من النادمين.","المائدة 27–31"],
      ["من صحيح الحديث عنه","قال النبي ﷺ إن الله خلق آدم وطوله ستون ذراعًا، وإن آدم خُلق يوم الجمعة وفيه أُدخل الجنة وفيه أُخرج منها، وفي حديث الشفاعة الطويل يأتي الناس آدم يوم القيامة فيقولون: أنت أبو البشر خلقك الله بيده ونفخ فيك من روحه وأمر الملائكة فسجدوا لك، اشفع لنا إلى ربك.","رواه البخاري ومسلم (الطول والشفاعة)، ورواه مسلم (يوم الجمعة)"]],
   l:["فضل الإنسان بالعلم الذي يعلّمه الله إياه، لا بأصله وطينه.","الكبر أصل معصية إبليس، والاعتراف بالذنب والتوبة طريق آدم.","الحسد قتل أول قتيل في الأرض؛ فاحذر أن يجرّك إلى ظلم أخيك."],
   x:"اسم زوج آدم «حواء» لم يرد في القرآن، وثبت في الحديث الصحيح: «لولا حواء لم تخن أنثى زوجها الدهر» رواه البخاري ومسلم. أما اسما ابنيه المشهوران «قابيل وهابيل» فلم يثبتا في القرآن ولا في حديث صحيح، فلا نجزم بهما."},
  {id:"idris",n:"إدريس",t:"نبي صديق رفعه الله مكانًا عليًا",p:"من أوائل الأنبياء بعد آدم",
   d:"وصفه الله بأنه صديق نبي، ورفعه مكانًا عليًا، ورآه النبي ﷺ في السماء الرابعة ليلة المعراج.",
   v:[["وَرَفَعْنَٰهُ مَكَانًا عَلِيًّا","سورة مريم، الآية 57"]],
   s:[["ما ذكره القرآن عنه","لم يذكر القرآن من قصة إدريس إلا وصفين عظيمين: قال تعالى: «وَٱذْكُرْ فِى ٱلْكِتَٰبِ إِدْرِيسَ ۚ إِنَّهُۥ كَانَ صِدِّيقًا نَّبِيًّا * وَرَفَعْنَٰهُ مَكَانًا عَلِيًّا»، وذكره مع إسماعيل وذي الكفل فقال إنهم كلهم من الصابرين، وذكره مع إسماعيل واليسع ويونس ولوط وفضّلهم على العالمين.","مريم 56–57، الأنبياء 85، الأنعام 86"],
      ["في السماء الرابعة ليلة المعراج","في حديث الإسراء والمعراج الطويل أن النبي ﷺ صعد إلى السماء الرابعة فإذا بإدريس عليه السلام، فرحّب به وقال: مرحبًا بالأخ الصالح والنبي الصالح، فسلّم عليه النبي ﷺ وردّ السلام.","رواه البخاري ومسلم"]],
   l:["الصدق مع الله يرفع صاحبه عند الله مكانًا عليًا.","ما سكت عنه القرآن والحديث الصحيح نسكت عنه ولا نملؤه بالحكايات."],
   x:"كل ما يُروى عن إدريس غير ما سبق — كأنه أول من خطّ بالقلم أو خاط الثياب أو درس النجوم — لم يثبت في حديث صحيح، فلا نكتبه كحقيقة. وترتيبه بعد آدم وقبل نوح هو المشهور عند أهل التاريخ، ولا نص قاطعًا فيه."},
  {id:"nuh",n:"نوح",t:"أول رسول إلى أهل الأرض",p:"قومه الذين عبدوا الأصنام",
   d:"دعا قومه ألف سنة إلا خمسين عامًا، فكذبوه، فصنع الفلك بأمر الله ونجا ومن آمن معه.",
   v:[["وَقَالَ ٱرْكَبُوا۟ فِيهَا بِسْمِ ٱللَّهِ مَجْر۪ىٰهَا وَمُرْسَىٰهَآ ۚ إِنَّ رَبِّى لَغَفُورٌۭ رَّحِيمٌۭ","سورة هود، الآية 41"]],
   s:[["دعوة طويلة وصبر عظيم","أرسل الله نوحًا إلى قومه فقال: يا قوم اعبدوا الله ما لكم من إله غيره، ودعاهم ليلًا ونهارًا وسرًا وجهارًا، فلم يزدهم دعاؤه إلا فرارًا، وجعلوا أصابعهم في آذانهم واستغشوا ثيابهم وأصروا واستكبروا استكبارًا، ولبث فيهم ألف سنة إلا خمسين عامًا يدعوهم فما آمن معه إلا قليل، وكانوا قد اتخذوا أصنامًا سمّوها ودًّا وسواعًا ويغوث ويعوق ونسرًا وقالوا لا تذرنّ آلهتكم.","نوح 1–24، هود 25–28، العنكبوت 14"],
      ["صنع الفلك وسخرية القوم","أوحى الله إلى نوح أنه لن يؤمن من قومه إلا من قد آمن، وأمره أن يصنع الفلك بأعين الله ووحيه ولا يخاطبه في الذين ظلموا إنهم مغرقون، فكان كلما مرّ عليه ملأ من قومه سخروا منه، فيقول: إن تسخروا منا فإنا نسخر منكم كما تسخرون، فسوف تعلمون من يأتيه عذاب يخزيه ويحل عليه عذاب مقيم.","هود 36–39"],
      ["الطوفان وغرق ابنه","جاء أمر الله وفار التنور، فحمل نوح في الفلك من كل زوجين اثنين وأهله إلا من سبق عليه القول ومن آمن، وجرت السفينة بهم في موج كالجبال، ونادى نوح ابنه وكان في معزل: يا بني اركب معنا ولا تكن مع الكافرين، قال: سآوي إلى جبل يعصمني من الماء، قال: لا عاصم اليوم من أمر الله إلا من رحم، وحال بينهما الموج فكان من المغرقين. وكانت امرأة نوح من الكافرين فلم يُغنِ عنها قربها منه شيئًا.","هود 40–43، التحريم 10"],
      ["استواء السفينة والسلام على نوح","قيل يا أرض ابلعي ماءك ويا سماء أقلعي، وغيض الماء وقُضي الأمر واستوت على الجودي، وقيل بعدًا للقوم الظالمين. ونادى نوح ربه في ابنه فوعظه الله أن يسأل ما ليس له به علم، فاستغفر نوح ربه وتاب إليه، وقيل له: يا نوح اهبط بسلام منا وبركات عليك وعلى أمم ممن معك. وجعل الله ذرية نوح هم الباقين، وتركنا عليه في الآخرين: سلام على نوح في العالمين.","هود 44–49، الصافات 75–79"]],
   l:["طول الدعوة وقلة المستجيبين لا يعذران بترك الحق.","النجاة بالإيمان والعمل لا بالنسب؛ غرق ابن النبي ونجا المؤمنون.","حسن الظن بالله مع الأخذ بالأسباب: صنع الفلك قبل أن يرى الماء."],
   x:"اسم ابن نوح الغريق وعدد من آمن معه وموضع الجودي بالتفصيل، كل ذلك لم يثبت بنص صحيح، فلا نجزم به. وفي حديث الشفاعة يقول الناس لنوح: أنت أول الرسل إلى أهل الأرض، رواه البخاري ومسلم."},
  {id:"hud",n:"هود",t:"نبي عاد أهل إرم ذات العماد",p:"عاد في الأحقاف",
   d:"دعا عادًا أهل القوة والبطش إلى التوحيد فكذبوه، فأهلكهم الله بريح صرصر عاتية.",
   v:[["وَإِلَىٰ عَادٍ أَخَاهُمْ هُودًۭا ۗ قَالَ يَٰقَوْمِ ٱعْبُدُوا۟ ٱللَّهَ مَا لَكُم مِّنْ إِلَٰهٍ غَيْرُهُۥٓ ۚ أَفَلَا تَتَّقُونَ","سورة الأعراف، الآية 65"]],
   s:[["عاد وقوتهم","كانت عاد قومًا آتاهم الله بسطة في الخلق وقوة لم يُخلق مثلها في البلاد، بنوا إرم ذات العماد، وكانوا يبنون بكل ريع آية يعبثون ويتخذون مصانع لعلهم يخلدون، وإذا بطشوا بطشوا جبارين، وغرّتهم قوتهم فقالوا: من أشد منا قوة؟","الفجر 6–8، الشعراء 128–130، فصلت 15"],
      ["دعوة هود ورد قومه","قال لهم هود: اعبدوا الله ما لكم من إله غيره، أفلا تتقون؟ وذكّرهم بنعم الله عليهم في الأنعام والبنين والجنات والعيون، وحذّرهم عذاب يوم عظيم، فقال الملأ الذين كفروا: إنا لنراك في سفاهة وإنا لنظنك من الكاذبين، وقالوا: أجئتنا لنعبد الله وحده ونذر ما كان يعبد آباؤنا؟ فأتنا بما تعدنا إن كنت من الصادقين.","الأعراف 65–70، هود 50–57، الشعراء 123–140"],
      ["الريح الصرصر","لما كذبوه أرسل الله عليهم ريحًا صرصرًا عاتية سخّرها عليهم سبع ليال وثمانية أيام حسومًا، فترى القوم فيها صرعى كأنهم أعجاز نخل خاوية، فهل ترى لهم من باقية؟ ونجّى الله هودًا والذين آمنوا معه برحمة منه وقطع دابر الذين كذبوا بآياته وما كانوا مؤمنين.","الحاقة 6–8، الأعراف 72، هود 58"]],
   l:["القوة والعمران لا يحميان من عذاب الله إذا كُفر به.","من اغترّ بقوته فليتذكر عادًا: من أشد منا قوة؟ فأهلكتهم ريح."],
   x:"مواضع قبور هود وقومه المتنازع فيها اليوم لم تثبت بنص صحيح، فلا نجزم بمكان بعينه؛ الثابت أنهم كانوا بالأحقاف كما قال تعالى: «وَٱذْكُرْ أَخَا عَادٍ إِذْ أَنذَرَ قَوْمَهُۥ بِٱلْأَحْقَافِ» الأحقاف 21."},
  {id:"salih",n:"صالح",t:"نبي ثمود وصاحب الناقة",p:"ثمود أصحاب الحجر",
   d:"جاء ثمود بناقة الله آية فعقروها، فأخذتهم الصيحة فأصبحوا في ديارهم جاثمين.",
   v:[["وَإِلَىٰ ثَمُودَ أَخَاهُمْ صَٰلِحًۭا ۗ قَالَ يَٰقَوْمِ ٱعْبُدُوا۟ ٱللَّهَ مَا لَكُم مِّنْ إِلَٰهٍ غَيْرُهُۥ ۖ قَدْ جَآءَتْكُم بَيِّنَةٌۭ مِّن رَّبِّكُمْ ۖ هَٰذِهِۦ نَاقَةُ ٱللَّهِ لَكُمْ ءَايَةًۭ ۖ فَذَرُوهَا تَأْكُلْ فِىٓ أَرْضِ ٱللَّهِ ۖ وَلَا تَمَسُّوهَا بِسُوٓءٍۢ فَيَأْخُذَكُمْ عَذَابٌ أَلِيمٌۭ","سورة الأعراف، الآية 73"]],
   s:[["ثمود ونعم الله عليهم","استخلف الله ثمود من بعد عاد وبوّأهم في الأرض يتخذون من سهولها قصورًا وينحتون الجبال بيوتًا، وكانوا أصحاب الحجر، آتاهم الله من الجنات والعيون والزروع والنخل، فقال لهم صالح: اعبدوا الله ما لكم من إله غيره، هو أنشأكم من الأرض واستعمركم فيها فاستغفروه ثم توبوا إليه.","الأعراف 74، الحجر 80–84، الشعراء 141–149، هود 61"],
      ["الناقة آية الله","جاءهم صالح ببينة من ربهم: ناقة الله لهم آية، لها شرب ولهم شرب يوم معلوم، وأمرهم أن يذروها تأكل في أرض الله ولا يمسوها بسوء فيأخذهم عذاب أليم. فاستكبر الملأ وقالوا للذين استُضعفوا من المؤمنين: أتعلمون أن صالحًا مرسل من ربه؟ قالوا: إنا بما أُرسل به مؤمنون، قال الذين استكبروا: إنا بالذي آمنتم به كافرون.","الأعراف 73–76، الشعراء 155–156"],
      ["عقر الناقة والهلاك","كان في المدينة تسعة رهط يفسدون في الأرض ولا يصلحون، تآمروا على صالح وأهله، ونادوا صاحبهم فتعاطى فعقر الناقة، فقال لهم صالح: تمتعوا في داركم ثلاثة أيام ذلك وعد غير مكذوب. فلما جاء أمر الله نجّى صالحًا والذين آمنوا معه برحمة منه، وأخذ الذين ظلموا الصيحة والرجفة فأصبحوا في ديارهم جاثمين، فتولى عنهم صالح وقال: يا قوم لقد أبلغتكم رسالة ربي ونصحت لكم ولكن لا تحبون الناصحين.","النمل 48–53، هود 65–68، الأعراف 77–79، القمر 29–31"]],
   l:["آية الله لا تُمسّ بسوء؛ من تجرأ عليها أهلك نفسه وقومه.","أكثر الهلاك يبدأ بقلة مفسدة تسكت عنها الكثرة."],
   x:"اسم عاقر الناقة ووصف خروجها من الصخرة بتفاصيله المشهورة لم يثبتا بنص من القرآن أو حديث صحيح؛ الثابت أنها ناقة الله آية لهم وأنهم عقروها فهلكوا."},
  {id:"ibrahim",n:"إبراهيم",t:"خليل الرحمن وأبو الأنبياء",p:"قومه عبدة الأصنام، ثم هاجر في سبيل الله",
   d:"حطّم الأصنام فأُلقي في النار فكانت بردًا وسلامًا، ورفع قواعد البيت الحرام مع ابنه إسماعيل.",
   v:[["قُلْنَا يَٰنَارُ كُونِى بَرْدًۭا وَسَلَٰمًا عَلَىٰٓ إِبْرَٰهِيمَ","سورة الأنبياء، الآية 69"]],
   s:[["محاججة قومه وكسر الأصنام","آتى الله إبراهيم رشده من قبل، فقال لأبيه آزر وقومه: ما هذه التماثيل التي أنتم لها عاكفون؟ قالوا: وجدنا آباءنا لها عابدين، قال: لقد كنتم أنتم وآباؤكم في ضلال مبين. وحاجّهم بالكوكب والقمر والشمس ليريهم أن الآفل لا يكون ربًا، وقال: إني وجهت وجهي للذي فطر السماوات والأرض حنيفًا وما أنا من المشركين. ثم كسر أصنامهم إلا كبيرًا لهم لعلهم إليه يرجعون، فلما سألوه قال: بل فعله كبيرهم هذا فاسألوهم إن كانوا ينطقون، فرجعوا إلى أنفسهم وقالوا: إنكم أنتم الظالمون، ثم نُكسوا على رؤوسهم وقالوا: لقد علمت ما هؤلاء ينطقون، فقال: أفتعبدون من دون الله ما لا ينفعكم شيئًا ولا يضركم؟ أف لكم ولما تعبدون من دون الله، أفلا تعقلون؟","الأنبياء 51–67، الأنعام 74–83"],
      ["النار بردًا وسلامًا","قالوا: حرّقوه وانصروا آلهتكم إن كنتم فاعلين، فقال الله: يا نار كوني بردًا وسلامًا على إبراهيم، وأرادوا به كيدًا فجعلهم الله الأخسرين، ونجّاه ولوطًا إلى الأرض التي بارك فيها للعالمين.","الأنبياء 68–71"],
      ["هاجر وإسماعيل بمكة وزمزم","في الحديث الصحيح أن إبراهيم جاء بهاجر وابنها إسماعيل وهي ترضعه إلى مكة، فوضعها عند البيت في واد غير ذي زرع وليس بمكة يومئذ أحد ولا ماء، وترك عندها جراب تمر وسقاء ماء ومضى، فقالت: يا إبراهيم أين تذهب وتتركنا بهذا الوادي الذي ليس فيه إنس ولا شيء؟ فلم يلتفت، فقالت: آلله أمرك بهذا؟ قال: نعم، قالت: إذن لا يضيعنا. فجعلت تسعى بين الصفا والمروة تطلب الماء لابنها حتى ظهر ماء زمزم عند موضعه، فجعلت تحوضه وتغرف منه، وقال النبي ﷺ: يرحم الله أم إسماعيل، لو تركت زمزم لكانت عينًا معينًا. ثم مرّت بهم رفقة من جرهم فنزلوا عندها بإذنها ونشأ إسماعيل بينهم.","رواه البخاري عن ابن عباس رضي الله عنهما"],
      ["رؤيا الذبح","لما بلغ ابنه معه السعي قال: يا بني إني أرى في المنام أني أذبحك فانظر ماذا ترى، قال: يا أبت افعل ما تؤمر ستجدني إن شاء الله من الصابرين. فلما أسلما وتلّه للجبين ناداه الله: يا إبراهيم قد صدّقت الرؤيا إنا كذلك نجزي المحسنين، إن هذا لهو البلاء المبين، وفداه الله بذبح عظيم.","الصافات 102–107"],
      ["بناء البيت والدعاء","رفع إبراهيم القواعد من البيت وإسماعيل يدعوان: ربنا تقبل منا إنك أنت السميع العليم، ربنا واجعلنا مسلمين لك ومن ذريتنا أمة مسلمة لك، ودعا لأهل مكة بالأمن والرزق، ودعا أن يبعث الله في ذريته رسولًا منهم يتلو عليهم آياته ويعلمهم الكتاب والحكمة ويزكيهم، فكان محمد ﷺ إجابة دعوته.","البقرة 124–129، إبراهيم 35–41"],
      ["ضيفه الملائكة وبشارة إسحاق","جاءته رسل الله بالبشرى فقالوا سلامًا قال سلام، فما لبث أن جاء بعجل حنيذ، فلما رأى أيديهم لا تصل إليه نكرهم وأوجس منهم خيفة، قالوا: لا تخف إنا أُرسلنا إلى قوم لوط، وامرأته قائمة فضحكت فبشّروها بإسحاق ومن وراء إسحاق يعقوب، فقالت: يا ويلتا أألد وأنا عجوز وهذا بعلي شيخًا؟ قالوا: أتعجبين من أمر الله؟ رحمة الله وبركاته عليكم أهل البيت.","هود 69–73، الذاريات 24–30"],
      ["خليل الرحمن وإمام الناس","اتخذ الله إبراهيم خليلًا، وجعله للناس إمامًا لما أتمّ الكلمات التي ابتلاه بها، وأمرنا باتباع ملته حنيفًا، ووصّى بها بنيه ويعقوب: يا بني إن الله اصطفى لكم الدين فلا تموتن إلا وأنتم مسلمون. وهو من أولي العزم من الرسل.","النساء 125، البقرة 124، 132، النحل 120–123، الأحزاب 7"]],
   l:["الحجة الهادئة واليقين يكسران الأصنام ولو كان صاحبها وحده.","التسليم لأمر الله ولو كان بذبح الولد، فجاء الفداء بعد الصدق.","دعاء الوالد لذريته قد يُستجاب بعد آلاف السنين."],
   x:"القرآن لم يسمِّ الابن الذي رآه إبراهيم يذبحه في المنام؛ وجمهور العلماء على أنه إسماعيل، وقال آخرون إسحاق، فلا نجزم بما لم يجزم به النص. وحديث إبراهيم مع النمرود الملك مذكور في القرآن دون تسميته: «أَلَمْ تَرَ إِلَى ٱلَّذِى حَآجَّ إِبْرَٰهِيمَ فِى رَبِّهِۦ» البقرة 258."},
  {id:"lut",n:"لوط",t:"نبي قوم أتوا الفاحشة ما سبقهم بها أحد",p:"قومه في قريتهم التي قلبها الله",
   d:"أنكر على قومه فاحشتهم فهددوه بالإخراج، فنجّاه الله وأهله إلا امرأته وأمطر عليهم حجارة من سجيل.",
   v:[["فَجَعَلْنَا عَٰلِيَهَا سَافِلَهَا وَأَمْطَرْنَا عَلَيْهِمْ حِجَارَةًۭ مِّن سِجِّيلٍ","سورة الحجر، الآية 74"]],
   s:[["دعوته قومه","آمن لوط بإبراهيم وهاجر معه، وأرسله الله إلى قومه فقال: أتأتون الفاحشة ما سبقكم بها من أحد من العالمين؟ إنكم لتأتون الرجال شهوة من دون النساء بل أنتم قوم مسرفون. فما كان جواب قومه إلا أن قالوا: أخرجوهم من قريتكم إنهم أناس يتطهرون، وهددوه: لئن لم تنته يا لوط لتكونن من المخرجين، فقال: إني لعملكم من القالين، رب نجني وأهلي مما يعملون.","العنكبوت 26، الأعراف 80–82، الشعراء 160–169"],
      ["ضيوفه الملائكة","جاءته رسل الله فسيء بهم وضاق بهم ذرعًا وقال: هذا يوم عصيب، وجاءه قومه يهرعون إليه ومن قبل كانوا يعملون السيئات، فقال: يا قوم هؤلاء بناتي هن أطهر لكم فاتقوا الله ولا تخزون في ضيفي، أليس منكم رجل رشيد؟ قالوا: لقد علمت ما لنا في بناتك من حق وإنك لتعلم ما نريد، قال: لو أن لي بكم قوة أو آوي إلى ركن شديد. فقالت الملائكة: يا لوط إنا رسل ربك لن يصلوا إليك فأسر بأهلك بقطع من الليل ولا يلتفت منكم أحد إلا امرأتك إنه مصيبها ما أصابهم، إن موعدهم الصبح، أليس الصبح بقريب؟","هود 77–81، الحجر 61–66"],
      ["قلب القرية والمطر بالحجارة","فلما جاء أمر الله جعل عاليها سافلها وأمطر عليهم حجارة من سجيل منضود مسوّمة عند ربك، وما هي من الظالمين ببعيد، ونجّى الله لوطًا وأهله أجمعين إلا عجوزًا في الغابرين، وهي امرأته التي كانت من الخائنين، ثم دمّر الآخرين وأمطر عليهم مطرًا فساء مطر المنذرين.","هود 82–83، الشعراء 170–173، التحريم 10"]],
   l:["الطهر قد يُستنكر في مجتمع غارق في الفاحشة، فلا تستوحش من الحق.","القرابة من نبي لا تنفع مع الخيانة والكفر."],
   x:"اسم قرية قوم لوط المشهور «سدوم» لم يرد في القرآن ولا في حديث صحيح، فلا نجزم به. وقرابة لوط من إبراهيم لم يصرّح بها القرآن، والثابت أنه آمن به وهاجر معه."},
  {id:"ismail",n:"إسماعيل",t:"صادق الوعد ورسول نبي",p:"مكة المكرمة عند البيت الحرام",
   d:"نشأ بمكة عند زمزم، وصبر على الذبح، ورفع مع أبيه قواعد البيت، وكان يأمر أهله بالصلاة والزكاة.",
   v:[["وَٱذْكُرْ فِى ٱلْكِتَٰبِ إِسْمَٰعِيلَ ۚ إِنَّهُۥ كَانَ صَادِقَ ٱلْوَعْدِ وَكَانَ رَسُولًۭا نَّبِيًّۭا","سورة مريم، الآية 54"]],
   s:[["نشأته بمكة","تركه أبوه إبراهيم رضيعًا مع أمه هاجر بواد غير ذي زرع عند البيت المحرم، فأخرج الله لهما زمزم، ونشأ إسماعيل بين قبيلة جرهم التي نزلت عندهم، وتعلّم العربية منهم وتزوج منهم، كما في حديث ابن عباس الطويل عند البخاري.","إبراهيم 37، ورواه البخاري"],
      ["صبره على أمر الله","لما قال له أبوه: يا بني إني أرى في المنام أني أذبحك، قال: يا أبت افعل ما تؤمر ستجدني إن شاء الله من الصابرين، فكان صادق الوعد مع ربه وأبيه، وفداه الله بذبح عظيم.","الصافات 102–107"],
      ["بناء البيت مع أبيه","رفع مع أبيه إبراهيم القواعد من البيت وهما يدعوان الله أن يتقبل منهما وأن يجعلهما مسلمين له ومن ذريتهما أمة مسلمة له، فكان من ذريته محمد ﷺ خاتم الأنبياء.","البقرة 127–129"],
      ["صفته في القرآن","قال الله عنه: إنه كان صادق الوعد وكان رسولًا نبيًا، وكان يأمر أهله بالصلاة والزكاة وكان عند ربه مرضيًا، وذكره مع إدريس وذي الكفل فقال إنهم كلهم من الصابرين، وذكره مع اليسع وذي الكفل فقال وكل من الأخيار.","مريم 54–55، الأنبياء 85، ص 48"]],
   l:["صدق الوعد صفة تُذكر بها في كتاب الله إلى يوم القيامة.","من أمر أهله بالصلاة والزكاة كان عند ربه مرضيًا."],
   x:"تفاصيل كثيرة تُروى عن إسماعيل في كتب التاريخ لم تثبت بنص صحيح، فاقتصرنا على ما في القرآن وحديث البخاري في نشأته بمكة."},
  {id:"ishaq",n:"إسحاق",t:"بشارة الله لإبراهيم وسارة",p:"ابن إبراهيم وأبو يعقوب",
   d:"بشّر الله به إبراهيم وامرأته على الكبر، وجعله نبيًا من الصالحين وبارك عليه.",
   v:[["وَبَشَّرْنَٰهُ بِإِسْحَٰقَ نَبِيًّۭا مِّنَ ٱلصَّٰلِحِينَ","سورة الصافات، الآية 112"]],
   s:[["البشارة به","جاءت الملائكة إبراهيم بالبشرى وامرأته قائمة فضحكت فبشّروها بإسحاق ومن وراء إسحاق يعقوب، فقالت متعجبة: أألد وأنا عجوز وهذا بعلي شيخًا؟ إن هذا لشيء عجيب، قالوا: أتعجبين من أمر الله؟ رحمة الله وبركاته عليكم أهل البيت إنه حميد مجيد. وبشّروه بغلام عليم فقال: أبشرتموني على أن مسّني الكبر فبم تبشرون؟ قالوا: بشرناك بالحق فلا تكن من القانطين، قال: ومن يقنط من رحمة ربه إلا الضالون؟","هود 71–73، الحجر 53–56"],
      ["نبي من الصالحين","قال الله: وبشرناه بإسحاق نبيًا من الصالحين، وباركنا عليه وعلى إسحاق ومن ذريتهما محسن وظالم لنفسه مبين. ووهب الله لإبراهيم إسحاق ويعقوب وجعل في ذريته النبوة والكتاب، وكان إسحاق أبا يعقوب عليهما السلام.","الصافات 112–113، العنكبوت 27، الأنعام 84"]],
   l:["لا قنوط من رحمة الله ولو انقطعت الأسباب الظاهرة.","بركة الله على البيت الصالح تمتد إلى الذرية."],
   x:"لم يذكر القرآن تفاصيل من حياة إسحاق غير البشارة به ونبوته وبركة الله عليه، وما يُروى غير ذلك من الإسرائيليات لا نكتبه."},
  {id:"yaqub",n:"يعقوب",t:"إسرائيل وصاحب الصبر الجميل",p:"أبو يوسف وإخوته",
   d:"ابتُلي بفقد يوسف سنين فصبر صبرًا جميلًا ولم ييأس من روح الله حتى ردّ الله عليه بصره وولده.",
   v:[["قَالَ إِنَّمَآ أَشْكُوا۟ بَثِّى وَحُزْنِىٓ إِلَى ٱللَّهِ وَأَعْلَمُ مِنَ ٱللَّهِ مَا لَا تَعْلَمُونَ","سورة يوسف، الآية 86"]],
   s:[["وصيته لبنيه","وصّى يعقوب بنيه كما وصّى إبراهيم: يا بني إن الله اصطفى لكم الدين فلا تموتن إلا وأنتم مسلمون، وسألهم على فراش الموت: ما تعبدون من بعدي؟ قالوا: نعبد إلهك وإله آبائك إبراهيم وإسماعيل وإسحاق إلهًا واحدًا ونحن له مسلمون.","البقرة 132–133"],
      ["فقد يوسف والصبر الجميل","جاءه بنوه عشاء يبكون وقالوا إن الذئب أكل يوسف وجاءوا على قميصه بدم كذب، فقال: بل سوّلت لكم أنفسكم أمرًا فصبر جميل والله المستعان على ما تصفون. وابيضّت عيناه من الحزن فهو كظيم، وقال لبنيه: يا بني اذهبوا فتحسسوا من يوسف وأخيه ولا تيأسوا من روح الله، إنه لا ييأس من روح الله إلا القوم الكافرون.","يوسف 16–18، 84–87"],
      ["ردّ بصره ولقاء يوسف","لما عرف يوسف إخوته وعرّفهم بنفسه قال: اذهبوا بقميصي هذا فألقوه على وجه أبي يأت بصيرًا وأتوني بأهلكم أجمعين، فلما جاء البشير ألقاه على وجهه فارتد بصيرًا، قال: ألم أقل لكم إني أعلم من الله ما لا تعلمون؟ ثم دخلوا على يوسف بمصر فرفع أبويه على العرش وخرّوا له سجدًا سجود تحية لا عبادة.","يوسف 93–100"]],
   l:["الصبر الجميل: شكوى إلى الله وحده وانتظار فرجه بلا يأس.","حسن الظن بالله في أشد البلاء: أعلم من الله ما لا تعلمون."],
   x:"يعقوب هو إسرائيل الذي يُنسب إليه بنو إسرائيل، وقد خاطبهم الله بقوله: «يَٰبَنِىٓ إِسْرَٰٓءِيلَ» في مواضع كثيرة، وجاء تسميته إسرائيل في حديث صحيح عند الترمذي وصححه أهل العلم."},
  {id:"yusuf",n:"يوسف",t:"الكريم ابن الكريم وصاحب أحسن القصص",p:"من الجب إلى خزائن مصر",
   d:"أُلقي في الجب وبيع وسُجن ظلمًا، ثم مكّنه الله في الأرض فعفا عن إخوته وجمع شمل أهله.",
   v:[["قَالَ لَا تَثْرِيبَ عَلَيْكُمُ ٱلْيَوْمَ ۖ يَغْفِرُ ٱللَّهُ لَكُمْ ۖ وَهُوَ أَرْحَمُ ٱلرَّٰحِمِينَ","سورة يوسف، الآية 92"]],
   s:[["الرؤيا والجب","رأى يوسف وهو غلام أحد عشر كوكبًا والشمس والقمر له ساجدين، فقال له أبوه: يا بني لا تقصص رؤياك على إخوتك فيكيدوا لك كيدًا. وحسده إخوته فأجمعوا أن يجعلوه في غيابة الجب، وجاءوا أباهم عشاء يبكون وقالوا أكله الذئب، فصبر يعقوب صبرًا جميلًا. وجاءت سيارة فأدلوا دلوهم فإذا غلام، فأسرّوه بضاعة وباعوه بثمن بخس دراهم معدودة وكانوا فيه من الزاهدين.","يوسف 4–20"],
      ["في بيت العزيز والمراودة","اشتراه عزيز مصر وقال لامرأته: أكرمي مثواه عسى أن ينفعنا أو نتخذه ولدًا، وآتاه الله حكمًا وعلمًا لما بلغ أشده. وراودته امرأة العزيز عن نفسه وغلّقت الأبواب وقالت هيت لك، قال: معاذ الله إنه ربي أحسن مثواي إنه لا يفلح الظالمون، واستبقا الباب وقدّت قميصه من دبر، وشهد شاهد من أهلها أن القميص قُدّ من دبر فهو من الصادقين وهي من الكاذبين، فقال العزيز: إنه من كيدكن إن كيدكن عظيم، يوسف أعرض عن هذا واستغفري لذنبك إنك كنت من الخاطئين.","يوسف 21–29"],
      ["السجن وتأويل الرؤى","بدا لهم من بعد ما رأوا الآيات ليسجننه حتى حين، ودخل معه السجن فتيان رأى أحدهما أنه يعصر خمرًا ورأى الآخر أنه يحمل فوق رأسه خبزًا تأكل الطير منه، فدعاهما يوسف إلى التوحيد ثم أوّل رؤياهما فكان كما قال. ولبث في السجن بضع سنين، حتى رأى الملك سبع بقرات سمان يأكلهن سبع عجاف وسبع سنبلات خضر وأخر يابسات، فأوّلها يوسف: تزرعون سبع سنين دأبًا فما حصدتم فذروه في سنبله إلا قليلًا مما تأكلون، ثم يأتي من بعد ذلك سبع شداد يأكلن ما قدمتم لهن إلا قليلًا مما تحصنون، ثم يأتي عام فيه يغاث الناس وفيه يعصرون.","يوسف 35–49"],
      ["التمكين وخزائن الأرض","قال الملك: ائتوني به أستخلصه لنفسي، فلما كلمه قال: إنك اليوم لدينا مكين أمين، قال يوسف: اجعلني على خزائن الأرض إني حفيظ عليم، فمكّن الله له في الأرض يتبوأ منها حيث يشاء، وأصاب الله برحمته من يشاء ولا يضيع أجر المحسنين. وبرّأه الله قبل ذلك بشهادة النسوة وامرأة العزيز التي قالت: الآن حصحص الحق أنا راودته عن نفسه وإنه لمن الصادقين.","يوسف 50–57"],
      ["إخوته والعفو وجمع الشمل","جاءه إخوته يطلبون الكيل فعرفهم وهم له منكرون، وردّ بضاعتهم وطلب أن يأتوه بأخيهم بنيامين، ثم احتال بأمر الله أن جعل السقاية في رحل أخيه فأخذه عنده، واشتد حزن يعقوب حتى ابيضت عيناه، ثم عرّف يوسف إخوته بنفسه: أنا يوسف وهذا أخي قد منّ الله علينا إنه من يتق ويصبر فإن الله لا يضيع أجر المحسنين، قالوا: تالله لقد آثرك الله علينا وإن كنا لخاطئين، قال: لا تثريب عليكم اليوم يغفر الله لكم وهو أرحم الراحمين. وبعث قميصه إلى أبيه فارتد بصيرًا، وجاء بأهله أجمعين إلى مصر ورفع أبويه على العرش، وقال: رب قد آتيتني من الملك وعلّمتني من تأويل الأحاديث، فاطر السماوات والأرض أنت وليي في الدنيا والآخرة توفني مسلمًا وألحقني بالصالحين.","يوسف 58–101"]],
   l:["من يتق ويصبر فإن الله لا يضيع أجر المحسنين.","العفو عند المقدرة: لا تثريب عليكم اليوم.","العفة في الخلوة رفعة في الدنيا والآخرة."],
   x:"اسم امرأة العزيز المشهور «زليخا» لم يرد في القرآن ولا في حديث صحيح، فلا نجزم به. وقال النبي ﷺ: «الكريم ابن الكريم ابن الكريم ابن الكريم: يوسف بن يعقوب بن إسحاق بن إبراهيم» رواه البخاري."},
  {id:"ayyub",n:"أيوب",t:"نعم العبد الصابر الأواب",p:"ابتُلي في أهله وماله وبدنه فصبر",
   d:"مسّه الضر فدعا ربه بلا شكوى لغيره، فكشف الله ضرّه وآتاه أهله ومثلهم معهم رحمة منه.",
   v:[["وَأَيُّوبَ إِذْ نَادَىٰ رَبَّهُۥٓ أَنِّى مَسَّنِىَ ٱلضُّرُّ وَأَنتَ أَرْحَمُ ٱلرَّٰحِمِينَ","سورة الأنبياء، الآية 83"]],
   s:[["الابتلاء والدعاء","نادى أيوب ربه: أني مسّني الضر وأنت أرحم الراحمين، وقال: أني مسّني الشيطان بنصب وعذاب. فاستجاب الله له فكشف ما به من ضر وآتاه أهله ومثلهم معهم رحمة من عند الله وذكرى للعابدين.","الأنبياء 83–84، ص 41"],
      ["الشفاء","قال الله له: اركض برجلك هذا مغتسل بارد وشراب، فاغتسل وشرب فذهب عنه ما كان به، ووهب له أهله ومثلهم معهم رحمة منه وذكرى لأولي الألباب.","ص 42–43"],
      ["الضغث وبرّ اليمين","كان أيوب قد حلف في مرضه أن يضرب امرأته مئة ضربة، فلما شفاه الله أمره أن يأخذ بيده ضغثًا — حزمة فيها مئة عود — فيضربها به ضربة واحدة ولا يحنث، رحمة بها وبرًا بيمينه. وقال الله عنه: إنا وجدناه صابرًا نعم العبد إنه أواب.","ص 44"],
      ["في الحديث الصحيح","قال النبي ﷺ: بينما أيوب يغتسل عريانًا خرّ عليه رجل جراد من ذهب، فجعل يحثي في ثوبه، فناداه ربه: يا أيوب ألم أكن أغنيتك عما ترى؟ قال: بلى يا رب، ولكن لا غنى لي عن بركتك.","رواه البخاري"]],
   l:["الدعاء بأدب: مسّني الضر وأنت أرحم الراحمين، بلا اعتراض ولا شكوى للخلق.","الصبر على البلاء يجعل صاحبه نعم العبد عند الله."],
   x:"مدة بلاء أيوب وتفاصيل مرضه وما يُروى عن هجر الناس له، لم يثبت منها شيء بنص صحيح، فلا نكتبه. الثابت أنه صبر ودعا فكشف الله ضرّه وردّ عليه أهله ومثلهم."},
  {id:"shuayb",n:"شعيب",t:"نبي مدين وداعية الكيل والميزان",p:"مدين وأصحاب الأيكة",
   d:"أمر قومه بتوحيد الله وإيفاء الكيل والميزان وترك الإفساد، فكذبوه فأخذتهم الرجفة والصيحة.",
   v:[["وَإِلَىٰ مَدْيَنَ أَخَاهُمْ شُعَيْبًۭا ۚ قَالَ يَٰقَوْمِ ٱعْبُدُوا۟ ٱللَّهَ مَا لَكُم مِّنْ إِلَٰهٍ غَيْرُهُۥ ۖ وَلَا تَنقُصُوا۟ ٱلْمِكْيَالَ وَٱلْمِيزَانَ ۚ إِنِّىٓ أَرَىٰكُم بِخَيْرٍۢ وَإِنِّىٓ أَخَافُ عَلَيْكُمْ عَذَابَ يَوْمٍۢ مُّحِيطٍۢ","سورة هود، الآية 84"]],
   s:[["دعوته إلى التوحيد والعدل","قال شعيب لقومه: اعبدوا الله ما لكم من إله غيره، قد جاءتكم بينة من ربكم فأوفوا الكيل والميزان ولا تبخسوا الناس أشياءهم ولا تفسدوا في الأرض بعد إصلاحها، ذلكم خير لكم إن كنتم مؤمنين، ولا تقعدوا بكل صراط توعدون وتصدون عن سبيل الله من آمن به وتبغونها عوجًا، واذكروا إذ كنتم قليلًا فكثركم وانظروا كيف كان عاقبة المفسدين.","الأعراف 85–86"],
      ["رد قومه وتهديدهم","قالوا: يا شعيب أصلاتك تأمرك أن نترك ما يعبد آباؤنا أو أن نفعل في أموالنا ما نشاء؟ إنك لأنت الحليم الرشيد — يقولونها سخرية. وقال الملأ الذين استكبروا: لنخرجنك يا شعيب والذين آمنوا معك من قريتنا أو لتعودن في ملتنا، فقال: أولو كنا كارهين؟ قد افترينا على الله كذبًا إن عدنا في ملتكم بعد إذ نجانا الله منها، وما يكون لنا أن نعود فيها إلا أن يشاء الله ربنا، وسع ربنا كل شيء علمًا، على الله توكلنا، ربنا افتح بيننا وبين قومنا بالحق وأنت خير الفاتحين.","هود 87–89، الأعراف 88–89"],
      ["الهلاك والنجاة","لما كذبوه أخذتهم الرجفة فأصبحوا في دارهم جاثمين، الذين كذبوا شعيبًا كأن لم يغنوا فيها، الذين كذبوا شعيبًا كانوا هم الخاسرين. وتولى عنهم شعيب وقال: يا قوم لقد أبلغتكم رسالات ربي ونصحت لكم فكيف آسى على قوم كافرين. وذكر الله أصحاب الأيكة الذين كذبوا شعيبًا فأخذهم عذاب يوم الظلة إنه كان عذاب يوم عظيم.","الأعراف 91–93، الشعراء 176–189"]],
   l:["العبادة لا تنفصل عن العدل في البيع والشراء وحقوق الناس.","بقية الله خير لكم إن كنتم مؤمنين: الرزق الحلال ولو قلّ."],
   x:"لقب «خطيب الأنبياء» المشهور لشعيب لم يثبت في حديث صحيح، فلا نجزم به. وهل مدين وأصحاب الأيكة قوم واحد أم قومان أُرسل إليهما شعيب؟ اختلف فيه أهل التفسير، فلا نجزم."},
  {id:"musa",n:"موسى",t:"كليم الله ومن أولي العزم",p:"بني إسرائيل وفرعون مصر",
   d:"كلّمه الله تكليمًا، وأيّده بالعصا واليد، وفلق له البحر فنجا ببني إسرائيل وأنزل عليه التوراة.",
   v:[["قَالَ كَلَّآ ۖ إِنَّ مَعِىَ رَبِّى سَيَهْدِينِ","سورة الشعراء، الآية 62"]],
   s:[["ولادته في زمن فرعون","كان فرعون يذبّح أبناء بني إسرائيل ويستحيي نساءهم، فأوحى الله إلى أم موسى أن أرضعيه فإذا خفت عليه فألقيه في اليم ولا تخافي ولا تحزني إنا رادّوه إليك وجاعلوه من المرسلين، فالتقطه آل فرعون ليكون لهم عدوًا وحزنًا، وقالت امرأة فرعون: قرة عين لي ولك لا تقتلوه عسى أن ينفعنا أو نتخذه ولدًا. وحرّم الله عليه المراضع حتى دلّتهم أخته على أمه فردّه الله إليها كي تقر عينها ولا تحزن.","القصص 3–13، طه 38–40"],
      ["قتل القبطي والهجرة إلى مدين","لما بلغ أشده واستوى دخل المدينة على حين غفلة فوجد رجلين يقتتلان هذا من شيعته وهذا من عدوه، فوكز الذي من عدوه فقضى عليه، فقال: هذا من عمل الشيطان إنه عدو مضل مبين، رب إني ظلمت نفسي فاغفر لي فغفر له. ثم جاءه رجل من أقصى المدينة يسعى قال: يا موسى إن الملأ يأتمرون بك ليقتلوك فاخرج إني لك من الناصحين، فخرج منها خائفًا يترقب قال: رب نجني من القوم الظالمين. وتوجّه تلقاء مدين فسقى للمرأتين اللتين تذودان، ثم تولى إلى الظل فقال: رب إني لما أنزلت إليّ من خير فقير، فجاءته إحداهما تمشي على استحياء تدعوه ليجزيه أجر ما سقى لهما، فقصّ على أبيهما القصص فقال: لا تخف نجوت من القوم الظالمين، وزوّجه إحدى ابنتيه على أن يأجره ثماني حجج.","القصص 14–28"],
      ["النار والرسالة والعصا","لما قضى موسى الأجل وسار بأهله آنس من جانب الطور نارًا فقال لأهله امكثوا إني آنست نارًا لعلي آتيكم منها بخبر أو جذوة من النار لعلكم تصطلون، فلما أتاها نودي من شاطئ الوادي الأيمن في البقعة المباركة من الشجرة: أن يا موسى إني أنا الله رب العالمين، وأن ألق عصاك، فلما رآها تهتز كأنها جان ولّى مدبرًا ولم يعقب، قال: يا موسى أقبل ولا تخف إنك من الآمنين، اسلك يدك في جيبك تخرج بيضاء من غير سوء. ودعا موسى: رب اشرح لي صدري ويسّر لي أمري واحلل عقدة من لساني يفقهوا قولي واجعل لي وزيرًا من أهلي هارون أخي اشدد به أزري وأشركه في أمري، فقال الله: قد أوتيت سؤلك يا موسى.","القصص 29–35، طه 9–36"],
      ["مواجهة فرعون والسحرة","قال فرعون: وما رب العالمين؟ قال موسى: رب السماوات والأرض وما بينهما إن كنتم موقنين، قال فرعون: لئن اتخذت إلهًا غيري لأجعلنك من المسجونين، قال موسى: أولو جئتك بشيء مبين؟ فألقى عصاه فإذا هي ثعبان مبين ونزع يده فإذا هي بيضاء للناظرين. فجمع فرعون السحرة ليوم الزينة وألقوا حبالهم وعصيهم فخيّل إليه من سحرهم أنها تسعى، فأوجس في نفسه خيفة موسى، فقال الله: لا تخف إنك أنت الأعلى وألق ما في يمينك تلقف ما صنعوا إنما صنعوا كيد ساحر ولا يفلح الساحر حيث أتى، فأُلقي السحرة سجدًا قالوا: آمنا برب هارون وموسى، فهددهم فرعون بتقطيع الأيدي والأرجل والصلب فقالوا: لا ضير إنا إلى ربنا منقلبون إنا نطمع أن يغفر لنا ربنا خطايانا أن كنا أول المؤمنين.","الشعراء 23–51، طه 56–76"],
      ["الآيات والبحر وغرق فرعون","أخذ الله آل فرعون بالسنين ونقص من الثمرات، وأرسل عليهم الطوفان والجراد والقمل والضفادع والدم آيات مفصلات فاستكبروا وكانوا قومًا مجرمين. ثم أوحى الله إلى موسى أن أسر بعبادي ليلًا، فأتبعهم فرعون بجنوده، فلما تراءى الجمعان قال أصحاب موسى: إنا لمدركون، قال: كلا إن معي ربي سيهدين، فأوحى الله إليه أن اضرب بعصاك البحر فانفلق فكان كل فرق كالطود العظيم، وأنجى الله موسى ومن معه أجمعين ثم أغرق الآخرين. وقال فرعون وهو يغرق: آمنت أنه لا إله إلا الذي آمنت به بنو إسرائيل وأنا من المسلمين، فقيل له: الآن وقد عصيت قبل وكنت من المفسدين، فاليوم ننجيك ببدنك لتكون لمن خلفك آية.","الأعراف 130–136، الشعراء 52–68، يونس 90–92"],
      ["العجل والألواح والتوراة","واعد الله موسى ثلاثين ليلة وأتمها بعشر فتم ميقات ربه أربعين ليلة، وكلّمه ربه على الطور وأنزل عليه الألواح فيها موعظة وتفصيل لكل شيء. وفي غيابه اتخذ قومه من حليهم عجلًا جسدًا له خوار أضلّهم به السامري، فلما رجع موسى غضبان أسفًا قال: بئسما خلفتموني من بعدي، وألقى الألواح وأخذ برأس أخيه هارون يجره إليه، ثم دعا ربه أن يغفر له ولأخيه ويدخلهما في رحمته، وحرق العجل ونسفه في اليم نسفًا وقال للسامري: اذهب فإن لك في الحياة أن تقول لا مساس.","الأعراف 142–154، طه 83–98"],
      ["البقرة والتيه والخضر","أمر الله بني إسرائيل على لسان موسى أن يذبحوا بقرة فشدّدوا في السؤال فشدّد الله عليهم حتى ذبحوها وما كادوا يفعلون، وضُرب القتيل ببعضها فأحياه الله وأخبر بقاتله. ولما رفضوا دخول الأرض المقدسة وقالوا: اذهب أنت وربك فقاتلا إنا هاهنا قاعدون، حرّمها الله عليهم أربعين سنة يتيهون في الأرض، وأنزل عليهم المن والسلوى وظلّل عليهم الغمام وفجّر لهم من الحجر اثنتي عشرة عينًا. ورحل موسى إلى مجمع البحرين ليتعلم من عبد من عباد الله آتاه الله رحمة من عنده وعلّمه من لدنه علمًا، فصاحبه وتعلّم منه أن فوق كل ذي علم عليم، كما في حديث البخاري ومسلم الطويل.","البقرة 67–73، المائدة 20–26، البقرة 57–60، الكهف 60–82"],
      ["قارون","كان قارون من قوم موسى فبغى عليهم وآتاه الله من الكنوز ما إن مفاتحه لتنوء بالعصبة أولي القوة، فقال له قومه: لا تفرح إن الله لا يحب الفرحين وابتغ فيما آتاك الله الدار الآخرة ولا تنس نصيبك من الدنيا، فخرج على قومه في زينته فتمنى الذين يريدون الحياة الدنيا مثل ما أوتي، فخسف الله به وبداره الأرض فما كان له من فئة ينصرونه من دون الله وما كان من المنتصرين.","القصص 76–82"]],
   l:["معية الله تكفي ولو كان البحر أمامك والعدو خلفك: كلا إن معي ربي سيهدين.","السحرة آمنوا في ساعة فثبتوا على الصلب؛ الإيمان الصادق لا تهزّه التهديدات.","طلب العلم ولو بالرحلة الطويلة من شأن الأنبياء."],
   x:"الرجل الصالح الذي زوّج موسى ابنته في مدين لم يسمِّه القرآن؛ قيل هو شعيب وقيل غيره، فلا نجزم. والعبد الذي صاحبه موسى في سورة الكهف سمّاه النبي ﷺ الخضر في الحديث الصحيح، واختلف العلماء هل هو نبي أم ولي، فلا نجزم بنبوته. وقرابة قارون من موسى غير ثابتة بنص، والثابت أنه من قومه."},
  {id:"harun",n:"هارون",t:"وزير موسى وأخوه النبي",p:"بني إسرائيل مع أخيه موسى",
   d:"شدّ الله به أزر موسى وأشركه في أمره، وثبت مع قومه حين عبدوا العجل ونهاهم عنه.",
   v:[["وَٱجْعَل لِّى وَزِيرًۭا مِّنْ أَهْلِى هَٰرُونَ أَخِى","سورة طه، الآيتان 29–30"]],
   s:[["وزيرًا لموسى","لما أُرسل موسى إلى فرعون دعا ربه: واجعل لي وزيرًا من أهلي هارون أخي اشدد به أزري وأشركه في أمري كي نسبحك كثيرًا ونذكرك كثيرًا إنك كنت بنا بصيرًا، فقال الله: قد أوتيت سؤلك يا موسى. وكان هارون أفصح لسانًا من موسى فأرسله الله معه ردءًا يصدّقه، وقال لهما: اذهبا إلى فرعون إنه طغى فقولا له قولًا لينًا لعله يتذكر أو يخشى.","طه 29–44، القصص 34"],
      ["موقفه من عبادة العجل","لما ذهب موسى لميقات ربه استخلف هارون على قومه وقال: اخلفني في قومي وأصلح ولا تتبع سبيل المفسدين، فلما عبد القوم العجل قال لهم هارون من قبل: يا قوم إنما فُتنتم به وإن ربكم الرحمن فاتبعوني وأطيعوا أمري، قالوا: لن نبرح عليه عاكفين حتى يرجع إلينا موسى. فلما رجع موسى وأخذ برأس أخيه يجره إليه قال هارون: يا ابن أم لا تأخذ بلحيتي ولا برأسي إني خشيت أن تقول فرّقت بين بني إسرائيل ولم ترقب قولي، فدعا موسى: رب اغفر لي ولأخي وأدخلنا في رحمتك وأنت أرحم الراحمين.","الأعراف 142، 150–151، طه 90–94"],
      ["سلام الله عليه","قال الله: سلام على موسى وهارون، إنا كذلك نجزي المحسنين، إنهما من عبادنا المؤمنين. وذكره الله في جملة الأنبياء الذين أوحى إليهم وهداهم واجتباهم.","الصافات 120–122، الأنعام 84، النساء 163"]],
   l:["القول اللين حتى مع الطغاة: فقولا له قولًا لينًا.","حفظ جماعة المسلمين من التفرق مقصد عظيم راعاه هارون.","اطلب من يعينك على الحق ولا تستحِ من ذلك."],
   x:"ما يُروى عن هارون غير ما في القرآن والحديث الصحيح لا نكتبه؛ الثابت أنه نبي وزير لأخيه ثبت على التوحيد ونهى قومه عن عبادة العجل."},
  {id:"dhulkifl",n:"ذو الكفل",t:"من الصابرين الأخيار",p:"لم يذكر القرآن قومه",
   d:"ذكره الله مع إسماعيل وإدريس فقال كل من الصابرين، ومع إسماعيل واليسع فقال وكل من الأخيار.",
   v:[["وَإِسْمَٰعِيلَ وَإِدْرِيسَ وَذَا ٱلْكِفْلِ ۖ كُلٌّۭ مِّنَ ٱلصَّٰبِرِينَ","سورة الأنبياء، الآية 85"]],
   s:[["ما ذكره القرآن عنه","لم يذكر القرآن من ذي الكفل إلا اسمه في موضعين: قال تعالى: «وَإِسْمَٰعِيلَ وَإِدْرِيسَ وَذَا ٱلْكِفْلِ ۖ كُلٌّۭ مِّنَ ٱلصَّٰبِرِينَ * وَأَدْخَلْنَٰهُمْ فِى رَحْمَتِنَآ ۖ إِنَّهُم مِّنَ ٱلصَّٰلِحِينَ»، وقال: «وَٱذْكُرْ إِسْمَٰعِيلَ وَٱلْيَسَعَ وَذَا ٱلْكِفْلِ ۖ وَكُلٌّۭ مِّنَ ٱلْأَخْيَارِ». فهو عند الله من الصابرين الصالحين الأخيار الذين أدخلهم في رحمته.","الأنبياء 85–86، ص 48"]],
   l:["الصبر والصلاح والخيرية أوصاف تكفي صاحبها عند الله ولو لم يعرف الناس قصته.","من الأدب مع كتاب الله أن نقف حيث وقف."],
   x:"هوية ذي الكفل وقصته وقومه لم تثبت في القرآن ولا في حديث صحيح؛ اختلف العلماء فيه اختلافًا كثيرًا، وكل ما يُروى من قصصه من الإسرائيليات فلا نكتبه كحقيقة، ونكتفي بما أثبته الله له من الصبر والصلاح."},
  {id:"dawud",n:"داود",t:"الملك النبي صاحب الزبور",p:"بني إسرائيل",
   d:"قتل جالوت وآتاه الله الملك والحكمة والزبور، وسخّر له الجبال والطير تسبّح معه وألان له الحديد.",
   v:[["وَلَقَدْ ءَاتَيْنَا دَاوُۥدَ مِنَّا فَضْلًۭا ۖ يَٰجِبَالُ أَوِّبِى مَعَهُۥ وَٱلطَّيْرَ ۖ وَأَلَنَّا لَهُ ٱلْحَدِيدَ","سورة سبأ، الآية 10"]],
   s:[["قتل جالوت","خرج داود مع طالوت لقتال جالوت وجنوده، ودعا المؤمنون: ربنا أفرغ علينا صبرًا وثبّت أقدامنا وانصرنا على القوم الكافرين، فهزموهم بإذن الله وقتل داود جالوت وآتاه الله الملك والحكمة وعلّمه مما يشاء.","البقرة 249–251"],
      ["الزبور والتسبيح والحديد","آتى الله داود الزبور، وسخّر الجبال يسبّحن معه بالعشي والإشراق والطير محشورة كل له أواب، وشدّد ملكه وآتاه الحكمة وفصل الخطاب، وألان له الحديد وأمره أن يعمل سابغات — دروعًا واسعة — ويقدّر في السرد، فكان يأكل من عمل يده كما قال النبي ﷺ: ما أكل أحد طعامًا قط خيرًا من أن يأكل من عمل يده، وإن نبي الله داود كان يأكل من عمل يده.","النساء 163، ص 17–20، سبأ 10–11، ورواه البخاري"],
      ["عبادته وصيامه","قال النبي ﷺ: أحب الصيام إلى الله صيام داود، كان يصوم يومًا ويفطر يومًا، وأحب الصلاة إلى الله صلاة داود، كان ينام نصف الليل ويقوم ثلثه وينام سدسه.","رواه البخاري ومسلم"],
      ["الخصمان في المحراب","قصّ الله أن خصمين تسوّرا المحراب على داود ففزع منهم، قالوا: لا تخف خصمان بغى بعضنا على بعض فاحكم بيننا بالحق ولا تشطط واهدنا إلى سواء الصراط، فحكم داود بينهما ثم ظن أنما فتناه فاستغفر ربه وخرّ راكعًا وأناب، فغفر الله له وإن له عند الله لزلفى وحسن مآب، وقال له: يا داود إنا جعلناك خليفة في الأرض فاحكم بين الناس بالحق ولا تتبع الهوى فيضلك عن سبيل الله.","ص 21–26"]],
   l:["الملك والقوة مع العبادة والتواضع والعمل باليد.","أحب الصيام والصلاة إلى الله ما كان عليه داود: اعتدال ودوام.","إذا أخطأت فاستغفر وخرّ راكعًا وأنب كما فعل داود."],
   x:"تفاصيل قصة الخصمين المشهورة في كتب التفسير من الإسرائيليات التي لا تليق بنبي، فلا نذكر منها إلا ما في القرآن: أنه حكم ثم استغفر وأناب فغفر الله له."},
  {id:"sulayman",n:"سليمان",t:"الملك النبي الذي عُلّم منطق الطير",p:"بني إسرائيل وملكة سبأ",
   d:"سخّر الله له الريح والجن وعلّمه منطق الطير، وجاءته ملكة سبأ مسلمة لله رب العالمين.",
   v:[["فَتَبَسَّمَ ضَاحِكًۭا مِّن قَوْلِهَا وَقَالَ رَبِّ أَوْزِعْنِىٓ أَنْ أَشْكُرَ نِعْمَتَكَ ٱلَّتِىٓ أَنْعَمْتَ عَلَىَّ وَعَلَىٰ وَٰلِدَىَّ وَأَنْ أَعْمَلَ صَٰلِحًۭا تَرْضَىٰهُ وَأَدْخِلْنِى بِرَحْمَتِكَ فِى عِبَادِكَ ٱلصَّٰلِحِينَ","سورة النمل، الآية 19"]],
   s:[["الفهم والحكم","فهّمه الله القضية التي اختلف فيها مع أبيه داود في غنم القوم التي نفشت في الحرث، وآتى كليهما حكمًا وعلمًا، وسخّر مع داود الجبال يسبّحن والطير. ودعا سليمان ربه: رب اغفر لي وهب لي ملكًا لا ينبغي لأحد من بعدي إنك أنت الوهاب، فسخّر الله له الريح تجري بأمره رخاء حيث أصاب، والشياطين كل بنّاء وغوّاص وآخرين مقرّنين في الأصفاد، وأسال له عين القطر، وكان الجن يعملون له ما يشاء من محاريب وتماثيل وجفان كالجواب وقدور راسيات.","الأنبياء 78–82، ص 35–38، سبأ 12–13"],
      ["النملة والهدهد","حُشر لسليمان جنوده من الجن والإنس والطير فهم يوزعون، حتى إذا أتوا على وادي النمل قالت نملة: يا أيها النمل ادخلوا مساكنكم لا يحطمنكم سليمان وجنوده وهم لا يشعرون، فتبسّم ضاحكًا من قولها ودعا ربه أن يوزعه شكر نعمته. وتفقّد الطير فقال: ما لي لا أرى الهدهد أم كان من الغائبين؟ فجاءه الهدهد بنبأ يقين: إني وجدت امرأة تملكهم وأوتيت من كل شيء ولها عرش عظيم، وجدتها وقومها يسجدون للشمس من دون الله.","النمل 16–26"],
      ["ملكة سبأ والعرش","بعث سليمان إليها بكتاب: بسم الله الرحمن الرحيم ألا تعلوا عليّ وأتوني مسلمين، فأرسلت إليه بهدية فردّها وقال: أتمدونن بمال فما آتاني الله خير مما آتاكم، ثم قال: يا أيها الملأ أيكم يأتيني بعرشها قبل أن يأتوني مسلمين؟ فجاء به الذي عنده علم من الكتاب قبل أن يرتد إليه طرفه، فلما رآه مستقرًا عنده قال: هذا من فضل ربي ليبلوني أأشكر أم أكفر. فلما جاءت قيل لها ادخلي الصرح فلما رأته حسبته لجة وكشفت عن ساقيها، قال: إنه صرح ممرد من قوارير، قالت: رب إني ظلمت نفسي وأسلمت مع سليمان لله رب العالمين.","النمل 27–44"],
      ["موته على عصاه","لما قضى الله على سليمان الموت ما دلّ الجن على موته إلا دابة الأرض تأكل منسأته — عصاه — فلما خرّ تبيّنت الجن أن لو كانوا يعلمون الغيب ما لبثوا في العذاب المهين، فعلم الناس أن الجن لا يعلمون الغيب.","سبأ 14"]],
   l:["النعمة العظيمة ابتلاء: أأشكر أم أكفر، ومن شكر فإنما يشكر لنفسه.","الملك الحقيقي أن تُسلم لله لا أن يسجد لك الناس.","حتى النملة تُسمع وتُرحم في ملك العادل."],
   x:"اسم ملكة سبأ المشهور «بلقيس» لم يرد في القرآن ولا في حديث صحيح، فلا نجزم به. وقصة الخاتم المشهورة في فتنة سليمان من الإسرائيليات؛ الثابت في القرآن: «وَلَقَدْ فَتَنَّا سُلَيْمَٰنَ وَأَلْقَيْنَا عَلَىٰ كُرْسِيِّهِۦ جَسَدًا ثُمَّ أَنَابَ» ص 34."},
  {id:"ilyas",n:"إلياس",t:"من المرسلين وسلام الله عليه",p:"قومه عبدة بعل",
   d:"دعا قومه أن يتركوا عبادة بعل ويدعوا الله أحسن الخالقين، فكذبوه فكانوا من المحضرين.",
   v:[["سَلَٰمٌ عَلَىٰٓ إِلْ يَاسِينَ","سورة الصافات، الآية 130"]],
   s:[["دعوته قومه","قال إلياس لقومه: ألا تتقون؟ أتدعون بعلًا وتذرون أحسن الخالقين، الله ربكم ورب آبائكم الأولين. فكذبوه فإنهم لمحضرون إلا عباد الله المخلصين، وترك الله عليه في الآخرين: سلام على إل ياسين، إنا كذلك نجزي المحسنين إنه من عبادنا المؤمنين.","الصافات 123–132"],
      ["ذكره في القرآن","ذكره الله في جملة الأنبياء الذين هداهم واجتباهم وفضّلهم على العالمين، فقال: «وَزَكَرِيَّا وَيَحْيَىٰ وَعِيسَىٰ وَإِلْيَاسَ ۖ كُلٌّۭ مِّنَ ٱلصَّٰلِحِينَ».","الأنعام 85"]],
   l:["الدعوة إلى الله أحسن الخالقين وترك كل معبود سواه.","سلام الله على عباده المحسنين المؤمنين."],
   x:"تفاصيل قصة إلياس مع قومه وملوكهم في كتب التاريخ من الإسرائيليات، فلا نذكر إلا ما في القرآن. و«إل ياسين» في الآية هو إلياس عليه السلام عند جمهور المفسرين."},
  {id:"alyasa",n:"اليسع",t:"من الأخيار المصطفين",p:"لم يذكر القرآن قومه",
   d:"ذكره الله مع إسماعيل وذي الكفل فقال وكل من الأخيار، وفضّله على العالمين.",
   v:[["وَٱذْكُرْ إِسْمَٰعِيلَ وَٱلْيَسَعَ وَذَا ٱلْكِفْلِ ۖ وَكُلٌّۭ مِّنَ ٱلْأَخْيَارِ","سورة ص، الآية 48"]],
   s:[["ما ذكره القرآن عنه","قال الله: «وَٱذْكُرْ إِسْمَٰعِيلَ وَٱلْيَسَعَ وَذَا ٱلْكِفْلِ ۖ وَكُلٌّۭ مِّنَ ٱلْأَخْيَارِ»، وذكره في سورة الأنعام في جملة الأنبياء الذين هداهم الله واجتباهم إلى صراط مستقيم وفضّلهم على العالمين: «وَإِسْمَٰعِيلَ وَٱلْيَسَعَ وَيُونُسَ وَلُوطًا ۚ وَكُلًّا فَضَّلْنَا عَلَى ٱلْعَٰلَمِينَ».","ص 48، الأنعام 86"]],
   l:["الخيرية عند الله أعظم من شهرة القصة عند الناس.","نقف عند حد ما أخبر الله به ولا نتكلف ما سكت عنه."],
   x:"قصة اليسع وقومه لم ترد في القرآن ولا في حديث صحيح، وما يُروى عنه من الإسرائيليات فلا نكتبه كحقيقة."},
  {id:"yunus",n:"يونس",t:"ذو النون وصاحب الحوت",p:"قومه الذين آمنوا فمُتّعوا إلى حين",
   d:"ذهب مغاضبًا فالتقمه الحوت، فنادى في الظلمات فنجّاه الله، وآمن قومه فرفع الله عنهم العذاب.",
   v:[["وَذَا ٱلنُّونِ إِذ ذَّهَبَ مُغَٰضِبًۭا فَظَنَّ أَن لَّن نَّقْدِرَ عَلَيْهِ فَنَادَىٰ فِى ٱلظُّلُمَٰتِ أَن لَّآ إِلَٰهَ إِلَّآ أَنتَ سُبْحَٰنَكَ إِنِّى كُنتُ مِنَ ٱلظَّٰلِمِينَ","سورة الأنبياء، الآية 87"]],
   s:[["ذهابه مغاضبًا والحوت","ذهب يونس مغاضبًا قومه قبل أن يأذن الله له، فظن أن لن يقدّر الله عليه، فركب الفلك المشحون فساهم فكان من المدحضين، فالتقمه الحوت وهو مليم، فلولا أنه كان من المسبحين للبث في بطنه إلى يوم يبعثون.","الأنبياء 87، الصافات 139–144، القلم 48"],
      ["دعاؤه في الظلمات","نادى في الظلمات: لا إله إلا أنت سبحانك إني كنت من الظالمين، فاستجاب الله له ونجّاه من الغم، وقال: وكذلك ننجي المؤمنين. فنبذه الله بالعراء وهو سقيم وأنبت عليه شجرة من يقطين.","الأنبياء 87–88، الصافات 145–146"],
      ["إيمان قومه","أرسله الله إلى مئة ألف أو يزيدون فآمنوا فمتّعهم الله إلى حين، وما كانت قرية آمنت فنفعها إيمانها إلا قوم يونس لما آمنوا كشف الله عنهم عذاب الخزي في الحياة الدنيا ومتّعهم إلى حين.","الصافات 147–148، يونس 98"],
      ["فضل دعائه","قال النبي ﷺ: دعوة ذي النون إذ دعا وهو في بطن الحوت: لا إله إلا أنت سبحانك إني كنت من الظالمين، فإنه لم يدع بها رجل مسلم في شيء قط إلا استجاب الله له. وقال ﷺ: لا ينبغي لعبد أن يقول أنا خير من يونس بن متى.","رواه الترمذي وصححه أهل العلم (الدعوة)، ورواه البخاري ومسلم (لا ينبغي لعبد)"]],
   l:["التسبيح والاعتراف بالظلم مفتاح الفرج من كل غم.","لا تترك موضعك الذي أقامك الله فيه قبل أن يأذن لك.","توبة قوم كاملين رفعت عنهم العذاب؛ باب التوبة مفتوح."],
   x:"اسم القرية التي أُرسل إليها يونس «نينوى» مشهور في كتب التاريخ ولم يرد في القرآن ولا في حديث صحيح، فلا نجزم به؛ الثابت أن قومه آمنوا فكشف الله عنهم العذاب."},
  {id:"zakariya",n:"زكريا",t:"كافل مريم وداعي ربه في المحراب",p:"بني إسرائيل",
   d:"كفل مريم ورأى رزق الله عندها، فدعا ربه على الكبر أن يهب له ذرية طيبة فبشّره بيحيى.",
   v:[["هُنَالِكَ دَعَا زَكَرِيَّا رَبَّهُۥ ۖ قَالَ رَبِّ هَبْ لِى مِن لَّدُنكَ ذُرِّيَّةًۭ طَيِّبَةً ۖ إِنَّكَ سَمِيعُ ٱلدُّعَآءِ","سورة آل عمران، الآية 38"]],
   s:[["كفالة مريم","كفل زكريا مريم عليها السلام، وكلما دخل عليها المحراب وجد عندها رزقًا، قال: يا مريم أنى لك هذا؟ قالت: هو من عند الله إن الله يرزق من يشاء بغير حساب. فعند ذلك دعا زكريا ربه أن يهب له من لدنه ذرية طيبة إنه سميع الدعاء.","آل عمران 37–38"],
      ["دعاؤه على الكبر","نادى ربه نداء خفيًا قال: رب إني وهن العظم مني واشتعل الرأس شيبًا ولم أكن بدعائك رب شقيًا، وإني خفت الموالي من ورائي وكانت امرأتي عاقرًا فهب لي من لدنك وليًا يرثني ويرث من آل يعقوب واجعله رب رضيًا. فنادته الملائكة وهو قائم يصلي في المحراب أن الله يبشرك بيحيى مصدقًا بكلمة من الله وسيدًا وحصورًا ونبيًا من الصالحين، قال: رب أنى يكون لي غلام وقد بلغني الكبر وامرأتي عاقر؟ قال: كذلك الله يفعل ما يشاء.","مريم 2–9، آل عمران 39–40"],
      ["آيته أن لا يكلم الناس ثلاثًا","قال: رب اجعل لي آية، قال: آيتك ألا تكلم الناس ثلاثة أيام إلا رمزًا واذكر ربك كثيرًا وسبّح بالعشي والإبكار، وفي سورة مريم: آيتك ألا تكلم الناس ثلاث ليال سويًا، فخرج على قومه من المحراب فأوحى إليهم أن سبّحوا بكرة وعشيًا.","آل عمران 41، مريم 10–11"]],
   l:["الدعاء الخفي في المحراب لا يخيب ولو وهن العظم واشتعل الرأس شيبًا.","رؤية نعمة الله على غيرك تحرّك قلبك لطلبها من الله لا لحسده."],
   x:"ما يُروى عن قتل زكريا ونشره بالمنشار من الإسرائيليات التي لم تثبت بنص صحيح، فلا نكتبه؛ الثابت دعاؤه وبشارته بيحيى وكفالته لمريم."},
  {id:"yahya",n:"يحيى",t:"سيد وحصور ونبي من الصالحين",p:"بني إسرائيل",
   d:"سمّاه الله بنفسه اسمًا لم يجعل له من قبل سميًا، وآتاه الحكم صبيًا وكان برًا بوالديه تقيًا.",
   v:[["يَٰيَحْيَىٰ خُذِ ٱلْكِتَٰبَ بِقُوَّةٍۢ ۖ وَءَاتَيْنَٰهُ ٱلْحُكْمَ صَبِيًّۭا","سورة مريم، الآية 12"]],
   s:[["تسمية الله له","قال الله لأبيه زكريا: يا زكريا إنا نبشرك بغلام اسمه يحيى لم نجعل له من قبل سميًا، فكان اسمه من عند الله لم يُسمَّ به أحد قبله. وبشّرت الملائكة زكريا به مصدقًا بكلمة من الله وسيدًا وحصورًا ونبيًا من الصالحين.","مريم 7، آل عمران 39"],
      ["الحكم صبيًا وصفاته","قال الله له: يا يحيى خذ الكتاب بقوة، وآتاه الحكم صبيًا وحنانًا من لدنه وزكاة وكان تقيًا وبرًا بوالديه ولم يكن جبارًا عصيًا، وسلام عليه يوم وُلد ويوم يموت ويوم يُبعث حيًا. وذكره الله مع زكريا وعيسى وإلياس فقال كل من الصالحين، وذكره فيمن أوحى إليهم من الأنبياء.","مريم 12–15، الأنعام 85، النساء 163"]],
   l:["خذ الكتاب بقوة: جدّ في تعلم دينك والعمل به من صغرك.","البر بالوالدين والتقى والحنان صفات من آتاه الله الحكم."],
   x:"قتل يحيى المشهور في كتب التاريخ لم يذكره القرآن ولا ثبت في حديث صحيح صريح، فلا نجزم بتفاصيله؛ الثابت ما وصفه الله به من الصلاح والتقى والبر."},
  {id:"isa",n:"عيسى",t:"كلمة الله وروحه ورسوله إلى بني إسرائيل",p:"بني إسرائيل",
   d:"وُلد من مريم بمعجزة وتكلم في المهد، وأيّده الله بالبينات، وما قتلوه وما صلبوه بل رفعه الله إليه.",
   v:[["قَالَ إِنِّى عَبْدُ ٱللَّهِ ءَاتَىٰنِىَ ٱلْكِتَٰبَ وَجَعَلَنِى نَبِيًّۭا","سورة مريم، الآية 30"]],
   s:[["مريم وولادته","اصطفى الله مريم وطهّرها واصطفاها على نساء العالمين، وبشّرتها الملائكة بكلمة منه اسمه المسيح عيسى ابن مريم وجيهًا في الدنيا والآخرة ومن المقربين، ويكلم الناس في المهد وكهلًا ومن الصالحين، قالت: رب أنى يكون لي ولد ولم يمسسني بشر؟ قال: كذلك الله يخلق ما يشاء إذا قضى أمرًا فإنما يقول له كن فيكون. فحملته وانتبذت به مكانًا قصيًا، فأجاءها المخاض إلى جذع النخلة فقالت: يا ليتني مت قبل هذا وكنت نسيًا منسيًا، فناداها من تحتها ألا تحزني قد جعل ربك تحتك سريًا وهزّي إليك بجذع النخلة تساقط عليك رطبًا جنيًا فكلي واشربي وقرّي عينًا.","آل عمران 42–47، مريم 16–26"],
      ["كلامه في المهد","أتت به قومها تحمله قالوا: يا مريم لقد جئت شيئًا فريًا، يا أخت هارون ما كان أبوك امرأ سوء وما كانت أمك بغيًا، فأشارت إليه، قالوا: كيف نكلم من كان في المهد صبيًا؟ قال عيسى: إني عبد الله آتاني الكتاب وجعلني نبيًا وجعلني مباركًا أين ما كنت وأوصاني بالصلاة والزكاة ما دمت حيًا وبرًا بوالدتي ولم يجعلني جبارًا شقيًا، والسلام عليّ يوم وُلدت ويوم أموت ويوم أُبعث حيًا.","مريم 27–33"],
      ["معجزاته بإذن الله","أيّده الله بالبينات وروح القدس، فكان يخلق من الطين كهيئة الطير فينفخ فيه فيكون طيرًا بإذن الله، ويبرئ الأكمه والأبرص ويحيي الموتى بإذن الله، وينبئهم بما يأكلون وما يدخرون في بيوتهم، وأنزل الله عليه المائدة من السماء لما طلبها الحواريون لتطمئن قلوبهم. وكان يقول: إن الله ربي وربكم فاعبدوه هذا صراط مستقيم، ومبشرًا برسول يأتي من بعده اسمه أحمد.","آل عمران 49–51، المائدة 110–115، الصف 6"],
      ["ما قتلوه وما صلبوه","مكر به الذين كفروا ومكر الله والله خير الماكرين، وقال الله له: يا عيسى إني متوفيك ورافعك إليّ ومطهرك من الذين كفروا وجاعل الذين اتبعوك فوق الذين كفروا إلى يوم القيامة. وقال تعالى عن اليهود: وما قتلوه وما صلبوه ولكن شُبّه لهم، وإن الذين اختلفوا فيه لفي شك منه ما لهم به من علم إلا اتباع الظن وما قتلوه يقينًا بل رفعه الله إليه وكان الله عزيزًا حكيمًا.","آل عمران 54–55، النساء 157–158"],
      ["حقيقته ونزوله آخر الزمان","قال الله: إن مثل عيسى عند الله كمثل آدم خلقه من تراب ثم قال له كن فيكون، وقال: لن يستنكف المسيح أن يكون عبدًا لله ولا الملائكة المقربون. وهو من أولي العزم من الرسل. وأخبر النبي ﷺ أنه ينزل آخر الزمان حكمًا عدلًا فيكسر الصليب ويقتل الخنزير ويضع الجزية ويفيض المال حتى لا يقبله أحد.","آل عمران 59، النساء 172، الأحزاب 7، ورواه البخاري ومسلم"]],
   l:["عيسى عبد الله ورسوله وكلمته ألقاها إلى مريم وروح منه، لا إله ولا ابن إله.","معجزات الأنبياء بإذن الله وحده، فلا تُصرف العبادة لغيره.","الله يرفع أولياءه ويطهّرهم ممن كفر بهم."],
   x:"تفاصيل كثيرة عن عيسى ومريم في كتب أهل الكتاب لم تثبت عندنا بنص صحيح فلا نكتبها؛ الثابت ما في القرآن والحديث الصحيح، ومنه أن مريم من خير نساء العالمين، رواه البخاري ومسلم."},
  {id:"muhammad",n:"محمد ﷺ",t:"خاتم الأنبياء وسيد ولد آدم",p:"مكة ثم المدينة، ورسالته إلى الناس كافة",
   d:"بُعث على رأس أربعين سنة، ودعا بمكة ثلاث عشرة سنة، ثم هاجر إلى المدينة فأقام دولة الإسلام، وتوفي ﷺ وقد بلّغ الرسالة وأدى الأمانة.",
   v:[["مَّا كَانَ مُحَمَّدٌ أَبَآ أَحَدٍۢ مِّن رِّجَالِكُمْ وَلَٰكِن رَّسُولَ ٱللَّهِ وَخَاتَمَ ٱلنَّبِيِّۦنَ ۗ وَكَانَ ٱللَّهُ بِكُلِّ شَىْءٍ عَلِيمًۭا","سورة الأحزاب، الآية 40"],
      ["وَإِنَّكَ لَعَلَىٰ خُلُقٍ عَظِيمٍۢ","سورة القلم، الآية 4"]],
   s:[["نسبه ومولده ونشأته","هو محمد بن عبد الله بن عبد المطلب بن هاشم من قريش، وُلد بمكة عام الفيل يتيم الأب، وماتت أمه آمنة وهو صغير، فكفله جده عبد المطلب ثم عمه أبو طالب. وأرضعته حليمة السعدية في بني سعد كما هو مشهور في كتب السيرة، وفي صغره شقّ الملائكة صدره واستخرجوا علقة وقالوا: هذا حظ الشيطان منك، ثم غسلوا قلبه في طست من ذهب بماء زمزم، كما رواه مسلم عن أنس رضي الله عنه. ونشأ على أكمل الأخلاق حتى سمّاه قومه الصادق الأمين، ورعى الغنم، وتاجر بمال خديجة بنت خويلد رضي الله عنها ثم تزوجها وكانت أول من آمن به.","سيرة ابن هشام، ورواه مسلم (شق الصدر)"],
      ["بدء الوحي في غار حراء","حُبّب إليه الخلاء فكان يتحنّث في غار حراء الليالي ذوات العدد، حتى جاءه الحق وهو في الغار فقال له الملك: اقرأ، قال: ما أنا بقارئ، فغطّه ثلاثًا ثم قال: اقرأ باسم ربك الذي خلق خلق الإنسان من علق اقرأ وربك الأكرم الذي علّم بالقلم علّم الإنسان ما لم يعلم. فرجع إلى خديجة يرجف فؤاده فقال: زمّلوني زمّلوني، فزمّلوه حتى ذهب عنه الروع، فأخبرها الخبر فقالت: كلا والله ما يخزيك الله أبدًا، إنك لتصل الرحم وتحمل الكلّ وتكسب المعدوم وتقري الضيف وتعين على نوائب الحق. ثم انقطع الوحي فترة حتى حزن، ثم نزل: يا أيها المدثر قم فأنذر وربك فكبّر.","رواه البخاري ومسلم عن عائشة رضي الله عنها، والعلق 1–5، والمدثر 1–3"],
      ["الدعوة بمكة والاضطهاد","دعا إلى التوحيد سرًا ثلاث سنين فآمن به خديجة وأبو بكر وعلي وزيد وغيرهم من السابقين، ثم جهر بالدعوة فعاداه قومه وآذوه وآذوا أصحابه، فأمرهم بالهجرة إلى الحبشة عند النجاشي الملك العادل. ومات عمه أبو طالب وزوجته خديجة في عام واحد سُمّي عام الحزن، وخرج إلى الطائف يدعو أهلها فردّوه أقبح رد، فدعا ربه دعاءه المشهور: اللهم إليك أشكو ضعف قوتي وقلة حيلتي وهواني على الناس. وكان يقول لقومه: قولوا لا إله إلا الله تفلحوا.","سيرة ابن هشام، وروى البخاري ومسلم أذى قريش له وصبره"],
      ["الإسراء والمعراج","أسرى الله بعبده ليلًا من المسجد الحرام إلى المسجد الأقصى الذي بارك حوله ليريه من آياته، ثم عُرج به إلى السماوات العلا ففرض الله عليه وعلى أمته الصلوات الخمس، ورأى من آيات ربه الكبرى، ولقي الأنبياء في السماوات وصلّى بهم إمامًا في بيت المقدس.","الإسراء 1، النجم 1–18، ورواه البخاري ومسلم"],
      ["بيعة العقبة والهجرة إلى المدينة","عرض نفسه على القبائل في المواسم حتى بايعه نفر من أهل يثرب عند العقبة على الإسلام، وبعث معهم مصعب بن عمير يعلّمهم، ففشا الإسلام في المدينة. ولما أذن الله له بالهجرة خرج مع أبي بكر رضي الله عنه واختفيا في غار ثور ثلاث ليال، وقال لصاحبه وهما في الغار: لا تحزن إن الله معنا، فأنزل الله سكينته عليه وأيّده بجنود لم تروها. ووصل المدينة فاستقبله أهلها بالفرح، فبنى مسجده وآخى بين المهاجرين والأنصار وأقام مجتمع الإسلام.","التوبة 40، ورواه البخاري (الهجرة والغار)، وسيرة ابن هشام"],
      ["بدر وأحد والخندق","في السنة الثانية للهجرة كانت غزوة بدر الكبرى فنصر الله المسلمين وهم قلة على جيش قريش، قال تعالى: ولقد نصركم الله ببدر وأنتم أذلة فاتقوا الله لعلكم تشكرون. وفي السنة الثالثة كانت أحد فأصاب المسلمين ما أصابهم لمخالفة الرماة أمره ﷺ، وجرح وجهه وكسرت رباعيته وهو يدعو قومه إلى الله. وفي السنة الخامسة تحزّبت الأحزاب على المدينة فحفر المسلمون الخندق بمشورة سلمان الفارسي، وردّ الله الذين كفروا بغيظهم لم ينالوا خيرًا وكفى الله المؤمنين القتال.","آل عمران 123، 152، الأحزاب 9–25، ورواه البخاري ومسلم"],
      ["الحديبية وخيبر وفتح مكة","في السنة السادسة خرج معتمرًا فصدّته قريش فعقد معهم صلح الحديبية الذي سمّاه الله فتحًا مبينًا، وفي السابعة فتح خيبر، وفي الثامنة نقضت قريش العهد فخرج إلى مكة ففتحها ودخلها متواضعًا مطأطئ الرأس، وعفا عن أهلها وقال: اذهبوا فأنتم الطلقاء، وطهّر الكعبة من الأصنام وهو يقول: جاء الحق وزهق الباطل إن الباطل كان زهوقًا. ثم كانت حنين والطائف وتبوك، ودخل الناس في دين الله أفواجًا.","الفتح 1، الإسراء 81، ورواه البخاري ومسلم، وسيرة ابن هشام"],
      ["حجة الوداع ووفاته ﷺ","في السنة العاشرة حجّ حجة الوداع وخطب الناس خطبته الجامعة: إن دماءكم وأموالكم عليكم حرام كحرمة يومكم هذا في شهركم هذا في بلدكم هذا، وأوصى بالنساء خيرًا، وقال: تركت فيكم ما لن تضلوا بعده إن اعتصمتم به كتاب الله، ثم قال: اللهم هل بلّغت؟ قالوا: نعم، قال: اللهم اشهد. ونزل قوله تعالى: اليوم أكملت لكم دينكم وأتممت عليكم نعمتي ورضيت لكم الإسلام دينًا. وتوفي ﷺ بالمدينة في ربيع الأول من السنة الحادية عشرة للهجرة، ودُفن في حجرة عائشة رضي الله عنها حيث قُبض، وقام أبو بكر في الناس فقال: من كان يعبد محمدًا فإن محمدًا قد مات، ومن كان يعبد الله فإن الله حي لا يموت.","المائدة 3، ورواه مسلم (حجة الوداع)، ورواه البخاري (وفاته وخطبة أبي بكر)"],
      ["أخلاقه وشمائله","قال الله عنه: وإنك لعلى خلق عظيم، وقال: لقد كان لكم في رسول الله أسوة حسنة لمن كان يرجو الله واليوم الآخر وذكر الله كثيرًا. وسُئلت عائشة رضي الله عنها عن خلقه فقالت: كان خلقه القرآن. وكان أجود الناس بالخير، وأشجعهم، وأرحمهم، وما ضرب بيده شيئًا قط إلا أن يجاهد في سبيل الله، وما انتقم لنفسه قط إلا أن تُنتهك حرمة الله فينتقم لله. وقال ﷺ: إنما بُعثت لأتمم مكارم الأخلاق.","القلم 4، الأحزاب 21، ورواه مسلم (خلقه القرآن)، ورواه البخاري ومسلم (جوده وشجاعته)"],
      ["من معجزاته الثابتة","أعظم معجزاته القرآن الذي تحدى الله به الإنس والجن أن يأتوا بمثله فعجزوا. وانشق القمر في عهده فرآه الناس فقال ﷺ: اشهدوا، وأسرى الله به إلى بيت المقدس وعرج به إلى السماء، ونبع الماء من بين أصابعه يوم الحديبية فتوضأ القوم وشربوا وهم ألف وأربعمئة، وكثّر الطعام القليل حتى شبع منه الجمع الغفير، وكل ذلك ثابت في الصحيحين.","الإسراء 88، القمر 1–2، ورواه البخاري ومسلم"],
      ["أهله وذريته","تزوج خديجة رضي الله عنها فأنجبت له القاسم وعبد الله وزينب ورقية وأم كلثوم وفاطمة رضي الله عنهم، ومات أبناؤه الذكور صغارًا، وأنجب من مارية القبطية إبراهيم فمات صغيرًا أيضًا، وقال ﷺ عند موته: إن العين تدمع والقلب يحزن ولا نقول إلا ما يرضي ربنا وإنا بفراقك يا إبراهيم لمحزونون. وبقيت ذريته من ابنته فاطمة رضي الله عنها سيدة نساء أهل الجنة.","سيرة ابن هشام، ورواه البخاري ومسلم (موت إبراهيم وفضل فاطمة)"]],
   l:["كان خلقه القرآن: اقرأه وتخلّق به تكن أقرب الناس منه مجلسًا يوم القيامة.","الصبر على الأذى في سبيل الدعوة والعفو عند المقدرة سيرته ﷺ كلها.","لا تحزن إن الله معنا: معية الله لعباده المؤمنين في الشدائد."],
   x:"يوم مولده ﷺ من شهر ربيع الأول مختلف فيه، والمشهور الثاني عشر، فلا نجزم بيوم بعينه، والثابت أنه وُلد عام الفيل وبُعث على رأس أربعين سنة ودعا بمكة ثلاث عشرة سنة وتوفي بالمدينة سنة إحدى عشرة للهجرة، رواه البخاري ومسلم. وسنّ خديجة رضي الله عنها عند زواجها مختلف فيه فلم نذكره."}
  ];

  /* فصول موسّعة تُضم إلى فصول كل نبي: تجمع بقية مواضع ذكره في القرآن
     عبر السور مرتبة كقصة، والصحيح من الحديث، ووفاته إن ثبتت، وما لم
     يثبت يُصرَّح به. لا إسرائيليات ولا ضعيف ولا مخترع. */
  var PROPHET_MORE={
  adam:[
   ["من أي شيء خُلق آدم؟","جمع القرآن أوصاف خلق آدم في مواضع: خلقه الله من تراب، ومن طين، ومن طين لازب، ومن صلصال من حمأ مسنون، ومن صلصال كالفخار، ثم نفخ فيه من روحه وسوّاه بشرًا. وليس بينها تعارض؛ هي مراحل أصل واحد: تراب بُلّ فصار طينًا، ثم صلصالًا يابسًا، ثم سوّاه الله ونفخ فيه الروح فكان بشرًا حيًا. وقال تعالى: «إِنَّ مَثَلَ عِيسَىٰ عِندَ ٱللَّهِ كَمَثَلِ ءَادَمَ ۖ خَلَقَهُۥ مِن تُرَابٍۢ ثُمَّ قَالَ لَهُۥ كُن فَيَكُونُ».","آل عمران 59، الصافات 11، الحجر 26 و28–29، الرحمن 14، المؤمنون 12"],
   ["العهد والنسيان والتحذير من العدو","عهد الله إلى آدم من قبل ألا يقرب الشجرة فنسي ولم يجد له عزمًا، وحذّره هو وزوجه أن إبليس عدو لهما فلا يخرجنهما من الجنة فتشقى، وبيّن له أن له في الجنة ألا يجوع فيها ولا يعرى وأنه لا يظمأ فيها ولا يضحى، فوسوس إليه الشيطان قال: يا آدم هل أدلك على شجرة الخلد وملك لا يبلى؟ فأكلا منها فبدت لهما سوءاتهما، ثم اجتباه ربه فتاب عليه وهدى. فكانت زلّة آدم عن نسيان ووسوسة لا عن استكبار كإبليس، فتاب فتاب الله عليه.","طه 115–122"],
   ["تكريم بني آدم وذريته","كرّم الله بني آدم فحملهم في البر والبحر ورزقهم من الطيبات وفضّلهم على كثير ممن خلق تفضيلًا، وأنزل عليهم لباسًا يواري سوءاتهم وريشًا ولباس التقوى ذلك خير، وحذّرهم أن يفتنهم الشيطان كما أخرج أبويهم من الجنة. وأخذ الله من ذرية آدم من ظهورهم ذريتهم وأشهدهم على أنفسهم: ألست بربكم؟ قالوا بلى شهدنا، لئلا يقولوا يوم القيامة إنا كنا عن هذا غافلين. واصطفى الله آدم ونوحًا وآل إبراهيم وآل عمران على العالمين، وذكره فيمن أنعم الله عليهم من النبيين من ذرية آدم ممن هدى واجتبى.","الإسراء 70، الأعراف 26–27 و172، آل عمران 33، مريم 58"],
   ["احتجاج موسى وآدم عليهما السلام","في الحديث الصحيح أن موسى قال لآدم: يا آدم أنت أبونا خيّبتنا وأخرجتنا من الجنة، فقال له آدم: يا موسى اصطفاك الله بكلامه وخطّ لك بيده، أتلومني على أمر قدّر الله عليّ قبل أن يخلقني بأربعين سنة؟ فحجّ آدم موسى. وليس في الحديث احتجاج بالقدر على ترك الطاعة، بل على مصيبة وقعت وتاب منها صاحبها، كما قرر أهل العلم.","رواه البخاري ومسلم"],
   ["وفاته وما لم يثبت عنه","لم يذكر القرآن ولا الحديث الصحيح عمر آدم عند موته ولا مكان قبره ولا تفاصيل حياته في الأرض بعد الهبوط، فلا نجزم بشيء من ذلك. والثابت أنه أول البشر وأول الأنبياء، وأن الله علّمه الأسماء وتاب عليه، وأن ذريته انتشرت في الأرض من بعده، وأنه يأتيه الناس يوم القيامة في حديث الشفاعة فيعتذر ويقول: نفسي نفسي، اذهبوا إلى غيري.","البقرة 30–37، ورواه البخاري ومسلم في حديث الشفاعة"]],
  idris:[
   ["كل مواضع ذكره في القرآن","ذُكر إدريس باسمه في القرآن في ثلاثة مواضع فقط: في سورة مريم وُصف بأنه صديق نبي ورُفع مكانًا عليًا، وفي سورة الأنبياء ذُكر مع إسماعيل وذي الكفل وقيل إنهم كلهم من الصابرين وأُدخلوا في رحمة الله لأنهم من الصالحين، وفي سورة الأنعام ذُكر مع إسماعيل واليسع ويونس ولوط في جملة من هداهم الله واجتباهم وفضّلهم على العالمين. هذا كل ما ورد عنه في كتاب الله، لا قوم ذُكروا ولا دعوة مفصلة ولا معجزة ولا وفاة.","مريم 56–57، الأنبياء 85–86، الأنعام 86"],
   ["صديق نبي ومكان عليّ","وصفه الله بصفتين: «صِدِّيقًا نَّبِيًّا»؛ فهو نبي أوحى الله إليه، وصدّيق بلغ غاية الصدق في إيمانه وتصديقه وعمله، ثم قال: «وَرَفَعْنَٰهُ مَكَانًا عَلِيًّا» فرفع الله قدره ومكانته عنده. واختلف المفسرون في معنى الرفع: أهو رفع مكانة ودرجة، أم رُفع إلى السماء؟ ولا نص قاطعًا يفصل، والثابت من الحديث أنه في السماء الرابعة كما رآه النبي ﷺ ليلة المعراج.","مريم 56–57، ورواه البخاري ومسلم في حديث المعراج"],
   ["ما لم يثبت عنه صراحة","كل ما يُروى عن إدريس غير ما سبق — أنه أول من خطّ بالقلم، أو أول من خاط الثياب ولبسها، أو أنه درس النجوم والحساب، أو تفاصيل رفعه وقبض روحه في السماء — لم يثبت في قرآن ولا في حديث صحيح، فلا نكتبه كحقيقة. وترتيبه بعد آدم وقبل نوح هو المشهور عند أهل التاريخ والسير، ولا نص قاطعًا فيه. فهذا كل الثابت عن إدريس عليه السلام، وقد أثنى الله عليه بالصدق والنبوة والصبر والصلاح ورفع مكانه، وهذا أعظم ما يُعرف به نبي.","مريم 56–57، الأنبياء 85–86"]],
  nuh:[
   ["اتهامات قومه له","قال الملأ من قومه: ما نراك إلا بشرًا مثلنا وما نراك اتبعك إلا الذين هم أراذلنا بادي الرأي وما نرى لكم علينا من فضل بل نظنكم كاذبين، وقالوا: إن هو إلا رجل به جنة فتربصوا به حتى حين، وقالوا له: لئن لم تنته يا نوح لتكونن من المرجومين. فأجابهم: يا قوم أرأيتم إن كنت على بينة من ربي وآتاني رحمة من عنده فعُمّيت عليكم أنلزمكموها وأنتم لها كارهون؟ ويا قوم لا أسألكم عليه مالًا إن أجري إلا على الله وما أنا بطارد الذين آمنوا إنهم ملاقو ربهم ولكني أراكم قومًا تجهلون.","هود 27–31، المؤمنون 24–25، الشعراء 116"],
   ["دعوته بالاستغفار ووعد النعم","كان نوح يقول لقومه: استغفروا ربكم إنه كان غفارًا يرسل السماء عليكم مدرارًا ويمددكم بأموال وبنين ويجعل لكم جنات ويجعل لكم أنهارًا، ما لكم لا ترجون لله وقارًا وقد خلقكم أطوارًا؟ ألم تروا كيف خلق الله سبع سماوات طباقًا وجعل القمر فيهن نورًا وجعل الشمس سراجًا؟ والله أنبتكم من الأرض نباتًا ثم يعيدكم فيها ويخرجكم إخراجًا، والله جعل لكم الأرض بساطًا لتسلكوا منها سبلًا فجاجًا. فدعاهم بالترغيب كما دعاهم بالترهيب، وبآيات الله في السماء والأرض كما دعاهم بالوحي.","نوح 10–20"],
   ["دعاؤه بعد اليأس من إيمانهم","لما أوحى الله إليه أنه لن يؤمن من قومه إلا من قد آمن، دعا ربه: رب لا تذر على الأرض من الكافرين ديارًا إنك إن تذرهم يضلوا عبادك ولا يلدوا إلا فاجرًا كفارًا، رب اغفر لي ولوالديّ ولمن دخل بيتي مؤمنًا وللمؤمنين والمؤمنات ولا تزد الظالمين إلا تبارًا. وقال قبلها: رب إني دعوت قومي ليلًا ونهارًا فلم يزدهم دعائي إلا فرارًا، وإني كلما دعوتهم لتغفر لهم جعلوا أصابعهم في آذانهم واستغشوا ثيابهم وأصروا واستكبروا استكبارًا، ثم إني دعوتهم جهارًا ثم إني أعلنت لهم وأسررت لهم إسرارًا.","نوح 5–9 و26–28"],
   ["مكانته: عبد شكور وأولو العزم","سمّاه الله عبدًا شكورًا: «ذُرِّيَّةَ مَنْ حَمَلْنَا مَعَ نُوحٍ ۚ إِنَّهُۥ كَانَ عَبْدًا شَكُورًا»، وجعله الله من أولي العزم من الرسل الذين أخذ منهم ميثاقًا غليظًا: نوح وإبراهيم وموسى وعيسى ومحمد ﷺ، وشرع لنا من الدين ما وصّى به نوحًا. وجعل الله ذريته هم الباقين بعد الطوفان، وترك عليه في الآخرين سلامًا في العالمين، واصطفاه مع آدم وآل إبراهيم وآل عمران على العالمين.","الإسراء 3، الأحزاب 7، الشورى 13، الصافات 77–79، آل عمران 33"],
   ["نوح في حديث الشفاعة ووفاته","يأتي الناس يوم القيامة نوحًا فيقولون: يا نوح أنت أول الرسل إلى أهل الأرض وسمّاك الله عبدًا شكورًا، اشفع لنا إلى ربك، فيعتذر ويذكر دعوته على قومه. أما وفاة نوح وعمره الكامل فلم يثبتا بنص؛ الثابت أنه لبث في قومه يدعوهم ألف سنة إلا خمسين عامًا، وهذه مدة دعوته لا عمره كله بالضرورة، فلا نجزم بعمره ولا مكان قبره.","رواه البخاري ومسلم، والعنكبوت 14"]],
  hud:[
   ["خلفاء من بعد نوح وبسطة في الخلق","ذكّر هود قومه أن الله جعلهم خلفاء من بعد قوم نوح وزادهم في الخلق بسطة، فقال: فاذكروا آلاء الله لعلكم تفلحون. وكانت عاد أول أمة كفرت بعد الطوفان فيما قصّ الله، آتاهم الله قوة وعمرانًا: إرم ذات العماد التي لم يُخلق مثلها في البلاد، وكانوا يبنون بكل ريع آية يعبثون ويتخذون مصانع لعلهم يخلدون، فاغتروا وقالوا: من أشد منا قوة؟ فقال الله: أولم يروا أن الله الذي خلقهم هو أشد منهم قوة؟","الأعراف 69، الفجر 6–8، الشعراء 128–129، فصلت 15"],
   ["وعد الاستغفار: مطر وقوة إلى قوة","قال هود لقومه: يا قوم استغفروا ربكم ثم توبوا إليه يرسل السماء عليكم مدرارًا ويزدكم قوة إلى قوتكم ولا تتولوا مجرمين. فربط لهم بين التوبة ودوام النعمة وزيادة القوة، وحذّرهم أن يمسّهم من الله عذاب قريب إن أعرضوا. فقالوا: يا هود ما جئتنا ببينة وما نحن بتاركي آلهتنا عن قولك وما نحن لك بمؤمنين، إن نقول إلا اعتراك بعض آلهتنا بسوء.","هود 52–54"],
   ["توكله وتحديه لهم","قال هود: إني أشهد الله واشهدوا أني بريء مما تشركون من دونه فكيدوني جميعًا ثم لا تنظرون، إني توكلت على الله ربي وربكم ما من دابة إلا هو آخذ بناصيتها إن ربي على صراط مستقيم، فإن تولوا فقد أبلغتكم ما أُرسلت به إليكم ويستخلف ربي قومًا غيركم ولا تضرونه شيئًا إن ربي على كل شيء حفيظ. فوقف وحده أمام قوم أشد الناس قوة متوكلًا على الله، فنجّاه الله والذين آمنوا معه برحمة منه من عذاب غليظ.","هود 54–58"],
   ["السحاب الذي ظنوه ممطرهم","قصّ الله في سورة الأحقاف أنهم لما رأوا العذاب عارضًا مستقبل أوديتهم قالوا: هذا عارض ممطرنا، بل هو ما استعجلتم به ريح فيها عذاب أليم تدمر كل شيء بأمر ربها فأصبحوا لا يُرى إلا مساكنهم، كذلك نجزي القوم المجرمين. ولقد مكّنهم الله فيما إن مكّن فيه غيرهم وجعل لهم سمعًا وأبصارًا وأفئدة فما أغنى عنهم سمعهم ولا أبصارهم ولا أفئدتهم من شيء إذ كانوا يجحدون بآيات الله وحاق بهم ما كانوا به يستهزئون.","الأحقاف 21–26"],
   ["عاقبتهم ووفاة هود","أهلك الله عادًا الأولى بريح صرصر عاتية سخّرها عليهم سبع ليال وثمانية أيام حسومًا، فأصبحوا صرعى كأنهم أعجاز نخل خاوية، وقيل بعدًا لعاد قوم هود. أما وفاة هود عليه السلام ومكان قبره فلم يثبتا بنص صحيح، والقبور المنسوبة إليه في بلاد مختلفة لا دليل قاطعًا عليها، فلا نجزم. الثابت أنه أخو عاد أنذر قومه بالأحقاف، ودعاهم إلى التوحيد، ونجّاه الله والمؤمنين معه.","النجم 50، الحاقة 6–8، هود 60، الأحقاف 21"]],
  salih:[
   ["«قد كنت فينا مرجوًا قبل هذا»","قال قوم صالح له: يا صالح قد كنت فينا مرجوًا قبل هذا أتنهانا أن نعبد ما يعبد آباؤنا وإننا لفي شك مما تدعونا إليه مريب. فأجابهم: يا قوم أرأيتم إن كنت على بينة من ربي وآتاني منه رحمة فمن ينصرني من الله إن عصيته؟ فما تزيدونني غير تخسير. وذكّرهم أنه أنشأهم الله من الأرض واستعمرهم فيها، فاستغفروه ثم توبوا إليه إن ربي قريب مجيب.","هود 61–63"],
   ["التسعة الرهط ومؤامرتهم","كان في المدينة تسعة رهط يفسدون في الأرض ولا يصلحون، قالوا: تقاسموا بالله لنبيّتنه وأهله ثم لنقولن لوليه ما شهدنا مهلك أهله وإنا لصادقون، ومكروا مكرًا ومكرنا مكرًا وهم لا يشعرون، فانظر كيف كان عاقبة مكرهم أنا دمّرناهم وقومهم أجمعين، فتلك بيوتهم خاوية بما ظلموا إن في ذلك لآية لقوم يعلمون، وأنجى الله الذين آمنوا وكانوا يتقون. فهمّوا بقتل النبي وأهله ليلًا، فأهلكهم الله قبل أن يصلوا إليه.","النمل 48–53"],
   ["عقر الناقة وندمهم بعد فوات الأوان","نادوا صاحبهم فتعاطى فعقر، فكيف كان عذاب الله ونذر؟ فأرسل عليهم صيحة واحدة فكانوا كهشيم المحتظر. وقال صالح لهم بعد العقر: تمتعوا في داركم ثلاثة أيام ذلك وعد غير مكذوب، فعقروها فأصبحوا نادمين فأخذهم العذاب، إن في ذلك لآية وما كان أكثرهم مؤمنين. وكذّبت ثمود بطغواها إذ انبعث أشقاها فقال لهم رسول الله: ناقة الله وسقياها، فكذبوه فعقروها فدمدم عليهم ربهم بذنبهم فسوّاها ولا يخاف عقباها.","القمر 29–31، هود 65، الشعراء 157–158، الشمس 11–15"],
   ["هديناهم فاستحبوا العمى","قال الله عن ثمود: وأما ثمود فهديناهم فاستحبوا العمى على الهدى فأخذتهم صاعقة العذاب الهون بما كانوا يكسبون، ونجّينا الذين آمنوا وكانوا يتقون. فلم يكن هلاكهم عن جهل بالحق، بل بيّنه الله لهم بلسان نبيهم وبالآية التي طلبوها، فاختاروا العمى. وأهلكتهم الطاغية فأصبحوا في ديارهم جاثمين كأن لم يغنوا فيها.","فصلت 17–18، الحاقة 5، هود 67–68"],
   ["مرور النبي ﷺ بديارهم ووفاة صالح","لما مرّ النبي ﷺ بالحجر ديار ثمود في غزوة تبوك قال لأصحابه: لا تدخلوا مساكن الذين ظلموا أنفسهم إلا أن تكونوا باكين أن يصيبكم ما أصابهم، ثم قنّع رأسه وأسرع السير حتى أجاز الوادي، ونهاهم أن يشربوا من بئارهم إلا بئر الناقة. أما وفاة صالح عليه السلام ومكان قبره فلم يثبتا بنص، فلا نجزم. الثابت أنه أخو ثمود، جاءهم بناقة الله آية، فعقروها فهلكوا ونجّاه الله والمؤمنين.","رواه البخاري ومسلم عن ابن عمر رضي الله عنهما، والأعراف 73–79"]],
  ibrahim:[
   ["حجته على أبيه وقومه في عبادة الأصنام","قال إبراهيم لأبيه آزر: أتتخذ أصنامًا آلهة؟ إني أراك وقومك في ضلال مبين. وقال لأبيه: يا أبت لم تعبد ما لا يسمع ولا يبصر ولا يغني عنك شيئًا؟ يا أبت إني قد جاءني من العلم ما لم يأتك فاتبعني أهدك صراطًا سويًا، يا أبت لا تعبد الشيطان إن الشيطان كان للرحمن عصيًا، يا أبت إني أخاف أن يمسّك عذاب من الرحمن فتكون للشيطان وليًا. قال: أراغب أنت عن آلهتي يا إبراهيم؟ لئن لم تنته لأرجمنك واهجرني مليًا، قال: سلام عليك سأستغفر لك ربي إنه كان بي حفيًا، وأعتزلكم وما تدعون من دون الله وأدعو ربي عسى ألا أكون بدعاء ربي شقيًا.","الأنعام 74، مريم 41–48"],
   ["الكوكب والقمر والشمس","أرى الله إبراهيم ملكوت السماوات والأرض ليكون من الموقنين، فلما جنّ عليه الليل رأى كوكبًا قال: هذا ربي، فلما أفل قال: لا أحب الآفلين، فلما رأى القمر بازغًا قال: هذا ربي، فلما أفل قال: لئن لم يهدني ربي لأكونن من القوم الضالين، فلما رأى الشمس بازغة قال: هذا ربي هذا أكبر، فلما أفلت قال: يا قوم إني بريء مما تشركون، إني وجهت وجهي للذي فطر السماوات والأرض حنيفًا وما أنا من المشركين. وكان ذلك محاججة لقومه عبدة الكواكب ليبطل عبادتها، لا شكًا منه في ربه، فقد آتاه الله رشده من قبل وكان به عالمًا.","الأنعام 75–79، الأنبياء 51"],
   ["محاججته الملك الذي ادعى الإحياء والإماتة","حاجّ إبراهيمَ في ربه ملكٌ آتاه الله الملك، إذ قال إبراهيم: ربي الذي يحيي ويميت، قال: أنا أحيي وأميت، قال إبراهيم: فإن الله يأتي بالشمس من المشرق فأت بها من المغرب، فبُهت الذي كفر والله لا يهدي القوم الظالمين. لم يسمِّ القرآن هذا الملك، والمشهور في كتب التاريخ أنه النمرود، ولا نجزم بالاسم لأن النص لم يذكره.","البقرة 258"],
   ["«رب أرني كيف تحيي الموتى»","قال إبراهيم: رب أرني كيف تحيي الموتى، قال: أولم تؤمن؟ قال: بلى ولكن ليطمئن قلبي، قال: فخذ أربعة من الطير فصرهن إليك ثم اجعل على كل جبل منهن جزءًا ثم ادعهن يأتينك سعيًا، واعلم أن الله عزيز حكيم. فلم يكن سؤاله شكًا في قدرة الله، بل طلبًا لطمأنينة القلب بمشاهدة الكيفية، فأراه الله إحياء الطير المقطعة الموزعة على الجبال تأتيه سعيًا بدعوته.","البقرة 260"],
   ["دعاؤه في القرآن ولسان الصدق","من دعاء إبراهيم: رب هب لي حكمًا وألحقني بالصالحين، واجعل لي لسان صدق في الآخرين، واجعلني من ورثة جنة النعيم، ولا تخزني يوم يبعثون يوم لا ينفع مال ولا بنون إلا من أتى الله بقلب سليم. ودعا: رب اجعل هذا البلد آمنًا واجنبني وبنيّ أن نعبد الأصنام، رب إنهن أضللن كثيرًا من الناس فمن تبعني فإنه مني ومن عصاني فإنك غفور رحيم، ربنا إني أسكنت من ذريتي بواد غير ذي زرع عند بيتك المحرم ربنا ليقيموا الصلاة فاجعل أفئدة من الناس تهوي إليهم وارزقهم من الثمرات لعلهم يشكرون. فاستجاب الله له فجعله إمامًا للناس ولسان صدق في الآخرين إلى يوم القيامة.","الشعراء 83–89، إبراهيم 35–37، البقرة 124"],
   ["أمة قانتًا حنيفًا وأبو الأنبياء","وصفه الله بأنه كان أمة قانتًا لله حنيفًا ولم يك من المشركين، شاكرًا لأنعمه اجتباه وهداه إلى صراط مستقيم، وآتاه في الدنيا حسنة وإنه في الآخرة لمن الصالحين، وأمر الله نبيه محمدًا ﷺ أن يتبع ملة إبراهيم حنيفًا. وجعل الله في ذريته النبوة والكتاب وآتاه أجره في الدنيا وإنه في الآخرة لمن الصالحين، فمن ذريته إسماعيل وإسحاق ويعقوب ويوسف وموسى وهارون وداود وسليمان وزكريا ويحيى وعيسى ومحمد ﷺ، ولذلك لُقّب بأبي الأنبياء.","النحل 120–123، العنكبوت 27، الأنعام 84–86"],
   ["إبراهيم في الحديث الصحيح ووفاته","قال النبي ﷺ: اختتن إبراهيم وهو ابن ثمانين سنة، وأنه أول من يُكسى يوم القيامة، وأن الناس يأتونه في حديث الشفاعة فيقولون: يا إبراهيم أنت نبي الله وخليله من أهل الأرض اشفع لنا إلى ربك، فيعتذر ويذكر كلماته التي قالها في سبيل الله تعريضًا لا كذبًا محضًا: «إني سقيم»، و«بل فعله كبيرهم هذا»، وقوله عن امرأته «أختي» دفعًا لظلم الملك عنها. أما عمر إبراهيم عند وفاته ومكان قبره فلم يثبتا بنص صحيح، والمشهور في كتب التاريخ أنه دُفن بالخليل بفلسطين، ولا نجزم بما لم يثبت.","رواه البخاري ومسلم (الختان والشفاعة والكسوة)"]],
  lut:[
   ["حكمًا وعلمًا ونجاة من قرية الخبائث","آتى الله لوطًا حكمًا وعلمًا ونجّاه من القرية التي كانت تعمل الخبائث، إنهم كانوا قوم سوء فاسقين، وأدخله في رحمته إنه من الصالحين. وآمن لوط بإبراهيم وقال: إني مهاجر إلى ربي إنه هو العزيز الحكيم، فترك قومه ووطنه مهاجرًا بدينه، ثم أرسله الله إلى قوم آخرين يدعوهم إلى التوحيد وترك الفاحشة التي ما سبقهم بها أحد من العالمين.","الأنبياء 74–75، العنكبوت 26"],
   ["جرائم قومه غير الفاحشة","لم تكن جريمة قوم لوط الفاحشة وحدها؛ قال لهم: أإنكم لتأتون الرجال وتقطعون السبيل وتأتون في ناديكم المنكر؟ فكانوا يقطعون الطريق على المسافرين ويأتون المنكرات علنًا في مجالسهم بلا حياء. فما كان جواب قومه إلا أن قالوا: ائتنا بعذاب الله إن كنت من الصادقين، فقال لوط: رب انصرني على القوم المفسدين. فاستعجلوا العذاب استهزاء، فجاءهم ما استعجلوا.","العنكبوت 29–30"],
   ["مجادلة إبراهيم في قوم لوط","لما جاءت الملائكة إبراهيم بالبشرى وذهبت عنه الروع يجادلنا في قوم لوط، إن إبراهيم لحليم أواه منيب، فقالوا: يا إبراهيم أعرض عن هذا إنه قد جاء أمر ربك وإنهم آتيهم عذاب غير مردود. فجادل إبراهيم عنهم شفقة عليهم ورجاء أن يؤمنوا، فأخبرته الملائكة أن الأمر قد قُضي وأن لوطًا وأهله ناجون إلا امرأته كانت من الغابرين.","هود 74–76، الحجر 57–60"],
   ["عرض بناته: المعنى الصحيح","لما جاءه قومه يهرعون يريدون ضيوفه قال: يا قوم هؤلاء بناتي هن أطهر لكم. قال جمهور المفسرين: عرض عليهم الزواج الحلال من بنات قومه — فالنبي أبو قومه — أو من بناته إن تزوجوا على شرع الله، لا أن يسلّمهم بناته للفاحشة؛ فهو نبي طاهر يدعو إلى الطهر. فأبوا إلا الفاحشة وقالوا: لقد علمت ما لنا في بناتك من حق وإنك لتعلم ما نريد.","هود 78–79"],
   ["آيات للمتوسمين ووفاته","قال الله بعد إهلاكهم: إن في ذلك لآيات للمتوسمين وإنها لبسبيل مقيم، إن في ذلك لآية للمؤمنين؛ فبقيت آثار ديارهم المقلوبة عبرة لمن مرّ بها وتأمل. ونجّى الله لوطًا وأهله بسحر نعمة من عنده، كذلك يجزي الله من شكر. أما وفاة لوط عليه السلام ومكان قبره فلم يثبتا بنص، فلا نجزم. الثابت أنه آمن بإبراهيم وهاجر معه، ودعا قومه إلى الطهر، ونجّاه الله وأهله إلا امرأته.","الحجر 75–77، القمر 34–35"]],
  ismail:[
   ["بشارة الغلام الحليم","بشّر الله إبراهيم بغلام حليم، فلما بلغ معه السعي قال: يا بني إني أرى في المنام أني أذبحك فانظر ماذا ترى، قال: يا أبت افعل ما تؤمر ستجدني إن شاء الله من الصابرين. فوصفه الله بالحلم قبل أن يوصف بالصبر على الذبح، فكان حليمًا صابرًا صادق الوعد. وجمهور العلماء على أن هذا الغلام هو إسماعيل، وقال آخرون إسحاق، والقرآن لم يسمِّه في موضع الذبح، فنذكر الخلاف ولا نجزم بما لم يجزم به النص، وإن كان قول الجمهور أقوى عند كثير من المحققين.","الصافات 101–107"],
   ["زيارتا إبراهيم له بمكة وعتبة الباب","في حديث ابن عباس عند البخاري أن إبراهيم جاء بعد ذلك يطالع تركته فلم يجد إسماعيل، فسأل امرأته عنه وعن عيشهم فقالت: نحن بشر، نحن في ضيق وشدة، وشكت إليه، فقال: إذا جاء زوجك فاقرئي عليه السلام وقولي له يغيّر عتبة بابه. فلما جاء إسماعيل وأخبرته قال: ذاك أبي وقد أمرني أن أفارقك، الحقِي بأهلك. ثم تزوج أخرى، وجاء إبراهيم مرة ثانية فلم يجده وسأل امرأته فقالت: نحن بخير وسعة، وأثنت على الله، فقال: إذا جاء زوجك فاقرئي عليه السلام ومريه يثبّت عتبة بابه، فلما أخبرته قال: ذاك أبي وأنت العتبة أمرني أن أمسكك. ثم جاء ثالثة فوجده يبري نبلًا له تحت دوحة قريبًا من زمزم، فقام إليه فصنعا كما يصنع الوالد بالولد والولد بالوالد، ثم قال: يا إسماعيل إن الله أمرني بأمر، قال: فاصنع ما أمرك ربك، قال: وتعينني؟ قال: وأعينك، قال: فإن الله أمرني أن أبني هاهنا بيتًا، فعند ذلك رفعا القواعد من البيت.","رواه البخاري عن ابن عباس رضي الله عنهما"],
   ["دعاؤه مع أبيه: أمة مسلمة ومناسك","وهما يرفعان قواعد البيت دعوا: ربنا واجعلنا مسلمين لك ومن ذريتنا أمة مسلمة لك وأرنا مناسكنا وتب علينا إنك أنت التواب الرحيم، ربنا وابعث فيهم رسولًا منهم يتلو عليهم آياتك ويعلمهم الكتاب والحكمة ويزكيهم إنك أنت العزيز الحكيم. فاستجاب الله دعاءهما: فمن ذرية إسماعيل جاء محمد ﷺ، وبقيت مناسك الحج التي أراهما الله إياها إلى يوم القيامة.","البقرة 128–129"],
   ["«ارموا بني إسماعيل فإن أباكم كان راميًا»","مرّ النبي ﷺ على نفر من أسلم ينتضلون — يترامون بالسهام — فقال: ارموا بني إسماعيل فإن أباكم كان راميًا، ارموا وأنا مع بني فلان، فأمسك أحد الفريقين بأيديهم فقال: ما لكم لا ترمون؟ قالوا: كيف نرمي وأنت معهم؟ فقال: ارموا فأنا معكم كلكم. ففيه أن إسماعيل كان راميًا ماهرًا، وأن العرب من ذريته.","رواه البخاري عن سلمة بن الأكوع رضي الله عنه"],
   ["وفاته وما لم يثبت","لم يذكر القرآن ولا الحديث الصحيح عمر إسماعيل عند وفاته ولا مكان قبره، وما يُقال إنه دُفن في الحِجر بجوار الكعبة لم يثبت بنص صحيح، فلا نجزم. الثابت أنه رسول نبي صادق الوعد، يأمر أهله بالصلاة والزكاة، وكان عند ربه مرضيًا، ومن الصابرين الأخيار الذين فضّلهم الله على العالمين.","مريم 54–55، الأنبياء 85، ص 48، الأنعام 86"]],
  ishaq:[
   ["بشارة الغلام العليم","بشّرت الملائكة إبراهيم بغلام عليم، فقال: أبشرتموني على أن مسّني الكبر فبم تبشرون؟ قالوا: بشرناك بالحق فلا تكن من القانطين. وبشّروا امرأته بإسحاق ومن وراء إسحاق يعقوب، فضحكت تعجبًا وقالت: يا ويلتا أألد وأنا عجوز وهذا بعلي شيخًا؟ إن هذا لشيء عجيب، قالوا: أتعجبين من أمر الله؟ رحمة الله وبركاته عليكم أهل البيت إنه حميد مجيد. فكان إسحاق بشارة الله لبيت إبراهيم على كبرهما وعقم امرأته، وبركة الله على أهل البيت.","الحجر 53–56، هود 71–73، الذاريات 28"],
   ["نبي صالح مبارك وذرية فيها محسن وظالم","قال الله: وبشرناه بإسحاق نبيًا من الصالحين، وباركنا عليه وعلى إسحاق ومن ذريتهما محسن وظالم لنفسه مبين. فمن ذرية إسحاق يعقوب ويوسف وموسى وهارون وداود وسليمان وزكريا ويحيى وعيسى عليهم السلام، ومن ذريته أيضًا من ظلم نفسه بالكفر، فالبركة لا تعني أن كل ذريته صالحون، بل كل امرئ بما كسب رهين.","الصافات 112–113"],
   ["هدى الله له ووحيه إليه","ذكره الله في جملة من هداهم: «وَوَهَبْنَا لَهُۥٓ إِسْحَٰقَ وَيَعْقُوبَ ۚ كُلًّا هَدَيْنَا»، وذكره فيمن أوحى إليهم من النبيين: «إِنَّآ أَوْحَيْنَآ إِلَيْكَ كَمَآ أَوْحَيْنَآ إِلَىٰ نُوحٍۢ وَٱلنَّبِيِّۦنَ مِنۢ بَعْدِهِۦ وَأَوْحَيْنَآ إِلَىٰٓ إِبْرَٰهِيمَ وَإِسْمَٰعِيلَ وَإِسْحَٰقَ وَيَعْقُوبَ». ووهبه الله يعقوب نافلة — زيادة على البشارة — وكلًا جعل صالحين وجعلهم أئمة يهدون بأمره وأوحى إليهم فعل الخيرات وإقام الصلاة وإيتاء الزكاة وكانوا له عابدين.","الأنعام 84، النساء 163، الأنبياء 72–73"],
   ["كل الثابت عنه ووفاته","هذا كل ما ورد عن إسحاق في القرآن: بشارة به على كبر أبويه، وأنه نبي من الصالحين، مبارك عليه، هداه الله وأوحى إليه، ووهبه يعقوب، وجعل في ذريته النبوة والكتاب. لم يذكر القرآن قومًا أُرسل إليهم ولا دعوة مفصلة ولا معجزة ولا وفاة، وما يُروى عنه في كتب أهل الكتاب من تفاصيل لا نكتبه لأنه لم يثبت عندنا بنص صحيح. ووفاته ومكان قبره لم يثبتا بنص، فلا نجزم.","الصافات 112–113، العنكبوت 27"]],
  yaqub:[
   ["نافلة من الله وبشارة قبل مولده","بشّرت الملائكة إبراهيم وامرأته بإسحاق ومن وراء إسحاق يعقوب، فذُكر يعقوب بالبشارة قبل أن يولد أبوه. ووهب الله إبراهيم إسحاق ويعقوب نافلة، وكلًا جعل صالحين، وجعلهم أئمة يهدون بأمر الله. وذكره الله فيمن هداهم واجتباهم وأوحى إليهم، ووصفه وأباه إسحاق بأنهما أولي الأيدي والأبصار، إنا أخلصناهم بخالصة ذكرى الدار، وإنهم عندنا لمن المصطفين الأخيار.","هود 71، الأنبياء 72–73، ص 45–47"],
   ["تحذيره يوسف وعلمه بتأويل الرؤى","لما قصّ يوسف رؤياه على أبيه قال: يا بني لا تقصص رؤياك على إخوتك فيكيدوا لك كيدًا إن الشيطان للإنسان عدو مبين، وكذلك يجتبيك ربك ويعلمك من تأويل الأحاديث ويتم نعمته عليك وعلى آل يعقوب كما أتمها على أبويك من قبل إبراهيم وإسحاق إن ربك عليم حكيم. فعرف يعقوب من الرؤيا أن لابنه شأنًا عظيمًا، وحذّره من حسد إخوته، وكان ما حذّر منه.","يوسف 5–6"],
   ["الموثق ووصية الأبواب المتفرقة","لما طلب بنوه أن يرسل معهم بنيامين قال: هل آمنكم عليه إلا كما أمنتكم على أخيه من قبل؟ فالله خير حافظًا وهو أرحم الراحمين. فلما رأوا بضاعتهم رُدت إليهم ألحّوا، فقال: لن أرسله معكم حتى تؤتون موثقًا من الله لتأتنني به إلا أن يُحاط بكم، فلما آتوه موثقهم قال: الله على ما نقول وكيل. وقال: يا بني لا تدخلوا من باب واحد وادخلوا من أبواب متفرقة وما أغني عنكم من الله من شيء إن الحكم إلا لله عليه توكلت وعليه فليتوكل المتوكلون. قال الله: ولما دخلوا من حيث أمرهم أبوهم ما كان يغني عنهم من الله من شيء إلا حاجة في نفس يعقوب قضاها، وإنه لذو علم لما علّمناه ولكن أكثر الناس لا يعلمون.","يوسف 64–68"],
   ["استغفاره لبنيه","لما اعترف بنوه بخطئهم قالوا: يا أبانا استغفر لنا ذنوبنا إنا كنا خاطئين، قال: سوف أستغفر لكم ربي إنه هو الغفور الرحيم. فلم يردّهم ولم ييأس من مغفرة الله لهم رغم ما فعلوه به وبأخيهم سنين طويلة، بل وعدهم بالاستغفار لهم في وقت يرجى فيه الإجابة، كما قال أهل التفسير إنه أخّر ذلك إلى السحر.","يوسف 97–98"],
   ["وصيته عند الموت ووفاته","حضر يعقوبَ الموتُ إذ قال لبنيه: ما تعبدون من بعدي؟ قالوا: نعبد إلهك وإله آبائك إبراهيم وإسماعيل وإسحاق إلهًا واحدًا ونحن له مسلمون. فكانت آخر وصاياه التوحيد، كما وصّى إبراهيم بنيه من قبل. أما مكان وفاته وقبره فلم يصرّح بهما القرآن، فلا نجزم بما يُروى في كتب التاريخ. والثابت أنه صبر على فقد يوسف حتى ابيضّت عيناه من الحزن، ولم ييأس من روح الله، فردّ الله عليه بصره وولده وجمع شمله بأهله في مصر آمنين.","البقرة 132–133، يوسف 84–100"]],
  yusuf:[
   ["اجتباء الله له وتعليمه تأويل الأحاديث","قال يعقوب ليوسف: وكذلك يجتبيك ربك ويعلمك من تأويل الأحاديث ويتم نعمته عليك وعلى آل يعقوب. ولما بلغ أشده آتاه الله حكمًا وعلمًا، وكذلك يجزي المحسنين. وعلّمه الله تأويل الرؤى فأوّل رؤيا صاحبي السجن ورؤيا الملك، وكانت رؤياه هو في صغره أول ما بُشّر به وآخر ما تحقق بسجود أبويه وإخوته له سجود تحية. وقال الله في ختام قصته: لقد كان في قصصهم عبرة لأولي الألباب، ما كان حديثًا يفترى ولكن تصديق الذي بين يديه وتفصيل كل شيء وهدى ورحمة لقوم يؤمنون.","يوسف 6 و22 و111"],
   ["نسوة المدينة وتقطيع الأيدي","قال نسوة في المدينة: امرأة العزيز تراود فتاها عن نفسه قد شغفها حبًا إنا لنراها في ضلال مبين، فلما سمعت بمكرهن أرسلت إليهن وأعتدت لهن متكأ وآتت كل واحدة منهن سكينًا وقالت اخرج عليهن، فلما رأينه أكبرنه وقطّعن أيديهن وقلن: حاش لله ما هذا بشرًا إن هذا إلا ملك كريم. قالت: فذلكن الذي لمتنني فيه ولقد راودته عن نفسه فاستعصم، ولئن لم يفعل ما آمره ليسجنن وليكونًا من الصاغرين. قال يوسف: رب السجن أحب إليّ مما يدعونني إليه وإلا تصرف عني كيدهن أصب إليهن وأكن من الجاهلين، فاستجاب له ربه فصرف عنه كيدهن إنه هو السميع العليم.","يوسف 30–34"],
   ["دعوته في السجن قبل تأويل الرؤيا","دخل معه السجن فتيان فطلبا تأويل رؤياهما، فبدأ يوسف بدعوتهما إلى التوحيد قبل التأويل فقال: يا صاحبي السجن أأرباب متفرقون خير أم الله الواحد القهار؟ ما تعبدون من دونه إلا أسماء سميتموها أنتم وآباؤكم ما أنزل الله بها من سلطان، إن الحكم إلا لله أمر ألا تعبدوا إلا إياه ذلك الدين القيم ولكن أكثر الناس لا يعلمون. ثم أوّل لهما: أما أحدكما فيسقي ربه خمرًا وأما الآخر فيُصلب فتأكل الطير من رأسه، قُضي الأمر الذي فيه تستفتيان. وقال للذي ظن أنه ناج منهما: اذكرني عند ربك، فأنساه الشيطان ذكر ربه فلبث في السجن بضع سنين.","يوسف 39–42"],
   ["براءته واعتراف امرأة العزيز","لما أوّل رؤيا الملك قال الملك: ائتوني به، فلما جاءه الرسول قال يوسف: ارجع إلى ربك فاسأله ما بال النسوة اللاتي قطّعن أيديهن إن ربي بكيدهن عليم. فجمع الملك النسوة فقلن: حاش لله ما علمنا عليه من سوء، قالت امرأة العزيز: الآن حصحص الحق أنا راودته عن نفسه وإنه لمن الصادقين. فلم يخرج يوسف من السجن حتى ظهرت براءته على ألسنة من اتهموه، فقال الملك: ائتوني به أستخلصه لنفسي.","يوسف 50–54"],
   ["إدارته للمجاعة وحفظه للأمانة","قال يوسف للملك: اجعلني على خزائن الأرض إني حفيظ عليم. فمكّن الله له في الأرض يتبوأ منها حيث يشاء، يصيب برحمته من يشاء ولا يضيع أجر المحسنين، ولأجر الآخرة خير للذين آمنوا وكانوا يتقون. فأدار سنين الرخاء فخزّن الحب في سنبله، ثم سنين الشدة فكال للناس بالعدل، وجاءه إخوته من البادية يطلبون الكيل فعرفهم وهم له منكرون، فجهّزهم بجهازهم وردّ بضاعتهم في رحالهم لعلهم يرجعون.","يوسف 55–62"],
   ["الصواع وبنيامين وحكم شريعتهم","لما جهّزهم بجهازهم جعل السقاية في رحل أخيه بنيامين ثم أذّن مؤذن: أيتها العير إنكم لسارقون، قالوا: تالله لقد علمتم ما جئنا لنفسد في الأرض وما كنا سارقين، قالوا: فما جزاؤه إن كنتم كاذبين؟ قالوا: جزاؤه من وُجد في رحله فهو جزاؤه، كذلك نجزي الظالمين. فبدأ بأوعيتهم قبل وعاء أخيه ثم استخرجها من وعاء أخيه، كذلك كدنا ليوسف، ما كان ليأخذ أخاه في دين الملك إلا أن يشاء الله. فأخذه عنده بحكم شريعتهم التي أقرّوها، وكان ذلك تدبير الله لجمعه بأخيه ثم بأهله كلهم.","يوسف 70–76"],
   ["وفاته ودعاؤه الأخير","ختم يوسف قصته بدعاء: رب قد آتيتني من الملك وعلّمتني من تأويل الأحاديث، فاطر السماوات والأرض أنت وليي في الدنيا والآخرة، توفني مسلمًا وألحقني بالصالحين. أما وقت وفاته ومكان قبره فلم يذكرهما القرآن ولا الحديث الصحيح، فلا نجزم بما يُروى. والثابت أنه الكريم ابن الكريم ابن الكريم ابن الكريم كما قال النبي ﷺ، وأنه عفا عن إخوته عند المقدرة وقال: لا تثريب عليكم اليوم.","يوسف 101، ورواه البخاري"]],
  ayyub:[
   ["هدى الله له ووحيه إليه","ذكره الله في جملة الأنبياء الذين أوحى إليهم وهداهم واجتباهم: «وَأَيُّوبَ وَيُونُسَ وَهَارُونَ وَسُلَيْمَٰنَ»، وذكره مع داود وسليمان ويوسف وموسى وهارون فيمن هدى الله واجتبى إلى صراط مستقيم. فهو نبي من أنبياء الله، لا كما يظن بعضهم أنه مجرد رجل صالح.","النساء 163، الأنعام 84"],
   ["أدب دعائه: مسّني الضر وأنت أرحم الراحمين","لم يقل أيوب: ارفع عني، ولم يشتكِ إلى الخلق، بل نادى ربه: أني مسّني الضر وأنت أرحم الراحمين، وقال: أني مسّني الشيطان بنصب وعذاب. فجمع في دعائه بين إظهار ضعفه وحاجته وبين الثناء على ربه برحمته، فاستجاب الله له فكشف ما به من ضر وآتاه أهله ومثلهم معهم رحمة من عنده وذكرى للعابدين. فصار دعاؤه مدرسة في أدب الدعاء عند البلاء.","الأنبياء 83–84، ص 41"],
   ["الشفاء بالماء البارد وردّ الأهل","قال الله له: اركض برجلك، هذا مغتسل بارد وشراب، فاغتسل وشرب فذهب عنه ما كان به من البلاء، ووهب الله له أهله ومثلهم معهم رحمة منه وذكرى لأولي الألباب. فلم يردّ الله عليه صحته فقط، بل ردّ عليه أهله وزاده مثلهم، جزاء صبره ورضاه.","ص 42–43"],
   ["الضغث وبرّ اليمين ورحمة الله بامرأته","كان أيوب قد حلف في مرضه أن يضرب امرأته مئة ضربة لسبب لم يذكره القرآن، فلما شفاه الله أمره: وخذ بيدك ضغثًا فاضرب به ولا تحنث. والضغث حزمة فيها مئة عود، فضربها بها ضربة واحدة فبرّت يمينه ولم يؤذها، رحمة من الله بها وبه. ثم أثنى الله عليه: إنا وجدناه صابرًا، نعم العبد، إنه أواب — كثير الرجوع إلى الله.","ص 44"],
   ["أشد الناس بلاء الأنبياء ووفاته","قال النبي ﷺ: أشد الناس بلاء الأنبياء ثم الأمثل فالأمثل، يُبتلى الرجل على حسب دينه، فإن كان دينه صلبًا اشتد بلاؤه. فبلاء أيوب لم يكن هوانًا به على الله، بل رفعة لدرجته. أما مدة بلائه وتفاصيل مرضه واسم امرأته وسبب يمينه وعمره عند وفاته، فلم يثبت منها شيء بنص صحيح، فلا نكتبها. الثابت أنه صبر ودعا فكشف الله ضرّه وردّ عليه أهله ومثلهم معهم.","رواه الترمذي وقال حسن صحيح، والأنبياء 83–84"]],
  shuayb:[
   ["بقية الله خير لكم وتوفيقي إلا بالله","قال شعيب لقومه: بقية الله خير لكم إن كنتم مؤمنين وما أنا عليكم بحفيظ. قالوا: يا شعيب أصلاتك تأمرك أن نترك ما يعبد آباؤنا أو أن نفعل في أموالنا ما نشاء؟ إنك لأنت الحليم الرشيد — يقولونها استهزاء — قال: يا قوم أرأيتم إن كنت على بينة من ربي ورزقني منه رزقًا حسنًا؟ وما أريد أن أخالفكم إلى ما أنهاكم عنه، إن أريد إلا الإصلاح ما استطعت، وما توفيقي إلا بالله، عليه توكلت وإليه أنيب. ويا قوم لا يجرمنّكم شقاقي أن يصيبكم مثل ما أصاب قوم نوح أو قوم هود أو قوم صالح، وما قوم لوط منكم ببعيد، واستغفروا ربكم ثم توبوا إليه إن ربي رحيم ودود.","هود 86–90"],
   ["«إنا لنراك فينا ضعيفًا»","قالوا: يا شعيب ما نفقه كثيرًا مما تقول وإنا لنراك فينا ضعيفًا ولولا رهطك لرجمناك وما أنت علينا بعزيز. قال: يا قوم أرهطي أعز عليكم من الله واتخذتموه وراءكم ظهريًا؟ إن ربي بما تعملون محيط. ويا قوم اعملوا على مكانتكم إني عامل، سوف تعلمون من يأتيه عذاب يخزيه ومن هو كاذب، وارتقبوا إني معكم رقيب. فوقف وحده ضعيفًا في أعينهم قويًا بالله، فنجّاه الله والذين آمنوا معه برحمة منه وأخذت الذين ظلموا الصيحة فأصبحوا في ديارهم جاثمين كأن لم يغنوا فيها، ألا بعدًا لمدين كما بعدت ثمود.","هود 91–95"],
   ["الرجفة والصيحة والظلة: جمع ما ورد","وصف الله هلاك قوم شعيب في مواضع بأوصاف مختلفة: في الأعراف أخذتهم الرجفة، وفي هود أخذت الذين ظلموا الصيحة، وفي الشعراء أخذهم عذاب يوم الظلة. ولا تعارض؛ جمع أهل التفسير بينها بأن العذاب اجتمع فيه حر شديد وسحابة ظلّتهم فأمطرت عليهم نارًا مع رجفة الأرض وصيحة، فأهلكهم الله بها جميعًا. والمقصود الثابت أنهم كذبوا شعيبًا فأهلكهم الله ونجّاه والمؤمنين معه.","الأعراف 91، هود 94، الشعراء 189"],
   ["هل الرجل الصالح في مدين هو شعيب؟","الرجل الصالح الذي سقى موسى لابنتيه في مدين وزوّجه إحداهما لم يسمِّه القرآن. قال كثير من المفسرين إنه شعيب، وقال آخرون إنه رجل صالح من قوم شعيب أو غيره، إذ بين شعيب وموسى زمن طويل عند بعضهم. فلا نجزم بأنه شعيب، ونقف عند ما قال القرآن: «قَالَ إِنِّىٓ أُرِيدُ أَنْ أُنكِحَكَ إِحْدَى ٱبْنَتَىَّ هَٰتَيْنِ». وكذلك وفاة شعيب ومكان قبره لم يثبتا بنص، فلا نجزم.","القصص 27"]],
  musa:[
   ["أم موسى وآسية امرأة فرعون","أوحى الله إلى أم موسى أن أرضعيه فإذا خفت عليه فألقيه في اليم ولا تخافي ولا تحزني إنا رادّوه إليك وجاعلوه من المرسلين، فربط الله على قلبها وكادت لتبدي به لولا أن ربطنا على قلبها لتكون من المؤمنين، وقالت لأخته قصّيه فبصرت به عن جنب وهم لا يشعرون. وحرّم الله عليه المراضع من قبل فقالت أخته: هل أدلكم على أهل بيت يكفلونه لكم وهم له ناصحون؟ فردّه الله إلى أمه كي تقر عينها ولا تحزن ولتعلم أن وعد الله حق. أما امرأة فرعون آسية فقالت: قرة عين لي ولك لا تقتلوه، وضرب الله بها مثلًا للذين آمنوا إذ قالت: رب ابن لي عندك بيتًا في الجنة ونجّني من فرعون وعمله ونجّني من القوم الظالمين. واختلف العلماء في نبوة أم موسى وآسية، والجمهور على أنهما صديقتان وليّتان لا نبيتان، فلا نجزم بنبوتهما.","القصص 7–13، التحريم 11"],
   ["«رب إني لما أنزلت إليّ من خير فقير»","لما ورد ماء مدين وجد عليه أمة من الناس يسقون ووجد من دونهم امرأتين تذودان، قال: ما خطبكما؟ قالتا: لا نسقي حتى يُصدر الرعاء وأبونا شيخ كبير، فسقى لهما ثم تولى إلى الظل فقال: رب إني لما أنزلت إليّ من خير فقير. فجاءته إحداهما تمشي على استحياء قالت: إن أبي يدعوك ليجزيك أجر ما سقيت لنا، فلما جاءه وقصّ عليه القصص قال: لا تخف نجوت من القوم الظالمين. قالت إحداهما: يا أبت استأجره إن خير من استأجرت القوي الأمين. فزوّجه إحدى ابنتيه على أن يأجره ثماني حجج فإن أتممت عشرًا فمن عندك، فأتم موسى أتم الأجلين وأكملهما كما في الحديث الصحيح.","القصص 23–28، ورواه البخاري في إتمام الأجل"],
   ["النار المباركة وخلع النعلين","لما أتى موسى النار نودي: أن بورك من في النار ومن حولها وسبحان الله رب العالمين، يا موسى إنه أنا الله العزيز الحكيم. وقال له: إني أنا ربك فاخلع نعليك إنك بالواد المقدس طوى، وأنا اخترتك فاستمع لما يوحى، إنني أنا الله لا إله إلا أنا فاعبدني وأقم الصلاة لذكري. ثم أراه آية العصا واليد، وقال: اذهب إلى فرعون إنه طغى. فدعا موسى: رب اشرح لي صدري ويسّر لي أمري واحلل عقدة من لساني يفقهوا قولي واجعل لي وزيرًا من أهلي هارون أخي، فقال الله: قد أوتيت سؤلك يا موسى، ولقد مننّا عليك مرة أخرى إذ أوحينا إلى أمك ما يوحى.","النمل 8–12، طه 11–37"],
   ["حوار فرعون: فمن ربكما يا موسى؟","قال فرعون: فمن ربكما يا موسى؟ قال: ربنا الذي أعطى كل شيء خلقه ثم هدى. قال: فما بال القرون الأولى؟ قال: علمها عند ربي في كتاب لا يضل ربي ولا ينسى، الذي جعل لكم الأرض مهدًا وسلك لكم فيها سبلًا وأنزل من السماء ماء فأخرجنا به أزواجًا من نبات شتى، كلوا وارعوا أنعامكم إن في ذلك لآيات لأولي النهى. فأراه الآيات كلها فكذّب وأبى. وقال فرعون: يا أيها الملأ ما علمت لكم من إله غيري، فأوقد لي يا هامان على الطين فاجعل لي صرحًا لعلي أطلع إلى إله موسى وإني لأظنه من الكاذبين.","طه 49–56، القصص 38"],
   ["الآيات التسع ومؤمن آل فرعون","آتى الله موسى تسع آيات بينات: العصا واليد والسنين ونقص الثمرات والطوفان والجراد والقمل والضفادع والدم، فاستكبر فرعون وقومه وكانوا قومًا مجرمين، وكلما وقع عليهم الرجز قالوا: يا موسى ادع لنا ربك بما عهد عندك لئن كشفت عنا الرجز لنؤمنن لك ولنرسلن معك بني إسرائيل، فلما كشف الله عنهم الرجز إلى أجل هم بالغوه إذا هم ينكثون. وكان في آل فرعون رجل مؤمن يكتم إيمانه قال: أتقتلون رجلًا أن يقول ربي الله وقد جاءكم بالبينات من ربكم؟ وإن يك كاذبًا فعليه كذبه وإن يك صادقًا يصبكم بعض الذي يعدكم، إن الله لا يهدي من هو مسرف كذاب. ودعاهم إلى الله فقال: يا قوم اتبعون أهدكم سبيل الرشاد، يا قوم إنما هذه الحياة الدنيا متاع وإن الآخرة هي دار القرار، فوقاه الله سيئات ما مكروا وحاق بآل فرعون سوء العذاب.","الإسراء 101، الأعراف 130–135، غافر 28–45"],
   ["طلب الرؤية ودكّ الجبل","لما جاء موسى لميقات ربه وكلّمه ربه قال: رب أرني أنظر إليك، قال: لن تراني ولكن انظر إلى الجبل فإن استقر مكانه فسوف تراني، فلما تجلى ربه للجبل جعله دكًا وخرّ موسى صعقًا، فلما أفاق قال: سبحانك تبت إليك وأنا أول المؤمنين. قال الله: يا موسى إني اصطفيتك على الناس برسالاتي وبكلامي فخذ ما آتيتك وكن من الشاكرين. وكتب الله له في الألواح من كل شيء موعظة وتفصيلًا لكل شيء.","الأعراف 143–145"],
   ["السبعون رجلًا والسامري وقبضة الأثر","اختار موسى من قومه سبعين رجلًا لميقات ربه فلما أخذتهم الرجفة قال: رب لو شئت أهلكتهم من قبل وإياي، أتهلكنا بما فعل السفهاء منا؟ إن هي إلا فتنتك تضل بها من تشاء وتهدي من تشاء، أنت ولينا فاغفر لنا وارحمنا وأنت خير الغافرين. أما السامري فقال: بصرت بما لم يبصروا به فقبضت قبضة من أثر الرسول فنبذتها وكذلك سوّلت لي نفسي، فقال له موسى: فاذهب فإن لك في الحياة أن تقول لا مساس وإن لك موعدًا لن تُخلفه، وانظر إلى إلهك الذي ظلت عليه عاكفًا لنحرقنّه ثم لننسفنّه في اليم نسفًا، إنما إلهكم الله الذي لا إله إلا هو وسع كل شيء علمًا.","الأعراف 155–156، طه 96–98"],
   ["الخضر: السفينة والغلام والجدار","صاحب موسى الخضرَ على أن يعلّمه مما عُلّم رشدًا، فقال له: إنك لن تستطيع معي صبرًا وكيف تصبر على ما لم تحط به خبرًا؟ فخرق السفينة فقال موسى: أخرقتها لتغرق أهلها؟ لقد جئت شيئًا إمرًا، ثم قتل غلامًا فقال: أقتلت نفسًا زكية بغير نفس؟ لقد جئت شيئًا نكرًا، ثم أقام جدارًا يريد أن ينقض في قرية أبى أهلها أن يضيّفوهما فقال موسى: لو شئت لاتخذت عليه أجرًا. فقال الخضر: هذا فراق بيني وبينك سأنبئك بتأويل ما لم تستطع عليه صبرًا: أما السفينة فكانت لمساكين يعملون في البحر فأردت أن أعيبها وكان وراءهم ملك يأخذ كل سفينة غصبًا، وأما الغلام فكان أبواه مؤمنين فخشينا أن يرهقهما طغيانًا وكفرًا فأردنا أن يبدلهما ربهما خيرًا منه زكاة وأقرب رحمًا، وأما الجدار فكان لغلامين يتيمين في المدينة وكان تحته كنز لهما وكان أبوهما صالحًا فأراد ربك أن يبلغا أشدهما ويستخرجا كنزهما رحمة من ربك، وما فعلته عن أمري.","الكهف 60–82، ورواه البخاري ومسلم"],
   ["قارون وخسف الأرض به","كان قارون من قوم موسى فبغى عليهم وآتاه الله من الكنوز ما إن مفاتحه لتنوء بالعصبة أولي القوة، إذ قال له قومه: لا تفرح إن الله لا يحب الفرحين، وابتغ فيما آتاك الله الدار الآخرة ولا تنس نصيبك من الدنيا وأحسن كما أحسن الله إليك ولا تبغ الفساد في الأرض إن الله لا يحب المفسدين. قال: إنما أوتيته على علم عندي، أولم يعلم أن الله قد أهلك من قبله من القرون من هو أشد منه قوة وأكثر جمعًا؟ فخرج على قومه في زينته، فخسف الله به وبداره الأرض فما كان له من فئة ينصرونه من دون الله وما كان من المنتصرين، وأصبح الذين تمنوا مكانه بالأمس يقولون: ويكأن الله يبسط الرزق لمن يشاء من عباده ويقدر، لولا أن منّ الله علينا لخسف بنا.","القصص 76–82"],
   ["وفاة موسى وقبره في الحديث الصحيح","أرسل الله ملك الموت إلى موسى فلما جاءه صكّه ففقأ عينه، فرجع إلى ربه فقال: أرسلتني إلى عبد لا يريد الموت، فردّ الله عليه عينه وقال: ارجع إليه فقل له يضع يده على متن ثور فله بكل شعرة غطّت يده سنة، قال: أي رب ثم ماذا؟ قال: ثم الموت، قال: فالآن، وسأل الله أن يدنيه من الأرض المقدسة رمية بحجر. قال النبي ﷺ: فلو كنت ثمّ لأريتكم قبره إلى جانب الطريق عند الكثيب الأحمر. فمات موسى قريبًا من الأرض المقدسة قبل دخولها، وقبره عند الكثيب الأحمر كما أخبر النبي ﷺ، ولا يُعرف موضعه اليوم على وجه اليقين فلا نجزم بمكان بعينه.","رواه البخاري ومسلم عن أبي هريرة رضي الله عنه"]],
  harun:[
   ["«لا تخافا إنني معكما أسمع وأرى»","لما أمر الله موسى وهارون أن يذهبا إلى فرعون قالا: ربنا إننا نخاف أن يفرط علينا أو أن يطغى، قال: لا تخافا إنني معكما أسمع وأرى، فأتياه فقولا: إنا رسولا ربك فأرسل معنا بني إسرائيل ولا تعذبهم، قد جئناك بآية من ربك والسلام على من اتبع الهدى. فكان هارون شريك موسى في الرسالة إلى فرعون، يسمع الله لهما ويرى، ويحفظهما من بطشه.","طه 45–47"],
   ["أفصح لسانًا وردءًا يصدّق أخاه","قال موسى: وأخي هارون هو أفصح مني لسانًا فأرسله معي ردءًا يصدّقني إني أخاف أن يكذبون، قال الله: سنشد عضدك بأخيك ونجعل لكما سلطانًا فلا يصلون إليكما، بآياتنا أنتما ومن اتبعكما الغالبون. فشدّ الله عضد موسى بهارون، وجعل لهما سلطانًا لا يصل إليهما فرعون معه بأذى.","القصص 34–35"],
   ["آمنا برب هارون وموسى","لما ألقى موسى عصاه فتلقفت ما يأفك السحرة، أُلقي السحرة ساجدين قالوا: آمنا برب العالمين، رب موسى وهارون — وفي سورة طه: آمنا برب هارون وموسى. فذُكر هارون مع موسى في إيمان السحرة، لأنه شريكه في الرسالة والدعوة. وهددهم فرعون بقطع الأيدي والأرجل من خلاف والصلب في جذوع النخل، فقالوا: لن نؤثرك على ما جاءنا من البينات والذي فطرنا، فاقض ما أنت قاض إنما تقضي هذه الحياة الدنيا.","الأعراف 120–122، طه 70–73"],
   ["وحي الله إليه وهداه وسلامه عليه","ذكره الله فيمن أوحى إليهم من النبيين، وفيمن هداهم واجتباهم، وقال: «وَلَقَدْ مَنَنَّا عَلَىٰ مُوسَىٰ وَهَارُونَ * وَنَجَّيْنَٰهُمَا وَقَوْمَهُمَا مِنَ ٱلْكَرْبِ ٱلْعَظِيمِ * وَنَصَرْنَٰهُمْ فَكَانُوا۟ هُمُ ٱلْغَٰلِبِينَ * وَءَاتَيْنَٰهُمَا ٱلْكِتَٰبَ ٱلْمُسْتَبِينَ * وَهَدَيْنَٰهُمَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ * وَتَرَكْنَا عَلَيْهِمَا فِى ٱلْأٓخِرِينَ * سَلَٰمٌ عَلَىٰ مُوسَىٰ وَهَارُونَ». ورآه النبي ﷺ ليلة المعراج في السماء الخامسة فرحّب به وقال: مرحبًا بالأخ الصالح والنبي الصالح.","النساء 163، الأنعام 84، الصافات 114–120، ورواه البخاري ومسلم في المعراج"],
   ["وفاته وما لم يثبت","لم يذكر القرآن ولا الحديث الصحيح وقت وفاة هارون ولا مكان قبره، والمشهور في كتب التاريخ أنه مات قبل موسى في التيه، ولا نص قاطعًا فيه فلا نجزم. الثابت أنه نبي وزير لأخيه، شدّ الله به أزره وأشركه في أمره، وثبت على التوحيد ونهى قومه عن عبادة العجل، وسلام الله عليه في الآخرين.","طه 29–32، الصافات 120"]],
  dhulkifl:[
   ["كل مواضع ذكره في القرآن","ذُكر ذو الكفل باسمه في القرآن في موضعين فقط: في سورة الأنبياء مع إسماعيل وإدريس وقيل إنهم كلهم من الصابرين وأُدخلهم الله في رحمته إنهم من الصالحين، وفي سورة ص مع إسماعيل واليسع وقيل وكل من الأخيار. هذا كل ما ورد عنه في كتاب الله؛ لا قوم ذُكروا ولا دعوة ولا معجزة ولا وفاة، ولم يرد عنه في الحديث الصحيح شيء يفصّل قصته.","الأنبياء 85–86، ص 48"],
   ["صابر صالح من الأخيار","أثنى الله عليه بثلاث صفات: الصبر، والصلاح، والخيرية، وأدخله في رحمته. فمن أثنى الله عليه في كتابه بهذا الثناء فقد نال أعظم الذكر ولو لم يعرف الناس تفاصيل قصته. وذُكر في سياق الأنبياء المصطفين الأخيار، فجمهور العلماء على أنه نبي، وقال بعضهم إنه رجل صالح، والظاهر من سياق القرآن نبوته كما قال ابن كثير وغيره.","الأنبياء 85–86، ص 48"],
   ["ما لم يثبت عنه صراحة","هوية ذي الكفل وقصته وقومه وزمانه ومكان قبره لم تثبت في القرآن ولا في حديث صحيح، وكل ما يُروى من قصصه — كأنه كفل قومه أن يكفيهم أمرهم، أو أنه ابن أيوب، أو غير ذلك — من الإسرائيليات والأخبار التي لا تصح، فلا نكتبه كحقيقة. فهذا كل الثابت عنه، ونقف حيث وقف كتاب الله.","الأنبياء 85–86، ص 48"]],
  dawud:[
   ["طالوت والنهر والفئة القليلة","قال نبي لبني إسرائيل بعد موسى: إن الله قد بعث لكم طالوت ملكًا، قالوا: أنى يكون له الملك علينا ونحن أحق بالملك منه ولم يؤت سعة من المال؟ قال: إن الله اصطفاه عليكم وزاده بسطة في العلم والجسم والله يؤتي ملكه من يشاء. فلما فصل طالوت بالجنود قال: إن الله مبتليكم بنهر فمن شرب منه فليس مني ومن لم يطعمه فإنه مني إلا من اغترف غرفة بيده، فشربوا منه إلا قليلًا منهم. فلما جاوزه هو والذين آمنوا معه قالوا: لا طاقة لنا اليوم بجالوت وجنوده، قال الذين يظنون أنهم ملاقو الله: كم من فئة قليلة غلبت فئة كثيرة بإذن الله والله مع الصابرين. ولما برزوا لجالوت وجنوده قالوا: ربنا أفرغ علينا صبرًا وثبت أقدامنا وانصرنا على القوم الكافرين، فهزموهم بإذن الله وقتل داود جالوت وآتاه الله الملك والحكمة وعلّمه مما يشاء.","البقرة 247–251"],
   ["الجبال والطير تسبّح معه والحديد يلين له","آتى الله داود فضلًا: يا جبال أوّبي معه والطير، وألان له الحديد أن اعمل سابغات وقدّر في السرد واعملوا صالحًا إني بما تعملون بصير. وسخّر الله معه الجبال يسبّحن بالعشي والإشراق والطير محشورة كل له أواب، وشدّد ملكه وآتاه الحكمة وفصل الخطاب. فكان ملكًا نبيًا يسبّح فتسبّح الجبال والطير معه، ويعمل الدروع بيده ويأكل من كسبه.","سبأ 10–11، ص 17–20"],
   ["صوته الحسن: مزمار من مزامير آل داود","كان داود حسن الصوت بتلاوة الزبور، وقال النبي ﷺ لأبي موسى الأشعري رضي الله عنه لما سمع قراءته: لقد أوتيت مزمارًا من مزامير آل داود. فشبّه حسن صوت أبي موسى بحسن صوت داود وآله في التلاوة والتسبيح.","رواه البخاري ومسلم"],
   ["وراثة سليمان له: علم ونبوة لا مال","قال الله: وورث سليمان داود وقال يا أيها الناس عُلّمنا منطق الطير وأوتينا من كل شيء إن هذا لهو الفضل المبين. وبيّن النبي ﷺ أن الأنبياء لا يورثون مالًا فقال: لا نورث، ما تركناه صدقة. فوراثة سليمان لداود وراثة النبوة والعلم والملك، لا وراثة الدنانير والدراهم.","النمل 16، ورواه البخاري ومسلم"],
   ["وفاته وما لم يثبت","لم يذكر القرآن ولا الحديث الصحيح عمر داود عند وفاته ولا مكان قبره، فلا نجزم بما يُروى في كتب التاريخ. الثابت أنه قتل جالوت وآتاه الله الملك والحكمة والزبور، وسخّر له الجبال والطير، وألان له الحديد، وكان يصوم يومًا ويفطر يومًا ويقوم ثلث الليل، ويأكل من عمل يده، واستغفر وأناب فغفر الله له وإن له عند الله لزلفى وحسن مآب.","البقرة 251، ص 25، ورواه البخاري ومسلم"]],
  sulayman:[
   ["ورث داود وعُلّم منطق الطير","ورث سليمان أباه داود في النبوة والملك وقال: يا أيها الناس عُلّمنا منطق الطير وأوتينا من كل شيء إن هذا لهو الفضل المبين. وحُشر له جنوده من الجن والإنس والطير فهم يوزعون — يُحبس أولهم على آخرهم لكثرتهم — حتى إذا أتوا على وادي النمل قالت نملة: يا أيها النمل ادخلوا مساكنكم لا يحطمنكم سليمان وجنوده وهم لا يشعرون، فتبسّم ضاحكًا من قولها وقال: رب أوزعني أن أشكر نعمتك التي أنعمت عليّ وعلى والديّ وأن أعمل صالحًا ترضاه وأدخلني برحمتك في عبادك الصالحين.","النمل 16–19"],
   ["الريح والجن وعين القطر","سخّر الله له الريح غدوها شهر ورواحها شهر، وأسال له عين القطر — النحاس المذاب — ومن الجن من يعمل بين يديه بإذن ربه ومن يزغ منهم عن أمره يذقه من عذاب السعير، يعملون له ما يشاء من محاريب وتماثيل وجفان كالجواب وقدور راسيات، وقال الله: اعملوا آل داود شكرًا وقليل من عبادي الشكور. وسخّر له الشياطين كل بنّاء وغوّاص وآخرين مقرّنين في الأصفاد، وقال: هذا عطاؤنا فامنن أو أمسك بغير حساب، وإن له عندنا لزلفى وحسن مآب.","سبأ 12–13، ص 36–40"],
   ["الخيل الصافنات الجياد وفتنته","عُرض على سليمان بالعشي الصافنات الجياد — الخيل الأصيلة — فقال: إني أحببت حب الخير عن ذكر ربي حتى توارت بالحجاب، ردّوها عليّ، فطفق مسحًا بالسوق والأعناق. واختلف المفسرون: أمسح عليها بيده إكرامًا لها، أم ضرب سوقها وأعناقها بالسيف تقربًا إلى الله لما شغلته عن ذكر ربه؟ ولا نجزم بأحد القولين. وقال الله: ولقد فتنا سليمان وألقينا على كرسيه جسدًا ثم أناب، قال: رب اغفر لي وهب لي ملكًا لا ينبغي لأحد من بعدي إنك أنت الوهاب. فتاب وأناب فوهبه الله ملكًا لا ينبغي لأحد من بعده.","ص 31–35"],
   ["«لو قال إن شاء الله»","قال النبي ﷺ: قال سليمان بن داود: لأطوفن الليلة على تسعين امرأة كلهن تأتي بفارس يجاهد في سبيل الله، فقال له صاحبه: قل إن شاء الله، فلم يقل إن شاء الله، فطاف عليهن جميعًا فلم يحمل منهن إلا امرأة واحدة جاءت بشق رجل، والذي نفس محمد بيده لو قال إن شاء الله لجاهدوا في سبيل الله فرسانًا أجمعون. ففيه فضل قول إن شاء الله وتفويض الأمر إلى الله.","رواه البخاري ومسلم"],
   ["موته متكئًا على عصاه ووفاته","فلما قضى الله عليه الموت ما دلّهم على موته إلا دابة الأرض تأكل منسأته — عصاه التي كان متكئًا عليها — فلما خرّ تبيّنت الجن أن لو كانوا يعلمون الغيب ما لبثوا في العذاب المهين. فمات سليمان وهو متكئ على عصاه والجن يعملون له ظانين أنه حي، حتى أكلت الأرضة عصاه فسقط، فعلم الناس أن الجن لا يعلمون الغيب. أما عمره عند موته ومكان قبره فلم يثبتا بنص، فلا نجزم.","سبأ 14"]],
  ilyas:[
   ["كل مواضع ذكره في القرآن","ذُكر إلياس باسمه في القرآن في موضعين: في سورة الأنعام في جملة الأنبياء الذين هداهم الله واجتباهم: «وَزَكَرِيَّا وَيَحْيَىٰ وَعِيسَىٰ وَإِلْيَاسَ ۖ كُلٌّۭ مِّنَ ٱلصَّٰلِحِينَ»، وفي سورة الصافات قصّ الله دعوته قومه وترك عليه في الآخرين سلامًا. هذا كل ما ورد عنه في كتاب الله، ولم يرد عنه في الحديث الصحيح تفصيل لقصته.","الأنعام 85، الصافات 123–132"],
   ["دعوته: أتدعون بعلًا وتذرون أحسن الخالقين؟","قال إلياس لقومه: ألا تتقون؟ أتدعون بعلًا وتذرون أحسن الخالقين، الله ربكم ورب آبائكم الأولين. وبعل صنم كانوا يعبدونه من دون الله. فكذبوه فإنهم لمحضرون — محضرون في العذاب يوم القيامة — إلا عباد الله المخلصين، وترك الله عليه في الآخرين: سلام على إل ياسين، إنا كذلك نجزي المحسنين، إنه من عبادنا المؤمنين. و«إل ياسين» هو إلياس عليه السلام عند جمهور المفسرين، وقيل هو وآله المؤمنون، والمعنى سلام الله عليه وعلى من آمن معه.","الصافات 123–132"],
   ["ما لم يثبت عنه صراحة","تفاصيل قصة إلياس مع قومه وملوكهم، وأنه رُفع حيًا إلى السماء، وأنه يلتقي الخضر كل عام، وغير ذلك مما يُروى في كتب التاريخ والإسرائيليات، لم يثبت في قرآن ولا في حديث صحيح، فلا نكتبه كحقيقة. فهذا كل الثابت عن إلياس عليه السلام: نبي من الصالحين المؤمنين المحسنين، دعا قومه إلى عبادة الله أحسن الخالقين وترك بعل، فكذبوه، وسلام الله عليه في الآخرين.","الأنعام 85، الصافات 123–132"]],
  alyasa:[
   ["كل مواضع ذكره في القرآن","ذُكر اليسع باسمه في القرآن في موضعين فقط: في سورة ص مع إسماعيل وذي الكفل وقيل وكل من الأخيار، وفي سورة الأنعام مع إسماعيل ويونس ولوط في جملة من هداهم الله واجتباهم إلى صراط مستقيم وفضّلهم على العالمين. هذا كل ما ورد عنه في كتاب الله؛ لا قوم ذُكروا ولا دعوة مفصلة ولا معجزة ولا وفاة، ولم يرد عنه في الحديث الصحيح تفصيل لقصته.","ص 48، الأنعام 86"],
   ["من الأخيار المفضلين على العالمين","أثنى الله عليه بأنه من الأخيار، وأنه ممن فضّلهم الله على العالمين وهداهم واجتباهم إلى صراط مستقيم. فمن فضّله الله على العالمين في كتابه فقد نال أعظم الذكر ولو لم يعرف الناس تفاصيل قصته.","ص 48، الأنعام 86–87"],
   ["ما لم يثبت عنه صراحة","قصة اليسع وقومه وزمانه ومكان قبره، وأنه كان خليفة إلياس من بعده، وغير ذلك مما يُروى في كتب التاريخ والإسرائيليات، لم يثبت في قرآن ولا في حديث صحيح، فلا نكتبه كحقيقة. فهذا كل الثابت عن اليسع عليه السلام، ونقف حيث وقف كتاب الله.","ص 48، الأنعام 86"]],
  yunus:[
   ["صاحب الحوت وذو النون","سمّاه الله ذا النون وصاحب الحوت، والنون هو الحوت، وقال لنبيه محمد ﷺ: فاصبر لحكم ربك ولا تكن كصاحب الحوت إذ نادى وهو مكظوم، لولا أن تداركه نعمة من ربه لنُبذ بالعراء وهو مذموم، فاجتباه ربه فجعله من الصالحين. فنهى الله نبيه أن يضجر من قومه كما ضجر يونس، وبيّن أن نعمته تداركت يونس فاجتباه وجعله من الصالحين.","الأنبياء 87، القلم 48–50"],
   ["لولا أنه كان من المسبحين","قال الله: فلولا أنه كان من المسبحين للبث في بطنه إلى يوم يبعثون. فتسبيحه وطاعته لله قبل البلاء وفي بطن الحوت كانا سبب نجاته، فمن عرف الله في الرخاء عرفه الله في الشدة. فنبذه الله بالعراء وهو سقيم وأنبت عليه شجرة من يقطين، وأرسله إلى مئة ألف أو يزيدون فآمنوا فمتّعهم إلى حين.","الصافات 143–148"],
   ["إيمان قومه: القرية الوحيدة التي نفعها إيمانها","قال الله: فلولا كانت قرية آمنت فنفعها إيمانها إلا قوم يونس لما آمنوا كشفنا عنهم عذاب الخزي في الحياة الدنيا ومتّعناهم إلى حين. فكل قرية كذّبت رسولها حتى جاءها العذاب لم ينفعها إيمانها حين رأته، إلا قوم يونس آمنوا قبل نزول العذاب فرفعه الله عنهم. فباب التوبة مفتوح ما لم يغرغر الإنسان أو تطلع الشمس من مغربها.","يونس 98"],
   ["يونس في الحديث الصحيح ووفاته","قال النبي ﷺ: لا ينبغي لعبد أن يقول أنا خير من يونس بن متى، فاسم أبيه متى ثابت في الحديث الصحيح. وقال ﷺ: كأني أنظر إلى يونس على ناقة حمراء جعدة عليه جبة من صوف، خطام ناقته خلبة، وهو يلبي. أما اسم القرية التي أُرسل إليها فالمشهور في كتب التاريخ نينوى، ولم يرد في القرآن ولا في حديث صحيح فلا نجزم به، وكذلك وفاته ومكان قبره لم يثبتا بنص.","رواه البخاري ومسلم (لا ينبغي لعبد)، ورواه مسلم (يلبي)"]],
  zakariya:[
   ["اقتراعهم على كفالة مريم","لما وُضعت مريم عليها السلام تنازع الأحبار في كفالتها، فاقترعوا بأقلامهم أيهم يكفل مريم، فكانت القرعة لزكريا فكفلها، قال الله: وما كنت لديهم إذ يلقون أقلامهم أيهم يكفل مريم وما كنت لديهم إذ يختصمون. فتقبّلها ربها بقبول حسن وأنبتها نباتًا حسنًا وكفّلها زكريا، كلما دخل عليها زكريا المحراب وجد عندها رزقًا.","آل عمران 37 و44"],
   ["استجابة الله له وإصلاح زوجه","قال الله: وزكريا إذ نادى ربه رب لا تذرني فردًا وأنت خير الوارثين، فاستجبنا له ووهبنا له يحيى وأصلحنا له زوجه، إنهم كانوا يسارعون في الخيرات ويدعوننا رغبًا ورهبًا وكانوا لنا خاشعين. فأصلح الله له زوجه العاقر فحملت بيحيى، وكان زكريا وأهله يسارعون في الخيرات ويدعون الله رغبة فيما عنده ورهبة من عذابه، خاشعين له.","الأنبياء 89–90"],
   ["مهنته: كان نجارًا","قال النبي ﷺ: كان زكريا نجارًا. فكان نبي الله يعمل بيده ويأكل من كسبه، كما كان داود يعمل الدروع، فالعمل باليد شرف الأنبياء لا ينقص من قدرهم.","رواه مسلم عن أبي هريرة رضي الله عنه"],
   ["وفاته وما لم يثبت","لم يذكر القرآن ولا الحديث الصحيح وقت وفاة زكريا ولا مكان قبره، وما يُروى عن قتله ونشره بالمنشار فمن الإسرائيليات التي لم تثبت بنص صحيح، فلا نكتبه. الثابت أنه كفل مريم، ودعا ربه خفيًا على الكبر، فبشّره الله بيحيى وأصلح له زوجه، ورأى النبي ﷺ ابنه يحيى وعيسى عليهما السلام في السماء الثانية ليلة المعراج.","مريم 2–11، والأنبياء 89–90"]],
  yahya:[
   ["مصدقًا بكلمة من الله وسيدًا وحصورًا","بشّرت الملائكة زكريا بيحيى مصدقًا بكلمة من الله — أي بعيسى عليه السلام كلمة الله — وسيدًا وحصورًا ونبيًا من الصالحين. والحصور: الذي حبس نفسه عن الشهوات والمعاصي عفة وطاعة لله. وسمّاه الله بنفسه يحيى لم يجعل له من قبل سميًا، فكان اسمه من عند الله لم يُسمَّ به أحد قبله فيما قصّ الله.","آل عمران 39، مريم 7"],
   ["الحكم صبيًا والحنان والزكاة والتقى","قال الله له: يا يحيى خذ الكتاب بقوة، وآتاه الحكم صبيًا وحنانًا من لدنه وزكاة وكان تقيًا وبرًا بوالديه ولم يكن جبارًا عصيًا، وسلام عليه يوم وُلد ويوم يموت ويوم يُبعث حيًا. فآتاه الله الفهم والحكمة وهو صبي، ورحمة وحنانًا على الخلق، وطهارة من الذنوب، وتقوى وبرًا بوالديه، وسلّم عليه في المواطن الثلاثة التي يخافها الإنسان: الولادة والموت والبعث.","مريم 12–15"],
   ["خمس كلمات أمر الله بها يحيى","قال النبي ﷺ: إن الله أمر يحيى بن زكريا بخمس كلمات أن يعمل بها ويأمر بني إسرائيل أن يعملوا بها: أن تعبدوا الله ولا تشركوا به شيئًا، وأن تقيموا الصلاة ولا تلتفتوا فإن الله ينصب وجهه لوجه عبده ما لم يلتفت، وأن تصوموا فإن مثل الصائم كمثل رجل معه صرة مسك في عصابة كلهم يجد ريحها، وإن خلوف فم الصائم أطيب عند الله من ريح المسك، وأن تصدقوا فإن مثل الصدقة كمثل رجل أسره العدو فأوثقوا يديه إلى عنقه وقدموه ليضربوا عنقه فقال: أنا أفدي نفسي منكم بالقليل والكثير ففدى نفسه منهم، وأن تذكروا الله كثيرًا فإن مثل ذلك كمثل رجل خرج العدو في أثره سراعًا حتى أتى حصنًا حصينًا فأحرز نفسه منهم، كذلك العبد لا يحرز نفسه من الشيطان إلا بذكر الله.","رواه الترمذي وقال حسن صحيح"],
   ["في السماء الثانية ووفاته","رأى النبي ﷺ يحيى وعيسى عليهما السلام ليلة المعراج في السماء الثانية، وهما ابنا خالة، فرحّبا به وقالا: مرحبًا بالأخ الصالح والنبي الصالح. أما قتل يحيى المشهور في كتب التاريخ فلم يذكره القرآن ولا ثبت تفصيله في حديث صحيح صريح، فلا نجزم بتفاصيله. الثابت ما وصفه الله به: سيد وحصور ونبي من الصالحين، آتاه الحكم صبيًا، وكان تقيًا برًا بوالديه، وسلام عليه يوم وُلد ويوم يموت ويوم يُبعث حيًا.","رواه البخاري ومسلم في حديث المعراج، ومريم 12–15"]],
  isa:[
   ["نذر أم مريم واصطفاء مريم","قالت امرأة عمران: رب إني نذرت لك ما في بطني محررًا فتقبّل مني إنك أنت السميع العليم، فلما وضعتها قالت: رب إني وضعتها أنثى والله أعلم بما وضعت وليس الذكر كالأنثى وإني سميتها مريم وإني أعيذها بك وذريتها من الشيطان الرجيم، فتقبّلها ربها بقبول حسن وأنبتها نباتًا حسنًا وكفّلها زكريا. وقالت الملائكة: يا مريم إن الله اصطفاك وطهّرك واصطفاك على نساء العالمين، يا مريم اقنتي لربك واسجدي واركعي مع الراكعين. وقال النبي ﷺ: ما من مولود يولد إلا والشيطان يمسّه حين يولد فيستهل صارخًا من مسّ الشيطان إياه، إلا مريم وابنها.","آل عمران 35–43، ورواه البخاري ومسلم"],
   ["روح الله وكلمته ألقاها إلى مريم","أرسل الله إلى مريم روحه جبريل فتمثّل لها بشرًا سويًا، قالت: إني أعوذ بالرحمن منك إن كنت تقيًا، قال: إنما أنا رسول ربك لأهب لك غلامًا زكيًا، قالت: أنى يكون لي غلام ولم يمسسني بشر ولم أك بغيًا؟ قال: كذلك قال ربك هو عليّ هين ولنجعله آية للناس ورحمة منا وكان أمرًا مقضيًا. فحملته وانتبذت به مكانًا قصيًا. وقال الله: إنما المسيح عيسى ابن مريم رسول الله وكلمته ألقاها إلى مريم وروح منه، فآمنوا بالله ورسله ولا تقولوا ثلاثة، انتهوا خيرًا لكم، إنما الله إله واحد سبحانه أن يكون له ولد.","مريم 17–21، النساء 171"],
   ["الإنجيل والحواريون والمائدة","آتى الله عيسى الإنجيل فيه هدى ونور ومصدقًا لما بين يديه من التوراة وهدى وموعظة للمتقين، وقال لقومه: ومصدقًا لما بين يديّ من التوراة ولأحل لكم بعض الذي حُرّم عليكم وجئتكم بآية من ربكم فاتقوا الله وأطيعون، إن الله ربي وربكم فاعبدوه هذا صراط مستقيم. فلما أحسّ عيسى منهم الكفر قال: من أنصاري إلى الله؟ قال الحواريون: نحن أنصار الله آمنا بالله واشهد بأنا مسلمون. وقال الحواريون: يا عيسى ابن مريم هل يستطيع ربك أن ينزّل علينا مائدة من السماء؟ قال: اتقوا الله إن كنتم مؤمنين، قالوا: نريد أن نأكل منها وتطمئن قلوبنا ونعلم أن قد صدقتنا ونكون عليها من الشاهدين، قال عيسى ابن مريم: اللهم ربنا أنزل علينا مائدة من السماء تكون لنا عيدًا لأولنا وآخرنا وآية منك وارزقنا وأنت خير الرازقين، قال الله: إني منزّلها عليكم فمن يكفر بعد منكم فإني أعذبه عذابًا لا أعذبه أحدًا من العالمين.","المائدة 46 و112–115، آل عمران 50–52"],
   ["بشارته بمحمد ﷺ وأنه لا نبي بينهما","قال عيسى: يا بني إسرائيل إني رسول الله إليكم مصدقًا لما بين يديّ من التوراة ومبشرًا برسول يأتي من بعدي اسمه أحمد. وقال النبي ﷺ: أنا أولى الناس بعيسى ابن مريم في الدنيا والآخرة، والأنبياء إخوة لعلات أمهاتهم شتى ودينهم واحد، وليس بيني وبينه نبي. فعيسى آخر أنبياء بني إسرائيل، وبعده محمد ﷺ خاتم النبيين، لا نبي بينهما.","الصف 6، ورواه البخاري ومسلم"],
   ["رفعه إلى الله ومعنى «إني متوفيك»","قال الله له: يا عيسى إني متوفيك ورافعك إليّ ومطهرك من الذين كفروا وجاعل الذين اتبعوك فوق الذين كفروا إلى يوم القيامة. واختلف المفسرون في معنى «متوفيك»: قابضك من الأرض وافيًا، أو منوّمك، أو مميتك بعد نزولك آخر الزمان، والمتفق عليه أن اليهود ما قتلوه وما صلبوه ولكن شُبّه لهم، بل رفعه الله إليه وكان الله عزيزًا حكيمًا، وأنه ينزل آخر الزمان فيموت بعد ذلك موتًا طبيعيًا.","آل عمران 55، النساء 157–158"],
   ["نزوله آخر الزمان وقتل الدجال","أخبر النبي ﷺ أن عيسى ينزل آخر الزمان حكمًا عدلًا فيكسر الصليب ويقتل الخنزير ويضع الجزية ويفيض المال حتى لا يقبله أحد، وينزل عند المنارة البيضاء شرقي دمشق واضعًا كفيه على أجنحة ملكين، فيطلب الدجال حتى يدركه بباب لد فيقتله، ويخرج في زمانه يأجوج ومأجوج فيدعو الله عليهم فيهلكهم، ثم يعيش في الأرض ما شاء الله ثم يموت فيصلي عليه المسلمون ويدفنونه. وهو علم للساعة كما قال تعالى: وإنه لعلم للساعة فلا تمترن بها واتبعون هذا صراط مستقيم.","رواه البخاري ومسلم (حكمًا عدلًا)، ورواه مسلم (النزول والدجال)، ورواه أبو داود بإسناد صحيح (موته وصلاة المسلمين عليه)، والزخرف 61"]],
  muhammad:[
   ["قبل البعثة: اليتم والرعي والتجارة وبناء الكعبة","وُلد ﷺ بمكة عام الفيل يتيم الأب، إذ مات أبوه عبد الله وهو في بطن أمه آمنة بنت وهب، وأرضعته حليمة السعدية في بني سعد كما هو مشهور في كتب السيرة، وماتت أمه وهو صغير فكفله جده عبد المطلب ثم عمه أبو طالب. ورعى الغنم على قراريط لأهل مكة وقال ﷺ: ما بعث الله نبيًا إلا رعى الغنم، قال أصحابه: وأنت؟ قال: نعم كنت أرعاها على قراريط لأهل مكة. وتاجر بمال خديجة بنت خويلد رضي الله عنها إلى الشام فربح، ثم تزوجها وكانت أول من آمن به وصدّقه وواسته بمالها. ولما بنت قريش الكعبة واختلفوا في وضع الحجر الأسود حتى كادوا يقتتلون، رضوا بحكمه فبسط رداءه ووضع الحجر فيه وأمر كل قبيلة أن تأخذ بناحية منه ثم وضعه بيده الشريفة في موضعه، فحقن دماءهم بحكمته قبل نبوته.","سيرة ابن هشام، ورواه البخاري (رعي الغنم)"],
   ["الرؤيا الصادقة وغار حراء وورقة بن نوفل","كان أول ما بُدئ به رسول الله ﷺ من الوحي الرؤيا الصادقة في النوم فكان لا يرى رؤيا إلا جاءت مثل فلق الصبح، ثم حُبّب إليه الخلاء فكان يخلو بغار حراء فيتحنّث فيه الليالي ذوات العدد قبل أن ينزع إلى أهله ويتزود لذلك، حتى جاءه الحق وهو في غار حراء فجاءه الملك فقال: اقرأ، قال: ما أنا بقارئ، فأخذه فغطّه حتى بلغ منه الجهد ثم أرسله فقال: اقرأ، قال: ما أنا بقارئ، فأخذه فغطّه الثانية حتى بلغ منه الجهد ثم أرسله فقال: اقرأ، قال: ما أنا بقارئ، فأخذه فغطّه الثالثة ثم أرسله فقال: اقرأ باسم ربك الذي خلق خلق الإنسان من علق اقرأ وربك الأكرم الذي علّم بالقلم علّم الإنسان ما لم يعلم. فرجع بها رسول الله ﷺ يرجف فؤاده فدخل على خديجة فقال: زمّلوني زمّلوني، فزمّلوه حتى ذهب عنه الروع، ثم انطلقت به خديجة إلى ورقة بن نوفل ابن عمها وكان امرأ تنصّر في الجاهلية يكتب الكتاب العبراني، فقال ورقة: هذا الناموس الذي نزّل الله على موسى، يا ليتني فيها جذعًا، يا ليتني أكون حيًا إذ يخرجك قومك، فقال رسول الله ﷺ: أو مخرجيّ هم؟ قال: نعم لم يأت رجل قط بمثل ما جئت به إلا عودي، وإن يدركني يومك أنصرك نصرًا مؤزرًا. ثم لم ينشب ورقة أن توفي وفتر الوحي.","رواه البخاري ومسلم عن عائشة رضي الله عنها"],
   ["الدعوة سرًا ثم جهرًا وأذى قريش","دعا ﷺ إلى التوحيد سرًا ثلاث سنين فآمن به خديجة وأبو بكر وعلي بن أبي طالب وزيد بن حارثة وغيرهم من السابقين الأولين، ثم أمره الله بالجهر: فاصدع بما تؤمر وأعرض عن المشركين، فدعا قومه إلى عبادة الله وحده وترك الأصنام، فعاداه قومه وآذوه وآذوا أصحابه الضعفاء كبلال وعمار وأبويه، فأمر أصحابه بالهجرة إلى الحبشة عند النجاشي الملك الذي لا يُظلم عنده أحد، فهاجر منهم من هاجر. وحاصرته قريش وبنو هاشم في شعب أبي طالب ثلاث سنين لا يبيعونهم ولا يبتاعون منهم حتى أكلوا ورق الشجر، ثم نقضت الصحيفة الظالمة. ومات عمه أبو طالب الذي كان يحميه وزوجته خديجة التي كانت تواسيه في عام واحد سُمّي عام الحزن، وخرج إلى الطائف يدعو أهلها فردّوه وسلّطوا عليه سفهاءهم يرمونه بالحجارة حتى أدموا عقبيه، فدعا ربه دعاءه المشهور: اللهم إليك أشكو ضعف قوتي وقلة حيلتي وهواني على الناس، يا أرحم الراحمين أنت رب المستضعفين وأنت ربي، إلى من تكلني؟ إلى بعيد يتجهمني أم إلى عدو ملّكته أمري؟ إن لم يكن بك عليّ غضب فلا أبالي. وبعث الله إليه ملك الجبال يستأذنه أن يطبق عليهم الأخشبين فقال ﷺ: بل أرجو أن يخرج الله من أصلابهم من يعبد الله وحده لا يشرك به شيئًا.","الحجر 94، سيرة ابن هشام، ورواه البخاري ومسلم (ملك الجبال)"],
   ["الإسراء والمعراج وفرض الصلوات الخمس","أسرى الله بعبده ليلًا من المسجد الحرام إلى المسجد الأقصى الذي بارك حوله ليريه من آياته إنه هو السميع البصير، فركب البراق وربطه بحلقة باب المسجد الأقصى وصلّى بالأنبياء إمامًا، ثم عُرج به إلى السماوات العلا فلقي آدم في الأولى ويحيى وعيسى في الثانية ويوسف في الثالثة وإدريس في الرابعة وهارون في الخامسة وموسى في السادسة وإبراهيم في السابعة مسندًا ظهره إلى البيت المعمور، ثم رُفع إلى سدرة المنتهى ففرض الله عليه خمسين صلاة، فما زال يرجع بين ربه وموسى يسأله التخفيف حتى جعلها خمس صلوات في اليوم والليلة بأجر خمسين، وقال الله: هي خمس وهي خمسون لا يُبدّل القول لديّ. ورأى من آيات ربه الكبرى، وأُتي بإناء من خمر وإناء من لبن فاختار اللبن فقيل له: هديت للفطرة.","الإسراء 1، النجم 1–18، ورواه البخاري ومسلم"],
   ["بيعتا العقبة وبناء مجتمع المدينة","عرض ﷺ نفسه على القبائل في المواسم يقول: من يؤويني؟ من ينصرني حتى أبلّغ رسالات ربي وله الجنة؟ حتى لقي نفرًا من أهل يثرب عند العقبة فبايعوه بيعة العقبة الأولى على ألا يشركوا بالله شيئًا ولا يسرقوا ولا يزنوا ولا يقتلوا أولادهم، وبعث معهم مصعب بن عمير يعلّمهم القرآن ففشا الإسلام في المدينة، ثم بايعه في العام التالي ثلاثة وسبعون رجلًا وامرأتان بيعة العقبة الثانية على أن يمنعوه مما يمنعون منه نساءهم وأبناءهم. ولما أذن الله له بالهجرة خرج مع أبي بكر واختفيا في غار ثور ثلاث ليال والمشركون يطلبونهما، ووقفوا على باب الغار فقال أبو بكر: يا رسول الله لو أن أحدهم نظر إلى قدميه لأبصرنا، فقال ﷺ: يا أبا بكر ما ظنك باثنين الله ثالثهما؟ لا تحزن إن الله معنا. وخرج سراقة بن مالك في أثرهما يريد الجائزة فساخت قوائم فرسه في الأرض فطلب الأمان فأمّنه. ووصل المدينة فنزل بقباء وأسس مسجد قباء، ثم دخل المدينة فنزل عند أبي أيوب الأنصاري حتى بنى مسجده وحجره، وآخى بين المهاجرين والأنصار، وكتب الصحيفة بين المسلمين واليهود، وشُرع الأذان وصيام رمضان والزكاة، وحُوّلت القبلة إلى الكعبة.","التوبة 40، سيرة ابن هشام، ورواه البخاري ومسلم (الغار وسراقة)"],
   ["بدر الكبرى وأحد والخندق","في السنة الثانية للهجرة خرج ﷺ في ثلاثمئة وبضعة عشر رجلًا يعترض عير قريش، فنجت العير وجاء جيش قريش في نحو ألف مقاتل، فاستشار أصحابه فقال سعد بن معاذ: امض لما أردت فنحن معك، فالتقوا ببدر فنصر الله المسلمين وهم أذلة، وقُتل من صناديد قريش سبعون وأُسر سبعون. وفي السنة الثالثة خرجت قريش بثلاثة آلاف إلى أحد، فأمر ﷺ الرماة أن يلزموا الجبل ولا يبرحوا ولو رأوا الطير تخطفهم، فلما انهزم المشركون نزل أكثر الرماة طلبًا للغنيمة فالتفّ خالد بن الوليد من خلف الجبل فانقلب النصر، وقُتل حمزة عم النبي ﷺ وسبعون من المسلمين، وجُرح وجهه ﷺ وكُسرت رباعيته وهُشمت البيضة على رأسه وهو يمسح الدم ويقول: كيف يفلح قوم شجّوا نبيهم وكسروا رباعيته وهو يدعوهم إلى الله؟ فأنزل الله: ليس لك من الأمر شيء. وفي السنة الخامسة تحزّبت الأحزاب من قريش وغطفان ويهود بني النضير على المدينة في عشرة آلاف، فحفر المسلمون الخندق بمشورة سلمان الفارسي وصبروا على البرد والجوع، وبعث الله ريحًا وجنودًا لم تروها فردّ الله الذين كفروا بغيظهم لم ينالوا خيرًا وكفى الله المؤمنين القتال.","آل عمران 123 و152 و128، الأحزاب 9–25، ورواه البخاري ومسلم"],
   ["الحديبية ورسائل الملوك وخيبر","في السنة السادسة خرج ﷺ معتمرًا في ألف وأربعمئة من أصحابه لا يريد قتالًا، فصدّته قريش عن البيت فعقد معهم صلح الحديبية على أن يرجع عامه ذلك ويعتمر من قابل، وأن تضع الحرب أوزارها عشر سنين، فكان الصلح فتحًا مبينًا كما سمّاه الله، وأمن الناس واختلط المسلمون بالمشركين فدخل في الإسلام في سنتين مثل من دخل فيه قبل ذلك أو أكثر. وبعث ﷺ رسله بكتب إلى الملوك يدعوهم إلى الإسلام: إلى هرقل عظيم الروم وكسرى ملك فارس والنجاشي ملك الحبشة والمقوقس عظيم القبط وغيرهم، فأسلم النجاشي وأكرم المقوقس رسوله، ومزّق كسرى الكتاب فدعا عليه ﷺ أن يمزّق الله ملكه. وفي السنة السابعة فتح خيبر، واعتمر عمرة القضاء، وفي الثامنة كانت سرية مؤتة التي استشهد فيها زيد بن حارثة وجعفر بن أبي طالب وعبد الله بن رواحة رضي الله عنهم.","الفتح 1، ورواه البخاري ومسلم (الحديبية وكتاب هرقل)، وسيرة ابن هشام"],
   ["فتح مكة والعفو العام وحنين وتبوك","نقضت قريش صلح الحديبية بإعانتها حلفاءها على خزاعة حلفاء النبي ﷺ، فخرج ﷺ في عشرة آلاف ففتح مكة في رمضان من السنة الثامنة ودخلها متواضعًا مطأطئ الرأس حتى كادت لحيته تمس رحله، وطاف بالبيت وطهّره من الأصنام وهو يقول: جاء الحق وزهق الباطل إن الباطل كان زهوقًا، ووقف على باب الكعبة وقريش تحته فقال: يا معشر قريش ما ترون أني فاعل بكم؟ قالوا: خيرًا، أخ كريم وابن أخ كريم، قال: اذهبوا فأنتم الطلقاء. ثم خرج إلى حنين فأعجبت المسلمين كثرتهم فلم تغن عنهم شيئًا وولّوا مدبرين، وثبت ﷺ على بغلته والعباس آخذ بلجامها ينادي: يا أصحاب السمرة، يا أصحاب سورة البقرة، فرجعوا فأنزل الله سكينته ونصره. وفي السنة التاسعة خرج إلى تبوك في حر شديد وجيش العسرة، فتخلّف المنافقون وصدق المؤمنون، ورجع دون قتال وقد أرهب الروم، وقدمت وفود العرب تعلن إسلامها فدخل الناس في دين الله أفواجًا.","الإسراء 81، التوبة 25–26، النصر 1–2، ورواه البخاري ومسلم، وسيرة ابن هشام"],
   ["حجة الوداع وخطبته الجامعة","في السنة العاشرة حجّ ﷺ حجة الوداع ومعه جموع عظيمة من المسلمين، فخطب الناس بعرفة فقال: إن دماءكم وأموالكم وأعراضكم عليكم حرام كحرمة يومكم هذا في شهركم هذا في بلدكم هذا، ألا كل شيء من أمر الجاهلية تحت قدميّ موضوع، ودماء الجاهلية موضوعة، وربا الجاهلية موضوع، فاتقوا الله في النساء فإنكم أخذتموهن بأمانة الله واستحللتم فروجهن بكلمة الله، وقد تركت فيكم ما لن تضلوا بعده إن اعتصمتم به كتاب الله، وأنتم تُسألون عني فما أنتم قائلون؟ قالوا: نشهد أنك قد بلّغت وأديت ونصحت، فقال بإصبعه السبابة يرفعها إلى السماء وينكتها إلى الناس: اللهم اشهد، اللهم اشهد، اللهم اشهد. ونزل قوله تعالى: اليوم أكملت لكم دينكم وأتممت عليكم نعمتي ورضيت لكم الإسلام دينًا.","المائدة 3، ورواه مسلم عن جابر رضي الله عنه"],
   ["مرضه ووفاته ﷺ واختياره الرفيق الأعلى","لما رجع ﷺ من حجة الوداع اشتكى في صفر من السنة الحادية عشرة، واستأذن أزواجه أن يُمرّض في بيت عائشة رضي الله عنها فأذنّ له، فخرج يهادى بين رجلين ورجلاه تخطّان في الأرض من الوجع. وأمر أبا بكر أن يصلي بالناس، وخرج في آخر صلاة صلاها المسلمون وهو حي فكشف ستر الحجرة فنظر إليهم وهم صفوف في الصلاة فتبسّم يضحك، وهمّ المسلمون أن يفتتنوا في صلاتهم فرحًا به، فأشار إليهم أن أتموا صلاتكم وأرخى الستر. وفي آخر يوم من حياته دخل عليه عبد الرحمن بن أبي بكر بسواك فأبصره ﷺ ينظر إليه فعرفت عائشة أنه يحبه فأخذته فليّنته ودفعته إليه فاستنّ به كأحسن ما كان مستنًا، ثم رفع يده أو إصبعه وقال: في الرفيق الأعلى، ثلاثًا، ثم قضى ﷺ وكانت رأسه على صدر عائشة، فمات في ربيع الأول سنة إحدى عشرة للهجرة، وغسّله علي بن أبي طالب والعباس وابناه الفضل وقثم وأسامة بن زيد وشقران رضي الله عنهم، وصلى عليه المسلمون أفرادًا، ودُفن في حجرة عائشة حيث قُبض. وقام أبو بكر في الناس فقال: من كان يعبد محمدًا فإن محمدًا قد مات، ومن كان يعبد الله فإن الله حي لا يموت، قال الله تعالى: وما محمد إلا رسول قد خلت من قبله الرسل أفإن مات أو قُتل انقلبتم على أعقابكم؟","آل عمران 144، ورواه البخاري ومسلم عن عائشة رضي الله عنها"],
   ["أخلاقه وشمائله: كان خلقه القرآن","سُئلت عائشة رضي الله عنها عن خلق رسول الله ﷺ فقالت: كان خلقه القرآن. وكان أجود الناس بالخير وأجود ما يكون في رمضان، وكان أشجع الناس، وكان أرحم الناس بالصغير والكبير، وما ضرب بيده شيئًا قط إلا أن يجاهد في سبيل الله، وما ضرب خادمًا ولا امرأة قط، وما انتقم لنفسه قط إلا أن تُنتهك حرمة الله فينتقم لله، وما خُيّر بين أمرين إلا اختار أيسرهما ما لم يكن إثمًا. وكان يكون في مهنة أهله — في خدمتهم — فإذا حضرت الصلاة خرج إلى الصلاة، وكان يخصف نعله ويرقع ثوبه ويحلب شاته ويخدم نفسه، وكان ضحكه تبسمًا، وكان أشد حياء من العذراء في خدرها، وكان يقبل الهدية ويثيب عليها ولا يأكل الصدقة. وقال ﷺ: إنما بُعثت لأتمم مكارم الأخلاق، وقال: أقربكم مني مجلسًا يوم القيامة أحاسنكم أخلاقًا.","القلم 4، ورواه مسلم (خلقه القرآن)، ورواه البخاري ومسلم (جوده وشجاعته ومهنة أهله)"],
   ["معجزاته الثابتة في الصحيح","أعظم معجزاته القرآن الذي تحدى الله به الإنس والجن أن يأتوا بمثله فعجزوا، وهو باق إلى يوم القيامة. وانشق القمر في عهده بمكة فرآه الناس فرقتين فقال ﷺ: اشهدوا. وأسرى الله به إلى بيت المقدس وعرج به إلى السماء. ونبع الماء من بين أصابعه يوم الحديبية فتوضأ القوم وشربوا وهم ألف وأربعمئة، وكثّر الطعام القليل حتى شبع منه الجمع الغفير، وحنّ إليه جذع النخلة الذي كان يخطب عليه لما اتخذ المنبر حتى سمعوا له صوتًا كصوت العشار فضمّه إليه فسكن. وسلّم عليه الحجر والشجر، وكل ذلك ثابت في الصحيحين لا يحتاج إلى روايات ضعيفة.","الإسراء 88، القمر 1–2، ورواه البخاري ومسلم"],
   ["أزواجه وأولاده وذريته","تزوج ﷺ خديجة بنت خويلد رضي الله عنها فأنجبت له القاسم وعبد الله وزينب ورقية وأم كلثوم وفاطمة رضي الله عنهم، ومات أبناؤه الذكور صغارًا، ولم يتزوج عليها حتى ماتت. ثم تزوج سودة بنت زمعة، وعائشة بنت أبي بكر، وحفصة بنت عمر، وزينب بنت خزيمة، وأم سلمة هند بنت أبي أمية، وزينب بنت جحش، وجويرية بنت الحارث، وأم حبيبة رملة بنت أبي سفيان، وصفية بنت حيي، وميمونة بنت الحارث رضي الله عنهن أجمعين، وهن أمهات المؤمنين. وأنجب من مارية القبطية إبراهيم فمات صغيرًا فقال ﷺ: إن العين تدمع والقلب يحزن ولا نقول إلا ما يرضي ربنا وإنا بفراقك يا إبراهيم لمحزونون. وبقيت ذريته من ابنته فاطمة رضي الله عنها سيدة نساء أهل الجنة، ومن ابنيها الحسن والحسين سيدي شباب أهل الجنة.","الأحزاب 6، سيرة ابن هشام، ورواه البخاري ومسلم (موت إبراهيم وفضل فاطمة)"],
   ["رحمة للعالمين وخاتم النبيين وشفاعته","قال الله عنه: وما أرسلناك إلا رحمة للعالمين، وقال: ما كان محمد أبا أحد من رجالكم ولكن رسول الله وخاتم النبيين وكان الله بكل شيء عليمًا، وقال: لقد جاءكم رسول من أنفسكم عزيز عليه ما عنتم حريص عليكم بالمؤمنين رؤوف رحيم. وهو صاحب الشفاعة العظمى يوم القيامة إذ يأتيه الناس بعد آدم ونوح وإبراهيم وموسى وعيسى فيقول: أنا لها، فيسجد تحت العرش فيُقال له: يا محمد ارفع رأسك وسل تُعط واشفع تُشفّع. وحقّه على أمته أن يؤمنوا به ويطيعوه ويحبوه أكثر من أنفسهم وأهليهم، قال ﷺ: لا يؤمن أحدكم حتى أكون أحب إليه من والده وولده والناس أجمعين، وأن يكثروا الصلاة والسلام عليه كما أمر الله: إن الله وملائكته يصلون على النبي يا أيها الذين آمنوا صلوا عليه وسلموا تسليمًا.","الأنبياء 107، الأحزاب 40 و56، التوبة 128، ورواه البخاري ومسلم"]]
  };
  var PROPHET_INDEX={
  adam:"ذُكر باسمه في: البقرة، آل عمران، المائدة، الأعراف، الإسراء، الكهف، مريم، طه، ص. وقصة خلقه وسجود الملائكة له في البقرة والأعراف والحجر والإسراء والكهف وطه وص.",
  idris:"ذُكر باسمه في ثلاثة مواضع فقط: مريم 56–57، الأنبياء 85، الأنعام 86.",
  nuh:"ذُكر باسمه في: آل عمران، النساء، الأنعام، الأعراف، التوبة، يونس، هود، إبراهيم، الإسراء، مريم، الأنبياء، الحج، المؤمنون، الفرقان، الشعراء، العنكبوت، الأحزاب، ص، غافر، الشورى، ق، الذاريات، النجم، القمر، الحديد، التحريم، وسورة نوح كاملة في دعوته.",
  hud:"ذُكر باسمه في: الأعراف 65–72، هود 50–60، الشعراء 123–140، فصلت 15، الأحقاف 21–26. وذُكر قومه عاد في التوبة وإبراهيم والحج والفرقان والعنكبوت وص وق والذاريات والنجم والقمر والحاقة والفجر.",
  salih:"ذُكر باسمه في: الأعراف 73–79، هود 61–68، الشعراء 141–159، النمل 45–53، فصلت 17، القمر 23–31، الشمس 11–15. وذُكر قومه ثمود في التوبة وإبراهيم والحج والفرقان والعنكبوت وص وق والذاريات والنجم والحاقة والفجر.",
  ibrahim:"ذُكر باسمه في: البقرة، آل عمران، النساء، الأنعام، التوبة، هود، يوسف، إبراهيم، الحجر، النحل، مريم، الأنبياء، الحج، الشعراء، العنكبوت، الأحزاب، الصافات، ص، الشورى، الزخرف، الذاريات، النجم، الحديد، الممتحنة، الأعلى.",
  lut:"ذُكر باسمه في: الأنعام 86، الأعراف 80–84، هود 69–83، الحجر 57–77، الأنبياء 71 و74، الحج 43، الشعراء 160–175، النمل 54–58، العنكبوت 26 و28–35، ص 13، ق 13، القمر 33–39، التحريم 10.",
  ismail:"ذُكر باسمه في: البقرة، آل عمران 84، النساء 163، الأنعام 86، إبراهيم 39، مريم 54–55، الأنبياء 85، ص 48.",
  ishaq:"ذُكر باسمه في: البقرة، آل عمران، النساء، الأنعام، هود، يوسف، إبراهيم، مريم 49، الأنبياء 72، العنكبوت 27، الصافات 112–113، ص 45. والبشارة به بغلام عليم في الحجر والذاريات دون تسميته.",
  yaqub:"ذُكر باسمه في: البقرة، آل عمران 84، النساء 163، الأنعام 84، هود 71، يوسف، مريم 49، الأنبياء 72، العنكبوت 27، ص 45.",
  yusuf:"ذُكر باسمه في: الأنعام 84، وسورة يوسف كاملة في قصته، وغافر 34. وقصته هي أحسن القصص كما قال الله في أول سورتها.",
  ayyub:"ذُكر باسمه في أربعة مواضع: النساء 163، الأنعام 84، الأنبياء 83–84، ص 41–44.",
  shuayb:"ذُكر باسمه في: الأعراف 85–93، هود 84–95، الشعراء 176–191، العنكبوت 36–37. وذُكر أصحاب الأيكة في الحجر والشعراء وق.",
  musa:"أكثر الأنبياء ذكرًا في القرآن، ذُكر باسمه في: البقرة، آل عمران، النساء، المائدة، الأنعام، الأعراف، يونس، هود، إبراهيم، الإسراء، الكهف، مريم، طه، الأنبياء، الحج، المؤمنون، الفرقان، الشعراء، النمل، القصص، العنكبوت، السجدة، الأحزاب، غافر، فصلت، الشورى، الزخرف، الدخان، الذاريات، النجم، الصف، النازعات، الأعلى.",
  harun:"ذُكر باسمه في: البقرة 248، النساء 163، الأنعام 84، الأعراف 142 و150، يونس 75، مريم 28 و53، طه، الأنبياء 48، المؤمنون 45، الفرقان 35، الشعراء 13 و48، القصص 34، الصافات 114 و120.",
  dhulkifl:"ذُكر باسمه في موضعين فقط: الأنبياء 85–86، ص 48.",
  dawud:"ذُكر باسمه في: البقرة 251، النساء 163، المائدة 78، الأنعام 84، الإسراء 55، الأنبياء 78–80، النمل 15–16، سبأ 10–11، ص 17–26.",
  sulayman:"ذُكر باسمه في: البقرة 102، النساء 163، الأنعام 84، الأنبياء 78–82، النمل 15–44، سبأ 12–14، ص 30–40.",
  ilyas:"ذُكر باسمه في موضعين فقط: الأنعام 85، الصافات 123–132.",
  alyasa:"ذُكر باسمه في موضعين فقط: الأنعام 86، ص 48.",
  yunus:"ذُكر باسمه في: النساء 163، الأنعام 86، يونس 98، الأنبياء 87–88، الصافات 139–148. وذُكر بلقب صاحب الحوت في القلم 48–50، وذي النون في الأنبياء 87.",
  zakariya:"ذُكر باسمه في: آل عمران 37–41، الأنعام 85، مريم 2–11، الأنبياء 89–90.",
  yahya:"ذُكر باسمه في: آل عمران 39، الأنعام 85، مريم 7 و12–15، الأنبياء 90.",
  isa:"ذُكر باسمه في: البقرة، آل عمران، النساء، المائدة، الأنعام 84، مريم 19–36، المؤمنون 50، الأحزاب 7، الزخرف 57–65، الحديد 27، الصف 6 و14. وذُكرت أمه مريم في آل عمران ومريم والأنبياء والتحريم.",
  muhammad:"ذُكر باسمه محمد في: آل عمران 144، الأحزاب 40، محمد 2، الفتح 29، وذُكر باسم أحمد في الصف 6 على لسان عيسى عليه السلام، وخوطب في القرآن بالنبي والرسول في مواضع كثيرة، وسيرته في القرآن والسنة الصحيحة وكتب السيرة المعتمدة كسيرة ابن هشام."
  };
  function prophetSections(p){ return p.s.concat(PROPHET_MORE[p.id]||[]); }
  function prophetById(id){
    for(var i=0;i<PROPHETS.length;i++) if(PROPHETS[i].id===id) return PROPHETS[i];
    return null;
  }
  window.__prophetTitle=function(id){
    var p=prophetById(id); return p ? (p.id==="muhammad" ? "سيرة النبي محمد ﷺ" : "قصة "+p.n+" عليه السلام") : "قصص الأنبياء والسيرة";
  };
  function prEl(tag,cls,text){
    var e=document.createElement(tag);
    if(cls) e.className=cls;
    if(text!=null) e.textContent=text;
    return e;
  }
  function openProphet(id){
    if(typeof Nav!=="undefined" && typeof baseScreen==="function")
      Nav.push(baseScreen("prophet:"+id));
  }
  function initStories(){
    var box=$("storiesBox"); if(!box || box.dataset.done) return;
    box.dataset.done="1";
    var grid=prEl("div","pr-grid");
    PROPHETS.forEach(function(p,i){
      var card=prEl("button","pr-card"+(p.id==="muhammad"?" pr-featured":""));
      card.type="button";
      card.setAttribute("aria-label","اقرأ "+(p.id==="muhammad"?"سيرة النبي محمد ﷺ":"قصة "+p.n+" عليه السلام"));
      var top=prEl("span","pr-card-top");
      top.appendChild(prEl("span","pr-num",String(i+1)));
      top.appendChild(prEl("span","pr-people",p.p));
      card.appendChild(top);
      card.appendChild(prEl("span","pr-name",p.n+(p.id==="muhammad"?"":" عليه السلام")));
      card.appendChild(prEl("span","pr-title",p.t));
      card.appendChild(prEl("span","pr-desc",p.d));
      card.appendChild(prEl("span","pr-go",(p.id==="muhammad"?"اقرأ سيرته كاملة":"اقرأ قصته كاملة")+" · "+prophetSections(p).length+" فصلًا"));
      card.addEventListener("click",function(){ openProphet(p.id); });
      grid.appendChild(card);
    });
    box.appendChild(grid);
    var search=$("prophetSearch");
    if(search && !search.dataset.done){
      search.dataset.done="1";
      search.addEventListener("input",function(){
        var q=search.value.replace(/\s+/g," ").trim();
        Array.prototype.forEach.call(grid.children,function(card,i){
          var p=PROPHETS[i];
          var hay=p.n+" "+p.t+" "+p.p;
          card.style.display=(!q || hay.indexOf(q)!==-1) ? "" : "none";
        });
      });
    }
  }
  function renderProphet(id){
    var box=$("prophetBox"); if(!box) return;
    var p=prophetById(id) || PROPHETS[0];
    var idx=PROPHETS.indexOf(p);
    box.innerHTML="";
    var hero=prEl("div","pr-hero");
    hero.appendChild(prEl("div","pr-hero-num","النبي "+(idx+1)+" من 25"));
    hero.appendChild(prEl("h2","pr-hero-name",p.n+(p.id==="muhammad"?"":" عليه السلام")));
    hero.appendChild(prEl("div","pr-hero-title",p.t));
    hero.appendChild(prEl("p","pr-hero-desc",p.d));
    var meta=prEl("div","pr-meta");
    meta.appendChild(prEl("span","pr-chip",p.p));
    meta.appendChild(prEl("span","pr-chip","من القرآن والحديث الصحيح"));
    var allSecs=prophetSections(p);
    meta.appendChild(prEl("span","pr-chip",allSecs.length+" فصلًا بمصدر كل فصل"));
    hero.appendChild(meta);
    box.appendChild(hero);
    p.v.forEach(function(v){
      var vb=prEl("div","pr-verse");
      vb.appendChild(prEl("p","pr-verse-text","﴿ "+v[0]+" ﴾"));
      vb.appendChild(prEl("p","pr-verse-ref",v[1]));
      box.appendChild(vb);
    });
    if(PROPHET_INDEX[p.id]){
      var ib=prEl("div","pr-index");
      ib.appendChild(prEl("h3",null,"مواضع ذكره في القرآن"));
      ib.appendChild(prEl("p",null,PROPHET_INDEX[p.id]));
      box.appendChild(ib);
    }
    var toc=prEl("div","pr-toc");
    toc.appendChild(prEl("h3",null,"فصول القصة — اضغط أي فصل للانتقال إليه"));
    var tocList=prEl("div","pr-toc-list");
    allSecs.forEach(function(sec,i){
      var tb=prEl("button","pr-toc-btn",(i+1)+". "+sec[0]);
      tb.type="button";
      tb.addEventListener("click",function(){
        var target=document.getElementById("pr-sec-"+p.id+"-"+i);
        if(target) target.scrollIntoView({behavior:"smooth",block:"start"});
      });
      tocList.appendChild(tb);
    });
    toc.appendChild(tocList);
    box.appendChild(toc);
    allSecs.forEach(function(sec,i){
      var s=prEl("div","pr-sec");
      s.id="pr-sec-"+p.id+"-"+i;
      var sh=prEl("h3");
      sh.appendChild(prEl("span","pr-sec-num",String(i+1)));
      sh.appendChild(document.createTextNode(sec[0]));
      s.appendChild(sh);
      s.appendChild(prEl("p",null,sec[1]));
      s.appendChild(prEl("p","pr-src","المصدر: "+sec[2]));
      box.appendChild(s);
    });
    if(p.l && p.l.length){
      var lb=prEl("div","pr-lessons");
      lb.appendChild(prEl("h3",null,"من عبر القصة"));
      var ul=prEl("ul");
      p.l.forEach(function(t){ ul.appendChild(prEl("li",null,t)); });
      lb.appendChild(ul);
      box.appendChild(lb);
    }
    if(p.x){
      var nb=prEl("div","pr-note");
      nb.appendChild(prEl("b",null,"تنبيه منهجي: "));
      nb.appendChild(document.createTextNode(p.x));
      box.appendChild(nb);
    }
    var nav=prEl("div","pr-nav");
    var prev=PROPHETS[idx-1], next=PROPHETS[idx+1];
    if(prev){
      var pb=prEl("button","btn pr-nav-btn","السابق: "+prev.n);
      pb.type="button";
      pb.addEventListener("click",function(){ openProphet(prev.id); });
      nav.appendChild(pb);
    }
    var listBtn=prEl("button","btn primary pr-nav-btn","كل الأنبياء");
    listBtn.type="button";
    listBtn.addEventListener("click",function(){
      if(typeof Nav!=="undefined" && Nav.prevKey && Nav.prevKey()==="feat:featStories") Nav.back();
      else if(typeof openFeature==="function") openFeature("featStories");
    });
    nav.appendChild(listBtn);
    if(next){
      var nb2=prEl("button","btn pr-nav-btn","التالي: "+next.n);
      nb2.type="button";
      nb2.addEventListener("click",function(){ openProphet(next.id); });
      nav.appendChild(nb2);
    }
    box.appendChild(nav);
    var title=$("pageTitle");
    if(title) title.textContent=window.__prophetTitle(p.id);
  }
  window.renderProphet=renderProphet;

  /* ---------- عدم إزعاج + سنن + تباين + أذان سريع + أوفلاين ---------- */
  var smart=load("azkar_smart",{dnd:false,sunnah:false,contrast:false});
  function dndActive(){
    if(!smart.dnd) return false;
    var now=Date.now();
    return prayerRows().some(function(r){ return now>=r.epoch && now<r.epoch+20*60000; });
  }
  window.AzkarDND={active:dndActive};
  function paintSmart(){
    [["dndToggle",smart.dnd],["sunnahToggle",smart.sunnah],
     ["contrastToggle",smart.contrast]].forEach(function(pair){
      var node=$(pair[0]);
      if(node&&node.checked!==!!pair[1]) node.checked=!!pair[1];
    });
    if(document.documentElement.classList.contains("hc")!==!!smart.contrast)
      document.documentElement.classList.toggle("hc",!!smart.contrast);
    var status=smart.dnd?
      (dndActive()?"وضع عدم الإزعاج مفعّل الآن داخل وقت الصلاة: التذكيرات مكتومة.":"وضع عدم الإزعاج جاهز: سيكتم التذكيرات 20 دقيقة من دخول كل صلاة."):"";
    var statusEl=$("smartStatus");
    if(statusEl&&statusEl.textContent!==status) statusEl.textContent=status;
  }
  function checkSunnah(){
    if(!smart.sunnah) return;
    if(dndActive()) return; /* كتم عدم الإزعاج وقت الصلاة */
    var now=new Date(), day=now.getDay(), key="azkar_sunnah_"+todayKey(now);
    if(load(key,false)) return;
    var msg="";
    var hijriToday = (window.DateConverter && DateConverter._test)
      ? DateConverter._test.gregToHijri(todayKey()) : null;
    var noFast = hijriToday && (hijriToday.month===9 ||
      (hijriToday.month===10 && hijriToday.day===1) ||
      (hijriToday.month===12 && hijriToday.day>=10 && hijriToday.day<=13));
    if((day===1||day===4) && !noFast) msg="اليوم "+(day===1?"الاثنين":"الخميس")+"، ويُستحب صيامه اقتداءً بالنبي ﷺ.";
    if(day===5) msg="اليوم الجمعة، فاقرأ سورة الكهف وأكثر من الصلاة على النبي ﷺ.";
    if(msg && now.getHours()>=5 && now.getHours()<12){
      save(key,true);
      if(typeof toast==="function") toast(msg);
      if("Notification" in window && Notification.permission==="granted"){
        try{ new Notification("تذكير بالسنة",{body:msg}); }catch(e){}
      }
    }
  }
  function initSmart(){
    if(!$("dndToggle")) return;
    paintSmart(); checkSunnah();
    setInterval(function(){ paintSmart(); checkSunnah(); },60000);
    [["dndToggle","dnd"],["sunnahToggle","sunnah"],["contrastToggle","contrast"]].forEach(function(pair){
      $(pair[0]).addEventListener("change",function(){
        smart[pair[1]]=this.checked; save("azkar_smart",smart); paintSmart(); checkSunnah();
        if(pair[1]==="sunnah"&&this.checked&&"Notification" in window&&Notification.permission==="default")
          Notification.requestPermission();
      });
    });
    function quickAdhan(){
      var cb=$("adhanEnabled");
      if(cb && !cb.checked){ cb.checked=true; cb.dispatchEvent(new Event("change")); }
      if(typeof toast==="function") toast("تم تفعيل الأذان عند دخول كل صلاة 📣");
      if(typeof openPrayerSettings==="function") openPrayerSettings();
    }
    $("adhanQuickBtn").addEventListener("click",quickAdhan);
    var enableBtn=$("adhanEnableBtn");
    if(enableBtn) enableBtn.addEventListener("click",function(){
      var cb=$("adhanEnabled");
      if(cb){ cb.checked=!cb.checked; cb.dispatchEvent(new Event("change")); }
      enableBtn.textContent=cb&&cb.checked?"📣 الأذان مفعّل — اضغط للإيقاف":"📣 تفعيل الأذان عند دخول كل صلاة";
    });
    $("offlineBtn").addEventListener("click",function(){
      if(typeof openFeature==="function") openFeature("featOffline");
      var st=$("offlineStatus");
      if(st) st.textContent="";
    });
  }

  /* ---------- مشاركة آية/حديث كصورة ---------- */
  function initShareImg(){
    var btn=$("shareImgBtn"); if(!btn) return;
    var lastUrl=null;
    btn.addEventListener("click",function(){
      var text=AzkarSecurity.cleanText($("shareText").value,200).trim(), src=AzkarSecurity.cleanText($("shareSource").value,200).trim();
      if(!text){ if(typeof toast==="function")toast("اكتب النص أولًا"); return; }
      var probe=document.createElement("canvas").getContext("2d");
      var words=text.split(/\s+/), lines=[], size=54;
      function wrapAt(sz){
        probe.font="700 "+sz+"px Amiri, serif";
        var out=[], line="";
        words.forEach(function(w){
          var test=line?line+" "+w:w;
          if(probe.measureText(test).width>860&&line){ out.push(line); line=w; } else line=test;
        });
        if(line)out.push(line);
        return out;
      }
      while(size>=26){
        lines=wrapAt(size);
        if(lines.length*size*1.7<=760) break;
        size-=4;
      }
      var H=Math.max(1080,Math.ceil(lines.length*size*1.7)+320);
      var c=document.createElement("canvas"); c.width=1080; c.height=H;
      var x=c.getContext("2d");
      var grad=x.createLinearGradient(0,0,1080,H);
      grad.addColorStop(0,"#0b5c46"); grad.addColorStop(1,"#14a37c");
      x.fillStyle=grad; x.fillRect(0,0,1080,H);
      x.strokeStyle="rgba(255,255,255,.55)"; x.lineWidth=4;
      x.strokeRect(48,48,984,H-96);
      x.fillStyle="#ffffff"; x.textAlign="center"; x.direction="rtl";
      x.font="700 "+size+"px Amiri, serif";
      var lineH=size*1.7;
      var startY=H/2-((lines.length-1)*lineH)/2;
      lines.forEach(function(l,i){ x.fillText(l,540,startY+i*lineH); });
      if(src){ x.font="600 38px sans-serif"; x.fillStyle="rgba(255,255,255,.9)"; x.fillText("— "+src,540,H-90); }
      c.toBlob(function(blob){
        if(!blob) return;
        if(lastUrl) URL.revokeObjectURL(lastUrl);
        lastUrl=URL.createObjectURL(blob);
        var img=document.createElement("img");
        img.src=lastUrl; img.alt="صورة النص المصممة";
        img.style.maxWidth="100%"; img.style.borderRadius="20px";
        var box=$("shareImgBox"); box.innerHTML=""; box.appendChild(img);
        var dl=$("shareImgDownload"); dl.hidden=false;
        dl.onclick=function(){
          var a=document.createElement("a"); a.href=lastUrl; a.download="azkar-share.png"; a.click();
        };
        if(navigator.share && navigator.canShare){
          var file=new File([blob],"azkar-share.png",{type:"image/png"});
          if(navigator.canShare({files:[file]})){
            dl.textContent="مشاركة أو تنزيل الصورة";
          }
        }
      },"image/png");
    });
  }

  function normAll(t){
    return String(t||"")
      .replace(/[٠-٩]/g,function(d){return "٠١٢٣٤٥٦٧٨٩".indexOf(d);})
      .replace(/[\u064B-\u065F\u0670\u0640\u06D6-\u06ED]/g,"")
      .replace(/[ٱإأآ]/g,"ا").replace(/ؤ/g,"و").replace(/ئ/g,"ي")
      .replace(/ى/g,"ي").replace(/ة/g,"ه").replace(/\s+/g," ").trim();
  }
  function initSearchAll(){
    var input=$("searchAllInput"); if(!input) return;
    var timer=null;
    function run(){
      var q=normAll(input.value), box=$("searchAllResults"), st=$("searchAllStatus");
      box.innerHTML="";
      if(q.length<2){ st.textContent=q?"اكتب حرفين على الأقل.":""; return; }
      var results=[];
      if(typeof CATS!=="undefined") CATS.forEach(function(c){
        c.items.forEach(function(it,i){
          if(normAll(it.text+" "+c.title+" "+(it.source||"")).indexOf(q)!==-1)
            results.push({kind:c.title,text:it.text,go:function(){
              if(window.AzkarApp&&AzkarApp.openDhikr)AzkarApp.openDhikr(c.id,i);
            }});
        });
      });
      if(typeof TASBIH_DATA!=="undefined") TASBIH_DATA.forEach(function(cat){
        cat.items.forEach(function(it){
          if(normAll(it.text+" "+cat.title).indexOf(q)!==-1)
            results.push({kind:"المسبحة — "+cat.title,text:it.text,go:function(){
              if(window.AzkarApp&&AzkarApp.openTasbeeh)AzkarApp.openTasbeeh(it.id);
            }});
        });
      });
      NAMES.forEach(function(n){
        if(normAll(n[0]+" "+n[1]).indexOf(q)!==-1)
          results.push({kind:"أسماء الله الحسنى",text:n[0]+" — "+n[1],go:function(){
            if(typeof openFeature==="function")openFeature("featNames");
            var ns=$("nameSearch"); if(ns){ns.value=n[0];ns.dispatchEvent(new Event("input"));}
          }});
      });
      DUAS.forEach(function(cat){
        cat[1].forEach(function(d){
          if(normAll(d[0]+" "+cat[0]).indexOf(q)!==-1)
            results.push({kind:"أدعية — "+cat[0],text:d[0],go:function(){
              if(typeof openFeature==="function")openFeature("featDuas");
            }});
        });
      });
      st.textContent=results.length?("وجدنا "+results.length+" نتيجة، معروض أول "+Math.min(30,results.length)+":"):"لا نتائج مطابقة.";
      results.slice(0,30).forEach(function(r){
        var b=document.createElement("button");
        b.type="button"; b.className="feat-item"; b.style.width="100%"; b.style.textAlign="start";
        var t=document.createElement("b"); t.textContent=r.kind;
        var m=document.createElement("small"); m.textContent=r.text.slice(0,180);
        b.appendChild(t); b.appendChild(m);
        b.addEventListener("click",r.go);
        box.appendChild(b);
      });
    }
    input.addEventListener("input",function(){clearTimeout(timer);timer=setTimeout(run,100);});
  }

  function initQada(){
    var box=$("qadaBox"); if(!box) return;
    var rows=[["Fajr","قضاء الفجر"],["Dhuhr","قضاء الظهر"],["Asr","قضاء العصر"],
      ["Maghrib","قضاء المغرب"],["Isha","قضاء العشاء"],["fast","قضاء أيام صيام"]];
    function data(){ var d=load("azkar_qada",{}); return (d&&typeof d==="object")?d:{}; }
    function render(){
      var d=data(); box.innerHTML="";
      rows.forEach(function(r){
        var row=document.createElement("div"); row.className="qada-row";
        var label=document.createElement("span"); label.textContent=r[1];
        var minus=document.createElement("button"); minus.type="button"; minus.className="btn";
        minus.textContent="−"; minus.setAttribute("aria-label","إنقاص "+r[1]);
        var val=document.createElement("b"); val.textContent=Math.max(0,Math.floor(Number(d[r[0]]))||0);
        var plus=document.createElement("button"); plus.type="button"; plus.className="btn";
        plus.textContent="+"; plus.setAttribute("aria-label","زيادة "+r[1]);
        function bump(delta){
          var cur=data();
          cur[r[0]]=Math.max(0,Math.min(100000,(Math.floor(Number(cur[r[0]]))||0)+delta));
          save("azkar_qada",cur); render();
        }
        minus.addEventListener("click",function(){bump(-1);});
        plus.addEventListener("click",function(){bump(1);});
        row.appendChild(label); row.appendChild(minus); row.appendChild(val); row.appendChild(plus);
        box.appendChild(row);
      });
      var fast=load("azkar_fasting",{});
      if(!fast||typeof fast!=="object")fast={};
      var today=todayKey(), btn=$("fastTodayBtn");
      btn.setAttribute("aria-pressed",fast[today]?"true":"false");
      btn.textContent=fast[today]?"🌙 صائم اليوم ✅ (اضغط للإلغاء)":"🌙 صائم اليوم؟";
      var monthPrefix=today.slice(0,7), monthCount=0, yearCount=0;
      Object.keys(fast).forEach(function(k){
        if(!fast[k])return;
        if(k.indexOf(monthPrefix)===0)monthCount++;
        if(k.indexOf(today.slice(0,4))===0)yearCount++;
      });
      $("fastStatus").textContent="أيام صيام مسجلة هذا الشهر: "+monthCount+" · هذا العام: "+yearCount;
    }
    $("fastTodayBtn").addEventListener("click",function(){
      var fast=load("azkar_fasting",{});
      if(!fast||typeof fast!=="object")fast={};
      var today=todayKey();
      if(fast[today])delete fast[today]; else fast[today]=true;
      save("azkar_fasting",fast); render();
    });
    render();
  }

  function initBackup(){
    var exp=$("backupExportBtn"); if(!exp) return;
    var SKIP=/^azkar_(surah|tafsir|qsearch)_/;
    exp.addEventListener("click",function(){
      var out={app:"azkar",version:1,exportedAt:new Date().toISOString(),data:{}};
      try{
        for(var i=0;i<localStorage.length;i++){
          var k=localStorage.key(i);
          if(k&&k.indexOf("azkar_")===0&&!SKIP.test(k))out.data[k]=localStorage.getItem(k);
        }
      }catch(e){}
      var blob=new Blob([JSON.stringify(out,null,2)],{type:"application/json"});
      var url=URL.createObjectURL(blob), a=document.createElement("a");
      a.href=url; a.download="azkar-backup.json";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function(){URL.revokeObjectURL(url);},4000);
      $("backupStatus").textContent="نُزّلت النسخة الاحتياطية ✅ احفظها في مكان آمن.";
    });
    var file=$("backupFile");
    $("backupImportBtn").addEventListener("click",function(){file.click();});
    file.addEventListener("change",function(){
      var f=file.files&&file.files[0]; if(!f)return;
      if(!/\.json$/i.test(f.name||"")){$("backupStatus").textContent="اختر ملف نسخة احتياطية بصيغة JSON.";return;}
      if(f.size>5*1024*1024){$("backupStatus").textContent="الملف كبير جدًا، ليس نسخة صالحة.";return;}
      var reader=new FileReader();
      reader.onload=function(){
        try{
          var parsed=JSON.parse(String(reader.result||""));
          if(!parsed||parsed.app!=="azkar"||!parsed.data||typeof parsed.data!=="object"||Array.isArray(parsed.data))
            throw new Error("bad backup");
          /* التحقق الكامل قبل أي كتابة: مفاتيح البرنامج فقط، قيم نصية، حدود عدد وحجم */
          var entries=[], total=0, keys=Object.keys(parsed.data);
          if(!keys.length||keys.length>500) throw new Error("bad backup");
          keys.forEach(function(k){
            if(!/^azkar_[A-Za-z0-9_:\-]{1,140}$/.test(k)||SKIP.test(k)||typeof parsed.data[k]!=="string"||parsed.data[k].length>2*1024*1024)
              throw new Error("bad backup");
            total+=k.length+parsed.data[k].length;
            if(total>5*1024*1024) throw new Error("bad backup");
            entries.push([k,parsed.data[k]]);
          });
          var count=0;
          entries.forEach(function(pair){ localStorage.setItem(pair[0],pair[1]); count++; });
          $("backupStatus").textContent="استُعيدت "+count+" مجموعة إعدادات ✅ أعد فتح البرنامج لتظهر كلها.";
          if(typeof toast==="function")toast("استُعيدت النسخة الاحتياطية ✅");
        }catch(e){
          $("backupStatus").textContent="تعذرت الاستعادة: الملف ليس نسخة احتياطية صالحة من البرنامج.";
        }
        file.value="";
      };
      reader.readAsText(f);
    });
  }

  function initNotifications(){
    var btn=$("notifBtn"); if(!btn) return;
    function paint(){
      var st=$("notifStatus");
      if(!("Notification" in window)){
        st.textContent="التنبيهات تظهر داخل الصفحة.";
        btn.disabled=true; return;
      }
      var perm=Notification.permission;
      btn.textContent=perm==="granted"?"🔔 إشعارات الجهاز مفعّلة ✅":"🔔 تفعيل إشعارات الجهاز";
      st.textContent=perm==="granted"?
        "الإشعارات مسموحة ✅":
        perm==="denied"?
        "الإشعارات محظورة من إعدادات المتصفح.":
        "اضغط الزر للسماح بالإشعارات.";
    }
    btn.addEventListener("click",function(){
      if(!("Notification" in window))return;
      if(Notification.permission==="default"){
        Notification.requestPermission().then(paint,paint);
      }else{
        paint();
        if(Notification.permission==="granted"&&typeof toast==="function")
          toast("إشعارات الجهاز مفعّلة 🔔");
      }
    });
    paint();
  }

  /* البناء الثقيل مقسّم: الصفحة المطلوبة تُبنى فورًا وحدها، والباقي
     على دفعات في وقت الخمول حتى لا يقتحم أي بناءٍ تنقّلًا جاريًا */
  var heavyParts = {};
  var HEAVY_BUILDERS = [
    ["feat:featNames", initNames], ["feat:featDuas", initDuas],
    ["feat:featHijriCal", initCalendar], ["feat:featStories", initStories],
    ["feat:featSearchAll", initSearchAll]
  ];
  function buildHeavyPart(key, fn){
    if (heavyParts[key]) return;
    heavyParts[key] = true;
    fn();
  }
  function ensureHeavy(onlyKey){
    var rest = HEAVY_BUILDERS.filter(function (p) { return !heavyParts[p[0]]; });
    if (!rest.length) return;
    if (onlyKey && onlyKey !== "features") {
      rest.forEach(function (p) {
        if (p[0] === onlyKey) buildHeavyPart(p[0], p[1]);
      });
      rest = HEAVY_BUILDERS.filter(function (p) { return !heavyParts[p[0]]; });
      if (!rest.length) return;
    }
    var step = function () {
      var next = HEAVY_BUILDERS.filter(function (p) {
        return !heavyParts[p[0]];
      })[0];
      if (!next) return;
      buildHeavyPart(next[0], next[1]);
      if (window.__azkarIdle) __azkarIdle(step, 8000);
      else setTimeout(step, 120);
    };
    if (window.__azkarIdle) __azkarIdle(step, 8000);
    else setTimeout(step, 120);
  }
  function init(){
    /* الخفيف الفوري فقط؛ الثقيل المخفي (٩٩ اسمًا، أدعية، تقويم سنة، قصص،
       فهرس البحث الموحد) يُرسم في وقت خمول بعد الرئيسية أو عند أول فتح له */
    initZakat(); initRamadan(); renderTracker(); initQSearch();
    initMosque(); initSmart(); initShareImg();
    initQada(); /* النسخ الاحتياطي الذري من وحدة GitHub */ initNotifications();
    if (window.__azkarIdle) __azkarIdle(ensureHeavy, 15000); else ensureHeavy();
  }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init);
  else init();
  return { NAMES:NAMES, renderTracker:renderTracker, ensureHeavy:ensureHeavy };
})();
