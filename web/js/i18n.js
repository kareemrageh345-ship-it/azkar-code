// لغات الواجهة: ملف مستقل مسؤول عن ترجمة واجهة البرنامج فقط.
// النصوص الشرعية (القرآن والأذكار والأحاديث والتفسير) تبقى بالعربية الأصلية دائمًا،
// ولا تُترجم هنا حتى لا ننسب ترجمة شرعية بلا مصدر موثق.
// ترتيب الترجمات في كل صف: en, ur, ms, id, tr, fa, bn, hi, fr, es, ru, sw, zh, pt, de, ja, ko
window.I18n = (function () {
  "use strict";
  var LANGS = [
    { code: "ar", name: "العربية", dir: "rtl" },
    { code: "en", name: "English", dir: "ltr" },
    { code: "ur", name: "اردو", dir: "rtl" },
    { code: "ms", name: "Bahasa Melayu", dir: "ltr" },
    { code: "id", name: "Bahasa Indonesia", dir: "ltr" },
    { code: "tr", name: "Türkçe", dir: "ltr" },
    { code: "fa", name: "فارسی", dir: "rtl" },
    { code: "bn", name: "বাংলা", dir: "ltr" },
    { code: "hi", name: "हिन्दी", dir: "ltr" },
    { code: "fr", name: "Français", dir: "ltr" },
    { code: "es", name: "Español", dir: "ltr" },
    { code: "ru", name: "Русский", dir: "ltr" },
    { code: "sw", name: "Kiswahili", dir: "ltr" },
    { code: "zh", name: "简体中文", dir: "ltr" },
    { code: "pt", name: "Português", dir: "ltr" },
    { code: "de", name: "Deutsch", dir: "ltr" },
    { code: "ja", name: "日本語", dir: "ltr" },
    { code: "ko", name: "한국어", dir: "ltr" }
  ];
  var KEY = "azkar_lang";
  var current = "ar";
  try { var saved = localStorage.getItem(KEY); if (saved) current = saved; } catch (e) {}
  if (!LANGS.some(function (l) { return l.code === current; })) current = "ar";

  // قاموس عبارات الواجهة العربية -> ترجماتها. الاستبدال بالأطول أولًا حتى لا
  // تلتهم عبارة قصيرة جزءًا من عبارة أطول.
  var T = {
"الأذكار والمصحف":["Azkar & Mushaf","اذکار و مصحف","Zikir & Mushaf","Zikir & Mushaf","Zikir ve Mushaf","اذکار و مصحف","আযকার ও মুসহাফ","अज़कार और मुसहफ़","Azkar et Mushaf","Azkar y Mushaf","Азкары и Мусхаф","Adhkar na Mushaf","迪克尔与《古兰经》","Adhkar e Alcorão","Adhkar & Mushaf","ズィクルとクルアーン","아즈카르와 꾸란"],
"برنامج الأذكار":["Azkar App","اذکار ایپ","Aplikasi Zikir","Aplikasi Zikir","Zikir Uygulaması","برنامه اذکار","আযকার অ্যাপ","अज़कार ऐप","Application Azkar","App de Azkar","Приложение азкаров","Programu ya Adhkar","迪克尔应用","Aplicativo de Adhkar","Adhkar-Programm","ズィクルアプリ","아즈카르 앱"],
"المزيد من مواقيت الصلاة":["More prayer times", "مزید اوقات نماز", "Lagi waktu solat", "Waktu salat lainnya", "Daha fazla namaz vakti", "اوقات نماز بیشتر", "আরও নামাজের সময়", "और नमाज़ के समय", "Plus d'horaires de prière", "Más horarios de oración", "Ещё времена молитв", "Nyakati zaidi za swala", "更多礼拜时间", "Mais horários de oração", "Weitere Gebetszeiten", "礼拝時刻をもっと見る", "예배 시간 더 보기"],
"إخفاء مواقيت الصلاة":["Hide prayer times", "اوقات نماز چھپائیں", "Sembunyi waktu solat", "Sembunyikan waktu salat", "Namaz vakitlerini gizle", "پنهان کردن اوقات نماز", "নামাজের সময় লুকান", "नमाज़ के समय छिपाएँ", "Masquer les horaires", "Ocultar horarios", "Скрыть времена молитв", "Ficha nyakati za swala", "隐藏礼拜时间", "Ocultar horários de oração", "Gebetszeiten ausblenden", "礼拝時刻を隠す", "예배 시간 숨기기"],
"القبلة":["Qibla", "قبلہ", "Kiblat", "Kiblat", "Kıble", "قبله", "কিবলা", "क़िबला", "Qibla", "Qibla", "Кибла", "Kibla", "朝向", "Qibla", "Qibla", "キブラ", "끼블라"],
"الثيمات":["Themes", "تھیمز", "Tema", "Tema", "Temalar", "تم‌ها", "থিম", "थीम", "Thèmes", "Temas", "Темы", "Mandhari", "主题", "Temas", "Designs", "テーマ", "테마"],
"اختر ثيم البرنامج":["Choose app theme", "ایپ تھیم منتخب کریں", "Pilih tema aplikasi", "Pilih tema aplikasi", "Uygulama teması seç", "تم برنامه را انتخاب کنید", "অ্যাপের থিম বেছে নিন", "ऐप थीम चुनें", "Choisir le thème", "Elige el tema", "Выберите тему", "Chagua mandhari", "选择应用主题", "Escolher tema do aplicativo", "App-Design wählen", "アプリのテーマを選択", "앱 테마 선택"],
"الزجاجية الخضراء":["Green Glass", "سبز شیشہ", "Kaca Hijau", "Kaca Hijau", "Yeşil Cam", "شیشه سبز", "সবুজ কাচ", "हरा काँच", "Verre vert", "Cristal verde", "Зелёное стекло", "Kioo Kijani", "绿色玻璃", "Vidro Verde", "Grünes Glas", "グリーンガラス", "그린 글래스"],
"الرملية الذهبية":["Golden Sand", "سنہری ریت", "Pasir Emas", "Pasir Emas", "Altın Kum", "شن طلایی", "সোনালি বালি", "सुनहरी रेत", "Sable doré", "Arena dorada", "Золотой песок", "Mchanga wa Dhahabu", "金色沙漠", "Areia Dourada", "Goldener Sand", "ゴールデンサンド", "골든 샌드"],
"ليلة رمضان":["Ramadan Night", "رمضان کی رات", "Malam Ramadan", "Malam Ramadan", "Ramazan Gecesi", "شب رمضان", "রমজানের রাত", "रमज़ान की रात", "Nuit de Ramadan", "Noche de Ramadán", "Ночь Рамадана", "Usiku wa Ramadhani", "斋月之夜", "Noite do Ramadã", "Ramadan-Nacht", "ラマダンの夜", "라마단 밤"],
"النعناعية النظيفة":["Clean Mint", "صاف پودینہ", "Pudina Bersih", "Mint Bersih", "Temiz Nane", "نعناع تمیز", "পরিষ্কার পুদিনা", "स्वच्छ पुदीना", "Menthe claire", "Menta limpia", "Чистая мята", "Mnanaa Safi", "清新薄荷", "Menta Limpa", "Saubere Minze", "クリーンミント", "클린 민트"],
"الملكية البنفسجية":["Royal Purple", "شاہی جامنی", "Ungu Diraja", "Ungu Kerajaan", "Kraliyet Moru", "بنفش سلطنتی", "রাজকীয় বেগুনি", "शाही बैंगनी", "Violet royal", "Púrpura real", "Королевский фиолетовый", "Zambarau ya Kifalme", "皇家紫", "Roxo Real", "Königliches Violett", "ロイヤルパープル", "로열 퍼플"],
"الوضع الليلي":["Dark mode","ڈارک موڈ","Mod gelap","Mode gelap","Koyu mod","حالت شب","ডার্ক মোড","डार्क मोड","Mode sombre","Modo oscuro","Тёмная тема","Hali ya giza","夜间模式","Modo noturno","Dunkelmodus","ダークモード","야간 모드"],
"الوضع النهاري":["Light mode","لائٹ موڈ","Mod cerah","Mode terang","Açık mod","حالت روز","লাইট মোড","लाइट मोड","Mode clair","Modo claro","Светлая тема","Hali ya mwanga","日间模式","Modo diurno","Hellmodus","ライトモード","주간 모드"],
"تصغير الخط":["Decrease font","فونٹ چھوٹا کریں","Kecilkan fon","Perkecil huruf","Yazıyı küçült","کوچک کردن قلم","ফন্ট ছোট করুন","फ़ॉन्ट छोटा करें","Réduire la police","Reducir fuente","Уменьшить шрифт","Punguza fonti","缩小字体","Diminuir fonte","Schrift verkleinern","文字を小さく","글자 작게"],
"تكبير الخط":["Increase font","فونٹ بڑا کریں","Besarkan fon","Perbesar huruf","Yazıyı büyüt","بزرگ کردن قلم","ফন্ট বড় করুন","फ़ॉन्ट बड़ा करें","Agrandir la police","Aumentar fuente","Увеличить шрифт","Ongeza fonti","放大字体","Aumentar fonte","Schrift vergrößern","文字を大きく","글자 크게"],
"ذكر اليوم":["Dhikr of the day","آج کا ذکر","Zikir hari ini","Zikir hari ini","Günün zikri","ذکر امروز","আজকের যিকির","आज का ज़िक्र","Dhikr du jour","Dhikr del día","Зикр дня","Dhikr ya siku","每日迪克尔","Dhikr do dia","Dhikr des Tages","今日のズィクル","오늘의 아즈카르"],
"حديث اليوم":["Hadith of the day","آج کی حدیث","Hadis hari ini","Hadis hari ini","Günün hadisi","حدیث امروز","আজকের হাদিস","आज की हदीस","Hadith du jour","Hadiz del día","Хадис дня","Hadithi ya siku","每日圣训","Hadith do dia","Hadith des Tages","今日のハディース","오늘의 하디스"],
"مشاركة واتساب":["Share on WhatsApp","واٹس ایپ پر شیئر کریں","Kongsi WhatsApp","Bagikan WhatsApp","WhatsApp'ta paylaş","اشتراک در واتساپ","WhatsApp-এ শেয়ার করুন","WhatsApp पर साझा करें","Partager sur WhatsApp","Compartir en WhatsApp","Поделиться в WhatsApp","Shiriki WhatsApp","分享到 WhatsApp","Compartilhar no WhatsApp","Per WhatsApp teilen","WhatsAppで共有","WhatsApp으로 공유"],
"صورة للذكر":["Dhikr image","ذکر کی تصویر","Imej zikir","Gambar zikir","Zikir görseli","تصویر ذکر","যিকিরের ছবি","ज़िक्र की तस्वीर","Image du dhikr","Imagen del dhikr","Картинка зикра","Picha ya dhikr","迪克尔图片","Imagem do dhikr","Bild zum Dhikr","ズィクルの画像","아즈카르 이미지"],
"أيام متتالية":["day streak","مسلسل دن","hari berturut-turut","hari berturut-turut","günlük seri","روز پیاپی","টানা দিন","लगातार दिन","jours de suite","días seguidos","дней подряд","siku mfululizo","连续天数","dias consecutivos","Tage in Folge","日連続","연속 일수"],
"ذكرًا اليوم":["adhkar today","اذکار آج","zikir hari ini","zikir hari ini","zikir bugün","ذکر امروز","আজকের আযকার","आज के अज़कार","adhkar aujourd'hui","adhkar hoy","азкаров сегодня","adhkar leo","今日迪克尔","dhikrs hoje","Adhkar heute","今日唱えたズィクル","오늘의 아즈카르 수"],
"الصلاة التالية":["Next prayer","اگلی نماز","Solat seterusnya","Salat berikutnya","Sonraki namaz","نماز بعدی","পরবর্তী নামাজ","अगली नमाज़","Prière suivante","Próxima oración","Следующая молитва","Swala inayofuata","下一次礼拜","Próxima oração","Nächstes Gebet","次の礼拝","다음 예배"],
"الصلاة القادمة":["Next prayer","اگلی نماز","Solat akan datang","Salat berikutnya","Gelecek namaz","نماز پیش رو","আসন্ন নামাজ","आगामी नमाज़","Prochaine prière","Próxima oración","Следующая молитва","Swala ijayo","即将到来的礼拜","Oração seguinte","Kommendes Gebet","まもなくの礼拝","다가오는 예배"],
"جارٍ جلب المواقيت":["Loading prayer times","اوقات نماز لوڈ ہو رہے ہیں","Memuat waktu solat","Memuat waktu salat","Namaz vakitleri yükleniyor","در حال دریافت اوقات نماز","নামাজের সময় লোড হচ্ছে","नमाज़ के समय लोड हो रहे हैं","Chargement des horaires","Cargando horarios","Загрузка времён молитв","Inapakia nyakati za swala","正在获取礼拜时间…","Carregando horários...","Gebetszeiten werden geladen","礼拝時刻を取得中","예배 시간 불러오는 중"],
"مواقيت الصلوات اليوم":["Today's prayer times","آج کے اوقات نماز","Waktu solat hari ini","Waktu salat hari ini","Bugünün namaz vakitleri","اوقات نماز امروز","আজকের নামাজের সময়","आज की नमाज़ के समय","Horaires du jour","Horarios de hoy","Времена молитв сегодня","Nyakati za swala za leo","今日礼拜时间","Horários das orações de hoje","Gebetszeiten heute","今日の礼拝時刻","오늘의 예배 시간"],
"كل خيارات البرنامج":["All app options","ایپ کے تمام اختیارات","Semua pilihan aplikasi","Semua pilihan aplikasi","Tüm uygulama seçenekleri","همه گزینه‌های برنامه","অ্যাপের সব বিকল্প","ऐप के सभी विकल्प","Toutes les options","Todas las opciones","Все разделы","Chaguo zote za programu","应用全部选项","Todas as opções do aplicativo","Alle App-Optionen","アプリの全オプション","모든 앱 옵션"],
"الرئيسية":["Home","ہوم","Utama","Beranda","Ana sayfa","خانه","হোম","होम","Accueil","Inicio","Главная","Nyumbani","首页","Início","Startseite","ホーム","홈"],
"المصحف الكريم":["The Noble Mushaf","مصحف شریف","Mushaf","Mushaf","Mushaf-ı Şerif","مصحف شریف","মুসহাফ","मुसहफ़","Le Mushaf","El Mushaf","Мусхаф","Mushaf","《古兰经》","Alcorão Sagrado","Der edle Mushaf","聖なるクルアーン","성 꾸란"],
"المصحف":["Mushaf","مصحف","Mushaf","Mushaf","Mushaf","مصحف","মুসহাফ","मुसहफ़","Mushaf","Mushaf","Мусхаф","Mushaf","《古兰经》","Alcorão","Mushaf","クルアーン","꾸란"],
"الأحاديث النبوية":["Prophetic Hadith","احادیث نبوی","Hadis Nabi","Hadis Nabi","Hadisler","احادیث نبوی","নবীর হাদিস","नबी की हदीसें","Hadiths du Prophète","Hadices del Profeta","Хадисы Пророка","Hadithi za Mtume","先知圣训","Hadiths do Profeta","Propheten-Hadithe","預言者のハディース","예언자 하디스"],
"الأحاديث":["Hadith","احادیث","Hadis","Hadis","Hadisler","احادیث","হাদিস","हदीसें","Hadiths","Hadices","Хадисы","Hadithi","圣训","Hadiths","Hadithe","ハディース","하디스"],
"المسبحة الحرة":["Free Tasbih","آزاد تسبیح","Tasbih bebas","Tasbih bebas","Serbest Tesbih","تسبیح آزاد","মুক্ত তাসবীহ","मुक्त तसबीह","Tasbih libre","Tasbih libre","Свободный тасбих","Tasbih huru","自由念珠计数","Tasbih livre","Freie Tasbih","フリータスビーフ","자유 타스비흐"],
"المسبحة":["Tasbih","تسبیح","Tasbih","Tasbih","Tesbih","تسبیح","তাসবীহ","तसबीह","Tasbih","Tasbih","Тасбих","Tasbih","念珠计数器","Tasbih","Tasbih","タスビーフ","타스비흐"],
"الأطفال":["Kids","بچے","Kanak-kanak","Anak-anak","Çocuklar","کودکان","শিশু","बच्चे","Enfants","Niños","Дети","Watoto","儿童","Crianças","Kinder","子ども","어린이"],
"وضع الأطفال":["Kids mode","بچوں کا موڈ","Mod kanak-kanak","Mode anak","Çocuk modu","حالت کودکان","শিশু মোড","बच्चों का मोड","Mode enfants","Modo niños","Детский режим","Hali ya watoto","儿童模式","Modo infantil","Kindermodus","子どもモード","어린이 모드"],
"المزيد":["More","مزید","Lagi","Lainnya","Diğer","بیشتر","আরও","और","Plus","Más","Ещё","Zaidi","更多","Mais","Mehr","その他","더보기"],
"أذكار الصباح":["Morning adhkar","صبح کے اذکار","Zikir pagi","Zikir pagi","Sabah zikirleri","اذکار صبح","সকালের আযকার","सुबह के अज़कार","Adhkar du matin","Adhkar de la mañana","Утренние азкары","Adhkar za asubuhi","晨间迪克尔","Adhkar da manhã","Morgen-Adhkar","朝のズィクル","아침 아즈카르"],
"أذكار المساء":["Evening adhkar","شام کے اذکار","Zikir petang","Zikir petang","Akşam zikirleri","اذکار عصر","সন্ধ্যার আযকার","शाम के अज़कार","Adhkar du soir","Adhkar de la tarde","Вечерние азкары","Adhkar za jioni","晚间迪克尔","Adhkar do entardecer","Abend-Adhkar","夕方のズィクル","저녁 아즈카르"],
"أذكار بعد الصلاة":["Adhkar after prayer","نماز کے بعد اذکار","Zikir selepas solat","Zikir setelah salat","Namaz sonrası zikirler","اذکار بعد از نماز","নামাজের পরের আযকার","नमाज़ के बाद के अज़कार","Adhkar après la prière","Adhkar tras la oración","Азкары после молитвы","Adhkar baada ya swala","礼拜后迪克尔","Adhkar após a oração","Adhkar nach dem Gebet","礼拝後のズィクル","예배 후 아즈카르"],
"أذكار قبل النوم":["Adhkar before sleep","سونے سے پہلے اذکار","Zikir sebelum tidur","Zikir sebelum tidur","Uyku öncesi zikirler","اذکار پیش از خواب","ঘুমের আগের আযকার","सोने से पहले के अज़कार","Adhkar avant le sommeil","Adhkar antes de dormir","Азкары перед сном","Adhkar kabla ya kulala","睡前迪克尔","Adhkar antes de dormir","Adhkar vor dem Schlafen","就寝前のズィクル","취침 전 아즈카르"],
"أذكار الاستيقاظ":["Waking-up adhkar","جاگنے کے اذکار","Zikir bangun tidur","Zikir bangun tidur","Uyanma zikirleri","اذکار بیدار شدن","ঘুম থেকে ওঠার আযকার","जागने के अज़कार","Adhkar du réveil","Adhkar al despertar","Азкары пробуждения","Adhkar za kuamka","醒来迪克尔","Adhkar ao acordar","Adhkar nach dem Aufwachen","起床時のズィクル","기상 아즈카르"],
"أذكار المناسبات":["Occasion adhkar","مواقع کے اذکار","Zikir pelbagai keadaan","Zikir berbagai keadaan","Durum zikirleri","اذکار مناسبت‌ها","বিভিন্ন অবস্থার আযকার","अवसरों के अज़कार","Adhkar des occasions","Adhkar de ocasiones","Азкары по случаям","Adhkar za nyakati mbalimbali","各种场合迪克尔","Adhkar para ocasiões","Adhkar für Anlässe","場面別のズィクル","상황별 아즈카르"],
"أذكار اليوم والليلة":["Day & night adhkar","دن رات کے اذکار","Zikir siang malam","Zikir siang malam","Gece gündüz zikirleri","اذکار روز و شب","দিন-রাতের আযকার","दिन-रात के अज़कार","Adhkar jour et nuit","Adhkar día y noche","Азкары дня и ночи","Adhkar za mchana na usiku","日夜迪克尔","Adhkar do dia e da noite","Adhkar für Tag & Nacht","一日のズィクル","주야 아즈카르"],
"الرقية الشرعية":["Ruqyah","رقیہ شرعیہ","Ruqyah","Ruqyah","Rukye","رقیه شرعی","রুকইয়াহ","रुक़याह","Ruqya","Ruqya","Рукъя","Ruqya","鲁格亚祈祷","Ruqyah islâmica","Islamische Ruqyah","ルキヤ（シャリーアに基づく）","루끼야"],
"أدعية قرآنية":["Qur'anic supplications","قرآنی دعائیں","Doa al-Quran","Doa Al-Qur'an","Kur'an duaları","دعاهای قرآنی","কুরআনি দোয়া","क़ुरआनी दुआएँ","Invocations coraniques","Súplicas coránicas","Коранические дуа","Dua za Qurani","《古兰经》中的祈祷文","Súplicas do Alcorão","Koranische Bittgebete","クルアーンのドゥアー","꾸란 두아"],
"المزيد: قبلة وتقويم وختمة وأذان":["More: Qibla, calendar, khatmah & adhan","مزید: قبلہ، تقویم، ختمہ، اذان","Lagi: kiblat, kalendar, khatam & azan","Lainnya: kiblat, kalender, khatam & azan","Diğer: kıble, takvim, hatim ve ezan","بیشتر: قبله، تقویم، ختم و اذان","আরও: কিবলা, ক্যালেন্ডার, খতম ও আযান","और: क़िबला, कैलेंडर, ख़त्म और अज़ान","Plus : qibla, calendrier, khatma et adhan","Más: qibla, calendario, jatma y adhan","Ещё: кибла, календарь, хатм и азан","Zaidi: kibla, kalenda, khatma na adhana","更多：朝向、日历、通读计划与宣礼","Mais: Qibla, calendário, khatmah e adhan","Mehr: Qibla, Kalender, Khatmah & Adhan","その他：キブラ・カレンダー・ハトマ・アザーン","더보기: 끼블라, 달력, 하트마, 아잔"],
"اضغط للعد":["Tap to count","گننے کے لیے دبائیں","Ketik untuk kira","Ketuk untuk menghitung","Saymak için dokun","برای شمارش ضربه بزنید","গণনার জন্য চাপুন","गिनने के लिए दबाएँ","Appuyer pour compter","Toca para contar","Нажмите, чтобы считать","Gusa kuhesabu","点击计数","Toque para contar","Tippen zum Zählen","タップして数える","눌러서 세기"],
"السابق":["Previous","پچھلا","Sebelumnya","Sebelumnya","Önceki","قبلی","আগেরটি","पिछला","Précédent","Anterior","Предыдущий","Iliyopita","上一个","Anterior","Vorheriger","前へ","이전"],
"التالي":["Next","اگلا","Seterusnya","Berikutnya","Sonraki","بعدی","পরেরটি","अगला","Suivant","Siguiente","Следующий","Inayofuata","下一个","Próximo","Nächster","次へ","다음"],
"تصفير":["Reset","ری سیٹ","Set semula","Atur ulang","Sıfırla","بازنشانی","রিসেট","रीसेट","Réinitialiser","Reiniciar","Сбросить","Weka upya","清零","Zerar","Zurücksetzen","リセット","초기화"],
"استمع":["Listen","سنیں","Dengar","Dengarkan","Dinle","گوش کنید","শুনুন","सुनें","Écouter","Escuchar","Слушать","Sikiliza","收听","Ouvir","Anhören","聴く","듣기"],
"المفضلة":["Favorites","پسندیدہ","Kegemaran","Favorit","Favoriler","علاقه‌مندی‌ها","পছন্দ","पसंदीदा","Favoris","Favoritos","Избранное","Vipendwa","收藏","Favoritos","Favoriten","お気に入り","즐겨찾기"],
"في المفضلة":["In favorites","پسندیدہ میں","Dalam kegemaran","Di favorit","Favorilerde","در علاقه‌مندی‌ها","পছন্দে আছে","पसंदीदा में","Dans les favoris","En favoritos","В избранном","Kwenye vipendwa","已收藏","Nos favoritos","In Favoriten","お気に入り済み","즐겨찾기에 있음"],
"قارئ القرآن والأذكار القرآنية":["Qur'an & Qur'anic adhkar reciter","قرآن و قرآنی اذکار کے قاری","Pembaca al-Quran & zikir Qurani","Pembaca Al-Qur'an & zikir Qurani","Kur'an ve Kur'an zikirleri okuyucusu","قاری قرآن و اذکار قرآنی","কুরআন ও কুরআনি আযকারের পাঠক","क़ुरआन और क़ुरआनी अज़कार के पाठक","Récitateur du Coran","Recitador del Corán","Чтец Корана","Msomaji wa Qurani","《古兰经》与经文迪克尔诵读者","Recitador do Alcorão e dos adhkar corânicos","Rezitator für Koran & koranische Adhkar","クルアーンとクルアーンのズィクルの朗誦者","꾸란 및 꾸란 아즈카르 낭송자"],
"اختر القارئ":["Choose reciter","قاری منتخب کریں","Pilih pembaca","Pilih pembaca","Okuyucu seç","قاری را انتخاب کنید","পাঠক বেছে নিন","पाठक चुनें","Choisir le récitant","Elige recitador","Выберите чтеца","Chagua msomaji","选择诵读者","Escolher recitador","Rezitator wählen","朗誦者を選択","낭송자 선택"],
"قائمة القسم":["Section list","حصے کی فہرست","Senarai bahagian","Daftar bagian","Bölüm listesi","فهرست بخش","বিভাগের তালিকা","खंड सूची","Liste de la section","Lista de la sección","Список раздела","Orodha ya sehemu","本节列表","Lista da seção","Abschnittsliste","セクション一覧","섹션 목록"],
"القارئ":["Reciter","قاری","Pembaca","Pembaca","Okuyucu","قاری","পাঠক","पाठक","Récitateur","Recitador","Чтец","Msomaji","诵读者","Recitador","Rezitator","朗誦者","낭송자"],
"ابحث عن سورة بالاسم أو الرقم":["Search surah by name or number","سورہ نام یا نمبر سے تلاش کریں","Cari surah ikut nama atau nombor","Cari surah berdasarkan nama atau nomor","Sureyi ad veya numarayla ara","جستجوی سوره با نام یا شماره","নাম বা নম্বর দিয়ে সূরা খুঁজুন","नाम या संख्या से सूरह खोजें","Rechercher une sourate","Buscar sura por nombre o número","Поиск суры по имени или номеру","Tafuta sura kwa jina au namba","按名称或编号搜索苏拉","Pesquisar sura por nome ou número","Sure nach Name oder Nummer suchen","スーラ名または番号で検索","이름이나 번호로 수라 검색"],
"بحث عن سورة":["Search surah","سورہ تلاش کریں","Cari surah","Cari surah","Sure ara","جستجوی سوره","সূরা খুঁজুন","सूरह खोजें","Rechercher une sourate","Buscar sura","Поиск суры","Tafuta sura","搜索苏拉","Pesquisar sura","Sure suchen","スーラを検索","수라 검색"],
"كل السور":["All surahs","تمام سورتیں","Semua surah","Semua surah","Tüm sureler","همه سوره‌ها","সব সূরা","सभी सूरहें","Toutes les sourates","Todas las suras","Все суры","Sura zote","全部苏拉","Todas as suras","Alle Suren","すべてのスーラ","모든 수라"],
"السورة السابقة":["Previous surah","پچھلی سورہ","Surah sebelumnya","Surah sebelumnya","Önceki sure","سوره قبلی","আগের সূরা","पिछली सूरह","Sourate précédente","Sura anterior","Предыдущая сура","Sura iliyopita","上一苏拉","Sura anterior","Vorherige Sure","前のスーラ","이전 수라"],
"السورة التالية":["Next surah","اگلی سورہ","Surah seterusnya","Surah berikutnya","Sonraki sure","سوره بعدی","পরের সূরা","अगली सूरह","Sourate suivante","Sura siguiente","Следующая сура","Sura inayofuata","下一苏拉","Próxima sura","Nächste Sure","次のスーラ","다음 수라"],
"تشغيل السورة كاملة":["Play full surah","پوری سورہ چلائیں","Main surah penuh","Putar surah penuh","Sureyi baştan oynat","پخش کامل سوره","পূর্ণ সূরা চালান","पूरी सूरह चलाएँ","Lire la sourate entière","Reproducir sura completa","Слушать суру целиком","Cheza sura yote","播放整章","Reproduzir sura completa","Ganze Sure abspielen","スーラ全体を再生","수라 전체 재생"],
"إيقاف مؤقت":["Pause","روکیں","Jeda","Jeda","Duraklat","مکث","বিরতি","रोकें","Pause","Pausar","Пауза","Sitisha","暂停","Pausar","Pause","一時停止","일시 정지"],
"إيقاف":["Stop","روکیں","Berhenti","Berhenti","Durdur","توقف","থামুন","रोकें","Arrêter","Detener","Стоп","Simamisha","停止","Parar","Stopp","停止","정지"],
"استئناف":["Resume","جاری رکھیں","Sambung","Lanjutkan","Devam et","ادامه","চালিয়ে যান","जारी रखें","Reprendre","Continuar","Продолжить","Endelea","继续","Retomar","Fortsetzen","再開","계속"],
"وضع الحفظ والتسميع":["Memorization mode","حفظ کا موڈ","Mod hafazan","Mode hafalan","Ezber modu","حالت حفظ","হিফয মোড","हिफ़्ज़ मोड","Mode mémorisation","Modo memorización","Режим заучивания","Hali ya kuhifadhi","背诵与默诵模式","Modo de memorização e recitação","Auswendiglern- & Aufsagmodus","暗記・暗唱モード","암송 모드"],
"التفسير الميسر":["Simplified tafsir","آسان تفسیر","Tafsir ringkas","Tafsir ringkas","Kolay tefsir","تفسیر آسان","সহজ তাফসীর","सरल तफ़सीर","Tafsir simplifié","Tafsir simplificado","Упрощённый тафсир","Tafsiri rahisi","《简明经注》","Tafsir simplificado","Vereinfachter Tafsir","やさしいタフスィール","간편 타프시르"],
"من آية":["From ayah","آیت سے","Dari ayat","Dari ayat","Ayette","از آیه","আয়াত থেকে","आयत से","De l'ayah","Desde la aleya","С аята","Kutoka aya","从第几节","Do versículo","Von Vers","開始節","시작 아야"],
"إلى آية":["To ayah","آیت تک","Hingga ayat","Sampai ayat","Ayete","تا آیه","আয়াত পর্যন্ত","आयत तक","À l'ayah","Hasta la aleya","До аята","Hadi aya","到第几节","Ao versículo","Bis Vers","終了節","끝 아야"],
"تكرار كل آية":["Repeat each ayah","ہر آیت دہرائیں","Ulang setiap ayat","Ulangi setiap ayat","Her ayeti tekrarla","تکرار هر آیه","প্রতিটি আয়াত পুনরাবৃত্তি","हर आयत दोहराएँ","Répéter chaque ayah","Repetir cada aleya","Повтор каждого аята","Rudia kila aya","每节重复次数","Repetir cada versículo","Jeden Vers wiederholen","各節の繰り返し","각 아야 반복"],
"مرة":["once","ایک بار","sekali","sekali","bir kez","یک بار","একবার","एक बार","une fois","una vez","один раз","mara moja","次","vez","Mal","回","회"],
"مرات":["times","بار","kali","kali","kez","بار","বার","बार","fois","veces","раз","mara","次","vezes","Male","回","회"],
"إخفاء الكلمات":["Hide words","الفاظ چھپائیں","Sembunyi perkataan","Sembunyikan kata","Kelimeleri gizle","پنهان کردن کلمات","শব্দ লুকান","शब्द छिपाएँ","Masquer les mots","Ocultar palabras","Скрывать слова","Ficha maneno","隐藏词语","Ocultar palavras","Wörter ausblenden","単語を隠す","단어 가리기"],
"بدون إخفاء":["No hiding","بغیر چھپائے","Tanpa sembunyi","Tanpa sembunyi","Gizleme yok","بدون پنهان‌سازی","লুকানো ছাড়া","बिना छिपाए","Sans masquage","Sin ocultar","Без скрытия","Bila kuficha","不隐藏","Sem ocultar","Ohne Ausblenden","隠さない","가리지 않음"],
"إخفاء كلمات متناوبة":["Hide alternate words","متبادل الفاظ چھپائیں","Sembunyi perkataan berselang","Sembunyikan kata berselang","Birer kelime gizle","پنهان کردن کلمات یکی‌درمیان","একটি করে শব্দ লুকান","एक छोड़कर शब्द छिपाएँ","Masquer un mot sur deux","Ocultar palabras alternas","Скрывать через слово","Ficha maneno kwa kupishana","隔词隐藏","Ocultar palavras alternadas","Abwechselnde Wörter ausblenden","交互に単語を隠す","번갈아 가리기"],
"إخفاء أغلب الكلمات":["Hide most words","زیادہ تر الفاظ چھپائیں","Sembunyi kebanyakan perkataan","Sembunyikan sebagian besar kata","Çoğu kelimeyi gizle","پنهان کردن بیشتر کلمات","বেশিরভাগ শব্দ লুকান","अधिकांश शब्द छिपाएँ","Masquer la plupart des mots","Ocultar la mayoría","Скрывать большинство слов","Ficha maneno mengi","隐藏大部分词语","Ocultar a maioria das palavras","Die meisten Wörter ausblenden","ほとんどの単語を隠す","대부분 가리기"],
"إخفاء كامل (تسميع)":["Hide all (recite)","مکمل چھپائیں (سنائیں)","Sembunyi semua (hafaz)","Sembunyikan semua (hafalan)","Tamamını gizle (ezber)","پنهان‌سازی کامل (از حفظ)","সব লুকান (মুখস্থ)","सब छिपाएँ (सुनाएँ)","Tout masquer (réciter)","Ocultar todo (recitar)","Скрыть всё (наизусть)","Ficha yote (soma kwa moyo)","全部隐藏（默诵）","Ocultação total (recitação)","Vollständig ausblenden (Aufsagen)","すべて隠す（暗唱）","전부 가리기 (암송)"],
"تشغيل التكرار":["Play repetition","تکرار چلائیں","Main ulangan","Putar pengulangan","Tekrarı oynat","پخش تکرار","পুনরাবৃত্তি চালান","दोहराव चलाएँ","Lire la répétition","Reproducir repetición","Слушать повтор","Cheza marudio","开始重复播放","Iniciar repetição","Wiederholung starten","繰り返し再生","반복 재생"],
"إظهار الكل":["Show all","سب دکھائیں","Tunjuk semua","Tampilkan semua","Tümünü göster","نمایش همه","সব দেখান","सब दिखाएँ","Tout afficher","Mostrar todo","Показать всё","Onyesha yote","显示全部","Mostrar tudo","Alle anzeigen","すべて表示","모두 보기"],
"ابحث عن ذكر":["Search dhikr","ذکر تلاش کریں","Cari zikir","Cari zikir","Zikir ara","جستجوی ذکر","যিকির খুঁজুন","ज़िक्र खोजें","Rechercher un dhikr","Buscar dhikr","Поиск зикра","Tafuta dhikr","搜索迪克尔","Pesquisar dhikr","Dhikr suchen","ズィクルを検索","아즈카르 검색"],
"بحث في أذكار المسبحة":["Search tasbih adhkar","تسبیح اذکار تلاش کریں","Cari zikir tasbih","Cari zikir tasbih","Tesbih zikirlerinde ara","جستجو در اذکار تسبیح","তাসবীহের আযকার খুঁজুন","तसबीह अज़कार खोजें","Rechercher dans le tasbih","Buscar en el tasbih","Поиск в тасбихе","Tafuta katika tasbih","搜索念珠迪克尔","Pesquisar adhkar do tasbih","Tasbih-Adhkar durchsuchen","タスビーフのズィクルを検索","타스비흐 아즈카르 검색"],
"تصنيفات أذكار المسبحة":["Tasbih categories","تسبیح کے زمرے","Kategori tasbih","Kategori tasbih","Tesbih kategorileri","دسته‌های تسبیح","তাসবীহের বিভাগ","तसबीह श्रेणियाँ","Catégories du tasbih","Categorías del tasbih","Категории тасбиха","Makundi ya tasbih","念珠迪克尔分类","Categorias de adhkar do tasbih","Kategorien der Tasbih-Adhkar","タスビーフのカテゴリ","타스비흐 아즈카르 분류"],
"الكل":["All","سب","Semua","Semua","Tümü","همه","সব","सभी","Tout","Todo","Все","Yote","全部","Todos","Alle","すべて","전체"],
"هدف العد":["Count target","ہدف","Sasaran kiraan","Target hitungan","Sayım hedefi","هدف شمارش","গণনার লক্ষ্য","गिनती लक्ष्य","Objectif","Objetivo","Цель счёта","Lengo la kuhesabu","计数目标","Meta de contagem","Zählziel","カウント目標","카운트 목표"],
"مفتوح":["Open","کھلا","Terbuka","Terbuka","Açık","باز","খোলা","खुला","Ouvert","Abierto","Открытый","Wazi","无限制","Livre","Offen","無制限","제한 없음"],
"هدف مخصص (اتركه فارغًا للعد المفتوح)":["Custom target (leave empty for open count)","حسبِ ضرورت ہدف (کھلی گنتی کے لیے خالی چھوڑیں)","Sasaran tersuai (kosongkan untuk kiraan terbuka)","Target khusus (kosongkan untuk hitungan terbuka)","Özel hedef (açık sayım için boş bırak)","هدف سفارشی (برای شمارش باز خالی بگذارید)","কাস্টম লক্ষ্য (খোলা গণনার জন্য খালি রাখুন)","कस्टम लक्ष्य (खुली गिनती के लिए खाली छोड़ें)","Objectif personnalisé (vide = ouvert)","Objetivo personalizado (vacío = abierto)","Своя цель (пусто — открытый счёт)","Lengo maalum (acha wazi kwa hesabu wazi)","自定义目标（留空为无限制计数）","Meta personalizada (deixe vazio para contagem livre)","Eigenes Ziel (leer lassen für offenes Zählen)","カスタム目標（空欄で無制限）","맞춤 목표 (비워두면 제한 없음)"],
"ذكر مخصص منك":["Your custom dhikr","آپ کا اپنا ذکر","Zikir tersuai anda","Zikir khusus Anda","Kendi zikriniz","ذکر سفارشی شما","আপনার নিজের যিকির","आपका अपना ज़िक्र","Votre dhikr personnel","Tu dhikr personalizado","Ваш зикр","Dhikr yako mwenyewe","自定义迪克尔","Seu dhikr personalizado","Dein eigener Dhikr","カスタムズィクル","내 맞춤 아즈카르"],
"اكتب أي ذكر تريد عدّه":["Write any dhikr to count","جو ذکر گننا چاہیں لکھیں","Tulis zikir untuk dikira","Tulis zikir yang ingin dihitung","Saymak istediğiniz zikri yazın","ذکری را که می‌خواهید بشمارید بنویسید","যে যিকির গণনা করতে চান লিখুন","जो ज़िक्र गिनना है लिखें","Écrivez le dhikr à compter","Escribe el dhikr a contar","Напишите зикр для счёта","Andika dhikr unayotaka kuhesabu","输入你想计数的迪克尔","Escreva o dhikr que quer contar","Schreibe einen Dhikr zum Zählen","数えたいズィクルを入力","세고 싶은 아즈카르를 입력하세요"],
"استخدم الذكر المخصص":["Use custom dhikr","اپنا ذکر استعمال کریں","Guna zikir tersuai","Gunakan zikir khusus","Kendi zikrimi kullan","استفاده از ذکر سفارشی","নিজের যিকির ব্যবহার করুন","अपना ज़िक्र उपयोग करें","Utiliser mon dhikr","Usar mi dhikr","Использовать свой зикр","Tumia dhikr yako","使用自定义迪克尔","Usar dhikr personalizado","Eigenen Dhikr verwenden","カスタムズィクルを使う","맞춤 아즈카르 사용"],
"أحاديثي المفضلة":["My favorite hadith","میری پسندیدہ احادیث","Hadis kegemaran saya","Hadis favorit saya","Favori hadislerim","احادیث مورد علاقه من","আমার পছন্দের হাদিস","मेरी पसंदीदा हदीसें","Mes hadiths favoris","Mis hadices favoritos","Мои избранные хадисы","Hadithi zangu pendwa","我收藏的圣训","Meus hadiths favoritos","Meine Lieblings-Hadithe","お気に入りのハディース","즐겨찾는 하디스"],
"مصادر الأحاديث":["Hadith sources","احادیث کے مصادر","Sumber hadis","Sumber hadis","Hadis kaynakları","منابع احادیث","হাদিসের উৎস","हदीस के स्रोत","Sources de hadith","Fuentes de hadices","Источники хадисов","Vyanzo vya hadithi","圣训来源","Fontes dos hadiths","Hadith-Quellen","ハディースの出典","하디스 출처"],
"ابحث في نص الحديث أو اكتب رقمه":["Search hadith text or number","حدیث کا متن یا نمبر تلاش کریں","Cari teks hadis atau nombor","Cari teks hadis atau nomor","Hadis metni veya numarası ara","جستجو در متن حدیث یا شماره","হাদিসের পাঠ্য বা নম্বর খুঁজুন","हदीस पाठ या संख्या खोजें","Rechercher un hadith ou son numéro","Buscar hadiz o número","Поиск хадиса или номера","Tafuta hadithi au namba","搜索圣训原文或输入编号","Pesquise no texto do hadith ou digite o número","Im Hadith-Text suchen oder Nummer eingeben","ハディース本文または番号で検索","하디스 내용 검색 또는 번호 입력"],
"بحث في الأحاديث":["Search hadith","احادیث تلاش کریں","Cari hadis","Cari hadis","Hadis ara","جستجوی احادیث","হাদিস খুঁজুন","हदीस खोजें","Rechercher des hadiths","Buscar hadices","Поиск хадисов","Tafuta hadithi","搜索圣训","Pesquisar hadiths","Hadithe durchsuchen","ハディースを検索","하디스 검색"],
"الكتاب / الباب":["Book / chapter","کتاب / باب","Kitab / bab","Kitab / bab","Kitap / bölüm","کتاب / باب","কিতাব / অধ্যায়","किताब / अध्याय","Livre / chapitre","Libro / capítulo","Книга / глава","Kitabu / sura","书 / 章","Livro / Capítulo","Buch / Kapitel","書 / 章","책 / 장"],
"اختر كتاب الحديث":["Choose hadith book","حدیث کی کتاب منتخب کریں","Pilih kitab hadis","Pilih kitab hadis","Hadis kitabını seç","کتاب حدیث را انتخاب کنید","হাদিসের কিতাব বেছে নিন","हदीस की किताब चुनें","Choisir le livre","Elige el libro","Выберите книгу","Chagua kitabu cha hadithi","选择圣训集","Escolher livro de hadith","Hadith-Buch wählen","ハディース集を選択","하디스 책 선택"],
"عرض المزيد":["Show more","مزید دکھائیں","Tunjuk lagi","Tampilkan lagi","Daha fazla göster","نمایش بیشتر","আরও দেখান","और दिखाएँ","Afficher plus","Mostrar más","Показать ещё","Onyesha zaidi","显示更多","Mostrar mais","Mehr anzeigen","さらに表示","더 보기"],
"صحيح البخاري":["Sahih al-Bukhari","صحیح بخاری","Sahih al-Bukhari","Sahih al-Bukhari","Sahih-i Buhari","صحیح بخاری","সহীহ বুখারী","सहीह बुख़ारी","Sahih al-Bukhari","Sahih al-Bujari","Сахих аль-Бухари","Sahih al-Bukhari","Sahih al-Bukhari","Sahih al-Bukhari","Sahih al-Bukhari","サヒーフ・アル＝ブハーリー","사히흐 알부하리"],
"صحيح مسلم":["Sahih Muslim","صحیح مسلم","Sahih Muslim","Sahih Muslim","Sahih-i Müslim","صحیح مسلم","সহীহ মুসলিম","सहीह मुस्लिम","Sahih Muslim","Sahih Muslim","Сахих Муслим","Sahih Muslim","Sahih Muslim","Sahih Muslim","Sahih Muslim","サヒーフ・ムスリム","사히흐 무슬림"],
"سنن أبي داود":["Sunan Abi Dawud","سنن ابی داؤد","Sunan Abi Dawud","Sunan Abi Dawud","Sünen-i Ebu Davud","سنن ابی داود","সুনান আবু দাউদ","सुनन अबू दाऊद","Sunan Abi Dawud","Sunan Abi Dawud","Сунан Абу Давуда","Sunan Abi Dawud","Sunan Abi Dawud","Sunan Abi Dawud","Sunan Abi Dawud","スナン・アビー・ダーウード","수난 아비 다우드"],
"جامع الترمذي":["Jami' at-Tirmidhi","جامع ترمذی","Jami' at-Tirmidhi","Jami' at-Tirmidhi","Sünen-i Tirmizi","جامع ترمذی","জামে তিরমিযী","जामे तिर्मिज़ी","Jami' at-Tirmidhi","Jami' at-Tirmidhi","Джами ат-Тирмизи","Jami' at-Tirmidhi","Jami‘ at-Tirmidhi","Jami' at-Tirmidhi","Jami' at-Tirmidhi","ジャーミウ・アッ＝ティルミズィー","자미 앗티르미지"],
"سنن النسائي":["Sunan an-Nasa'i","سنن نسائی","Sunan an-Nasa'i","Sunan an-Nasa'i","Sünen-i Nesai","سنن نسائی","সুনান নাসাঈ","सुनन नसाई","Sunan an-Nasa'i","Sunan an-Nasa'i","Сунан ан-Насаи","Sunan an-Nasa'i","Sunan an-Nasa'i","Sunan an-Nasa'i","Sunan an-Nasa'i","スナン・アン＝ナサーイー","수난 안나사이"],
"سنن ابن ماجه":["Sunan Ibn Majah","سنن ابن ماجہ","Sunan Ibn Majah","Sunan Ibn Majah","Sünen-i İbn Mace","سنن ابن ماجه","সুনান ইবনে মাজাহ","सुनन इब्ने माजह","Sunan Ibn Majah","Sunan Ibn Majah","Сунан Ибн Маджи","Sunan Ibn Majah","Sunan Ibn Majah","Sunan Ibn Majah","Sunan Ibn Majah","スナン・イブン・マージャ","수난 이븐 마자"],
"موطأ مالك":["Muwatta Malik","موطا مالک","Muwatta Malik","Muwatta Malik","Muvatta","موطأ مالک","মুয়াত্তা মালিক","मुवत्ता मालिक","Muwatta Malik","Muwatta Malik","Муватта Малика","Muwatta Malik","Muwatta Malik","Muwatta Malik","Muwatta Malik","ムワッタア・マーリク","무왓따 말릭"],
"رياض الصالحين":["Riyad as-Salihin","ریاض الصالحین","Riyad as-Salihin","Riyad as-Salihin","Riyazü's-Salihin","ریاض الصالحین","রিয়াদুস সালেহীন","रियाज़ुस सालिहीन","Riyad as-Salihin","Riyad as-Salihin","Рияд ас-Салихин","Riyad as-Salihin","Riyad as-Salihin","Riyad as-Salihin","Riyad as-Salihin","リヤード・アッ＝サーリヒーン","리야드 앗살리힌"],
"الأربعون النووية":["The Forty Nawawi","اربعین نووی","Empat Puluh Nawawi","Arba'in Nawawi","Kırk Hadis","اربعین نووی","চল্লিশ নববী","चालीस नववी","Les Quarante Nawawi","Los Cuarenta Nawawi","Сорок хадисов ан-Навави","Arba'ina Nawawi","纳瓦维四十圣训","Os Quarenta Hadiths de an-Nawawi","Die 40 Hadithe von an-Nawawi","ナワウィーの四十ハディース","나바위 40 하디스"],
"الأحاديث القدسية":["Hadith Qudsi","احادیث قدسیہ","Hadis Qudsi","Hadis Qudsi","Kudsi Hadisler","احادیث قدسی","হাদিসে কুদসী","हदीसे क़ुदसी","Hadiths Qudsi","Hadices Qudsi","Хадисы кудси","Hadithi Qudsi","库德西圣训","Hadiths Qudsi","Hadith Qudsi","ハディース・クドスィー","하디스 꾸드시"],
"أذكار الأطفال":["Kids' adhkar","بچوں کے اذکار","Zikir kanak-kanak","Zikir anak-anak","Çocuk zikirleri","اذکار کودکان","শিশুদের আযকার","बच्चों के अज़कार","Adhkar des enfants","Adhkar para niños","Детские азкары","Adhkar za watoto","儿童迪克尔","Adhkar para crianças","Kinder-Adhkar","子どものズィクル","어린이 아즈카르"],
"نجومي":["My stars","میرے ستارے","Bintang saya","Bintangku","Yıldızlarım","ستاره‌های من","আমার তারা","मेरे सितारे","Mes étoiles","Mis estrellas","Мои звёзды","Nyota zangu","我的星星","Minhas estrelas","Meine Sterne","私の星","내 별"],
"تصفير النجوم":["Reset stars","ستارے ری سیٹ کریں","Set semula bintang","Atur ulang bintang","Yıldızları sıfırla","بازنشانی ستاره‌ها","তারা রিসেট করুন","सितारे रीसेट करें","Réinitialiser les étoiles","Reiniciar estrellas","Сбросить звёзды","Weka nyota upya","重置星星","Zerar estrelas","Sterne zurücksetzen","星をリセット","별 초기화"],
"مواقيت الصلاة":["Prayer times","اوقات نماز","Waktu solat","Waktu salat","Namaz vakitleri","اوقات نماز","নামাজের সময়","नमाज़ के समय","Horaires de prière","Horarios de oración","Времена молитв","Nyakati za swala","礼拜时间","Horários de oração","Gebetszeiten","礼拝時刻","예배 시간"],
"موقعي الحالي":["My location","میری موجودہ جگہ","Lokasi saya","Lokasi saya","Konumum","موقعیت من","আমার অবস্থান","मेरा स्थान","Ma position","Mi ubicación","Моё местоположение","Mahali pangu","我的当前位置","Minha localização atual","Mein aktueller Standort","現在地","현재 위치"],
"تحديث الآن":["Refresh now","ابھی تازہ کریں","Muat semula","Perbarui sekarang","Şimdi yenile","به‌روزرسانی","এখনই রিফ্রেশ করুন","अभी ताज़ा करें","Actualiser","Actualizar ahora","Обновить сейчас","Sasisha sasa","立即更新","Atualizar agora","Jetzt aktualisieren","今すぐ更新","지금 업데이트"],
"طريقة الحساب":["Calculation method","حساب کا طریقہ","Kaedah kiraan","Metode perhitungan","Hesaplama yöntemi","روش محاسبه","হিসাব পদ্ধতি","गणना विधि","Méthode de calcul","Método de cálculo","Метод расчёта","Njia ya kuhesabu","计算方法","Método de cálculo","Berechnungsmethode","計算方法","계산 방법"],
"طريقة حساب المواقيت":["Prayer calculation method","اوقات نماز کا طریقہ","Kaedah kiraan solat","Metode perhitungan salat","Namaz hesaplama yöntemi","روش محاسبه اوقات نماز","নামাজ হিসাব পদ্ধতি","नमाज़ गणना विधि","Méthode de calcul","Método de cálculo","Метод расчёта молитв","Njia ya kuhesabu swala","礼拜时间计算方法","Método de cálculo dos horários","Methode zur Berechnung der Zeiten","礼拝時刻の計算方法","예배 시간 계산 방법"],
"تلقائي حسب الدولة":["Automatic by country","ملک کے مطابق خودکار","Automatik ikut negara","Otomatis menurut negara","Ülkeye göre otomatik","خودکار بر اساس کشور","দেশ অনুযায়ী স্বয়ংক্রিয়","देश के अनुसार स्वतः","Automatique par pays","Automático por país","Автоматически по стране","Otomatiki kwa nchi","按国家自动选择","Automático por país","Automatisch nach Land","国に応じて自動","국가에 따라 자동"],
"المدينة":["City","شہر","Bandar","Kota","Şehir","شهر","শহর","शहर","Ville","Ciudad","Город","Mji","城市","Cidade","Stadt","都市","도시"],
"الدولة":["Country","ملک","Negara","Negara","Ülke","کشور","দেশ","देश","Pays","País","Страна","Nchi","国家","País","Land","国","국가"],
"بحث":["Search","تلاش","Cari","Cari","Ara","جستجو","খুঁজুন","खोजें","Rechercher","Buscar","Поиск","Tafuta","搜索","Pesquisar","Suchen","検索","검색"],
"الأذان":["Adhan","اذان","Azan","Azan","Ezan","اذان","আযান","अज़ान","Adhan","Adhan","Азан","Adhana","宣礼（阿赞）","Adhan","Adhan","アザーン","아잔"],
"تشغيل الأذان عند دخول كل صلاة":["Play adhan at each prayer","ہر نماز پر اذان چلائیں","Main azan setiap solat","Putar azan setiap salat","Her namazda ezan çal","پخش اذان در هر نماز","প্রতিটি নামাজে আযান চালান","हर नमाज़ पर अज़ान चलाएँ","Jouer l'adhan à chaque prière","Reproducir adhan en cada oración","Включать азан на каждую молитву","Cheza adhana kila swala","每到礼拜时间播放宣礼","Reproduzir o adhan no início de cada oração","Adhan zu jeder Gebetszeit abspielen","各礼拝の時刻にアザーンを再生","각 예배 시간에 아잔 재생"],
"صوت الأذان":["Adhan voice","اذان کی آواز","Suara azan","Suara azan","Ezan sesi","صدای اذان","আযানের কণ্ঠ","अज़ान की आवाज़","Voix de l'adhan","Voz del adhan","Голос азана","Sauti ya adhana","宣礼声音","Voz do adhan","Adhan-Stimme","アザーンの音声","아잔 소리"],
"اختر صوت الأذان":["Choose adhan voice","اذان کی آواز منتخب کریں","Pilih suara azan","Pilih suara azan","Ezan sesi seç","صدای اذان را انتخاب کنید","আযানের কণ্ঠ বেছে নিন","अज़ान की आवाज़ चुनें","Choisir la voix","Elige la voz","Выберите голос азана","Chagua sauti ya adhana","选择宣礼声音","Escolher voz do adhan","Adhan-Stimme wählen","アザーンの音声を選択","아잔 소리 선택"],
"تنبيه قبل الصلاة":["Alert before prayer","نماز سے پہلے تنبیہ","Peringatan sebelum solat","Peringatan sebelum salat","Namaz öncesi uyarı","هشدار پیش از نماز","নামাজের আগে সতর্কতা","नमाज़ से पहले चेतावनी","Alerte avant la prière","Aviso antes de la oración","Напоминание перед молитвой","Tahadhari kabla ya swala","礼拜前提醒","Alerta antes da oração","Erinnerung vor dem Gebet","礼拝前の通知","예배 전 알림"],
"بدون تنبيه":["No alert","بغیر تنبیہ","Tanpa peringatan","Tanpa peringatan","Uyarı yok","بدون هشدار","সতর্কতা ছাড়া","बिना चेतावनी","Sans alerte","Sin aviso","Без напоминания","Bila tahadhari","不提醒","Sem alerta","Keine Erinnerung","通知なし","알림 없음"],
"معاينة الأذان":["Preview adhan","اذان سنیں","Pratonton azan","Pratinjau azan","Ezanı dinle","پیش‌نمایش اذان","আযান শুনুন","अज़ान सुनें","Écouter l'adhan","Escuchar adhan","Прослушать азан","Sikiliza adhana","预听宣礼","Prévia do adhan","Adhan-Vorschau","アザーンを試聴","아잔 미리 듣기"],
"دعاء بعد الأذان":["Dua after adhan","اذان کے بعد دعا","Doa selepas azan","Doa setelah azan","Ezan sonrası dua","دعای بعد از اذان","আযানের পরের দোয়া","अज़ान के बाद की दुआ","Invocation après l'adhan","Súplica tras el adhan","Дуа после азана","Dua baada ya adhana","宣礼后祈祷文","Súplica após o adhan","Bittgebet nach dem Adhan","アザーン後のドゥアー","아잔 후 두아"],
"اتجاه القبلة":["Qibla direction","قبلہ کی سمت","Arah kiblat","Arah kiblat","Kıble yönü","جهت قبله","কিবলার দিক","क़िबला दिशा","Direction de la qibla","Dirección de la qibla","Направление киблы","Mwelekeo wa kibla","朝向（吉布拉）方向","Direção da Qibla","Qibla-Richtung","キブラの方角","끼블라 방향"],
"تفعيل البوصلة والموقع":["Enable compass & location","قطب نما و مقام فعال کریں","Aktifkan kompas & lokasi","Aktifkan kompas & lokasi","Pusula ve konumu aç","فعال‌سازی قطب‌نما و موقعیت","কম্পাস ও অবস্থান চালু করুন","कंपास और स्थान चालू करें","Activer boussole et position","Activar brújula y ubicación","Включить компас и геолокацию","Washa dira na mahali","启用指南针和定位","Ativar bússola e localização","Kompass & Standort aktivieren","コンパスと位置情報を有効化","나침반과 위치 활성화"],
"خطة الختمة":["Khatmah plan","ختمہ منصوبہ","Pelan khatam","Rencana khatam","Hatim planı","برنامه ختم","খতম পরিকল্পনা","ख़त्म योजना","Plan de khatma","Plan de jatma","План хатма","Mpango wa khatma","《古兰经》通读计划","Plano de khatmah","Khatmah-Plan","ハトマ計画","하트마 계획"],
"مدة الختمة":["Khatmah duration","ختمہ کی مدت","Tempoh khatam","Durasi khatam","Hatim süresi","مدت ختم","খতমের মেয়াদ","ख़त्म अवधि","Durée de la khatma","Duración de la jatma","Срок хатма","Muda wa khatma","通读时长","Duração da khatmah","Dauer der Khatmah","ハトマ期間","하트마 기간"],
"يومًا":["days","دن","hari","hari","gün","روز","দিন","दिन","jours","días","дней","siku","天","dias","Tage","日","일"],
"مدة مخصصة":["Custom duration","حسبِ ضرورت مدت","Tempoh tersuai","Durasi khusus","Özel süre","مدت سفارشی","কাস্টম মেয়াদ","कस्टम अवधि","Durée personnalisée","Duración personalizada","Свой срок","Muda maalum","自定义时长","Duração personalizada","Eigene Dauer","カスタム期間","맞춤 기간"],
"أيام مخصصة":["Custom days","حسبِ ضرورت دن","Hari tersuai","Hari khusus","Özel günler","روزهای سفارشی","কাস্টম দিন","कस्टम दिन","Jours personnalisés","Días personalizados","Своё число дней","Siku maalum","自定义天数","Dias personalizados","Eigene Tage","カスタム日数","맞춤 일수"],
"بدء الخطة":["Start plan","منصوبہ شروع کریں","Mulakan pelan","Mulai rencana","Planı başlat","شروع برنامه","পরিকল্পনা শুরু করুন","योजना शुरू करें","Démarrer le plan","Iniciar plan","Начать план","Anza mpango","开始计划","Iniciar plano","Plan starten","計画を開始","계획 시작"],
"صفحات أُنجزت حتى الآن (من 604)":["Pages done so far (of 604)","اب تک مکمل صفحات (604 میں سے)","Halaman selesai (daripada 604)","Halaman selesai (dari 604)","Tamamlanan sayfalar (604'ten)","صفحات انجام‌شده (از 604)","সম্পন্ন পৃষ্ঠা (604-এর মধ্যে)","पूरे पृष्ठ (604 में से)","Pages lues (sur 604)","Páginas hechas (de 604)","Прочитано страниц (из 604)","Kurasa zilizokamilika (kati ya 604)","已完成页数（共604页）","Páginas concluídas até agora (de 604)","Bisher gelesene Seiten (von 604)","これまでに読んだページ（604ページ中）","지금까지 읽은 페이지 (604페이지 중)"],
"أتممت ورد اليوم":["I finished today's portion","آج کا وظیفہ مکمل کیا","Selesai bahagian hari ini","Selesai bagian hari ini","Bugünkü cüzü bitirdim","ورد امروز را تمام کردم","আজকের অংশ শেষ করেছি","आज का हिस्सा पूरा किया","Part du jour terminée","Terminé la parte de hoy","Дневная часть выполнена","Nimemaliza sehemu ya leo","我已完成今日诵读","Concluí a leitura de hoje","Tagespensum abgeschlossen","今日の分を完了","오늘 분량 완료"],
"إعادة الخطة":["Restart plan","منصوبہ دوبارہ شروع کریں","Mulakan semula pelan","Mulai ulang rencana","Planı yeniden başlat","شروع دوباره برنامه","পরিকল্পনা আবার শুরু করুন","योजना फिर शुरू करें","Recommencer le plan","Reiniciar plan","Начать план заново","Anza mpango upya","重置计划","Reiniciar plano","Plan zurücksetzen","計画をリセット","계획 다시 시작"],
"تذكير يومي بالورد":["Daily portion reminder","روزانہ وظیفے کی یاددہانی","Peringatan bahagian harian","Pengingat bagian harian","Günlük cüz hatırlatıcısı","یادآوری روزانه ورد","দৈনিক অংশের স্মরণ","दैनिक हिस्से का स्मरण","Rappel quotidien","Recordatorio diario","Ежедневное напоминание","Ukumbusho wa kila siku","每日诵读提醒","Lembrete diário da leitura","Tägliche Erinnerung ans Pensum","毎日のリマインダー","매일 분량 알림"],
"تفعيل تذكير الورد":["Enable portion reminder","وظیفے کی یاددہانی فعال کریں","Aktifkan peringatan","Aktifkan pengingat","Hatırlatıcıyı aç","فعال‌سازی یادآوری ورد","স্মরণ চালু করুন","स्मरण चालू करें","Activer le rappel","Activar recordatorio","Включить напоминание","Washa ukumbusho","启用诵读提醒","Ativar lembrete da leitura","Erinnerung ans Pensum aktivieren","リマインダーを有効化","분량 알림 켜기"],
"التذكيرات":["Reminders","یاددہانیاں","Peringatan","Pengingat","Hatırlatıcılar","یادآوری‌ها","স্মরণ","स्मरण","Rappels","Recordatorios","Напоминания","Vikumbusho","提醒","Lembretes","Erinnerungen","リマインダー","알림"],
"المصادر":["Sources","مصادر","Sumber","Sumber","Kaynaklar","منابع","উৎস","स्रोत","Sources","Fuentes","Источники","Vyanzo","来源","Fontes","Quellen","出典","출처"],
"الفجر":["Fajr","فجر","Subuh","Subuh","İmsak","فجر","ফজর","फ़ज्र","Fajr","Fajr","Фаджр","Alfajiri","晨礼（法吉尔）","Fajr","Fajr","ファジュル","파즈르"],
"الشروق":["Sunrise","طلوع آفتاب","Syuruk","Terbit","Güneş","طلوع خورشید","সূর্যোদয়","सूर्योदय","Lever du soleil","Amanecer","Восход","Jua kuchomoza","日出","Shuruq (nascer do sol)","Sonnenaufgang","日の出","일출"],
"الظهر":["Dhuhr","ظہر","Zohor","Zuhur","Öğle","ظهر","যোহর","ज़ुहर","Dhuhr","Dhuhr","Зухр","Adhuhuri","晌礼（祖赫尔）","Dhuhr","Dhuhr","ズフル","두흐르"],
"العصر":["Asr","عصر","Asar","Asar","İkindi","عصر","আসর","असर","Asr","Asr","Аср","Alasiri","晡礼（阿斯尔）","Asr","Asr","アスル","아스르"],
"المغرب":["Maghrib","مغرب","Maghrib","Magrib","Akşam","مغرب","মাগরিব","मग़रिब","Maghrib","Maghrib","Магриб","Magharibi","昏礼（马格里布）","Maghrib","Maghrib","マグリブ","마그립"],
"العشاء":["Isha","عشاء","Isyak","Isya","Yatsı","عشا","এশা","इशा","Isha","Isha","Иша","Isha","宵礼（伊沙）","Isha","Isha","イシャー","이샤"],
"لغة الواجهة":["Interface language","انٹرفیس کی زبان","Bahasa antara muka","Bahasa antarmuka","Arayüz dili","زبان رابط کاربری","ইন্টারফেসের ভাষা","इंटरफ़ेस भाषा","Langue de l'interface","Idioma de la interfaz","Язык интерфейса","Lugha ya programu","界面语言","Idioma da interface","Oberflächensprache","表示言語","인터페이스 언어"],
"نصوص القرآن والأذكار والأحاديث تبقى بالعربية الأصلية، والترجمة لواجهة البرنامج فقط.":["Qur'an, adhkar and hadith texts remain in original Arabic; translation is for the interface only.","قرآن، اذکار و احادیث کے متن اصل عربی میں رہتے ہیں؛ ترجمہ صرف انٹرفیس کا ہے۔","Teks al-Quran, zikir dan hadis kekal dalam bahasa Arab asal; terjemahan hanya untuk antara muka.","Teks Al-Qur'an, zikir, dan hadis tetap dalam bahasa Arab asli; terjemahan hanya untuk antarmuka.","Kur'an, zikir ve hadis metinleri asıl Arapça kalır; çeviri yalnızca arayüz içindir.","متن قرآن، اذکار و احادیث به عربی اصلی می‌ماند؛ ترجمه فقط برای رابط کاربری است।","কুরআন, আযকার ও হাদিসের পাঠ্য মূল আরবিতেই থাকে; অনুবাদ শুধু ইন্টারফেসের জন্য।","क़ुरआन, अज़कार और हदीस के पाठ मूल अरबी में रहते हैं; अनुवाद केवल इंटरफ़ेस का है।","Les textes du Coran, des adhkar et des hadiths restent en arabe original ; seule l'interface est traduite.","Los textos del Corán, adhkar y hadices permanecen en árabe original; solo se traduce la interfaz.","Тексты Корана, азкаров и хадисов остаются на арабском; переводится только интерфейс.","Maandishi ya Qurani, adhkar na hadithi hubaki kwa Kiarabu asili; tafsiri ni ya programu pekee.","《古兰经》、迪克尔和圣训原文保留阿拉伯语，翻译仅用于应用界面。","Os textos do Alcorão, dos adhkar e dos hadiths permanecem no árabe original; a tradução é apenas da interface do aplicativo.","Die Texte von Koran, Adhkar und Hadithen bleiben im arabischen Original; übersetzt wird nur die App-Oberfläche.","クルアーン、ズィクル、ハディースの本文はアラビア語のままです。翻訳はアプリの画面のみです。","꾸란, 아즈카르, 하디스 본문은 아랍어 원문으로 유지되며, 번역은 앱 인터페이스에만 적용됩니다."],
"الأقسام":["Sections","حصے","Bahagian","Bagian","Bölümler","بخش‌ها","বিভাগ","खंड","Sections","Secciones","Разделы","Sehemu","板块","Seções","Abschnitte","セクション","섹션"],
"أكمل من حيث توقفت":["Continue where you left off","جہاں چھوڑا تھا وہیں سے جاری رکھیں","Sambung dari tempat terakhir","Lanjutkan dari terakhir","Kaldığınız yerden devam edin","از جایی که متوقف شدید ادامه دهید","যেখানে থেমেছিলেন সেখান থেকে চালিয়ে যান","जहाँ छोड़ा था वहीं से जारी रखें","Reprendre où vous étiez","Continúa donde lo dejaste","Продолжить с места остановки","Endelea ulipoachia","从上次停下的地方继续","Continue de onde parou","Weiter, wo du aufgehört hast","続きから再開","중단한 곳에서 계속"],
"سورة":["Surah","سورہ","Surah","Surah","Sure","سوره","সূরা","सूरह","Sourate","Sura","Сура","Sura","苏拉","Sura","Sure","スーラ","수라"],
"آية":["ayah","آیت","ayat","ayat","ayet","آیه","আয়াত","आयत","ayah","aleya","аят","aya","节","Versículo","Vers","節","아야"],
"مكية":["Makki","مکی","Makkiyah","Makkiyah","Mekki","مکی","মাক্কী","मक्की","Makki","Mecana","Мекканская","Makki","麦加章","Makki","Mekkanisch","マッカ啓示","메카 계시"],
"مدنية":["Madani","مدنی","Madaniyah","Madaniyah","Medeni","مدنی","মাদানী","मदनी","Madani","Medinense","Мединская","Madani","麦地那章","Madani","Medinensisch","マディーナ啓示","메디나 계시"],
"حديثًا":["hadith","احادیث","hadis","hadis","hadis","حدیث","হাদিস","हदीस","hadiths","hadices","хадисов","hadithi","段圣训","hadiths","Hadithe","ハディース","하디스"],
"حديث رقم":["Hadith no.","حدیث نمبر","Hadis no.","Hadis no.","Hadis no","حدیث شماره","হাদিস নং","हदीस संख्या","Hadith n°","Hadiz n.º","Хадис №","Hadithi namba","圣训编号","Hadith nº","Hadith Nr.","ハディース番号","하디스 번호"],
"الكتاب":["Book","کتاب","Kitab","Kitab","Kitap","کتاب","কিতাব","किताब","Livre","Libro","Книга","Kitabu","书","Livro","Buch","書","책"],
"كل الكتب والأبواب":["All books & chapters","تمام کتب و ابواب","Semua kitab & bab","Semua kitab & bab","Tüm kitaplar ve bölümler","همه کتاب‌ها و باب‌ها","সব কিতাব ও অধ্যায়","सभी किताबें और अध्याय","Tous les livres et chapitres","Todos los libros y capítulos","Все книги и главы","Vitabu na sura zote","全部书籍与章节","Todos os livros e capítulos","Alle Bücher & Kapitel","すべての書と章","모든 책과 장"],
"لا نتائج مطابقة لبحثك في هذا المصدر.":["No results in this source.","اس مصدر میں کوئی نتیجہ نہیں۔","Tiada hasil dalam sumber ini.","Tidak ada hasil di sumber ini.","Bu kaynakta sonuç yok.","نتیجه‌ای در این منبع نیست।","এই উৎসে কোনো ফলাফল নেই।","इस स्रोत में कोई परिणाम नहीं।","Aucun résultat dans cette source.","Sin resultados en esta fuente.","В этом источнике ничего не найдено.","Hakuna matokeo katika chanzo hiki.","此来源中没有与你的搜索匹配的结果。","Nenhum resultado para sua pesquisa nesta fonte.","Keine Treffer für deine Suche in dieser Quelle.","この出典に一致する結果はありません。","이 출처에서 검색 결과가 없습니다."],
"لا توجد نتائج مطابقة، جرّب كلمة أخرى.":["No matches, try another word.","کوئی نتیجہ نہیں، دوسرا لفظ آزمائیں۔","Tiada padanan, cuba perkataan lain.","Tidak ada hasil, coba kata lain.","Sonuç yok, başka kelime deneyin.","نتیجه‌ای نیست، واژه دیگری امتحان کنید।","কোনো মিল নেই, অন্য শব্দ চেষ্টা করুন।","कोई मेल नहीं, दूसरा शब्द आज़माएँ।","Aucun résultat, essayez un autre mot.","Sin resultados, prueba otra palabra.","Ничего не найдено, попробуйте другое слово.","Hakuna matokeo, jaribu neno lingine.","没有匹配结果，请尝试其他关键词。","Nenhum resultado encontrado, tente outra palavra.","Keine Treffer. Versuche ein anderes Wort.","一致する結果がありません。別の言葉をお試しください。","일치하는 결과가 없습니다. 다른 단어를 입력해 보세요."],
"اضغط لفتح أحاديثه":["Tap to open its hadith","احادیث کھولنے کے لیے دبائیں","Ketik untuk buka hadisnya","Ketuk untuk membuka hadisnya","Hadislerini açmak için dokun","برای باز کردن احادیث ضربه بزنید","হাদিস খুলতে চাপুন","हदीसें खोलने के लिए दबाएँ","Appuyer pour ouvrir ses hadiths","Toca para abrir sus hadices","Нажмите, чтобы открыть хадисы","Gusa kufungua hadithi zake","点击打开其中的圣训","Toque para abrir seus hadiths","Tippen, um seine Hadithe zu öffnen","タップしてハディースを開く","눌러서 하디스 열기"],
"جارٍ تحميل":["Loading","لوڈ ہو رہا ہے","Memuat","Memuat","Yükleniyor","در حال بارگذاری","লোড হচ্ছে","लोड हो रहा है","Chargement","Cargando","Загрузка","Inapakia","正在加载","Carregando","Wird geladen","読み込み中","불러오는 중"],
"تعذر تحميل":["Failed to load","لوڈ ناکام","Gagal dimuat","Gagal dimuat","Yüklenemedi","بارگذاری نشد","লোড ব্যর্থ","लोड विफल","Échec du chargement","Error al cargar","Не удалось загрузить","Imeshindwa kupakia","无法加载","Não foi possível carregar","Laden fehlgeschlagen","読み込めませんでした","불러오기 실패"],
"المصدر":["Source","مصدر","Sumber","Sumber","Kaynak","منبع","উৎস","स्रोत","Source","Fuente","Источник","Chanzo","来源","Fonte","Quelle","出典","출처"],
"أتممت الذكر، تقبل الله منك":["Dhikr complete, may Allah accept it","ذکر مکمل، اللہ قبول فرمائے","Zikir selesai, semoga diterima Allah","Zikir selesai, semoga diterima Allah","Zikir tamam, Allah kabul etsin","ذکر تمام شد، خدا قبول کند","যিকির সম্পন্ন, আল্লাহ কবুল করুন","ज़िक्र पूरा, अल्लाह क़बूल करे","Dhikr terminé, qu'Allah l'accepte","Dhikr completo, que Allah lo acepte","Зикр завершён, да примет Аллах","Dhikr imekamilika, Allah aikubali","你已完成迪克尔，愿安拉接受你的功修","Você concluiu o dhikr. Que Allah o aceite de você.","Dhikr abgeschlossen. Möge Allah es von dir annehmen.","ズィクルを完了しました。アッラーが受け入れますように","아즈카르를 완료했습니다. 알라께서 받아주시길 바랍니다"],
"أتممت الهدف، تقبل الله منك":["Target complete, may Allah accept it","ہدف مکمل، اللہ قبول فرمائے","Sasaran selesai, semoga diterima Allah","Target selesai, semoga diterima Allah","Hedef tamam, Allah kabul etsin","هدف تمام شد، خدا قبول کند","লক্ষ্য সম্পন্ন, আল্লাহ কবুল করুন","लक्ष्य पूरा, अल्लाह क़बूल करे","Objectif atteint, qu'Allah l'accepte","Objetivo completo, que Allah lo acepte","Цель достигнута, да примет Аллах","Lengo limekamilika, Allah aikubali","你已达成目标，愿安拉接受你的功修","Você atingiu a meta. Que Allah o aceite de você.","Ziel erreicht. Möge Allah es von dir annehmen.","目標を達成しました。アッラーが受け入れますように","목표를 달성했습니다. 알라께서 받아주시길 바랍니다"],
"تم تصفير المسبحة":["Tasbih reset","تسبیح ری سیٹ ہو گئی","Tasbih diset semula","Tasbih diatur ulang","Tesbih sıfırlandı","تسبیح بازنشانی شد","তাসবীহ রিসেট হয়েছে","तसबीह रीसेट हुई","Tasbih réinitialisé","Tasbih reiniciado","Тасбих сброшен","Tasbih imewekwa upya","念珠计数已清零","Tasbih zerado","Tasbih zurückgesetzt","タスビーフをリセットしました","타스비흐가 초기화되었습니다"],
"اضغط مرة أخرى للتأكيد":["Tap again to confirm","تصدیق کے لیے دوبارہ دبائیں","Ketik sekali lagi untuk sahkan","Ketuk lagi untuk konfirmasi","Onaylamak için tekrar dokun","برای تأیید دوباره ضربه بزنید","নিশ্চিত করতে আবার চাপুন","पुष्टि के लिए फिर दबाएँ","Appuyer à nouveau pour confirmer","Toca otra vez para confirmar","Нажмите ещё раз для подтверждения","Gusa tena kuthibitisha","再次点击确认","Toque novamente para confirmar","Erneut tippen zum Bestätigen","確認のためもう一度タップ","확인하려면 다시 누르세요"],
"حسب موقعك":["Based on your location","آپ کے مقام کے مطابق","Berdasarkan lokasi anda","Berdasarkan lokasi Anda","Konumunuza göre","بر اساس موقعیت شما","আপনার অবস্থান অনুযায়ী","आपके स्थान के अनुसार","Selon votre position","Según tu ubicación","По вашему местоположению","Kulingana na mahali pako","根据你的位置","De acordo com sua localização","Nach deinem Standort","現在地に基づく","현재 위치 기준"],
"متبقي على الأذان":["Time until adhan","اذان میں باقی وقت","Masa hingga azan","Waktu hingga azan","Ezana kalan süre","زمان تا اذان","আযানের বাকি সময়","अज़ान में शेष समय","Temps avant l'adhan","Tiempo hasta el adhan","До азана осталось","Muda uliobaki hadi adhana","距宣礼还有","Restante até o adhan","Bis zum Adhan verbleiben","アザーンまで残り","아잔까지 남은 시간"],
"حان وقت صلاة":["It is time for","نماز کا وقت ہو گیا","Masuk waktu solat","Masuk waktu salat","Namaz vakti geldi","وقت نماز رسید","নামাজের সময় হয়েছে","नमाज़ का समय हो गया","C'est l'heure de","Es hora de","Наступило время молитвы","Wakati wa swala umefika","礼拜时间到了：","É hora da oração","Zeit für das Gebet","礼拝の時刻になりました","예배 시간입니다"],
"انتهت صلوات اليوم، والفجر غدًا بإذن الله":["Today's prayers are done; Fajr tomorrow, God willing","آج کی نمازیں مکمل، کل فجر ان شاء اللہ","Solat hari ini selesai; Subuh esok insya-Allah","Salat hari ini selesai; Subuh besok insya Allah","Bugünkü namazlar bitti; yarın sabah inşallah","نمازهای امروز تمام شد؛ فجر فردا ان‌شاءالله","আজকের নামাজ শেষ; আগামীকাল ফজর ইনশাআল্লাহ","आज की नमाज़ें पूरी; कल फ़ज्र इंशाअल्लाह","Prières du jour terminées ; Fajr demain si Dieu le veut","Oraciones de hoy terminadas; Fajr mañana si Dios quiere","Молитвы дня завершены; фаджр завтра, иншаАллах","Swala za leo zimekwisha; Alfajiri kesho inshaAllah","今日礼拜已结束，明日晨礼，凭安拉的意愿","As orações de hoje terminaram; o Fajr será amanhã, se Allah quiser.","Die Gebete heute sind vorbei; Fajr ist morgen, so Allah will.","今日の礼拝は終わりました。次は明日のファジュルです（インシャーアッラー）","오늘 예배가 끝났습니다. 내일 파즈르는 알라의 뜻대로"],
"جارٍ تحديث المواقيت":["Updating prayer times","اوقات نماز تازہ ہو رہے ہیں","Mengemas kini waktu solat","Memperbarui waktu salat","Namaz vakitleri güncelleniyor","در حال به‌روزرسانی اوقات نماز","নামাজের সময় আপডেট হচ্ছে","नमाज़ समय अपडेट हो रहे हैं","Mise à jour des horaires","Actualizando horarios","Обновление времён молитв","Inasasisha nyakati za swala","正在更新礼拜时间…","Atualizando horários...","Gebetszeiten werden aktualisiert","礼拝時刻を更新中","예배 시간 업데이트 중"],
"غير متصل بالإنترنت — تُعرض آخر مواقيت محفوظة، وستتحدث فور عودة الاتصال.":["Offline — showing last saved times; they will update when connection returns.","آف لائن — آخری محفوظ اوقات دکھائے جا رہے ہیں؛ رابطہ بحال ہوتے ہی تازہ ہوں گے۔","Luar talian — memaparkan waktu tersimpan; akan dikemas kini apabila sambungan kembali.","Offline — menampilkan waktu tersimpan; akan diperbarui saat koneksi kembali.","Çevrimdışı — son kayıtlı vakitler gösteriliyor; bağlantı gelince güncellenecek.","آفلاین — آخرین اوقات ذخیره‌شده نمایش داده می‌شود؛ با بازگشت اتصال به‌روز می‌شود।","অফলাইন — শেষ সংরক্ষিত সময় দেখানো হচ্ছে; সংযোগ ফিরলে আপডেট হবে।","ऑफ़लाइन — अंतिम सहेजे समय दिख रहे हैं; कनेक्शन लौटते ही अपडेट होंगे।","Hors ligne — derniers horaires enregistrés ; mise à jour au retour de la connexion.","Sin conexión — últimos horarios guardados; se actualizarán al volver la conexión.","Нет сети — показаны последние сохранённые времена; обновятся при подключении.","Hakuna mtandao — inaonyesha nyakati za mwisho; zitasasishwa mtandao ukirudi.","无网络连接——正在显示上次保存的时间，恢复连接后将立即更新。","Sem internet — mostrando os últimos horários salvos; serão atualizados assim que a conexão voltar.","Offline — die zuletzt gespeicherten Zeiten werden angezeigt und aktualisiert, sobald die Verbindung zurück ist.","オフラインです — 保存された最新の時刻を表示しています。接続が戻ると更新されます。","오프라인입니다 — 마지막으로 저장된 시간을 표시하며, 연결되면 바로 업데이트됩니다."],
"لا يوجد اتصال بالإنترنت، الصوت يحتاج اتصالًا":["No internet; audio needs a connection","انٹرنیٹ نہیں؛ آواز کے لیے رابطہ چاہیے","Tiada internet; audio perlukan sambungan","Tidak ada internet; audio butuh koneksi","İnternet yok; ses için bağlantı gerekli","اینترنت نیست؛ صدا به اتصال نیاز دارد","ইন্টারনেট নেই; অডিওর জন্য সংযোগ লাগবে","इंटरनेट नहीं; ऑडियो के लिए कनेक्शन चाहिए","Pas d'internet ; l'audio nécessite une connexion","Sin internet; el audio necesita conexión","Нет интернета; для звука нужно подключение","Hakuna mtandao; sauti inahitaji mtandao","无网络连接，播放音频需要联网","Sem conexão com a internet; o áudio requer conexão.","Keine Internetverbindung. Audio benötigt eine Verbindung.","インターネット接続がありません。音声には接続が必要です","인터넷 연결이 없습니다. 오디오에는 연결이 필요합니다"],
"جارٍ تحميل الصوت":["Loading audio","آواز لوڈ ہو رہی ہے","Memuat audio","Memuat audio","Ses yükleniyor","در حال بارگذاری صدا","অডিও লোড হচ্ছে","ऑडियो लोड हो रहा है","Chargement de l'audio","Cargando audio","Загрузка звука","Inapakia sauti","正在加载音频…","Carregando áudio...","Audio wird geladen","音声を読み込み中","오디오 불러오는 중"],
"انتهى الاستماع":["Listening finished","سننا مکمل ہوا","Selesai mendengar","Selesai mendengarkan","Dinleme bitti","گوش دادن تمام شد","শোনা শেষ","सुनना समाप्त","Écoute terminée","Escucha terminada","Прослушивание завершено","Kusikiliza kumekwisha","播放结束","Reprodução concluída","Wiedergabe beendet","再生が終了しました","재생이 끝났습니다"],
"الصوت غير متاح حاليًا.":["Audio is currently unavailable.","آواز فی الحال دستیاب نہیں۔","Audio tidak tersedia sekarang.","Audio tidak tersedia saat ini.","Ses şu anda kullanılamıyor.","صدا در حال حاضر در دسترس نیست।","অডিও এখন পাওয়া যাচ্ছে না।","ऑडियो अभी उपलब्ध नहीं है।","Audio indisponible pour le moment.","Audio no disponible ahora.","Звук сейчас недоступен.","Sauti haipatikani kwa sasa.","音频目前不可用。","Áudio indisponível no momento.","Audio derzeit nicht verfügbar.","音声は現在利用できません。","현재 오디오를 사용할 수 없습니다."],
"تفعيل":["Enable","فعال کریں","Aktifkan","Aktifkan","Aç","فعال‌سازی","চালু করুন","चालू करें","Activer","Activar","Включить","Washa","启用","Ativar","Aktivieren","有効化","활성화"],
"مفعّل":["Enabled","فعال","Aktif","Aktif","Açık","فعال","চালু","चालू","Activé","Activado","Включено","Imewashwa","已启用","Ativado","Aktiviert","有効","활성화됨"],
"تم إيقاف التذكير":["Reminder stopped","یاددہانی بند ہو گئی","Peringatan dihentikan","Pengingat dihentikan","Hatırlatıcı durduruldu","یادآوری متوقف شد","স্মরণ বন্ধ হয়েছে","स्मरण बंद हुआ","Rappel arrêté","Recordatorio detenido","Напоминание остановлено","Ukumbusho umesimamishwa","提醒已关闭","Lembrete desativado","Erinnerung deaktiviert","リマインダーをオフにしました","알림이 꺼졌습니다"],
"لا توجد أذكار مفضلة بعد، علّم على أي ذكر بزر ☆":["No favorite adhkar yet; mark any dhikr with ☆","ابھی پسندیدہ اذکار نہیں؛ کسی ذکر کو ☆ سے نشان زد کریں","Belum ada zikir kegemaran; tandakan dengan ☆","Belum ada zikir favorit; tandai dengan ☆","Henüz favori zikir yok; ☆ ile işaretleyin","هنوز ذکر مورد علاقه‌ای نیست؛ با ☆ علامت بزنید","এখনো পছন্দের আযকার নেই; ☆ দিয়ে চিহ্নিত করুন","अभी पसंदीदा अज़कार नहीं; ☆ से चिह्नित करें","Aucun dhikr favori ; marquez avec ☆","Aún no hay adhkar favoritos; marca con ☆","Пока нет избранных азкаров; отметьте ☆","Hakuna adhkar pendwa bado; weka alama ☆","还没有收藏的迪克尔，点击任意迪克尔上的 ☆ 按钮即可收藏","Ainda não há adhkar favoritos; marque um dhikr com o botão ☆.","Noch keine Lieblings-Adhkar. Markiere einen Dhikr mit ☆","お気に入りのズィクルはまだありません。☆ボタンで追加してください","아직 즐겨찾는 아즈카르가 없습니다. ☆ 버튼으로 표시하세요"],
"لا أحاديث مفضلة بعد. اضغط ☆ تحت أي حديث لحفظه هنا.":["No favorite hadith yet. Tap ☆ under any hadith to save it here.","ابھی پسندیدہ احادیث نہیں۔ کسی حدیث کے نیچے ☆ دبائیں۔","Belum ada hadis kegemaran. Ketik ☆ di bawah hadis.","Belum ada hadis favorit. Ketuk ☆ di bawah hadis.","Henüz favori hadis yok. Hadisin altındaki ☆ düğmesine dokunun.","هنوز حدیث مورد علاقه‌ای نیست. زیر حدیث ☆ را بزنید।","এখনো পছন্দের হাদিস নেই। হাদিসের নিচে ☆ চাপুন।","अभी पसंदीदा हदीस नहीं। हदीस के नीचे ☆ दबाएँ।","Aucun hadith favori. Appuyez sur ☆ sous un hadith.","Aún no hay hadices favoritos. Toca ☆ bajo un hadiz.","Пока нет избранных хадисов. Нажмите ☆ под хадисом.","Hakuna hadithi pendwa bado. Gusa ☆ chini ya hadithi.","还没有收藏的圣训。点击任意圣训下方的 ☆ 即可保存在这里。","Ainda não há hadiths favoritos. Toque em ☆ abaixo de um hadith para salvá-lo aqui.","Noch keine Lieblings-Hadithe. Tippe auf ☆ unter einem Hadith, um ihn hier zu speichern.","お気に入りのハディースはまだありません。ハディースの下の☆をタップして保存してください。","아직 즐겨찾는 하디스가 없습니다. 하디스 아래 ☆를 눌러 여기에 저장하세요."]
  };
  var phrases = Object.keys(T).sort(function (a, b) { return b.length - a.length; });
  var originals = new WeakMap();
  var attrOriginals = new WeakMap();
  // عناصر المحتوى الشرعي لا تُمس أبدًا
  var SKIP = ".zikr,.ayahs,.hadith-text,.source,#zikrText,#zikrList,#tbList,#tbCurrentText,#kidsGrid,#favList,#hadithList,#hadithFavs,#hadithDailyText,#duaAfterAdhan,#tafsirBox,#dailyZikrText,#surahList,#reciterSelect,#reciterSelectQuran,#adhanSelect,#langSelect,[data-no-i18n]";

  function langIndex(code) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].code === code) return i;
    return 0;
  }
  function translateText(text, code) {
    if (code === "ar" || !text || !/[\u0600-\u06FF]/.test(text)) return text;
    var idx = langIndex(code) - 1, out = text;
    for (var i = 0; i < phrases.length; i++) {
      var p = phrases[i];
      if (out.indexOf(p) !== -1) out = out.split(p).join(T[p][idx]);
    }
    return out;
  }
  function skipped(node) {
    var el = node.nodeType === 1 ? node : node.parentElement;
    return !el || (el.closest && el.closest(SKIP));
  }
  function applyTo(root) {
    if (!root) return;
    var walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    var nodes = [], n;
    while ((n = walker.nextNode())) nodes.push(n);
    nodes.forEach(function (node) {
      if (skipped(node)) return;
      if (!originals.has(node)) originals.set(node, node.nodeValue);
      var orig = originals.get(node);
      var next = translateText(orig, current);
      if (node.nodeValue !== next) node.nodeValue = next;
    });
    var els = root.querySelectorAll ? root.querySelectorAll("[placeholder],[title],[aria-label]") : [];
    els.forEach(function (el) {
      if (skipped(el)) return;
      if (!attrOriginals.has(el)) attrOriginals.set(el, {});
      var store = attrOriginals.get(el);
      ["placeholder", "title", "aria-label"].forEach(function (attr) {
        if (!el.hasAttribute(attr)) return;
        if (!(attr in store)) store[attr] = el.getAttribute(attr);
        var next = translateText(store[attr], current);
        if (el.getAttribute(attr) !== next) el.setAttribute(attr, next);
      });
    });
  }
  var applying = false;
  function applyAll() {
    if (applying) return;
    applying = true;
    try {
      var meta = LANGS[langIndex(current)];
      document.documentElement.lang = current;
      document.documentElement.dir = meta.dir;
      document.title = translateText("الأذكار والمصحف", current);
      applyTo(document.body);
      var sel = document.getElementById("langSelect");
      if (sel && sel.value !== current) sel.value = current;
    } finally { applying = false; }
  }
  function setLang(code) {
    if (!LANGS.some(function (l) { return l.code === code; })) return;
    current = code;
    try { localStorage.setItem(KEY, code); } catch (e) {}
    // تبديل فوري بلا إعادة تحميل وبلا لمس موضع التمرير
    applyAll();
  }
  function buildSelector() {
    var host = document.getElementById("langHost");
    if (!host || document.getElementById("langSelect")) return;
    var label = document.createElement("label");
    label.className = "reciter-label";
    label.setAttribute("data-no-i18n", "");
    var span = document.createElement("span");
    span.id = "langLabel";
    label.appendChild(span);
    var sel = document.createElement("select");
    sel.id = "langSelect";
    sel.setAttribute("aria-label", "Interface language");
    LANGS.forEach(function (l) {
      var o = document.createElement("option");
      o.value = l.code; o.textContent = l.name;
      sel.appendChild(o);
    });
    sel.value = current;
    sel.addEventListener("change", function () { setLang(sel.value); paintLabel(); });
    label.appendChild(sel);
    var note = document.createElement("p");
    note.className = "muted small";
    note.id = "langNote";
    host.appendChild(label);
    host.appendChild(note);
    paintLabel();
  }
  function paintLabel() {
    var span = document.getElementById("langLabel");
    var note = document.getElementById("langNote");
    if (span) span.textContent = "🌐 " + translateText("لغة الواجهة", current) + " ";
    if (note) note.textContent = translateText("نصوص القرآن والأذكار والأحاديث تبقى بالعربية الأصلية، والترجمة لواجهة البرنامج فقط.", current);
  }
  function init() {
    buildSelector();
    applyAll();
    paintLabel();
    // أي محتوى ديناميكي جديد يُترجم فور ظهوره، مع تجاهل تعديلاتنا نحن
    var obs = new MutationObserver(function (muts) {
      if (applying) return;
      var need = muts.some(function (m) { return m.addedNodes.length || m.type === "characterData"; });
      if (need) { applyAll(); paintLabel(); }
    });
    obs.observe(document.body, { childList: true, subtree: true, characterData: true });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();

  return {
    LANGS: LANGS,
    phrases: phrases,
    translations: T,
    get current() { return current; },
    setLang: setLang,
    translateText: translateText,
    applyAll: applyAll
  };
})();
