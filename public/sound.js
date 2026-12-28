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
const LOUD = new Set(["ko", "ult", "kiwami", "vs", "fanfare"]);
function duck(t, d) { if (!song) return; const g = song.g.gain; g.cancelScheduledValues(t); g.setTargetAtTime(0.4, t, 0.03); g.setTargetAtTime(1, t + d, 0.25); }
// 曲。すぐ隣で遊ぶ人のスマホと重なってもずれないよう、選ぶ画面などの曲は時計に合わせて途中から始める
const CLOCK = new Set(["menu", "select", "grow"]), FILE = { grow: "menu" };
export async function music(k, again) {
  if (k === want && !again) return; want = k; if (!k) return hush(); if (!ac || level > 0) return; const f = FILE[k] || k; if (song?.f === f) return;
  if (!songs.has(f)) songs.set(f, get(f).then(decode).catch(() => { songs.delete(f); return null; })); const b = await songs.get(f); if (!b || want !== k || level > 0 || song?.f === f) return; hush();
  for (const o of songs.keys()) if (songs.size > 3 && o !== f) songs.delete(o); // 広げた曲は大きいので、持つのは3つまで
  const s = ac.createBufferSource(), g = ac.createGain(), t = ac.currentTime + 0.03, L = LOOP[f]; s.buffer = b; s.loop = true; if (!CLOCK.has(k)) s.playbackRate.value = hot; s.loopStart = 0.05; s.loopEnd = 0.05 + L; g.gain.value = 0; g.gain.setTargetAtTime(1, t, CLOCK.has(k) ? 0.2 : 0.01); s.connect(g).connect(songBus); s.start(t, CLOCK.has(k) ? 0.05 + ((Date.now() / 1000) % L) : 0.1); song = { s, g, f };
}
// 山場では、曲を少し速く、高くする
let hot = 1;
export function heat(v = 1) { hot = v; if (song && !CLOCK.has(want)) song.s.playbackRate.setTargetAtTime(v, ac.currentTime, 0.25); }
function hush() { if (!song) return; const { s, g } = song, t = ac.currentTime; song = null; g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0, t, 0.09); s.stop(t + 0.6); }
export const ready = (...L) => { if (ac && level < 1) for (const k of L) { const f = FILE[k] || k; if (!songs.has(f) && songs.size < 3) songs.set(f, get(f).then(decode).catch(() => { songs.delete(f); return null; })); } };
document.addEventListener("visibilitychange", () => { if (ac) document.hidden ? ac.suspend() : ac.resume(); });

// ほかのゲームが使う名前
const say = (k, o) => () => sfx(k, o);
export const tick = say("tick"), go = say("go"), die = say("down"), slay = say("kill"), item = say("item"), put = say("put"), boom = say("blast"), thud = say("thud"), card = say("card"), call = say("call"), sip = say("sip"), beat = say("beat"), toll = say("toll"), live = say("live"), pew = say("shot"), hurt = say("hurt"), dash = say("dash"), hop = say("hop"), lob = say("lob"), horn = say("horn"), fall = say("fall"), chain = say("chain");
export const grab = (n = 1) => sfx("ding", { rate: 2 ** (Math.min(24, n * 1.2) / 24) }), peek = () => ({ ac, sheet, shift, song: song?.f, want, level });
