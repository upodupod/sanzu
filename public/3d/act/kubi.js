import { T, V } from "../base.js";
import { cl, sin } from "../acts.js";
const E = Math.PI, OFF = [0, 0, 0, 0, 0, 0, 0.001], ON = [0, 0, 0];
// 首の形。通る点8つ(目盛りは2Dの絵と同じ)。最後が頭の場所
const WAY = [
  [0, [[0, 128, -10], [0, 136, -10], [0, 143, -9], [0, 150, -9], [0, 157, -8], [0, 164, -8], [0, 171, -8]]],
  [0.72, [[0, 128, -10], [0, 136, -10], [0, 144, -9], [0, 152, -9], [0, 160, -8], [0, 168, -8], [0, 175, -8]]],
  [1.04, [[4, 150, -8], [44, 200, -20], [84, 268, -34], [58, 344, -46], [-30, 372, -40], [-84, 322, -20], [-36, 272, 0]], "out"],
  [1.34, [[14, 146, -4], [112, 190, -20], [140, 296, -50], [20, 372, -70], [-128, 312, -30], [-116, 226, 90], [-6, 230, 290]], "in"],
  [1.7, [[14, 146, -4], [114, 190, -20], [142, 298, -50], [20, 374, -70], [-132, 312, -30], [-120, 228, 90], [-2, 234, 298]]],
  [2.1, [[20, 146, -4], [118, 192, -10], [146, 296, -30], [34, 384, -44], [-112, 360, -20], [-146, 250, 30], [-22, 232, 112]], "back"],
  [3, [[20, 146, -4], [112, 194, -10], [140, 300, -30], [36, 388, -44], [-108, 366, -20], [-150, 256, 30], [-26, 236, 126]]],
];
const lane = (t) => { let i = 0; while (i < WAY.length - 1 && t >= WAY[i + 1][0]) i++; const a = WAY[i], b = WAY[i + 1] || a, x = b === a ? 0 : cl((t - a[0]) / (b[0] - a[0])), e = b[2] === "in" ? x * x : b[2] === "out" ? 1 - (1 - x) ** 3 : b[2] === "back" ? 1 + 2.7 * (x - 1) ** 3 + 1.7 * (x - 1) ** 2 : x * x * (3 - 2 * x), k = cl((t - 0.8) * 3); return a[1].map((p, j) => { const q = b[1][j], s = Math.sin(E * (j + 1) / 7) * 9 * k; return V(p[0] + (q[0] - p[0]) * e + sin(t * 4.2 + j * 0.9) * s, p[1] + (q[1] - p[1]) * e + sin(t * 3.4 + j * 1.3) * s, p[2] + (q[2] - p[2]) * e); }); };
const ROOT = V(0, 112, -10), turn = (F, a, b) => F.map((v) => v.clone().applyQuaternion(new T.Quaternion().setFromUnitVectors(a, b))), rot = (F) => new T.Matrix4().makeBasis(...F);
// 点の列にそって、ねじれのない向きを作る
const frames = (P) => { const D = P.map((p, i) => P[Math.min(P.length - 1, i + 1)].clone().sub(P[Math.max(0, i - 1)]).normalize()), up = V(0, 1, 0), F0 = turn([V(1, 0, 0), up.clone(), V(0, 0, 1)], up, D[0]), F = [F0]; for (let i = 1; i < P.length; i++) F.push(turn(F[i - 1], D[i - 1], D[i])); return F.map(rot); };
// 首の骨18節を、通り道に乗せる
function neck(S, t) {
  S.nb ||= Array.from({ length: 18 }, (_, i) => S.d.by.get("n" + (i + 1)).p); S.fb ||= frames([ROOT, ...S.nb]); const c = new T.CatmullRomCurve3([ROOT, ...lane(t)]); c.arcLengthDivisions = 90; const Q = c.getSpacedPoints(18), F = frames(Q), L = {}, e = new T.Euler(); let R0 = new T.Matrix4(), P0 = ROOT;
  for (let i = 1; i <= 18; i++) { const R = i === 18 ? new T.Matrix4() : F[i].clone().multiply(S.fb[i].clone().transpose()), B = R0.clone().transpose(), o = Q[i].clone().sub(Q[i - 1]).applyMatrix4(B).add(P0).sub(S.nb[i - 1]); e.setFromRotationMatrix(B.multiply(R), "YXZ"); L["n" + i] = [e.x, e.y, e.z, o.x, o.y, o.z]; R0 = R; P0 = S.nb[i - 1]; } return L;
}
export default {
  c: ["#1c0418", "#b01878", "#ffd3e6"], rim: "#ff7ae0",
  // はじめはふつうの女。首がのびて、裂けた口が目の前へ来る
  keys: [
    [0, { yaw: -0.3, head: [0.16, -0.1, 0.14], faceA: ON, faceB: OFF }],
    [0.6, { yaw: -0.18, head: [0.0, 0.16, -0.08] }],
    [0.84, { head: [-0.24, 0.1, 0.2], chest: [-0.06, 0, 0] }],
    [1.04, { yaw: 0, y: -0.1, head: [0.35, 0.5, 0.5], chest: [0.1, 0, 0], armA: [-0.3, 0, 0.12] }],
    [1.1, { faceA: ON, faceB: OFF }], [1.11, { faceA: OFF, faceB: ON }],
    [1.34, { head: [0.02, 0.05, -0.2] }, "in"],
    [1.7, { head: [-0.02, 0.05, -0.26] }],
    [2.1, { yaw: 0.06, head: [0.02, 0.2, 0.12], armA: [-0.12, 0, 0.05] }, "back"],
    [3, { head: [0.0, 0.1, 0.16] }],
  ],
  cam: [[0, [0.05, 0.2, 1.35], [0.0, 0.22, 0], 0.06], [0.62, [0.0, 0.2, 1.2], [0, 0.23, 0], 0], [0.84, [0, 0.3, 2.5], [0, 0.42, 0], -0.03], [1.04, [0, 0.36, 3.9], [0, 0.5, 0], -0.05], [1.34, [0, 0.28, 3.45], [0, 0.36, 0], 0.05], [1.7, [0, 0.28, 3.35], [0, 0.36, 0], 0.06], [2.1, [0, 0.34, 4.75], [0, 0.27, 0], 0], [3, [0, 0.32, 4.2], [0, 0.29, 0], -0.02]],
  life: (S, t) => ({ chest: [0.02 * sin(t * 2.1), 0, 0], ...neck(S, t) }),
  on: [[0.9, (S) => { S.flash(0.3); S.puff([0, 0.1, 0], 14, { col: ["#ffd3e6", "#ff7ae0"], v: 2, size: 0.1, shape: 2 }); }], [1.33, (S) => { S.jolt(0.14); S.flash(0.45); S.ring([0, 0.35, 1], "#ff7ae0", 1.8); S.puff([0, 0.4, 0.9], 30, { col: ["#ffd3e6", "#ff7ae0", "#ffcf2e"], v: 2.6, size: 0.1, shape: 2 }); }]],
  hit: [[0.9, "swing"], [1.33, "smash"]],
};
