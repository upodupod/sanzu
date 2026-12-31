import { T, seq } from "../base.js";
import { cl, k3, sin } from "../acts.js";
// 風の刃。三日月の形
const moon = (r, w, col) => { const s = new T.Shape(), n = 28; for (let i = 0; i <= n; i++) { const a = -1.15 + (i / n) * 2.3; s[i ? "lineTo" : "moveTo"](Math.sin(a) * r, Math.cos(a) * r); } for (let i = n; i >= 0; i--) { const a = -1.15 + (i / n) * 2.3, q = r - w * Math.cos(a * 1.36) ** 1.4; s.lineTo(Math.sin(a) * q, Math.cos(a) * q); } return new T.Mesh(new T.ShapeGeometry(s), new T.MeshBasicMaterial({ color: col, side: T.DoubleSide, transparent: true, depthWrite: false })); };
const BL = [[0.98, 0.5, -0.7, 1.0], [1.04, -0.35, 0.65, 1.25], [1.12, 0.15, -2.4, 0.95]];
export default {
  c: ["#02161a", "#0a7a68", "#e8fff6"], rim: "#fff4d4", ray: 0.9,
  make(S) { S.cut = BL.map(([, , r, s]) => { const g = new T.Group(); g.add(moon(1, 0.36, "#04161a"), moon(0.975, 0.3, S.F("#19e0a8")), moon(0.955, 0.15, "#ffffff")); g.children.forEach((m, i) => { m.position.z = i * 0.004; m.renderOrder = 20 + i; }); g.rotation.z = r; g.s = s; S.sc.add(g); return g; }); },
  keys: [
    [0, { yaw: 0.95, y: -0.02, head: [0.34, 0.2, 0.05], chest: [0.12, 0, 0], jaw: [0, 0, 0], wingA: [0, 0.8, 0.1], wingB: [0, -0.8, -0.1], armA: [0.5, 0.2, 0.5], foreA: [-0.6, 0.2, 0], armB: [0.9, -0.2, -0.4], foreB: [-0.7, 0, 0], staff: [0.7, 0, 0] }],
    [0.34, { yaw: 0.72, head: [0.02, -0.12, -0.04], wingA: [0, 0.2, 0.55], wingB: [0, -0.2, -0.55] }, "back"],
    [0.6, { yaw: 0.66, head: [0.06, -0.12, -0.04], jaw: [0.34, 0, 0] }],
    [0.84, { yaw: 0.5, y: -0.16, z: -0.5, tilt: 0.36, jaw: [0, 0, 0], head: [-0.3, -0.3, 0], chest: [0.3, 0.3, 0], armA: [0.9, 0.3, 0.7], foreA: [-0.9, 0, 0], armB: [0.7, -0.3, -0.7], foreB: [-0.8, 0, 0], legA: [-0.7, 0.3, 0.1], legB: [0.5, -0.3, -0.1], wingA: [-0.3, 0.9, 0.95], wingB: [-0.3, -0.9, -0.95] }],
    [0.93, { x: 1.9, y: 0.25, z: 1.7, yaw: 1.2, roll: -0.5 }, "in"],
    [0.94, { x: -1.9, y: 0.7, z: -2.6, yaw: 0.5, roll: 0.4, tilt: 0.5, wingA: [0, 0.9, 0.4], wingB: [0, -0.9, -0.4] }],
    [1.08, { x: 0.02, y: 0.06, z: 0.66, yaw: -0.1, roll: -0.16, tilt: 0.42, jaw: [0.5, 0, 0], head: [-0.42, 0, 0.06], chest: [0.1, 0.42, 0.05], armA: [-1.05, -0.1, 0.62], foreA: [-0.5, 0.1, 0], fan: [0.15, 0, -0.45], armB: [0.2, -0.6, -1.15], foreB: [-1.2, 0, 0], staff: [0.5, 0, 0.5], legA: [0.5, 0.2, 0.16], legB: [0.95, -0.2, -0.16], wingA: [0.06, -0.25, -0.02], wingB: [0.06, 0.25, 0.02], tipA: [0, -0.2, 0.05], tipB: [0, 0.2, -0.05] }, "back"],
    [1.7, { z: 0.74, roll: -0.1, wingA: [0.06, -0.1, 0.24], wingB: [0.06, 0.1, -0.24], armA: [-0.95, -0.1, 0.66], fan: [0.15, 0, -0.3] }],
    [2.02, { x: 0, y: 0, z: 0, yaw: 0.38, roll: 0, tilt: 0, jaw: [0, 0, 0], head: [0.0, -0.14, -0.05], chest: [-0.04, 0.02, 0], armA: [0.1, 0.3, 1.0], foreA: [-1.5, 0.45, 0], fan: [0.6, 1.11, -0.72], armB: [0, -0.2, -0.75], foreB: [-1.45, -0.7, 0], staff: [0.43, -0.68, 0.19], legA: [0, 0.35, 0.16], legB: [0, -0.35, -0.16], wingA: [0, 0.05, 0.4], wingB: [0, -0.05, -0.4], tipA: [0, 0, 0], tipB: [0, 0, 0] }, "back"],
    [3, { yaw: 0.3, wingA: [0, 0.05, 0.28], wingB: [0, -0.05, -0.28] }],
  ],
  cam: [[0, [0.36, -0.2, 1.62], [0.26, -0.04, 0.1], 0.14, "f"], [0.6, [0.2, -0.14, 1.36], [0.24, -0.05, 0.1], 0.02, "f"], [0.84, [0.05, 0.1, 3.0], [0, -0.05, 0], 0.08], [1.08, [0, -0.36, 4.3], [0.02, 0.2, 0.2], 0.12], [1.7, [0.05, -0.28, 4.0], [0.02, 0.22, 0.2], 0.05], [2.02, [0, -0.1, 4.3], [-0.04, 0.3, 0], -0.04], [3, [-0.12, -0.05, 4.05], [-0.04, 0.3, 0], -0.02]],
  on: [[0.34, (S) => S.puff([0, 0.6, -0.5], 14, { col: ["#19c9a0", "#ffffff", "#1b4a60"], v: 1.6, size: 0.12, shape: 2, wide: 0.7, g: -0.3 })],
    [0.92, (S) => { S.flash(0.5); S.puff([0.8, 0.2, 0.8], 22, { col: ["#19c9a0", "#ffffff"], v: 3.2, size: 0.13, shape: 2 }); }],
    [1.06, (S) => { S.jolt(0.2); S.flash(0.7); S.ring([0, 0.2, -0.3], "#e8fff6", 3.2); S.ring([0, 0.2, -0.3], "#19e0a8", 2.1); S.puff([0, 0.2, 0.2], 46, { col: ["#19c9a0", "#ffffff", "#1b4a60"], v: 3.8, size: 0.15, shape: 2, g: -0.7, life: 1.3 }); }],
    [2.0, (S) => { S.jolt(0.05); S.puff([0, -0.8, 0.1], 18, { col: ["#d9fff2", "#9fd8c4"], v: 1.8, size: 0.15, shape: 4, wide: 0.6 }); S.puff([0, 0.9, 0.2], 18, { col: ["#19c9a0", "#ffffff"], v: 1, size: 0.12, shape: 2, g: -0.7, wide: 1, life: 1.6 }); }]],
  tick(S, t) { S.cut.forEach((g, i) => { const [t0, x, , s] = BL[i], k = cl((t - t0) / 0.42); g.visible = k > 0 && k < 1; const e = k3(k, 0, 1); g.scale.setScalar(s * (0.5 + e * 1.5)); g.position.set(x * (0.4 + e), 0.15, 0.95 + e * 0.7); g.children.forEach((m) => (m.material.opacity = Math.min(1, (1 - k) * 2.4))); }); },
  life: (S, t) => { const w = sin(t * 5.2); return { chest: [0.02 * w, 0, 0], head: [-0.02 * w, 0, 0], wingA: [0, 0, 0.05 * w], wingB: [0, 0, -0.05 * w] }; },
};
