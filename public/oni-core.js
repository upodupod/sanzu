// 鬼札の中身。札・特技・役・お守りと、打点の計算。サーバーとCPUとスマホで同じものを使う
export const SEATS = 3, HAND = 5, REDO = 2, GOAL = 3, DUSK = 5; // DUSK: この番から夜がふけて、差が2倍、3倍…になる
export const LIFE = (n) => 80 + 35 * (n - 1); // n回目の決闘の命。山札が育つぶん、命もふえる
export const MON = { t: "月", h: "花", y: "雪", o: "鬼" };
// 軸: 決闘のあいだ貯まり続けるもの
export const AXIS = { kiba: "牙", tama: "魂", doku: "毒", mushi: "羽虫", yaku: "役", kuri: "木霊", mamori: "守り" };
export const SOULS = 5;
export const FIRST = { kemo: 2, haka: 3, noroi: 3, mushi: 2 }; // 始めから貯まっている数
export const CLASS = {
  kemo: { name: "獣飼い", ax: "kiba", text: "喰うほど、どの札も強くなる", own: "牙1つにつき、どの札も力+1。始めから2つ" }, haka: { name: "墓守", ax: "tama", text: "墓に落ちた札の数が、倍になる", own: `魂${SOULS}つごとに倍+1。札が墓に落ちるたびに魂+1。始めから3つ` },
  noroi: { name: "呪い屋", ax: "doku", text: "打ち負けても、毒で命をけずる", own: "毎番、毒の数だけ相手の命がへる。始めから3つ" }, mushi: { name: "蟲使い", ax: "mushi", text: "羽虫をふやして、数で押す", own: "羽虫1匹につき、打点に力+1。始めから2匹" },
};
// 特技: [印, 名前, 説明, 軸, 1なら戦いの始めに起きる]。# は数
export const SIG = {
  kui: ["喰", "喰う", "右どなりの札を喰い、その力の2倍をもらう。牙+1。喰われた札は決闘が終わるまで消える", "kiba"], esa: ["餌", "餌", "喰われると、さらに牙+#", "kiba"], kiba: ["牙", "牙をとぐ", "牙+#", "kiba"], kibam: ["吼", "咆哮", "牙#つにつき倍+1", "kiba"],
  otosu: ["落", "墓落とし", "山札から#枚を墓に落とす。魂+#", "tama"], yomi: ["蘇", "蘇り", "使っても手札に戻る", "tama"], tama: ["魂", "魂喰い", "魂#つにつき力+1", "tama"], yobu: ["呼", "墓呼び", "墓でいちばん強い札も、いっしょに働く", "tama"],
  doku: ["毒", "毒", "相手に毒#", "doku"], dokup: ["蝕", "蝕み", "相手の毒1つにつき力+#", "doku"], dokum: ["疫", "疫病", "相手の毒#つにつき倍+1", "doku"], suu: ["吸", "毒吸い", "相手の毒の数だけ命+", "doku"],
  fuya: ["増", "増える", "羽虫+#", "mushi"], muship: ["群", "群れ", "羽虫1匹につき力+#", "mushi"], mushim: ["雲", "大群", "羽虫#匹につき倍+1", "mushi"], haji: ["爆", "はじける", "羽虫をぜんぶ使い、1匹につき力+#", "mushi"],
  bai: ["倍", "倍がけ", "倍+#", ""], yaku: ["役", "役者", "役がそろえば倍+#", "yaku"], soro: ["揃", "おそろい", "同じ紋のほかの札1枚につき力+#", "yaku"], kuri: ["返", "木霊", "左の札が、もう一度働く", "kuri"], gou: ["号", "号令", "右にある札の力+#", ""], hashi: ["端", "しんがり", "右端に置くと倍+#", ""], hitori: ["独", "一匹", "1枚だけで出すと倍+#", ""], gyaku: ["逆", "逆境", "命が相手より少なければ倍+#", ""],
  mamori: ["盾", "盾", "打ち負けたときの傷を#防ぐ", "mamori"], hi: ["灯", "灯り", "命+#", "mamori"], hiku: ["引", "札を引く", "次の番、札を#枚多く引く", ""], noroi: ["呪", "呪い", "相手のいちばん強い札の力-#", "mamori", 1], fuu: ["封", "封じ", "相手の倍-#", "mamori", 1],
  // 極の札だけの技
  toboe: ["吠", "遠吠え", "牙+2。牙5つにつき倍+1", "kiba"], obi: ["尾", "九つの尾", "左の札が、あと2回働く", "kuri"], sabaki: ["裁", "裁き", "相手の倍を半分にする。魂+3", "tama", 1], yomiji: ["黄", "黄泉帰り", "墓の強い札3枚も、いっしょに働く", "tama"], utsusu: ["鏡", "鏡写し", "相手のいちばん強い札の力を奪う。毒3", "doku", 1], tatari: ["祟", "祟り", "相手の毒が2倍になる", "doku"], mukade: ["百", "百の足", "羽虫が2倍になる", "mushi"], ito: ["糸", "糸しばり", "相手のまんなかの札は働けない。羽虫+3", "mushi", 1], yatsu: ["八", "八つ首", "倍+3", ""], sakamori: ["酒", "酒盛り", "命+15。倍+2", "mamori"],
};
export const cut = (s) => { const [k, n] = s.split(":"); return [k, +n || 0]; }, tell = (s) => { const [k, n] = cut(s); return SIG[k][2].replaceAll("#", n); };
// 役: [名前, 条件, 倍, おまけの種類, おまけの数]。1段そだつと倍+1
export const YAKU = { s: ["雪月花", "雪・月・花", 1], t: ["月見", "月が3つ", 2], h: ["花見", "花が3つ", 1, "命", 8], y: ["雪見", "雪が3つ", 1, "盾", 10] };
export const works = (k, lv = 0, x = 0) => `倍+${YAKU[k][2] + lv + x}${YAKU[k][3] ? ` ${YAKU[k][3]}+${YAKU[k][4]}` : ""}`;
// 札: 名前 | クラス(-は共通) | 紋 | 力 | 特技 | r:珍 g:極
const RAW = {
  nezumi: "野ねずみ|kemo|t|1|esa:1", koro: "子狼|kemo|t|3|kiba:1", ten: "貂|kemo|h|3|gou:2", saru: "猿|kemo|t|2|kuri", shishi: "猪|kemo|h|4|kui", uma: "首なし馬|kemo|y|4|soro:1", tora: "虎|kemo|y|3|kui", osa: "狼の長|kemo|t|2|kiba:2|r", washi: "大鷲|kemo|y|2|kiba:1 bai:1|r", ushi: "牛鬼|kemo|h|7|kui|r", nue: "鵺|kemo|o|3|kui kibam:6|r", makami: "大口真神|kemo|t|3|toboe|g", kyubi: "九尾|kemo|h|6|obi|g",
  share: "しゃれこうべ|haka|y|2|yomi", mukuro: "骸|haka|y|5|otosu:1", hinu: "骨犬|haka|t|3|otosu:2", hori: "墓掘り|haka|h|2|otosu:3", kyon: "屍人|haka|h|3|yomi", tsuka: "塚守|haka|h|3|tama:3", musha: "骸骨武者|haka|t|4|mamori:8", yurei: "幽霊|haka|y|4|yomi bai:1|r", shini: "死神|haka|t|4|otosu:2 bai:1|r", kasha: "火車|haka|h|5|yobu|r", gasha: "がしゃ髑髏|haka|y|5|tama:2|r", enma: "閻魔|haka|y|7|sabaki|g", izanami: "黄泉姫|haka|h|5|yomiji|g",
  wara: "藁人形|noroi|h|1|doku:3", kugi: "丑の刻参り|noroi|h|5|noroi:5", gama: "蝦蟇|noroi|y|4|doku:3", ningyo: "生き人形|noroi|h|4|fuu:1", rou: "人面蝋燭|noroi|t|3|dokup:1", nure: "濡れ女|noroi|y|6|suu", hannya: "般若|noroi|t|6|noroi:4", ga: "毒蛾|noroi|y|3|doku:5|r", hyaku: "百目|noroi|y|4|fuu:1 dokup:1|r", onryo: "怨霊|noroi|t|4|dokum:4|r", kodoku: "蠱毒|noroi|h|3|doku:3 dokup:1|r", ungai: "雲外鏡|noroi|y|7|utsusu|g", tatarig: "祟り神|noroi|o|5|tatari|g",
  tamago: "卵|mushi|y|1|fuya:3", ari: "蟻|mushi|t|3|fuya:2", abura: "油虫|mushi|h|2|fuya:2", hotaru: "蛍|mushi|y|3|muship:1", hachi: "蜂|mushi|h|3|haji:2", kabuto: "兜虫|mushi|t|4|mamori:8", kama: "蟷螂|mushi|y|4|hashi:1", kumo: "土蜘蛛|mushi|h|3|noroi:4", joou: "女王蟻|mushi|t|2|fuya:4|r", ooga: "大蛾|mushi|h|3|mushim:4|r", inago: "蝗の群れ|mushi|y|5|haji:6|r", omukade: "大百足|mushi|t|5|mukade|g", joro: "女郎蜘蛛|mushi|h|9|ito|g",
  karasu: "烏|-|t|3|hiku:1", inu: "野犬|-|h|5|", kame: "石亀|-|y|3|mamori:8", ookami: "狼|-|t|4|soro:2", kuma: "熊|-|y|6|", fukurou: "梟|-|y|2|yaku:1", hebi: "蛇|-|h|3|soro:2", shika: "鹿|-|h|3|gou:2", yagi: "黒山羊|-|y|3|gyaku:1", neko: "化け猫|-|t|3|hashi:1", hari: "針鼠|-|y|3|soro:2", jizo: "地蔵|-|h|2|hi:6", itachi: "鎌鼬|-|t|3|kuri|r", tanuki: "狸|-|t|2|yaku:1", oni: "鬼|-|o|7||r", gaki: "餓鬼|-|o|4|hitori:3", hitodama: "人魂|-|o|1|hi:3", dokuro: "生首|-|o|3|", orochi: "八岐大蛇|-|y|8|yatsu|g", shuten: "酒呑童子|-|o|7|sakamori|g",
};
export const CARDS = Object.fromEntries(Object.entries(RAW).map(([id, s]) => { const [name, cls, m, p, sig, r] = s.split("|"); return [id, { id, name, cls, m, p: +p, s: sig ? sig.split(" ") : [], r: r || "" }]; }));
export const START = {
  kemo: ["nezumi", "nezumi", "koro", "koro", "ten", "shishi", "tora", "uma", "inu"], haka: ["share", "mukuro", "mukuro", "hinu", "hori", "kyon", "tsuka", "musha", "neko"],
  noroi: ["wara", "wara", "gama", "gama", "rou", "kugi", "hannya", "ningyo", "neko"], mushi: ["tamago", "ari", "ari", "abura", "hotaru", "hachi", "kama", "kumo", "kabuto"],
};
export const RELIC = {
  sakazuki: ["朱の盃", "番の始めに命+6"], tsubo: ["骨壺", "引き直しが2回ふえる"], men: ["鬼の面", "左端の札の力+7"], ishi: ["守り石", "始めの命+45"], te: ["三本目の手", "手札が6枚になる"], suzu: ["双子の鈴", "役がそろうと、さらに倍+1"], omori: ["分銅", "3枚並べると力+6"], hane: ["黒い羽", "始めの3番は倍+1"],
  su: ["蜂の巣", "牙・魂・毒・羽虫が、始めから3つ多い"], katana: ["血抜き刀", "打ち勝つと、さらに命を8けずる"], haka: ["墓石", "打ち負けたときの傷を12防ぐ"], kane: ["早鐘", "命が半分以下なら倍+2"], hari: ["針山", "打ち負けたとき、相手の命も12けずる"], neko: ["招き猫", "これからもらう札は、力+3"], kiba: ["牙飾り", "同じ紋が2枚以上あると力+6"], kagami: ["鏡", "始めて打ち負けたときの傷をなくす"],
};
export const fresh = (id) => { const { m, p, s } = CARDS[id]; return { id, m, p, s: [...s] }; };
export const alike = (a, b) => a === b || a === "o" || b === "o";
export function yakuOf(M, yk = {}) { if (M.length < SEATS || M.some((m) => !m)) return null; const w = M.filter((m) => m === "o").length, F = ["t", "h", "y"].filter((k) => M.every((m) => alike(m, k))); if (new Set(M.filter((m) => m !== "o")).size + w === SEATS) F.push("s"); return F.sort((a, b) => YAKU[b][2] + (yk[b] || 0) - YAKU[a][2] - (yk[a] || 0))[0] || null; }

// 並べた札の打点。c: {cls, rel, yk, n: 自分の数え, od: 相手の毒, life, foe: 相手の命, max: 始めの命, grave, turn}  hit: 相手からの邪魔 {cut: {席: 力}, bind: 席, steal}
// ev は見せるための記録: [席(-1は札以外), 名目, ふえた力, ふえた倍, 力の合計, 倍の合計]
export function count(c, L, hit = {}) {
  const o = { f: hit.steal || 0, x: 1, n: c.n, od: c.od, hp: 0, guard: 0, draw: 0, gone: [], ev: [] }, on = (r) => c.rel.includes(r), Q = L.map((q, k) => q && { ...q, k, p: Math.max(0, q.p - (hit.cut?.[k] || 0)), add: 0 }), live = Q.filter(Boolean), M = L.map((q) => q?.m), y = yakuOf(M, c.yk), first = live[0]; if (hit.steal) o.ev.push([-1, "奪", hit.steal, 0, o.f, 1]);
  const might = (q) => q.p + q.add + (c.cls === "kemo" ? o.n : 0) + (q === first && on("men") ? 7 : 0);
  const fire = (q, deep, why) => {
    if (q.k === hit.bind) return; let f = 0, x = 0; const S = q.s.map(cut), ate = [];
    for (const [k, n] of S) { if (k === "kiba") o.n += n; if (k === "toboe") o.n += 2; if (k === "ito" || k === "sabaki") o.n += 3; if (k === "utsusu") o.od += 3; if (k === "otosu") o.n += n; if (k === "doku") o.od += n; if (k === "tatari") o.od *= 2; if (k === "fuya") o.n += n; if (k === "mukade") o.n *= 2; }
    for (const [k] of S) if (k === "kui") { const r = Q[q.k + 1]; if (r && !o.gone.includes(r.k)) { f += (r.p + r.add) * 2; o.gone.push(r.k); ate.push(r.k); o.n += 1 + r.s.map(cut).reduce((t, [k, n]) => t + (k === "esa" ? n : 0), 0); } }
    f += might(q); for (const [k, n] of S) {
      if (k === "kibam") x += Math.floor(o.n / n); if (k === "toboe") x += Math.floor(o.n / 5); if (k === "tama") f += Math.floor(o.n / n); if (k === "dokup") f += o.od * n; if (k === "dokum") x += Math.floor(o.od / n); if (k === "suu") o.hp += o.od; if (k === "muship") f += o.n * n; if (k === "mushim") x += Math.floor(o.n / n); if (k === "haji") { f += o.n * n; o.n = 0; }
      if (k === "bai") x += n; if (k === "yatsu") x += 3; if (k === "yaku" && y) x += n; if (k === "soro") f += n * live.filter((r) => r !== q && alike(r.m, q.m)).length; if (k === "gou") for (const r of live) if (r.k > q.k) r.add += n; if (k === "hashi" && q.k === SEATS - 1) x += n; if (k === "hitori" && live.length === 1) x += n; if (k === "gyaku" && c.life < c.foe) x += n; if (k === "mamori") o.guard += n; if (k === "hi") o.hp += n; if (k === "sakamori") { o.hp += 15; x += 2; } if (k === "hiku") o.draw += n;
    }
    o.f += f; o.x += x; o.ev.push([q.k, why || "", f, x, o.f, o.x, ate[0] ?? -1, o.n, o.od]); if (deep) return;
    for (const [k] of S) { const r = Q[q.k - 1], G = (n) => [...c.grave].sort((a, b) => b.p - a.p).slice(0, n); if (k === "kuri" && r && !o.gone.includes(r.k)) fire(r, 1, "木霊"); if (k === "obi" && r && !o.gone.includes(r.k)) { fire(r, 1, "尾"); fire(r, 1, "尾"); } if (k === "yobu") for (const g of G(1)) fire({ ...g, k: q.k, add: 0, s: g.s.filter((s) => !/^(kui|yobu)/.test(s)) }, 1, CARDS[g.id].name); if (k === "yomiji") for (const g of G(3)) fire({ ...g, k: q.k, add: 0, s: g.s.filter((s) => !/^(kui|yobu)/.test(s)) }, 1, CARDS[g.id].name); }
  };
  for (const q of live) if (!o.gone.includes(q.k)) fire(q);
  const plus = (why, f, x) => { if (!f && !x) return; o.f += f; o.x += x; o.ev.push([-1, why, f, x, o.f, o.x, -1, o.n, o.od]); };
  if (live.length) { if (c.cls === "mushi") plus("羽虫", o.n, 0); if (c.cls === "haka") plus("魂", 0, Math.floor(o.n / SOULS)); if (on("omori") && live.length === SEATS) plus("分銅", 6, 0); if (on("hane") && c.turn < 4) plus("黒い羽", 0, 1); if (on("kane") && c.life <= c.max / 2) plus("早鐘", 0, 2); if (on("kiba") && live.some((q) => live.some((r) => r !== q && r.m === q.m))) plus("牙飾り", 6, 0); }
  if (y) { const [, , x, e, n] = YAKU[y]; if (e === "命") o.hp += n; if (e === "盾") o.guard += n; plus(y, 0, x + (c.yk[y] || 0) + (on("suzu") ? 1 : 0)); o.y = y; } if (on("haka")) o.guard += 12; o.sum = o.f * o.x; return o;
}
// 相手への邪魔。L: 自分の札 F: 相手の札
export function foul(L, F) {
  const h = { cut: {}, x: 0, half: 0, ev: [] }, G = F.map((q, k) => [q, k]).filter(([q]) => q), top = () => G.reduce((a, b) => (b[0].p - (h.cut[b[1]] || 0) > a[0].p - (h.cut[a[1]] || 0) ? b : a), G[0]); let got = 0;
  L.forEach((q, k) => { for (const [s, n] of q ? q.s.map(cut) : []) { if (s === "fuu") { h.x += n; h.ev.push([k, s, -1, n]); } if (s === "sabaki") { h.half++; h.ev.push([k, s, -1, 0]); } if (!G.length) continue; const [c, j] = top(); if (s === "noroi") { h.cut[j] = (h.cut[j] || 0) + n; h.ev.push([k, s, j, n]); } if (s === "utsusu") { const v = Math.max(0, c.p - (h.cut[j] || 0)); h.cut[j] = (h.cut[j] || 0) + v; got += v; h.ev.push([k, s, j, v]); } if (s === "ito" && F[1]) { h.bind = 1; h.ev.push([k, s, 1, 0]); } } }); return [h, got];
}

export class Duel {
  // sides: [{cls, deck: 札の一覧, rel: お守り, yk: 役の段}] × 2  n: 何回目の決闘か
  constructor(sides, rnd, n = 1) {
    this.r = rnd; this.u = 0; this.turn = 0; this.over = -1;
    this.sd = sides.map((q) => { const max = LIFE(n) + (q.rel.includes("ishi") ? 45 : 0), D = this.mix(q.deck).map((c) => ({ ...c, u: ++this.u })), hand = q.rel.includes("te") ? HAND + 1 : HAND, g = D.findIndex((c, j) => j > hand + 5 && CARDS[c.id].r === "g"); if (g > 0) { const t = Math.floor(rnd() * (hand + 6)); [D[t], D[g]] = [D[g], D[t]]; } // 極の札は3番目までに必ず来る
      return { cls: q.cls, rel: q.rel, yk: q.yk || {}, deck: D, grave: [], gone: [], hand: [], lay: Array(SEATS).fill(null), max, life: max, n: q.cls === "noroi" ? 0 : FIRST[q.cls] + (q.rel.includes("su") ? 3 : 0), doku: 0, redo: REDO + (q.rel.includes("tsubo") ? 2 : 0), size: hand, more: 0, mirror: q.rel.includes("kagami") ? 1 : 0, done: false }; });
    this.sd.forEach((s, i) => { if (s.cls === "noroi") this.sd[1 - i].doku = FIRST.noroi + (s.rel.includes("su") ? 3 : 0); }); this.open();
  }
  mix(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(this.r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  draw(s) { if (!s.deck.length) { s.deck = this.mix(s.grave); s.grave = []; } if (!s.deck.length) return false; s.hand.push(s.deck.shift()); return true; }
  open() { this.turn++; for (const s of this.sd) { while (s.hand.length < s.size + s.more && this.draw(s)); s.more = 0; if (s.rel.includes("sakazuki") && this.turn > 1) s.life = Math.min(s.max, s.life + 6); s.lay = Array(SEATS).fill(null); s.done = false; } }
  // 並べ方を決める。L: 札の番号(0は空き)
  set(i, L) { const s = this.sd[i], U = Array.from({ length: SEATS }, (_, k) => L[k] | 0), V = U.filter(Boolean); if (s.done || new Set(V).size !== V.length || V.some((u) => !s.hand.some((c) => c.u === u))) return false; s.lay = U.map((u) => u || null); return true; }
  // 並べた札は残して、残りの手札を引き直す
  again(i) { const s = this.sd[i], out = s.hand.filter((c) => !s.lay.includes(c.u)); if (s.done || s.redo < 1 || !out.length) return false; s.redo--; s.hand = s.hand.filter((c) => s.lay.includes(c.u)); const n = out.length; for (let k = 0; k < n; k++) if (!s.deck.length && !s.grave.length) break; else this.draw(s); while (s.hand.length < s.lay.filter(Boolean).length + n && out.length) s.hand.push(out.shift()); s.deck.push(...this.mix(out)); return true; }
  laid(i) { const s = this.sd[i]; return s.lay.map((u) => s.hand.find((c) => c.u === u) || null); }
  ctx(i) { const s = this.sd[i], o = this.sd[1 - i]; return { cls: s.cls, rel: s.rel, yk: s.yk, n: s.n, od: o.doku, life: s.life, foe: o.life, max: s.max, grave: s.grave, turn: this.turn }; }
  night() { return Math.max(1, this.turn - DUSK + 2); }
  // 勝負。画面で見せるための記録を返す
  fight() {
    const S = this.sd, L = [this.laid(0), this.laid(1)], F = [foul(L[0], L[1]), foul(L[1], L[0])], C = [0, 1].map((i) => { const [h] = F[1 - i]; const o = count(this.ctx(i), L[i], { ...h, steal: F[i][1] }); o.x = Math.max(1, o.x - h.x); for (let k = 0; k < h.half; k++) o.x = Math.max(1, Math.ceil(o.x / 2)); o.sum = o.f * o.x; return o; });
    S.forEach((s, i) => { s.life = Math.min(s.max, s.life + C[i].hp); s.n = C[i].n; S[1 - i].doku = C[i].od; }); const mid = S.map((s) => s.life), w = C[0].sum === C[1].sum ? -1 : C[0].sum > C[1].sum ? 0 : 1, rec = { L, foul: F.map(([h]) => h.ev), C: C.map(({ ev, f, x, sum, y, hp, guard, gone }) => ({ ev, f, x, sum, y, hp, guard, gone })), mid, w, night: this.night(), hurt: 0, back: 0 };
    if (w >= 0) { const l = S[1 - w]; let d = Math.max(0, (C[w].sum - C[1 - w].sum) * rec.night - C[1 - w].guard); if (d && l.mirror) { l.mirror = 0; rec.mirror = 1; d = 0; } if (S[w].rel.includes("katana")) d += 8; l.life -= d; rec.hurt = d; if (l.rel.includes("hari")) { S[w].life -= 12; rec.back = 12; } }
    rec.doku = S.map((s) => s.doku); for (const s of S) s.life -= s.doku; rec.end = S.map((s) => s.life);
    // 使った札は墓へ。喰われた札は消え、蘇る札は手札に残る
    S.forEach((s, i) => { const o = C[i]; L[i].forEach((c, k) => { if (!c) return; const soul = () => { if (s.cls === "haka") s.n++; }; if (o.gone.includes(k)) { s.hand = s.hand.filter((q) => q !== c); s.gone.push(c); return; } soul(); if (c.s.includes("yomi")) return; s.hand = s.hand.filter((q) => q !== c); s.grave.push(c); }); const n = L[i].reduce((t, c) => t + (c ? c.s.map(cut).reduce((a, [k, v]) => a + (k === "otosu" ? v : 0), 0) : 0), 0); for (let k = 0; k < n && s.deck.length; k++) s.grave.push(s.deck.shift()); s.more = o.draw; });
    const [a, b] = rec.end; if (a <= 0 || b <= 0) this.over = a === b ? (this.r() < 0.5 ? 0 : 1) : a > b ? 0 : 1; return rec;
  }
}
// 勝負を見せる長さ(秒)。サーバーと画面で合わせる
// 極の札が技を出すところ。戦いの始めに起きる技は、そこでもう見せている
export const big = (rec, i, e) => { const c = e[0] >= 0 && !e[1] && CARDS[rec.L[i][e[0]].id]; return !!c && c.r === "g" && !SIG[cut(c.s[0])[0]][4]; };
export const pace = (rec) => Math.min(0.42, 2.6 / Math.max(1, ...rec.C.map((c) => c.ev.length)));
export function times(rec) { const p = pace(rec), T = rec.C.map((c, i) => { let t = 0; return c.ev.map((e) => { const a = t; t += p + (big(rec, i, e) ? 0.6 : 0) + (YAKU[e[1]] ? 0.35 : 0); return a; }).concat(t); }), open = 0.55, foulT = rec.foul.some((e, i) => e.some(([k]) => CARDS[rec.L[i][k].id].r === "g")) ? 0.95 : rec.foul.some((e) => e.length) ? 0.6 : 0, run = open + foulT, end = run + Math.max(0.3, T[0].at(-1), T[1].at(-1)); return { foul: open, run, T, clash: end, tick: end + 1.05, whole: end + 1.05 + (rec.doku.some(Boolean) ? 0.6 : 0.15) }; }

// 決闘のあとの強化。[名前, 説明, 札を選ぶか]
export const BOON = { kitae: ["鍛える", "札1枚の力+4", 1], utsushi: ["写す", "同じ札をもう1枚", 1], suteru: ["捨てる", "いらない札を1枚捨てる", 1], oni: ["鬼の印", "札1枚を鬼札にする。どの紋にもなる", 1], horu: ["彫る", "札1枚に特技を足す", 1], kiwami: ["極の札", "", 0], yaku: ["役を育てる", "", 0], mamori: ["お守り", "", 0] };
export const CARVE = { "-": ["bai:1", "kuri", "gou:3", "soro:3", "yaku:1", "hashi:1"], kemo: ["kiba:1", "kui"], haka: ["otosu:2", "yomi"], noroi: ["doku:2", "dokup:1"], mushi: ["fuya:2", "muship:1"] }; // 彫れる特技
export function fit(b, deck, n) { const c = deck[n], [k, x] = b; if (!c) return false; return k === "suteru" ? deck.length > 6 : k === "utsushi" ? CARDS[c.id].r !== "g" : k === "oni" ? c.m !== "o" : k === "horu" ? c.s.length < 3 && !(c.s.includes(x) && !cut(x)[1]) : true; }
export function perform(b, deck, n) { if (!fit(b, deck, n)) return false; const c = deck[n], [k, x] = b; if (k === "suteru") deck.splice(n, 1); else if (k === "utsushi") deck.push({ ...c, s: [...c.s] }); else { if (k === "kitae") c.p += 4; if (k === "oni") c.m = "o"; if (k === "horu") { const [q, v] = cut(x), j = c.s.findIndex((s) => cut(s)[0] === q); if (j >= 0) c.s[j] = `${q}:${cut(c.s[j])[1] + v}`; else c.s.push(x); } c.up = (c.up || 0) + 1; } return true; }
// 札の軸の一覧
export const axes = (c) => [...new Set(c.s.map((s) => SIG[cut(s)[0]][3]).filter(Boolean))];
