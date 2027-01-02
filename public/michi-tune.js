// 戦いの曲の選び方と場面の読み方。道連れと山札組で共通
// 主は専用の曲。強敵は「道の主」か「道中の戦い」。普通の敵はタイプ別の曲と場所の曲が交互
const KIN = { susu: ["susu", "momen", "take"], nuri: ["nuri", "gama", "garan", "nama", "kuruma", "gozu", "mezu"], mata: ["mata", "hibi", "satori", "amano"], futa: ["futa", "nui", "busuma", "yume"] }; // 群れ、力自慢、化かし、怪談
export const kin = (id) => Object.keys(KIN).find((k) => KIN[k].includes(id)) || "susu";
export const tuneOf = (M, f, step) => (M.BOSS.includes(f.id) ? "b_" + f.id : f.hard ? (step % 2 ? "michi" : "nushi") : step % 2 ? M.FOE[f.id].home : "b_" + kin(f.id));
// こいこい中はサビ。主の命が半分を切ったら激昂、残りわずかでサビへ。危ない時と主の終盤は重ねも入る。[場面, 重ね]
export function sceneOf(M, G, koi) {
  const boss = M.BOSS.includes(G.id), r = G.foes.reduce((a, f) => a + Math.max(0, f.life), 0) / Math.max(1, G.foes.reduce((a, f) => a + f.max, 0)), wild = r <= 0.5 || G.foes.some((f) => f.rage && f.life > 0), low = G.life <= G.max * 0.3;
  if (koi) return ["B", koi > 1 || low || (boss && wild) ? 1 : 0]; if (boss) return r <= 0.2 ? ["B", 1] : [wild ? "C" : "A", 0]; return [r <= 0.35 ? "B" : "A", 0];
}
