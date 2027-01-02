E=$1; P=9100; for t in $(ls games); do P=$((P+1)); node srv.mjs $P $PWD/games/$t & eval "PORT_$t=$P"; done; sleep 1
one(){ local p=PORT_$1; node bench.mjs $E ${!p} $1 $2 $3 || echo "FAILED $1 $2 $3"; }
if [ "$2" = day ]; then H=15; else H=21; fi; L=home,walk,near,fancy,garden,full
one base $H $L; one new $H $L; one new $H $L; one base $H $L
kill $(jobs -p) 2>/dev/null; true
