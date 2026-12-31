// 立体の土台。墨のふちどり、2段の影、網点。小道具の形
import * as T from "./three.js";
import { dye } from "../skin.js";
T.ColorManagement.enabled = false;
export const INK = "#0b0507", V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z), Y = V(0, 1, 0), TAU = Math.PI * 2, seq = (n) => Array.from({ length: n }, (_, i) => i);
export const U = { L: { value: V(0.5, 0.62, 0.6).normalize() }, rim: { value: new T.Color("#ff3a4a") }, flash: { value: 0 }, dot: { value: 5 }, thick: { value: 1 } };
// 色違い。いま作っている人の染め粉
let D = null; export const dyed = (id, f) => { D = dye(id); try { return f(); } finally { D = null; } }; export const hue = (c, main) => (D ? D(c, main) || c : c);
export const color = (c) => { const q = hue(c), m = /rgba?\(([^)]+)\)/.exec(q); return m ? new T.Color(...m[1].split(",").slice(0, 3).map((v) => +v / 255)) : new T.Color(q); };
const VERT = "varying vec3 vN,vE,vC;varying vec2 vU;attribute vec3 tint;void main(){vU=uv;vC=tint;vec4 q=vec4(position,1.);vec3 n=normal;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;n=mat3(instanceMatrix)*n;\n#endif\nvec4 m=modelViewMatrix*q;vN=normalMatrix*n;vE=-m.xyz;gl_Position=projectionMatrix*m;}";
const LIGHT = `uniform vec3 L,rim;uniform float flash,dot_;varying vec3 vN,vE,vC;varying vec2 vU;
vec3 shade(vec3 b){vec3 N=normalize(vN)*(gl_FrontFacing?1.:-1.),E=normalize(vE);float n=dot(N,L);vec2 q=fract(mat2(.8,.6,-.6,.8)*gl_FragCoord.xy/dot_)-.5;
float k=smoothstep(0.,.03,n-.16),h=step(length(q),clamp((n+.3)*1.5,0.,.72));vec3 d=b*vec3(.52,.36,.56)+vec3(.012,0.,.02);vec3 c=mix(mix(d*.6,d,h),b,k);
c=mix(c,min(b*1.16+.1,vec3(1.)),step(.93,n)*.75);float s=smoothstep(.955,.965,dot(reflect(-L,N),E));c+=s*.32*k;float r=smoothstep(.56,.62,1.-max(dot(N,E),0.))*smoothstep(-.05,.05,dot(N,normalize(vec3(-.85,.2,-.2))));c=mix(c,rim,r*.8);return mix(c,vec3(1.),flash);}`;
const base = () => ({ L: U.L, rim: U.rim, flash: U.flash, dot_: U.dot });
export const ink = (map, side = T.FrontSide) => new T.ShaderMaterial({ side, uniforms: { ...base(), map: { value: map || null } }, vertexShader: VERT, fragmentShader: `${LIGHT}${map ? "uniform sampler2D map;" : ""}void main(){gl_FragColor=vec4(shade(${map ? "texture2D(map,vU).rgb" : "vC"}),1.);}` });
// 2Dの絵を貼った面。影と光は絵の中にあるので、立体の分だけ軽く足す
export const skin = (map, side = T.FrontSide) => new T.ShaderMaterial({ side, uniforms: { ...base(), map: { value: map } }, vertexShader: VERT, fragmentShader: `uniform vec3 L,rim;uniform float flash;uniform sampler2D map;varying vec3 vN,vE,vC;varying vec2 vU;
void main(){vec3 b=texture2D(map,vU).rgb,N=normalize(vN)*(gl_FrontFacing?1.:-1.),E=normalize(vE);float n=dot(N,L),k=smoothstep(-.02,.1,n-.12);vec3 c=mix(b*vec3(.6,.46,.66),b,k);c+=b*smoothstep(.8,.92,n)*.14;float s=smoothstep(.95,.97,dot(reflect(-L,N),E));c+=s*.16*k;float r=smoothstep(.6,.68,1.-max(dot(N,E),0.))*smoothstep(-.05,.1,dot(N,normalize(vec3(-.85,.2,-.2))));c=mix(c,rim,r*.5);gl_FragColor=vec4(mix(c,vec3(1.),flash),1.);}` });
// 影をつけない色(炎や光る字)
export const glow = (side = T.DoubleSide) => new T.ShaderMaterial({ side, uniforms: base(), vertexShader: VERT, fragmentShader: "uniform float flash;varying vec3 vC;void main(){gl_FragColor=vec4(mix(vC,vec3(1.),flash),1.);}" });
// ふちどり。画面の上でいつも同じ太さ
export const hull = (w, col) => new T.ShaderMaterial({ side: T.BackSide, uniforms: { w: { value: w }, c: { value: new T.Color(col) }, k: U.thick, flash: U.flash }, vertexShader: "attribute vec3 soft;uniform float w,k;void main(){vec4 q=vec4(position,1.);vec3 s=soft;\n#ifdef USE_INSTANCING\nq=instanceMatrix*q;s=mat3(instanceMatrix)*s;\n#endif\nvec4 m=modelViewMatrix*q;vec3 n=normalize(normalMatrix*s);m.xyz+=n*w*k*(.35-m.z);gl_Position=projectionMatrix*m;}", fragmentShader: "uniform vec3 c;uniform float flash;void main(){gl_FragColor=vec4(mix(c,vec3(1.),flash),1.);}" });
export const LINE = hull(0.0036, INK), PLAIN = ink(), GLOW = glow();
// 形の部品
export function tint(g, col) { g = g.index ? g.toNonIndexed() : g; const c = color(col), n = g.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); g.setAttribute("tint", new T.BufferAttribute(a, 3)); if (!g.attributes.uv) g.setAttribute("uv", new T.BufferAttribute(new Float32Array(n * 2), 2)); return g; }
const soft = (g) => { const p = g.attributes.position, n = g.attributes.normal, m = new Map(), key = (i) => `${Math.round(p.getX(i) * 400)},${Math.round(p.getY(i) * 400)},${Math.round(p.getZ(i) * 400)}`; for (let i = 0; i < p.count; i++) { const k = key(i), q = m.get(k) || [0, 0, 0]; q[0] += n.getX(i); q[1] += n.getY(i); q[2] += n.getZ(i); m.set(k, q); } const a = new Float32Array(p.count * 3); for (let i = 0; i < p.count; i++) { const q = m.get(key(i)), l = Math.hypot(...q) || 1; a.set([q[0] / l, q[1] / l, q[2] / l], i * 3); } g.setAttribute("soft", new T.BufferAttribute(a, 3)); return g; };
export const join = (L) => { const g = new T.BufferGeometry(); for (const k of ["position", "normal", "uv", "tint"]) { const a = new Float32Array(L.reduce((s, x) => s + x.attributes[k].array.length, 0)); let o = 0; for (const x of L) { a.set(x.attributes[k].array, o); o += x.attributes[k].array.length; } g.setAttribute(k, new T.BufferAttribute(a, k === "uv" ? 2 : 3)); } return soft(g); };
export const solid = (g, mat = PLAIN) => { const o = new T.Group(); o.add(new T.Mesh(g, mat), new T.Mesh(g, LINE)); return o; };
export const made = (L, mat) => solid(join(L.flat(9)), mat), lit = (L) => new T.Mesh(join(L.flat(9)), GLOW);
export const at = (g, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => g.applyMatrix4(new T.Matrix4().compose(V(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), typeof s === "number" ? V(s, s, s) : V(...s)));
export const ball = (r, col, x, y, z, s = 1, q = 16) => tint(at(new T.SphereGeometry(r, q, Math.round(q * 0.7)), x, y, z, 0, 0, 0, s), col);
export const cone = (r, h, col, x, y, z, dx, dy, dz, q = 6, sq = 1) => { const g = new T.ConeGeometry(r, h, q); g.translate(0, h / 2, 0); g.scale(1, 1, sq); g.applyQuaternion(new T.Quaternion().setFromUnitVectors(Y, V(dx, dy, dz).normalize())); g.translate(x, y, z); return tint(g, col); };
export const tube = (r0, r1, h, col, x = 0, y = 0, z = 0, rx = 0, rz = 0, q = 14, open = false) => tint(at(new T.CylinderGeometry(r1, r0, h, q, 1, open), x, y, z, rx, 0, rz), col);
export const box = (w, h, d, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => tint(at(new T.BoxGeometry(w, h, d), x, y, z, rx, ry, rz), col);
// 平たい板。絵の形をそのまま厚みのある札にする
export const plate = (pts, d, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1) => { const g = new T.ExtrudeGeometry(new T.Shape(pts.map(([x, y]) => new T.Vector2(x, y))), { depth: d, bevelEnabled: false }); g.translate(0, 0, -d / 2); return tint(at(g, x, y, z, rx, ry, rz, s), col); };
// 先細りの曲がった形(角、鼻、毛束)。cols が2色なら縞
export function horn(P, r0, r1, cols, n = 10, q = 8, flat = 1) {
  const c = new T.CatmullRomCurve3(P.map((p) => V(...p))), F = c.computeFrenetFrames(n), R = [], N = [], pos = [], nor = [], col = [], C = cols.map(color); const put = (v, m, k) => { pos.push(v.x, v.y, v.z); nor.push(m.x, m.y, m.z); col.push(k.r, k.g, k.b); };
  for (let i = 0; i <= n; i++) { const o = c.getPoint(i / n), r = r0 + ((r1 - r0) * i) / n; R.push([]); N.push([]); for (let k = 0; k <= q; k++) { const a = (k / q) * TAU, d = V().addScaledVector(F.normals[i], Math.cos(a)).addScaledVector(F.binormals[i], Math.sin(a) * flat); N[i].push(d.clone().normalize()); R[i].push(d.multiplyScalar(r).add(o)); } }
  for (let i = 0; i < n; i++) for (let k = 0; k < q; k++) { const z = C[i % C.length], A = [i, k], B = [i, k + 1], E = [i + 1, k], G = [i + 1, k + 1]; for (const [x, y] of [A, B, E, B, G, E]) put(R[x][y], N[x][y], z); }
  for (const [i, s] of [[0, -1], [n, 1]]) { const o = c.getPoint(i / n), t = F.tangents[i].clone().multiplyScalar(s), z = C[Math.min(i, n - 1) % C.length]; for (let k = 0; k < q; k++) { const [a, b] = s > 0 ? [k, k + 1] : [k + 1, k]; put(o, t, z); put(R[i][a], t, z); put(R[i][b], t, z); } }
  const g = new T.BufferGeometry(); for (const [k, a] of [["position", pos], ["normal", nor], ["tint", col]]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(a), 3)); g.setAttribute("uv", new T.BufferAttribute(new Float32Array((pos.length / 3) * 2), 2)); return g;
}
// 同じ形をたくさん並べる(火の蛇、水の柱)
export class Chain {
  constructor(n, L, light) { const g = join(L.flat(9)); this.n = n; this.g = new T.Group(); this.L = (light ? [GLOW] : [PLAIN, LINE]).map((m) => { const o = new T.InstancedMesh(g, m, n); o.frustumCulled = false; this.g.add(o); return o; }); this.o = new T.Object3D(); }
  set(i, p, s = 1, look) { const o = this.o; o.position.copy(p); o.scale.setScalar(Math.max(1e-4, s)); if (look) o.lookAt(look); o.updateMatrix(); for (const m of this.L) m.setMatrixAt(i, o.matrix); }
  done() { for (const m of this.L) m.instanceMatrix.needsUpdate = true; }
}
// 毎こま曲がる管(のびる首、火の大蛇)。cols は輪ごとの色、rad(k) は太さ
export class Hose {
  constructor(n, cols, rad, q = 12) { this.n = n; this.q = q; this.rad = rad; const I = [], N = n * (q + 1), c = cols.map(color), t = new Float32Array(N * 3); for (let i = 0; i < n; i++) for (let k = 0; k <= q; k++) { const z = c[i % c.length]; t.set([z.r, z.g, z.b], (i * (q + 1) + k) * 3); if (i < n - 1 && k < q) { const a = i * (q + 1) + k, b = a + q + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } } const g = (this.geo = new T.BufferGeometry()); g.setIndex(I); for (const k of ["position", "normal"]) g.setAttribute(k, new T.BufferAttribute(new Float32Array(N * 3), 3).setUsage(T.DynamicDrawUsage)); g.setAttribute("soft", g.attributes.normal); g.setAttribute("uv", new T.BufferAttribute(new Float32Array(N * 2), 2)); g.setAttribute("tint", new T.BufferAttribute(t, 3)); this.g = new T.Group(); this.g.add(new T.Mesh(g, PLAIN), new T.Mesh(g, LINE)); for (const m of this.g.children) m.frustumCulled = false; }
  set(at, end = 1) { const { n, q } = this, p = this.geo.attributes.position, m = this.geo.attributes.normal, u = V(), a = V(), b = V(); let o = at(0), last = null; for (let i = 0; i < n; i++) { const c = at((i / (n - 1)) * end), d = at(Math.min(1, ((i + 1) / (n - 1)) * end)); u.copy(d).sub(c); if (u.lengthSq() < 1e-9) u.copy(c).sub(o); u.normalize(); a.copy(last || (Math.abs(u.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0))).addScaledVector(u, -(last || (Math.abs(u.y) > 0.9 ? V(1, 0, 0) : V(0, 1, 0))).dot(u)).normalize(); last = a.clone(); b.crossVectors(u, a); const r = this.rad(i / (n - 1)); for (let k = 0; k <= q; k++) { const w = (k / q) * TAU, x = Math.cos(w), y = Math.sin(w), j = i * (q + 1) + k, nx = a.x * x + b.x * y, ny = a.y * x + b.y * y, nz = a.z * x + b.z * y; p.setXYZ(j, c.x + nx * r, c.y + ny * r, c.z + nz * r); m.setXYZ(j, nx, ny, nz); } o = c; } p.needsUpdate = m.needsUpdate = true; }
}
export const paper = (bg, draw, w = 512, h = w) => { const c = document.createElement("canvas"); c.width = w; c.height = h; const g = c.getContext("2d"); if (bg) { g.fillStyle = hue(bg); g.fillRect(0, 0, w, h); } g.translate(w / 2, h / 2); g.lineCap = g.lineJoin = "round"; draw(g); const t = new T.CanvasTexture(c); t.anisotropy = 4; t.colorSpace = T.NoColorSpace; return t; };
export const P = (g, d, f, w = 0, s = INK) => { const p = new Path2D(d); if (f) { g.fillStyle = hue(f); g.fill(p); } if (w) { g.lineWidth = w; g.strokeStyle = hue(s); g.stroke(p); } };
export const O = (g, x, y, rx, ry, f, w = 0, s = INK) => { g.beginPath(); g.ellipse(x, y, rx, ry, 0, 0, 7); if (f) { g.fillStyle = hue(f); g.fill(); } if (w) { g.lineWidth = w; g.strokeStyle = hue(s); g.stroke(); } };
export { T };
