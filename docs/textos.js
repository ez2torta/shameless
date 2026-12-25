/* Idiomas del builder. El español es el que esta escrito en index.html y en los .js; aqui van el ingles
 * y el portugues: `fijos` por el data-t de cada elemento, `frases` para lo que se arma al andar. */
(() => {
  "use strict";
  const PKG = 'href="https://github.com/ez2torta/kof02um-ps3/releases/tag/ps3-release-2026-12-06-r14" target="_blank" rel="noopener"';
  const ISSUES = 'href="https://github.com/ez2torta/shameless/issues" target="_blank" rel="noopener"';
  const fijos = {
    en: {
      titulo: "KOF 2002 UM: builder for PS3, Switch and Dreamcast",
      sub: "Build the game for your console from your own Steam copy. Everything happens on this computer: nothing is uploaded.",
      beta: `<strong>This is a BETA and it will have bugs.</strong> It may look wrong, slow down or freeze. If that happens, tell us in <a ${ISSUES}>Issues</a>.`,
      p1: "1. Pick your console",
      dc: "A GDI or CDI disc for GDEMU, CD or an emulator", sw: "The folders for the SD card", ps: "The kofj/ folder for USB or FTP",
      necesitas: "What you need",
      dcNec: "<li>A Dreamcast with a GDEMU or another drive replacement that opens GDI or CDI discs, one that reads burned CDs, or the Flycast emulator.</li><li>About 2 GB free on this computer.</li><li>A VMU if you want to save options and buttons. Optional.</li>",
      swNec: "<li>A Switch with Atmosphère and the Homebrew Menu.</li><li>About 2 GB free on this computer and on the SD card.</li>",
      psNec: `<li>A PS3 with HEN or CFW.</li><li>A FAT32 USB drive, or FTP access to the console.</li><li>The game's PKG: <a ${PKG}>kof02um-ps3-1080-r14.pkg</a>. This page only builds the data.</li>`,
      p2: "2. Pick the game's <code>Data</code> folder",
      donde: 'In Steam: right-click the game, Manage, Browse local files. <code>Data</code> is there. The browser will ask whether to "upload" the files: it only reads them, they never leave your computer.',
      elegir: "Choose the Data folder",
      p3: "3. Build the game",
      dcArma: "Create an empty folder for the result and keep this tab open. It takes about 4 minutes on a fast computer and quite a bit longer on a modest one. The first time, it downloads some tools from the internet.",
      otArma: 'Create an empty folder for the result and keep this tab open until it says "Done".',
      gdi: "Better video quality. Recommended for GDEMU", cdi: "Fits on an 80-minute CD. Videos are smaller; the game is the same",
      videos: "Include the videos",
      xact: "Convert the audio (slower, ~421 MB). Use it only if the game has no sound",
      armar: "Choose where to save it and build",
      p4: "4. Copy it to the console",
      dcGuia: `<ol class="pasos">
        <li>Open the folder you created. If you picked GDI, inside is <code>kof2002um-gdi/</code> with <code>disc.gdi</code>, <code>track01.bin</code>, <code>track02.raw</code> and <code>track03.bin</code>. If you picked CDI, there is <code>kof2002um-cdi/</code> with <code>kof2002um.cdi</code>.</li>
        <li>On the GDEMU's SD card, create a folder with the next free number, for example <code>05</code>. <code>01</code> is usually the menu.</li>
        <li>Copy the four GDI files there together, or just the <code>.cdi</code>, without renaming them.</li>
        <li>If your GDEMU menu uses a game list, update it with its own tool.</li>
        <li>Insert the SD card, turn on the console and pick the game.</li></ol>
        <p>In Flycast, just open <code>disc.gdi</code> or <code>kof2002um.cdi</code>. For a CD, use the CDI with a program that burns that format and an 80-minute (700 MB) disc.</p>
        <h3>Controls</h3><table>
        <tr><td>X, A, Y, B</td><td>The game's A, B, C, D</td></tr>
        <tr><td>L, R</td><td>A+B, C+D</td></tr>
        <tr><td>Start</td><td>Pause. Also skips the first message and the videos</td></tr></table>
        <p>In menus, A accepts and B goes back. Buttons can be changed in the game.</p>
        <h3>If something goes wrong</h3><ul>
        <li>The menu doesn't show the game: check that the disc's files are in their numbered folder, with only one disc in it.</li>
        <li>If picking the game sends you back to openMenu, go to Settings, change <strong>Boot Mode</strong> to <strong>Full Boot</strong> and save.</li>
        <li>It freezes: wait a minute. If text appears on screen, take a photo before resetting.</li></ul>`,
      swGuia: `<ol class="pasos">
        <li>Turn off the console and put the SD card in your computer, or connect by USB or FTP.</li>
        <li>Copy the <code>switch/</code> and <code>kofj/</code> folders to the root of the SD card. If you already have a <code>switch/</code> folder, merge them.</li>
        <li>You should end up with <code>switch/KOF 2002 UM.nro</code> and <code>kofj/Data/</code>.</li>
        <li>Open the Homebrew Menu: hold R while launching any installed game. That gives it more memory than opening it from the Album.</li>
        <li>Pick KOF 2002 UM.</li></ol>
        <h3>Controls</h3><table>
        <tr><td>The four face buttons</td><td>The game's A, B, C, D</td></tr>
        <tr><td>L, R</td><td>A+B, C+D</td></tr>
        <tr><td>ZL, ZR</td><td>A+B+C, B+C</td></tr>
        <tr><td>+</td><td>Start: pauses, and skips the videos</td></tr></table>
        <p>Buttons can be changed in the game.</p>
        <h3>If something goes wrong</h3><ul>
        <li>It doesn't start or stays black: check that <code>kofj/</code> is in the root of the SD card, not inside another folder.</li>
        <li>When you report the problem, attach <code>kofj/kof.log</code> from the SD card.</li></ul>`,
      psGuia: `<ol class="pasos">
        <li>Download the <a ${PKG}>PKG</a> and put it in the root of a FAT32 USB drive.</li>
        <li>Copy the <code>kofj/</code> folder to the root of the same drive.</li>
        <li>Plug the drive into the console and, if you use HEN, enable it.</li>
        <li>In the PS3 menu, find Install Package Files and install the PKG.</li>
        <li>Open KOF 2002 UM with the drive connected.</li></ol>
        <p>To play without the USB drive, copy <code>kofj/</code> over FTP to:</p>
        <pre>/dev_hdd0/game/KOF0J2108/USRDIR/kofj/</pre>
        <h3>Controls</h3><table>
        <tr><td>□, ✕, △, ○</td><td>The game's A, B, C, D</td></tr>
        <tr><td>Start</td><td>Pause. Also skips the first message</td></tr></table>
        <p>Buttons can be changed in the game.</p>
        <h3>If something goes wrong</h3><ul>
        <li>It can't find the data: <code>kofj/Data/</code> must be in the root of the drive, not inside another folder.</li>
        <li>There is no sound: build it again with "Convert the audio" checked.</li></ul>`,
      reporta: `This is a beta and it will have bugs. Report them in <a ${ISSUES}>Issues</a>, with a photo or video if you can.`,
      pie: "Homebrew project, not affiliated with SNK. Use it only with a legal copy of the game and don't share the result: it contains the game's files.",
    },
    pt: {
      titulo: "KOF 2002 UM: builder para PS3, Switch e Dreamcast",
      sub: "Monte o jogo para o seu console com os arquivos da sua própria cópia da Steam. Tudo acontece neste computador: nada é enviado.",
      beta: `<strong>Isto é uma BETA e vai ter erros.</strong> Pode aparecer com defeitos, ficar lento ou travar. Se acontecer, conte em <a ${ISSUES}>Issues</a>.`,
      p1: "1. Escolha o console",
      dc: "Um disco GDI ou CDI para GDEMU, CD ou emulador", sw: "As pastas para o cartão SD", ps: "A pasta kofj/ para USB ou FTP",
      necesitas: "Do que você precisa",
      dcNec: "<li>Um Dreamcast com GDEMU ou outro leitor que abra GDI ou CDI, um que leia CDs gravados, ou o emulador Flycast.</li><li>Cerca de 2 GB livres neste computador.</li><li>Um VMU se quiser salvar as opções e os botões. É opcional.</li>",
      swNec: "<li>Um Switch com Atmosphère e o Homebrew Menu.</li><li>Cerca de 2 GB livres neste computador e no cartão SD.</li>",
      psNec: `<li>Um PS3 com HEN ou CFW.</li><li>Um pendrive em FAT32, ou acesso ao console por FTP.</li><li>O PKG do jogo: <a ${PKG}>kof02um-ps3-1080-r14.pkg</a>. Esta página monta só os dados.</li>`,
      p2: "2. Escolha a pasta <code>Data</code> do jogo",
      donde: 'Na Steam: clique com o botão direito no jogo, Gerenciar, Explorar arquivos locais. A pasta <code>Data</code> está ali. O navegador vai perguntar se você quer "enviar" os arquivos: ele só os lê, nada sai do seu computador.',
      elegir: "Escolher a pasta Data",
      p3: "3. Monte o jogo",
      dcArma: "Crie uma pasta vazia para o resultado e não feche a aba. Leva uns 4 minutos em um computador rápido e bem mais em um modesto. Na primeira vez, baixa algumas ferramentas da internet.",
      otArma: 'Crie uma pasta vazia para o resultado e não feche a aba até aparecer "Pronto".',
      gdi: "Vídeos com melhor qualidade. Recomendado para GDEMU", cdi: "Cabe em um CD de 80 minutos. Os vídeos são menores; o jogo é o mesmo",
      videos: "Incluir os vídeos",
      xact: "Converter o áudio (demora mais, ~421 MB). Use só se o jogo ficar sem som",
      armar: "Escolher onde salvar e montar",
      p4: "4. Leve para o console",
      dcGuia: `<ol class="pasos">
        <li>Abra a pasta que você criou. Se escolheu GDI, dentro está <code>kof2002um-gdi/</code> com <code>disc.gdi</code>, <code>track01.bin</code>, <code>track02.raw</code> e <code>track03.bin</code>. Se escolheu CDI, está <code>kof2002um-cdi/</code> com <code>kof2002um.cdi</code>.</li>
        <li>No cartão SD do GDEMU, crie uma pasta com o próximo número, por exemplo <code>05</code>. A <code>01</code> costuma ser o menu.</li>
        <li>Copie para ela os quatro arquivos do GDI juntos, ou só o <code>.cdi</code>, sem mudar os nomes.</li>
        <li>Se o menu do seu GDEMU usa uma lista de jogos, atualize-a com o programa dele.</li>
        <li>Coloque o cartão, ligue o console e escolha o jogo.</li></ol>
        <p>No Flycast, basta abrir <code>disc.gdi</code> ou <code>kof2002um.cdi</code>. Para um CD, use o CDI com um programa que grave esse formato e um disco de 80 minutos (700 MB).</p>
        <h3>Controles</h3><table>
        <tr><td>X, A, Y, B</td><td>A, B, C, D do jogo</td></tr>
        <tr><td>L, R</td><td>A+B, C+D</td></tr>
        <tr><td>Start</td><td>Pausa. Também pula a mensagem inicial e os vídeos</td></tr></table>
        <p>Nos menus, A confirma e B volta. Os botões podem ser trocados no jogo.</p>
        <h3>Se algo der errado</h3><ul>
        <li>O menu não mostra o jogo: confira se os arquivos do disco estão na pasta numerada, com um só disco nela.</li>
        <li>Se ao escolher o jogo você voltar ao openMenu, entre em Settings, mude <strong>Boot Mode</strong> para <strong>Full Boot</strong> e salve.</li>
        <li>O jogo trava: espere um minuto. Se aparecer um texto na tela, tire uma foto antes de reiniciar.</li></ul>`,
      swGuia: `<ol class="pasos">
        <li>Desligue o console e coloque o cartão SD no computador, ou conecte por USB ou FTP.</li>
        <li>Copie as pastas <code>switch/</code> e <code>kofj/</code> para a raiz do cartão SD. Se já existir uma pasta <code>switch/</code>, junte as duas.</li>
        <li>Deve ficar <code>switch/KOF 2002 UM.nro</code> e <code>kofj/Data/</code>.</li>
        <li>Abra o Homebrew Menu: segure R ao abrir qualquer jogo instalado. Assim ele tem mais memória do que pelo Álbum.</li>
        <li>Escolha KOF 2002 UM.</li></ol>
        <h3>Controles</h3><table>
        <tr><td>Os quatro botões</td><td>A, B, C, D do jogo</td></tr>
        <tr><td>L, R</td><td>A+B, C+D</td></tr>
        <tr><td>ZL, ZR</td><td>A+B+C, B+C</td></tr>
        <tr><td>+</td><td>Start: pausa e pula os vídeos</td></tr></table>
        <p>Os botões podem ser trocados no jogo.</p>
        <h3>Se algo der errado</h3><ul>
        <li>Não abre ou fica em preto: confira se <code>kofj/</code> está na raiz do cartão SD, e não dentro de outra pasta.</li>
        <li>Ao relatar o problema, anexe o arquivo <code>kofj/kof.log</code> do cartão SD.</li></ul>`,
      psGuia: `<ol class="pasos">
        <li>Baixe o <a ${PKG}>PKG</a> e coloque na raiz de um pendrive FAT32.</li>
        <li>Copie também a pasta <code>kofj/</code> para a raiz do mesmo pendrive.</li>
        <li>Conecte o pendrive ao console e, se você usa HEN, ative-o.</li>
        <li>No menu do PS3, procure Install Package Files e instale o PKG.</li>
        <li>Abra KOF 2002 UM com o pendrive conectado.</li></ol>
        <p>Para jogar sem o pendrive, copie <code>kofj/</code> por FTP para:</p>
        <pre>/dev_hdd0/game/KOF0J2108/USRDIR/kofj/</pre>
        <h3>Controles</h3><table>
        <tr><td>□, ✕, △, ○</td><td>A, B, C, D do jogo</td></tr>
        <tr><td>Start</td><td>Pausa. Também pula a mensagem inicial</td></tr></table>
        <p>Os botões podem ser trocados no jogo.</p>
        <h3>Se algo der errado</h3><ul>
        <li>Não encontra os dados: <code>kofj/Data/</code> precisa estar na raiz do pendrive, e não dentro de outra pasta.</li>
        <li>Está sem som: monte de novo com "Converter o áudio" marcado.</li></ul>`,
      reporta: `É uma beta e vai ter erros. Conte em <a ${ISSUES}>Issues</a>, com foto ou vídeo se puder.`,
      pie: "Projeto homebrew sem relação com a SNK. Use só com uma cópia legal do jogo e não compartilhe o resultado: ele contém os arquivos do jogo.",
    },
  };
  /* [español, ingles, portugues]; cada $n es un trozo que tambien se traduce. */
  const frases = [
    [/^Todavía no eliges una carpeta\.$/, "No folder chosen yet.", "Nenhuma pasta escolhida ainda."],
    [/^(\S+) archivos, (.+)$/, "$1 files, $2", "$1 arquivos, $2"],
    [/^Audio del juego$/, "Game audio", "Áudio do jogo"],
    [/^Dreamcast necesita la copia moderna de Steam \(voice\.dat y BGM\)$/, "Dreamcast needs the current Steam version (voice.dat and BGM)", "O Dreamcast precisa da versão atual da Steam (voice.dat e BGM)"],
    [/^Falta el audio: (.+) y BGM$/, "Audio is missing: $1 and BGM", "Falta o áudio: $1 e BGM"],
    [/^Videos$/, "Videos", "Vídeos"],
    [/^Sin videos: el juego se los salta$/, "No videos: the game skips them", "Sem vídeos: o jogo os pula"],
    [/^Este navegador no puede guardar carpetas: usa Chrome o Edge en un computador\.$/, "This browser can't save folders: use Chrome or Edge on a computer.", "Este navegador não consegue salvar pastas: use Chrome ou Edge em um computador."],
    [/^Preparando\.\.\.$/, "Getting ready...", "Preparando..."],
    [/^Copiando: (.+) de (.+)$/, "Copying: $1 of $2", "Copiando: $1 de $2"],
    [/^Convirtiendo \((\d+) de (\d+)\): (.+)$/, "Converting ($1 of $2): $3", "Convertendo ($1 de $2): $3"],
    [/^Videos: (\d+) de (\d+)$/, "Videos: $1 of $2", "Vídeos: $1 de $2"],
    [/^Escribiendo el disco\.\.\.$/, "Writing the disc...", "Gravando o disco..."],
    [/^Escribiendo el disco: (.+)$/, "Writing the disc: $1", "Gravando o disco: $1"],
    [/^Leyendo (.+)$/, "Reading $1", "Lendo $1"],
    [/^Generando (.+)$/, "Creating $1", "Criando $1"],
    [/^Efectos listos\. (.+)$/, "Effects done. $1", "Efeitos prontos. $1"],
    [/^Audio XACT listo\.$/, "Audio done.", "Áudio pronto."],
    [/^Listo en (.+?)\. Tu copia no trae: (.+)$/, "Done in $1. Your copy doesn't include: $2", "Pronto em $1. Sua cópia não traz: $2"],
    [/^Listo en (.+)$/, "Done in $1", "Pronto em $1"],
    [/^(No se pudo terminar: .+)\. Al navegador le faltó memoria: .+$/, "$1. The browser ran out of memory: close other tabs and programs, then try again in Chrome or Edge.", "$1. Faltou memória ao navegador: feche outras abas e programas e tente de novo no Chrome ou Edge."],
    [/^No se pudo terminar: (textos|título|imágenes del disco|efectos y voces|video [^:]+|música [^:]+|escenario [^:]+): (.+)$/, "Could not finish: $1: $2", "Não foi possível terminar: $1: $2"],
    [/^No se pudo terminar: (.+)$/, "Could not finish: $1", "Não foi possível terminar: $1"],
    [/^No se pudo abrir la carpeta: (.+)$/, "Could not open the folder: $1", "Não foi possível abrir a pasta: $1"],
    [/^falta (.+) en la página$/, "$1 is missing from this page", "falta $1 na página"],
    [/^falta (.+)$/i, "$1 is missing", "falta $1"],
    [/^no se pudo cargar (.+)$/, "could not load $1", "não foi possível carregar $1"],
    [/^no se pudo decodificar (.+)$/, "could not decode $1", "não foi possível decodificar $1"],
    [/^no cabe en el disco: sobran (.+)$/, "it doesn't fit on the disc: $1 too many", "não cabe no disco: sobram $1"],
    [/^escenario (.+?)(: .+)?$/, "stage $1$2", "cenário $1$2"],
    [/^música (.+)$/, "music $1", "música $1"],
    [/^video (.+)$/, "video $1", "vídeo $1"],
    [/^textos$/, "texts", "textos"], [/^título$/, "title", "título"],
    [/^imágenes del disco$/, "disc images", "imagens do disco"],
    [/^efectos y voces$/, "effects and voices", "efeitos e vozes"],
  ];
  for (const f of frases) f[0] = new RegExp(f[0].source, f[0].flags + "s");      /* los errores traen varias lineas */
  const validos = ["es", "en", "pt"], originales = {}, oyentes = [];
  let idioma = "es";

  function traducir(t) {
    if (idioma === "es" || !t) return t || "";
    for (const f of frases) {
      const m = f[0].exec(t);
      if (m) return f[idioma === "en" ? 1 : 2].replace(/\$(\d)/g, (_, n) => m[n] === undefined ? "" : traducir(m[n]));
    }
    return t;
  }
  function poner(nuevo, guardar) {
    idioma = validos.includes(nuevo) ? nuevo : "en";
    document.documentElement.lang = idioma;
    document.title = idioma === "es" ? originales.titulo : fijos[idioma].titulo;
    for (const e of document.querySelectorAll("[data-t]")) e.innerHTML = idioma === "es" ? originales[e.dataset.t] : fijos[idioma][e.dataset.t];
    for (const b of document.querySelectorAll("[data-idioma]")) b.setAttribute("aria-pressed", String(b.dataset.idioma === idioma));
    if (guardar) try { localStorage.setItem("kof-idioma", idioma); } catch (e) { /* sin permiso: vale solo ahora */ }
    for (const f of oyentes) f();
  }
  originales.titulo = document.title;
  for (const e of document.querySelectorAll("[data-t]")) originales[e.dataset.t] = e.innerHTML;
  for (const b of document.querySelectorAll("[data-idioma]")) b.addEventListener("click", () => poner(b.dataset.idioma, true));
  let previo = new URLSearchParams(location.search).get("lang");
  try { previo = previo || localStorage.getItem("kof-idioma"); } catch (e) { /* nada guardado */ }
  poner((previo || navigator.language || "en").slice(0, 2).toLowerCase(), false);
  window.KofTextos = { traducir, idioma: () => idioma, alCambiar: (f) => oyentes.push(f), fijos, originales };
})();
