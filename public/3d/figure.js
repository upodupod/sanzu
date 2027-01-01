// 彫った立体の人形。形は m/<名前>.bin(models/sculpt/ で焼いたもの)、色と顔の絵は m/<名前>.js
import { T, U, V, color, dyed } from "./base.js";
import { Pen } from "../paper.js";
import { dye, kin } from "../skin.js";
import { give } from "../spare.js";
export const SCALE = 0.0062, FOOT = -0.92; const MAXB = 48, MAXM = 28;
const SKIN = `uniform vec4 B[${MAXB * 3}];attribute vec4 a4,b4;uniform vec3 o3,s3;vec3 at(vec3 p,float w,vec4 A,vec4 b,vec4 c){vec4 q=vec4(p,w);return vec3(dot(A,q),dot(b,q),dot(c,q));}
vec3 bend(vec3 p,float w){int i=int(a4.z+.5)*3,j=int(a4.w+.5)*3;vec3 a=at(p,w,B[i],B[i+1],B[i+2]);if(b4.x<.5)return a;return mix(a,at(p,w,B[j],B[j+1],B[j+2]),b4.x/255.);}`;
const VERT = `${SKIN}uniform vec3 C[${MAXM}],S[${MAXM}];uniform vec4 G[${MAXM}];varying vec3 vN,vE,vC,vS;varying vec4 vG;varying vec3 vA;varying vec2 vU;
void main(){int m=int(a4.x+.5);vC=C[m];vS=S[m];vG=G[m];vU=uv;vec3 p=bend(position*s3+o3,1.);vA=vec3(a4.y/255.,b4.y/255.,p.y/330.);vec4 q=modelViewMatrix*vec4(p,1.);vN=normalMatrix*bend(normal,0.);vE=-q.xyz;gl_Position=projectionMatrix*q;}`;
// 3段の影。くぼみ(vA.x)はいつも影に落ちる。後ろからの光でふちが光る
const FRAG = `uniform sampler2D map;uniform vec3 L,rim,back;uniform float flash;varying vec3 vN,vE,vC,vS;varying vec4 vG;varying vec3 vA;varying vec2 vU;
void main(){vec4 t=texture2D(map,vU)*vA.y;vec3 b=vC*(1.-t.a)+t.rgb;if(vG.y>1.5){float c=floor(vU.x*7.),q=abs(fract(vU.x*7.)-.5),h=fract(sin(c*12.9+3.)*43.7);b=mix(b,b*vec3(.74,.68,.88),step(q,.13*min(1.,(1.-vU.y)*2.4))*step(.06+h*.24,vU.y)*step(vU.y,.55+h*.35));}else if(vG.y>.5){gl_FragColor=vec4(mix(b,vec3(1.),flash),1.);return;}vec3 N=normalize(vN)*(gl_FrontFacing?1.:-1.),E=normalize(vE);float n=dot(N,L)*.5+.5,k=n-(1.-vA.x)*.62,w=fwidth(k)+.006;
float l=smoothstep(-w,w,k-vG.w),d=smoothstep(-w,w,k-.16);vec3 s=b*vS,c=mix(mix(s*vec3(.62,.54,.7),s,d),b,l);c=mix(c,min(b*1.14+.05,vec3(1.)),smoothstep(-w,w,k-.86)*.8*step(b.g,.85));c*=mix(vec3(.84,.76,.92),vec3(1.),smoothstep(-.05,.5,vA.z));
float g=dot(reflect(-L,N),E);c=mix(c,vec3(1.),smoothstep(vG.z,vG.z+.03,g)*vG.x*l);float f=1.-max(dot(N,E),0.),r=smoothstep(.5,.58,f+vA.x*.12-.12)*smoothstep(.0,.12,dot(N,back))*smoothstep(.25,.6,vA.x);c=mix(c,rim,r*.92);float r2=smoothstep(.62,.7,f)*smoothstep(.1,.25,dot(N,vec3(.8,-.35,-.3)))*vA.x;c+=s*.5*r2;gl_FragColor=vec4(mix(c,vec3(1.),flash),1.);}`;
const HULL = `${SKIN}uniform float w,k;varying float vF;void main(){vec4 q=modelViewMatrix*vec4(bend(position*s3+o3,1.),1.);vec3 n=normalize(normalMatrix*bend(normal,0.));vF=dot(n,normalize(-q.xyz));q.xyz+=n*w*k*(b4.z/100.)*(.35-q.z);gl_Position=projectionMatrix*q;}`;
const BACK = V(-0.72, 0.42, -0.55).normalize();
const files = new Map(), looks = new Map();
export function load(id) { const k = kin(id); if (!files.has(k)) { const p = Promise.all([import(`./m/${k}.js`), fetch(new URL(`./m/${k}.bin`, import.meta.url)).then(async (r) => { if (!r.ok) throw 0; const b = await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer(); return parse(b); })]).then(([m, g]) => { looks.set(k, { m, g }); return true; }); p.catch(() => files.delete(k)); files.set(k, p); } return files.get(k); }
export const ready = (id) => looks.has(kin(id));
function parse(b) { const n = new DataView(b).getUint32(0, true), h = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let o = 4 + n; const cut = (C, k) => { const a = new C(b, o, k); o += k * C.BYTES_PER_ELEMENT; return a; }; return { h, p: cut(Uint16Array, h.v * 4), n: cut(Int8Array, h.v * 4), u: cut(Uint16Array, h.v * 2), a: cut(Uint8Array, h.v * 4), c: cut(Uint8Array, h.v * 4), i: cut(h.wide ? Uint32Array : Uint16Array, h.n) }; }
const mulc = (c, s) => new T.Color(c.r * s[0], c.g * s[1], c.b * s[2]);
export class Figure {
  constructor(id) {
    this.id = id; this.cls = kin(id); const { m, g } = looks.get(this.cls), h = (this.h = g.h); this.g = new T.Group(); this.in = new T.Group(); this.g.add(this.in); this.in.scale.setScalar(SCALE); this.in.position.set(0, FOOT, 0);
    const G = new T.BufferGeometry(); G.setAttribute("position", new T.BufferAttribute(g.p, 4, true)); G.setAttribute("normal", new T.BufferAttribute(g.n, 4, true)); G.setAttribute("uv", new T.BufferAttribute(g.u, 2, true)); G.setAttribute("a4", new T.BufferAttribute(g.a, 4)); G.setAttribute("b4", new T.BufferAttribute(g.c, 4)); G.setIndex(new T.BufferAttribute(g.i, 1)); this.geo = G;
    this.bones = h.bones.map((b) => ({ ...b, p: V(...b.p), m: new T.Matrix4(), r: null })); this.by = new Map(this.bones.map((b) => [b.n, b])); this.B = Array.from({ length: MAXB * 3 }, () => new T.Vector4()); this.bones.forEach((_, i) => this.row(i, new T.Matrix4()));
    const C = [], S = [], Q = []; dyed(id, () => { for (let i = 0; i < MAXM; i++) { const l = m.look[h.mats[i]] || {}, q = typeof l === "string" ? { c: l } : l; C.push(color(q.c || "#888")); S.push(q.s ? (Array.isArray(q.s) ? new T.Color(...q.s) : color(q.s)) : new T.Color(0.6, 0.42, 0.64)); Q.push(new T.Vector4(q.gloss || 0, q.glow ? 1 : q.hair ? 2 : 0, 1 - (q.wide ?? 0.05), q.lit ?? 0.44)); } });
    this.tex = this.paint(m.paint || {}); const B = { value: this.B }, o3 = { value: V(...h.bb.map((q) => q[0])) }, s3 = { value: V(...h.bb.map((q) => q[1])) };
    const fill = new T.ShaderMaterial({ side: T.DoubleSide, uniforms: { B, o3, s3, C: { value: C }, S: { value: S }, G: { value: Q }, map: { value: this.tex }, L: U.L, rim: U.rim, back: { value: BACK }, flash: U.flash }, vertexShader: VERT, fragmentShader: FRAG });
    const hull = (w, c, x = {}) => new T.ShaderMaterial({ side: T.BackSide, uniforms: { B, o3, s3, w: { value: w }, k: U.thick, c: { value: new T.Color(c) }, flash: U.flash }, vertexShader: HULL, fragmentShader: "uniform vec3 c;uniform float flash;varying float vF;void main(){if(vF>.06)discard;gl_FragColor=vec4(mix(c,vec3(1.),flash),1.);}", ...x });
    for (const [mt, ro] of [[hull(0.0092, "#ffffff", { depthTest: false, depthWrite: false }), -1], [fill, 0], [hull(0.0034, "#0b0507"), 0]]) { const o = new T.Mesh(G, mt); o.frustumCulled = false; o.renderOrder = ro; this.in.add(o); }
    this.stand = m.stand || {}; this.set(this.stand, 0);
  }
  paint(D) { const h = this.h, c = Object.assign(document.createElement("canvas"), { width: h.size[0], height: h.size[1] }), g = c.getContext("2d"); g.lineJoin = g.lineCap = "round"; for (const r of h.reg) { const f = D[r.n]; if (!f) { console.warn("絵がない:", this.cls, r.n); continue; } g.save(); g.beginPath(); g.rect(r.x, r.y, r.w, r.h); g.clip(); g.translate(r.x + 3 - r.u[0] * r.z, r.y + 3 - r.u[1] * r.z); g.scale(r.z, r.z); for (const n of r.c ? [-1, 0, 1] : [0]) { g.save(); g.translate(n * r.c, 0); const p = new Pen(g, dye(this.id)); p.bank = null; f(p, r); g.restore(); } g.restore(); } const t = new T.CanvasTexture(c); t.onUpdate = () => give(c); /* 端末に渡したら元の絵は要らない */ t.colorSpace = T.NoColorSpace; t.anisotropy = 4; t.premultiplyAlpha = true; t.flipY = false; return t; }
  row(i, m) { const e = m.elements; this.B[i * 3].set(e[0], e[4], e[8], e[12]); this.B[i * 3 + 1].set(e[1], e[5], e[9], e[13]); this.B[i * 3 + 2].set(e[2], e[6], e[10], e[14]); }
  // v: { 骨の名前: [上下に回す, 左右に回す, かたむき, 横, 縦, 前へ, 大きさ] }。書かない骨は、もとの形のまま
  set(v, dt) {
    const e = new T.Euler(), q = new T.Quaternion(), t = V(), s = V(), I = new T.Matrix4(); this.v = v;
    this.bones.forEach((b, i) => {
      const r = v[b.n], k = r ? r[6] ?? 1 : 1; e.set(r?.[0] || 0, r?.[1] || 0, r?.[2] || 0, "YXZ"); q.setFromEuler(e); t.set(b.p.x + (r?.[3] || 0), b.p.y + (r?.[4] || 0), b.p.z + (r?.[5] || 0)); b.m.compose(t, q, s.setScalar(k)); b.m.multiply(I.makeTranslation(-b.p.x, -b.p.y, -b.p.z)); if (b.u >= 0) b.m.premultiply(this.bones[b.u].m);
      if (b.s && dt !== undefined) this.sway(b, dt); this.row(i, b.m);
    });
  }
  // 揺れもの。先っぽの重さが遅れてついてくる。s: [先の場所x, y, z, かたさ, 風]
  sway(b, dt) { const [x, y, z, k = 60, w = 0] = b.s, tip = V(x, y, z).applyMatrix4(b.m), o = b.p.clone().applyMatrix4(b.m); if (!b.r || dt <= 0) { b.r = { p: b.r?.p && dt <= 0 ? b.r.p : tip.clone(), v: V(), t: Math.random() * 9 }; if (dt <= 0) return; } const R = b.r; R.t += dt; const n = Math.max(1, Math.ceil(dt / 0.012)), d = dt / n; for (let i = 0; i < n; i++) { R.v.addScaledVector(tip.clone().sub(R.p), k * d); if (w) R.v.x += Math.sin(R.t * 3.1 + x) * w * d; R.v.multiplyScalar(Math.exp(-d * 6)); R.p.addScaledVector(R.v, d); } const a = tip.clone().sub(o), c = R.p.clone().sub(o); if (c.lengthSq() < 1) return; a.normalize(); c.normalize(); const T1 = new T.Matrix4().makeTranslation(o.x, o.y, o.z), T2 = new T.Matrix4().makeTranslation(-o.x, -o.y, -o.z); b.m.premultiply(T2).premultiply(new T.Matrix4().makeRotationFromQuaternion(new T.Quaternion().setFromUnitVectors(a, c))).premultiply(T1); }
  // 骨についた点(もとの形での場所)が、いまどこにあるか
  spot(n, x = 0, y = 0, z = 0) { const b = this.by.get(n) || this.bones[0]; return this.in.localToWorld(V(x, y, z).applyMatrix4(b.m)); }
  get face() { return V(0, 256 * SCALE + FOOT, 0.3); }
  free() { this.geo.dispose(); this.tex.dispose(); for (const o of this.in.children) o.material.dispose(); }
}
