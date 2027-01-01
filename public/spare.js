// 使い終わった絵の片づけ。スマホで絵に使える記憶には限りがあり、あふれると画面が空になる
const L = [];
// 絵をためる所が片づけ方を登録する。hard: いま使っていそうな物まで全部捨てる時
export const shed = (f) => { L.push(f); };
export const purge = (hard = false) => { for (const f of L) try { f(hard); } catch (e) { console.error(e); } };
// 紙を返す。大きさ0でその場で記憶が空く
export const give = (c) => { if (c) c.width = c.height = 0; };
export const empty = (M, of = (c) => c) => { for (const c of M.values()) give(of(c)); M.clear(); };
// 画面から外れた紙を少し待って返す。戻ってきた紙は残す
export function tend(root) {
  const gone = new Set(); let id = 0; const sweep = () => { id = 0; for (const c of gone) if (!c.isConnected) { c.spent = 1; give(c); } gone.clear(); };
  new MutationObserver((M) => { for (const m of M) for (const n of m.removedNodes) if (n.nodeType === 1) { if (n.localName === "canvas") gone.add(n); else for (const c of n.querySelectorAll("canvas")) gone.add(c); } if (gone.size && !id) id = setTimeout(sweep, 1200); }).observe(root, { childList: true, subtree: true });
}
