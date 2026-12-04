// The homepage's closing scene (after the flythrough), behind every inner page: the same halo, the same sparkling
// Bucca mark, the same renderer, bloom and vignette, with the same values the homepage settles on.
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

// wait for the loading screen to finish, so building the scene never stutters its animation
if (document.getElementById('loader')) await new Promise(r => { addEventListener('loader:done', () => setTimeout(r, 120), { once: true }); setTimeout(r, 8000); });
const MOB = innerWidth < 900, REDUCE = matchMedia('(prefers-reduced-motion: reduce)').matches;
const R = Math.random, G = () => { let u = 0, v = 0; while (!u) u = R(); while (!v) v = R(); return Math.sqrt(-2 * Math.log(u)) * Math.cos(6.283 * v); };
const cv = document.createElement('canvas'); cv.id = 'bgx'; cv.setAttribute('aria-hidden', 'true'); document.body.prepend(cv);

const renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, MOB ? 1.5 : 1.75)); renderer.setSize(innerWidth, innerHeight, false);
const PR = renderer.getPixelRatio();
const scene = new THREE.Scene(); scene.background = new THREE.Color('#02060F');
const camera = new THREE.PerspectiveCamera(56, innerWidth / innerHeight, .05, 420);
const D = 12, group = new THREE.Group(); group.position.z = -D; scene.add(group);

// ---- halo: the homepage presenter's ring, with its shader and its final values
const N = MOB ? 5200 : 9000, ring = new Float32Array(N * 3), rnd = new Float32Array(N);
for (let i = 0; i < N; i++){ const u = R() * 6.283; rnd[i] = R();
  if (R() < .8){ const v = R() * 6.283, rr = .32 * Math.sqrt(R()), Rr = 3.1; ring.set([(Rr + rr * Math.cos(v)) * Math.cos(u), (Rr + rr * Math.cos(v)) * Math.sin(u), rr * Math.sin(v)], i * 3); }
  else { const Rr = 3.6 + R() * 2.6; ring.set([Math.cos(u) * Rr, Math.sin(u) * Rr, G() * .6], i * 3); } }
const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(ring, 3)); rg.setAttribute('aRand', new THREE.BufferAttribute(rnd, 1));
const ru = { uTime: { value: 0 }, uSize: { value: MOB ? 2.2 : 2.6 }, uPR: { value: PR }, uMouse: { value: new THREE.Vector2(9, 9) }, uMouseR: { value: .3 }, uMOn: { value: 0 }, uO: { value: 0 }, uAsp: { value: 1 } };
const rmat = new THREE.ShaderMaterial({ uniforms: ru, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
  vertexShader: `attribute float aRand; uniform float uTime, uSize, uPR, uMouseR, uMOn, uO, uAsp; uniform vec2 uMouse; varying vec3 vCol; varying float vA;
    mat3 rotZ(float a){ float c = cos(a), s = sin(a); return mat3(c,s,0., -s,c,0., 0.,0.,1.); }
    vec3 turb(vec3 p, float t){ return vec3(sin(p.y*1.7+t)+sin(p.z*2.3-t*.7), sin(p.z*1.9+t*.8)+sin(p.x*2.1+t*.5), sin(p.x*1.3-t*.6)+sin(p.y*2.7+t*.9))*.5; }
    void main(){ float t = uTime; vec3 p = rotZ(t*.08) * position; p += turb(p*.7 + aRand, t*.6) * .025;
      vec4 mv = modelViewMatrix * vec4(p, 1.); vec4 cp = projectionMatrix * mv; vec2 sp = cp.xy / max(cp.w, .001);
      vec2 d = (sp - uMouse) * vec2(uAsp, 1.); float dist = length(d); float f = smoothstep(uMouseR, 0., dist) * uMOn * step(0., cp.w);
      mv.xy += (d / max(dist, .001)) * f * .55 * 1.2; mv.z += f * .6 * 1.2; gl_Position = projectionMatrix * mv;
      gl_PointSize = clamp(uSize * (.45 + aRand) * (1. + f*1.6) * uPR * (10. / -mv.z), 1.6, 40.);
      vCol = mix(vec3(0., .14, 1.), vec3(.08, .52, 1.), aRand); if (aRand > .955) vCol = vec3(.65, .85, 1.); vCol += f * vec3(.3, .5, .7);
      vA = (.75 + .25*sin(t*.6 + aRand*40.)) * uO; }`,
  fragmentShader: `varying vec3 vCol; varying float vA; void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, 0., d); a *= a; gl_FragColor = vec4(vCol * a * vA, 1.); }` });
const ringPts = new THREE.Points(rg, rmat); ringPts.frustumCulled = false; ringPts.renderOrder = 5; group.add(ringPts);

// ---- the far end of the homepage's flight, still behind its final frame: the horizon glow and the starfield
const horizon = new THREE.Mesh(new THREE.PlaneGeometry(150, 64), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `varying vec2 vUv; void main(){ float d = distance(vUv, vec2(.5, .45)); float a = smoothstep(.5, 0., d) * .5; vec3 c = mix(vec3(.05,.15,.5), vec3(.3,.7,1.), smoothstep(.4, 0., d)); gl_FragColor = vec4(c * a, a); }` }));
horizon.position.set(0, -1.5, -62); horizon.renderOrder = 1; scene.add(horizon);
const SN = MOB ? 1400 : 2600, sp = new Float32Array(SN * 3), sr = new Float32Array(SN);
for (let i = 0; i < SN; i++){ const a = R() * 6.283, r = 9 + R() * 55; sp.set([Math.cos(a) * r, Math.sin(a) * r * .7 - 1.5, -R() * 300], i * 3); sr[i] = R(); }
const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('aR', new THREE.BufferAttribute(sr, 1));
const stars = new THREE.Points(sg, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, uniforms: { uO: { value: 0 } },
  vertexShader: `attribute float aR; uniform float uO; varying float vA; void main(){ vec4 mv = modelViewMatrix * vec4(position, 1.); gl_Position = projectionMatrix * mv;
    float ps = (1.9 + aR * 1.9) * ${PR.toFixed(2)} * (16. / -mv.z); gl_PointSize = clamp(ps, 2., 6.5); vA = uO * (.5 + aR * .4) * smoothstep(280., 50., -mv.z) * clamp(ps / 2., .5, 1.); }`,
  fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, 0., d); a *= a; gl_FragColor = vec4(vec3(.62, .8, 1.) * a * vA, a * vA); }` }));
stars.frustumCulled = false; stars.renderOrder = 2; scene.add(stars);

// ---- the mark as sparkles inside the halo (homepage logoSp, fully settled)
const mu = { uT: { value: 0 }, uO: { value: 0 }, uK: { value: 1 }, uPR: { value: PR } };
const spin = new THREE.Group(); spin.scale.setScalar(1.7); group.add(spin);
fetch('assets/img/mark.svg').then(x => x.text()).then(svg => {
  const d = (svg.match(/ d="([^"]+)"/) || [])[1]; if (!d) return;
  const M = MOB ? 2600 : 5200, S = 360, c = S / 1257, k = document.createElement('canvas'); k.width = k.height = S;
  const x = k.getContext('2d'); x.setTransform(.1 * c, 0, 0, -.1 * c, 0, 1257 * c); x.fillStyle = '#fff'; x.fill(new Path2D(d));
  const px = x.getImageData(0, 0, S, S).data, on = (i, j) => i >= 0 && j >= 0 && i < S && j < S && px[(j * S + i) * 4 + 3] > 120, edge = [], fill = [];
  for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) if (on(i, j)) (on(i - 2, j) && on(i + 2, j) && on(i, j - 2) && on(i, j + 2) ? fill : edge).push([i, j]);
  const pos = new Float32Array(M * 3), mr = new Float32Array(M);
  for (let q = 0; q < M; q++){ const src = (R() < .72 && edge.length) ? edge : fill, p = src[(R() * src.length) | 0], X = (p[0] + R()) / c, Y = (p[1] + R()) / c;
    pos.set([(X - 625) / 590, -(Y - 618) / 590, G() * .035], q * 3); mr[q] = R(); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('aR', new THREE.BufferAttribute(mr, 1));
  const m = new THREE.ShaderMaterial({ uniforms: mu, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    vertexShader: `attribute float aR; uniform float uT, uO, uK, uPR; varying float vA; varying vec3 vC;
      void main(){ vec3 p = position;
        p += vec3(sin(uT * .55 + aR * 50.), cos(uT * .47 + aR * 70.), sin(uT * .4 + aR * 30.)) * .026 * uK;
        float wave = smoothstep(.82, 1., sin(position.x * 2.2 + position.y * 1.4 - uT * 1.1) * .5 + .5) * uK;
        vec4 mv = modelViewMatrix * vec4(p, 1.); gl_Position = projectionMatrix * mv;
        gl_PointSize = clamp(2.2 * (.45 + aR * .8) * (1. + wave * .5) * uPR * (10. / -mv.z), 1., 16.);
        vC = mix(vec3(0., .14, 1.), vec3(.08, .52, 1.), aR); if (aR > .97) vC = vec3(.55, .8, 1.); vC += wave * vec3(.2, .35, .45);
        vA = uO * (.68 + .32 * sin(uT * (.7 + aR * 1.6) + aR * 60.)) * (1. + wave * .8); }`,
    fragmentShader: `varying float vA; varying vec3 vC; void main(){ float d = length(gl_PointCoord - .5); float a = smoothstep(.5, 0., d); a *= a; gl_FragColor = vec4(vC * a * vA, 1.); }` });
  const pts = new THREE.Points(g, m); pts.frustumCulled = false; pts.renderOrder = 6; spin.add(pts);
}).catch(() => {});

// ---- the homepage's post-processing: bloom, then a soft vignette with a touch of lens fringing
const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
const bloom = new UnrealBloomPass(new THREE.Vector2(innerWidth, innerHeight), MOB ? .75 : .9, .55, .36); composer.addPass(bloom);
composer.addPass(new OutputPass());
composer.addPass(new ShaderPass({ uniforms: { tDiffuse: { value: null }, uAb: { value: MOB ? .001 : .0012 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
  fragmentShader: `uniform sampler2D tDiffuse; uniform float uAb; varying vec2 vUv;
    void main(){ vec2 d = vUv - .5; float l = dot(d, d); vec2 o = d * uAb * (1. + l * 4.);
      vec3 c = vec3(texture2D(tDiffuse, vUv + o).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - o).b);
      c *= 1. - l * .9; gl_FragColor = vec4(c, 1.); }` }));

// ---- size: the halo spans 40% of the screen's short side, exactly like the homepage's final frame
function size(){ const w = innerWidth, h = innerHeight; renderer.setSize(w, h, false); composer.setSize(w, h); camera.aspect = w / h; camera.updateProjectionMatrix(); ru.uAsp.value = camera.aspect;
  group.scale.setScalar((MOB ? w * .4 : h * .4) / h * 2 * Math.tan(28 * Math.PI / 180) * D / 3.1 * 1.06); }
size(); addEventListener('resize', size);

// ---- input: the cursor parts the particles and tilts the halo, as on the homepage
const mouse = { x: 0, y: 0, tx: 0, ty: 0, on: 0, ton: 0 };
addEventListener('pointermove', e => { mouse.tx = e.clientX / innerWidth * 2 - 1; mouse.ty = -(e.clientY / innerHeight * 2 - 1); mouse.ton = e.pointerType === 'mouse' ? 1 : 0; }, { passive: true });
document.addEventListener('pointerleave', () => mouse.ton = 0);

// ---- loop
const clock = new THREE.Clock(); let vis = !document.hidden, t0 = 0, turn = 0;
document.addEventListener('visibilitychange', () => vis = !document.hidden);
const RING_O = .6, MARK_O = MOB ? .4 : .7;   // the homepage's settled opacities
function frame(){
  requestAnimationFrame(frame); if (!vis) return;
  const t = clock.getElapsedTime(); if (!t0) t0 = performance.now();
  const b = REDUCE ? 1 : Math.min(1, (performance.now() - t0) / 1400), e = b * b * (3 - 2 * b);
  mouse.x += (mouse.tx - mouse.x) * .05; mouse.y += (mouse.ty - mouse.y) * .05; mouse.on += (mouse.ton - mouse.on) * .06;
  ru.uTime.value = REDUCE ? 0 : t; mu.uT.value = REDUCE ? 0 : t;
  ru.uO.value = RING_O * e; mu.uO.value = MARK_O * e; stars.material.uniforms.uO.value = e; horizon.material.opacity = e;
  ru.uMouse.value.set(mouse.x, mouse.y); ru.uMOn.value = mouse.on;
  turn += (scrollY / innerHeight * .55 - turn) * .08; spin.rotation.y = turn;   // the mark turns as the page scrolls
  group.rotation.set(-mouse.y * .18, mouse.x * .28, 0);
  composer.render();
}
frame();
