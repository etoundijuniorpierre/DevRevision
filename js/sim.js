/* RévisionDev — exercices simulés (aucune installation nécessaire).
 *  kind 'cmd'    : écrire une ou plusieurs commandes (docker, git, linux, kubectl, npm…). Les options peuvent être dans n'importe quel ordre.
 *                  { ans: ['docker run -d -p 8080:80 --name web nginx', ...variantes acceptées], out: 'sortie simulée affichée en cas de réussite' }
 *  kind 'file'   : écrire un fichier (Dockerfile, docker-compose.yml, workflow CI, nginx.conf…), vérifié par des règles.
 *                  { fmt: 'dockerfile'|'yaml'|'nginx'|'ini'|'text', checks: [{ re: 'regex', label: 'ce qui est vérifié', not?: true }] }
 *  kind 'inject' : laboratoire de sécurité sur une application volontairement vulnérable, simulée dans le navigateur.
 *                  { lab: 'sql'|'xss'|'cmd'|'path', tpl: '... {login} ...', fields: ['login'], db?: 'schéma SQL', win: {...} }
 */
(function () {
  // ---------- découpage d'une ligne de commande ----------
  function tokenize(line) {
    const out = [];
    let cur = '', q = null, has = false;
    for (let i = 0; i < line.length; i++) {
      const c = line[i];
      if (q) { if (c === q) q = null; else cur += c; continue; }
      if (c === '"' || c === "'") { q = c; has = true; continue; }
      if (/\s/.test(c)) { if (cur || has) out.push(cur); cur = ''; has = false; continue; }
      cur += c;
    }
    if (cur || has) out.push(cur);
    return out;
  }
  // options qui attendent une valeur, par outil
  const VALUED = {
    // docker et git : une même option courte change de sens selon la sous-commande (docker build -t nom, docker run -t = terminal)
    docker: { '*': '--name --publish --env --volume --tag --file --workdir --user --network --net --restart --env-file --memory --cpus --label --format --filter --mount --entrypoint --hostname --platform --build-arg --target --since --tail --until --link --driver --subnet --gateway --output --project-name --scale --log-driver --health-cmd --signal --time',
      build: '-t -f', compose: '-f -p', run: '-p -e -v -w -u -l -m -c', create: '-p -e -v -w -u -l -m -c', exec: '-e -w -u', save: '-o', logs: '-n', tag: '', network: '', volume: '' },
    git: { '*': '--message --branch --author --date --depth --onto --format --pretty --since --until --grep --set-upstream-to --origin --config',
      '': '-C -c', commit: '-m -C -c', merge: '-m', tag: '-m', stash: '-m', checkout: '-b -B', switch: '-c -C', log: '-n -S -L', branch: '-u', clone: '-b -o', revert: '-m' },
    kubectl: '-n -f -o -l -c -i --namespace --filename --output --selector --image --replicas --port --target-port --type --name --container --from-literal --from-file --context --cluster --record --to-revision --timeout --dry-run --overrides',
    npm: '--prefix --registry --tag -w --workspace',
    pip: '-r -c -t -e --requirement --target --index-url --extra-index-url',
    ssh: '-p -i -l -L -R -D -o -F -J',
    scp: '-P -i -o -F',
    curl: '-X -H -d -o -u -A -e -b -c -F -w --request --header --data --data-raw --output --user --user-agent --form --max-time -m --connect-timeout --cacert --cert',
    chmod: '', chown: '',
    find: '-name -iname -type -size -mtime -mmin -user -group -perm -maxdepth -mindepth -exec -newer -path -regex',
    grep: '-e -f -A -B -C -m --include --exclude --exclude-dir --color',
    tar: '-f -C --exclude',
    ps: '-o -p -u -C --sort',
    psql: '-U -d -h -p -c -f --username --dbname --host --port --command --file',
    mysql: '-u -p -h -P -D -e --user --host --port --database --execute',
    pg_dump: '-U -d -h -p -f -F -t -n --username --dbname --file --format --table',
    sed: '-e -f', awk: '-F -f -v', head: '-n -c', tail: '-n -c', sort: '-k -t -o', cut: '-d -f -c', xargs: '-n -I -P',
    useradd: '-m -s -g -G -d -u -c', usermod: '-a -G -g -s -d -L -U', systemctl: '', journalctl: '-u -n --since --until -p',
    nmap: '-p -oN -oX -oG --top-ports -T --script', openssl: '-in -out -inkey -key -days -subj -newkey -keyout -k -pass -md -connect -servername',
    terraform: '-var -var-file -target -out -chdir', ansible: '-i -m -a -u -b --become', 'ansible-playbook': '-i -l -t -e -u --tags --limit --extra-vars',
    helm: '-n -f -f --namespace --values --set --version --create-namespace', aws: '--region --profile --output --bucket --key --body --query',
    'ssh-keygen': '-t -b -C -f -N', tcpdump: '-i -w -r -c -s', gobuster: '-u -w -x -t -o', nikto: '-h -host -p -o', john: '--wordlist --format',
    hashcat: '-m -a -o', dig: '-t -p', nc: '-w', sqlmap: '-u -p -D -T --data --dbms --level --risk', gpg: '-r -o -u --recipient --output',
    'fail2ban-client': '', whois: '-h', ffuf: '-u -w -mc -fc', searchsploit: '',
    ufw: '', ip: '', ss: '', iptables: '-A -I -D -p -s -d -j -i -o --dport --sport -m --state -P -t',
  };
  const ALIAS = {
    docker: { '--detach': '-d', '--interactive': '-i', '--tty': '-t', '--publish': '-p', '--env': '-e', '--volume': '-v', '--name': '--name', '--file': '-f', '--tag': '-t', '--all': '-a', '--force': '-f', '--quiet': '-q', '--follow': '-f', '--workdir': '-w', '--user': '-u', '--net': '--network' },
    git: { '--message': '-m', '--all': '-a', '--verbose': '-v', '--force': '-f', '--set-upstream': '-u', '--branch': '-b', '--global': '--global' },
    kubectl: { '--namespace': '-n', '--filename': '-f', '--output': '-o', '--selector': '-l', '--container': '-c' },
    npm: { '--save-dev': '-D', 'i': 'install', '--global': '-g' },
    pip: { '--requirement': '-r', '--upgrade': '-U' },
    curl: { '--request': '-X', '--header': '-H', '--data': '-d', '--output': '-o', '--user': '-u', '--include': '-i', '--location': '-L', '--silent': '-s', '--verbose': '-v' },
    grep: { '--recursive': '-r', '--ignore-case': '-i', '--line-number': '-n', '--count': '-c', '--invert-match': '-v' },
    psql: { '--username': '-U', '--dbname': '-d', '--host': '-h', '--port': '-p', '--command': '-c', '--file': '-f' },
    mysql: { '--user': '-u', '--host': '-h', '--port': '-P', '--database': '-D', '--execute': '-e' },
    pg_dump: { '--username': '-U', '--dbname': '-d', '--file': '-f', '--format': '-F', '--table': '-t' },
    helm: { '--namespace': '-n', '--values': '-f' },
  };
  // sous-commandes à deux mots (docker compose up, docker image ls…) : rien de spécial, ce sont des arguments positionnels
  function parseCmd(tokens) {
    if (!tokens.length) return null;
    let tool = tokens[0];
    const pos = [], flags = [];
    if (tool === 'sudo' && tokens.length > 1) { tokens = tokens.slice(1); tool = tokens[0]; }
    const V = VALUED[tool] || '';
    const set = (x) => new Set((x || '').split(/\s+/).filter(Boolean));
    const isValued = (flag, name) => {
      if (typeof V === 'string') { const v = set(V); return v.has(flag) || v.has(name); }
      const v = set(V['*'] + ' ' + (pos.length ? V[pos[0]] || '' : V[''] || ''));
      return v.has(flag) || v.has(name);
    };
    const alias = ALIAS[tool] || {};
    let endOpts = false;
    for (let i = 1; i < tokens.length; i++) {
      let t = tokens[i];
      if (endOpts || !/^-/.test(t) || t === '-') { pos.push(alias[t] && !/^-/.test(t) ? alias[t] : t); continue; }
      if (t === '--') { endOpts = true; continue; }
      let val = null;
      const eq = t.indexOf('=');
      if (/^--/.test(t) && eq > 0) { val = t.slice(eq + 1); t = t.slice(0, eq); }
      const name = alias[t] || t;
      if (val === null && isValued(t, name) && i + 1 < tokens.length) val = tokens[++i];
      if (val === null && /^-[a-zA-Z]{2,}$/.test(t) && !isValued(t, name)) {
        // options courtes groupées : -it, -rf, -la…  (la dernière peut attendre une valeur : -itp 80:80 est rare, on ignore)
        t.slice(1).split('').forEach((ch) => flags.push((alias['-' + ch] || '-' + ch) + '='));
        continue;
      }
      flags.push(name + '=' + (val === null ? '' : val));
    }
    // dans docker run/exec et kubectl exec, ce qui suit l'image (ou --) est la commande du conteneur : l'ordre compte
    return { tool, pos, flags: flags.sort() };
  }
  const splitCommands = (s) => s.replace(/\\\n/g, ' ').split(/\n|&&|;(?=\s)/).map((x) => x.trim()).filter((x) => x && !x.startsWith('#'));
  function sameCmd(a, b) {
    return a && b && a.tool === b.tool && a.pos.join('\u0001') === b.pos.join('\u0001') && a.flags.join('\u0001') === b.flags.join('\u0001');
  }
  function checkCmd(ex, input) {
    const got = splitCommands(input).map((l) => parseCmd(tokenize(l)));
    if (!got.length) return { pass: false, why: 'Aucune commande saisie.' };
    for (const ans of [].concat(ex.ans)) {
      const want = splitCommands(ans).map((l) => parseCmd(tokenize(l)));
      if (want.length === got.length && want.every((w, i) => sameCmd(w, got[i]))) return { pass: true };
    }
    // diagnostic : comparer avec la première réponse attendue
    const want = splitCommands([].concat(ex.ans)[0]).map((l) => parseCmd(tokenize(l)));
    if (want.length !== got.length) return { pass: false, why: `Nombre de commandes : ${got.length} au lieu de ${want.length}.` };
    for (let i = 0; i < want.length; i++) {
      const w = want[i], g = got[i];
      const n = want.length > 1 ? ` (commande ${i + 1})` : '';
      if (!g) return { pass: false, why: 'Commande vide' + n };
      if (w.tool !== g.tool) return { pass: false, why: `Le programme lancé n'est pas le bon${n} : « ${g.tool} ».` };
      if (w.pos[0] !== g.pos[0]) return { pass: false, why: `La sous-commande n'est pas la bonne${n} : « ${g.pos[0] || '(aucune)'} ».` };
      const missing = w.flags.filter((f) => !g.flags.includes(f)).map((f) => f.replace(/=$/, '').replace('=', ' '));
      const extra = g.flags.filter((f) => !w.flags.includes(f)).map((f) => f.replace(/=$/, '').replace('=', ' '));
      if (missing.length) return { pass: false, why: `Il manque une option, ou sa valeur n'est pas la bonne${n}. ${extra.length ? 'Option en trop ou différente : ' + extra.join(', ') + '.' : ''}` };
      if (extra.length) return { pass: false, why: `Option en trop${n} : ${extra.join(', ')}.` };
      if (w.pos.join(' ') !== g.pos.join(' ')) return { pass: false, why: `Les arguments ne sont pas les bons${n} (nom, image, fichier, ordre…).` };
    }
    return { pass: false, why: 'Commande différente de celle attendue.' };
  }

  // ---------- fichiers de configuration ----------
  function checkFile(ex, text) {
    return ex.checks.map((c) => {
      const re = new RegExp(c.re, c.flags || 'im');
      const found = re.test(text);
      const pass = c.not ? !found : found;
      return { pass, label: c.label, why: pass ? '' : c.why || '' };
    });
  }

  // ---------- laboratoires de sécurité ----------
  function fill(tpl, vals) { return tpl.replace(/\{(\w+)\}/g, (m, k) => (vals[k] != null ? vals[k] : '')); }
  async function checkInject(ex, vals) {
    const built = fill(ex.tpl, vals);
    if (ex.lab === 'sql') {
      const r = await Runner.sql(ex.db, built);
      const rows = r.results && r.results.length ? r.results[r.results.length - 1] : null;
      let pass = false;
      if (!r.error) {
        if (ex.win.rowsMin != null) pass = !!rows && rows.values.length >= ex.win.rowsMin;
        if (ex.win.contains != null) pass = !!r.results && r.results.some((rs) => rs.values.some((row) => row.some((v) => String(v) === ex.win.contains)));
        if (ex.win.check) {
          const c = await Runner.sql(ex.db, built + ';\n' + ex.win.check);
          const last = c.results && c.results[c.results.length - 1];
          pass = !c.error && !!last && last.values.length && Number(last.values[0][0]) === Number(ex.win.expect);
        }
      }
      return { pass, built, result: r };
    }
    if (ex.lab === 'xss') {
      const doc = new DOMParser().parseFromString(built, 'text/html');
      const bad = [...doc.querySelectorAll('*')].some((el) => el.tagName === 'SCRIPT' || [...el.attributes].some((a) => /^on/i.test(a.name) || /^\s*javascript:/i.test(a.value)));
      return { pass: bad, built };
    }
    if (ex.lab === 'cmd') {
      // la commande est passée à un shell : on regarde si l'entrée enchaîne une 2e commande
      const inj = /(;|&&|\|\||\||`|\$\()\s*(\w[\w./-]*)/.exec(vals[ex.fields[0]] || '');
      const pass = !!inj && (!ex.win.cmd || new RegExp(ex.win.cmd).test((vals[ex.fields[0]] || '').slice(inj.index)));
      return { pass, built };
    }
    if (ex.lab === 'path') {
      const parts = [];
      built.split('/').forEach((p) => { if (p === '..') parts.pop(); else if (p && p !== '.') parts.push(p); });
      const finalPath = '/' + parts.join('/');
      return { pass: finalPath === ex.win.path, built: built + '  →  ' + finalPath };
    }
    return { pass: false, built };
  }

  async function test(ex, code) {
    if (ex.kind === 'cmd') {
      const r = checkCmd(ex, code);
      return { grades: [{ pass: r.pass, label: 'Commande', why: r.why }], sim: true, out: r.pass ? ex.out : null };
    }
    if (ex.kind === 'file') return { grades: checkFile(ex, code), sim: true };
    if (ex.kind === 'inject') {
      let vals = {};
      try { vals = JSON.parse(code); } catch (e) { vals = {}; }
      const r = await checkInject(ex, vals);
      return { grades: [{ pass: r.pass, label: 'Objectif du laboratoire', why: r.pass ? '' : 'L\'attaque n\'a pas atteint son objectif.' }], sim: true, built: r.built, result: r.result };
    }
    return { grades: null, stderr: 'type inconnu' };
  }

  window.Sim = { test, tokenize, parseCmd, checkCmd, checkFile, checkInject, fill };
})();
