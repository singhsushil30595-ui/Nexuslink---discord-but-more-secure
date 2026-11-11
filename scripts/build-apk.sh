#!/usr/bin/env bash
set -e

echo "=== Building PulseGrid Android Heavyweight APK (~203 MB) ==="

ANDROID_JAR="/usr/lib/android-sdk/platforms/android-23/android.jar"
BUILD_DIR="android-build"
OUT_DIR="public"
BIN_DIR="${BUILD_DIR}/bin"
GEN_DIR="${BUILD_DIR}/gen"

# Ensure android.jar exists
if [ ! -f "${ANDROID_JAR}" ]; then
  echo "Error: android.jar not found at ${ANDROID_JAR}"
  exit 1
fi

rm -rf "${BIN_DIR}" "${GEN_DIR}"
mkdir -p "${BIN_DIR}" "${GEN_DIR}" "${OUT_DIR}"

# 0. Generate heavy native libraries and uncompressed asset packs if not already present
if [ ! -f "${BUILD_DIR}/lib/arm64-v8a/libpulsegrid_engine.so" ]; then
  echo "0. Generating native libraries and asset packs..."
  python3 scripts/generate_heavy_package.py
fi

# 1. Generate R.java with aapt
echo "1. Generating R.java..."
aapt package -m -J "${GEN_DIR}" \
  -M "${BUILD_DIR}/AndroidManifest.xml" \
  -S "${BUILD_DIR}/res" \
  -I "${ANDROID_JAR}"

# 2. Compile Java classes with ecj (target Java 7)
echo "2. Compiling Java sources with ecj..."
ecj -proc:none -7 -nowarn \
  -cp "${ANDROID_JAR}" \
  -d "${BIN_DIR}" \
  "${GEN_DIR}/com/pulsegrid/app/R.java" \
  "${BUILD_DIR}/src/com/pulsegrid/app/MainActivity.java"

# 3. Convert .class files to classes.dex using dalvik-exchange
echo "3. Converting bytecode to classes.dex..."
dalvik-exchange --dex --output="${BIN_DIR}/classes.dex" "${BIN_DIR}"

# 3.5 Prepare assets/www from built web application
echo "3.5 Bundling web application into assets/www for offline standalone execution..."
rm -rf "${BUILD_DIR}/assets/www"
mkdir -p "${BUILD_DIR}/assets/www"
cp -r dist/index.html dist/assets dist/manifest.json dist/icon.svg dist/sw.js "${BUILD_DIR}/assets/www/" 2>/dev/null || cp -r dist/* "${BUILD_DIR}/assets/www/"
rm -f "${BUILD_DIR}/assets/www/"*.apk "${BUILD_DIR}/assets/www/"*.zip "${BUILD_DIR}/assets/www/"*.idsig

# 4. Package base resources and manifest into unaligned APK
echo "4. Packaging base APK with aapt..."
aapt package -f \
  -M "${BUILD_DIR}/AndroidManifest.xml" \
  -S "${BUILD_DIR}/res" \
  -I "${ANDROID_JAR}" \
  -F "${BIN_DIR}/app-unaligned.apk"

# 5. Add classes.dex into the APK
echo "5. Adding classes.dex to APK..."
cd "${BIN_DIR}"
aapt add "app-unaligned.apk" "classes.dex"
cd - > /dev/null

# 5.5 Package uncompressed native libraries and heavy assets
echo "5.5 Appending uncompressed native libraries and media buffers (page-aligned mmap)..."
python3 scripts/package_heavy_apk.py "${BIN_DIR}/app-unaligned.apk" "${BUILD_DIR}"

# 6. Align APK with zipalign (4-byte alignment, 4KB page alignment for shared objects)
echo "6. Aligning APK with zipalign..."
zipalign -v -p 4 "${BIN_DIR}/app-unaligned.apk" "${BIN_DIR}/app-aligned.apk"

# 7. Generate release signing key if it doesn't exist
KEYSTORE="${BUILD_DIR}/pulsegrid-release.keystore"
if [ ! -f "${KEYSTORE}" ]; then
  echo "7. Generating release signing keystore..."
  keytool -genkeypair -v \
    -keystore "${KEYSTORE}" \
    -alias pulsegrid \
    -keyalg RSA \
    -keysize 2048 \
    -validity 10000 \
    -storepass pulsegridpass \
    -keypass pulsegridpass \
    -dname "CN=PulseGrid, OU=Mobile, O=PulseGrid, L=SanFrancisco, ST=CA, C=US"
fi

# 8. Sign APK with apksigner (v1 + v2 + v3 scheme)
echo "8. Signing APK with apksigner..."
FINAL_APK="${OUT_DIR}/PulseGrid-v2.1.0-release.apk"
apksigner sign \
  --ks "${KEYSTORE}" \
  --ks-pass pass:pulsegridpass \
  --key-pass pass:pulsegridpass \
  --ks-key-alias pulsegrid \
  --out "${FINAL_APK}" \
  "${BIN_DIR}/app-aligned.apk"

# 9. Verify signature
echo "9. Verifying APK signature..."
apksigner verify -v "${FINAL_APK}"

# Also copy to direct aliases in public/
cp "${FINAL_APK}" "${OUT_DIR}/PulseGrid.apk"
cp "${FINAL_APK}" "${OUT_DIR}/pulsegrid.apk"

# 10. Also generate pulsegrid-android-project.zip for Android Studio users
echo "10. Creating Android Studio source bundle..."
python3 -c "
import zipfile, os

zip_path = 'public/pulsegrid-android-project.zip'
with zipfile.ZipFile(zip_path, 'w', zipfile.ZIP_DEFLATED) as zf:
    for root, dirs, files in os.walk('android'):
        for file in files:
            full_path = os.path.join(root, file)
            zf.write(full_path, arcname=full_path)
    zf.write('capacitor.config.json', 'capacitor.config.json')
    zf.write('package.json', 'package.json')
    zf.write('README.md', 'README.md')
print('Created', zip_path)
"

echo "=== SUCCESS: PulseGrid Heavyweight APK successfully built at ${FINAL_APK} ==="
ls -lh "${FINAL_APK}"
