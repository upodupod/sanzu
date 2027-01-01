// 立体のカットインの受けつけ。中身(three.js と 3d/)は道連れの時だけ、手のあいた所で読みこむ。「長もち」と「動きを減らす」でも出す。軽さと揺れの加減は 3d/cutin.js の中
const WAIT = 1600; // 打った時にまだ用意の途中なら待つ長さ(ミリ秒)。それでも無ければいつもの帯
let mod = null, job = null, gone = 0, last = null;
// ids: 先に作っておく人。"dai" は大天狗
export function want(ids) { last = ids; const n = gone; job = (job || Promise.resolve()).then(async () => { if (n !== gone) return; mod ||= await import("./3d/cutin.js"); mod.onlost(again); if (n === gone) await mod.warm(ids); }).catch((e) => { console.warn(e); }); }
const ok = (id) => mod && mod.able(id);
// 流し終えたら true
export async function play(id, o) { if (!ok(id)) { want([...new Set([...(last || []), id])]); await Promise.race([job, new Promise((r) => setTimeout(r, WAIT))]); } return ok(id) ? mod.play(id, o) : false; }
export const swoop = (o) => ok("dai") && mod.swoop(o);
export const portrait = (...a) => ok("dai") && mod.portrait(...a);
export const cancel = () => mod?.cancel();
export function drop() { gone++; last = null; mod?.drop(); }
// 端末に絵の置き場を取り上げられたら作り直す。裏にいる間なら戻った時に
function again() { if (!document.hidden && last && mod?.gone()) { const L = last; drop(); want(L); } }
addEventListener("visibilitychange", again);
