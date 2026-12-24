/* Copia de kof02um-ps3/docs/audio.js (builder de PS3). La pagina del juego la
 * usa para generar los bancos XACT en memoria cuando la carpeta Data es de la
 * version moderna de Steam (OGG + voice.dat, sin .xwb). Mantener igual. */
/* Conversor de audio moderno -> XACT PCM, en el navegador.
 * No sube nada: usa Web Audio para decodificar los OGG y File System Access
 * para escribir los cuatro bancos dentro de kofj/Data/game.
 */
(() => {
  "use strict";

  // Calidad del BGM. "normal": 24 kHz mono (lo de siempre, ~310 MB; la que usa
  // la pagina web, que guarda los bancos en memoria). "alta": 48 kHz estereo,
  // como los OGG originales (~1,2 GB; para PS3 y Switch, que leen del disco).
  const CALIDADES = {
    normal: { frecuencia: 24000, canales: 1 },
    alta: { frecuencia: 48000, canales: 2 },
  };
  const RATE = 24000;   // efectos (voice.dat ya viene asi) y valor por defecto
  const PCM16 = 0x80000000;

  function alinear(n, a = 2048) {
    return Math.ceil(n / a) * a;
  }

  async function escribirArchivo(dir, nombre, bytes) {
    const fh = await dir.getFileHandle(nombre, { create: true });
    const w = await fh.createWritable();
    await w.write(bytes);
    await w.close();
  }

  class XwbWriter {
    constructor(dir, nombre, cantidad) {
      this.dir = dir;
      this.nombre = nombre;
      this.cantidad = cantidad;
      this.meta = new Uint8Array(cantidad * 24);
      this.metaView = new DataView(this.meta.buffer);
      this.seg0 = 52;
      this.seg1 = this.seg0 + 96;
      this.largoMeta = cantidad * 24;
      this.inicioDatos = alinear(this.seg1 + this.largoMeta);
      this.offset = 0;
      this.i = 0;
    }

    async abrir() {
      const cabecera = new Uint8Array(this.inicioDatos);
      const dv = new DataView(cabecera.buffer);
      cabecera.set([0x57, 0x42, 0x4e, 0x44], 0); // WBND
      dv.setUint32(12, this.seg0, true);
      dv.setUint32(20, this.seg1, true);
      dv.setUint32(24, this.largoMeta, true);
      dv.setUint32(44, this.inicioDatos, true);
      dv.setUint32(this.seg0 + 4, this.cantidad, true);
      dv.setUint32(this.seg0 + 72, 24, true);
      const fh = await this.dir.getFileHandle(this.nombre, { create: true });
      this.w = await fh.createWritable();
      await this.w.write(cabecera);
    }

    async onda(pcm, frecuencia, canales, loopIni, loopLargo, adpcm) {
      if (this.i >= this.cantidad) throw new Error("demasiadas ondas en " + this.nombre);
      const e = this.i * 24;
      /* ADPCM de XACT en bloques de 256 bytes por canal, como reconstruir_xact.py --adpcm. */
      const forma = ((adpcm ? 2 | (256 - 22) << 23 : PCM16) | ((frecuencia & 0x3ffff) << 5) | ((canales & 7) << 2)) >>> 0;
      this.metaView.setUint32(e + 4, forma, true);
      this.metaView.setUint32(e + 8, this.offset, true);
      this.metaView.setUint32(e + 12, pcm.length, true);
      this.metaView.setUint32(e + 16, loopIni >>> 0, true);
      this.metaView.setUint32(e + 20, loopLargo >>> 0, true);
      await this.w.write(pcm);
      this.offset += pcm.length;
      this.i++;
    }

    async cerrar() {
      if (this.i !== this.cantidad)
        throw new Error(this.nombre + ": faltan ondas (" + this.i + "/" + this.cantidad + ")");
      await this.w.seek(this.seg1);
      await this.w.write(this.meta);
      await this.w.close();
    }
  }

  function construirXsb(nombres) {
    const n = nombres.length;
    const segSimples = 80;
    const segIndice = segSimples + 5 * n;
    const segSonidos = segIndice + 6 * n;
    const segCadenas = segSonidos + 11 * n;
    const encoder = new TextEncoder();
    const cadenas = [];
    let largoCadenas = 0;
    for (const nombre of nombres) {
      const b = encoder.encode(nombre);
      cadenas.push(b);
      largoCadenas += b.length + 1;
    }
    const b = new Uint8Array(segCadenas + largoCadenas);
    const dv = new DataView(b.buffer);
    b.set([0x53, 0x44, 0x42, 0x4b], 0); // SDBK
    dv.setUint16(19, n, true);
    dv.setUint16(25, n, true);
    dv.setUint32(34, segSimples, true);
    dv.setUint32(38, 0, true);
    dv.setUint32(66, segIndice, true);
    let p = segCadenas;
    for (let i = 0; i < n; i++) {
      const sonido = segSonidos + 11 * i;
      const simple = segSimples + 5 * i;
      b[simple] = 0;
      dv.setUint32(simple + 1, sonido, true);
      const indice = segIndice + 6 * i;
      dv.setUint32(indice, p, true);
      dv.setUint16(indice + 4, 0, true);
      b[sonido] = 0;
      b[sonido + 3] = 180; // ~0 dB
      dv.setUint16(sonido + 4, 0, true);
      dv.setUint16(sonido + 9, i, true);
      b.set(cadenas[i], p);
      p += cadenas[i].length;
      b[p++] = 0;
    }
    return b;
  }

  function floatAPcm16(canales) {
    const cuadros = canales[0].length, n = canales.length;
    const out = new Uint8Array(cuadros * n * 2);
    const dv = new DataView(out.buffer);
    let k = 0;
    for (let f = 0; f < cuadros; f++)
      for (let c = 0; c < n; c++, k += 2) {
        let x = canales[c][f];
        if (x > 1) x = 1;
        else if (x < -1) x = -1;
        dv.setInt16(k, Math.round(x < 0 ? x * 0x8000 : x * 0x7fff), true);
      }
    return out;
  }

  async function decodificarOgg(file, frecuencia, canales) {
    const datos = await file.arrayBuffer();
    const Offline = window.OfflineAudioContext || window.webkitOfflineAudioContext;
    if (!Offline) throw new Error("el navegador no tiene OfflineAudioContext");
    let decodificado;
    try {
      const ctx = new Offline(canales, 1, frecuencia);
      decodificado = await ctx.decodeAudioData(datos);
    } catch (e) {
      throw new Error("no se pudo decodificar " + file.name + " (¿OGG Vorbis?)");
    }
    const cuadros = Math.max(1, Math.ceil(decodificado.duration * frecuencia));
    const ctx = new Offline(canales, cuadros, frecuencia);
    const fuente = ctx.createBufferSource();
    fuente.buffer = decodificado;
    fuente.connect(ctx.destination);
    fuente.start();
    const render = await ctx.startRendering();
    const salida = [];
    for (let c = 0; c < canales; c++) salida.push(render.getChannelData(c));
    return salida;
  }

  function entradasVoiceDat(buffer, cantidad) {
    const dv = new DataView(buffer);
    const bytes = new Uint8Array(buffer);
    const salida = [];
    let off = 0;
    while (off + 4 <= buffer.byteLength) {
      const largo = dv.getUint32(off, true);
      off += 4;
      if (largo < 16 || off + largo > buffer.byteLength)
        throw new Error("voice.dat truncado");
      const fin = off + largo;
      if (String.fromCharCode(bytes[off], bytes[off + 1], bytes[off + 2], bytes[off + 3]) !== "RIFF" ||
          String.fromCharCode(bytes[off + 8], bytes[off + 9], bytes[off + 10], bytes[off + 11]) !== "WAVE")
        throw new Error("voice.dat: entrada sin RIFF/WAVE");
      let p = off + 12;
      let fmt = null, datos = null;
      while (p + 8 <= fin) {
        const id = String.fromCharCode(bytes[p], bytes[p + 1], bytes[p + 2], bytes[p + 3]);
        const tam = dv.getUint32(p + 4, true);
        p += 8;
        if (id === "fmt " && tam >= 16) {
          fmt = {
            formato: dv.getUint16(p, true),
            canales: dv.getUint16(p + 2, true),
            frecuencia: dv.getUint32(p + 4, true),
            bits: dv.getUint16(p + 14, true)
          };
        } else if (id === "data") {
          datos = { inicio: p, largo: tam };
          break;
        }
        p += tam + (tam & 1);
      }
      if (!fmt || !datos) throw new Error("voice.dat: entrada sin fmt/data");
      if (fmt.formato !== 1 || fmt.canales !== 1 || fmt.bits !== 16)
        throw new Error("voice.dat: formato no PCM16 mono");
      salida.push({
        pcm: new Uint8Array(buffer, datos.inicio, datos.largo),
        frecuencia: fmt.frecuencia
      });
      off = fin;
      if (salida.length > cantidad) break;
    }
    if (salida.length !== cantidad)
      throw new Error("voice.dat: se esperaban " + cantidad + " entradas, hay " + salida.length);
    return salida;
  }

  function pausa() {
    return new Promise((r) => setTimeout(r, 0));
  }

  // Loop de una pista de BGM. Si el XSB de 2015 la marca como loop, se usa el
  // punto exacto medido contra la onda de 2015 (cues.loops48: inicio y largo en
  // muestras del OGG a 48 kHz, tools/audio/comparar_2015.py), escalado a la
  // frecuencia de salida. Sin esa tabla queda el calculo anterior (escalar el
  // inicio de 2015 sin desfase) y, si no calza, el archivo entero.
  function puntoDeLoop(cues, nombre, total, frecuencia) {
    if (!(cues.loop && cues.loop[nombre] === 1)) return [0, 0];
    const exacto = cues.loops48 && cues.loops48[nombre];
    if (exacto) {
      const escala = frecuencia / 48000;
      const ini = Math.max(0, Math.round(exacto[0] * escala));
      const fin = Math.min(total, Math.round((exacto[0] + exacto[1]) * escala));
      if (fin - ini > frecuencia / 10) return [ini, fin - ini];
    }
    const info = cues.loops && cues.loops[nombre];
    if (info) {
      const [viejoTotal, viejoIni, viejoFreq] = info;
      const esperado = viejoTotal * frecuencia / viejoFreq;
      if (viejoIni > 0 && Math.abs(esperado - total) <= Math.max(1000, Math.floor(total / 100))) {
        const ini = Math.round(viejoIni * frecuencia / viejoFreq);
        if (ini > 0 && ini < total) return [ini, total - ini];
      }
    }
    return [0, total];
  }

  async function generar(kofj, archivos, progreso, opciones = {}) {
    const aviso = progreso || (() => {});
    const calidad = CALIDADES[opciones.calidad] || CALIDADES.normal;
    aviso("Leyendo cues...", 0);
    const cues = await (await fetch("cues.json", { cache: "no-store" })).json();
    const dataDir = await kofj.getDirectoryHandle("Data", { create: true });
    const game = await dataDir.getDirectoryHandle("game", { create: true });

    const voice = archivos.get("game/voice.dat");
    if (!voice) throw new Error("falta Data/game/voice.dat para generar el audio XACT");
    aviso("Leyendo voice.dat...", 0);
    const buffer = await voice.arrayBuffer();
    const entradas = entradasVoiceDat(buffer, cues.se.length);
    aviso("Generando se_wavebank.xwb...", 0);
    const se = new XwbWriter(game, "se_wavebank.xwb", entradas.length);
    await se.abrir();
    for (let i = 0; i < entradas.length; i++) {
      await se.onda(entradas[i].pcm, entradas[i].frecuencia, 1, 0, 0);
      if (i % 200 === 0) {
        aviso("SE " + i + "/" + entradas.length, (i / entradas.length) * 20);
        await pausa();
      }
    }
    await se.cerrar();
    aviso("Generando se_soundbank.xsb...", 20);
    await escribirArchivo(game, "se_soundbank.xsb", construirXsb(cues.se));
    aviso("Efectos listos. Generando BGM (" + calidad.frecuencia / 1000 + " kHz " +
          (calidad.canales === 2 ? "estéreo" : "mono") + ")...", 21);

    const bgm = new XwbWriter(game, "bgm_wavebank.xwb", cues.bgm.length);
    await bgm.abrir();
    for (let i = 0; i < cues.bgm.length; i++) {
      const nombre = cues.bgm[i];
      const file = archivos.get("BGM/UM48000Hz/" + nombre + ".ogg") ||
                   archivos.get("BGM/48000Hz/" + nombre + ".ogg");
      if (!file) throw new Error("falta BGM para " + nombre);
      const canales = await decodificarOgg(file, calidad.frecuencia, calidad.canales);
      const total = canales[0].length;
      const [loopIni, loopLargo] = puntoDeLoop(cues, nombre, total, calidad.frecuencia);
      let pcm = floatAPcm16(canales);
      if (opciones.adpcm) pcm = await opciones.adpcm(pcm, calidad.frecuencia, calidad.canales);
      await bgm.onda(pcm, calidad.frecuencia, calidad.canales, loopIni, loopLargo, !!opciones.adpcm);
      aviso("BGM " + (i + 1) + "/" + cues.bgm.length + " " + nombre,
            21 + ((i + 1) / cues.bgm.length) * 78);
      await pausa();
    }
    await bgm.cerrar();
    aviso("Generando bgm_soundbank.xsb...", 99);
    await escribirArchivo(game, "bgm_soundbank.xsb", construirXsb(cues.bgm));
    aviso("Audio XACT listo.", 100);
  }

  window.KofAudio = { generar, _test: { construirXsb, XwbWriter, floatAPcm16, entradasVoiceDat, puntoDeLoop } };
})();
