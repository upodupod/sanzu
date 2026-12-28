// 音はすべてその場で合成する（音声ファイルなし）
let ac, out, noise, drone;
export function wake() {
  if (!ac) {
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    ac = new AC(); out = ac.createGain(); out.gain.value = 0.5; out.connect(ac.destination);
    noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  }
  if (ac.state === "suspended") ac.resume();
}
function tone(f0, f1, dur, vol, type = "sine", at = 0) {
  if (!ac) return; const t = ac.currentTime + at, o = ac.createOscillator(), g = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur); o.connect(g).connect(out); o.start(t); o.stop(t + dur);
}
function hiss(freq, dur, vol, q = 1) {
  if (!ac) return; const t = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
  s.buffer = noise; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = q; g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.001, t + dur);
  s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + dur);
}
export const tick = () => tone(520, 500, 0.07, 0.12, "triangle");
export const go = () => tone(780, 760, 0.35, 0.16, "triangle");
export const grab = (n = 1) => { tone(240 + n * 6, 520 + n * 12, 0.18, 0.14, "triangle"); hiss(1600, 0.1, 0.05); };
export const die = () => { tone(190, 32, 0.9, 0.5, "sawtooth"); hiss(700, 0.5, 0.45, 0.6); tone(60, 30, 1.2, 0.6); };
export const slay = () => { hiss(2200, 0.12, 0.3, 2); tone(330, 660, 0.22, 0.16, "square"); tone(90, 50, 0.3, 0.4); };
// 打点が積み上がる音。続くほど高くなる
export const ding = (n, v = 0.13) => { const f = 392 * 2 ** ([0, 2, 4, 7, 9, 12, 14, 16, 19, 21, 24][Math.min(10, n)] / 12); tone(f, f, 0.22, v, "triangle"); tone(f * 2, f * 2, 0.12, v * 0.4, "sine", 0.02); };
export const item = () => { tone(620, 940, 0.12, 0.13, "triangle"); tone(940, 1240, 0.16, 0.1, "triangle", 0.08); };
export const put = () => tone(180, 130, 0.09, 0.22, "triangle");
export const boom = () => { hiss(260, 0.5, 0.7, 0.5); tone(120, 34, 0.45, 0.55); };
export const thud = () => { tone(100, 45, 0.14, 0.35); hiss(240, 0.09, 0.2); };
export const card = () => hiss(3200, 0.07, 0.16, 1.2);
export const call = () => { tone(110, 82, 0.8, 0.35, "sawtooth"); tone(116, 87, 0.8, 0.25, "sawtooth"); thud(); };
export const sip = () => { tone(420, 300, 0.12, 0.12); tone(380, 260, 0.12, 0.12, "sine", 0.22); };
export const beat = () => { tone(64, 38, 0.17, 0.6); tone(56, 34, 0.17, 0.42, "sine", 0.19); };
export const toll = () => { tone(392, 388, 1.9, 0.16); tone(1047, 1040, 0.9, 0.05); };
export const live = () => [262, 330, 392, 523].forEach((f, i) => tone(f, f, 1.5, 0.13, "sine", i * 0.13));
export const pew = () => tone(900, 380, 0.07, 0.05, "triangle");
export const hurt = () => { tone(210, 90, 0.13, 0.3, "square"); hiss(900, 0.08, 0.2); };
export const dash = () => { hiss(1300, 0.2, 0.22, 0.7); tone(200, 520, 0.14, 0.1, "triangle"); };
export const hop = () => { tone(280, 640, 0.14, 0.13, "triangle"); hiss(1900, 0.07, 0.05); };
export function hum(on) {
  if (!ac) return;
  if (!on) { if (drone) { drone.g.gain.setTargetAtTime(0, ac.currentTime, 0.3); const d = drone; setTimeout(() => d.o.forEach((x) => x.stop()), 1500); drone = null; } return; }
  if (drone) return;
  const g = ac.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(0.09, ac.currentTime, 1.5); g.connect(out);
  drone = { g, o: [49, 49.6, 73.8].map((f) => { const o = ac.createOscillator(); o.type = "triangle"; o.frequency.value = f; o.connect(g); o.start(); return o; }) };
}
export const slash = () => { hiss(2600, 0.09, 0.13, 1.4); tone(700, 240, 0.08, 0.05, "triangle"); };
export const lob = () => tone(260, 520, 0.16, 0.07, "triangle");
export const horn = () => { tone(180, 240, 0.3, 0.14, "sawtooth"); tone(270, 360, 0.3, 0.08, "triangle"); };
