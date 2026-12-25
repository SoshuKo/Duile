# デューレイ

スマホとPCのブラウザで遊べる3D格闘ゲームです。**https://soshuko.github.io/Duile/** で遊べます。

剛直・柔和・狂暴・無心・中庸 序・中庸 改・真の中庸・廻焔の八つの構えと、エクストラのガナリ・コト・サテラ・ミオ・セリア・サヤ（戦闘中にツキヨモズと入れ替わる）・カクヤで、一対一の三本勝負をします。

## 手元で動かす

ビルドは要りません。ファイルを直接開くと音が読み込めないので、簡単なサーバーを立てて開きます。

```sh
python3 -m http.server 8000
```

ブラウザで `http://localhost:8000` を開きます。WebGL2 に対応したブラウザが必要です。

## 操作

| 操作 | スマホ | キーボード |
|---|---|---|
| 移動 | 左のスティック | W A S D / 矢印 |
| 弱 | 弱 | J |
| 強 | 強 | K |
| 守り | 守 | L |
| 構えの技 | 右上の黒いボタン | I |
| 避ける | 避 | Space |
| 見回す | 画面をなぞる | ドラッグ |
| 一時停止 | 上の一時停止 | Esc |

相手の強さは稽古・初級・中級・上級・達人の五段階です。「観戦する」でCPU同士の対戦を観られます。

## ファイル

| ファイル | 中身 |
|---|---|
| `index.html` | 画面とスタイル |
| `game.js` | 構え、技、判定、CPU、操作、カメラ |
| `rig.js` | 骨格、姿勢、布の動き |
| `render.js` | WebGL2 の描画 |
| `model.js` | キャラクターの3Dモデル（自動生成） |
| `knives.js` | ナイフ・銃・賽子の3Dモデル（自動生成） |
| `snd/` | 曲、効果音、読み上げ |
| `icon*.png` `og.jpg` | アイコンと、リンクを共有したときの絵 |
| `sitemap.xml` `robots.txt` `llms.txt` `feed.xml` `manifest.webmanifest` `404.html` | 検索・共有・ホーム画面追加のためのサイト整備 |
| `tools/` | 3Dモデルを作るスクリプト |

## 3Dモデルを作り直す

```sh
pip install numpy scipy scikit-image shapely fast-simplification
./tools/build.sh
```

`model.js` と `knives.js` が書き出されます。

## 音

- 読み上げ：VOICEVOX：青山龍星
- 曲：チルな日常
