// 道連れの敵。正面を向いた妖怪16体。絵は foe/ に1体ずつ。描き方はリーダーと同じ切り絵(paper.js)
// 座標: 足もとが (0,0)、上がマイナス。背の高さはおよそ400、横は左右に250まで。aim: 顔の切り抜きの中心と大きさ
import { enlist } from "./leaders.js";
import garan from "./foe/garan.js";
import gama from "./foe/gama.js";
import nama from "./foe/nama.js";
import nui from "./foe/nui.js";
import nurari from "./foe/nurari.js";
import susu from "./foe/susu.js";
import take from "./foe/take.js";
import watashi from "./foe/watashi.js";
import yume from "./foe/yume.js";
import { AIM2, ART2 } from "./yokai2.js"; // まだ foe/ に移していない7体

export const ART = { susu, nui, garan, gama, nama, yume, take, watashi, nurari, ...ART2 };
const AIM = Object.fromEntries(Object.entries(ART).map(([id, a]) => [id, a.aim || AIM2[id]]));
export const summon = () => enlist(ART, AIM);
