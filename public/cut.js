// 立体のカットインの受けつけ。中身(three.js と 3d/)は道連れの時だけ、手のあいた所で読みこむ。まだ無い時や「長もち」の時は false を返して、いつもの帯に任せる
import { eco } from "./leaders.js";
let mod = null, job = null, gone = 0, last = null;
const calm = () => eco.on || matchMedia("(prefers-reduced-motion: reduce)").matches;
// ids: 先に作っておく人。"dai" は大天狗
export function want(ids) { last = ids; if (calm()) return; const n = gone; job = (job || Promise.resolve()).then(async () => { if (n !== gone) return; mod ||= await import("./3d/cutin.js"); if (n === gone) await mod.warm(ids); }).catch((e) => { console.warn(e); }); }
const ok = (id) => mod && !calm() && mod.able(id);
export const play = (id, o) => ok(id) && mod.play(id, o);
export const swoop = (o) => ok("dai") && mod.swoop(o);
export const portrait = (...a) => ok("dai") && mod.portrait(...a);
export const cancel = () => mod?.cancel();
export function drop() { gone++; last = null; mod?.drop(); }
// 裏から戻った時に立体が消えていたら、作り直す
addEventListener("visibilitychange", () => { if (!document.hidden && last && mod?.gone()) { const L = last; drop(); want(L); } });
