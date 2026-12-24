/* Worker de graficos y textos: corre los mismos .py del repositorio con Pyodide. */
"use strict";
const PY = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
importScripts(PY + "pyodide.js");
let p;
async function correr({ guion, args, entradas, salidas }) {
  if (!p) {
    p = await loadPyodide({ indexURL: PY });
    await p.loadPackage(["numpy", "Pillow"]);
    p.runPython("import os\nfor d in ('/e','/s','/py'): os.makedirs(d, exist_ok=True)");
  }
  const codigo = await fetch("py/" + guion);
  if (!codigo.ok) throw new Error("falta py/" + guion);
  p.FS.writeFile("/py/" + guion, await codigo.text());
  for (const [n, b] of Object.entries(entradas)) {
    p.FS.mkdirTree(("/e/" + n).replace(/\/[^/]*$/, ""));
    p.FS.writeFile("/e/" + n, new Uint8Array(await b.arrayBuffer()));
  }
  p.globals.set("args_js", ["/py/" + guion, ...args]);
  await p.runPythonAsync(guion === "escenarios.py"
    ? "import sys, importlib\nsys.path.insert(0, '/py')\nimport escenarios\nescenarios.uno(tuple(args_js.to_py()[1:]))"
    : "import sys, runpy\nsys.argv = args_js.to_py()\nrunpy.run_path(sys.argv[0], run_name='__main__')");
  const r = {};
  for (const n of salidas) { r[n] = new Blob([p.FS.readFile("/s/" + n)]); p.FS.unlink("/s/" + n); }
  for (const n of Object.keys(entradas)) p.FS.unlink("/e/" + n);
  return r;
}
onmessage = (e) => correr(e.data).then((r) => postMessage({ r }), (x) => postMessage({ error: String(x && x.message || x).slice(-600) }));
