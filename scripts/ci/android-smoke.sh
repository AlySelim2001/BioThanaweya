#!/usr/bin/env bash
set -euo pipefail

ART=artifacts
mkdir -p "$ART"
APK="android/app/build/outputs/apk/debug/app-debug.apk"

echo "== Waiting for device =="
adb wait-for-device
adb shell 'while [ -z "$(getprop sys.boot_completed)" ]; do sleep 1; done'

echo "== Resolving applicationId =="
PKG=$(grep -oE 'applicationId[[:space:]]*=[[:space:]]*"[^"]+"' android/app/build.gradle.kts | head -1 | sed -E 's/.*"([^"]+)"/\1/')
if [ -z "$PKG" ]; then echo "FATAL: cannot resolve applicationId"; exit 1; fi
echo "PKG=$PKG"

echo "== Installing APK =="
adb install -r -g "$APK"

echo "== Disabling animations =="
adb shell settings put global window_animation_scale 0 || true
adb shell settings put global transition_animation_scale 0 || true
adb shell settings put global animator_duration_scale 0 || true

echo "== Clearing logcat =="
adb logcat -c

echo "== Launching app =="
adb shell monkey -p "$PKG" -c android.intent.category.LAUNCHER 1
sleep 12

echo "== Asserting process is alive =="
PID=$(adb shell pidof "$PKG" | tr -d '\r' || true)
if [ -z "$PID" ]; then
  echo "FATAL: app process not running (crash on launch)"
  adb logcat -d > "$ART/logcat.txt"
  exit 1
fi
echo "OK: pid=$PID"

echo "== Capturing screenshot =="
adb exec-out screencap -p > "$ART/launch.png"

echo "== Dumping logcat =="
adb logcat -d > "$ART/logcat.txt"

echo "== Asserting no fatal crash in logcat =="
if grep -qE "FATAL EXCEPTION|ANR in $PKG" "$ART/logcat.txt"; then
  echo "FATAL: crash or ANR detected"
  grep -E "FATAL EXCEPTION|ANR in" "$ART/logcat.txt" | head -20
  exit 1
fi

echo "??? ANDROID SMOKE PASSED"
