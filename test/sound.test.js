// 音。裏から戻った時の立て直し。iPhoneで起きる止まり方を、にせものの音の装置でまねる
import test from "node:test";
import assert from "node:assert/strict";
const nap = (ms) => new Promise((ok) => setTimeout(ok, ms)), until = async (f, ms = 6000) => { for (const t = Date.now(); Date.now() - t < ms; await nap(20)) if (f()) return true; return false; };
const param = () => ({ value: 0, setTargetAtTime() {}, cancelScheduledValues() {} }), node = (o = {}) => ({ connect: (q) => q, gain: param(), frequency: param(), Q: param(), threshold: param(), ratio: param(), attack: param(), release: param(), ...o });
let made = [], ears = {}, got = [];
class AC {
  state = "suspended"; t = 0; at = 0; played = []; frozen = false; dead = false; constructor() { made.push(this); }
  get currentTime() { return this.t + (this.state === "running" && !this.frozen ? (Date.now() - this.at) / 1000 : 0); }
  set(s) { const t = this.currentTime; this.t = t; this.at = Date.now(); if (s !== this.state) { this.state = s; queueMicrotask(() => this.onstatechange?.()); } }
  resume() { if (this.dead) return new Promise(() => {}); this.set("running"); return Promise.resolve(); }
  suspend() { if (this.dead) return new Promise(() => {}); this.set("suspended"); this.frozen = false; return Promise.resolve(); }
  close() { this.shut = true; return Promise.resolve(); }
  decodeAudioData(b, ok) { ok({ sampleRate: 1000, duration: 60, getChannelData: () => new Float32Array(200) }); }
  createGain() { return node(); } createBiquadFilter() { return node(); } createDynamicsCompressor() { return node(); }
  createBufferSource() { const s = node({ playbackRate: { ...param(), value: 1 }, start: (when, off) => this.played.push([s.loop ? "曲" : "音", off]), stop() {} }); return s; }
}
const set = (k, value) => Object.defineProperty(globalThis, k, { value, configurable: true, writable: true }), hear = (t, f) => (ears[t] ||= []).push(f), fire = (t) => (ears[t] || []).forEach((f) => f({}));
set("window", globalThis); set("AudioContext", AC); set("localStorage", { getItem: () => "0", setItem() {} }); set("addEventListener", hear); set("document", { hidden: false, addEventListener: hear }); set("fetch", async (f) => (got.push(f), { ok: true, arrayBuffer: async () => new ArrayBuffer(8) }));
let no = 0; const open = async () => { made = []; ears = {}; got = []; document.hidden = false; const S = await import("../public/sound.js?" + ++no); return S; }, tap = () => ["pointerdown", "pointerup", "touchend", "click"].forEach(fire), hide = (v) => { document.hidden = v; fire("visibilitychange"); };
const start = async () => { const S = await open(); S.pack("oni"); S.music("toba"); tap(); assert.ok(await until(() => S.peek().song === "toba" && S.peek().packs.oni.buf)); return S; };

test("音: 裏に回ると止まり、戻るとそのまま続く", async () => {
  const S = await start(); hide(true); assert.equal(made[0].state, "suspended"); const n = made[0].played.length; S.sfx("card"); assert.equal(made[0].played.length, n); hide(false); assert.ok(await until(() => S.peek().live)); assert.equal(made.length, 1); S.sfx("card"); assert.equal(made[0].played.length, n + 1);
});
test("音: 鳴っている扱いのまま時計が止まっていたら、止めてから再開。画面に触らなくても戻る", async () => {
  const S = await start(); hide(true); made[0].frozen = true; const keep = made[0].suspend; hide(false); assert.equal(made[0].state, "running"); assert.ok(!S.peek().live); assert.ok(await until(() => S.peek().live)); assert.equal(made.length, 1); assert.equal(made[0].suspend, keep);
});
test("音: 再開の頼みに返事がない時は、次に触ると作り直して曲は続きから。読んだ音は使い回す", async () => {
  const S = await start(); await nap(300); hide(true); const a = made[0], n = got.length; a.dead = true; a.state = "interrupted"; hide(false); assert.ok(await until(() => S.peek().sick)); assert.equal(made.length, 1);
  tap(); assert.equal(made.length, 2); assert.ok(a.shut); assert.ok(await until(() => S.peek().live && S.peek().song === "toba")); assert.ok(!S.peek().sick); const first = a.played[0][1], next = made[1].played[0][1]; assert.ok(next > first + 0.25 && next < first + 1.5, `${first} ${next}`);
  assert.equal(got.length, n); S.sfx("card"); assert.equal(made[1].played.at(-1)[0], "音"); tap(); assert.equal(made.length, 2);
});
test("音: 最初に触る前に裏へ回っても、そのあと普通に鳴る。電話などで止められても戻る", async () => {
  const S = await open(); hide(true); hide(false); S.music("toba"); tap(); assert.ok(await until(() => S.peek().song === "toba" && S.peek().packs.base.buf)); assert.ok(S.peek().live); S.sfx("card"); S.sfx("pick"); assert.ok(made[0].played.length > 1);
  await nap(60); const a = made[0]; a.dead = true; a.set("interrupted"); assert.ok(await until(() => !S.peek().live)); await nap(5200); a.dead = false; a.set("running"); assert.ok(await until(() => S.peek().live)); assert.equal(made.length, 1);
});
test("音: 戦いの曲。場面は小節の頭で切りかわり、上がる時だけつなぎが先に鳴る。勝てば終わりの一打", async () => {
  const S = await open(); S.pack("michi"); S.scene("A"); S.music("b_yama"); tap(); assert.ok(await until(() => S.peek().song === "b_yama" && S.peek().live)); const q = S.peek().band, bar = q.B.bar, t0 = q.t0, a = made[0], grid = () => { const n = (S.peek().band.t0 - t0) / bar; return Math.abs(n - Math.round(n)) < 1e-6 && n > 0; };
  assert.equal(q.sec, "A"); let n = a.played.length; S.scene("A"); assert.equal(a.played.length, n); S.scene("B", 1); assert.equal(q.sec, "B"); assert.ok(grid()); assert.equal(a.played.length, n + 3); assert.equal(q.lift.v.gain.value, 1); // つなぎ、サビ、重ね
  n = a.played.length; S.scene("B", 0); assert.equal(a.played.length, n); S.scene("C"); assert.equal(q.sec, "C"); assert.ok(grid()); assert.equal(q.lift, null); n = a.played.length; S.scene("A"); assert.ok(grid()); assert.equal(a.played.length, n + 1); // 下がる時はつなぎなし
  n = a.played.length; S.chime(0); S.chime(99); S.stab(); assert.equal(a.played.length, n + 3); S.finale(); assert.equal(a.played.length, n + 4); assert.equal(S.peek().song, undefined); S.chime(1); assert.equal(a.played.length, n + 4); S.music("tabi"); assert.ok(await until(() => S.peek().song === "tabi")); S.finale(); assert.equal(S.peek().song, undefined);
});
test("音: 戦いの曲の目次。どの部分も重ならず、どの妖怪にも曲がある", async () => {
  const { BAND, LOOP } = await import("../public/audio/table.js"), { tuneOf, sceneOf } = await import("../public/michi-tune.js"), fs = await import("node:fs");
  for (const [k, q] of Object.entries(BAND)) { const size = fs.statSync(new URL(`../public/audio/${k}.mp3`, import.meta.url)).size, L = Object.values(q.at).sort((a, b) => a[0] - b[0]); L.forEach(([at, len], i) => i && assert.ok(at > L[i - 1][0] + L[i - 1][1], k)); assert.ok(size / 14000 > L.at(-1)[0] + L.at(-1)[1], k); for (const s of "ABCH") if (q.at[s]) { const n = q.at[s][1] / q.bar; assert.ok(Math.abs(n - Math.round(n)) < 0.001, k + s); } if (q.at.H) assert.ok(Math.abs(q.at.H[1] - q.at.B[1]) < 1e-6, k); }
  for (const f of ["michi", "kumi"]) { const M = await import(`../public/${f}-core.js`); for (const id in M.FOE) for (const hard of [false, true]) for (const s of [0, 1]) { const k = tuneOf(M, { id, hard }, s); assert.ok(BAND[k] || LOOP[k] || k === "cho", id + k); if (M.BOSS.includes(id)) assert.ok(BAND[k].at.C, k); } const id = M.BOSS[0], G = (life, rest) => ({ id, life, max: 60, foes: [{ life: rest, max: 100 }] }); assert.deepEqual([sceneOf(M, G(60, 100), 0), sceneOf(M, G(60, 50), 0), sceneOf(M, G(60, 15), 0), sceneOf(M, G(60, 100), 1), sceneOf(M, G(10, 100), 1)], [["A", 0], ["C", 0], ["B", 1], ["B", 0], ["B", 1]]); }
});
