# 古文ドリル（kobun-drill）

6つのドリルを1つのPWAにまとめたものです。生徒がインストールするのはこのフォルダ直下の「古文ドリル」1つだけです。

## 構成
```
index.html            ハブ（6つのドリルの入口）
manifest.webmanifest  sw.js  icon-*.png     インストール用（ここだけ）
shared/core.js        全ドリル共通のエンジン（出題・採点・復習・記録の書き出し/読み込み）
shared/core.css       全ドリル共通のデザイン
shared/gen-words.js   頻出112・入試注目64 共通の問題づくり
tango70/ hinshutsu112/ tango64/ nyushi/ renbetsu/ keigo/
   data.js  gen.js(または shared/gen-words.js)  main.js  theme.css  index.html
```
並び順：単語70 → 頻出112 → 単語64 → 入試64 → 連語 → 敬語

## 公開（GitHub Pages）
1. このフォルダの中身をリポジトリ直下に置く（リポジトリ名は自由。パスはすべて相対）。
2. Settings → Pages → Branch: main / (root)。
3. 公開URLを生徒に配る。ホーム画面に追加するのは1回だけ。

## 更新したあとに
- `sw.js` の `const C='kobun-drill-v1'` の数字を上げると、全端末のキャッシュが入れ替わります。
- ファイルを増減したときは `sw.js` の FILES も更新してください。

## 問題を足す・直す
- 各フォルダの `data.js` を編集するだけです（形式は今までどおり）。
- 色は各フォルダの `theme.css` の `--acc` だけで変えられます。
