#!/bin/bash
# push the game as wip-kiss and start the mac runners on wip-kissrun
cd /home/claude/beitna; export GIT_INDEX_FILE=/tmp/wipidx; cp .git/index $GIT_INDEX_FILE; git add -A; T=$(git write-tree); C=$(git commit-tree $T -p HEAD -m wip); unset GIT_INDEX_FILE; git push -q -f origin $C:refs/heads/wip-kiss 2>&1 | grep -i error
export GIT_INDEX_FILE=/tmp/pfidx GIT_WORK_TREE=/home/claude/krun; rm -f /tmp/pfidx; git add -A; T=$(git write-tree); C=$(git commit-tree $T -m "kiss test $(date +%s)"); unset GIT_INDEX_FILE GIT_WORK_TREE; git push -q -f origin $C:refs/heads/wip-kissrun 2>&1 | grep -i "error"; echo pushed
