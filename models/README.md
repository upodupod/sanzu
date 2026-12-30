# 3Dモデル置き場

ゲーム本体（`public/`）からは読みこまない保管場所です。使うときに、必要なファイルを `public/` へ写してください。

| ファイル | 中身 |
|---|---|
| `look.js` | 墨の線で縁どる描き方と、7人のキャラ（羅刹・玉藻・骸・河童・百目・隠神・絡新婦）。`new Doll("oni")` で1人できる |
| `stage.js` | 5人の席、身ぶり（話す・汗・指さす・手をのばす・倒れる）、部屋4つ、カメラ、火の粉 |
| `fune/` | 舟幽霊の試作。舟と川、ひしゃく、幽霊の手 |
| `zashiki/` | 座敷の4番勝負の試作。死札、残り火、狐狗狸さん、百物語 |
| `lib/` | three.js 0.170（MIT License） |

## 見かた

```
npx http-server . -p 8000
```

- 一覧: http://localhost:8000/models/
- 舟幽霊: http://localhost:8000/models/fune/
- 座敷の4番勝負: http://localhost:8000/models/zashiki/
