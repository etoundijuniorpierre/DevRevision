/* RévisionDev — SQLite dans le navigateur (sql.js, WebAssembly).
 * Message reçu : { id, init, code }  -> exécute init (schéma + données) puis code sur une base neuve en mémoire.
 * Réponse : { type:'done', results:[{columns, values}], changes, error }
 */
let BASE = '../vendor/sql.js/dist/';                                // copie locale : fonctionne sans Internet
try { importScripts(BASE + 'sql-wasm.js'); } catch (e) {
  BASE = 'https://cdn.jsdelivr.net/npm/sql.js@1.10.3/dist/';
  importScripts(BASE + 'sql-wasm.js');
}
const SQLp = initSqlJs({ locateFile: (f) => BASE + f });

function splitError(e) { return (e && e.message) || String(e); }

self.onmessage = async (ev) => {
  const { id, init, code, bytes } = ev.data;
  let SQL;
  try { SQL = await SQLp; } catch (e) {
    self.postMessage({ id, type: 'done', error: 'Impossible de charger SQLite : ' + splitError(e) });
    return;
  }
  self.postMessage({ id, type: 'ready' });
  // bytes : une base SQLite complète (ex. votre progression, servie par server.py)
  const db = bytes ? new SQL.Database(new Uint8Array(bytes)) : new SQL.Database();
  try {
    db.exec('PRAGMA foreign_keys = ON;');
    if (init) {
      try { db.exec(init); } catch (e) {
        self.postMessage({ id, type: 'done', error: 'Erreur dans le jeu de données : ' + splitError(e) });
        return;
      }
    }
    const t0 = performance.now();
    // Instruction par instruction, pour garder aussi les SELECT qui ne renvoient aucune ligne (colonnes visibles, 0 ligne).
    const res = [];
    for (const st of db.iterateStatements(code || '')) {
      const columns = st.getColumnNames();
      const values = [];
      while (st.step()) values.push(st.get());
      if (columns.length) res.push({ columns, values });
      st.free();
    }
    self.postMessage({ id, type: 'done', results: res,
      changes: db.getRowsModified(), ms: Math.round(performance.now() - t0) });
  } catch (e) {
    self.postMessage({ id, type: 'done', error: splitError(e) });
  } finally {
    db.close();
  }
};
