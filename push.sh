#!/bin/bash
# push.sh : update wip-inlaw + wip-perf branches and start the runners
cd /home/claude/beitna; export GIT_INDEX_FILE=/tmp/wipidx; cp .git/index $GIT_INDEX_FILE; git add -A; T=$(git write-tree); C=$(git commit-tree $T -p HEAD -m wip); unset GIT_INDEX_FILE; git push -q -f origin $C:refs/heads/wip-inlaw 2>&1 | grep -i error
rm -rf /tmp/pf/.github /tmp/pf/*.mjs; cp -r ../perf/.github ../perf/*.{js,mjs,sh,txt} /tmp/pf/; export GIT_INDEX_FILE=/tmp/pfidx GIT_WORK_TREE=/tmp/pf; rm -f /tmp/pfidx; git add -A; T=$(git write-tree); C=$(git commit-tree $T -m "perf $(date +%s)"); unset GIT_INDEX_FILE GIT_WORK_TREE; git push -q -f origin $C:refs/heads/wip-perf 2>&1 | grep -i "error:"; echo done
