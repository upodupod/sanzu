// 道連れの出来事と寄り道の絵。1枚ずつの絵は scene/a.js と b.js、焚き火は takibi.js、闇市は yami.js、秘宝選びは hako.js、道具は scene/kit.js
import A from "./scene/a.js";
import B from "./scene/b.js";
import T from "./scene/takibi.js";
import Y from "./scene/yami.js";
import H from "./scene/hako.js";
import { stage } from "./scene/kit.js";
const ART = { ...A, ...B, ...T, ...Y, ...H };
export const scene = (g, w, h, t, ev, ids = []) => stage(g, w, h, t, ids, ART[ev]); // ids: いまいるリーダー。合わせ鏡に映り、焚き火にあたる
