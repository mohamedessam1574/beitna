J=$1
if [ $J = play ]; then node srv.mjs 9101 $PWD/games/new & sleep 1; node play.mjs 9101; else E=${J#speed-}; node srv.mjs 9101 $PWD/games/old & node srv.mjs 9102 $PWD/games/new & sleep 1; node run.mjs $E 9101 old; node run.mjs $E 9102 new; node run.mjs $E 9101 old2; node run.mjs $E 9102 new2; fi
kill $(jobs -p)
