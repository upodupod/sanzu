// いけにえの画面。札を出すのはサーバーに頼み、戦いは届いた記録をそのまま見せる
import { SOUL, Sparks } from "./art.js";
import { CARDS, CLASS, LIMIT, RELIC, RITE, SIG, START, beat, fit, fresh, isOff, perform, whole, worth } from "./nie-core.js";
import { charm, plate, rite, scale } from "./nie-art.js";
import { $, el } from "./pick.js";
import { start, stop, board, say } from "./stage.js";
import * as snd from "./sound.js";
export const sname = (k) => SIG[k][0];
const S = (id) => document.getElementById(id), D = () => Math.min(2, devicePixelRatio || 1);
const pic = (w, h, f) => { const c = el("canvas"), d = D(); c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.width = `${w}px`; c.style.height = `${h}px`; const g = c.getContext("2d"); g.scale(d, d); f(g, d); return c; };
const face = (c, w) => pic(w, w / 0.72, (g) => plate(g, c, 0, 0, w, sname)), back = (w) => { const e = el("i", "back"); e.style.width = `${w}px`; return e; };
const told = (c) => `${CARDS[c.id].name}、攻${c.a}、体${c.h}${c.s.map((k) => `、${sname(k)}`).join("")}`;
const tale = (c) => { const L = c.s.map((k) => { const p = el("p"); p.append(el("b", "", SIG[k][0]), SIG[k][1]); return p; }); if (c.id === "nezumi") L.push(el("p", "", "捧げると血2つぶんになる")); if (c.id === "share") L.push(el("p", "", "倒れるか捧げると骨2")); if (c.id === "tamago") L.push(el("p", "", "場に出すと、番の終わりに羽虫になる")); return L; };
const cheap = (c) => (c.b ? `血${c.b}` : c.c ? `骨${c.c}` : "ただ");

export function nie(io) {
  let me, names, goal, r, left, d, sel, off, peep, busy, kids, show, fx, tilt, bumps, lunge, beaten, key, hint, over, lane, fold, pickA, pickB, W, V, shown, told1, mute;
  const box = S("duel"), grow = S("grow"), foe = () => { const w = d.who[1 - d.s]; return w < 0 ? `${names[-1 - w]}の影` : names[w]; }, own = () => names[d.who[d.s]], mine = () => d.who[d.s] === me, tint = (s) => { const w = d.who[s]; return SOUL[w < 0 ? -1 - w : w]; };
  const mid = (e) => { const a = e.getBoundingClientRect(), b = S("play").getBoundingClientRect(); return [a.left - b.left + a.width / 2, a.top - b.top + a.height / 2, a.width, a.height]; }, slot = (who, k) => box.querySelector(who ? ".op.row" : ".my.row")?.children[k];
  // 決闘の画面の枠
  function frame() {
    const T = (c) => el("div", c), lanes = (c) => { const q = T(`row ${c}`); for (let k = 0; k < 4; k++) { const b = el("button", "slot"); b.type = "button"; b.onclick = () => (c === "my" ? tapMine(k) : tapFoe(k)); q.append(b); } return q; }; const go = el("button", "main go"), un = el("button", "sub un"); go.type = un.type = "button"; go.onclick = fight; un.onclick = undo; const sc = T("sc"); sc.append(el("div", "me"), el("div", "mid"), el("div", "it")); const act = T("act"); act.append(un, go);
    box.replaceChildren(T("who op"), lanes("op"), sc, lanes("my"), T("who my"), T("info"), T("hand"), act); W = 0; kids = new Map(); size();
  }
  function size() { const a = box.clientWidth, h = box.clientHeight; if (!a || !h || !box.children.length) return; const c = [...box.children], rest = c.filter((e) => !e.matches(".row,.hand")).reduce((n, e) => n + e.offsetHeight, 0) + (c.length - 1) * 4 + 20 + (parseFloat(getComputedStyle(box).paddingBottom) || 0), five = Math.floor((a - 34) / 5); let w = Math.floor((a - 34) / 4); while (w > 40 && Math.ceil(w / 0.72) * 2 + Math.ceil(Math.min(w, five) / 0.72) + rest > h) w--; if (w === W) return; W = w; V = Math.min(w, five); for (const [k, v] of [["--w", w], ["--h", Math.ceil(w / 0.72)], ["--v", V], ["--k", Math.ceil(V / 0.72)]]) box.style.setProperty(k, `${v}px`); key = {}; if (d) paint(); }
  const ready = () => d && mine() && d.ph === "plan" && !d.done[0] && performance.now() > busy;
  const at = (u) => d.hand?.find((c) => c.u === u), any = (u) => at(u) || d.my.find((c) => c?.u === u), sum = (L) => L.reduce((n, u) => n + worth(any(u)), 0);
  // いまの札に、あと血がいくつ要るか
  const lack = () => { const c = at(sel); return c ? Math.max(0, c.b - sum(off)) : 0; }, poor = () => { const c = at(sel); return c && c.c > d.bone[0]; }, able = (k) => { const c = at(sel), m = d.my[k]; return !!c && !lack() && !poor() && (!m || (off.includes(m.u) && !m.s.includes("nokoru"))); };
  const canPay = (c) => c.c <= d.bone[0] && (!c.b || [...d.hand.filter((q) => q !== c && isOff(q)), ...d.my.filter(Boolean)].reduce((n, q) => n + worth(q), 0) >= c.b) && (d.my.some((q) => !q) || c.b > 0);
  function clear() { sel = null; off = []; peep = null; }
  function choose(u) {
    snd.wake(); const c = at(u); if (!c) return; if (!ready()) { peep = c; snd.card(); return paint(); }
    if (sel && sel !== u && at(sel)?.b && isOff(c)) return offer(u); if (sel === u) { clear(); snd.card(); return paint(); }
    sel = u; peep = c; off = []; snd.card(); if (c.b) for (const q of d.hand.filter((q) => q !== c && isOff(q)).sort((a, b) => worth(b) - worth(a))) if (sum(off) < c.b) add(q.u); paint(); // 手札の贄は、はじめから選んでおく
  }
  const add = (u) => { off.push(u); const b = at(sel).b; for (const x of [...off]) if (x !== u && sum(off) - worth(any(x)) >= b) off.splice(off.indexOf(x), 1); };
  function offer(u) { if (off.includes(u)) off.splice(off.indexOf(u), 1); else { add(u); navigator.vibrate?.(12); } snd.thud(); paint(); }
  function tapMine(k) {
    snd.wake(); const m = d.my[k]; if (show) return; if (sel && ready()) { if (able(k)) return put(k); if (m && at(sel).b) return offer(m.u); if (!m) return snd.tick(); } peep = m && peep?.u !== m.u ? m : null; if (m) snd.card(); paint();
  }
  function tapFoe(k) { snd.wake(); const m = d.op[k]; if (show || !m) return; peep = peep?.u === m.u ? null : m; snd.card(); paint(); }
  function put(k) { const c = at(sel); io.send({ t: "play", u: sel, l: k, o: off }); busy = performance.now() + 700; for (const u of off) { const e = kids.get(u); if (e?.isConnected) { const [x, y] = mid(e); fx.burst(x, y, "#c8321e", 16, 130, 3.4); } } if (off.length) snd.slay(); else snd.put(); navigator.vibrate?.(off.length ? [15, 30, 25] : 12); told1 = c.id; paint(); }
  function undo() { snd.wake(); if (sel) { clear(); snd.card(); return paint(); } if (!ready() || !d.moved) return; busy = performance.now() + 400; snd.card(); io.send({ t: "undo" }); }
  function fight() { snd.wake(); if (!ready() || sel) return; busy = performance.now() + 700; io.send({ t: "done" }); snd.grab(); navigator.vibrate?.(20); }
  // 札を並べ直す。前にあった場所から動いて見える
  function card(u, c, cls, w = W) { const k = JSON.stringify([c.a, c.h, c.b, c.c, c.s, c.sh, c.id, c.m, w]); let e = kids.get(u); if (!e || e.k !== k) { const n = el("div", "fuda"); n.append(face(c, w)); n.k = k; kids.set(u, n); e = n; } e.className = `fuda ${cls}`; return e; }
  function paint(first) {
    if (!d || !W) return; const was = new Map(); for (const [u, e] of kids) if (e.isConnected) { const q = e.getBoundingClientRect(); was.set(u, [q.left, q.top]); }
    const my = shown?.[0] || d.my, op = shown?.[1] || d.op, plan = ready() || (d.ph === "plan" && mine() && !d.done[0]), c = sel && at(sel);
    for (const [L, w] of [[my, 0], [op, 1]]) L.forEach((q, k) => { const b = slot(w, k), on = !w && plan && c; b.className = `slot${on && able(k) ? " glow" : ""}${on && q && c.b && !off.includes(q.u) ? " prey" : ""}${lane === k ? " now" : ""}`; b.setAttribute("aria-label", q ? told(q) : `${w ? "相手" : "自分"}の${k + 1}つ目の場所、空き`); const e = q && card(q.u, q, `${off.includes(q.u) ? "off" : ""}${peep?.u === q.u ? " peep" : ""}`); if (b.firstChild !== e) b.replaceChildren(...(e ? [e] : [])); });
    const h = box.querySelector(".hand"), H = d.hand || [], room = h.clientWidth - 8, gap = H.length > 1 ? Math.min(6, (room - H.length * V) / (H.length - 1)) : 0; h.style.setProperty("--g", `${Math.floor(gap * 10) / 10}px`);
    h.replaceChildren(...H.map((q, n) => { const b = el("button", `slot${sel === q.u ? " sel" : ""}${plan && !c && !canPay(q) ? " no" : ""}`); b.type = "button"; b.style.zIndex = sel === q.u ? 20 : n; b.setAttribute("aria-label", `${told(q)}、${cheap(q)}`); b.onclick = () => choose(q.u); b.append(card(q.u, q, off.includes(q.u) ? "off" : "", V)); return b; }));
    if (!mine()) h.replaceChildren(el("p", "", "観戦中。次の決闘を待っています")); 
    for (const [u, e] of kids) { if (!e.isConnected) { kids.delete(u); continue; } const a = was.get(u), q = e.getBoundingClientRect(); if (a && !first && Math.hypot(a[0] - q.left, a[1] - q.top) > 6) e.animate([{ transform: `translate(${a[0] - q.left}px,${a[1] - q.top}px)` }, { transform: "none" }], { duration: 230, easing: "cubic-bezier(.2,.8,.3,1)" }); else if (!a && !first) e.animate(op.some((x) => x?.u === u) ? [{ transform: "rotateY(90deg)" }, { transform: "none" }] : [{ transform: "translateY(26px) scale(.8)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "ease-out" }); }
    who(); info(); const go = box.querySelector(".go"), un = box.querySelector(".un"), wait = d.ph === "plan" && d.done[0], n = lack(); go.disabled = !plan || !!c; go.textContent = d.ph !== "plan" ? (d.ph === "end" ? "決着" : "戦い") : !mine() ? "観戦中" : wait ? "相手を待っています" : c ? (poor() ? `骨があと${c.c - d.bone[0]}本足りない` : n ? `捧げる札を選ぶ　あと血${n}` : d.my.some((_, k) => able(k)) ? "光る場所をさわる" : "場所を空けないと出せない") : "この場で戦う"; go.classList.toggle("tell", !!c); un.textContent = c ? "やめる" : "やり直す"; un.disabled = !c && !(plan && d.moved); un.hidden = !mine();
  }
  function who() {
    const num = (n, t) => { const s = el("span", "", t); s.append(el("b", "", n)); return s; }, side = (i) => { const q = box.querySelector(i ? ".who.op" : ".who.my"), L = [el("strong", "", i ? foe() : own()), el("em", "", CLASS[d.cls[i]].name)]; q.style.setProperty("--c", tint(i ? 1 - d.s : d.s)); L.push(num(shown?.bone?.[i] ?? d.bone[i], "骨")); if (i) L.push(num(d.hands[1], "手札")); L.push(num(d.deck[i], "山")); const R = el("div", "rel"); for (const id of d.rel[i]) { const b = el("button"); b.type = "button"; b.setAttribute("aria-label", RELIC[id].join("、")); b.append(pic(22, 22, (g, k) => charm(g, id, 0, 0, 22, k))); b.onclick = () => { peep = { rel: id }; snd.card(); info(); }; R.append(b); } if (i && d.ph === "plan" && d.done[1]) L.push(el("u", "", "決めた")); q.replaceChildren(...L, R); };
    const k = JSON.stringify([d.bone, d.hands, d.deck, d.rel, d.done, d.ph, shown?.bone, d.who]); if (key.who === k) return; key.who = k; side(0); side(1);
  }
  function info() {
    const q = box.querySelector(".info"); let L, t = ""; if (peep?.rel) L = [(() => { const p = el("p"); p.append(el("b", "", RELIC[peep.rel][0]), RELIC[peep.rel][1]); return p; })()]; else if (peep) { L = tale(peep); if (!L.length) L = [el("p", "", "特技はない")]; t = `${CARDS[peep.id].name}　攻${peep.a} 体${peep.h}`; if (at(peep.u)) t += `　${cheap(peep)}`; }
    else if (d.ph !== "plan") L = []; else if (!mine()) L = []; else if (d.done[0]) L = []; else { const n = d.my.filter(Boolean).length; const [a, b] = remain(); L = [el("p", "tip", !a ? "この戦いで押し返さないと負ける" : !b ? "押し返されなければ勝てる" : d.limit < LIMIT ? `秤の限界が${d.limit}に縮んだ。決着が近い` : !n && !d.moved ? "下の札をさわって、場に出す" : d.op.some((c, k) => c && !d.my[k]) ? "前を空けておくと、攻撃が自分の秤に入る" : "出し終えたら、戦う")]; }
    if (t) L.unshift(el("h3", "", t)); q.replaceChildren(...L);
  }
  const remain = () => { const D = shown?.d || d.dmg, L = shown?.lim ?? d.limit, x = D[d.s] - D[1 - d.s]; return [Math.max(0, L + x), Math.max(0, L - x), x / L]; };
  function weigh() { const [a, b] = remain(), sc = box.querySelector(".sc"); if (!sc) return; const k = `${a}|${b}|${d.turn}|${d.who}`; if (key.sc === k) return; key.sc = k; for (const [c, n, s, i] of [[".me", a, mine() ? "自分 あと" : own(), d.s], [".it", b, mine() ? "相手 あと" : foe(), 1 - d.s]]) { const e = sc.querySelector(c), old = +e.dataset.n; e.dataset.n = n; e.style.setProperty("--c", tint(i)); e.classList.toggle("near", n <= 2); e.replaceChildren(el("small", "", s), el("b", "", n)); if (old > n) e.animate([{ transform: "scale(1.35)" }, { transform: "none" }], { duration: 380 }); } sc.querySelector(".mid").textContent = `${d.turn}番目`; }
  // 戦いを見せる。show: {steps, t: 経った時間, n: いま何番目, hit: 当たりを見せたか}
  const my = (i) => (i === d.s ? 0 : 1);
  function play(dt) {
    const q = show.steps[show.n]; if (!q) { shown = null; show = null; lane = -1; key.sc = ""; paint(); return; } show.t += dt; const len = beat(q), at = q.k === "open" ? 0.05 : 0.3; 
    if (!show.go) { show.go = 1; lane = typeof q.k === "number" ? q.k : -1; for (const [i, k] of new Set(q.ev.filter((e) => ["hit", "face", "shield", "guard"].includes(e[0])).map((e) => `${e[1]},${e[2]}`))) { const e = slot(my(+i), +k)?.firstChild; e?.animate([{ transform: "none" }, { transform: `translateY(${my(+i) ? -8 : 8}px)`, offset: 0.3 }, { transform: `translateY(${my(+i) ? 30 : -30}px) scale(1.07)`, offset: 0.62 }, { transform: "none" }], { duration: 480, easing: "ease-in" }); } if (lane >= 0) paint(); }
    if (!show.hit && show.t >= at) { show.hit = 1; hits(q); shown = { 0: q.L[d.s], 1: q.L[1 - d.s], d: q.d, bone: [q.b[d.s], q.b[1 - d.s]], lim: d.limit }; paint(); weigh(); } if (show.t >= len) { show.t -= len; show.n++; show.go = show.hit = 0; }
  }
  function hits(q) {
    if (q.k === "open") snd.card(); const pos = (w, k) => { const e = slot(w, k); return e ? mid(e) : [0, 0]; }, sc = (i) => mid(box.querySelector(my(i) ? ".sc .me" : ".sc .it"));
    for (const [e, i, k, j, n, x] of q.ev) {
      const w = my(i), [tx, ty] = pos(1 - w, j ?? 0), [ox, oy] = pos(w, k ?? 0);
      if (e === "hit") { fx.burst(tx, ty, "#c8321e", 14, 150, 3.2); fx.word(tx, ty - 4, x ? "毒" : `-${n}`, x ? "#b7e36a" : "#ff8a70", 26); snd.slash(); } if (e === "shield") { fx.word(tx, ty, "盾", "#a9dcff", 24); snd.tick(); } if (e === "face") { const [sx, sy] = sc(i); fx.burst(tx, ty, SOUL_OF(i), 10, 170, 3); fx.word(sx, sy - 6, n ? `-${n}` : "上限", "#ffd75e", n ? 32 : 20); if (n) { bumps = 1; snd.boom(); if (w && mine()) navigator.vibrate?.(30); } } if (e === "guard") { const [sx, sy] = sc(i); fx.word(sx, sy - 6, "鏡", "#a9dcff", 24); snd.tick(); }
      if (e === "spark") { const [sx, sy] = sc(i); fx.burst(sx, sy, "#ff9b3d", 18, 120, 3); fx.word(sx, sy - 6, `-${n}`, "#ff9b3d", 28); snd.boom(); } if (e === "thorn") { fx.word(ox, oy + 14, `とげ-${n}`, "#ffb0a0", 19); } if (e === "die") { fx.burst(ox, oy, "#0a0b0e", 18, 90, 5); fx.burst(ox, oy, "#e0523a", 16, 170, 3); snd.slay(); } if (e === "drag") { fx.word(tx || ox, (ty || oy) + 12, "道連れ", "#d583e0", 20); } if (e === "stone") fx.word(ox, oy, "墓石-2", "#c9d6de", 19); if (e === "heal") fx.word(ox, oy + 16, "+1", "#9fe0a0", 20); if (e === "grow") { fx.word(ox, oy, "育つ", "#ffd75e", 20); snd.item(); } if (e === "hatch") { fx.word(ox, oy, "羽化", "#d8ff5a", 20); snd.item(); }
    }
  }
  const SOUL_OF = (i) => tint(i);
  // 育てる画面。行は [絵, 見出し, 説明の行, 押したとき]
  function rows(title, L, ...rest) { const w = grow.clientWidth - 28; const list = el("div", "list"); for (const [c, name, body, fn, tag, on] of L) { const b = el("button", on ? "on" : ""), t = el("div"); b.type = "button"; const n = el("b", "", name); if (tag) n.append(el("i", tag[1], tag[0])); t.append(n, ...body); b.append(c, t); b.onclick = () => { if (mute > performance.now()) return; snd.wake(); fn(b); }; list.append(b); } grow.replaceChildren(el("h2", "", title), list, ...rest.filter(Boolean)); return w; }
  const strip = (L, s) => { const q = el("div", "strip"), n = L.length, w = grow.clientWidth - 28, cw = Math.min(46, (w - (n - 1) * 3) / (grow.clientHeight < 540 ? n : Math.min(n, 9))); q.append(el("p", "", s)); const x = el("div"); for (const c of L) x.append(face(c, cw)); q.append(x); return q; };
  const once = (b, m) => { mute = performance.now() + 350; b.classList.add("got"); snd.item(); navigator.vibrate?.(20); setTimeout(() => io.send(m), 160); };
  const high = () => Math.max(84, Math.min(150, (grow.clientHeight - 190) / 3)); // 札3枚を並べたときの1枚の高さ
  function growing() {
    const k = JSON.stringify([r.st, r.ph, r.offer, r.picks, r.rites, r.charm, r.me.cls, r.me.deck.length, r.busy, fold, pickA, pickB]); if (k === key.grow) return; key.grow = k; const deck = r.me.deck, sorted = [...deck].sort((a, b) => a.b - b.b || a.c - b.c || (a.id < b.id ? -1 : 1));
    if (r.ph === "class") { const h = Math.max(64, Math.min(100, (grow.clientHeight - 210) / 4)); return void rows("クラスを選ぶ", Object.entries(CLASS).map(([id, c]) => { const o = fresh(c.off); return [face(o, h * 0.72), c.name, [el("p", "", c.text), el("p", "dim", `毎番「${CARDS[c.off].name}」をもらう`)], () => { snd.item(); io.send({ t: "cls", c: id }); }, r.clss.some((q, i) => q === id && i !== me) ? [r.clss.map((q, i) => (q === id && i !== me ? names[i] : "")).filter(Boolean).join("と"), ""] : null, r.me.cls === id]; }), r.me.cls ? strip(START[r.me.cls].map(fresh), "始めの札") : el("p", "note", "さわると、始めの札が見られる")); }
    if (r.st === "card") { const h = high(); return void rows(r.won ? "札を1枚もらう" : r.picks > 1 ? "負けたので、札を2枚もらえる" : "あと1枚もらう", r.offer.map((id, n) => { const c = fresh(id), t = tale(c), m = deck.filter((q) => q.id === id).length; return [face(c, h * 0.72), CARDS[id].name, [...(t.length ? t : [el("p", "dim", "特技はない")]), m ? el("p", "gold", `${m}枚持っている。重ねられる`) : null].filter(Boolean), (b) => once(b, { t: "take", n }), CARDS[id].r === "r" ? ["珍しい", "rare"] : null]; }), strip(sorted, `いまの札 ${deck.length}枚`)); }
    if (r.st === "charm") return void rows("お守りを1つもらう", r.charm.map((id, n) => [pic(84, 84, (g, k) => charm(g, id, 6, 6, 72, k)), RELIC[id][0], [el("p", "", RELIC[id][1])], (b) => once(b, { t: "take", n })]), r.me.rel.length ? el("p", "note", `いま: ${r.me.rel.map((k) => RELIC[k][0]).join("、")}`) : null);
    if (r.st === "rite" && fold < 0) { const no = el("button", "sub", "何もしない"); no.type = "button"; no.onclick = () => once(no, { t: "skip" }); return void rows("儀式を1つ行う", r.rites.map((id, n) => [pic(84, 84, (g, k) => rite(g, id, 4, 4, 76, k)), RITE[id][0], [el("p", "", RITE[id][1])], () => { fold = n; pickA = pickB = -1; snd.card(); growing(); }]), strip(sorted, `いまの札 ${deck.length}枚`), no); }
    if (r.st === "rite") return ritual(r.rites[fold], deck);
    const who = names.filter((_, i) => r.busy[i] && i !== me); grow.replaceChildren(el("h2", "", "ほかの人を待っています"), el("p", "note", who.length ? `${who.join("と")}が選んでいます` : ""), strip(sorted, `いまの札 ${deck.length}枚`), r.me.rel.length ? el("p", "note", `お守り: ${r.me.rel.map((k) => RELIC[k][0]).join("、")}`) : "");
  }
  // 儀式: 札を選び、できあがりを見てから決める
  function ritual(id, deck) {
    const two = RITE[id][2] === 2, drop = id === "suteru", w = grow.clientWidth - 28, cw = Math.floor((w - 24) / 5), full = two ? pickA >= 0 && pickB >= 0 : pickA >= 0; const q = el("div", "deck"), idx = deck.map((c, n) => n).sort((a, b) => deck[a].b - deck[b].b || deck[a].c - deck[b].c || (deck[a].id < deck[b].id ? -1 : 1));
    for (const n of idx) { const ok = n === pickA || n === pickB || (full && !drop ? false : fit(id, deck, n, two || drop ? pickA : -1)); const b = el("button", `${ok ? "" : "no"}${n === pickA ? " a" : n === pickB ? " b" : ""}`); b.type = "button"; b.setAttribute("aria-label", told(deck[n])); b.append(face(deck[n], cw)); b.onclick = () => { snd.wake(); if (n === pickA) { pickA = two ? -1 : pickB; pickB = -1; } else if (n === pickB) pickB = -1; else if (!ok && !full) return snd.tick(); else if (pickA < 0) pickA = n; else if (two || drop) { if (!full || drop) { if (!fit(id, deck, n, pickA)) return snd.tick(); pickB = n; } else return snd.tick(); } else pickA = n; snd.card(); growing(); }; q.append(b); }
    const ask = id === "utsusu" ? (pickA < 0 ? "捧げる札を選ぶ（特技を渡して消える）" : pickB < 0 ? "特技を受けとる札を選ぶ" : "こうなる") : id === "kasane" ? (pickA < 0 ? "重ねる札を選ぶ" : pickB < 0 ? "もう1枚の同じ札を選ぶ" : "こうなる") : drop ? (pickA < 0 ? "捨てる札を選ぶ（2枚まで）" : "これを捨てる") : pickA < 0 ? "札を1枚選ぶ" : "こうなる"; const out = el("div", "out");
    if (full && !drop) { const L = deck.map((c) => ({ ...c, s: [...c.s] })), a = L[pickA], b = L[pickB]; perform(id, L, pickA, pickB); const res = id === "utsusu" ? b : a; out.append(face(deck[pickA], 62)); if (two) out.append(el("b", "", "＋"), face(deck[pickB], 62)); out.append(el("b", "", "→"), face({ ...res, m: res.up || 0 }, 78)); if (id === "utsushi") out.append(face({ ...res }, 78)); } else if (drop && pickA >= 0) out.append(face(deck[pickA], 70), ...(pickB >= 0 ? [face(deck[pickB], 70)] : []));
    const ok = el("button", "main", "決める"), no = el("button", "sub", "ほかの儀式にする"); ok.type = no.type = "button"; ok.disabled = !full; ok.onclick = () => { once(ok, { t: "rite", n: fold, a: pickA, b: pickB }); snd.live(); }; no.onclick = () => { fold = -1; snd.card(); growing(); }; const act = el("div", "act"); act.append(no, ok); const top = grow.querySelector(".deck")?.scrollTop || 0; grow.replaceChildren(el("h2", "", RITE[id][0]), el("p", "ask", ask), q, out, act); q.scrollTop = top;
  }
  function hud() {
    const m = r.wins, best = Math.max(...m), king = m.filter((n) => n === best).length === 1 && best > 0 ? m.indexOf(best) : -1, n = Math.ceil(left), live = d ? d.ph === "plan" : r.st !== "watch"; board(names.map((s, i) => [s, `${m[i]}/${goal}`, Math.min(1, m[i] / goal), true, i === king]), me, live && !over ? String(Math.max(0, n)) : "", live && n <= 5); if (live && n <= 5 && n > 0 && n !== hint && !over && (d ? !d.done[0] && mine() : r.st !== "watch")) { hint = n; snd.tick(); }
  }
  function round(n) {
    const old = r, was = d; r = n; if (r.ph !== "class" && r.st !== old?.st) { fold = -1; pickA = pickB = -1; }
    const duel = r.duel; if (!duel || (duel.ph === "plan" && d?.ph !== "plan")) say(""); box.hidden = !duel; grow.hidden = !!duel; if (!duel) { d = null; show = shown = null; lane = -1; growing(); return hud(); }
    const other = !was || was.who.join() !== duel.who.join() || r.n !== old?.n, turn = was?.turn !== duel.turn; d = duel; if (other || !box.children.length) { frame(); clear(); tilt = 0; shown = show = null; key = {}; } key.grow = ""; if (turn || d.ph !== "plan" || !at(sel)) clear(); off = off.filter(any); busy = 0; size();
    if (d.ph === "fight" && d.sv !== beaten) { beaten = d.sv; const past = Math.max(0, whole(d.steps) - 0.25 - left); show = { steps: d.steps, t: past, n: 0, go: 0, hit: 0 }; while (show.n < d.steps.length - 1 && show.t > beat(d.steps[show.n]) + 0.4) { show.t -= beat(d.steps[show.n]); show.n++; } const a = was && !other ? was : null; shown = { 0: a ? a.my : d.steps[0].L[d.s], 1: a ? a.op : d.steps[0].L[1 - d.s], d: a ? a.dmg : d.steps[0].d, bone: a ? a.bone : d.bone, lim: d.limit }; if (d.steps.length > 1 && show.n) { const p = d.steps[show.n - 1]; shown = { 0: p.L[d.s], 1: p.L[1 - d.s], d: p.d, bone: [p.b[d.s], p.b[1 - d.s]], lim: d.limit }; } }
    if (d.ph !== "fight") { show = shown = null; lane = -1; } paint(other); weigh(); hud();
    if (d.ph === "end" && was?.ph !== "end") { const w = d.over === d.s, W0 = d.who[d.over]; mine() ? w ? snd.live() : snd.call() : snd.toll(); say(mine() ? (w ? "勝ち" : "負け") : `${W0 < 0 ? `${names[-1 - W0]}の影` : names[W0]}の勝ち`, "", tint(d.over)); } else if (d.ph === "plan" && d.turn === 1 && !d.moved && other) { say(mine() ? `対 ${foe()}` : `${own()} 対 ${foe()}`, d.final ? "同点なので、これで決まる" : `相手の秤を${d.limit}傾ければ勝ち`, tint(1 - d.s)); snd.horn(); setTimeout(() => d?.turn === 1 && d.ph === "plan" && say(""), 1700); } else if (d.ph === "fight") say("");
  }
  function draw(g, w, h, now, dt) {
    g.clearRect(0, 0, w, h); if (!d) return; size(); if (show) play(dt); const m = box.querySelector(".mid"); if (m) { const [x, y, a, b] = mid(m), [A, B, k] = remain(), D = shown?.d || d.dmg; tilt += (k - tilt) * Math.min(1, dt * 7); bumps = Math.max(0, (bumps || 0) - dt * 3); scale(g, x + Math.sin(now / 24) * bumps * 3, y - b / 2 - 1, Math.min(200, a), b * 0.88, tilt, D[1 - d.s], D[d.s], [tint(1 - d.s), tint(d.s)]); } fx.draw(g, dt);
  }
  return {
    begin(m) { me = io.room().seat; names = io.room().cast.map((p) => p.name); r = d = null; left = m.l; goal = m.r.goal; fx = new Sparks(); key = {}; kids = new Map(); fold = pickA = pickB = -1; beaten = -1; tilt = 0; over = false; lane = -1; shown = show = null; busy = mute = 0; clear(); box.replaceChildren(); grow.replaceChildren(); start({ id: "nie", draw, touch: () => {} }); round(m.r); document.fonts?.ready.then(() => { key = {}; kids = new Map(); if (r) d ? paint(true) : growing(); }); },
    snap(m) { left = m.l; if (m.r) round(m.r); else hud(); },
    resume() {},
    over(m) { over = true; say(""); snd.toll(); const q = el("div", "row"), w = Math.min(100, (grow.clientWidth - 44) / 3); for (const c of m.decks[m.win]) q.append(face({ ...c, m: c.up || 0 }, w)); box.hidden = true; grow.hidden = false; grow.replaceChildren(q); },
    stop() { stop(); box.hidden = grow.hidden = true; box.replaceChildren(); grow.replaceChildren(); d = null; kids = new Map(); },
    // 結果の画像: 勝った人の、いちばん育った3枚
    paint(g, x, y, w, end) { const L = end.decks[end.win], h = (w * 5) / 8, cw = w * 0.39; [1, 2, 0].forEach((k) => { const c = L[k]; if (!c) return; g.save(); g.translate(x + w / 2 + [0, -1, 1][k] * w * 0.3, y + h * 0.5 + (k ? h * 0.06 : 0)); g.rotate([0, -0.13, 0.13][k]); const s = k ? cw * 0.88 : cw * 1.05; plate(g, { ...c, m: c.up || 0 }, -s / 2, -s / 1.44, s, sname); g.restore(); }); },
    peek: () => ({ me, r, d, sel, off, left, show, fold, pickA, pickB, ready: !!ready(), W, lack: sel ? lack() : 0 }),
  };
}
