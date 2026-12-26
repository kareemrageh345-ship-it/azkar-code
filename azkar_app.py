# -*- coding: utf-8 -*-
"""
رفيق المؤمن — نسخة سطح المكتب البسيطة (مسبحة فقط)
التشغيل: python3 azkar_app.py

بصدق: هذه ليست البرنامج الكامل؛ لا مصحف ولا مواقيت ولا أذان هنا.
فيها 37 ذكرًا في 5 تصنيفات، بنصوصها ومصادرها كما هي في بيانات
المسبحة داخل المشروع (web/js/08-بيانات-المسبحة-أذكار.js)،
وعدّاد لكل ذكر لا يتصفر عند التنقل، وتقدم يُحفظ على الجهاز
في ملف azkar_progress.json بجانب البرنامج (وإن تعذّر، في مجلد
المستخدم الرئيسي) فيبقى بعد الإغلاق.
"""

import json
import os

try:
    import tkinter as tk
    from tkinter import messagebox
except ImportError:  # بيئة بلا واجهة رسومية: المنطق وحده يعمل ويُختبر
    tk = None
    messagebox = None

try:
    import arabic_reshaper
    from bidi.algorithm import get_display

    def ar(text):
        return get_display(arabic_reshaper.reshape(text))
except ImportError:
    def ar(text):
        return text

# الأذكار مصنفة: كل تصنيف عنوان وقائمة، وكل ذكر نص وهدف ومصدر.
# النصوص منقولة حرفيًا من بيانات المسبحة في المشروع، لا مكتوبة من الذاكرة.
CATEGORIES = [
    {"title": 'التسبيح والتحميد والتهليل والتكبير', "items": [
        {"id": 'subhanallah', "text": 'سُبْحَانَ اللَّهِ', "target": 33, "source": 'من الباقيات الصالحات؛ رواه مسلم'},
        {"id": 'alhamdulillah', "text": 'الْحَمْدُ لِلَّهِ', "target": 33, "source": 'من الباقيات الصالحات؛ رواه مسلم'},
        {"id": 'allahu-akbar', "text": 'اللَّهُ أَكْبَرُ', "target": 33, "source": 'من الباقيات الصالحات؛ رواه مسلم'},
        {"id": 'la-ilaha-illallah', "text": 'لَا إِلَهَ إِلَّا اللَّهُ', "target": 100, "source": 'أفضل الذكر؛ رواه الترمذي وابن ماجه'},
        {"id": 'subhanallah-wa-bihamdih', "text": 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ', "target": 100, "source": 'رواه مسلم — حصن المسلم'},
        {"id": 'subhanallah-al-azim', "text": 'سُبْحَانَ اللَّهِ الْعَظِيمِ', "target": 100, "source": 'كلمتان خفيفتان على اللسان ثقيلتان في الميزان؛ متفق عليه'},
        {"id": 'two-words', "text": 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ، سُبْحَانَ اللَّهِ الْعَظِيمِ', "target": 100, "source": 'متفق عليه'},
        {"id": 'subhanallah-alhamdulillah', "text": 'سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ', "target": 100, "source": 'تملآن ما بين السماوات والأرض؛ رواه مسلم'},
        {"id": 'baqiyat', "text": 'سُبْحَانَ اللَّهِ، وَالْحَمْدُ لِلَّهِ، وَلَا إِلَهَ إِلَّا اللَّهُ، وَاللَّهُ أَكْبَرُ', "target": 100, "source": 'أحب الكلام إلى الله؛ رواه مسلم'},
        {"id": 'tahlil-complete', "text": 'لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ، وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ', "target": 100, "source": 'متفق عليه — حصن المسلم'},
        {"id": 'subhanallah-count', "text": 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ: عَدَدَ خَلْقِهِ، وَرِضَا نَفْسِهِ، وَزِنَةَ عَرْشِهِ، وَمِدَادَ كَلِمَاتِهِ', "target": 3, "source": 'رواه مسلم — حصن المسلم'},
        {"id": 'raditu', "text": 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا', "target": 3, "source": 'رواه أبو داود — حصن المسلم'},
    ]},
    {"title": 'الاستغفار والتوبة', "items": [
        {"id": 'astaghfirullah', "text": 'أَسْتَغْفِرُ اللَّهَ', "target": 100, "source": 'كان النبي ﷺ يستغفر في اليوم أكثر من سبعين مرة؛ رواه البخاري'},
        {"id": 'astaghfirullah-wa-atub', "text": 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ', "target": 100, "source": 'متفق عليه — حصن المسلم'},
        {"id": 'astaghfirullah-al-azim', "text": 'أَسْتَغْفِرُ اللَّهَ الْعَظِيمَ الَّذِي لَا إِلَهَ إِلَّا هُوَ، الْحَيَّ الْقَيُّومَ، وَأَتُوبُ إِلَيْهِ', "target": 100, "source": 'رواه أبو داود والترمذي'},
        {"id": 'rabbi-ighfir-li', "text": 'رَبِّ اغْفِرْ لِي وَتُبْ عَلَيَّ، إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيمُ', "target": 100, "source": 'رواه أبو داود والترمذي وابن ماجه'},
        {"id": 'sayyid-istighfar', "text": 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي، فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ', "target": 1, "source": 'سيد الاستغفار — رواه البخاري، حصن المسلم'},
        {"id": 'ghufranak', "text": 'غُفْرَانَكَ', "target": 100, "source": 'كان النبي ﷺ يقولها عند الخروج من الخلاء؛ رواه أبو داود والترمذي'},
        {"id": 'allahumma-ighfir-li', "text": 'اللَّهُمَّ اغْفِرْ لِي وَارْحَمْنِي وَاهْدِنِي وَعَافِنِي وَارْزُقْنِي', "target": 100, "source": 'رواه مسلم'},
    ]},
    {"title": 'الحوقلة والحسبلة والتوكل', "items": [
        {"id": 'hawqala', "text": 'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', "target": 100, "source": 'كنز من كنوز الجنة؛ متفق عليه'},
        {"id": 'hasbunallah', "text": 'حَسْبُنَا اللَّهُ وَنِعْمَ الْوَكِيلُ', "target": 100, "source": 'آل عمران 173؛ وقالها النبي ﷺ وأصحابه، رواه البخاري'},
        {"id": 'hasbiyallah', "text": 'حَسْبِيَ اللَّهُ لَا إِلَهَ إِلَّا هُوَ، عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ', "target": 7, "source": 'حصن المسلم'},
        {"id": 'tawakkaltu', "text": 'بِسْمِ اللَّهِ، تَوَكَّلْتُ عَلَى اللَّهِ، وَلَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللَّهِ', "target": 100, "source": 'رواه أبو داود والترمذي — حصن المسلم'},
        {"id": 'mashaallah', "text": 'مَا شَاءَ اللَّهُ، لَا قُوَّةَ إِلَّا بِاللَّهِ', "target": 100, "source": 'الكهف 39'},
        {"id": 'innalillah', "text": 'إِنَّا لِلَّهِ وَإِنَّا إِلَيْهِ رَاجِعُونَ', "target": 100, "source": 'البقرة 156؛ وفي المصيبة رواه مسلم'},
    ]},
    {"title": 'الصلاة على النبي ﷺ', "items": [
        {"id": 'salat-salam', "text": 'اللَّهُمَّ صَلِّ وَسَلِّمْ عَلَى نَبِيِّنَا مُحَمَّدٍ', "target": 100, "source": 'حصن المسلم'},
        {"id": 'salat-barakat', "text": 'اللَّهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَى نَبِيِّنَا مُحَمَّدٍ', "target": 100, "source": 'صيغة ثابتة المعنى في الصلاة والسلام والبركة عليه ﷺ'},
        {"id": 'salat-ibrahimiyya', "text": 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ. اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ', "target": 10, "source": 'متفق عليه'},
    ]},
    {"title": 'أدعية وأذكار جامعة', "items": [
        {"id": 'bismillah', "text": 'بِسْمِ اللَّهِ', "target": 100, "source": 'التسمية ثابتة في مواضع كثيرة من السنة'},
        {"id": 'hamd-rabb', "text": 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ', "target": 100, "source": 'الفاتحة 2'},
        {"id": 'yunus', "text": 'لَا إِلَهَ إِلَّا أَنْتَ سُبْحَانَكَ، إِنِّي كُنْتُ مِنَ الظَّالِمِينَ', "target": 100, "source": 'دعوة ذي النون؛ رواه الترمذي'},
        {"id": 'ya-dhal-jalal', "text": 'يَا ذَا الْجَلَالِ وَالْإِكْرَامِ', "target": 100, "source": 'ألظّوا بها؛ رواه الترمذي'},
        {"id": 'ya-hayy', "text": 'يَا حَيُّ يَا قَيُّومُ، بِرَحْمَتِكَ أَسْتَغِيثُ، أَصْلِحْ لِي شَأْنِي كُلَّهُ، وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ', "target": 100, "source": 'رواه الحاكم وصححه ووافقه الذهبي — حصن المسلم'},
        {"id": 'ya-muqallib', "text": 'يَا مُقَلِّبَ الْقُلُوبِ، ثَبِّتْ قَلْبِي عَلَى دِينِكَ', "target": 100, "source": 'رواه الترمذي'},
        {"id": 'kaffarat-majlis', "text": 'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لَا إِلَهَ إِلَّا أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوبُ إِلَيْكَ', "target": 100, "source": 'كفارة المجلس؛ رواه أبو داود والترمذي'},
        {"id": 'allahumma-ainni', "text": 'اللَّهُمَّ أَعِنِّي عَلَى ذِكْرِكَ وَشُكْرِكَ وَحُسْنِ عِبَادَتِكَ', "target": 100, "source": 'رواه أبو داود — حصن المسلم'},
        {"id": 'afw-afiya', "text": 'اللَّهُمَّ إِنِّي أَسْأَلُكَ الْعَفْوَ وَالْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ', "target": 100, "source": 'رواه أبو داود وابن ماجه — حصن المسلم'},
    ]},
]


def progress_path():
    """مكان ملف حفظ التقدم: بجانب البرنامج، وإلا مجلد المستخدم."""
    beside = os.path.join(os.path.dirname(os.path.abspath(__file__)),
                          "azkar_progress.json")
    folder = os.path.dirname(beside)
    if os.access(folder, os.W_OK):
        return beside
    return os.path.join(os.path.expanduser("~"), "azkar_progress.json")


class AzkarProgress:
    """منطق المسبحة وحده، بلا واجهة: عدّ وحفظ وتنقل.

    كل ذكر له عدّه الخاص المحفوظ بمعرّفه، فالتنقل بين الأذكار
    والتصنيفات لا يصفّر شيئًا، والإغلاق والفتح لا يضيّعان التقدم.
    """

    def __init__(self, path=None):
        self.path = path or progress_path()
        self.counts = {}          # معرّف الذكر -> العدد الحالي
        self.category_index = 0   # التصنيف الحالي
        self.item_index = 0       # الذكر الحالي داخل تصنيفه
        self.load()

    # ---------- قراءة الحالة الحالية ----------
    def category(self):
        return CATEGORIES[self.category_index]

    def item(self):
        return self.category()["items"][self.item_index]

    def count(self):
        return self.counts.get(self.item()["id"], 0)

    def is_done(self):
        return self.count() >= self.item()["target"]

    # ---------- أفعال المستخدم ----------
    def increment(self):
        """عدّة واحدة. يرجع True إن اكتمل الهدف بهذه العدّة."""
        item = self.item()
        if self.count() >= item["target"]:
            return False
        self.counts[item["id"]] = self.count() + 1
        self.save()
        return self.count() >= item["target"]

    def next_item(self):
        """الذكر التالي، ويلف لبداية التصنيف. العدّ لا يتصفر."""
        self.item_index = (self.item_index + 1) % len(self.category()["items"])
        self.save()

    def previous_item(self):
        self.item_index = (self.item_index - 1) % len(self.category()["items"])
        self.save()

    def set_category(self, index):
        """تغيير التصنيف يبدأ من أول ذكره، وعدّ كل ذكر محفوظ كما هو."""
        if 0 <= index < len(CATEGORIES):
            self.category_index = index
            self.item_index = 0
            self.save()

    def reset_item(self):
        """تصفير الذكر الحالي وحده."""
        self.counts.pop(self.item()["id"], None)
        self.save()

    def reset_all(self):
        """تصفير كل الأذكار."""
        self.counts = {}
        self.save()

    # ---------- الحفظ على الجهاز ----------
    def save(self):
        data = {
            "counts": self.counts,
            "category_index": self.category_index,
            "item_index": self.item_index,
        }
        try:
            with open(self.path, "w", encoding="utf-8") as fh:
                json.dump(data, fh, ensure_ascii=False, indent=2)
        except OSError:
            pass  # تعذّر الحفظ لا يوقف التسبيح

    def load(self):
        try:
            with open(self.path, encoding="utf-8") as fh:
                data = json.load(fh)
        except (OSError, ValueError):
            return  # أول مرة أو ملف تالف: نبدأ من الصفر بهدوء
        if not isinstance(data, dict):
            return
        counts = data.get("counts")
        if isinstance(counts, dict):
            self.counts = {str(k): int(v) for k, v in counts.items()
                           if isinstance(v, int) and v >= 0}
        category = data.get("category_index")
        if isinstance(category, int) and 0 <= category < len(CATEGORIES):
            self.category_index = category
        item = data.get("item_index")
        if isinstance(item, int) and 0 <= item < len(self.category()["items"]):
            self.item_index = item


class AzkarApp:
    """الواجهة الرسومية: تعرض ما يقوله المنطق، ولا تحسب بنفسها."""

    def __init__(self, root):
        self.root = root
        self.progress = AzkarProgress()
        self.root.title("رفيق المؤمن — المسبحة")
        self.root.geometry("560x520")
        self.root.configure(bg="#f7f3ea")

        tk.Label(root, text=ar("المسبحة"), font=("Arial", 22, "bold"),
                 bg="#f7f3ea", fg="#14532d").pack(pady=(16, 6))

        # أزرار التصنيفات الخمسة
        cats = tk.Frame(root, bg="#f7f3ea")
        cats.pack(pady=4)
        self.category_buttons = []
        for index, category in enumerate(CATEGORIES):
            button = tk.Button(
                cats, text=ar(category["title"].split(" وال")[0]),
                font=("Arial", 11), command=lambda i=index: self.choose_category(i),
            )
            button.grid(row=0, column=index, padx=3)
            self.category_buttons.append(button)

        self.zikr_label = tk.Label(
            root, text="", font=("Arial", 19, "bold"),
            bg="#ffffff", fg="#111827", wraplength=480, justify="center",
            relief="groove", padx=20, pady=26,
        )
        self.zikr_label.pack(fill="x", padx=25, pady=10)

        self.source_label = tk.Label(root, text="", font=("Arial", 11),
                                     bg="#f7f3ea", fg="#6b7280",
                                     wraplength=480, justify="center")
        self.source_label.pack(pady=2)

        self.counter_label = tk.Label(root, text="", font=("Arial", 16),
                                      bg="#f7f3ea", fg="#374151")
        self.counter_label.pack(pady=5)

        tk.Button(root, text=ar("سبّح"), font=("Arial", 18, "bold"),
                  bg="#15803d", fg="white", activebackground="#166534",
                  width=18, height=2, command=self.increment).pack(pady=10)

        buttons = tk.Frame(root, bg="#f7f3ea")
        buttons.pack(pady=4)
        for column, (label, command) in enumerate([
                ("السابق", self.previous), ("تصفير الذكر", self.reset_item),
                ("التالي", self.next_zikr)]):
            tk.Button(buttons, text=ar(label), font=("Arial", 12),
                      width=13, command=command).grid(row=0, column=column, padx=6)

        tk.Button(root, text=ar("تصفير الكل"), font=("Arial", 11),
                  command=self.reset_all).pack(pady=8)

        root.bind("<space>", lambda event: self.increment())
        self.update_ui()

    def update_ui(self):
        progress = self.progress
        item = progress.item()
        self.zikr_label.config(text=ar(item["text"]))
        self.source_label.config(text=ar(item["source"]))
        self.counter_label.config(text=ar(
            f"{progress.category()['title']} | "
            f"الذكر {progress.item_index + 1} من {len(progress.category()['items'])} | "
            f"العدد: {progress.count()} / {item['target']}"
        ))
        for index, button in enumerate(self.category_buttons):
            active = index == progress.category_index
            button.config(bg="#15803d" if active else "#e5e7eb",
                          fg="white" if active else "#111827")

    def increment(self):
        if self.progress.increment():
            self.update_ui()
            messagebox.showinfo("أحسنت", ar("أتممت هذا الذكر، تقبل الله منك"))
            self.progress.next_item()
        self.update_ui()

    def next_zikr(self):
        self.progress.next_item()
        self.update_ui()

    def previous(self):
        self.progress.previous_item()
        self.update_ui()

    def choose_category(self, index):
        self.progress.set_category(index)
        self.update_ui()

    def reset_item(self):
        self.progress.reset_item()
        self.update_ui()

    def reset_all(self):
        if messagebox.askyesno("تصفير الكل", ar("تصفير عدّ كل الأذكار؟")):
            self.progress.reset_all()
            self.update_ui()


if __name__ == "__main__":
    if tk is None:
        raise SystemExit("Tkinter غير متاح في هذه البيئة؛ ثبّته لتشغيل الواجهة.")
    root = tk.Tk()
    app = AzkarApp(root)
    root.mainloop()
