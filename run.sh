set -uo pipefail
R=$PWD; O=$R/out; mkdir -p $O /tmp/www; cp -R games/old games/new games/vendor /tmp/www/; cp tv.html embed.html /tmp/www/
node srv2.mjs 8300 /tmp/www $O/log.jsonl & sleep 1
# كارت صوت وهمي نسجّل منه اللي طالع فعلًا من المحاكي
(brew install --quiet blackhole-2ch switchaudio-osx ffmpeg; sudo killall coreaudiod; sleep 4; SwitchAudioSource -a; SwitchAudioSource -t output -s "BlackHole 2ch"; SwitchAudioSource -c) 2>&1 | tail -15
brew install --quiet cliclick 2>&1 | tail -2
bash ci/ios-build.sh iphonesimulator /tmp/sim/Beitna.app | tail -2
/usr/libexec/PlistBuddy -c "Add :NSAppTransportSecurity dict" -c "Add :NSAppTransportSecurity:NSAllowsArbitraryLoads bool true" /tmp/sim/Beitna.app/Info.plist
rm -rf /tmp/st; SRC=Steal.swift bash ci/ios-build.sh iphonesimulator /tmp/st/Steal.app | tail -1; P=/tmp/st/Steal.app/Info.plist; mv /tmp/st/Steal.app/Beitna /tmp/st/Steal.app/Steal
/usr/libexec/PlistBuddy -c "Set :CFBundleIdentifier com.test.steal" -c "Set :CFBundleExecutable Steal" -c "Delete :UIApplicationSceneManifest" $P
xcrun simctl list runtimes | grep iOS | tail -3
D=$(xcrun simctl list devices available | grep -E 'iPhone 1[67] Pro \(' | tail -1 | grep -oE '[0-9A-F-]{36}'); ID=com.mohamedessam.beitna
xcrun simctl boot $D; xcrun simctl bootstatus $D -b >/dev/null; for a in /tmp/sim/Beitna.app /tmp/st/Steal.app; do codesign -f -s - $a; xcrun simctl install $D $a; done
open -a Simulator --args -CurrentDeviceUDID $D; sleep 8; osascript -e 'tell application "System Events" to get name of every process whose visible is true'
m(){ echo "$(date -u +%T) [$1] $2" | tee -a $O/marks.txt; }
lvl(){ perl -e 'alarm 9; exec @ARGV' ffmpeg -hide_banner -f avfoundation -i ":BlackHole 2ch" -t 2 -af bandpass=f=3000:width_type=h:w=80,volumedetect -f null - >/tmp/ff.log 2>&1; grep -E 'mean_volume' /tmp/ff.log | sed 's/.*] //' | tr '\n' ' '; }
tap(){ local W; W=$(osascript -e 'tell application "Simulator" to activate' -e 'tell application "System Events" to tell process "Simulator" to get {position, size} of window 1' 2>&1); echo "win $W" >> $O/tap.txt; set -- $(echo "$W" | tr -d ',') ; cliclick c:$(( $1 + $3 / 2 )),$(( $2 + $4 * 55 / 100 )) >> $O/tap.txt 2>&1; }
shot(){ xcrun simctl io $D screenshot --type=jpeg $O/$1.jpg >/dev/null 2>&1; }
front(){ [ $1 = app ] && xcrun simctl launch $D $ID >/dev/null || xcrun simctl launch $D com.apple.mobilesafari >/dev/null; }
ffmpeg -hide_banner -loglevel error -y -f lavfi -i testsrc=s=480x270:r=15 -f lavfi -i sine=f=3000:r=44100 -t 60 -c:v libx264 -pix_fmt yuv420p -c:a aac -movflags +faststart /tmp/www/tone.mp4; ls -la /tmp/www
one(){ # version kind extra times
 local V=$1 K=$2 TG=$2${4:-}; local U="http://localhost:8300/tv.html?v=$V&tag=$TG&${3:-}"; m "$V $TG" start
 if [ $K = app ]; then xcrun simctl launch --terminate-running-process $D $ID -url "$U" >/dev/null; else xcrun simctl openurl $D "$U"; fi
 sleep 9; tap; sleep 5; m "$V $TG" "before $(lvl)"; shot $V-$TG
 for S in ${5:-5 45}; do xcrun simctl launch $D com.apple.Preferences >/dev/null; sleep $S; m "$V $TG" "in background ${S}s: $(lvl)"
  front $K; sleep 5; m "$V $TG" "back, no touch: $(lvl)"; shot $V-$TG-back$S; tap; sleep 3; m "$V $TG" "after touch: $(lvl)"; done
 xcrun simctl terminate $D $ID 2>/dev/null; xcrun simctl terminate $D com.apple.mobilesafari 2>/dev/null; sleep 1; }
one old app; one new app; one new safari gest=1 gest 5; one old safari; one new safari
one new app yt=1 yt; one new safari yt=1 yt; one old app yt=1 yt 5
exit 0
