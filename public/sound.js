// 音。録音された楽器と効果音を混ぜて作った audio/ の中のファイルを鳴らす。
// 効果音と実況の声は4つのファイルにまとめてあり、場所は audio/table.js に書いてある。いつも使う分を先に読み、ゲームごとの分は遊ぶ時に読む
import { SFX, LOOP, BAND } from "./audio/table.js";
const store = (v) => { try { return v === undefined ? localStorage.getItem("sanzu-sound") : localStorage.setItem("sanzu-sound", v); } catch { return null; } };
export const MODES = ["音 入", "効果音だけ", "音 切"];
let ac, out, fxBus, songBus, level = Math.min(2, Number(store()) || 0), song = null, want = null, seen = {};
const get = (f) => fetch(`audio/${f}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))), decode = (b) => new Promise((ok, no) => ac.decodeAudioData(b, ok, no)), songs = new Map();
// 効果音の束。raw: 取ってきたまま、buf: 広げたもの。最初のひと押しに間に合うよう、取るのは先に済ませておく
const packs = { base: {} }, HOME = {}; for (const p in SFX) for (const k in SFX[p]) HOME[k] = p;
const fetchPack = (p) => { const q = (packs[p] ||= {}); if (level < 2 && !q.raw && !q.buf) q.raw = get("fx_" + p).catch(() => null); return q; }; fetchPack("base");
export function wake(from) {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; const a = (ac = new AC()); let ran = false; a.onstatechange = () => { if (a !== ac) return; if (a.state === "running") { ran = true; if (!live && !busy) back(); } else if (ran && live) back(); }; out = ac.createDynamicsCompressor(); out.threshold.value = -10; out.ratio.value = 5; out.attack.value = 0.002; out.release.value = 0.16; out.connect(ac.destination);
    fxBus = ac.createGain(); songBus = ac.createGain(); wall = ac.createBiquadFilter(); wall.type = "lowpass"; wall.Q.value = 0.5; wall.frequency.value = far ? 520 : 20000; fxBus.connect(out); songBus.connect(wall).connect(out); volume(); load(); if (want) music(want, { again: true, soft: far, from });
  }
  if (ac.state !== "running" && !document.hidden) go();
}
// 裏から戻った時の立て直し。iPhoneでは再開を断られたり、鳴っている扱いのまま時計が止まったりする
// 1. 時計が進むまで何度か再開を試す  2. だめなら止めてから再開  3. それでもだめなら次に触った時に作り直し、曲は続きから
// live: 音の時計が進んでいる、sick: 再開に失敗した、busy: 立て直しの途中
let live = true, sick = false, busy = false, turn = 0; const nap = (ms) => new Promise((ok) => setTimeout(ok, ms)), go = () => ac.resume().catch(() => {});
const moving = async (a) => { const t = a.currentTime; for (let i = 0; i < 10; i++) { await nap(50); if (a !== ac) return false; if (a.state === "running" && a.currentTime > t) return true; } return false; };
async function back() {
  if (!ac || document.hidden) return; const n = ++turn; live = false; busy = true; go();
  for (const ms of [200, 600, 1500, 0]) { const ok = await moving(ac); if (n !== turn) return; sick = !ok; if (ok || !ms) { live = ok; busy = false; return; } ac.suspend().catch(() => {}); await nap(ms); if (n !== turn) return; go(); }
}
function remake() {
  const old = ac, from = song ? song.from + Math.max(0, old.currentTime - song.t) * pace() : undefined; sick = false; ac = song = null;
  for (const p in packs) if (!packs[p].buf) packs[p] = {}; for (const [f, b] of songs) if (!b.done) songs.delete(f); // 途中だった読みこみは、古い方と一緒に終わる
  try { old.close().catch(() => {}); } catch {} wake(from); back();
}
const awake = () => { if (!ac) return; if (document.hidden) { turn++; live = busy = false; ac.suspend().catch(() => {}); } else if (!live) back(); };
document.addEventListener("visibilitychange", awake); addEventListener("pageshow", awake);
// 指が触れた瞬間では許可が下りない端末がある。離した時にも起こす
addEventListener("pointerdown", () => wake(), { passive: true }); for (const t of ["pointerup", "touchend", "click", "keydown"]) addEventListener(t, () => (sick ? remake() : wake()), { passive: true, capture: true });
const volume = () => { if (!ac) return; fxBus.gain.value = level < 2 ? 0.8 : 0; songBus.gain.value = level < 1 ? 0.3 : 0; };
// 端末によって、読んだ音の頭に短い無音が付く。先頭に入れた目印の位置から、ずれを測って直す
async function open(p) {
  if (level > 1) return; const q = fetchPack(p); if (!ac || q.buf || q.busy) return; q.busy = true; const b = await q.raw, a = b && (await decode(b).catch(() => null)); q.busy = false; q.raw = null; if (packs[p] !== q) return; if (!a) return void ((q.miss = (q.miss || 0) + 1) < 4 && setTimeout(() => packs[p] === q && open(p), 2000));
  const d = a.getChannelData(0); let k = 0; for (let i = 0, n = a.sampleRate * 0.16; i < n; i++) if (Math.abs(d[i]) > Math.abs(d[k])) k = i; q.shift = k / a.sampleRate - 0.05; q.buf = a;
}
const load = () => { for (const p in packs) open(p); };
// 遊ぶゲームの効果音を用意する。2つ以上も渡せる: pack("oni", "michi")、pack(["oni", "michi"])。渡していないゲームの分は手放す
export function pack(...ids) { ids = ids.flat(); for (const p in packs) if (p !== "base" && !ids.includes(p)) delete packs[p]; for (const p of ids) if (SFX[p]) open(p); }
export function mode(n) { if (n !== undefined) { level = n; store(n); volume(); if (ac) load(); if (n < 1 && want) { const k = want; want = null; music(k, { soft: far }); } else if (n > 0) hush(); } return level; }

// rate: 高さ、vol: 大きさ、gap: 同じ音を続けて鳴らさない間隔(ミリ秒)、at: 何秒後に鳴らすか
export function sfx(k, { rate = 1, vol = 1, gap = 0, at = 0 } = {}) {
  const L = SFX[HOME[k]]?.[k], P = packs[HOME[k]]; if (!L || !P?.buf || level > 1 || !live || ac.state !== "running") return; const now = performance.now(); if (now - (seen[k] || -1e9) < (gap || 20)) return; seen[k] = now;
  const n = L.length, i = n > 1 ? (nth[k] = ((nth[k] || 0) + 1 + Math.floor(Math.random() * (n - 1))) % n) : 0, q = L[i], s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + at; // 同じ音を2回続けない
  s.buffer = P.buf; s.playbackRate.value = rate * (n > 1 ? 0.98 + Math.random() * 0.04 : 1); g.gain.value = vol; s.connect(g).connect(fxBus); s.start(t, Math.max(0, q[0] + P.shift), q[1]); if (/^[vu]_/.test(k) || LOUD.has(k)) duck(t, Math.min(1.1, q[1] * 0.6));
}
const nth = {}, LOUD = new Set(["ko", "ult", "kiwami", "vs", "fanfare", "koi", "yaku3", "lvmax", "kiwa", "cut_in", "gate", "up", "lose"]);
function duck(t, d) { if (!song) return; const g = song.g.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0.4, t, 0.03); g.setTargetAtTime(1, t + d, 0.25); }
// 曲。すぐ隣で遊ぶ人のスマホと重なってもずれないよう、選ぶ画面などの曲は時計に合わせて途中から始める
// soft: 曲を止めずに、壁の向こうで鳴っているようにこもらせる。対局のあいだの選ぶ画面で使う
const CLOCK = new Set(["menu", "select"]), SAME = { cho: "goku" }; // SAME: 曲を借りる場所
export async function music(k, { soft = false, again = false, from: at0, miss = 0 } = {}) {
  muffle(soft); if (k === want && !again) return; want = k; if (!k) return hush(); if (!ac || level > 0) return; const f = SAME[k] || k; if (song?.f === f) return;
  const a0 = ac, b = await read(f); if (a0 !== ac) return; if (!b && want === k && miss < 3) return void setTimeout(() => want === k && !song && music(k, { soft: far, again: true, miss: miss + 1 }), 2000); if (!b || want !== k || level > 0 || song?.f === f) return; hush(); tail?.gain.setTargetAtTime(0, ac.currentTime, 0.2); tail = null;
  const p = songs.get(f); if (p) { songs.delete(f); songs.set(f, p); } for (const o of songs.keys()) if (o !== f && (songs.size > 2 || BAND[f] || BAND[o])) songs.delete(o); // 広げた曲は1つ25MBほど。いまの曲と1つ前だけ持つ。場面のある曲は倍ほどあるので1つだけ
  if (BAND[f]) return band(f, b);
  // 山場の重ねがある曲は、土台と重ねを同じ瞬間に鳴らし始めて、重ねの大きさだけを変える
  const g = ac.createGain(), t = ac.currentTime + 0.03, slow = CLOCK.has(k), [L, at2, L2] = LOOP[f], from = slow ? 0.05 + ((Date.now() / 1000) % L) : (at0 ?? 0.1), S = [];
  const lay = (at, len, to) => { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = at + 0.05; s.loopEnd = at + 0.05 + len; if (!slow) s.playbackRate.value = pace(); s.connect(to); s.start(t, at + 0.05 + ((from - 0.05) % len)); S.push(s); };
  g.gain.value = 0; g.gain.setTargetAtTime(1, t, slow ? 0.2 : 0.01); g.connect(songBus); lay(0, L, g); let up = null; if (at2) { up = ac.createGain(); up.gain.value = hot; up.connect(g); lay(at2, L2, up); } song = { S, g, up, f, t, from };
}
// 曲を読む。読み終えた分には done が付く
function read(f) { if (!songs.has(f)) { const p = get(f).then(decode).then((b) => ((p.done = true), b)).catch(() => { if (songs.get(f) === p) songs.delete(f); return null; }); songs.set(f, p); } return songs.get(f); }
let far = false, wall; function muffle(v) { if (v === far) return; far = v; if (wall) wall.frequency.setTargetAtTime(v ? 520 : 20000, ac.currentTime, v ? 0.12 : 0.25); }
// 山場。0で土台だけ、1で太鼓とギターと合唱が全部重なり、少しだけ速くなる
let hot = 0; const pace = () => 1 + hot * 0.02;
export function heat(v = 0) { v = Math.min(1, Math.max(0, v)); if (v === hot) return; hot = v; if (!song?.up) return; const t = ac.currentTime + 0.02; song.up.gain.setTargetAtTime(v, t, v ? 0.12 : 0.4); for (const s of song.S) s.playbackRate.setTargetAtTime(pace(), t, 0.25); }
function hush() { if (!song) return; const { S, g } = song, t = ac.currentTime; song = null; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.09); for (const s of S) s.stop(t + 0.6); }
// 場面のある曲。次の小節の頭で A(平場) B(サビ) C(激昂) をつなぎかえる。上がる時だけ、つなぎの太鼓を先に鳴らす
// 予定はすべて音の時計に書きこむ。画面が重くても、つなぎ目はずれない
let part = "A", over = 0, tail = null; const RANK = "ACB", RUN = [0, 3, 7, 10, 12, 15, 19, 22, 24];
function band(f, b) {
  const d = b.getChannelData(0), g = ac.createGain(), t = ac.currentTime + 0.04; let k = 0; for (let i = 0, n = b.sampleRate * 0.16; i < n; i++) if (Math.abs(d[i]) > Math.abs(d[k])) k = i;
  g.gain.value = 0.8; g.connect(songBus); song = { f, b, g, S: [], B: BAND[f], off: k / b.sampleRate - 0.05, t, from: 0 }; enter(B_(part), t);
}
const B_ = (k) => (song.B.at[k] ? k : "A");
function cut(k, when, { off = 0, vol = 1, rate = 1, loop = false, to = song.g } = {}) {
  const Q = song, [at, len] = Q.B.at[k], a = at + Q.off, s = ac.createBufferSource(), v = ac.createGain(); s.buffer = Q.b; s.playbackRate.value = rate; v.gain.value = vol; s.connect(v); v.connect(to);
  if (loop) { s.loop = true; s.loopStart = a; s.loopEnd = a + len; s.start(when, a); } else s.start(when, a + off, len - off);
  Q.S.push(s); s.onended = () => { const i = Q.S.indexOf(s); if (i >= 0) Q.S.splice(i, 1); }; return { s, v };
}
function enter(k, when) { const Q = song; Q.sec = k; Q.t0 = when; Q.over = over; Q.main = cut(k, when, { loop: true }); Q.lift = k === "B" && Q.B.at.H ? cut("H", when, { loop: true, vol: over }) : null; }
// 拍の上。d: 1小節をいくつに割るか
const beat = (d) => { const Q = song, u = Q.B.bar / d, t = ac.currentTime + 0.01; return t < Q.t0 ? t : Q.t0 + Math.ceil((t - Q.t0) / u) * u; };
// h: サビの時の重ねの大きさ
export function scene(k = "A", h = 0) {
  part = k; over = h; if (!song?.B) return; const Q = song, t = ac.currentTime, to = B_(k), { bar, at } = Q.B;
  if (to === Q.sec) { if (Q.lift && Q.over !== h) { Q.over = h; Q.lift.v.gain.setTargetAtTime(h, t, 0.15); } return; }
  const when = Q.t0 + Math.max(1, Math.ceil((t + 0.08 - Q.t0) / bar)) * bar, left = Math.min(bar, when - t - 0.02);
  if (RANK.indexOf(to) > RANK.indexOf(Q.sec) && left > bar * 0.15) { cut("F", when - left, { off: Math.max(0, at.F[1] - left) }); Q.main.v.gain.setTargetAtTime(0.5, when - left, 0.03); }
  for (const o of [Q.main, Q.lift]) if (o) { o.v.gain.setTargetAtTime(0, when, 0.05); o.s.stop(when + 0.5); } enter(to, when);
}
const plays = () => song?.B && live && ac.state === "running";
// 決めの一打。役の技や奥義に重ねる
export function stab(vol = 0.8) { if (plays()) cut("S", beat(song.B.n), { vol }); }
// 連の音。続けて取るほど高くなる。i: 何枚目か
export function chime(i) { if (!plays()) return; const vol = song.B.c, m = RUN[Math.min(RUN.length - 1, i)], hi = m >= 12; cut(hi ? "M" : "N", beat(song.B.n), { vol, rate: 2 ** ((m - (hi ? 12 : 0)) / 12) }); }
// 勝った時。次の拍で終わりの一打を鳴らして曲を閉じる
export function finale() {
  if (!plays()) return void music(null); const Q = song, when = beat(Q.B.n / 2), g = ac.createGain(); g.gain.value = 0.8; g.connect(songBus); const L = [...Q.S]; cut("E", when, { to: g }); want = null; song = null; tail = g;
  Q.g.gain.setTargetAtTime(0, when, 0.02); for (const s of L) s.stop(when + 0.3);
}
// 先に取っておくだけ。広げない
export const near = (f) => { if (level < 1) fetch(`audio/${f}.mp3`).catch(() => {}); };
export const ready = (...L) => { if (ac && level < 1) for (const f of L) if (songs.size < 3) read(SAME[f] || f); };

// ほかのゲームが使う名前
const say = (k, o) => () => sfx(k, o);
export const tick = say("tick"), item = say("item"), thud = say("thud"), pick = say("pick"), dash = say("dash"), horn = say("horn");
export const peek = () => ({ part: song?.sec, over, band: song?.B && song, ac, packs, song: song?.f, hot, want, level, far, live, sick });
