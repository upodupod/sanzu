import { cover, prime } from "./cover.js";
import { C, KIN, SOUL } from "./art.js";
import { scene, dress, blot, stroke, halftone, INK, RED } from "./punk.js";
import { eco, faceNode } from "./leaders.js";
import { poster } from "./arena.js";
import { GRADE, NEED, SKIN, again, book as tally, log, look, mark, rec, wins, won } from "./skin.js";
import * as snd from "./sound.js";
import { tama, SIZES, STAGES } from "./tama.js";
import { oni } from "./oni-play.js";
import { michi } from "./michi.js";
import { kumi } from "./kumi.js";
import { GROUND, thumb } from "./oni-stage.js";
import * as how from "./howto.js";
import { plate } from "./qr.js";
import { hit, onfeat, total } from "./feat.js";
import { face as fuda } from "./oni-cards.js";
import { BACK } from "./oni-back.js";
import * as fiend from "./tama-fiend.js";
import * as tday from "./tama-day.js";
import { round3, today } from "./day3.js";
import { give, purge, tend } from "./spare.js";
import { Thin } from "./thin.js";

const $ = (id) => document.getElementById(id);
const alone = (on) => { if (solo && !on) { solo = 0; mods.oni.stop(); } else solo = on; };
const store = (s, k, v) => { try { return v === undefined ? s.getItem(k) : s.setItem(k, v); } catch { return null; } };
const GAMES = [
  { id: "tama", el: "play", name: "魂撃ち", desc: "動き回って撃ち合う。1戦ごとに強くなる。", solo: "今日の魂撃ち" },
  { id: "oni", el: "oni", name: "鬼札", desc: "花札で命を削り合う。1局ごとにお守りで育つ。", max: 2, solo: "1人で6人抜き" },
  { id: "michi", el: "oni", name: "道連れ", desc: "2人で組んで花札で妖怪をたおす旅。1人でも行ける。", max: 2, co: 1, deep: 1, note: "協力 試作" },
  { id: "kumi", el: "oni", name: "道連れ 山札組", desc: "勝つたび札をもらい山札を組む旅。まだ一の層だけ。", max: 2, co: 1, note: "新しい試作" },
];

tend($("games")); const sign = (q) => [q.id, 176, q.co ? 84 : innerHeight < 500 ? 76 : 140]; // 看板の大きさ。横向きのスマホでは平たい
let ws, code = null, room = { players: [], cast: [], you: 0, seat: -1, phase: "lobby" }, tries = 0, pick = GAMES.find((q) => q.id === store(localStorage, "sanzu-pick"))?.id || "tama", screen = "", lock;
const id = store(sessionStorage, "sanzu-id") || Array.from(crypto.getRandomValues(new Uint8Array(12)), (b) => b.toString(16).padStart(2, "0")).join("");
store(sessionStorage, "sanzu-id", id);
const send = (o) => ws?.readyState === 1 && ws.send(JSON.stringify(o));
const io = { send, room: () => room, again: () => { const s = ws; if (code) { connect(code); s?.close(); } }, live: () => ws?.readyState === 1 && !room.paused, reborn: (wait = 90000) => { const t = Date.now(); if (t - (+store(sessionStorage, "sanzu-fall") || 0) < wait || navigator.onLine === false) return false; store(sessionStorage, "sanzu-fall", t); location.reload(); return true; } }, mods = { tama: tama(io), oni: oni(io), michi: michi(io), kumi: kumi(io) }, trip = (id) => id === "michi" || id === "kumi", kit = (id) => (trip(id) ? ["oni", "michi"] : id); // kit: 効果音の束
let now = null, solo = 0, fresh = false; // 遊んでいるゲーム。solo: 1人用で遊んでいる間の、部屋の人数。fresh: 新しい試合。つなぎ直しと違い、前の試合の絵を片づけてから始める
const inGame = () => screen && screen !== "home" && screen !== "lobby";

function show(s) {
  if (screen === s) return; const from = screen; screen = s; $("call").hidden = true; mods.oni.unbook();
  for (const k of ["home", "lobby", "play", "oni"]) $(k).hidden = k !== s;
  const g = inGame(); if (g) { purge(true); give(bg); laid = ""; } if (!g) snd.music("menu"); if (s === "lobby") snd.pack(kit(pick)); $("bg").hidden = g; if (!g) $("result").hidden = true; if (!g) { if (now) { mods[now].stop(); purge(true); } now = null; requestAnimationFrame(draw); }
  $("exit").hidden = !g; $("bye").hidden = true;
  bar(); if (g) navigator.wakeLock?.request("screen").then((l) => (lock = l), () => {}); else { lock?.release?.(); lock = null; }
}

// 背景
const bg = $("bg"), g = bg.getContext("2d"); let due = 0, touched = 0, laid = ""; dress(); addEventListener("pointerdown", () => (touched = performance.now()), true);
// 入口の絵は1秒に24回、しばらく触っていなければ12回。部屋の背景は大きさが変わった時だけ。電池を持たせる
const nextDraw = (ms) => { clearTimeout(due); due = setTimeout(() => requestAnimationFrame(draw), ms - 12); };
function draw(now) {
  if (inGame()) return; nextDraw(screen !== "home" ? 300 : eco.on || now - touched > 15000 ? 83 : 42);
  const d = Math.min(2, devicePixelRatio || 1), w = Math.round(innerWidth * d), h = Math.round(innerHeight * d), flat = innerHeight <= 520 && innerWidth >= 640, W = screen !== "home" ? innerWidth : flat ? innerWidth / 2 : Math.min(innerWidth, 460); // flat: 横向きのスマホ。左に絵、右に入力欄
  if (bg.width !== w || bg.height !== h) { bg.width = w; bg.height = h; } const k = [screen, w, h].join(); if (screen !== "home" && laid === k) return; laid = k;
  g.setTransform(d, 0, 0, d, 0, 0); g.save(); if (innerWidth > W) { g.fillStyle = INK; g.fillRect(0, 0, innerWidth, innerHeight); g.translate(flat ? 0 : (innerWidth - W) / 2, 0); g.beginPath(); g.rect(0, 0, W, innerHeight); g.clip(); } scene(g, W, innerHeight, now / 1000, screen === "home"); g.restore(); bg.classList.add("on");
}

// 向きを変えたら看板の大きさも変わる
let turn = 0; addEventListener("resize", () => { clearTimeout(turn); turn = setTimeout(() => screen === "lobby" && render(), 180); });
// 音の切り替え
const mute = (n) => { for (const b of document.querySelectorAll(".mute")) b.textContent = snd.MODES[snd.mode(n)]; }; mute();
for (const b of document.querySelectorAll(".mute")) b.onclick = () => { mute((snd.mode() + 1) % 3); snd.wake(); snd.item(); };
// 電池の持ちの切り替え
const cell = () => { for (const b of document.querySelectorAll(".cell")) b.textContent = "電池 " + (eco.on ? "長もち" : "ふつう"); }; cell();
for (const b of document.querySelectorAll(".cell")) b.onclick = () => { eco.set(!eco.on); cell(); snd.wake(); snd.item(); };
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

let thin = new Thin(); // 台の中身は前と違う所だけ届く。勝負ごと、つなぎ直しごとに新しくする
function connect(c) {
  code = c; const s = (ws = new WebSocket(`${location.protocol === "https:" ? "wss" : "ws"}://${location.host}/ws/${c}`));
  s.onopen = () => { tries = 0; send({ t: "hello", id, name: $("name").value, slim: 1 }); history.replaceState(history.state, "", `?r=${c}`); store(sessionStorage, "sanzu-in", c); $("go").disabled = false; };
  s.onmessage = (e) => { heard = performance.now(); if (ws !== s) return; const m = JSON.parse(e.data); if (m.t === "begin") thin = new Thin(); on(m.t === "s" && m.q ? thin.open(m) : m); };
  setTimeout(() => ws === s && s.readyState === 0 && s.close(), 8000);
  s.onclose = (e) => {
    if (ws !== s) return;
    if (e.code === 4000) return home("もう4人そろっています");
    if (e.code === 4002) return home("いま遊んでいる最中です。終わったら入れます");
    if (e.code === 4001) return home("別の画面で開きました");
    if (!code) return;
    if (screen === "home" && ++tries > 3) return home("つながりませんでした。もう一度押してください");
    if (!solo) veil("つなぎ直しています", true); setTimeout(() => code && ws === s && connect(code), 900);
  };
}
// 裏に回して戻ると、切れているのに切れた知らせが来ないことがある。呼んで返事がなければつなぎ直す
let heard = 0; const knock = (ms) => { const s = ws, t = performance.now(); if (code && s?.readyState > 1) return connect(code); /* 閉じかけのまま知らせが来ない時 */ if (!code || s?.readyState !== 1) return; send({ t: "ping" }); setTimeout(() => { if (ws !== s || !code || document.hidden || heard > t) return; if (!solo && screen !== "home") veil("つなぎ直しています", true); connect(code); s.close(); }, ms); };
setInterval(() => document.hidden || knock(6000), 25000); addEventListener("online", () => knock(2500));
function home(msg) { alone(0); code = null; store(sessionStorage, "sanzu-in", ""); const s = ws; ws = null; s?.close(); history.replaceState(null, "", location.pathname); show("home"); shutHow(true); mode(); $("go").disabled = false; $("err").textContent = msg || ""; veil(""); }
function veil(s, noQuit) { $("wait").hidden = !s; $("waitText").textContent = s; $("quit").hidden = !!noQuit; }

function on(m) {
  if (m.t === "room") { const was = room.paused; room = m; render(); if (was && !m.paused) mods[now]?.resume(); }
  else if (m.t === "teach") { fresh = true; if (solo) { alone(0); show("lobby"); } snd.ready("select"); snd.pack(kit(m.game)); $("result").hidden = true; const old = store(localStorage, `sanzu-how-${m.game}`); if (old) send({ t: "ok" }); teach(m.game, old ? "wait" : "go"); }
  else if (m.t === "begin") { alone(0); shutHow(); const q = GAMES.find((x) => x.id === m.game); if (now !== m.game) mods[now]?.stop(); now = pick = m.game; if (fresh) { fresh = false; purge(true); } snd.pack(kit(now)); $("result").hidden = $("bye").hidden = true; show(q.el); $("exit").hidden = false; mods[now].begin(m); }
  else if (m.t === "news") news(`${m.name}が抜けた`, m.cpu ? "続きはCPUが代わる" : "");
  else if (m.t === "oops") news("エラーが起きた", trip(m.back) ? "直前の地図からやり直し" : m.back ? "この局の頭からやり直し" : "部屋に戻った");
  else if (m.t === "s") mods[now]?.snap(m);
  else if (m.t === "over" && now) { $("exit").hidden = $("bye").hidden = true; const g = now, p = mods[g].over(m), fin = () => now === g && room.phase === "over" && result(m); p?.then ? p.then(fin) : fin(); } // 最後の一撃を見せ終わるまで待つゲームもある
}
let crowd = 0, low = false; // low: 「鬼」を選んだ直後。段を選ぶ所まで下へ送る
function render() {
  { const n = room.players.filter((p) => !p.cpu).length; if (n > crowd) $("call").hidden = true; crowd = n; } // 誰か来たら、呼ぶ札を閉じる
  const gone = room.cast.filter((p) => !p.on).map((p) => p.name);
  $("quit").textContent = trip(now) ? "待たずに1人で続ける" : "待たずに部屋へ戻る"; veil(room.paused && gone.length ? `${gone.join("と")}の接続が切れました\n戻るのを待っています` : "");
  if (solo) { const n = room.players.filter((p) => !p.cpu).length; if (n > solo) mods.oni.note(`${room.players.filter((p) => !p.cpu).at(-1).name}が部屋に来た`); solo = Math.max(1, n); return; }
  if (room.phase !== "teach" || room.seat < 0) shutHow();
  if (room.phase !== "lobby" && room.seat >= 0) return;
  if (inGame() && room.players.length < 2) snd.thud();
  show("lobby"); $("roomCode").textContent = code;
  const n = room.players.length, co = GAMES.find((q) => q.id === pick).co;
  $("seats").classList.toggle("pair", !!co); $("seats").replaceChildren(...["L", "J", "R", "V"].map((k, i) => {
    const li = document.createElement("li"), p = room.players[i]; li.style.setProperty("--c", C[k]); li.className = p ? (i === room.you && n > 1 ? "on me" : "on") : ""; if (co && !p && i > 1) li.hidden = true; const small = (t) => Object.assign(document.createElement("small"), { textContent: t });
    if (p && !p.cpu) li.append(p.name, ...(p.wins ? [small(`${p.wins}勝`)] : [])); else if (co && !p) li.append("空席"); else { const b = Object.assign(document.createElement("button"), { type: "button", textContent: p ? p.name : "CPUを" }); if (!p) b.append(document.createElement("wbr"), "入れる"); b.onclick = () => { snd.wake(); snd.tick(); send({ t: "cpu", on: !p, n: i }); }; if (p) b.append(small("外す")); li.append(b); } return li;
  }));
  const q = GAMES.find((q) => q.id === pick), people = room.players.filter((p) => !p.cpu).length;
  $("games").replaceChildren(...GAMES.map((q) => {
    const b = document.createElement("button"), add = (t, s) => b.append(Object.assign(document.createElement(t), { textContent: s })); b.type = "button"; b.setAttribute("role", "radio"); b.setAttribute("aria-checked", q.id === pick);
    b.className = "big" + (q.co ? " wide" : ""); b.append(cover(...sign(q))); add("b", q.name); if (q.max) add("i", q.note || `${q.max}人用`); b.onclick = () => { if (pick !== q.id) { snd.wake(); snd.pick(); snd.pack(kit(q.id)); } pick = q.id; store(localStorage, "sanzu-pick", pick); render(); }; return b;
  }), pile("p", GAMES.map((g) => [g.desc]), GAMES.indexOf(q))); const goal = room.goals[pick]; $("goal").hidden = !goal; $("len").hidden = $("ground").hidden = $("books").hidden = pick !== "oni"; $("stage").hidden = $("size").hidden = pick !== "tama"; $("team").hidden = pick !== "tama"; $("rise").hidden = pick !== "tama" || n !== 4 || !room.duo; $("deep").hidden = !q.deep; if (q.deep) deeper(); $("wit").hidden = q.co || people === n; $("goalN").textContent = `${goal}${q.unit || "点"}`; const kept = q.co && /lobby|over/.test(room.phase) && mods[pick].saved(people, room.day); $("solo").hidden = !(kept || (q.solo && people < 2)); const tag = kept ? kept.t : q.solo && mods[pick].hint(); $("solo").replaceChildren(kept ? "続きから" : q.solo || "", ...(tag ? [Object.assign(document.createElement("small"), { textContent: tag })] : [])); $("less").disabled = goal <= 1; $("more").disabled = goal >= (q.top || 20);
  seg("stage", [["rand", "ランダム"], ...Object.entries(STAGES).map(([k, s]) => [k, s.name])], room.stage); seg("size", SIZES.map((s, k) => [k, s.name]), room.size); seg("wit", [[0, "弱い"], [1, "ふつう"], [2, "強い"], ...(pick === "tama" ? [[3, "鬼"]] : [])], pick === "tama" ? room.wit : Math.min(2, room.wit), "wit", (v) => { if (v === 3) low = true; return v === 3 ? { devil: fiend.next() } : {}; });
  { const F = $("fiend"), n = room.devil, [a, b, c, d] = F.children; F.hidden = $("wit").hidden || pick !== "tama" || room.wit !== 3; if (!F.hidden && low) { low = false; setTimeout(() => $("lobby").scrollTo({ top: 1e5, behavior: "smooth" }), 60); } b.textContent = `鬼${n}`; a.disabled = n <= 1; c.disabled = n >= fiend.next(); d.replaceChildren(...pile("div", Array.from({ length: fiend.TOP }, (_, k) => [...fiend.tell(k + 1), ...(k + 1 === fiend.next() && k + 1 < fiend.TOP ? [`勝てば鬼${k + 2}が開く`] : [])]), n - 1).children); } seg("len", [[0, "短い"], [1, "ふつう"], [2, "長い"]], room.len);
  seg("ground", [["rand", "ランダム"], ...Object.entries(GROUND)], room.ground); [...$("ground").children].forEach((b, i) => { const id = Object.keys(GROUND)[i - 1], c = document.createElement("canvas"); c.width = 116; c.height = 100; const g = c.getContext("2d"); if (id) g.drawImage(thumb(id, 58, 50), 0, 0); else Object.keys(GROUND).forEach((k, n) => g.drawImage(thumb(k, 58, 50), 46, 0, 24, 100, n * 23.2, 0, 24, 100)); b.prepend(c); });
  // 2対2: 空席はCPUで埋まる。組分けは「戦う」のあと、毎試合
  seg("team", [[0, "個人戦"], [1, "2対2"]], room.duo ? 1 : 0, "duo"); seg("rise", [[1, "あり"], [0, "なし"]], room.rise);
  // 途中で抜けた人とあとから来た人。いまの試合が終わるまで部屋で待つ
  const busy = room.phase !== "lobby" && room.phase !== "over"; $("lobby").classList.toggle("busy", busy);
  const over = q.max && people > q.max; $("start").disabled = busy || over; $("start").textContent = busy ? "試合が終わるのを待つ" : q.co && !over ? (people < 2 ? "1人で行く" : "2人で行く") : over ? `${q.max}人まで遊べます` : lone() ? "CPUと戦う" : "戦う";
}
// 入れかわる文をぜんぶ重ねて置く。いちばん長い文の高さのまま、下の並びが動かない
function pile(tag, L, on) { const e = document.createElement(tag); e.className = "pile"; e.append(...L.map((T, k) => { const s = document.createElement("span"); if (k === on) s.className = "on"; s.append(...(T.length < 2 ? T : T.map((t) => Object.assign(document.createElement("i"), { textContent: t, className: t[0] === "勝" ? "go" : "" })))); return s; })); return e; }
// 道連れの深さ。部屋を作った人のスマホが前の深さを覚えていれば、部屋に入った時に戻す
let sunk = ""; const deeper = () => { const host = room.you === 0, set = (o) => { snd.wake(); snd.tick(); send({ t: "set", ...o }); }, last = mods.michi.deep.record().last; if (host && sunk !== code) { sunk = code; if (last && !room.deep) return void send({ t: "set", deep: last }); } mods.michi.deep.lobby($("deep"), room.deep || 0, host, set, room.day, (day) => mods.michi.saved(room.players.filter((p) => !p.cpu).length, day)); };
const lone = () => room.players.length < 2 && !GAMES.find((q) => q.id === pick).co; // 1人きり。押したら相手のCPUを1人入れて始める
for (const b of $("fiend").querySelectorAll("button")) b.onclick = () => { snd.wake(); snd.tick(); send({ t: "set", devil: room.devil + +b.dataset.d }); };
function seg(key, L, now, to = key, more = () => ({})) { $(key).replaceChildren(...L.map(([v, s]) => { const b = Object.assign(document.createElement("button"), { type: "button", textContent: s }); b.setAttribute("role", "radio"); b.setAttribute("aria-checked", v === now); b.onclick = () => { snd.wake(); snd.tick(); if (v !== now) send({ t: "set", [to]: v, ...more(v) }); }; return b; })); }
for (const [k, d] of [["less", -1], ["more", 1]]) $(k).onclick = () => { snd.wake(); snd.tick(); send({ t: "set", d, game: pick }); };
$("start").onclick = () => { snd.wake(); snd.sfx("lock"); if (lone()) send({ t: "cpu", on: true, n: room.players.length }); send({ t: "start", game: pick }); };
// 1人用。友達が部屋に来たら画面の上で知らせる
$("solo").onclick = () => { snd.wake(); snd.sfx("lock"); if (pick === "tama") return void send({ t: "start", game: pick, day: today() }); if (trip(pick)) return void send({ t: "start", game: pick, load: mods[pick].saved(room.players.filter((p) => !p.cpu).length, room.day)?.load(room.you) }); snd.pack("oni"); alone(1); show("oni"); mods.oni.solo(() => { alone(0); render(); }); };
$("books").querySelector("small").textContent = `全${mods.oni.kinds}種`; $("feat").onclick = () => { snd.wake(); mods.oni.book("feats"); }; for (const b of $("books").children) b.onclick = () => { snd.wake(); mods.oni.book(b.dataset.k); };
// 途中退出。どの画面でも左上の「退出」から。続きがどうなるかを1行で見せて、押し間違いは「続ける」で戻る
$("exit").onclick = () => {
  const foe = room.cast.filter((p, i) => i !== room.seat && !p.cpu), n = room.cast.length;
  $("bye").querySelector("p").textContent = solo ? mods.oni.saved() : mods[now]?.bye ? mods[now].bye() : !foe.length ? "この試合はここで終わり" : n > 2 ? "続きはCPUが代わる" : room.phase === "teach" || mods[now]?.early?.() ? "まだ勝ち負けは付かない" : `${foe[0].name}の勝ちになる`;
  $("toHome").textContent = solo ? "表紙に戻る" : "部屋を出る"; $("bye").hidden = false; snd.wake(); snd.tick();
};
$("stay").onclick = () => { $("bye").hidden = true; snd.tick(); };
// 戻るボタン、画面の端からのスワイプ、Esc。試合中のページは離れない。一覧は閉じ、表紙は部屋へ、対局中は「途中でやめる?」。もう一度で続きへ
const held = inGame, back = () => { if ($("oni").hasAttribute("data-cover")) mods.oni.fold() || $("toRoom").click(); else if (!$("exit").hidden) ($("bye").hidden ? $("exit") : $("stay")).click(); };
function bar() { if (held() && !history.state?.stay) history.pushState({ stay: 1 }, ""); }
addEventListener("popstate", () => { if (held()) { bar(); back(); } }); addEventListener("keydown", (e) => e.key === "Escape" && held() && back());
$("toRoom").onclick = () => { $("bye").hidden = true; snd.item(); if (solo) { alone(0); render(); } else if (ws?.readyState === 1) send({ t: "exit" }); else home(); };
$("toHome").onclick = () => { $("bye").hidden = true; snd.item(); if (solo) mods.oni.front(); else { send({ t: "exit" }); home(); } };
let told; function news(s, t) { const d = $("news"); clearTimeout(told); d.replaceChildren(s, ...(t ? [Object.assign(document.createElement("small"), { textContent: t })] : [])); d.hidden = true; void d.offsetWidth; d.hidden = false; told = setTimeout(() => (d.hidden = true), 3200); }
// 遊び方。mode は go:読んだら始める wait:ほかの人を待つ look:見るだけ
let looking = "";
function teach(id, mode) { looking = mode; if (mode !== "look") $("exit").hidden = false; const q = GAMES.find((x) => x.id === id); $("howName").textContent = q.name; how.open(id, $("how"), room.goals?.[id]); $("howOk").disabled = mode === "wait"; $("howOk").textContent = mode === "wait" ? "ほかの人を待っています" : mode === "go" ? "わかった" : "とじる"; $("howOk").onclick = () => { snd.wake(); snd.item(); if (mode === "look") return shutHow(true); store(localStorage, `sanzu-how-${id}`, "1"); teach(id, "wait"); send({ t: "ok" }); }; }
function shutHow(all) { if (looking === "look" && !all) return; looking = ""; how.close(); $("how").hidden = true; if (!inGame()) $("exit").hidden = $("bye").hidden = true; }
$("howTo").onclick = () => teach(pick, "look");
$("quit").onclick = () => send({ t: trip(now) ? "alone" : "lobby" });
let end = null;
// 勝って新しい色が使えるようになったら、結果の上で見せる
function gain(k) { const d = $("gain"); d.hidden = !k; if (!k) return; d.replaceChildren(...Object.keys(SKIN).map((id) => faceNode(look(id, k), 52, 48, 0.72, SKIN[id][k].col)), Object.assign(document.createElement("b"), { textContent: "色違い 解放!" }), Object.assign(document.createElement("small"), { textContent: NEED[k + 1] ? `つぎまで あと${NEED[k + 1] - wins()}勝` : "全部そろった" })); snd.sfx("gold", { at: 1.1 }); }
// 使ったリーダーの段位。棒がのび、上がったら昇格の印
// 実績の知らせ。どの画面でも上から出る。遊びは止めない
const crier = []; let telling = 0;
const herald = () => { const q = crier.shift(); if (!q) return void (telling = 0); telling = 1; const d = Object.assign(document.createElement("div"), { className: "feat" }), t = Object.assign(document.createElement("div"), { innerHTML: `<small>実績</small><b>${q.n}</b>${q.b ? `<em>札の裏「${BACK[q.b].n}」</em>` : ""}` }); if (q.b) d.append(fuda(-1, 96, q.b)); d.append(t); document.body.append(d); snd.sfx("gold", { vol: 0.6 }); setTimeout(() => { d.classList.add("off"); setTimeout(() => { d.remove(); herald(); }, 220); }, q.b ? 2600 : 1900); };
onfeat((q) => { crier.push(q); if (!telling) { telling = 1; setTimeout(herald, 500); } });
function deed(L) {
  const d = $("deed"); d.hidden = !L; if (!L) return; const [a, b] = L, up = b.g > a.g, lo = GRADE[b.g][1], hi = GRADE[b.g + 1]?.[1], k = hi ? (b.x - lo) / (hi - lo) : 1, el = (t, s, c = "") => Object.assign(document.createElement(t), { textContent: s, className: c }); d.className = up ? "up" : "";
  const u = el("u", ""); u.style.setProperty("--a", up || !hi ? 0 : (a.x - lo) / (hi - lo)); u.style.setProperty("--w", k); d.replaceChildren(el("b", GRADE[b.g][0]), u, el("small", hi ? `${GRADE[b.g + 1][0]}まで あと${Math.ceil((hi - b.x) / 3)}勝` : `${b.n}戦${b.w}勝`), ...(up ? [el("em", "昇格!")] : b.s > 1 ? [el("em", `${b.s}連勝`)] : [])); if (up) snd.sfx("gold", { at: 1.2 });
}
function result(m) {
  const names = room.cast.map((p) => p.name), you = room.seat; end = { ...m, names }; const mod = mods[now], who = (i) => mod.who?.(m, i) || KIN[i], hue = (i) => (end.hue[i] = mod.hue?.(m, i, you) || SOUL[i]), mine = m.win === you || (!!m.team && m.team[m.win] === m.team[you]), pals = m.team && m.rank.filter((q) => m.team[q.i] === m.team[m.win]).map((q) => names[q.i]); end.hue = []; end.who = pals ? pals.join("と") : names[m.win]; $("result").hidden = false; $("result").style.setProperty("--c", hue(m.win));
  $("won").textContent = m.team ? `${mine ? "勝利" : "敗北"} ${m.sum[you]}対${m.sum[m.team.findIndex((t) => t !== m.team[you])]}` : mine ? "勝利" : `${names[m.win]}の勝ち`; setTimeout(() => snd.sfx(mine ? "v_win" : "v_lose"), 500);
  const st = m.stats || [], top = st.map(([, L]) => Math.max(...L)); $("places").replaceChildren(...m.rank.map(({ i, v, sub, title }) => { const li = document.createElement("li"); li.style.setProperty("--c", hue(i)); if (i === you) li.className = "me"; { const id = who(i); li.classList.add("led"); const f = faceNode(id, 58, 54, 0.62); f.className = "face"; li.append(f); } for (const [t, s] of [["span", names[i]], ["b", v], ["small", ""]]) li.append(Object.assign(document.createElement(t), { textContent: s })); if (title) li.children[1].replaceChildren(Object.assign(document.createElement("s"), { textContent: names[i] }), Object.assign(document.createElement("em"), { textContent: title })); [sub, names.length < 3 && room.cast[i]?.wins ? `通算${room.cast[i].wins}勝` : "", ...(names.length > 2 ? st.map(([k, L], n) => [`${k.replace("与えた", "").replace("最大の", "")}${L[i]}`, L[i] && L[i] === top[n]]) : [])].filter(Boolean).forEach((s, n) => { const [w, best] = [s].flat(); li.lastChild.append(n ? "　" : "", Object.assign(document.createElement("i"), { textContent: w, className: best ? "best" : "" })); }); return li; }));
  const old = again(m.tag); deed(mod.who ? (old ? [rec(who(you)), rec(who(you))] : log(who(you), mine)) : null); gain(mine ? won(m.tag) : (mark(m.tag), 0));
  todays(now === "tama" && m.day, m, mine, old);
  if (!old) hit(total(tally()), mine && now === "tama" && m.team && "tag");
  // CPUの「鬼」に勝った。相手が全員CPUの時だけ数える
  if (!old && mine && now === "tama" && !m.day && room.wit === 3 && room.cast.every((p, i) => p.cpu || i === you || (m.team && m.team[i] === m.team[you]))) { const n = room.devil; hit("o1", n > 3 && "o4", n >= fiend.TOP && "o8"); if (fiend.beat(n) && n < fiend.TOP) { send({ t: "set", devil: n + 1 }); setTimeout(() => news(`鬼${n + 1}が開いた`, fiend.tell(n + 1).at(-1)), 1600); } }
  // 2人の戦績は、左右の棒でくらべる。左が自分
  $("vs").hidden = names.length !== 2 || !st.length; if (!$("vs").hidden) $("vs").replaceChildren(Object.assign(document.createElement("h4"), { innerHTML: "<span>自分</span><span>相手</span>" }), ...st.map(([k, L]) => { const o = [you, 1 - you], max = Math.max(1, ...L), row = document.createElement("div"); row.append(...o.map((i, n) => { const q = document.createElement("div"); q.className = L[i] >= L[1 - i] && L[i] ? "best" : ""; q.style.setProperty("--c", SOUL[i]); q.style.setProperty("--w", L[i] / max); q.append(Object.assign(document.createElement("b"), { textContent: L[i] }), document.createElement("u")); return q; })); row.insertBefore(Object.assign(document.createElement("p"), { textContent: k }), row.lastChild); return row; }));
}
// 今日の魂撃ちの結果。その日の最高なら印
function todays(day, m, won, old) { const d = $("daily"); d.hidden = !day; if (!day) return; const el = (t, s) => Object.assign(document.createElement(t), { textContent: s }), sc = m.pt || 0, top = !old && tday.note({ d: day, won, n: m.n, sc }), r = tday.record(day); if (!old && won) hit("th", ...round3(day)); d.replaceChildren(el("b", "今日の魂撃ち"), el("span", tday.best(won ? { won, n: m.n } : { sc })), ...(top ? [el("em", "今日の最高")] : r.won || r.sc > 0 ? [el("small", `最高 ${tday.best(r)}`)] : [])); }
$("again").onclick = () => { snd.wake(); snd.sfx("lock"); if (end?.day && now === "tama") return void send(room.players.length < 2 || room.players.filter((p) => !p.cpu && p.on).length < 2 ? { t: "start", game: now, day: today() } : { t: "lobby" }); send({ t: "start", game: now }); if (room.players.filter((p) => p.on).length < 2) send({ t: "lobby" }); };
$("back").onclick = () => send({ t: "lobby" });
$("save").onclick = () => { const q = GAMES.find((x) => x.id === end.game); card(q).toBlob((f) => share(f, `${q.name}.png`), "image/png"); };
// 結果を1枚の絵にする
function card(q) {
  const W = 1080, H = 1350, c = Object.assign(document.createElement("canvas"), { width: W, height: H }), g = c.getContext("2d"), S = end.hue[end.win], mod = mods[q.id], fit = (s, x, y, max, px, col, al = "left", rim) => { g.textAlign = al; do g.font = `${px--}px Fude,Goth,sans-serif`; while (g.measureText(s).width > max); if (rim) { g.lineWidth = px * 0.2; g.lineJoin = "round"; g.strokeStyle = rim; g.strokeText(s, x, y); } g.fillStyle = col; g.fillText(s, x, y); };
  g.fillStyle = RED; g.fillRect(0, 0, W, H); g.save(); g.translate(0, 860); g.scale(1, -1); g.drawImage(halftone("#a10018", 13), 0, 0, W, 860); g.restore(); g.drawImage(blot(INK, 4), 40, -110, 1000, 1000); g.drawImage(stroke(INK, 5), -120, 690, 1320, 330);
  if (mod.paint) mod.paint(g, 0, 0, W, end); else poster(g, 0, 0, W, KIN[end.win]);
  g.save(); g.translate(0, 800); g.rotate(-0.04); fit(end.who, W / 2, 60, 940, 130, "#fff", "center", INK); g.restore(); fit("勝者", 72, 716, 200, 60, "#ffd21f", "left", INK);
  fit(q.name, 60, 120, 560, 92, "#fff", "left", INK); fit("三途", W - 60, 112, 300, 60, "#fff", "right", INK);
  g.fillStyle = INK; g.fillRect(0, 930, W, H - 930); const step = Math.min(150, 390 / end.rank.length); end.rank.forEach(({ i, v, sub, title }, n) => { const y = 950 + n * step, h = step - 14; sub = sub || ""; n = n && !(n === 1 && end.team); g.fillStyle = n ? "#2a191e" : "#fff"; g.beginPath(); g.moveTo(70, y); g.lineTo(W - 50, y + 5); g.lineTo(W - 72, y + h); g.lineTo(52, y + h - 4); g.fill(); g.fillStyle = end.hue[i]; g.fillRect(52, y, 20, h); const k = n ? "#fff" : INK; fit(end.names[i], 110, y + h * (sub && h > 80 ? 0.5 : 0.68), 560, h * 0.42, k); if (title) { const px = h * 0.27; g.font = `${h * 0.42}px Fude,Goth,sans-serif`; const x = 110 + Math.min(560, g.measureText(end.names[i]).width) + 24; g.font = `${px}px Fude,Goth,sans-serif`; const tw = g.measureText(title).width, ty = y + h * (sub && h > 80 ? 0.17 : 0.33); g.fillStyle = "#ffd21f"; g.beginPath(); g.moveTo(x + 12, ty); g.lineTo(x + tw + 44, ty); g.lineTo(x + tw + 32, ty + px * 1.36); g.lineTo(x, ty + px * 1.36); g.fill(); fit(title, x + 22, ty + px * 1.02, tw + 9, px, INK); } if (sub && h > 80) fit(sub, 110, y + h * 0.83, 600, h * 0.23, k); fit(v, W - 110, y + h * 0.7, 280, h * 0.52, n ? end.hue[i] : RED, "right"); });
  return c;
}
async function share(blob, name) {
  const file = new File([blob], name, { type: "image/png" });
  if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file] }); return; } catch (e) { if (e.name === "AbortError") return; } }
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: name }); a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
$("leave").onclick = () => home();
// 友達を呼ぶ。隣にいる人にはQRコード、離れている人にはリンク
const here = () => `${location.origin}/?r=${code}`, uncall = () => ($("call").hidden = true);
$("invite").onclick = () => { const c = $("qr"), q = plate(here(), 8); c.hidden = !q; if (q) { c.width = q.width; c.height = q.height; c.getContext("2d").drawImage(q, 0, 0); } $("qrCode").textContent = code; $("link").textContent = "リンクを送る"; $("call").hidden = false; snd.wake(); snd.item(); };
$("shut").onclick = () => { uncall(); snd.tick(); }; $("call").onclick = (e) => { if (e.target === $("call")) uncall(); };
$("link").onclick = async () => {
  const url = here(), b = $("link"); snd.tick();
  if (navigator.share) { try { await navigator.share({ title: "三途", text: `あいことば ${code}`, url }); return uncall(); } catch (e) { if (e.name === "AbortError") return; } }
  try { await navigator.clipboard.writeText(url); b.textContent = "リンクをコピーしました"; } catch { b.textContent = url; }
};
// 両手の親指で遊ぶので、指2本で画面を拡大させない。iPhoneは viewport の拡大禁止を無視するため、触った時点で止める
// もう拡大している時だけは止めない。つまんで元に戻せるように
const eye = window.visualViewport, big = () => eye?.scale > 1.01, hold = { passive: false }, nope = (e) => { if (e.cancelable) e.preventDefault(); }, field = (e, s = "#play") => e.target.closest?.(s) && !e.target.closest("#pick,#tray");
for (const t of ["gesturestart", "gesturechange", "dblclick"]) document.addEventListener(t, (e) => { if (!big()) nope(e); }, hold);
document.addEventListener("touchstart", (e) => { if (e.touches.length > 1 && !big() && field(e, "#play,#oni")) nope(e); }, hold);
document.addEventListener("touchmove", (e) => { if (e.touches.length > 1 ? !big() : field(e)) nope(e); }, hold);
eye?.addEventListener("resize", () => document.documentElement.classList.toggle("big", big()));
$("play").addEventListener("contextmenu", (e) => e.preventDefault()); // 長押しで端末のメニューを出さない
document.addEventListener("visibilitychange", () => { if (!document.hidden) knock(2500); if (!document.hidden && inGame()) navigator.wakeLock?.request("screen").then((l) => (lock = l), () => {}); });
if (/^(localhost|127\.)/.test(location.hostname)) { window.__mods = mods; window.__on = on; window.__room = () => { room = { ...room, seat: 0, cast: [{ name: "あかり" }, { name: "亡者・壱" }, { name: "さくらこ" }, { name: "ゆうと" }] }; screen = "play"; }; }
mode(); show("home"); prime(GAMES.map(sign)); if ($("enter").dataset.wait) $("enter").requestSubmit(); // 読みこみが終わる前に押した人
if (joining && store(sessionStorage, "sanzu-in") === link) connect(link); // 途中で読みこみ直した人は、そのまま元の部屋へ
