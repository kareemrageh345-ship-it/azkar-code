/* السمة المحفوظة تتطبق قبل أول رسم (حتى شاشة البداية نفسها بلونها) */
(function(){try{var s=localStorage.getItem("azkar_theme");
if(s==="royal-purple")s="sky-blue";
if(["mint-clean","sand-gold","sky-blue","glass-green","ramadan-night"].indexOf(s)>-1)
document.body.setAttribute("data-theme",s);}catch(e){}})();