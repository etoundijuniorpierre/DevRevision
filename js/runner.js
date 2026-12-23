/* RévisionDev — choix du moteur d'exécution (serveur local, Pyodide, Web Worker). */
(function () {
  const INSTALL_KEY = { java: 'java', kotlin: 'kotlin', c: 'gcc', cpp: 'gcc', rust: 'rust', go: 'go', csharp: 'dotnet', dart: 'dart', bash: 'bash' };
  const Runner = {
    server: null,          // {tools:{python:'Python 3.x', java:'...'}} si server.py tourne
    pyver: null,
    async init() {
      if (location.protocol.startsWith('http')) {
        try {
          const r = await fetch('/api/health', { cache: 'no-store' });
          if (r.ok) this.server = await r.json();
        } catch (e) { this.server = null; }
      }
      const pv = this.server && this.server.tools.python && /(\d+)\.(\d+)/.exec(this.server.tools.python);
      this.pyver = pv ? Number(pv[1]) + Number(pv[2]) / 100 : 3.12; // 3.7 -> 3.07, 3.15 -> 3.15
      return this.server;
    },
    async api(path, body) {
      const r = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-RD': '1' }, body: JSON.stringify(body || {}) });
      return r.json();
    },
    has(tool) { return !!(this.server && this.server.tools[tool]); },
    installKey(lang) { return INSTALL_KEY[lang]; },
    // Disponibilité d'un langage : 'server' | 'browser' | null
    engine(lang) {
      const L = Harness.LANGS[lang];
      if (!L) return null;
      if (L.run === 'worker' || L.run === 'sql' || L.run === 'web') return 'browser';
      if (L.run === 'python') return this.has('python') ? 'server' : 'browser';
      return this.has(L.run) ? 'server' : null;
    },
    pyverForHarness() { return this.pyver && this.pyver < 3.09 ? 3.0 : 3.12; },

    async run(lang, code, opts) {
      opts = opts || {};
      const eng = this.engine(lang);
      const t0 = performance.now();
      let r;
      const files = typeof code === 'object' ? code.files : undefined;
      const src = typeof code === 'object' ? code.code : code;
      if (eng === 'server') {
        const tool = Harness.LANGS[lang].run;
        try {
          r = await this.api('/api/run', { lang: tool, code: src, files, stdin: opts.stdin || '', timeout: opts.timeout || 10 });
        } catch (e) {
          r = { stdout: '', stderr: 'Serveur injoignable. Relancez server.py (ou Lancer.bat).', exit: -1 };
        }
      } else if (eng === 'browser') {
        r = await (lang === 'python' ? this.worker('py', src, opts) : this.worker('js', src, Object.assign({ lang }, opts)));
      } else {
        const label = Harness.LANGS[lang].label;
        r = {
          stdout: '', exit: -1, missing: true,
          stderr: this.server
            ? `${label} n'est pas installé sur cet ordinateur.\nOuvrez la page « Outils » (menu en haut) et cliquez sur « Installer » : la plateforme s'en charge.`
            : `${label} s'exécute sur votre ordinateur : lancez la plateforme avec Lancer.bat (ou python server.py), puis installez l'outil depuis la page « Outils ».`,
        };
      }
      r.ms = r.ms || Math.round(performance.now() - t0);
      return r;
    },

    // ---- workers navigateur avec délai maximum ----
    _w: {},
    _id: 0,
    worker(kind, code, opts) {
      const file = kind === 'py' ? 'js/worker-py.js' : kind === 'sql' ? 'js/worker-sql.js' : 'js/worker-js.js';
      const limit = (opts.timeout || 8) * 1000;
      return new Promise((resolve) => {
        if (!this._w[kind]) this._w[kind] = new Worker(file);
        const w = this._w[kind];
        const id = ++this._id;
        let timer = null;
        const loadTimer = setTimeout(() => finish({ stdout: '', stderr: 'Chargement du moteur trop long. Rechargez la page, puis réessayez.', exit: -1 }, true), 120000);
        const finish = (res, kill) => {
          clearTimeout(timer); clearTimeout(loadTimer);
          w.removeEventListener('message', onMsg);
          if (kill) { w.terminate(); delete this._w[kind]; }
          resolve(res);
        };
        const onMsg = (ev) => {
          if (ev.data.id !== id) return;
          if (ev.data.type === 'ready') {
            clearTimeout(loadTimer);
            timer = setTimeout(() => finish({ stdout: '', stderr: `Temps limite dépassé (${limit / 1000}s) : boucle infinie, ou solution trop lente ?`, exit: -1, timeout: true }, true), limit);
          } else if (ev.data.type === 'done') finish(ev.data, false);
        };
        w.addEventListener('message', onMsg);
        w.onerror = (e) => finish({ stdout: '', stderr: 'Erreur du moteur : ' + (e.message || e), exit: -1 }, true);
        w.postMessage({ id, code, lang: opts.lang, stdin: opts.stdin || '', init: opts.init || '', bytes: opts.bytes || null });
      });
    },

    // ---- SQLite (sql.js) ----
    async sql(init, code, timeout, bytes) {
      const t0 = performance.now();
      const r = await this.worker('sql', code, { init, timeout: timeout || 10, bytes });
      if (r.stderr && !r.error) r.error = r.stderr;
      r.ms = Math.round(performance.now() - t0);
      return r;
    },
    lastSet(r) { return r && r.results && r.results.length ? r.results[r.results.length - 1] : null; },
    compareSets(exp, got, ordered) {
      if (!got) return 'Votre requête ne renvoie aucun tableau de résultat (un SELECT est attendu).';
      const ce = exp.columns.length, cg = got.columns.length;
      if (ce !== cg) return `Nombre de colonnes différent : ${cg} au lieu de ${ce} (colonnes attendues : ${exp.columns.join(', ')}).`;
      if (exp.values.length !== got.values.length) return `Nombre de lignes différent : ${got.values.length} au lieu de ${exp.values.length}.`;
      const cell = (v) => (typeof v === 'number' ? String(Math.round(v * 1e6) / 1e6) : v === null ? '\u0000NULL' : String(v));
      const key = (row) => row.map(cell).join('\u0001');
      const a = exp.values.map(key), b = got.values.map(key);
      if (!ordered) { a.sort(); b.sort(); }
      for (let i = 0; i < a.length; i++) {
        if (a[i] !== b[i]) return ordered ? `Ligne ${i + 1} différente (vérifiez les valeurs et l'ordre du tri).` : 'Les lignes ne correspondent pas aux valeurs attendues.';
      }
      return null;
    },
    async testSql(ex, code, which) {
      const db = window.SQLDB[ex.db || 'boutique'];
      const tests = Harness.pick(ex, which);
      const tail = ex.check ? '\n;\n' + ex.check : '';
      const grades = [];
      let ms = 0, stderr = '';
      for (const t of tests) {
        const init = db.schema + (t.v ? db.extra : '');
        const e = await this.sql(init, ex.sol + tail);
        const g = await this.sql(init, code + tail);
        ms += g.ms || 0;
        const expSet = this.lastSet(e);
        if (e.error || !expSet) { grades.push({ pass: false, err: 'Erreur dans la solution de référence : ' + (e.error || 'aucun résultat') }); continue; }
        if (g.error) {
          grades.push({ pass: false, exp: expSet, err: 'Erreur SQL : ' + g.error });
          if (!stderr) stderr = 'SQLite a refusé la requête : ' + g.error;
          continue;
        }
        const gotSet = this.lastSet(g);
        const why = this.compareSets(expSet, gotSet, !!ex.ordered);
        grades.push({ pass: !why, exp: expSet, got: gotSet, why });
      }
      return { grades, stdout: '', stderr, ms, raw: {} };
    },
    // Programme complet : chaque test fournit une entrée standard et attend une sortie précise.
    async testIo(ex, lang, code, which) {
      const tests = Harness.pick(ex, which);
      const grades = [];
      let ms = 0, stderr = '', stdout = '';
      for (const [input, expected] of tests) {
        const r = await this.run(lang, code, { stdin: input, timeout: ex.timeout || 10 });
        ms += r.ms || 0;
        if (r.missing) return { grades: null, stderr: r.stderr, missing: true };
        const got = Harness.normOut(r.stdout);
        const pass = got === Harness.normOut(expected);
        if (r.stderr && !stderr) stderr = r.stderr;
        if (!stdout) stdout = '';
        grades.push(r.exit && !pass ? { pass, exp: expected, err: (r.stderr || 'code de sortie ' + r.exit).slice(0, 400) } : { pass, exp: expected, got });
      }
      return { grades, stdout, stderr, ms, raw: {} };
    },

    /* Page HTML : affichée dans une iframe isolée (sandbox), puis interrogée par de petites expressions JavaScript.
       Disponibles dans les vérifications : q(sélecteur), qa(sélecteur), css(sélecteur, propriété), box(sélecteur), txt(sélecteur). */
    page(code, exprs, width) {
      return new Promise((resolve) => {
        const key = 'w' + (++this._id);
        const f = document.createElement('iframe');
        f.setAttribute('sandbox', 'allow-scripts');
        // Dans la fenêtre mais invisible : hors de l'écran, le navigateur peut retarder la mise en page et renvoyer des tailles nulles.
        f.tabIndex = -1; f.setAttribute('aria-hidden', 'true');
        f.style.cssText = `position:fixed;left:0;top:0;width:${width}px;height:700px;max-width:none;border:0;opacity:0;pointer-events:none;z-index:-1`;
        const boot = `<script>(function(){var T=${JSON.stringify(exprs).replace(/</g, '\\u003c')};document.currentScript.remove();
var q=function(s){var e=document.querySelector(s);if(!e)throw new Error('élément introuvable : '+s);return e};var qa=function(s){return Array.prototype.slice.call(document.querySelectorAll(s))};
var css=function(s,p){return getComputedStyle(typeof s==='string'?q(s):s).getPropertyValue(p).trim()};var box=function(s){var r=(typeof s==='string'?q(s):s).getBoundingClientRect();return{x:Math.round(r.x),y:Math.round(r.y),w:Math.round(r.width),h:Math.round(r.height)}};
var txt=function(s){return q(s).textContent.replace(/\\s+/g,' ').trim()};
addEventListener('load',async function(){for(var k=0;k<80&&!(innerWidth&&document.documentElement.getBoundingClientRect().width);k++)await new Promise(function(r){setTimeout(r,25)});var R=[];for(var i=0;i<T.length;i++){try{var v=await eval('('+T[i]+')');R.push({ok:true,v:v===undefined?null:v})}catch(e){R.push({ok:false,err:e.message})}}parent.postMessage({key:'${key}',R:JSON.parse(JSON.stringify(R))},'*')})})()</scr` + 'ipt>';
        const m = /^\s*<!doctype[^>]*>/i.exec(code);
        const done = (R) => { clearTimeout(t); removeEventListener('message', on); f.remove(); resolve(R); };
        const on = (ev) => { if (ev.source === f.contentWindow && ev.data && ev.data.key === key) done(ev.data.R); };
        const t = setTimeout(() => done(null), 6000);
        addEventListener('message', on);
        f.srcdoc = m ? m[0] + boot + code.slice(m[0].length) : '<!doctype html>' + boot + code;
        document.body.appendChild(f);
      });
    },
    async testWeb(ex, code, which) {
      const tests = Harness.pick(ex, which);
      const res = [];
      for (const w of [...new Set(tests.map((t) => t.w || 900))]) {          // une largeur d'écran à la fois
        const idx = tests.map((t, i) => ((t.w || 900) === w ? i : -1)).filter((i) => i >= 0);
        const R = await this.page(code, idx.map((i) => tests[i].e), w);
        idx.forEach((i, k) => { res[i] = R ? R[k] : { ok: false, err: 'la page n\'a pas répondu (script bloqué ?)' }; });
      }
      return { grades: Harness.grade(ex, which, res), stdout: '', stderr: '', raw: {} };
    },

    async test(ex, lang, code, which) {
      if (ex.kind === 'web') return this.testWeb(ex, code, which);
      if (ex.kind === 'sql') return this.testSql(ex, code, which);
      if (ex.kind === 'io') return this.testIo(ex, lang, code, which);
      if (ex.kind === 'cmd' || ex.kind === 'inject' || ex.kind === 'file') return window.Sim.test(ex, code, which);
      const src = Harness.build(ex, lang, code, which, { pyver: this.pyverForHarness() });
      const r = await this.run(lang, src, { timeout: ex.timeout || (['kotlin', 'csharp'].includes(lang) ? 30 : 10) });
      const parsed = Harness.parseOutput(r.stdout || '');
      const grades = parsed.results ? Harness.grade(ex, which, parsed.results) : null;
      return { raw: r, stdout: parsed.stdout, stderr: r.stderr, grades, ms: r.ms, missing: r.missing };
    },
  };
  window.Runner = Runner;
})();
