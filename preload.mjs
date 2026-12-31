// はじめに要るファイルの一覧を index.html に書きこむ。数珠つなぎの読みこみを1回にまとめて、表示を早くする
// 使い方: node preload.mjs（取りこむファイルを増やしたり減らしたりしたら実行）
import { readFileSync, writeFileSync } from "node:fs";
const DIR = new URL("public/", import.meta.url), PAGE = new URL("index.html", DIR);
export function graph(from = "app.js") {
  const seen = [], go = (f) => { if (seen.includes(f)) return; seen.push(f); for (const [, p] of readFileSync(new URL(f, DIR), "utf8").matchAll(/^(?:import|export) (?:[^"]*? from )?"(\.\.?\/[\w./-]+\.js)"/gm)) go(new URL(p, new URL(f, DIR)).href.slice(DIR.href.length)); };
  go(from); return seen;
}
const tags = () => graph().map((f) => `<link rel="modulepreload" href="${f}">`).join("\n");
export const page = (s) => s.replace(/(<!-- 先読み -->\n)[\s\S]*?(<!-- ここまで -->)/, (_, a, b) => `${a}${tags()}\n${b}`);
if (process.argv[1] === new URL(import.meta.url).pathname) { writeFileSync(PAGE, page(readFileSync(PAGE, "utf8"))); console.log(graph().length); }
