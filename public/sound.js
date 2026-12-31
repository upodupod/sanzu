// 音。録音された楽器と効果音を混ぜて作った audio/ の中のファイルを鳴らす。
// 効果音と実況の声は1つのファイルにまとめてあり、場所は audio/table.js に書いてある
import { SFX, LOOP } from "./audio/table.js";
const store = (v) => { try { return v === undefined ? localStorage.getItem("sanzu-sound") : localStorage.setItem("sanzu-sound", v); } catch { return null; } };
export const MODES = ["音 入", "効果音だけ", "音 切"];
let ac, out, fxBus, songBus, sheet, shift = 0, level = Math.min(2, Number(store()) || 0), song = null, want = null, raw, seen = {};
const get = (f) => fetch(`audio/${f}.mp3`).then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(r.status))), decode = (b) => new Promise((ok, no) => ac.decodeAudioData(b, ok, no)), songs = new Map();
if (level < 2) raw = get("sfx").catch(() => null); // 最初のひと押しに間に合うよう、先に取っておく
export function wake() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ac = new AC(); out = ac.createDynamicsCompressor(); out.threshold.value = -10; out.ratio.value = 5; out.attack.value = 0.002; out.release.value = 0.16; out.connect(ac.destination);
    fxBus = ac.createGain(); songBus = ac.createGain(); fxBus.connect(out); songBus.connect(out); volume(); load(); if (want) music(want, true);
  }
  if (ac.state !== "running" && !document.hidden) ac.resume();
}
const volume = () => { if (!ac) return; fxBus.gain.value = level < 2 ? 0.8 : 0; songBus.gain.value = level < 1 ? 0.3 : 0; };
// 端末によって、読んだ音の頭に短い無音が付く。先頭に入れた目印の位置から、ずれを測って直す
async function load() { if (sheet || level > 1) return; const b = await (raw || get("sfx").catch(() => null)); raw = null; if (!b || sheet) return; const q = await decode(b), d = q.getChannelData(0); let k = 0; for (let i = 0, n = q.sampleRate * 0.16; i < n; i++) if (Math.abs(d[i]) > Math.abs(d[k])) k = i; shift = k / q.sampleRate - 0.05; sheet = q; }
export function mode(n) { if (n !== undefined) { level = n; store(n); volume(); if (ac) load(); if (n < 1 && want) { const k = want; want = null; music(k); } else if (n > 0) hush(); } return level; }

// rate: 高さ、vol: 大きさ、gap: 同じ音を続けて鳴らさない間隔(ミリ秒)、at: 何秒後に鳴らすか
export function sfx(k, { rate = 1, vol = 1, gap = 0, at = 0 } = {}) {
  const q = SFX[k]; if (!q || !sheet || level > 1 || ac.state !== "running") return; const now = performance.now(); if (now - (seen[k] || -1e9) < (gap || 20)) return; seen[k] = now;
  const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + at; s.buffer = sheet; s.playbackRate.value = rate; g.gain.value = vol; s.connect(g).connect(fxBus); s.start(t, Math.max(0, q[0] + shift), q[1]); if (k.startsWith("v_") || LOUD.has(k)) duck(t, Math.min(1.1, q[1] * 0.6));
}
const LOUD = new Set(["ko", "ult", "kiwami", "vs", "fanfare", "koi", "yaku3", "lvmax", "kiwa"]);
function duck(t, d) { if (!song) return; const g = song.g.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0.4, t, 0.03); g.setTargetAtTime(1, t + d, 0.25); }
// 曲。すぐ隣で遊ぶ人のスマホと重なってもずれないよう、選ぶ画面などの曲は時計に合わせて途中から始める
const CLOCK = new Set(["menu", "select", "grow"]), FILE = { grow: "menu" };
export async function music(k, again) {
  if (k === want && !again) return; want = k; if (!k) return hush(); if (!ac || level > 0) return; const f = FILE[k] || k; if (song?.f === f) return;
  if (!songs.has(f)) songs.set(f, get(f).then(decode).catch(() => { songs.delete(f); return null; })); const b = await songs.get(f); if (!b || want !== k || level > 0 || song?.f === f) return; hush();
  for (const o of songs.keys()) if (songs.size > 3 && o !== f) songs.delete(o); // 広げた曲は大きいので、持つのは3つまで
  // 山場の重ねがある曲は、土台と重ねを同じ瞬間に鳴らし始めて、重ねの大きさだけを変える
  const g = ac.createGain(), t = ac.currentTime + 0.03, slow = CLOCK.has(k), [L, at2, L2] = LOOP[f], from = slow ? 0.05 + ((Date.now() / 1000) % L) : 0.1, S = [];
  const lay = (at, len, to) => { const s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = at + 0.05; s.loopEnd = at + 0.05 + len; if (!slow) s.playbackRate.value = pace(); s.connect(to); s.start(t, at + 0.05 + ((from - 0.05) % len)); S.push(s); };
  g.gain.value = 0; g.gain.setTargetAtTime(1, t, slow ? 0.2 : 0.01); g.connect(songBus); lay(0, L, g); let up = null; if (at2) { up = ac.createGain(); up.gain.value = hot; up.connect(g); lay(at2, L2, up); } song = { S, g, up, f };
}
// 山場。0で土台だけ、1で太鼓とギターと合唱が全部重なり、少しだけ速くなる
let hot = 0; const pace = () => 1 + hot * 0.02;
export function heat(v = 0) { v = Math.min(1, Math.max(0, v)); if (v === hot) return; hot = v; if (!song?.up) return; const t = ac.currentTime + 0.02; song.up.gain.setTargetAtTime(v, t, v ? 0.12 : 0.4); for (const s of song.S) s.playbackRate.setTargetAtTime(pace(), t, 0.25); }
function hush() { if (!song) return; const { S, g } = song, t = ac.currentTime; song = null; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.09); for (const s of S) s.stop(t + 0.6); }
export const ready = (...L) => { if (ac && level < 1) for (const k of L) { const f = FILE[k] || k; if (!songs.has(f) && songs.size < 3) songs.set(f, get(f).then(decode).catch(() => { songs.delete(f); return null; })); } };
document.addEventListener("visibilitychange", () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });

// ほかのゲームが使う名前
const say = (k, o) => () => sfx(k, o);
export const tick = say("tick"), item = say("item"), thud = say("thud"), card = say("card"), dash = say("dash"), horn = say("horn");
export const peek = () => ({ ac, sheet, shift, song: song?.f, hot, want, level });
