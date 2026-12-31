// 道連れの出来事の絵。1枚ずつの絵は scene/a.js と b.js、闇市は scene/yami.js、道具は scene/kit.js
import A from "./scene/a.js";
import B from "./scene/b.js";
import Y from "./scene/yami.js";
import { stage } from "./scene/kit.js";
const ART = { ...A, ...B, ...Y };
export const scene = (g, w, h, t, ev, ids = []) => stage(g, w, h, t, ids, ART[ev]); // ids: いまいるリーダー(合わせ鏡に映る)
