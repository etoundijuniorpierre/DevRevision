/* RévisionDev — registre des parcours, modules, exercices, notions et fiches. Les fichiers data/, cours/, notions/, biblio/ s'y inscrivent. */
(function () {
  const bt = (s) => (typeof s === 'string' ? s.replace(/´/g, '`') : s);   // « ´ » remplace l'accent grave dans les textes String.raw
  const RD = {
    tracks: [
      { id: 'debut', title: 'Débuter de zéro', icon: '🌱', color: '#1f9d55', desc: 'Aucun prérequis : variables, conditions, boucles, fonctions, expliqués pas à pas.' },
      { id: 'backend', title: 'Backend — Python, Java, C#, Go', icon: '⚙️', color: '#2f6fde', desc: 'La logique côté serveur dans les quatre langages les plus demandés, de la boucle à l\'objet.' },
      { id: 'data', title: 'Bases de données & SQL', icon: '🗄️', color: '#0e7c86', desc: 'SQLite dans le navigateur : requêtes, jointures, conception, index, transactions.' },
      { id: 'frontend', title: 'Frontend — JS, TS, React, Angular', icon: '🎨', color: '#c2410c', desc: 'Le langage du Web, le typage, et les deux grands frameworks d\'interface.' },
      { id: 'mobile', title: 'Mobile — Dart, Flutter, Kotlin', icon: '📱', color: '#7c3aed', desc: 'Applications iOS et Android : Flutter multiplateforme et Kotlin natif.' },
      { id: 'systemes', title: 'Systèmes & bas niveau — C, C++, Rust', icon: '🔧', color: '#475569', desc: 'Mémoire, pointeurs, compilation, systèmes d\'exploitation, embarqué : comprendre et piloter la machine.' },
      { id: 'fonda', title: 'Fondamentaux — structures & complexité', icon: '🧠', color: '#9333ea', desc: 'Tableaux, piles, arbres, graphes, Big-O : ce que demandent les entretiens techniques.' },
      { id: 'infra', title: 'Architecture, réseaux, déploiement', icon: '🌐', color: '#0369a1', desc: 'Comment les applications sont découpées, communiquent et sont mises en ligne.' },
      { id: 'devops', title: 'DevOps — Docker, Linux, Git, CI/CD, Cloud', icon: '🐳', color: '#0284c7', desc: 'Terminal simulé : conteneurs, bases de données sous Docker, pipelines, Kubernetes.' },
      { id: 'cyber', title: 'Cybersécurité & hacking éthique', icon: '🛡️', color: '#b91c1c', desc: 'Attaques et défenses : labos d\'injection SQL, XSS, cryptographie, réseau, code sécurisé.' },
      { id: 'ia', title: 'IA & Machine Learning', icon: '🤖', color: '#db2777', desc: 'Des maths de base aux réseaux de neurones et aux LLM, en codant les algorithmes soi-même.' },
      { id: 'liens', title: 'Relier les technologies', icon: '🧩', color: '#ca8a04', desc: 'Quelle techno pour quel besoin, comment les assembler en une vraie application.' },
    ],
    modules: [],
    byId: {},
    ex: {},
    coreProblems: [],
    notions: [],
    CATS: {
      conditions: 'Conditions', boucles: 'Boucles', fonctions: 'Fonctions', bases: 'Bases : conditions, boucles, arithmétique',
      chaines: 'Chaînes de caractères', tableaux: 'Tableaux & matrices', dicos: 'Dictionnaires & ensembles', maths: 'Mathématiques & nombres',
      algos: 'Algorithmes : tri, recherche, récursivité', structures: 'Structures de données & graphes', dp: 'Programmation dynamique',
      simulation: 'Simulations & problèmes concrets', bits: 'Bits & bas niveau',
    },
    CAT_ORDER: ['conditions', 'boucles', 'fonctions', 'bases', 'maths', 'chaines', 'tableaux', 'dicos', 'simulation', 'bits', 'algos', 'structures', 'dp'],

    /* m = {id, track, title, lang, intro, cours (markdown), exercises:[...]} */
    module(m) {
      m.cours = bt(m.cours);
      m.intro = bt(m.intro);
      m.exercises = m.exercises || [];
      this.prepare(m, m.exercises, 0);
      this.modules.push(m);
      this.byId[m.id] = m;
      return m;
    },
    /* Ajoute des exercices à un module déjà déclaré. Chacun doit avoir son propre id (slug). */
    extend(moduleId, list) {
      const m = this.byId[moduleId];
      if (!m) throw new Error('extend : module inconnu « ' + moduleId + ' »');
      list.forEach((e) => { if (!e.id) throw new Error('extend : exercice sans id dans ' + moduleId + ' : ' + e.title); });
      this.prepare(m, list, m.exercises.length);
      m.exercises.push(...list);
    },
    prepare(m, list, from) {
      const code = ['starter', 'sol', 'code'];
      list.forEach((e) => {
        ['desc', 'q', 'explain', 'title'].forEach((k) => { e[k] = bt(e[k]); });
        if (e.opts) e.opts = e.opts.map(bt);
        if (e.hint) e.hint = [].concat(e.hint).map(bt);
        if (e.kind === 'web' || e.bt) code.forEach((k) => { e[k] = bt(e[k]); });
      });
      list.forEach((e, k) => {
        const i = from + k;
        e.id = m.id + ':' + (e.id || String(i + 1));
        if (this.ex[e.id]) throw new Error('identifiant en double : ' + e.id);
        e.module = m.id;
        e.lang = e.lang || m.lang;
        if (!e.kind) e.kind = e.q ? 'qcm' : e.sig ? 'fn' : e.checks ? 'checks' : e.lang === 'sql' ? 'sql' : 'text';
        e.lvl = e.lvl || 1;
        this.ex[e.id] = e;
      });
    },

    /* Explications des corrigés, rangées à part : clé = id d'exercice (« module:slug ») ou id de problème partagé (« c-age »). */
    explications: {},
    explain(map) { Object.keys(map).forEach((k) => { this.explications[k] = bt(map[k]); }); },
    /* Retouches de QCM : « identifiant ¦ fausse réponse crédible ¦ bonne réponse abrégée ». Voir data/plus/retouches.js. */
    retoucher(texte) {
      texte.trim().split(/\r?\n/).forEach((ligne) => {
        const [id, leurre, court] = ligne.split('¦').map((x) => bt(x.trim()));
        const e = this.ex[id];
        if (!e || e.kind !== 'qcm' || Array.isArray(e.ans)) { console.warn('retouche sans effet : ' + id); return; }
        if (leurre) {
          let k = -1;
          e.opts.forEach((o, i) => { if (i !== e.ans && (k < 0 || o.length < e.opts[k].length)) k = i; });
          e.opts[k] = leurre;
        }
        if (court) { e.complet = e.opts[e.ans]; e.opts[e.ans] = court; }
      });
    },
    applyExplain() {
      const completer = (e) => { if (e.complet) { e.explain = '**Réponse complète :** ' + e.complet + (e.explain ? '\n\n' + e.explain : ''); delete e.complet; } };
      this.modules.forEach((m) => m.exercises.forEach((e) => {
        if (e.explain && String(e.explain).trim()) { completer(e); return; }
        const v = this.explications[e.id] || (e.core && this.explications[e.core]);
        if (v) e.explain = v;
        completer(e);
      }));
    },

    // Problèmes de logique partagés entre plusieurs langages (une solution par langage).
    core(list) { this.coreProblems.push(...list); },

    // Fabrique un module de logique pour un langage à partir des problèmes partagés.
    // cfg.tous : inclure aussi les problèmes sans corrigé dans ce langage (le corrigé d'un autre langage est alors proposé).
    coreModule(cfg) {
      const key = Harness.langKey(cfg.lang);
      const order = (p) => { const i = this.CAT_ORDER.indexOf(p.cat); return i < 0 ? 99 : i; };
      const exercises = this.coreProblems
        .filter((p) => (cfg.tous || p[key] != null || (key === 'ts' && p.js != null)) && Harness.supports(p, cfg.lang))
        .map((p, i) => ({ p, i }))
        .sort((a, b) => order(a.p) - order(b.p) || (a.p.lvl || 1) - (b.p.lvl || 1) || a.i - b.i)
        .map(({ p }) => Object.assign({}, p, { kind: 'fn', lang: cfg.lang, shared: true, core: p.id }));
      return this.module(Object.assign({ notions: true }, cfg, { exercises }));
    },

    /* Leçons d'un module : [{ t: 'titre', md: 'markdown' }, ...]. */
    lessons(moduleId, list) {
      (this.pendingLessons = this.pendingLessons || {})[moduleId] = list.map((l) => ({ t: l.t, md: bt(l.md) }));
    },
    /* Ajoute des leçons à la suite de celles d'un module. */
    moreLessons(moduleId, list) {
      const all = (this.pendingLessons = this.pendingLessons || {});
      all[moduleId] = (all[moduleId] || []).concat(list.map((l) => ({ t: l.t, md: bt(l.md) })));
    },
    lessonsOf(moduleId) {
      const m = this.byId[moduleId];
      const pl = (this.pendingLessons && this.pendingLessons[moduleId]) || (m && m.cours ? [{ t: 'Fiche de cours', md: m.cours }] : []);
      if (!m || !m.notions || !this.notions.length) return pl;
      const key = Harness.langKey(m.lang);
      const nl = this.notions.map((n) => ({ t: n.titre, md: this.notionMd(n, key), notion: n.id }));
      return nl.concat(pl.map((l) => Object.assign({ extra: true }, l)));
    },

    /* Notions : un cours commun à tous les langages, avec des exemples de code propres à chaque langage.
       n = { id, titre, icone, resume, md, code: { nom: { py, java, js, ts, kt, cs, go, rs, c, cpp, dart } }, notes: { nom: { py: 'markdown', ... } } }
       Dans n.md : « @@code nom@@ » insère l'exemple du langage, « @@note nom@@ » une remarque propre au langage (si elle existe). */
    notion(n) {
      n.md = bt(n.md);
      Object.values(n.code || {}).forEach((o) => Object.keys(o).forEach((k) => { o[k] = bt(o[k]); }));
      Object.values(n.notes || {}).forEach((o) => Object.keys(o).forEach((k) => { o[k] = bt(o[k]); }));
      this.notions.push(n);
      this.notions.sort((a, b) => (a.ordre || 0) - (b.ordre || 0));
    },
    NOTION_LANGS: [['py', 'python', 'Python'], ['java', 'java', 'Java'], ['js', 'javascript', 'JavaScript'], ['ts', 'typescript', 'TypeScript'],
      ['kt', 'kotlin', 'Kotlin'], ['cs', 'csharp', 'C#'], ['go', 'go', 'Go'], ['rs', 'rust', 'Rust'], ['c', 'c', 'C'], ['cpp', 'cpp', 'C++'], ['dart', 'dart', 'Dart']],
    notionCode(n, nom, key) {
      const c = n.code && n.code[nom];
      if (!c) return null;
      return c[key] != null ? c[key] : key === 'ts' && c.js != null ? c.js : null;
    },
    notionMd(n, key) {
      const langOf = Object.fromEntries(this.NOTION_LANGS.map(([k, l]) => [k, l]));
      return n.md
        .replace(/@@code (\w+)@@/g, (m, nom) => {
          const code = this.notionCode(n, nom, key);
          if (code == null) return '';
          return '```' + langOf[key] + '\n' + code.replace(/^\n/, '').replace(/\s+$/, '') + '\n```';
        })
        .replace(/@@note (\w+)@@/g, (m, nom) => {
          const t = n.notes && n.notes[nom] && n.notes[nom][key];
          return t ? t : '';
        });
    },

    /** Corrigés d'un langage pour les problèmes partagés (data/corriges/) : « @identifiant », puis le corps de la fonction. */
    corriges(cle, texte) {
      const par = {};
      this.coreProblems.forEach((p) => { par[p.id] = p; });
      texte.split(/^@(?=[\w-]+\r?$)/m).slice(1).forEach((bloc) => {
        const i = bloc.indexOf('\n'), p = par[bloc.slice(0, i).trim()];
        if (p && p[cle] == null) p[cle] = bloc.slice(i + 1).replace(/\s+$/, '');
      });
    },

    /* Bibliothèque de référence : { id, titre, icone, intro, groupes: [{ titre, items: [{ t, quand, code, lang, note }] }] } */
    biblio: [],
    addBiblio(sheet) {
      sheet.intro = bt(sheet.intro);
      sheet.groupes.forEach((g) => { g.intro = bt(g.intro); g.items.forEach((it) => { it.t = bt(it.t); it.note = bt(it.note); it.quand = bt(it.quand); it.danger = bt(it.danger); }); });
      this.biblio.push(sheet);
    },
    /* Complète une fiche existante : groupes ajoutés à la fin (ou fondus dans un groupe de même titre) et « Vos valeurs ». */
    completeBiblio(id, { valeurs, groupes }) {
      const sheet = this.biblio.find((s) => s.id === id);
      const tmp = { groupes }; const n = this.biblio.length;
      this.addBiblio(tmp); this.biblio.length = n;
      if (valeurs) sheet.valeurs = (sheet.valeurs || []).concat(valeurs);
      groupes.forEach((g) => { const m = sheet.groupes.find((x) => x.titre === g.titre); if (m) m.items.push(...g.items); else sheet.groupes.push(g); });
    },

    exercisesOf(trackId) {
      return this.modules.filter((m) => m.track === trackId).flatMap((m) => m.exercises);
    },
  };
  window.RD = RD;
})();
