#!/usr/bin/env python3
"""Las imagenes con que la Dreamcast presenta el disco, sacadas del logo de la copia moderna.

    identidad.py <Data> <salida>

Deja <salida>/0GDTEX.PVR (256x256, la que muestran el menu de la consola y los de GDEMU: portada.png,
o el logo si no esta) y
<salida>/licencia.png (la de la pantalla de licencia). Necesita Pillow. El dibujo del icono de
la VMU y el de su pantallita estan en marca.h.
"""
import os
import struct
import sys

from PIL import Image

data, salida = sys.argv[1:3]
logo = Image.open(f'{data}/logos/KoF2002_Logo.png').convert('RGBA')
logo = Image.alpha_composite(Image.new('RGBA', logo.size, (0, 0, 0, 255)), logo).convert('RGB')
logo = logo.crop((50, 32, 630, 288))            # sin el pie de derechos

caja = Image.new('RGB', (256, 256))
for y in range(256):                            # fondo: de azul noche a negro
    k = 1 - abs(y - 128) / 128
    caja.paste((int(6 * k), int(14 * k), int(58 * k)), (0, y, 256, y + 1))
chico = logo.resize((248, 248 * logo.height // logo.width), Image.LANCZOS)
fondo = caja.crop((4, 128 - chico.height // 2, 4 + chico.width, 128 - chico.height // 2 + chico.height))
# El logo viene sobre negro: se suma al fondo en vez de taparlo.
from PIL import ImageChops
caja.paste(ImageChops.lighter(fondo, chico), (4, 128 - chico.height // 2))

portada = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'portada.png')
if os.path.exists(portada):
    caja = Image.open(portada).convert('RGB').resize((256, 256), Image.LANCZOS)


def entrelazar(x, y):
    return sum((y >> i & 1) << 2 * i | (x >> i & 1) << 2 * i + 1 for i in range(8))


puntos = [0] * 65536
for y in range(256):
    for x in range(256):
        r, g, b = caja.getpixel((x, y))
        puntos[entrelazar(x, y)] = r >> 3 << 11 | g >> 2 << 5 | b >> 3
with open(f'{salida}/0GDTEX.PVR', 'wb') as f:
    f.write(struct.pack('<4sIII', b'GBIX', 8, 0, 0))
    f.write(struct.pack('<4sIBBHHH', b'PVRT', 8 + 131072, 1, 1, 0, 256, 256))      # RGB565, twiddled
    f.write(struct.pack('<65536H', *puntos))

mr = Image.new('RGB', (200, 88), (0, 0, 0))
g = logo.resize((192, 192 * logo.height // logo.width), Image.LANCZOS)
mr.paste(g, (4, (88 - g.height) // 2))
mr.quantize(64, dither=Image.Dither.NONE).convert('RGB').save(f'{salida}/licencia.png')
caja.save(f'{salida}/0gdtex_vista.png')
