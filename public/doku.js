import { SOUL, spirit } from "./art.js";
import * as snd from "./sound.js";
const $ = (id) => document.getElementById(id), SUIT = ["月", "目", "骨", "狐"], SAY = ["本当だよ", "嘘だね", "震えてる？", "おいしそう"];
const PIC = [
  '<path d="M27 5a16 16 0 1 0 8 23A13.5 13.5 0 0 1 27 5z"/>',
  '<path d="M2 20Q20 2 38 20Q20 38 2 20z"/><circle cx="20" cy="20" r="7.5" fill="#efe8d9"/><ellipse cx="20" cy="20" rx="2.6" ry="6.4"/>',
  '<g transform="rotate(45 20 20)"><rect x="16" y="7" width="8" height="26"/><circle cx="15.5" cy="6.5" r="5"/><circle cx="24.5" cy="6.5" r="5"/><circle cx="15.5" cy="33.5" r="5"/><circle cx="24.5" cy="33.5" r="5"/></g>',
  '<path d="M4 2L14 11H26L36 2L35 21L20 39L5 21z"/><path d="M10 19L17 23L11 24zM30 19L23 23L29 24z" fill="#efe8d9"/><path d="M18 33h4l-2 3z" fill="#efe8d9"/>',
];
const pic = (s) => `<svg viewBox="0 0 40 40" aria-hidden="true">${PIC[s]}</svg>`;
export const face = (s) => `<span class="card s${s}">${pic(s)}<em>${SUIT[s]}</em></span>`, back = '<span class="card back"></span>';
export const cup = (st) => `<svg viewBox="0 0 40 34" class="cup ${st}" aria-hidden="true"><path class="b" d="M3 9Q4 25 15 27V31H25V27Q36 25 37 9z"/><ellipse class="r" cx="20" cy="9" rx="17" ry="5.5"/><ellipse class="l" cx="20" cy="9.6" rx="13.6" ry="3.7"/>${st === "dead" ? '<path class="k" d="M14 14a6 6 0 0 1 12 0q0 3-2 4v3h-8v-3q-2-1-2-4z"/>' : ""}</svg>`;
const souls = []; const soul = (i) => (souls[i] ||= (() => { const c = Object.assign(document.createElement("canvas"), { width: 168, height: 168 }); spirit(c.getContext("2d"), 84, 88, 124, SOUL[i], 0); return c.toDataURL(); })());
const h = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; return e; };

export function doku(io) {
  let me, names, m, sel, handKey, talk = {}, beats, phase;
  const cups = (p) => [0, 1, 2, 3, 4, 5].map((n) => cup(p.poison === n && !p.alive ? "dead" : p.drunk.includes(n) ? "gone" : "")).join("");
  function hear([k, i, a]) {
    if (k === "lay") snd.card(); if (k === "call") { snd.call(); navigator.vibrate?.(i === me || a === me ? 120 : 30); } if (k === "sip") snd.sip();
    if (k === "die") { snd.die(); navigator.vibrate?.(i === me ? 300 : 60); } if (k === "ok") snd.live();
    if (k === "say") { clearTimeout(talk[i]?.id); talk[i] = { s: SAY[a], id: setTimeout(() => { delete talk[i]; draw(); }, 2600) }; snd.tick(); }
  }
  function seat(i) {
    const p = m.p[i], el = h("div", `seat${m.ph === "play" && m.turn === i ? " turn" : ""}${p.alive ? "" : " dead"}`); el.style.setProperty("--c", SOUL[i]);
    const im = h("img"); im.src = soul(i); im.alt = ""; el.append(im, h("b", "", names[i])); const c = h("div", "cups"); c.innerHTML = cups(p); c.setAttribute("aria-label", `残りの杯 ${6 - p.drunk.length}`);
    const n = h("div", "backs"); n.innerHTML = p.alive ? back.repeat(p.n) : ""; el.append(n, c); if (talk[i]) el.append(h("q", "", talk[i].s)); return el;
  }
  const who = (i) => (i === me ? "あなた" : names[i]);
  function draw() {
    if (!m) return; const mine = m.p[me], my = m.ph === "play" && m.turn === me, S = SUIT[m.table];
    $("foes").replaceChildren(...names.map((_, n) => (me + n) % names.length).slice(1).map(seat));
    $("dkSuit").innerHTML = `${face(m.table)}<div><small>この回に出せる札</small><b>${S}<i>と</i>狐</b></div>`;
    $("pile").innerHTML = back.repeat(Math.min(12, m.pile)); [...$("pile").children].forEach((c, i) => (c.style.transform = `rotate(${((i * 47) % 70) - 35}deg) translate(${((i * 31) % 30) - 15}px,${((i * 17) % 16) - 8}px)`));
    $("dkLog").replaceChildren(...(m.last ? [h("b", "", `${who(m.last.by)}「${S}を${m.last.n}枚」`)] : [h("b", "", m.ph === "play" ? "まだだれも出していない" : "")]));
    $("dkTurn").textContent = !mine.alive ? "あなたは毒で死んだ" : my ? (m.must ? "もう出せる人がいない。見抜くしかない" : m.last ? "札を出すか、嘘を見抜くか" : "札を1〜3枚えらんで出す") : m.ph === "play" ? `${names[m.turn]}が考えている` : "";
    $("dkTime").textContent = m.ph === "play" && m.left <= 10 ? m.left : ""; if (my && m.left <= 5 && m.left !== beats) { beats = m.left; snd.tick(); }
    const key = JSON.stringify(m.hand); if (key !== handKey) { handKey = key; sel = new Set(); }
    $("hand").replaceChildren(...m.hand.map((s, i) => { const b = h("button"); b.type = "button"; b.innerHTML = face(s); b.setAttribute("aria-pressed", sel.has(i)); b.setAttribute("aria-label", SUIT[s]); b.onclick = () => { if (sel.has(i)) sel.delete(i); else if (sel.size < 3) sel.add(i); snd.card(); draw(); }; return b; }));
    const lie = [...sel].some((i) => m.hand[i] !== m.table && m.hand[i] !== 3); $("lay").disabled = !my || !sel.size || m.must; $("lay").textContent = sel.size ? `${lie ? "嘘をついて" : "正直に"}${sel.size}枚出す` : "札をえらぶ"; $("liar").disabled = !my || !m.last;
    $("mine").classList.toggle("turn", my); $("mine").style.setProperty("--c", SOUL[me]); $("myCups").innerHTML = cups(mine); $("mySay").hidden = !talk[me]; $("mySay").textContent = talk[me]?.s || "";
    act(S);
  }
  // 見せ場: 札をめくる・毒を飲む
  function act(S) {
    const el = $("act"), k = [m.ph, m.loser, m.cup, m.table].join(); el.hidden = m.ph === "play"; if (el.hidden) { phase = ""; return; }
    if (m.ph === "drink") { const t = el.querySelector(".left"); if (t) t.textContent = m.left; } if (k === phase) return; phase = k; const L = m.loser, p = m.p[L], put = (...a) => el.replaceChildren(...a); el.style.setProperty("--c", m.ph === "deal" ? "var(--bone)" : SOUL[L]); el.className = `veil even hit ${m.ph}`;
    if (m.ph === "deal") { const c = h("div", "big"); c.innerHTML = face(m.table); put(c, h("b", "s", `「${S}」と言って札を出す`), h("p", "", "ちがう札をまぜてもいい。\nばれなければ。\n狐は、いつでも本物になる。")); }
    if (m.ph === "show") { const c = h("div", "flip"); c.innerHTML = m.show.cards.map(face).join(""); const v = h("b", "s late", m.show.lie ? "嘘だった" : "本当だった"); put(h("p", "", `${who(m.show.who)}「嘘だ」`), c, v, h("p", "late", `${who(L)}が飲む`)); setTimeout(() => m?.ph === "show" && (m.show.lie ? snd.slay() : snd.thud()), 1300); }
    if (m.ph === "drink" || m.ph === "sip") {
      const g = h("div", "six"); for (let n = 0; n < 6; n++) { const b = h("button", m.cup === n ? "now" : m.cup !== null && m.cup !== undefined ? "off" : ""); b.type = "button"; const used = p.drunk.includes(n) && m.cup !== n; b.innerHTML = cup(used ? "gone" : ""); b.disabled = used || L !== me || m.ph !== "drink"; b.setAttribute("aria-label", `杯${n + 1}`); b.onclick = () => io.send({ t: "cup", n }); g.append(b); }
      const left = 6 - p.drunk.length + (m.ph === "sip" ? 1 : 0); put(h("b", "s", m.ph === "sip" ? `${who(L)}が飲んだ` : L === me ? "杯を1つえらんで飲む" : `${names[L]}が杯をえらんでいる`), g, h("p", "", left === 1 ? "残りは毒だけ" : `残り${left}つ。ひとつは毒。`), ...(m.ph === "drink" ? [h("i", "left", m.left)] : [])); if (m.ph === "sip") [0.5, 1.2, 1.8].forEach((s) => setTimeout(() => m?.ph === "sip" && snd.beat(), s * 1000));
    }
    if (m.ph === "after") { const c = h("div", "big"); c.innerHTML = cup(p.alive ? "gone" : "dead"); put(c, h("b", "s", p.alive ? `${who(L)}は生きている` : `${who(L)}は死んだ`), h("p", "", p.alive ? `次に毒を引く確率は ${6 - p.drunk.length}分の1` : "毒だった")); }
  }
  $("lay").onclick = () => { io.send({ t: "lay", c: [...sel] }); $("lay").disabled = true; };
  $("liar").onclick = () => { io.send({ t: "call" }); $("liar").disabled = true; };
  $("says").replaceChildren(...SAY.map((s, n) => { const b = h("button", "", s); b.type = "button"; b.onclick = () => io.send({ t: "say", n }); return b; }));
  return {
    begin(d) { const r = io.room(); me = r.seat; names = r.cast.map((p) => p.name); m = d; sel = new Set(); handKey = ""; phase = ""; Object.values(talk).forEach((t) => clearTimeout(t.id)); talk = {}; draw(); snd.hum(true); },
    snap(d) { m = d; for (const e of d.e || []) hear(e); draw(); },
    resume() {},
    over() { snd.toll(); snd.hum(false); $("act").hidden = true; },
    stop() { snd.hum(false); m = null; },
    peek: () => ({ me, m }),
  };
}
