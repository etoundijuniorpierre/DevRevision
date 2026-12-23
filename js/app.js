/* RévisionDev — interface : navigation, éditeur, exécution, progression (SQLite), jeu (XP, niveaux, séries, badges). */
(function () {
  const UNLOCK = 10; // échecs nécessaires pour débloquer la solution
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const main = $('#main');
  const LVL = ['', 'facile', 'moyen', 'difficile'];
  const isCode = (e) => ['fn', 'checks', 'sql', 'io'].includes(e.kind);
  const isSim = (e) => ['cmd', 'file', 'inject'].includes(e.kind);

  // ======================================================================
  //  Progression : cache dans le navigateur + base SQLite (progression.db) via server.py
  // ======================================================================
  const KEY = 'revisiondev.v1';
  const KV_KEYS = ['last', 'sandbox', 'lu', 'sql', 'jeu'];
  const blank = () => ({ ex: {}, last: null, sandbox: {}, lu: {}, sql: null, jeu: {}, days: {} });
  const normalize = (p) => {
    const b = blank();
    Object.keys(b).forEach((k) => { if (p[k] == null) p[k] = b[k]; });
    p.jeu = Object.assign({ goal: 50, badges: [], bonus: {}, defis: {}, fold: {}, theme: 'clair', pref: 'py' }, p.jeu);
    return p;
  };
  let P = blank();
  try { P = Object.assign(P, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* ignore */ }
  normalize(P);

  const Store = {
    mode: 'local', dirty: new Set(), sent: {}, timer: null, info: null,
    async init() {
      if (!Runner.server) return;
      try {
        const r = await fetch('/api/progress', { cache: 'no-store' });
        const srv = await r.json();
        this.info = srv;
        const hasSrv = Object.keys(srv.ex || {}).length || Object.keys(srv.kv || {}).length;
        if (hasSrv) {
          P = normalize(Object.assign(blank(), srv.kv || {}, { ex: srv.ex || {}, days: srv.days || {} }));
          this.markSent();
        } else if (Object.keys(P.ex).length) {
          Object.keys(P.ex).forEach((id) => this.dirty.add(id));   // migration : la progression du navigateur part dans SQLite
        }
        this.mode = 'sqlite';
        this.local();
        await this.flush();
      } catch (e) { this.mode = 'local'; }
    },
    markSent() {
      KV_KEYS.forEach((k) => { this.sent[k] = JSON.stringify(P[k]); });
      Object.keys(P.days).forEach((d) => { this.sent['d:' + d] = JSON.stringify(P.days[d]); });
    },
    local() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { /* quota : la base SQLite reste la référence */ } },
    payload() {
      const body = { ex: {}, kv: {}, days: {} };
      this.dirty.forEach((id) => { if (P.ex[id]) body.ex[id] = P.ex[id]; });
      KV_KEYS.forEach((k) => { const j = JSON.stringify(P[k]); if (j !== this.sent[k]) { body.kv[k] = P[k]; this.sent[k] = j; } });
      Object.keys(P.days).forEach((d) => { const j = JSON.stringify(P.days[d]); if (j !== this.sent['d:' + d]) { body.days[d] = P.days[d]; this.sent['d:' + d] = j; } });
      this.dirty.clear();
      return body;
    },
    async flush(extra) {
      if (this.mode !== 'sqlite') return;
      clearTimeout(this.timer); this.timer = null;
      const body = Object.assign(this.payload(), extra || {});
      if (!extra && !Object.keys(body.ex).length && !Object.keys(body.kv).length && !Object.keys(body.days).length) return;
      try {
        await fetch('/api/progress', { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json', 'X-RD': '1' }, body: JSON.stringify(body) });
      } catch (e) { toast('Sauvegarde SQLite impossible (serveur arrêté ?). La progression reste dans le navigateur.'); }
    },
    save() {
      this.local();
      if (this.mode === 'sqlite' && !this.timer) this.timer = setTimeout(() => this.flush(), 600);
    },
    async replace(np) {
      P = normalize(np);
      this.local();
      if (this.mode === 'sqlite') {
        Object.keys(P.ex).forEach((id) => this.dirty.add(id));
        this.sent = {};
        await this.flush({ reset: true });
      }
    },
  };
  window.addEventListener('beforeunload', () => { if (Store.timer) Store.flush(); });
  const save = () => Store.save();
  const st = (id) => { Store.dirty.add(id); return P.ex[id] || (P.ex[id] = { s: 0, f: 0 }); };
  const peek = (id) => P.ex[id] || { s: 0, f: 0 };
  // s : 0 = jamais tenté, 1 = tenté, 2 = réussi, 3 = réussi après avoir vu la solution
  const solved = (id) => peek(id).s >= 2;
  const unlocked = (id) => peek(id).f >= UNLOCK || solved(id);
  const hash = (s) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return String(h); };
  const norm = (code) => code.replace(/\s+/g, ' ').trim();

  function toast(msg, ms, cls) {
    const d = document.createElement('div');
    d.className = 'toast ' + (cls || ''); d.innerHTML = msg;
    document.body.appendChild(d);
    setTimeout(() => d.classList.add('out'), (ms || 2800) - 300);
    setTimeout(() => d.remove(), ms || 2800);
  }

  // ======================================================================
  //  Jeu : XP, niveaux, séries de jours, objectif quotidien, défis, badges
  // ======================================================================
  const TITLES = [[1, 'Curieux·se'], [3, 'Apprenti·e'], [5, 'Codeur·se'], [8, 'Développeur·se junior'], [12, 'Développeur·se confirmé·e'],
    [17, 'Développeur·se senior'], [23, 'Expert·e'], [30, 'Architecte'], [40, 'Légende']];
  const today = (d) => { const x = d ? new Date(d) : new Date(); return x.getFullYear() + '-' + String(x.getMonth() + 1).padStart(2, '0') + '-' + String(x.getDate()).padStart(2, '0'); };
  const Game = {
    xpOf(ex, s) {
      const base = ex.kind === 'qcm' || ex.kind === 'text' ? [0, 5, 10, 15] : isSim(ex) ? [0, 8, 15, 25] : [0, 10, 20, 35];
      const x = base[ex.lvl || 1] || 10;
      return s === 3 ? Math.round(x / 2) : x;
    },
    need(n) { return 50 * (n - 1) * n / 2; },
    lessonsRead() { return Object.values(P.lu || {}).reduce((a, o) => a + Object.keys(o || {}).length, 0); },
    total() {
      let xp = 0;
      for (const id in P.ex) { const s = P.ex[id].s; if (s >= 2 && RD.ex[id]) xp += this.xpOf(RD.ex[id], s); }
      xp += this.lessonsRead() * 3;
      xp += Object.values(P.jeu.bonus || {}).reduce((a, b) => a + b, 0);
      return xp;
    },
    level(xp) {
      let n = 1;
      while (xp >= this.need(n + 1)) n++;
      const title = TITLES.filter(([k]) => n >= k).pop()[1];
      const lo = this.need(n), hi = this.need(n + 1);
      return { n, title, lo, hi, pct: Math.round((100 * (xp - lo)) / (hi - lo)) };
    },
    day(d) { d = d || today(); return P.days[d] || (P.days[d] = { r: 0, xp: 0, a: 0 }); },
    active(d) { const x = P.days[d]; return !!x && (x.r > 0 || x.xp > 0); },
    streak() {
      const d = new Date();
      if (!this.active(today(d))) d.setDate(d.getDate() - 1);
      let n = 0;
      while (this.active(today(d))) { n++; d.setDate(d.getDate() - 1); }
      return n;
    },
    bestStreak() {
      const days = Object.keys(P.days).filter((k) => this.active(k)).sort();
      let best = 0, cur = 0, prev = null;
      days.forEach((k) => {
        const t = new Date(k + 'T12:00:00').getTime();
        cur = prev && Math.round((t - prev) / 864e5) === 1 ? cur + 1 : 1;
        best = Math.max(best, cur); prev = t;
      });
      return best;
    },
    stats() {
      const S = { solved: 0, nosol: 0, hard: 0, quiz: 0, sim: 0, sql: 0, persev: 0, night: 0, morning: 0, langs: new Set(), tracks: {}, mods: {}, cyber: 0, ia: 0, sys: 0, devops: 0, liens: 0 };
      for (const id in P.ex) {
        const p = P.ex[id], ex = RD.ex[id];
        if (!ex || p.s < 2) continue;
        S.solved++;
        if (p.s === 2) S.nosol++;
        if (ex.lvl === 3) S.hard++;
        if (ex.kind === 'qcm' || ex.kind === 'text') S.quiz++;
        if (isSim(ex)) S.sim++;
        if (ex.kind === 'sql') S.sql++;
        if (p.f >= 5) S.persev++;
        if (ex.lang && isCode(ex) && ex.kind !== 'sql') S.langs.add(ex.lang);
        const m = RD.byId[ex.module];
        S.tracks[m.track] = (S.tracks[m.track] || 0) + 1;
        S.mods[m.id] = (S.mods[m.id] || 0) + 1;
        if (m.track === 'cyber') S.cyber++;
        if (m.track === 'ia') S.ia++;
        if (m.track === 'systemes') S.sys++;
        if (m.track === 'devops') S.devops++;
        if (m.track === 'liens') S.liens++;
        if (p.t) { const h = new Date(p.t).getHours(); if (h < 5) S.night++; if (h >= 5 && h < 8) S.morning++; }
      }
      S.lessons = this.lessonsRead();
      S.streak = this.bestStreak();
      S.goals = Object.values(P.days).filter((d) => d.xp >= (P.jeu.goal || 50)).length;
      S.defis = Object.keys(P.jeu.bonus || {}).length;
      S.trackDone = RD.tracks.filter((t) => { const l = RD.exercisesOf(t.id); return l.length && l.every((e) => solved(e.id)); }).length;
      S.modDone = RD.modules.filter((m) => m.exercises.length && m.exercises.every((e) => solved(e.id))).length;
      return S;
    },
    BADGES: [
      ['premier', '🎯', 'Premier pas', 'Réussir un premier exercice', (S) => S.solved >= 1],
      ['dix', '🔟', 'Lancé·e', 'Réussir 10 exercices', (S) => S.solved >= 10],
      ['cinquante', '🚀', 'En orbite', 'Réussir 50 exercices', (S) => S.solved >= 50],
      ['cent', '💯', 'Centurion', 'Réussir 100 exercices', (S) => S.solved >= 100],
      ['250', '🏅', 'Marathonien·ne', 'Réussir 250 exercices', (S) => S.solved >= 250],
      ['500', '🏆', 'Infatigable', 'Réussir 500 exercices', (S) => S.solved >= 500],
      ['1000', '👑', 'Mille sabords', 'Réussir 1 000 exercices', (S) => S.solved >= 1000],
      ['sansfilet', '🧗', 'Sans filet', '25 exercices réussis sans jamais voir la solution', (S) => S.nosol >= 25],
      ['perseverant', '💪', 'Persévérant·e', 'Réussir un exercice après au moins 5 échecs', (S) => S.persev >= 1],
      ['tenace', '🦾', 'Tenace', 'Réussir 10 exercices après au moins 5 échecs chacun', (S) => S.persev >= 10],
      ['difficile', '🌶️', 'Ça pique', 'Réussir 10 exercices difficiles', (S) => S.hard >= 10],
      ['difficile50', '🔥', 'Haute voltige', 'Réussir 50 exercices difficiles', (S) => S.hard >= 50],
      ['lecteur', '📖', 'Lecteur·rice', 'Lire 10 leçons', (S) => S.lessons >= 10],
      ['erudit', '🎓', 'Érudit·e', 'Lire 50 leçons', (S) => S.lessons >= 50],
      ['biblio', '🏛️', 'Rat de bibliothèque', 'Lire 150 leçons', (S) => S.lessons >= 150],
      ['serie3', '📅', 'Régulier·e', '3 jours d\'affilée', (S) => S.streak >= 3],
      ['serie7', '🗓️', 'Une semaine pleine', '7 jours d\'affilée', (S) => S.streak >= 7],
      ['serie30', '🌋', 'Habitude de fer', '30 jours d\'affilée', (S) => S.streak >= 30],
      ['objectif', '🎯', 'Mission du jour', 'Atteindre l\'objectif quotidien', (S) => S.goals >= 1],
      ['objectif10', '🥇', 'Discipline', 'Atteindre l\'objectif quotidien 10 fois', (S) => S.goals >= 10],
      ['defi', '⚔️', 'Défi relevé', 'Terminer un défi du jour', (S) => S.defis >= 1],
      ['defi10', '🗡️', 'Gladiateur·rice', 'Terminer 10 défis du jour', (S) => S.defis >= 10],
      ['polyglotte', '🌍', 'Polyglotte', 'Réussir du code dans 4 langages', (S) => S.langs.size >= 4],
      ['babel', '🗼', 'Tour de Babel', 'Réussir du code dans 8 langages', (S) => S.langs.size >= 8],
      ['quiz', '❓', 'Incollable', 'Réussir 50 QCM', (S) => S.quiz >= 50],
      ['sql', '🗄️', 'Requêteur·se', 'Réussir 25 exercices SQL', (S) => S.sql >= 25],
      ['devops', '🐳', 'Capitaine des conteneurs', 'Réussir 25 exercices DevOps', (S) => S.devops >= 25],
      ['cyber', '🛡️', 'Hacker éthique', 'Réussir 20 exercices de cybersécurité', (S) => S.cyber >= 20],
      ['ia', '🤖', 'Dresseur·se de modèles', 'Réussir 20 exercices d\'IA', (S) => S.ia >= 20],
      ['sys', '🔩', 'Près du métal', 'Réussir 20 exercices de systèmes (C, C++, Rust)', (S) => S.sys >= 20],
      ['liens', '🧩', 'Assembleur·se', 'Réussir 15 exercices « Relier les technologies »', (S) => S.liens >= 15],
      ['module', '✅', 'Module bouclé', 'Terminer tous les exercices d\'un module', (S) => S.modDone >= 1],
      ['parcours', '🏁', 'Parcours complet', 'Terminer tous les exercices d\'un parcours', (S) => S.trackDone >= 1],
      ['nuit', '🦉', 'Oiseau de nuit', 'Réussir un exercice entre minuit et 5 h', (S) => S.night >= 1],
      ['matin', '🐓', 'Lève-tôt', 'Réussir un exercice entre 5 h et 8 h', (S) => S.morning >= 1],
    ],
    checkBadges(silent) {
      const S = this.stats();
      const got = new Set(P.jeu.badges);
      const fresh = this.BADGES.filter((b) => b[4](S) && !got.has(b[0]));
      fresh.forEach((b) => P.jeu.badges.push(b[0]));
      if (fresh.length && !silent) fresh.forEach((b, i) => setTimeout(() => toast(`<span class="tbig">${b[1]}</span> Badge débloqué : <b>${esc(b[2])}</b><br><span class="muted2">${esc(b[3])}</span>`, 4200, 'badge'), 400 + i * 900));
      return fresh;
    },
    defi() {
      const d = today();
      if (!P.jeu.defis[d] || P.jeu.defis[d].some((id) => !RD.ex[id])) {
        const touched = new Set(Object.keys(P.ex).filter((id) => RD.ex[id] && P.ex[id].s > 0).map((id) => RD.ex[id].module));
        let pool = Object.values(RD.ex).filter((e) => !solved(e.id) && (touched.size ? touched.has(e.module) : RD.byId[e.module].track === 'debut'));
        if (pool.length < 3) pool = Object.values(RD.ex).filter((e) => !solved(e.id));
        let seed = Math.abs(Number(hash(d))) || 1;
        const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
        const pick = [];
        while (pick.length < 3 && pool.length) pick.push(pool.splice(Math.floor(rnd() * pool.length), 1)[0].id);
        P.jeu.defis[d] = pick; save();
      }
      return P.jeu.defis[d];
    },
    onAttempt() { this.day().a++; },
    onLesson() { this.day().xp += 3; this.after(3); },
    onSolve(ex) {
      const p = peek(ex.id);
      const gain = this.xpOf(ex, p.s);
      const before = this.level(this.total() - gain).n;
      const goalBefore = this.day().xp >= P.jeu.goal;
      const dd = this.day(); dd.r++; dd.xp += gain;
      let msg = `+${gain} XP`;
      const ids = this.defi();
      if (ids.includes(ex.id) && ids.every((id) => solved(id)) && !P.jeu.bonus[today()]) {
        P.jeu.bonus[today()] = 30; dd.xp += 30; msg += ' · défi du jour terminé : +30 XP ⚔️';
      }
      confetti();
      toast(`🎉 Réussi ! <b>${msg}</b>`, 2600, 'win');
      if (!goalBefore && dd.xp >= P.jeu.goal) setTimeout(() => { toast('🎯 Objectif du jour atteint, bravo !', 3200, 'win'); confetti(160); }, 900);
      const after = this.level(this.total());
      if (after.n > before) setTimeout(() => levelUp(after), 1200);
      this.checkBadges();
      save();
      renderPlayer();
    },
    after() { save(); renderPlayer(); },
  };

  function confetti(n) {
    const c = document.createElement('canvas');
    c.className = 'confetti';
    c.width = innerWidth; c.height = innerHeight;
    document.body.appendChild(c);
    const g = c.getContext('2d');
    const cols = ['#2f6fde', '#1f9d55', '#f59e0b', '#db2777', '#7c3aed', '#06b6d4'];
    const parts = Array.from({ length: n || 110 }, () => ({ x: innerWidth / 2 + (Math.random() - 0.5) * 200, y: innerHeight * 0.35, vx: (Math.random() - 0.5) * 14, vy: -Math.random() * 13 - 4, r: Math.random() * 6 + 3, c: cols[Math.floor(Math.random() * cols.length)], a: Math.random() * 6 }));
    let t = 0;
    (function frame() {
      g.clearRect(0, 0, c.width, c.height);
      parts.forEach((p) => { p.x += p.vx; p.y += p.vy; p.vy += 0.42; p.vx *= 0.99; p.a += 0.2; g.save(); g.translate(p.x, p.y); g.rotate(p.a); g.fillStyle = p.c; g.fillRect(-p.r / 2, -p.r / 4, p.r, p.r / 2); g.restore(); });
      if (++t < 95) requestAnimationFrame(frame); else c.remove();
    })();
  }
  function levelUp(L) {
    const d = document.createElement('div');
    d.className = 'modal-bg';
    d.innerHTML = `<div class="modal levelup"><div class="lu-n">${L.n}</div><h2>Niveau ${L.n} atteint !</h2><p>Vous êtes maintenant <b>${esc(L.title)}</b>.</p><button class="primary">Continuer</button></div>`;
    document.body.appendChild(d);
    confetti(200);
    d.querySelector('button').onclick = () => d.remove();
    d.onclick = (e) => { if (e.target === d) d.remove(); };
  }
  function renderPlayer() {
    const xp = Game.total(), L = Game.level(xp), s = Game.streak(), dd = P.days[today()] || { xp: 0 };
    const goal = P.jeu.goal || 50;
    const pct = Math.min(100, Math.round((100 * dd.xp) / goal));
    $('#player').innerHTML = `<a href="#/profil" title="Niveau ${L.n} — ${esc(L.title)} · ${xp} XP · objectif du jour ${dd.xp}/${goal} XP">
      <span class="pl-lvl">${L.n}</span><span class="pl-bar"><i style="width:${L.pct}%"></i></span>
      <span class="pl-streak ${s ? 'on' : ''}">🔥 ${s}</span><span class="pl-goal">${ring(pct, 18, 3)}</span></a>`;
  }
  function ring(pct, size, w, label) {
    const r = (size - w) / 2, c = 2 * Math.PI * r;
    return `<svg class="ring" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="var(--ring-bg)" stroke-width="${w}"/>
      <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${pct >= 100 ? 'var(--ok)' : 'var(--accent)'}" stroke-width="${w}" stroke-linecap="round"
      stroke-dasharray="${(c * Math.min(pct, 100)) / 100} ${c}" transform="rotate(-90 ${size / 2} ${size / 2})"/>${label ? `<text x="50%" y="54%" text-anchor="middle" dominant-baseline="middle" class="ring-t">${label}</text>` : ''}</svg>`;
  }
  function heatmap(weeks) {
    const d = new Date(); d.setDate(d.getDate() - (weeks * 7 - 1) - ((d.getDay() + 6) % 7));
    let h = '<div class="heat">';
    for (let w = 0; w < weeks; w++) {
      h += '<div class="hw">';
      for (let k = 0; k < 7; k++) {
        const key = today(d), x = P.days[key];
        const v = x ? x.xp : 0;
        const lv = v === 0 ? 0 : v < 20 ? 1 : v < 50 ? 2 : v < 100 ? 3 : 4;
        h += `<i class="h${lv}" title="${key} : ${v} XP${x && x.r ? ', ' + x.r + ' réussi(s)' : ''}"></i>`;
        d.setDate(d.getDate() + 1);
      }
      h += '</div>';
    }
    return h + '</div>';
  }

  // ======================================================================
  //  Mini markdown
  // ======================================================================
  const CM_MODES = { python: 'python', py: 'python', java: 'text/x-java', js: 'javascript', javascript: 'javascript', ts: 'text/typescript',
    typescript: 'text/typescript', tsx: { name: 'jsx', base: { name: 'javascript', typescript: true } }, jsx: 'jsx', dart: 'dart',
    bash: 'shell', sh: 'shell', shell: 'shell', console: 'shell', yaml: 'yaml', yml: 'yaml', sql: 'text/x-sql', pgsql: 'text/x-sql', mysql: 'text/x-sql',
    json: { name: 'javascript', json: true }, html: 'xml', xml: 'xml', dockerfile: 'dockerfile', c: 'text/x-csrc', cpp: 'text/x-c++src', 'c++': 'text/x-c++src',
    csharp: 'text/x-csharp', cs: 'text/x-csharp', kotlin: 'text/x-kotlin', kt: 'text/x-kotlin', go: 'text/x-go', rust: 'rust', rs: 'rust',
    nginx: 'shell', ini: 'shell', toml: 'shell', asm: 'shell', hcl: 'shell', text: null };
  function highlight(code, lang) {
    const mode = CM_MODES[lang];
    if (!window.CodeMirror || !CodeMirror.runMode || !mode) return esc(code);
    const out = [];
    try {
      CodeMirror.runMode(code, mode, (text, style) => {
        out.push(style ? `<span class="cm-${style.replace(/ +/g, ' cm-')}">${esc(text)}</span>` : esc(text));
      });
    } catch (e) { return esc(code); }
    return out.join('');
  }
  function inline(s) {
    // le code en ligne est mis de côté d'abord, pour que **gras avec `code`** fonctionne
    const codes = [];
    let h = s.replace(/`([^`]+)`/g, (m, c) => { codes.push('<code>' + esc(c) + '</code>'); return '\u0000' + (codes.length - 1) + '\u0000'; });
    if (!/^\s*</.test(h)) h = esc(h);
    h = h.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/(^|[\s(])_([^_]+)_(?=[\s.,;:)!?]|$)/g, '$1<i>$2</i>')
      .replace(/\[([^\]]+)\]\((https?:[^)]+)\)/g, '<a href="$2" target="_blank" rel="noopener">$1</a>')
      .replace(/\[([^\]]+)\]\((#\/[^)\s]*)\)/g, '<a href="$2">$1</a>');
    return h.replace(/\u0000(\d+)\u0000/g, (m, i) => codes[+i]);
  }
  const slug = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  // Bloc de code : ```sql (exécutable sur la base boutique), ```sql:rh, ```sql:vide ; autres langages : coloration seule.
  function codeBlock(code, lang) {
    const m = /^sql(?::(\w+))?$/.exec(lang);
    const pre = `<pre class="cm-s-default"><code>${highlight(code, m ? 'sql' : lang)}</code></pre>`;
    const copy = `<button class="small copy-code" title="Copier le code">Copier</button>`;
    if (m) {
      const db = m[1] || 'boutique';
      return `<div class="code-block runnable" data-db="${db}" data-code="${esc(encodeURIComponent(code))}">${pre}<div class="code-actions">${copy}<button class="small run-sql">▶ Exécuter sur la base « ${esc((window.SQLDB && SQLDB[db] && SQLDB[db].titre) || db)} »</button><a class="small btn open-sql" href="#/sql">Ouvrir dans le bac à sable SQL</a></div><div class="sql-out"></div></div>`;
    }
    const L = { python: 'Python', java: 'Java', javascript: 'JavaScript', typescript: 'TypeScript', kotlin: 'Kotlin', csharp: 'C#', go: 'Go', rust: 'Rust', c: 'C', cpp: 'C++', dart: 'Dart', bash: 'Bash', sh: 'Shell', sql: 'SQL', yaml: 'YAML', dockerfile: 'Dockerfile', console: 'Terminal' }[lang];
    return `<div class="code-block">${L ? `<span class="code-lang">${L}</span>` : ''}${pre}<div class="code-actions">${copy}</div></div>`;
  }
  function md(src) {
    if (!src) return '';
    const lines = String(src).replace(/\r/g, '').split('\n');
    const html = [];
    let i = 0;
    while (i < lines.length) {
      const l = lines[i];
      if (/^```/.test(l)) {
        const lang = l.slice(3).trim();
        const buf = [];
        i++;
        while (i < lines.length && !/^```/.test(lines[i])) buf.push(lines[i++]);
        i++;
        html.push(codeBlock(buf.join('\n'), lang));
        continue;
      }
      if (/^#{1,4} /.test(l)) { const n = l.match(/^#+/)[0].length; const txt = l.slice(n + 1); html.push(`<h${n + 1} id="${slug(txt)}">${inline(txt)}</h${n + 1}>`); i++; continue; }
      // encadrés : >+ à retenir, >! piège, >? pour comprendre, >> à vous, >* bonne pratique
      const call = /^>([+!?>*]) ?/.exec(l);
      if (call) {
        const kind = call[1];
        const buf = [];
        while (i < lines.length && (lines[i].startsWith('>' + kind) || (buf.length && /^>( |$)/.test(lines[i]))))
          buf.push(lines[i].startsWith('>' + kind) ? lines[i++].replace(/^>[+!?>*] ?/, '') : lines[i++].replace(/^> ?/, ''));
        const meta = { '+': ['retenir', '📌 À retenir'], '!': ['piege', '⚠️ Piège fréquent'], '?': ['comprendre', '💡 Pour bien comprendre'], '>': ['avous', '✍️ À vous'], '*': ['pratique', '✅ Bonne pratique'] }[kind];
        html.push(`<div class="callout ${meta[0]}"><div class="callout-t">${meta[1]}</div>${md(buf.join('\n'))}</div>`);
        continue;
      }
      if (/^\|/.test(l)) {
        const rows = [];
        while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
        const cells = (r) => r.replace(/^\||\|$/g, '').split('|').map((c) => c.trim());
        let t = '<div class="tbl"><table>';
        rows.forEach((r, k) => {
          if (/^\|[\s:|-]+\|$/.test(r)) return;
          const tag = k === 0 ? 'th' : 'td';
          t += '<tr>' + cells(r).map((c) => `<${tag}>${inline(c)}</${tag}>`).join('') + '</tr>';
        });
        html.push(t + '</table></div>');
        continue;
      }
      if (/^\s*[-*] /.test(l)) {
        const items = [];
        while (i < lines.length && /^\s*[-*] /.test(lines[i])) items.push(lines[i++].replace(/^\s*[-*] /, ''));
        html.push('<ul>' + items.map((x) => `<li>${inline(x)}</li>`).join('') + '</ul>');
        continue;
      }
      if (/^\d+\. /.test(l)) {
        const items = [];
        while (i < lines.length && /^\d+\. /.test(lines[i])) items.push(lines[i++].replace(/^\d+\. /, ''));
        html.push('<ol>' + items.map((x) => `<li>${inline(x)}</li>`).join('') + '</ol>');
        continue;
      }
      if (/^> /.test(l)) {
        const buf = [];
        while (i < lines.length && /^> /.test(lines[i])) buf.push(lines[i++].slice(2));
        html.push(`<div class="note">${inline(buf.join(' '))}</div>`);
        continue;
      }
      if (/^</.test(l)) { html.push(l); i++; continue; }
      if (!l.trim()) { i++; continue; }
      const buf = [];
      while (i < lines.length && lines[i].trim() && !/^(```|#{1,4} |\||\s*[-*] |\d+\. |>|<)/.test(lines[i])) buf.push(lines[i++]);
      if (!buf.length) buf.push(lines[i++].replace(/^>\s*/, '')); // garde-fou : jamais de boucle infinie
      html.push('<p>' + inline(buf.join(' ')) + '</p>');
    }
    return html.join('\n');
  }

  // ======================================================================
  //  Éditeur
  // ======================================================================
  function makeEditor(host, value, lang, keys) {
    const L = Harness.LANGS[lang] || { cm: CM_MODES[lang] || lang, indent: 2 };
    if (window.CodeMirror) {
      const cm = CodeMirror(host, {
        value, mode: L.cm, theme: 'material-darker', lineNumbers: true, indentUnit: L.indent, tabSize: L.indent,
        indentWithTabs: lang === 'go', matchBrackets: true, autoCloseBrackets: true, styleActiveLine: true, lineWrapping: false,
        extraKeys: {
          Tab: (c) => (c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection(lang === 'go' ? '\t' : ' '.repeat(L.indent), 'end')),
          'Shift-Tab': 'indentLess', 'Ctrl-/': 'toggleComment', 'Cmd-/': 'toggleComment',
          'Ctrl-Enter': () => keys.run && keys.run(), 'Cmd-Enter': () => keys.run && keys.run(),
          'Shift-Ctrl-Enter': () => keys.submit && keys.submit(), 'Shift-Cmd-Enter': () => keys.submit && keys.submit(),
        },
      });
      cm.on('change', () => keys.change && keys.change());
      setTimeout(() => cm.refresh(), 0);
      return { get: () => cm.getValue(), set: (v) => cm.setValue(v), focus: () => cm.focus(), cm };
    }
    const ta = document.createElement('textarea');
    ta.className = 'fallback'; ta.value = value; ta.spellcheck = false;
    ta.addEventListener('keydown', (e) => {
      if (e.key === 'Tab') { e.preventDefault(); const s = ta.selectionStart; ta.setRangeText(' '.repeat(L.indent), s, ta.selectionEnd, 'end'); }
      if (e.key === 'Enter' && e.ctrlKey) { e.preventDefault(); e.shiftKey ? keys.submit && keys.submit() : keys.run && keys.run(); }
    });
    ta.addEventListener('input', () => keys.change && keys.change());
    host.appendChild(ta);
    return { get: () => ta.value, set: (v) => { ta.value = v; }, focus: () => ta.focus() };
  }

  // ======================================================================
  //  Navigation
  // ======================================================================
  function counts(list) {
    const done = list.filter((e) => solved(e.id)).length;
    return { done, total: list.length, pct: list.length ? Math.round((100 * done) / list.length) : 0 };
  }
  const trackOf = (id) => RD.tracks.find((t) => t.id === id) || { title: id, icon: '', color: '#888' };
  function renderSidebar(activeMod, activeTrack) {
    const act = activeTrack || (activeMod && RD.byId[activeMod] ? RD.byId[activeMod].track : null);
    let h = `<div class="sb-tools"><a href="#/comparer">🔀 Comparer les langages</a><a href="#/biblio">📚 Bibliothèque</a></div>`;
    for (const t of RD.tracks) {
      const mods = RD.modules.filter((m) => m.track === t.id);
      if (!mods.length) continue;
      const open = t.id === act ? P.jeu.fold[t.id] !== false : P.jeu.fold[t.id] === true;
      const tc = counts(mods.flatMap((m) => m.exercises));
      h += `<div class="track ${open ? 'open' : ''}" style="--tc:${t.color}"><div class="t-title" data-fold="${t.id}"><span class="caret">▸</span><span class="t-ic">${t.icon}</span><span class="t-name">${esc(t.title)}</span><span class="cnt">${tc.pct}%</span></div><div class="t-mods">`;
      for (const m of mods) {
        const c = counts(m.exercises);
        h += `<a class="mod-link ${m.id === activeMod ? 'active' : ''}" href="#/m/${m.id}"><span>${esc(m.title)}</span><span class="cnt">${c.done}/${c.total}</span></a>`;
      }
      h += '</div></div>';
    }
    $('#sidebar').innerHTML = h;
  }
  $('#sidebar').addEventListener('click', (e) => {
    const f = e.target.closest('[data-fold]');
    if (!f) return;
    const box = f.parentElement;
    const open = !box.classList.contains('open');
    box.classList.toggle('open', open);
    P.jeu.fold[f.dataset.fold] = open; save();
  });
  function setNav(name) {
    document.querySelectorAll('.top nav a').forEach((a) => a.classList.toggle('active', a.dataset.nav === name));
  }
  function renderEngines() {
    const s = Runner.server;
    const all = ['python', 'java', 'kotlin', 'csharp', 'go', 'rust', 'c', 'cpp', 'dart', 'bash'];
    const ok = all.filter((l) => Runner.engine(l));
    $('#engines').innerHTML = `<a class="chip ${s ? 'on' : ''}" href="#/outils" title="${s ? 'Moteurs installés : ' + ok.map((l) => Harness.LANGS[l].label).join(', ') + ' + JS/TS/React/Angular/SQL dans le navigateur' : 'Serveur local non lancé : seuls Python (web), JS/TS et SQL fonctionnent'}">⚙️ ${ok.length + 5}/${all.length + 5} moteurs</a>`;
  }
  function applyTheme() { document.documentElement.dataset.theme = P.jeu.theme === 'sombre' ? 'dark' : 'light'; }

  // ======================================================================
  //  Accueil
  // ======================================================================
  function exLink(e, extra) {
    const m = RD.byId[e.module];
    return `<a class="mini-ex ${solved(e.id) ? 'done' : ''}" href="#/e/${encodeURIComponent(e.id)}"><span class="mx-st">${solved(e.id) ? '✓' : trackOf(m.track).icon}</span><span class="mx-t">${esc(e.title)}<span class="muted"> · ${esc(m.title)}</span></span><span class="lvl l${e.lvl}">${LVL[e.lvl]}</span>${extra || ''}</a>`;
  }
  function viewDashboard() {
    setNav('dash'); renderSidebar();
    const all = Object.values(RD.ex);
    const c = counts(all);
    const xp = Game.total(), L = Game.level(xp), streak = Game.streak();
    const dd = P.days[today()] || { xp: 0, r: 0 };
    const goal = P.jeu.goal || 50;
    const lastEx = P.last && RD.ex[P.last];
    const defi = Game.defi().map((id) => RD.ex[id]).filter(Boolean);
    const defiDone = defi.filter((e) => solved(e.id)).length;
    const badges = P.jeu.badges.map((id) => Game.BADGES.find((b) => b[0] === id)).filter(Boolean);
    let h = `<div class="page dash">
      <div class="hero">
        <div class="hero-l"><div class="hero-lvl"><span class="big-lvl">${L.n}</span><div><div class="hero-title">${esc(L.title)}</div>
          <div class="muted2">${xp} XP · encore ${L.hi - xp} XP pour le niveau ${L.n + 1}</div></div></div>
          <div class="xpbar"><i style="width:${L.pct}%"></i></div>
          <div class="hero-btns">${lastEx ? `<a class="btn primary" href="#/e/${encodeURIComponent(lastEx.id)}">▶ Reprendre : ${esc(lastEx.title)}</a>` : `<a class="btn primary" href="#/commencer">▶ Commencer</a>`}
          <a class="btn ghost" href="#/revision">🎲 Révision</a></div></div>
        <div class="hero-r">
          <div class="stat"><div class="stat-n ${streak ? 'fire' : ''}">🔥 ${streak}</div><div class="muted2">jour${streak > 1 ? 's' : ''} d'affilée</div></div>
          <div class="stat">${ring(Math.round((100 * dd.xp) / goal), 64, 7, `${Math.min(dd.xp, 999)}`)}<div class="muted2">/ ${goal} XP aujourd'hui</div></div>
          <div class="stat"><div class="stat-n">${c.done}</div><div class="muted2">exercices réussis<br>sur ${c.total}</div></div>
        </div>
      </div>`;
    if (c.done < 3) {
      h += `<div class="welcome"><h2>Bienvenue 👋</h2><p>Vous débutez, ou vous ne savez pas par où commencer ? Suivez le guide : un chemin pas à pas, même sans aucune connaissance en informatique.</p>
        <a class="btn" href="#/commencer">Par où commencer ? →</a></div>`;
    }
    if (!Runner.server) {
      h += `<div class="note"><b>Mode navigateur seul.</b> Python (via Pyodide), JavaScript, TypeScript, React, Angular et SQL fonctionnent. Pour Java, Kotlin, C#, Go, Rust, C, C++ et Dart, lancez la plateforme avec <code>Lancer.bat</code>, puis ouvrez la page <a href="#/outils">Outils</a>. La progression est alors enregistrée dans une base <b>SQLite</b>.</div>`;
    }
    h += `<div class="dash-grid">
      <div class="panel"><div class="panel-h">⚔️ Défi du jour <span class="muted">${defiDone}/3 · +30 XP bonus</span></div>${defi.map((e) => exLink(e)).join('') || '<p class="muted pad">Tout est réussi : bravo !</p>'}</div>
      <div class="panel"><div class="panel-h">🏅 Badges <span class="muted">${badges.length}/${Game.BADGES.length}</span> <a href="#/profil">Tout voir →</a></div>
        <div class="badge-row">${badges.slice(-8).reverse().map((b) => `<span class="bdg" title="${esc(b[2] + ' — ' + b[3])}">${b[1]}</span>`).join('') || '<span class="muted">Réussissez un premier exercice pour gagner votre premier badge.</span>'}</div>
        <div class="panel-h" style="margin-top:10px">📅 Activité <span class="muted">16 dernières semaines</span></div>${heatmap(16)}</div>
    </div>
    <h2>Parcours</h2><div class="track-cards">`;
    for (const t of RD.tracks) {
      const mods = RD.modules.filter((m) => m.track === t.id);
      if (!mods.length) continue;
      const tc = counts(mods.flatMap((m) => m.exercises));
      const nl = mods.reduce((a, m) => a + RD.lessonsOf(m.id).length, 0);
      h += `<a class="tcard" href="#/t/${t.id}" style="--tc:${t.color}"><div class="tc-top"><span class="tc-ic">${t.icon}</span>${ring(tc.pct, 46, 5, tc.pct + '%')}</div>
        <h3>${esc(t.title)}</h3><p>${esc(t.desc)}</p><div class="muted tc-meta">${mods.length} module${mods.length > 1 ? 's' : ''} · ${nl} leçons · ${tc.done}/${tc.total} exercices</div></a>`;
    }
    h += `</div></div>`;
    main.innerHTML = h;
  }

  // ======================================================================
  //  Parcours
  // ======================================================================
  function viewTrack(id) {
    const t = RD.tracks.find((x) => x.id === id);
    if (!t) return viewNotFound();
    setNav('dash'); renderSidebar(null, id);
    const mods = RD.modules.filter((m) => m.track === id);
    const tc = counts(mods.flatMap((m) => m.exercises));
    let h = `<div class="page"><div class="crumbs"><a href="#/">Accueil</a><span>›</span><span>Parcours</span></div>
      <div class="track-head" style="--tc:${t.color}"><span class="tc-ic big">${t.icon}</span><div><h1>${esc(t.title)}</h1><p class="muted">${esc(t.desc)}</p>
      <div class="row"><div class="bar" style="width:260px"><i style="width:${tc.pct}%"></i></div><span class="muted">${tc.done}/${tc.total} exercices</span></div></div></div>
      <div class="mod-cards">`;
    mods.forEach((m, k) => {
      const c = counts(m.exercises);
      const ls = RD.lessonsOf(m.id);
      const lu = (P.lu && P.lu[m.id]) || {};
      const nLu = ls.filter((l) => lu[l.t]).length;
      const kinds = {};
      m.exercises.forEach((e) => { const g = isCode(e) ? 'code' : isSim(e) ? 'simulation' : 'QCM'; kinds[g] = (kinds[g] || 0) + 1; });
      h += `<div class="mcard"><div class="mc-n">${k + 1}</div><div class="mc-b"><h3><a href="#/m/${m.id}">${esc(m.title)}</a> ${m.lang && Harness.LANGS[m.lang] ? `<span class="tag">${esc(Harness.LANGS[m.lang].label)}</span>` : ''}</h3>
        ${m.intro ? `<div class="muted mc-intro">${inline(String(m.intro).split('\n')[0].slice(0, 240))}</div>` : ''}
        <div class="mc-bars"><span>📖 ${nLu}/${ls.length} leçons</span><div class="bar"><i style="width:${ls.length ? Math.round((100 * nLu) / ls.length) : 0}%"></i></div>
        <span>✍️ ${c.done}/${c.total} exercices</span><div class="bar"><i style="width:${c.pct}%"></i></div></div>
        <div class="muted" style="font-size:12px">${Object.entries(kinds).map(([k2, v]) => `${v} ${k2}`).join(' · ')}</div>
        <div class="row" style="margin-top:8px">${ls.length ? `<a class="btn" href="#/m/${m.id}/cours">📖 Cours</a>` : ''}<a class="btn primary" href="#/m/${m.id}/ex">✍️ Exercices</a></div></div></div>`;
    });
    main.innerHTML = h + '</div></div>';
  }

  // ======================================================================
  //  Module
  // ======================================================================
  function exRow(e, i) {
    const p = peek(e.id);
    const sym = p.s >= 2 ? '✓' : p.s === 1 ? '•' : '';
    const kindTag = { qcm: '<span class="tag">QCM</span>', text: '<span class="tag">réponse</span>', cmd: '<span class="tag sim">terminal</span>', file: '<span class="tag sim">fichier</span>', inject: '<span class="tag red">labo</span>', io: '<span class="tag">programme</span>' }[e.kind] || '';
    return `<a class="ex-row" href="#/e/${encodeURIComponent(e.id)}"><span class="st s${p.s}" title="${['À faire', 'Commencé', 'Réussi', 'Réussi avec la solution'][p.s]}">${sym}</span><span class="num">${i + 1}</span><span class="ttl">${esc(e.title)} ${kindTag}</span>${p.f ? `<span class="fails">${p.f} échec${p.f > 1 ? 's' : ''}</span>` : ''}<span class="xp">+${Game.xpOf(e, 2)}</span><span class="lvl l${e.lvl}">${LVL[e.lvl]}</span></a>`;
  }
  function viewModule(id, tab, num) {
    const m = RD.byId[id];
    if (!m) return viewNotFound();
    setNav(''); renderSidebar(id);
    const lessons = RD.lessonsOf(id);
    const hasC = lessons.length > 0;
    tab = tab || (hasC && !m.exercises.some((e) => peek(e.id).s) ? 'cours' : 'ex');
    const c = counts(m.exercises);
    const lu = (P.lu[id] = P.lu[id] || {});
    const nLu = lessons.filter((l) => lu[l.t]).length;
    const t = trackOf(m.track);
    let h = `<div class="page wide"><div class="crumbs"><a href="#/t/${t.id}">${t.icon} ${esc(t.title)}</a></div>
      <h1>${esc(m.title)}</h1>${m.intro && tab !== 'cours' ? `<div>${md(m.intro)}</div>` : ''}
      <div class="row"><div class="bar" style="width:220px"><i style="width:${c.pct}%"></i></div><span class="muted">${c.done}/${c.total} exercices réussis</span>
      ${hasC ? `<span class="muted">· ${nLu}/${lessons.length} leçons lues</span>` : ''}
      ${m.lang && Harness.LANGS[m.lang] ? `<span class="tag">${esc(Harness.LANGS[m.lang].label)}</span>` : ''}
      ${m.lang && Harness.LANGS[m.lang] && !Runner.engine(m.lang) ? `<a class="tag red" href="#/outils">moteur à installer</a>` : ''}</div>
      <div class="tabs">${hasC ? `<a href="#/m/${id}/cours" class="${tab === 'cours' ? 'active' : ''}">📖 Cours (${lessons.length} leçon${lessons.length > 1 ? 's' : ''})</a>` : ''}<a href="#/m/${id}/ex" class="${tab === 'ex' ? 'active' : ''}">✍️ Exercices (${m.exercises.length})</a></div>`;
    const isCours = tab === 'cours' && hasC;
    if (isCours) {
      const k = Math.min(Math.max(Number(num) || 0, 0), lessons.length - 1);
      const L = lessons[k];
      if (!lu[L.t]) { lu[L.t] = 1; Game.onLesson(); }
      save();
      let toc = '', sep = false;
      lessons.forEach((x, j) => {
        if (x.extra && !sep && lessons[0].notion) { toc += '<div class="toc-sep">Approfondir</div>'; sep = true; }
        if (j === 0 && x.notion) toc += '<div class="toc-sep">Les notions, pas à pas</div>';
        toc += `<a class="${j === k ? 'active' : ''}" href="#/m/${id}/cours/${j}"><span class="ln">${lu[x.t] ? '✓' : j + 1}</span>${esc(x.t)}</a>`;
      });
      const body = md(L.md);
      const subs = [...body.matchAll(/<h3 id="([^"]+)">(.*?)<\/h3>/g)].map((mm) => `<a href="javascript:void(0)" data-anchor="${mm[1]}">${mm[2]}</a>`).join('');
      h += `<div class="lesson-wrap"><nav class="lesson-toc"><div class="t">Sommaire</div>${toc}</nav>
        <article class="cours lesson"><div class="lesson-num">Leçon ${k + 1} / ${lessons.length}${L.notion ? ` · <a href="#/comparer/${L.notion}">🔀 voir cette notion dans les autres langages</a>` : ''}</div><h2 class="lesson-title">${esc(L.t)}</h2>
        ${k === 0 && m.intro ? `<div class="lead">${md(m.intro)}</div>` : ''}
        ${subs ? `<div class="mini-toc"><b>Dans cette leçon :</b> ${subs}</div>` : ''}
        ${body}
        ${L.notion ? practiceLinks(m, L.notion) : ''}
        <div class="lesson-nav">${k > 0 ? `<a class="btn" href="#/m/${id}/cours/${k - 1}">← ${esc(lessons[k - 1].t)}</a>` : '<span></span>'}
        ${k < lessons.length - 1 ? `<a class="btn primary" href="#/m/${id}/cours/${k + 1}">Leçon suivante : ${esc(lessons[k + 1].t)} →</a>` : `<a class="btn primary" href="#/m/${id}/ex">Passer aux exercices →</a>`}</div></article></div>`;
    } else {
      h += `<div class="filters"><select id="f-lvl"><option value="">Tous niveaux</option><option value="1">Facile</option><option value="2">Moyen</option><option value="3">Difficile</option></select>
        <select id="f-st"><option value="">Tous statuts</option><option value="todo">À faire</option><option value="tried">Commencés / ratés</option><option value="done">Réussis</option></select>
        <input id="f-q" type="search" placeholder="Filtrer…"></div><div class="ex-list" id="ex-list"></div>`;
    }
    h += '</div>';
    main.innerHTML = h;
    main.querySelectorAll('[data-anchor]').forEach((a) => { a.onclick = () => { const tt = document.getElementById(a.dataset.anchor); if (tt) tt.scrollIntoView({ behavior: 'smooth' }); }; });
    if (!isCours) {
      const draw = () => {
        const lv = $('#f-lvl').value, sv = $('#f-st').value, q = $('#f-q').value.toLowerCase();
        let out = '', lastCat = null;
        m.exercises.forEach((e, i) => {
          const p = peek(e.id);
          if (lv && String(e.lvl) !== lv) return;
          if (sv === 'todo' && p.s) return;
          if (sv === 'tried' && p.s !== 1) return;
          if (sv === 'done' && p.s < 2) return;
          if (q && !(e.title + ' ' + (e.desc || e.q || '')).toLowerCase().includes(q)) return;
          const cat = e.cat ? RD.CATS[e.cat] || e.cat : e.group;
          if (cat && cat !== lastCat) { out += `<div class="cat">${esc(cat)}</div>`; lastCat = cat; }
          out += exRow(e, i);
        });
        $('#ex-list').innerHTML = out || '<p class="pad muted">Aucun exercice ne correspond.</p>';
      };
      ['#f-lvl', '#f-st'].forEach((s) => ($(s).onchange = draw));
      $('#f-q').oninput = draw;
      draw();
    }
  }
  // exercices de la notion (catégorie correspondante) à la fin d'une leçon
  function practiceLinks(m, notion) {
    const n = RD.notions.find((x) => x.id === notion);
    const cats = (n && n.cats) || [];
    const list = m.exercises.filter((e) => cats.includes(e.cat)).slice(0, 6);
    if (!list.length) return '';
    return `<div class="practice"><div class="panel-h">✍️ S'entraîner sur cette notion</div>${list.map((e) => exLink(e)).join('')}</div>`;
  }

  // ======================================================================
  //  Exercice (code)
  // ======================================================================
  function fmtVal(v, lang) {
    if (v === null || v === undefined) return lang === 'python' ? 'None' : 'null';
    if (typeof v === 'boolean') return lang === 'python' ? (v ? 'True' : 'False') : String(v);
    if (typeof v === 'string') return JSON.stringify(v);
    if (Array.isArray(v)) return '[' + v.map((x) => fmtVal(x, lang)).join(', ') + ']';
    if (typeof v === 'object') return '{' + Object.entries(v).map(([k, x]) => JSON.stringify(k) + ': ' + fmtVal(x, lang)).join(', ') + '}';
    return String(v);
  }
  function callText(ex, lang, t) {
    if (ex.kind === 'fn') return `${Harness.fnName(ex, lang)}(${t[0].map((a) => fmtVal(a, lang)).join(', ')})`;
    if (ex.kind === 'io') return t[0];
    return t.label || (t.p ? t.p.replace(/\n/g, ' ') + ' → ' : '') + t.e;
  }
  function neighbors(ex) {
    const list = RD.byId[ex.module].exercises;
    const i = list.indexOf(ex);
    return { prev: list[i - 1], next: list[i + 1], idx: i, n: list.length };
  }
  function langSwitch(ex) {
    if (!ex.core) return '';
    const others = RD.modules.filter((m) => m.id !== ex.module && RD.ex[m.id + ':' + ex.core]);
    if (!others.length) return '';
    return `<select class="lang-switch" onchange="location.hash='#/e/'+encodeURIComponent(this.value)"><option value="">Même exercice en…</option>${others.map((m) => `<option value="${m.id}:${ex.core}">${esc(Harness.LANGS[m.lang] ? Harness.LANGS[m.lang].label : m.title)}${solved(m.id + ':' + ex.core) ? ' ✓' : ''}</option>`).join('')}</select>`;
  }
  function exHeader(ex) {
    const m = RD.byId[ex.module];
    const nb = neighbors(ex);
    const p = peek(ex.id);
    const status = p.s >= 2 ? `<span class="tag ok">Réussi${p.s === 3 ? ' (solution vue)' : ''}</span>` : `<span class="xp">+${Game.xpOf(ex, 2)} XP</span>`;
    return `<div class="crumbs"><a href="#/t/${m.track}">${trackOf(m.track).icon}</a><a href="#/m/${m.id}/ex">${esc(m.title)}</a><span>›</span><span>${nb.idx + 1} / ${nb.n}</span>${langSwitch(ex)}</div>
      <h1>${esc(ex.title)}</h1><div class="meta"><span class="lvl l${ex.lvl}">${LVL[ex.lvl]}</span>
      ${ex.lang && Harness.LANGS[ex.lang] ? `<span class="tag">${esc(Harness.LANGS[ex.lang].label)}</span>` : ''}${status}</div>`;
  }
  function exNav(ex) {
    const nb = neighbors(ex);
    return `<div class="ex-nav">${nb.prev ? `<a class="btn" href="#/e/${encodeURIComponent(nb.prev.id)}">← Précédent</a>` : '<span></span>'}
      ${nb.next ? `<a class="btn ${solved(ex.id) ? 'primary' : ''}" href="#/e/${encodeURIComponent(nb.next.id)}">Suivant →</a>` : `<a class="btn" href="#/m/${ex.module}/ex">Retour à la liste</a>`}</div>`;
  }
  function hintsHtml(ex) {
    const hints = [].concat(ex.hint || []);
    if (!hints.length) return '';
    return `<div class="box"><div class="hd">Indices (${hints.length}) <button class="small" id="btn-hint">Afficher un indice</button></div><div class="bd" id="hints"><span class="muted">Les indices sont gratuits : ils ne comptent pas comme des échecs.</span></div></div>`;
  }
  function bindHints(ex) {
    const hints = [].concat(ex.hint || []);
    let shown = 0;
    const b = $('#btn-hint');
    if (!b) return;
    b.onclick = () => {
      if (shown === 0) $('#hints').innerHTML = '';
      $('#hints').insertAdjacentHTML('beforeend', `<div class="hint-i">💡 ${md(hints[shown])}</div>`);
      shown++;
      if (shown >= hints.length) b.disabled = true;
    };
  }
  function solutionBox(ex) {
    const p = peek(ex.id);
    if (!unlocked(ex.id)) {
      const left = UNLOCK - p.f;
      return `<div class="box locked" id="sol-box"><div class="hd">🔒 Solution</div><div class="bd muted">Disponible après ${UNLOCK} soumissions ratées
        (<b>${p.f}/${UNLOCK}</b>, encore ${left}). Une soumission ne compte que si elle a changé. Persévérez : c'est en cherchant qu'on apprend !
        <div class="bar" style="margin-top:6px"><i style="width:${(100 * p.f) / UNLOCK}%;background:var(--warn)"></i></div></div></div>`;
    }
    return `<div class="box" id="sol-box"><div class="hd">🔓 Solution <button class="small" id="btn-sol">Afficher</button></div><div class="bd" id="sol-body"><span class="muted">${solved(ex.id) ? 'Vous avez réussi : comparez avec la solution proposée.' : 'Débloquée après ' + UNLOCK + ' échecs. Lisez-la, comprenez-la, puis réécrivez-la vous-même sans regarder (vous gagnerez la moitié des XP).'}</span></div></div>`;
  }

  function viewExercise(id) {
    const ex = RD.ex[id];
    if (!ex) return viewNotFound();
    P.last = id; save();
    setNav(''); renderSidebar(ex.module);
    if (ex.kind === 'qcm' || ex.kind === 'text') return viewQuiz(ex);
    if (isSim(ex)) return viewSim(ex);
    const lang = ex.lang;
    const L = Harness.LANGS[lang];
    const p = peek(ex.id);
    const examples = Harness.pick(ex, 'examples');
    const total = Harness.pick(ex, 'all').length;
    const isSql = ex.kind === 'sql';
    const isIo = ex.kind === 'io';
    const exTable = isSql ? '' : isIo
      ? `<table class="examples"><tr><th>Entrée (stdin)</th><th>Sortie attendue</th></tr>${examples.map((t) => `<tr><td><pre>${esc(t[0])}</pre></td><td><pre>${esc(t[1])}</pre></td></tr>`).join('')}</table>`
      : `<table class="examples"><tr><th>${ex.kind === 'fn' ? 'Appel' : 'Vérification'}</th><th>Attendu</th></tr>` +
        examples.map((t) => `<tr><td>${esc(callText(ex, lang, t))}</td><td>${esc(fmtVal(ex.kind === 'fn' ? t[1] : t.x, lang))}</td></tr>`).join('') + '</table>';
    const left = `${exHeader(ex)}<div class="desc">${md(ex.desc)}</div>
      ${ex.kind === 'fn' ? `<p class="muted" style="font-size:13px">Signature : <code>${esc(Harness.header(ex, lang).replace(/^public static /, ''))}</code>${lang === 'java' ? ' (méthode statique de la classe <code>Solution</code>)' : lang === 'csharp' ? ' (dans la classe <code>Solution</code>)' : lang === 'c' && /\[\]/.test(ex.sig) ? '. En C, un tableau est passé avec sa taille ; un tableau renvoyé indique sa taille dans <code>*return_size</code>.' : ''}</p>` : ''}
      ${isSql ? schemaBox(ex.db || 'boutique') + `<div class="muted" style="font-size:13px;margin:6px 0">Votre requête est vérifiée sur la base de l'énoncé, puis sur une version enrichie de nouvelles lignes (test caché) : elle doit fonctionner quelles que soient les données.${ex.ordered ? ' <b>L\'ordre des lignes compte.</b>' : ' L\'ordre des lignes n\'a pas d\'importance.'}</div>` : ''}
      ${isSql ? '' : `<div class="box"><div class="hd">Exemples (${examples.length} visibles sur ${total} tests)</div><div class="bd">`}${exTable}${ex.unordered ? '<div class="muted" style="font-size:12px">L\'ordre des éléments du résultat n\'a pas d\'importance.</div>' : ''}${isSql ? '' : '</div></div>'}
      ${hintsHtml(ex)}${solutionBox(ex)}${exNav(ex)}`;
    const engine = Runner.engine(lang);
    const engLabel = engine === 'server' ? 'exécution locale' : engine === 'browser' ? 'exécution navigateur' : '<a href="#/outils" style="color:#ffb4b4">moteur à installer →</a>';
    main.innerHTML = `<div class="ex-wrap"><div class="ex-left">${left}</div><div class="ex-right">
      <div class="toolbar"><span style="color:#fff;font-weight:600">${esc(L.label)}</span><span class="hint">${engLabel}</span><span class="sp"></span>
        <button class="small" id="btn-reset" title="Revenir au code de départ">Réinitialiser</button>
        <button id="btn-run" title="Ctrl+Entrée">▶ ${isSql ? 'Exécuter' : 'Tester (exemples)'}</button>
        <button class="primary" id="btn-submit" title="Ctrl+Maj+Entrée">✔ Soumettre</button></div>
      <div class="editor-host" id="ed"></div>
      <div class="console" id="console"><div class="muted"><b>Tester</b> lance les exemples visibles (ne compte pas). <b>Soumettre</b> lance tous les tests, y compris cachés : un échec compte pour débloquer la solution.<br>
      Raccourcis : <span class="kbd">Ctrl</span>+<span class="kbd">Entrée</span> tester, <span class="kbd">Ctrl</span>+<span class="kbd">Maj</span>+<span class="kbd">Entrée</span> soumettre.</div></div></div></div>`;
    const startCode = Harness.starter(ex, lang);
    let saveT = null;
    const ed = makeEditor($('#ed'), p.c != null ? p.c : startCode, lang, {
      run: () => go('examples'), submit: () => go('all'),
      change: () => { clearTimeout(saveT); saveT = setTimeout(() => { const s = st(ex.id); s.c = ed.get(); save(); }, 500); },
    });
    $('#btn-reset').onclick = () => { if (confirm('Remplacer votre code par le code de départ ?')) { ed.set(startCode); } };
    $('#btn-run').onclick = () => go('examples');
    $('#btn-submit').onclick = () => go('all');
    bindHints(ex);
    bindSolution(ex, lang);
    let busy = false;
    async function go(which) {
      if (busy) return;
      busy = true;
      const code = ed.get();
      const s = st(ex.id); s.c = code; save();
      const con = $('#console');
      const slow = ['kotlin', 'csharp', 'rust'].includes(lang) ? ' (compilation : quelques secondes)' : engine === 'browser' && lang !== 'javascript' ? ' (le premier lancement télécharge le compilateur, patientez)' : '';
      con.innerHTML = `<div class="verdict info"><span class="spin"></span>${which === 'all' ? 'Soumission' : 'Test'} en cours…<span style="font-weight:400">${slow}</span></div>`;
      $('#btn-run').disabled = $('#btn-submit').disabled = true;
      let res;
      try { res = await Runner.test(ex, lang, code, which); } catch (e) { res = { stderr: String(e), grades: null }; }
      $('#btn-run').disabled = $('#btn-submit').disabled = false;
      busy = false;
      showResult(ex, lang, which, res, code);
    }
  }

  function bindSolution(ex, lang) {
    const b = $('#btn-sol');
    if (!b) return;
    b.onclick = () => {
      let h = '';
      if (isSim(ex)) {
        const sol = ex.kind === 'cmd' ? [].concat(ex.ans)[0] : ex.kind === 'file' ? ex.sol : ex.fields.map((f) => `${f} = ${ex.sol[f]}`).join('\n');
        h += codeBlock(sol, ex.kind === 'cmd' ? 'bash' : ex.fmt || 'text');
      } else {
        const sol = ex.kind === 'qcm' || ex.kind === 'text' ? null : Harness.solution(ex, lang);
        if (sol) h += codeBlock(sol, lang === 'react' || lang === 'angular' ? 'tsx' : lang);
        else if (ex.kind === 'fn' && ex.core) {
          // pas encore de corrigé dans ce langage : on montre la logique dans un langage de référence
          const ref = ['python', 'java', 'javascript', 'kotlin', 'csharp', 'go', 'rust', 'cpp', 'c', 'dart'].find((l) => l !== lang && Harness.solution(ex, l));
          if (ref) h += `<p class="muted">Corrigé pas encore rédigé en ${esc(Harness.LANGS[lang] ? Harness.LANGS[lang].label || lang : lang)} : voici la même logique en ${esc(Harness.LANGS[ref] ? Harness.LANGS[ref].label || ref : ref)}. Traduisez-la, c'est un excellent exercice.</p>` + codeBlock(Harness.solution(ex, ref), ref);
        }
      }
      if (ex.explain) h += `<div>${md(ex.explain)}</div>`;
      if (!h) h = '<span class="muted">Pas de solution rédigée pour cet exercice.</span>';
      $('#sol-body').innerHTML = h;
      if (!solved(ex.id)) { st(ex.id).v = 1; save(); }
      b.disabled = true;
    };
  }

  // enregistre une soumission : réussite (XP, badges) ou échec (compteur)
  function record(ex, ok, key) {
    const s = st(ex.id);
    Game.onAttempt();
    if (ok) {
      const first = s.s < 2;
      s.s = s.v ? 3 : 2;
      if (first) { s.t = Date.now(); Game.onSolve(ex); } else save();
      return { first };
    }
    let counted = false;
    if (key != null) {
      const tried = s.tr || (s.tr = []);
      const hk = hash(key);
      if (!tried.includes(hk)) { tried.push(hk); if (tried.length > 30) tried.shift(); s.f = (s.f || 0) + 1; counted = true; }
    }
    if (s.s < 2) s.s = 1;
    save(); renderPlayer();
    return { counted };
  }

  function showResult(ex, lang, which, res, code) {
    const con = $('#console');
    if (!con) return;
    let h = '';
    const g = res.grades;
    const passed = g ? g.filter((x) => x.pass).length : 0;
    const all = g && passed === g.length;
    const tests = Harness.pick(ex, which);
    const nVisible = Harness.pick(ex, 'examples').length;
    if (res.missing) {
      h += `<div class="verdict info">Moteur non disponible</div><pre class="err">${esc(res.stderr)}</pre>${Runner.server ? '<a class="btn primary" href="#/outils">Ouvrir la page Outils pour l\'installer</a>' : ''}`;
      con.innerHTML = h;
      return;
    }
    if (which === 'all') {
      const s = st(ex.id);
      if (all) {
        const r = record(ex, true);
        h += `<div class="verdict ok">✔ Bravo ! ${passed}/${g.length} tests réussis${r.first ? ` — exercice validé, +${Game.xpOf(ex, s.s)} XP.` : '.'}</div>`;
        renderSidebar(ex.module);
        const box = $('#sol-box');
        if (box) { box.outerHTML = solutionBox(ex); bindSolution(ex, lang); }
        const nb = neighbors(ex);
        if (nb.next) h += `<a class="btn primary" href="#/e/${encodeURIComponent(nb.next.id)}" style="margin-bottom:8px">Exercice suivant : ${esc(nb.next.title)} →</a>`;
      } else {
        const before = s.h;
        const hc = hash(norm(code));
        let counted = false;
        Game.onAttempt();
        if (before !== hc) { s.f = (s.f || 0) + 1; s.h = hc; counted = true; }
        if (s.s < 2) s.s = 1;
        save(); renderPlayer();
        const remain = Math.max(0, UNLOCK - s.f);
        h += `<div class="verdict ko">✘ ${g ? `${passed}/${g.length} tests réussis` : 'Le programme n\'a pas pu s\'exécuter jusqu\'au bout'}.
          <span style="font-weight:400">${counted ? `Échec n°${s.f}.` : 'Code identique à la soumission précédente : non compté.'}
          ${s.s < 2 ? (remain ? ` Solution dans ${remain} échec${remain > 1 ? 's' : ''}.` : ' Solution débloquée.') : ''}</span></div>`;
        const box = $('#sol-box');
        if (box) { box.outerHTML = solutionBox(ex); bindSolution(ex, lang); }
        renderSidebar(ex.module);
      }
    } else {
      h += g ? `<div class="verdict ${all ? 'ok' : 'ko'}">${all ? '✔' : '✘'} Exemples : ${passed}/${g.length} réussis.${all ? ' <span style="font-weight:400">Soumettez pour lancer les tests cachés.</span>' : ''}</div>` : '';
    }
    if (g && ex.kind === 'sql') {
      g.forEach((r, i) => {
        h += `<div class="sql-test ${r.pass ? 'pass' : 'fail'}"><b>${r.pass ? '✔' : '✘'} ${esc(tests[i].label)}</b>${r.why ? ` — ${esc(r.why)}` : ''}${r.err ? `<pre class="err">${esc(r.err)}</pre>` : ''}</div>`;
        if (i === 0) {
          if (r.got) h += `<div class="sql-cmp"><div><div class="muted">Votre résultat</div>${rsTable(r.got)}</div>${!r.pass && r.exp ? `<div><div class="muted">Résultat attendu</div>${rsTable(r.exp)}</div>` : ''}</div>`;
          else if (!r.pass && r.exp) h += `<div class="sql-cmp"><div><div class="muted">Résultat attendu</div>${rsTable(r.exp)}</div></div>`;
        }
      });
      if (res.ms) h += `<div class="muted" style="font-size:12px">Durée : ${res.ms} ms</div>`;
      con.innerHTML = h;
      return;
    }
    if (g) {
      h += '<table class="tests"><tr><th></th><th>Test</th><th>Attendu</th><th>Obtenu</th></tr>';
      g.forEach((r, i) => {
        const hidden = i >= nVisible;
        const show = (v) => (ex.kind === 'io' ? `<pre>${esc(v)}</pre>` : esc(fmtVal(v, lang)));
        const call = hidden ? `<span class="muted">test caché n°${i + 1}</span>` : ex.kind === 'io' ? `<pre>${esc(tests[i][0])}</pre>` : esc(callText(ex, lang, tests[i]));
        const exp = hidden && !r.pass ? '<span class="muted">caché</span>' : hidden ? '' : show(r.exp);
        const got = r.err ? `<span style="color:var(--ko)">${esc(r.err)}</span>` : hidden && r.pass ? '' : hidden ? '<span class="muted">différent</span>' : show(r.got);
        if (hidden && r.pass && g.length > 12) return;
        h += `<tr class="${r.pass ? 'pass' : 'fail'}"><td>${r.pass ? '✔' : '✘'}</td><td>${call}</td><td>${exp}</td><td>${got}</td></tr>`;
      });
      h += '</table>';
      if (g.length > 12) h += `<div class="muted" style="font-size:12px">Les tests cachés réussis ne sont pas listés.</div>`;
    }
    if (res.stdout && res.stdout.trim()) h += `<div class="muted" style="margin-top:8px">Sortie (affichages de votre code) :</div><pre class="out">${esc(res.stdout)}</pre>`;
    if (res.stderr && res.stderr.trim()) h += `<pre class="err">${esc(res.stderr)}</pre>`;
    if (!g && !(res.stderr || '').trim()) h += '<pre class="err">Aucun résultat : le programme s\'est arrêté avant la fin des tests.</pre>';
    if (res.ms) h += `<div class="muted" style="font-size:12px">Durée : ${res.ms} ms</div>`;
    con.innerHTML = h;
  }

  // ======================================================================
  //  Exercices simulés : terminal, fichier de configuration, laboratoire de sécurité
  // ======================================================================
  function viewSim(ex) {
    const p = peek(ex.id);
    let work = '';
    if (ex.kind === 'cmd') {
      work = `<div class="term"><div class="term-h"><span></span><span></span><span></span><b>${esc(ex.shell || 'terminal')}</b></div>
        ${ex.ctx ? `<pre class="term-ctx">${esc(ex.ctx)}</pre>` : ''}<div class="term-in"><span class="prompt">${esc(ex.prompt || '$')}</span><textarea id="ans" rows="${ex.multi ? 4 : 1}" spellcheck="false" placeholder="tapez la commande ici, puis Entrée">${esc(p.c || '')}</textarea></div>
        <div id="term-out"></div></div>`;
    } else if (ex.kind === 'file') {
      work = `<div class="file-ed"><div class="file-h">📄 ${esc(ex.fname || 'fichier')}</div><div class="editor-host small" id="ed"></div></div>`;
    } else {
      work = `<div class="lab"><div class="lab-h">🧪 Application de test (volontairement vulnérable, simulée dans votre navigateur)</div>
        ${ex.code ? codeBlock(ex.code, ex.codeLang || 'python') : ''}
        <div class="lab-form">${ex.fields.map((f) => `<label>${esc(f)} <input type="text" class="answer-input" data-f="${esc(f)}" spellcheck="false" autocomplete="off" value="${esc(((p.c && (() => { try { return JSON.parse(p.c); } catch (e) { return {}; } })()) || {})[f] || '')}"></label>`).join('')}</div>
        <div id="lab-out"></div></div>`;
    }
    const body = `${exHeader(ex)}<div class="desc">${md(ex.desc || ex.q)}</div>${work}
      <div class="row" style="margin-top:12px"><button class="primary" id="btn-check">✔ Valider</button><span id="q-msg"></span></div>
      <div id="q-res"></div>${hintsHtml(ex)}${solutionBox(ex)}${exNav(ex)}`;
    main.innerHTML = `<div class="qcm-page sim-page">${body}</div>`;
    bindHints(ex);
    bindSolution(ex);
    let ed = null;
    if (ex.kind === 'file') {
      ed = makeEditor($('#ed'), p.c != null ? p.c : ex.starter || '', ex.fmt || 'text', { run: () => check(), submit: () => check(), change: () => { st(ex.id).c = ed.get(); save(); } });
    }
    const input = () => {
      if (ex.kind === 'cmd') return $('#ans').value;
      if (ex.kind === 'file') return ed.get();
      const o = {}; main.querySelectorAll('[data-f]').forEach((i) => { o[i.dataset.f] = i.value; }); return JSON.stringify(o);
    };
    if (ex.kind === 'cmd') {
      $('#ans').addEventListener('keydown', (e) => { if (e.key === 'Enter' && !e.shiftKey && !ex.multi) { e.preventDefault(); check(); } });
      $('#ans').focus();
    }
    if (ex.kind === 'inject') main.querySelectorAll('[data-f]').forEach((i) => i.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); }));
    async function check() {
      const val = input();
      if (!val.trim() || val === '{}') { $('#q-msg').textContent = 'Saisissez une réponse.'; return; }
      st(ex.id).c = val; save();
      $('#q-msg').innerHTML = '<span class="spin"></span>';
      const r = await Sim.test(ex, val);
      const ok = r.grades.every((x) => x.pass);
      let out = '';
      if (ex.kind === 'file') out = `<div class="checklist">${r.grades.map((x) => `<div class="${x.pass ? 'pass' : 'fail'}">${x.pass ? '✔' : '✘'} ${inline(x.label)}${!x.pass && x.why ? `<div class="muted">${inline(x.why)}</div>` : ''}</div>`).join('')}</div>`;
      if (ex.kind === 'cmd') $('#term-out').innerHTML = ok ? `<pre class="term-res">${esc(ex.out || '(commande exécutée)')}</pre>` : `<pre class="term-res err">${esc(r.grades[0].why || 'commande refusée')}</pre>`;
      if (ex.kind === 'inject') {
        let res = `<div class="muted" style="margin-top:8px">Ce que l'application a réellement exécuté :</div>${codeBlock(r.built, ex.lab === 'sql' ? 'sql' : ex.lab === 'xss' ? 'html' : 'bash')}`;
        if (r.result) res += r.result.error ? `<pre class="err">Erreur SQL : ${esc(r.result.error)}</pre>` : (r.result.results || []).map((rs) => rsTable(rs)).join('') || '<div class="muted">(aucune ligne)</div>';
        $('#lab-out').innerHTML = res;
      }
      const rec = record(ex, ok, ok ? null : val.replace(/\s+/g, ' ').trim());
      const s = peek(ex.id);
      $('#q-msg').innerHTML = ok ? `<span class="okc">✔ Correct !${rec.first ? ` +${Game.xpOf(ex, s.s)} XP` : ''}</span>` : `<span class="koc">✘ Pas encore.</span> <span class="muted">${rec.counted ? `Échec n°${s.f}.` : 'Réponse déjà essayée : non comptée.'} ${s.f < UNLOCK ? `Solution dans ${UNLOCK - s.f} échec(s).` : ''}</span>`;
      $('#q-res').innerHTML = out + (ok && ex.explain ? `<div class="box"><div class="hd">Explication</div><div class="bd">${md(ex.explain)}</div></div>` : '');
      const box = $('#sol-box'); if (box) { box.outerHTML = solutionBox(ex); bindSolution(ex); }
      renderSidebar(ex.module);
    }
    $('#btn-check').onclick = check;
  }

  // ======================================================================
  //  QCM et réponses courtes
  // ======================================================================
  function viewQuiz(ex) {
    const p = peek(ex.id);
    const multi = Array.isArray(ex.ans) && ex.kind === 'qcm';
    let body = `${exHeader(ex)}<div class="desc">${md(ex.q || ex.desc)}</div>`;
    if (ex.code) body += codeBlock(ex.code, ex.codeLang || ex.lang || 'js');
    if (ex.kind === 'qcm') {
      body += `${multi ? '<p class="muted">Plusieurs réponses possibles.</p>' : ''}<div class="opts">` + ex.opts.map((o, i) =>
        `<label class="opt" data-i="${i}"><input type="${multi ? 'checkbox' : 'radio'}" name="opt" value="${i}"><span class="opt-k">${String.fromCharCode(65 + i)}</span><span>${inline(o)}</span></label>`).join('') + '</div>';
    } else {
      body += ex.multiline
        ? `<textarea class="answer-input" id="ans" rows="5" spellcheck="false" placeholder="Votre réponse"></textarea>`
        : `<input type="text" class="answer-input" id="ans" spellcheck="false" autocomplete="off" placeholder="Votre réponse">`;
    }
    body += `<div class="row" style="margin-top:12px"><button class="primary" id="btn-check">Valider</button><span id="q-msg"></span></div>
      <div id="q-explain"></div>${hintsHtml(ex)}`;
    body += ex.kind === 'text' ? solutionBoxText(ex) : '';
    body += exNav(ex);
    main.innerHTML = `<div class="qcm-page">${body}</div>`;
    bindHints(ex);
    const expl = () => { $('#q-explain').innerHTML = `<div class="box"><div class="hd">Explication</div><div class="bd">${ex.kind === 'text' ? `<p>Réponse attendue : <code>${esc([].concat(ex.ans)[0])}</code></p>` : ''}${md(ex.explain || '')}</div></div>`; };
    if (solved(ex.id)) {
      if (ex.kind === 'qcm') [].concat(ex.ans).forEach((i) => { const o = $(`.opt[data-i="${i}"]`); o.classList.add('good'); o.querySelector('input').checked = true; });
      else $('#ans').value = p.c || [].concat(ex.ans)[0];
      expl();
    } else if (ex.kind === 'text' && p.c) $('#ans').value = p.c;
    const bindTextSol = () => {
      const b = $('#btn-sol');
      if (b) b.onclick = () => { expl(); st(ex.id).v = 1; save(); b.disabled = true; };
    };
    bindTextSol();
    const check = () => {
      let ok, key;
      if (ex.kind === 'qcm') {
        const sel = [...document.querySelectorAll('.opt input:checked')].map((x) => Number(x.value)).sort();
        if (!sel.length) { $('#q-msg').textContent = 'Choisissez une réponse.'; return; }
        const want = [].concat(ex.ans).slice().sort();
        ok = sel.length === want.length && sel.every((x, i) => x === want[i]);
        key = sel.join(',');
        document.querySelectorAll('.opt').forEach((o) => o.classList.remove('good', 'bad'));
        sel.forEach((i) => $(`.opt[data-i="${i}"]`).classList.add(ok ? 'good' : 'bad'));
      } else {
        const raw = $('#ans').value;
        const n = (x) => { const y = String(x).replace(/\r/g, '').split('\n').map((l) => l.trim().replace(/\s+/g, ' ')).join('\n').trim(); return ex.cs ? y : y.toLowerCase(); };
        if (!raw.trim()) { $('#q-msg').textContent = 'Saisissez une réponse.'; return; }
        const loose = (x) => n(x).replace(/²/g, '^2').replace(/³/g, '^3').replace(/×/g, '*').replace(/[\s,;]+/g, '');
        ok = [].concat(ex.ans).some((a) => n(a) === n(raw) || loose(a) === loose(raw));
        key = n(raw);
        st(ex.id).c = raw;
      }
      const rec = record(ex, ok, ok ? null : key);
      const s = peek(ex.id);
      if (ok) {
        $('#q-msg').innerHTML = `<span class="okc">✔ Correct !${rec.first ? ` +${Game.xpOf(ex, s.s)} XP` : ''}</span>`;
        expl();
      } else {
        $('#q-msg').innerHTML = `<span class="koc">✘ Ce n'est pas ça.</span> <span class="muted">(${s.f} échec${s.f > 1 ? 's' : ''})</span>`;
        if (ex.kind === 'text') { const box = $('#sol-box'); if (box) { box.outerHTML = solutionBoxText(ex); bindTextSol(); } }
      }
      renderSidebar(ex.module);
    };
    $('#btn-check').onclick = check;
    const ans = $('#ans');
    if (ans && !ex.multiline) ans.addEventListener('keydown', (e) => { if (e.key === 'Enter') check(); });
    document.querySelectorAll('.opt').forEach((o) => o.addEventListener('dblclick', check));
  }
  function solutionBoxText(ex) {
    const p = peek(ex.id);
    if (solved(ex.id)) return '';
    if (p.f < UNLOCK) return `<div class="box locked" id="sol-box"><div class="hd">🔒 Réponse</div><div class="bd muted">Disponible après ${UNLOCK} réponses fausses différentes (<b>${p.f}/${UNLOCK}</b>).</div></div>`;
    return `<div class="box" id="sol-box"><div class="hd">🔓 Réponse <button class="small" id="btn-sol">Afficher</button></div></div>`;
  }

  // ======================================================================
  //  Révision
  // ======================================================================
  function viewRevision() {
    setNav('revision'); renderSidebar();
    const opts = RD.tracks.map((t) => `<option value="${t.id}">${t.icon} ${esc(t.title)}</option>`).join('');
    const mods = RD.modules.map((m) => `<option value="m:${m.id}">— ${esc(m.title)}</option>`).join('');
    const weak = Object.values(RD.ex).filter((e) => peek(e.id).f > 0 && !solved(e.id)).sort((a, b) => peek(b.id).f - peek(a.id).f);
    // répétition espacée : exercices réussis il y a longtemps
    const old = Object.values(RD.ex).filter((e) => solved(e.id) && peek(e.id).t && Date.now() - peek(e.id).t > 7 * 864e5).sort((a, b) => peek(a.id).t - peek(b.id).t);
    main.innerHTML = `<div class="page"><h1>🎲 Révision</h1>
      <p>Tirez un exercice au hasard pour réviser sans suivre l'ordre du cours, ou reprenez ceux qui vous ont résisté.</p>
      <div class="row"><select id="r-scope"><option value="">Tous les parcours</option>${opts}${mods}</select>
        <select id="r-mode"><option value="todo">Non réussis</option><option value="all">Tous</option><option value="code">Code uniquement</option><option value="quiz">QCM uniquement</option><option value="sim">Simulations (terminal, fichiers, labos)</option></select>
        <button class="primary" id="r-go">🎲 Exercice au hasard</button></div>
      <h2>À retravailler <span class="muted" style="font-size:14px;font-weight:400">(échecs, non réussis)</span></h2>
      <div class="ex-list">${weak.length ? weak.slice(0, 40).map((e) => exRow(e, RD.byId[e.module].exercises.indexOf(e))).join('') : '<p class="pad muted">Rien pour l\'instant.</p>'}</div>
      <h2>À revoir <span class="muted" style="font-size:14px;font-weight:400">(réussis il y a plus d'une semaine : refaites-les pour ancrer la mémoire)</span></h2>
      <div class="ex-list">${old.length ? old.slice(0, 20).map((e) => exRow(e, RD.byId[e.module].exercises.indexOf(e))).join('') : '<p class="pad muted">Rien pour l\'instant.</p>'}</div></div>`;
    $('#r-go').onclick = () => {
      const scope = $('#r-scope').value, mode = $('#r-mode').value;
      let list = Object.values(RD.ex);
      if (scope.startsWith('m:')) list = RD.byId[scope.slice(2)].exercises;
      else if (scope) list = RD.exercisesOf(scope);
      if (mode === 'todo') list = list.filter((e) => !solved(e.id));
      if (mode === 'code') list = list.filter(isCode);
      if (mode === 'quiz') list = list.filter((e) => e.kind === 'qcm' || e.kind === 'text');
      if (mode === 'sim') list = list.filter(isSim);
      if (!list.length) return toast('Aucun exercice dans cette sélection.');
      location.hash = '#/e/' + encodeURIComponent(list[Math.floor(Math.random() * list.length)].id);
    };
  }

  // ======================================================================
  //  Bac à sable (code libre)
  // ======================================================================
  const D = '$';
  const SANDBOX = {
    python: `# Bac à sable Python : écrivez et exécutez librement.\ndef carre(x):\n    return x * x\n\nfor i in range(1, 6):\n    print(i, carre(i))\n\nnom = input("Votre nom ? ")  # remplissez le champ « entrée standard »\nprint(f"Bonjour {nom} !")\n`,
    java: `import java.util.*;\n\npublic class Main {\n    static int carre(int x) { return x * x; }\n\n    public static void main(String[] args) {\n        for (int i = 1; i <= 5; i++) {\n            System.out.println(i + " " + carre(i));\n        }\n        Scanner sc = new Scanner(System.in);\n        if (sc.hasNextLine()) System.out.println("Bonjour " + sc.nextLine() + " !");\n    }\n}\n`,
    kotlin: `fun carre(x: Int) = x * x\n\nfun main() {\n    for (i in 1..5) println("${D}i ${D}{carre(i)}")\n    val notes = listOf(12, 15, 9, 18)\n    println("moyenne = ${D}{notes.average()}")\n}\n`,
    csharp: `using System;\nusing System.Linq;\n\nclass Program\n{\n    static int Carre(int x) => x * x;\n\n    static void Main()\n    {\n        for (int i = 1; i <= 5; i++) Console.WriteLine(${D}"{i} {Carre(i)}");\n        int[] notes = { 12, 15, 9, 18 };\n        Console.WriteLine(${D}"moyenne = {notes.Average()}");\n    }\n}\n`,
    go: `package main\n\nimport "fmt"\n\nfunc carre(x int) int { return x * x }\n\nfunc main() {\n\tfor i := 1; i <= 5; i++ {\n\t\tfmt.Println(i, carre(i))\n\t}\n}\n`,
    rust: `fn carre(x: i32) -> i32 {\n    x * x\n}\n\nfn main() {\n    for i in 1..=5 {\n        println!("{} {}", i, carre(i));\n    }\n    let notes = vec![12, 15, 9, 18];\n    let somme: i32 = notes.iter().sum();\n    println!("moyenne = {}", somme as f64 / notes.len() as f64);\n}\n`,
    c: `#include <stdio.h>\n\nint carre(int x) { return x * x; }\n\nint main(void) {\n    for (int i = 1; i <= 5; i++) {\n        printf("%d %d\\n", i, carre(i));\n    }\n    return 0;\n}\n`,
    cpp: `#include <iostream>\n#include <vector>\n#include <numeric>\nusing namespace std;\n\nint main() {\n    vector<int> notes = {12, 15, 9, 18};\n    double moyenne = accumulate(notes.begin(), notes.end(), 0.0) / notes.size();\n    cout << "moyenne = " << moyenne << endl;\n}\n`,
    javascript: `// Bac à sable JavaScript\nconst carre = (x) => x * x;\nfor (let i = 1; i <= 5; i++) console.log(i, carre(i));\n\nconst notes = [12, 15, 9, 18];\nconsole.log('moyenne', notes.reduce((a, b) => a + b, 0) / notes.length);\n`,
    typescript: `// Bac à sable TypeScript (transpilé dans le navigateur, sans vérification de types)\ninterface Personne { nom: string; age: number }\n\nfunction presenter(p: Personne): string {\n  return \`${D}{p.nom} a ${D}{p.age} ans\`;\n}\n\nconsole.log(presenter({ nom: 'Awa', age: 24 }));\n`,
    react: `// Bac à sable React : le composant est rendu avec react-test-renderer.\nimport { useState } from 'react';\n\nfunction Compteur() {\n  const [n, setN] = useState(0);\n  return <div><p>Valeur : {n}</p><button onClick={() => setN(n + 1)}>+1</button></div>;\n}\n\nconst ui = mount(<Compteur />);\nconsole.log(ui.text());\nui.click('+1').click('+1');\nconsole.log(ui.text());\n`,
    angular: `// Bac à sable Angular (logique des classes ; pas de rendu de template)\nimport { Injectable, signal, computed } from '@angular/core';\nimport { BehaviorSubject, map } from 'rxjs';\n\n@Injectable({ providedIn: 'root' })\nclass PanierService {\n  articles = signal<string[]>([]);\n  total = computed(() => this.articles().length);\n  ajouter(a: string) { this.articles.update((l) => [...l, a]); }\n}\n\nconst s = new PanierService();\ns.ajouter('livre'); s.ajouter('stylo');\nconsole.log(s.articles(), s.total());\n\nconst prix${D} = new BehaviorSubject(10);\nprix${D}.pipe(map((p) => p * 1.2)).subscribe((p) => console.log('TTC', p));\nprix${D}.next(20);\n`,
    dart: `// Bac à sable Dart\nint carre(int x) => x * x;\n\nvoid main() {\n  for (var i = 1; i <= 5; i++) {\n    print('${D}i ${D}{carre(i)}');\n  }\n  final notes = [12, 15, 9, 18];\n  print('moyenne ${D}{notes.reduce((a, b) => a + b) / notes.length}');\n}\n`,
    bash: `#!/bin/bash\n# Bac à sable Bash (Git Bash)\nnom="monde"\necho "Bonjour ${D}nom"\nfor i in 1 2 3; do\n  echo "tour ${D}i"\ndone\nread ligne && echo "lu : ${D}ligne"\n`,
  };
  function viewSandbox() {
    setNav('sandbox'); renderSidebar();
    let lang = SANDBOX[P.sandbox.lang] ? P.sandbox.lang : 'python';
    main.innerHTML = `<div class="sandbox-wrap"><div class="toolbar">
      <select id="sb-lang">${Object.keys(SANDBOX).map((k) => `<option value="${k}" ${k === lang ? 'selected' : ''}>${Harness.LANGS[k].label}${Runner.engine(k) ? '' : ' (à installer)'}</option>`).join('')}</select>
      <span class="hint" id="sb-eng"></span><span class="sp"></span>
      <input class="stdin" id="sb-in" placeholder="entrée standard (stdin)">
      <button class="small" id="sb-reset">Exemple</button><button class="primary" id="sb-run" title="Ctrl+Entrée">▶ Exécuter</button></div>
      <div class="editor-host" id="ed"></div><div class="console" id="console"><span class="muted">Écrivez du code puis <b>Exécuter</b> (Ctrl+Entrée). Votre code est conservé par langage.</span></div></div>`;
    let ed;
    const mk = () => {
      $('#ed').innerHTML = '';
      const eng = Runner.engine(lang);
      $('#sb-eng').innerHTML = eng === 'server' ? 'exécution locale' : eng === 'browser' ? 'exécution navigateur' : '<a href="#/outils" style="color:#ffb4b4">moteur à installer →</a>';
      let t = null;
      ed = makeEditor($('#ed'), (P.sandbox.code && P.sandbox.code[lang]) || SANDBOX[lang], lang, {
        run, change: () => { clearTimeout(t); t = setTimeout(() => { (P.sandbox.code = P.sandbox.code || {})[lang] = ed.get(); save(); }, 500); },
      });
    };
    async function run() {
      const con = $('#console');
      con.innerHTML = '<div class="verdict info"><span class="spin"></span>Exécution…</div>';
      const r = await Runner.run(lang, ed.get(), { stdin: $('#sb-in').value.replace(/\\n/g, '\n') + '\n', timeout: 20 });
      let h = '';
      if (r.stdout) h += `<pre class="out">${esc(r.stdout)}</pre>`;
      if (r.stderr) h += `<pre class="err">${esc(r.stderr)}</pre>`;
      if (!h) h = '<span class="muted">(aucune sortie)</span>';
      con.innerHTML = h + `<div class="muted" style="font-size:12px">Durée : ${r.ms} ms${r.exit ? ' — code de sortie ' + r.exit : ''}</div>`;
    }
    $('#sb-lang').onchange = (e) => { lang = e.target.value; P.sandbox.lang = lang; save(); mk(); };
    $('#sb-reset').onclick = () => ed.set(SANDBOX[lang]);
    $('#sb-run').onclick = run;
    mk();
  }

  // ======================================================================
  //  Comparer les langages (notions)
  // ======================================================================
  function viewCompare(id) {
    setNav('comparer'); renderSidebar();
    if (!RD.notions.length) { main.innerHTML = '<div class="page"><h1>Comparer les langages</h1><p class="muted">Aucune notion chargée.</p></div>'; return; }
    const n = RD.notions.find((x) => x.id === id) || RD.notions[0];
    const pref = P.jeu.pref || 'py';
    const side = !!P.jeu.side;
    const nav = RD.notions.map((x, k) => `<a class="${x.id === n.id ? 'active' : ''}" href="#/comparer/${x.id}"><span class="ln">${k + 1}</span>${x.icone || ''} ${esc(x.titre)}</a>`).join('');
    const langs = RD.NOTION_LANGS;
    let body = n.md.replace(/@@note (\w+)@@/g, (m, nom) => {
      const o = n.notes && n.notes[nom];
      if (!o) return '';
      return '\n' + langs.filter(([k]) => o[k]).map(([k, , lab]) => `- **${lab}** : ${o[k].replace(/\n/g, ' ')}`).join('\n') + '\n';
    });
    const blocks = [];
    body = body.replace(/@@code (\w+)@@/g, (m, nom) => { blocks.push(nom); return `<div data-cmp="${nom}"></div>`; });
    main.innerHTML = `<div class="page wide"><h1>🔀 Comparer les langages</h1>
      <p class="muted">Chaque notion est expliquée une fois, avec le même exemple écrit dans ${langs.length} langages. Comparez pour voir ce qui est universel (la logique) et ce qui change (la syntaxe).</p>
      <div class="lesson-wrap"><nav class="lesson-toc"><div class="t">Notions</div>${nav}</nav>
      <article class="cours lesson"><div class="row cmp-tools"><label><input type="checkbox" id="cmp-side" ${side ? 'checked' : ''}> Afficher tous les langages côte à côte</label></div>
      <h2 class="lesson-title">${n.icone || ''} ${esc(n.titre)}</h2>${md(body)}</article></div></div>`;
    main.querySelectorAll('[data-cmp]').forEach((host) => {
      const nom = host.dataset.cmp;
      const avail = langs.filter(([k]) => RD.notionCode(n, nom, k) != null);
      if (!avail.length) return;
      const draw = (k) => {
        P.jeu.pref = k; save();
        if (side) {
          host.innerHTML = `<div class="cmp-grid">${avail.map(([kk, l, lab]) => `<div><div class="cmp-lab">${lab}</div>${codeBlock(RD.notionCode(n, nom, kk).replace(/^\n/, '').replace(/\s+$/, ''), l)}</div>`).join('')}</div>`;
          return;
        }
        const cur = avail.find(([kk]) => kk === k) || avail[0];
        host.innerHTML = `<div class="cmp-tabs">${avail.map(([kk, , lab]) => `<button class="small ${kk === cur[0] ? 'on' : ''}" data-k="${kk}">${lab}</button>`).join('')}</div>${codeBlock(RD.notionCode(n, nom, cur[0]).replace(/^\n/, '').replace(/\s+$/, ''), cur[1])}`;
        host.querySelectorAll('[data-k]').forEach((b) => { b.onclick = () => { main.querySelectorAll('[data-cmp]').forEach((h2) => h2.__draw(b.dataset.k)); }; });
      };
      host.__draw = draw;
      draw(pref);
    });
    $('#cmp-side').onchange = (e) => { P.jeu.side = e.target.checked; save(); viewCompare(n.id); };
  }

  // ======================================================================
  //  Outils : installation automatique des moteurs manquants
  // ======================================================================
  let toolsPoll = null;
  async function viewTools() {
    setNav('outils'); renderSidebar();
    clearTimeout(toolsPoll);
    if (!Runner.server) {
      main.innerHTML = `<div class="page"><h1>⚙️ Outils et moteurs d'exécution</h1><div class="cours">${md(`
La plateforme fonctionne ici **sans le serveur local** : Python (Pyodide), JavaScript, TypeScript, React, Angular et SQL s'exécutent dans le navigateur.

Pour Java, Kotlin, C#, Go, Rust, C, C++, Dart, Bash, et pour enregistrer la progression dans **SQLite**, lancez la plateforme avec **Lancer.bat** (ou \`python server.py\`). Revenez ensuite sur cette page : chaque outil manquant s'installe en un clic.`)}</div></div>`;
      return;
    }
    main.innerHTML = `<div class="page"><h1>⚙️ Outils et moteurs d'exécution</h1><p class="muted">Chargement…</p></div>`;
    let tools;
    try { tools = await (await fetch('/api/tools', { cache: 'no-store' })).json(); } catch (e) { main.innerHTML = '<div class="page"><pre class="err">Serveur injoignable.</pre></div>'; return; }
    const running = Object.values(tools).some((t) => t.state === 'running');
    const order = ['java', 'kotlin', 'dotnet', 'go', 'rust', 'gcc', 'dart', 'bash', 'node', 'ml', 'docker'];
    const why = { java: 'Java et Kotlin', kotlin: 'Kotlin (Android, backend)', dotnet: 'C# / .NET', go: 'Go (cloud, outils DevOps)', rust: 'Rust (systèmes, sécurité mémoire)', gcc: 'C et C++ (systèmes, embarqué)', dart: 'Dart / Flutter', bash: 'scripts Bash', node: 'Node.js (outillage JavaScript)', ml: 'exercices d\'IA avec NumPy, pandas, scikit-learn', docker: 'conteneurs réels (les exercices Docker sont simulés : facultatif)' };
    main.innerHTML = `<div class="page"><h1>⚙️ Outils et moteurs d'exécution</h1>
      <p>Les exercices s'exécutent <b>sur votre ordinateur</b>. Si un langage manque, cliquez sur <b>Installer</b> : la plateforme utilise <b>winget</b> (le gestionnaire d'applications de Windows), <b>pip</b> pour les bibliothèques Python, ou télécharge l'outil officiel. Windows peut vous demander une autorisation (fenêtre « Contrôle de compte d'utilisateur ») : acceptez-la.</p>
      <div class="note">💾 <b>Vos données :</b> la progression est enregistrée dans une base <b>SQLite ${esc((Store.info && Store.info.sqlite) || '')}</b> : <code>${esc((Store.info && Store.info.db) || 'progression.db')}</code>. Vous pouvez l'interroger en SQL dans le <a href="#/sql">bac à sable SQL</a> (base « Ma progression »).</div>
      <div class="row" style="margin:10px 0"><button id="redetect">🔄 Détecter à nouveau</button>${running ? '<span class="muted"><span class="spin"></span> installation en cours… (la page se met à jour toute seule)</span>' : ''}</div>
      <div class="tools">${order.filter((k) => tools[k]).map((k) => {
        const t = tools[k];
        const state = t.ok ? `<span class="tag ok">✓ installé</span>` : t.state === 'running' ? '<span class="tag"><span class="spin"></span> installation…</span>' : t.state === 'error' ? '<span class="tag red">échec</span>' : '<span class="tag red">absent</span>';
        const btn = t.ok ? (k === 'docker' ? (t.running ? '<span class="tag ok">moteur démarré</span>' : '<button data-docker>▶ Démarrer Docker</button>')
            : t.upgrade && t.state !== 'running' ? `<span class="muted" style="font-size:13px">${esc(t.upgrade)}</span> <button class="primary" data-install="${k}">Mettre à jour vers le JDK 21 (${esc(t.size || '?')})</button>` : '')
          : t.manual ? `<code>${esc(t.manual)}</code>` : t.state === 'running' ? '' : `<button class="primary" data-install="${k}">Installer (${esc(t.size || '?')})</button>`;
        return `<div class="tool"><div class="tool-h"><b>${esc(t.label)}</b>${state}<span class="sp"></span>${btn}</div><div class="muted" style="font-size:13px">Pour : ${esc(why[k] || '')} · méthode : ${esc(t.how)}</div>
          ${t.log && t.log.length ? `<pre class="log">${esc(t.log.join('\n'))}</pre>` : ''}</div>`;
      }).join('')}</div>
      <h2>Exécuté dans le navigateur (rien à installer)</h2>
      <p>JavaScript, TypeScript, React, Angular, SQL (SQLite WebAssembly) et Python (Pyodide si Python n'est pas installé). Les exercices DevOps, cybersécurité et « fichiers de configuration » sont <b>simulés</b> : ils ne nécessitent ni Docker, ni Linux.</p></div>`;
    main.querySelectorAll('[data-install]').forEach((b) => {
      b.onclick = async () => {
        const k = b.dataset.install;
        if (!confirm(`Installer « ${tools[k].label} » (${tools[k].size}) sur cet ordinateur ?\n\nLe téléchargement vient de la source officielle (winget, pip ou l'éditeur). En continuant, vous acceptez la licence de l'éditeur.`)) return;
        b.disabled = true;
        await Runner.api('/api/install', { tool: k });
        viewTools();
      };
    });
    const dk = main.querySelector('[data-docker]');
    if (dk) dk.onclick = async () => { const r = await Runner.api('/api/docker/start'); toast(esc(r.msg || r.error)); };
    $('#redetect').onclick = async () => { await Runner.api('/api/redetect'); await Runner.init(); renderEngines(); viewTools(); toast('Outils détectés à nouveau'); };
    if (running) {
      toolsPoll = setTimeout(async () => {
        if (!location.hash.startsWith('#/outils')) return;
        const before = Object.keys(Runner.server.tools).length;
        await Runner.init(); renderEngines();
        if (Object.keys(Runner.server.tools).length !== before) toast('Nouveau moteur disponible ✓');
        viewTools();
      }, 2500);
    }
  }

  // ======================================================================
  //  Profil : niveau, badges, statistiques, réglages, données
  // ======================================================================
  function viewProfile() {
    setNav(''); renderSidebar();
    Game.checkBadges(true);
    const xp = Game.total(), L = Game.level(xp), S = Game.stats();
    const got = new Set(P.jeu.badges);
    const byTrack = RD.tracks.map((t) => { const c = counts(RD.exercisesOf(t.id)); return c.total ? `<div class="progress-line"><a href="#/t/${t.id}">${t.icon} ${esc(t.title)}</a><div class="bar"><i style="width:${c.pct}%"></i></div><span class="muted">${c.done}/${c.total}</span></div>` : ''; }).join('');
    main.innerHTML = `<div class="page"><h1>👤 Mon profil</h1>
      <div class="hero small"><div class="hero-l"><div class="hero-lvl"><span class="big-lvl">${L.n}</span><div><div class="hero-title">${esc(L.title)}</div><div class="muted2">${xp} XP · niveau ${L.n + 1} à ${L.hi} XP</div></div></div><div class="xpbar"><i style="width:${L.pct}%"></i></div></div>
        <div class="hero-r"><div class="stat"><div class="stat-n">🔥 ${Game.streak()}</div><div class="muted2">série actuelle<br>(record : ${S.streak})</div></div><div class="stat"><div class="stat-n">${S.solved}</div><div class="muted2">exercices réussis</div></div><div class="stat"><div class="stat-n">${S.lessons}</div><div class="muted2">leçons lues</div></div></div></div>
      <h2>🏅 Badges (${got.size}/${Game.BADGES.length})</h2>
      <div class="badges">${Game.BADGES.map((b) => `<div class="badge ${got.has(b[0]) ? 'on' : ''}"><span class="b-ic">${b[1]}</span><b>${esc(b[2])}</b><span class="muted">${esc(b[3])}</span></div>`).join('')}</div>
      <h2>📅 Activité</h2>${heatmap(26)}
      <h2>📈 Progression par parcours</h2>${byTrack}
      <h2>⚙️ Réglages</h2>
      <div class="row"><label>Objectif quotidien : <select id="goal">${[20, 50, 100, 200].map((g) => `<option ${g === P.jeu.goal ? 'selected' : ''} value="${g}">${g} XP${g === 20 ? ' (détente)' : g === 50 ? ' (régulier)' : g === 100 ? ' (sérieux)' : ' (intensif)'}</option>`).join('')}</select></label>
        <label>Thème : <select id="theme"><option value="clair">Clair</option><option value="sombre" ${P.jeu.theme === 'sombre' ? 'selected' : ''}>Sombre</option></select></label></div>
      <h2>💾 Mes données</h2>
      <p>${Store.mode === 'sqlite' ? `Votre progression est enregistrée dans la base <b>SQLite</b> <code>${esc(Store.info.db)}</code> (tables <code>exercices</code>, <code>activite</code>, <code>etat</code>). Interrogez-la dans le <a href="#/sql">bac à sable SQL</a> : base « Ma progression ».` : 'Votre progression est enregistrée dans ce navigateur. Lancez la plateforme avec Lancer.bat pour l\'enregistrer dans une base SQLite.'}</p>
      <div class="row"><button id="exp">Exporter (JSON)</button><label class="btn">Importer<input id="imp" type="file" accept=".json" hidden></label><button id="rst">Tout réinitialiser</button></div></div>`;
    $('#goal').onchange = (e) => { P.jeu.goal = Number(e.target.value); save(); renderPlayer(); };
    $('#theme').onchange = (e) => { P.jeu.theme = e.target.value; save(); applyTheme(); };
    $('#exp').onclick = () => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(P, null, 1)], { type: 'application/json' }));
      a.download = 'revisiondev-progression.json'; a.click();
    };
    $('#imp').onchange = async (e) => {
      try { const d = JSON.parse(await e.target.files[0].text()); if (!d.ex) throw new Error('format'); await Store.replace(d); toast('Progression importée'); renderPlayer(); route(); } catch (err) { toast('Fichier invalide'); }
    };
    $('#rst').onclick = async () => { if (confirm('Effacer toute la progression (exercices, codes, XP, badges) ? Cette action est définitive.')) { await Store.replace(blank()); renderPlayer(); route(); } };
  }

  // ======================================================================
  //  Aide
  // ======================================================================
  function viewAide() {
    setNav('aide'); renderSidebar();
    const byLang = {};
    Object.values(RD.ex).forEach((e) => {
      const k = isCode(e) && Harness.LANGS[e.lang] ? Harness.LANGS[e.lang].label : isSim(e) ? 'Simulations (terminal, fichiers, labos)' : 'QCM / réponses';
      byLang[k] = (byLang[k] || 0) + 1;
    });
    main.innerHTML = `<div class="page"><h1>Aide</h1><div class="cours">${md(`
## Fonctionnement
- **Vous débutez ?** Commencez par la page [Commencer](#/commencer) et le parcours « Débuter de zéro ».
- Chaque **module** a deux onglets : **📖 Cours** (des leçons progressives, avec encadrés « À retenir », « Piège fréquent », « Pour bien comprendre », « Bonne pratique », « À vous ») et **✍️ Exercices**.
- Les modules de langage commencent par les **notions** (variables, conditions, boucles, fonctions, collections, erreurs, objets, mémoire…), expliquées une fois et illustrées dans chaque langage. La page [Comparer les langages](#/comparer) les met côte à côte.
- **Types d'exercices** : code corrigé par des tests, programmes complets (entrée/sortie), SQL, QCM, **terminal simulé** (Docker, Git, Linux, Kubernetes…), **fichiers de configuration** (Dockerfile, docker-compose, CI…) et **laboratoires de sécurité** (injection SQL, XSS… sur une application simulée).
- **Tester** lance les exemples visibles (gratuit). **Soumettre** lance tous les tests, y compris les tests cachés.
- **Règle des ${UNLOCK} échecs** : la solution ne se débloque qu'après ${UNLOCK} soumissions ratées (une soumission identique ne compte pas). Les **indices** sont gratuits. Réussir après avoir vu la solution rapporte la moitié des XP.

## Le jeu
- Chaque exercice réussi rapporte des **XP** (de 5 à 35 selon le type et la difficulté), chaque leçon lue 3 XP. Les XP font monter de **niveau**.
- **Série** 🔥 : nombre de jours d'affilée avec au moins une activité. **Objectif du jour** : réglable dans [mon profil](#/profil).
- **Défi du jour** : 3 exercices tirés pour vous chaque jour, +30 XP bonus si vous les terminez.
- **${Game.BADGES.length} badges** à débloquer.

## Moteurs d'exécution
| Langage | Où ça s'exécute | Installation |
|---|---|---|
| Python | serveur local (sinon Pyodide dans le navigateur) | Python 3 |
| Java, Kotlin | serveur local | JDK 17/21 (+ compilateur Kotlin) : bouton « Installer » de la page [Outils](#/outils) |
| C#, Go, Rust, C, C++, Dart, Bash | serveur local | bouton « Installer » de la page [Outils](#/outils) |
| SQL | navigateur (SQLite compilé en WebAssembly) | rien |
| JavaScript, TypeScript, React, Angular | navigateur (Web Worker) | rien |

Lancez **Lancer.bat** (ou \`python server.py\`) : la plateforme s'ouvre sur http://127.0.0.1:8765. Le serveur n'écoute que sur votre machine.

## Vos données
La progression est enregistrée dans une base **SQLite** (\`progression.db\`, à côté de server.py) : tables \`exercices\`, \`activite\`, \`etat\`. Sans serveur, elle reste dans le navigateur. Exportez-la depuis [mon profil](#/profil).

## Contenu
${Object.entries(byLang).sort((a, b) => b[1] - a[1]).map(([k, v]) => `- ${k} : **${v}** exercices`).join('\n')}

Total : **${Object.keys(RD.ex).length}** exercices, **${RD.modules.reduce((a, m) => a + RD.lessonsOf(m.id).length, 0)}** leçons (dont ${RD.notions.length} notions déclinées dans chaque langage), **${RD.biblio.reduce((a, s) => a + s.groupes.reduce((b, g) => b + g.items.length, 0), 0)}** entrées de bibliothèque.

${RD.tracks.map((t) => `- ${t.icon} ${t.title} : ${RD.exercisesOf(t.id).length} exercices`).join('\n')}

## Raccourcis
| Touche | Action |
|---|---|
| Ctrl + Entrée | Tester (exemples) / Exécuter (bac à sable) |
| Ctrl + Maj + Entrée | Soumettre |
| Ctrl + / | Commenter / décommenter |
| Tab / Maj + Tab | Indenter / désindenter |

## Pour les formateurs
La page [vérification des solutions](#/selftest) exécute toutes les solutions de référence contre leurs tests.
`)}</div></div>`;
    main.querySelectorAll('a[href^="#/"]').forEach((a) => a.removeAttribute('target'));
  }

  // ======================================================================
  //  Auto-vérification des solutions de référence
  // ======================================================================
  async function viewSelftest() {
    setNav(''); renderSidebar();
    const list = Object.values(RD.ex).filter((e) => isCode(e) || isSim(e));
    const kinds = ['', ...Object.keys(Harness.LANGS), 'simulations'];
    main.innerHTML = `<div class="page"><h1>Vérification des solutions</h1><p class="muted">Exécute chaque solution de référence contre tous ses tests (${list.length} exercices). La progression n'est pas modifiée.</p>
      <div class="row"><select id="stl">${kinds.map((k) => `<option value="${k}">${k || 'Tous'}</option>`).join('')}</select><button class="primary" id="st-go">Lancer</button><span id="st-prog"></span></div><div id="st-out" style="margin-top:12px"></div></div>`;
    $('#st-go').onclick = async () => {
      const only = $('#stl').value;
      const todo = list.filter((e) => !only || (only === 'simulations' ? isSim(e) : !isSim(e) && e.lang === only));
      const out = $('#st-out');
      out.innerHTML = '';
      let ok = 0, ko = 0, skip = 0, i = 0;
      const results = [];
      const worker = async () => {
        while (i < todo.length) {
          const ex = todo[i++];
          let sol;
          if (isSim(ex)) sol = ex.kind === 'cmd' ? [].concat(ex.ans)[0] : ex.kind === 'file' ? ex.sol : JSON.stringify(ex.sol || {});
          else sol = Harness.solution(ex, ex.lang);
          if (!sol || (!isSim(ex) && !Runner.engine(ex.lang))) { skip++; continue; }
          let r;
          try { r = await Runner.test(ex, ex.lang, sol, 'all'); } catch (e) { r = { grades: null, stderr: String(e) }; }
          const good = r.grades && r.grades.length && r.grades.every((g) => g.pass);
          if (good) ok++; else {
            ko++;
            const bad = r.grades ? r.grades.map((g, k) => (g.pass ? null : `#${k + 1} ${g.label ? g.label + ' ' : ''}attendu ${JSON.stringify(g.exp)} obtenu ${g.err || g.why || JSON.stringify(g.got)}`)).filter(Boolean).slice(0, 3).join('\n') : '';
            results.push(ex.id);
            out.insertAdjacentHTML('beforeend', `<div class="box"><div class="hd"><a href="#/e/${encodeURIComponent(ex.id)}">${esc(ex.id)}</a></div><div class="bd"><pre class="err">${esc((bad + '\n' + (r.stderr || '')).slice(0, 1500))}</pre></div></div>`);
          }
          $('#st-prog').textContent = `${ok + ko + skip}/${todo.length} — ✔ ${ok}  ✘ ${ko}  (ignorés ${skip})`;
        }
      };
      const par = Runner.server ? 4 : 1;
      await Promise.all(Array.from({ length: par }, worker));
      $('#st-prog').textContent += ' — terminé';
      window.__selftest = { ok, ko, skip, failed: results };
    };
  }

  function viewNotFound() { main.innerHTML = '<div class="page"><h1>Introuvable</h1><p><a href="#/">Retour à l\'accueil</a></p></div>'; }

  // ======================================================================
  //  SQL : affichage des résultats, bac à sable, base « Ma progression »
  // ======================================================================
  function rsTable(rs, max) {
    if (!rs) return '<span class="muted">(aucun tableau de résultat)</span>';
    max = max || 50;
    const fmt = (v) => (v === null ? '<span class="null">NULL</span>' : esc(typeof v === 'number' && !Number.isInteger(v) ? Math.round(v * 1e6) / 1e6 : v));
    let h = `<div class="rs-wrap"><table class="rs"><tr>${rs.columns.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>`;
    rs.values.slice(0, max).forEach((r) => { h += `<tr>${r.map((v) => `<td>${fmt(typeof v === 'string' && v.length > 120 ? v.slice(0, 120) + '…' : v)}</td>`).join('')}</tr>`; });
    h += '</table></div>';
    h += `<div class="muted rs-count">${rs.values.length} ligne${rs.values.length > 1 ? 's' : ''}${rs.values.length > max ? ` (${max} affichées)` : ''}</div>`;
    return h;
  }
  function sqlResultHtml(r) {
    if (r.error) return `<pre class="err">Erreur SQL : ${esc(r.error)}</pre>`;
    let h = '';
    (r.results || []).forEach((rs, i) => { if (r.results.length > 1) h += `<div class="muted" style="font-size:12px">Résultat ${i + 1}</div>`; h += rsTable(rs); });
    if (!h) h = `<div class="verdict info">Instruction exécutée${r.changes ? ` : ${r.changes} ligne${r.changes > 1 ? 's' : ''} modifiée${r.changes > 1 ? 's' : ''}` : ''}. Aucun tableau à afficher (seul un SELECT renvoie des lignes).</div>`;
    return h;
  }
  function schemaBox(dbName) {
    const db = SQLDB[dbName];
    if (!db || !db.tables.length) return '';
    return `<div class="box"><div class="hd">🗄️ Base « ${esc(db.titre)} » <button class="small" data-preview="${dbName}">Voir le contenu des tables</button></div><div class="bd">
      <table class="schema">${db.tables.map(([t, cols]) => `<tr><td><code>${esc(t)}</code></td><td>${esc(cols)}</td></tr>`).join('')}</table>
      <div class="preview-out"></div></div></div>`;
  }
  async function previewDb(btn) {
    const name = btn.dataset.preview;
    const out = btn.closest('.box').querySelector('.preview-out');
    out.innerHTML = '<div class="muted">Chargement de SQLite…</div>';
    const db = SQLDB[name];
    const r = await Runner.sql(db.schema, db.tables.map(([t]) => `SELECT * FROM ${t};`).join('\n'));
    if (r.error) { out.innerHTML = `<pre class="err">${esc(r.error)}</pre>`; return; }
    out.innerHTML = r.results.map((rs, i) => `<h4>${esc(db.tables[i][0])}</h4>${rsTable(rs, 100)}`).join('');
  }

  // actions globales : copier un code, exécuter un exemple SQL, aperçu d'une base
  document.addEventListener('click', async (e) => {
    const cp = e.target.closest('.copy-code');
    if (cp) {
      const blk = cp.closest('.code-block');
      const code = blk.dataset.code ? decodeURIComponent(blk.dataset.code) : blk.querySelector('pre').innerText;
      try { await navigator.clipboard.writeText(code); toast('Code copié'); } catch (err) { toast('Copie impossible'); }
      return;
    }
    const run = e.target.closest('.run-sql');
    if (run) {
      const blk = run.closest('.code-block');
      const out = blk.querySelector('.sql-out');
      out.innerHTML = '<div class="muted">Exécution dans SQLite…</div>';
      const db = SQLDB[blk.dataset.db] || SQLDB.boutique;
      const r = await Runner.sql(db.schema, decodeURIComponent(blk.dataset.code));
      out.innerHTML = sqlResultHtml(r);
      return;
    }
    const op = e.target.closest('.open-sql');
    if (op) {
      const blk = op.closest('.code-block');
      P.sql = { db: blk.dataset.db, code: decodeURIComponent(blk.dataset.code) }; save();
      return;
    }
    const pv = e.target.closest('[data-preview]');
    if (pv) previewDb(pv);
  });

  const PROG_SQL = `-- Votre progression est dans une vraie base SQLite (progression.db), gérée par server.py.
-- Cette copie est en lecture seule : expérimentez librement.

SELECT module, COUNT(*) AS commences, SUM(statut >= 2) AS reussis, SUM(echecs) AS echecs
FROM exercices
GROUP BY module
ORDER BY reussis DESC;

-- Autres idées :
-- SELECT * FROM activite ORDER BY jour DESC;
-- SELECT id, echecs FROM exercices WHERE statut = 1 ORDER BY echecs DESC LIMIT 10;
-- SELECT sqlite_version();
`;
  async function viewSqlSandbox() {
    setNav('sql'); renderSidebar();
    const st0 = P.sql || {};
    const dbs = Object.entries(SQLDB).map(([k, d]) => [k, d.titre]);
    if (Store.mode === 'sqlite') dbs.push(['progression', 'Ma progression (progression.db)']);
    let dbName = st0.db && dbs.some(([k]) => k === st0.db) ? st0.db : 'boutique';
    const startCode = st0.code || "-- Bac à sable SQL : la base est recréée à chaque exécution (vous ne pouvez rien casser).\n-- Ctrl+Entrée pour exécuter. Plusieurs requêtes séparées par ; sont possibles.\n\nSELECT prenom, nom, ville\nFROM clients\nWHERE ville = 'Paris'\nORDER BY nom;\n";
    main.innerHTML = `<div class="page wide"><h1>Bac à sable SQL <span class="tag" id="sq-ver">SQLite dans le navigateur</span></h1>
      <p class="muted">Écrivez n'importe quelle requête (SELECT, INSERT, CREATE TABLE…). La base d'exemple est <b>remise à neuf à chaque exécution</b> : expérimentez sans crainte. Choisissez « Base vide » pour créer vos propres tables${Store.mode === 'sqlite' ? ', ou « Ma progression » pour interroger vos propres données' : ''}.</p>
      <div class="row"><label>Base : <select id="sq-db">${dbs.map(([k, t]) => `<option value="${k}" ${k === dbName ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
        <span class="sp"></span><button class="primary" id="sq-run">▶ Exécuter (Ctrl+Entrée)</button></div>
      <div id="sq-schema"></div>
      <div class="sql-editor" id="ed"></div>
      <div id="sq-out" class="sql-results"><span class="muted">Les résultats s'affichent ici.</span></div></div>`;
    let bytes = null;
    const drawSchema = async () => {
      if (dbName === 'progression') {
        $('#sq-schema').innerHTML = `<div class="box"><div class="hd">🗄️ Ma progression — tables <code>exercices</code>, <code>activite</code>, <code>etat</code>, vue <code>v_modules</code></div></div>`;
        const r = await fetch('/api/progress.db', { cache: 'no-store' });
        bytes = await r.arrayBuffer();
      } else $('#sq-schema').innerHTML = schemaBox(dbName);
    };
    drawSchema();
    let t = null;
    const ed = makeEditor($('#ed'), dbName === 'progression' && !st0.code ? PROG_SQL : startCode, 'sql', {
      run: () => go(),
      change: () => { clearTimeout(t); t = setTimeout(() => { P.sql = { db: dbName, code: ed.get() }; save(); }, 500); },
    });
    async function go() {
      $('#sq-out').innerHTML = '<div class="muted">Exécution…</div>';
      const r = dbName === 'progression' ? await Runner.sql('', ed.get(), 10, bytes && bytes.slice(0)) : await Runner.sql(SQLDB[dbName].schema, ed.get());
      $('#sq-out').innerHTML = sqlResultHtml(r) + (r.ms != null ? `<div class="muted" style="font-size:12px">Durée : ${r.ms} ms</div>` : '');
    }
    $('#sq-run').onclick = go;
    $('#sq-db').onchange = async (e) => {
      dbName = e.target.value; P.sql = { db: dbName, code: ed.get() }; save();
      await drawSchema();
      if (dbName === 'progression' && !/exercices|activite/.test(ed.get())) ed.set(PROG_SQL);
    };
    Runner.sql('', 'SELECT sqlite_version()').then((r) => { const v = r.results && r.results[0] && r.results[0].values[0][0]; if (v) $('#sq-ver').textContent = 'SQLite ' + v + ' dans le navigateur'; });
  }

  // ======================================================================
  //  Bibliothèque
  // ======================================================================
  function itemHtml(it, sheet) {
    let h = `<div class="bib-item" data-txt="${esc((it.t + ' ' + (it.quand || '') + ' ' + (it.code || '') + ' ' + (it.note || '')).toLowerCase())}">
      <div class="bib-t">${inline(it.t)}</div>`;
    if (it.quand) h += `<div class="bib-quand">${inline(it.quand)}</div>`;
    if (it.code) h += codeBlock(it.code, it.lang || sheet.lang || 'text');
    if (it.note) h += `<div class="bib-note">${md(it.note)}</div>`;
    return h + '</div>';
  }
  function viewBiblio(id) {
    setNav('biblio'); renderSidebar();
    const sheets = RD.biblio;
    if (!id) {
      main.innerHTML = `<div class="page wide"><h1>📚 Bibliothèque de référence</h1>
        <p>Des fiches à consulter à tout moment, comme un dictionnaire : chaque entrée dit <b>quand l'utiliser</b>, donne la commande et un exemple. Les exemples SQL s'exécutent directement ici.</p>
        <input id="bq" class="big-search" type="search" placeholder="Chercher dans toute la bibliothèque (ex. : jointure, supprimer un conteneur, annuler un commit…)">
        <div id="bres"></div>
        <div class="cards bib-cards" id="bcards">${sheets.map((s) => `<a class="card" href="#/biblio/${s.id}"><h3>${s.icone || '📄'} ${esc(s.titre)}</h3><div class="muted">${esc(s.resume || '')}</div><div class="muted" style="margin-top:6px;font-size:12px">${s.groupes.reduce((a, g) => a + g.items.length, 0)} entrées</div></a>`).join('')}</div></div>`;
      const q = $('#bq');
      q.oninput = () => {
        const v = q.value.trim().toLowerCase();
        if (v.length < 2) { $('#bres').innerHTML = ''; $('#bcards').style.display = ''; return; }
        $('#bcards').style.display = 'none';
        const words = v.split(/\s+/);
        let out = '', n = 0;
        for (const s of sheets) for (const g of s.groupes) for (const it of g.items) {
          const txt = (it.t + ' ' + (it.quand || '') + ' ' + (it.code || '') + ' ' + (it.note || '') + ' ' + g.titre + ' ' + s.titre).toLowerCase();
          if (words.every((w) => txt.includes(w)) && n < 40) { n++; out += `<div class="muted" style="font-size:12px;margin-top:14px">${esc(s.titre)} › ${esc(g.titre)}</div>${itemHtml(it, s)}`; }
        }
        $('#bres').innerHTML = out || '<p class="muted">Aucune entrée. Essayez un autre mot.</p>';
      };
      q.focus();
      return;
    }
    const s = sheets.find((x) => x.id === id);
    if (!s) return viewNotFound();
    const toc = s.groupes.map((g) => `<a href="javascript:void(0)" data-anchor="g-${slug(g.titre)}">${esc(g.titre)}</a>`).join('');
    main.innerHTML = `<div class="page wide"><div class="crumbs"><a href="#/biblio">Bibliothèque</a><span>›</span><span>${esc(s.titre)}</span></div>
      <h1>${s.icone || ''} ${esc(s.titre)}</h1>${s.intro ? `<div class="cours">${md(s.intro)}</div>` : ''}
      <input id="bq" class="big-search" type="search" placeholder="Filtrer cette fiche…">
      <div class="mini-toc"><b>Sections :</b> ${toc}</div>
      ${s.groupes.map((g) => `<section class="bib-group" id="g-${slug(g.titre)}"><h2>${esc(g.titre)}</h2>${g.intro ? `<div class="cours">${md(g.intro)}</div>` : ''}${g.items.map((it) => itemHtml(it, s)).join('')}</section>`).join('')}</div>`;
    main.querySelectorAll('[data-anchor]').forEach((a) => { a.onclick = () => { const t = document.getElementById(a.dataset.anchor); if (t) t.scrollIntoView({ behavior: 'smooth' }); }; });
    $('#bq').oninput = (e) => {
      const v = e.target.value.trim().toLowerCase();
      main.querySelectorAll('.bib-item').forEach((d) => { d.style.display = !v || v.split(/\s+/).every((w) => d.dataset.txt.includes(w)) ? '' : 'none'; });
      main.querySelectorAll('.bib-group').forEach((g) => { g.style.display = [...g.querySelectorAll('.bib-item')].some((d) => d.style.display !== 'none') ? '' : 'none'; });
    };
  }

  // ======================================================================
  //  Par où commencer
  // ======================================================================
  function viewStart() {
    setNav('start'); renderSidebar();
    const first = (id) => (RD.byId[id] ? `#/m/${id}/cours/0` : '#/');
    const step = (n, titre, texte, lien, label) => `<div class="step"><div class="step-n">${n}</div><div><h3>${titre}</h3><p>${texte}</p>${lien ? `<a class="btn primary" href="${lien}">${label}</a>` : ''}</div></div>`;
    main.innerHTML = `<div class="page"><h1>Par où commencer ?</h1>
      <div class="cours">${md(`
Bienvenue ! Cette plateforme vous apprend à **programmer** et à comprendre le monde du développement logiciel, **même si vous n'avez jamais écrit une ligne de code**. L'objectif : qu'à la fin d'un parcours, vous soyez un·e développeur·se **opérationnel·le**, avec une logique solide et les bonnes pratiques.

### Comment ça marche ?
1. **Lisez une leçon** (onglet 📖 Cours d'un module) : on part toujours d'un exemple concret, puis on explique.
2. **Faites les exercices** (onglet ✍️ Exercices) : vous écrivez du code dans l'éditeur, puis vous cliquez sur **▶ Tester**. La plateforme vérifie automatiquement si votre programme fait ce qui est demandé.
3. **Vous bloquez ?** Cliquez sur **Indice**. Après 10 essais ratés, la **solution** se débloque : lisez-la, comprenez-la, puis réécrivez-la vous-même.
4. **Un mot inconnu ?** Consultez le [glossaire](#/biblio/glossaire) dans la Bibliothèque.
5. **Gagnez des XP**, montez de niveau, tenez votre série de jours 🔥 et relevez le défi du jour.

>? Se tromper fait partie de l'apprentissage. Les messages d'erreur ne sont pas des reproches : ce sont des indices. Chaque développeur en voit des dizaines par jour.
`)}</div>
      <h2>Choisissez votre chemin</h2>
      <div class="paths">
        <div class="path"><h3>🌱 Je n'ai jamais programmé</h3><div class="steps">
          ${step(1, 'Débuter de zéro', 'Ce qu\'est un programme, les variables, les conditions, les boucles et les fonctions, expliqués simplement, avec de tout petits exercices.', first('debuter'), 'Commencer la leçon 1')}
          ${step(2, 'Les notions avec Python', 'Le langage le plus lisible : toutes les notions (conditions, boucles, fonctions, listes, dictionnaires, erreurs, objets…), puis des centaines de problèmes classés du plus facile au plus difficile.', first('py-logic'), 'Ouvrir Python')}
          ${step(3, 'Les données avec SQL', 'Interroger une vraie base de données directement dans votre navigateur.', first('sql'), 'Ouvrir SQL')}
          ${step(4, 'Comment marche le Web', 'Navigateur, serveur, HTTP, HTML/CSS : comprendre ce qui se passe quand on ouvre un site.', first('web-concepts'), 'Ouvrir')}
        </div></div>
        <div class="path"><h3>🚀 Je connais les bases</h3><div class="steps">
          ${step(1, 'Choisir une spécialité', 'Backend (Python, Java, C#, Go), Frontend (JS, TS, React, Angular), Mobile (Flutter, Kotlin), Systèmes (C, C++, Rust), Cybersécurité ou IA.', '#/', 'Voir les parcours')}
          ${step(2, 'Consolider les fondamentaux', 'Structures de données et complexité : ce que demandent les entretiens techniques.', first('ds'), 'Structures de données')}
          ${step(3, 'Relier les technologies', 'Comment un front, une API, une base, un conteneur et un pipeline s\'assemblent en une vraie application.', '#/t/liens', 'Ouvrir le parcours')}
          ${step(4, 'Passer en production', 'Docker, Linux, Git, CI/CD, Kubernetes : un terminal simulé pour pratiquer sans rien installer.', '#/t/devops', 'DevOps')}
        </div></div>
      </div></div>`;
  }

  // ======================================================================
  //  Recherche
  // ======================================================================
  function bindSearch() {
    const inp = $('#search'), box = $('#search-results');
    const all = Object.values(RD.ex);
    inp.oninput = () => {
      const q = inp.value.trim().toLowerCase();
      if (q.length < 2) { box.style.display = 'none'; return; }
      const words = q.split(/\s+/);
      const ok = (s) => words.every((w) => s.toLowerCase().includes(w));
      let html = '';
      html += RD.notions.filter((n) => ok(n.titre + ' ' + (n.resume || ''))).slice(0, 4).map((n) => `<a href="#/comparer/${n.id}">🔀 ${esc(n.titre)} <span class="muted" style="font-size:12px">— notion, tous langages</span></a>`).join('');
      const les = [];
      RD.modules.forEach((m) => { if (m.notions) return; RD.lessonsOf(m.id).forEach((l, k) => { if (ok(l.t + ' ' + m.title) || (q.length > 3 && ok(l.md))) les.push({ m, l, k }); }); });
      html += les.slice(0, 8).map(({ m, l, k }) => `<a href="#/m/${m.id}/cours/${k}">📖 ${esc(l.t)} <span class="muted" style="font-size:12px">— ${esc(m.title)}</span></a>`).join('');
      const bib = [];
      RD.biblio.forEach((s) => s.groupes.forEach((g) => g.items.forEach((it) => { if (ok(it.t + ' ' + (it.quand || '') + ' ' + s.titre)) bib.push({ s, it }); })));
      html += bib.slice(0, 8).map(({ s, it }) => `<a href="#/biblio/${s.id}">📚 ${inline(it.t)} <span class="muted" style="font-size:12px">— ${esc(s.titre)}</span></a>`).join('');
      const hits = all.filter((e) => ok(e.title + ' ' + RD.byId[e.module].title)).slice(0, 20);
      html += hits.map((e) => `<a href="#/e/${encodeURIComponent(e.id)}">${solved(e.id) ? '✓ ' : '✍️ '}${esc(e.title)} <span class="muted" style="font-size:12px">— ${esc(RD.byId[e.module].title)}</span></a>`).join('');
      box.innerHTML = html || '<div class="pad muted">Aucun résultat</div>';
      box.style.display = 'block';
    };
    box.onclick = () => { box.style.display = 'none'; inp.value = ''; };
    document.addEventListener('click', (e) => { if (!e.target.closest('.search')) box.style.display = 'none'; });
  }

  // ======================================================================
  //  Routeur
  // ======================================================================
  function route() {
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, ''));
    const parts = h.split('/');
    main.scrollTop = 0;
    if (!h) return viewDashboard();
    switch (parts[0]) {
      case 't': return viewTrack(parts[1]);
      case 'm': return viewModule(parts[1], parts[2], parts[3]);
      case 'biblio': return viewBiblio(parts[1]);
      case 'sql': return viewSqlSandbox();
      case 'commencer': return viewStart();
      case 'e': return viewExercise(parts.slice(1).join('/'));
      case 'revision': return viewRevision();
      case 'sandbox': return viewSandbox();
      case 'comparer': return viewCompare(parts[1]);
      case 'outils': return viewTools();
      case 'profil': return viewProfile();
      case 'aide': return viewAide();
      case 'selftest': return viewSelftest();
    }
    viewNotFound();
  }

  // Ordre pédagogique des modules dans chaque parcours (les modules non listés gardent leur ordre de chargement, à la fin).
  const ORDRE = [
    'py-logic', 'py-lang', 'java-logic', 'java-lang', 'csharp-logic', 'csharp-lang', 'go-logic', 'go-lang', 'backend-concepts',
    'js-logic', 'js-lang', 'ts-logic', 'ts', 'react', 'angular', 'web-concepts',
    'dart-logic', 'dart-lang', 'flutter', 'kotlin-logic', 'kotlin-lang',
    'archi', 'c-logic', 'c-lang', 'memoire-c', 'cpp-logic', 'cpp-lang', 'rust-logic', 'rust-lang', 'os', 'embarque',
    'linux', 'bash', 'git', 'docker-cli', 'dockerfile', 'compose', 'docker-sql', 'cicd', 'k8s', 'cloud',
    'cyber-bases', 'cyber-web', 'cyber-crypto', 'cyber-defense', 'cyber-reseau', 'cyber-pentest',
    'ia-maths', 'ia-ml', 'ia-dl', 'ia-llm', 'ia-outils',
    'carte', 'communication', 'bout-en-bout', 'piles', 'avenir',
  ];
  const rang = (m) => { const i = ORDRE.indexOf(m.id); return i < 0 ? 999 : i; };
  RD.modules = RD.modules.map((m, i) => ({ m, i })).sort((a, b) => rang(a.m) - rang(b.m) || a.i - b.i).map((x) => x.m);
  RD.applyExplain();

  window.addEventListener('hashchange', route);
  applyTheme();
  Runner.init().then(() => Store.init()).then(() => {
    applyTheme(); renderEngines(); bindSearch();
    Game.checkBadges(true); save();
    renderPlayer(); route();
  });
  window.RDApp = { get P() { return P; }, md, route, Game, Store };
})();
