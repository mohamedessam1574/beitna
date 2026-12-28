# bash run.sh ENG day|night : base,new,new,base
E=$1; P=9100; for t in $(ls games); do P=$((P+1)); node srv.mjs $P $PWD/games/$t & eval "PORT_$t=$P"; done; sleep 1
one(){ local p=PORT_$1; node bench.mjs $E ${!p} $1 $2 $3 || echo "FAILED $1 $2 $3"; }
if [ "$2" = day ]; then H=15; L=home,full,near,garden,beach; L2=food,trip,rain,incar,race; else H=21; L=home,near,kitchen,full; L2=fair,cinema,night,trip; fi
one base $H $L; one new $H $L; one new $H $L2; one base $H $L2; one new $H $L; one base $H $L; one base $H $L2; one new $H $L2
kill $(jobs -p) 2>/dev/null; true
