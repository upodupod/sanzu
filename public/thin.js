// 同じ中身を2度送らない。前に送った台と違う所だけを送り、受けた側で元に戻す。部屋(src/index.js)と app.js の両方で使う
const KEYS = ["v", "kit"], box = (o) => o !== null && typeof o === "object", list = Object.keys, clone = (o) => JSON.parse(JSON.stringify(o));
// a と b の違い。undefined: 同じ。{"~": 変わった所, "-": 消えた所}: つぎはぎ。ほか: まるごと
export function diff(a, b) {
  if (a === b) return undefined; if (!box(a) || !box(b) || Array.isArray(a) !== Array.isArray(b)) return b;
  if (Array.isArray(b) && (a.length !== b.length || !b.some(box))) return a.length === b.length && b.every((v, i) => v === a[i]) ? undefined : b;
  const A = list(a), B = list(b), out = {}, gone = A.filter((k) => !Object.hasOwn(b, k)); let n = gone.length;
  for (const k of B) { const d = Object.hasOwn(a, k) ? diff(a[k], b[k]) : b[k]; if (d !== undefined) { out[k] = d; n++; } }
  if ([...A.filter((k) => Object.hasOwn(b, k)), ...B.filter((k) => !Object.hasOwn(a, k))].join("\n") !== B.join("\n")) return b; // 並び順まで同じにする
  return n ? { "~": out, ...(gone.length && { "-": gone }) } : undefined;
}
export function patch(a, d) {
  if (!box(d) || !("~" in d)) return d; const o = Array.isArray(a) ? [...a] : { ...a };
  for (const k of d["-"] || []) delete o[k]; for (const k of list(d["~"])) o[k] = patch(o[k], d["~"][k]); return o;
}
// 1本の接続につき1つ。送る側と受ける側で同じ順に通す。勝負の始まりとつなぎ直しで新しくする
export class Thin {
  was = {};
  shut(m) { return { ...m, q: m.q.map((q) => { const o = { ...q }; for (const k of KEYS) if (box(q[k])) { const b = clone(q[k]); o[k] = diff(this.was[k], b) ?? { "~": {} }; this.was[k] = b; } return o; }) }; }
  open(m) { for (const q of m.q) for (const k of KEYS) if (box(q[k])) { this.was[k] = patch(this.was[k], q[k]); q[k] = clone(this.was[k]); } return m; } // 渡す方は写し。画面側が書きかえても元は変わらない
}
