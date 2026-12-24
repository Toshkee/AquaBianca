import { initStory } from './story.js';
import { initAsortiman } from './asortiman.js';

let THREE; // samo za talase na računaru, učitava se tek kad se stranica smiri
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

initAsortiman();
initStory();

const VERT = /* glsl */`
varying vec2 vUv;
void main(){ vUv=uv; gl_Position=vec4(position.xy,0.0,1.0); }`;

function makeRenderer(canvas) {
  const r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, powerPreference: 'high-performance' });
  r.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  return r;
}
function visibleLoop(el, tick) {
  let on = false, raf = 0;
  const loop = (t) => { tick(t / 1000); raf = requestAnimationFrame(loop); };
  new IntersectionObserver(([e]) => {
    if (e.isIntersecting && !on) { on = true; raf = requestAnimationFrame(loop); }
    else if (!e.isIntersecting && on) { on = false; cancelAnimationFrame(raf); }
  }).observe(el);
}

function videoPlaying(v, ms = 5000) {
  if (v.readyState >= 2 && !v.paused) return Promise.resolve(true);
  return new Promise((res) => {
    const t = setTimeout(() => res(false), ms);
    v.addEventListener('playing', () => { clearTimeout(t); res(true); }, { once: true });
  });
}

/* ------------------------------------------------------------------ */
/*  VODOPAD — talasi prate kursor preko videa u pozadini               */
/* ------------------------------------------------------------------ */
// samo sa mišem: telefoni prikazuju video direktno, glatko je i štedi bateriju
const fineMouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
async function initWaterRipples() {
  const box = document.getElementById('vodopad');
  const video = document.getElementById('vodopadVideo');
  if (!box) return;
  if (!await videoPlaying(video, 15000)) return;

  const renderer = makeRenderer(document.getElementById('vodopadGL'));
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.25)); // snimak je 1080p, više ne donosi ništa
  const tex = new THREE.VideoTexture(video);
  tex.minFilter = THREE.LinearFilter; tex.generateMipmaps = false;
  const uniforms = {
    uTex: { value: tex },
    uRes: { value: new THREE.Vector2(1, 1) },
    uImg: { value: new THREE.Vector2(video.videoWidth, video.videoHeight) },
    uPos: { value: 0.57 }, // isto kao object-position videa u styles.css
    uTime: { value: 0 },
    uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uStrength: { value: 0 },
  };
  const mat = new THREE.ShaderMaterial({
    uniforms, vertexShader: VERT,
    fragmentShader: /* glsl */`
      uniform sampler2D uTex; uniform vec2 uRes, uImg, uMouse; uniform float uPos, uTime, uStrength;
      varying vec2 vUv;
      void main(){
        vec2 uv=vUv;
        vec2 asp=vec2(uRes.x/uRes.y,1.0);
        vec2 d=(uv-uMouse)*asp; float len=length(d);
        float wave=sin(len*36.0-uTime*4.0)*exp(-len*7.0)*uStrength;
        uv+=normalize(d+1e-5)*wave*0.0055/asp;
        vec2 s=uRes/uImg; vec2 ns=uImg*max(s.x,s.y);
        vec2 t=(uv*uRes+(ns-uRes)*vec2(uPos,0.5))/ns;
        gl_FragColor=vec4(texture2D(uTex,t).rgb+wave*0.02,1.0);
      }`,
  });
  const scene = new THREE.Scene();
  const cam = new THREE.Camera();
  scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat));

  const resize = () => {
    renderer.setSize(box.clientWidth, box.clientHeight, false);
    uniforms.uRes.value.set(box.clientWidth, box.clientHeight);
    uniforms.uPos.value = video.videoWidth > video.videoHeight ? 0.57 : 0.5;
    uniforms.uImg.value.set(video.videoWidth, video.videoHeight);
  };
  resize(); addEventListener('resize', resize); video.addEventListener('loadedmetadata', resize);

  const target = new THREE.Vector2(0.5, 0.5);
  let energy = 0, last = null;
  addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const x = e.clientX / box.clientWidth, y = 1 - e.clientY / box.clientHeight;
    if (last) energy = Math.min(1, energy + Math.hypot(x - last.x, y - last.y) * 3.5);
    last = { x, y }; target.set(x, y);
  }, { passive: true });

  // crta se samo kad stigne novi kadar videa ili dok se talasi smiruju
  let fresh = true;
  if ('requestVideoFrameCallback' in video) {
    const onFrame = () => { fresh = true; video.requestVideoFrameCallback(onFrame); };
    video.requestVideoFrameCallback(onFrame);
  }
  visibleLoop(box, (t) => {
    uniforms.uTime.value = t;
    uniforms.uMouse.value.lerp(target, 0.08);
    energy *= 0.95;
    uniforms.uStrength.value += (energy - uniforms.uStrength.value) * 0.1;
    if (!fresh && uniforms.uStrength.value < 0.004) return;
    if ('requestVideoFrameCallback' in video) fresh = false;
    renderer.render(scene, cam);
    box.classList.add('gl-ready');
  });
}

/* ------------------------------------------------------------------ */
const hasGL = () => { try { return !!document.createElement('canvas').getContext('webgl2'); } catch { return false; } };
if (fineMouse && !reduceMotion && hasGL()) {
  const calm = () => (window.requestIdleCallback || setTimeout)(() => {
    import('three').then((m) => { THREE = m; return initWaterRipples(); }).catch((err) => console.warn('talasi isključeni', err));
  });
  if (document.readyState === 'complete') calm(); else addEventListener('load', calm, { once: true });
}
