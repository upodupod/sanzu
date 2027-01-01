// 道連れの敵。正面を向いた妖怪24体。絵は foe/ に1体ずつ。描き方はリーダーと同じ切り絵(paper.js)
// 座標: 足もとが (0,0)、上がマイナス。背の高さはおよそ400、横は左右に250まで。aim: 顔の切り抜きの中心と大きさ
import { enlist } from "./leaders.js";
import amano from "./foe/amano.js";
import busuma from "./foe/busuma.js";
import futa from "./foe/futa.js";
import garan from "./foe/garan.js";
import gama from "./foe/gama.js";
import hibi from "./foe/hibi.js";
import kuruma from "./foe/kuruma.js";
import nama from "./foe/nama.js";
import nui from "./foe/nui.js";
import nurari from "./foe/nurari.js";
import susu from "./foe/susu.js";
import take from "./foe/take.js";
import umi from "./foe/umi.js";
import watashi from "./foe/watashi.js";
import yama from "./foe/yama.js";
import yume from "./foe/yume.js";
import satori from "./foe/satori.js";
import nuri from "./foe/nuri.js";
import momen from "./foe/momen.js";
import mata from "./foe/mata.js";
import enma from "./foe/enma.js";
import mukade from "./foe/mukade.js";
import gozu from "./foe/gozu.js";
import mezu from "./foe/mezu.js";

export const ART = { susu, nui, garan, gama, nama, yume, take, hibi, futa, kuruma, busuma, amano, watashi, nurari, umi, yama, satori, nuri, momen, mata, enma, mukade, gozu, mezu };
const AIM = Object.fromEntries(Object.entries(ART).map(([id, a]) => [id, a.aim]));
export const summon = () => enlist(ART, AIM);
