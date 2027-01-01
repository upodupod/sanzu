// 鬼札のステージの絵。中央を x=0、縦を844にそろえた升目で描く。広い画面でも左右のはしまで続く
// 遠景(far)と床(floor)を分けてある。絵の中身は scene/stage.js
import { sprite } from "./punk.js";
import { empty, shed } from "./spare.js";
import { SCENE, live } from "./scene/stage.js";
export { GROUND, HOME } from "./oni-core.js";
export { live };
const ART = {
  toba: { ...SCENE.toba }, // 賭場: 金のふすまと盆ござ
  sanzu: { ...SCENE.sanzu }, // 三途の川: 大きな月、渡し舟、彼岸花
  yoko: { ...SCENE.yoko }, // 横丁: 妖怪の飲み屋街。看板の光が濡れた石畳に映る
  torii: { ...SCENE.torii }, // 千本鳥居: 奥へ続く朱の列と青い狐火
  goku: { ...SCENE.goku }, // 地獄: 針の山と血の池
  cho: { ...SCENE.cho }, // 閻魔の庁: 裁きの台、浄玻璃の鏡、業の秤、燃える釜。道連れだけで使う
};
const draw = (g, id, W, H) => { const s = H / 844, w = W / 2 / s; g.save(); g.translate(W / 2, 0); g.scale(s, s); g.lineJoin = "round"; ART[id].far(g, w); ART[id].floor(g, w); g.restore(); };
// 焼いた絵の置き場。同じ大きさで描き直す時は貼るだけ。字の形が届く前の絵は残さない
const baked = new Map(); shed(() => empty(baked));
export function scenic(g, id, W, H) {
  const z = g.getTransform().a, k = [id, W, H, z].join(); let c = baked.get(k); if (!c) { c = Object.assign(document.createElement("canvas"), { width: Math.ceil(W * z), height: Math.ceil(H * z) }); const b = c.getContext("2d"); b.scale(z, z); draw(b, id, W, H); if (document.fonts.check("20px Fude", "鬼")) { if (baked.size > 1) baked.delete(baked.keys().next().value); baked.set(k, c); } } g.drawImage(c, 0, 0, c.width / z, c.height / z);
}
// 選ぶ所などの小さな絵。見どころだけを上にすき間を空けずに切り出す
export function thumb(id, w, h, z = 2) { return sprite(`台${id}${w}x${h}`, w * z, h * z, (g) => { const H = 844 * ((w * z) / 390), y = (id === "torii" || id === "yoko" ? 0.19 : 0.15) * H; g.translate(0, Math.min(0, h * z * 0.5 - y)); draw(g, id, w * z, H); }); }
