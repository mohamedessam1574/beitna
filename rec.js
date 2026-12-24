// frame recorder: only gaps between frames + what GPU work was asked for in the frame before
(()=>{const H=window.__h={f:[],cur:null};const N=()=>({l:0,tb:0,bb:0,rt:0,li:''});H.cur=N();
const P=WebGL2RenderingContext.prototype,w=(k,f)=>{const o=P[k];P[k]=function(...a){f(a);return o.apply(this,a);};};
w('linkProgram',()=>{H.cur.l++;});const S=d=>!d?0:d.byteLength!==undefined?d.byteLength:(d.width||0)*(d.height||0)*4;
for(const k of ['texSubImage2D','texImage2D','compressedTexSubImage2D'])w(k,a=>{H.cur.tb+=S(a[a.length-1]);});
w('bufferData',a=>{H.cur.bb+=a[1]&&a[1].byteLength||0;});w('bufferSubData',a=>{H.cur.bb+=(a[4]?a[4]*4:a[2]&&a[2].byteLength)||0;});w('renderbufferStorageMultisample',()=>H.cur.rt++);
const raf=window.requestAnimationFrame.bind(window);let last=0,n=0;
window.requestAnimationFrame=f=>raf(t=>{const a=performance.now();f(t);const e=performance.now();const c=H.cur;H.cur=N();if(f.name==='frame'||(e-a)>4){H.f.push([a,a-last,e-a,c.l,c.tb,c.bb,c.rt,H.cv()]);last=a;}});
H.cv=()=>{const L=document.querySelector('#loading'),b=document.querySelector('.trfade');return (L&&!L.classList.contains('hide'))||(b&&b.style.opacity==='1')?1:0;};H.take=()=>H.f.splice(0);
H.info=()=>{const c=document.createElement('canvas').getContext('webgl2'),x=c.getExtension('WEBGL_debug_renderer_info');return [x&&c.getParameter(x.UNMASKED_RENDERER_WEBGL),!!c.getExtension('KHR_parallel_shader_compile'),devicePixelRatio,innerWidth+'x'+innerHeight,navigator.userAgent].join(' | ');};})();
