// 2対2の組分け。毎試合、始まる前に好きな方へ入る。あいた所にはCPUが入る
import { Fighter } from "./leaders.js";
import { INK, RED, GOLD, text, slab, star, dark, ease, pop, frame, halftone, blot, stroke } from "./punk.js";
import { rush } from "./arena.js";
import * as snd from "./sound.js";
export const TEAM = [{ n: "青", name: "青組", col: "#28c8ff" }, { n: "赤", name: "赤組", col: "#ff3b2e" }];
// 背中の旗と足もとの円。組の色と印（青は丸、赤はばつ）で、遠くからでも組が分かる
export function banner(g, x, y, k, s, time, me) {
  const c = TEAM[k].col, X = x - s * 0.52, top = y - 1.62, w = 0.66, h = 0.98, wv = Math.sin(time * 5 + x) * 0.07; g.save(); g.fillStyle = c; g.globalAlpha *= 0.34; g.beginPath(); g.ellipse(x, y + 0.42, 1, 0.5, 0, 0, 7); g.fill(); g.globalAlpha /= 0.34; g.lineWidth = 0.1; g.strokeStyle = me ? "#fff" : c; g.beginPath(); g.ellipse(x, y + 0.42, 1, 0.5, 0, 0, 7); g.stroke();
  g.lineCap = "round"; for (const [lw, col] of [[0.17, INK], [0.07, "#f3e6c8"]]) { g.lineWidth = lw; g.strokeStyle = col; g.beginPath(); g.moveTo(X, y + 0.15); g.lineTo(X, top - 0.08); g.stroke(); }
  g.beginPath(); g.moveTo(X, top); g.lineTo(X - s * w, top + wv); g.lineTo(X - s * w, top + h + wv); g.lineTo(X - s * w * 0.5, top + h - 0.12 + wv * 0.5); g.lineTo(X, top + h); g.closePath(); g.lineJoin = "round"; g.lineWidth = 0.15; g.strokeStyle = INK; g.stroke(); g.fillStyle = c; g.fill();
  const u = X - s * w * 0.5, v = top + 0.4 + wv * 0.5, r = 0.15; if (k) { g.lineWidth = 0.11; g.strokeStyle = "#fff"; g.beginPath(); g.moveTo(u - r, v - r); g.lineTo(u + r, v + r); g.moveTo(u + r, v - r); g.lineTo(u - r, v + r); g.stroke(); } else { g.fillStyle = "#fff"; g.beginPath(); g.arc(u, v, r + 0.02, 0, 7); g.fill(); } g.restore();
}
export class Camp {
  // cpu: 席ごとに、CPUか。onpick(0か1)
  constructor(o) { Object.assign(this, { t: 0, no: 9, full: 0, at: {}, was: [], f: [new Fighter("mukuro"), new Fighter("oni")] }, o); }
  // 境目の高さ。左が低く、右が高い
  cut(x) { return this.H * (0.56 - (0.08 * x) / this.W); }
  touch(k, x, y) { if (k !== "down" || !this.s) return true; x /= this.s; y /= this.s; const n = y < this.cut(x) ? 0 : 1; if (this.side[this.me] === n) return true; if (this.side.filter((s) => s === n).length > 1) { this.no = 0; this.full = n; snd.sfx("no"); return true; } snd.sfx("lock"); navigator.vibrate?.(25); this.onpick(n); return true; }
  draw(g, w, h, dt, { side, left }) {
    this.t += dt; this.no += dt; g.save(); const [W, H, s] = frame(g, w, h), t = this.t, { names, me, cpu } = this; Object.assign(this, { W, H, s, side });
    side.forEach((n, i) => { if (n !== null && n !== this.was[i]) { this.at[i] = t; this.f[n].act("cast"); if (i !== me) snd.sfx("pick"); } }); this.was = [...side]; const free = names.map((_, i) => i).filter((i) => side[i] === null), wait = free.filter((i) => !cpu[i]), set = !wait.length; if (set && !this.set) this.setAt = t; this.set = set;
    g.fillStyle = INK; g.fillRect(0, 0, W, H); const top = 64, L = this.cut(0), R = this.cut(W), e = ease(t / 0.28), mine = side[me];
    TEAM.forEach((q, n) => {
      const on = mine === n, shake = this.no < 0.3 && this.full === n ? Math.sin(this.no * 60) * 5 : 0, bot = H + 10; g.save(); g.translate((n ? 1 : -1) * (1 - e) * W + shake, 0); g.beginPath(); if (n) { g.moveTo(-9, L + 5); g.lineTo(W + 9, R + 5); g.lineTo(W + 9, bot); g.lineTo(-9, bot); } else { g.moveTo(-9, top + 4); g.lineTo(W + 9, top - 22); g.lineTo(W + 9, R - 5); g.lineTo(-9, L - 5); } g.closePath(); g.save(); g.clip();
      const y0 = n ? R : top - 22, y1 = n ? bot : L; g.fillStyle = dark(q.col, mine === null || on ? 0.66 : 0.3); g.fillRect(-10, y0, W + 20, y1 - y0); g.save(); g.translate(0, y1); g.scale(1, -1); g.globalAlpha = 0.8; g.drawImage(halftone(dark(q.col, mine === null || on ? 0.34 : 0.16), 13), 0, 0, Math.max(W, 480), y1 - y0); g.restore(); text(g, q.n, W * (n ? 0.26 : 0.74), (y0 + y1) / 2 + 100, 250, dark(q.col, mine === null || on ? 0.9 : 0.42), { al: "center" }); if (on || mine === null) rush(g, W, H, t * 0.5 + n, "rgba(255,255,255,.3)", 8);
      const z = Math.min(1.15, (y1 - y0) / 330); this.f[n].draw(g, W * (n ? 0.24 : 0.76), y1 - (n ? 70 : 8) + 60 * z, z, !n, dt, { cap: 1.8 }); g.restore();
      // 席は2つ。人、CPU、あき
      const X = n ? W * 0.47 : 12, sw = W * 0.51, people = side.flatMap((k, i) => (k === n ? [i] : [])), Y = n ? L + 26 : top + 62; g.save(); g.translate(n ? W - 14 : X, n ? this.cut(W) + 50 : Y - 14); g.rotate(-0.07); text(g, q.name, n ? 0 : 4, 0, 44, "#fff", { al: n ? "right" : "left", rim: INK, w: 0.22 }); g.restore();
      for (let k = 0; k < 2; k++) { const i = people[k], y = Y + 6 + k * 62, a = i === undefined ? 9 : t - (this.at[i] ?? -9), zz = a < 0.2 ? 1.5 - pop(a / 0.2) * 0.5 : 1, x = X + (1 - k) * 5; g.save(); g.translate(x + sw / 2, y + 26); g.scale(zz, zz); g.rotate(-0.03); g.translate(-sw / 2, -26);
        if (i !== undefined) { const I = i === me; slab(g, 4, 5, sw - 8, 50, 9, INK); slab(g, 0, 0, sw - 8, 50, 9, I ? "#fff" : INK); slab(g, 0, 0, 9, 50, 9, q.col); text(g, names[i], 22, 35, 27, I ? INK : "#fff", { max: sw - (I ? 82 : 40) }); if (I) { slab(g, sw - 56, 12, 40, 24, 4, q.col); text(g, "自分", sw - 34, 30, 15, INK, { al: "center" }); } }
        else if (set) { const u = pop((t - this.setAt - 0.12 * k) / 0.2); g.globalAlpha = Math.min(1, u); slab(g, 0, 0, sw - 8, 50, 9, "rgba(11,5,7,.8)"); slab(g, 0, 0, 9, 50, 9, q.col); text(g, "CPU", 22, 35, 25, "#c9b9bd"); }
        else { const p = mine === null ? 0.55 + Math.sin(t * 6 + k) * 0.3 : 0.4; g.globalAlpha = p + 0.2; slab(g, 0, 0, sw - 8, 50, 9, "rgba(11,5,7,.45)"); g.lineWidth = 3; g.strokeStyle = "#fff"; g.setLineDash([10, 7]); g.lineDashOffset = -t * 22; slab(g, 0, 0, sw - 8, 50, 9); g.stroke(); g.setLineDash([]); text(g, mine === null ? "ここに入る" : "あき", (sw - 8) / 2 + 4, 34, 21, "#fff", { al: "center" }); }
        g.restore(); }
      if (this.no < 0.7 && this.full === n) { g.save(); g.translate(X + sw / 2, Y + 66); g.rotate(-0.12); const u = 1 + 1.6 * (1 - ease(this.no / 0.12)); g.scale(u, u); g.drawImage(stroke(INK, 5), -110, -38, 220, 74); text(g, "満員", 0, 14, 40, GOLD, { al: "center" }); g.restore(); } g.restore();
    });
    // 境目。まだ選んでいない人
    g.save(); g.translate(W / 2, (L + R) / 2); g.rotate(Math.atan2(R - L, W)); slab(g, -W, -5, W * 2, 10, 0, "#fff"); g.restore(); { const c = [W * 0.5, this.cut(W * 0.5)], b = t > 0.25 ? 1 + 1.6 * (1 - ease((t - 0.25) / 0.13)) : 0; if (b) { g.save(); g.translate(...c); g.scale(b, b); g.drawImage(blot(INK, 8), -95, -95, 190, 190); star(g, 0, 0, 43, 12, "#fff", 0.1, 0.72); star(g, 0, 0, 36, 12, RED, 0.1, 0.72); g.rotate(-0.12); text(g, "VS", -1, 14, 40, "#fff", { al: "center", rim: INK, w: 0.18 }); g.restore(); } }
    const foot = set ? "この組で いざ勝負" : mine === null ? "好きな方を押す" : `${wait.map((i) => names[i]).join("、")} を待っている`; { const q = Math.min(W - 60, text(g, foot, -9999, 0, 20, INK, { max: W - 60 })), y = H - 46; slab(g, W / 2 - q / 2 - 15, y, q + 26, 34, 7, set || mine === null ? GOLD : INK); text(g, foot, W / 2, y + 24, 20, set || mine === null ? INK : "#fff", { al: "center", max: W - 60 }); }
    g.fillStyle = INK; g.beginPath(); g.moveTo(0, 0); g.lineTo(W, 0); g.lineTo(W, top - 24); g.lineTo(0, top); g.fill(); text(g, "どっちにつく?", 14, 36, 30, "#fff"); text(g, "TEAM SELECT", 214, 34, 11, RED); star(g, W - 38, 34, 35, 11, left <= 5 ? RED : "#fff", t * 0.3, 0.8); text(g, `${left}`, W - 38, 47, 34, left <= 5 ? "#fff" : INK, { al: "center" });
    g.restore();
  }
}
