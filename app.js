(() => {
  "use strict";
  const $ = (id) => document.getElementById(id);
  const picker = typeof window.showDirectoryPicker === "function";
  let mapa = new Map(), ocupado = false;
  const T = (t) => window.KofTextos.traducir(t);
  let ultimo = "";              /* lo ultimo que se aviso, en español */
  const consola = () => document.querySelector("input[name=consola]:checked").value;

  const tamano = (n) => n < 1 << 30 ? (n / 1048576).toFixed(0) + " MB" : (n / (1 << 30)).toFixed(2) + " GB";
  const tiempo = (ms) => { const s = Math.round(ms / 1000); return s < 60 ? s + " s" : Math.floor(s / 60) + " min " + s % 60 + " s"; };

  /* Nombres que Chrome no deja escribir, como ~settings.bin: los ports no los usan. */
  const nombreValido = (n) => !/[<>:"\\|?*~\x00-\x1f]|[. ]$/.test(n) && !/^(CON|PRN|AUX|NUL|COM[1-9]|LPT[1-9])(\..*)?$/i.test(n);

  function leerCarpeta(archivos) {
    mapa = new Map();
    for (const f of archivos) {
      const p = (f.webkitRelativePath || f.name).split("/").filter(Boolean), i = p.indexOf("Data");
      const r = i >= 0 ? p.slice(i + 1) : p.slice(1);
      if (r.length) mapa.set(r.join("/"), f);
    }
  }
  function item(clase, texto) {
    const d = document.createElement("div"), m = document.createElement("span"), t = document.createElement("span");
    d.className = "item"; m.className = "marca " + clase;
    m.textContent = clase === "ok" ? "✓" : clase === "mal" ? "✕" : "!"; t.textContent = T(texto);
    d.append(m, t); $("checks").append(d);
  }
  function revisar() {
    const c = consola();
    for (const e of document.querySelectorAll("[data-para]")) e.hidden = !e.dataset.para.split(" ").includes(c);
    $("checks").innerHTML = "";
    let bien = mapa.size > 0;
    if (!mapa.size) $("estado").textContent = T("Todavía no eliges una carpeta.");
    if (mapa.size) {
      let total = 0;
      for (const f of mapa.values()) total += f.size;
      $("estado").textContent = T(mapa.size.toLocaleString(window.KofTextos.idioma()) + " archivos, " + tamano(total) + ".");
      const hay = (p) => mapa.has(p) || [...mapa.keys()].some((r) => r.startsWith(p + "/"));
      const pide = (p, texto) => { const ok = hay(p); item(ok ? "ok" : "mal", texto || "Data/" + p); bien = bien && ok; };
      for (const p of ["game", "ui", "atlas", "fonts", "logos", "strings.txt"]) pide(p);
      const bancos = ["se_wavebank.xwb", "se_soundbank.xsb", "bgm_wavebank.xwb", "bgm_soundbank.xsb"].every((n) => mapa.has("game/" + n));
      const moderno = mapa.has("game/voice.dat") && hay("BGM");
      const audio = moderno || (bancos && c !== "dreamcast");
      item(audio ? "ok" : "mal", audio ? "Audio del juego" : bancos ? "Dreamcast necesita la copia moderna de Steam (voice.dat y BGM)" : "Falta el audio: game/voice.dat y BGM");
      bien = bien && audio;
      item(hay("movie") ? "ok" : "aviso", hay("movie") ? "Videos" : "Sin videos: el juego se los salta");
    }
    $("armar").disabled = !bien || !picker || ocupado;
    $("soporte").textContent = picker ? "" : T("Este navegador no puede guardar carpetas: usa Chrome o Edge en un computador.");
  }

  async function escribir(raiz, ruta, blob) {
    const p = ruta.split("/"), n = p.pop();
    let d = raiz;
    for (const x of p) d = await d.getDirectoryHandle(x, { create: true });
    const w = await (await d.getFileHandle(n, { create: true })).createWritable();
    await w.write(blob); await w.close();
  }
  async function traer(ruta) {
    const r = await fetch(ruta, { cache: "no-store" });
    if (!r.ok) throw new Error("falta " + ruta + " en la página");
    return r.blob();
  }

  async function carpetaKofj(destino, c, aviso) {
    const kofj = destino.name.toLowerCase() === "kofj" && c === "ps3" ? destino : await destino.getDirectoryHandle("kofj", { create: true });
    const sw = c === "switch", bancos = mapa.has("game/bgm_wavebank.xwb");
    await escribir(kofj, "imagen.kofimg", await traer("imagen.kofimg"));
    if (sw) await escribir(destino, "switch/KOF 2002 UM.nro", await traer("switch/KOF 2002 UM.nro"));
    else await escribir(kofj, "copiado.ok", new Blob([]));
    const lista = [...mapa].filter(([r]) => {
      const p = r.split("/");
      if (p[0] === "salida" || !p.every(nombreValido)) return false;
      if (sw) return ["atlas", "fonts", "game", "logos", "ui", "strings.txt"].includes(p[0]) && (r !== "game/voice.dat" || bancos);
      return p[0] !== "movie";
    });
    const total = lista.reduce((s, [, f]) => s + f.size, 0);
    let van = 0;
    for (let i = 0; i < lista.length; i++) {
      await escribir(kofj, "Data/" + lista[i][0], lista[i][1]);
      van += lista[i][1].size;
      if (i % 10 === 0) aviso("Copiando: " + tamano(van) + " de " + tamano(total), van / total * 100);
    }
    if (!bancos && (sw || $("generarXact").checked)) {
      const c = sw ? window.KofConsolas.compresor() : null;
      try { await window.KofAudio.generar(kofj, mapa, aviso, sw ? { calidad: "alta", adpcm: c.adpcm } : {}); }
      finally { if (c) c.cerrar(); }
    }
    if ($("peliculas").checked) {
      const movie = await (await kofj.getDirectoryHandle("Data")).getDirectoryHandle("movie", { create: true });
      await window.KofConsolas.videosMpeg(movie, mapa, aviso);
    }
  }

  async function armarEn(destino) {
    const c = consola(), t0 = performance.now();
    const aviso = (t, pct) => { ultimo = t; $("avance").textContent = T(t); if (typeof pct === "number") $("progreso").style.width = Math.max(0, Math.min(100, pct)).toFixed(1) + "%"; };
    ocupado = true; revisar();
    try {
      aviso("Preparando...", 0);
      let extra = "";
      if (c === "dreamcast") {
        const r = await window.KofConsolas.armarDreamcast(destino, mapa, aviso, document.querySelector("input[name=disco]:checked").value === "cdi");
        if (r.faltan.length) extra = " Tu copia no trae: " + r.faltan.join(", ") + ".";
      } else await carpetaKofj(destino, c, aviso);
      aviso("Listo en " + tiempo(performance.now() - t0) + "." + extra, 100);
      return true;
    } catch (e) {
      const m = String(e && e.message || e);
      aviso("No se pudo terminar: " + m + (/out of memory|allocat|Aborted\(/i.test(m) ? ". Al navegador le faltó memoria: cierra otras pestañas y programas, y vuelve a intentarlo en Chrome o Edge." : ""));
      return false;
    } finally { ocupado = false; revisar(); }
  }

  $("elegir").addEventListener("click", () => $("selector").click());
  window.KofTextos.alCambiar(() => { revisar(); $("avance").textContent = T(ultimo); });
  $("selector").addEventListener("change", () => { leerCarpeta($("selector").files); revisar(); });
  for (const r of document.querySelectorAll("input[name=consola]")) r.addEventListener("change", revisar);
  $("armar").addEventListener("click", async () => {
    let d;
    try { d = await window.showDirectoryPicker({ mode: "readwrite", id: "kof-destino" }); }
    catch (e) { if (e.name !== "AbortError") { ultimo = "No se pudo abrir la carpeta: " + e.message; $("avance").textContent = T(ultimo); } return; }
    await armarEn(d);
  });
  window.addEventListener("beforeunload", (e) => { if (ocupado) e.preventDefault(); });
  revisar();
  window.KofBuilder = { leerCarpeta, revisar, armarEn };
})();
