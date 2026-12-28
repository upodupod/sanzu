// いけにえの中身。札・特技・お守りと、決闘の計算。サーバーとCPUとスマホで同じものを使う
export const LANES = 4, LIMIT = 7, GOAL = 3, HEAT = 4, LAST = 12, FULL = 9, CAP = 4; // LIMIT: 秤がこれだけ傾いたら決着。CAP: 1回の戦いで秤に入る上限。HEAT: この番を過ぎると、限界が1ずつ縮む
// 特技: [名前, 説明]
export const SIG = {
  tobu: ["飛ぶ", "札をとびこえて、秤をたたく"], miha: ["見張り", "飛ぶ相手もふせぐ"], doku: ["毒", "傷つけた札を必ず倒す"], ryo: ["両なぐり", "左右ななめ前の2か所を攻撃"], mitsu: ["三つなぐり", "前と左右ななめ前の3か所を攻撃"], nido: ["二回", "2回攻撃する"], toge: ["とげ", "なぐってきた札に1の傷"],
  tate: ["盾", "最初の攻撃を1回ふせぐ"], tsura: ["貫く", "あまった攻撃が秤に入る"], sente: ["先手", "先に攻撃。倒せば反撃されない"], suu: ["吸う", "傷つけるたびに体+1"], nie3: ["贄三つ", "捧げると血3つぶん"], nokoru: ["消えない", "捧げても場に残る"], uke: ["受け継ぐ", "捧げると、出した札が攻+1 体+2"], nioi: ["血の匂い", "味方を捧げるたびに攻+1"], hidane: ["火種", "捧げると秤に2"],
  yomi: ["蘇り", "倒れても捧げても、次の番に手札へ戻る"], hone: ["骨だらけ", "倒れるか捧げると骨3"], michi: ["道連れ", "なぐり倒されると、前の札も倒す"], noroi: ["呪い", "前の札の攻-1"], haka: ["墓荒らし", "味方が倒れるたびに攻+1 体+1"], ko: ["子だくさん", "出すと贄を2枚もらう"], fueru: ["増える", "出すと同じ札をもう1枚もらう"], gou: ["号令", "両どなりの味方の攻+1"],
  mure: ["群れ", "場の味方1枚につき攻+1"], kui: ["骨食い", "出すと骨を全部食べ、2本ごとに攻+1 体+1"], sodatsu: ["育つ", "番の終わりに攻+1 体+1（3回まで）"], hiku: ["札を引く", "出すと札を1枚引く"],
};
export const CLASS = {
  kemo: { name: "獣飼い", text: "大きな獣で押しつぶす", off: "nezumi" }, haka: { name: "墓守", text: "骨をためて、何度も蘇る", off: "share" },
  noroi: { name: "呪い屋", text: "毒と道連れで、相手を減らす", off: "wara" }, mushi: { name: "蟲使い", text: "小さな蟲を、増やして群れる", off: "tamago" },
};
// 札: 名前 | クラス(-は共通) | 血 | 骨 | 攻 | 体 | 特技 | 珍しい
const RAW = {
  nezumi: "野ねずみ|kemo|0|0|0|1||o", share: "しゃれこうべ|haka|0|0|0|1||o", wara: "藁人形|noroi|0|0|0|1|toge|o", tamago: "卵|mushi|0|0|0|1||o", hamushi: "羽虫|mushi|0|0|1|1|tobu|t",
  karasu: "烏|-|1|0|1|2|tobu", inu: "野犬|-|1|0|2|1|", kame: "石亀|-|1|0|1|4|", ookami: "狼|-|2|0|3|3|", kuma: "熊|-|3|0|6|7|", fukurou: "梟|-|2|0|3|4|tobu miha", hebi: "蛇|-|1|0|1|2|doku", shika: "鹿|-|2|0|3|3|ryo", yagi: "黒山羊|-|1|0|0|2|nie3", neko: "化け猫|-|1|0|0|2|nokoru", hari: "針鼠|-|1|0|2|2|toge", jizo: "地蔵|-|0|0|0|4|",
  itachi: "鎌鼬|-|2|0|2|2|nido", tanuki: "狸|-|1|0|1|1|hiku", oni: "鬼|-|3|0|6|6|tsura", gaki: "餓鬼|-|0|3|2|1|suu", hitodama: "人魂|-|0|3|2|2|tobu", dokuro: "生首|-|0|2|1|1|sente",
  koro: "子狼|kemo|1|0|1|3|sodatsu", ten: "貂|kemo|1|0|1|3|nioi", saru: "猿|kemo|1|0|2|2|uke", shishi: "猪|kemo|2|0|3|3|tsura", uma: "首なし馬|kemo|2|0|2|4|nido", osa: "狼の長|kemo|3|0|4|5|gou", washi: "大鷲|kemo|2|0|3|4|tobu", tora: "虎|kemo|3|0|6|5|sente", ushi: "牛鬼|kemo|4|0|9|9|tsura", nue: "鵺|kemo|3|0|4|5|mitsu nioi|r",
  mukuro: "骸|haka|0|3|2|1|", hinu: "骨犬|haka|0|5|3|1|sente", hori: "墓掘り|haka|1|0|1|1|hone", yurei: "幽霊|haka|0|5|1|1|tobu yomi", musha: "骸骨武者|haka|0|6|3|4|tate", kyon: "屍人|haka|1|0|1|1|yomi", shini: "死神|haka|2|0|2|2|haka", tsuka: "塚守|haka|0|1|1|4|toge", kasha: "火車|haka|2|0|3|3|kui", gasha: "がしゃ髑髏|haka|0|10|6|8|mitsu|r",
  kugi: "丑の刻参り|noroi|1|0|2|3|noroi", gama: "蝦蟇|noroi|1|0|2|3|doku", ningyo: "生き人形|noroi|1|0|2|2|michi", rou: "人面蝋燭|noroi|0|1|0|3|hidane", nure: "濡れ女|noroi|2|0|3|5|noroi", ga: "毒蛾|noroi|1|0|1|1|tobu doku", hannya: "般若|noroi|2|0|4|5|michi", hyaku: "百目|noroi|3|0|3|6|mitsu noroi", onryo: "怨霊|noroi|0|6|3|3|tobu noroi", kodoku: "蠱毒|noroi|3|0|2|5|mitsu doku|r",
  ari: "蟻|mushi|1|0|0|2|mure", abura: "油虫|mushi|1|0|1|3|fueru", hotaru: "蛍|mushi|1|0|1|3|gou", hachi: "蜂|mushi|1|0|2|1|tobu sente", kabuto: "兜虫|mushi|2|0|3|5|tate", kama: "蟷螂|mushi|2|0|2|4|mitsu", kumo: "土蜘蛛|mushi|2|0|2|5|ko miha", joou: "女王蟻|mushi|2|0|0|5|mure ko", ooga: "大蛾|mushi|2|0|3|4|tobu gou", inago: "蝗の群れ|mushi|3|0|1|3|tobu mure fueru|r",
};
export const CARDS = Object.fromEntries(Object.entries(RAW).map(([id, s]) => { const [name, cls, b, c, a, h, sig, r] = s.split("|"); return [id, { id, name, cls, b: +b, c: +c, a: +a, h: +h, s: sig ? sig.split(" ") : [], r: r || "" }]; }));
export const START = { kemo: ["koro", "koro", "saru", "shishi", "ten", "inu", "karasu", "kuma"], haka: ["mukuro", "mukuro", "hori", "kyon", "yurei", "hinu", "kame", "ookami"], noroi: ["kugi", "gama", "gama", "ningyo", "nure", "rou", "karasu", "ookami"], mushi: ["ari", "ari", "abura", "hotaru", "kama", "hachi", "kame", "kumo"] };
// お守り
export const RELIC = {
  sakazuki: ["朱の盃", "血3つ以上の札が、番ごとに1枚だけ血1つ安い"], tsubo: ["骨壺", "骨5本で始まる"], men: ["鬼の面", "左はしの場所は攻+1"], ishi: ["守り石", "出した札は体+1"], te: ["三本目の手", "始めの札が1枚多い"], suzu: ["双子の鈴", "始めの贄が1枚多い"], omori: ["分銅", "秤が2傾いて始まる"], hane: ["黒い羽", "左はしの味方は飛ぶ"], su: ["蜂の巣", "贄は体+2で、とげを持つ"],
  katana: ["血抜き刀", "札を場から捧げるたび、秤に1"], haka: ["墓石", "味方が倒れると、前の札に2の傷"], kane: ["早鐘", "始めの3番は、味方がみな先手"], hari: ["針山", "味方がみな、とげを持つ"], neko: ["招き猫", "番の始めに手札が5枚以下なら、1枚多く引く"], kiba: ["牙飾り", "攻1の札は攻2になる"], kagami: ["鏡", "秤への最初の攻撃をふせぐ"],
};
export const fresh = (id) => { const { a, h, b, c, s } = CARDS[id]; return { id, a, h, b, c, s: [...s] }; };
const has = (c, k) => !!c && c.s.includes(k);
export const worth = (c) => (c.id === "nezumi" ? 2 : has(c, "nie3") ? 3 : 1); // 血いくつぶん
export const isOff = (c) => CARDS[c.id].r === "o";

const dup = (c) => c && { ...c, s: [...c.s] }, copy = (q) => ({ ...q, deck: q.deck.map(dup), hand: q.hand.map(dup), lane: q.lane.map(dup), back: q.back.map(dup), undo: null });
export class Duel {
  // sides: [{cls, deck: 札の一覧, rel: お守り}] × 2
  constructor(sides, rnd) {
    this.r = rnd; this.u = 0; this.turn = 0; this.over = -1; if (!sides) return;
    this.sd = sides.map((q) => { const deck = q.deck.map((c) => this.card(c)); for (let i = deck.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [deck[i], deck[j]] = [deck[j], deck[i]]; } const s = { cls: q.cls, rel: q.rel, deck, hand: [], lane: Array(LANES).fill(null), back: [], bone: q.rel.includes("tsubo") ? 5 : 0, dmg: q.rel.includes("omori") ? 2 : 0, spark: 0, cut: 0, mirror: q.rel.includes("kagami") ? 1 : 0, done: false, undo: null }, n = q.rel.includes("te") ? 4 : 3; const k = deck.findIndex((c) => c.b === 1 || (c.b === 2 && !c.c)); if (k > 0) deck.unshift(deck.splice(k, 1)[0]); // 必ず1枚は出せる札が来る
      for (let i = 0; i < n; i++) this.draw(s); for (let i = q.rel.includes("suzu") ? 3 : 2; i > 0; i--) this.gift(s); return s; }); this.open();
  }
  clone() { const d = new Duel(null, this.r); Object.assign(d, { u: this.u, turn: this.turn, over: this.over, sd: this.sd.map(copy) }); return d; }
  card(c) { return { ...c, s: [...c.s], u: ++this.u, base: c, sh: c.s.includes("tate") ? 1 : 0, g: 0 }; }
  draw(s) { if (s.deck.length && s.hand.length < FULL) s.hand.push(s.deck.shift()); }
  gift(s) { if (s.hand.length >= FULL) return; const c = this.card(fresh(CLASS[s.cls].off)); if (s.rel.includes("su")) { c.h += 2; if (!has(c, "toge")) c.s.push("toge"); } s.hand.push(c); }
  // 番の始まり
  open() { this.turn++; for (const s of this.sd) { if (this.turn > 1) { this.draw(s); this.gift(s); if (s.rel.includes("neko") && s.hand.length <= 5) this.draw(s); } s.hand.push(...s.back.splice(0)); s.cut = s.rel.includes("sakazuki") ? 1 : 0; s.spark = 0; s.done = false; s.undo = null; s.undo = copy(s); } }
  undo(i) { const s = this.sd[i]; if (s.done || !s.undo) return false; const u = s.undo; this.sd[i] = { ...copy(u), undo: u }; return true; }
  cost(s, c) { return c.b - (c.b > 2 ? s.cut : 0); }
  // off: 捧げる札の u。手札の贄か、場の札
  can(i, u, lane, off) {
    const s = this.sd[i], c = s.hand.find((q) => q.u === u); if (s.done || !c || !(lane >= 0 && lane < LANES) || s.bone < c.c || new Set(off).size !== off.length) return null; const b = this.cost(s, c), L = off.map((o) => s.lane.find((q) => q?.u === o) || s.hand.find((q) => q.u === o && q !== c && isOff(q))); if (L.some((q) => !q)) return null;
    const sum = L.reduce((n, q) => n + worth(q), 0); if (sum < b || L.some((q) => sum - worth(q) >= b)) return null; const at = s.lane[lane]; if (at && (!L.includes(at) || has(at, "nokoru"))) return null; return { s, c, L, b };
  }
  play(i, u, lane, off = []) {
    const q = this.can(i, u, lane, off); if (!q) return false; const { s, c, L } = q; s.hand.splice(s.hand.indexOf(c), 1); s.bone -= c.c; if (c.b > 2) s.cut = 0;
    for (const o of L) { const k = s.lane.indexOf(o); if (k < 0) s.hand.splice(s.hand.indexOf(o), 1); if (has(o, "hidane")) s.spark += 2; if (k >= 0 && s.rel.includes("katana")) s.spark++; if (has(o, "uke")) { c.a++; c.h += 2; } if (!(k >= 0 && has(o, "nokoru"))) { if (k >= 0) s.lane[k] = null; s.bone += this.bones(o); if (has(o, "yomi")) s.back.push(this.card(o.base)); } for (const m of s.lane) if (m && m !== o && has(m, "nioi")) m.a++; }
    if (s.rel.includes("ishi")) c.h++; if (has(c, "kui")) { const n = Math.floor(s.bone / 2); c.a += n; c.h += n; s.bone -= n * 2; } s.lane[lane] = c;
    if (has(c, "ko")) { this.gift(s); this.gift(s); } if (has(c, "fueru") && s.hand.length < FULL) s.hand.push(this.card({ ...c.base, s: c.base.s.filter((k) => k !== "fueru") })); if (has(c, "hiku")) this.draw(s); return true;
  }
  bones(c) { return c.id === "share" ? 2 : has(c, "hone") ? 3 : 1; }
  limit() { return Math.max(1, LIMIT - Math.max(0, this.turn - HEAT)); }
  atk(i, k) {
    const s = this.sd[i], c = s.lane[k]; if (!c) return 0; let a = c.a + (has(c, "mure") ? s.lane.filter(Boolean).length : 0) + (has(s.lane[k - 1], "gou") ? 1 : 0) + (has(s.lane[k + 1], "gou") ? 1 : 0); if (k === 0 && s.rel.includes("men")) a++; if (a === 1 && s.rel.includes("kiba")) a = 2; if (has(this.sd[1 - i].lane[k], "noroi")) a--; return Math.max(0, a);
  }
  sigs(i, k) { const s = this.sd[i], c = s.lane[k], L = [...c.s]; if (!k && s.rel.includes("hane") && !L.includes("tobu")) L.push("tobu"); if (s.rel.includes("hari") && !L.includes("toge")) L.push("toge"); if (s.rel.includes("kane") && this.turn <= 3 && !L.includes("sente")) L.push("sente"); return L; }
  look(i) { return this.sd[i].lane.map((c, k) => c && { u: c.u, id: c.id, a: this.atk(i, k), h: c.h, s: this.sigs(i, k), sh: c.sh, m: c.base.up || 0 }); }
  // 戦い。場所ごとに左から順に、両者が同時になぐる。画面で見せるための記録を返す
  fight() {
    const S = this.sd, steps = []; let ev = []; const cut = (k) => { steps.push({ k, ev, L: [this.look(0), this.look(1)], d: S.map((s) => s.dmg), b: S.map((s) => s.bone) }); ev = []; };
    for (const i of [0, 1]) { S[i].put = 0; if (S[i].spark) { S[i].put = Math.min(CAP, S[i].spark); S[i].dmg += S[i].put; ev.push(["spark", i, S[i].put]); S[i].spark = 0; } } cut("open");
    const face = (i, k, j, n) => { const o = S[1 - i]; if (o.mirror) { o.mirror = 0; ev.push(["guard", i, k, j]); } else { n = Math.min(n, CAP - S[i].put); S[i].put += n; S[i].dmg += n; ev.push(["face", i, k, j, n]); } };
    const hit = (i, c, k, j, a) => {
      const o = S[1 - i], d = o.lane[j]; if (!d || d.h <= 0 || ((has(c, "tobu") || (!k && S[i].rel.includes("hane"))) && !has(d, "miha"))) return face(i, k, j, a);
      if (d.sh) { d.sh = 0; ev.push(["shield", i, k, j]); } else { const left = d.h; d.h -= a; if (has(c, "doku")) d.h = Math.min(d.h, 0); ev.push(["hit", i, k, j, a, has(c, "doku") ? 1 : 0]); if (has(c, "tsura") && a > left) face(i, k, j, a - left); if (has(c, "suu")) { c.h++; ev.push(["heal", i, k]); } }
      if (has(d, "toge") || o.rel.includes("hari")) { const n = has(d, "toge") && o.rel.includes("hari") ? 2 : 1; c.h -= n; ev.push(["thorn", i, k, j, n]); }
    };
    const bury = () => { for (let again = true; again; ) { again = false; for (const i of [0, 1]) for (let k = 0; k < LANES; k++) { const s = S[i], c = s.lane[k]; if (!c || c.h > 0) continue; again = true; s.lane[k] = null; s.bone += this.bones(c); ev.push(["die", i, k]); const f = S[1 - i].lane[k]; if (f && has(c, "michi") && f.h > 0) { f.h = 0; ev.push(["drag", i, k]); } if (f && f.h > 0 && s.rel.includes("haka")) { f.h -= 2; ev.push(["stone", i, k]); } if (has(c, "yomi")) s.back.push(this.card(c.base)); for (const m of s.lane) if (m && m.h > 0 && has(m, "haka")) { m.a++; m.h++; } } } };
    for (let k = 0; k < LANES; k++) {
      const L = [0, 1].map((i) => [i, S[i].lane[k]]).filter(([i, c]) => c && this.atk(i, k) > 0); if (!L.length) continue; const quick = ([i, c]) => has(c, "sente") || (this.turn <= 3 && S[i].rel.includes("kane"));
      for (const G of [L.filter(quick), L.filter((q) => !quick(q))]) { const H = []; for (const [i, c] of G) { if (S[i].lane[k] !== c) continue; const a = this.atk(i, k); if (!a) continue; for (let n = has(c, "nido") ? 2 : 1; n > 0; n--) for (const j of has(c, "mitsu") ? [k - 1, k, k + 1] : has(c, "ryo") ? [k - 1, k + 1] : [k]) if (j >= 0 && j < LANES) H.push([i, c, k, j, a]); } for (const h of H) hit(...h); bury(); } cut(k);
    }
    for (const i of [0, 1]) S[i].lane.forEach((c, k) => { if (!c) return; if (has(c, "sodatsu") && c.g < 3) { c.g++; c.a++; c.h++; ev.push(["grow", i, k]); } if (c.id === "tamago") { const m = this.card(fresh("hamushi")); m.u = c.u; m.h = Math.max(1, c.h); if (has(c, "toge")) m.s.push("toge"); S[i].lane[k] = m; ev.push(["hatch", i, k]); } }); if (ev.length) cut("end");
    const d = S[0].dmg - S[1].dmg; if (Math.abs(d) >= this.limit()) this.over = d > 0 ? 0 : 1; else if (this.turn >= LAST) this.over = this.r() < 0.5 ? 0 : 1; return steps;
  }
}

// 戦いを見せる長さ(秒)。サーバーと画面で合わせる
export const beat = (s) => (s.k === "open" ? 1.7 : s.k === "end" ? 0.8 : 0.8 + Math.min(4, s.ev.length) * 0.12), whole = (L) => 0.3 + L.reduce((t, s) => t + beat(s), 0);
// 儀式。できるものだけが並ぶ
export const RITE = {
  utsusu: ["特技を移す", "1枚を捧げ、その特技を別の札へ", 2], kasane: ["重ねる", "同じ札2枚を1枚に。攻と体を足す", 2], kitae: ["鍛える", "1枚の攻+1 体+2", 1], usui: ["血を薄める", "1枚の血を1つ、骨なら2つ安く", 1], utsushi: ["写す", "同じ札をもう1枚作る", 1], suteru: ["捨てる", "いらない札を2枚まで捨てる", 1], 
};
export const room = 3; // 1枚に付く特技の数
const free = (c) => c.s.length < room;
// 選べる札か。first: 先に選んだ札の番号
export function fit(rite, deck, n, first = -1) {
  const c = deck[n]; if (!c || n === first) return false; const f = deck[first];
  if (rite === "utsusu") return f ? free(c) && f.s.some((k) => !c.s.includes(k)) : c.s.length > 0 && deck.some((q, m) => m !== n && free(q) && c.s.some((k) => !q.s.includes(k))); if (rite === "kasane") return f ? c.id === f.id : deck.some((q, m) => m !== n && q.id === c.id); if (rite === "usui") return c.b > 0 || c.c > 0; if (rite === "suteru") return deck.length > 5; return true;
}
export const able = (rite, deck) => deck.some((_, n) => fit(rite, deck, n));
export function perform(rite, deck, a, b = -1) {
  if (!fit(rite, deck, a) || (RITE[rite][2] === 2 && !fit(rite, deck, b, a))) return false; const c = deck[a], d = deck[b], up = (q, n = 1) => (q.up = (q.up || 0) + n);
  if (rite === "kitae") { c.a++; c.h += 2; up(c); } if (rite === "usui") { c.b ? c.b-- : (c.c = Math.max(0, c.c - 2)); up(c); } if (rite === "utsushi") deck.push({ ...c, s: [...c.s] }); if (rite === "suteru") { for (const q of [c, d]) if (q && deck.length > 5) deck.splice(deck.indexOf(q), 1); }
  if (rite === "utsusu") { for (const k of c.s) if (free(d) && !d.s.includes(k)) d.s.push(k); up(d); deck.splice(a, 1); } if (rite === "kasane") { c.a += d.a; c.h += d.h; c.b = Math.min(c.b, d.b); c.c = Math.min(c.c, d.c); for (const k of d.s) if (free(c) && !c.s.includes(k)) c.s.push(k); up(c, 2 + (d.up || 0)); deck.splice(b, 1); } return true;
}
