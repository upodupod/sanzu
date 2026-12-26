import { SOUL, Sparks } from "./art.js";
import { TAG, SET, HEADS, PARTS, NIGHTS, KIDS, SHUT, say, tagsOf, Fight } from "./jar.js";
import { board, mix } from "./stage.js";
import * as snd from "./sound.js";
const $ = (id) => document.getElementById(id), h = (t, c, s) => { const e = document.createElement(t); if (c) e.className = c; if (s !== undefined) e.textContent = s; return e; }, col = (id) => TAG[PARTS[id].tags[0]];
const NICK = { 毒: "爛れた", 牙: "飢えた", 殻: "黒鉄の", 血: "血まみれの", 子: "群れなす" };
const chip = (q, mini) => { const e = h("span", `part${mini ? " mini" : ""}${q ? "" : " none"}`); if (!q) return e; const d = PARTS[q.id]; e.style.setProperty("--c", TAG[d.tags[0]]); if (d.tags[1]) e.style.setProperty("--c2", TAG[d.tags[1]]); e.append(d.k); if (q.lv > 1) e.append(h("em", "", "★".repeat(q.lv))); return e; };

export function kodoku(io) {
  let m, me, names, sel, hint, sim, simAt, view, fx, raf = 0, last = 0, lastSnd = {}, phase, cnt, tickAt;
  const send = (o) => io.send(o), mine = () => m.p[me];
  const play = (k, gap = 0.07) => { const t = performance.now() / 1000; if (t - (lastSnd[k] || 0) > gap) { lastSnd[k] = t; snd[k](); } };
  const title = (b) => { const T = Object.entries(tagsOf(b.parts)).filter(([t]) => t !== "芯").sort((a, c) => c[1] - a[1]); return `${T.slice(0, 2).filter(([, n], i) => !i || n >= 3).map(([t]) => NICK[t]).reverse().join("、")}${HEADS[b.head].name}`; };

  // ---- 選ぶ画面
  // この部位を取ると何が起きるかを、ひとことで
  function tip(id) {
    const P = mine().parts, same = P.find((q) => q?.id === id), d = PARTS[id]; if (same) return same.lv >= 3 ? ["もう最大", 1] : [`★${Math.min(3, same.lv + (m.ph === "snatch" ? 2 : 1))}に育つ`];
    const T = tagsOf(P), full = [...d.tags].find((t) => T[t] === 2 || T[t] === 4); if (full) return [`${full}が${T[full] + 1}つそろう`];
    const gives = P.map((q) => (q && PARTS[q.id].give) || "").join("") + (mine().head === "dango" ? "殻" : ""), W = { 毒: "毒を与える部位", 牙: "傷を与える部位", 殻: "殻を得る部位", 血: "自分を傷つける部位", 子: "子を生む部位" }, no = [...(d.need || "")].find((t) => !gives.includes(t)); if (no) return [`${W[no]}が要る`, 1];
    return d.need ? ["噛み合う"] : null;
  }
  function draft() {
    const p = mine(), head = m.ph === "head", sn = m.ph === "snatch", my = sn ? m.queue[0] === me : m.ph === "draft" && !m.ready && m.picks > 0, list = head ? m.heads : sn ? m.pool : m.offer || [];
    $("kdFoes").replaceChildren(...m.p.map((q, i) => { if (i === me) return ""; const e = h("div"); e.style.setProperty("--s", SOUL[i]); e.append(...q.parts.filter(Boolean).map((x) => chip(x, 1))); if (!q.parts.some(Boolean)) e.append(h("small", "", names[i])); return e; }).filter(Boolean));
    const B = $("kdBody"); $("kdMine").style.setProperty("--s", SOUL[me]); B.className = p.parts.length > 6 ? "seven" : ""; const hd = h("span", "hd", p.head ? HEADS[p.head].k : "？"); hd.onclick = () => { if (p.head) { hint = { text: `${HEADS[p.head].name}　${HEADS[p.head].text}` }; draw(); } };
    B.replaceChildren(hd, ...p.parts.map((q, s) => { const b = h("button", sel?.s === s ? "sel" : sel?.n !== undefined && my && (!q || PARTS[list[sel.n]] && !p.parts.some((x) => x?.id === list[sel.n]) && !p.parts.includes(null) || q?.id === list[sel.n]) ? "aim" : ""); b.type = "button"; b.append(chip(q)); b.setAttribute("aria-label", q ? PARTS[q.id].name : "空き"); b.onclick = () => slot(s); return b; }));
    const T = tagsOf(p.parts); $("kdSets").replaceChildren(...Object.keys(SET).filter((t) => T[t]).sort((a, b) => T[b] - T[a]).map((t) => { const n = T[t], b = h("button", n >= 3 ? "got" : "", `${t} ${n}/${n >= 3 ? 5 : 3}`); b.type = "button"; b.style.setProperty("--c", TAG[t]); b.onclick = () => { hint = { col: TAG[t], name: t, text: `3つで、${SET[t][0]}。5つで、${SET[t][1]}` }; draw(); }; return b; }));
    const q = sel?.s !== undefined ? p.parts[sel.s] : null, H = $("kdHint").firstElementChild; H.replaceChildren(); const c = q ? { col: col(q.id), name: `${PARTS[q.id].name} ${"★".repeat(q.lv)}`, text: say(q.id, q.lv) } : sel?.n !== undefined ? { text: p.parts.some((x) => x?.id === list[sel.n]) ? "光っている部位を押すと、重なって育つ" : p.parts.includes(null) ? "付ける場所を押す。並び順にも意味がある" : "付け替える部位を押す。外した部位は食べて体力になる" } : hint || { text: head ? "頭を1つえらぶ。力と、最初の部位が決まる" : p.parts.filter(Boolean).length > 1 ? "部位を押すと、説明が出る。もう1か所押すと、入れ替わる" : "" };
    if (c.name) { const b = h("b", "", `${c.name}　`); b.style.setProperty("--c", c.col); H.append(b); } H.append(c.text); const E = $("kdEat"); E.hidden = !(q && m.ph === "draft" && !m.ready && p.parts.filter(Boolean).length > 1); if (q) E.textContent = `食べる +${5 * q.lv}`;
    const t = $("kdTitle"); t.replaceChildren(head ? "どの虫になる？" : sn ? (my ? "奪い合い　あなたの番" : `奪い合い　${names[m.queue[0]]}の番`) : m.ready ? "ほかの人を待っています" : m.picks ? `あと${m.picks}つ取る` : "並びを整えて、戦わせる", h("small", "", head ? "" : sn ? "点の低い順に取る" : `体力 ${p.max}`));
    // 取り終えたら、相手の虫を見て並びを考える
    if (m.ph === "draft" && (m.ready || !m.picks)) $("kdOffer").replaceChildren(...m.p.map((q, i) => { if (i === me) return null; const e = h("div", "foe"), t = h("p"), r = h("div"); e.style.setProperty("--s", SOUL[i]); t.append(h("b", "", `${names[i]}の${title(q)}`), `体力 ${q.max}`); r.append(...q.parts.filter(Boolean).map((x) => { const b = h("button"); b.type = "button"; b.setAttribute("aria-label", PARTS[x.id].name); b.append(chip(x)); b.onclick = () => { sel = null; hint = { col: col(x.id), name: `${PARTS[x.id].name} ${"★".repeat(x.lv)}`, text: say(x.id, x.lv) }; draw(); }; return b; })); e.append(t, r, h("small", "", HEADS[q.head].text)); return e; }).filter(Boolean));
    else $("kdOffer").replaceChildren(...list.map((id, n) => {
      const b = h("button", id ? (sel?.n === n ? "sel" : "") : "gone"); b.type = "button"; if (!id) return b;
      if (head) { const D = HEADS[id], c = chip({ id: D.start, lv: 1 }), nm = h("b", "", D.name); nm.append(h("i", "", `最初の部位：${PARTS[D.start].name}`)); b.append(c, nm, h("span", "t", D.text)); b.disabled = !!p.head; b.onclick = () => { snd.item(); send({ t: "head", id }); }; return b; }
      const D = PARTS[id], same = p.parts.find((x) => x?.id === id), lv = same ? Math.min(3, same.lv + (sn ? 2 : 1)) : sn ? 2 : 1, nm = h("b", "", D.name), tp = tip(id); nm.append(h("i", "", `${[...D.tags].join("・")}${D.cd ? `　${D.cd}秒ごと` : ""}`)); b.append(chip({ id, lv }), nm); if (tp) { const u = h("u", tp[1] ? "bad" : "", tp[0]); u.style.setProperty("--c", col(id)); b.append(u); } b.append(h("span", "t", say(id, lv))); b.disabled = !my || same?.lv >= 3;
      b.onclick = () => { snd.card(); if (sel?.n === n) return put(n); sel = { n }; draw(); }; return b;
    }));
    $("kdActs").hidden = head || (sn && !my); $("kdRoll").hidden = sn; $("kdRoll").disabled = !(m.picks > 0) || m.ready; $("kdRoll").replaceChildren("引き直す", h("br"), h("small", "", m.free ? "1回ただ" : "体力 −6")); $("kdReady").disabled = !!m.ready; $("kdReady").textContent = sn ? "取らない +10" : m.ready ? "待っています" : m.picks ? `取らずに戦う +${5 * m.picks}` : "戦わせる";
  }
  function put(n, s) { const id = (m.ph === "snatch" ? m.pool : m.offer)[n], P = mine().parts, same = P.some((q) => q?.id === id); if (!same && s === undefined && !P.includes(null)) return; send({ t: "take", n, ...(same || s === undefined ? {} : { s }) }); sel = null; hint = null; snd.grab(); navigator.vibrate?.(15); }
  function slot(s) {
    if (sel?.n !== undefined) return put(sel.n, s); const P = mine().parts;
    if (sel?.s !== undefined && sel.s !== s) { if (m.ph === "draft" && !m.ready) { send({ t: "move", a: sel.s, b: s }); snd.card(); } sel = null; } else sel = sel?.s === s || !P[s] ? null : { s }; hint = null; draw();
  }
  $("kdEat").onclick = () => { send({ t: "eat", s: sel.s }); sel = null; snd.sip(); }; $("kdRoll").onclick = () => { sel = null; send({ t: "roll" }); snd.thud(); }; $("kdReady").onclick = () => { sel = null; send({ t: m.ph === "snatch" ? "pass" : "ready" }); snd.item(); };

  // ---- 戦う画面
  const lane = (i, W, H) => { const foes = m.p.map((_, k) => k).filter((k) => k !== me), n = foes.indexOf(i), big = i === me, top = big ? H * 0.6 : (H * 0.6 * n) / foes.length, tall = big ? H * 0.4 : (H * 0.6) / foes.length, segs = m.p[i].parts.length, r = Math.min(big ? 25 : 19, (W - 44) / (segs + 1) / 1.96, tall * 0.17); return { top, tall, r, big, y: top + tall * (big ? 0.6 : 0.64), x: (s) => 22 + r + (s + 1) * r * 1.96 }; };
  function worm(g, b, i, L, time, st) { // 虫1匹。st: 戦いの途中の状態
    const at = (s) => [L.x(s), L.y + Math.sin(time * 2.4 - s * 0.8 + i) * L.r * 0.2], n = b.parts.length, dead = st && !st.alive; g.save(); if (dead) g.globalAlpha = 0.25; g.lineCap = g.lineJoin = "round";
    g.strokeStyle = mix(SOUL[i], 0.55); g.lineWidth = L.r * 0.16; for (let s = 0; s < n; s++) { const [x, y] = at(s); for (const d of [-1, 1]) for (const k of [-0.42, 0.42]) { const w = Math.sin(time * 9 + s * 1.3 + k * 4) * L.r * 0.3; g.beginPath(); g.moveTo(x + k * L.r, y); g.quadraticCurveTo(x + k * L.r * 1.6 + w, y + d * L.r * 1.2, x + k * L.r * 1.9 + w - L.r * 0.2, y + d * L.r * 1.55); g.stroke(); } }
    g.strokeStyle = mix(SOUL[i], 0.42); g.lineWidth = L.r * 1.3; g.beginPath(); for (let s = -1; s < n; s++) g.lineTo(...at(s)); g.stroke();
    const [hx, hy] = at(-1), bite = Math.sin(time * 6) * 0.12; g.strokeStyle = SOUL[i]; g.lineWidth = L.r * 0.26; for (const d of [-1, 1]) { g.beginPath(); g.moveTo(hx - L.r * 0.5, hy + d * L.r * 0.5); g.quadraticCurveTo(hx - L.r * 1.35, hy + d * L.r * (0.8 + bite), hx - L.r * 1.25, hy + d * L.r * (0.14 + bite)); g.stroke(); }
    g.fillStyle = SOUL[i]; g.beginPath(); g.arc(hx, hy, L.r * 1.02, 0, 7); g.fill(); g.fillStyle = "#0b0c0f"; g.font = `${L.r * 1.15}px Zen,serif`; g.textAlign = "center"; g.fillText(b.head ? HEADS[b.head].k : "", hx, hy + L.r * 0.42);
    b.parts.forEach((q, s) => { const [x, y] = at(s); if (!q) { g.fillStyle = mix(SOUL[i], 0.3); g.beginPath(); g.arc(x, y, L.r * 0.5, 0, 7); g.fill(); return; } const d = PARTS[q.id], z = view?.pop?.[`${i},${s}`] || 0, r = L.r * (0.93 + z * 0.28), p = st?.parts.find((x) => x.s === s);
      g.fillStyle = "#0e1014"; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); [...d.tags].forEach((t, k, a) => { g.strokeStyle = TAG[t]; g.globalAlpha = (dead ? 0.25 : 1) * (d.cd && st ? 0.35 : 1); g.lineWidth = r * 0.16; g.beginPath(); g.arc(x, y, r, Math.PI / 2 + (k * Math.PI * 2) / a.length, Math.PI / 2 + ((k + 1) * Math.PI * 2) / a.length); g.stroke(); }); g.globalAlpha = dead ? 0.25 : 1;
      if (p?.d.cd) { g.strokeStyle = TAG[d.tags[0]]; g.lineWidth = r * 0.2; g.beginPath(); g.arc(x, y, r, -Math.PI / 2, -Math.PI / 2 + Math.min(1, p.c / p.d.cd) * Math.PI * 2); g.stroke(); } g.fillStyle = z > 0.3 ? "#fff" : TAG[d.tags[0]]; g.font = `${r * 1.12}px Zen,serif`; g.fillText(d.k, x, y + r * 0.4); if (q.lv > 1) { g.fillStyle = "#ffe08a"; for (let k = 0; k < q.lv; k++) { g.beginPath(); g.arc(x + (k - (q.lv - 1) / 2) * r * 0.42, y + r * 1.02, r * 0.14, 0, 7); g.fill(); } } });
    if (st) for (let k = 0; k < Math.min(KIDS, st.kids); k++) { const a = k * 2.4 + time * 0.6, go = view.kid[i] || 0, x = L.x(n / 2 - 0.5) + Math.cos(a) * L.r * (n * 0.85), y = L.y + Math.sin(a * 1.3) * L.r * 1.9 + (i === me ? -1 : 1) * go * 60, w = Math.sin(time * 20 + k) * 2; g.strokeStyle = g.fillStyle = TAG.子; g.lineWidth = 1.2; g.beginPath(); g.ellipse(x, y, L.r * 0.24, L.r * 0.17, a, 0, 7); g.fill(); g.beginPath(); for (const q of [-3, 0, 3]) { g.moveTo(x + q, y - 5 - w * 0.4); g.lineTo(x + q, y + 5 + w * 0.4); } g.stroke(); }
    g.restore();
  }
  function hear(e, W, H) {
    const [k, i, s, n, big] = e;
    const L = i >= 0 ? lane(i, W, H) : null, x = L ? L.x(s) : 0, y = L ? L.y : 0, foes = i >= 0 ? sim.f.filter((o) => o.i !== i && o.alive) : [], num = (o, t, c, z) => { const T = lane(o, W, H); fx.word(W * 0.5 + (Math.random() - 0.3) * W * 0.4, T.y - T.r * 0.4, t, c, (T.big ? 1.1 : 1) * z); }, shot = (c, w) => foes.forEach((o) => { const T = lane(o.i, W, H); view.shot.push({ x, y, X: T.x(Math.random() * 4 - 0.5), Y: T.y, c, w, t: 0 }); });
    if (k === "fire" || k === "hit" || k === "poison" || k === "shell" || k === "toge" || k === "birth") view.pop[`${i},${s}`] = 1;
    if (k === "hit") { shot(big ? "#fff" : TAG.牙, big ? 7 : Math.min(6, 2 + n / 14)); foes.forEach((o) => num(o.i, n, big ? "#ffe08a" : "#fff", Math.min(38, 15 + Math.sqrt(n) * 2.1))); fx.shake = Math.max(fx.shake, Math.min(0.8, n / 90)); big ? play("slay", 0.12) : play("thud", 0.09); }
    if (k === "poison") { shot(TAG.毒, 3); play("put", 0.15); } if (k === "eki") { foes.forEach((o) => num(o.i, `毒${n}倍`, TAG.毒, 24)); play("call", 0.5); }
    if (k === "tick" && n >= 1) { const T = lane(i, W, H); fx.word(W * 0.16 + Math.random() * W * 0.2, T.y + T.r, n, TAG.毒, 15); if (i === me) play("sip", 0.9); }
    if (k === "shell") { view.ring[i] = 1; play("card", 0.12); } if (k === "toge") { num(big, n, TAG.殻, 15); } if (k === "heal") fx.word(x, y - L.r, `+${n}`, "#9fe8c8", 18);
    if (k === "kids") { view.kid[i] = 1; foes.forEach((o) => num(o.i, n, TAG.子, 17)); play("tick", 0.1); } if (k === "birth") fx.burst(x, y, TAG.子, 6, 70, 3); if (k === "bleed") { fx.burst(x, y, TAG.血, 7, 80, 3); play("beat", 0.4); }
    if (k === "shut") { fx.shake = 0.7; play("boom", 0.5); } if (k === "back") { fx.word(W / 2, y, "生き返った", "#fff", 28); play("live"); }
    if (k === "die") { for (let q = 0; q < 6; q++) fx.burst(L.x(q), y, q % 2 ? SOUL[i] : "#efe8d9", 14, 190, 5); fx.shake = 1; i === me ? snd.die() : snd.slay(); navigator.vibrate?.(i === me ? 200 : 60); }
  }
  function loop(now) {
    if (!raf) return; raf = requestAnimationFrame(loop); const c = $("jar"), d = Math.min(2, devicePixelRatio || 1), W = c.clientWidth, H = c.clientHeight, dt = Math.min(0.05, last ? (now - last) / 1000 : 0); last = now; if (!W || !H || !sim) return;
    if (c.width !== Math.round(W * d) || c.height !== Math.round(H * d)) { c.width = Math.round(W * d); c.height = Math.round(H * d); } const g = c.getContext("2d"), time = now / 1000, el = (now - simAt) / 1000 - 0.9;
    let k = 0; while (!sim.done && sim.t < el && k++ < 400) { sim.step(); const far = el - sim.t > 0.6; for (const e of sim.ev) if (!far) hear(e, W, H); sim.ev.length = 0; }
    for (const o of [view.pop, view.kid, view.ring]) for (const q in o) if ((o[q] -= dt * 4) <= 0) delete o[q];
    const sh = fx.shake * fx.shake * 9; g.setTransform(d, 0, 0, d, (Math.random() - 0.5) * sh * d, (Math.random() - 0.5) * sh * d); g.fillStyle = "#060709"; g.fillRect(-20, -20, W + 40, H + 40);
    const jar = g.createRadialGradient(W / 2, H * 0.5, 20, W / 2, H * 0.5, H * 0.62); jar.addColorStop(0, "#221a17"); jar.addColorStop(1, "#08090b"); g.fillStyle = jar; g.fillRect(-20, -20, W + 40, H + 40);
    for (const f of sim.f) {
      const i = f.i, L = lane(i, W, H), b = m.fight?.[i] || m.p[i], w = W - 32, by = L.top + 32, hp = Math.max(0, f.hp), full = Math.max(f.max, hp + f.sh); if (i !== me || m.p.length > 1) { g.fillStyle = "rgba(255,255,255,.05)"; g.fillRect(0, L.top, W, 1); }
      worm(g, b, i, L, time, f); if (view.ring[i]) { g.strokeStyle = TAG.殻; g.globalAlpha = view.ring[i]; g.lineWidth = 3; g.beginPath(); g.ellipse(L.x(b.parts.length / 2 - 1), L.y, L.r * (b.parts.length + 1.2), L.r * (2.5 - view.ring[i] * 0.4), 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
      g.textAlign = "left"; g.font = "15px Mincho,serif"; g.fillStyle = i === me ? "#fff" : "#cfc8ba"; g.fillText(names[i], 16, L.top + 24); g.fillStyle = "#1a1c21"; g.beginPath(); g.roundRect(16, by, w, 13, 6); g.fill(); g.save(); g.clip(); view.hp[i] = Math.max(hp, (view.hp[i] ?? hp) - dt * f.max * 0.5); g.fillStyle = "#7a2f22"; g.fillRect(16, by, (w * view.hp[i]) / full, 13); g.fillStyle = SOUL[i]; g.fillRect(16, by, (w * hp) / full, 13); g.fillStyle = "#dfeaf4"; g.fillRect(16 + (w * hp) / full, by, (w * f.sh) / full, 13); g.restore();
      const po = f.po.reduce((a, q) => a + q, 0); let x = W - 16; g.textAlign = "right"; for (const [t, c] of [[`${hp}`, "#fff"], [f.sh && `殻${f.sh}`, TAG.殻], [po && `毒${po}`, TAG.毒], [f.rage && `怒${f.rage}`, TAG.牙], [f.kids && `子${f.kids}`, TAG.子]]) if (t) { g.font = "17px Zen,serif"; g.fillStyle = c; g.fillText(t, x, L.top + 25); x -= g.measureText(t).width + 9; }
    }
    view.shot = view.shot.filter((q) => (q.t += dt * 5.5) < 1); g.lineCap = "round"; for (const q of view.shot) { const a = Math.max(0, q.t - 0.35), P = (t) => [q.x + (q.X - q.x) * t + Math.sin(t * 3.14) * 26, q.y + (q.Y - q.y) * t]; g.strokeStyle = q.c; g.lineWidth = q.w; g.globalAlpha = 1 - q.t * 0.5; g.beginPath(); g.moveTo(...P(a)); g.lineTo(...P((a + q.t) / 2)); g.lineTo(...P(q.t)); g.stroke(); } g.globalAlpha = 1; fx.draw(g, dt);
    if (el < 0) veil([h("b", "", m.night === NIGHTS ? "最後の夜" : `${m.night}夜目`), m.night === NIGHTS ? h("p", "", "点が3倍になる") : ""]); else if (sim.t > SHUT && sim.t < SHUT + 1.4) veil([h("p", "", "壺が閉まる")]); else if (m.ph === "fight") veil(null);
  }
  function veil(a, dark) { const e = $("kdSay"), k = a ? a.map((x) => x.textContent || "").join("|") + dark : ""; if (e.dataset.k === k) return; e.dataset.k = k; e.hidden = !a; e.className = `veil even${dark ? " dark" : ""}`; e.replaceChildren(...(a || []).filter(Boolean)); }
  function after() {
    const w = m.res.order[0], b = h("b", "s", w === me ? "あなたの虫が生き残った" : `${names[w]}の虫が生き残った`), ul = h("ul"), dm = m.res.dmg[me].filter((q) => q[1] > 0).sort((a, c) => c[1] - a[1]).slice(0, 4); $("kdSay").style.setProperty("--s", SOUL[w]);
    for (const i of m.res.order) { const li = h("li", "pt", names[i]); li.style.setProperty("--c", SOUL[i]); li.append(h("s", "", `+${m.res.gain[i]}点`)); ul.append(li); } const u2 = h("ul"); for (const [s, n] of dm) { const q = m.p[me].parts[s]; if (!q) continue; const li = h("li"); li.style.setProperty("--c", col(q.id)); const bar = h("i"); bar.style.setProperty("--w", n / dm[0][1]); li.append(chip(q), bar, h("s", "", n)); u2.append(li); }
    veil([b, ul, dm.length ? h("h3", "", "あなたの虫で、よく効いた部位") : "", u2], 1); if (phase !== "after") w === me ? snd.live() : snd.toll();
  }
  function draw() {
    if (!m) return; const f = m.ph === "fight" || m.ph === "after"; $("jar").hidden = !f; $("kdDraft").hidden = f; const top = Math.max(1, ...m.p.map((p) => p.pts)); board(m.p.map((p, i) => [names[i], `${p.pts}点`, p.pts / top, true]), me, f ? "" : m.left, m.left <= 5 && !f, "kdRank", "kdClock");
    if (f && !sim) { sim = new Fight(m.fight); simAt = performance.now() - m.at * 1000; view = { pop: {}, kid: {}, ring: {}, shot: [], hp: [] }; fx = new Sparks(); last = 0; if (!raf) raf = requestAnimationFrame(loop); }
    if (!f) { if (raf) { cancelAnimationFrame(raf); raf = 0; } sim = null; veil(null); draft(); } else if (m.ph === "after") after();
    if (phase !== m.ph && m.ph === "snatch") snd.call(); if (!f && m.left <= 5 && m.left !== tickAt && !m.ready && (m.ph !== "snatch" || m.queue[0] === me)) { tickAt = m.left; snd.tick(); } phase = m.ph;
  }
  const take = (d) => { const f = d.fight || (d.ph === "after" ? m?.fight : null); if (m?.ph !== d.ph || m?.night !== d.night || (d.ph === "snatch" && m.queue[0] !== d.queue[0])) { sel = null; hint = null; } if (d.ph === "after" && !f) { m = { ...d, fight: d.p.map((p) => ({ ...p })), at: 99 }; } else m = { ...d, fight: f, at: d.at ?? m?.at }; };
  return {
    begin(d) { const r = io.room(); me = r.seat; names = r.cast.map((p) => p.name); m = sim = sel = hint = null; phase = ""; take(d); draw(); snd.hum(true); },
    snap(d) { for (const e of d.e || []) if (e[0] === "take" && e[1] !== me) snd.grab(); take(d); draw(); },
    resume() {}, over() { snd.hum(false); snd.toll(); }, stop() { cancelAnimationFrame(raf); raf = 0; sim = m = null; veil(null); snd.hum(false); },
    title, paint(g, x, y, w, end) { const b = end.bodies[end.win], r = w / (b.parts.length + 2) / 1.96; worm(g, b, end.win, { r, y, x: (s) => x + r * 1.6 + (s + 1) * r * 1.96 }, 1); },
    peek: () => ({ me, m, sim }),
  };
}
