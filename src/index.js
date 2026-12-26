import { DurableObject } from "cloudflare:workers";
import { MukuroGame } from "./mukuro.js";
import { Kokkuri } from "./kokkuri.js";
import { Tsugihagi } from "./tsugihagi.js";

const MAX = 3, FPS = 30, GAMES = { mukuro: MukuroGame, kokkuri: Kokkuri, tsugihagi: Tsugihagi };
const json = (o) => Response.json(o, { headers: { "cache-control": "no-store" } });
const seed = () => crypto.getRandomValues(new Uint32Array(1))[0];

// 合言葉ひとつにつき部屋がひとつ。ゲームは全部この中（サーバー側）で進む
export class Room extends DurableObject {
  constructor(ctx, env) { super(ctx, env); this.reset(); }
  reset() {
    this.stop(); this.players = []; // {id, name, ws}
    this.phase = "lobby"; // lobby | ready | play | over
    this.game = null; this.rounds = {}; this.best = {};
  }
  async fetch(req) {
    if (req.headers.get("upgrade") !== "websocket") return json({ used: this.players.some((p) => p.ws) });
    const [client, ws] = Object.values(new WebSocketPair());
    ws.accept();
    const drop = () => {
      const i = this.players.findIndex((q) => q.ws === ws);
      if (i < 0) return;
      this.players[i].ws = null;
      this.game?.drop(i);
      if (this.phase === "lobby") this.players.splice(i, 1);
      if (!this.players.some((q) => q.ws)) this.reset(); else this.sync();
    };
    ws.addEventListener("close", drop);
    ws.addEventListener("error", drop);
    ws.addEventListener("message", (e) => {
      if (typeof e.data !== "string" || e.data.length > 120000) return;
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m && typeof m === "object") this.on(ws, m);
    });
    return new Response(null, { status: 101, webSocket: client });
  }
  send(p, o) { try { p.ws?.send(JSON.stringify(o)); } catch {} }
  each(f) { this.players.forEach((p, i) => this.send(p, f(i))); }
  sync() {
    const players = this.players.map((p, i) => ({ name: p.name, on: !!p.ws, roles: this.game?.roles(i) || [] }));
    this.each((i) => ({ t: "room", players, you: i, phase: this.phase, game: this.game?.constructor.id }));
  }
  on(ws, m) {
    if (m.t === "ping") return void ws.send('{"t":"pong"}');
    if (m.t === "hello") return this.hello(ws, m);
    const i = this.players.findIndex((q) => q.ws === ws);
    if (i < 0) return;
    if (m.t === "start" && (this.phase === "lobby" || this.phase === "over")) return this.begin(m.game);
    if (m.t === "lobby" && (this.phase === "over" || this.players.some((q) => !q.ws))) {
      this.stop(); this.phase = "lobby"; this.game = null; this.players = this.players.filter((q) => q.ws);
      return this.sync();
    }
    if (this.phase !== "play") return;
    if (this.game.input(i, m) && !this.game.over) this.each(() => ({ t: "state", ...this.game.state() }));
    if (this.game.over) this.finish();
  }
  hello(ws, m) {
    if (this.players.some((q) => q.ws === ws)) return;
    const id = String(m.id || "");
    if (!/^[\w-]{8,40}$/.test(id)) return ws.close(1008, "id");
    const name = [...String(m.name || "").replace(/\s+/g, " ").trim()].slice(0, 8).join("") || "ななし";
    let p = this.players.find((q) => q.id === id);
    if (p) { const old = p.ws; p.ws = null; try { old?.close(4001, "replaced"); } catch {} }
    else if ((p = this.players.find((q) => !q.ws))) p.id = id; // 途中で抜けた人の席に入る
    else if (this.players.length >= MAX) { ws.send('{"t":"full"}'); return ws.close(4000, "full"); }
    else if (this.phase !== "lobby") { ws.send('{"t":"busy"}'); return ws.close(4002, "busy"); }
    else this.players.push((p = { id }));
    p.name = name; p.ws = ws;
    this.sync();
    if (!this.game) return;
    this.send(p, this.intro(this.players.indexOf(p), 0));
    if (this.phase === "over") this.send(p, this.result());
  }
  intro(i, wait) { return { ...this.game.intro(i), t: "begin", game: this.game.constructor.id, wait }; }
  result() { const id = this.game.constructor.id; return { ...this.game.result(), t: "over", game: id, best: this.best[id] }; }
  begin(id) {
    const Game = Object.hasOwn(GAMES, id) ? GAMES[id] : null;
    if (!Game) return;
    this.stop();
    const again = this.game?.constructor === Game ? this.game : null;
    this.players = this.players.filter((q) => q.ws);
    const round = this.rounds[id] || 0; this.rounds[id] = round + 1;
    this.game = new Game({ n: this.players.length, round, seed: seed(), last: again });
    this.phase = this.game.wait ? "ready" : "play";
    this.sync(); this.each((i) => this.intro(i, this.game.wait));
    if (this.game.wait) this.timer = setTimeout(() => { this.phase = "play"; this.sync(); this.run(); }, this.game.wait * 1000);
    else this.timer = setTimeout(() => { this.game.expire(); this.finish(); }, this.game.deadline * 1000);
  }
  run() {
    let last = Date.now(), acc = 0;
    this.loop = setInterval(() => {
      const now = Date.now();
      acc = Math.min(0.2, acc + (now - last) / 1000); last = now;
      if (this.players.some((p) => !p.ws)) { acc = 0; return; } // 誰か落ちたら止めて待つ
      let moved = false;
      while (acc >= 1 / FPS) { this.game.tick(1 / FPS); acc -= 1 / FPS; moved = true; }
      if (moved) this.each((i) => ({ t: "s", ...this.game.frame(i) }));
      if (this.game.over) this.finish();
    }, 1000 / FPS);
  }
  finish() {
    this.stop(); this.phase = "over";
    const id = this.game.constructor.id;
    if (this.game.score !== undefined) this.best[id] = Math.max(this.best[id] || 0, this.game.score);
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
