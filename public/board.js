// こっくりさんの盤。サーバーとスマホで同じ座標を使う（幅360・高さ470）
export const BW = 360, BH = 470, TORII = { ch: "鳥居", x: 180, y: 56 };
const COLS = ["あいうえお", "かきくけこ", "さしすせそ", "たちつてと", "なにぬねの", "はひふへほ", "まみむめも", "や゜ゆーよ", "らりるれろ", "わをん゛　"];
export const CELLS = [{ ch: "はい", x: 66, y: 56 }, { ch: "いいえ", x: 294, y: 56 },
  ...COLS.flatMap((s, c) => [...s].map((ch, r) => ({ ch, x: 333 - c * 34, y: 160 + r * 64 }))).filter((c) => c.ch !== "　")];
export const near = (x, y) => {
  let best = null, bd = 1e9;
  for (const c of [TORII, ...CELLS]) { const wide = c.y < 100, d = Math.hypot((x - c.x) / (wide ? 2 : 1), y - c.y); if (d < bd) { bd = d; best = c; } }
  return bd < 18 ? best : null;
};
