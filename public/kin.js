// あとから加わったリーダーの一覧。1人につき1つのファイルに、能力・力・合体・進化・動きのすべてを書く
// cls: 能力、cards/combo/evo: 力と進化、set: 能力の計算、go: 打つ番(打ったら true)、each: 毎回、rush: ボタン、burst/spill: 奥義、land: 飛んだあとの着地、man/fall: お供、guard: 盾が割れた時、style/tick: 流派と添え技、bot: CPUの考え方
import { tanu } from "./kin-tanu.js";
import { hebi } from "./kin-hebi.js";
import { kaji } from "./kin-kaji.js";
import { moku } from "./kin-moku.js";
import { kapa } from "./kin-kapa.js";
import { biwa } from "./kin-biwa.js";
import { kubi } from "./kin-kubi.js";
import { nue } from "./kin-nue.js";
export const KIN = { tanu, hebi, kaji, moku, kapa, biwa, kubi, nue };
// まとめて1つの表にする
export const all = (k) => Object.assign({}, ...Object.values(KIN).map((q) => q[k]));
