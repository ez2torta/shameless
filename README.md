# shameless

*The King of Fighters 2002 Unlimited Match* corriendo en **Dreamcast**, **Switch** y **PS3**. Es un port casero, gratis y en beta.

**Va a tener bugs.** Si encuentras uno, cuéntalo en [Issues](https://github.com/ez2torta/shameless/issues).

*English below.*

## Qué necesitas

- Una copia legal del juego en PC. Sirve la versión actual de Steam.
- Chrome o Edge en un computador, con internet y unos 2 GB libres.
- Tu consola lista para correr homebrew: GDEMU o similar en Dreamcast, Homebrew Menu en Switch, HEN o CFW en PS3.

Aquí no hay gráficos, música ni videos del juego: el builder los toma de tu copia.

## Cómo se arma

1. Abre el builder: **https://ez2torta.github.io/shameless/**
2. Elige tu consola.
3. Elige la carpeta `Data` del juego. En Steam: clic derecho en el juego, Administrar, Ver archivos locales.
4. Aprieta "Elegir dónde guardarlo y armar" y crea una carpeta nueva.

Todo pasa en tu computador, no se sube nada. En un PC de 12 hilos tarda unos 4 minutos; en uno más modesto, más.

## Cómo se instala

| Consola | Qué hacer |
|---|---|
| Dreamcast | Copia los cuatro archivos de `kof2002um-gdi/` juntos a una carpeta numerada de la SD del GDEMU. También abre `disc.gdi` en Flycast. |
| Switch | Copia `switch/` y `kofj/` a la raíz de la SD y abre el juego desde el Homebrew Menu. |
| PS3 | Instala el PKG y copia `kofj/` a la raíz de un USB FAT32. El PKG está por ahora en [kof02um-ps3](https://github.com/ez2torta/kof02um-ps3/releases). |

## En qué está

- **Dreamcast:** se juega el arcade completo en una consola real, casi siempre a 60 fps. Opciones y botones se guardan en la VMU.
- **Switch y PS3:** jugables, también en beta.
- Todavía no hay CDI para quemar en CD desde el builder.

## Para reportar un bug

Di qué consola usas, cómo cargas el juego (GDEMU, CD, emulador), qué estabas haciendo y, si puedes, agrega una foto o video. No subas archivos del juego.

---

## English

A free, homebrew beta port of *The King of Fighters 2002 Unlimited Match* for **Dreamcast**, **Switch** and **PS3**. Expect bugs, and please report them in [Issues](https://github.com/ez2torta/shameless/issues).

1. You need a legal PC copy (the current Steam version works) and desktop Chrome or Edge.
2. Open the builder (in Spanish): **https://ez2torta.github.io/shameless/**
3. Pick your console, then the game's `Data` folder, then an empty folder for the result. Nothing is uploaded.
4. **Dreamcast:** copy the four files in `kof2002um-gdi/` to a numbered GDEMU folder. **Switch:** copy `switch/` and `kofj/` to the root of the SD card. **PS3:** install the PKG from [kof02um-ps3](https://github.com/ez2torta/kof02um-ps3/releases) and copy `kofj/` to a FAT32 USB drive.

---

Proyecto de fans, sin relación con SNK. Úsalo solo con una copia legal y no compartas lo que arma el builder: lleva los archivos del juego.

Fan project, not affiliated with SNK. Use it only with a legal copy, and do not share the builder's output: it contains the game's files.
