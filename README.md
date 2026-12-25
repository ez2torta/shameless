# shameless

**Español** · [English](README.en.md) · [Português](README.pt.md)

*The King of Fighters 2002 Unlimited Match* corriendo en **Dreamcast**, **Switch** y **PS3**. Es un port casero, gratis y en beta.

> [!WARNING]
> **Esto es una BETA y va a tener errores.** Puede verse mal, ponerse lento o quedarse detenido. Si te pasa, cuéntalo en [Issues](https://github.com/ez2torta/shameless/issues).

## Qué necesitas

- Una copia legal del juego en PC. Sirve la versión actual de Steam.
- Chrome o Edge en un computador, con internet y unos 2 GB libres.
- Tu consola lista para correr homebrew: GDEMU o similar en Dreamcast, Homebrew Menu en Switch, HEN o CFW en PS3.

Aquí no hay gráficos, música ni videos del juego: el builder los toma de tu copia. La única excepción es la carátula de los discos de Dreamcast, que usa el afiche oficial del juego (© SNK).

## Cómo se arma

1. Abre el builder: **https://ez2torta.github.io/shameless/** (arriba a la derecha se cambia el idioma).
2. Elige tu consola.
3. Elige la carpeta `Data` del juego. En Steam: clic derecho en el juego, Administrar, Ver archivos locales.
4. Aprieta "Elegir dónde guardarlo y armar" y crea una carpeta nueva.

Todo pasa en tu computador, no se sube nada. En un PC de 12 hilos tarda unos 4 minutos; en uno más modesto, más.

## Dreamcast

1. En la SD del GDEMU crea una carpeta con el número que sigue, por ejemplo `05`.
2. Copia ahí los cuatro archivos de `kof2002um-gdi/` juntos, o solo `kof2002um.cdi` si elegiste CDI, sin cambiarles el nombre.
3. Si tu menú del GDEMU usa una lista de juegos, actualízala con su programa.

**Si al elegir el juego vuelves al menú de openMenu,** entra a Settings, cambia Boot Mode a Full Boot y guarda.

**Si la carátula no aparece en openMenu,** es porque ese menú no lee la del disco: usa las que tiene en la SD. Abre la SD en [GD MENU Card Manager](https://github.com/DerekPascarella/openMenu-Virtual-Folder-Bundle) (1.6.2-ateam o más nuevo) y, en la columna Art del juego, aprieta Assign, Import From Disc y Save. Al final, Save Changes.

En Flycast basta con abrir `disc.gdi` o `kof2002um.cdi`.

**¿GDI o CDI?** El juego es el mismo. El GDI trae los videos con mejor calidad y es el recomendado para GDEMU. El CDI cabe en un CD de 80 minutos (700 MB); para grabarlo usa un programa que acepte ese formato.

**Controles:** X, A, Y y B son A, B, C y D; L es A+B y R es C+D; Start es pausa. Las opciones y los botones se guardan en la VMU.

**Volver al menú de la consola:** mantén Start + A + B + X + Y durante un segundo.

**Novedades de la beta7:** Practice y KEY SETTING muestran los botones de Dreamcast y ya no pierden filas. Además, el GDI trae un cambio para las consolas que se reiniciaban antes de la pantalla de SEGA. Está probado en Flycast, todavía no en una consola: si a ti te pasaba, vuelve a armarlo y cuéntanos en [Issues](https://github.com/ez2torta/shameless/issues).

**Si se queda detenido,** espera un minuto. Si aparece un texto en la pantalla, sácale una foto antes de reiniciar.

## Switch

1. Copia `switch/` y `kofj/` a la raíz de la SD.
2. Abre el Homebrew Menu manteniendo R mientras abres cualquier juego instalado. Así tiene más memoria que desde el Álbum.
3. Elige KOF 2002 UM.

**Controles:** los cuatro botones son A, B, C y D; L es A+B, R es C+D, ZL es A+B+C y ZR es B+C; + es Start.

**Si algo falla,** adjunta `kofj/kof.log` de la SD en tu reporte.

## PS3

1. Descarga el [PKG](https://github.com/ez2torta/kof02um-ps3/releases/tag/ps3-release-2026-12-06-r14) y ponlo en la raíz de un USB FAT32.
2. Copia también `kofj/` a la raíz del mismo USB.
3. Instala el PKG desde Install Package Files y abre el juego con el USB conectado.

Para jugar sin el USB, copia `kofj/` por FTP a `/dev_hdd0/game/KOF0J2108/USRDIR/kofj/`.

**Controles:** □, ✕, △ y ○ son A, B, C y D; Start es pausa.

**Si sale sin sonido,** vuelve a armarlo con "Convertir el audio" marcado.

## En qué está

- **Dreamcast:** se juega el arcade completo en una consola real, casi siempre a 60 fps.
- **Switch y PS3:** jugables, también en beta.

## Para reportar un bug

Di qué consola usas, cómo cargas el juego (GDEMU, emulador), qué estabas haciendo y, si puedes, agrega una foto o video. No subas archivos del juego.

---

Proyecto de fans, sin relación con SNK. Úsalo solo con una copia legal y no compartas lo que arma el builder: lleva los archivos del juego.
