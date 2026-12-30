# python3 passage/glyphs.py LXGWWenKaiTC-Regular.ttf | node passage/build.cjs
import re
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.boundsPen import BoundsPen
import json,sys
font=TTFont(sys.argv[1])
glyphs=font.getGlyphSet()
def outline(c):
 g=glyphs[font.getBestCmap()[ord(c)]]
 a,b=SVGPathPen(glyphs),BoundsPen(glyphs)
 g.draw(a)
 g.draw(b)
 return [a.getCommands(),*b.bounds]
print(json.dumps({c:outline(c) for c in sorted(set(''.join(re.findall('[一-龥]+',open('passage/paint.cjs').read()))))}))
