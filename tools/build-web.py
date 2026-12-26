#!/usr/bin/env python3
# مصدر الحقيقة الواحد لنسخة الويب:
#   web/src/index.template.html + web/src/css/*.css + web/src/js/*.js
# هي المصدر القابل للتحرير، و web/index.html ملف مولّد منها.
#   python3 tools/build-web.py extract   # يفك index.html الحالي إلى web/src
#   python3 tools/build-web.py build     # يولّد web/index.html من web/src
#   python3 tools/build-web.py check     # يتحقق أن التوليد مطابق للمنشور بايت ببايت
import hashlib
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
WEB = ROOT / "web"
SRC = WEB / "src"
INDEX = WEB / "index.html"
TEMPLATE = SRC / "index.template.html"
BLOCK = re.compile(r"<(style|script)(\s[^>]*)?>(.*?)</\1>", re.S)
PLACEHOLDER = "/*__RAFIQ_SRC:{path}__*/"


def slug(text, fallback):
    m = re.search(r"={2,}\s*([A-Za-z0-9_.\- ]+?)\s*(?:\(|=|$)", text[:400])
    if not m:
        m = re.search(r"/\*\s*([A-Za-z0-9_.\- ]{3,40})", text[:400])
    if m:
        s = re.sub(r"[^A-Za-z0-9]+", "-", m.group(1).strip().lower()).strip("-")
        if len(s) >= 3:
            return s[:48]
    return fallback


def extract():
    html = INDEX.read_text(encoding="utf-8")
    (SRC / "css").mkdir(parents=True, exist_ok=True)
    (SRC / "js").mkdir(parents=True, exist_ok=True)
    counters = {"style": 0, "script": 0}
    used = set()

    def repl(m):
        kind, attrs, body = m.group(1), m.group(2) or "", m.group(3)
        if kind == "script" and "src=" in attrs:
            return m.group(0)
        counters[kind] += 1
        ext = "css" if kind == "style" else "js"
        base = slug(body, f"section-{counters[kind]:02d}")
        name = f"{counters[kind]:02d}-{base}.{ext}"
        while name in used:
            name = f"{counters[kind]:02d}-{base}-{len(used)}.{ext}"
        used.add(name)
        (SRC / ext / name).write_text(body, encoding="utf-8")
        return f"<{kind}{attrs}>{PLACEHOLDER.format(path=ext + '/' + name)}</{kind}>"

    template = BLOCK.sub(repl, html)
    TEMPLATE.write_text(template, encoding="utf-8")
    print(f"extracted css={counters['style']} js={counters['script']} -> {SRC}")


def build_text():
    template = TEMPLATE.read_text(encoding="utf-8")

    def repl(m):
        return (SRC / m.group(1)).read_text(encoding="utf-8")

    return re.sub(r"/\*__RAFIQ_SRC:([^*]+)__\*/", repl, template)


def main():
    cmd = sys.argv[1] if len(sys.argv) > 1 else "check"
    if cmd == "extract":
        extract()
    elif cmd == "build":
        INDEX.write_text(build_text(), encoding="utf-8")
        print(f"built {INDEX} ({INDEX.stat().st_size} bytes)")
    elif cmd == "check":
        built = build_text().encode("utf-8")
        current = INDEX.read_bytes()
        same = hashlib.sha256(built).hexdigest() == hashlib.sha256(current).hexdigest()
        print("ROUNDTRIP_IDENTICAL" if same else "ROUNDTRIP_DIFFERS")
        if not same:
            print(f"built={len(built)} current={len(current)}")
            sys.exit(1)
    else:
        sys.exit("usage: build-web.py extract|build|check")


if __name__ == "__main__":
    main()
