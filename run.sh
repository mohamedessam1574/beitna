set -x
node srv.mjs 8123 games/ny > out/srv.txt 2>&1 &
sleep 2
node ny.mjs $1 8123 ny 2>&1
