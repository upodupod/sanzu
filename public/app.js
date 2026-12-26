import { title, grain, C } from "./art.js";
import * as snd from "./sound.js";
import { mukuro } from "./mukuro.js";
import { kokkuri } from "./kokkuri.js";
import { tsugihagi } from "./tsugihagi.js";

const $ = (id) => document.getElementById(id);
const store = (s, k, v) => { try { return v === undefined ? s.getItem(k) : s.setItem(k, v); } catch { return null; } };
const GAMES = [
  { id: "mukuro", el: "play", name: "むくろ", mood: "叫ぶ", desc: "3人で1体の骸を動かし、井戸を登る。見えるものは、3人ともちがう。" },
  { id: "kokkuri", el: "kk", name: "こっくりさん", mood: "黙る", desc: "3人の指で1枚の硬貨を動かし、答えを綴る。動かしたのは、だれ？" },
  { id: "tsugihagi", el: "tg", name: "ツギハギ", mood: "描く", desc: "3人が見た化け物を、頭・胴・足に分けて描く。縫い合わせると、動き出す。" },
];
const DROP = "M22 6Q42 34 22 52Q2 34 22 6";

let ws, code = null, room = { players: [], you: 0, phase: "lobby" }, tries = 0, pick = "mukuro", screen = "", lock;
const id = store(sessionStorage, "sanzu-id") || Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
store(sessionStorage, "sanzu-id", id);
const send = (o) => ws?.readyState === 1 && ws.send(JSON.stringify(o));
const io = { send, room: () => room }, mods = { mukuro: mukuro(io), kokkuri: kokkuri(io), tsugihagi: tsugihagi(io) };
let now = null; // 遊んでいるゲーム
const inGame = () => screen && screen !== "home" && screen !== "lobby";

function show(s) {
  if (screen === s) return; const from = screen; screen = s;
  for (const k of ["home", "lobby", "play", "kk", "tg"]) $(k).hidden = k !== s;
  const g = inGame(); $("bg").hidden = g; if (!g) { mods[now]?.stop(); now = null; if (from !== "home" && from !== "lobby") requestAnimationFrame(draw); }
  if (g) navigator.wakeLock?.request("screen").then((l) => (lock = l), () => {}); else { lock?.release?.(); lock = null; }
}

// 背景
const bg = $("bg"), g = bg.getContext("2d"); let drawn = 0;
function draw(now) {
  if (inGame()) return; requestAnimationFrame(draw);
  if (now - drawn < 30) return; drawn = now;
  const d = Math.min(2, devicePixelRatio || 1), wide = Math.max(1, innerWidth / 480), w = Math.round(innerWidth * d), h = Math.round(innerHeight * d);
  if (bg.width !== w || bg.height !== h) { bg.width = w; bg.height = h; }
  const s = w / 360 / wide, H = h / s; g.setTransform(s, 0, 0, s, (w - 360 * s) / 2, 0); title(g, H, now / 1000, screen === "home" ? 0.13 : 0);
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
    if (e.code === 4000) return home("この部屋は、もう3人そろっています");
    if (e.code === 4002) return home("いま遊んでいる最中です。終わったら入れます");
    if (e.code === 4001) return home("別の画面で開いたので、こちらは閉じました");
    if (!code) return;
    if (screen === "home" && ++tries > 3) return home("つながりませんでした。もう一度押してください");
    veil("つなぎ直しています", true); setTimeout(() => code && ws === s && connect(code), 900);
  };
}
setInterval(() => send({ t: "ping" }), 25000);
function home(msg) { code = null; const s = ws; ws = null; s?.close(); history.replaceState(null, "", location.pathname); show("home"); mode(); $("go").disabled = false; $("err").textContent = msg || ""; veil(""); }
function veil(s, noQuit) { $("wait").hidden = !s; $("waitText").textContent = s; $("quit").hidden = !!noQuit; }

function on(m) {
  if (m.t === "room") { room = m; render(); }
  else if (m.t === "begin") { const q = GAMES.find((x) => x.id === m.game); if (now !== m.game) mods[now]?.stop(); now = pick = m.game; show(q.el); mods[now].begin(m); }
  else if (m.t === "s") mods[now]?.snap(m);
  else if (m.t === "state") mods[now]?.state(m);
  else if (m.t === "over") mods[now]?.over(m);
}
function render() {
  const gone = room.players.filter((p) => !p.on).map((p) => p.name);
  veil(room.phase === "play" && room.game !== "tsugihagi" && gone.length ? `${gone.join("と")}を待っています` : "");
  if (room.phase !== "lobby") return;
  show("lobby"); $("roomCode").textContent = code;
  const n = room.players.length;
  $("seats").replaceChildren(...["L", "J", "R"].map((k, i) => {
    const li = document.createElement("li"), p = room.players[i]; li.style.setProperty("--c", C[k]); li.className = p ? "on" : "";
    li.innerHTML = `<svg viewBox="0 0 44 60" aria-hidden="true"><path d="${DROP}"/></svg>`; li.append(p ? p.name + (i === room.you && n > 1 ? "（自分）" : "") : "空席"); return li;
  }));
  $("games").replaceChildren(...GAMES.map((q) => {
    const b = document.createElement("button"); b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", q.id === pick);
    for (const [t, s] of [["b", q.name], ["em", q.mood], ["small", q.desc]]) b.append(Object.assign(document.createElement(t), { textContent: s }));
    b.onclick = () => { pick = q.id; render(); }; return b;
  }));
  $("start").textContent = n === 3 ? "はじめる" : n === 2 ? "2人ではじめる" : "ひとりで練習する";
}
$("start").onclick = () => { snd.wake(); send({ t: "start", game: pick }); };
$("quit").onclick = () => send({ t: "lobby" });
document.querySelectorAll("[data-act]").forEach((b) => (b.onclick = () => {
  snd.wake(); const a = b.dataset.act;
  if (a === "save") mods[now].image().then(({ canvas, name }) => canvas.toBlob((f) => share(f, name), "image/png")); else send({ t: a === "again" ? "start" : "lobby", game: now });
}));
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
if (/^(localhost|127\.)/.test(location.hostname)) { window.__mods = mods; window.__game = mods.mukuro; }
mode(); show("home");
