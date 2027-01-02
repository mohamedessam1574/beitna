set -uo pipefail
R=$PWD; O=$R/out; mkdir -p $O; export ID=com.mohamedessam.beitna
bash ci/ios-build.sh iphonesimulator /tmp/sim/Beitna.app | tail -2
/usr/libexec/PlistBuddy -c "Add :NSAppTransportSecurity dict" -c "Add :NSAppTransportSecurity:NSAllowsArbitraryLoads bool true" /tmp/sim/Beitna.app/Info.plist; codesign -f -s - /tmp/sim/Beitna.app
xcrun simctl list runtimes | grep iOS; xcrun simctl list devices available | grep -E '^--|Plus|Pro Max'
D=$(xcrun simctl list devices available | grep -E 'iPhone (16 Plus|1[67] Pro Max) \(' | tail -1 | grep -oE '[0-9A-F-]{36}'); echo "dev $D"
xcrun simctl boot $D; xcrun simctl bootstatus $D -b >/dev/null; xcrun simctl install $D /tmp/sim/Beitna.app
export SHOT="xcrun simctl io $D screenshot --type=jpeg $O/@.jpg"; export HOME1="xcrun simctl launch $D com.apple.Preferences" BACK="xcrun simctl launch $D $ID"; node srv.mjs 8203 /tmp/game $O/log.txt & node srv.mjs 8300 /tmp/game $O/log.txt & sleep 1
one(){ local T=$1 Q=$2; shift 2; echo "== $T"; xcrun simctl launch --terminate-running-process $D $ID -url "http://localhost:8203/?local&uid=a&rig&noerr&hour=20&tag=$T$Q" "$@" >/dev/null; for i in $(seq 130); do sleep 3; grep -q "$T END" $O/log.txt && break; done; xcrun simctl io $D screenshot --type=jpeg $O/$T-end.jpg >/dev/null 2>&1; xcrun simctl terminate $D $ID; sleep 1; }
for k in $(seq 11); do one h$k. '&q=1&hunt=1&bg=1&reps=6&lim=.14'; [ $((k%2)) = 0 ] && { xcrun simctl shutdown $D; sleep 1; xcrun simctl boot $D; xcrun simctl bootstatus $D -b >/dev/null; }; [ $SECONDS -gt 1750 ] && break; done
cat $O/log.txt | cut -c1-600; exit 0
