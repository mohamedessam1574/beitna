set -uo pipefail
R=$PWD; O=$R/out; mkdir -p $O; ID=com.mohamedessam.beitna
bash ci/android-build.sh /tmp/debug.apk "" debug
sed -n '/^adb start-server/,/^adb install/p' ci/android-test.sh > /tmp/boot.sh
APK=/tmp/debug.apk; C=$R/ci; export PATH=$PATH:$ANDROID_HOME/emulator:$ANDROID_HOME/platform-tools:$ANDROID_HOME/cmdline-tools/latest/bin
. /tmp/boot.sh
export SHOT="adb exec-out screencap -p > $O/@.png"
node srv.mjs 8203 /tmp/game $O/log.txt & node srv.mjs 8300 /tmp/game $O/log.txt & sleep 1
adb reverse tcp:8203 tcp:8203; adb reverse tcp:8300 tcp:8300
one(){ local T=$1 Q=$2; echo "== $T"; adb shell am force-stop $ID; adb shell "am start -n $ID/.MainActivity --es url 'http://localhost:8203/?local\&uid=a\&rig\&noerr\&hour=20\&tag=$T$Q'" >/dev/null; for i in $(seq 110); do sleep 3; grep -q "$T END" $O/log.txt && break; done; adb exec-out screencap -p > $O/$T-end.png; }
one and '\&q=1\&bad=1'
adb shell wm size 1200x540; one andl '\&q=1\&bad=1'
adb logcat -d -s BEITNA:I AndroidRuntime:E | tail -20; cut -c1-600 $O/log.txt; exit 0
