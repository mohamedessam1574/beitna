set -uo pipefail
R=$PWD; O=$R/out; mkdir -p $O /tmp/www; cp -R games/old games/new /tmp/www/; cp snd.html /tmp/www/; ID=com.mohamedessam.beitna
node srv2.mjs 8300 /tmp/www $O/log.jsonl & 
bash ci/android-build.sh /tmp/debug.apk "" debug
sed -n '/^adb start-server/,/^adb install/p' ci/android-test.sh > /tmp/boot.sh
cat > /tmp/b.sh <<X
APK=/tmp/debug.apk; O=$O; C=$R/ci; ID=$ID; export PATH=\$PATH:\$ANDROID_HOME/emulator:\$ANDROID_HOME/platform-tools:\$ANDROID_HOME/cmdline-tools/latest/bin
X
. /tmp/b.sh; . /tmp/boot.sh
adb reverse tcp:8300 tcp:8300; adb shell pm list packages | grep -i chrom
m(){ echo "$(date -u +%T.%3N) [$1] $2" | tee -a $O/marks.txt; }
tap(){ adb shell input tap 270 600; }
for V in old new; do m $V start; adb shell am force-stop $ID; adb shell "am start -n $ID/.MainActivity --es url 'http://localhost:8300/snd.html?v=$V&tag=and'" >/dev/null; sleep 12; tap; sleep 4
 for S in 5 45; do m $V "home $S"; adb shell input keyevent HOME; sleep $S; m $V back; adb shell am start -n $ID/.MainActivity >/dev/null; sleep 6; m $V touch; tap; sleep 3; done
 m $V screenoff; adb shell input keyevent 26; sleep 8; adb shell input keyevent 26; sleep 1; adb shell wm dismiss-keyguard; m $V screenon; sleep 6; tap; sleep 3
 m $V dialer; adb shell am start -a android.intent.action.DIAL -d tel:123 >/dev/null; sleep 5; adb shell input keyevent BACK; adb shell am start -n $ID/.MainActivity >/dev/null; m $V back; sleep 6
 adb exec-out screencap -p > $O/and-$V.png
done; adb logcat -d -s BEITNA:I AndroidRuntime:E | tail -20; exit 0
