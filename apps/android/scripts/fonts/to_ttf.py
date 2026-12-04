"""Converts the Fontsource woff2 files of Regular (400) to TrueType, one per subset chunk."""
import glob
import os
import sys

from fontTools.ttLib import TTFont

src, dst = sys.argv[1], sys.argv[2]
os.makedirs(dst, exist_ok=True)
for path in sorted(glob.glob(os.path.join(src, "*-400-normal.woff2"))):
    font = TTFont(path)
    font.flavor = None
    font.save(os.path.join(dst, os.path.basename(path).replace(".woff2", ".ttf")))
