"""Merges the chunks of one Japanese face and keeps ASCII, Latin-1 and JIS X 0208 (levels 1 and 2)."""
import glob
import os
import sys
import tempfile

from fontTools import subset
from fontTools.merge import Merger
from fontTools.ttLib import TTFont

src, out = sys.argv[1], sys.argv[2]

# ASCII, Latin-1, then every character that EUC-JP decodes from a two-byte code: the whole JIS X 0208 set.
chars = set(map(chr, range(0x20, 0x7F))) | set(map(chr, range(0xA0, 0x100)))
for lead in range(0xA1, 0xFF):
    for trail in range(0xA1, 0xFF):
        try:
            chars.add(bytes([lead, trail]).decode("euc_jp"))
        except UnicodeDecodeError:
            pass
unicodes = sorted(ord(c) for c in chars if len(c) == 1)

def options():
    opts = subset.Options()
    # Kerning and vertical forms only: the locale features (locl, ccmp) would add some 7,000 glyphs.
    opts.layout_features = ["kern", "palt", "vert", "vrt2"]
    opts.hinting = False
    opts.name_IDs = ["*"]
    opts.notdef_outline = True
    return opts

parts = []
tmp = tempfile.mkdtemp()
for i, path in enumerate(sorted(glob.glob(os.path.join(src, "*.ttf")))):
    font = TTFont(path)
    cmap = font.getBestCmap()
    wanted = [u for u in unicodes if u in cmap]
    if not wanted:
        continue
    subsetter = subset.Subsetter(options())
    subsetter.populate(unicodes=wanted)
    subsetter.subset(font)
    part = os.path.join(tmp, f"part{i:03d}.ttf")
    font.save(part)
    parts.append(part)
merged = Merger().merge(parts)
merged.save(out + ".merged")

# Drop the glyphs that the merge left unreachable.
font = TTFont(out + ".merged")
subsetter = subset.Subsetter(options())
subsetter.populate(unicodes=unicodes)
subsetter.subset(font)
font.save(out)
os.remove(out + ".merged")
print(out, os.path.getsize(out))
