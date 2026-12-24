CI=$GITHUB_WORKSPACE/ci
xcrun simctl uninstall $D $ID; xcrun simctl install $D $A; X=$(xcrun simctl get_app_container $D $ID data); mkdir -p $X/Documents
echo "== homes"; : > $X/Documents/log.txt; run -q '?old=1&debug' -js $CI/homes.js
for i in $(seq 1 26); do sleep 8; [ $((i%5)) = 2 ] && shot h$i; grep -q '"st":3' $X/Documents/log.txt && break; done; shot homes; grep -v "^$" $X/Documents/log.txt | cut -c1-600
