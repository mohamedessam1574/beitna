node srv.mjs 9101 $PWD/games/new & sleep 2; node fr.mjs webkit 9101; node fr.mjs chromium 9101; kill $(jobs -p); true
