CI=$GITHUB_WORKSPACE/ci
echo "== vox"; : > $X/Documents/log.txt; run -q '?local&hour=15&rig&noerr&sndlog&aifake' -js $CI/vox.js; sleep 60; shot vox; sleep 25; cat $X/Documents/log.txt
