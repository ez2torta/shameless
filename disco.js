/* Arma el disco en un worker. GDI: el area de datos (pista 3) con los archivos puestos hacia el borde
 * del disco, como mkdcdisc. CDI: una pista de audio en silencio y, en la segunda sesion, los datos
 * seguidos (modo 2, forma 1), con el programa revuelto como lo pide la consola en un CD.
 * Recibe { dir, plantilla: { ip, pista1, pista2 } o { ip, cola }, archivos: [{ ruta, blob }], cd }.
 * Los nombres reales van en la extension Rock Ridge, que es la que lee KallistiOS. */
"use strict";
const COLA = 150, SECTOR = 2048, CRUDO = 2352, XA = 2336, CABEN = 348100;     /* CABEN: segunda sesion de un CD de 80 minutos */
let INICIO = 45000, FIN = 549000;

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

/* Sector de datos del CDI: subcabecera, 2048 bytes, EDC y ECC (con la cabecera en cero). */
const paso = new Uint8Array(CRUDO);
function sellarXa(b, o) {
  paso.fill(0); paso[18] = paso[22] = 9;
  paso.set(b.subarray(o + 8, o + 8 + SECTOR), 24);
  let e = 0;
  for (let i = 16; i < 2072; i++) e = e >>> 8 ^ edc[(e ^ paso[i]) & 255];
  paso[2072] = e; paso[2073] = e >>> 8; paso[2074] = e >>> 16; paso[2075] = e >>> 24;
  paridad(paso, 0, 86, 24, 2, 86, 2076);
  paridad(paso, 0, 52, 43, 86, 88, 2248);
  b.set(paso.subarray(16), o);
}
/* El orden revuelto en que la consola espera el programa cuando parte desde un CD. */
function revolver(b) {
  const r = new Uint8Array(b.length);
  let azar = b.length & 0xffff, o = 0, s = 0;
  for (let q = 1 << 21; q >= 32; q >>= 1) {
    for (; b.length - o >= q; o += q) {
      const n = q / 32, ix = Uint32Array.from({ length: n }, (_, i) => i);
      for (let i = n - 1; i >= 0; i--) {
        azar = azar * 2109 + 9273 & 0x7fff;
        const x = Math.floor((azar + 0xc000 & 0xffff) * i / 65536), t = ix[i];
        ix[i] = ix[x]; ix[x] = t;
        r.set(b.subarray(o + 32 * ix[i], o + 32 * ix[i] + 32), s); s += 32;
      }
    }
  }
  r.set(b.subarray(o), s);
  return r;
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

/* En un GDI la carpeta principal va sin Rock Ridge y con los nombres enteros en mayusculas: con
 * esos campos, una consola se reiniciaba antes de la pantalla de SEGA (en el emulador no pasa). */
function planear(archivos, cd) {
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
    for (const h of d.lista) h.id = d === raiz && !cd ? h.nombre.toUpperCase() : corto(h.nombre, usados, !!h.hijos);
    d.lista.sort((a, b) => a.id < b.id ? -1 : 1);
    for (const h of d.lista) if (h.hijos) { h.padre = d; carpetas.push(h); }
  }
  const recorrer = (d) => { for (const h of d.lista) if (h.hijos) recorrer(h); for (const h of d.lista) if (h.archivo) orden.push(h); };
  recorrer(raiz);
  const arranque = orden.findIndex((h) => h.nombre === "1ST_READ.BIN" );
  orden.push(orden.splice(arranque, 1)[0]);             // el programa, al borde
  carpetas.forEach((d, i) => { d.numero = i + 1; });
  const extra = (d, h) => d === raiz && !cd ? [] : nm(h.nombre);
  const medir = (d) => {
    let n = 34 + 7 + 1 + 34;
    n += n & 1;
    for (const h of d.lista) {
      const r = registro(letras.encode(h.archivo ? h.id + ";1" : h.id), 0, 0, false, extra(d, h)).length;
      if (n % SECTOR + r > SECTOR) n = Math.ceil(n / SECTOR) * SECTOR;
      n += r;
    }
    return Math.ceil(n / SECTOR) * SECTOR;
  };
  let lba = INICIO + 20;
  for (const d of carpetas) { d.lba = lba; d.largo = medir(d); lba += d.largo / SECTOR; }
  const datos = orden.reduce((s, h) => s + Math.ceil(h.largo / SECTOR), 0);
  if (cd) FIN = lba + datos;
  if (cd && FIN - INICIO > CABEN) throw new Error("no cabe en el disco: sobran " + (FIN - INICIO - CABEN) * 2 + " KB");
  if (lba + datos > FIN) throw new Error("no cabe en el disco: sobran " + (lba + datos - FIN) * 2 + " KB");
  let p = FIN - datos;
  for (const h of orden) { h.lba = h.largo ? p : FIN - datos; p += Math.ceil(h.largo / SECTOR); }

  const cab = new Uint8Array((lba - INICIO) * SECTOR), en = (l) => (l - INICIO) * SECTOR;
  for (const d of carpetas) {
    let o = en(d.lba);
    const pon = (r) => { if (o % SECTOR + r.length > SECTOR) o = Math.ceil(o / SECTOR) * SECTOR; cab.set(r, o); o += r.length; };
    pon(registro(Uint8Array.of(0), d.lba, d.largo, true, d === raiz && cd ? Uint8Array.of(0x53, 0x50, 7, 1, 0xbe, 0xef, 0) : []));
    const u = d.padre || raiz;
    pon(registro(Uint8Array.of(1), u.lba, u.largo, true, []));
    for (const h of d.lista) pon(registro(letras.encode(h.archivo ? h.id + ";1" : h.id), h.lba, h.largo, !!h.hijos, extra(d, h)));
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
  for (const o of [813, 830, 847, 864]) texto(o, 16, o < 847 ? new Date().toISOString().replace(/\D/g, "").slice(0, 14) + "00" : "0000000000000000");
  cab[p0 + 881] = 1;
  const f0 = p0 + SECTOR; cab[f0] = 255; cab.set(letras.encode("CD001"), f0 + 1); cab[f0 + 6] = 1;
  return { cab, orden, desde: FIN - datos };
}

async function archivo(dir, nombre, blob) {
  const w = await (await dir.getFileHandle(nombre, { create: true })).createWritable();
  await w.write(blob); await w.close();
}

async function armarCd({ dir, plantilla, archivos }) {
  INICIO = 11702;
  const uno = archivos.find((a) => a.ruta === "1ST_READ.BIN");
  uno.blob = new Blob([revolver(new Uint8Array(await uno.blob.arrayBuffer()))]);
  const { cab, orden } = planear(archivos, true);
  cab.set(new Uint8Array(plantilla.ip), 0);
  const w = await (await dir.getFileHandle("kof2002um.cdi", { create: true })).createWritable();
  const total = FIN - INICIO, POR = 2048, hueco = (n) => {
    const b = new Uint8Array(n * XA);
    for (let i = 0; i < n; i++) b[i * XA + 2] = b[i * XA + 6] = 0x20;
    return b;
  };
  await w.write(new Uint8Array(452 * CRUDO));            // 150 de espera y 302 de silencio
  await w.write(hueco(150));
  let lote = new Uint8Array(POR * XA), n = 0, van = 0, aviso = 0;
  const vaciar = async () => {
    if (!n) return;
    await w.write(lote.subarray(0, n * XA));
    lote = new Uint8Array(POR * XA); n = 0;
    if (performance.now() - aviso > 300) { aviso = performance.now(); postMessage({ avance: van / total }); }
  };
  const poner = async (b) => {
    for (let o = 0; o < b.length; o += SECTOR) {
      lote.set(b.subarray(o, Math.min(o + SECTOR, b.length)), n * XA + 8);
      sellarXa(lote, n * XA); van++;
      if (++n === POR) await vaciar();
    }
  };
  await poner(cab);
  for (const h of orden)
    for (let o = 0; o < h.largo; o += 1 << 23) await poner(new Uint8Array(await h.archivo.blob.slice(o, o + (1 << 23)).arrayBuffer()));
  await vaciar();
  if (van !== total) throw new Error("el disco quedó de otro largo");
  await w.write(hueco(2));
  /* La descripcion de las pistas va al final: solo cambian los largos. */
  const cola = new Uint8Array(plantilla.cola), v = new DataView(cola.buffer), largo = total + 2;
  v.setUint32(0x181, largo, true); v.setUint32(0x19f, largo + 150, true); v.setUint32(0x1bc, largo + 150, true); v.setUint32(0x296, largo + 18602, true);
  await w.write(cola);
  await w.close();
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
onmessage = (e) => (e.data.cd ? armarCd : armar)(e.data).then(() => postMessage({ listo: true }), (x) => postMessage({ error: String(x && x.message || x) }));
