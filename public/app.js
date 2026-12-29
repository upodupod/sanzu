import { cover } from "./cover.js";
import { C, KIN, SOUL } from "./art.js";
import { scene, dress, blot, stroke, halftone, INK, RED } from "./punk.js";
import { faceNode, tempo } from "./leaders.js";
import { Champion, poster } from "./arena.js";
import { GRADE, NEED, SKIN, again, log, look, mark, rec, wins, won } from "./skin.js";
import { LEADER } from "./kenka-core.js";
import * as snd from "./sound.js";
import { kage } from "./kage.js";
import { hajiki } from "./hajiki.js";
import { wana } from "./wana.js";
import { kenka } from "./kenka.js";
import { doku } from "./doku.js";
import { tama, SIZES, STAGES } from "./tama.js";
import * as how from "./howto.js";

const $ = (id) => document.getElementById(id);
const store = (s, k, v) => { try { return v === undefined ? s.getItem(k) : s.setItem(k, v); } catch { return null; } };
const GAMES = [
  { id: "tama", el: "play", name: "魂撃ち", desc: "動き回って撃ち合う。1戦ごとに強くなる。" },
  { id: "kenka", el: "play", name: "喧嘩札", max: 2, unit: "勝", top: 5, desc: "1枚ずつ同時に出してぶつけ合う。次の手を読め。" },
  { id: "hajiki", el: "play", name: "奈落はじき", desc: "引っぱって飛ばし、相手を奈落へ突き落とす。" },
  { id: "wana", el: "play", name: "罠の道", desc: "みんなで罠だらけにした道を走りぬける。" },
  { id: "kage", el: "play", name: "影踏み", desc: "線で囲んで土地を奪い合う。100秒勝負。" },
  { id: "doku", el: "doku", name: "毒杯", desc: "札で嘘をつき、見抜き合う。負けたら杯を飲む。" },
];

let ws, code = null, room = { players: [], cast: [], you: 0, seat: -1, phase: "lobby" }, tries = 0, pick = "tama", screen = "", lock;
const id = store(sessionStorage, "sanzu-id") || Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
store(sessionStorage, "sanzu-id", id);
const send = (o) => ws?.readyState === 1 && ws.send(JSON.stringify(o));
const io = { send, room: () => room }, mods = { kage: kage(io), hajiki: hajiki(io), wana: wana(io), kenka: kenka(io), doku: doku(io), tama: tama(io) };
let now = null; // 遊んでいるゲーム
const inGame = () => screen && screen !== "home" && screen !== "lobby";

function show(s) {
  if (screen === s) return; const from = screen; screen = s;
  for (const k of ["home", "lobby", "play", "doku"]) $(k).hidden = k !== s;
  const g = inGame(); if (!g) snd.music("menu"); $("bg").hidden = g; if (!g) $("result").hidden = true; if (!g) { mods[now]?.stop(); now = null; if (from !== "home" && from !== "lobby") requestAnimationFrame(draw); }
  if (g) navigator.wakeLock?.request("screen").then((l) => (lock = l), () => {}); else { lock?.release?.(); lock = null; }
}

// 背景
const bg = $("bg"), g = bg.getContext("2d"); let drawn = 0; dress();
function draw(now) {
  if (inGame()) return; requestAnimationFrame(draw);
  if (now - drawn < 30) return; drawn = now;
  const d = Math.min(2, devicePixelRatio || 1), w = Math.round(innerWidth * d), h = Math.round(innerHeight * d), W = Math.min(innerWidth, 460);
  if (bg.width !== w || bg.height !== h) { bg.width = w; bg.height = h; }
  g.setTransform(d, 0, 0, d, 0, 0); if (innerWidth > W) { g.fillStyle = INK; g.fillRect(0, 0, innerWidth, innerHeight); g.translate((innerWidth - W) / 2, 0); g.beginPath(); g.rect(0, 0, W, innerHeight); g.clip(); } scene(g, W, innerHeight, now / 1000, screen === "home");
}

// 音の切り替え
const mute = (n) => { for (const b of document.querySelectorAll(".mute")) b.textContent = snd.MODES[snd.mode(n)]; }; mute();
for (const b of document.querySelectorAll(".mute")) b.onclick = () => { mute((snd.mode() + 1) % 3); snd.wake(); snd.item(); };
// 入口
const link = new URLSearchParams(location.search).get("r");
let joining = /^\d{4}$/.test(link || "");
$("name").value = store(localStorage, "sanzu-name") || ""; if (joining) $("code").value = link;
const mode = () => { $("codeRow").hidden = !joining; $("go").textContent = joining ? "部屋に入る" : "部屋をつくる"; $("toggle").textContent = joining ? "新しく部屋をつくる" : "あいことばで入る"; $("err").textContent = ""; };
$("toggle").onclick = () => { joining = !joining; mode(); if (joining) $("code").focus(); };
$("enter").onsubmit = async (e) => {
  e.preventDefault(); snd.wake(); document.activeElement?.blur?.();
  store(localStorage, "sanzu-name", $("name").value.trim());
  let c = $("code").value.replace(/[０-９]/g, (x) => String.fromCharCode(x.charCodeAt(0) - 0xfee0)).trim();
  if (joining && !/^\d{4}$/.test(c)) return void ($("err").textContent = "あいことばは4桁の数字です");
  $("go").disabled = true; $("err").textContent = "";
  try { if (!joining) { const r = await fetch("/api/new", { method: "POST" }); if (!r.ok) throw 0; c = (await r.json()).code; } tries = 0; connect(c); }
  catch { $("err").textContent = "つながりませんでした。もう一度押してください"; $("go").disabled = false; }
};

function connect(c) {
  code = c; const s = (ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws/${c}`));
  s.onopen = () => { tries = 0; send({ t: "hello", id, name: $("name").value }); history.replaceState(null, "", `?r=${c}`); store(sessionStorage, "sanzu-in", c); $("go").disabled = false; };
  s.onmessage = (e) => { if (ws === s) on(JSON.parse(e.data)); };
  s.onclose = (e) => {
    if (ws !== s) return;
    if (e.code === 4000) return home("もう4人そろっています");
    if (e.code === 4002) return home("いま遊んでいる最中です。終わったら入れます");
    if (e.code === 4001) return home("別の画面で開きました");
    if (!code) return;
    if (screen === "home" && ++tries > 3) return home("つながりませんでした。もう一度押してください");
    veil("つなぎ直しています", true); setTimeout(() => code && ws === s && connect(code), 900);
  };
}
setInterval(() => send({ t: "ping" }), 25000);
function home(msg) { code = null; store(sessionStorage, "sanzu-in", ""); const s = ws; ws = null; s?.close(); history.replaceState(null, "", location.pathname); show("home"); shutHow(true); mode(); $("go").disabled = false; $("err").textContent = msg || ""; veil(""); }
function veil(s, noQuit) { $("wait").hidden = !s; $("waitText").textContent = s; $("quit").hidden = !!noQuit; }

function on(m) {
  if (m.t === "room") { const was = room.paused; room = m; render(); if (was && !m.paused) mods[now]?.resume(); }
  else if (m.t === "teach") { snd.ready(m.game === "doku" ? "duel" : m.game === "tama" || m.game === "kenka" ? "select" : "fight"); $("result").hidden = true; const old = store(localStorage, `sanzu-how-${m.game}`); if (old) send({ t: "ok" }); teach(m.game, old ? "wait" : "go"); }
  else if (m.t === "begin") { shutHow(); const q = GAMES.find((x) => x.id === m.game); if (now !== m.game) mods[now]?.stop(); now = pick = m.game; $("result").hidden = true; show(q.el); mods[now].begin(m); }
  else if (m.t === "s") mods[now]?.snap(m);
  else if (m.t === "over" && now) { mods[now].over(m); result(m); }
}
let inked = false; // 札の絵には筆文字が入るので、書体が届いたら1回だけ描き直す
function render() {
  if (!inked) { inked = true; Promise.all([document.fonts?.load("20px Fude", "天"), document.fonts?.load("20px Fude", "3")]).then(() => room && !$("lobby").hidden && render(), () => {}); }
  const gone = room.players.filter((p) => !p.on).map((p) => p.name);
  veil(room.paused && gone.length ? `${gone.join("と")}の接続が切れました\n戻るのを待っています` : "");
  if (room.phase !== "teach") shutHow();
  if (room.phase !== "lobby" && room.seat >= 0) return;
  if (inGame() && room.players.length < 2) snd.thud();
  show("lobby"); $("roomCode").textContent = code;
  const n = room.players.length;
  $("seats").replaceChildren(...["L", "J", "R", "V"].map((k, i) => {
    const li = document.createElement("li"), p = room.players[i]; li.style.setProperty("--c", n === 4 && pick === "tama" && room.duo ? (i === room.you ? C.L : (i ^ room.you) === room.duo ? "#46f08c" : i === [0, 1, 2, 3].find((j) => j !== room.you && (j ^ room.you) !== room.duo) ? C.R : "#ff9d1f") : C[k]); li.className = p ? (i === room.you && n > 1 ? "on me" : "on") : ""; const small = (t) => Object.assign(document.createElement("small"), { textContent: t });
    if (p && !p.cpu) li.append(p.name, ...(p.wins ? [small(`${p.wins}勝`)] : [])); else { const b = Object.assign(document.createElement("button"), { type: "button", textContent: p ? p.name : "CPUを" }); if (!p) b.append(document.createElement("wbr"), "入れる"); b.onclick = () => { snd.wake(); snd.tick(); send({ t: "cpu", on: !p, n: i }); }; if (p) b.append(small("外す")); li.append(b); } return li;
  }));
  const q = GAMES.find((q) => q.id === pick), people = room.players.filter((p) => !p.cpu).length;
  $("games").replaceChildren(...GAMES.map((q, k) => {
    const b = document.createElement("button"), add = (t, s) => b.append(Object.assign(document.createElement(t), { textContent: s })); b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", q.id === pick);
    if (k < 2) { b.className = "big"; b.append(cover(q.id, 176, 116)); } add("b", q.name); if (q.max) add("i", `${q.max}人用`); b.onclick = () => { if (pick !== q.id) { snd.wake(); snd.card(); } pick = q.id; render(); }; return b;
  }), Object.assign(document.createElement("p"), { textContent: q.desc })); const goal = room.goals[pick]; $("opts").hidden = !goal; $("stage").hidden = $("size").hidden = pick !== "tama"; $("team").hidden = pick !== "tama"; $("duo").hidden = $("rise").hidden = pick !== "tama" || n !== 4 || !room.duo; $("wit").hidden = !["tama", "kenka"].includes(pick) || people === n; $("goalN").textContent = `${goal}${q.unit || "点"}`; $("less").disabled = goal <= 1; $("more").disabled = goal >= (q.top || 20);
  seg("stage", [["rand", "ランダム"], ...Object.entries(STAGES).map(([k, s]) => [k, s.name])], room.stage); seg("size", SIZES.map((s, k) => [k, s.name]), room.size); seg("wit", [[0, "弱い"], [1, "ふつう"], [2, "強い"]], room.wit);
  // 2対2: 空席はCPUで埋まる。相棒を名前で選ぶ。だれの画面でも、自分の相棒が選ばれて見える(duo は先頭の人の相棒の席。席の番号どうしの排他的論理和で組が決まる)
  seg("team", [[0, "個人戦"], [1, "2対2"]], room.duo ? 1 : 0, "duo"); seg("rise", [[1, "あり"], [0, "なし"]], room.rise); if (n === 4) seg("duo", room.players.flatMap((p, i) => (i === room.you ? [] : [[i ^ room.you, p.name]])), room.duo);
  const over = q.max && people > q.max; $("start").disabled = n < 2 || over; $("start").textContent = over ? `${q.max}人まで遊べます` : n < 2 ? "友達を呼ぶか、CPUを入れる" : "戦う";
}
function seg(key, L, now, to = key) { $(key).replaceChildren(...L.map(([v, s]) => { const b = Object.assign(document.createElement("button"), { type: "button", textContent: s }); b.setAttribute("role", "radio"); b.setAttribute("aria-checked", v === now); b.onclick = () => { snd.wake(); snd.tick(); if (v !== now) send({ t: "set", [to]: v }); }; return b; })); }
for (const [k, d] of [["less", -1], ["more", 1]]) $(k).onclick = () => { snd.wake(); snd.tick(); send({ t: "set", d, game: pick }); };
$("start").onclick = () => { snd.wake(); snd.sfx("lock"); send({ t: "start", game: pick }); };
// 遊び方。mode は go:読んだら始める wait:ほかの人を待つ look:見るだけ
let looking = "";
function teach(id, mode) { looking = mode; const q = GAMES.find((x) => x.id === id); $("howName").textContent = q.name; how.open(id, $("how"), room.goals?.[id]); $("howOk").disabled = mode === "wait"; $("howOk").textContent = mode === "wait" ? "ほかの人を待っています" : mode === "go" ? "わかった" : "とじる"; $("howOk").onclick = () => { snd.wake(); snd.item(); if (mode === "look") return shutHow(true); store(localStorage, `sanzu-how-${id}`, "1"); teach(id, "wait"); send({ t: "ok" }); }; }
function shutHow(all) { if (looking === "look" && !all) return; looking = ""; how.close(); $("how").hidden = true; }
$("howTo").onclick = () => teach(pick, "look");
$("quit").onclick = () => send({ t: "lobby" });
let end = null, champ = null, was = 0;
// リーダーを選ばないゲームの勝利画面。席のリーダーが出てくる
function hail(q) { champ = new Champion({ ...q, lead: { id: q.id, ...LEADER[q.id] } }); was = 0; $("champ").hidden = false; requestAnimationFrame(cheer); }
function cheer(t) { const c = $("champ"); if (!champ || $("result").hidden) { champ = null; c.hidden = true; return; } requestAnimationFrame(cheer); const d = Math.min(2, devicePixelRatio || 1), w = c.clientWidth, h = c.clientHeight, dt = Math.min(0.05, was ? (t - was) / 1000 : 0); was = t; tempo(dt); if (c.width !== Math.round(w * d) || c.height !== Math.round(h * d)) { c.width = Math.round(w * d); c.height = Math.round(h * d); } const g = c.getContext("2d"); g.setTransform(d, 0, 0, d, 0, 0); champ.draw(g, w, h, dt); }
// 勝って新しい色が使えるようになったら、結果の上で見せる
function gain(k) { const d = $("gain"); d.hidden = !k; if (!k) return; d.replaceChildren(...Object.keys(SKIN).map((id) => faceNode(look(id, k), 52, 48, 0.72, SKIN[id][k].col)), Object.assign(document.createElement("b"), { textContent: "色違い 解放!" }), Object.assign(document.createElement("small"), { textContent: NEED[k + 1] ? `つぎまで あと${NEED[k + 1] - wins()}勝` : "全部そろった" })); snd.sfx("gold", { at: 1.1 }); }
// 使ったリーダーの段位。棒がのび、上がったら昇格の印
function deed(L) {
  const d = $("deed"); d.hidden = !L; if (!L) return; const [a, b] = L, up = b.g > a.g, lo = GRADE[b.g][1], hi = GRADE[b.g + 1]?.[1], k = hi ? (b.x - lo) / (hi - lo) : 1, el = (t, s, c = "") => Object.assign(document.createElement(t), { textContent: s, className: c }); d.className = up ? "up" : "";
  const u = el("u", ""); u.style.setProperty("--a", up || !hi ? 0 : (a.x - lo) / (hi - lo)); u.style.setProperty("--w", k); d.replaceChildren(el("b", GRADE[b.g][0]), u, el("small", hi ? `${GRADE[b.g + 1][0]}まで あと${Math.ceil((hi - b.x) / 3)}勝` : `${b.n}戦${b.w}勝`), ...(up ? [el("em", "昇格!")] : b.s > 1 ? [el("em", `${b.s}連勝`)] : [])); if (up) snd.sfx("gold", { at: 1.2 });
}
function result(m) {
  const names = room.cast.map((p) => p.name), you = room.seat; end = { ...m, names }; const mod = mods[now], who = (i) => mod.who?.(m, i) || KIN[i], hue = (i) => (end.hue[i] = mod.hue?.(m, i, you) || SOUL[i]), mine = m.win === you || (!!m.team && m.team[m.win] === m.team[you]), pals = m.team && m.rank.filter((q) => m.team[q.i] === m.team[m.win]).map((q) => names[q.i]); end.hue = []; end.who = pals ? pals.join("と") : names[m.win]; if (!mod.who) hail({ id: KIN[m.win], name: names[m.win] }); $("result").hidden = false; $("result").style.setProperty("--c", hue(m.win));
  $("won").textContent = m.team ? `${mine ? "勝利" : "敗北"} ${m.sum[you]}対${m.sum[m.team.findIndex((t) => t !== m.team[you])]}` : mine ? "勝利" : `${names[m.win]}の勝ち`; setTimeout(() => snd.sfx(mine ? "v_win" : "v_lose"), 500);
  const st = m.stats || [], top = st.map(([, L]) => Math.max(...L)); $("places").replaceChildren(...m.rank.map(({ i, v, sub, title }) => { const li = document.createElement("li"); li.style.setProperty("--c", hue(i)); if (i === you) li.className = "me"; { const id = who(i); li.classList.add("led"); const f = faceNode(id, 58, 54, 0.62); f.className = "face"; li.append(f); } for (const [t, s] of [["span", names[i]], ["b", v], ["small", ""]]) li.append(Object.assign(document.createElement(t), { textContent: s })); if (title) li.children[1].replaceChildren(Object.assign(document.createElement("s"), { textContent: names[i] }), Object.assign(document.createElement("em"), { textContent: title })); [sub, names.length < 3 && room.cast[i]?.wins ? `通算${room.cast[i].wins}勝` : "", ...(names.length > 2 ? st.map(([k, L], n) => [`${k.replace("与えた", "").replace("最大の", "")}${L[i]}`, L[i] && L[i] === top[n]]) : [])].filter(Boolean).forEach((s, n) => { const [w, best] = [s].flat(); li.lastChild.append(n ? "　" : "", Object.assign(document.createElement("i"), { textContent: w, className: best ? "best" : "" })); }); return li; }));
  const old = again(m.tag); deed(mod.who ? (old ? [rec(who(you)), rec(who(you))] : log(who(you), mine)) : null); gain(mine ? won(m.tag) : (mark(m.tag), 0));
  // 2人の戦績は、左右の棒でくらべる。左が自分
  $("vs").hidden = names.length !== 2 || !st.length; if (!$("vs").hidden) $("vs").replaceChildren(...st.map(([k, L]) => { const o = [you, 1 - you], max = Math.max(1, ...L), row = document.createElement("div"); row.append(...o.map((i, n) => { const q = document.createElement("div"); q.className = L[i] >= L[1 - i] && L[i] ? "best" : ""; q.style.setProperty("--c", SOUL[i]); q.style.setProperty("--w", L[i] / max); q.append(Object.assign(document.createElement("b"), { textContent: L[i] }), document.createElement("u")); return q; })); row.insertBefore(Object.assign(document.createElement("p"), { textContent: k }), row.lastChild); return row; }));
}
$("again").onclick = () => { snd.wake(); snd.sfx("lock"); send({ t: "start", game: now }); if (room.players.filter((p) => p.on).length < 2) send({ t: "lobby" }); };
$("back").onclick = () => send({ t: "lobby" });
$("save").onclick = () => { const q = GAMES.find((x) => x.id === end.game); card(q).toBlob((f) => share(f, `${q.name}.png`), "image/png"); };
// 結果を1枚の絵にする
function card(q) {
  const W = 1080, H = 1350, c = Object.assign(document.createElement("canvas"), { width: W, height: H }), g = c.getContext("2d"), S = end.hue[end.win], mod = mods[q.id], fit = (s, x, y, max, px, col, al = "left", rim) => { g.textAlign = al; do g.font = `${px--}px Fude,sans-serif`; while (g.measureText(s).width > max); if (rim) { g.lineWidth = px * 0.2; g.lineJoin = "round"; g.strokeStyle = rim; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
  g.fillStyle = RED; g.fillRect(0, 0, W, H); g.save(); g.translate(0, 860); g.scale(1, -1); g.drawImage(halftone("#a10018", 13), 0, 0, W, 860); g.restore(); g.drawImage(blot(INK, 4), 40, -110, 1000, 1000); g.drawImage(stroke(INK, 5), -120, 690, 1320, 330);
  if (q.id === "kage") { g.save(); g.translate(540, 390); g.rotate(-0.05); g.fillStyle = "#fff"; g.fillRect(-262, -262, 524, 524); mod.paint(g, -250, -250, 500); g.restore(); } else if (mod.paint) { const w = mod.wide ? W : 640; mod.paint(g, (W - w) / 2, mod.wide ? 0 : 190, w, end); } else poster(g, 0, 0, W, KIN[end.win]);
  g.save(); g.translate(0, 800); g.rotate(-0.04); fit(end.who, W / 2, 60, 940, 130, "#fff", "center", INK); g.restore(); fit("勝者", 72, 716, 200, 60, "#ffd21f", "left", INK);
  fit(q.name, 60, 120, 560, 92, "#fff", "left", INK); fit("三途", W - 60, 112, 300, 60, "#fff", "right", INK);
  g.fillStyle = INK; g.fillRect(0, 930, W, H - 930); const step = Math.min(150, 390 / end.rank.length); end.rank.forEach(({ i, v, sub, title }, n) => { const y = 950 + n * step, h = step - 14; sub = sub || ""; n = n && !(n === 1 && end.team); g.fillStyle = n ? "#2a191e" : "#fff"; g.beginPath(); g.moveTo(70, y); g.lineTo(W - 50, y + 5); g.lineTo(W - 72, y + h); g.lineTo(52, y + h - 4); g.fill(); g.fillStyle = end.hue[i]; g.fillRect(52, y, 20, h); const k = n ? "#fff" : INK; fit(end.names[i], 110, y + h * (sub && h > 80 ? 0.5 : 0.68), 560, h * 0.42, k); if (title) { const px = h * 0.27; g.font = `${h * 0.42}px Fude,sans-serif`; const x = 110 + Math.min(560, g.measureText(end.names[i]).width) + 24; g.font = `${px}px Fude,sans-serif`; const tw = g.measureText(title).width, ty = y + h * (sub && h > 80 ? 0.17 : 0.33); g.fillStyle = "#ffd21f"; g.beginPath(); g.moveTo(x + 12, ty); g.lineTo(x + tw + 44, ty); g.lineTo(x + tw + 32, ty + px * 1.36); g.lineTo(x, ty + px * 1.36); g.fill(); fit(title, x + 22, ty + px * 1.02, tw + 9, px, INK); } if (sub && h > 80) fit(sub, 110, y + h * 0.83, 600, h * 0.23, k); fit(v, W - 110, y + h * 0.7, 280, h * 0.52, n ? end.hue[i] : RED, "right"); });
  return c;
}
async function share(blob, name) {
  const file = new File([blob], name, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === "AbortError") return; } }
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
$("leave").onclick = () => home();
$("invite").onclick = async () => {
  const url = `${location.origin}/?r=${code}`, b = $("invite");
  if (navigator.share) { try { await navigator.share({ title: "三途", text: `あいことば ${code}`, url }); return; } catch (e) { if (e.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(url); b.textContent = "リンクをコピーしました"; } catch { b.textContent = url; }
  setTimeout(() => (b.textContent = "仲間を呼ぶ"), 2500);
};
addEventListener("pointerdown", () => snd.wake(), { passive: true });
// 両手の親指で遊ぶので、指2本で画面を拡大させない。iPhoneは viewport の拡大禁止を無視するため、触った時点で止める
// もう拡大している時だけは止めない。つまんで元に戻せるように
const eye = window.visualViewport, big = () => eye?.scale > 1.01, hold = { passive: false }, nope = (e) => { if (e.cancelable) e.preventDefault(); }, field = (e) => e.target.closest?.("#play") && !e.target.closest("#pick,#tray");
for (const t of ["gesturestart", "gesturechange", "dblclick"]) document.addEventListener(t, (e) => { if (!big()) nope(e); }, hold);
document.addEventListener("touchstart", (e) => { if (e.touches.length > 1 && !big() && field(e)) nope(e); }, hold);
document.addEventListener("touchmove", (e) => { if (e.touches.length > 1 ? !big() : field(e)) nope(e); }, hold);
eye?.addEventListener("resize", () => document.documentElement.classList.toggle("big", big()));
for (const k of ["play", "doku"]) $(k).addEventListener("contextmenu", (e) => e.preventDefault()); // 長押しで端末のメニューを出さない
document.addEventListener("visibilitychange", () => { if (!document.hidden && inGame()) navigator.wakeLock?.request("screen").then((l) => (lock = l), () => {}); });
if (/^(localhost|127\.)/.test(location.hostname)) { window.__mods = mods; window.__room = () => { room = { ...room, seat: 0, cast: [{ name: "あかり" }, { name: "亡者・壱" }, { name: "さくらこ" }, { name: "ゆうと" }] }; screen = "play"; }; }
mode(); show("home");
if (joining && store(sessionStorage, "sanzu-in") === link) connect(link); // 途中で読みこみ直した人は、そのまま元の部屋へ
