/* RévisionDev — écriture compacte des exercices ajoutés à un module existant.
 *   const { q, t, cmd, file, sql, fn, ck, web } = RD.dsl;
 *   RD.extend('git', [ q('slug', 1, 'Titre', 'Question ?', ['bonne réponse', 'fausse', 'fausse'], 'Explication'), ... ]);
 * Chaque exercice a un identifiant stable (slug) : la progression enregistrée survit à l'ajout ou au déplacement d'exercices.
 */
(function () {
  const hash = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
  // Mélange stable : l'ordre des réponses dépend de l'identifiant, pas du hasard (la même question garde le même ordre).
  function shuffle(list, seed) {
    const a = list.map((v, i) => ({ v, i }));
    let s = hash(seed) || 1;
    for (let i = a.length - 1; i > 0; i--) { s = (Math.imul(s, 48271) >>> 0) % 2147483647 || 1; const j = s % (i + 1); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  const D = {
    /** QCM : la bonne réponse est écrite en premier (ou les n premières avec extra.good = n), puis tout est mélangé. */
    q(id, lvl, title, question, opts, explain, extra) {
      const good = (extra && extra.good) || 1;
      const m = shuffle(opts, id + title);
      const ans = m.map((o, k) => (o.i < good ? k : -1)).filter((k) => k >= 0);
      return Object.assign({ id, kind: 'qcm', lvl, title, q: question, opts: m.map((o) => o.v), ans: good > 1 ? ans : ans[0], explain }, extra || {});
    },
    /** Réponse courte. Avec extra.code et extra.run = 'python' | 'javascript'…, la vérification exécute le code et compare à la réponse. */
    t(id, lvl, title, question, ans, explain, extra) { return Object.assign({ id, kind: 'text', lvl, title, q: question, ans, explain }, extra || {}); },
    /** « Qu'affiche ce code ? » : la réponse est la sortie exacte du programme. */
    out(id, lvl, title, lang, code, ans, explain, extra) {
      return Object.assign({ id, kind: 'text', lvl, title, q: 'Qu\'affiche ce programme ? Répondez sans l\'exécuter, puis vérifiez.', code: code.replace(/^\n/, '').replace(/\s+$/, ''), codeLang: lang, run: lang, ans, explain, cs: true, multiline: /\n/.test([].concat(ans)[0]) }, extra || {});
    },
    /** Commande dans le terminal simulé. */
    cmd(id, lvl, title, desc, ans, explain, extra) { return Object.assign({ id, kind: 'cmd', lvl, title, desc, ans, explain }, extra || {}); },
    /** Fichier de configuration vérifié par des règles [regex, libellé, options]. */
    file(id, lvl, title, desc, fname, fmt, sol, checks, explain, extra) {
      return Object.assign({ id, kind: 'file', lvl, title, desc, fname, fmt, sol: sol.replace(/^\n/, ''), checks: checks.map((c) => Object.assign({ re: c[0], label: c[1] }, c[2] || {})), explain }, extra || {});
    },
    sql(id, lvl, title, desc, sol, explain, extra) { return Object.assign({ id, kind: 'sql', lang: 'sql', lvl, title, desc, sol, explain }, extra || {}); },
    /** Fonction testée : sig « a:int, b:str -> bool », sols { py, js… } ou chaîne (Python), tests [[args], attendu]. */
    fn(id, lvl, title, desc, name, sig, tests, sols, explain, extra) {
      return Object.assign({ id, kind: 'fn', lang: 'python', lvl, title, desc, fn: name, sig, t: tests }, typeof sols === 'string' ? { py: sols } : sols, { explain }, extra || {});
    },
    /** Code libre + vérifications [expression, attendu, { p: préparation, label }]. */
    ck(id, lvl, title, lang, desc, starter, sol, checks, explain, extra) {
      return Object.assign({ id, kind: 'checks', lang, lvl, title, desc, starter, sol, explain, checks: checks.map((c) => Object.assign({ e: c[0], x: c[1] }, c[2] || {})) }, extra || {});
    },
    /** Page HTML/CSS affichée en direct : checks [expression JavaScript évaluée dans la page, attendu, libellé, largeur d'écran facultative]. */
    web(id, lvl, title, desc, starter, sol, checks, explain, extra) {
      return Object.assign({ id, kind: 'web', lang: 'html', lvl, title, desc, starter: starter.replace(/^\n/, ''), sol: sol.replace(/^\n/, ''), checks: checks.map((c) => ({ e: c[0], x: c[1], label: c[2], w: c[3] })), nex: checks.length, explain }, extra || {});
    },
  };
  RD.dsl = D;
})();
