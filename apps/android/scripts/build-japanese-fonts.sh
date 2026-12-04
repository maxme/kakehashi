#!/usr/bin/env bash
# Rebuilds the three Japanese typefaces bundled in app/src/main/res/font: Noto Sans JP, Noto Serif JP and
# Zen Maru Gothic, Regular (400), subset to ASCII, Latin-1, kana, punctuation and every JIS X 0208 character
# (levels 1 and 2, about 7,000 characters). The sources are the static 400 builds published on npm by
# Fontsource (SIL Open Font License). Needs node/npm, python3 with fonttools and brotli.
set -euo pipefail
here="$(cd "$(dirname "$0")" && pwd)"
work="$(mktemp -d)"
trap 'rm -rf "$work"' EXIT
res="$here/../app/src/main/res/font"

fetch() { # fontsource package, output directory for the woff2 files
  mkdir -p "$work/$1" && (cd "$work/$1" && npm pack "@fontsource/$1@5.3.1" -s >/dev/null && tar xzf ./*.tgz)
  python3 "$here/fonts/to_ttf.py" "$work/$1/package/files" "$work/$1/ttf"
}

fetch noto-sans-jp
fetch noto-serif-jp
fetch zen-maru-gothic

python3 "$here/fonts/subset_jis.py" "$work/noto-sans-jp/ttf" "$res/noto_sans_jp.ttf"
python3 "$here/fonts/subset_jis.py" "$work/noto-serif-jp/ttf" "$res/noto_serif_jp.ttf"
python3 "$here/fonts/subset_jis.py" "$work/zen-maru-gothic/ttf" "$res/zen_maru_gothic.ttf"
ls -l "$res"
