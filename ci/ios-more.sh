CI=$GITHUB_WORKSPACE/ci
echo "== aivo"; : > $X/Documents/log.txt; run -q '?local&nogl=1&auto&hour=15&sndlog&vo&aitest=maid&say=%D8%A5%D8%B2%D9%8A%D9%83%20%D9%8A%D8%A7%20%D8%AF%D8%A7%D8%AF%D8%A9%20%D8%B9%D8%A7%D9%85%D9%84%D8%A9%20%D8%A5%D9%8A%D9%87%D8%9F' -js $CI/aivo.js; sleep 45; shot aivo; sleep 20; cat $X/Documents/log.txt
