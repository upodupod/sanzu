// 魂撃ちのCPU「鬼」。1つ勝つたびに次の段が開く。前の段の強さは全部乗ったまま
export const TOP = 8;
// hp: 命の倍率、gift: 始まりから持つ力の数、ou: 毎戦の始めの奥義のたまり、more: 毎戦もらう力の上乗せ
export const edge = (n) => ({ hp: n < 2 ? 1 : n < 5 ? 1.15 : n < 8 ? 1.35 : 1.6, gift: n < 3 ? 0 : n < 7 ? 1 : 3, ou: n < 4 ? 0 : n < 8 ? 0.5 : 1, more: n < 6 ? 0 : 1 });
export const tell = (n) => { const e = edge(n); return ["先読みが深い", e.hp > 1 && `命${e.hp}倍`, e.gift && `最初から力${e.gift}つ`, e.ou && (e.ou < 1 ? "奥義が半分で開始" : "奥義が満タンで開始"), e.more && "毎戦 力+1"].filter(Boolean); };
const KEY = "sanzu-fiend";
export const beaten = () => { try { return Math.max(0, Math.min(TOP, Math.floor(+localStorage.getItem(KEY)) || 0)); } catch { return 0; } };
export const next = () => Math.min(TOP, beaten() + 1);
// n段に勝った。はじめての段なら true
export const beat = (n) => { if (!(n > beaten())) return false; try { localStorage.setItem(KEY, Math.min(TOP, n)); } catch {} return true; };
