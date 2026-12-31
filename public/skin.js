// リーダーの色違い。絵は同じまま、色のまとまり(赤い肌、髪、糸…)ごとに別の色へ置きかえる
// 絵を描く側には「oni:2」のように、名前と番号をつないで渡す
export const NEED = [0, 0, 3, 10]; // 使えるようになる勝ち数
export const SKIN = {
  oni: [{ name: "赤鬼" }, { name: "青鬼", col: "#2f7dff", red: "#1f63ea" }, { name: "黒鬼", col: "#ff2440", red: "#3b3038", fur: "#ff2440", lime: "#ff2440" }, { name: "金鬼", col: "#ffc21f", red: "#f2ac0a", gold: "#e8122f", dark: "#4a0712" }],
  kitsune: [{ name: "紅狐" }, { name: "蒼狐", col: "#22c4ff", red: "#1c56d8", orange: "#2fc0ff", gold: "#c9f3ff" }, { name: "黒狐", col: "#b26bff", fur: "#2a2034", orange: "#6d35b8", dark: "#f1ebfa" }, { name: "金狐", col: "#ffd23a", red: "#f6f0e0", orange: "#ffc21f", gold: "#e8122f", dark: "#5e2c05" }],
  mukuro: [{ name: "蒼骨" }, { name: "赤備え", col: "#ff4a3a", navy: "#6e0f1c", cyan: "#ffc93a", red: "#241014" }, { name: "翠骨", col: "#35e88f", navy: "#0f3d30", cyan: "#3dff9a", red: "#7a2fe0" }, { name: "金骨", col: "#ffd23a", navy: "#1d1418", cyan: "#ffd23a", fur: "#ffce3a", red: "#e8122f" }],
  kumo: [{ name: "紫蜘蛛" }, { name: "紅蜘蛛", col: "#ff3a55", purple: "#8e0f25", lime: "#ffb12e" }, { name: "白蜘蛛", col: "#6fdcff", purple: "#c4d6ee", dark: "#eef3ff", lime: "#1fb6ff" }, { name: "金蜘蛛", col: "#ffd23a", purple: "#2a1a20", lime: "#ffcf2e", dark: "#fff" }],
  tengu: [{ name: "翠天狗" }, { name: "緋天狗", col: "#ff4a3a", cyan: "#ff5a50", navy: "#4a0d18", orange: "#ffc93a" }, { name: "白天狗", col: "#9fd8ff", cyan: "#3f9dff", navy: "#dfeaf6", fur: "#26364d", orange: "#ff5a7a" }, { name: "金天狗", col: "#ffd23a", cyan: "#ffe27a", navy: "#2a1608", gold: "#fff2c4", orange: "#e8122f" }],
  tanu: [{ name: "茶狸" }, { name: "黒狸", col: "#ff4a6a", orange: "#4b4354", lime: "#ff3a5a", gold: "#b8a6c8", dark: "#2a0d18" }, { name: "白狸", col: "#9fe6ff", orange: "#c3cfdd", lime: "#2fb8ff", dark: "#123a5a" }, { name: "金狸", col: "#ffd23a", orange: "#eaa51c", lime: "#e8122f", gold: "#fff2c4", dark: "#4a0712" }],
  hebi: [{ name: "紅鱗" }, { name: "碧鱗", col: "#1fd8c0", red: "#0fb09c" }, { name: "黒鱗", col: "#b26bff", red: "#9a45e8", fur: "#2c2338", dark: "#f0e6fa" }, { name: "金鱗", col: "#ffd23a", red: "#e39a0c", fur: "#fff3cc", gold: "#e8122f" }],
  kaji: [{ name: "黒鉄" }, { name: "蒼炎", col: "#4fc8ff", navy: "#2c2f45", cyan: "#4a4f78", orange: "#2f9fff", gold: "#c9f3ff" }, { name: "赤銅", col: "#ff5a3a", navy: "#6e2418", cyan: "#a83a24", orange: "#ffb21f" }, { name: "黄金", col: "#ffd23a", navy: "#8a5c0c", cyan: "#d9a01c", orange: "#ff3a2a", gold: "#fff2c4" }],
  moku: [{ name: "金眼" }, { name: "紅眼", col: "#ff4a5e", gold: "#ff3048", red: "#5a1f9a" }, { name: "蒼眼", col: "#5fd0ff", gold: "#2fb8ff", dark: "#dbe8f6", red: "#1c56d8" }, { name: "金襴", col: "#ffd23a", dark: "#a8780c", gold: "#ff5a1f", red: "#6e0f1c" }],
  kapa: [{ name: "緑河童" }, { name: "青河童", col: "#4fb4ff", lime: "#3f9cf0", cyan: "#ffb52e", navy: "#1c2a6e" }, { name: "赤河童", col: "#ff6a4a", lime: "#f0603a", cyan: "#2a3f7a", navy: "#5a1a2c", red: "#17101a" }, { name: "金河童", col: "#ffd23a", lime: "#f0c21c", cyan: "#e8122f", navy: "#5e2c05" }],
  biwa: [{ name: "藍衣" }, { name: "緋衣", col: "#ff5a6a", purple: "#7a1020" }, { name: "墨衣", col: "#c9c4d8", purple: "#2b2733", gold: "#e8122f" }, { name: "金衣", col: "#ffd23a", purple: "#b8800c", gold: "#fff2c4" }],
  kubi: [{ name: "桃花" }, { name: "青花", col: "#5f9cff", pink: "#2f66f0" }, { name: "夜桜", col: "#c79bff", pink: "#4a3090", red: "#ff5aa8" }, { name: "金花", col: "#ffd23a", pink: "#f0b414", gold: "#fff2c4", dark: "#4a0712" }],
  nue: [{ name: "虎縞" }, { name: "氷縞", col: "#6fdcff", orange: "#5fc4f0", red: "#2c56d8", purple: "#1f2f5a" }, { name: "紫電", col: "#c07aff", orange: "#8a4ae0", red: "#3b3048", lime: "#ff4fa0", purple: "#17101f" }, { name: "金縞", col: "#ffd23a", orange: "#ffd23a", purple: "#6e0f1c", lime: "#fff2c4" }],
};
// まとまりごとの、もとの明るさ。明暗の差は、色を変えても残す
const REF = { red: 0.48, orange: 0.52, gold: 0.59, lime: 0.62, cyan: 0.69, navy: 0.14, purple: 0.26, pink: 0.5, fur: 0.97, dark: 0.08 };
export const read = (c) => { if (c[0] === "#") { const n = c.length < 7 ? [1, 2, 3].map((i) => c[i] + c[i]) : [1, 3, 5].map((i) => c.slice(i, i + 2)); return [...n.map((x) => parseInt(x, 16)), 1]; } const m = c.match(/[\d.]+/g).map(Number); return [m[0], m[1], m[2], m[3] ?? 1]; };
const hsl = ([r, g, b]) => { r /= 255; g /= 255; b /= 255; const M = Math.max(r, g, b), m = Math.min(r, g, b), d = M - m, l = (M + m) / 2; return [d ? ((M === r ? (g - b) / d + 6 : M === g ? (b - r) / d + 2 : (r - g) / d + 4) % 6) * 60 : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; };
const rgb = (h, s, l) => { const f = (n) => { const k = (n + h / 30) % 12; return Math.round(255 * (l - s * Math.min(l, 1 - l) * Math.max(-1, Math.min(k - 3, 9 - k, 1)))); }; return [f(0), f(8), f(4)]; };
// main: ふちどりのある大きな面。白と黒は、大きな面だけを変える(目や歯はそのまま)
export const zone = (c, main) => { const [h, s, l] = hsl(read(c)); if (l > 0.82) return main ? "fur" : null; if (l < 0.13) return main ? (h > 195 && h < 235 ? "navy" : l > 0.035 ? "dark" : null) : null; if (s < 0.25) return null; if (h >= 335 || h <= 16) return "red"; if (h < 42) return "orange"; if (h < 63) return "gold"; if (h < 125) return "lime"; if (h < 235) return l < 0.32 ? "navy" : "cyan"; return h < 315 ? "purple" : "pink"; };
export const kin = (id) => id.split(":")[0];
export const look = (id, k) => (id && k ? `${id}:${k}` : id);
export const skin = (id) => { const [a, k] = id.split(":"); return SKIN[a]?.[k || 0]; };
const pots = new Map();
// 色を置きかえる関数。もとの色のままなら null
export function dye(id) {
  if (!id.includes(":")) return null; let f = pots.get(id); if (f) return f; const q = skin(id), memo = new Map();
  f = (c, main = false) => { const k = main ? "+" + c : c; let o = memo.get(k); if (o) return o; const z = zone(c, main); if (!z || !q[z]) o = c; else { const a = read(c)[3], [h, s, l] = hsl(read(q[z])), v = rgb(h, s, Math.max(0.02, Math.min(1, l + (hsl(read(c))[2] - REF[z]) * 0.9))); o = a < 1 ? `rgba(${v},${a})` : `rgb(${v})`; } memo.set(k, o); return o; };
  pots.set(id, f); return f;
}
// リーダーの情報を、色違いのものにする
export const wear = (q, id) => { const s = skin(id); return q && s?.col ? { ...q, id, col: s.col } : q; };
// 同じリーダーの同じ色が重なったら、あとの席をずらす
export const apart = (cls, sk) => { const seen = new Set(); return cls.map((c, i) => { let k = sk[i] || 0; if (!c) return 0; while (seen.has(c + k)) k = (k + 1) % 4; seen.add(c + k); return k; }); };

// 勝ち数と、選んだ色の覚え。このスマホの中だけに残る
const keep = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch { return null; } };
export const wins = () => Math.max(0, Math.floor(+keep("sanzu-wins")) || 0);
// 1勝を足す。新しく使えるようになった色の番号を返す(なければ 0)。tag: 試合の印。つなぎ直しで同じ結果が2度届いても、1度しか数えない
export function won(tag) { if (again(tag)) return 0; mark(tag); const n = wins() + 1; keep("sanzu-wins", n); return Math.max(0, NEED.indexOf(n)); }
// リーダーごとの戦績と段位。勝つと3、負けても1たまる
export const GRADE = [["亡者", 0], ["餓鬼", 3], ["獄卒", 9], ["修羅", 20], ["夜叉", 36], ["鬼神", 58], ["閻魔", 90]];
export const book = () => { try { const o = JSON.parse(keep("sanzu-rec")); return o && typeof o === "object" ? o : {}; } catch { return {}; } };
// n: 試合、w: 勝ち、s: いまの連勝、b: いちばん長い連勝、x: たまった分、g: 段位
export function rec(id) { const q = book()[kin(id)] || {}, v = (k) => Math.max(0, Math.floor(+q[k]) || 0), x = v("x"); return { n: v("n"), w: v("w"), s: v("s"), b: v("b"), x, g: GRADE.findLastIndex(([, m]) => x >= m) }; }
// 1試合を足す。戻り値は [前, 後]
export function log(id, win) { const a = rec(id), s = win ? a.s + 1 : 0, o = book(); o[kin(id)] = { n: a.n + 1, w: a.w + (win ? 1 : 0), s, b: Math.max(a.b, s), x: a.x + (win ? 3 : 1) }; keep("sanzu-rec", JSON.stringify(o)); return [a, rec(id)]; }
export const mark = (tag) => keep("sanzu-last", tag || "");
// 同じ結果が、つなぎ直しで2度届いたか
export const again = (tag) => !!tag && keep("sanzu-last") === tag;
// 画面の中の案内を、もうできた人には出さない
export const knows = (k) => (keep("sanzu-tip") || "").includes(k), learn = (k) => { if (!knows(k)) keep("sanzu-tip", (keep("sanzu-tip") || "") + k); };
export const worn = () => { try { const o = JSON.parse(keep("sanzu-skin")) || {}, out = {}; for (const id in SKIN) if (NEED[o[id]] <= wins()) out[id] = o[id]; return out; } catch { return {}; } };
export const put = (o) => keep("sanzu-skin", JSON.stringify(o));
