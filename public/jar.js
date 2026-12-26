// 蠱毒の部位と戦いの計算。サーバーとスマホで同じものを使うので、同じ結果になる（乱数は使わない）
export const TAG = { 毒: "#8ccb5e", 牙: "#e9dfc8", 殻: "#8fb0cf", 血: "#e2563f", 子: "#eda63f", 芯: "#b79be0" };
export const NIGHTS = 6, FINAL = 3, SLOTS = 6, HP = [100, 165, 250, 350, 460, 590], SHUT = 16, KIDS = 12;
// 同じ印が3つ・5つそろうと付く力
export const SET = {
  毒: ["毒を与えるたび、1多く", "毒が1.5倍効く"], 牙: ["傷が2増える", "傷が5増える"], 殻: ["始めに、体力の1割の殻", "得る殻が1.5倍"],
  血: ["体力が半分以下で、3割速い", "体力が半分以下で、6割速い"], 子: ["子が3割速く噛む", "子が7割速く噛む"],
};
export const HEADS = {
  mamushi: { name: "蝮", k: "蝮", text: "毒が効くのが、4分の3秒ごとになる", start: "hari" },
  mukade: { name: "百足", k: "百", text: "いちばん頭側の部位が、2回ずつ動く", start: "ago" },
  dango: { name: "団子虫", k: "団", text: "戦いの始めに、体力の2割の殻", start: "tsuchi" },
  hiru: { name: "蛭", k: "蛭", text: "部位が2割5分速い。体力は1割少ない", start: "kega" },
  kumo: { name: "蜘蛛", k: "蜘", text: "子の噛む力が1増える。子を1匹連れて始まる", start: "tamago" },
  semi: { name: "空蝉", k: "蝉", text: "部位を7つ付けられる", start: "ha" },
};
// give: 何を生むか need: 何がないと働かないか src: それだけで相手を倒せる adj: 隣が大事
const L = (a, b, c) => [a, b, c];
export const PARTS = {
  hari: { k: "針", name: "毒針", tags: "毒", cd: 3, v: L(2, 3, 5), text: (v) => `毒を${v}与える`, give: "毒", src: 1 },
  kusari: { k: "腐", name: "腐り腺", tags: "毒", v: L(1, 2, 3), text: (v) => `毒を与えるたび、${v}多く`, need: "毒" },
  eki: { k: "疫", name: "疫病", tags: "毒", cd: 6, v: L(1.4, 1.6, 1.9), text: (v) => `相手の毒を${v}倍にする`, need: "毒", rare: 1 },
  shibuki: { k: "沫", name: "毒しぶき", tags: "毒", cd: 5, v: L(90, 130, 190), text: (v) => `相手の毒の${v}%の傷`, need: "毒" },
  ago: { k: "顎", name: "大顎", tags: "牙", cd: 4, v: L(7, 11, 17), text: (v) => `${v}の傷`, give: "牙", src: 1 },
  ha: { k: "歯", name: "連ね歯", tags: "牙", cd: 3.5, v: L(1, 2, 3), text: (v) => `${v}の傷を4回`, give: "牙", src: 1 },
  ikari: { k: "怒", name: "怒り", tags: "牙", cd: 4, v: L(1, 2, 3), text: (v) => `戦いの間、傷が${v}増える`, need: "牙" },
  tsume: { k: "爪", name: "裂き爪", tags: "牙", v: L(2.5, 3, 4), text: (v) => `4回目ごとの傷が${v}倍`, need: "牙", rare: 1 },
  kara: { k: "殻", name: "鉄殻", tags: "殻", cd: 4, v: L(10, 16, 25), text: (v) => `殻を${v}得る`, give: "殻" },
  toge: { k: "棘", name: "棘", tags: "殻", v: L(4, 7, 11), text: (v) => `噛まれるたび、${v}の傷を返す`, src: 1 },
  atsu: { k: "厚", name: "厚皮", tags: "殻", v: L(40, 65, 100), text: (v) => `得る殻が${v}%増える`, need: "殻", rare: 1 },
  tsuchi: { k: "槌", name: "殻槌", tags: "殻", cd: 5, v: L(40, 60, 85), text: (v) => `いまの殻の${v}%の傷`, need: "殻", give: "牙" },
  kuda: { k: "管", name: "血の管", tags: "血", cd: 3, v: L(1, 1.4, 1.9), text: (v) => `自分に3の傷。両隣を${v}秒進める`, give: "血", adj: 1 },
  saka: { k: "逆", name: "逆血", tags: "血", v: L(60, 100, 150), text: (v) => `体力を失うほど傷が増える（最大${v}%）`, need: "牙" },
  niku: { k: "肉", name: "肉芽", tags: "血", cd: 3, v: L(8, 12, 17), text: (v) => `失った体力の${v}%を治す` },
  nie: { k: "贄", name: "生贄", tags: "血", v: L(1, 2, 3), text: (v) => `自分を傷つけるたび、傷が${v}増える`, need: "血", rare: 1 },
  tamago: { k: "卵", name: "卵嚢", tags: "子", cd: 4, v: L(1, 2, 3), text: (v) => `子を${v}匹生む`, give: "子", src: 1 },
  jo: { k: "女", name: "女王", tags: "子", v: L(1, 2, 3), text: (v) => `子の噛む力が${v}増える`, need: "子", rare: 1 },
  chichi: { k: "乳", name: "乳腺", tags: "子", cd: 5, v: L(1, 1.6, 2.4), text: (v) => `子の数の${v}倍だけ治す`, need: "子" },
  mure: { k: "群", name: "群れ", tags: "子", v: L(2, 3, 5), text: (v) => `子を${v}匹連れて始まる`, give: "子", src: 1 },
  shin: { k: "神", name: "神経", tags: "芯", v: L(30, 45, 70), text: (v) => `両隣が${v}%速く動く`, adj: 1 },
  utsushi: { k: "写", name: "写し身", tags: "芯", v: L(1, 2, 3), text: () => "頭側の隣とおなじ部位になる", rare: 1, adj: 1 },
  myaku: { k: "脈", name: "脈", tags: "芯", cd: 6, v: L(0.5, 0.8, 1.2), text: (v) => `ほかの部位をすべて${v}秒進める` },
  hara: { k: "腹", name: "肥え腹", tags: "芯", v: L(6, 10, 16), text: (v) => `戦うたび、体力がずっと${v}増える` },
  fushi: { k: "死", name: "死に戻り", tags: "芯", v: L(15, 28, 50), text: (v) => `一度だけ、体力${v}で生き返る`, rare: 1 },
  // 2つの系統をつなぐ部位。両方の印を持っている人にだけ出る
  dokuga: { k: "牙", name: "毒牙", tags: "毒牙", v: L(1, 1, 2), text: (v) => `両隣が傷を与えるたび、毒を${v}`, need: "牙", give: "毒", adj: 1 },
  umi: { k: "膿", name: "膿んだ殻", tags: "毒殻", v: L(2, 3, 5), text: (v) => `殻を得るたび、毒を${v}`, need: "殻", give: "毒" },
  kuro: { k: "黒", name: "黒い血", tags: "毒血", cd: 4, v: L(5, 8, 12), text: (v) => `自分に3の傷。毒を${v}与える`, give: "毒血", src: 1 },
  dokushi: { k: "孵", name: "毒の子", tags: "毒子", v: L(1, 2, 3), text: (v) => `子が噛むたび、毒を${v}`, need: "子", give: "毒" },
  yoroi: { k: "甲", name: "鎧牙", tags: "牙殻", v: L(5, 9, 15), text: (v) => `殻がある間、傷が${v}増える`, need: "牙殻" },
  kega: { k: "噛", name: "血噛み", tags: "牙血", cd: 3.5, v: L(8, 12, 19), text: (v) => `自分に3の傷。${v}の傷`, give: "牙血", src: 1 },
  kari: { k: "狩", name: "狩りの群れ", tags: "牙子", v: L(0.8, 1.2, 1.8), text: (v) => `子1匹につき、傷が${v}増える`, need: "牙子" },
  kasa: { k: "瘡", name: "瘡蓋", tags: "殻血", v: L(9, 15, 23), text: (v) => `自分を傷つけるたび、殻を${v}得る`, need: "血", give: "殻" },
  mayu: { k: "繭", name: "繭", tags: "殻子", v: L(5, 9, 14), text: (v) => `子が生まれるたび、殻を${v}得る`, need: "子", give: "殻" },
  harami: { k: "孕", name: "血の子", tags: "血子", v: L(1, 1, 2), text: (v) => `自分を傷つけるたび、子を${v}匹生む`, need: "血", give: "子" },
};
export const say = (id, lv = 1) => PARTS[id].text(PARTS[id].v[lv - 1]);
export function tagsOf(parts) { const n = {}; let prev = null; for (const p of parts) { if (!p) { prev = null; continue; } const id = p.id === "utsushi" ? prev : p.id; prev = id; for (const t of id ? PARTS[id].tags : "芯") n[t] = (n[t] || 0) + 1; } return n; }
const STEP = 0.05;

export class Fight {
  // bodies: [{head, parts:[{id,lv}|null], max}]
  constructor(bodies) {
    this.t = 0; this.n = 0; this.ev = []; this.queue = []; this.order = []; this.done = false; this.shut = 0;
    this.f = bodies.map((b, i) => {
      const f = { i, head: b.head, max: b.max, hp: b.max, sh: 0, po: bodies.map(() => 0), pc: bodies.map(() => 0), kids: 0, kc: 0, rage: 0, hits: 0, alive: true, dealt: 0, back: 0, poBy: [], kidBy: [] };
      let prev = null; f.parts = [];
      b.parts.forEach((p, s) => { if (!p) { prev = null; return; } const id = p.id === "utsushi" ? prev : p.id; prev = id; if (id) f.parts.push({ s, id, d: PARTS[id], v: PARTS[id].v[p.lv - 1], c: 0, dmg: 0, sec: 0, n: 0 }); });
      const T = (f.tags = tagsOf(b.parts)), set = (k) => (T[k] >= 5 ? 2 : T[k] >= 3 ? 1 : 0); f.set = { 毒: set("毒"), 牙: set("牙"), 殻: set("殻"), 血: set("血"), 子: set("子") };
      const sum = (id) => f.parts.reduce((a, p) => a + (p.id === id ? p.v : 0), 0);
      f.flat = [0, 2, 5][f.set.牙]; f.poAdd = sum("kusari") + (f.set.毒 ? 1 : 0); f.shMul = 1 + sum("atsu") / 100 + (f.set.殻 === 2 ? 0.5 : 0); f.bite = 1 + sum("jo") + (f.head === "kumo" ? 1 : 0); f.back = sum("fushi");
      for (const p of f.parts) p.sp = (1 + f.parts.reduce((a, q) => a + (q.id === "shin" && Math.abs(q.s - p.s) === 1 ? q.v / 100 : 0), 0)) * (f.head === "hiru" ? 1.25 : 1);
      f.first = f.parts[0]; return f;
    });
    for (const f of this.f) {
      if (f.head === "dango") this.shell(f, null, f.max * 0.2); if (f.set.殻) this.shell(f, null, f.max * 0.1);
      if (f.head === "kumo") this.birth(f, null, 1); for (const p of f.parts) if (p.id === "mure") this.birth(f, p, p.v);
    }
  }
  foes(f) { return this.f.filter((o) => o !== f && o.alive); }
  has(f, id, go) { for (const q of f.parts) if (q.id === id) { const s = Math.floor(this.t); if (q.sec !== s) { q.sec = s; q.n = 0; } if (q.n++ < 5) go(q); } } // 連鎖は1秒に5回まで
  strike(f, p, base) {
    let d = base + f.rage + f.flat; for (const q of f.parts) { if (q.id === "yoroi" && f.sh > 0) d += q.v; if (q.id === "kari") d += q.v * f.kids; }
    let m = 1; for (const q of f.parts) if (q.id === "saka") m += (q.v / 100) * (1 - Math.max(0, f.hp) / f.max);
    let big = 0; if (++f.hits % 4 === 0) for (const q of f.parts) if (q.id === "tsume") { m *= q.v; big = 1; }
    d = Math.max(1, Math.round(d * m)); this.ev.push(["hit", f.i, p.s, d, big]);
    for (const o of this.foes(f)) this.hurt(o, d, f, p, 1);
    this.has(f, "dokuga", (q) => Math.abs(q.s - p.s) === 1 && this.poison(f, q, q.v));
  }
  hurt(o, d, f, p, bite) {
    const a = Math.min(o.sh, d); o.sh -= a; o.hp -= d - a; f.dealt += d; if (p) p.dmg += d;
    if (bite) this.has(o, "toge", (q) => { this.hurt(f, q.v, o, q, 0); this.ev.push(["toge", o.i, q.s, q.v, f.i]); });
  }
  poison(f, p, n) { n += f.poAdd; for (const o of this.foes(f)) o.po[f.i] += n; f.poBy[p.s] = (f.poBy[p.s] || 0) + n; this.ev.push(["poison", f.i, p.s, n]); }
  shell(f, p, n) { n = Math.round(n * f.shMul); f.sh += n; this.ev.push(["shell", f.i, p ? p.s : -1, n]); if (this.t > 0) this.has(f, "umi", (q) => this.poison(f, q, q.v)); }
  bleed(f, p) { f.hp = Math.max(1, f.hp - 3); this.ev.push(["bleed", f.i, p.s, 3]); this.has(f, "nie", (q) => (f.rage += q.v)); this.has(f, "kasa", (q) => this.shell(f, q, q.v)); this.has(f, "harami", (q) => this.birth(f, q, q.v)); }
  birth(f, p, n) { f.kids = Math.min(KIDS, f.kids + n); const s = p ? p.s : -1; f.kidBy[s + 1] = (f.kidBy[s + 1] || 0) + n; this.ev.push(["birth", f.i, s, n]); this.has(f, "mayu", (q) => this.shell(f, q, q.v)); }
  heal(f, p, n) { n = Math.min(Math.round(n), f.max - f.hp); if (n > 0) { f.hp += n; this.ev.push(["heal", f.i, p.s, n]); } }
  fire(f, p) {
    const v = p.v, id = p.id; this.ev.push(["fire", f.i, p.s]);
    if (id === "hari") this.poison(f, p, v); else if (id === "ago") this.strike(f, p, v);
    else if (id === "ha") { this.strike(f, p, v); for (let k = 1; k < 4; k++) this.queue.push([this.t + k * 0.15, f, p, v]); }
    else if (id === "eki") { for (const o of this.foes(f)) o.po[f.i] = Math.round(o.po[f.i] * v); this.ev.push(["eki", f.i, p.s, v]); }
    else if (id === "shibuki") { const n = Math.max(0, ...this.foes(f).map((o) => o.po[f.i])); if (n) this.strike(f, p, (n * v) / 100); }
    else if (id === "ikari") { f.rage += v; this.ev.push(["rage", f.i, p.s, v]); } else if (id === "kara") this.shell(f, p, v);
    else if (id === "tsuchi") { if (f.sh) this.strike(f, p, (f.sh * v) / 100); }
    else if (id === "kuda") { this.bleed(f, p); for (const q of f.parts) if (Math.abs(q.s - p.s) === 1) q.c += v; }
    else if (id === "niku") this.heal(f, p, ((f.max - f.hp) * v) / 100); else if (id === "tamago") this.birth(f, p, v);
    else if (id === "chichi") this.heal(f, p, f.kids * v); else if (id === "myaku") { for (const q of f.parts) if (q !== p) q.c += v; }
    else if (id === "kuro") { this.bleed(f, p); this.poison(f, p, v); } else if (id === "kega") { this.bleed(f, p); this.strike(f, p, v); }
  }
  step() {
    if (this.done) return; const dt = STEP; this.t = Math.round((this.t + dt) * 100) / 100; this.n++;
    const live = this.f.filter((f) => f.alive);
    for (let k = 0; k < live.length; k++) {
      const f = live[(k + this.n) % live.length], low = f.set.血 && f.hp <= f.max / 2 ? 1 + 0.3 * f.set.血 : 1;
      for (const p of f.parts) { if (!p.d.cd) continue; p.c += dt * p.sp * low; if (p.c >= p.d.cd) { p.c = Math.min(p.c - p.d.cd, p.d.cd * 0.8); this.fire(f, p); if (f.head === "mukade" && p === f.first) this.queue.push([this.t + 0.25, f, p, null]); } }
      if (f.kids) { f.kc += dt * [1, 1.3, 1.7][f.set.子]; if (f.kc >= 1.5) { f.kc -= 1.5; const d = f.kids * f.bite, all = f.kidBy.reduce((a, b) => a + (b || 0), 0); this.ev.push(["kids", f.i, f.kids, d]); for (const o of this.foes(f)) this.hurt(o, d, f, null, 0); const n = this.foes(f).length; for (const p of f.parts) if (f.kidBy[p.s + 1]) p.dmg += (d * n * f.kidBy[p.s + 1]) / all; this.has(f, "dokushi", (q) => this.poison(f, q, q.v)); } }
    }
    const now = this.queue.filter((q) => q[0] <= this.t); this.queue = this.queue.filter((q) => q[0] > this.t); for (const [, f, p, v] of now) if (f.alive) v === null ? this.fire(f, p) : this.strike(f, p, v);
    for (const o of live) for (const f of this.f) { if (!o.po[f.i]) continue; const gap = f.head === "mamushi" ? 0.75 : 1; o.pc[f.i] += dt; if (o.pc[f.i] < gap) continue; o.pc[f.i] -= gap; const d = Math.round(o.po[f.i] * (f.set.毒 === 2 ? 1.5 : 1)); o.hp -= d; f.dealt += d; this.ev.push(["tick", o.i, f.i, d]); const all = f.poBy.reduce((a, b) => a + (b || 0), 0); for (const p of f.parts) if (f.poBy[p.s]) p.dmg += (d * f.poBy[p.s]) / all; }
    // 長引くと壺が閉まり、全員が弱っていく
    if (this.t > SHUT && Math.floor(this.t) !== Math.floor(this.t - dt)) { const d = 4 * ++this.shut * this.shut; for (const o of live) o.hp -= d; this.ev.push(["shut", -1, -1, d]); }
    const out = live.filter((f) => { if (f.hp > 0) return false; if (f.back) { f.hp = f.back; f.back = 0; f.po.fill(0); this.ev.push(["back", f.i]); return false; } return true; }).sort((a, b) => b.hp - a.hp || b.dealt - a.dealt || a.i - b.i);
    for (const f of out.reverse()) { f.alive = false; this.order.unshift(f.i); this.ev.push(["die", f.i]); }
    const left = this.f.filter((f) => f.alive); if (left.length <= 1) { if (left[0]) this.order.unshift(left[0].i); this.done = true; }
  }
  run() { while (!this.done && this.t < 60) { this.step(); this.ev.length = 0; } return this; }
}
