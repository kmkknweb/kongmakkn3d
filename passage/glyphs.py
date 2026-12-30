# python3 passage/glyphs.py LXGWWenKaiTC-Regular.ttf | node passage/build.cjs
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
print(json.dumps({'業':outline('業')}))
