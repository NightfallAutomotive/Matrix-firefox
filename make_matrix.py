"""Nightfall Matrix: a port of nightfall-os MatrixRain.tsx to a looping APNG, white on black."""
import random, numpy as np
from PIL import Image, ImageDraw, ImageFont
GLYPHS = "ｱｲｳｴｵｶｷｸｹｺｻｼｽｾｿﾀﾁﾂﾃﾄﾅﾆﾇﾈﾉﾊﾋﾌﾍﾎﾏﾐﾑﾒﾓﾔﾕﾖﾗﾘﾙﾚﾛﾜﾝ0123456789ABCDEF"
CELL, COLS, ROWS = 18, 108, 13
FPS, FRAMES = 15, 120         # 8 s seamless loop; original steps at 30 fps, so this falls at half speed
OPACITY = 0.6                 # same as the login page
FONT = "/usr/share/fonts/opentype/noto/NotoSansCJK-Regular.ttc"
random.seed(11)
# index 5 = Noto Sans Mono CJK JP
def glyph(c, cell, size):
    im = Image.new("L", (cell, cell))
    ImageDraw.Draw(im).text((cell/2, cell/2), c, 255, ImageFont.truetype(FONT, size, index=5), anchor="mm")
    return np.asarray(im, np.float32)
A = [glyph(c, CELL, CELL - 4) for c in GLYPHS]
drops, cells = [], []
for _ in range(COLS):
    speed, length = 0.25 + random.random() * 0.45, 8 + random.randrange(18)
    period = 60 if speed * 60 >= ROWS + length else 120
    length = min(length, int(speed * period) - ROWS)
    drops.append((speed, length, period, random.randrange(period)))
    cells.append([sorted((random.randrange(FRAMES), random.randrange(len(A))) for _ in range(random.choice([1, 1, 2]))) for _ in range(ROWS)])
def char(seq, t):
    cur = seq[-1][1]
    for at, g in seq:
        if t >= at: cur = g
    return cur
frames = []
for t in range(FRAMES):
    a = np.zeros((ROWS * CELL, COLS * CELL), np.uint8)
    for c, (speed, length, period, off) in enumerate(drops):
        top = int(speed * ((t + off) % period))
        for i in range(length):
            r = top - i
            if 0 <= r < ROWS:
                alpha = OPACITY * (0.9 if i == 0 else 0.7 * (1 - i / length))
                a[r*CELL:(r+1)*CELL, c*CELL:(c+1)*CELL] = A[char(cells[c][r], t)] * alpha
    frames.append(Image.fromarray(a // 6 * 6))
frames[0].save("theme/images/matrix.png", save_all=True, append_images=frames[1:], duration=1000 / FPS, loop=0)
ic = np.zeros((128, 128), np.uint8)
for c, h in enumerate([2, 3, 1, 3]):
    for i in range(h + 1):
        ic[(h-i)*32:(h-i+1)*32, c*32:(c+1)*32] = glyph(random.choice(GLYPHS), 32, 27) * [1, .6, .35, .18][i]
Image.fromarray(ic).save("theme/images/icon.png")
