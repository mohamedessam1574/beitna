GAME=$GITHUB_WORKSPACE/game
node $C/house.mjs make $GAME /tmp/h.json > /tmp/code; sed "s/@CODE@/$(cat /tmp/code)/" $C/join.js > /tmp/join.js
adb shell pm grant $ID android.permission.RECORD_AUDIO
echo "== join test house"; adb shell am force-stop $ID; adb shell "am start -n $ID/.MainActivity --es q '?old=1&debug&nogl'" >/dev/null; sleep 6; node $C/cdp.mjs /tmp/join.js; shot join; log; node $C/house.mjs show $GAME /tmp/h.json
echo "== reopen same person"; adb shell am force-stop $ID; adb shell "am start -n $ID/.MainActivity --es q '?old=1&debug&nogl'" >/dev/null; sleep 6; node $C/cdp.mjs /tmp/join.js; shot rejoin; log; node $C/house.mjs show $GAME /tmp/h.json
echo "== with 3D"; adb shell am force-stop $ID; adb shell "am start -n $ID/.MainActivity --es q '?old=1&debug'" >/dev/null; sleep 6; node $C/cdp.mjs /tmp/join.js; shot gl; log
adb shell am force-stop $ID; node $C/house.mjs del $GAME /tmp/h.json
echo "== offline screen"; adb shell svc wifi disable; adb shell svc data disable; sleep 3; adb shell am start -n $ID/.MainActivity >/dev/null; sleep 15; shot offline; log
