# 三途

2人か3人で、それぞれのスマホから戦う、暗い対戦ゲーム集です。アプリは不要で、同じリンクを開けば遊べます。

| ゲーム | ひとことで | 内容 |
|---|---|---|
| 影踏み | 奪う | 線で囲んだ土地が自分のものになる。途中の線を踏まれると死に、土地をすべて奪われる。100秒勝負 |
| 鬼火 | 焼く | 火の玉で棺をこわし、お札で強くなって相手を焼く。2本先取 |
| 毒杯 | 騙す | 札を伏せて出し、嘘をつき、見抜く。負けた人は6つの杯から1つ飲む。ひとつは毒 |

## 手元で動かす

```sh
npm install
npm run dev    # http://localhost:8787
npm test
```

## 公開する

Cloudflare Workers と Durable Objects（SQLite）で動きます。

```sh
npm run deploy
```

## 構成

- `src/index.js` … 部屋と通信。合言葉ごとに Durable Object がひとつ
- `src/kage.js` `src/oni.js` `src/doku.js` … ゲーム本体。すべてサーバー側で進み、手札などは本人にだけ送る
- `public/shared.js` … サーバーとスマホで共通の移動計算。スマホ側で先に動かし、通信の遅れを隠す
- `test/bots.js` … 自動対戦のテスト用。ゲームには入っていない
- `public/` … スマホの画面。絵と音はその場で描画・合成する
- `fonts.sh` … 画面の文言を変えたときに、使う文字だけのフォントを作り直す

## フォント

Zen Antique と Shippori Mincho（どちらも SIL Open Font License 1.1）。ライセンス文は `public/fonts/` にあります。
