import { DurableObject } from "cloudflare:workers";
import { Kage } from "./kage.js";
import { Oni } from "./oni.js";
import { Doku } from "./doku.js";

const MAX = 3, GAMES = { kage: Kage, oni: Oni, doku: Doku };
const json = (o) => Response.json(o, { headers: { "cache-control": "no-store" } });
const seed = () => crypto.getRandomValues(new Uint32Array(1))[0];

// 合言葉ひとつにつき部屋がひとつ。勝負は全部この中（サーバー側）で進む
export class Room extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.reset(); }
  reset() {
    this.stop(); this.players = []; // {id, name, ws, wins}
    this.phase = "lobby"; // lobby | ready | play | over
    this.game = null; this.seats = [];
  }
  async fetch(req) {
    if (req.headers.get("upgrade") !== "websocket") return json({ used: this.players.length > 0 });
    const [client, ws] = Object.values(new WebSocketPair());
    ws.accept();
    const drop = () => {
      const i = this.players.findIndex((q) => q.ws === ws);
      if (i < 0) return;
      Object.assign(this.players[i], { ws: null, gone: Date.now() });
      if (this.phase === "lobby") this.players.splice(i, 1);
      if (this.players.some((q) => q.ws)) return this.sync();
      // 全員いなくなっても、電波が切れただけかもしれないので少し待つ
      clearTimeout(this.empty); this.empty = setTimeout(() => this.players.some((q) => q.ws) || this.reset(), this.phase === "lobby" ? 0 : 20000);
    };
    ws.addEventListener("close", drop);
    ws.addEventListener("error", drop);
    ws.addEventListener("message", (e) => {
      if (typeof e.data !== "string" || e.data.length > 2048) return;
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m && typeof m === "object") this.on(ws, m);
    });
    return new Response(null, { status: 101, webSocket: client });
  }
  send(p, o) { try { p.ws?.send(JSON.stringify(o)); } catch {} }
  each(f) { this.players.forEach((p, i) => { const o = f(i); if (o) this.send(p, o); }); }
  sync() {
    const players = this.players.map((p) => ({ name: p.name, on: !!p.ws, wins: p.wins }));
    this.each((i) => ({ t: "room", players, you: i, phase: this.phase, game: this.game?.constructor.id, seats: this.seats.length, paused: !!this.paused }));
  }
  on(ws, m) {
    if (m.t === "ping") return void ws.send('{"t":"pong"}');
    if (m.t === "hello") return this.hello(ws, m);
    const i = this.players.findIndex((q) => q.ws === ws);
    if (i < 0) return;
    if (m.t === "start" && (this.phase === "lobby" || this.phase === "over")) return this.begin(m.game);
    if (m.t === "lobby" && (this.phase === "over" || this.players.some((q) => !q.ws))) return this.lobby();
    if (this.phase === "play") this.game.input(i, m);
  }
  lobby() { this.stop(); this.phase = "lobby"; this.game = null; this.seats = []; this.paused = false; this.players = this.players.filter((q) => q.ws); this.sync(); }
  hello(ws, m) {
    if (this.players.some((q) => q.ws === ws)) return;
    const id = String(m.id || "");
    if (!/^[\w-]{8,40}$/.test(id)) return ws.close(1008, "id");
    const name = [...String(m.name || "").replace(/\s+/g, " ").trim()].slice(0, 8).join("") || "ななし";
    let p = this.players.find((q) => q.id === id);
    if (p) { const old = p.ws; p.ws = null; try { old?.close(4001, "replaced"); } catch {} }
    else if ((p = this.players.find((q) => !q.ws))) Object.assign(p, { id, wins: 0 }); // 抜けた人の席に入る
    else if (this.players.length >= MAX) { ws.send('{"t":"full"}'); return ws.close(4000, "full"); }
    else if (this.phase === "ready" || this.phase === "play") { ws.send('{"t":"busy"}'); return ws.close(4002, "busy"); }
    else this.players.push((p = { id, wins: 0 }));
    p.name = name; p.ws = ws;
    this.sync();
    const i = this.players.indexOf(p);
    if (!this.game || i >= this.seats.length) return; // 勝負のあとに来た人は、次の勝負から
    this.send(p, this.intro(i, 0));
    if (this.phase === "over") this.send(p, this.result());
  }
  intro(i, wait) { return { ...this.game.intro(i), t: "begin", game: this.game.constructor.id, wait }; }
  result() { return { ...this.game.over, t: "over", game: this.game.constructor.id }; }
  begin(id) {
    const Game = Object.hasOwn(GAMES, id) ? GAMES[id] : null;
    const here = this.players.filter((q) => q.ws);
    if (!Game || here.length < 2) return;
    this.stop(); this.players = here; this.paused = false;
    this.seats = here.map(() => ({ away: false }));
    this.game = new Game({ seats: this.seats, seed: seed() });
    this.phase = "ready"; this.sync(); this.each((i) => this.intro(i, this.game.wait));
    this.timer = setTimeout(() => { this.phase = "play"; this.sync(); this.run(Game.fps); }, this.game.wait * 1000);
  }
  run(fps) {
    let last = Date.now(), acc = 0;
    this.loop = setInterval(() => {
      const now = Date.now(), gone = this.players.filter((p) => !p.ws);
      // 接続が切れた人を少し待つ。戻らなければ、その人ぬきで続ける（相手がいなくなれば部屋に戻る）
      const alone = this.players.length - gone.length < 2, limit = alone ? 20000 : 8000, wait = gone.some((p) => now - p.gone < limit);
      if (wait !== !!this.paused) { this.paused = wait; this.sync(); }
      if (wait) return void (last = now);
      if (alone) return this.lobby();
      this.players.forEach((p, i) => (this.seats[i].away = !p.ws));
      acc = Math.min(0.25, acc + (now - last) / 1000); last = now;
      while (acc >= 1 / fps) {
        this.game.tick(1 / fps); acc -= 1 / fps;
        const f = this.players.map((_, i) => this.game.frame(i));
        this.each((i) => f[i] && { ...f[i], t: "s" });
        if (this.game.over) return this.finish();
      }
    }, 1000 / fps);
  }
  finish() {
    this.stop(); this.phase = "over";
    const w = this.players[this.game.over.win]; if (w) w.wins++;
    this.sync(); this.each(() => this.result());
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
    return env.ASSETS.fetch(req);
  },
};
