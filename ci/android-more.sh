GAME=$GITHUB_WORKSPACE/game
node $C/house.mjs make $GAME /tmp/h.json > /tmp/code; sed "s/@CODE@/$(cat /tmp/code)/" $C/join.js > /tmp/join.js
adb shell pm clear $ID; adb shell pm grant $ID android.permission.RECORD_AUDIO
echo "== join test house"; adb shell am force-stop $ID; adb shell "am start -n $ID/.MainActivity --es q '?debug&nogl'" >/dev/null; sleep 28; NOGL=1 node $C/cdp.mjs /tmp/join.js; shot join; log; node $C/house.mjs show $GAME /tmp/h.json
echo "== reopen same person"; adb shell am force-stop $ID; adb shell "am start -n $ID/.MainActivity --es q '?debug&nogl'" >/dev/null; sleep 6; NOGL=1 node $C/cdp.mjs /tmp/join.js; shot rejoin; log; node $C/house.mjs show $GAME /tmp/h.json
echo "== landscape"; (cat $C/audit.js; sed 's/@MARKS@/1/' $C/land.js) > /tmp/land.js; adb shell settings put system accelerometer_rotation 0; adb shell settings put system user_rotation 1; sleep 5; adb shell dumpsys window displays | grep -m2 -iE 'mCurrentRotation|cur='; node $C/cdp.mjs /tmp/land.js; shot land1; adb shell settings put system user_rotation 0; sleep 4; node $C/cdp.mjs /tmp/land.js; shot port2; adb shell settings put system user_rotation 3; sleep 4; node $C/cdp.mjs /tmp/land.js; shot land3; adb shell settings put system user_rotation 0
adb shell am force-stop $ID; node $C/house.mjs del $GAME /tmp/h.json
echo "== offline screen"; adb shell svc wifi disable; adb shell svc data disable; sleep 3; adb shell am start -n $ID/.MainActivity >/dev/null; sleep 15; shot offline; log
