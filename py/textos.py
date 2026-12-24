#!/usr/bin/env python3
"""Parte Data/strings.txt para el disco de Dreamcast.

  textos.py <strings.txt original> <carpeta Data del disco>

El juego carga el archivo entero al arrancar y se queda con 670 KB de RAM. Casi todo es la
lista de movimientos, que dibuja el port, y los desafios, que esta version no tiene: van a
movimientos.txt (comandos.c) o se quitan.
"""
import os
import sys

FUERA = ('SkillsMenu', 'XUIChallengeDesc', 'XuiHowToPlay', 'XuiLiveGameLobby',
         'XuiLiveGameList', 'XuiLeaderboards')
texto = open(sys.argv[1], encoding='utf-16', newline='').read()
quedan, lista, clase = [], [], ''
for n, linea in enumerate(texto.split('\n')):
    c = linea.split('\t')
    if len(c) > 1 and (c[0] or c[1]):
        clase = c[1]
    if n < 3 or clase == 'SkillsMenu':
        lista.append(linea)
    if n < 3 or clase not in FUERA:
        quedan.append(linea)
for nombre, lineas in (('strings.txt', quedan), ('movimientos.txt', lista)):
    ruta = os.path.join(sys.argv[2], nombre)
    if os.path.exists(ruta):
        os.remove(ruta)
    with open(ruta, 'wb') as f:
        f.write(('\ufeff' + '\n'.join(lineas)).encode('utf-16-le'))
    print(nombre, os.path.getsize(ruta))
