# bash kit.sh NAME ENG : one play test from kits/ on the new build
K=$1; E=$2; ROOT=$PWD; cp -r node_modules kits/$K/ 2>/dev/null; cd kits/$K 2>/dev/null || cd .; mkdir -p out
LAT=60 node $ROOT/srv.mjs 9301 $ROOT/games/new & S=$!; sleep 2
case $K in night) node fvis.mjs $E 9301 1 0 0;; night2) cd ../night; mkdir -p out; node fvis.mjs $E 9301 2 1 1;; chore) CFG=mp node rv.mjs $E 9301;; lift) node lf.mjs $E 9301;; coast) HOUR=15 node co.mjs $E 9301 new15 duo; HOUR=21 node co.mjs $E 9301 new21 duo;; drive) DPR=2 SEC=60 node dv.mjs $E 9301 new;; long) cd $ROOT; BUNDLE=1 node long.mjs $E 9301 3;; esac
kill $S 2>/dev/null; cp -r out/* $ROOT/out/ 2>/dev/null; true
