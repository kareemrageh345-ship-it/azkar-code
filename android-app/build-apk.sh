#!/usr/bin/env bash
# بناء APK «رفيق المؤمن» دون Gradle: aapt2 + javac + d8 + zipalign + apksigner
# يتطلب: JDK 17 وAndroid SDK (platform 34 + build-tools 34) في ~/workspace/tools/android
set -euo pipefail
cd "$(dirname "$0")"

TOOLS="${ANDROID_TOOLS:-$HOME/workspace/tools/android}"
export JAVA_HOME="${JAVA_HOME:-$TOOLS/jdk-17.0.21.1+2}"
export PATH="$JAVA_HOME/bin:$PATH"
SDK="${ANDROID_SDK_ROOT:-$TOOLS/sdk}"
BT="$SDK/build-tools/34.0.0"
ANDROID_JAR="$SDK/platforms/android-34/android.jar"
APP=app/src/main
OUT=build
rm -rf "$OUT"
mkdir -p "$OUT/gen" "$OUT/classes" "$OUT/dex"

# 1) مزامنة أحدث نسخة ويب داخل الأصول (نفس نسخة GitHub الأخيرة)
rm -rf "$APP/assets/web"
cp -r ../web "$APP/assets/web"
rm -f "$APP/assets/web/README.md" "$APP/assets/web/_headers"

# توليد أيقونات المشغّل من الأيقونة المعتمدة إن غابت (صور ثنائية لا تُرفع)
if [ ! -f "$APP/res/mipmap-xxxhdpi/ic_launcher.png" ]; then
  python3 - <<'PY'
from PIL import Image
import os
im = Image.open('../web/icons/icon-1024.png').convert('RGB')
base = 'app/src/main/res'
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

# 2) الموارد وR.java
"$BT/aapt2" compile --dir "$APP/res" -o "$OUT/res.zip"
"$BT/aapt2" link -o "$OUT/unsigned.apk" -I "$ANDROID_JAR" \
  --manifest "$APP/AndroidManifest.xml" \
  --java "$OUT/gen" -A "$APP/assets" "$OUT/res.zip"

# 3) ترجمة Java ثم تحويلها Dex
find "$APP/java" "$OUT/gen" -name '*.java' > "$OUT/sources.txt"
"$JAVA_HOME/bin/javac" -encoding UTF-8 -source 8 -target 8 \
  -bootclasspath "$ANDROID_JAR" -d "$OUT/classes" @"$OUT/sources.txt"
"$BT/d8" --lib "$ANDROID_JAR" --min-api 24 --output "$OUT/dex" \
  $(find "$OUT/classes" -name '*.class')

# 4) إدخال Dex، محاذاة، توقيع بمفتاح تطوير محلي (لا يُرفع أبدًا)
cd "$OUT/dex" && zip -q ../unsigned.apk classes.dex && cd ../..
"$BT/zipalign" -f 4 "$OUT/unsigned.apk" "$OUT/aligned.apk"

KEYSTORE="${KEYSTORE:-$HOME/workspace/projects/azkar-app/android-app/keystore/dev.keystore}"
mkdir -p "$(dirname "$KEYSTORE")"
if [ ! -f "$KEYSTORE" ]; then
  PASS="$(head -c 24 /dev/urandom | base64 | tr -d '/+=' | head -c 24)"
  printf '%s' "$PASS" > "$(dirname "$KEYSTORE")/dev.pass"
  chmod 600 "$(dirname "$KEYSTORE")/dev.pass"
  "$JAVA_HOME/bin/keytool" -genkeypair -keystore "$KEYSTORE" -alias rafiq-dev \
    -keyalg RSA -keysize 2048 -validity 10000 \
    -storepass "$PASS" -keypass "$PASS" \
    -dname "CN=Rafiq Al-Mumin Dev, O=Rafiq, C=EG" >/dev/null
fi
PASS="$(cat "$(dirname "$KEYSTORE")/dev.pass")"
mkdir -p "$HOME/workspace/your_files"
"$BT/apksigner" sign --ks "$KEYSTORE" --ks-key-alias rafiq-dev \
  --ks-pass "pass:$PASS" --key-pass "pass:$PASS" \
  --out "$HOME/workspace/your_files/rafiq-al-mumin.apk" "$OUT/aligned.apk"
"$BT/apksigner" verify --verbose "$HOME/workspace/your_files/rafiq-al-mumin.apk"
ls -lh "$HOME/workspace/your_files/rafiq-al-mumin.apk"
