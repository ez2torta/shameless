# shameless

[Español](README.md) · [English](README.en.md) · **Português**

*The King of Fighters 2002 Unlimited Match* rodando em **Dreamcast**, **Switch** e **PS3**. É um port caseiro, gratuito e em beta.

> [!WARNING]
> **Isto é uma BETA e vai ter erros.** Pode aparecer com defeitos, ficar lento ou travar. Se acontecer, conte em [Issues](https://github.com/ez2torta/shameless/issues).

## Do que você precisa

- Uma cópia legal do jogo para PC. A versão atual da Steam serve.
- Chrome ou Edge em um computador, com internet e uns 2 GB livres.
- Seu console pronto para rodar homebrew: GDEMU ou similar no Dreamcast, Homebrew Menu no Switch, HEN ou CFW no PS3.

Aqui não há gráficos, música nem vídeos do jogo: o builder os pega da sua cópia. A única exceção é a capa dos discos de Dreamcast, que usa o pôster oficial do jogo (© SNK).

## Como montar

1. Abra o builder: **https://ez2torta.github.io/shameless/?lang=pt**
2. Escolha o seu console.
3. Escolha a pasta `Data` do jogo. Na Steam: clique com o botão direito no jogo, Gerenciar, Explorar arquivos locais.
4. Aperte "Escolher onde salvar e montar" e crie uma pasta nova.

Tudo acontece no seu computador, nada é enviado. Em um PC de 12 threads leva uns 4 minutos; em um mais modesto, mais.

## Dreamcast

1. No cartão SD do GDEMU, crie uma pasta com o próximo número, por exemplo `05`.
2. Copie para ela os quatro arquivos de `kof2002um-gdi/` juntos, ou só `kof2002um.cdi` se escolheu CDI, sem mudar os nomes.
3. Se o menu do seu GDEMU usa uma lista de jogos, atualize-a com o programa dele.

**Se ao escolher o jogo você voltar ao openMenu,** entre em Settings, mude Boot Mode para Full Boot e salve.

**Se a capa não aparecer no openMenu,** é porque esse menu não lê a do disco: ele usa as que estão no cartão SD. Abra o cartão no [GD MENU Card Manager](https://github.com/DerekPascarella/openMenu-Virtual-Folder-Bundle) (1.6.2-ateam ou mais novo) e, na coluna Art do jogo, aperte Assign, Import From Disc e Save. No final, Save Changes.

No Flycast, basta abrir `disc.gdi` ou `kof2002um.cdi`.

**GDI ou CDI?** O jogo é o mesmo. O GDI traz os vídeos com melhor qualidade e é o recomendado para GDEMU. O CDI cabe em um CD de 80 minutos (700 MB); para gravar, use um programa que aceite esse formato.

**Controles:** X, A, Y e B são A, B, C e D; L é A+B e R é C+D; Start pausa. As opções e os botões ficam salvos no VMU.

**Voltar ao menu do console:** segure Start + A + B + X + Y por um segundo.

**Novidades da beta7:** Practice e KEY SETTING mostram os botões do Dreamcast e não perdem mais linhas. O GDI também traz uma mudança para os consoles que reiniciavam antes da tela da SEGA. Foi testado no Flycast, ainda não em um console: se isso acontecia com você, monte de novo e conte para nós em [Issues](https://github.com/ez2torta/shameless/issues).

**Se travar,** espere um minuto. Se aparecer um texto na tela, tire uma foto antes de reiniciar.

## Switch

1. Copie `switch/` e `kofj/` para a raiz do cartão SD.
2. Abra o Homebrew Menu segurando R ao abrir qualquer jogo instalado. Assim ele tem mais memória do que pelo Álbum.
3. Escolha KOF 2002 UM.

**Controles:** os quatro botões são A, B, C e D; L é A+B, R é C+D, ZL é A+B+C e ZR é B+C; + é Start.

**Se algo der errado,** anexe o arquivo `kofj/kof.log` do cartão SD ao seu relato.

## PS3

1. Baixe o [PKG](https://github.com/ez2torta/kof02um-ps3/releases/tag/ps3-release-2026-12-06-r14) e coloque na raiz de um pendrive FAT32.
2. Copie também `kofj/` para a raiz do mesmo pendrive.
3. Instale o PKG em Install Package Files e abra o jogo com o pendrive conectado.

Para jogar sem o pendrive, copie `kofj/` por FTP para `/dev_hdd0/game/KOF0J2108/USRDIR/kofj/`.

**Controles:** □, ✕, △ e ○ são A, B, C e D; Start pausa.

**Se ficar sem som,** monte de novo com "Converter o áudio" marcado.

## Situação

- **Dreamcast:** dá para jogar o arcade completo em um console real, quase sempre a 60 fps.
- **Switch e PS3:** jogáveis, também em beta.

## Para relatar um bug

Diga qual console você usa, como carrega o jogo (GDEMU, emulador), o que estava fazendo e, se puder, inclua uma foto ou vídeo. Não envie arquivos do jogo.

---

Projeto de fãs, sem relação com a SNK. Use só com uma cópia legal e não compartilhe o que o builder monta: contém os arquivos do jogo.
