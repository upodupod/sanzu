// カットインの小道具と計算。1人ずつの動きは act/<名前>.js
import { O, P, T, ball, cone, lit, paper } from "./base.js";
export const cl = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x)), k3 = (t, a, b) => { const x = 1 - cl((t - a) / (b - a)); return 1 - x * x * x; }, bk = (t, a, b) => { const x = cl((t - a) / (b - a)) - 1; return 1 + 2.7 * x * x * x + 1.7 * x * x; }, mix = (a, b, k) => a + (b - a) * k, sin = Math.sin, cos = Math.cos, LR = [-1, 1];
export const flat = (tex, w, h, o = {}) => new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tex, transparent: true, side: T.DoubleSide, depthWrite: false, ...o }));
export const far = (g) => { g.traverse((o) => { if (o.isMesh) o.renderOrder = -5; }); return g; }; // 人物の白いふちより先に描く背景の物
export const flame = (s = 1, a = "#ff7a1a", b = "#ffe14a") => { const g = new T.Group(); g.add(lit([cone(0.09, 0.34, a, 0, 0, 0, 0, 1, 0, 9), ball(0.09, a, 0, 0, 0, 1, 10), cone(0.05, 0.2, b, 0, 0.01, 0.05, 0, 1, 0, 8), ball(0.05, b, 0, 0, 0.055, 1, 8)])); g.scale.setScalar(s); g.run = (t, n) => { g.scale.set(s, s * (1 + 0.18 * sin(t * 17 + n) + 0.1 * sin(t * 29 + n * 3)), s); g.rotation.z = 0.12 * sin(t * 9 + n); }; return g; };
export const eye = () => paper(null, (g) => { P(g, "M-240 0 Q0 -190 240 0 Q0 190 -240 0Z", "#fff", 22); O(g, 0, 0, 84, 84, "#ffd21f", 14); P(g, "M0 -66 Q30 0 0 66 Q-30 0 0 -66Z", "#0b0507"); O(g, -30, -34, 14, 14, "#fff"); }, 512, 420);
export const words = (s, n, col) => paper(null, (g) => { g.font = "84px Fude,serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillStyle = col; for (let i = 0; i < n; i++) g.fillText(s[i % s.length], -1024 + 48 + (i * 2048) / n, 4); }, 2048, 112);
export const ZIG = [[0.05, 1.5], [-0.28, 0.6], [-0.05, 0.62], [-0.3, -0.2], [-0.06, -0.16], [-0.24, -1.1], [0.26, 0.04], [0.04, 0.02], [0.3, 0.78], [0.08, 0.76], [0.34, 1.5]];


/* act/<名前>.js の書き方。t は3秒の目盛り(流す速さは cutin.js が決める)。1.05 あたりで技が決まる
   c: 背景の色3つ(ふち、地、光)。sun: 後ろの円 [横,縦,大きさ,色]。ray: 後光の強さ
   make(S): 小道具を作って S.sc に足す。tick(S, t, dt): 毎こま。on: [[秒, (S) => …]] その時に1回。hit: [[秒, 音]]
   keys: 姿勢 [秒, 変わる所, 動き("in" 急に / "back" 行きすぎて戻る / なし なめらか)]。前の姿勢の続きで、変わる所だけ書く。はじめは m/<名前>.js の stand
     x y z 場所、yaw 向き(プラスで画面の右を向く)、tilt 前後(プラスで前へ)、roll かたむき。ほかは骨の名前: [上下に回す, 左右に回す, かたむき, 横, 縦, 前へ, 大きさ]
   cam: [秒, 目の場所, 見る所, かたむき, "f"=顔を基準に]
   life(S, t): 息づかい。骨の名前: 足す量 の表を返す(なくてもよい) */
