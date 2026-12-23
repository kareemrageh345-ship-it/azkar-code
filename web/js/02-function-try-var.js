/* خطوط بقية اللغات تُحمّل فقط إن كانت اللغة المحفوظة غير العربية،
   حتى لا يدفع مستخدم العربية ثمن 6 عائلات خط لا يراها. */
(function(){try{var l=localStorage.getItem("azkar_lang");
if(l&&l!=="ar"){var f=document.createElement("link");f.rel="stylesheet";f.id="extraFonts";
f.href="https://fonts.googleapis.com/css2?family=Noto+Nastaliq+Urdu:wght@400;600&family=Noto+Sans+Bengali:wght@400;600&family=Noto+Sans+Devanagari:wght@400;600&family=Noto+Sans+SC:wght@400;600&family=Noto+Sans+JP:wght@400;600&family=Noto+Sans+KR:wght@400;600&display=swap";
document.head.appendChild(f);}}catch(e){}})();
