/* Arma el GDI en un worker: el area de datos (pista 3) con los archivos puestos hacia el borde
 * del disco, como mkdcdisc. Recibe { dir, plantilla: { ip, pista1, pista2 }, archivos: [{ ruta, blob }] }.
 * Los nombres reales van en la extension Rock Ridge, que es la que lee KallistiOS. */
"use strict";
const INICIO = 45000, FIN = 549000, COLA = 150, SECTOR = 2048, CRUDO = 2352;

/* EDC y ECC de un sector de datos (modo 1). */
const mas = new Uint8Array(256), menos = new Uint8Array(256), edc = new Uint32Array(256);
for (let i = 0; i < 256; i++) {
  const j = (i << 1 ^ (i & 0x80 ? 0x11d : 0)) & 255;
  mas[i] = j; menos[i ^ j] = i;
  let e = i;
  for (let k = 0; k < 8; k++) e = e >>> 1 ^ (e & 1 ? 0xd8018001 : 0);
  edc[i] = e >>> 0;
}
function paridad(b, o, mayores, menores, salto, paso, donde) {
  const total = mayores * menores, base = o + 12;
  for (let M = 0; M < mayores; M++) {
    let i = (M >> 1) * salto + (M & 1), a = 0, c = 0;
    for (let m = 0; m < menores; m++) {
      const v = b[base + i];
      i += paso; if (i >= total) i -= total;
      a ^= v; c ^= v; a = mas[a];
    }
    a = menos[mas[a] ^ c];
    b[donde + M] = a; b[donde + M + mayores] = a ^ c;
  }
}
const bcd = (n) => (n / 10 | 0) << 4 | n % 10;
function sellar(b, o, lba) {
  b.fill(255, o + 1, o + 11);
  const t = lba + 150;
  b[o + 12] = bcd(t / 4500 | 0); b[o + 13] = bcd((t / 75 | 0) % 60); b[o + 14] = bcd(t % 75); b[o + 15] = 1;
  let e = 0;
  for (let i = o; i < o + 2064; i++) e = e >>> 8 ^ edc[(e ^ b[i]) & 255];
  b[o + 2064] = e; b[o + 2065] = e >>> 8; b[o + 2066] = e >>> 16; b[o + 2067] = e >>> 24;
  paridad(b, o, 86, 24, 2, 86, o + 2076);
  paridad(b, o, 52, 43, 86, 88, o + 2248);
}

const letras = new TextEncoder();
const u16 = (b, o, v) => { b[o] = v; b[o + 1] = v >> 8; b[o + 2] = v >> 8; b[o + 3] = v; };
const u32 = (b, o, v) => {
  for (let i = 0; i < 4; i++) { b[o + i] = v >>> 8 * i; b[o + 7 - i] = v >>> 8 * i; }
};
const FECHA = (() => { const d = new Date();
  return [d.getUTCFullYear() - 1900, d.getUTCMonth() + 1, d.getUTCDate(), d.getUTCHours(), d.getUTCMinutes(), d.getUTCSeconds(), 0]; })();

/* Nombre corto en mayusculas (8.3), sin repetir dentro de su carpeta. */
function corto(nombre, usados, carpeta) {
  const limpio = (s) => s.toUpperCase().replace(/[^A-Z0-9_]/g, "_");
  const p = carpeta ? -1 : nombre.lastIndexOf(".");
  const ext = p > 0 ? limpio(nombre.slice(p + 1)).slice(0, 3) : "";
  const raiz = limpio(p > 0 ? nombre.slice(0, p) : nombre) || "_";
  for (let i = 0; ; i++) {
    const s = i ? String(i) : "", r = raiz.slice(0, 8 - s.length) + s;
    const n = carpeta ? r : r + "." + ext;
    if (!usados.has(n)) { usados.add(n); return n; }
  }
}
function registro(id, lba, largo, carpeta, extra) {
  const n = 33 + id.length + (id.length + 1 & 1) + extra.length, b = new Uint8Array(n + (n & 1));
  b[0] = b.length; u32(b, 2, lba); u32(b, 10, largo); b.set(FECHA, 18);
  b[25] = carpeta ? 2 : 0; u16(b, 28, 1); b[32] = id.length; b.set(id, 33);
  b.set(extra, 33 + id.length + (id.length + 1 & 1));
  return b;
}
const nm = (s) => { const t = letras.encode(s); return Uint8Array.of(0x4e, 0x4d, 5 + t.length, 1, 0, ...t); };

function planear(archivos) {
  const raiz = { nombre: "", hijos: new Map() }, carpetas = [raiz];
  for (const a of archivos) {
    let d = raiz;
    const partes = a.ruta.split("/"), ultimo = partes.pop();
    for (const p of partes) {
      if (!d.hijos.has(p)) { const n = { nombre: p, hijos: new Map(), padre: d }; d.hijos.set(p, n); }
      d = d.hijos.get(p);
    }
    d.hijos.set(ultimo, { nombre: ultimo, archivo: a, largo: a.blob.size });
  }
  const orden = [];
  for (let i = 0; i < carpetas.length; i++) {          // por niveles, como pide la tabla de rutas
    const d = carpetas[i], usados = new Set();
    d.lista = [...d.hijos.values()].sort((a, b) => a.nombre < b.nombre ? -1 : 1);
    for (const h of d.lista) h.id = corto(h.nombre, usados, !!h.hijos);
    d.lista.sort((a, b) => a.id < b.id ? -1 : 1);
    for (const h of d.lista) if (h.hijos) { h.padre = d; carpetas.push(h); }
  }
  const recorrer = (d) => { for (const h of d.lista) if (h.hijos) recorrer(h); for (const h of d.lista) if (h.archivo) orden.push(h); };
  recorrer(raiz);
  const arranque = orden.findIndex((h) => h.nombre === "1ST_READ.BIN" );
  orden.push(orden.splice(arranque, 1)[0]);             // el programa, al borde
  carpetas.forEach((d, i) => { d.numero = i + 1; });
  const medir = (d) => {
    let n = 34 + 7 + 1 + 34;
    n += n & 1;
    for (const h of d.lista) {
      const r = registro(letras.encode(h.archivo ? h.id + ";1" : h.id), 0, 0, false, nm(h.nombre)).length;
      if (n % SECTOR + r > SECTOR) n = Math.ceil(n / SECTOR) * SECTOR;
      n += r;
    }
    return Math.ceil(n / SECTOR) * SECTOR;
  };
  let lba = INICIO + 20;
  for (const d of carpetas) { d.lba = lba; d.largo = medir(d); lba += d.largo / SECTOR; }
  const datos = orden.reduce((s, h) => s + Math.ceil(h.largo / SECTOR), 0);
  if (lba + datos > FIN) throw new Error("no cabe en el disco: sobran " + (lba + datos - FIN) * 2 + " KB");
  let p = FIN - datos;
  for (const h of orden) { h.lba = h.largo ? p : FIN - datos; p += Math.ceil(h.largo / SECTOR); }

  const cab = new Uint8Array((lba - INICIO) * SECTOR), en = (l) => (l - INICIO) * SECTOR;
  for (const d of carpetas) {
    let o = en(d.lba);
    const pon = (r) => { if (o % SECTOR + r.length > SECTOR) o = Math.ceil(o / SECTOR) * SECTOR; cab.set(r, o); o += r.length; };
    pon(registro(Uint8Array.of(0), d.lba, d.largo, true, d === raiz ? Uint8Array.of(0x53, 0x50, 7, 1, 0xbe, 0xef, 0) : []));
    const u = d.padre || raiz;
    pon(registro(Uint8Array.of(1), u.lba, u.largo, true, []));
    for (const h of d.lista) pon(registro(letras.encode(h.archivo ? h.id + ";1" : h.id), h.lba, h.largo, !!h.hijos, nm(h.nombre)));
  }
  let largoTabla = 0;
  for (const grande of [false, true]) {
    const t = en(INICIO + (grande ? 19 : 18)), v = new DataView(cab.buffer);
    let o = t;
    for (const d of carpetas) {
      const id = d === raiz ? Uint8Array.of(0) : letras.encode(d.id);
      cab[o] = id.length; v.setUint32(o + 2, d.lba, !grande); v.setUint16(o + 6, (d.padre || raiz).numero, !grande);
      cab.set(id, o + 8); o += 8 + id.length + (id.length & 1);
    }
    largoTabla = o - t;
    if (largoTabla > SECTOR) throw new Error("demasiadas carpetas");
  }
  const p0 = en(INICIO + 16), texto = (o, n, s) => cab.set(letras.encode(s.padEnd(n).slice(0, n)), p0 + o);
  cab[p0] = 1; texto(1, 5, "CD001"); cab[p0 + 6] = 1;
  texto(8, 32, "SEGA SEGAKATANA"); texto(40, 32, "KOF2002UM");
  u32(cab, p0 + 80, FIN - INICIO); u16(cab, p0 + 120, 1); u16(cab, p0 + 124, 1); u16(cab, p0 + 128, SECTOR);
  u32(cab, p0 + 132, largoTabla);
  const v = new DataView(cab.buffer);
  v.setUint32(p0 + 140, INICIO + 18, true); v.setUint32(p0 + 148, INICIO + 19, false);
  cab.set(registro(Uint8Array.of(0), raiz.lba, raiz.largo, true, []), p0 + 156);
  texto(190, 623, ""); texto(318, 128, "PORT NO OFICIAL"); texto(574, 128, "KOF 2002 UNLIMITED MATCH");
  for (const o of [813, 830, 847, 864]) texto(o, 16, "0000000000000000");
  cab[p0 + 881] = 1;
  const f0 = p0 + SECTOR; cab[f0] = 255; cab.set(letras.encode("CD001"), f0 + 1); cab[f0 + 6] = 1;
  return { cab, orden, desde: FIN - datos };
}

async function archivo(dir, nombre, blob) {
  const w = await (await dir.getFileHandle(nombre, { create: true })).createWritable();
  await w.write(blob); await w.close();
}

async function armar({ dir, plantilla, archivos }) {
  const { cab, orden, desde } = planear(archivos);
  cab.set(new Uint8Array(plantilla.ip), 0);
  const w = await (await dir.getFileHandle("track03.bin", { create: true })).createWritable();
  const total = FIN + COLA - INICIO, POR = 2048;
  let lba = INICIO, lote = new Uint8Array(POR * CRUDO), n = 0, aviso = 0;
  const vaciar = async () => {
    if (!n) return;
    await w.write(lote.subarray(0, n * CRUDO));
    lote = new Uint8Array(POR * CRUDO); n = 0;
    if (performance.now() - aviso > 300) { aviso = performance.now(); postMessage({ avance: (lba - INICIO) / total }); }
  };
  const sector = async (b, o) => {
    if (b) lote.set(b.subarray(o, Math.min(o + SECTOR, b.length)), n * CRUDO + 16);
    sellar(lote, n * CRUDO, lba++);
    if (++n === POR) await vaciar();
  };
  for (let o = 0; o < cab.length; o += SECTOR) await sector(cab, o);
  while (lba < desde) await sector(null);
  for (const h of orden) {
    for (let o = 0; o < h.largo; o += 1 << 23) {
      const b = new Uint8Array(await h.archivo.blob.slice(o, o + (1 << 23)).arrayBuffer());
      for (let i = 0; i < b.length; i += SECTOR) await sector(b, i);
    }
  }
  while (lba < FIN + COLA) await sector(null);
  await vaciar();
  await w.close();
  await archivo(dir, "track01.bin", plantilla.pista1);
  await archivo(dir, "track02.raw", plantilla.pista2);
  await archivo(dir, "disc.gdi", "3\n1 0 4 2352 track01.bin 0\n2 600 0 2352 track02.raw 0\n3 45000 4 2352 track03.bin 0\n");
}
onmessage = (e) => armar(e.data).then(() => postMessage({ listo: true }), (x) => postMessage({ error: String(x && x.message || x) }));
