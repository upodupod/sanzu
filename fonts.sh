#!/bin/sh
# 画面で使う文字だけに絞ったフォントを作り直す（文言を変えたら実行）
# 使い方: ./fonts.sh <@fontsource/zen-antique の場所> <@fontsource/shippori-mincho の場所>
set -e
T=$(mktemp); python3 - > "$T" <<'P'
import glob
s=set(''.join(open(f,encoding='utf8').read() for f in glob.glob('public/*.html')+glob.glob('public/*.js')+glob.glob('src/*.js')))
s|={chr(c) for c in [*range(0x3041,0x3097),*range(0x30a1,0x30fd),*range(0x20,0x7f)]}|set('、。！？「」（）ー・…')
print(''.join(sorted(c for c in s if c>=' ')))
P
pyftsubset "$1/files/zen-antique-japanese-400-normal.woff2" --text-file="$T" --flavor=woff2 --output-file=public/fonts/zen.woff2
pyftsubset "$2/files/shippori-mincho-japanese-700-normal.woff2" --text-file="$T" --flavor=woff2 --output-file=public/fonts/mincho.woff2
pyftsubset "$1/files/zen-antique-latin-400-normal.woff2" --unicodes=20-7e --flavor=woff2 --output-file=public/fonts/zen-latin.woff2
pyftsubset "$2/files/shippori-mincho-latin-700-normal.woff2" --unicodes=20-7e --flavor=woff2 --output-file=public/fonts/mincho-latin.woff2
rm "$T"
