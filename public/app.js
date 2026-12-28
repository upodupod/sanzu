import { title, grain, spirit, C, SOUL } from "./art.js";
import * as snd from "./sound.js";
import { kage } from "./kage.js";
import { hajiki } from "./hajiki.js";
import { wana } from "./wana.js";
import { oni } from "./oni.js";
import { doku } from "./doku.js";
import { tama, SIZES, STAGES } from "./tama.js";
import * as how from "./howto.js";

const $ = (id) => document.getElementById(id);
const store = (s, k, v) => { try { return v === undefined ? s.getItem(k) : s.setItem(k, v); } catch { return null; } };
const GAMES = [
  { id: "tama", el: "play", name: "魂撃ち", desc: "クラスを選んで戦い、1戦ごとに強くなる。" },
  { id: "hajiki", el: "play", name: "奈落はじき", desc: "引っぱって飛ばし、髑髏をなぎ倒し、相手を奈落へ落とす。" },
  { id: "wana", el: "play", name: "罠の道", desc: "全員で罠を置いた道を、いっせいに走りぬける。" },
  { id: "oni", el: "play", name: "鬼札", desc: "妖怪の花札を3枚並べて、打点をぶつけ合う。勝っても負けても山札が育つ。" },
  { id: "kage", el: "play", name: "影踏み", desc: "線で囲んで、土地を奪い合う。100秒で広かった人の勝ち。" },
  { id: "doku", el: "doku", name: "毒杯", desc: "札で嘘をつき、見抜き合う。負けたら毒かもしれない杯を飲む。" },
];
const DROP = "M22 6Q42 34 22 52Q2 34 22 6";

let ws, code = null, room = { players: [], cast: [], you: 0, seat: -1, phase: "lobby" }, tries = 0, pick = "tama", screen = "", lock;
const id = store(sessionStorage, "sanzu-id") || Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
store(sessionStorage, "sanzu-id", id);
const send = (o) => ws?.readyState === 1 && ws.send(JSON.stringify(o));
const io = { send, room: () => room }, mods = { kage: kage(io), hajiki: hajiki(io), wana: wana(io), oni: oni(io), doku: doku(io), tama: tama(io) };
let now = null; // 遊んでいるゲーム
const inGame = () => screen && screen !== "home" && screen !== "lobby";

function show(s) {
  if (screen === s) return; const from = screen; screen = s;
  for (const k of ["home", "lobby", "play", "doku"]) $(k).hidden = k !== s;
  const g = inGame(); $("bg").hidden = g; if (!g) $("result").hidden = true; if (!g) { mods[now]?.stop(); now = null; if (from !== "home" && from !== "lobby") requestAnimationFrame(draw); }
  if (g) navigator.wakeLock?.request("screen").then((l) => (lock = l), () => {}); else { lock?.release?.(); lock = null; }
}

// 背景
const bg = $("bg"), g = bg.getContext("2d"); let drawn = 0;
function draw(now) {
  if (inGame()) return; requestAnimationFrame(draw);
  if (now - drawn < 30) return; drawn = now;
  const d = Math.min(2, devicePixelRatio || 1), wide = Math.max(1, innerWidth / 480), w = Math.round(innerWidth * d), h = Math.round(innerHeight * d);
  if (bg.width !== w || bg.height !== h) { bg.width = w; bg.height = h; }
  const s = w / 360 / wide, H = h / s; g.setTransform(s, 0, 0, s, (w - 360 * s) / 2, 0); title(g, H, now / 1000, screen === "home" ? 0.105 : 0);
}
$("grain").style.backgroundImage = grain();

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
  s.onopen = () => { tries = 0; send({ t: "hello", id, name: $("name").value }); history.replaceState(null, "", `?r=${c}`); $("go").disabled = false; };
  s.onmessage = (e) => { if (ws === s) on(JSON.parse(e.data)); };
  s.onclose = (e) => {
    if (ws !== s) return;
    if (e.code === 4000) return home("この部屋は、もう4人そろっています");
    if (e.code === 4002) return home("いま遊んでいる最中です。終わったら入れます");
    if (e.code === 4001) return home("別の画面で開いたので、こちらは閉じました");
    if (!code) return;
    if (screen === "home" && ++tries > 3) return home("つながりませんでした。もう一度押してください");
    veil("つなぎ直しています", true); setTimeout(() => code && ws === s && connect(code), 900);
  };
}
setInterval(() => send({ t: "ping" }), 25000);
function home(msg) { code = null; const s = ws; ws = null; s?.close(); history.replaceState(null, "", location.pathname); show("home"); shutHow(true); mode(); $("go").disabled = false; $("err").textContent = msg || ""; veil(""); }
function veil(s, noQuit) { $("wait").hidden = !s; $("waitText").textContent = s; $("quit").hidden = !!noQuit; }

function on(m) {
  if (m.t === "room") { const was = room.paused; room = m; render(); if (was && !m.paused) mods[now]?.resume(); }
  else if (m.t === "teach") { $("result").hidden = true; const old = store(localStorage, `sanzu-how-${m.game}`); if (old) send({ t: "ok" }); teach(m.game, old ? "wait" : "go"); }
  else if (m.t === "begin") { shutHow(); const q = GAMES.find((x) => x.id === m.game); if (now !== m.game) mods[now]?.stop(); now = pick = m.game; $("result").hidden = true; show(q.el); mods[now].begin(m); }
  else if (m.t === "s") mods[now]?.snap(m);
  else if (m.t === "over" && now) { mods[now].over(m); result(m); }
}
function render() {
  const gone = room.players.filter((p) => !p.on).map((p) => p.name);
  veil(room.paused && gone.length ? `${gone.join("と")}の接続が切れました\n戻るのを待っています` : "");
  if (room.phase !== "teach") shutHow();
  if (room.phase !== "lobby" && room.seat >= 0) return;
  if (inGame() && room.players.length < 2) snd.thud();
  show("lobby"); $("roomCode").textContent = code;
  const n = room.players.length;
  $("seats").replaceChildren(...["L", "J", "R", "V"].map((k, i) => {
    const li = document.createElement("li"), p = room.players[i]; li.style.setProperty("--c", C[k]); li.className = p ? (i === room.you && n > 1 ? "on me" : "on") : "";
    li.innerHTML = `<svg viewBox="0 0 44 60" aria-hidden="true"><path d="${DROP}"/></svg>`; if (p && !p.cpu) li.append(p.name); else { const b = Object.assign(document.createElement("button"), { type: "button", textContent: p ? p.name : "CPUを" }); if (!p) b.append(document.createElement("wbr"), "入れる"); b.onclick = () => { snd.wake(); send({ t: "cpu", on: !p, n: i }); }; if (p) b.append(Object.assign(document.createElement("small"), { textContent: "外す" })); li.append(b); } if (p?.wins) li.append(Object.assign(document.createElement("small"), { textContent: `${p.wins}勝` })); return li;
  }));
  $("games").replaceChildren(...GAMES.map((q) => {
    const b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", q.id === pick);
    b.append(Object.assign(document.createElement("b"), { textContent: q.name }));
    b.onclick = () => { pick = q.id; render(); }; return b;
  })); $("about").textContent = GAMES.find((q) => q.id === pick).desc; const goal = room.goals[pick]; $("opts").hidden = !goal; $("stage").hidden = $("size").hidden = pick !== "tama"; $("goalN").textContent = `${goal}${pick === "oni" ? "勝" : "点"}`; $("less").disabled = goal <= 1; $("more").disabled = goal >= (pick === "oni" ? 5 : 20);
  seg("stage", [["rand", "ランダム"], ...Object.entries(STAGES).map(([k, s]) => [k, s.name])], room.stage); seg("size", SIZES.map((s, k) => [k, s.name]), room.size);
  $("start").disabled = n < 2; $("start").textContent = n === 4 ? "はじめる" : n > 1 ? `${n}人ではじめる` : "友達を呼ぶか、CPUを入れる";
}
function seg(key, L, now) { $(key).replaceChildren(...L.map(([v, s]) => { const b = Object.assign(document.createElement("button"), { type: "button", textContent: s }); b.setAttribute("role", "radio"); b.setAttribute("aria-checked", v === now); b.onclick = () => { snd.wake(); snd.tick(); send({ t: "set", [key]: v }); }; return b; })); }
for (const [k, d] of [["less", -1], ["more", 1]]) $(k).onclick = () => { snd.wake(); snd.tick(); send({ t: "set", d, game: pick }); };
$("start").onclick = () => { snd.wake(); send({ t: "start", game: pick }); };
// 遊び方。mode は go:読んだら始める wait:ほかの人を待つ look:見るだけ
let looking = "";
function teach(id, mode) { looking = mode; const q = GAMES.find((x) => x.id === id); $("howName").textContent = q.name; how.open(id, $("how"), room.goals?.[id]); $("howOk").disabled = mode === "wait"; $("howOk").textContent = mode === "wait" ? "ほかの人を待っています" : mode === "go" ? "わかった" : "とじる"; $("howOk").onclick = () => { snd.wake(); snd.item(); if (mode === "look") return shutHow(true); store(localStorage, `sanzu-how-${id}`, "1"); teach(id, "wait"); send({ t: "ok" }); }; }
function shutHow(all) { if (looking === "look" && !all) return; looking = ""; how.close(); $("how").hidden = true; }
$("howTo").onclick = () => teach(pick, "look");
$("quit").onclick = () => send({ t: "lobby" });
let end = null;
function result(m) {
  const names = room.cast.map((p) => p.name), you = room.seat; end = { ...m, names }; $("result").hidden = false; $("result").style.setProperty("--c", SOUL[m.win]);
  const c = $("crown").getContext("2d"); c.clearRect(0, 0, 300, 300); spirit(c, 150, 160, 220, SOUL[m.win], 0);
  $("won").textContent = m.win === you ? "あなたの勝ち" : `${names[m.win]}の勝ち`; if (m.win === you) snd.live();
  $("places").replaceChildren(...m.rank.map(({ i, v, sub }) => { const li = document.createElement("li"); li.style.setProperty("--c", SOUL[i]); if (i === you) li.className = "me"; for (const [t, s] of [["span", names[i]], ["b", v], ["small", ""]]) li.append(Object.assign(document.createElement(t), { textContent: s })); [sub, room.cast[i]?.wins ? `通算${room.cast[i].wins}勝` : ""].filter(Boolean).forEach((s, n) => li.lastChild.append(n ? "　" : "", Object.assign(document.createElement("i"), { textContent: s }))); return li; }));
}
$("again").onclick = () => { snd.wake(); send({ t: "start", game: now }); if (room.players.filter((p) => p.on).length < 2) send({ t: "lobby" }); };
$("back").onclick = () => send({ t: "lobby" });
$("save").onclick = () => { const q = GAMES.find((x) => x.id === end.game); card(q).toBlob((f) => share(f, `${q.name}.png`), "image/png"); };
// 結果を1枚の絵にする
function card(q) {
  const W = 1080, H = 1350, c = Object.assign(document.createElement("canvas"), { width: W, height: H }), g = c.getContext("2d"), map = q.id === "kage", fit = (s, x, y, max, px, col, al = "left") => { g.textAlign = al; g.fillStyle = col; do g.font = `${px--}px Zen,serif`; while (g.measureText(s).width > max); g.fillText(s, x, y); };
  g.save(); g.scale(3, 3); title(g, H / 3, 4, 0); g.restore(); g.fillStyle = "rgba(7,8,10,.62)"; g.fillRect(0, 0, W, H);
  fit(q.name, 72, 138, 500, 84, "#e6dfd0"); fit("三途", W - 72, 132, 300, 48, "#a39d90", "right");
  const S = SOUL[end.win]; if (map) { spirit(g, 250, 385, 300, S, 0); mods.kage.paint(g, 500, 200, 508); fit(end.names[end.win], 250, 625, 380, 72, S, "center"); fit("の勝ち", 250, 700, 380, 50, "#e6dfd0", "center"); }
  else if (mods[q.id].paint) { const s = end.rank.length > 3 ? 56 : 0; mods[q.id].paint(g, 230 + s / 2, 185, W - 460 - s, end); fit(`${end.names[end.win]}の勝ち`, W / 2, 745 - s * 0.6, 920, 96, S, "center"); }
  else { spirit(g, W / 2, 415, 440, S, 0); fit(`${end.names[end.win]}の勝ち`, W / 2, 750, 920, 104, S, "center"); }
  const many = end.rank.length > 3, step = many ? 136 : 146; end.rank.forEach(({ i, v, sub }, n) => { const y = (many ? 762 : 830) + n * step; g.fillStyle = "rgba(20,22,26,.94)"; g.beginPath(); g.roundRect(72, y, W - 144, step - 18, 30); g.fill(); spirit(g, 150, y + 66, 88, SOUL[i], 0); fit(end.names[i], 218, y + (sub ? 62 : 82), 470, 50, "#e6dfd0"); if (sub) fit(sub, 218, y + 104, 520, 30, "#a39d90"); fit(v, W - 112, y + 86, 260, 64, SOUL[i], "right"); });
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
document.addEventListener("visibilitychange", () => { if (!document.hidden && inGame()) navigator.wakeLock?.request("screen").then((l) => (lock = l), () => {}); });
if (/^(localhost|127\.)/.test(location.hostname)) { window.__mods = mods; }
mode(); show("home");
