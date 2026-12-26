import test from "node:test";
import assert from "node:assert/strict";
import { Mukuro, makeWell, findJump, safeRange, steer, GOAL_M } from "../src/mukuro.js";

// 3人が完璧に伝え合えた場合の自動プレイ。think は1ジャンプごとの相談時間（秒）
export function bot(seed, think) {
  const g = new Mukuro(seed);
  let plan = null, at = 0, i = 0, jumped = -1;
  while (!g.over && g.t < 400) {
    const b = g.b, here = b.g && g.plats.find((p) => p.y === b.y && b.x > p.x - 8 && b.x < p.x + p.w + 8);
    if (here && here.main !== undefined && (jumped < 0 || g.t - jumped > 0.2)) {
      if (!plan || plan.from !== here.main) {
        const to = g.plats.find((p) => p.main === here.main + 1);
        if (!to) break;
        plan = { from: here.main, ...findJump(here, to, g.plats, g.thorns) }; at = g.t + think; jumped = -1;
      }
      g.key("J", 0);
      const hot = g.strikes.find((q) => q.a < 0.9 && Math.abs(q.x - b.x) < 24);
      const [lo, hi] = safeRange(here, g.thorns);
      const dodge = hot && (hi - hot.x >= 25 && (b.x > hot.x || hot.x - lo < 25) ? Math.min(hi, hot.x + 29) : Math.max(lo, hot.x - 29));
      const x0 = Math.min(plan.sx, plan.tx) - 26, x1 = Math.max(plan.sx, plan.tx) + 26;
      const crossing = g.strikes.some((s) => s.x > x0 && s.x < x1);
      const k = steer(b, hot ? dodge : crossing ? b.x : plan.sx);
      g.key("L", k.L); g.key("R", k.R);
      if (jumped < 0 && Math.abs(b.x - plan.sx) < 5.5 && Math.abs(b.vx) < 8 && g.t > at && !crossing && !hot) { g.key("L", 0); g.key("R", 0); g.key("J", 1); jumped = g.t; if (!plan.wait) { const q = steer(b, plan.tx); g.key("L", q.L); g.key("R", q.R); } }
    } else if (jumped >= 0) {
      const k = g.t - jumped < plan.wait ? {} : steer(b, plan.tx);
      g.key("L", k.L); g.key("R", k.R);
    }
    g.tick();
  }
  return { why: g.over?.why ?? "stuck", m: g.over?.m ?? g.m, t: Math.round(g.t) };
}

test("どの井戸も、隣の足場まで茨に触れずに跳べる道がある", () => {
  for (let s = 1; s <= 150; s++) {
    const w = makeWell(s), main = w.plats.filter((p) => p.main !== undefined);
    for (let i = 0; i + 1 < main.length; i++) assert.ok(findJump(main[i], main[i + 1], w.plats, w.thorns), `seed ${s} step ${i}`);
  }
});

test("息の合った3人なら頂上に届き、もたつくと捕まる", (t) => {
  const rate = (th) => {
    const rs = Array.from({ length: 60 }, (_, i) => bot(i + 1, th)), n = (w) => rs.filter((r) => r.why === w).length;
    const avg = (k) => Math.round(rs.reduce((a, r) => a + r[k], 0) / rs.length);
    t.diagnostic(`相談${th}秒: 生還${n("alive")} 茨${n("thorn")} 手${n("hand")} 呑まれ${n("caught")} 停止${n("stuck")} 平均${avg("m")}m ${avg("t")}秒`);
    return { alive: n("alive"), avg: avg("m") };
  };
  const [good, , mid, slow] = [0.8, 1.6, 2.4, 5].map(rate);
  assert.ok(good.alive >= 36, "息が合えば6割以上は生還");
  assert.ok(mid.alive >= 6, "普通でも可能性はある");
  assert.ok(slow.alive <= 6 && slow.avg > 15, "もたつくと捕まるが、すぐには終わらない");
});

test("各役に送るデータに、見えないはずのものが混ざらない", () => {
  const g = new Mukuro(3);
  assert.deepEqual(Object.keys(g.level(["L"])).sort(), ["goal", "plats"]);
  assert.deepEqual(Object.keys(g.level(["R"])).sort(), ["goal", "thorns"]);
  assert.deepEqual(Object.keys(g.level(["J"])), ["goal"]);
  assert.ok(!("c" in g.view(["L"])) && !("c" in g.view(["R"])) && "c" in g.view(["J"]));
});
