/* Que lleva el disco de Dreamcast y como se convierte cada cosa. Mismas reglas que
 * tools/dreamcast/minimo/preparar_disco.sh y, para el CDI, preparar_cd.sh. */
(() => {
  "use strict";
  const FUERA = [/^(movie|BGM|network|joined\.wav|~settings\.bin)(\/|$)/, /^strings\.txt$/,
    /^game\/(voice\.dat|ending[^/]*|art[^/]*|sn[0-9]|secret|mission|obj|logo|sub)(\/|$)/,
    /^game\/(demo\/|menu\/)?ps2_/, /^game\/demo\/(contb|psels|osels)\./, /^game\/menu\/[^/]*_$/,
    /^game\/base\/(first\.grc|endxxb?\.grc|titleb?\.bin|pselb?\.bin|oselb?\.bin|game\.bin|wdemob?\.bin|bossb?\.bin|offset2\.bin|pal_a_\.bin|smpl\.pal)$/,
    /^game\/bg\/bg05\.grc_$/, /^atlas\/3x-[^/]*\.png$/, /^logos\/code_mystics-[23]x\.png$/];

  /* Lo que ademas se saca del CDI: archivos que piden modos que el menu de Dreamcast no ofrece. */
  const FUERA_CD = [/^ui\/secretimage(\/|$)/, /^game\/bg\/bg0[0-8b]\.grc$/,
    /^game\/menu\/(chal|chal_ex|memory|graphic|sound|key|battle|option|rank[^/]*)\.bin$/, /^game\/menu\/cset\.grc$/];
  const tasa = (n, cd) => !cd || n < 2 ? 700 : n >= 13 && n <= 18 ? 450 : 490;      /* kb/s de cada video */

  /* El video del retador falta en la copia moderna: medios.js lo saca del comienzo del de Angel. */
  const RETADOR = "11_challenger", DE_ANGEL = "movie/12_angel.wmv";

  function datos(mapa, cd) {
    const r = [];
    for (const [ruta, blob] of mapa) {
      if (FUERA.some((f) => f.test(ruta)) || cd && FUERA_CD.some((f) => f.test(ruta))) continue;
      if (/^game\/demo\/[^/]+$/.test(ruta) && mapa.has(ruta + "-n")) continue;
      r.push({ ruta: "Data/" + ruta, blob });
    }
    return r;
  }

  /* Cuantos conversores a la vez: cada ffmpeg ocupa cientos de MB. Chrome dice cuanta memoria hay. */
  const ocupados = (n) => { const gb = navigator.deviceMemory || 8; return Math.max(1, Math.min(gb <= 4 ? 2 : 8, n)); };

  /* Reparte tareas entre workers; cada uno se crea cuando hace falta. Si una falla, su
   * worker se bota (lo unico que devuelve su memoria), quedan la mitad trabajando y se intenta de
   * nuevo, hasta tres veces en total. */
  const INTENTOS = 3;
  class Cuadrilla {
    constructor(guion, cuantos) { this.guion = guion; this.tope = cuantos; this.activos = 0; this.ociosos = []; this.cola = []; this.todos = new Set(); this.fallas = 0; }
    hacer(tarea) { return new Promise((si, no) => { this.cola.push({ tarea, si, no, intento: 1 }); this.seguir(); }); }
    botar(w) { w.terminate(); this.todos.delete(w); }
    seguir() {
      while (this.cola.length && this.activos < this.tope) {
        let w = this.ociosos.pop();
        if (!w) { w = new Worker(this.guion); this.todos.add(w); }
        const t = this.cola.shift();
        this.activos++;
        const falla = (mensaje) => {
          this.activos--; this.fallas++;
          this.botar(w);
          this.tope = Math.max(1, this.tope >> 1);
          while (this.ociosos.length) this.botar(this.ociosos.pop());
          console.warn("falla " + t.intento + " en " + (t.tarea.guion || t.tarea.tipo) + ": " + mensaje + "; quedan " + this.tope);
          if (t.intento++ < INTENTOS) this.cola.unshift(t); else t.no(new Error(mensaje));
          this.seguir();
        };
        w.onerror = (e) => { e.preventDefault(); falla(e.message || "no se pudo cargar " + this.guion); };
        w.onmessage = (e) => {
          if (e.data.error) { falla(e.data.error); return; }
          this.activos--;
          if (this.activos < this.tope) this.ociosos.push(w); else this.botar(w);
          t.si(e.data.r);
          this.seguir();
        };
        w.postMessage(t.tarea);
      }
    }
    cerrar() { for (const w of this.todos) w.terminate(); this.todos.clear(); this.ociosos = []; this.cola = []; }
  }

  async function traer(ruta) {
    const r = await fetch(ruta, { cache: "no-store" });
    if (!r.ok) throw new Error("falta " + ruta + " en la página");
    return r.blob();
  }
  const dos = (n) => String(n).padStart(2, "0");

  async function armar(destino, mapa, aviso, cd) {
    const t0 = performance.now(), nucleos = navigator.hardwareConcurrency || 4;
    const medios = new Cuadrilla("medios.js", ocupados(nucleos - 4));
    const graficos = new Cuadrilla("graficos.js", nucleos >= 8 && ocupados(8) > 2 ? 3 : 1);
    try {
      const lista = JSON.parse(await (await traer("dreamcast/lista.json")).text());
      const archivos = datos(mapa, cd), faltan = [], pasos = [];
      let hechos = 0;
      const pon = (ruta, blob) => archivos.push({ ruta, blob });
      const paso = (que, promesa) => pasos.push(promesa.then(() => {
        aviso("Convirtiendo (" + ++hechos + " de " + pasos.length + "): " + que, hechos / pasos.length * 85);
      }, (e) => { throw new Error(que + ": " + e.message); }));
      const pedir = (ruta) => { const b = mapa.get(ruta); if (!b) throw new Error("falta Data/" + ruta); return b; };

      for (const [ruta, blob] of mapa) {
        const m = /^game\/b\/bg\/([^/]+)\.bin$/i.exec(ruta);
        if (!m) continue;
        const n = m[1].toLowerCase() + ".kvq", e = m[1] + ".bin";
        paso("escenario " + m[1], graficos.hacer({ guion: "escenarios.py", args: ["/e/" + e, "/s"], entradas: { [e]: blob }, salidas: [n] })
          .then((r) => pon("vq/" + n, r[n])));
      }
      paso("textos", graficos.hacer({ guion: "textos.py", args: ["/e/strings.txt", "/s"], entradas: { "strings.txt": pedir("strings.txt") },
        salidas: ["strings.txt", "movimientos.txt"] }).then((r) => { for (const n in r) pon("Data/" + n, r[n]); }));
      const logo = pedir("logos/KoF2002_Logo.png");
      paso("título", graficos.hacer({ guion: "titulo.py", args: ["/e/l.png", "/s/titulo.565"], entradas: { "l.png": logo }, salidas: ["titulo.565"] })
        .then((r) => pon("titulo.565", r["titulo.565"])));
      let ip;
      paso("imágenes del disco", graficos.hacer({ guion: "identidad.py", args: ["/e", "/s"], entradas: { "logos/KoF2002_Logo.png": logo }, salidas: ["0GDTEX.PVR", "licencia.png"] })
        .then(async (r) => {
          if (!lista.portada) pon("0GDTEX.PVR", r["0GDTEX.PVR"]);
          const s = await graficos.hacer({ guion: "licencia.py", args: ["/e/ip.bin", "/e/licencia.png", "/s/ip.bin"],
            entradas: { "ip.bin": await traer(cd ? "dreamcast/ip_cd.bin" : "dreamcast/ip.bin"), "licencia.png": r["licencia.png"] }, salidas: ["ip.bin"] });
          ip = await s["ip.bin"].arrayBuffer();
        }));

      paso("efectos y voces", medios.hacer({ tipo: "efectos", blob: pedir("game/voice.dat") }).then(([b]) => pon("sonido/efectos.bin", b)));
      const ogg = (n) => {
        const c = ["UM48000Hz", "48000Hz"];
        for (const d of n.startsWith("BGM") ? c : c.reverse()) { const b = mapa.get("BGM/" + d + "/" + n + ".ogg"); if (b) return b; }
        return null;
      };
      /* Primero los videos: son los mas largos. */
      lista.videos.map((nombre, n) => ({ nombre, n, blob: mapa.get("movie/" + nombre + ".wmv") || mapa.get("movie/" + nombre + ".mpg") }))
        .map((v) => v.blob || v.nombre !== RETADOR ? v : { ...v, blob: mapa.get(DE_ANGEL), retador: true })
        .sort((a, b) => (b.blob ? b.blob.size : 0) - (a.blob ? a.blob.size : 0)).forEach(({ nombre, n, blob, retador }) => {
          if (!blob) { faltan.push("video " + nombre); return; }
          paso("video " + nombre, medios.hacer({ tipo: "kvd", blob, tasa: tasa(n, cd), retador }).then(([v, s]) => {
            pon("video/" + dos(n) + ".kvd", v); if (s) pon("video/" + dos(n) + ".bin", s);
          }));
        });
      lista.musica.forEach((nombre, n) => {
        if (lista.silencio.includes(n)) { pon("sonido/" + dos(n) + ".bin", new Blob([])); return; }
        const blob = ogg(nombre);
        if (!blob) { faltan.push("música " + nombre); return; }
        const bucle = ogg(nombre.endsWith("LOOP") ? nombre : nombre + "LOOP");
        paso("música " + nombre, medios.hacer({ tipo: "musica", blob, bucle, corte: lista.vuelta[n] }).then(([b]) => pon("sonido/" + dos(n) + ".bin", b)));
      });
      for (const n of ["1ST_READ.BIN", "codigo.bin", "calientes.txt", "guion.tsv", "aviso.565", ...(lista.portada ? ["0GDTEX.PVR"] : [])])
        paso(n, traer("dreamcast/" + n).then((b) => pon(n, b)));
      paso("imagen.kofimg", traer("imagen.kofimg").then((b) => pon("imagen.kofimg", b)));
      await Promise.all(pasos);
      const conversion = performance.now() - t0;
      medios.cerrar(); graficos.cerrar();

      const dir = await destino.getDirectoryHandle(cd ? "kof2002um-cdi" : "kof2002um-gdi", { create: true });
      const plantilla = cd ? { ip, cola: await (await traer("dreamcast/cola_cdi.bin")).arrayBuffer() } : { ip, pista1: await traer("dreamcast/track01.bin"), pista2: await traer("dreamcast/track02.raw") };
      aviso("Escribiendo el disco...", 85);
      await new Promise((si, no) => {
        const w = new Worker("disco.js"), fin = (f, x) => { w.terminate(); f(x); };
        w.onerror = (e) => fin(no, new Error(e.message));
        w.onmessage = ({ data }) => data.error ? fin(no, new Error(data.error)) : data.listo ? fin(si)
          : aviso("Escribiendo el disco: " + Math.round(data.avance * 100) + " %", 85 + data.avance * 15);
        w.postMessage({ dir, plantilla, archivos, cd });
      });
      return { faltan, conversion, total: performance.now() - t0, archivos: archivos.length };
    } finally { medios.cerrar(); graficos.cerrar(); }
  }

  /* Los videos de Switch y PS3: MPEG-1 de 640x480. */
  async function videosMpeg(movie, mapa, aviso) {
    const medios = new Cuadrilla("medios.js", ocupados((navigator.hardwareConcurrency || 4) - 2));
    const l = [...mapa].filter(([r]) => /^movie\/[^/]+\.(wmv|mpg)$/i.test(r)).sort((a, b) => b[1].size - a[1].size);
    if (mapa.has(DE_ANGEL) && !["wmv", "mpg"].some((e) => mapa.has("movie/" + RETADOR + "." + e))) l.push(["movie/" + RETADOR + ".wmv", mapa.get(DE_ANGEL), true]);
    let n = 0;
    try {
      await Promise.all(l.map(async ([ruta, blob, retador]) => {
        const nombre = ruta.slice(6).replace(/\.wmv$/i, ".mpg");
        const b = /\.wmv$/i.test(ruta) ? (await medios.hacer({ tipo: "mpg", blob, retador }))[0] : blob;
        const w = await (await movie.getFileHandle(nombre, { create: true })).createWritable();
        await w.write(b); await w.close();
        aviso("Videos: " + ++n + " de " + l.length, n / l.length * 100);
      }));
    } finally { medios.cerrar(); }
  }
  /* La musica de Switch, comprimida (~320 MB en vez de 1,2 GB). */
  function compresor() {
    const medios = new Cuadrilla("medios.js", 1);
    return { cerrar: () => medios.cerrar(),
      adpcm: async (pcm, hz, canales) => (await medios.hacer({ tipo: "adpcm", blob: new Blob([pcm]), hz, canales }))[0] };
  }
  window.KofConsolas = { compresor, armarDreamcast: armar, videosMpeg, datosDreamcast: datos };
})();
