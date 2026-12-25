# shameless

[Español](README.md) · **English** · [Português](README.pt.md)

*The King of Fighters 2002 Unlimited Match* running on **Dreamcast**, **Switch** and **PS3**. A free homebrew port, in beta.

> [!WARNING]
> **This is a BETA and it will have bugs.** It may look wrong, slow down or freeze. If that happens, tell us in [Issues](https://github.com/ez2torta/shameless/issues).

## What you need

- A legal PC copy of the game. The current Steam version works.
- Chrome or Edge on a computer, with internet and about 2 GB free.
- A console ready to run homebrew: GDEMU or similar on Dreamcast, Homebrew Menu on Switch, HEN or CFW on PS3.

There are no graphics, music or videos from the game here: the builder takes them from your copy. The only exception is the Dreamcast disc cover, which uses the game's official poster (© SNK).

## How to build it

1. Open the builder: **https://ez2torta.github.io/shameless/?lang=en**
2. Pick your console.
3. Pick the game's `Data` folder. In Steam: right-click the game, Manage, Browse local files.
4. Press "Choose where to save it and build" and create a new folder.

Everything happens on your computer, nothing is uploaded. It takes about 4 minutes on a 12-thread PC, and longer on a modest one.

## Dreamcast

1. On the GDEMU's SD card, create a folder with the next free number, for example `05`.
2. Copy the four files in `kof2002um-gdi/` there together, or just `kof2002um.cdi` if you picked CDI, without renaming them.
3. If your GDEMU menu uses a game list, update it with its own tool.

**If picking the game sends you back to openMenu,** go to Settings, change Boot Mode to Full Boot and save.

**If the cover doesn't show up in openMenu,** that's because the menu doesn't read the one on the disc: it uses the ones stored on the SD card. Open the card in [GD MENU Card Manager](https://github.com/DerekPascarella/openMenu-Virtual-Folder-Bundle) (1.6.2-ateam or newer) and, in the game's Art column, press Assign, Import From Disc and Save. Finish with Save Changes.

In Flycast, just open `disc.gdi` or `kof2002um.cdi`.

**GDI or CDI?** The game is the same. The GDI has better video quality and is recommended for GDEMU. The CDI fits on an 80-minute (700 MB) CD; to burn it, use a program that accepts that format.

**Controls:** X, A, Y and B are A, B, C and D; L is A+B and R is C+D; Start pauses. Options and buttons are saved to the VMU.

**Back to the console menu:** hold Start + A + B + X + Y for one second.

**New in beta7:** Practice and KEY SETTING show the Dreamcast buttons and no longer lose rows. The GDI also has a change for consoles that restarted before the SEGA screen. It has been tested in Flycast, not on a console yet: if that happened to you, build it again and tell us in [Issues](https://github.com/ez2torta/shameless/issues).

**If it freezes,** wait a minute. If text appears on screen, take a photo before resetting.

## Switch

1. Copy `switch/` and `kofj/` to the root of the SD card.
2. Open the Homebrew Menu by holding R while launching any installed game. That gives it more memory than opening it from the Album.
3. Pick KOF 2002 UM.

**Controls:** the four face buttons are A, B, C and D; L is A+B, R is C+D, ZL is A+B+C and ZR is B+C; + is Start.

**If something goes wrong,** attach `kofj/kof.log` from the SD card to your report.

## PS3

1. Download the [PKG](https://github.com/ez2torta/kof02um-ps3/releases/tag/ps3-release-2026-12-06-r14) and put it in the root of a FAT32 USB drive.
2. Copy `kofj/` to the root of the same drive.
3. Install the PKG from Install Package Files and open the game with the drive connected.

To play without the USB drive, copy `kofj/` over FTP to `/dev_hdd0/game/KOF0J2108/USRDIR/kofj/`.

**Controls:** □, ✕, △ and ○ are A, B, C and D; Start pauses.

**If there is no sound,** build it again with "Convert the audio" checked.

## Status

- **Dreamcast:** the full arcade mode is playable on real hardware, almost always at 60 fps.
- **Switch and PS3:** playable, also in beta.

## Reporting a bug

Say which console you use, how you load the game (GDEMU, emulator), what you were doing and, if you can, add a photo or video. Do not upload game files.

---

Fan project, not affiliated with SNK. Use it only with a legal copy, and do not share the builder's output: it contains the game's files.
