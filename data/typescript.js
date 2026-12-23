(function () {
  const R = String.raw;
  const TODO = "throw new Error('À implémenter');";

  RD.module({
    id: 'ts', track: 'frontend', title: 'TypeScript — Typage statique', lang: 'typescript',
    intro: 'Le code est **vérifié en mode strict** avant exécution (comme ´tsc --strict´) : une erreur de type empêche l\'exécution. Les exercices travaillent les types utiles au quotidien en front (React, Angular) comme en back (Node, NestJS).',
    cours: R`
## Pourquoi TypeScript ?
TypeScript = JavaScript + **types statiques**. Les erreurs sont détectées à la compilation, l'éditeur autocomplète, le code se documente. Les types sont **effacés** à l'exécution : ils n'existent pas dans le JavaScript produit.

## Types de base
´´´ts
let n: number = 1; let s: string = 'a'; let ok: boolean = true;
let liste: number[] = [1, 2]; let paire: [string, number] = ['a', 1];   // tuple
let x: unknown;       // « je ne sais pas » : il faut vérifier avant d'utiliser
let y: any;           // « pas de vérification » : à éviter
function f(a: number, b = 2, c?: string): void {}
´´´

## interface et type
´´´ts
interface Utilisateur { id: number; nom: string; email?: string; readonly creeLe: Date }
type Id = number | string;                               // union
type Forme = { type: 'cercle'; r: number } | { type: 'carre'; c: number };  // union discriminée
´´´
- ´interface´ : formes d'objets, extensible (´extends´), fusion de déclarations.
- ´type´ : tout le reste (unions, tuples, types calculés).

## Rétrécissement (narrowing)
´typeof x === 'string'´, ´Array.isArray(x)´, ´'prop' in x´, ´x instanceof Date´, comparaison sur un champ discriminant, **gardes de type** ´function estX(v): v is X´.

## Génériques
´´´ts
function premier<T>(t: T[]): T | undefined { return t[0]; }
function plusLong<T extends { length: number }>(a: T, b: T): T { return a.length >= b.length ? a : b; }
function lire<T, K extends keyof T>(o: T, k: K): T[K] { return o[k]; }
´´´

## Types utilitaires
| Type | Effet |
|---|---|
| ´Partial<T>´ / ´Required<T>´ | tous les champs optionnels / obligatoires |
| ´Readonly<T>´ | champs en lecture seule |
| ´Pick<T, 'a' | 'b'>´ / ´Omit<T, 'a'>´ | garder / retirer des champs |
| ´Record<K, V>´ | objet clé → valeur |
| ´ReturnType<F>´, ´Parameters<F>´ | types tirés d'une fonction |
| ´NonNullable<T>´ | retire ´null´ et ´undefined´ |

## Exhaustivité avec never
´´´ts
switch (f.type) {
  case 'cercle': return ...;
  case 'carre': return ...;
  default: { const jamais: never = f; return jamais; }  // erreur si un cas est oublié
}
´´´
`,
    exercises: [
      { title: 'Annoter une fonction', lvl: 1, fn: 'moyennePonderee', sig: 'notes:float[], coefs:float[] -> float',
        desc: 'Moyenne pondérée : Σ(note × coef) / Σ(coef). Si la somme des coefficients vaut 0, renvoyez 0. Remarquez l\'erreur de type du code de départ : une fonction qui annonce `number` doit renvoyer un `number` dans tous les cas.',
        t: [[[[10, 20], [1, 1]], 15], [[[12, 18], [1, 2]], 16], [[[], []], 0], [[[15], [3]], 15]],
        ts: R`let somme = 0;
let poids = 0;
notes.forEach((n, i) => {
  somme += n * coefs[i];
  poids += coefs[i];
});
return poids === 0 ? 0 : somme / poids;` },

      { title: 'Interface et propriété optionnelle', lvl: 1, kind: 'checks',
        desc: 'Définissez `interface Utilisateur { id: number; nom: string; email?: string; actif: boolean }` puis `afficherUtilisateur(u)` → `"Ana <ana@x.fr>"` ou `"Ana (sans e-mail)"`, suivi de `" [inactif]"` si l\'utilisateur est inactif.',
        starter: R`interface Utilisateur {
  // À compléter
}

function afficherUtilisateur(u: Utilisateur): string {
  ` + TODO + R`
}
`,
        sol: R`interface Utilisateur {
  id: number;
  nom: string;
  email?: string;
  actif: boolean;
}

function afficherUtilisateur(u: Utilisateur): string {
  const base = u.email ? u.nom + ' <' + u.email + '>' : u.nom + ' (sans e-mail)';
  return u.actif ? base : base + ' [inactif]';
}
`,
        checks: [{ e: "afficherUtilisateur({ id: 1, nom: 'Ana', email: 'ana@x.fr', actif: true })", x: 'Ana <ana@x.fr>' }, { e: "afficherUtilisateur({ id: 2, nom: 'Bob', actif: true })", x: 'Bob (sans e-mail)' },
          { e: "afficherUtilisateur({ id: 3, nom: 'Cid', actif: false })", x: 'Cid (sans e-mail) [inactif]' }] },

      { title: 'Union discriminée et exhaustivité', lvl: 2, kind: 'checks',
        desc: 'Complétez `aire(f: Forme)` avec un `switch` sur `f.type`. Ajoutez un cas `default` qui assigne `f` à une variable de type `never` : si un jour on ajoute une forme sans la gérer, la compilation échouera.',
        starter: R`type Forme =
  | { type: 'cercle'; rayon: number }
  | { type: 'rectangle'; largeur: number; hauteur: number }
  | { type: 'triangle'; base: number; hauteur: number };

function aire(f: Forme): number {
  ` + TODO + R`
}
`,
        sol: R`type Forme =
  | { type: 'cercle'; rayon: number }
  | { type: 'rectangle'; largeur: number; hauteur: number }
  | { type: 'triangle'; base: number; hauteur: number };

function aire(f: Forme): number {
  switch (f.type) {
    case 'cercle':
      return Math.PI * f.rayon ** 2;
    case 'rectangle':
      return f.largeur * f.hauteur;
    case 'triangle':
      return (f.base * f.hauteur) / 2;
    default: {
      const jamais: never = f;
      return jamais;
    }
  }
}
`,
        checks: [{ e: "Math.round(aire({ type: 'cercle', rayon: 2 }) * 100) / 100", x: 12.57 }, { e: "aire({ type: 'rectangle', largeur: 3, hauteur: 4 })", x: 12 }, { e: "aire({ type: 'triangle', base: 4, hauteur: 3 })", x: 6 }] },

      { title: 'Rétrécissement avec typeof', lvl: 1, kind: 'checks',
        desc: '`formater(v: string | number | boolean | null)` : chaîne → entre guillemets, nombre → 2 décimales, booléen → `"oui"`/`"non"`, null → `"—"`.',
        starter: R`function formater(v: string | number | boolean | null): string {
  ` + TODO + R`
}
`,
        sol: R`function formater(v: string | number | boolean | null): string {
  if (v === null) return '—';
  if (typeof v === 'string') return '"' + v + '"';
  if (typeof v === 'number') return v.toFixed(2);
  return v ? 'oui' : 'non';
}
`,
        checks: [{ e: "formater('a')", x: '"a"' }, { e: 'formater(3.14159)', x: '3.14' }, { e: 'formater(false)', x: 'non' }, { e: 'formater(null)', x: '—' }] },

      { title: 'Fonctions génériques', lvl: 1, kind: 'checks',
        desc: 'Écrivez `premier<T>(t: T[]): T | undefined` et `dernier<T>(t: T[]): T | undefined`, puis `inverserPaire<A, B>(p: [A, B]): [B, A]`.',
        starter: R`function premier<T>(t: T[]): T | undefined {
  ` + TODO + R`
}
`,
        sol: R`function premier<T>(t: T[]): T | undefined {
  return t[0];
}

function dernier<T>(t: T[]): T | undefined {
  return t[t.length - 1];
}

function inverserPaire<A, B>(p: [A, B]): [B, A] {
  return [p[1], p[0]];
}
`,
        checks: [{ e: 'premier([1, 2, 3])', x: 1 }, { e: 'premier<string>([])', x: null }, { e: "dernier(['a', 'b'])", x: 'b' }, { e: "inverserPaire(['x', 1])", x: [1, 'x'] }] },

      { title: 'Contrainte générique', lvl: 2, kind: 'checks',
        desc: '`plusLong<T extends { length: number }>(a: T, b: T): T` renvoie l\'argument le plus long (le premier en cas d\'égalité). Fonctionne sur les chaînes comme sur les tableaux.',
        starter: R`function plusLong<T extends { length: number }>(a: T, b: T): T {
  ` + TODO + R`
}
`,
        sol: R`function plusLong<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}
`,
        checks: [{ e: "plusLong('chat', 'oiseau')", x: 'oiseau' }, { e: 'plusLong([1, 2], [3])', x: [1, 2] }, { e: "plusLong('ab', 'cd')", x: 'ab' }] },

      { title: 'keyof et types indexés', lvl: 2, kind: 'checks',
        desc: '`extraire<T, K extends keyof T>(objets: T[], cle: K): T[K][]` renvoie la valeur de la clé pour chaque objet. Le compilateur refuse une clé qui n\'existe pas.',
        starter: R`function extraire<T, K extends keyof T>(objets: T[], cle: K): T[K][] {
  ` + TODO + R`
}
`,
        sol: R`function extraire<T, K extends keyof T>(objets: T[], cle: K): T[K][] {
  return objets.map((o) => o[cle]);
}
`,
        checks: [{ e: "extraire([{ nom: 'a', age: 1 }, { nom: 'b', age: 2 }], 'nom')", x: ['a', 'b'] }, { e: "extraire([{ nom: 'a', age: 1 }], 'age')", x: [1] }, { e: "extraire<{ id: number }, 'id'>([], 'id')", x: [] }] },

      { title: 'Classe générique Pile<T>', lvl: 1, kind: 'checks',
        desc: 'Classe `Pile<T>` : `empiler(x: T)`, `depiler(): T | undefined`, `sommet(): T | undefined`, getter `taille`, `estVide()`.',
        starter: R`class Pile<T> {
  private elements: T[] = [];
}
`,
        sol: R`class Pile<T> {
  private elements: T[] = [];

  empiler(x: T): void {
    this.elements.push(x);
  }

  depiler(): T | undefined {
    return this.elements.pop();
  }

  sommet(): T | undefined {
    return this.elements[this.elements.length - 1];
  }

  get taille(): number {
    return this.elements.length;
  }

  estVide(): boolean {
    return this.elements.length === 0;
  }
}
`,
        checks: [{ p: 'const p = new Pile<number>();\np.empiler(1);\np.empiler(2);', e: '[p.depiler(), p.taille]', x: [2, 1] }, { e: 'new Pile<string>().depiler()', x: null }, { e: 'new Pile<string>().estVide()', x: true }, { p: "const p = new Pile<string>();\np.empiler('a');", e: 'p.sommet()', x: 'a' }] },

      { title: 'Dépôt générique contraint', lvl: 2, kind: 'checks',
        desc: '`Depot<T extends { id: number }>` stocke des entités par id (dans une `Map`) : `ajouter(item)`, `trouver(id): T | undefined`, `supprimer(id): boolean`, `tous(): T[]`. C\'est le patron **Repository**.',
        starter: R`class Depot<T extends { id: number }> {
  private items = new Map<number, T>();
}
`,
        sol: R`class Depot<T extends { id: number }> {
  private items = new Map<number, T>();

  ajouter(item: T): void {
    this.items.set(item.id, item);
  }

  trouver(id: number): T | undefined {
    return this.items.get(id);
  }

  supprimer(id: number): boolean {
    return this.items.delete(id);
  }

  tous(): T[] {
    return [...this.items.values()];
  }
}
`,
        checks: [{ p: "const d = new Depot<{ id: number; nom: string }>();\nd.ajouter({ id: 1, nom: 'a' });\nd.ajouter({ id: 2, nom: 'b' });", e: "d.trouver(2)?.nom", x: 'b' },
          { p: "const d = new Depot<{ id: number }>();\nd.ajouter({ id: 1 });", e: '[d.supprimer(1), d.supprimer(1), d.tous().length]', x: [true, false, 0] },
          { p: "const d = new Depot<{ id: number; v: string }>();\nd.ajouter({ id: 1, v: 'x' });\nd.ajouter({ id: 1, v: 'y' });", e: 'd.tous()', x: [{ id: 1, v: 'y' }] }] },

      { title: 'Enums', lvl: 1, kind: 'checks',
        desc: 'Avec `enum Statut { Brouillon, EnRelecture, Publie, Archive }` : `peutModifier(s)` est vrai pour Brouillon et EnRelecture ; `libelle(s)` renvoie le nom du membre (mapping inverse `Statut[s]`).',
        starter: R`enum Statut {
  Brouillon,
  EnRelecture,
  Publie,
  Archive,
}

function peutModifier(s: Statut): boolean {
  ` + TODO + R`
}

function libelle(s: Statut): string {
  ` + TODO + R`
}
`,
        sol: R`enum Statut {
  Brouillon,
  EnRelecture,
  Publie,
  Archive,
}

function peutModifier(s: Statut): boolean {
  return s === Statut.Brouillon || s === Statut.EnRelecture;
}

function libelle(s: Statut): string {
  return Statut[s];
}
`,
        checks: [{ e: 'peutModifier(Statut.Publie)', x: false }, { e: 'peutModifier(Statut.Brouillon)', x: true }, { e: 'libelle(Statut.Archive)', x: 'Archive' }, { e: 'Statut.Publie', x: 2 }] },

      { title: 'Readonly et Partial', lvl: 2, kind: 'checks',
        desc: '`mettreAJour<T extends object>(obj: Readonly<T>, modifs: Partial<T>): T` renvoie un **nouvel** objet (immutabilité, comme dans un reducer React ou un store Angular).',
        starter: R`function mettreAJour<T extends object>(obj: Readonly<T>, modifs: Partial<T>): T {
  ` + TODO + R`
}
`,
        sol: R`function mettreAJour<T extends object>(obj: Readonly<T>, modifs: Partial<T>): T {
  return { ...obj, ...modifs } as T;
}
`,
        checks: [{ p: 'const base = { a: 1, b: 2 };', e: 'mettreAJour(base, { b: 5 })', x: { a: 1, b: 5 } }, { p: "const o = { nom: 'x', n: 1 };\nmettreAJour(o, { n: 2 });", e: 'o', x: { nom: 'x', n: 1 } }, { e: 'mettreAJour<{ a: number }>({ a: 1 }, {})', x: { a: 1 } }] },

      { title: 'Record', lvl: 1, kind: 'checks',
        desc: '`compterParCategorie(produits: { categorie: string }[]): Record<string, number>`.',
        starter: R`function compterParCategorie(produits: { categorie: string }[]): Record<string, number> {
  ` + TODO + R`
}
`,
        sol: R`function compterParCategorie(produits: { categorie: string }[]): Record<string, number> {
  const r: Record<string, number> = {};
  for (const p of produits) r[p.categorie] = (r[p.categorie] ?? 0) + 1;
  return r;
}
`,
        checks: [{ e: "compterParCategorie([{ categorie: 'fruit' }, { categorie: 'legume' }, { categorie: 'fruit' }])", x: { fruit: 2, legume: 1 } }, { e: 'compterParCategorie([])', x: {} }] },

      { title: 'Omit : ne jamais exposer le mot de passe', lvl: 2, kind: 'checks',
        desc: 'Définissez `type UtilisateurPublic = Omit<UtilisateurComplet, \'motDePasse\'>` et `versPublic(u)` qui retire le mot de passe (déstructuration avec reste `...`).',
        starter: R`interface UtilisateurComplet {
  id: number;
  nom: string;
  motDePasse: string;
  role: 'admin' | 'membre';
}
`,
        sol: R`interface UtilisateurComplet {
  id: number;
  nom: string;
  motDePasse: string;
  role: 'admin' | 'membre';
}

type UtilisateurPublic = Omit<UtilisateurComplet, 'motDePasse'>;

function versPublic(u: UtilisateurComplet): UtilisateurPublic {
  const { motDePasse, ...reste } = u;
  return reste;
}
`,
        checks: [{ e: "versPublic({ id: 1, nom: 'Ana', motDePasse: 'secret', role: 'admin' })", x: { id: 1, nom: 'Ana', role: 'admin' } }, { e: "'motDePasse' in versPublic({ id: 2, nom: 'B', motDePasse: 'x', role: 'membre' })", x: false }] },

      { title: 'Garde de type personnalisée', lvl: 2, kind: 'checks',
        desc: 'Écrivez la garde `estPoisson(a): a is Poisson` (test avec `\'nager\' in a`) puis `deplacer(a)` qui appelle `nager()` ou `voler()`.',
        starter: R`interface Poisson { nager(): string }
interface Oiseau { voler(): string }

function estPoisson(a: Poisson | Oiseau): a is Poisson {
  ` + TODO + R`
}

function deplacer(a: Poisson | Oiseau): string {
  ` + TODO + R`
}
`,
        sol: R`interface Poisson { nager(): string }
interface Oiseau { voler(): string }

function estPoisson(a: Poisson | Oiseau): a is Poisson {
  return 'nager' in a;
}

function deplacer(a: Poisson | Oiseau): string {
  return estPoisson(a) ? a.nager() : a.voler();
}
`,
        checks: [{ e: "deplacer({ nager: () => 'glou glou' })", x: 'glou glou' }, { e: "deplacer({ voler: () => 'cui cui' })", x: 'cui cui' }, { e: "estPoisson({ voler: () => 'x' })", x: false }] },

      { title: 'Tuples', lvl: 1, kind: 'checks',
        desc: '`minMax(nums: number[]): [number, number]` renvoie le minimum et le maximum ; tableau vide → `RangeError`.',
        starter: R`function minMax(nums: number[]): [number, number] {
  ` + TODO + R`
}
`,
        sol: R`function minMax(nums: number[]): [number, number] {
  if (nums.length === 0) throw new RangeError('tableau vide');
  return [Math.min(...nums), Math.max(...nums)];
}
`,
        checks: [{ e: 'minMax([3, 1, 2])', x: [1, 3] }, { e: 'minMax([5])', x: [5, 5] }, { e: 'raises(() => minMax([]))', x: 'RangeError' }] },

      { title: 'Types de fonctions', lvl: 1, kind: 'checks',
        desc: 'Avec `type Operation = (a: number, b: number) => number`, écrivez `appliquerTous(ops: Record<string, Operation>, a, b): Record<string, number>`.',
        starter: R`type Operation = (a: number, b: number) => number;

function appliquerTous(ops: Record<string, Operation>, a: number, b: number): Record<string, number> {
  ` + TODO + R`
}
`,
        sol: R`type Operation = (a: number, b: number) => number;

function appliquerTous(ops: Record<string, Operation>, a: number, b: number): Record<string, number> {
  const r: Record<string, number> = {};
  for (const [nom, op] of Object.entries(ops)) r[nom] = op(a, b);
  return r;
}
`,
        checks: [{ e: 'appliquerTous({ somme: (x, y) => x + y, produit: (x, y) => x * y }, 3, 4)', x: { somme: 7, produit: 12 } }, { e: 'appliquerTous({}, 1, 2)', x: {} }] },

      { title: 'Surcharges de fonction', lvl: 2, kind: 'checks',
        desc: 'Déclarez trois **surcharges** de `inverser` : `(x: string): string`, `(x: number): number` (12 → 21, -12 → -21, 120 → 21) et `(x: unknown[]): unknown[]`, puis une implémentation unique.',
        starter: R`function inverser(x: string | number | unknown[]): string | number | unknown[] {
  ` + TODO + R`
}
`,
        sol: R`function inverser(x: string): string;
function inverser(x: number): number;
function inverser(x: unknown[]): unknown[];
function inverser(x: string | number | unknown[]): string | number | unknown[] {
  if (typeof x === 'string') return [...x].reverse().join('');
  if (typeof x === 'number') return Math.sign(x) * Number(String(Math.abs(x)).split('').reverse().join(''));
  return [...x].reverse();
}
`,
        checks: [{ e: "inverser('abc')", x: 'cba' }, { e: 'inverser(120)', x: 21 }, { e: 'inverser(-12)', x: -21 }, { e: 'inverser([1, 2, 3])', x: [3, 2, 1] }, { e: "inverser('abc').toUpperCase()", x: 'CBA', label: 'le type de retour est bien string' }] },

      { title: 'Classe abstraite', lvl: 2, kind: 'checks',
        desc: 'Classe abstraite `Forme(nom)` avec `abstract aire(): number` et `decrire()` → `"carré d\'aire 4.00"`. Sous-classes `Carre(cote)` et `Disque(rayon)` (nom `"disque"`).',
        starter: R`abstract class Forme {
  constructor(public readonly nom: string) {}
  abstract aire(): number;
}
`,
        sol: R`abstract class Forme {
  constructor(public readonly nom: string) {}

  abstract aire(): number;

  decrire(): string {
    return this.nom + " d'aire " + this.aire().toFixed(2);
  }
}

class Carre extends Forme {
  constructor(private cote: number) {
    super('carré');
  }
  aire(): number {
    return this.cote ** 2;
  }
}

class Disque extends Forme {
  constructor(private rayon: number) {
    super('disque');
  }
  aire(): number {
    return Math.PI * this.rayon ** 2;
  }
}
`,
        checks: [{ e: 'new Carre(2).decrire()', x: "carré d'aire 4.00" }, { e: 'new Disque(1).decrire()', x: "disque d'aire 3.14" }, { e: '[new Carre(1), new Disque(1)].map((f) => f.nom)', x: ['carré', 'disque'] }] },

      { title: 'Implémenter une interface générique', lvl: 3, kind: 'checks',
        desc: '`Version` implémente `Comparable<Version>` : `new Version("1.10.0").comparerA(new Version("1.2.0"))` > 0 (comparaison numérique de chaque partie). Écrivez `trierVersions(liste: string[]): string[]`.',
        starter: R`interface Comparable<T> {
  comparerA(autre: T): number;
}

class Version implements Comparable<Version> {
  constructor(texte: string) {}
  comparerA(autre: Version): number {
    ` + TODO + R`
  }
}
`,
        sol: R`interface Comparable<T> {
  comparerA(autre: T): number;
}

class Version implements Comparable<Version> {
  private parties: number[];

  constructor(texte: string) {
    this.parties = texte.split('.').map(Number);
  }

  comparerA(autre: Version): number {
    const n = Math.max(this.parties.length, autre.parties.length);
    for (let i = 0; i < n; i++) {
      const d = (this.parties[i] ?? 0) - (autre.parties[i] ?? 0);
      if (d !== 0) return Math.sign(d);
    }
    return 0;
  }

  toString(): string {
    return this.parties.join('.');
  }
}

function trierVersions(liste: string[]): string[] {
  return liste.map((v) => new Version(v)).sort((a, b) => a.comparerA(b)).map((v) => v.toString());
}
`,
        checks: [{ e: "new Version('1.10.0').comparerA(new Version('1.2.0')) > 0", x: true }, { e: "new Version('2.0').comparerA(new Version('2.0.0'))", x: 0 }, { e: "trierVersions(['1.10.0', '1.2.0', '0.9', '1.2.3'])", x: ['0.9', '1.2.0', '1.2.3', '1.10.0'] }] },

      { title: 'Propriétés de paramètres', lvl: 1, kind: 'checks',
        desc: 'Avec les **propriétés de paramètres** (`constructor(public readonly titulaire: string, private solde = 0)`), créez `Compte` : `deposer(m)`, `retirer(m)` (Error si solde insuffisant), `getSolde()`, `getHistorique(): readonly number[]` (dépôts positifs, retraits négatifs).',
        starter: R`class Compte {
  constructor(public readonly titulaire: string, private solde: number = 0) {}
}
`,
        sol: R`class Compte {
  private historique: number[] = [];

  constructor(public readonly titulaire: string, private solde: number = 0) {}

  deposer(m: number): void {
    this.solde += m;
    this.historique.push(m);
  }

  retirer(m: number): void {
    if (m > this.solde) throw new Error('Solde insuffisant');
    this.solde -= m;
    this.historique.push(-m);
  }

  getSolde(): number {
    return this.solde;
  }

  getHistorique(): readonly number[] {
    return this.historique;
  }
}
`,
        checks: [{ p: "const c = new Compte('Ana', 10);\nc.deposer(5);\nc.retirer(3);", e: '[c.getSolde(), c.getHistorique()]', x: [12, [5, -3]] }, { e: "raises(() => new Compte('B').retirer(1))", x: 'Error' }, { e: "new Compte('Cid').titulaire", x: 'Cid' }] },

      { title: 'Type Résultat (sans exceptions)', lvl: 2, kind: 'checks',
        desc: 'Avec `type Resultat<T> = { ok: true; valeur: T } | { ok: false; erreur: string }`, écrivez `diviser(a, b)` (erreur `"division par zéro"`) et `parseEntier(s)` (erreur `"pas un entier : <s>"`).',
        starter: R`type Resultat<T> = { ok: true; valeur: T } | { ok: false; erreur: string };
`,
        sol: R`type Resultat<T> = { ok: true; valeur: T } | { ok: false; erreur: string };

function diviser(a: number, b: number): Resultat<number> {
  return b === 0 ? { ok: false, erreur: 'division par zéro' } : { ok: true, valeur: a / b };
}

function parseEntier(s: string): Resultat<number> {
  const n = Number(s.trim());
  return s.trim() !== '' && Number.isInteger(n) ? { ok: true, valeur: n } : { ok: false, erreur: 'pas un entier : ' + s };
}
`,
        checks: [{ e: 'diviser(6, 3)', x: { ok: true, valeur: 2 } }, { e: 'diviser(1, 0)', x: { ok: false, erreur: 'division par zéro' } }, { e: "parseEntier(' 42 ')", x: { ok: true, valeur: 42 } }, { e: "parseEntier('4.2')", x: { ok: false, erreur: 'pas un entier : 4.2' } }] },

      { title: 'Fonctions asynchrones typées', lvl: 1, kind: 'checks',
        desc: '`nomsActifs(charger: () => Promise<Utilisateur[]>): Promise<string[]>` renvoie, triés, les noms des utilisateurs actifs.',
        starter: R`interface Utilisateur {
  id: number;
  nom: string;
  actif: boolean;
}

async function nomsActifs(charger: () => Promise<Utilisateur[]>): Promise<string[]> {
  ` + TODO + R`
}
`,
        sol: R`interface Utilisateur {
  id: number;
  nom: string;
  actif: boolean;
}

async function nomsActifs(charger: () => Promise<Utilisateur[]>): Promise<string[]> {
  const utilisateurs = await charger();
  return utilisateurs.filter((u) => u.actif).map((u) => u.nom).sort();
}
`,
        checks: [{ e: "nomsActifs(async () => [{ id: 1, nom: 'Zoé', actif: true }, { id: 2, nom: 'Ana', actif: true }, { id: 3, nom: 'Bob', actif: false }])", x: ['Ana', 'Zoé'] }, { e: 'nomsActifs(async () => [])', x: [] }] },

      { title: 'Générique avec PropertyKey', lvl: 3, kind: 'checks',
        desc: '`grouperPar<T, K extends PropertyKey>(items: T[], cle: (x: T) => K): Record<K, T[]>`.',
        starter: R`function grouperPar<T, K extends PropertyKey>(items: T[], cle: (x: T) => K): Record<K, T[]> {
  ` + TODO + R`
}
`,
        sol: R`function grouperPar<T, K extends PropertyKey>(items: T[], cle: (x: T) => K): Record<K, T[]> {
  const r = {} as Record<K, T[]>;
  for (const it of items) {
    const k = cle(it);
    if (!r[k]) r[k] = [];
    r[k].push(it);
  }
  return r;
}
`,
        checks: [{ e: "grouperPar(['un', 'deux', 'six'], (m) => m.length)", x: { 2: ['un'], 3: ['six'], 4: ['deux'] } }, { e: 'grouperPar([1, 2, 3, 4], (n) => (n % 2 === 0 ? "pair" : "impair"))', x: { impair: [1, 3], pair: [2, 4] } }] },

      { title: 'Types mappés', lvl: 3, kind: 'checks',
        desc: 'Avec `type Validateurs<T> = { [K in keyof T]: (v: T[K]) => boolean }`, écrivez `champsInvalides<T>(obj: T, v: Validateurs<T>): (keyof T)[]` qui renvoie les clés dont le validateur échoue.',
        starter: R`type Validateurs<T> = { [K in keyof T]: (v: T[K]) => boolean };

function champsInvalides<T>(obj: T, v: Validateurs<T>): (keyof T)[] {
  ` + TODO + R`
}
`,
        sol: R`type Validateurs<T> = { [K in keyof T]: (v: T[K]) => boolean };

function champsInvalides<T>(obj: T, v: Validateurs<T>): (keyof T)[] {
  return (Object.keys(v) as (keyof T)[]).filter((k) => !v[k](obj[k]));
}
`,
        checks: [{ e: "champsInvalides({ nom: '', age: 20 }, { nom: (s) => s.length > 0, age: (a) => a >= 18 })", x: ['nom'] }, { e: "champsInvalides({ nom: 'Ana', age: 12 }, { nom: (s) => s.length > 0, age: (a) => a >= 18 })", x: ['age'] }, { e: "champsInvalides({ x: 1 }, { x: (n) => n > 0 })", x: [] }] },

      { title: 'unknown : valider des données externes', lvl: 2, kind: 'checks',
        desc: 'Des données JSON venant d\'une API sont `unknown`. Écrivez la garde `estProduit(x: unknown): x is Produit` (nom string, prix number, tags tableau de string) et `parserProduits(json)` qui ne garde que les produits valides.',
        starter: R`interface Produit {
  nom: string;
  prix: number;
  tags: string[];
}

function estProduit(x: unknown): x is Produit {
  ` + TODO + R`
}
`,
        sol: R`interface Produit {
  nom: string;
  prix: number;
  tags: string[];
}

function estProduit(x: unknown): x is Produit {
  if (typeof x !== 'object' || x === null) return false;
  const o = x as Record<string, unknown>;
  return typeof o.nom === 'string' && typeof o.prix === 'number' && Array.isArray(o.tags) && o.tags.every((t) => typeof t === 'string');
}

function parserProduits(json: string): Produit[] {
  const d: unknown = JSON.parse(json);
  return Array.isArray(d) ? d.filter(estProduit) : [];
}
`,
        checks: [{ e: "estProduit({ nom: 'a', prix: 1, tags: [] })", x: true }, { e: "estProduit({ nom: 'a', prix: '1', tags: [] })", x: false }, { e: 'estProduit(null)', x: false },
          { e: `parserProduits('[{"nom":"x","prix":2,"tags":["a"]},{"nom":3}]').length`, x: 1 }] },

      { title: 'Map typée : inventaire', lvl: 1, kind: 'checks',
        desc: 'Classe `Inventaire` (une `Map<string, number>` privée) : `ajouter(produit, qte)`, `retirer(produit, qte): boolean` (false si stock insuffisant ; supprime l\'entrée à 0), `quantite(produit)`, `enRupture(produits: string[]): string[]`.',
        starter: R`class Inventaire {
  private stock = new Map<string, number>();
}
`,
        sol: R`class Inventaire {
  private stock = new Map<string, number>();

  ajouter(produit: string, qte: number): void {
    this.stock.set(produit, this.quantite(produit) + qte);
  }

  retirer(produit: string, qte: number): boolean {
    const s = this.quantite(produit);
    if (qte > s) return false;
    if (s === qte) this.stock.delete(produit);
    else this.stock.set(produit, s - qte);
    return true;
  }

  quantite(produit: string): number {
    return this.stock.get(produit) ?? 0;
  }

  enRupture(produits: string[]): string[] {
    return produits.filter((p) => this.quantite(p) === 0);
  }
}
`,
        checks: [{ p: "const i = new Inventaire();\ni.ajouter('pomme', 5);\ni.ajouter('pomme', 2);", e: "i.quantite('pomme')", x: 7 }, { p: "const i = new Inventaire();\ni.ajouter('kiwi', 1);", e: "[i.retirer('kiwi', 2), i.retirer('kiwi', 1), i.quantite('kiwi')]", x: [false, true, 0] },
          { p: "const i = new Inventaire();\ni.ajouter('a', 1);", e: "i.enRupture(['a', 'b'])", x: ['b'] }] },

      { title: 'États d\'interface (union discriminée)', lvl: 2, kind: 'checks',
        desc: 'Un écran peut être en chargement, en succès (avec des données) ou en erreur. `afficher(e: Etat)` → `"Chargement…"`, les données jointes par `", "` (ou `"Aucun résultat"`), ou `"Erreur : <message>"`.',
        starter: R`type Etat =
  | { statut: 'chargement' }
  | { statut: 'succes'; donnees: string[] }
  | { statut: 'erreur'; message: string };

function afficher(e: Etat): string {
  ` + TODO + R`
}
`,
        sol: R`type Etat =
  | { statut: 'chargement' }
  | { statut: 'succes'; donnees: string[] }
  | { statut: 'erreur'; message: string };

function afficher(e: Etat): string {
  switch (e.statut) {
    case 'chargement':
      return 'Chargement…';
    case 'succes':
      return e.donnees.length ? e.donnees.join(', ') : 'Aucun résultat';
    case 'erreur':
      return 'Erreur : ' + e.message;
  }
}
`,
        checks: [{ e: "afficher({ statut: 'chargement' })", x: 'Chargement…' }, { e: "afficher({ statut: 'succes', donnees: ['a', 'b'] })", x: 'a, b' }, { e: "afficher({ statut: 'succes', donnees: [] })", x: 'Aucun résultat' }, { e: "afficher({ statut: 'erreur', message: '404' })", x: 'Erreur : 404' }] },

      { title: 'Mémoïsation typée', lvl: 3, kind: 'checks',
        desc: '`memoize<A extends unknown[], R>(fn: (...args: A) => R): (...args: A) => R` : la version mémoïsée garde exactement la signature de la fonction d\'origine.',
        starter: R`function memoize<A extends unknown[], R>(fn: (...args: A) => R): (...args: A) => R {
  ` + TODO + R`
}
`,
        sol: R`function memoize<A extends unknown[], R>(fn: (...args: A) => R): (...args: A) => R {
  const cache = new Map<string, R>();
  return (...args: A): R => {
    const k = JSON.stringify(args);
    if (!cache.has(k)) cache.set(k, fn(...args));
    return cache.get(k) as R;
  };
}
`,
        checks: [{ p: 'let n = 0;\nconst lent = memoize((a: number, b: number) => { n++; return a + b; });\nlent(1, 2); lent(1, 2);', e: '[lent(1, 2), n]', x: [3, 1] }, { p: "const maj = memoize((s: string) => s.toUpperCase());", e: "maj('ok')", x: 'OK' }] },

      { title: 'Bus d\'événements typé', lvl: 3, kind: 'checks',
        desc: '`Bus<E>` où E décrit les événements (`{ connexion: string; achat: number }`) : `on(evt, f)` renvoie une fonction de désabonnement ; `emit(evt, charge)` appelle les écouteurs. Le compilateur doit refuser `emit(\'achat\', \'texte\')`.',
        starter: R`class Bus<E extends Record<string, unknown>> {
  on<K extends keyof E>(evt: K, f: (charge: E[K]) => void): () => void {
    ` + TODO + R`
  }

  emit<K extends keyof E>(evt: K, charge: E[K]): void {
    ` + TODO + R`
  }
}
`,
        sol: R`class Bus<E extends Record<string, unknown>> {
  private ecouteurs = new Map<keyof E, Array<(charge: any) => void>>();

  on<K extends keyof E>(evt: K, f: (charge: E[K]) => void): () => void {
    const liste = this.ecouteurs.get(evt) ?? [];
    liste.push(f);
    this.ecouteurs.set(evt, liste);
    return () => {
      this.ecouteurs.set(evt, (this.ecouteurs.get(evt) ?? []).filter((g) => g !== f));
    };
  }

  emit<K extends keyof E>(evt: K, charge: E[K]): void {
    (this.ecouteurs.get(evt) ?? []).forEach((f) => f(charge));
  }
}
`,
        checks: [{ p: "type Evts = { connexion: string; achat: number };\nconst bus = new Bus<Evts>();\nconst recu: string[] = [];\nbus.on('connexion', (nom) => { recu.push(nom); });\nbus.emit('connexion', 'Ana');", e: 'recu', x: ['Ana'] },
          { p: "const bus = new Bus<{ n: number }>();\nlet s = 0;\nconst stop = bus.on('n', (x) => { s += x; });\nbus.emit('n', 2);\nstop();\nbus.emit('n', 5);", e: 's', x: 2 }] },

      { title: 'any ou unknown ?', lvl: 1, q: 'Quelle est la différence entre `any` et `unknown` ?', opts: ['Aucune', '`unknown` oblige à vérifier le type avant utilisation ; `any` désactive toute vérification', '`any` est plus sûr que `unknown`', '`unknown` n\'existe qu\'en JavaScript'], ans: 1,
        explain: 'Préférez `unknown` pour des données externes (JSON, saisie) puis rétrécissez avec des gardes ; `any` fait disparaître les garanties du compilateur.' },
      { title: 'Typage structurel', lvl: 2, q: 'Avec `interface Point { x: number; y: number }`, la ligne `const p: Point = obj;` où `obj` vaut `{ x: 1, y: 2, z: 3 }` (variable déjà déclarée) compile-t-elle ?', opts: ['Oui : TypeScript compare la **forme** des types (typage structurel)', 'Non, il faut `implements Point`', 'Non, la propriété z est interdite dans tous les cas', 'Seulement avec `as Point`'], ans: 0,
        explain: 'TypeScript est **structurel** : un objet qui possède au moins les propriétés attendues est compatible. Seul un **littéral objet** écrit directement subit la vérification des propriétés en trop.' },
      { title: 'Types à l\'exécution', lvl: 1, q: 'Peut-on tester `if (x instanceof MonInterface)` en TypeScript ?', opts: ['Oui', 'Non : les interfaces sont effacées à la compilation, elles n\'existent pas à l\'exécution', 'Oui, mais seulement en mode strict', 'Oui, avec typeof'], ans: 1,
        explain: 'Il faut une **garde de type** (`function estX(v): v is X`) ou une classe (qui existe à l\'exécution).' },
      { title: 'Assertion as', lvl: 2, q: 'Que fait `const u = donnees as Utilisateur;` ?', opts: ['Vérifie à l\'exécution que donnees est un Utilisateur', 'Convertit l\'objet', 'Dit au compilateur de considérer donnees comme un Utilisateur, **sans aucune vérification** à l\'exécution', 'Crée une copie typée'], ans: 2,
        explain: 'Une assertion est une promesse faite au compilateur. Si elle est fausse, l\'erreur surgira plus tard à l\'exécution. Préférez la validation (garde de type, bibliothèque comme Zod).' },
      { title: 'interface ou type', lvl: 1, q: 'Lequel ne peut **pas** s\'écrire avec une `interface` ?', opts: ['Un objet avec des méthodes', 'Une union `string | number`', 'Un objet qui en étend un autre', 'Un objet avec une propriété optionnelle'], ans: 1,
        explain: 'Les unions, tuples et types calculés s\'écrivent avec `type`. Les interfaces décrivent des formes d\'objets et peuvent être étendues ou fusionnées.' },
    ],
  });
})();
