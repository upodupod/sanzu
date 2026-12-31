#!/bin/sh
# 画面で使う文字だけに絞ったフォントを作り直す（文言を変えたら実行）
# 使い方: ./fonts.sh <@fontsource/reggae-one の場所> <@fontsource/zen-kaku-gothic-new の場所>
set -e
T=$(mktemp); python3 - > "$T" <<'P'
import glob
s=set(''.join(open(f,encoding='utf8').read() for f in glob.glob('public/*.html')+[f for d in ('','who/','chibi/','foe/','scene/','3d/','3d/act/','3d/m/') for f in glob.glob(f'public/{d}*.js') if not f.endswith('three.js')]+glob.glob('public/*.css')+glob.glob('src/*.js')))
s|={chr(c) for c in [*range(0x3041,0x3097),*range(0x30a1,0x30fd),*range(0x20,0x7f)]}|set('、。！？「」（）ー・…')
print(''.join(sorted(c for c in s if c>=' ')))
P
sub() { pyftsubset "$1/files/$2" $3 --flavor=woff2 --output-file=public/fonts/$4; }
sub "$1" reggae-one-japanese-400-normal.woff2 "--text-file=$T" fude.woff2
sub "$1" reggae-one-latin-400-normal.woff2 --unicodes=20-7e fude-latin.woff2
sub "$2" zen-kaku-gothic-new-japanese-700-normal.woff2 "--text-file=$T" goth.woff2
sub "$2" zen-kaku-gothic-new-latin-700-normal.woff2 --unicodes=20-7e goth-latin.woff2
rm "$T"
