// 道連れの出来事と寄り道の絵。1枚ずつの絵は scene/a.js と b.js と takibi.js、道具は scene/kit.js
import A from "./scene/a.js";
import B from "./scene/b.js";
import T from "./scene/takibi.js";
import { stage } from "./scene/kit.js";
const ART = { ...A, ...B, ...T };
export const scene = (g, w, h, t, ev, ids = []) => stage(g, w, h, t, ids, ART[ev]); // ids: いまいるリーダー(合わせ鏡に映る。焚き火にあたる)
