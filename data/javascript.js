(function () {
  const R = String.raw;

  RD.coreModule({
    id: 'js-logic', track: 'frontend', title: 'JavaScript — Logique & algorithmes', lang: 'javascript',
    intro: 'La logique de programmation en JavaScript moderne (ES2020+). Le code s\'exécute directement dans votre navigateur.',
    cours: R`
## JavaScript en une page
| Notion | Syntaxe |
|---|---|
| Variables | ´const x = 5;´ (non réassignable), ´let i = 0;´ — évitez ´var´ |
| Égalité | toujours ´===´ et ´!==´ (pas de conversion implicite) |
| Fonctions | ´function f(a, b = 0) { }´, ´const g = (x) => x * 2;´ |
| Tableaux | ´push´, ´pop´, ´slice´, ´splice´, ´includes´, ´indexOf´, ´[...a]´ (copie) |
| Fonctions de tableau | ´map´, ´filter´, ´reduce´, ´find´, ´some´, ´every´, ´sort((a, b) => a - b)´ |
| Objets | ´{ nom: 'Ana' }´, ´obj.nom´, ´Object.keys(o)´, ´Object.entries(o)´ |
| Map / Set | ´new Map()´ (clés de tout type), ´new Set(tab)´ (valeurs uniques) |
| Chaînes | ´s.length´, ´s.split('')´, ´s.toLowerCase()´, ´s.slice(1)´, gabarits ´´ ´$` + '{x}' + R`´ ´´ |
| Nombres | division réelle : ´Math.floor(a / b)´ pour la division entière, ´Math.trunc´ |

## Pièges fréquents
- ´[10, 9, 1].sort()´ donne ´[1, 10, 9]´ : le tri par défaut compare des **chaînes**. Utilisez ´sort((a, b) => a - b)´.
- ´0.1 + 0.2 !== 0.3´ (virgule flottante).
- ´typeof null === 'object'´, ´NaN !== NaN´ (utilisez ´Number.isNaN´).
- Copier un tableau : ´[...a]´ ; un objet : ´{ ...o }´ (copie **superficielle**).
`,
  });

  RD.module({
    id: 'js-lang', track: 'frontend', title: 'JavaScript — Langage avancé & asynchrone', lang: 'javascript',
    intro: 'Fermetures, ´this´, classes, prototypes, programmation fonctionnelle, promesses et ´async/await´ : les notions qui reviennent en entretien et au quotidien en front.',
    cours: R`
## Portée et fermetures
Une **fermeture** (closure) est une fonction qui garde l'accès aux variables de la portée où elle a été créée, même après la fin de cette portée.
´´´js
function compteur() {
  let n = 0;               // variable « privée »
  return () => ++n;
}
const c = compteur(); c(); c(); // 2
´´´

## this
- Dans une méthode appelée par ´obj.m()´, ´this´ vaut ´obj´.
- Une fonction détachée (´const f = obj.m; f()´) perd son ´this´ → ´bind´, ou fonction fléchée.
- Les **fonctions fléchées** n'ont pas leur propre ´this´ : elles utilisent celui de la portée englobante.

## Classes
´´´js
class Compte {
  #solde = 0;                       // champ privé
  static banque = 'RD';             // membre statique
  constructor(titulaire) { this.titulaire = titulaire; }
  get solde() { return this.#solde; }
  deposer(m) { if (m <= 0) throw new Error('montant'); this.#solde += m; }
}
class CompteEpargne extends Compte { constructor(t, taux) { super(t); this.taux = taux; } }
´´´

## Asynchrone
JavaScript est **monothread** avec une **boucle d'événements**. Les opérations longues (réseau, minuteurs) sont asynchrones.
´´´js
const attendre = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function charger() {
  try {
    const [a, b] = await Promise.all([fetchA(), fetchB()]);  // en parallèle
    return a + b;
  } catch (e) {
    console.error('échec', e);
  }
}
´´´
- ´Promise.all´ échoue dès qu'une promesse échoue ; ´Promise.allSettled´ attend tout ; ´Promise.race´ prend la première ; ´Promise.any´ la première réussie.
- Ordre d'exécution : code synchrone → **microtâches** (promesses) → **macrotâches** (setTimeout).

## Programmation fonctionnelle
Fonctions pures, immutabilité, fonctions d'ordre supérieur (´map´, ´filter´, ´reduce´), composition, curryfication.

> Dans les vérifications, ´raises(() => ...)´ renvoie le nom de l'erreur levée (´'Error'´, ´'TypeError'´…) ou ´'none'´, et ´sleep(ms)´ attend.
`,
    exercises: [
      { title: 'Fermeture : compteur privé', lvl: 1, kind: 'checks',
        desc: '`creerCompteur(depart = 0)` renvoie un objet `{ incrementer, decrementer, valeur }` (trois fonctions). La valeur n\'est pas accessible directement : elle vit dans la fermeture.',
        starter: R`function creerCompteur(depart = 0) {
  // À vous de jouer !
}
`,
        sol: R`function creerCompteur(depart = 0) {
  let n = depart;
  return {
    incrementer: () => ++n,
    decrementer: () => --n,
    valeur: () => n,
  };
}
`,
        checks: [{ p: 'const c = creerCompteur();\nc.incrementer(); c.incrementer();', e: 'c.valeur()', x: 2 }, { p: 'const c = creerCompteur(10);\nc.decrementer();', e: 'c.valeur()', x: 9 },
          { p: 'const a = creerCompteur(); const b = creerCompteur();\na.incrementer();', e: 'b.valeur()', x: 0, label: 'compteurs indépendants' }, { e: 'creerCompteur(5).n', x: null, label: 'pas d\'accès direct à la valeur' }] },

      { title: 'reduce : total d\'un panier', lvl: 1, kind: 'checks',
        desc: '`totalPanier(articles)` : chaque article est `{ nom, prix, qte }`. Renvoyez le total arrondi à 2 décimales, avec `reduce`.',
        starter: R`function totalPanier(articles) {
}
`,
        sol: R`function totalPanier(articles) {
  const t = articles.reduce((s, a) => s + a.prix * a.qte, 0);
  return Math.round(t * 100) / 100;
}
`,
        checks: [{ e: "totalPanier([{ nom: 'stylo', prix: 1.2, qte: 3 }, { nom: 'cahier', prix: 2.5, qte: 2 }])", x: 8.6 }, { e: 'totalPanier([])', x: 0 }, { e: "totalPanier([{ nom: 'x', prix: 0.1, qte: 3 }])", x: 0.3 }] },

      { title: 'filter + map : produits disponibles', lvl: 1, kind: 'checks',
        desc: '`nomsDisponibles(produits)` renvoie les noms (en majuscules) des produits dont `stock > 0`, triés par prix croissant. Enchaînez `filter`, `sort` et `map` sans modifier le tableau d\'entrée.',
        starter: R`function nomsDisponibles(produits) {
}
`,
        sol: R`function nomsDisponibles(produits) {
  return produits
    .filter((p) => p.stock > 0)
    .sort((a, b) => a.prix - b.prix)
    .map((p) => p.nom.toUpperCase());
}
`,
        checks: [{ e: "nomsDisponibles([{ nom: 'b', prix: 5, stock: 1 }, { nom: 'a', prix: 2, stock: 0 }, { nom: 'c', prix: 1, stock: 4 }])", x: ['C', 'B'] }, { e: 'nomsDisponibles([])', x: [] },
          { p: "const src = [{ nom: 'z', prix: 9, stock: 1 }, { nom: 'y', prix: 1, stock: 1 }];\nnomsDisponibles(src);", e: 'src.map((p) => p.nom)', x: ['z', 'y'], label: 'entrée inchangée' }] },

      { title: 'Déstructuration et valeurs par défaut', lvl: 1, kind: 'checks',
        desc: '`presenter({ nom, age = 18, ville = \'inconnue\' })` renvoie `"Ana, 18 ans, inconnue"`. Utilisez la déstructuration dans les paramètres et un gabarit (template literal).',
        starter: R`function presenter(personne) {
}
`,
        sol: "function presenter({ nom, age = 18, ville = 'inconnue' }) {\n  return `${nom}, ${age} ans, ${ville}`;\n}\n",
        checks: [{ e: "presenter({ nom: 'Ana' })", x: 'Ana, 18 ans, inconnue' }, { e: "presenter({ nom: 'Bob', age: 40, ville: 'Lyon' })", x: 'Bob, 40 ans, Lyon' }, { e: "presenter({ nom: 'Cid', ville: 'Douala' })", x: 'Cid, 18 ans, Douala' }] },

      { title: 'Spread et rest', lvl: 1, kind: 'checks',
        desc: '`fusionner(...objets)` fusionne un nombre quelconque d\'objets (le dernier gagne en cas de conflit) sans modifier les originaux. `maxDe(...nombres)` renvoie le maximum (`-Infinity` si aucun… renvoyez `null` à la place).',
        starter: R`function fusionner(...objets) {
}

function maxDe(...nombres) {
}
`,
        sol: R`function fusionner(...objets) {
  return objets.reduce((acc, o) => ({ ...acc, ...o }), {});
}

function maxDe(...nombres) {
  return nombres.length ? Math.max(...nombres) : null;
}
`,
        checks: [{ e: 'fusionner({ a: 1, b: 2 }, { b: 3 }, { c: 4 })', x: { a: 1, b: 3, c: 4 } }, { p: 'const o = { a: 1 };\nfusionner(o, { a: 2 });', e: 'o', x: { a: 1 } }, { e: 'maxDe(3, 9, 2)', x: 9 }, { e: 'maxDe()', x: null }] },

      { title: 'Grouper par clé', lvl: 2, kind: 'checks',
        desc: '`grouperPar(liste, cle)` renvoie un objet `valeur de la clé → tableau des éléments`.',
        starter: R`function grouperPar(liste, cle) {
}
`,
        sol: R`function grouperPar(liste, cle) {
  return liste.reduce((acc, x) => {
    (acc[x[cle]] ||= []).push(x);
    return acc;
  }, {});
}
`,
        checks: [{ e: "grouperPar([{ n: 'a', t: 1 }, { n: 'b', t: 2 }, { n: 'c', t: 1 }], 't')", x: { 1: [{ n: 'a', t: 1 }, { n: 'c', t: 1 }], 2: [{ n: 'b', t: 2 }] } }, { e: "grouperPar([], 'x')", x: {} }] },

      { title: 'Object.entries / fromEntries', lvl: 1, kind: 'checks',
        desc: '`inverserObjet(obj)` échange clés et valeurs : `{ a: \'x\', b: \'y\' }` → `{ x: \'a\', y: \'b\' }`.',
        starter: R`function inverserObjet(obj) {
}
`,
        sol: R`function inverserObjet(obj) {
  return Object.fromEntries(Object.entries(obj).map(([k, v]) => [v, k]));
}
`,
        checks: [{ e: "inverserObjet({ a: 'x', b: 'y' })", x: { x: 'a', y: 'b' } }, { e: 'inverserObjet({})', x: {} }, { e: 'inverserObjet({ un: 1 })', x: { 1: 'un' } }] },

      { title: 'this et bind', lvl: 2, kind: 'checks',
        desc: '`creerPersonne(nom)` renvoie un objet avec une propriété `nom` et une méthode **classique** `saluer()` qui renvoie `"Bonjour, je suis <nom>"` en utilisant `this`. Écrivez aussi `detacher(obj, methode)` qui renvoie la méthode **liée** à l\'objet (elle doit fonctionner même appelée seule).',
        hint: '`fonction.bind(objet)` renvoie une nouvelle fonction dont `this` est fixé.',
        starter: R`function creerPersonne(nom) {
}

function detacher(obj, methode) {
}
`,
        sol: R`function creerPersonne(nom) {
  return {
    nom,
    saluer() {
      return 'Bonjour, je suis ' + this.nom;
    },
  };
}

function detacher(obj, methode) {
  return obj[methode].bind(obj);
}
`,
        checks: [{ e: "creerPersonne('Ana').saluer()", x: 'Bonjour, je suis Ana' }, { p: "const p = creerPersonne('Bob');\nconst f = detacher(p, 'saluer');", e: 'f()', x: 'Bonjour, je suis Bob' },
          { p: "const p = creerPersonne('Cid');\np.nom = 'Zoé';", e: 'p.saluer()', x: 'Bonjour, je suis Zoé', label: 'saluer lit this.nom à chaque appel' }] },

      { title: 'Classes et héritage', lvl: 1, kind: 'checks',
        desc: 'Classe `Animal(nom)` avec `parler()` → `"..."` et un **getter** `description` → `"<nom> : <parler()>"`. `Chien` et `Chat` héritent et redéfinissent `parler()` (`"Wouf"`, `"Miaou"`). Méthode statique `Animal.creer(type, nom)`.',
        starter: R`class Animal {
  constructor(nom) {
    this.nom = nom;
  }
}
`,
        sol: R`class Animal {
  constructor(nom) {
    this.nom = nom;
  }
  parler() {
    return '...';
  }
  get description() {
    return this.nom + ' : ' + this.parler();
  }
  static creer(type, nom) {
    if (type === 'chien') return new Chien(nom);
    if (type === 'chat') return new Chat(nom);
    return new Animal(nom);
  }
}

class Chien extends Animal {
  parler() { return 'Wouf'; }
}

class Chat extends Animal {
  parler() { return 'Miaou'; }
}
`,
        checks: [{ e: "new Chien('Rex').description", x: 'Rex : Wouf' }, { e: "Animal.creer('chat', 'Tom').parler()", x: 'Miaou' }, { e: "Animal.creer('chat', 'Tom') instanceof Animal", x: true }, { e: "new Animal('X').description", x: 'X : ...' }] },

      { title: 'Champs privés #', lvl: 2, kind: 'checks',
        desc: 'Classe `CompteBancaire` avec un champ **privé** `#solde`, un getter `solde`, `deposer(m)` et `retirer(m)` qui lèvent une `RangeError` si le montant est ≤ 0 ou si le solde est insuffisant. Les méthodes renvoient `this` pour permettre le chaînage.',
        starter: R`class CompteBancaire {
}
`,
        sol: R`class CompteBancaire {
  #solde = 0;

  get solde() {
    return this.#solde;
  }

  deposer(m) {
    if (m <= 0) throw new RangeError('montant invalide');
    this.#solde += m;
    return this;
  }

  retirer(m) {
    if (m <= 0 || m > this.#solde) throw new RangeError('retrait impossible');
    this.#solde -= m;
    return this;
  }
}
`,
        checks: [{ e: 'new CompteBancaire().deposer(100).retirer(30).solde', x: 70 }, { e: 'raises(() => new CompteBancaire().retirer(1))', x: 'RangeError' }, { e: 'raises(() => new CompteBancaire().deposer(-5))', x: 'RangeError' },
          { p: 'const c = new CompteBancaire();\nc.solde = 1000;', e: 'c.solde', x: 0, label: 'pas de setter : le solde ne change pas' }] },

      { title: 'Créer une promesse', lvl: 1, kind: 'checks',
        desc: '`attendre(ms, valeur)` renvoie une `Promise` qui se résout avec `valeur` après `ms` millisecondes (utilisez `setTimeout`).',
        starter: R`function attendre(ms, valeur) {
}
`,
        sol: R`function attendre(ms, valeur) {
  return new Promise((resolve) => setTimeout(() => resolve(valeur), ms));
}
`,
        checks: [{ e: "attendre(10, 'ok')", x: 'ok' }, { e: 'attendre(0, 42) instanceof Promise', x: true }, { p: 'const t0 = Date.now();\nawait attendre(50);', e: 'Date.now() - t0 >= 45', x: true }] },

      { title: 'Promise.all : en parallèle', lvl: 2, kind: 'checks',
        desc: '`chargerTout(ids, charger)` : `charger(id)` renvoie une promesse. Lancez tous les chargements **en parallèle** et renvoyez le tableau des résultats dans l\'ordre des ids.',
        starter: R`async function chargerTout(ids, charger) {
}
`,
        sol: R`async function chargerTout(ids, charger) {
  return Promise.all(ids.map((id) => charger(id)));
}
`,
        checks: [{ p: 'const charger = (id) => new Promise((r) => setTimeout(() => r(id * 10), 30 - id * 10));', e: 'chargerTout([1, 2], charger)', x: [10, 20] },
          { p: 'const t0 = Date.now();\nawait chargerTout([1, 2, 3, 4], () => sleep(200));', e: 'Date.now() - t0 < 600', x: true, label: 'en parallèle (≈ 200 ms, pas 800 ms)' }, { e: 'chargerTout([], (x) => x)', x: [] }] },

      { title: 'async/await et erreurs', lvl: 1, kind: 'checks',
        desc: '`avecRepli(promesse, defaut)` attend la promesse et renvoie sa valeur ; si elle échoue, renvoie `defaut`. Utilisez `try/catch` avec `await`.',
        starter: R`async function avecRepli(promesse, defaut) {
}
`,
        sol: R`async function avecRepli(promesse, defaut) {
  try {
    return await promesse;
  } catch (e) {
    return defaut;
  }
}
`,
        checks: [{ e: 'avecRepli(Promise.resolve(5), 0)', x: 5 }, { e: "avecRepli(Promise.reject(new Error('x')), 'défaut')", x: 'défaut' }, { e: 'avecRepli(sleep(10).then(() => 7), 0)', x: 7 }] },

      { title: 'Réessayer en cas d\'échec', lvl: 2, kind: 'checks',
        desc: '`reessayer(fn, n)` appelle la fonction asynchrone `fn` jusqu\'à ce qu\'elle réussisse, au plus `n` fois. Si toutes les tentatives échouent, la promesse est rejetée avec la **dernière** erreur.',
        starter: R`async function reessayer(fn, n) {
}
`,
        sol: R`async function reessayer(fn, n) {
  let derniere;
  for (let i = 0; i < n; i++) {
    try {
      return await fn();
    } catch (e) {
      derniere = e;
    }
  }
  throw derniere;
}
`,
        checks: [{ p: "let essais = 0;\nconst fn = async () => { essais++; if (essais < 3) throw new Error('raté'); return 'ok'; };", e: '[await reessayer(fn, 5), essais]', x: ['ok', 3] },
          { p: "const fn = async () => { throw new TypeError('toujours'); };", e: 'raises(() => reessayer(fn, 2))', x: 'TypeError' },
          { p: "let essais = 0;\nconst fn = async () => { essais++; throw new Error('x'); };\nawait reessayer(fn, 4).catch(() => {});", e: 'essais', x: 4 }] },

      { title: 'Debounce', lvl: 3, kind: 'checks',
        desc: '`debounce(fn, ms)` renvoie une fonction qui retarde l\'appel de `fn` : si elle est rappelée avant `ms` millisecondes, le minuteur repart de zéro. Seul le **dernier** appel est exécuté, avec ses arguments. (Utile pour une barre de recherche.)',
        hint: 'Gardez l\'identifiant du minuteur dans la fermeture ; `clearTimeout` puis `setTimeout` à chaque appel.',
        starter: R`function debounce(fn, ms) {
}
`,
        sol: R`function debounce(fn, ms) {
  let id = null;
  return (...args) => {
    clearTimeout(id);
    id = setTimeout(() => fn(...args), ms);
  };
}
`,
        checks: [{ p: 'let n = 0;\nconst d = debounce(() => n++, 30);\nd(); d(); d();\nawait sleep(80);', e: 'n', x: 1 },
          { p: 'let recu = null;\nconst d = debounce((x) => { recu = x; }, 20);\nd(1); d(2); d(3);\nawait sleep(60);', e: 'recu', x: 3 },
          { p: 'let n = 0;\nconst d = debounce(() => n++, 20);\nd();\nawait sleep(50);\nd();\nawait sleep(50);', e: 'n', x: 2 }] },

      { title: 'Mémoïsation générique', lvl: 2, kind: 'checks',
        desc: '`memoize(fn)` renvoie une version de `fn` qui met en cache le résultat pour chaque combinaison d\'arguments (clé : `JSON.stringify(args)`).',
        starter: R`function memoize(fn) {
}
`,
        sol: R`function memoize(fn) {
  const cache = new Map();
  return (...args) => {
    const cle = JSON.stringify(args);
    if (!cache.has(cle)) cache.set(cle, fn(...args));
    return cache.get(cle);
  };
}
`,
        checks: [{ p: 'let appels = 0;\nconst carre = memoize((x) => { appels++; return x * x; });\ncarre(4); carre(4); carre(5);', e: '[carre(4), appels]', x: [16, 2] },
          { p: 'let appels = 0;\nconst add = memoize((a, b) => { appels++; return a + b; });\nadd(1, 2); add(2, 1);', e: 'appels', x: 2 }] },

      { title: 'Curryfication', lvl: 3, kind: 'checks',
        desc: '`curry(fn)` transforme une fonction à n paramètres pour qu\'on puisse l\'appeler en plusieurs fois : `curry(add3)(1)(2)(3)`, `curry(add3)(1, 2)(3)` ou `curry(add3)(1, 2, 3)`.',
        hint: '`fn.length` donne le nombre de paramètres attendus. Accumulez les arguments jusqu\'à en avoir assez.',
        starter: R`function curry(fn) {
}
`,
        sol: R`function curry(fn) {
  return function suite(...args) {
    if (args.length >= fn.length) return fn(...args);
    return (...plus) => suite(...args, ...plus);
  };
}
`,
        checks: [{ p: 'const add3 = (a, b, c) => a + b + c;', e: 'curry(add3)(1)(2)(3)', x: 6 }, { p: 'const add3 = (a, b, c) => a + b + c;', e: 'curry(add3)(1, 2)(3)', x: 6 }, { p: 'const mul = (a, b) => a * b;', e: 'curry(mul)(4, 5)', x: 20 }] },

      { title: 'Composition : pipe', lvl: 2, kind: 'checks',
        desc: '`pipe(...fns)` renvoie une fonction qui applique les fonctions de gauche à droite : `pipe(f, g)(x) === g(f(x))`. Sans fonction, c\'est l\'identité.',
        starter: R`function pipe(...fns) {
}
`,
        sol: R`function pipe(...fns) {
  return (x) => fns.reduce((v, f) => f(v), x);
}
`,
        checks: [{ e: 'pipe((x) => x + 1, (x) => x * 2)(3)', x: 8 }, { e: 'pipe()(7)', x: 7 }, { e: "pipe((s) => s.trim(), (s) => s.toUpperCase())('  ok ')", x: 'OK' }] },

      { title: 'Copie profonde', lvl: 2, kind: 'checks',
        desc: '`clonerProfond(v)` copie récursivement objets et tableaux (sans `structuredClone` ni JSON). Modifier la copie ne doit pas toucher l\'original.',
        starter: R`function clonerProfond(v) {
}
`,
        sol: R`function clonerProfond(v) {
  if (Array.isArray(v)) return v.map(clonerProfond);
  if (v && typeof v === 'object') {
    const o = {};
    for (const k of Object.keys(v)) o[k] = clonerProfond(v[k]);
    return o;
  }
  return v;
}
`,
        checks: [{ p: 'const a = { x: [1, { y: 2 }] };\nconst b = clonerProfond(a);\nb.x[1].y = 99;', e: 'a.x[1].y', x: 2 }, { e: 'clonerProfond({ n: [1, [2, 3]], s: "t" })', x: { n: [1, [2, 3]], s: 't' } }, { e: 'clonerProfond(5)', x: 5 }] },

      { title: 'Égalité profonde', lvl: 2, kind: 'checks',
        desc: '`egalProfond(a, b)` compare récursivement deux valeurs (primitives, tableaux, objets simples).',
        starter: R`function egalProfond(a, b) {
}
`,
        sol: R`function egalProfond(a, b) {
  if (a === b) return true;
  if (typeof a !== 'object' || typeof b !== 'object' || a === null || b === null) return false;
  if (Array.isArray(a) !== Array.isArray(b)) return false;
  const ka = Object.keys(a), kb = Object.keys(b);
  return ka.length === kb.length && ka.every((k) => egalProfond(a[k], b[k]));
}
`,
        checks: [{ e: 'egalProfond({ a: [1, { b: 2 }] }, { a: [1, { b: 2 }] })', x: true }, { e: 'egalProfond({ a: 1 }, { a: 1, b: 2 })', x: false }, { e: 'egalProfond([1, 2], { 0: 1, 1: 2 })', x: false }, { e: 'egalProfond(null, {})', x: false }, { e: "egalProfond('x', 'x')", x: true }] },

      { title: 'Aplatir avec profondeur', lvl: 2, kind: 'checks',
        desc: '`aplatir(tab, profondeur = Infinity)` aplatit les tableaux imbriqués jusqu\'à la profondeur donnée, **sans** utiliser `.flat()`.',
        starter: R`function aplatir(tab, profondeur = Infinity) {
}
`,
        sol: R`function aplatir(tab, profondeur = Infinity) {
  const res = [];
  for (const x of tab) {
    if (Array.isArray(x) && profondeur > 0) res.push(...aplatir(x, profondeur - 1));
    else res.push(x);
  }
  return res;
}
`,
        checks: [{ e: 'aplatir([1, [2, [3, [4]]]])', x: [1, 2, 3, 4] }, { e: 'aplatir([1, [2, [3, [4]]]], 1)', x: [1, 2, [3, [4]]] }, { e: 'aplatir([])', x: [] }, { e: 'aplatir([[1], [2]], 0)', x: [[1], [2]] }] },

      { title: 'Émetteur d\'événements', lvl: 3, kind: 'checks',
        desc: 'Classe `Emetteur` : `on(evt, fn)`, `off(evt, fn)`, `emit(evt, ...args)` (renvoie le nombre d\'écouteurs appelés) et `once(evt, fn)` (écouteur appelé une seule fois). C\'est le patron **Observateur**.',
        starter: R`class Emetteur {
}
`,
        sol: R`class Emetteur {
  #ecouteurs = new Map();

  on(evt, fn) {
    if (!this.#ecouteurs.has(evt)) this.#ecouteurs.set(evt, []);
    this.#ecouteurs.get(evt).push(fn);
    return this;
  }

  off(evt, fn) {
    const l = this.#ecouteurs.get(evt);
    if (l) this.#ecouteurs.set(evt, l.filter((f) => f !== fn && f.origine !== fn));
    return this;
  }

  once(evt, fn) {
    const enveloppe = (...args) => {
      this.off(evt, enveloppe);
      fn(...args);
    };
    enveloppe.origine = fn;
    return this.on(evt, enveloppe);
  }

  emit(evt, ...args) {
    const l = [...(this.#ecouteurs.get(evt) || [])];
    l.forEach((f) => f(...args));
    return l.length;
  }
}
`,
        checks: [{ p: "const e = new Emetteur();\nlet s = 0;\ne.on('add', (x) => { s += x; });\ne.emit('add', 2); e.emit('add', 3);", e: 's', x: 5 },
          { p: "const e = new Emetteur();\nlet n = 0;\nconst f = () => n++;\ne.on('x', f); e.emit('x'); e.off('x', f); e.emit('x');", e: 'n', x: 1 },
          { p: "const e = new Emetteur();\nlet n = 0;\ne.once('x', () => n++);\ne.emit('x'); e.emit('x');", e: 'n', x: 1 },
          { e: "new Emetteur().emit('rien')", x: 0 }] },

      { title: 'Map : fréquences', lvl: 1, kind: 'checks',
        desc: '`frequences(tab)` renvoie une `Map` valeur → nombre d\'occurrences, dans l\'ordre de première apparition.',
        starter: R`function frequences(tab) {
}
`,
        sol: R`function frequences(tab) {
  const m = new Map();
  for (const x of tab) m.set(x, (m.get(x) || 0) + 1);
  return m;
}
`,
        checks: [{ e: "frequences(['a', 'b', 'a'])", x: { a: 2, b: 1 } }, { e: "frequences(['a', 'b', 'a']) instanceof Map", x: true }, { e: "[...frequences([3, 1, 3]).keys()]", x: [3, 1] }] },

      { title: 'Générateurs', lvl: 2, kind: 'checks',
        desc: 'Écrivez le générateur `plage(debut, fin, pas = 1)` (fin exclue) et le générateur infini `naturels()` (0, 1, 2, …). Écrivez aussi `prendre(iterable, n)` qui renvoie un tableau des n premières valeurs.',
        starter: R`function* plage(debut, fin, pas = 1) {
}

function* naturels() {
}

function prendre(iterable, n) {
}
`,
        sol: R`function* plage(debut, fin, pas = 1) {
  for (let i = debut; i < fin; i += pas) yield i;
}

function* naturels() {
  let i = 0;
  while (true) yield i++;
}

function prendre(iterable, n) {
  const res = [];
  if (n <= 0) return res;
  for (const x of iterable) {
    res.push(x);
    if (res.length >= n) break;
  }
  return res;
}
`,
        checks: [{ e: '[...plage(0, 5)]', x: [0, 1, 2, 3, 4] }, { e: '[...plage(1, 10, 4)]', x: [1, 5, 9] }, { e: 'prendre(naturels(), 4)', x: [0, 1, 2, 3] }, { e: 'prendre(plage(0, 2), 10)', x: [0, 1] }] },

      { title: 'Protocole d\'itération', lvl: 2, kind: 'checks',
        desc: 'Classe `Intervalle(debut, fin)` itérable (fin incluse) grâce à `[Symbol.iterator]()`. Elle doit pouvoir être parcourue plusieurs fois.',
        starter: R`class Intervalle {
  constructor(debut, fin) {
    this.debut = debut;
    this.fin = fin;
  }
}
`,
        sol: R`class Intervalle {
  constructor(debut, fin) {
    this.debut = debut;
    this.fin = fin;
  }

  *[Symbol.iterator]() {
    for (let i = this.debut; i <= this.fin; i++) yield i;
  }
}
`,
        checks: [{ e: '[...new Intervalle(1, 4)]', x: [1, 2, 3, 4] }, { p: 'const it = new Intervalle(1, 2);\n[...it];', e: '[...it]', x: [1, 2], label: 'parcourable deux fois' }, { e: 'Array.from(new Intervalle(3, 2))', x: [] }] },

      { title: 'Expressions régulières', lvl: 2, kind: 'checks',
        desc: '`extraireEmails(texte)` renvoie les adresses e-mail trouvées (forme simple : `nom@domaine.ext`). `estCodePostalFR(s)` vérifie 5 chiffres exactement.',
        hint: '`texte.match(/…/g)` renvoie toutes les correspondances (ou `null`). Ancrez avec `^` et `$`.',
        starter: R`function extraireEmails(texte) {
}

function estCodePostalFR(s) {
}
`,
        sol: R`function extraireEmails(texte) {
  return texte.match(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g) || [];
}

function estCodePostalFR(s) {
  return /^\d{5}$/.test(s);
}
`,
        checks: [{ e: "extraireEmails('Écrire à ana@site.fr ou bob.dupont@mail.co.uk.')", x: ['ana@site.fr', 'bob.dupont@mail.co.uk'] }, { e: "extraireEmails('aucun')", x: [] }, { e: "estCodePostalFR('75001')", x: true }, { e: "estCodePostalFR('7500')", x: false }, { e: "estCodePostalFR('750011')", x: false }] },

      { title: 'Chaînage optionnel et ??', lvl: 1, kind: 'checks',
        desc: '`ville(utilisateur)` renvoie `utilisateur.adresse.ville` ou `"inconnue"` si un maillon manque. `quantite(commande)` renvoie `commande.qte` ou 1 si `null`/`undefined` (mais 0 doit rester 0 !).',
        hint: '`?.` et `??` (et non `||`, qui remplacerait aussi 0).',
        starter: R`function ville(utilisateur) {
}

function quantite(commande) {
}
`,
        sol: R`function ville(utilisateur) {
  return utilisateur?.adresse?.ville ?? 'inconnue';
}

function quantite(commande) {
  return commande?.qte ?? 1;
}
`,
        checks: [{ e: "ville({ adresse: { ville: 'Yaoundé' } })", x: 'Yaoundé' }, { e: 'ville({})', x: 'inconnue' }, { e: 'ville(null)', x: 'inconnue' }, { e: 'quantite({ qte: 0 })', x: 0 }, { e: 'quantite({})', x: 1 }] },

      { title: 'JSON sûr', lvl: 1, kind: 'checks',
        desc: '`parserSur(texte, defaut)` renvoie `JSON.parse(texte)` ou `defaut` si le JSON est invalide.',
        starter: R`function parserSur(texte, defaut) {
}
`,
        sol: R`function parserSur(texte, defaut) {
  try {
    return JSON.parse(texte);
  } catch {
    return defaut;
  }
}
`,
        checks: [{ e: `parserSur('{"a": 1}', null)`, x: { a: 1 } }, { e: "parserSur('{a: 1}', 'invalide')", x: 'invalide' }, { e: "parserSur('', [])", x: [] }] },

      { title: 'Formater une durée', lvl: 1, kind: 'checks',
        desc: '`formaterDuree(secondes)` → `"HH:MM:SS"` avec deux chiffres partout (`padStart`). 3723 → `"01:02:03"`.',
        starter: R`function formaterDuree(secondes) {
}
`,
        sol: R`function formaterDuree(secondes) {
  const h = Math.floor(secondes / 3600);
  const m = Math.floor((secondes % 3600) / 60);
  const s = secondes % 60;
  return [h, m, s].map((x) => String(x).padStart(2, '0')).join(':');
}
`,
        checks: [{ e: 'formaterDuree(3723)', x: '01:02:03' }, { e: 'formaterDuree(0)', x: '00:00:00' }, { e: 'formaterDuree(59)', x: '00:00:59' }, { e: 'formaterDuree(36000)', x: '10:00:00' }] },

      { title: 'Dates : jours entre deux dates', lvl: 2, kind: 'checks',
        desc: '`joursEntre(d1, d2)` reçoit deux dates `"AAAA-MM-JJ"` et renvoie le nombre de jours de d1 à d2 (négatif si d2 est avant).',
        hint: '`new Date("2024-03-01")` est interprété en UTC : la différence en millisecondes divisée par 86 400 000.',
        starter: R`function joursEntre(d1, d2) {
}
`,
        sol: R`function joursEntre(d1, d2) {
  return Math.round((new Date(d2) - new Date(d1)) / 86400000);
}
`,
        checks: [{ e: "joursEntre('2024-01-01', '2024-03-01')", x: 60 }, { e: "joursEntre('2023-01-01', '2023-03-01')", x: 59 }, { e: "joursEntre('2024-05-10', '2024-05-01')", x: -9 }] },

      { title: 'Ordre d\'exécution : boucle d\'événements', lvl: 3, kind: 'text', lang: 'javascript',
        q: 'Qu\'affiche ce programme ? Écrivez les valeurs dans l\'ordre, séparées par des espaces.',
        code: "console.log('A');\nsetTimeout(() => console.log('B'), 0);\nPromise.resolve().then(() => console.log('C'));\nconsole.log('D');", codeLang: 'js',
        ans: ['A D C B', 'ADCB', 'A,D,C,B', 'A, D, C, B'],
        explain: 'Le code synchrone d\'abord (A, D), puis les **microtâches** (promesse : C), puis les **macrotâches** (setTimeout : B).' },
    ],
  });
})();
