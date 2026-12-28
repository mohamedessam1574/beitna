set -euo pipefail
# usage: android-build.sh OUT.apk [seed dir] [debug]
O=$(realpath -m "$1"); S=${2:-}; D=${3:-}; [ -n "$S" ] && S=$(realpath "$S"); cd "$(dirname "$0")/../android"
BT=$(ls -d $ANDROID_HOME/build-tools/[0-9]* | grep -v rc | sort -V | tail -1); J=$ANDROID_HOME/platforms/android-35/android.jar; W=$(mktemp -d)
mkdir -p $W/a $W/c $W/g; [ -n "$S" ] && cp -r "$S" $W/a/seed
$BT/aapt2 compile --dir res -o $W/r.zip
$BT/aapt2 link -I $J --manifest AndroidManifest.xml --java $W/g --min-sdk-version 24 --target-sdk-version 35 --version-code 2 --version-name 1.1 ${D:+--debug-mode} $([ -n "$S" ] && echo -A $W/a) -0 m4a -0 glb -0 webp -0 png -o $W/x.apk $W/r.zip
javac -nowarn -source 11 -target 11 -cp $J -d $W/c $(find src $W/g -name '*.java')
$BT/d8 --release --min-api 24 --lib $J --output $W $(find $W/c -name '*.class')
(cd $W && zip -q x.apk classes.dex); mkdir -p "$(dirname "$O")"; cp $W/x.apk "$O"; $BT/aapt2 dump badging "$O" | head -5
