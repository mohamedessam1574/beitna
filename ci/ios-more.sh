GAME=$GITHUB_WORKSPACE/game; CI=$GITHUB_WORKSPACE/ci
node $CI/house.mjs make $GAME /tmp/h.json > /tmp/code; sed "s/@CODE@/$(cat /tmp/code)/" $CI/join.js > /tmp/join.js
xcrun simctl uninstall $D $ID; xcrun simctl install $D $A; xcrun simctl privacy $D grant microphone $ID; X=$(xcrun simctl get_app_container $D $ID data); mkdir -p $X/Documents
echo "== join test house"; : > $X/Documents/log.txt; run -q '?debug' -js /tmp/join.js; sleep 25; shot join1; sleep 32; shot join2; cat $X/Documents/log.txt; node $CI/house.mjs show $GAME /tmp/h.json
echo "== reopen same person"; : > $X/Documents/log.txt; run -q '?debug' -js /tmp/join.js; sleep 50; shot rejoin; cat $X/Documents/log.txt; node $CI/house.mjs show $GAME /tmp/h.json
echo "== landscape"; (cat $CI/audit.js; sed 's/@MARKS@/49,61,73/' $CI/land.js) > /tmp/land.js; : > $X/Documents/log.txt; run -q '?debug' -land 3 -js /tmp/land.js; for i in 1 2 3; do sleep $((i==1?52:12)); shot land$i; done; sleep 8; cat $X/Documents/log.txt
xcrun simctl terminate $D $ID; sleep 2; node $CI/house.mjs del $GAME /tmp/h.json
