// 「今日の」3つをまとめて見る。それぞれの記録を読むだけで書かない
import { today } from "./oni-day.js";
export { today };
const get = (k) => { try { const o = JSON.parse(localStorage.getItem(k)); return o && typeof o === "object" ? o : {}; } catch { return {}; } };
// その日に制したか [魂撃ち, 鬼札, 道連れ]
export function three(d = today()) { const t = get("sanzu-tama-day"), o = get("sanzu-oni").day || {}, m = get("sanzu-michi-day"); return [t.d === d && !!t.won, o.d === d && o.got === 6, m.d === d && !!(m.solo?.won || m.duo?.won)]; }
// 3つとも制した日の実績
export const round3 = (d) => (three(d).every(Boolean) ? ["san"] : []);
