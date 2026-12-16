# Genera la pantalla de inicio de iOS (iPhone 12–15): fondo #121215 y el logo (#B4A7FF) a 96 px CSS de ancho (@3x).
# Uso: python3 scripts/splash-png.py public/splash-1170x2532.png  — rehacer si cambian el logo o el acento (y el #splash de index.html)
import struct, sys, zlib
W, H = 1170, 2532
BG, FG = (0x12, 0x12, 0x15), (0xB4, 0xA7, 0xFF)
RECTS = [(96,176,48,160,12),(368,176,48,160,12),(56,216,40,80,10),(416,216,40,80,10),(144,236,224,40,8)]  # icon.svg
k = 288 / 432  # unidades del viewBox (432 de ancho) → px reales
x0, y0 = W / 2 - 216 * k, H / 2 - 96 * k  # viewBox "40 160 432 192" centrado

def inside(px, py):
    for x, y, w, h, r in RECTS:
        X, Y, Wd, Hd, R = x0 + (x - 40) * k, y0 + (y - 160) * k, w * k, h * k, r * k
        if X <= px <= X + Wd and Y <= py <= Y + Hd:
            cx = min(max(px, X + R), X + Wd - R); cy = min(max(py, Y + R), Y + Hd - R)
            if (px - cx) ** 2 + (py - cy) ** 2 <= R * R: return True
    return False

bx0, bx1, by0, by1 = int(x0) - 2, int(x0 + 432 * k) + 2, int(y0) - 2, int(y0 + 192 * k) + 2
rows = []
for py in range(H):
    row = bytearray(bytes(BG) * W)
    if by0 <= py <= by1:
        for px in range(bx0, bx1 + 1):
            cov = sum(inside(px + (i + .5) / 4, py + (j + .5) / 4) for i in range(4) for j in range(4)) / 16  # antialias 4×4
            if cov: row[px*3:px*3+3] = bytes(round(b + (f - b) * cov) for b, f in zip(BG, FG))
    rows.append(b'\0' + bytes(row))
chunk = lambda t, d: struct.pack('>I', len(d)) + t + d + struct.pack('>I', zlib.crc32(t + d))
png = b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', W, H, 8, 2, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(b''.join(rows), 9)) + chunk(b'IEND', b'')
open(sys.argv[1], 'wb').write(png)
