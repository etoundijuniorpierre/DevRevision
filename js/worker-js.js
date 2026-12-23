/* RévisionDev — exécution JavaScript / TypeScript / React / Angular dans un Web Worker.
 * Les bibliothèques sont chargées à la demande depuis un CDN puis mises en cache par le navigateur.
 */
const CDN = {
  ts: 'https://cdn.jsdelivr.net/npm/typescript@5.6.3/lib/typescript.js',
  react: 'https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.development.js',
  scheduler: 'https://cdn.jsdelivr.net/npm/scheduler@0.23.2/umd/scheduler.development.js',
  schedmock: 'https://cdn.jsdelivr.net/npm/scheduler@0.23.2/umd/scheduler-unstable_mock.development.js',
  rtr: 'https://cdn.jsdelivr.net/npm/react-test-renderer@18.3.1/umd/react-test-renderer.development.js',
  rxjs: 'https://cdn.jsdelivr.net/npm/rxjs@7.8.1/dist/bundles/rxjs.umd.min.js',
};
const loaded = {};
function need(name) {
  if (loaded[name]) return;
  importScripts(CDN[name]);
  loaded[name] = true;
}

self.IS_REACT_ACT_ENVIRONMENT = true;

// ---------- utilitaires accessibles aux tests ----------
function __ser(v, seen) {
  seen = seen || new Set();
  if (v === undefined) return null;
  if (v === null || typeof v === 'boolean' || typeof v === 'string') return v;
  if (typeof v === 'number') return Number.isFinite(v) ? v : null;
  if (typeof v === 'bigint') return Number(v);
  if (typeof v === 'function') return '[Function ' + (v.name || 'anonyme') + ']';
  if (typeof v === 'symbol') return v.toString();
  if (seen.has(v)) return '[Circular]';
  seen.add(v);
  let out;
  if (Array.isArray(v)) out = v.map((x) => __ser(x, seen));
  else if (v instanceof Map) { out = {}; for (const [k, x] of v) out[String(k)] = __ser(x, seen); }
  else if (v instanceof Set) out = [...v].map((x) => __ser(x, seen));
  else if (v instanceof Date) out = v.toISOString();
  else if (v instanceof Error) out = v.name + ': ' + v.message;
  else { out = {}; for (const k of Object.keys(v)) out[k] = __ser(v[k], seen); }
  seen.delete(v);
  return out;
}
function __errmsg(e) {
  if (e && e.name && e.message !== undefined) return e.name + ': ' + e.message;
  return String(e);
}
function raises(fn) {
  try {
    const r = fn();
    if (r && typeof r.then === 'function') return r.then(() => 'none', (e) => (e && e.name) || 'Error');
  } catch (e) { return (e && e.name) || 'Error'; }
  return 'none';
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// --- aides React (react-test-renderer) ---
function nodeText(n) {
  if (n == null) return '';
  if (typeof n === 'string' || typeof n === 'number') return String(n);
  if (Array.isArray(n)) return n.map(nodeText).join('');
  return (n.children || []).map(nodeText).join('');
}
function mount(el) {
  const TR = self.ReactTestRenderer;
  let r;
  TR.act(() => { r = TR.create(el); });
  const hosts = (pred) => r.root.findAll((n) => typeof n.type === 'string' && pred(n));
  const pickOne = (list, sel, what) => {
    let n;
    if (typeof sel === 'number') n = list[sel];
    else if (typeof sel === 'string') n = list.find((x) => nodeText(x).includes(sel) || x.props.name === sel || x.props.placeholder === sel || x.props['data-testid'] === sel || x.props.id === sel);
    else n = list[0];
    if (!n) throw new Error(what + ' introuvable : ' + sel);
    return n;
  };
  const api = {
    renderer: r,
    get root() { return r.root; },
    text: () => nodeText(r.root),
    has: (s) => nodeText(r.root).includes(s),
    count: (tag) => hosts((n) => n.type === tag).length,
    textOf: (tag, i) => { const n = hosts((x) => x.type === tag)[i || 0]; return n ? nodeText(n) : null; },
    texts: (tag) => hosts((x) => x.type === tag).map(nodeText),
    all: (tag) => hosts((n) => n.type === tag),
    attr: (tag, i, name) => hosts((n) => n.type === tag)[i].props[name],
    click(sel) {
      const b = pickOne(hosts((n) => typeof n.props.onClick === 'function'), sel, 'Élément cliquable');
      TR.act(() => { b.props.onClick({ preventDefault() {}, stopPropagation() {}, target: b.props, currentTarget: b.props }); });
      return api;
    },
    type(sel, value) {
      const inp = pickOne(hosts((n) => ['input', 'textarea', 'select'].includes(n.type)), sel, 'Champ');
      const target = { value, checked: !!value, name: inp.props.name, type: inp.props.type };
      TR.act(() => { inp.props.onChange && inp.props.onChange({ target, currentTarget: target, preventDefault() {} }); });
      return api;
    },
    submit() {
      const f = hosts((n) => n.type === 'form')[0];
      if (!f) throw new Error('Aucun <form>');
      TR.act(() => { f.props.onSubmit({ preventDefault() {}, target: {} }); });
      return api;
    },
    update(el2) { TR.act(() => { r.update(el2); }); return api; },
    async wait(ms) { await TR.act(async () => { await sleep(ms || 0); }); return api; },
    unmount() { TR.act(() => { r.unmount(); }); return api; },
  };
  return api;
}

// --- bouchons Angular minimalistes (assez pour tester la logique des classes) ---
function makeAngular() {
  const rx = self.rxjs;
  const classDeco = () => (t) => t;
  const propDeco = () => function () {};
  const signal = (v) => {
    let val = v;
    const s = () => val;
    s.set = (nv) => { val = nv; };
    s.update = (f) => { val = f(val); };
    s.asReadonly = () => () => val;
    return s;
  };
  const singletons = new Map();
  const inject = (tok) => {
    if (!singletons.has(tok)) singletons.set(tok, new tok());
    return singletons.get(tok);
  };
  class EventEmitter extends rx.Subject { emit(v) { this.next(v); } }
  const core = {
    Component: classDeco, Injectable: classDeco, Pipe: classDeco, Directive: classDeco, NgModule: classDeco,
    Input: propDeco, Output: propDeco, HostListener: propDeco, HostBinding: propDeco, ViewChild: propDeco,
    EventEmitter, signal, computed: (f) => () => f(), effect: (f) => { f(); return { destroy() {} }; },
    input: (v) => signal(v), output: () => new EventEmitter(), inject,
    ChangeDetectionStrategy: { OnPush: 0, Default: 1 },
  };
  class AbstractControl {
    constructor(value, validators) { this.validators = [].concat(validators || []); this.touched = false; this.setValue(value); }
    setValue(v) { this.value = v; this.errors = null; for (const f of this.validators) { const e = f(this); if (e) this.errors = Object.assign(this.errors || {}, e); } }
    get valid() { return !this.errors; }
    get invalid() { return !!this.errors; }
    hasError(k) { return !!(this.errors && this.errors[k]); }
    markAsTouched() { this.touched = true; }
  }
  class FormControl extends AbstractControl {}
  class FormGroup {
    constructor(controls, validators) { this.controls = controls; this.validators = [].concat(validators || []); }
    get(k) { return this.controls[k]; }
    get value() { const o = {}; for (const k in this.controls) o[k] = this.controls[k].value; return o; }
    get errors() { let e = null; for (const f of this.validators) { const r = f(this); if (r) e = Object.assign(e || {}, r); } return e; }
    get valid() { return !this.errors && Object.values(this.controls).every((c) => c.valid); }
    get invalid() { return !this.valid; }
  }
  const Validators = {
    required: (c) => (c.value === null || c.value === undefined || c.value === '' ? { required: true } : null),
    minLength: (n) => (c) => (c.value && c.value.length < n ? { minlength: { requiredLength: n, actualLength: c.value.length } } : null),
    maxLength: (n) => (c) => (c.value && c.value.length > n ? { maxlength: { requiredLength: n, actualLength: c.value.length } } : null),
    min: (n) => (c) => (c.value !== null && c.value < n ? { min: { min: n, actual: c.value } } : null),
    max: (n) => (c) => (c.value !== null && c.value > n ? { max: { max: n, actual: c.value } } : null),
    email: (c) => (c.value && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(c.value) ? { email: true } : null),
    pattern: (re) => (c) => (c.value && !new RegExp(re).test(c.value) ? { pattern: true } : null),
  };
  const forms = { FormControl, FormGroup, AbstractControl, Validators, ReactiveFormsModule: class {}, FormsModule: class {} };
  return { core, forms, common: { CommonModule: class {}, NgIf: class {}, NgFor: class {} },
    router: { Router: class { navigate(c) { this.last = c; return Promise.resolve(true); } }, RouterModule: class {} },
    reset() { singletons.clear(); } };
}

// --- vérification de types TypeScript (module TypeScript uniquement) ---
const LIBBASE = 'https://cdn.jsdelivr.net/npm/typescript@5.6.3/lib/';
const libText = {};
const libSF = {};
function getLib(name) {
  name = name.split('/').pop();
  if (libText[name] === undefined) {
    const x = new XMLHttpRequest();
    x.open('GET', LIBBASE + name, false);
    x.send();
    libText[name] = x.status === 200 ? x.responseText : null;
  }
  return libText[name];
}
const PRELUDE = `
declare const __h: any;
declare function __ser(v: any): any;
declare function __errmsg(e: any): string;
declare function raises(f: () => any): any;
declare function sleep(ms: number): Promise<void>;
declare const console: { log(...a: any[]): void; info(...a: any[]): void; warn(...a: any[]): void; error(...a: any[]): void; table(x: any): void };
declare function setTimeout(f: (...a: any[]) => void, ms?: number, ...a: any[]): number;
declare function clearTimeout(id?: number): void;
declare function setInterval(f: (...a: any[]) => void, ms?: number, ...a: any[]): number;
declare function clearInterval(id?: number): void;
declare function structuredClone<T>(v: T): T;
`;
function typecheck(code) {
  const opts = { target: ts.ScriptTarget.ES2020, lib: ['lib.es2022.d.ts'], strict: true, noEmit: true, types: [],
    experimentalDecorators: true, skipLibCheck: true, module: ts.ModuleKind.CommonJS };
  const files = { 'main.ts': code, 'prelude.d.ts': PRELUDE };
  const host = {
    getSourceFile(fn, lv) {
      const base = fn.split('/').pop();
      if (files[base] != null) return ts.createSourceFile(base, files[base], lv, true);
      if (/^lib\..*\.d\.ts$/.test(base)) {
        if (!libSF[base]) { const t = getLib(base); if (t == null) return undefined; libSF[base] = ts.createSourceFile(base, t, lv, true); }
        return libSF[base];
      }
      return undefined;
    },
    getDefaultLibFileName: () => 'lib.es2022.d.ts',
    writeFile() {}, getCurrentDirectory: () => '', getDirectories: () => [],
    fileExists: (fn) => { const b = fn.split('/').pop(); return files[b] != null || (/^lib\./.test(b) && getLib(b) != null); },
    readFile: (fn) => { const b = fn.split('/').pop(); return files[b] != null ? files[b] : getLib(b); },
    getCanonicalFileName: (f) => f, useCaseSensitiveFileNames: () => true, getNewLine: () => '\n',
  };
  const prog = ts.createProgram(['main.ts', 'prelude.d.ts'], opts, host);
  return ts.getPreEmitDiagnostics(prog).filter((d) => d.file && d.file.fileName === 'main.ts' && d.category === ts.DiagnosticCategory.Error);
}

let NG = null;
function requireStub(name) {
  if (name === 'react') return self.React;
  if (name === 'rxjs' || name === 'rxjs/operators') return self.rxjs;
  if (name.startsWith('@angular/')) {
    const k = name.split('/')[1];
    if (NG && NG[k]) return NG[k];
  }
  throw new Error('Module introuvable dans le bac à sable : ' + name);
}

function fmtArg(a) {
  if (typeof a === 'string') return a;
  try { return JSON.stringify(__ser(a)); } catch (e) { return String(a); }
}

self.onmessage = async (ev) => {
  const { id, lang, code } = ev.data;
  const out = [];
  const err = [];
  try {
    const isTS = lang !== 'javascript';
    if (isTS) need('ts');
    if (lang === 'react') { need('react'); need('scheduler'); need('schedmock'); need('rtr'); }
    if (lang === 'angular' || /from ['"]rxjs/.test(code)) { need('rxjs'); }
    if (lang === 'angular') { NG = makeAngular(); }

    let js = code;
    if (isTS) {
      const r = ts.transpileModule(code, {
        compilerOptions: {
          target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.React,
          experimentalDecorators: true, emitDecoratorMetadata: false, esModuleInterop: true, useDefineForClassFields: false,
        },
        reportDiagnostics: true, fileName: lang === 'react' ? 'main.tsx' : 'main.ts',
      });
      let diags = (r.diagnostics || []).filter((d) => d.category === ts.DiagnosticCategory.Error);
      let kind = 'Erreur de syntaxe';
      if (!diags.length && lang === 'typescript' && ev.data.typecheck !== false) {
        try { diags = typecheck(code); kind = 'Erreur de type (TypeScript strict)'; } catch (e) { /* vérification indisponible : on exécute quand même */ }
      }
      if (diags.length) {
        const msg = diags.map((d) => {
          const pos = d.file ? d.file.getLineAndCharacterOfPosition(d.start) : null;
          return (pos ? `Ligne ${pos.line + 1}:${pos.character + 1} — ` : '') + ts.flattenDiagnosticMessageText(d.messageText, '\n');
        }).join('\n');
        self.postMessage({ id, type: 'done', stdout: '', stderr: kind + ' :\n' + msg, exit: 1, compile_error: true });
        return;
      }
      js = r.outputText;
    }
    // le délai d'exécution ne démarre qu'ici (chargements et vérification de types exclus)
    self.postMessage({ id, type: 'ready' });
    const con = {
      log: (...a) => out.push(a.map(fmtArg).join(' ')),
      info: (...a) => out.push(a.map(fmtArg).join(' ')),
      warn: (...a) => err.push(a.map(fmtArg).join(' ')),
      error: (...a) => {
        const s = a.map(fmtArg).join(' ');
        if (/not wrapped in act|ReactDOMTestUtils|Each child in a list should have a unique "key"/.test(s) && lang !== 'react') return;
        err.push(s);
      },
      table: (x) => out.push(JSON.stringify(__ser(x))),
    };
    const h = {};
    const mod = { exports: {} };
    const fn = new Function('exports', 'module', 'require', 'React', 'console', '__h', js);
    fn(mod.exports, mod, requireStub, self.React, con, h);
    let results = null;
    if (h.p) results = await h.p;
    await sleep(0);
    if (results) out.push('\n@@RESULTS@@' + JSON.stringify(results));
    self.postMessage({ id, type: 'done', stdout: out.join('\n'), stderr: err.join('\n'), exit: 0 });
  } catch (e) {
    let msg = __errmsg(e);
    if (e instanceof SyntaxError) msg = 'Erreur de syntaxe : ' + e.message;
    if (/importScripts|NetworkError|Failed to execute/.test(msg)) msg = 'Impossible de charger le compilateur depuis Internet (connexion requise la première fois).\n' + msg;
    err.push(msg);
    self.postMessage({ id, type: 'done', stdout: out.join('\n'), stderr: err.join('\n'), exit: 1 });
  }
};
