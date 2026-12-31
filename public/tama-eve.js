// 今日の魂撃ちの始まり。その日のリーダー、場所、異変を1枚で見せる。押せば先へ
import { Fighter } from "./leaders.js";
import { CLASS, ODD, STAGES } from "./tama-core.js";
import { GOAL, daily, label } from "./tama-day.js";
import { CAST } from "./cast.js";
import { look, wear } from "./skin.js";
import { den, rush } from "./arena.js";
import { GOLD, INK, RED, blot, ease, frame, pop, slab, text } from "./punk.js";
const TILT = -0.09;
export class Eve {
  constructor(d, id, k, foes, go) { const D = daily(d), me = look(id, k); Object.assign(this, { D, day: label(d), in: 0, t: 0, go, id: me, q: wear({ ...CAST[id], id }, me), name: CLASS[D.c].name, f: new Fighter(me), sent: 0 }); this.f.act("ult"); }
  touch(k) { if (k === "down" && this.t > 0.5 && !this.sent) { this.sent = 1; this.go(); } return true; }
  draw(g, w, h, dt) {
    const t = (this.t += dt), wide = w > h; this.in += dt; g.save(); const [W, H] = frame(g, w, h), D = this.D, [odd, says, col, mark] = ODD[D.odd], S = STAGES[D.stage]; if (t > 0.9 && this.f.a !== "win") this.f.act("win");
    den(g, this.q, 0, 0, W, H, t, 150); g.save(); g.translate(W * (wide ? 0.72 : 0.6), H * 0.28); g.drawImage(blot("#fff", 6), -250, -240, 520, 520); g.restore(); rush(g, W, H, t * 0.6, "rgba(255,255,255,.35)", 12);
    const k = ease(t / 0.3), z = wide ? H / 420 : Math.min(1.12, H / 640); this.f.draw(g, W * (wide ? 0.74 : 0.62) + (1 - k) * 320, H * (wide ? 0.86 : 0.55) + 20, z, true, dt, { cap: 2.4 });
    g.save(); g.translate((k - 1) * 260, 0); g.save(); g.translate(wide ? 46 : 16, wide ? 70 : 86); g.rotate(TILT); const a = text(g, "今日の魂撃ち", -9999, 0, 34, INK); slab(g, -40, -32, a + 62, 44, 8, INK); text(g, "今日の魂撃ち", 0, 1, 34, "#fff"); slab(g, a + 12, -28, 76, 34, 6, GOLD); text(g, this.day, a + 50, -3, 24, INK, { al: "center" }); g.restore();
    g.save(); g.translate(wide ? 46 : 18, wide ? 134 : 152); g.rotate(TILT); text(g, this.name, 0, 0, 50, GOLD, { rim: INK, w: 0.26, max: W * 0.6 }); g.restore(); g.restore();
    // 下の2段。場所と異変
    const y = wide ? H * 0.5 : H * 0.62, m = wide ? W * 0.56 : W, row = (n, at, c, big, small, ink, sz) => { const e = ease((t - at) / 0.22); if (e <= 0) return; g.save(); g.translate((e - 1) * W, y + n); g.rotate(-0.045); slab(g, -30, -sz * 0.95, m + 60, sz * 1.95, 0, INK); slab(g, -30, -sz * 0.95 - 4, m + 54, sz * 1.95 - 3, 0, c); text(g, big, 24, sz * 0.22, sz, ink, { max: m - 60 }); text(g, small, 26, sz * 0.72, 16, ink, { max: m - 60 }); g.restore(); };
    row(wide ? 12 : 26, 0.3, "#fff", S.name, S.text, INK, 40); row(wide ? 104 : 132, 0.48, col, odd, says, INK, 52);
    const e = pop((t - 0.62) / 0.24); if (e > 0) { g.save(); g.translate(m - (wide ? 40 : 58), y + (wide ? 92 : 112)); g.rotate(0.12); g.scale(e, e); g.beginPath(); g.arc(0, 0, 36, 0, 7); g.fillStyle = INK; g.fill(); g.lineWidth = 4; g.strokeStyle = "#fff"; g.stroke(); text(g, mark, 0, 15, 42, col, { al: "center" }); g.restore(); }
    if (t > 0.8) { g.save(); g.globalAlpha = Math.min(1, (t - 0.8) * 4); g.translate(0, H - (wide ? 26 : 44)); text(g, `先に${GOAL}点で勝ち　何度でも挑める`, m / 2, 0, 18, "#fff", { al: "center", rim: INK, w: 0.3, max: m - 30 }); g.restore(); }
    if (t < 0.1) { g.fillStyle = `rgba(255,255,255,${1 - t * 10})`; g.fillRect(0, 0, W, H); } g.restore();
  }
}
