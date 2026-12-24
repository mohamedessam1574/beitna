set -uo pipefail
A=$1; O=$(cd $2 && pwd); ID=com.mohamedessam.beitna
xcrun simctl list runtimes | tail -5; xcrun simctl list devices available | grep iPhone | head -20
D=$(xcrun simctl list devices available | grep -E 'iPhone 1[67] Pro \(' | tail -1 | grep -oE '[0-9A-F-]{36}'); echo "dev $D"
xcrun simctl boot $D; xcrun simctl bootstatus $D -b >/dev/null; codesign -f -s - $A; xcrun simctl install $D $A
xcrun simctl privacy $D grant microphone $ID; X=$(xcrun simctl get_app_container $D $ID data)
shot(){ xcrun simctl io $D screenshot --type=jpeg $O/ios-$1.jpg >/dev/null 2>&1; }
cat > /tmp/t1.js <<'J'
const sl=ms=>new Promise(r=>setTimeout(r,ms)),t0=performance.now();
for(let i=0;i<240&&!window.__started&&!window.__failed;i++)await sl(250);
const c=async n=>{try{return (await (await caches.open(n)).keys()).length}catch(e){return String(e)}};
const E=performance.getEntriesByType('resource').filter(e=>/github\.io\/beitna/.test(e.name)).map(e=>e.name.split('/beitna/')[1]+':'+e.transferSize).join(' ');
const gl=document.createElement('canvas').getContext('webgl2');
return JSON.stringify({started:window.__started,failed:window.__failed,t:Math.round(performance.now()),ver:window.__VER,ua:navigator.userAgent,secure:isSecureContext,sw:!!navigator.serviceWorker?.controller,app:await c('beitna-app-1'),assets:await c('beitna-assets-1'),snd:await c('beitna-snd-v84'),w:innerWidth,h:innerHeight,sh:screen.height,safeT:getComputedStyle(document.documentElement).getPropertyValue('--sat'),inst:document.querySelector('#btnInstall')?.className,mic:!!navigator.mediaDevices?.getUserMedia,rec:typeof MediaRecorder,rtc:typeof RTCPeerConnection,share:typeof navigator.share,as:navigator.audioSession?.type,gl:!!gl,msg:document.querySelector('#loading')?.innerText,E:E.slice(0,1500)});
J
run(){ xcrun simctl launch --terminate-running-process $D $ID "$@"; }
echo "== first open"; run -js /tmp/t1.js; for i in 2 6 14 30; do sleep $((i<14?4:12)); shot first-$i; done; sleep 15; cat $X/Documents/log.txt
echo "== second open"; : > $X/Documents/log.txt; run -js /tmp/t1.js; sleep 25; shot second; cat $X/Documents/log.txt
[ -f "$(dirname $0)/ios-more.sh" ] && . "$(dirname $0)/ios-more.sh"
exit 0
