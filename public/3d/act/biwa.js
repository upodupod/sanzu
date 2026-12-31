// 芳一「耳なしの経」。閉じた目が白く光ってひらき、大きなばちで一撃。経の輪が体を守る
import { T, seq } from "../base.js";
import { bk, cl, k3, mix, sin, cos, words } from "../acts.js";
const NO = [0, 0, 0, 0, 0, 0, 0], YES = [0, 0, 0, 0, 0, 0, 1];
const UP = { armA: [-0.53, -0.42, 1.29], foreA: [-0.29, 1.26, -1.43], handA: [-0.79, 2.29, -2.08] }, HIT = { armA: [-0.67, -0.02, -0.11, -4, 0, 12], foreA: [0.08, -0.13, -0.05], handA: [-0.84, 1.49, -1.94] }, REST = { armA: [-0.83, -0.26, 0.4, 0, 0, 7], foreA: [-0.08, 0.1, -0.38], handA: [-0.82, 0.9, -1.86] };
const TXT = "観自在菩薩行深般若波羅蜜多時照見五蘊皆空";
export default {
  c: ["#06041c", "#2a2590", "#c9c4ff"], rim: "#c9c4ff", ray: 0.3, sun: [0, 0.3, 0.32, "#5a54e8"],
  make(S) {
    S.ring3 = [0.98, 1.2, 1.42].map((r, i) => { const tx = words(TXT, 26, i % 2 ? "#ffcf2e" : "#e8e4ff"); tx.wrapS = T.RepeatWrapping; const m = new T.Mesh(new T.CylinderGeometry(r, r, r * 0.27, 48, 1, true), new T.MeshBasicMaterial({ map: tx, transparent: true, side: T.DoubleSide, depthWrite: false })); m.position.y = [-0.72, -0.1, 1.04][i]; m.rotation.z = [0.12, -0.16, 0.1][i]; m.rotation.x = [0.1, 0.34, -0.16][i]; m.sp = [0.9, -0.7, 0.5][i]; S.sc.add(m); return m; });
    // 音になって飛ぶ経の字
    S.oto = seq(10).map((i) => { const G = new T.PlaneGeometry(0.4, 0.46), u = G.attributes.uv, c = (48 + ((i * 7) % 26) * (2048 / 26)) / 2048; for (let n = 0; n < 4; n++) u.setX(n, c + (u.getX(n) - 0.5) * (96 / 2048)); const m = new T.Mesh(G, S.ring3[i % 3 ? 0 : 1].material); m.a = -0.5 + i * 0.66; m.r = 0.9 + ((i * 0.618) % 1) * 0.8; S.sc.add(m); return m; });
  },
  life: (S, t) => ({ chest: [0.025 * sin(t * 2.2), 0, 0], head: [-0.02 * sin(t * 2.2), 0, 0.02 * sin(t * 1.3)], ...(t > 1.12 && t < 1.42 ? { biwa: [0, 0, 0, 0.8 * sin(t * 90), 0.8 * cos(t * 80), 0] } : 0) }),
  keys: [
    [0, { yaw: 0.5, head: [0.2, 0.2, 0.1] }],
    [0.48, { yaw: 0.26, head: [0.08, 0.08, 0.06] }],
    [0.52, { hiraku: YES, toji: NO, head: [-0.04, 0.04, 0] }, "back"],
    [0.86, { yaw: 0.3, y: -0.03, root: [0.04, 0, 0], chest: [-0.1, 0.24, 0.04], head: [-0.06, -0.2, -0.08], legA: [-0.2, 0.16, 0.06], legB: [0.14, -0.2, -0.06], ...UP }],
    [1.05, { yaw: -0.16, y: -0.05, z: 0.12, chest: [0.26, -0.24, -0.06], head: [-0.34, 0.3, 0.06], maw: YES, jaw: NO, ...HIT }, "in"],
    [1.36, { chest: [0.22, -0.2, -0.05] }],
    [1.5, { yaw: 0.06, chest: [0.0, 0.14, 0.03], head: [-0.16, -0.04, -0.04], ...UP }],
    [1.62, { yaw: -0.12, chest: [0.22, -0.2, -0.05], head: [-0.3, 0.26, 0.05], ...HIT }, "in"],
    [1.76, { chest: [0.2, -0.18, -0.05] }],
    [1.82, { maw: NO, jaw: YES }],
    [2.05, { yaw: 0.16, y: 0.02, z: 0, root: [0, 0, 0], chest: [0, 0.02, 0.02], head: [0.06, 0.02, 0.06], hiraku: NO, toji: YES, legA: [-0.1, 0.12, 0.05], legB: [0.06, -0.16, -0.04], ...REST }, "back"],
    [3, { yaw: 0.24, head: [0.1, 0.04, 0.05] }],
  ],
  cam: [[0, [-0.28, 0.02, 1.02], [-0.02, -0.02, 0], 0.09, "f"], [0.5, [-0.12, 0.0, 0.9], [0, 0.0, 0], 0.03, "f"], [0.6, [0.0, -0.04, 0.82], [0, 0.0, 0], -0.04, "f"], [0.86, [0.1, -0.2, 3.3], [0.02, 0.24, 0], -0.08], [1.05, [0.1, -0.15, 2.9], [0, 0.16, 0.1], 0.08], [1.7, [0.0, -0.1, 2.8], [0, 0.16, 0.1], 0.03], [2.05, [-0.05, 0.12, 4.3], [0, 0.14, 0], -0.02], [3, [-0.1, 0.15, 4.0], [0, 0.14, 0], -0.03]],
  on: [[0.52, (S) => { S.flash(0.5); S.jolt(0.03); }], [1.05, (S) => { S.flash(0.8); S.jolt(0.16); S.ring([0.1, 0.0, 0.5], "#c9c4ff", 3); S.ring([0.1, 0.0, 0.5], "#ffcf2e", 1.9); S.puff([0.15, -0.05, 0.6], 34, { col: ["#c9c4ff", "#ffffff", "#5a50ff"], v: 3.6, size: 0.06, shape: 1 }); }], [1.62, (S) => { S.jolt(0.08); S.ring([0.1, 0.0, 0.5], "#ffcf2e", 2.6); S.puff([0.15, -0.05, 0.6], 20, { col: ["#ffcf2e", "#ffffff"], v: 3, size: 0.05, shape: 1 }); }], [2.05, (S) => S.ring([0, 0.1, 0.2], "#c9c4ff", 2.6)]],
  tick(S, t) {
    S.ring3.forEach((m, i) => { const k = bk(t, 1.02 + i * 0.12, 1.5 + i * 0.12); m.visible = t > 1.02 + i * 0.12; m.rotation.y = t * m.sp + (1 - k) * 5; m.scale.set(mix(0.2, 1, k), 1, mix(0.2, 1, k)); });
    S.oto.forEach((m, i) => { const f = t < 1.62 ? 1.06 : 1.63, u = cl((t - f - (i % 5) * 0.02) / 0.62), e = 1 - (1 - u) ** 2; m.visible = u > 0 && u < 1; m.position.set(0.1 + cos(m.a) * m.r * (0.3 + e * 1.1), 0.05 + sin(m.a) * m.r * (0.3 + e * 1.2), 0.5 + e * 0.9); m.rotation.z = (i % 2 ? 0.5 : -0.4) * e; m.scale.setScalar((0.5 + e * 1.1) * (u > 0.75 ? (1 - u) * 4 : 1)); });
    if (S.beat(0.07)) { const h = S.d.spot("mimi", -46, 300, -6); S.puff([h.x, h.y, h.z], 1, { col: ["#a9b8ff", "#5a50ff"], v: 0.3, size: 0.05, shape: 2, g: 1, life: 0.6 }); }
  },
};
