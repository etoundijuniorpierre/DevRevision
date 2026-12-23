/* RévisionDev — Python dans le navigateur (Pyodide), utilisé quand le serveur local n'est pas lancé. */
let py = null;
self.onmessage = async (ev) => {
  const { id, code, stdin } = ev.data;
  const out = [];
  const err = [];
  try {
    if (!py) {
      importScripts('https://cdn.jsdelivr.net/pyodide/v0.26.4/full/pyodide.js');
      py = await loadPyodide();
    }
    self.postMessage({ id, type: 'ready' });
    py.setStdout({ batched: (s) => out.push(s) });
    py.setStderr({ batched: (s) => err.push(s) });
    const lines = (stdin || '').split('\n');
    let i = 0;
    py.setStdin({ stdin: () => (i < lines.length ? lines[i++] : null) });
    const g = py.globals.get('dict')();
    try {
      await py.runPythonAsync(code, { globals: g, filename: 'main.py' });
    } finally {
      g.destroy();
    }
    self.postMessage({ id, type: 'done', stdout: out.join('\n'), stderr: err.join('\n'), exit: 0 });
  } catch (e) {
    let msg = String(e && e.message || e);
    // On retire les lignes internes de Pyodide de la trace.
    msg = msg.split('\n').filter((l) => !/\/lib\/python3|_pyodide|pyodide\.asm/.test(l)).join('\n');
    if (/importScripts|NetworkError/.test(msg)) msg = 'Impossible de charger Pyodide (Python dans le navigateur). Connexion Internet requise, ou lancez server.py.';
    err.push(msg);
    self.postMessage({ id, type: 'done', stdout: out.join('\n'), stderr: err.join('\n'), exit: 1 });
  }
};
