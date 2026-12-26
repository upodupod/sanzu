import test from "node:test";
import assert from "node:assert/strict";
import { Kokkuri } from "../src/kokkuri.js";
import { Tsugihagi, cleanStrokes } from "../src/tsugihagi.js";
import { CELLS, TORII } from "../public/board.js";

const at = (ch) => CELLS.find((c) => c.ch === ch) || TORII;
function spell(k, word, { fingers = k.n, max = 80 } = {}) {
  for (const ch of [...word, "鳥居"]) {
    const before = k.answer.join(""), c = at(ch);
    for (let t = 0; t < 14 && !k.over && k.answer.join("") === before; t += 1 / 30) { for (let i = 0; i < fingers; i++) k.input(i, { t: "finger", x: c.x, y: c.y }); k.tick(1 / 30); }
  }
}
test("こっくりさん: 3人の指がそろえば、文字を綴って帰せる", () => {
  let ok = 0, ghost = 0;
  for (let s = 1; s <= 40; s++) {
    const k = new Kokkuri({ n: 3, seed: s }); spell(k, "とう"); const r = k.result();
    if (r.end === "home" && r.a.startsWith("と")) ok++; if (r.pct[3] > 0) ghost++;
    assert.ok(Math.abs(r.pct.reduce((a, b) => a + b) - 100) <= 2);
  }
  assert.ok(ok >= 38, `成功 ${ok}/40`); assert.ok(ghost >= 25, `四人目 ${ghost}/40`);
});
test("こっくりさん: 濁点、誰も触れないとき、時間切れ", () => {
  const k = new Kokkuri({ n: 1, seed: 5 }); k.next = 999; spell(k, "か゛"); assert.equal(k.result().a, "が"); assert.equal(k.result().pct[1], 0);
  const idle = new Kokkuri({ n: 3, seed: 8 }); while (!idle.over) idle.tick(1 / 30);
  const r = idle.result(); assert.equal(r.end, "stay"); assert.equal(r.pct[3], 100); assert.ok(r.alone > 3); assert.ok(r.whisper.length >= 2);
  const bad = new Kokkuri({ n: 2, seed: 1 }); bad.input(0, { t: "finger", x: "a", y: null }); bad.input(1, { t: "finger", x: 1e9, y: -5 }); bad.tick(1 / 30); assert.ok(Number.isFinite(bad.x));
});
test("ツギハギ: 3人が別々の部位を描き、そろうと終わる。おかしな入力は捨てる", () => {
  const g = new Tsugihagi({ n: 3, round: 1, seed: 4 }); assert.deepEqual([0, 1, 2].map((i) => g.mine(i).length), [1, 1, 1]);
  assert.equal(g.intro(0).parts.length, 1); assert.ok(!JSON.stringify(g.intro(0)).includes(g.b[g.mine(1)[0] + 1]));
  assert.equal(g.input(0, { t: "draw", part: g.mine(1)[0], s: [] }), false);
  for (let i = 0; i < 3; i++) { assert.equal(g.over, null); g.input(i, { t: "draw", part: g.mine(i)[0], s: [{ c: 0, w: 1, p: [1, 2, 3, 4] }] }); }
  assert.ok(g.over); assert.equal(g.result().parts.length, 3);
  assert.deepEqual(cleanStrokes([{ c: 9, w: 0, p: [1, 2] }, { c: 0, w: 0, p: ["x", 1] }, null, { c: 1, w: 2, p: [1e6, -1e6, 5.6] }]), [{ c: 1, w: 2, p: [380, -20] }]);
  assert.deepEqual(cleanStrokes("x"), []);
  assert.equal(new Tsugihagi({ n: 1, round: 0, seed: 1 }).intro(0).parts.length, 3);
});
