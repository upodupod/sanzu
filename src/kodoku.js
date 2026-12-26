// 蠱毒: 部位を選んで虫を育て、壺の中で食い合わせる。6夜の合計点で決まる。
import { rng } from "./rng.js";
import { PARTS, HEADS, HP, NIGHTS, FINAL, SLOTS, tagsOf, Fight } from "../public/jar.js";
const ids = Object.keys(PARTS), PICKS = 2, HEAD = 25, DRAFT = 45, SNATCH = 12, REROLL = 6, EAT = 5, EASY = 0.85; // EASY: CPUの体力（はじめての人に合わせた手加減）
export class Kodoku {
  static id = "kodoku"; static fps = 10;
  wait = 0.1; over = null;
  constructor({ seats, seed }) {
    this.seats = seats; this.r = rng(seed); this.v = 0; this.ev = []; this.night = 0; this.last = [];
    this.p = seats.map((_, i) => ({ i, head: null, parts: Array(SLOTS).fill(null), bonus: 0, pts: 0, dealt: 0, wins: 0, offer: [], picks: 0, free: 0, ready: false, heads: this.some(Object.keys(HEADS), 3) }));
    this.to("head", HEAD);
  }
  some(a, n) { a = [...a]; const o = []; while (o.length < n && a.length) o.push(...a.splice(Math.floor(this.r() * a.length), 1)); return o; }
  to(ph, sec) { this.ph = ph; this.t = sec; this.v++; for (const p of this.p) p.ready = false; }
  max(p) { const b = HP[Math.max(0, this.night - 1)] * (this.p.length === 2 ? 0.6 : 1) + p.bonus; return Math.max(20, Math.round(b * (p.head === "hiru" ? 0.9 : 1) * (this.seats[p.i].cpu ? EASY : 1))); }
  // 出す部位を選ぶ。持っている系統ほど出やすく、つなぐ部位は両方の印がある人にだけ
  roll(p, n, shared) {
    const have = tagsOf(p.parts), lv = {}, out = []; for (const q of p.parts) if (q) lv[q.id] = q.lv;
    const w = (id) => { const d = PARTS[id], T = [...d.tags]; if (out.includes(id) || lv[id] >= 3) return 0; const duo = T.length > 1; if (duo && !shared && !T.every((t) => have[t])) return 0; let x = duo ? 7 : d.tags === "芯" ? 6 : 10; if (d.rare) x *= 0.2 + 0.13 * this.night; if (shared) return duo || d.rare ? 10 : 2; for (const t of T) if (t !== "芯") x *= 1 + 0.3 * Math.min(4, have[t] || 0); if (lv[id]) x *= 1.7; return x; };
    const draw = (ok) => { const c = ids.filter(ok).map((id) => [id, w(id)]).filter((q) => q[1] > 0); let k = this.r() * c.reduce((a, q) => a + q[1], 0); for (const [id, x] of c) if ((k -= x) <= 0) return out.push(id); if (c.length) out.push(c[0][0]); };
    if (!shared) { if (this.night === 1) { draw((id) => PARTS[id].src); draw((id) => PARTS[id].src); } else draw((id) => [...PARTS[id].tags].some((t) => t !== "芯" && have[t])); }
    while (out.length < n) { const k = out.length; draw(() => true); if (out.length === k) break; }
    return this.some(out, n);
  }
  input(i, m) {
    const p = this.p[i]; if (!p) return;
    if (this.ph === "head") { if (m.t === "head" && !p.head && p.heads.includes(m.id)) { p.head = m.id; if (m.id === "semi") p.parts.push(null); p.parts[1] = { id: HEADS[m.id].start, lv: 1 }; p.ready = true; this.v++; } return; }
    if (this.ph === "snatch") { if (m.t === "take" && i === this.queue[0]) this.snatch(p, m.n | 0, m.s); else if (m.t === "pass" && i === this.queue[0]) this.skip(p); return; }
    if (this.ph !== "draft" || p.ready) return;
    const s = m.s | 0, ok = (x) => Number.isInteger(x) && x >= 0 && x < p.parts.length;
    if (m.t === "take" && p.picks > 0 && p.offer[m.n | 0]) { const n = m.n | 0; if (this.gain(p, p.offer[n], 1, m.s)) { p.offer[n] = null; p.picks--; } }
    else if (m.t === "move" && ok(m.a) && ok(m.b)) [p.parts[m.a], p.parts[m.b]] = [p.parts[m.b], p.parts[m.a]];
    else if (m.t === "eat" && ok(m.s) && p.parts[s] && p.parts.filter(Boolean).length > 1) { p.bonus += EAT * p.parts[s].lv; p.parts[s] = null; }
    else if (m.t === "roll" && p.picks > 0) { if (p.free > 0) p.free--; else if (this.max(p) > 40) p.bonus -= REROLL; else return; p.offer = this.roll(p, 5); }
    else if (m.t === "ready") p.ready = true; else return;
    this.v++;
  }
  // 同じ部位は重なって強くなる。空きがなければ、指定した場所のものを食べて付け替える
  gain(p, id, lv, s) {
    const same = p.parts.find((q) => q?.id === id); if (same) { if (same.lv >= 3) return false; same.lv = Math.min(3, same.lv + lv); return true; }
    let at = Number.isInteger(s) && s >= 0 && s < p.parts.length ? s : p.parts.indexOf(null); if (at < 0) return false;
    if (p.parts[at]) { const e = p.parts.indexOf(null); if (e >= 0) { p.parts[e] = p.parts[at]; } else p.bonus += EAT * p.parts[at].lv; }
    p.parts[at] = { id, lv }; return true;
  }
  snatch(p, n, s) { const id = this.pool[n]; if (!id) return; if (!this.gain(p, id, 2, s)) return; this.pool[n] = null; this.ev.push(["take", p.i, id]); this.queue.shift(); this.t = SNATCH; this.v++; if (!this.queue.length) this.draft(); }
  skip(p) { this.queue.shift(); p.bonus += EAT * 2; this.t = SNATCH; this.v++; if (!this.queue.length) this.draft(); }
  dawn() {
    this.night++; this.fight = null;
    if (this.night === 3 || this.night === 5) { // 奪い合い: 点の低い人から先に取る
      this.queue = [...this.p].sort((a, b) => a.pts - b.pts || a.dealt - b.dealt).map((p) => p.i); const have = this.p.map((p) => p.parts.filter(Boolean).map((q) => q.id)); this.pool = this.roll({ parts: [] }, this.p.length + 1, have); return this.to("snatch", SNATCH);
    }
    this.draft();
  }
  // 前の夜に最下位だった人は、1つ多く取れて、引き直しも1回ただ
  draft() { for (const p of this.p) { p.offer = this.roll(p, 5); p.picks = PICKS + p.free; } this.to("draft", DRAFT); }
  clash() {
    for (const p of this.p) p.bonus += EAT * p.picks; // 選ばなかった分は体力になる
    this.fight = this.p.map((p) => ({ head: p.head, parts: p.parts.map((q) => q && { ...q }), max: this.max(p) }));
    const f = new Fight(this.fight).run(); this.res = { order: f.order, dmg: f.f.map((x) => x.parts.map((q) => [q.s, Math.round(q.dmg)])), sec: f.t, dealt: f.f.map((x) => x.dealt) };
    this.to("fight", f.t + 1.6);
  }
  dusk() {
    const x = this.night === NIGHTS ? FINAL : 1, gain = this.p.length === 2 ? [3, 0] : [3, 1, 0]; this.res.gain = this.p.map(() => 0);
    this.res.order.forEach((i, n) => { const p = this.p[i]; this.res.gain[i] = gain[n] * x; p.pts += gain[n] * x; p.dealt += this.res.dealt[i]; if (!n) p.wins++; p.free = n === this.p.length - 1 ? 1 : 0; });
    for (const p of this.p) for (const q of p.parts) if (q?.id === "hara") p.bonus += PARTS.hara.v[q.lv - 1];
    this.to("after", 7);
  }
  late() {
    if (this.ph === "head") { for (const p of this.p) if (!p.head) this.input(p.i, { t: "head", id: p.heads[0] }); this.dawn(); }
    else if (this.ph === "snatch") { const p = this.p[this.queue[0]], n = this.pool.findIndex((id) => { const q = id && p.parts.find((x) => x?.id === id); return id && (q ? q.lv < 3 : p.parts.includes(null)); }); if (n >= 0) this.snatch(p, n); else this.skip(p); }
    else if (this.ph === "draft") this.clash(); else if (this.ph === "fight") this.dusk(); else if (this.night >= NIGHTS) this.finish(); else this.dawn();
  }
  tick(dt) {
    if (this.over) return; this.t -= dt;
    if (this.ph === "snatch") { if (this.seats[this.queue[0]].away) this.t = Math.min(this.t, 1); }
    else if (this.ph !== "fight" && this.p.every((p) => p.ready || this.seats[p.i].away) && this.p.some((p) => p.ready)) this.t = Math.min(this.t, 0.4);
    if (this.t <= 0) this.late();
  }
  finish() { const o = [...this.p].sort((a, b) => b.pts - a.pts || b.dealt - a.dealt); this.over = { win: o[0].i, rank: o.map((p) => ({ i: p.i, v: `${p.pts}点`, sub: `${p.wins}夜 生き残った` })), bodies: this.p.map((p) => ({ head: p.head, parts: p.parts })) }; }
  intro(i) { return this.view(i); }
  view(i) {
    const p = this.p[i], o = { ph: this.ph, left: Math.max(0, Math.ceil(this.t)), night: this.night, p: this.p.map((q) => ({ head: q.head, parts: q.parts, pts: q.pts, max: this.max(q), ready: q.ready || !!this.seats[q.i].cpu })) };
    if (this.ph === "head") o.heads = p.heads; if (this.ph === "draft") Object.assign(o, { offer: p.offer, picks: p.picks, free: p.free, ready: p.ready });
    if (this.ph === "snatch") Object.assign(o, { pool: this.pool, queue: this.queue }); if (this.ph === "fight") Object.assign(o, { fight: this.fight, at: this.res.sec + 1.6 - this.t }); if (this.ph === "after") o.res = this.res; return o;
  }
  frame(i) { const s = Math.ceil(this.t); if (i === 0) { this.fresh = this.v !== this.sv || (s !== this.ss && this.ph !== "fight" && this.ph !== "after"); this.sv = this.v; this.ss = s; this.out = this.ev; this.ev = []; } return this.fresh ? { ...this.view(i), e: this.out } : null; }
}
