// 奥義のカットインと大天狗。立体の舞台を1つだけ作って使い回す。道連れの時だけ読みこむ
import { T, U, V, dyed } from "./base.js";
import { Figure, load } from "./figure.js";
import { cl, mix } from "./acts.js";
import { dye, kin } from "../skin.js";

let gl = null, dead = false; const sets = new Map(), cam = new T.PerspectiveCamera(36, 1, 0.05, 30), TAN = Math.tan(Math.PI / 10);
const letters = (s) => [...s].map((c, k) => `<span style="--k:${k}">${c}</span>`).join("");
const el = (t, c, h = "") => { const e = document.createElement(t); e.className = c; e.innerHTML = h; return e; };
function boot() {
  if (gl || dead) return !!gl; try { gl = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch { dead = true; return false; }
  gl.outputColorSpace = T.LinearSRGBColorSpace; gl.setClearColor(0, 0); gl.domElement.addEventListener("webglcontextlost", () => { dead = true; }); return true;
}
const size = (w, h, most = 1.5) => { const r = Math.min(most, devicePixelRatio || 1, Math.sqrt(9e5 / (w * h))), W = Math.round(w * r), H = Math.round(h * r), c = gl.domElement; if (c.width !== W || c.height !== H) gl.setSize(W, H, false); U.dot.value = Math.max(3.2, H / 105); cam.aspect = w / h; cam.fov = (Math.atan(TAN * Math.max(1, 0.92 / cam.aspect)) * 360) / Math.PI; cam.updateProjectionMatrix(); };

/* ---- 背景。網点の地、後光、走る線、月 ---- */
const SKY = `varying vec2 u;uniform vec3 a,b,c,sc,sun;uniform float t,asp,ray,k,dot_,flash;float h(float n){return fract(sin(n*127.1+3.7)*43758.5453);}
float rush(float an,float r,float n,float s){float i=floor(an*n),f=abs(fract(an*n)-.5),w=h(i+s),st=.42+.7*h(i*3.1+s+floor(t*13.+w*7.));return step(w,.34+k*.5)*step(f,.46*smoothstep(st,st+1.5,r));}
void main(){vec2 p=(u*2.-1.)*vec2(asp,1.)/max(.62,min(1.,asp)),q=p-vec2(0.,.12);float r=length(q),an=atan(q.y,q.x)/6.28318+.5,g=clamp(r*.6-.1-q.y*.16,0.,1.);
vec2 d=fract(mat2(.8,.6,-.6,.8)*gl_FragCoord.xy/dot_)-.5;vec3 z=mix(b,a,max(step(length(d),g*.74),smoothstep(.8,1.,g)));
z=mix(z,b*1.18+c*.12,step(.5,fract(an*13.+t*.045))*ray*.6*smoothstep(.1,.5,r));
if(sun.z>0.){float e=length(p-sun.xy)-sun.z;z=mix(z,mix(sc,sc*.72,step(length(d),clamp(.5-(p.y-sun.y+sun.z)/sun.z*.42,0.,.7))),step(e,0.));z=mix(z,sc,step(abs(e-.07),.012));}
z=mix(z,a*.5,rush(an,r,74.,9.)*.8);z=mix(z,c,rush(an,r,96.,0.)*.92);gl_FragColor=vec4(mix(z,vec3(1.),flash),1.);}`;
const sky = (A, f) => { const [a, b, c] = A.c.map((x) => new T.Color(f(x))), s = A.sun, m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { a: { value: a }, b: { value: b }, c: { value: c }, sun: { value: s ? V(s[0] * 2, s[1] * 2 + 0.12, s[2] * 2) : V() }, sc: { value: new T.Color(s ? f(s[3]) : "#fff") }, t: { value: 0 }, asp: { value: 1 }, ray: { value: A.ray ?? 0.6 }, k: { value: 0 }, dot_: U.dot, flash: U.flash }, vertexShader: "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}", fragmentShader: SKY })); m.frustumCulled = false; m.renderOrder = -9; return m; };

/* ---- 粒と輪 ---- */
const petal = () => { const s = new T.Shape(); s.moveTo(0, -1); s.quadraticCurveTo(0.75, -0.1, 0, 1); s.quadraticCurveTo(-0.75, -0.1, 0, -1); return new T.ShapeGeometry(s, 6); }, SHAPE = { 0: () => new T.SphereGeometry(0.6, 9, 7), 1: () => new T.OctahedronGeometry(0.75).scale(0.42, 1.5, 0.42), 2: petal, 4: () => new T.IcosahedronGeometry(1, 1) };
class Dust {
  constructor(sc, shape, n = 90) { this.n = n; this.L = []; this.i = 0; this.o = new T.Object3D(); this.q = new T.Quaternion(); const g = SHAPE[shape](), mk = (g, side, col) => { const m = new T.InstancedMesh(g, new T.MeshBasicMaterial({ side, color: col }), n); m.frustumCulled = false; m.count = 0; sc.add(m); return m; }; this.m = mk(g, T.DoubleSide, "#fff"); this.b = shape === 4 || !shape ? mk(g, T.BackSide, "#0b0507") : null; this.m.setColorAt(0, new T.Color()); this.shape = shape; }
  add(p, col, v, size, g, life) { if (this.L.length >= this.n) this.L.shift(); this.L.push({ p, col, v, size, g, a: 0, life, r: Math.random() * 6, w: (Math.random() - 0.5) * 9 }); }
  run(dt) {
    this.L = this.L.filter((q) => (q.a += dt) < q.life); const o = this.o; this.L.forEach((q, i) => { q.v.y += q.g * dt; q.v.multiplyScalar(1 - Math.min(0.9, dt * (this.shape === 4 ? 3.2 : 1.6))); q.p.addScaledVector(q.v, dt); const k = q.a / q.life, s = q.size * (this.shape === 4 ? (0.5 + k * 0.9) * Math.sqrt(1 - k) : 1 - k * k); o.position.copy(q.p); if (this.shape === 1) o.quaternion.setFromUnitVectors(V(0, 1, 0), q.v.clone().normalize()); else o.rotation.set(q.r + q.w * q.a, q.r * 2 + q.w * q.a * 0.7, q.r * 3); o.scale.setScalar(Math.max(1e-4, s)); o.updateMatrix(); this.m.setMatrixAt(i, o.matrix); this.m.setColorAt(i, q.col); if (this.b) { o.scale.setScalar(Math.max(1e-4, s) + 0.012); o.updateMatrix(); this.b.setMatrixAt(i, o.matrix); } });
    for (const m of [this.m, this.b]) if (m) { m.count = this.L.length; m.instanceMatrix.needsUpdate = true; } this.m.instanceColor.needsUpdate = true;
  }
}
const wave = () => { const m = new T.Mesh(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { k: { value: 1 }, c: { value: new T.Color() } }, vertexShader: "varying vec2 p;void main(){p=position.xy;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}", fragmentShader: "varying vec2 p;uniform float k;uniform vec3 c;void main(){float r=length(p);if(r>1.||r<k)discard;gl_FragColor=vec4(c,1.);}" })); m.visible = false; return m; };

/* ---- 舞台 ---- */
const steps = (K, stand) => { let q = { ...stand }; return K.map(([t, o, e]) => [t, (q = { ...q, ...o }), e]); }, ZERO = [0, 0, 0, 0, 0, 0, 1], blend = (p, q, e) => ZERO.map((z, j) => mix(p?.[j] ?? z, q?.[j] ?? z, e));
class Stage3 {
  constructor(id, A, bare = false) {
    const f = dye(id) || ((c) => c), F = (c) => f(c) || c; this.id = id; this.A = A; this.F = F; this.sc = new T.Scene(); this.d = new Figure(id); this.F0 = this.d.face; this.sc.add(this.d.g); if (!bare) this.sc.add((this.sky = sky(A, F))); this.rim = new T.Color(F(A.rim)); this.dust = {}; this.waves = Array.from({ length: 4 }, () => { const m = wave(); this.sc.add(m); return m; }); this.w = 0; this.r = Math.random;
    for (const s of [0, 1, 2, 4]) this.dust[s] = new Dust(this.sc, s); dyed(id, () => A.make?.(this)); this.keys = steps(A.keys, this.d.stand); this.reset();
  }
  reset() { this.fl = 0; this.jo = 0; this.done = 0; this.tb = 0; for (const s in this.dust) this.dust[s].L = []; for (const w of this.waves) w.visible = false; this.sfx = null; }
  jolt(v) { this.jo = Math.max(this.jo, v); } flash(v) { this.fl = Math.max(this.fl, v); } sound(n) { this.sfx?.(n); }
  beat(gap) { if (this.t - this.tb < gap && this.t >= this.tb) return false; this.tb = this.t; return true; }
  ring(p, col, size, life = 0.5) { const m = this.waves[this.w++ % 4]; m.position.set(...p); m.material.uniforms.c.value.set(this.F(col)); m.a = 0; m.life = life; m.size = size; m.visible = true; }
  puff(p, n, { col, v = 2, size = 0.1, shape = 0, g = 0, up = 0, wide = 0, life = 0.9 }) { const C = col.map((c) => new T.Color(this.F(c))); for (let i = 0; i < n; i++) { const a = this.r() * 6.283, b = Math.acos(this.r() * 2 - 1), s = v * (0.35 + this.r() * 0.8); this.dust[shape].add(V(p[0] + (this.r() - 0.5) * 2 * wide, p[1] + (this.r() - 0.5) * wide * 0.4, p[2] + (this.r() - 0.5) * wide), C[i % C.length], V(Math.cos(a) * Math.sin(b) * s, Math.abs(Math.cos(b)) * s * 0.7 + up * (0.4 + this.r()), Math.sin(a) * Math.sin(b) * s * 0.7), size * (0.55 + this.r() * 0.7), g, life * (0.6 + this.r() * 0.6)); } }
  // 姿勢を人形へ。x y z yaw tilt roll だけ全体、残りは骨。息づかい(life)を足す
  put(o) { const g = this.d.g; g.position.set(o.x || 0, o.y || 0, o.z || 0); g.rotation.set(o.tilt || 0, o.yaw || 0, o.roll || 0, "YXZ"); const w = Math.sin(this.t * 2.1), L = this.A.life ? this.A.life(this, this.t) : { chest: [0.025 * w, 0, 0], head: [-0.02 * w, 0.02 * Math.sin(this.t * 1.3), 0] }, v = { ...o }; for (const k in L) { const a = o[k] || []; v[k] = ZERO.map((z, j) => (a[j] ?? z) + (j < 6 ? L[k][j] || 0 : 0)); } this.d.set(v, this.dt); }
  pose(t) { const K = this.keys; let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; const [t0, a] = K[i], n = K[i + 1]; if (!n) return this.put(a); const x = cl((t - t0) / (n[0] - t0)), e = n[2] === "in" ? x * x * x : n[2] === "back" ? 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2 : x * x * (3 - 2 * x), b = n[1], o = {}; for (const k in b) o[k] = Array.isArray(b[k]) ? blend(a[k], b[k], e) : mix(a[k] || 0, b[k], e); this.put(o); }
  eye(t) { const K = this.A.cam; let i = 0; while (i < K.length - 1 && t >= K[i + 1][0]) i++; const a = K[i], b = K[Math.min(i + 1, K.length - 1)], x = b === a ? 0 : cl((t - a[0]) / (b[0] - a[0])), e = b[0] - a[0] < 0.4 ? 1 - (1 - x) ** 3 : x * (2 - x), F = this.F0.toArray(), g = (n) => a[n].map((v, j) => mix(v + (a[4] ? F[j] : 0), b[n][j] + (b[4] ? F[j] : 0), e)), s = this.jo, w = () => (this.r() - 0.5) * s; cam.position.set(...g(1)).add(V(w(), w(), 0)); cam.up.set(0, 1, 0); cam.lookAt(V(...g(2)).add(V(w(), w(), 0))); cam.rotateZ(mix(a[3] || 0, b[3] || 0, e)); }
  step(t, dt) {
    this.t = t; this.dt = dt; this.pose(t); this.d.g.updateMatrixWorld(true); this.A.tick?.(this, t, dt); const on = this.A.on || []; while (this.done < on.length && t >= on[this.done][0]) on[this.done++][1](this);
    this.fl = Math.max(0, this.fl - dt * 5.5); this.jo = Math.max(0, this.jo - dt * (0.12 + this.jo * 3.5)); for (const s in this.dust) this.dust[s].run(dt); this.eye(t); for (const w of this.waves) if (w.visible) { w.a += dt; const k = w.a / w.life; if (k >= 1) { w.visible = false; continue; } w.scale.setScalar(w.size * (1 - (1 - k) ** 3)); w.material.uniforms.k.value = 0.72 + 0.28 * k; w.quaternion.copy(cam.quaternion); }
    U.flash.value = this.fl; U.rim.value.copy(this.rim); if (this.sky) { const q = this.sky.material.uniforms; q.t.value = t; q.asp.value = cam.aspect; q.k.value = cl(1 - Math.abs(t - 1.15) * 2.2) + (t < 0.25 ? 0.6 : 0); }
  }
  free() { this.A.end?.(this); this.sc.traverse((o) => { o.geometry?.dispose(); for (const m of [o.material].flat()) if (m) { m.map?.dispose(); for (const u of Object.values(m.uniforms || {})) u.value?.isTexture && u.value.dispose(); m.dispose(); } o.isInstancedMesh && o.dispose(); }); this.d.free(); }
}
// 形、色、動きを読みこんでから舞台を作る
async function ready(id) { if (sets.has(id)) return sets.get(id); const k = kin(id), [a] = await Promise.all([k === "dai" ? { default: DAI } : import(`./act/${k}.js`), load(id)]); if (sets.has(id)) return sets.get(id); if (!boot()) return null; const S = new Stage3(id, a.default, k === "dai"); sets.set(id, S); return S; }
const paint = (S) => gl.render(S.sc, cam);
// 先に作って1回描いておく。打った瞬間に引っかからない
export async function warm(ids) {
  if (!boot()) return false; await document.fonts?.load("84px Fude", "般若観自在").catch(() => {}); for (const id of ids) { if (sets.has(id) || dead) continue; const S = await ready(id).catch(() => null); if (!S) continue; const hid = []; S.sc.traverse((o) => { if (!o.visible) { hid.push(o); o.visible = true; } }); S.step(0, 0); size(48, 48); paint(S); for (const o of hid) o.visible = false; S.reset(); await new Promise((r) => setTimeout(r, 60)); } return !dead;
}
// 途中でやめる時に、流れているものを片づける
export function cancel() { for (const e of document.querySelectorAll(".c3,.c3s")) e.remove(); }
export const able = (id) => !dead && !!gl && sets.has(id);
export function drop() { cancel(); for (const S of sets.values()) S.free(); sets.clear(); if (gl) { const g = gl; gl = null; g.domElement.remove(); g.dispose(); if (!dead) g.forceContextLoss(); } dead = false; }

/* ---- 奥義のカットイン。2.5秒。押すと飛ばせる ---- */
export const LEN = 2.5; // 秒。ここを変えれば全員の長さがそろって変わる
export function play(id, { host, name, text, tag = "奥義", sfx = () => {}, len = LEN }) {
  const S = able(id) && sets.get(id); if (!S) return null; S.reset(); const wide = innerWidth > innerHeight * 1.15, e = el("div", "c3" + (wide ? " wide" : ""), `<i class="b1"></i><div class="v"></div><i class="b2"></i><div class="nm"><small>${tag}</small><b>${letters(name)}</b><p>${text}</p></div><em>押すと飛ばす</em>`), box = e.children[1]; e.style.cssText = `--a:${S.F(S.A.c[0])};--b:${S.F(S.A.c[1])};--g:${S.F(S.A.c[2])};--n:${[...name].length};--s:${len / 3}s`; box.append(gl.domElement); host.append(e); const w = box.clientWidth, h = box.clientHeight; size(w, h);
  let t = 0, last = 0, out = 0, end; const H = [[0, "cut_in"], [1.24, "cut_name"], [1.04, "u_" + kin(id)]], T0 = performance.now(), fin = new Promise((r) => (end = r)); let n = 0; e.addEventListener("pointerdown", (v) => { v.stopPropagation(); if (t > 0.2) out ||= t; }); for (const k of ["pointerup", "click"]) e.addEventListener(k, (v) => v.stopPropagation());
  const loop = (now) => {
    const dt = Math.min(0.05, last ? (now - last) / 1000 : 0) * (3 / len); last = now; t += dt; if (dead || !e.isConnected) { e.remove(); return end(); } while (n < H.length && t >= H[n][0]) { if (!out) sfx(H[n][1]); n++; }
    S.step(t, dt); paint(S); if (t > 2.78) out ||= t; if (out && !e.classList.contains("out")) e.classList.add("out"); if ((out && t > out + 0.2) || performance.now() - T0 > 6000) { e.remove(); return end(); } requestAnimationFrame(loop);
  }; requestAnimationFrame(loop); return fin;
}

/* ---- 大天狗 ---- */
const DAI = {
  c: ["#120608", "#8a1420", "#ffcf2e"], rim: "#ffcf2e", 
  keys: [[0, {}]], cam: [[0, [0, 0.5, 3.2], [0, 0.45, 0], 0]],
};
const setKeys = (S, keys, cam3, on = []) => { S.keys = steps(keys, S.d.stand); S.A = { ...DAI, cam: cam3, on }; S.reset(); };
// 出来事の絵の中に立つ姿。g へ写す
export function portrait(g, x, y, w, h, t, r = 1.5) { const S = able("dai") && sets.get("dai"); if (!S) return false; const s = Math.sin; if (S.mode !== "stand") { S.mode = "stand"; setKeys(S, [[0, {}]], [[0, [0, 0.12, 3.6], [0, 0.12, 0], 0]]); } S.keys[0][1] = { yaw: -0.38 + 0.16 * s(t * 0.5), y: 0.03 * s(t * 1.7), arm: 0.35 + 0.2 * s(t * 1.1), a: [0.2 + 0.1 * s(t * 1.1), -0.35, 0, 10], h: [0.04 * s(t * 0.9), 0.14 * s(t * 0.6), 0.05 * s(t * 0.8), 0], rage: 0.4 + 0.4 * s(t * 0.8), mouth: t % 5 > 4.2 ? 1 : 0 }; size(w, h, r); S.step(t, 0.03); paint(S); g.drawImage(gl.domElement, x, y, w, h); return true; }
// 天狗札。大天狗が横切って札をさらう。約1秒。遊びは止めない
export function swoop({ host, y, h, left = false }) {
  const S = able("dai") && sets.get("dai"); if (!S) return false; S.mode = "swoop"; const s = left ? -1 : 1; setKeys(S, [[0, { x: -3.2 * s, y: 0.7, z: -0.4, yaw: 0.9 * s, roll: -0.5 * s, lean: 1.6, rage: 1.2, arm: 0.2 }], [0.42, { x: 0, y: 0, z: 0.5, yaw: -0.2 * s, roll: -0.1 * s, lean: 0.6, arm: 1.3, mouth: 1, a: [0.2, -0.4, 0, 20] }], [0.64, { x: 0.3 * s, arm: 0.2, a: [0.9, -0.5, -0.5, 30], lean: 1.6 }], [1.02, { x: 3.8 * s, y: 1.0, z: -0.4, yaw: 0.8 * s, roll: -0.6 * s }, "in"]], [[0, [0, 0.0, 3.4], [0, 0.05, 0], 0]], [[0.45, (S) => S.puff([0, 0, 0.4], 26, { col: ["#17131c", "#ffffff", "#e01b26"], v: 2.6, size: 0.13, shape: 2, g: -0.5, life: 0.7 })]]);
  const e = el("div", "c3s"); e.style.cssText = `top:${y}px;height:${h}px`; e.append(gl.domElement); host.append(e); size(e.clientWidth, h, 1.25); let t = 0, last = 0; const loop = (now) => { const dt = Math.min(0.05, last ? (now - last) / 1000 : 0); last = now; t += dt; if (t > 1.1 || dead || !e.isConnected) return e.remove(); S.step(t, dt); paint(S); requestAnimationFrame(loop); }; requestAnimationFrame(loop); return true;
}
// 確かめ用。t 秒の絵をそのまま描く
export async function still(id, t, w, h) { const S = await ready(id); S.reset(); size(w, h); for (let x = 0; x < t; x += 1 / 40) S.step(x, 1 / 40); S.step(t, 0.001); paint(S); return gl.domElement; }
