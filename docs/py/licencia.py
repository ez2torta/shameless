#!/usr/bin/env python3
"""Pone licencia.png (identidad.py) en el sector de arranque, en el formato MR de la consola.

    licencia.py <ip.bin> <licencia.png> <salida>"""
import struct
import sys

from PIL import Image

ip = bytearray(open(sys.argv[1], 'rb').read())
im = Image.open(sys.argv[2]).convert('RGB')
b = im.tobytes()
colores, puntos = {}, bytearray()
for i in range(0, len(b), 3):
    puntos.append(colores.setdefault(b[i:i + 3], len(colores)))
assert len(colores) <= 128, 'demasiados colores'
sale, i = bytearray(), 0
while i < len(puntos):
    n = 1
    while i + n < len(puntos) and puntos[i + n] == puntos[i] and n < 0x17f:
        n += 1
    if n > 0xff:
        sale += bytes((0x82, 0x80 | n - 0x100))
    elif n > 0x7f:
        sale += bytes((0x81, n))
    elif n > 1:
        sale.append(0x80 | n)
    sale.append(puntos[i])
    i += n
desde = 30 + 4 * len(colores)
mr = b'MR' + struct.pack('<7I', desde + len(sale), 0, desde, *im.size, 0, len(colores))
mr += b''.join(bytes((c[2], c[1], c[0], 0)) for c in colores) + sale
assert len(mr) <= 8192, 'imagen muy grande'
ip[0x3820:0x3820 + 8192] = mr.ljust(8192, b'\0')
open(sys.argv[3], 'wb').write(ip)
