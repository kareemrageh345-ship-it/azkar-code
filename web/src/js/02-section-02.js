/* ألوان السمة ثابتة مهما كان وضع الفون: لا تتبّع لوضع الجهاز إطلاقًا.
   قبل أول رسم نطبّق اختيار المستخدم اليدوي المحفوظ فقط (ليلي إن فعّله
   بنفسه من الإعدادات)، وغير ذلك النهاري الثابت بالسمة النعناعية. */
(function(){try{var st=JSON.parse(localStorage.getItem("azkar_settings")||"{}");
var dark=!!st&&st.theme==="dark";
document.documentElement.setAttribute("data-theme",dark?"dark":"light");
if(dark){var m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute("content","#0a1410");}
}catch(e){document.documentElement.setAttribute("data-theme","light");}})();