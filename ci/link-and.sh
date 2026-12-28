set -uo pipefail
APK=$1; O=$(realpath $2); C=$(dirname $(realpath $0)); ID=com.mohamedessam.beitna; export PATH=$PATH:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$ANDROID_HOME/cmdline-tools/latest/bin
adb start-server >/dev/null 2>&1
echo 'KERNEL=="kvm", GROUP="kvm", MODE="0666", OPTIONS+="static_node=kvm"' | sudo tee /etc/udev/rules.d/99-kvm.rules >/dev/null; sudo udevadm control --reload-rules; sudo udevadm trigger --name-match=kvm; sleep 1
I="system-images;android-34;google_apis;x86_64"; sdkmanager --install emulator "$I" </dev/null 2>&1 | grep -v '%' | tail -5
export ANDROID_AVD_HOME=/tmp/avd; mkdir -p $ANDROID_AVD_HOME; echo no | avdmanager create avd -n t -k "$I" -d pixel_6 -f 2>&1 | tail -3
printf 'hw.audioInput=yes
hw.ramSize=4096
disk.dataPartition.size=6G
' >> $ANDROID_AVD_HOME/t.avd/config.ini
(emulator -avd t -no-window -no-audio -no-boot-anim -no-snapshot -gpu swiftshader_indirect -memory 4096 -cores 3 >/tmp/emu.log 2>&1 &)
timeout 120 adb wait-for-device; for i in $(seq 100); do [ "$(adb shell getprop sys.boot_completed 2>/dev/null | tr -d '\r')" = 1 ] && break; sleep 3; done; sleep 8; tail -3 /tmp/emu.log; adb devices
# شهادة تجربة مؤقتة على المحاكي بس
keytool -genkeypair -keystore /tmp/d.jks -storepass android -alias d -dname CN=d -keyalg RSA -validity 30 2>/dev/null
BT=$(ls -d $ANDROID_HOME/build-tools/[0-9]* | grep -v rc | sort -V | tail -1); $BT/zipalign -f -p 4 $APK /tmp/d.apk; $BT/apksigner sign --ks /tmp/d.jks --ks-pass pass:android /tmp/d.apk
adb shell settings put secure immersive_mode_confirmations confirmed; adb shell wm size 540x1200; adb shell wm density 210
adb install -r /tmp/d.apk; adb shell dumpsys package com.google.android.webview | grep -m1 versionName
shot(){ adb exec-out screencap -p > /tmp/s.png; convert /tmp/s.png -resize 50% -quality 80 $O/and-$1.jpg 2>/dev/null || cp /tmp/s.png $O/and-$1.png; }
log(){ adb logcat -d -s BEITNA:I AndroidRuntime:E | tail -30; adb logcat -b all -d | grep -iE 'am_kill|am_proc_died|am_anr|am_crash|lowmemorykiller|Fatal signal|has died|am_low_memory' | grep -iE 'beitna|webview|chrom|lowmem|sandboxed' | tail -12 | cut -c1-260; adb logcat -b all -c; }
awk "/^cat > \/tmp\/t1.js/{f=1;next}/^J\$/{f=0}f" $C/ios-test.sh > /tmp/t1.js
adb shell am start -W -n $ID/.MainActivity >/dev/null; sleep 12
NOGL=1 node $C/cdp.mjs $C/link.js; sleep 1; adb shell dumpsys activity activities | grep -m1 -iE 'topResumedActivity|mResumedActivity'
adb shell input tap 270 600; sleep 8; shot link; echo "== after tap"; adb shell dumpsys activity activities | grep -m2 -iE 'topResumedActivity|mResumedActivity'; adb logcat -b events -d | grep -iE 'wm_create_activity|START' | grep -i insta | tail -3 | cut -c1-250; adb logcat -d | grep -E 'START u0.*instagram' | tail -3 | cut -c1-300
adb shell input keyevent KEYCODE_BACK; sleep 3; adb shell dumpsys activity activities | grep -m1 -iE 'topResumedActivity|mResumedActivity'
exit 0
