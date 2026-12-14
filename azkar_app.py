# -*- coding: utf-8 -*-
"""
برنامج أذكار بواجهة رسومية باستخدام Tkinter
التشغيل: python azkar_app.py
"""

import tkinter as tk
from tkinter import messagebox

# اختياري: لتحسين عرض العربية في بعض الأنظمة
# pip install arabic-reshaper python-bidi
try:
    import arabic_reshaper
    from bidi.algorithm import get_display

    def ar(text):
        return get_display(arabic_reshaper.reshape(text))
except ImportError:
    def ar(text):
        return text


AZKAR = [
    ("سبحان الله", 33),
    ("الحمد لله", 33),
    ("الله أكبر", 33),
    ("لا إله إلا الله وحده لا شريك له، له الملك وله الحمد وهو على كل شيء قدير", 10),
    ("أستغفر الله العظيم وأتوب إليه", 100),
    ("اللهم صلِّ وسلم على نبينا محمد", 10),
    ("سبحان الله وبحمده", 100),
    ("لا حول ولا قوة إلا بالله", 10),
]


class AzkarApp:
    def __init__(self, root):
        self.root = root
        self.root.title("برنامج الأذكار")
        self.root.geometry("520x420")
        self.root.resizable(False, False)
        self.root.configure(bg="#f7f3ea")

        self.index = 0
        self.count = 0

        self.title_label = tk.Label(
            root, text=ar("الأذكار"), font=("Arial", 22, "bold"),
            bg="#f7f3ea", fg="#14532d",
        )
        self.title_label.pack(pady=(20, 10))

        self.zikr_label = tk.Label(
            root, text="", font=("Arial", 20, "bold"),
            bg="#ffffff", fg="#111827",
            wraplength=460, justify="center",
            relief="groove", padx=20, pady=30,
        )
        self.zikr_label.pack(fill="x", padx=25, pady=10)

        self.counter_label = tk.Label(
            root, text="", font=("Arial", 16),
            bg="#f7f3ea", fg="#374151",
        )
        self.counter_label.pack(pady=5)

        self.count_button = tk.Button(
            root, text=ar("سبّح"), font=("Arial", 18, "bold"),
            bg="#15803d", fg="white", activebackground="#166534",
            width=18, height=2, command=self.increment,
        )
        self.count_button.pack(pady=12)

        buttons = tk.Frame(root, bg="#f7f3ea")
        buttons.pack(pady=5)

        tk.Button(
            buttons, text=ar("السابق"), font=("Arial", 12),
            width=12, command=self.previous,
        ).grid(row=0, column=0, padx=6)

        tk.Button(
            buttons, text=ar("تصفير"), font=("Arial", 12),
            width=12, command=self.reset,
        ).grid(row=0, column=1, padx=6)

        tk.Button(
            buttons, text=ar("التالي"), font=("Arial", 12),
            width=12, command=self.next_zikr,
        ).grid(row=0, column=2, padx=6)

        # مسافة لعدّ التسبيح
        root.bind("<space>", lambda event: self.increment())

        self.update_ui()

    def update_ui(self):
        zikr, target = AZKAR[self.index]
        self.zikr_label.config(text=ar(zikr))
        self.counter_label.config(
            text=ar(f"العدد: {self.count} / {target}   |   الذكر {self.index + 1} من {len(AZKAR)}")
        )

    def increment(self):
        zikr, target = AZKAR[self.index]
        if self.count < target:
            self.count += 1
            self.update_ui()
            if self.count == target:
                messagebox.showinfo("أحسنت", ar("أتممت هذا الذكر، تقبل الله منك"))
                self.next_zikr()

    def next_zikr(self):
        self.index = (self.index + 1) % len(AZKAR)
        self.count = 0
        self.update_ui()

    def previous(self):
        self.index = (self.index - 1) % len(AZKAR)
        self.count = 0
        self.update_ui()

    def reset(self):
        self.count = 0
        self.update_ui()


if __name__ == "__main__":
    root = tk.Tk()
    app = AzkarApp(root)
    root.mainloop()
