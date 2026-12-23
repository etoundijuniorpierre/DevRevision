/* RévisionDev — interface : navigation, éditeur, exécution, progression (SQLite), jeu (XP, niveaux, séries, badges). */
(function () {
  const UNLOCK = 10; // échecs nécessaires pour débloquer la solution
  const $ = (s, r) => (r || document).querySelector(s);
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const main = $('#main');
  const LVL = ['', 'facile', 'moyen', 'difficile'];
  const isCode = (e) => ['fn', 'checks', 'sql', 'io', 'web'].includes(e.kind);
  const isSim = (e) => ['cmd', 'file', 'inject'].includes(e.kind);

  // ======================================================================
  //  Progression : cache dans le navigateur + base SQLite (progression.db) via server.py
  // ======================================================================
  const KEY = 'revisiondev.v1';
  const KV_KEYS = ['last', 'sandbox', 'lu', 'sql', 'jeu'];
  const MAPS = ['srs', 'notes', 'fav'];        // tables « clé → valeur » synchronisées ligne par ligne
  const PEND = 'revisiondev.attente';         // modifications pas encore arrivées dans SQLite (serveur arrêté)
  const blank = () => ({ ex: {}, last: null, sandbox: {}, lu: {}, sql: null, jeu: {}, days: {}, srs: {}, notes: {}, fav: {} });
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
    mode: 'local', dirty: new Set(), maps: { srs: new Set(), notes: new Set(), fav: new Set() }, hist: [], sent: {}, timer: null, info: null, failed: false,
    async init() {
      if (!Runner.server) return;
      try {
        const r = await fetch('/api/progress', { cache: 'no-store' });
        const srv = await r.json();
        this.info = srv;
        const mine = P;
        let wait = null;
        try { wait = JSON.parse(localStorage.getItem(PEND) || 'null'); } catch (e) { /* ignore */ }
        const hasSrv = Object.keys(srv.ex || {}).length || Object.keys(srv.kv || {}).length;
        if (hasSrv) {
          P = normalize(Object.assign(blank(), srv.kv || {}, { ex: srv.ex || {}, days: srv.days || {}, srs: srv.srs || {}, notes: srv.notes || {}, fav: srv.fav || {} }));
          this.markSent();
          if (wait) {                              // travail fait pendant que le serveur était arrêté : il complète la base
            (wait.ex || []).forEach((id) => { if (mine.ex[id]) { P.ex[id] = mine.ex[id]; this.dirty.add(id); } });
            MAPS.forEach((k) => (wait[k] || []).forEach((id) => { if (mine[k][id] != null) { P[k][id] = mine[k][id]; this.maps[k].add(id); } }));
            (wait.kv || []).forEach((k) => { if (mine[k] != null) P[k] = mine[k]; });
            (wait.days || []).forEach((d) => { const a = mine.days[d], b = P.days[d]; if (a && (!b || a.xp >= b.xp)) P.days[d] = a; });
            this.hist = wait.hist || [];
            normalize(P);
          }
        } else {                                   // base neuve : la progression du navigateur part dans SQLite
          Object.keys(P.ex).forEach((id) => this.dirty.add(id));
          MAPS.forEach((k) => Object.keys(P[k]).forEach((id) => this.maps[k].add(id)));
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
    mark(map, id) { this.maps[map].add(id); },
    log(id, ok) { this.hist.push([id, ok ? 1 : 0, Date.now()]); },
    local() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { /* quota : la base SQLite reste la référence */ } },
    payload() {
      const body = { ex: {}, kv: {}, days: {}, srs: {}, notes: {}, fav: {}, hist: this.hist };
      this.dirty.forEach((id) => { if (P.ex[id]) body.ex[id] = P.ex[id]; });
      MAPS.forEach((k) => this.maps[k].forEach((id) => { body[k][id] = P[k][id]; }));
      KV_KEYS.forEach((k) => { const j = JSON.stringify(P[k]); if (j !== this.sent[k]) { body.kv[k] = P[k]; this.sent[k] = j; } });
      Object.keys(P.days).forEach((d) => { const j = JSON.stringify(P.days[d]); if (j !== this.sent['d:' + d]) { body.days[d] = P.days[d]; this.sent['d:' + d] = j; } });
      this.dirty.clear(); MAPS.forEach((k) => this.maps[k].clear()); this.hist = [];
      return body;
    },
    /** L'envoi a échoué : tout ce qu'il contenait redevient « à envoyer », et survit à la fermeture de la page. */
    undo(body) {
      Object.keys(body.ex).forEach((id) => this.dirty.add(id));
      MAPS.forEach((k) => Object.keys(body[k]).forEach((id) => this.maps[k].add(id)));
      Object.keys(body.kv).forEach((k) => { delete this.sent[k]; });
      Object.keys(body.days).forEach((d) => { delete this.sent['d:' + d]; });
      this.hist = body.hist.concat(this.hist);
      const wait = { ex: [...this.dirty], kv: Object.keys(body.kv), days: Object.keys(body.days), hist: this.hist };
      MAPS.forEach((k) => { wait[k] = [...this.maps[k]]; });
      try { localStorage.setItem(PEND, JSON.stringify(wait)); } catch (e) { /* ignore */ }
    },
    async flush(extra) {
      if (this.mode !== 'sqlite') return;
      clearTimeout(this.timer); this.timer = null;
      const body = Object.assign(this.payload(), extra || {});
      if (!extra && !body.hist.length && ['ex', 'kv', 'days', ...MAPS].every((k) => !Object.keys(body[k]).length)) return;
      const txt = JSON.stringify(body);
      try {
        // keepalive laisse l'envoi se terminer si l'onglet se ferme, mais le navigateur le limite à 64 Ko
        const r = await fetch('/api/progress', { method: 'POST', keepalive: txt.length < 60000, headers: { 'Content-Type': 'application/json', 'X-RD': '1' }, body: txt });
        if (!r.ok) throw new Error('HTTP ' + r.status);
        localStorage.removeItem(PEND);
        if (this.failed) { this.failed = false; toast('Serveur retrouvé : progression enregistrée dans SQLite.'); }
      } catch (e) {
        this.undo(body);
        if (!this.failed) toast('Le serveur ne répond plus. Votre travail est gardé dans le navigateur et sera enregistré au retour du serveur.', 5000);
        this.failed = true;
        this.timer = setTimeout(() => this.flush(), 8000);
      }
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
        MAPS.forEach((k) => Object.keys(P[k]).forEach((id) => this.maps[k].add(id)));
        this.sent = {}; this.hist = [];
        await this.flush({ reset: true });
      }
    },
  };
  window.addEventListener('pagehide', () => { if (Store.timer) Store.flush(); });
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
    $('#player').innerHTML = `<a href="#/profil" title="Niveau ${L.n}, ${esc(L.title)} · ${xp} XP · objectif du jour ${dd.xp}/${goal} XP"><span class="pl-goal">${ring(pct, 30, 3, L.n)}</span><span class="pl-streak ${s ? 'on' : ''}">${ic('flame', 16)}${s}</span></a>`;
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
    json: { name: 'javascript', json: true }, html: 'htmlmixed', css: 'text/css', xml: 'xml', dockerfile: 'dockerfile', c: 'text/x-csrc', cpp: 'text/x-c++src', 'c++': 'text/x-c++src',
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
      return `<div class="code-block runnable" data-db="${db}" data-code="${esc(encodeURIComponent(code))}">${pre}<div class="code-actions">${copy}<button class="small run-sql">Exécuter sur la base « ${esc((window.SQLDB && SQLDB[db] && SQLDB[db].titre) || db)} »</button><a class="small btn open-sql" href="#/sql">Ouvrir dans le bac à sable SQL</a></div><div class="sql-out"></div></div>`;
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
        const meta = { '+': ['retenir', 'À retenir'], '!': ['piege', 'Piège fréquent'], '?': ['comprendre', 'Pour bien comprendre'], '>': ['avous', 'À vous'], '*': ['pratique', 'Bonne pratique'] }[kind];
        html.push(`<div class="callout ${meta[0]}"><div class="callout-t">${meta[1]}</div>${md(buf.join('\n'))}</div>`);
        continue;
      }
      if (/^\|/.test(l)) {
        const rows = [];
        while (i < lines.length && /^\|/.test(lines[i])) rows.push(lines[i++]);
        const cells = (r) => r.replace(/`[^`]*`/g, (c) => c.replace(/\\?\|/g, '\u0001')).replace(/\\\|/g, '\u0001').replace(/^\||\|$/g, '').split('|').map((c) => c.trim().replace(/\u0001/g, '|'));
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
  //  Icônes (tracés simples, embarqués : aucune police ni image à télécharger)
  // ======================================================================
  const IC = {
    home: '<path d="M4 11l8-7 8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>',
    route: '<circle cx="6" cy="19" r="2"/><circle cx="18" cy="5" r="2"/><path d="M8 19h7a3 3 0 0 0 0-6H9a3 3 0 0 1 0-6h7"/>',
    grid: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
    target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6"/>',
    repeat: '<path d="M4 9a6 6 0 0 1 6-5h7m0 0l-3-2.500M17 4l-3 2.500M20 15a6 6 0 0 1-6 5H7m0 0l3 2.500M7 20l3-2.500"/>',
    code: '<path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.500 4.500l-3 15"/>',
    data: '<ellipse cx="12" cy="5.500" rx="7.500" ry="2.500"/><path d="M4.500 5.500v13c0 1.400 3.400 2.500 7.500 2.500s7.500-1.100 7.500-2.500v-13M4.500 12c0 1.400 3.400 2.500 7.500 2.500s7.500-1.100 7.500-2.500"/>',
    book: '<path d="M5 4.500h9a3 3 0 0 1 3 3V20a2.500 2.500 0 0 0-2.500-2H5zM17 7h2v13h-2"/>',
    compare: '<path d="M12 3v18M5 7l-2.500 6h5zM19 7l-2.500 6h5zM5 7h14"/>',
    tool: '<path d="M14.500 6.500a4 4 0 0 1 5-1l-2.500 2.500 1 2 2 .5 1.300-1.700a4 4 0 0 1-5.300 4.200L8 21l-3-3 8-8a4 4 0 0 1 1.500-3.500z"/>',
    help: '<circle cx="12" cy="12" r="8.500"/><path d="M9.700 9.500a2.400 2.400 0 1 1 3.300 2.300c-.7.300-1 .8-1 1.700M12 16.500v.1"/>',
    user: '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c.8-3.700 3.800-5.500 7.500-5.500s6.700 1.800 7.500 5.500"/>',
    search: '<circle cx="11" cy="11" r="6.500"/><path d="M16 16l4.500 4.500"/>',
    menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.600 5.600L7 7M17 17l1.400 1.400M18.400 5.600L17 7M7 17l-1.400 1.400"/>',
    moon: '<path d="M20 14.500A8 8 0 0 1 9.500 4a8 8 0 1 0 10.500 10.500z"/>',
    star: '<path d="M12 4l2.500 5.200 5.700.8-4.100 4 1 5.700L12 17l-5.100 2.700 1-5.700-4.100-4 5.700-.8z"/>',
    note: '<path d="M5 4h14v11l-5 5H5zM14 20v-5h5M8.500 8.500h7M8.500 12h5"/>',
    play: '<path d="M8 5l11 7-11 7z"/>', check: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>', flame: '<path d="M12 3c.5 3 4.500 5 4.500 9.500a4.500 4.500 0 0 1-9 0c0-1.800 1-3 1.800-4 .4 1.200 1 1.800 1.700 2C11 8.500 10.500 5.500 12 3z"/>',
    sprout: '<path d="M12 21v-9M12 12c0-4 2.500-6 7-6 0 4-2.500 6-7 6zM12 14.500c0-3-2-5-6.500-5 0 3.500 2.500 5 6.500 5z"/>',
    server: '<rect x="4" y="4" width="16" height="6.500" rx="1.500"/><rect x="4" y="13.500" width="16" height="6.500" rx="1.500"/><path d="M7.500 7.200v.1M7.500 16.700v.1M11 7.200h5.500M11 16.700h5.500"/>',
    layout: '<rect x="3.500" y="4.500" width="17" height="15" rx="2"/><path d="M3.500 9h17M9 9v10.500"/>',
    phone: '<rect x="7" y="3" width="10" height="18" rx="2.200"/><path d="M11 18h2"/>',
    chip: '<rect x="7" y="7" width="10" height="10" rx="1.500"/><path d="M10 3.500V7M14 3.500V7M10 17v3.500M14 17v3.500M3.500 10H7M3.500 14H7M17 10h3.500M17 14h3.500"/>',
    tree: '<circle cx="12" cy="5" r="2.200"/><circle cx="6" cy="18" r="2.200"/><circle cx="18" cy="18" r="2.200"/><path d="M11 7l-4 9M13 7l4 9"/>',
    globe: '<circle cx="12" cy="12" r="8.500"/><path d="M3.500 12h17M12 3.500c3 3 3 14 0 17M12 3.500c-3 3-3 14 0 17"/>',
    box: '<path d="M12 3.500l8 4.200v8.600l-8 4.200-8-4.200V7.700zM4 7.700l8 4.300 8-4.300M12 12v8.500"/>',
    shield: '<path d="M12 3.500l7 2.500v5.500c0 4.500-3 7.500-7 9-4-1.500-7-4.500-7-9V6z"/><path d="M9 12l2.200 2.200L15 10"/>',
    brain: '<circle cx="5" cy="7" r="1.800"/><circle cx="5" cy="17" r="1.800"/><circle cx="12" cy="5" r="1.800"/><circle cx="12" cy="12" r="1.800"/><circle cx="12" cy="19" r="1.800"/><circle cx="19" cy="12" r="1.800"/><path d="M6.700 7.600l3.700 3.500M6.700 16.400l3.700-3.500M6.700 6.500l3.600-1M6.700 17.500l3.600 1M13.700 5.700l4 4.800M13.800 12h3.400M13.700 18.300l4-4.800"/>',
    link: '<path d="M10 14a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.700-5.700L12 7.200M14 10a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.700 5.700l1.300-1.400"/>',
  };
  const ic = (n, s) => `<svg class="ic" width="${s || 18}" height="${s || 18}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;
  const TRACK_IC = { debut: 'sprout', backend: 'server', data: 'data', frontend: 'layout', mobile: 'phone', systemes: 'chip', fonda: 'tree', infra: 'globe', devops: 'box', cyber: 'shield', ia: 'brain', liens: 'link' };
  const trackIc = (id, s) => `<span class="tk-ic" style="--c:${trackOf(id).color}">${ic(TRACK_IC[id] || 'grid', s || 18)}</span>`;
  const sig = (t, big) => `<span class="sig${big ? ' big' : ''}" style="--c:${t.couleur}" aria-hidden="true">${esc(t.sigle)}</span>`;
  const techChip = (t) => `<a class="tchip" href="#/tech/${t.id}">${sig(t)}${esc(t.nom)}</a>`;
  const plural = (n, w) => `${n.toLocaleString('fr-FR')} ${w}${n > 1 ? 's' : ''}`;

  // ======================================================================
  //  Navigation
  // ======================================================================
  function counts(list) {
    const done = list.filter((e) => solved(e.id)).length;
    return { done, total: list.length, pct: list.length ? Math.round((100 * done) / list.length) : 0 };
  }
  const trackOf = (id) => RD.tracks.find((t) => t.id === id) || { title: id, icon: '', color: '#888' };
  const barre = (pct, cls) => `<div class="bar ${cls || ''}" role="progressbar" aria-valuenow="${pct}" aria-valuemin="0" aria-valuemax="100"><i style="width:${pct}%"></i></div>`;

  /** Prochaine chose utile dans un module : une leçon non lue, ou le premier exercice non réussi. */
  function nextIn(m) {
    const ls = RD.lessonsOf(m.id), lu = P.lu[m.id] || {};
    const k = ls.findIndex((l) => !lu[l.t]);
    const e = m.exercises.find((x) => !solved(x.id));
    const c = counts(m.exercises);
    const fracLu = ls.length ? (k < 0 ? 1 : ls.filter((l) => lu[l.t]).length / ls.length) : 1;
    if (k >= 0 && (!e || fracLu <= c.pct / 100 + 0.15)) return { href: `#/m/${m.id}/cours/${k}`, label: ls[k].t, type: 'Leçon' };
    if (e) return { href: `#/e/${encodeURIComponent(e.id)}`, label: e.title, type: 'Exercice' };
    return null;
  }
  // Une étape de métier est validée avec 70 % des exercices du module, 60 au maximum : les modules de logique en comptent près de 200.
  const seuil = (m) => Math.min(60, Math.ceil(m.exercises.length * 0.7));
  const valide = (m) => counts(m.exercises).done >= seuil(m);
  function etapes(job) {
    const mods = job.etapes.map((id) => RD.byId[id]).filter(Boolean);
    const cur = mods.findIndex((m) => !valide(m));
    return { mods, cur, done: mods.filter(valide).length };
  }

  let NAV = 'dash';
  const MENU = [
    ['Apprendre', [['dash', '#/', 'home', 'Accueil'], ['parcours', '#/parcours', 'route', 'Parcours'], ['technos', '#/technos', 'grid', 'Technologies'], ['metiers', '#/metiers', 'target', 'Métiers']]],
    ['Pratiquer', [['revision', '#/revision', 'repeat', 'Révision'], ['sandbox', '#/sandbox', 'code', 'Bac à sable'], ['sql', '#/sql', 'data', 'Atelier SQL']]],
    ['Consulter', [['biblio', '#/biblio', 'book', 'Bibliothèque'], ['comparer', '#/comparer', 'compare', 'Comparer les langages']]],
  ];
  function renderSidebar(activeMod, activeTrack) {
    const box = $('#sidebar');
    const top = box.scrollTop;
    const act = activeTrack || (activeMod && RD.byId[activeMod] ? RD.byId[activeMod].track : null);
    const due = Rev.due().length;
    let h = `<a class="brand" href="#/"><span class="logo">rd</span>RévisionDev</a>`;
    MENU.forEach(([titre, items]) => {
      h += `<div class="sb-g"><div class="sb-t">${titre}</div>` + items.map(([k, href, i, lab]) => `<a class="sb-l ${NAV === k ? 'active' : ''}" href="${href}" ${NAV === k ? 'aria-current="page"' : ''}>${ic(i)}<span>${lab}</span>${k === 'revision' && due ? `<b class="sb-n" title="${due} à revoir aujourd'hui">${due}</b>` : ''}</a>`).join('') + '</div>';
    });
    if (act) {
      const t = trackOf(act);
      h += `<div class="sb-g sb-ctx"><a class="sb-t" href="#/t/${t.id}">${trackIc(t.id, 15)} ${esc(t.title.split(' — ')[0])}</a>`;
      RD.modules.filter((m) => m.track === act).forEach((m) => {
        const c = counts(m.exercises);
        h += `<a class="mod-link ${m.id === activeMod ? 'active' : ''}" href="#/m/${m.id}"><span>${esc(m.title)}</span><span class="cnt">${c.done}/${c.total}</span></a>`;
      });
      h += '</div>';
    }
    h += `<div class="sb-g sb-end">${[['outils', '#/outils', 'tool', 'Outils et hors ligne'], ['profil', '#/profil', 'user', 'Profil et données'], ['aide', '#/aide', 'help', 'Aide']].map(([k, href, i, lab]) => `<a class="sb-l ${NAV === k ? 'active' : ''}" href="${href}">${ic(i)}<span>${lab}</span></a>`).join('')}</div>`;
    box.innerHTML = h;
    box.scrollTop = top;
  }
  /** Premier paragraphe d'un texte, coupé à la fin d'une phrase ou d'un mot. */
  function court(txt, max) {
    const t = String(txt).split('\n')[0].trim();
    if (t.length <= max) return t;
    const c = t.slice(0, max), p = c.lastIndexOf('. ');
    return p > max * 0.4 ? c.slice(0, p + 1) : c.slice(0, c.lastIndexOf(' ')) + '…';
  }

  function setNav(name) { NAV = name; document.body.classList.remove('menu-open'); }
  function renderEngines() {
    const s = Runner.server;
    const all = ['python', 'java', 'kotlin', 'csharp', 'go', 'rust', 'c', 'cpp', 'dart', 'bash'];
    const miss = all.filter((l) => !Runner.engine(l));
    const el = $('#engines');
    if (!s) el.innerHTML = '<a class="chip warn" href="#/outils" title="Lancez Lancer.bat pour exécuter tous les langages et enregistrer dans SQLite">Serveur arrêté</a>';
    else if (miss.length) el.innerHTML = `<a class="chip" href="#/outils" title="Manquants : ${miss.map((l) => Harness.LANGS[l].label).join(', ')}">${miss.length} outil${miss.length > 1 ? 's' : ''} à installer</a>`;
    else el.innerHTML = '';
  }
  function applyTheme() {
    const dark = P.jeu.theme === 'sombre' || (P.jeu.theme === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    const b = $('#btn-theme');
    if (b) { b.innerHTML = ic(dark ? 'sun' : 'moon'); b.title = dark ? 'Passer en clair' : 'Passer en sombre'; b.setAttribute('aria-label', b.title); }
  }
  function bindShell() {
    $('#btn-menu').innerHTML = ic('menu', 20);
    $('#btn-menu').onclick = () => {
      if (innerWidth <= 960) document.body.classList.toggle('menu-open');
      else { P.jeu.rail = !P.jeu.rail; document.body.classList.toggle('no-side', P.jeu.rail); save(); }
    };
    document.body.classList.toggle('no-side', !!P.jeu.rail);
    $('#scrim').onclick = () => document.body.classList.remove('menu-open');
    $('#btn-theme').onclick = () => { P.jeu.theme = document.documentElement.dataset.theme === 'dark' ? 'clair' : 'sombre'; save(); applyTheme(); };
    $('#btn-search').onclick = () => Palette.open();
    $('#btn-search .ph').insertAdjacentHTML('beforebegin', ic('search', 16));
    document.addEventListener('keydown', (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || (e.target.closest && e.target.closest('.CodeMirror'));
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); Palette.open(); return; }
      if (e.key === '/' && !typing) { e.preventDefault(); Palette.open(); return; }
      if (e.altKey && (e.key === 'n' || e.key === 'p')) {
        const a = document.querySelector(e.key === 'n' ? '[data-next]' : '[data-prev]');
        if (a) { e.preventDefault(); location.hash = a.getAttribute('href'); }
      }
    });
  }

  // ======================================================================
  //  Répétition espacée (boîtes de Leitner) : on revoit juste avant d'oublier
  // ======================================================================
  const Rev = {
    JOURS: [0, 1, 3, 7, 16, 35, 90],
    id: null,             // exercice ouvert en mode révision (réponse masquée, code de départ vide)
    plus(n) { const d = new Date(); d.setDate(d.getDate() + n); return today(d); },
    put(id, b) { P.srs[id] = { b, d: this.plus(this.JOURS[b]) }; Store.mark('srs', id); },
    onSolve(id) { if (!P.srs[id]) this.put(id, 1); },
    result(id, ok) { const cur = (P.srs[id] || { b: 0 }).b; this.put(id, ok ? Math.min(6, cur + 1) : 1); },
    due() { const t = today(); return Object.keys(P.srs).filter((id) => RD.ex[id] && P.srs[id].d <= t).sort((a, b) => (P.srs[a].d < P.srs[b].d ? -1 : 1)); },
  };

  // Notes personnelles et favoris, pour un exercice ou une leçon
  function noteBox(key) {
    const v = P.notes[key] || '';
    return `<details class="notes" ${v ? 'open' : ''}><summary>${ic('note', 16)} Mes notes${v ? '' : ' <span class="muted">(vide)</span>'}</summary><textarea data-note="${esc(key)}" rows="4" placeholder="Ce que je veux retenir, une astuce, une erreur à ne plus faire…">${esc(v)}</textarea></details>`;
  }
  const favBtn = (key) => `<button class="fav ${P.fav[key] ? 'on' : ''}" data-fav="${esc(key)}" title="${P.fav[key] ? 'Retirer des favoris' : 'Ajouter aux favoris'}" aria-label="Favori" aria-pressed="${!!P.fav[key]}">${ic('star', 17)}</button>`;
  document.addEventListener('input', (e) => {
    const k = e.target.dataset && e.target.dataset.note;
    if (!k) return;
    P.notes[k] = e.target.value; Store.mark('notes', k); save();
  });
  document.addEventListener('click', (e) => {
    const f = e.target.closest && e.target.closest('[data-fav]');
    if (!f) return;
    e.preventDefault();
    const k = f.dataset.fav;
    P.fav[k] = P.fav[k] ? 0 : 1; Store.mark('fav', k); save();
    f.classList.toggle('on', !!P.fav[k]); f.setAttribute('aria-pressed', !!P.fav[k]);
    toast(P.fav[k] ? 'Ajouté aux favoris (page Révision)' : 'Retiré des favoris');
  });

  // ======================================================================
  //  Installation automatique : ouvrir une technologie prépare la machine
  // ======================================================================
  const Setup = {
    timer: null, asked: new Set(),
    keysFor(lang) { const t = RD.techs.find((x) => x.bac === lang && x.famille === 'langage') || RD.techs.find((x) => x.bac === lang); return t ? t.outils : (lang === 'bash' ? ['bash'] : []); },
    /** Bandeau affiché quand un outil manque. Lance l'installation toute seule si le réglage est actif. */
    banner(lang, keys) {
      if (!Runner.server || (lang && Runner.engine(lang))) return '';
      const list = (keys || this.keysFor(lang)).filter(Boolean);
      if (!list.length) return '';
      if (P.jeu.auto !== false && !this.asked.has(list.join())) { this.asked.add(list.join()); this.start(list); }
      return `<div class="setup" id="setup" data-keys="${list.join(',')}"><span class="spin"></span> Vérification des outils nécessaires…</div>`;
    },
    /** Exercice qui demande un outil en plus du langage (NumPy, pandas…) : le bandeau n'apparaît que s'il manque. */
    async extra(keys) {
      if (!keys || !Runner.server || $('#setup')) return;
      let tools;
      try { tools = await (await fetch('/api/tools', { cache: 'no-store' })).json(); } catch (e) { return; }
      const list = keys.filter((k) => tools[k] && !tools[k].ok), host = $('.ex-left');
      if (!list.length || !host || $('#setup')) return;
      host.insertAdjacentHTML('afterbegin', this.banner(null, list));
      this.poll();
    },
    async start(keys) {
      const r = await Runner.api('/api/prepare', { tools: keys });
      if (r.error) toast(esc(r.error), 6000);
      this.poll();
    },
    async poll() {
      clearTimeout(this.timer);
      const el = $('#setup');
      if (!el) return;
      let tools;
      try { tools = await (await fetch('/api/tools', { cache: 'no-store' })).json(); } catch (e) { return; }
      if (!document.body.contains(el)) return;
      const keys = el.dataset.keys.split(',');
      const st0 = keys.map((k) => tools[k]).filter(Boolean);
      const run = Object.values(tools).find((t) => t.state === 'running');
      if (st0.every((t) => t.ok)) {
        await Runner.init(); renderEngines(); toast('Tout est installé : vous pouvez coder.', 3500, 'win');
        return route();
      }
      if (run || st0.some((t) => t.state === 'queued')) {
        const cur = run || st0[0];
        el.innerHTML = `<div><span class="spin"></span> <b>Installation automatique : ${esc(cur.label)}</b> <span class="muted">(${esc(cur.size || '')})</span></div><div class="muted setup-log">${esc((cur.log || []).slice(-1)[0] || 'en file d\'attente…')}</div><div class="muted">Vous pouvez lire le cours pendant ce temps. Si Windows demande une autorisation, acceptez-la.</div>`;
        this.timer = setTimeout(() => this.poll(), 2000);
        return;
      }
      const err = st0.find((t) => t.state === 'error');
      el.innerHTML = `<b>${err ? 'Installation impossible' : 'Outil manquant'} : ${esc(st0.filter((t) => !t.ok).map((t) => t.label).join(', '))}</b>
        ${err ? `<div class="muted setup-log">${esc((err.log || []).slice(-1)[0] || '')}</div>` : ''}<div class="row"><button class="primary small" data-setup>${err ? 'Réessayer' : 'Installer maintenant'}</button><a href="#/outils">Voir la page Outils</a></div>`;
      el.querySelector('[data-setup]').onclick = async () => { for (const k of keys) if (!tools[k].ok) await Runner.api('/api/install', { tool: k }); this.poll(); };
    },
  };

  // ======================================================================
  //  Accueil : la prochaine chose à faire d'abord, le reste ensuite
  // ======================================================================
  function exLink(e, extra) {
    const m = RD.byId[e.module];
    return `<a class="mini-ex ${solved(e.id) ? 'done' : ''}" href="#/e/${encodeURIComponent(e.id)}"><span class="mx-st">${solved(e.id) ? ic('check', 16) : trackIc(m.track, 15)}</span><span class="mx-t">${esc(e.title)}<span class="muted"> · ${esc(m.title)}</span></span><span class="lvl l${e.lvl}">${LVL[e.lvl]}</span>${extra || ''}</a>`;
  }
  function viewDashboard() {
    setNav('dash'); renderSidebar();
    const all = Object.values(RD.ex);
    const c = counts(all);
    const xp = Game.total(), L = Game.level(xp), streak = Game.streak();
    const dd = P.days[today()] || { xp: 0, r: 0 };
    const goal = P.jeu.goal || 50;
    const lastEx = P.last && RD.ex[P.last];
    const lastMod = lastEx && RD.byId[lastEx.module];
    const job = RD.metiers.find((j) => j.id === P.jeu.metier);
    const E = job && etapes(job);
    const jobMod = E && E.mods[E.cur];
    const due = Rev.due();
    const mod = lastMod || jobMod || RD.byId.debuter;
    const nx = nextIn(mod);
    const cm = counts(mod.exercises);
    const defi = Game.defi().map((id) => RD.ex[id]).filter(Boolean);
    const defiDone = defi.filter((e) => solved(e.id)).length;
    const badges = P.jeu.badges.map((id) => Game.BADGES.find((b) => b[0] === id)).filter(Boolean);
    let h = `<div class="page dash">
      <section class="now">
        <div class="now-main"><div class="now-k">${c.done || Game.lessonsRead() ? 'Reprendre' : 'Commencer'}</div>
          <h1>${esc(mod.title)}</h1>
          <div class="row now-p">${barre(cm.pct)}<span class="muted">${cm.done}/${cm.total} exercices</span></div>
          ${nx ? `<p class="now-n">Ensuite : <span class="muted">${nx.type.toLowerCase()}</span> <b>${esc(nx.label)}</b></p>` : '<p class="now-n">Module terminé. Choisissez la suite dans les parcours.</p>'}
          <div class="row">${nx ? `<a class="btn primary big" href="${nx.href}">${ic('play', 16)} Continuer</a>` : '<a class="btn primary big" href="#/parcours">Voir les parcours</a>'}
          ${lastEx && !solved(lastEx.id) && (!nx || !nx.href.endsWith(encodeURIComponent(lastEx.id))) ? `<a class="btn big" href="#/e/${encodeURIComponent(lastEx.id)}">Rouvrir « ${esc(lastEx.title)} »</a>` : ''}
          ${c.done < 3 ? '<a class="btn big" href="#/commencer">Par où commencer ?</a>' : ''}</div></div>
        <div class="now-side">
          <div class="now-goal">${ring(Math.round((100 * dd.xp) / goal), 78, 7, `${Math.min(dd.xp, 999)}`)}<div><b>Objectif du jour</b><div class="muted">${dd.xp >= goal ? 'atteint' : `encore ${goal - dd.xp} XP`} sur ${goal}</div></div></div>
          <div class="now-facts"><a href="#/profil"><b>${streak}</b> jour${streak > 1 ? 's' : ''} d'affilée</a><a href="#/profil"><b>Niveau ${L.n}</b> ${esc(L.title)}</a><a href="#/parcours"><b>${c.done.toLocaleString('fr-FR')}</b> réussis sur ${c.total.toLocaleString('fr-FR')}</a></div>
        </div>
      </section>`;
    if (!Runner.server) h += `<div class="note"><b>Serveur arrêté.</b> JavaScript, TypeScript, React, Angular, HTML et SQL fonctionnent. Lancez <code>Lancer.bat</code> pour les autres langages et pour enregistrer votre progression dans SQLite.</div>`;
    h += `<div class="dash-grid">
      <section class="panel"><div class="panel-h">À revoir aujourd'hui <span class="muted">${due.length || 'rien'}</span></div>
        ${due.length ? due.slice(0, 3).map((id) => exLink(RD.ex[id]).replace('#/e/', '#/r/')).join('') + `<a class="btn" href="#/r/${encodeURIComponent(due[0])}">Lancer la révision (${due.length})</a>` : `<p class="muted">Chaque exercice réussi revient ici après 1, 3, 7, 16, 35 puis 90 jours. C'est ce qui l'ancre dans la mémoire.</p>`}</section>
      <section class="panel"><div class="panel-h">Défi du jour <span class="muted">${defiDone}/3, 30 XP en bonus</span></div>${defi.map((e) => exLink(e)).join('') || '<p class="muted">Tout est réussi, bravo !</p>'}</section>
    </div>`;
    if (job) {
      h += `<section class="panel job-now"><div class="panel-h">Votre objectif : ${esc(job.nom)} <span class="muted">${E.done}/${E.mods.length} étapes</span><a href="#/metier/${job.id}">Voir le chemin</a></div>
        <div class="steps-line">${E.mods.map((m, k) => `<a href="#/m/${m.id}" class="${valide(m) ? 'ok' : k === E.cur ? 'cur' : ''}" title="${esc(m.title)}"><i></i><span>${esc(m.title.split(' — ')[0].split(' : ')[0])}</span></a>`).join('')}</div></section>`;
    } else {
      h += `<section class="panel job-now"><div class="panel-h">Vous visez un métier ? <a href="#/metiers">Comparer les 8 chemins</a></div><div class="row">${RD.metiers.map((j) => `<a class="btn" href="#/metier/${j.id}">${esc(j.nom)}</a>`).join('')}</div></section>`;
    }
    h += `<h2>Technologies</h2>${techGrid(true)}
      <div class="dash-grid"><section class="panel"><div class="panel-h">Activité <span class="muted">20 dernières semaines</span></div>${heatmap(20)}</section>
      <section class="panel"><div class="panel-h">Badges <span class="muted">${badges.length}/${Game.BADGES.length}</span><a href="#/profil">Tout voir</a></div><div class="badge-row">${badges.slice(-8).reverse().map((b) => `<span class="bdg" title="${esc(b[2] + ' : ' + b[3])}">${b[1]}</span>`).join('') || '<span class="muted">Le premier arrive avec votre premier exercice réussi.</span>'}</div></section></div></div>`;
    main.innerHTML = h;
  }

  // ======================================================================
  //  Technologies : le point d'entrée par langage ou outil, à travers tous les parcours
  // ======================================================================
  function techGrid(compact) {
    return RD.familles.map(([id, nom, sous]) => {
      const list = RD.techs.filter((t) => t.famille === id);
      return `<div class="fam"><div class="fam-h"><h3>${nom}</h3>${compact ? '' : `<span class="muted">${sous}</span>`}</div><div class="tech-grid ${compact ? 'compact' : ''}">${list.map((t) => {
        const c = counts(RD.liens.exercicesDe(t));
        return `<a class="tech" href="#/tech/${t.id}" style="--c:${t.couleur}">${sig(t)}<span class="tech-b"><b>${esc(t.nom)}</b>${compact ? '' : `<span class="muted">${esc(t.quoi)}</span>`}<span class="tech-m">${barre(c.pct)}<span class="muted">${compact ? `${c.pct} %` : `${c.done}/${c.total}`}</span></span></span></a>`;
      }).join('')}</div></div>`;
    }).join('');
  }
  function viewTechs() {
    setNav('technos'); renderSidebar();
    main.innerHTML = `<div class="page"><h1>Technologies</h1><p class="lead">Entrez par un langage ou un outil : sa page rassemble ses cours, ses exercices, ses prérequis et tous les parcours où il sert. Chacune compte au moins 100 exercices.</p>${techGrid(false)}</div>`;
  }
  function modStep(m, k, opt) {
    const c = counts(m.exercises), ls = RD.lessonsOf(m.id), lu = P.lu[m.id] || {};
    const nLu = ls.filter((l) => lu[l.t]).length;
    const nx = nextIn(m);
    const ok = valide(m);
    const o = opt || {};
    return `<li class="mstep ${ok ? 'ok' : ''} ${o.cur ? 'cur' : ''}"><span class="ms-n">${ok ? ic('check', 15) : k + 1}</span><div class="ms-b"><div class="ms-h"><a href="#/m/${m.id}"><b>${esc(m.title)}</b></a>${o.track ? `<a class="muted ms-t" href="#/t/${m.track}">${esc(trackOf(m.track).title.split(' — ')[0])}</a>` : ''}</div>
      ${m.intro && o.intro !== false ? `<div class="muted ms-i">${inline(court(m.intro, 200))}</div>` : ''}
      <div class="ms-p">${barre(c.pct)}<span class="muted">${nLu}/${plural(ls.length, 'leçon')} · ${c.done}/${plural(c.total, 'exercice')}</span></div></div>
      <div class="ms-a">${nx ? `<a class="btn ${o.cur ? 'primary' : ''}" href="${nx.href}">${c.done || nLu ? 'Continuer' : 'Commencer'}</a>` : '<span class="tag ok">Terminé</span>'}</div></li>`;
  }
  function viewTech(id) {
    const t = RD.techById[id];
    if (!t) return viewNotFound();
    setNav('technos'); renderSidebar();
    const mods = RD.liens.modulesDe(t);
    const c = counts(RD.liens.exercicesDe(t));
    const nl = mods.reduce((a, m) => a + RD.lessonsOf(m.id).length, 0);
    const aussi = RD.liens.aussiUtilise(t);
    const cur = mods.findIndex((m) => !valide(m));
    const nx = cur >= 0 && nextIn(mods[cur]);
    const lien = (ids) => ids.map((x) => RD.techById[x]).filter(Boolean).map(techChip).join('');
    const fiches = t.fiches.map((f) => RD.biblio.find((b) => b.id === f)).filter(Boolean);
    const need = t.outils.filter(Boolean);
    const langMiss = t.bac && t.famille === 'langage' && !Runner.engine(t.bac);
    const optionnel = ['docker', 'kubernetes'].includes(t.id);
    main.innerHTML = `<div class="page"><div class="crumbs"><a href="#/technos">Technologies</a><span>›</span><span>${esc((RD.familles.find((f) => f[0] === t.famille) || [])[1])}</span></div>
      <header class="tech-head" style="--c:${t.couleur}">${sig(t, true)}<div><h1>${esc(t.nom)}</h1><p class="lead">${esc(t.quoi)}</p><p class="muted">À quoi ça sert : ${esc(t.pour)}</p>
        <div class="row">${nx ? `<a class="btn primary big" href="${nx.href}">${ic('play', 16)} ${c.done ? 'Continuer' : 'Commencer'}</a>` : ''}${t.bac ? `<a class="btn big" href="#/sandbox/${t.bac}">${ic('code', 16)} Bac à sable</a>` : t.id === 'sql' ? `<a class="btn big" href="#/sql">${ic('data', 16)} Atelier SQL</a>` : ''}<span class="muted">${plural(nl, 'leçon')} · ${c.done}/${plural(c.total, 'exercice')}</span></div></div></header>
      ${langMiss || (need.length && !optionnel) ? Setup.banner(langMiss ? t.bac : null, need) : ''}
      <div class="tech-cols"><div>
        <h2>Le chemin</h2><ol class="msteps">${mods.map((m, k) => modStep(m, k, { cur: k === cur, track: true })).join('')}</ol>
        ${aussi.length ? `<h2>${esc(t.nom)} sert aussi ici</h2><p class="muted">Ces modules d'autres parcours se pratiquent avec ${esc(t.nom)} : de quoi l'utiliser sur de vrais sujets.</p><ul class="use">${aussi.map((m) => `<li>${trackIc(m.track, 15)}<a href="#/m/${m.id}">${esc(m.title)}</a><span class="muted">${plural(m.exercises.length, 'exercice')}</span></li>`).join('')}</ul>` : ''}
      </div><aside class="tech-side">
        ${t.prerequis.length ? `<h3>À connaître avant</h3><div class="chips">${lien(t.prerequis)}</div>` : '<h3>À connaître avant</h3><p class="muted">Rien : vous pouvez commencer ici.</p>'}
        ${t.ensuite.length ? `<h3>Ensuite</h3><div class="chips">${lien(t.ensuite)}</div>` : ''}
        <h3>Dans les parcours</h3><ul class="plain">${RD.liens.parcoursDe(t).map((k) => `<li><a href="#/t/${k.id}">${trackIc(k.id, 15)} ${esc(k.title.split(' — ')[0])}</a></li>`).join('')}</ul>
        ${RD.liens.metiersDe(t).length ? `<h3>Pour ces métiers</h3><ul class="plain">${RD.liens.metiersDe(t).map((j) => `<li><a href="#/metier/${j.id}">${esc(j.nom)}</a></li>`).join('')}</ul>` : ''}
        ${fiches.length ? `<h3>Fiches à garder sous la main</h3><ul class="plain">${fiches.map((b) => `<li><a href="#/biblio/${b.id}">${ic('book', 15)} ${esc(b.titre)}</a></li>`).join('')}</ul>` : ''}
        <h3>Sur cette machine</h3><p class="muted">${need.length ? (langMiss ? 'Installation nécessaire.' : optionnel ? 'Terminal simulé : rien d\'obligatoire. Vous pouvez installer le vrai outil depuis la page <a href="#/outils">Outils</a>.' : `Prêt${t.bac && Runner.server && Runner.server.tools[(Harness.LANGS[t.bac] || {}).run] ? ' : ' + esc(Runner.server.tools[Harness.LANGS[t.bac].run].split(' (')[0]) : ''}.`) : 'Rien à installer.'}</p>
      </aside></div></div>`;
    Setup.poll();
  }

  // ======================================================================
  //  Métiers
  // ======================================================================
  function viewJobs() {
    setNav('metiers'); renderSidebar();
    main.innerHTML = `<div class="page"><h1>Métiers</h1><p class="lead">Un chemin ordonné à travers les parcours, du premier cours à l'autonomie. Choisissez-en un : il apparaîtra sur l'accueil.</p>
      <div class="jobs">${RD.metiers.map((j) => { const E = etapes(j); return `<a class="job ${P.jeu.metier === j.id ? 'on' : ''}" href="#/metier/${j.id}"><h3>${esc(j.nom)}</h3><p class="muted">${esc(j.resume)}</p><div class="row">${barre(Math.round((100 * E.done) / E.mods.length))}<span class="muted">${E.done}/${E.mods.length} étapes</span></div>${P.jeu.metier === j.id ? '<span class="tag ok">Votre objectif</span>' : ''}</a>`; }).join('')}</div></div>`;
  }
  function viewJob(id) {
    const j = RD.metiers.find((x) => x.id === id);
    if (!j) return viewNotFound();
    setNav('metiers'); renderSidebar();
    const E = etapes(j);
    const techs = [];
    E.mods.forEach((m) => RD.liens.techsDuModule(m.id).slice(0, 1).forEach((t) => { if (!techs.includes(t)) techs.push(t); }));
    main.innerHTML = `<div class="page"><div class="crumbs"><a href="#/metiers">Métiers</a></div><h1>${esc(j.nom)}</h1><p class="lead">${esc(j.resume)}</p>
      <div class="chips">${techs.map(techChip).join('')}</div>${j.variantes ? `<p class="muted">${esc(j.variantes)}</p>` : ''}
      <div class="row job-act"><button class="${P.jeu.metier === id ? '' : 'primary'}" id="job-pick">${P.jeu.metier === id ? 'Ne plus suivre ce chemin' : 'En faire mon objectif'}</button><span class="muted">Une étape est validée à 70 % des exercices du module, 60 au maximum.</span></div>
      <ol class="msteps">${E.mods.map((m, k) => modStep(m, k, { cur: k === E.cur, track: true, intro: false })).join('')}</ol></div>`;
    $('#job-pick').onclick = () => { P.jeu.metier = P.jeu.metier === id ? null : id; save(); toast(P.jeu.metier ? 'Objectif enregistré : il est sur votre accueil.' : 'Objectif retiré.'); viewJob(id); };
  }

  // ======================================================================
  //  Parcours
  // ======================================================================
  function viewTracks() {
    setNav('parcours'); renderSidebar();
    main.innerHTML = `<div class="page"><h1>Parcours</h1><p class="lead">Douze thèmes, du premier programme à l'entraînement d'un modèle. Pour partir d'un langage précis, passez par <a href="#/technos">Technologies</a>.</p>
      <div class="tracks">${RD.tracks.map((t) => {
        const mods = RD.modules.filter((m) => m.track === t.id);
        const c = counts(mods.flatMap((m) => m.exercises));
        const nl = mods.reduce((a, m) => a + RD.lessonsOf(m.id).length, 0);
        return `<article class="trk"><a class="trk-l" href="#/t/${t.id}">${trackIc(t.id, 24)}<div><h3>${esc(t.title)}</h3><p class="muted">${esc(t.desc)}</p></div></a>
          <div class="trk-r"><div class="chips">${RD.liens.techsDuParcours(t.id).slice(0, 7).map(techChip).join('')}</div><div class="row">${barre(c.pct)}<span class="muted">${plural(mods.length, 'module')} · ${plural(nl, 'leçon')} · ${c.done}/${plural(c.total, 'exercice')}</span></div></div></article>`;
      }).join('')}</div></div>`;
  }
  function viewTrack(id) {
    const t = RD.tracks.find((x) => x.id === id);
    if (!t) return viewNotFound();
    setNav('parcours'); renderSidebar(null, id);
    const mods = RD.modules.filter((m) => m.track === id);
    const tc = counts(mods.flatMap((m) => m.exercises));
    const cur = mods.findIndex((m) => !valide(m));
    const compl = (RD.complements[id] || []).map((x) => RD.byId[x]).filter(Boolean);
    main.innerHTML = `<div class="page"><div class="crumbs"><a href="#/parcours">Parcours</a></div>
      <header class="tech-head" style="--c:${t.color}">${trackIc(id, 30).replace('tk-ic', 'tk-ic big')}<div><h1>${esc(t.title)}</h1><p class="lead">${esc(t.desc)}</p>
      <div class="row now-p">${barre(tc.pct)}<span class="muted">${tc.done}/${plural(tc.total, 'exercice')}</span></div></div></header>
      <h2>Technologies de ce parcours</h2><div class="chips">${RD.liens.techsDuParcours(id).map(techChip).join('')}</div>
      <h2>Modules</h2><ol class="msteps">${mods.map((m, k) => modStep(m, k, { cur: k === cur })).join('')}</ol>
      ${compl.length ? `<h2>À suivre en parallèle</h2><p class="muted">Des modules d'autres parcours qui complètent celui-ci.</p><ul class="use">${compl.map((m) => `<li>${trackIc(m.track, 15)}<a href="#/m/${m.id}">${esc(m.title)}</a><span class="muted">${esc(trackOf(m.track).title.split(' — ')[0])}</span></li>`).join('')}</ul>` : ''}</div>`;
  }

  // ======================================================================
  //  Module
  // ======================================================================
  function exRow(e, i) {
    const p = peek(e.id);
    const sym = p.s >= 2 ? '✓' : p.s === 1 ? '•' : '';
    const kindTag = { qcm: '<span class="tag">QCM</span>', text: '<span class="tag">réponse</span>', cmd: '<span class="tag sim">terminal</span>', file: '<span class="tag sim">fichier</span>', web: '<span class="tag">page</span>', inject: '<span class="tag red">labo</span>', io: '<span class="tag">programme</span>' }[e.kind] || '';
    return `<a class="ex-row" href="#/e/${encodeURIComponent(e.id)}"><span class="st s${p.s}" title="${['À faire', 'Commencé', 'Réussi', 'Réussi avec la solution'][p.s]}">${sym}</span><span class="num">${i + 1}</span><span class="ttl">${esc(e.title)} ${kindTag}</span>${p.f ? `<span class="fails">${p.f} échec${p.f > 1 ? 's' : ''}</span>` : ''}<span class="xp">+${Game.xpOf(e, 2)}</span><span class="lvl l${e.lvl}">${LVL[e.lvl]}</span></a>`;
  }
  function viewModule(id, tab, num) {
    const m = RD.byId[id];
    if (!m) return viewNotFound();
    setNav('parcours'); renderSidebar(id);
    const lessons = RD.lessonsOf(id);
    const hasC = lessons.length > 0;
    tab = tab || (hasC && !m.exercises.some((e) => peek(e.id).s) ? 'cours' : 'ex');
    const c = counts(m.exercises);
    const lu = (P.lu[id] = P.lu[id] || {});
    const nLu = lessons.filter((l) => lu[l.t]).length;
    const t = trackOf(m.track);
    const eng = m.lang && Harness.LANGS[m.lang] ? m.lang : null;
    let h = `<div class="page wide"><div class="crumbs"><a href="#/t/${t.id}">${trackIc(t.id, 15)} ${esc(t.title.split(' — ')[0])}</a><span>›</span>${RD.liens.techsDuModule(id).map(techChip).join('')}</div>
      <h1>${esc(m.title)}</h1>${m.intro && tab !== 'cours' ? `<div class="lead">${md(m.intro)}</div>` : ''}
      <div class="row now-p">${barre(c.pct)}<span class="muted">${c.done}/${plural(c.total, 'exercice')}${hasC ? ` · ${nLu}/${plural(lessons.length, 'leçon')}` : ''}</span></div>
      ${eng ? Setup.banner(eng) : ''}
      <div class="tabs">${hasC ? `<a href="#/m/${id}/cours" class="${tab === 'cours' ? 'active' : ''}">Cours <span class="muted">${lessons.length}</span></a>` : ''}<a href="#/m/${id}/ex" class="${tab === 'ex' ? 'active' : ''}">Exercices <span class="muted">${m.exercises.length}</span></a></div>`;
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
        <article class="cours lesson"><div class="lesson-num">Leçon ${k + 1} / ${lessons.length}${L.notion ? ` · <a href="#/comparer/${L.notion}">voir cette notion dans les autres langages</a>` : ''}${favBtn(`cours:${id}:${L.t}`)}</div><h2 class="lesson-title">${esc(L.t)}</h2>
        ${k === 0 && m.intro ? `<div class="lead">${md(m.intro)}</div>` : ''}
        ${subs ? `<div class="mini-toc"><b>Dans cette leçon :</b> ${subs}</div>` : ''}
        ${body}
        ${L.notion ? practiceLinks(m, L.notion) : ''}
        ${noteBox(`cours:${id}:${L.t}`)}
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
    Setup.poll();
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
    return `<div class="practice"><div class="panel-h">S'entraîner sur cette notion</div>${list.map((e) => exLink(e)).join('')}</div>`;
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
    if (ex.kind === 'web') return t.label || t.e;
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
    return `<div class="crumbs"><a href="#/t/${m.track}" title="${esc(trackOf(m.track).title)}">${trackIc(m.track, 15)}</a><a href="#/m/${m.id}/ex">${esc(m.title)}</a><span>›</span><span>${nb.idx + 1} / ${nb.n}</span>${langSwitch(ex)}</div>
      <div class="ex-title"><h1>${esc(ex.title)}</h1>${favBtn(ex.id)}</div>${Rev.id === ex.id ? '<div class="note">Mode révision : refaites l\'exercice de mémoire. Votre ancienne réponse est cachée.</div>' : ''}<div class="meta"><span class="lvl l${ex.lvl}">${LVL[ex.lvl]}</span>
      ${ex.lang && Harness.LANGS[ex.lang] ? `<span class="tag">${esc(Harness.LANGS[ex.lang].label)}</span>` : ''}${status}</div>`;
  }
  function exNav(ex) {
    const nb = neighbors(ex);
    return `${noteBox(ex.id)}<div class="ex-nav">${nb.prev ? `<a class="btn" data-prev title="Alt+P" href="#/e/${encodeURIComponent(nb.prev.id)}">Précédent</a>` : '<span></span>'}
      ${nb.next ? `<a class="btn ${solved(ex.id) ? 'primary' : ''}" data-next title="Alt+N" href="#/e/${encodeURIComponent(nb.next.id)}">Suivant</a>` : `<a class="btn" href="#/m/${ex.module}/ex">Retour à la liste</a>`}</div>`;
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

  /** Fin d'une révision : date du prochain passage et exercice suivant à revoir. */
  function revNext(ex) {
    const d = new Date(P.srs[ex.id].d + 'T12:00:00').toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
    const next = Rev.due().find((x) => x !== ex.id);
    return `<div class="rev-next">Prochain passage : ${esc(d)}. ${next ? `<a class="btn primary" href="#/r/${encodeURIComponent(next)}">Révision suivante</a>` : '<a class="btn" href="#/revision">Révision terminée pour aujourd\'hui</a>'}</div>`;
  }
  function viewExercise(id, rev) {
    const ex = RD.ex[id];
    if (!ex) return viewNotFound();
    Rev.id = rev ? id : null;
    if (!rev) { P.last = id; save(); }
    setNav(rev ? 'revision' : 'parcours'); renderSidebar(ex.module);
    if (ex.kind === 'qcm' || ex.kind === 'text') return viewQuiz(ex);
    if (isSim(ex)) return viewSim(ex);
    const lang = ex.lang;
    const L = Harness.LANGS[lang];
    const p = peek(ex.id);
    const examples = Harness.pick(ex, 'examples');
    const total = Harness.pick(ex, 'all').length;
    const isSql = ex.kind === 'sql';
    const isIo = ex.kind === 'io';
    const isWeb = ex.kind === 'web';
    const exTable = isSql ? '' : isWeb ? `<ul class="todo">${examples.map((t) => `<li>${inline(t.label)}</li>`).join('')}</ul>` : isIo
      ? `<table class="examples"><tr><th>Entrée (stdin)</th><th>Sortie attendue</th></tr>${examples.map((t) => `<tr><td><pre>${esc(t[0])}</pre></td><td><pre>${esc(t[1])}</pre></td></tr>`).join('')}</table>`
      : `<table class="examples"><tr><th>${ex.kind === 'fn' ? 'Appel' : 'Vérification'}</th><th>Attendu</th></tr>` +
        examples.map((t) => `<tr><td>${esc(callText(ex, lang, t))}</td><td>${esc(fmtVal(ex.kind === 'fn' ? t[1] : t.x, lang))}</td></tr>`).join('') + '</table>';
    const left = `${exHeader(ex)}<div class="desc">${md(ex.desc)}</div>
      ${ex.kind === 'fn' ? `<p class="muted" style="font-size:13px">Signature : <code>${esc(Harness.header(ex, lang).replace(/^public static /, ''))}</code>${lang === 'java' ? ' (méthode statique de la classe <code>Solution</code>)' : lang === 'csharp' ? ' (dans la classe <code>Solution</code>)' : lang === 'c' && /\[\]/.test(ex.sig) ? '. En C, un tableau est passé avec sa taille ; un tableau renvoyé indique sa taille dans <code>*return_size</code>.' : ''}</p>` : ''}
      ${isSql ? schemaBox(ex.db || 'boutique') + `<div class="muted" style="font-size:13px;margin:6px 0">Votre requête est vérifiée sur la base de l'énoncé, puis sur une version enrichie de nouvelles lignes (test caché) : elle doit fonctionner quelles que soient les données.${ex.ordered ? ' <b>L\'ordre des lignes compte.</b>' : ' L\'ordre des lignes n\'a pas d\'importance.'}</div>` : ''}
      ${isSql ? '' : `<div class="box"><div class="hd">${isWeb ? 'Ce qui sera vérifié dans la page' : `Exemples (${examples.length} visibles sur ${total} tests)`}</div><div class="bd">`}${exTable}${ex.unordered ? '<div class="muted" style="font-size:12px">L\'ordre des éléments du résultat n\'a pas d\'importance.</div>' : ''}${isSql ? '' : '</div></div>'}
      ${hintsHtml(ex)}${solutionBox(ex)}${exNav(ex)}`;
    const engine = Runner.engine(lang);
    const engLabel = isWeb ? 'affichage en direct' : engine === 'server' ? 'exécution locale' : engine === 'browser' ? 'exécution navigateur' : '<a href="#/outils" style="color:#ffb4b4">moteur à installer →</a>';
    main.innerHTML = `<div class="ex-wrap ${isWeb ? 'is-web' : ''}"><div class="ex-left">${Setup.banner(lang)}${left}</div><div class="ex-right">
      <div class="toolbar"><span style="color:#fff;font-weight:600">${esc(L.label)}</span><span class="hint">${engLabel}</span><span class="sp"></span>
        <button class="small" id="btn-reset" title="Revenir au code de départ">Réinitialiser</button>
        <button id="btn-run" title="Ctrl+Entrée">${isSql ? 'Exécuter' : isWeb ? 'Vérifier' : 'Tester'}</button>
        <button class="primary" id="btn-submit" title="Ctrl+Maj+Entrée">Soumettre</button></div>
      ${isWeb ? '<div class="web-split"><div class="editor-host" id="ed"></div><iframe id="prev" class="web-prev" sandbox="allow-scripts" title="Aperçu de votre page"></iframe></div>' : '<div class="editor-host" id="ed"></div>'}
      <div class="console" id="console"><div class="muted"><b>Tester</b> lance les exemples visibles (ne compte pas). <b>Soumettre</b> lance tous les tests, y compris cachés : un échec compte pour débloquer la solution.<br>
      Raccourcis : <span class="kbd">Ctrl</span>+<span class="kbd">Entrée</span> tester, <span class="kbd">Ctrl</span>+<span class="kbd">Maj</span>+<span class="kbd">Entrée</span> soumettre.</div></div></div></div>`;
    const startCode = Harness.starter(ex, lang);
    let saveT = null, prevT = null;
    const show = () => { const f = $('#prev'); if (f) f.srcdoc = ed.get(); };
    const ed = makeEditor($('#ed'), p.c != null && !rev ? p.c : startCode, lang, {
      run: () => go('examples'), submit: () => go('all'),
      change: () => {
        if (isWeb) { clearTimeout(prevT); prevT = setTimeout(show, 350); }
        if (rev) return;
        clearTimeout(saveT); saveT = setTimeout(() => { const s = st(ex.id); s.c = ed.get(); save(); }, 500);
      },
    });
    show();
    if (ex.outils) Setup.extra(ex.outils); else Setup.poll();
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
      if (!rev) { st(ex.id).c = code; save(); }
      const con = $('#console');
      const slow = ['kotlin', 'csharp', 'rust'].includes(lang) ? ' (compilation : quelques secondes)' : engine === 'browser' && lang !== 'javascript' ? ' (le premier lancement charge le compilateur : une à deux secondes)' : '';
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
    Store.log(ex.id, ok);
    Game.onAttempt();
    if (Rev.id === ex.id) {                      // révision : ni XP d'exercice ni échec, seulement la date du prochain passage
      Rev.result(ex.id, ok);
      if (ok) { Game.day().xp += 3; Rev.id = null; }
      save(); renderPlayer();
      return { rev: true, first: false };
    }
    if (ok) {
      const first = s.s < 2;
      s.s = s.v ? 3 : 2;
      if (first) { s.t = Date.now(); Rev.onSolve(ex.id); Game.onSolve(ex); } else save();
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
      h += `<div class="verdict info">Ce langage n'est pas encore installé</div><pre class="err">${esc(res.stderr)}</pre>${Runner.server ? '<a class="btn primary" href="#/outils">Ouvrir la page Outils pour l\'installer</a>' : ''}`;
      con.innerHTML = h;
      return;
    }
    if (which === 'all' && Rev.id === ex.id) {
      record(ex, !!all);
      h += all ? `<div class="verdict ok">Révision réussie : ${passed}/${g.length} tests.</div>${revNext(ex)}` : `<div class="verdict ko">${g ? `${passed}/${g.length} tests réussis` : 'Le programme ne va pas au bout'}. <span style="font-weight:400">Cet exercice reviendra demain. Vous pouvez réessayer tout de suite.</span></div>`;
      renderSidebar(ex.module);
    } else if (which === 'all') {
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
        Store.log(ex.id, false);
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
    if (g && ex.kind === 'web') {
      h += `<div class="checklist">${g.map((r, i) => `<div class="${r.pass ? 'pass' : 'fail'}">${r.pass ? '✔' : '✘'} ${inline(tests[i].label)}${r.pass ? '' : `<div class="muted">${r.err ? esc(r.err) : `Attendu : <code>${esc(fmtVal(r.exp))}</code>, obtenu : <code>${esc(fmtVal(r.got))}</code>`}</div>`}</div>`).join('')}</div>`;
      con.innerHTML = h;
      return;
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
    const p = Rev.id === ex.id ? { s: 0, f: 0 } : peek(ex.id);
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
      ed = makeEditor($('#ed'), p.c != null ? p.c : ex.starter || '', ex.fmt || 'text', { run: () => check(), submit: () => check(), change: () => { if (Rev.id !== ex.id) { st(ex.id).c = ed.get(); save(); } } });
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
      if (Rev.id !== ex.id) { st(ex.id).c = val; save(); }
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
      $('#q-msg').innerHTML = rec.rev ? (ok ? `<span class="okc">✔ Correct !</span> ${revNext(ex)}` : '<span class="koc">✘ Pas encore.</span> <span class="muted">Il reviendra demain ; vous pouvez réessayer.</span>') : ok ? `<span class="okc">✔ Correct !${rec.first ? ` +${Game.xpOf(ex, s.s)} XP` : ''}</span>` : `<span class="koc">✘ Pas encore.</span> <span class="muted">${rec.counted ? `Échec n°${s.f}.` : 'Réponse déjà essayée : non comptée.'} ${s.f < UNLOCK ? `Solution dans ${UNLOCK - s.f} échec(s).` : ''}</span>`;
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
    const rev = Rev.id === ex.id;
    const p = rev ? { s: 0, f: 0 } : peek(ex.id);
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
    if (solved(ex.id) && !rev) {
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
        if (!rev) st(ex.id).c = raw;
      }
      const rec = record(ex, ok, ok ? null : key);
      const s = peek(ex.id);
      if (ok) {
        $('#q-msg').innerHTML = rec.rev ? `<span class="okc">✔ Correct !</span> ${revNext(ex)}` : `<span class="okc">✔ Correct !${rec.first ? ` +${Game.xpOf(ex, s.s)} XP` : ''}</span>`;
        expl();
      } else {
        $('#q-msg').innerHTML = `<span class="koc">✘ Ce n'est pas ça.</span> <span class="muted">${rec.rev ? 'Il reviendra demain ; vous pouvez réessayer.' : `(${s.f} échec${s.f > 1 ? 's' : ''})`}</span>`;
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
    const due = Rev.due();
    const boites = [1, 2, 3, 4, 5, 6].map((b) => Object.keys(P.srs).filter((id) => RD.ex[id] && P.srs[id].b === b).length);
    const favs = Object.keys(P.fav).filter((k) => P.fav[k]);
    const notes = Object.keys(P.notes).filter((k) => (P.notes[k] || '').trim());
    const cible = (k) => { if (RD.ex[k]) return [`#/e/${encodeURIComponent(k)}`, RD.ex[k].title, RD.byId[RD.ex[k].module].title]; const [, m, ...t] = k.split(':'); const tt = t.join(':'); return RD.byId[m] ? [`#/m/${m}/cours/${Math.max(0, RD.lessonsOf(m).findIndex((l) => l.t === tt))}`, tt, RD.byId[m].title] : null; };
    const ligne = (k, extra) => { const c = cible(k); return c ? `<a class="ex-row" href="${c[0]}"><span class="ttl">${esc(c[1])} <span class="muted">${esc(c[2])}</span>${extra || ''}</span></a>` : ''; };
    main.innerHTML = `<div class="page"><h1>Révision</h1>
      <section class="panel"><div class="row"><div><h2 class="flush">${due.length ? `${plural(due.length, 'exercice')} à revoir aujourd'hui` : 'Rien à revoir aujourd\'hui'}</h2><p class="muted flush">Un exercice réussi revient après 1, 3, 7, 16, 35 puis 90 jours. Raté, il repart au début.</p></div><span class="sp"></span>${due.length ? `<a class="btn primary big" href="#/r/${encodeURIComponent(due[0])}">Lancer la révision</a>` : ''}</div>
      <div class="boxes">${boites.map((n, i) => `<div title="Boîte ${i + 1} : revient après ${Rev.JOURS[i + 1]} jour(s)"><b>${n}</b><span class="muted">${Rev.JOURS[i + 1]} j</span></div>`).join('')}</div>
      ${due.length ? `<div class="ex-list">${due.slice(0, 12).map((id) => exRow(RD.ex[id], RD.byId[RD.ex[id].module].exercises.indexOf(RD.ex[id])).replace('#/e/', '#/r/')).join('')}</div>` : ''}</section>
      <h2>Au hasard</h2><div class="row"><select id="r-scope" aria-label="Parcours ou module"><option value="">Tous les parcours</option>${opts}${mods}</select>
        <select id="r-mode" aria-label="Type d'exercice"><option value="todo">Non réussis</option><option value="all">Tous</option><option value="code">Code uniquement</option><option value="quiz">QCM uniquement</option><option value="sim">Simulations (terminal, fichiers, labos)</option></select>
        <button class="primary" id="r-go">Tirer un exercice</button></div>
      <h2>Ceux qui vous résistent</h2>
      <div class="ex-list">${weak.length ? weak.slice(0, 40).map((e) => exRow(e, RD.byId[e.module].exercises.indexOf(e))).join('') : '<p class="pad muted">Aucun échec en attente.</p>'}</div>
      <div class="dash-grid"><section><h2>Favoris</h2><div class="ex-list">${favs.map((k) => ligne(k)).join('') || '<p class="pad muted">Cliquez sur l\'étoile d\'un exercice ou d\'une leçon pour le retrouver ici.</p>'}</div></section>
      <section><h2>Mes notes</h2><div class="ex-list">${notes.map((k) => ligne(k, `<div class="note-p">${esc(P.notes[k].slice(0, 160))}</div>`)).join('') || '<p class="pad muted">Les notes écrites sous un exercice ou une leçon s\'affichent ici.</p>'}</div></section></div></div>`;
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
  SANDBOX.html = `<!doctype html>\n<html lang="fr">\n<head>\n  <meta charset="utf-8">\n  <title>Ma page</title>\n  <style>\n    body { font-family: system-ui; margin: 2rem; }\n    .carte { padding: 1rem; border: 1px solid #ccc; border-radius: 12px; max-width: 20rem; }\n  </style>\n</head>\n<body>\n  <div class="carte">\n    <h1>Bonjour</h1>\n    <p>Modifiez cette page, puis cliquez sur Exécuter.</p>\n  </div>\n</body>\n</html>\n`;
  function viewSandbox(want) {
    setNav('sandbox'); renderSidebar();
    let lang = SANDBOX[want] ? want : SANDBOX[P.sandbox.lang] ? P.sandbox.lang : 'python';
    main.innerHTML = `<div class="sandbox-wrap"><div id="sb-setup"></div><div class="toolbar">
      <select id="sb-lang">${Object.keys(SANDBOX).map((k) => `<option value="${k}" ${k === lang ? 'selected' : ''}>${Harness.LANGS[k].label}${Runner.engine(k) ? '' : ' (à installer)'}</option>`).join('')}</select>
      <span class="hint" id="sb-eng"></span><span class="sp"></span>
      <input class="stdin" id="sb-in" placeholder="entrée standard (stdin)">
      <button class="small" id="sb-reset">Exemple</button><button class="primary" id="sb-run" title="Ctrl+Entrée">Exécuter</button></div>
      <div class="editor-host" id="ed"></div><div class="console" id="console"><span class="muted">Écrivez du code puis <b>Exécuter</b> (Ctrl+Entrée). Votre code est conservé par langage.</span></div></div>`;
    let ed;
    const mk = () => {
      $('#ed').innerHTML = '';
      $('#sb-setup').innerHTML = Setup.banner(lang); Setup.poll();
      const eng = Runner.engine(lang);
      $('#sb-eng').innerHTML = eng === 'server' ? 'exécution locale' : eng === 'browser' ? 'exécution navigateur' : '<a href="#/outils" style="color:#ffb4b4">moteur à installer →</a>';
      let t = null;
      ed = makeEditor($('#ed'), (P.sandbox.code && P.sandbox.code[lang]) || SANDBOX[lang], lang, {
        run, change: () => { clearTimeout(t); t = setTimeout(() => { (P.sandbox.code = P.sandbox.code || {})[lang] = ed.get(); save(); }, 500); },
      });
    };
    async function run() {
      const con = $('#console');
      if (lang === 'html') { con.innerHTML = '<iframe class="web-prev in-console" sandbox="allow-scripts" title="Aperçu"></iframe>'; con.firstChild.srcdoc = ed.get(); return; }
      con.innerHTML = '<div class="verdict info"><span class="spin"></span>Exécution…</div>';
      const r = await Runner.run(lang, ed.get(), { stdin: $('#sb-in').value.replace(/\\n/g, '\n') + '\n', timeout: /\b(sklearn|pandas|torch|tensorflow|matplotlib)\b/.test(ed.get()) ? 30 : 20 });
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
    main.innerHTML = `<div class="page wide"><h1>Comparer les langages</h1>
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
    const ici = () => location.hash === '#/outils';   // l'utilisateur a pu changer de page pendant le chargement
    if (!Runner.server) {
      main.innerHTML = `<div class="page"><h1>Outils et hors ligne</h1><div class="cours">${md(`
La plateforme fonctionne ici **sans le serveur local** : Python (Pyodide), JavaScript, TypeScript, React, Angular et SQL s'exécutent dans le navigateur.

Pour Java, Kotlin, C#, Go, Rust, C, C++, Dart, Bash, et pour enregistrer la progression dans **SQLite**, lancez la plateforme avec **Lancer.bat** (ou \`python server.py\`). Revenez ensuite sur cette page : chaque outil manquant s'installe en un clic.`)}</div></div>`;
      return;
    }
    main.innerHTML = `<div class="page"><h1>Outils et hors ligne</h1><p class="muted">Chargement…</p></div>`;
    let tools;
    try { tools = await (await fetch('/api/tools', { cache: 'no-store' })).json(); } catch (e) { if (ici()) main.innerHTML = '<div class="page"><pre class="err">Serveur injoignable.</pre></div>'; return; }
    const running = Object.values(tools).some((t) => t.state === 'running' || t.state === 'queued');
    const order = ['java', 'kotlin', 'dotnet', 'go', 'rust', 'gcc', 'dart', 'bash', 'ml', 'node', 'docker', 'kubectl', 'torch'];
    let off = {};
    try { off = await (await fetch('/api/offline', { cache: 'no-store' })).json(); } catch (e) { /* ignore */ }
    if (!ici()) return;
    const why = { java: 'Java et Kotlin', kotlin: 'Kotlin (Android, backend)', dotnet: 'C# / .NET', go: 'Go (cloud, outils DevOps)', rust: 'Rust (systèmes, sécurité mémoire)', gcc: 'C et C++ (systèmes, embarqué)', dart: 'Dart / Flutter', bash: 'scripts Bash', node: 'Node.js (outillage JavaScript)', ml: 'exercices d\'IA avec NumPy, pandas, scikit-learn', docker: 'conteneurs réels (les exercices Docker sont simulés)', kubectl: 'piloter un vrai cluster (les exercices Kubernetes sont simulés)', torch: 'entraîner de vrais réseaux de neurones, sur processeur ou carte graphique' };
    const manquants = order.filter((k) => tools[k] && !tools[k].ok && !tools[k].optionnel && !tools[k].manual);
    main.innerHTML = `<div class="page"><h1>Outils et hors ligne</h1>
      <section class="panel"><div class="row"><div><h2 class="flush">${off.ready ? 'Mode hors ligne prêt' : 'Mode hors ligne incomplet'}</h2>
        <p class="muted flush">${off.ready ? `L'éditeur, les moteurs JavaScript, TypeScript, React, Angular et SQLite sont copiés sur votre disque (${Math.round((off.size || 0) / 1048576)} Mo). Cours, exercices et bibliothèque aussi : la plateforme n'a plus besoin d'Internet.` : `Il manque : ${esc((off.missing || []).join(', '))}. Une connexion est nécessaire une seule fois.`}</p></div><span class="sp"></span>${off.ready ? '<span class="tag ok">Prêt</span>' : off.state === 'running' ? '<span class="tag"><span class="spin"></span> copie…</span>' : '<button class="primary" id="off-go">Préparer le hors ligne</button>'}</div>
        ${off.log && off.log.length ? `<pre class="log">${esc(off.log.join('\n'))}</pre>` : ''}</section>
      <h2>Compilateurs et bibliothèques</h2>
      <p>Votre code s'exécute sur votre ordinateur. Quand vous ouvrez une technologie dont l'outil manque, la plateforme l'installe toute seule avec <b>winget</b>, <b>pip</b> ou l'archive officielle. Windows peut demander une autorisation : acceptez-la.</p>
      <div class="row" style="margin:10px 0"><label class="switch"><input type="checkbox" id="auto" ${P.jeu.auto !== false ? 'checked' : ''}> Installer automatiquement ce qui manque</label><span class="sp"></span>
      ${manquants.length ? `<button class="primary" id="all-go">Tout installer (${manquants.length})</button>` : '<span class="tag ok">Tous les outils nécessaires sont installés</span>'}<button id="redetect">Détecter à nouveau</button></div>${running ? '<p class="muted"><span class="spin"></span> Installation en cours, la page se met à jour toute seule.</p>' : ''}
      <div class="tools">${order.filter((k) => tools[k]).map((k) => {
        const t = tools[k];
        const state = t.ok ? `<span class="tag ok">✓ installé</span>` : t.state === 'running' ? '<span class="tag"><span class="spin"></span> installation…</span>' : t.state === 'queued' ? '<span class="tag">en file d\'attente</span>' : t.state === 'error' ? '<span class="tag red">échec</span>' : t.optionnel ? '<span class="tag">facultatif</span>' : '<span class="tag red">absent</span>';
        const btn = t.ok ? (k === 'docker' ? (t.running ? '<span class="tag ok">moteur démarré</span>' : '<button data-docker>Démarrer Docker</button>')
            : t.upgrade && t.state !== 'running' ? `<span class="muted" style="font-size:13px">${esc(t.upgrade)}</span> <button class="primary" data-install="${k}">Mettre à jour vers le JDK 21 (${esc(t.size || '?')})</button>` : '')
          : t.manual ? `<code>${esc(t.manual)}</code>` : t.state === 'running' || t.state === 'queued' ? '' : `<button class="${t.optionnel ? '' : 'primary'}" data-install="${k}">Installer (${esc(t.size || '?')})</button>`;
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
        const r = await Runner.api('/api/install', { tool: k });
        if (r.error) toast(esc(r.error), 6000);
        viewTools();
      };
    });
    const dk = main.querySelector('[data-docker]');
    if (dk) dk.onclick = async () => { const r = await Runner.api('/api/docker/start'); toast(esc(r.msg || r.error)); };
    $('#auto').onchange = (e) => { P.jeu.auto = e.target.checked; save(); toast(e.target.checked ? 'Installation automatique activée' : 'Installation automatique désactivée'); };
    if ($('#off-go')) $('#off-go').onclick = async () => { await Runner.api('/api/offline'); viewTools(); };
    if ($('#all-go')) $('#all-go').onclick = async () => { const r = await Runner.api('/api/prepare', { tools: manquants }); if (r.error) toast(esc(r.error), 6000); viewTools(); };
    $('#redetect').onclick = async () => { await Runner.api('/api/redetect'); await Runner.init(); renderEngines(); viewTools(); toast('Outils détectés à nouveau'); };
    if (running || off.state === 'running') {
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
    setNav('profil'); renderSidebar();
    Game.checkBadges(true);
    const xp = Game.total(), L = Game.level(xp), S = Game.stats();
    const got = new Set(P.jeu.badges);
    const byTrack = RD.tracks.map((t) => { const c = counts(RD.exercisesOf(t.id)); return c.total ? `<div class="progress-line"><a href="#/t/${t.id}">${trackIc(t.id, 15)} ${esc(t.title)}</a><div class="bar"><i style="width:${c.pct}%"></i></div><span class="muted">${c.done}/${c.total}</span></div>` : ''; }).join('');
    main.innerHTML = `<div class="page"><h1>Profil et données</h1>
      <div class="facts"><div><b>Niveau ${L.n}</b><span class="muted">${esc(L.title)}</span><div class="bar"><i style="width:${L.pct}%"></i></div><span class="muted">${xp} XP, niveau ${L.n + 1} à ${L.hi}</span></div>
        <div><b>${S.solved.toLocaleString('fr-FR')}</b><span class="muted">exercices réussis sur ${Object.keys(RD.ex).length.toLocaleString('fr-FR')}</span></div><div><b>${S.lessons}</b><span class="muted">leçons lues</span></div>
        <div><b>${Game.streak()}</b><span class="muted">${Game.streak() > 1 ? 'jours' : 'jour'} de suite, record ${S.streak}</span></div></div>
      <h2>Badges (${got.size}/${Game.BADGES.length})</h2>
      <div class="badges">${Game.BADGES.map((b) => `<div class="badge ${got.has(b[0]) ? 'on' : ''}"><span class="b-ic">${b[1]}</span><b>${esc(b[2])}</b><span class="muted">${esc(b[3])}</span></div>`).join('')}</div>
      <h2>Activité</h2>${heatmap(26)}
      <h2>Progression par parcours</h2>${byTrack}
      <h2>Réglages</h2>
      <div class="row"><label>Objectif quotidien : <select id="goal">${[20, 50, 100, 200].map((g) => `<option ${g === P.jeu.goal ? 'selected' : ''} value="${g}">${g} XP${g === 20 ? ' (détente)' : g === 50 ? ' (régulier)' : g === 100 ? ' (sérieux)' : ' (intensif)'}</option>`).join('')}</select></label>
        <label>Thème : <select id="theme"><option value="clair">Clair</option><option value="sombre" ${P.jeu.theme === 'sombre' ? 'selected' : ''}>Sombre</option><option value="auto" ${P.jeu.theme === 'auto' ? 'selected' : ''}>Comme le système</option></select></label></div>
      <h2>Mes données</h2>
      <div id="db-box">${Store.mode === 'sqlite' ? '<p class="muted">Lecture de la base…</p>' : '<p>Votre progression est enregistrée dans ce navigateur. Lancez la plateforme avec Lancer.bat pour l\'enregistrer dans une base SQLite.</p>'}</div>
      <div class="row"><button id="exp">Exporter (JSON)</button><label class="btn">Importer<input id="imp" type="file" accept=".json" hidden></label><button id="rst">Tout réinitialiser</button></div></div>`;
    if (Store.mode === 'sqlite') drawDb();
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

  /** Contenu de la base SQLite, statistiques de réussite et sauvegardes. */
  async function drawDb() {
    await Store.flush();
    let d;
    try { d = await (await fetch('/api/stats', { cache: 'no-store' })).json(); } catch (e) { return; }
    const box = $('#db-box');
    if (!box) return;
    const taux = d.soumissions ? Math.round((100 * d.reussies) / d.soumissions) : 0;
    const quand = (t) => new Date(t).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' });
    box.innerHTML = `<p>Tout est dans une base <b>SQLite ${esc(d.sqlite)}</b> : <code>${esc(d.db)}</code> (${Math.max(1, Math.round(d.size / 1024))} Ko). Interrogez-la dans l'<a href="#/sql">atelier SQL</a>, base « Ma progression ».</p>
      <div class="facts">${Object.entries({ exercices: 'exercices commencés', historique: 'soumissions gardées', revisions: 'exercices en révision', notes: 'notes', favoris: 'favoris' }).map(([k, l]) => `<div><b>${(d.tables[k] || 0).toLocaleString('fr-FR')}</b><span class="muted">${l}</span></div>`).join('')}<div><b>${taux} %</b><span class="muted">de soumissions réussies</span></div></div>
      ${d.modules.length ? `<div class="tbl"><table><tr><th>Module</th><th>Essais</th><th>Réussis</th><th>Taux</th></tr>${d.modules.slice(0, 8).map((m) => `<tr><td>${RD.byId[m.module] ? `<a href="#/m/${m.module}">${esc(RD.byId[m.module].title)}</a>` : esc(m.module)}</td><td>${m.essais}</td><td>${m.reussis}</td><td>${Math.round((100 * m.reussis) / m.essais)} %</td></tr>`).join('')}</table></div>` : ''}
      <h3>Sauvegardes</h3><p class="muted">Une copie est faite automatiquement chaque jour, et avant toute remise à zéro. Les 14 dernières sont gardées dans le dossier <code>sauvegardes</code>.</p>
      <div class="ex-list">${d.backups.map((b) => `<div class="ex-row"><span class="ttl">${quand(b.t)} <span class="muted">${esc(b.name)}</span></span><span class="muted">${Math.round(b.size / 1024)} Ko</span><button class="small" data-restore="${esc(b.name)}">Restaurer</button></div>`).join('') || '<p class="pad muted">Aucune sauvegarde pour l\'instant.</p>'}</div>
      <div class="row" style="margin:10px 0"><button id="bk-go">Sauvegarder maintenant</button></div>`;
    $('#bk-go').onclick = async () => { await Runner.api('/api/backup'); toast('Sauvegarde créée'); drawDb(); };
    box.querySelectorAll('[data-restore]').forEach((b) => {
      b.onclick = async () => {
        if (!confirm('Revenir à cette sauvegarde ?\n\nVotre progression actuelle sera d\'abord sauvegardée : vous pourrez y revenir.')) return;
        const r = await Runner.api('/api/restore', { name: b.dataset.restore });
        if (r.error) return toast(esc(r.error));
        localStorage.removeItem(KEY); localStorage.removeItem(PEND); location.reload();
      };
    });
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
- Chaque **module** a deux onglets : **Cours** (des leçons progressives, avec encadrés « À retenir », « Piège fréquent », « Pour bien comprendre », « Bonne pratique », « À vous ») et **Exercices**.
- Les modules de langage commencent par les **notions** (variables, conditions, boucles, fonctions, collections, erreurs, objets, mémoire…), expliquées une fois et illustrées dans chaque langage. La page [Comparer les langages](#/comparer) les met côte à côte.
- **Types d'exercices** : code corrigé par des tests, programmes complets (entrée/sortie), SQL, QCM, **terminal simulé** (Docker, Git, Linux, Kubernetes…), **fichiers de configuration** (Dockerfile, docker-compose, CI…) et **laboratoires de sécurité** (injection SQL, XSS… sur une application simulée).
- **Tester** lance les exemples visibles (gratuit). **Soumettre** lance tous les tests, y compris les tests cachés.
- **Règle des ${UNLOCK} échecs** : la solution ne se débloque qu'après ${UNLOCK} soumissions ratées (une soumission identique ne compte pas). Les **indices** sont gratuits. Réussir après avoir vu la solution rapporte la moitié des XP.

## Se déplacer vite
- **Ctrl+K** (ou **/**) : chercher un langage, une leçon, une commande, un exercice ou un message d'erreur.
- **Alt+N** et **Alt+P** : exercice suivant, exercice précédent.
- **Ctrl+Entrée** : tester. **Ctrl+Maj+Entrée** : soumettre.
- [Technologies](#/technos) : tout ce qui concerne un langage ou un outil, dans l'ordre. [Métiers](#/metiers) : la suite d'étapes qui mène à un rôle.

## Retenir pour de bon
- **Révision espacée** : un exercice réussi revient après 1, 3, 7, 16, 35 puis 90 jours. Raté en révision, il repart au début. Les exercices à revoir vous attendent dans [Révision](#/revision).
- **Notes** : chaque exercice et chaque leçon a son bloc-notes. **Favoris** : l'étoile à côté du titre.

## Le jeu
- Chaque exercice réussi rapporte des **XP** (de 5 à 35 selon le type et la difficulté), chaque leçon lue 3 XP. Les XP font monter de **niveau**.
- **Série** : nombre de jours d'affilée avec au moins une activité. **Objectif du jour** : réglable dans [mon profil](#/profil).
- **Défi du jour** : 3 exercices tirés pour vous chaque jour, +30 XP bonus si vous les terminez.
- **${Game.BADGES.length} badges** à débloquer.

## Moteurs d'exécution
| Langage | Où ça s'exécute | Installation |
|---|---|---|
| Python | serveur local (sinon Pyodide dans le navigateur) | Python 3 |
| Java, Kotlin | serveur local | JDK 17/21 (+ compilateur Kotlin) : installé tout seul si besoin, voir [Outils](#/outils) |
| C#, Go, Rust, C, C++, Dart, Bash | serveur local | installé tout seul si besoin, voir [Outils](#/outils) |
| HTML et CSS | navigateur (aperçu en direct) | rien |
| SQL | navigateur (SQLite compilé en WebAssembly) | rien |
| JavaScript, TypeScript, React, Angular | navigateur (Web Worker) | rien |

Lancez **Lancer.bat** (ou \`python server.py\`) : la plateforme s'ouvre sur http://127.0.0.1:8765. Le serveur n'écoute que sur votre machine.

## Sans Internet
Tout fonctionne hors ligne : cours, exercices, bibliothèque, éditeur et moteurs d'exécution sont sur votre disque. Une connexion ne sert qu'à installer un compilateur manquant. L'état exact est affiché dans [Outils et hors ligne](#/outils).

## Vos données
La progression est enregistrée dans une base **SQLite** (\`progression.db\`, à côté de server.py) : exercices et code écrit, historique des soumissions, révisions, notes, favoris, activité. Une sauvegarde est faite chaque jour. Export, restauration et statistiques : [Profil et données](#/profil). Vous pouvez aussi interroger la base vous-même dans l'[atelier SQL](#/sql).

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
    setNav('aide'); renderSidebar();
    const list = Object.values(RD.ex).filter((e) => isCode(e) || isSim(e) || e.run);
    const kinds = ['', ...Object.keys(Harness.LANGS), 'simulations'];
    main.innerHTML = `<div class="page"><h1>Vérification des solutions</h1><p class="muted">Exécute chaque solution de référence contre tous ses tests (${list.length} exercices). La progression n'est pas modifiée.</p>
      <div class="row"><select id="stl">${kinds.map((k) => `<option value="${k}">${k || 'Tous'}</option>`).join('')}${RD.modules.map((m) => `<option value="m:${m.id}">module : ${esc(m.id)}</option>`).join('')}</select><button class="primary" id="st-go">Lancer</button><span id="st-prog"></span></div><div id="st-out" style="margin-top:12px"></div></div>`;
    $('#st-go').onclick = async () => {
      const only = $('#stl').value;
      const todo = list.filter((e) => !only || (only === 'simulations' ? isSim(e) : only.startsWith('m:') ? e.module === only.slice(2) : !isSim(e) && (e.run || e.lang) === only));
      const out = $('#st-out');
      out.innerHTML = '';
      let ok = 0, ko = 0, skip = 0, i = 0;
      const results = [];
      const worker = async () => {
        while (i < todo.length) {
          const ex = todo[i++];
          let sol;
          if (ex.run) {                              // « qu'affiche ce programme ? » : on l'exécute vraiment
            if (!Runner.engine(ex.run)) { skip++; continue; }
            const x = await Runner.run(ex.run, ex.code, { timeout: 15 });
            const want = [].concat(ex.ans)[0];
            if (Harness.normOut(x.stdout) === Harness.normOut(want)) ok++;
            else { ko++; results.push(ex.id); out.insertAdjacentHTML('beforeend', `<div class="box"><div class="hd">${esc(ex.id)}</div><div class="bd"><pre class="err">attendu ${esc(JSON.stringify(want))}\nobtenu  ${esc(JSON.stringify(x.stdout))}\n${esc((x.stderr || '').slice(0, 600))}</pre></div></div>`); }
            $('#st-prog').textContent = `${ok + ko + skip}/${todo.length} — ✔ ${ok}  ✘ ${ko}  (ignorés ${skip})`;
            continue;
          }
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
-- SELECT exercice, COUNT(*) AS essais, SUM(reussi) AS reussis FROM historique GROUP BY exercice ORDER BY essais DESC;
-- SELECT boite, COUNT(*) FROM revisions GROUP BY boite;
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
    main.innerHTML = `<div class="page wide"><h1>Atelier SQL <span class="tag" id="sq-ver">SQLite dans le navigateur</span></h1>
      <p class="muted">Écrivez n'importe quelle requête (SELECT, INSERT, CREATE TABLE…). La base d'exemple est <b>remise à neuf à chaque exécution</b> : expérimentez sans crainte. Choisissez « Base vide » pour créer vos propres tables${Store.mode === 'sqlite' ? ', ou « Ma progression » pour interroger vos propres données' : ''}.</p>
      <div class="row"><label>Base : <select id="sq-db">${dbs.map(([k, t]) => `<option value="${k}" ${k === dbName ? 'selected' : ''}>${esc(t)}</option>`).join('')}</select></label>
        <span class="sp"></span><button class="primary" id="sq-run">Exécuter</button></div>
      <div id="sq-schema"></div>
      <div class="sql-editor" id="ed"></div>
      <div id="sq-out" class="sql-results"><span class="muted">Les résultats s'affichent ici.</span></div></div>`;
    let bytes = null;
    const drawSchema = async () => {
      if (dbName === 'progression') {
        $('#sq-schema').innerHTML = `<div class="box"><div class="hd">🗄️ Ma progression — tables <code>exercices</code>, <code>historique</code>, <code>revisions</code>, <code>activite</code>, <code>notes</code>, <code>favoris</code>, vue <code>v_modules</code></div></div>`;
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
  /** « Vos valeurs » : {{conteneur}} dans une commande est remplacé par ce que l'utilisateur a saisi, partout. */
  const Vals = {
    KEY: 'revisiondev.valeurs',
    get() { try { return JSON.parse(localStorage.getItem(this.KEY)) || {}; } catch (e) { return {}; } },
    set(k, v) { const o = this.get(); if (v) o[k] = v; else delete o[k]; localStorage.setItem(this.KEY, JSON.stringify(o)); },
    /** Valeurs utilisées par une fiche : { cle: valeur par défaut }. */
    of(sheet) { return Object.assign({}, ...(sheet.valeurs || []).map(([k, , d]) => ({ [k]: d })), this.get()); },
    fill(txt, vals) { return String(txt).replace(/\{\{([\w-]+)\}\}/g, (m, k) => (vals[k] !== undefined ? vals[k] : m)); },
  };
  const sansAccent = (t) => String(t || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const itemTxt = (it) => sansAccent([it.t, it.quand, it.code, it.ps, it.note, it.err, it.mots].join(' '));

  function itemHtml(it, sheet, vals, anchor) {
    const v = vals || Vals.of(sheet), f = (t) => Vals.fill(t, v);
    let h = `<div class="bib-item ${it.err ? 'is-err' : ''}" ${anchor ? `id="${anchor}"` : ''} data-txt="${esc(itemTxt(it))}"><div class="bib-t">${inline(it.t)}${it.danger ? '<span class="tag red">irréversible</span>' : ''}</div>`;
    if (it.err) h += `<pre class="bib-err">${esc(it.err)}</pre>`;
    if (it.quand) h += `<div class="bib-quand">${inline(f(it.quand))}</div>`;
    if (it.code) h += codeBlock(f(it.code), it.lang || sheet.lang || 'text');
    if (it.ps) h += `<div class="bib-ps">Sous PowerShell</div>${codeBlock(f(it.ps), 'bash')}`;
    if (it.danger) h += `<div class="callout piege"><p>${inline(f(it.danger))}</p></div>`;
    if (it.note) h += `<div class="bib-note">${md(f(it.note))}</div>`;
    return h + '</div>';
  }
  const nbItems = (s) => s.groupes.reduce((a, g) => a + g.items.length, 0);

  function viewBiblio(id, anchor) {
    setNav('biblio'); renderSidebar();
    const sheets = RD.biblio;
    if (!id) {
      const total = sheets.reduce((a, s) => a + nbItems(s), 0);
      main.innerHTML = `<div class="page wide"><h1>Bibliothèque</h1>
        <p class="lead">${total.toLocaleString('fr-FR')} entrées rangées par situation. Décrivez ce que vous voulez faire, ou collez le message d'erreur affiché par votre terminal.</p>
        <input id="bq" class="big-search" type="search" aria-label="Chercher dans la bibliothèque" placeholder="annuler un commit, sauvegarder une base dans un conteneur, port is already allocated…">
        <div id="bres"></div>
        <div class="bib-cards" id="bcards">${sheets.map((s) => `<a class="bib-card" href="#/biblio/${s.id}"><b>${esc(s.titre)}</b><span class="muted">${esc(s.resume || '')}</span><span class="cnt">${nbItems(s)} entrées</span></a>`).join('')}</div></div>`;
      const q = $('#bq');
      q.oninput = () => {
        const v = sansAccent(q.value).trim().replace(/\s+/g, ' ');
        if (v.length < 2) { $('#bres').innerHTML = ''; $('#bcards').style.display = ''; return; }
        $('#bcards').style.display = 'none';
        const words = v.split(' ').filter((w) => w.length > 1 && !/^(un|une|le|la|les|des|du|de|dans|sur|et|en|the|to|is|of)$/.test(w));
        const found = [];
        for (const s of sheets) for (const g of s.groupes) for (const it of g.items) {
          const txt = itemTxt(it) + ' ' + sansAccent(g.titre + ' ' + s.titre + ' ' + (s.mots || '')), t = sansAccent(it.t), e = sansAccent(it.err);
          const hit = words.filter((w) => txt.includes(w)).length;
          // Un message d'erreur collé contient des noms propres à l'utilisateur : la moitié des mots suffit. Une phrase tolère un mot absent.
          if (!hit || hit < (e ? Math.ceil(words.length / 2) : words.length > 2 ? words.length - 1 : words.length)) continue;
          let n = hit * 4 + (hit === words.length ? 14 : 0) + words.filter((w) => t.includes(w)).length * 6 + words.filter((w) => e && e.includes(w)).length * 8;
          if (txt.includes(v)) n += 25;
          if (e && (e.includes(v) || v.includes(e))) n += 60;
          found.push({ n, it, s, g });
        }
        found.sort((a, b) => b.n - a.n);
        $('#bres').innerHTML = found.slice(0, 40).map(({ it, s, g }) => `<div class="bib-from"><a href="#/biblio/${s.id}">${esc(s.titre)}</a>, ${esc(g.titre)}</div>${itemHtml(it, s)}`).join('') || '<p class="muted">Aucune entrée. Essayez un seul mot, par exemple le nom de la commande.</p>';
      };
      q.focus();
      return;
    }
    const s = sheets.find((x) => x.id === id);
    if (!s) return viewNotFound();
    const vals = Vals.of(s);
    const groups = () => s.groupes.map((g, i) => `<section class="bib-group" id="g-${i}"><h2>${esc(g.titre)}</h2>${g.intro ? `<div class="bib-intro">${md(g.intro)}</div>` : ''}${g.items.map((it, j) => itemHtml(it, s, vals, `b-${i}-${j}`)).join('')}</section>`).join('');
    main.innerHTML = `<div class="page wide"><div class="crumbs"><a href="#/biblio">Bibliothèque</a><span>›</span><span>${esc(s.titre)}</span></div>
      <h1>${esc(s.titre)}</h1>
      <div class="bib-wrap"><nav class="bib-toc" aria-label="Sections"><input id="bq" type="search" aria-label="Filtrer cette fiche" placeholder="Filtrer cette fiche">
        ${s.groupes.map((g, i) => `<a href="javascript:void(0)" data-anchor="g-${i}">${esc(g.titre)}<span class="cnt">${g.items.length}</span></a>`).join('')}</nav>
      <div class="bib-main">${s.intro ? `<details class="bib-about" ${anchor ? '' : 'open'}><summary>Les idées à avoir en tête</summary>${md(s.intro)}</details>` : ''}
        ${s.valeurs ? `<div class="bib-vals"><b>Vos valeurs</b><span class="muted">Toutes les commandes de la page se mettent à jour : il ne reste qu'à copier.</span><div>${s.valeurs.map(([k, lab, d]) => `<label>${esc(lab)}<input type="text" data-val="${k}" value="${esc(vals[k])}" placeholder="${esc(d)}" spellcheck="false"></label>`).join('')}</div></div>` : ''}
        <div id="bgroups">${groups()}</div></div></div></div>`;
    const aller = (idEl) => { const t = document.getElementById(idEl); if (t) { t.scrollIntoView({ block: 'start' }); t.classList.add('vise'); setTimeout(() => t.classList.remove('vise'), 1600); } };
    main.querySelectorAll('[data-anchor]').forEach((a) => { a.onclick = () => aller(a.dataset.anchor); });
    const filtrer = () => {
      const v = sansAccent($('#bq').value).trim();
      main.querySelectorAll('.bib-item').forEach((d) => { d.style.display = !v || v.split(/\s+/).every((w) => d.dataset.txt.includes(w)) ? '' : 'none'; });
      main.querySelectorAll('.bib-group').forEach((g) => { g.style.display = [...g.querySelectorAll('.bib-item')].some((d) => d.style.display !== 'none') ? '' : 'none'; });
    };
    $('#bq').oninput = filtrer;
    main.querySelectorAll('[data-val]').forEach((inp) => {
      inp.oninput = () => {
        const def = s.valeurs.find((x) => x[0] === inp.dataset.val)[2], v = inp.value.trim();
        Vals.set(inp.dataset.val, v && v !== def ? v : '');
        vals[inp.dataset.val] = v || def;
        $('#bgroups').innerHTML = groups(); filtrer();
      };
    });
    if (anchor) aller('b-' + anchor);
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
1. **Lisez une leçon** (onglet Cours d'un module) : on part toujours d'un exemple concret, puis on explique.
2. **Faites les exercices** (onglet Exercices) : vous écrivez du code dans l'éditeur, puis vous cliquez sur **Tester**. La plateforme vérifie automatiquement si votre programme fait ce qui est demandé.
3. **Vous bloquez ?** Cliquez sur **Indice**. Après 10 essais ratés, la **solution** se débloque : lisez-la, comprenez-la, puis réécrivez-la vous-même.
4. **Un mot inconnu ?** Consultez le [glossaire](#/biblio/glossaire) dans la Bibliothèque.
5. **Gagnez des XP**, montez de niveau, tenez votre série de jours et relevez le défi du jour.

>? Se tromper fait partie de l'apprentissage. Les messages d'erreur ne sont pas des reproches : ce sont des indices. Chaque développeur en voit des dizaines par jour.
`)}</div>
      <h2>Choisissez votre chemin</h2>
      <div class="paths">
        <div class="path"><h3>Je n'ai jamais programmé</h3><div class="steps">
          ${step(1, 'Débuter de zéro', 'Ce qu\'est un programme, les variables, les conditions, les boucles et les fonctions, expliqués simplement, avec de tout petits exercices.', first('debuter'), 'Commencer la leçon 1')}
          ${step(2, 'Les notions avec Python', 'Le langage le plus lisible : toutes les notions (conditions, boucles, fonctions, listes, dictionnaires, erreurs, objets…), puis des centaines de problèmes classés du plus facile au plus difficile.', first('py-logic'), 'Ouvrir Python')}
          ${step(3, 'Les données avec SQL', 'Interroger une vraie base de données directement dans votre navigateur.', first('sql'), 'Ouvrir SQL')}
          ${step(4, 'Comment marche le Web', 'Navigateur, serveur, HTTP, HTML/CSS : comprendre ce qui se passe quand on ouvre un site.', first('web-concepts'), 'Ouvrir')}
        </div></div>
        <div class="path"><h3>Je connais les bases</h3><div class="steps">
          ${step(1, 'Choisir une spécialité', 'Backend (Python, Java, C#, Go), Frontend (JS, TS, React, Angular), Mobile (Flutter, Kotlin), Systèmes (C, C++, Rust), Cybersécurité ou IA.', '#/metiers', 'Voir les métiers')}
          ${step(2, 'Consolider les fondamentaux', 'Structures de données et complexité : ce que demandent les entretiens techniques.', first('ds'), 'Structures de données')}
          ${step(3, 'Relier les technologies', 'Comment un front, une API, une base, un conteneur et un pipeline s\'assemblent en une vraie application.', '#/t/liens', 'Ouvrir le parcours')}
          ${step(4, 'Passer en production', 'Docker, Linux, Git, CI/CD, Kubernetes : un terminal simulé pour pratiquer sans rien installer.', '#/t/devops', 'DevOps')}
        </div></div>
      </div></div>`;
  }

  // ======================================================================
  //  Recherche globale (Ctrl+K) : pages, technologies, leçons, commandes, exercices
  // ======================================================================
  const plain = (s) => String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const Palette = {
    index: null, sel: 0, el: null,
    build() {
      const out = [];
      const add = (g, w, t, sub, href, txt, code) => out.push({ g, w, t, sub, href, c: plain(code), k: plain(t), all: plain(t + ' ' + (sub || '') + ' ' + (txt || '')) });
      MENU.forEach(([, items]) => items.forEach(([, href, , lab]) => add('Pages', 9, lab, '', href)));
      [['Outils et hors ligne', '#/outils', 'installer moteur compilateur internet'], ['Profil et données', '#/profil', 'sauvegarde export sqlite thème objectif badges'], ['Aide', '#/aide', 'raccourcis règles'], ['Par où commencer ?', '#/commencer', 'débutant']].forEach(([t, h, x]) => add('Pages', 9, t, '', h, x));
      RD.techs.forEach((t) => add('Technologies', 10, t.nom, t.quoi, '#/tech/' + t.id, t.pour));
      RD.metiers.forEach((j) => add('Métiers', 7, j.nom, j.resume, '#/metier/' + j.id));
      RD.tracks.forEach((t) => add('Parcours', 8, t.title, t.desc, '#/t/' + t.id));
      RD.modules.forEach((m) => add('Modules', 7, m.title, trackOf(m.track).title, '#/m/' + m.id));
      RD.notions.forEach((n) => add('Notions', 6, n.titre, 'dans tous les langages', '#/comparer/' + n.id, n.resume));
      RD.modules.forEach((m) => RD.lessonsOf(m.id).forEach((l, k) => { if (!l.notion) add('Leçons', 5, l.t, m.title, `#/m/${m.id}/cours/${k}`, l.md.slice(0, 3000)); }));
      RD.biblio.forEach((s) => s.groupes.forEach((g, i) => g.items.forEach((it, j) => add('Bibliothèque', 5, it.t.replace(/[`*]/g, ''), s.titre, `#/biblio/${s.id}/${i}-${j}`, (it.quand || '') + ' ' + (it.code || '') + ' ' + (it.err || ''), Vals.fill(it.code || '', Vals.of(s)) + '\n' + (it.err || '')))));
      Object.values(RD.ex).forEach((e) => { if (!e.shared || RD.byId[e.module].id === 'py-logic') add('Exercices', 3, e.title, RD.byId[e.module].title, '#/e/' + encodeURIComponent(e.id)); });
      this.index = out;
    },
    search(q) {
      const phrase = plain(q).trim().replace(/\s+/g, ' '), words = phrase.split(' ').filter(Boolean);
      if (!words.length) return [];
      const res = [];
      for (const o of this.index) {
        if (!words.every((w) => o.all.includes(w))) continue;
        let s = o.w;
        words.forEach((w) => { if (o.k === w) s += 40; else if (o.k.startsWith(w)) s += 18; else if (new RegExp('(^|[^a-z0-9])' + w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).test(o.k)) s += 12; else if (o.k.includes(w)) s += 6; });
        if (phrase.length > 2) {                      // une commande ou un message d'erreur collé tel quel passe devant
          if (o.c.startsWith(phrase)) s += 45; else if (o.c.includes(phrase)) s += 26;
          if (words.length > 1 && o.k.includes(phrase)) s += 20;
        }
        res.push({ o, s });
      }
      res.sort((a, b) => b.s - a.s);
      const per = {}, out = [];
      for (const r of res) { per[r.o.g] = (per[r.o.g] || 0) + 1; if (per[r.o.g] <= 7) out.push(r.o); if (out.length >= 40) break; }
      const order = [...new Set(out.map((o) => o.g))];
      return order.flatMap((g) => out.filter((o) => o.g === g));
    },
    open() {
      if (this.el) return;
      if (!this.index) this.build();
      const d = document.createElement('div');
      d.className = 'pal-bg';
      d.innerHTML = `<div class="pal" role="dialog" aria-modal="true" aria-label="Recherche"><div class="pal-in">${ic('search', 18)}<input id="pal-q" type="text" placeholder="Un langage, une commande, une leçon, un message d'erreur…" autocomplete="off" spellcheck="false" aria-label="Rechercher"><kbd>Échap</kbd></div><div class="pal-res" id="pal-res"></div></div>`;
      document.body.appendChild(d);
      this.el = d;
      const inp = d.querySelector('input'), box = d.querySelector('#pal-res');
      let list = [];
      const draw = () => {
        const q = inp.value.trim();
        list = q ? this.search(q) : this.index.filter((o) => o.g === 'Technologies').slice(0, 24);
        this.sel = Math.min(this.sel, Math.max(0, list.length - 1));
        let g = null;
        box.innerHTML = list.map((o, i) => `${o.g !== g ? `<div class="pal-g">${(g = o.g)}</div>` : ''}<a href="${o.href}" data-i="${i}" class="${i === this.sel ? 'on' : ''}"><span>${esc(o.t)}</span><span class="muted">${esc((o.sub || '').slice(0, 80))}</span></a>`).join('') || '<p class="muted pad">Aucun résultat. Essayez un mot plus court.</p>';
      };
      const move = (n) => { this.sel = (this.sel + n + list.length) % (list.length || 1); draw(); const on = box.querySelector('.on'); if (on) on.scrollIntoView({ block: 'nearest' }); };
      inp.oninput = () => { this.sel = 0; draw(); };
      inp.onkeydown = (e) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); move(1); }
        if (e.key === 'ArrowUp') { e.preventDefault(); move(-1); }
        if (e.key === 'Enter' && list[this.sel]) { location.hash = list[this.sel].href; this.close(); }
        if (e.key === 'Escape') this.close();
      };
      d.onclick = (e) => { if (e.target === d || e.target.closest('a')) setTimeout(() => this.close(), 0); };
      this.sel = 0; draw(); inp.focus();
    },
    close() { if (this.el) { this.el.remove(); this.el = null; } },
  };

  // ======================================================================
  //  Routeur
  // ======================================================================
  function route() {
    let h = location.hash.replace(/^#\/?/, '');
    try { h = decodeURIComponent(h); } catch (e) { /* adresse mal formée : on la garde telle quelle */ }
    const parts = h.split('/');
    main.scrollTop = 0;
    Rev.id = null;
    if (!h) return viewDashboard();
    switch (parts[0]) {
      case 'parcours': return viewTracks();
      case 'technos': return viewTechs();
      case 'tech': return viewTech(parts[1]);
      case 'metiers': return viewJobs();
      case 'metier': return viewJob(parts[1]);
      case 'r': return viewExercise(parts.slice(1).join('/'), true);
      case 't': return viewTrack(parts[1]);
      case 'm': return viewModule(parts[1], parts[2], parts[3]);
      case 'biblio': return viewBiblio(parts[1], parts[2]);
      case 'sql': return viewSqlSandbox();
      case 'commencer': return viewStart();
      case 'e': return viewExercise(parts.slice(1).join('/'));
      case 'revision': return viewRevision();
      case 'sandbox': return viewSandbox(parts[1]);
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
    'debuter', 'debuter-lire', 'debuter-defis', 'py-logic', 'py-lang', 'java-logic', 'java-lang', 'csharp-logic', 'csharp-lang', 'go-logic', 'go-lang', 'backend-concepts', 'api-pratique', 'ds', 'ds-code', 'complexite', 'architecture', 'reseaux', 'reseau-pratique', 'deploiement', 'technos',
    'html-css', 'web-concepts', 'js-logic', 'js-lang', 'ts-logic', 'ts', 'react', 'angular',
    'dart-logic', 'dart-lang', 'flutter', 'kotlin-logic', 'kotlin-lang',
    'archi', 'c-logic', 'c-lang', 'memoire-c', 'cpp-logic', 'cpp-lang', 'rust-logic', 'rust-lang', 'os', 'embarque',
    'linux', 'bash', 'git', 'docker-cli', 'dockerfile', 'compose', 'docker-sql', 'cicd', 'k8s', 'cloud',
    'cyber-bases', 'cyber-web', 'cyber-crypto', 'cyber-defense', 'cyber-journaux', 'cyber-reseau', 'cyber-pentest',
    'ia-maths', 'ia-ml', 'ia-dl', 'ia-entrainement', 'ia-llm', 'ia-outils',
    'carte', 'communication', 'bout-en-bout', 'piles', 'avenir',
  ];
  const rang = (m) => { const i = ORDRE.indexOf(m.id); return i < 0 ? 999 : i; };
  RD.modules = RD.modules.map((m, i) => ({ m, i })).sort((a, b) => rang(a.m) - rang(b.m) || a.i - b.i).map((x) => x.m);
  RD.applyExplain();

  window.addEventListener('hashchange', route);
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', applyTheme);
  applyTheme();
  Runner.init().then(() => Store.init()).then(() => {
    bindShell(); applyTheme(); renderEngines();
    Game.checkBadges(true); save();
    renderPlayer(); route();
  });
  window.RDApp = { get P() { return P; }, md, route, Game, Store };
})();
