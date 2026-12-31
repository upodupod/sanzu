// 隠神「狸寝入り」。にやり、片目をつぶり、のびをして、どすんと寝たふり。最後に片目だけ薄目
import { T, paper, seq } from "../base.js";
import { k3, sin, flat } from "../acts.js";
const LI = "#a8e63a", OFF = [0, 0, 0, 0, 0, 0, 0.02], ON = [0, 0, 0, 0, 0, 0, 1];
export default {
  c: ["#071420", "#1a4a5a", "#ffe9a8"], rim: "#fff3d6", sun: [0.1, 0.24, 0.3, "#ffe9a8"], ray: 0.15,
  // 鼻ちょうちんと、いびきの字
  make(S) {
    const M = (c, o) => new T.MeshBasicMaterial({ color: c, transparent: true, opacity: o, depthWrite: false }); S.bub = new T.Group(); S.bub.add(new T.Mesh(new T.SphereGeometry(0.165, 24, 16).translate(0.02, -0.1, 0.09), new T.MeshBasicMaterial({ color: "#0b1a24", side: T.BackSide })), new T.Mesh(new T.SphereGeometry(0.155, 24, 16).translate(0.02, -0.1, 0.09), M("#a8ecff", 0.86)), new T.Mesh(new T.SphereGeometry(0.036, 12, 8).scale(1, 1.5, 0.5).rotateZ(0.6).translate(-0.05, -0.03, 0.22), new T.MeshBasicMaterial({ color: "#ffffff" }))); S.sc.add(S.bub);
    S.zz = seq(3).map((i) => { const m = flat(paper(null, (g) => { g.font = "200px Fude,serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.lineWidth = 34; g.strokeStyle = "#0b0507"; g.strokeText("ぐ", 0, 0); g.fillStyle = "#ffffff"; g.fillText("ぐ", 0, 0); }, 256), 0.44, 0.44); S.sc.add(m); return m; });
  },
  keys: [
    [0, { yaw: 0.46, head: [0.14, 0.1, 0.1], jaw: [0.02, 0, 0], hat: [0.2, 0, 0], tail1: [0, 0, 0.1] }],
    [0.32, { yaw: 0.34, head: [-0.06, 0.0, -0.05], jaw: [0.14, 0, 0], hat: [0, 0, 0] }, "back"],
    [0.44, { yaw: 0.06, head: [-0.05, 0.02, -0.06] }], [0.52, { yaw: -0.04, lidA: ON, head: [-0.02, 0, -0.15], jaw: [0.05, 0, 0] }], [0.64, {}],
    [0.88, { yaw: 0.1, y: 0.34, tilt: -0.2, lidA: ON, lidB: ON, head: [-0.42, 0, 0.1], jaw: [0.62, 0, 0], chest: [-0.2, 0, 0], hat: [-0.16, 0, 0], legA: [0.2, 0.3, 0.16], legB: [0.34, -0.3, -0.16], tail1: [0, 0, -0.3], /*1*/ armA: [-0.75, 0.42, 0.88], foreA: [-0.93, -1.13, 0.93], handA: [-0.39, 0.13, 0.78], armB: [-0.4, 0.88, -1.79], foreB: [0.09, 0.02, -0.3], handB: [0.2, 0.76, 2.13] /**/, jug: [-0.15, 0.03, -0.51] }],
    [1.08, { yaw: 0.12, y: -0.36, z: 0.36, tilt: -0.52, roll: -0.05, chest: [0.16, 0, 0], head: [0.42, -0.1, 0.12], jaw: [0.3, 0, 0], hat: [0.34, 0, 0.12, 0, 4, 4], leaf: [0, 0, 0, 0, 45, -6, 0.001], legA: [-0.92, 0.3, 0.2], legB: [-0.84, -0.34, -0.2], tail1: [0, 0.2, 0.25], tail2: [0, 0, 0.2], /*2*/ armA: [-0.43, -1.31, 0.56], foreA: [0.09, -0.02, 0.3], handA: [-0.81, 0.85, -1.27], armB: [-0.54, 0.6, -1.5], foreB: [-0.05, 0.11, -0.3], handB: [0.33, 0.36, 1.53] /**/, jug: [0.52, -0.02, 0.16] }, "in"],
    [1.22, { y: -0.27, head: [0.2, -0.06, 0.1], hat: [-0.06, 0, 0.1, 0, 10, 0], legA: [-1.16, 0.3, 0.26], legB: [-1.08, -0.34, -0.26] }],
    [1.36, { y: -0.37, head: [0.36, -0.08, 0.14], hat: [0.12, 0, 0.08], legA: [-0.98, 0.36, 0.22], legB: [-0.9, -0.4, -0.22], jaw: [0.12, 0, 0] }],
    [2.02, { yaw: 0.3, head: [0.3, -0.1, 0.2], jaw: [0.2, 0, 0], hat: [0.04, 0, 0.04] }],
    [2.36, {}], [2.46, { lidB: OFF, head: [0.2, -0.16, 0.16], jaw: [0.02, 0, 0] }], [3, { yaw: 0.26 }],
  ],
  cam: [[0, [0.2, -0.3, 1.5], [0.06, -0.12, 0], 0.1, "f"], [0.32, [0.12, -0.26, 1.32], [0.06, -0.14, 0], -0.04, "f"], [0.64, [0.1, -0.24, 1.24], [0.06, -0.14, 0], -0.08, "f"], [0.88, [0, -0.1, 3.7], [0, 0.4, 0], 0.04], [1.08, [0.05, -0.2, 3.3], [0.02, -0.12, 0], 0.08], [1.36, [0.05, 0.1, 3.3], [0.02, -0.08, 0], 0.02], [2.02, [-0.08, 0.4, 4.05], [-0.1, -0.02, 0], -0.04], [3, [-0.1, 0.42, 3.8], [-0.1, 0, 0], -0.02]],
  on: [
    [0.5, (S) => S.puff(S.d.spot("head", 27, 238, 52).toArray(), 6, { col: ["#ffffff", "#fff04a"], v: 1.4, size: 0.07, shape: 1, life: 0.5 })],
    [1.08, (S) => { S.jolt(0.24); S.flash(0.55); S.ring([0, -0.5, 0.2], "#ffe9a8", 3); S.ring([0, -0.5, 0.2], LI, 1.9); S.puff([0, -0.8, 0.5], 30, { col: ["#e6f2dc", "#a9c9b4"], v: 2.6, size: 0.24, shape: 4, up: 0.5, wide: 0.9 }); S.puff([0.4, 0.5, 0.3], 26, { col: [LI, "#7fc02a", "#d6ff7a"], v: 2.8, size: 0.16, shape: 2, g: -0.7, up: 0.8, life: 1.6 }); }],
    [1.36, (S) => { S.jolt(0.06); S.puff([0, -0.85, 0.5], 12, { col: ["#e6f2dc", "#a9c9b4"], v: 1.4, size: 0.18, shape: 4, wide: 0.8 }); }],
    [2.46, (S) => S.puff(S.d.spot("head", -25, 236, 44).toArray(), 5, { col: ["#ffffff", "#fff04a"], v: 0.8, size: 0.08, shape: 1, life: 0.5 })],
  ],
  tick(S, t) {
    const q = t > 1.36 ? sin((t - 1.36) * 3.4) : 0, hit = t > 1.08 && t < 1.36 ? sin(((t - 1.08) / 0.28) * Math.PI) * 0.1 : 0; S.d.g.scale.set(1 + 0.018 * q + hit, 1 - 0.012 * q - hit, 1 + 0.018 * q);
    S.bub.position.copy(S.d.spot("head", 7, 219, 92)); S.bub.visible = t > 1.4; S.bub.scale.setScalar(Math.max(0.01, k3(t, 1.4, 1.9) * (1.12 + 0.4 * sin(t * 3.4)) * (t > 2.46 ? 0.62 : 1)));
    S.zz.forEach((m, i) => { const u = ((t - 1.42 - i * 0.4) % 1.5) / 1.5; m.visible = t > 1.42 + i * 0.4; m.position.set(0.38 + u * 0.2 + 0.04 * sin(u * 9), 0.36 + u * 0.55, 0.7); m.scale.setScalar(0.6 + u * 0.5); m.material.opacity = Math.min(1, (1 - u) * 3); });
  },
};
