import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
const DIR = new URL("../public/", import.meta.url), FILES = ["", "who/", "chibi/", "foe/", "scene/", "mark/", "3d/", "3d/act/", "3d/m/"].flatMap((d) => { try { return readdirSync(new URL(d, DIR)).filter((f) => f.endsWith(".js") && f !== "three.js").map((f) => d + f); } catch { return []; } }), read = (f) => readFileSync(new URL(f, DIR), "utf8");

test("画面のファイル: どれも文法が正しい", () => { for (const f of FILES) execFileSync(process.execPath, ["--check", new URL(f, DIR).pathname], { stdio: "pipe" }); });

test("画面のファイル: 取りこむ名前が、相手のファイルに必ずある", () => {
  const out = (s) => new Set([...s.matchAll(/(?:^|[;}] )export (?:async )?(?:const|let|class|function)\*? ([\w$]+)(.*)$/gm)].flatMap(([, n, rest]) => [n, ...[...rest.matchAll(/, ([\w$]+) = /g)].map((m) => m[1])]).concat([...s.matchAll(/^export const .*?\{ ([\w, ]+) \} = Math;/gm)].flatMap((m) => m[1].split(", "))).concat([...s.matchAll(/(?:^|[;}] )export \{([^}]*)\}/gm)].flatMap((m) => m[1].split(",").map((x) => x.trim().split(" as ").pop()))));
  let n = 0; for (const f of FILES) for (const [, L, from] of read(f).matchAll(/^import \{([^}]*)\} from "(\.\.?\/[\w./-]+\.js)"/gm)) { const has = out(read(new URL(from, new URL(f, DIR)))); for (const x of L.split(",").map((q) => q.trim().split(" as ")[0]).filter(Boolean)) { assert.ok(has.has(x), `${f} が ${from} の ${x} を探している`); n++; } } assert.ok(n > 100);
});

test("画面のファイル: 台の道具を読みこみ忘れて使っていない", () => { // 忘れた行に来た所で画面が止まる
  const names = ["oni-table.js", "oni-fx.js", "punk.js", "leaders.js"].flatMap((f) => [...read(f).matchAll(/^export (?:async )?function ([\w$]+)|^export const ([\w$]+) = (?:async )?\(/gm)].map((m) => m[1] || m[2])).filter((n) => n !== "$"); assert.ok(names.length > 60);
  for (const f of FILES.filter((f) => read(f).includes('from "./oni-table.js"'))) { const s = read(f).replace(/^\s*\/\/.*$/gm, ""); for (const n of names) if (new RegExp(`(^|[^.\\w$"'])${n}\\(`).test(s)) assert.match(s, new RegExp(`(import \\{[^}]*\\b${n}\\b[^}]*\\}|(const|let|function\\*?|,|\\(|\\{|async) ${n}\\b( =|\\(|,| \\}))|[({]${n}[,)}]`), `${f} に ${n} の読みこみがない`); }
});

test("画面のファイル: 指2本で拡大する書き方が残っていない", () => {
  const css = ["style.css", "oni.css"].map((f) => readFileSync(new URL(f, DIR), "utf8")).join("\n"), app = read("app.js"); assert.ok(!/touch-action:(manipulation|auto)/.test(css)); assert.match(css, /html,body\{touch-action:pan-x pan-y/); for (const t of ["gesturestart", "touchmove"]) assert.ok(app.includes(`"${t}"`), t);
});

test("画面のファイル: お守りと秘宝の絵、札の裏の絵が全部ある", async () => {
  const at = (f) => import(new URL(f, DIR)), [{ CHARM }, { RELIC }, { WHERE }, { BACK }, ...M] = await Promise.all(["oni-core.js", "michi-core.js", "feat.js", "oni-back.js", "mark/a.js", "mark/b.js", "mark/c.js", "mark/d.js", "mark/rel.js", "mark/rel2.js"].map(at)), has = Object.assign({}, ...M.map((m) => m.default));
  for (const k of [...Object.keys(CHARM), ...Object.keys(RELIC)]) assert.equal(typeof has[k], "function", k); assert.deepEqual(Object.keys(BACK).sort(), ["oni", ...Object.keys(WHERE)].sort());
});

test("画面のファイル: はじめに読む一覧がいまの取りこみと合っている(ずれたら node preload.mjs)", async () => {
  const { graph, page } = await import("../preload.mjs"), s = readFileSync(new URL("index.html", DIR), "utf8"); assert.ok(graph().length > 100); assert.ok(s === page(s), "node preload.mjs を実行"); for (const f of ["og.jpg", "icon-180.png", "icon-512.png"]) assert.ok(readFileSync(new URL(f, DIR)).length > 1e4, f); JSON.parse(readFileSync(new URL("app.webmanifest", DIR), "utf8"));
});

test("画面のファイル: 絵の片づけは1つ失敗しても続き、捨てた紙の記憶を返す", async () => {
  const { shed, purge, empty } = await import(new URL("spare.js", DIR)), log = [], old = console.error, c = { width: 9, height: 9 }, M = new Map([["a", c]]); console.error = () => log.push("e");
  shed(() => { throw Error("x"); }); shed((hard) => { log.push(hard); if (hard) empty(M); }); purge(); assert.equal(M.size, 1); purge(true); console.error = old; assert.deepEqual(log, ["e", false, "e", true]); assert.deepEqual([c.width, c.height, M.size], [0, 0, 0]);
});

test("画面のファイル: 画面をふさぐ絵は、動きの終わりの合図を待たずに外す", () => { assert.ok(!/onfinish/.test(read("michi-ui.js"))); assert.match(read("michi-ui.js"), /setTimeout\(\(\) => e\.remove\(\), ms\)/); });
