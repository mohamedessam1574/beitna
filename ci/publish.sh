# بيحط نواتج البناء على فرع مؤقت (بيتمسح بعد ما ناخدها)
set -e; N=$1; cd out; ls -la; git init -q -b app-out-$N; git config user.name build; git config user.email build@localhost
git add -A; git commit -qm "build $GITHUB_RUN_NUMBER"; git push -qf "https://x-access-token:${GH_TOKEN:-}@github.com/$GITHUB_REPOSITORY" app-out-$N
