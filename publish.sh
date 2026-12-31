# بيحط نواتج البناء على فرع مؤقت (بيتمسح بعد ما ناخدها)
set -e; N=$1; cd out; ls -la; git init -q -b app-out-$N; git config user.name "Mohamed Essam"; git config user.email "336249475+mohamedessam1574@users.noreply.github.com"
git add -A; git commit -qm "نتايج تجربة $GITHUB_RUN_NUMBER"; git push -qf "https://x-access-token:${GH_TOKEN:-}@github.com/$GITHUB_REPOSITORY" app-out-$N
