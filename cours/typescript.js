/* Leçons TypeScript (module ts). ${D} insère un « $ » dans les R`...`. */
(function () {
  const R = String.raw;
  const D = '$';
  RD.lessons('ts', [
    { t: 'Pourquoi TypeScript ?', md: R`
### JavaScript + des types
TypeScript est JavaScript **augmenté d'annotations de types**. Le compilateur (´tsc´) vérifie le code, puis **efface** les types pour produire du JavaScript normal. Aucun type n'existe à l'exécution.
´´´ts
function prixTtc(ht: number, taux: number = 0.2): number {
  return ht * (1 + taux);
}
prixTtc("100");       // ❌ erreur à la compilation : string n'est pas assignable à number
´´´
>? Les types sont un filet de sécurité et une documentation vivante : l'éditeur sait ce que contient chaque variable, propose les bonnes propriétés, signale une faute de frappe ou un ´undefined´ oublié **avant** que l'utilisateur ne tombe dessus. Sur un gros projet à plusieurs, c'est un gain énorme.

### L'inférence : on n'annote pas tout
´´´ts
let n = 5;                     // TypeScript déduit : number
const noms = ["Ana", "Bob"];   // string[]
const total = noms.length * 2; // number
´´´
On annote surtout les **paramètres de fonctions**, les **retours** des fonctions publiques et les **structures de données**. Le reste est déduit.

### Les types de base
´´´ts
let nom: string; let age: number; let actif: boolean;
let notes: number[];                  // ou Array<number>
let point: [number, number];          // tuple : longueur et types fixés
let rien: null; let absent: undefined;
let inconnu: unknown;                 // n'importe quoi, mais à vérifier avant usage
let nImporteQuoi: any;                // désactive le contrôle : à éviter
function log(msg: string): void { }   // ne renvoie rien
function echec(msg: string): never { throw new Error(msg); }   // ne se termine jamais
´´´
>! ´any´ éteint TypeScript : une erreur de type passe inaperçue et se propage. Préférez ´unknown´, qui oblige à vérifier le type avant de s'en servir.

### Le mode strict
Dans ´tsconfig.json´, ´"strict": true´ active les vérifications importantes, dont ´strictNullChecks´ : ´null´ et ´undefined´ ne sont plus acceptés partout, il faut les prévoir explicitement. C'est le réglage recommandé (et celui des exercices).

>+ TypeScript vérifie à la compilation puis disparaît. Annotez paramètres et retours, laissez l'inférence faire le reste. ´unknown´ plutôt que ´any´. Toujours ´strict: true´.
` },

    { t: 'Décrire des données : objets, unions, littéraux', md: R`
### Types d'objets : interface ou type
´´´ts
interface Produit {
  readonly id: number;        // non modifiable
  nom: string;
  prix: number;
  description?: string;       // optionnel : string | undefined
}
type Point = { x: number; y: number };
´´´
´interface´ et ´type´ sont presque interchangeables pour décrire des objets. ´interface´ peut être étendue (´extends´) et complétée ; ´type´ sait aussi exprimer des unions, des tuples, des types calculés.

### Typage structurel
TypeScript compare les **formes**, pas les noms : un objet qui a les bonnes propriétés convient, quelle que soit sa « classe ».
´´´ts
function afficher(p: { nom: string }) { }
const prod = { id: 1, nom: "Souris", prix: 19.9 };
afficher(prod);   // ✅ prod a bien un nom
´´´

### Unions et types littéraux
´´´ts
type Statut = "en cours" | "livrée" | "annulée";   // seulement ces trois chaînes
let s: Statut = "livrée";
s = "perdue";       // ❌
function formater(x: string | number): string {
  return typeof x === "number" ? x.toFixed(2) : x;
}
´´´

### Le rétrécissement (narrowing)
Dans une union, TypeScript **affine** le type après une vérification :
´´´ts
function longueur(x: string | string[] | null): number {
  if (x === null) return 0;          // ici x : string | string[]
  if (typeof x === "string") return x.length;   // ici x : string
  return x.length;                   // ici x : string[]
}
´´´
Vérifications reconnues : ´typeof´, ´instanceof´, ´in´, comparaison à une valeur, ´Array.isArray´, et vos propres **gardes de type** (´function estProduit(x: unknown): x is Produit´).

### Unions discriminées : le motif le plus utile
´´´ts
type Resultat =
  | { etat: "chargement" }
  | { etat: "succes"; donnees: Produit[] }
  | { etat: "erreur"; message: string };

function rendu(r: Resultat): string {
  switch (r.etat) {
    case "chargement": return "…";
    case "succes": return ´${D}{r.donnees.length} produits´;   // donnees n'existe que dans ce cas
    case "erreur": return r.message;
    default: {
      const jamais: never = r;     // erreur de compilation si on oublie un cas
      return jamais;
    }
  }
}
´´´
>? Un champ commun (´etat´) dit quelle variante on a. Le compilateur garantit qu'on ne lit ´donnees´ que quand elle existe, et la vérification ´never´ signale tout cas oublié le jour où on ajoute une variante.

### Intersections
´type Horodate = { creeLe: Date }; type ProduitHorodate = Produit & Horodate;´ : un objet qui a les deux formes.

### null et undefined
´´´ts
function trouver(id: number): Produit | undefined { ... }
const p = trouver(3);
p.nom;          // ❌ p est peut-être undefined
p?.nom;         // ✅ string | undefined
p!.nom;         // « je sais qu'il existe » : à éviter, cela désactive la vérification
´´´

>+ ´interface´/´type´ pour les objets, ´?´ optionnel, ´readonly´. Unions ´A | B´ et littéraux pour les valeurs permises. Rétrécir avec ´typeof´, ´in´, ´instanceof´. Unions discriminées + ´switch´ + ´never´ pour des états sûrs. Pas de ´!´ à la légère.
` },

    { t: 'Génériques', md: R`
### Écrire une fonction pour « n'importe quel type », sans perdre l'information
´´´ts
function premier<T>(liste: T[]): T | undefined {
  return liste[0];
}
const n = premier([1, 2, 3]);       // n : number | undefined
const s = premier(["a", "b"]);      // s : string | undefined
´´´
´T´ est un **paramètre de type** : TypeScript le déduit à l'appel. Avec ´any´, on aurait perdu le type du résultat.

### Contraintes
´´´ts
function plusLong<T extends { length: number }>(a: T, b: T): T {
  return a.length >= b.length ? a : b;
}
function lire<T, K extends keyof T>(obj: T, cle: K): T[K] {
  return obj[cle];
}
lire({ nom: "Ana", age: 30 }, "age");   // number
lire({ nom: "Ana" }, "email");          // ❌ "email" n'est pas une clé
´´´
´keyof T´ = l'union des noms de propriétés de T ; ´T[K]´ = le type de la propriété K.

### Génériques dans les types et les classes
´´´ts
interface ReponseApi<T> {
  donnees: T;
  page: number;
  total: number;
}
type ListeProduits = ReponseApi<Produit[]>;

class Pile<T> {
  private elements: T[] = [];
  empiler(x: T): void { this.elements.push(x); }
  depiler(): T | undefined { return this.elements.pop(); }
}
async function getJson<T>(url: string): Promise<T> {
  const r = await fetch(url);
  return r.json() as Promise<T>;
}
const produits = await getJson<Produit[]>("/api/produits");
´´´
>! ´as´ (assertion de type) dit au compilateur « crois-moi » : aucune vérification n'est faite à l'exécution. Si l'API renvoie autre chose, l'erreur surgira plus loin. Pour des données externes, validez-les (bibliothèques **zod**, valibot).

### Types utilitaires
| Utilitaire | Résultat |
|---|---|
| ´Partial<T>´ | toutes les propriétés optionnelles (formulaire de modification) |
| ´Required<T>´ | toutes obligatoires |
| ´Readonly<T>´ | toutes en lecture seule |
| ´Pick<T, "nom">´ | seulement certaines propriétés |
| ´Omit<T, "id">´ | toutes sauf certaines (création sans id) |
| ´Record<K, V>´ | objet dont les clés sont K et les valeurs V |
| ´ReturnType<typeof f>´ | le type renvoyé par une fonction |
| ´Awaited<P>´ | le type contenu dans une promesse |
| ´NonNullable<T>´ | retire null et undefined |

´´´ts
type NouveauProduit = Omit<Produit, "id">;
type MiseAJourProduit = Partial<NouveauProduit>;
const stock: Record<string, number> = { souris: 40, clavier: 15 };
´´´

>+ ´<T>´ pour garder l'information de type à travers une fonction ou une classe. ´extends´ pour contraindre, ´keyof´ et ´T[K]´ pour les clés. ´Partial´, ´Pick´, ´Omit´, ´Record´ au quotidien. ´as´ ne vérifie rien : validez les données externes.
` },

    { t: 'Classes, modules et types avancés', md: R`
### Les classes en TypeScript
´´´ts
abstract class Forme {
  abstract aire(): number;
  decrire(): string { return ´Aire : ${D}{this.aire().toFixed(2)}´; }
}
class Cercle extends Forme {
  constructor(private readonly rayon: number) { super(); }   // propriété déclarée dans le constructeur
  aire(): number { return Math.PI * this.rayon ** 2; }
}
interface Comparable<T> { comparer(autre: T): number; }
class Version implements Comparable<Version> { ... }
´´´
´private´, ´protected´, ´public´ sont vérifiés à la compilation seulement ; pour une confidentialité réelle à l'exécution, utilisez ´#champ´.

### Enums ou unions ?
´´´ts
enum Role { Admin = "ADMIN", Lecteur = "LECTEUR" }   // génère du code JavaScript
type Role2 = "ADMIN" | "LECTEUR";                    // disparaît à la compilation
const ROLES = ["ADMIN", "LECTEUR"] as const;
type Role3 = typeof ROLES[number];                   // "ADMIN" | "LECTEUR", et on a aussi la liste
´´´
Beaucoup d'équipes préfèrent les unions de littéraux (plus simples, aucun code généré).

### as const et satisfies
´´´ts
const config = { mode: "prod", port: 8080 } as const;   // types littéraux en lecture seule
const couleurs = { primaire: "#0057b8", erreur: "#c00" } satisfies Record<string, string>;
// satisfies vérifie la forme sans élargir le type : couleurs.primaire reste "#0057b8"
´´´

### Types conditionnels et mappés (pour comprendre les bibliothèques)
´´´ts
type SansNull<T> = T extends null | undefined ? never : T;
type Optionnel<T> = { [K in keyof T]?: T[K] };        // c'est ainsi qu'est défini Partial
type Getters<T> = { [K in keyof T as ´get${D}{Capitalize<string & K>}´]: () => T[K] };
´´´
Vous en écrirez rarement, mais les lire aide à comprendre les messages d'erreur des bibliothèques.

### Typer les fonctions
´´´ts
type Comparateur<T> = (a: T, b: T) => number;
function trier<T>(t: T[], cmp: Comparateur<T>): T[] { return [...t].sort(cmp); }
function creer(nom: string): Produit;                    // surcharges
function creer(nom: string, prix: number): Produit;
function creer(nom: string, prix = 0): Produit { ... }
´´´

### Configuration et outillage
- ´tsconfig.json´ : ´strict´, ´target´ (version de JS produite), ´module´, ´paths´.
- ´tsc --noEmit´ pour vérifier sans produire de fichiers (souvent en CI).
- Les bibliothèques JavaScript fournissent leurs types, ou via ´@types/nom´ (´npm i -D @types/node´).
- Les frameworks (Angular, NestJS) sont en TypeScript ; React s'utilise avec TypeScript dans la grande majorité des projets.

>+ Modificateurs ´private/protected´ (compilation) ou ´#champ´ (exécution). Unions de littéraux plutôt qu'enums. ´as const´, ´satisfies´. Comprendre les types mappés aide à lire les bibliothèques. ´tsc --noEmit´ en CI.
` },
  ]);
})();
