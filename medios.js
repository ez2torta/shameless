/* Worker de sonido y video: ffmpeg (un hilo, desde el CDN) y banco_sonido compilado a WebAssembly. */
"use strict";
const CDN = "https://cdn.jsdelivr.net/npm/@ffmpeg/core@0.12.10/dist/umd/ffmpeg-core.";
importScripts(CDN + "js", "banco_sonido.js");
let ff, usos = 0, ultimo = [];
async function ffmpeg(entradas, args, salida, puedeFaltar) {
  /* Un mismo ffmpeg no aguanta uso tras uso: cerca del numero 78 muere con "memory access out of
   * bounds". En un computador de pocos nucleos un solo worker convierte todo y llegaba ahi. */
  if (usos++ % 8 === 0) ff = null;
  if (!ff) {
    ff = await createFFmpegCore({ mainScriptUrlOrBlob: CDN + "js#" + btoa(JSON.stringify({ wasmURL: CDN + "wasm", workerURL: "" })) });
    ff.setLogger((x) => { ultimo.push(x.message); if (ultimo.length > 8) ultimo.shift(); });
  }
  for (const [n, b] of entradas) ff.FS.writeFile(n, b);
  ff.setTimeout(-1);
  ff.exec("-nostdin", "-y", ...args, salida);
  const r = ff.ret;
  ff.reset();
  for (const [n] of entradas) ff.FS.unlink(n);
  let b = null;
  try { b = ff.FS.readFile(salida); ff.FS.unlink(salida); } catch { /* no salio */ }
  if ((r !== 0 || !b) && !puedeFaltar) throw new Error("ffmpeg: " + ultimo.slice(-3).join(" / "));
  return r === 0 ? b : null;
}
async function banco(args, entradas) {
  let error = "";
  const m = await BancoSonido({ print() {}, printErr(t) { error += t; } });
  for (const [n, b] of Object.entries(entradas)) m.FS.writeFile(n, b);
  if (m.callMain([...args, "sale"]) !== 0) throw new Error(error || "banco_sonido");
  return new Blob([m.FS.readFile("sale")]);
}
const leer = async (b) => new Uint8Array(await b.arrayBuffer());
const HZ = 22050;
const LLENO = "lutyuv=y=clip((val-16)*255/219\\,0\\,255):u=clip((val-128)*255/224+128\\,0\\,255):v=clip((val-128)*255/224+128\\,0\\,255)";

/* El MPEG-1 cortado en cuadros, sin cabeceras: el formato KVD1 de videos.py. */
function kvd(d) {
  const marcas = [];
  for (let i = 0; i + 3 < d.length; i++)
    if (d[i] === 0 && d[i + 1] === 0 && d[i + 2] === 1 && (d[i + 3] === 0 || d[i + 3] === 0xb3 || d[i + 3] === 0xb7 || d[i + 3] === 0xb8)) marcas.push(i);
  marcas.push(d.length);
  const partes = [], cab = new Uint8Array(2048), v = new DataView(cab.buffer);
  let cuantos = 0, mayor = 0, total = 2048;
  for (let k = 0; k + 1 < marcas.length; k++) {
    const a = marcas[k], b = marcas[k + 1];
    if (d[a + 3] === 0xb3 && d[a + 11] & 3) throw new Error("el video trae matrices propias");
    if (d[a + 3] !== 0) continue;
    const tipo = d[a + 5] >> 3 & 7, n = b - a, lleno = n + (-n & 3), c = new Uint8Array(4 + lleno);
    if (tipo !== 1 && tipo !== 2) throw new Error("cuadro de tipo " + tipo);
    new DataView(c.buffer).setUint32(0, (n | (tipo === 1 ? 0x80000000 : 0)) >>> 0, true);
    c.set(d.subarray(a, b), 4);
    partes.push(c); cuantos++; total += c.length; mayor = Math.max(mayor, n);
  }
  if (!cuantos || mayor > 128 * 1024 - 64) throw new Error("video con un cuadro de " + mayor + " bytes");
  cab.set([0x4b, 0x56, 0x44, 0x31]);
  [448, 336, 24000, 1001, cuantos, mayor].forEach((x, i) => v.setUint32(4 + 4 * i, x, true));
  return new Blob([cab, ...partes, new Uint8Array(-total & 2047)]);
}
const pcm = (b) => ffmpeg([["e", b]], ["-i", "e", "-vn", "-ac", "1", "-ar", String(HZ), "-f", "s16le"], "s.s16", false);
/* La copia moderna no trae el video del retador: se saca del de Angel, que parte con el mismo aviso
 * ("Here comes a new challenger") y a los 2,6 s pasa a presentarla. Ahi se deja quieto y se funde a negro. */
const RETADOR_V = "trim=end=2.6,setpts=PTS-STARTPTS,tpad=stop_mode=clone:stop_duration=1.4,fade=t=out:st=3.5:d=0.3,";
const RETADOR_A = "atrim=end=4,afade=t=out:st=3.4:d=0.6";
const TAREAS = {
  efectos: async ({ blob }) => [await banco(["efectos", "e"], { e: await leer(blob) })],
  musica: async ({ blob, bucle, corte }) => {
    let a = await pcm(await leer(blob)), l = null;
    if (bucle) l = await pcm(await leer(bucle));
    else if (corte) { l = a.slice(corte * 2); a = a.slice(0, corte * 2); }
    return [await banco(["musica", String(HZ), "a", l ? "l" : "todo"], l ? { a, l } : { a })];
  },
  kvd: async ({ blob, tasa, retador }) => {
    const e = await leer(blob);
    const v = kvd(await ffmpeg([["e", e]], ["-i", "e", "-an", "-vf", (retador ? RETADOR_V : "") + "fps=24000/1001,scale=448:336," + LLENO,
      "-c:v", "mpeg1video", "-strict", "unofficial", "-threads", "1", "-b:v", tasa + "k", "-maxrate", Math.floor(tasa * 12 / 7) + "k", "-bufsize", Math.floor(tasa * 9 / 14) + "k",
      "-g", "48", "-bf", "0", "-mbd", "rd", "-trellis", "1", "-cmp", "2", "-subcmp", "2", "-f", "mpeg1video"], "s.m1v"));
    const s = await ffmpeg([["e", e]], ["-i", "e", "-vn", ...(retador ? ["-af", RETADOR_A] : []), "-ac", "1", "-ar", String(HZ), "-f", "s16le"], "s.s16", true);
    return [v, s && s.length ? await banco(["musica", String(HZ), "a", "todo"], { a: s }) : null];
  },
  /* Musica de Switch: ADPCM de Microsoft, 256 bytes por canal y bloque; sin la cabecera WAV. */
  adpcm: async ({ blob, hz, canales }) => {
    const w = await ffmpeg([["e", await leer(blob)]], ["-f", "s16le", "-ar", String(hz), "-ac", String(canales), "-i", "e",
      "-c:a", "adpcm_ms", "-block_size", String(256 * canales), "-f", "wav"], "s.wav");
    const v = new DataView(w.buffer, w.byteOffset);
    for (let i = 12; i + 8 <= w.length;) {
      const id = v.getUint32(i), n = v.getUint32(i + 4, true);
      if (id === 0x666d7420 && (v.getUint16(i + 8, true) !== 2 || v.getUint16(i + 20, true) !== 256 * canales)) throw new Error("ADPCM con otro bloque");
      if (id === 0x64617461) return [w.slice(i + 8, i + 8 + n)];
      i += 8 + n + (n & 1);
    }
    throw new Error("ADPCM sin datos");
  },
  mpg: async ({ blob, retador }) => [new Blob([await ffmpeg([["e", await leer(blob)]], ["-i", "e", "-map", "0:v:0", "-map", "0:a:0?",
    "-vf", (retador ? RETADOR_V : "") + "scale=640:480:flags=lanczos,fps=30000/1001", "-c:v", "mpeg1video", "-b:v", "4500k", "-maxrate", "6000k",
    "-bufsize", "1835008", "-g", "15", "-mbd", "rd", "-trellis", "2", "-cmp", "2", "-subcmp", "2",
    "-af", (retador ? RETADOR_A + "," : "") + "aresample=async=1:first_pts=0", "-c:a", "mp2", "-b:a", "128k", "-ar", "44100", "-ac", "2", "-f", "mpeg"], "s.mpg")])],
};
onmessage = async (e) => {
  try { postMessage({ r: await TAREAS[e.data.tipo](e.data) }); }
  catch (x) { postMessage({ error: String(x && x.message || x) }); }
};
