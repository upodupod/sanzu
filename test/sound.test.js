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
