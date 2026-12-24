adb shell pm clear $ID
for i in 1 2 3; do echo "== homes $i"; adb shell am force-stop $ID; adb shell "am start -n $ID/.MainActivity --es q '?old=1&debug&nogl'" >/dev/null; sleep $([ $i = 1 ] && echo 28 || echo 7); NOGL=1 node $C/cdp.mjs $C/homes.js; sleep 20; shot homes$i; done
