#!/usr/bin/env python3
"""El titulo del attract, listo para la Dreamcast (pide Pillow).

    titulo.py <Data/logos/KoF2002_Logo.png> <salida/titulo.565>

640x512 en RGB565, fila por fila: arriba el logo en 640x480 y en las 32 filas de abajo el
PRESS START, que titulo.h pone encima y apaga. Es arte del juego: no va al repositorio."""
import struct
import sys

from PIL import Image

LETRAS = {'P': (0x1e, 0x11, 0x11, 0x1e, 0x10, 0x10, 0x10), 'R': (0x1e, 0x11, 0x11, 0x1e, 0x14, 0x12, 0x11),
          'E': (0x1f, 0x10, 0x10, 0x1e, 0x10, 0x10, 0x1f), 'S': (0x0f, 0x10, 0x10, 0x0e, 0x01, 0x01, 0x1e),
          'T': (0x1f, 0x04, 0x04, 0x04, 0x04, 0x04, 0x04), 'A': (0x0e, 0x11, 0x11, 0x1f, 0x11, 0x11, 0x11)}
im = Image.open(sys.argv[1]).convert('RGBA')
im = Image.alpha_composite(Image.new('RGBA', im.size, (0, 0, 0, 255)), im).convert('RGB')
hoja = Image.new('RGB', (640, 512))
hoja.paste(im.resize((640, 480), Image.LANCZOS), (0, 0))
texto = 'PRESS START'
for i, letra in enumerate(texto):
    for fila, bits in enumerate(LETRAS.get(letra, ())):
        for col in range(5):
            if bits >> (4 - col) & 1:
                x = (640 - len(texto) * 24 + 4) // 2 + i * 24 + col * 4
                hoja.paste((235, 240, 255), (x, 482 + fila * 4, x + 4, 486 + fila * 4))
b = hoja.tobytes()
with open(sys.argv[2], 'wb') as f:
    f.write(struct.pack('<%dH' % (len(b) // 3), *(b[i] >> 3 << 11 | b[i + 1] >> 2 << 5 | b[i + 2] >> 3 for i in range(0, len(b), 3))))
