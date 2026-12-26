#!/usr/bin/env bash
# بناء APK «رفيق المؤمن» — سكربت محمول: كل المسارات نسبية لمكان السكربت،
# والبيئة تُضبط بمتغيرات اختيارية (انظر android-app/README.md):
#   ANDROID_SDK_ROOT / JAVA_HOME / KEYSTORE / OUTPUT_APK
#   BUILD_TOOLS_VERSION (افتراضي 35.0.0) / ANDROID_PLATFORM (افتراضي android-35)
# الاستعمال: ./build-apk.sh [مسار-APK-الناتج]
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
cd "$SCRIPT_DIR"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
WEB_DIR="$PROJECT_DIR/web"
APP="$SCRIPT_DIR/app/src/main"
OUT="$SCRIPT_DIR/build"

# --- Java: JAVA_HOME إن ضُبط، وإلا java من PATH، وإلا أدوات محلية قديمة ---
# (المسار الأخير احتياط موثق لبيئة التطوير الأصلية فقط، لا اعتماد عليه.)
LEGACY_TOOLS="${ANDROID_TOOLS:-$HOME/workspace/tools/android}"
if [ -z "${JAVA_HOME:-}" ]; then
  if command -v javac >/dev/null 2>&1; then
    JAVA_HOME="$(dirname "$(dirname "$(command -v javac)")")"
  elif [ -d "$LEGACY_TOOLS/jdk-17.0.21.1+2" ]; then
    JAVA_HOME="$LEGACY_TOOLS/jdk-17.0.21.1+2"
  else
    echo "خطأ: لم أجد JDK. ثبّت JDK 17 أو اضبط JAVA_HOME." >&2
    exit 1
  fi
fi
export JAVA_HOME
export PATH="$JAVA_HOME/bin:$PATH"

# --- Android SDK: ANDROID_SDK_ROOT إن ضُبط، وإلا أماكن شائعة، وإلا الاحتياط الموثق ---
SDK="${ANDROID_SDK_ROOT:-}"
if [ -z "$SDK" ]; then
  for candidate in "$HOME/Android/Sdk" "/opt/android-sdk" "$LEGACY_TOOLS/sdk"; do
    if [ -d "$candidate/build-tools" ]; then SDK="$candidate"; break; fi
  done
fi
if [ -z "$SDK" ] || [ ! -d "$SDK" ]; then
  echo "خطأ: لم أجد Android SDK. ثبّته أو اضبط ANDROID_SDK_ROOT." >&2
  exit 1
fi
BT="$SDK/build-tools/${BUILD_TOOLS_VERSION:-35.0.0}"
ANDROID_JAR="$SDK/platforms/${ANDROID_PLATFORM:-android-35}/android.jar"
for tool in "$BT/aapt2" "$BT/d8" "$BT/zipalign" "$BT/apksigner" "$ANDROID_JAR"; do
  if [ ! -e "$tool" ]; then
    echo "خطأ: مفقود $tool — راجع نسخة build-tools/المنصة في SDK." >&2
    exit 1
  fi
done

# --- رقم الإصدار من المانيفست كما هو (لا يُكتب هنا يدويًا) ---
VERSION_NAME="$(sed -n 's/.*android:versionName="\([^"]*\)".*/\1/p' "$APP/AndroidManifest.xml" | head -n 1)"
VERSION_CODE="$(sed -n 's/.*android:versionCode="\([^"]*\)".*/\1/p' "$APP/AndroidManifest.xml" | head -n 1)"
echo "بناء رفيق المؤمن ${VERSION_NAME:-?} (versionCode ${VERSION_CODE:-?})"

# --- مسار الإخراج: أول وسيط، وإلا OUTPUT_APK، وإلا بجانب السكربت ---
OUTPUT_APK="${1:-${OUTPUT_APK:-$SCRIPT_DIR/rafiq-al-mumin.apk}}"
case "$OUTPUT_APK" in
  /*) ;;
  *) OUTPUT_APK="$PWD/$OUTPUT_APK" ;;
esac

rm -rf "$OUT"
mkdir -p "$OUT/gen" "$OUT/classes" "$OUT/dex"

# --- نسخ الويب إلى الأصول وحذف ما لا يحتاجه APK ---
# الكود المشحون مدمج في index.html، فلا css/ ولا js/ داخل APK
# (سواء وُجد native-bridge.js في المصدر أم حُذف، لا يعتمد البناء عليه).
rm -rf "$APP/assets/web"
mkdir -p "$APP/assets"
cp -r "$WEB_DIR" "$APP/assets/web"
rm -f "$APP/assets/web/README.md" "$APP/assets/web/_headers"
rm -rf "$APP/assets/web/css" "$APP/assets/web/images" \
       "$APP/assets/web/data/parts" "$APP/assets/web/js" "$APP/assets/web/src"

# --- أيقونات الإطلاق إن غابت (تُولّد من أيقونة الويب) ---
if [ ! -f "$APP/res/mipmap-xxxhdpi/ic_launcher.png" ]; then
  python3 - "$WEB_DIR/icons/icon-1024.png" "$APP/res" <<'PY'
from PIL import Image
import os, sys
im = Image.open(sys.argv[1]).convert('RGB')
base = sys.argv[2]
for name, size in [('mdpi',48),('hdpi',72),('xhdpi',96),('xxhdpi',144),('xxxhdpi',192)]:
    d = os.path.join(base, 'mipmap-' + name); os.makedirs(d, exist_ok=True)
    im.resize((size,size), Image.LANCZOS).save(os.path.join(d,'ic_launcher.png'))
    im.resize((size,size), Image.LANCZOS).save(os.path.join(d,'ic_launcher_round.png'))
for name, size in [('mdpi',108),('hdpi',162),('xhdpi',216),('xxhdpi',324),('xxxhdpi',432)]:
    d = os.path.join(base, 'mipmap-' + name); os.makedirs(d, exist_ok=True)
    fg = Image.new('RGBA',(size,size),(0,0,0,0)); inner = int(size*0.72)
    fg.paste(im.resize((inner,inner), Image.LANCZOS), ((size-inner)//2,(size-inner)//2))
    fg.save(os.path.join(d,'ic_launcher_foreground.png'))
os.makedirs(os.path.join(base,'drawable'), exist_ok=True)
im.resize((512,512), Image.LANCZOS).save(os.path.join(base,'drawable','splash_icon.png'))
PY
fi

# --- تجميع الموارد والكود ---
"$BT/aapt2" compile --dir "$APP/res" -o "$OUT/res.zip"
"$BT/aapt2" link -o "$OUT/unsigned.apk" -I "$ANDROID_JAR" \
  --manifest "$APP/AndroidManifest.xml" \
  --java "$OUT/gen" -A "$APP/assets" "$OUT/res.zip"

find "$APP/java" "$OUT/gen" -name '*.java' > "$OUT/sources.txt"
"$JAVA_HOME/bin/javac" -encoding UTF-8 -source 8 -target 8 \
  -bootclasspath "$ANDROID_JAR" -d "$OUT/classes" @"$OUT/sources.txt"
# shellcheck disable=SC2046
"$BT/d8" --lib "$ANDROID_JAR" --min-api 24 --output "$OUT/dex" \
  $(find "$OUT/classes" -name '*.class')

(cd "$OUT/dex" && zip -q ../unsigned.apk classes.dex)
"$BT/zipalign" -f 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"

# --- التوقيع: مفتاح تطوير محلي بجانب السكربت افتراضيًا، لا يُرفع أبدًا ---
KEYSTORE="${KEYSTORE:-$SCRIPT_DIR/keystore/dev.keystore}"
KEYSTORE_DIR="$(dirname "$KEYSTORE")"
mkdir -p "$KEYSTORE_DIR"
if [ ! -f "$KEYSTORE" ]; then
  PASS="$(head -c 24 /dev/urandom | base64 | tr -d '/+=' | head -c 24)"
  printf '%s' "$PASS" > "$KEYSTORE_DIR/dev.pass"
  chmod 600 "$KEYSTORE_DIR/dev.pass"
  "$JAVA_HOME/bin/keytool" -genkeypair -keystore "$KEYSTORE" -alias rafiq-dev \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$PASS" -keypass "$PASS" \
    -dname "CN=Rafiq Al-Mumin Dev, O=Rafiq, C=EG" >/dev/null
fi
PASS="$(cat "$KEYSTORE_DIR/dev.pass")"
mkdir -p "$(dirname "$OUTPUT_APK")"
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-key-alias rafiq-dev \
  --ks-pass "pass:$PASS" --key-pass "pass:$PASS" \
  --out "$OUTPUT_APK" "$OUT/aligned.apk"
"$BT/apksigner" verify --verbose "$OUTPUT_APK"
ls -lh "$OUTPUT_APK"
