# 三途

3人で、それぞれのスマホから遊ぶ、暗い協力ゲーム集です。アプリは不要で、同じリンクを開けば遊べます。

| ゲーム | 雰囲気 | 内容 |
|---|---|---|
| むくろ | 叫ぶ | 3人で1体の骸を動かし、井戸を100m登る。左は足場、右は茨、跳は追手だけが見える |
| こっくりさん | 黙る | 3人の指で1枚の硬貨を動かし、質問の答えを綴る。最後に、だれがどれだけ動かしたかが分かる |
| ツギハギ | 描く | 3人が見た化け物を、頭・胴・足に分けて描く。縫い合わせると動き出す |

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
- `src/mukuro.js` `src/kokkuri.js` `src/tsugihagi.js` … ゲーム本体。すべてサーバー側で進み、各自に見えてよい情報だけを送る
- `public/` … スマホの画面。絵と音はその場で描画・合成する
- `fonts.sh` … 画面の文言を変えたときに、使う文字だけのフォントを作り直す

## フォント

Zen Antique と Shippori Mincho（どちらも SIL Open Font License 1.1）。ライセンス文は `public/fonts/` にあります。
