// 音はすべてその場で合成する（音声ファイルなし）
let ac, out, noise, drone, beatAt = 0;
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
export const jump = () => { tone(150, 320, 0.16, 0.16, "triangle"); hiss(900, 0.12, 0.08); };
export const land = () => { tone(110, 50, 0.13, 0.3); hiss(300, 0.08, 0.15); };
export const tick = () => tone(520, 500, 0.07, 0.12, "triangle");
export const warn = () => { tone(70, 190, 0.7, 0.2, "sawtooth"); hiss(500, 0.6, 0.14, 4); };
export const die = () => { tone(190, 32, 1.1, 0.6, "sawtooth"); hiss(700, 0.6, 0.5, 0.6); tone(60, 30, 1.6, 0.7); };
export const toll = () => { tone(392, 388, 1.9, 0.16); tone(1047, 1040, 0.9, 0.05); hiss(2400, 0.05, 0.05); };
export const live = () => [262, 330, 392, 523].forEach((f, i) => tone(f, f, 1.7, 0.13, "sine", i * 0.17));
// 追手が近いほど鼓動が速い
export function heart(near) {
  if (!ac || near <= 0 || ac.currentTime < beatAt) return;
  tone(64, 38, 0.17, 0.3 + near * 0.6); tone(56, 34, 0.17, 0.2 + near * 0.45, "sine", 0.17);
  beatAt = ac.currentTime + 1.15 - near * 0.7;
}
export function hum(on) {
  if (!ac) return;
  if (!on) { if (drone) { drone.g.gain.setTargetAtTime(0, ac.currentTime, 0.3); const d = drone; setTimeout(() => d.o.forEach((x) => x.stop()), 1500); drone = null; } return; }
  if (drone) return;
  const g = ac.createGain(); g.gain.value = 0; g.gain.setTargetAtTime(0.09, ac.currentTime, 1.5); g.connect(out);
  drone = { g, o: [49, 49.6, 73.8].map((f) => { const o = ac.createOscillator(); o.type = "triangle"; o.frequency.value = f; o.connect(g); o.start(); return o; }) };
}
