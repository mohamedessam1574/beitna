CI=$GITHUB_WORKSPACE/ci
xcrun simctl uninstall $D $ID; xcrun simctl install $D $A; X=$(xcrun simctl get_app_container $D $ID data); mkdir -p $X/Documents
for i in 1 2 3; do echo "== homes $i"; : > $X/Documents/log.txt; run -q '?old=1&debug' -js $CI/homes.js; sleep 45; shot homes$i; grep -v "^$" $X/Documents/log.txt | cut -c1-600; done
