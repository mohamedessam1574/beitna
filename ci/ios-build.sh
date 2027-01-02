set -euo pipefail
# usage: ios-build.sh iphoneos|iphonesimulator OUT.app [seed dir]
P=$1; A=$2; cd "$(dirname "$0")/../ios"; rm -rf "$A"; mkdir -p "$A"
T=arm64-apple-ios15.0; X=(); [ $P = iphonesimulator ] && { T=$T-simulator; X=(-D DEBUG_TEST); }
SDK=$(xcrun --sdk $P --show-sdk-path)
xcrun --sdk $P swiftc -O -swift-version 5 -parse-as-library -module-name Beitna -sdk "$SDK" -target $T ${X[@]+"${X[@]}"} ${SRC:-Main.swift} -o "$A/Beitna"
xcrun actool Assets.xcassets --compile "$A" --platform $P --minimum-deployment-target 15.0 --target-device iphone --app-icon AppIcon --output-partial-info-plist /tmp/p.plist >/tmp/actool.log || { cat /tmp/actool.log; exit 1; }
cp Info.plist "$A/Info.plist"; B=/usr/libexec/PlistBuddy
$B -c "Merge /tmp/p.plist" "$A/Info.plist"
$B -c "Add :CFBundleSupportedPlatforms array" -c "Add :CFBundleSupportedPlatforms:0 string $([ $P = iphoneos ] && echo iPhoneOS || echo iPhoneSimulator)" \
   -c "Add :DTPlatformName string $P" -c "Add :DTPlatformVersion string $(xcrun --sdk $P --show-sdk-version)" -c "Add :DTSDKName string $P$(xcrun --sdk $P --show-sdk-version)" -c "Add :DTXcode string $(xcodebuild -version | awk '/^Xcode/{split($2,a,".");printf "%02d%d%d",a[1],a[2],a[3]}')" "$A/Info.plist"
plutil -convert binary1 "$A/Info.plist"; printf 'APPL????' > "$A/PkgInfo"
[ $P = iphoneos ] && strip -x "$A/Beitna" || true
[ -n "${3:-}" ] && cp -R "$3" "$A/seed"
ls -la "$A"; file "$A/Beitna"
