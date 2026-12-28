set -uo pipefail
A=$1; mkdir -p out; O=$PWD/out; ID=com.mohamedessam.beitna
D=$(xcrun simctl list devices available | grep -E 'iPhone 1[67] Pro \(' | tail -1 | grep -oE '[0-9A-F-]{36}'); xcrun simctl boot $D; xcrun simctl bootstatus $D -b >/dev/null; codesign -f -s - $A; xcrun simctl install $D $A
X=$(xcrun simctl get_app_container $D $ID data); cp ci/link.js /tmp/link.js
xcrun simctl launch --terminate-running-process $D $ID -js /tmp/link.js; sleep 45
xcrun simctl io $D screenshot --type=jpeg $O/ios.jpg; cat $X/Documents/log.txt; echo "== front app"; xcrun simctl spawn $D launchctl list | grep -iE 'UIKitApplication' 
xcrun simctl spawn $D log show --last 2m --style compact --predicate 'process == "SpringBoard" AND eventMessage CONTAINS[c] "mobilesafari"' 2>/dev/null | tail -5 | cut -c1-250
