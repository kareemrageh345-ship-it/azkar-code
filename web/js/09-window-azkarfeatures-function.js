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
              "بحث محلي في المصحف المحمّل دون اتصال: ":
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

  /* ---------- قصص الأنبياء والسيرة ---------- */
  var STORIES=[
   ["آدم عليه السلام","خلق الله آدم بيده وعلّمه الأسماء كلها، وأسكنه الجنة، ثم أهبطه إلى الأرض بعد أكله من الشجرة، فتاب الله عليه وجعله أول الأنبياء وأبا البشر.","البقرة 30-39، الأعراف 11-25"],
   ["نوح عليه السلام","دعا قومه إلى توحيد الله ألف سنة إلا خمسين عامًا، فكذبوه وسخروا منه، فأمره الله بصنع الفلك، فنجا ومن آمن معه وغرق الكافرون بالطوفان.","هود 25-49، نوح 1-28"],
   ["إبراهيم عليه السلام","خليل الرحمن، حطم أصنام قومه ودعاهم إلى التوحيد، وأُلقي في النار فجعلها الله بردًا وسلامًا، ورفع قواعد البيت الحرام مع ابنه إسماعيل عليهما السلام.","الأنبياء 51-73، البقرة 124-132"],
   ["يوسف عليه السلام","أُلقي في الجب صغيرًا، وبيع في مصر، وسُجن ظلمًا، ثم مكّنه الله في الأرض فصار على خزائنها، وعفا عن إخوته وجمع شمل أهله.","يوسف 4-101"],
   ["موسى عليه السلام","كليم الله، أرسله إلى فرعون فأيده بالآيات، وفلق له البحر فنجا ببني إسرائيل، وكلّمه الله على الطور وأنزل عليه التوراة.","طه 9-98، القصص 3-43"],
   ["عيسى عليه السلام","وُلد من مريم البتول بمعجزة، وتكلم في المهد، وأيده الله بالبينات فأبرأ الأكمه والأبرص وأحيا الموتى بإذن الله، ورفعه الله إليه.","آل عمران 45-59، مريم 16-36"],
   ["السيرة النبوية مختصرة","وُلد النبي محمد ﷺ بمكة عام الفيل، وبُعث على رأس أربعين سنة، ودعا بمكة ثلاث عشرة سنة، ثم هاجر إلى المدينة فأسس الدولة، وكانت بدر في السنة الثانية، وفتح مكة في الثامنة، وحجة الوداع في العاشرة، وتوفي ﷺ بالمدينة في السنة الحادية عشرة للهجرة.","القرآن وكتب السيرة المعتمدة كسيرة ابن هشام"]
  ];
  function initStories(){
    var box=$("storiesBox"); if(!box) return;
    STORIES.forEach(function(st){
      var card=document.createElement("div"); card.className="story-card";
      var h=document.createElement("h4"); h.textContent=st[0];
      var p=document.createElement("p"); p.textContent=st[1];
      var src=document.createElement("p"); src.className="source"; src.textContent="المصدر: "+st[2];
      card.appendChild(h); card.appendChild(p); card.appendChild(src);
      box.appendChild(card);
    });
  }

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
