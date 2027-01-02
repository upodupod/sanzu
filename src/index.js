import { DurableObject } from "cloudflare:workers";
import { Tama } from "./tama.js";
import { Oni } from "./oni.js";
import { Michi } from "./michi.js";
import { Kumi } from "./kumi.js";
import * as brains from "./brains.js";
import { STAGES } from "../public/tama-core.js";
import { GROUND } from "../public/oni-core.js";
import { DEEPS } from "../public/michi-gear.js";
import { near } from "../public/michi-day.js";
import { WIT } from "../public/tama-day.js";
import { Thin } from "../public/thin.js";

const BIG = 16384; // 受けとる1通の長さの上限。道連れの「続きから」は持ち物が増えると2000字をこえる
const MAX = 4, GAMES = { tama: Tama, oni: Oni, michi: Michi, kumi: Kumi }, GOALS = { tama: [7, 9, 11, 20] }, TAG = 15, CPU = ["亡者・壱", "亡者・弐", "亡者・参"], PLACES = ["rand", ...Object.keys(STAGES)], FLOORS = ["rand", ...Object.keys(GROUND)];
// GOALS: 何点先取か。無いゲームは点数を使わない。[2人, 3人, 4人, 上限]。TAG: 魂撃ちの2対2
// リンクを貼った時の見出しと絵。絵の場所は https から書かないと読まれない。部屋のリンクには番号をのせる
const card = (res, { origin, searchParams: q }) => {
  const r = /^\d{4}$/.test(q.get("r") || "") && q.get("r"), put = (k, v) => ["meta[property=\"og:" + k + "\"]", { element: (e) => e.setAttribute("content", v) }], R = new HTMLRewriter().on(...put("image", `${origin}/og.jpg`)); if (r) R.on(...put("title", `三途　あいことば ${r}`)).on(...put("description", "ここを開いて、なまえを入れるだけ。同じ部屋で遊べる。")); return R.transform(res);
};
const json = (o) => Response.json(o, { headers: { "cache-control": "no-store" } });
const seed = () => crypto.getRandomValues(new Uint32Array(1))[0];

// 合言葉ひとつにつき部屋がひとつ。勝負は全部この中（サーバー側）で進む
export class Room extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.reset(); }
  reset() {
    this.stop(); this.players = []; // {id, name, ws, wins}
    this.phase = "lobby"; // lobby | teach | ready | play | over
    this.game = null; this.next = undefined; this.seats = []; this.cast = []; // cast: 勝負に出ている人（人のあとにCPU）
    this.cpus = []; this.set = { goals: {}, size: null, stage: "rand", ground: "rand", wit: 1, devil: 1, duo: 0, rise: 1, len: 1, deep: 0, day: 0 }; // 遊びの決まり。無いものは人数に合わせる
  }
  async fetch(req) {
    if (req.headers.get("upgrade") !== "websocket") return json({ used: this.players.length > 0 || !!this.empty });
    const [client, ws] = Object.values(new WebSocketPair());
    ws.accept();
    const drop = () => this.guard(() => {
      const i = this.players.findIndex((q) => q.ws === ws);
      if (i < 0) return;
      Object.assign(this.players[i], { ws: null, gone: Date.now() });
      if (this.phase === "lobby") { this.players.splice(i, 1); if (this.set.duo) this.fill(); }
      if (this.players.some((q) => q.ws)) { this.sync(); return this.taught(); }
      // 全員いなくなっても、電波が切れただけかもしれないので少し待つ。部屋なら3分。LINEでリンクを送って戻ってきても決まりが残る
      clearTimeout(this.empty); this.empty = setTimeout(() => { this.empty = 0; this.players.some((q) => q.ws) || this.reset(); }, this.phase === "lobby" ? 180000 : this.hold());
    });
    ws.addEventListener("close", () => { try { ws.close(); } catch {} drop(); }); // こちらも閉じる。返事がないとスマホ側が閉じかけのまま残る
    ws.addEventListener("error", drop);
    ws.addEventListener("message", (e) => {
      if (typeof e.data !== "string" || e.data.length > BIG) return;
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m && typeof m === "object") this.guard(() => this.on(ws, m));
    });
    return new Response(null, { status: 101, webSocket: client });
  }
  hold() { return (GAMES[this.next]?.hold || 20) * 1000; } // 相手がいなくなる時に待つ時間。じっくり遊ぶゲームほど長い
  // 遊びの中でエラーが出ても部屋は止めない。道連れは直前の地図、鬼札はその局の頭からやり直す。魂撃ちは1コマ飛ばす。どれも無理なら部屋に戻る
  guard(f) { try { return f(); } catch (e) { console.error(this.next, this.phase, e?.stack || e); this.mend(); } }
  mend() {
    if (!["teach", "ready", "play"].includes(this.phase)) return; const g = this.game; this.falls++; if (g && !g.mend && this.falls < 30) return;
    try { if (this.falls < 5 && g?.mend?.()) { this.deal((i) => this.intro(i, 0)); return this.deal(() => ({ t: "oops", back: g.constructor.id })); } } catch (e) { console.error("戻せない", e?.stack || e); }
    this.lobby(); this.players.forEach((p) => this.send(p, { t: "oops" }));
  }
  send(p, o) { if (o.t === "begin") p.thin = p.slim ? new Thin() : null; try { p.ws?.send(JSON.stringify(o.t === "s" && o.q && p.thin ? p.thin.shut(o) : o)); } catch {} } // thin: 前と違う所だけ送る
  rules() { const n = this.players.length + this.cpus.length, many = n > 3, at = Math.max(0, Math.min(2, n - 2)); return { goals: Object.fromEntries(Object.entries(GOALS).map(([k, g]) => [k, this.set.goals[k] ?? (many && this.set.duo && k === "tama" ? TAG : g[at])])), size: this.set.size ?? (many ? 1 : 0), stage: this.set.stage, ground: this.set.ground, wit: this.set.wit, devil: this.set.devil, duo: many ? this.set.duo : 0, rise: this.set.rise, len: this.set.len, deep: this.set.deep, day: this.set.day }; }
  // players: 部屋にいる人とCPU。cast と seat: いまの勝負での席
  sync() {
    const face = (p) => ({ name: p.name, on: p.cpu || !!p.ws, wins: p.wins, cpu: !!p.cpu }), players = [...this.players, ...this.cpus].map(face), cast = this.cast.map(face);
    this.players.forEach((p, i) => this.send(p, { t: "room", players, you: i, cast, seat: this.cast.indexOf(p), phase: this.phase, game: this.next, ...this.rules(), paused: !!this.paused }));
  }
  // 2対2の空席にCPUを入れる。個人戦に戻したら、その時に入れたCPUだけ出ていく
  fill() { if (this.set.duo) while (this.players.length + this.cpus.length < MAX) this.join(true); else this.cpus = this.cpus.filter((c) => !c.auto); }
  join(auto) { this.cpus.push({ cpu: true, auto, name: CPU.find((n) => !this.cpus.some((c) => c.name === n)), wins: 0 }); }
  // 勝負に出ている人それぞれに送る
  deal(f) { this.cast.forEach((p, i) => { const o = !p.cpu && f(i); if (o) this.send(p, o); }); }
  on(ws, m) {
    if (m.t === "ping") return void ws.send('{"t":"pong"}');
    if (m.t === "hello") return this.hello(ws, m);
    const i = this.players.findIndex((q) => q.ws === ws);
    if (i < 0) return;
    if (m.t === "start" && (this.phase === "lobby" || this.phase === "over")) return m.game === "tama" && near(m.day) ? this.today(m.day) : this.begin(m.game, m.load);
    if (m.t === "exit") return this.exit(this.players[i]);
    if (m.t === "lobby" && (this.phase === "over" || (this.cast.includes(this.players[i]) && this.cast.some((q) => !q.cpu && !q.ws)))) return this.lobby();
    if (m.t === "alone" && this.paused && this.coop) return this.part(); // 切れた相棒を待たずに1人で続ける
    if (m.t === "ok" && this.phase === "teach") { (this.players[i].seen ||= {})[this.next] = 1; return this.taught(); }
    if (m.t === "cpu" && (this.phase === "lobby" || this.phase === "over")) { // 空いた席にCPUを入れる・外す
      if (m.on && this.players.length + this.cpus.length < MAX) this.join(false); else if (!m.on && this.cpus.splice((m.n | 0) - this.players.length, 1).length) { this.set.duo = 0; for (const c of this.cpus) c.auto = false; } // 1人外したら個人戦に戻る
      return this.sync();
    }
    if (m.t === "set" && (this.phase === "lobby" || this.phase === "over")) { // 先に部屋へ戻った人が、次の試合の決まりを選べる
      if (m.d && Object.hasOwn(GOALS, m.game)) this.set.goals[m.game] = Math.max(1, Math.min(GOALS[m.game][3], this.rules().goals[m.game] + (m.d > 0 ? 1 : -1))); if ([0, 1, 2].includes(m.size)) this.set.size = m.size; if ([0, 1, 2, 3].includes(m.wit)) this.set.wit = m.wit; if (Number.isInteger(m.devil)) this.set.devil = Math.max(1, Math.min(8, m.devil)); // devil: 魂撃ちのCPU「鬼」の段
      if ([0, 1].includes(m.rise)) this.set.rise = m.rise; if ([0, 1, 2].includes(m.len)) this.set.len = m.len; if ([0, 1].includes(m.duo)) { this.set.duo = m.duo; this.fill(); } if (PLACES.includes(m.stage)) this.set.stage = m.stage; if (FLOORS.includes(m.ground)) this.set.ground = m.ground; if (i === 0 && Number.isInteger(m.deep) && m.deep >= 0 && m.deep <= DEEPS) this.set.deep = m.deep; if (i === 0 && (m.day === 0 || near(m.day))) this.set.day = m.day; // 道連れの深さと「今日の道連れ」は部屋を作った人が選ぶ
      return this.sync();
    }
    const seat = this.cast.indexOf(this.players[i]);
    if (this.phase === "play" && seat >= 0) this.game.input(seat, m);
  }
  lobby() { this.stop(); this.phase = "lobby"; this.game = null; this.next = undefined; this.seats = []; this.cast = []; this.paused = false; this.players = this.players.filter((q) => q.ws); if (this.set.duo) this.fill(); this.sync(); }
  // 途中退出。抜けた人は部屋に戻って次を待つ。2人の勝負は残った方の勝ち、3人以上は席をCPUに渡して続ける。人が残らなければ全員で部屋に戻る
  exit(p) {
    const i = this.cast.indexOf(p); if (i < 0 || !["teach", "ready", "play"].includes(this.phase)) return;
    this.paused = false; const rest = this.cast.filter((q) => q !== p && !q.cpu), news = (cpu) => rest.forEach((q) => this.send(q, { t: "news", name: p.name, cpu }));
    if (!rest.length) return this.lobby();
    if (this.coop && this.game) return this.part(i);
    this.cast[i] = { cpu: true, name: p.name, wins: 0 };
    if (this.cast.length > 2) { this.seats[i].cpu = true; this.sync(); news(1); return this.taught(); }
    if (this.game?.leave(i)) this.finish(); else this.lobby(); news(0);
  }
  // 協力の遊び。1人抜けても残った人がそのまま続ける
  get coop() { return GAMES[this.next]?.least === 1; }
  part(i) {
    this.paused = false; this.cast.forEach((p, k) => { if (p.cpu || (i === undefined ? p.ws : k !== i)) return; this.cast[k] = { cpu: true, name: p.name, wins: 0 }; this.game.leave(k); this.deal(() => ({ t: "news", name: p.name })); });
    this.sync(); if (this.game.over) this.finish();
  }
  hello(ws, m) {
    if (this.players.some((q) => q.ws === ws)) return;
    const id = String(m.id || "");
    if (!/^[\w-]{8,40}$/.test(id)) return ws.close(1008, "id");
    const name = [...String(m.name || "").replace(/\s+/g, " ").trim()].slice(0, 8).join("") || "ななし";
    let p = this.players.find((q) => q.id === id);
    if (p) { const old = p.ws; p.ws = null; try { old?.close(4001, "replaced"); } catch {} }
    else if ((p = this.players.find((q) => !q.ws))) Object.assign(p, { id, wins: 0, seen: {} }); // 抜けた人の席に入る
    else if (this.players.length >= MAX) { ws.send('{"t":"full"}'); return ws.close(4000, "full"); }
    else if (this.phase === "teach" || this.phase === "ready" || this.phase === "play") { ws.send('{"t":"busy"}'); return ws.close(4002, "busy"); }
    else { this.players.push((p = { id, wins: 0 })); if (this.players.length + this.cpus.length > MAX) this.cpus.pop(); } // 人が来たらCPUが席をゆずる
    p.name = name; p.ws = ws; p.slim = m.slim === 1;
    this.sync();
    const i = this.cast.indexOf(p);
    if (this.phase === "teach" && i >= 0) return this.send(p, { t: "teach", game: this.next });
    if (!this.game || i < 0) return; // 勝負のあとに来た人は、次の勝負から
    this.send(p, this.intro(i, 0));
    if (this.phase === "over") this.send(p, this.result());
  }
  intro(i, wait) { return { ...this.game.intro(i), t: "begin", game: this.game.constructor.id, wait }; }
  result() { return { ...this.game.over, t: "over", game: this.game.constructor.id, tag: this.tag }; }
  begin(id, load) {
    const Game = Object.hasOwn(GAMES, id) ? GAMES[id] : null;
    const here = this.players.filter((q) => q.ws), max = Game?.seats || MAX, cpus = Game?.least ? [] : this.cpus;
    if (!Game || here.length + cpus.length < (Game.least || 2) || here.length > max) return; // 2人専用の遊びは、人が3人以上だと始められない
    this.stop(); this.players = here; this.paused = false; if (this.set.duo) this.fill();
    this.cast = [...here, ...(Game.least ? [] : this.cpus)].slice(0, max); this.load = load; this.seats = this.cast.map((p) => ({ away: false, cpu: !!p.cpu, wit: this.set.wit, deep: p.cpu && this.set.wit === 3 ? this.set.devil : 0 }));
    this.next = id; this.game = null; this.daily = 0; this.phase = "teach"; this.sync(); this.deal(() => ({ t: "teach", game: id }));
    this.timer = setTimeout(() => this.guard(() => this.launch()), 45000); this.taught();
  }
  // 今日の魂撃ち。1人だけの部屋で、その日の3人と戦う。部屋に入れたCPUと決まりはそのまま残す
  today(day) {
    const here = this.players.filter((q) => q.ws); if (here.length !== 1) return; this.stop(); this.players = here; this.paused = false;
    this.cast = [...here, ...CPU.map((name) => ({ cpu: true, name, wins: 0 }))]; this.seats = this.cast.map((p, i) => ({ away: false, cpu: !!p.cpu, wit: WIT[i], deep: 0 })); this.load = undefined;
    this.next = "tama"; this.game = null; this.daily = day; this.phase = "teach"; this.sync(); this.deal(() => ({ t: "teach", game: "tama" })); this.timer = setTimeout(() => this.guard(() => this.launch()), 45000); this.taught();
  }
  // 初めてのゲームは、全員が遊び方を見終わってから始まる
  taught() { if (this.phase === "teach" && this.cast.some((q) => q.ws) && this.cast.every((p) => p.cpu || !p.ws || p.seen?.[this.next])) this.launch(); }
  launch() {
    clearTimeout(this.timer); this.falls = 0; const id = this.next, Game = GAMES[id], { goals, ...set } = this.rules();
    this.tag = seed().toString(36); this.game = Object.assign(new Game({ seats: this.seats, seed: seed(), goal: goals[id], was: this.was, load: this.load, ...set, ...(id === "tama" && { day: this.daily || 0 }) }), brains[id]); this.was = this.game.ground || this.was;
    this.phase = "ready"; this.sync(); this.deal((i) => this.intro(i, this.game.wait));
    this.timer = setTimeout(() => this.guard(() => { this.phase = "play"; this.sync(); this.run(Game.fps); }), this.game.wait * 1000);
  }
  run(fps) {
    let last = Date.now(), acc = 0;
    this.loop = setInterval(() => this.guard(() => {
      const now = Date.now(), gone = this.cast.filter((p) => !p.cpu && !p.ws);
      // 接続が切れた人を少し待つ。戻らなければ、その人ぬきで続ける（相手がいなくなれば部屋に戻る）
      const alone = this.cast.every((p) => p.cpu || !p.ws) || (!this.coop && this.cast.length - gone.length < 2), limit = alone || this.coop ? this.hold() : 8000, wait = gone.some((p) => now - p.gone < limit);
      if (wait !== !!this.paused) { this.paused = wait; this.sync(); }
      if (wait) return void (last = now);
      if (alone) return this.lobby(); if (this.coop && gone.length) return this.part();
      this.cast.forEach((p, i) => (this.seats[i].away = !p.cpu && !p.ws));
      acc = Math.min(0.25, acc + (now - last) / 1000); last = now;
      while (acc >= 1 / fps) {
        this.game.drive(1 / fps); this.game.tick(1 / fps); acc -= 1 / fps;
        const f = this.cast.map((_, i) => this.game.frame(i));
        this.deal((i) => f[i] && { ...f[i], t: "s" });
        if (!this.game.mend) this.falls = 0; if (this.game.over) return this.finish();
      }
    }), 1000 / fps);
  }
  finish() {
    this.stop(); this.phase = "over";
    const { win, team, co } = this.game.over; if (!co) this.cast.forEach((p, i) => { if (i === win || (team && team[i] === team[win])) p.wins++; });
    this.sync(); this.deal(() => this.result());
  }
  stop() { clearTimeout(this.timer); clearInterval(this.loop); }
}

export default {
  async fetch(req, env) {
    const { pathname } = new URL(req.url);
    const room = (c) => env.ROOM.get(env.ROOM.idFromName(c));
    if (pathname === "/api/new" && req.method === "POST") {
      for (let i = 0; i < 12; i++) {
        const code = String(crypto.getRandomValues(new Uint32Array(1))[0] % 10000).padStart(4, "0");
        const { used } = await (await room(code).fetch("https://room/")).json();
        if (!used) return json({ code });
      }
      return new Response("busy", { status: 503 });
    }
    const ws = pathname.match(/^\/ws\/(\d{4})$/);
    if (ws) {
      if (req.headers.get("upgrade") !== "websocket") return new Response("websocket only", { status: 426 });
      return room(ws[1]).fetch(req);
    }
    const res = await env.ASSETS.fetch(req); return pathname === "/" && res.ok ? card(res, new URL(req.url)) : res;
  },
};
