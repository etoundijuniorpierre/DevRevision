/* Leçons JavaScript : logique (js-logic) et langage (js-lang).
 * Dans les R`...`, ´ devient un accent grave et ${D} insère un « $ » (pour écrire les gabarits ´...${D}{x}...´). */
(function () {
  const R = String.raw;
  const D = '$';

  RD.lessons('js-logic', [
    { t: 'JavaScript pour l\'algorithmique', md: R`
### Où tourne JavaScript ?
JavaScript est **le** langage des navigateurs ; avec **Node.js**, il tourne aussi côté serveur et en ligne de commande. Ici, votre code s'exécute dans votre navigateur.

### Déclarer : const, let (et oublier var)
´´´js
const TVA = 0.2;          // ne peut pas être réaffectée (à préférer par défaut)
let total = 0;            // réaffectable
total += 5;
const notes = [12, 15];
notes.push(9);            // autorisé : const empêche de réaffecter "notes", pas de modifier le tableau
´´´
>! ´var´ est l'ancienne façon : portée de fonction (pas de bloc) et « remontée » (hoisting) surprenante. Utilisez ´const´, et ´let´ quand la valeur doit changer.

### Les nombres : un seul type
´´´js
7 / 2                // 3.5 (pas de division entière)
Math.floor(7 / 2)    // 3
Math.trunc(-7 / 2)   // -3
7 % 2                // 1   ;  -7 % 2 → -1
2 ** 10              // 1024
0.1 + 0.2            // 0.30000000000000004
Number.MAX_SAFE_INTEGER   // 9007199254740991 : au-delà, les entiers perdent en précision → BigInt (10n ** 20n)
parseInt("42px")     // 42      Number("42px") → NaN
´´´
´NaN´ (« pas un nombre ») est le résultat d'un calcul impossible. Il n'est égal à rien, même pas à lui-même : testez avec ´Number.isNaN(x)´.

### Égalité : toujours ===
´´´js
0 == ""          // true  (conversion implicite !)
"1" == 1         // true
null == undefined// true
0 === ""         // false ✅
´´´
>! ´==´ convertit les types avant de comparer, avec des règles difficiles à retenir. Utilisez **toujours** ´===´ et ´!==´.

### Chaînes
´´´js
const s = "bonjour";
s.length; s[0]; s.at(-1); s.slice(1, 4); s.toUpperCase();
s.split(""); [..."abc"]; s.includes("jour"); s.indexOf("j"); s.replaceAll("o", "0");
s.split("").reverse().join("");      // inverser
´Total : ${D}{prix * 2} €´             // gabarit (template literal) entre accents graves
s.charCodeAt(0); String.fromCharCode(98);
´´´

### Boucles
´´´js
for (let i = 0; i < t.length; i++) { }
for (const x of t) { }                 // les VALEURS (tableaux, chaînes, Map, Set)
for (const [i, x] of t.entries()) { }  // indice + valeur
for (const cle in objet) { }           // les CLÉS d'un objet (à éviter sur les tableaux)
while (cond) { }
´´´

### Les valeurs « falsy »
´false´, ´0´, ´""´, ´null´, ´undefined´, ´NaN´ sont considérées comme fausses dans un ´if´. Tout le reste est vrai, **y compris** ´[]´ et ´{}´ (contrairement à Python). Pour tester un tableau vide : ´if (t.length === 0)´.

>+ ´const´ par défaut, ´let´ sinon, jamais ´var´. Un seul type ´number´ (pas de division entière : ´Math.floor´). Toujours ´===´. Gabarits avec des accents graves. ´for...of´ pour les valeurs. ´[]´ est « truthy ».
` },

    { t: 'Tableaux, objets, Map et Set', md: R`
### Les méthodes de tableau indispensables
´´´js
const nums = [5, 1, 8, 3];
nums.map(x => x * 2);                 // [10, 2, 16, 6]   transformer
nums.filter(x => x > 2);              // [5, 8, 3]        garder
nums.reduce((acc, x) => acc + x, 0);  // 17               agréger
nums.find(x => x > 4);                // 5                premier qui correspond (ou undefined)
nums.findIndex(x => x > 4);           // 0
nums.some(x => x > 7);                // true             au moins un
nums.every(x => x > 0);               // true             tous
nums.includes(8);                     // true
nums.slice(1, 3);                     // [1, 8]           copie d'une partie
nums.flat(); nums.flatMap(x => [x, x]);
Array.from({ length: 3 }, (_, i) => i * i);   // [0, 1, 4]
´´´
Méthodes qui **modifient** le tableau : ´push´, ´pop´, ´shift´, ´unshift´, ´splice´, ´sort´, ´reverse´, ´fill´. Versions qui renvoient une copie (récentes) : ´toSorted´, ´toReversed´, ´toSpliced´, ´with´.

>! ´[10, 9, 1].sort()´ donne ´[1, 10, 9]´ : sans comparateur, ´sort´ trie **comme du texte**. Pour des nombres : ´t.sort((a, b) => a - b)´ (croissant) ou ´(a, b) => b - a´ (décroissant).

>! ´shift()´ et ´unshift()´ décalent tous les éléments : O(n). Dans une boucle (file d'attente d'un BFS), préférez un indice de lecture qui avance.

### Objets
´´´js
const client = { nom: "Diallo", ville: "Lyon", age: 34 };
client.nom; client["ville"];
client.email = "m@d.fr";
delete client.age;
"nom" in client;                     // true
Object.keys(client); Object.values(client); Object.entries(client);
const { nom, ville = "?" } = client;  // déstructuration avec valeur par défaut
const copie = { ...client, ville: "Paris" };   // copie superficielle + modification
´´´

### Map et Set
Pour un dictionnaire dont les clés sont des données (identifiants, mots), ´Map´ est plus adapté qu'un objet : clés de n'importe quel type, ordre d'insertion garanti, ´size´.
´´´js
const freq = new Map();
for (const c of "banane") freq.set(c, (freq.get(c) ?? 0) + 1);
freq.get("a");          // 2
[...freq.entries()];    // [["b",1],["a",2],["n",2],["e",1]]

const vus = new Set([1, 2, 2, 3]);   // {1, 2, 3}
vus.has(2); vus.add(4); vus.size;
const uniques = [...new Set(tableau)];   // dédoublonner
´´´

### Références et copies
Comme en Python, les objets et tableaux sont manipulés par **référence** :
´´´js
const a = [1, 2]; const b = a; b.push(3);   // a vaut [1, 2, 3]
const c = [...a];                          // copie superficielle
const profonde = structuredClone(objet);   // copie profonde
[1, 2] === [1, 2]                          // false : deux objets différents
´´´

>+ ´map / filter / reduce / find / some / every´. ´sort´ sans comparateur trie en texte. Déstructuration et spread ´...´ pour copier. ´Map´ et ´Set´ pour compter et dédoublonner. Comparer des objets avec ´===´ compare les références.
` },

    { t: 'Les motifs de résolution en JavaScript', md: R`
Les motifs sont les mêmes que dans tous les langages (voir la leçon Python sur les motifs) ; voici leur écriture idiomatique en JavaScript.

### Déjà vus (Map)
´´´js
function deuxSommes(nums, cible) {
  const vus = new Map();
  for (let i = 0; i < nums.length; i++) {
    const j = vus.get(cible - nums[i]);
    if (j !== undefined) return [j, i];     // attention : j peut valoir 0, ne pas écrire if (j)
    vus.set(nums[i], i);
  }
  return [];
}
´´´
>! ´if (j)´ serait faux pour ´j = 0´ (valeur falsy). Comparez explicitement à ´undefined´, ou utilisez ´vus.has(...)´.

### Deux pointeurs
´´´js
function estPalindrome(s) {
  const t = s.toLowerCase().replace(/[^a-z0-9]/g, "");
  let g = 0, d = t.length - 1;
  while (g < d) if (t[g++] !== t[d--]) return false;
  return true;
}
´´´

### Fenêtre glissante
´´´js
function plusLongueSansRepetition(s) {
  const dernier = new Map();
  let debut = 0, best = 0;
  for (let i = 0; i < s.length; i++) {
    if (dernier.has(s[i]) && dernier.get(s[i]) >= debut) debut = dernier.get(s[i]) + 1;
    dernier.set(s[i], i);
    best = Math.max(best, i - debut + 1);
  }
  return best;
}
´´´

### Regrouper
´´´js
const parLongueur = Object.groupBy(mots, m => m.length);   // récent ; sinon reduce :
const groupes = mots.reduce((acc, m) => ((acc[m.length] ??= []).push(m), acc), {});
´´´

### Récursion et mémoïsation
´´´js
const memo = new Map();
function fib(n) {
  if (n < 2) return n;
  if (!memo.has(n)) memo.set(n, fib(n - 1) + fib(n - 2));
  return memo.get(n);
}
´´´

### Matrices
´´´js
const grille = Array.from({ length: 3 }, () => Array(4).fill(0));   // ✅ lignes distinctes
const piege = Array(3).fill(Array(4).fill(0));                      // ❌ trois fois la même ligne
const transposee = m[0].map((_, j) => m.map(ligne => ligne[j]));
´´´

>+ ´Map´ pour les déjà-vus (tester avec ´has´ ou ´!== undefined´), deux pointeurs, fenêtre glissante, ´reduce´ pour regrouper, ´Array.from´ pour créer des matrices sans partage de lignes.
` },
  ]);

  RD.lessons('js-lang', [
    { t: 'Portée, hoisting et fermetures', md: R`
### Portée de bloc
´let´ et ´const´ n'existent que dans le bloc ´{ }´ où ils sont déclarés. ´var´ existe dans toute la **fonction**.
´´´js
if (true) { let a = 1; var b = 2; }
console.log(b);   // 2
console.log(a);   // ReferenceError
´´´

### Le hoisting (« remontée »)
Avant d'exécuter une portée, le moteur JavaScript enregistre toutes ses déclarations. Conséquences :
´´´js
direBonjour();                 // ✅ fonctionne : les déclarations de fonction sont remontées entièrement
function direBonjour() { console.log("Bonjour"); }

console.log(x);                // undefined (et pas d'erreur) : var est remontée, mais pas sa valeur
var x = 5;

console.log(y);                // ReferenceError : y est dans la « zone morte temporelle »
let y = 5;

saluer();                      // TypeError : saluer est une variable (undefined), pas encore une fonction
var saluer = function () {};
´´´
>? Retenez : les ´function nom() {}´ sont utilisables avant leur ligne ; les variables ´let/const´ ne le sont pas (erreur claire) ; ´var´ donne ´undefined´ (bug silencieux). Encore une raison d'abandonner ´var´.

### Fermetures (closures)
Une fonction **garde accès** aux variables de l'endroit où elle a été **créée**, même après la fin de la fonction englobante :
´´´js
function creerCompteur() {
  let n = 0;                    // variable privée : inaccessible de l'extérieur
  return {
    incrementer: () => ++n,
    valeur: () => n,
  };
}
const c = creerCompteur();
c.incrementer(); c.incrementer();
c.valeur();   // 2
´´´
Usages : données privées, fabriques de fonctions, gestionnaires d'événements qui se souviennent d'un contexte, mémoïsation, ´debounce´.

### Le piège de la boucle avec var
´´´js
for (var i = 0; i < 3; i++) setTimeout(() => console.log(i));   // 3, 3, 3
for (let i = 0; i < 3; i++) setTimeout(() => console.log(i));   // 0, 1, 2
´´´
Avec ´var´, il n'y a qu'**un** ´i´ partagé ; quand les fonctions s'exécutent, la boucle est finie et ´i´ vaut 3. ´let´ crée un nouveau ´i´ à chaque tour.

### Les modules
Chaque fichier est un **module** avec sa propre portée ; on choisit ce qu'on exporte :
´´´js
// prix.js
export const TVA = 0.2;
export function ttc(ht) { return ht * (1 + TVA); }
export default class Panier { }

// app.js
import Panier, { ttc, TVA } from "./prix.js";
const { ttc: calcul } = await import("./prix.js");   // import dynamique (chargement à la demande)
´´´
Node.js utilise aussi l'ancien format CommonJS (´require´ / ´module.exports´).

>+ ´let/const´ : portée de bloc, erreur si utilisées avant déclaration. Les fonctions déclarées sont remontées. Une fermeture se souvient des variables de son lieu de création. Modules ES : ´export´ / ´import´.
` },

    { t: 'this, fonctions fléchées et classes', md: R`
### Ce que vaut this
En JavaScript, ´this´ ne dépend pas de l'endroit où la fonction est écrite, mais de **la façon dont elle est appelée** :
| Appel | ´this´ vaut |
|---|---|
| ´objet.methode()´ | ´objet´ |
| ´fonction()´ seule | ´undefined´ en mode strict (modules, classes) |
| ´new Classe()´ | le nouvel objet |
| ´f.call(obj)´, ´f.apply(obj)´, ´f.bind(obj)´ | ´obj´ |
| fonction **fléchée** | le ´this´ de l'endroit où elle est **écrite** (elle n'a pas son propre this) |

´´´js
const compteur = {
  n: 0,
  incrementer() { this.n++; },
};
compteur.incrementer();            // ✅ this = compteur
const f = compteur.incrementer;
f();                               // ❌ TypeError : this est undefined
setTimeout(compteur.incrementer, 100);   // ❌ même problème : la méthode est passée sans son objet
setTimeout(() => compteur.incrementer(), 100);   // ✅
setTimeout(compteur.incrementer.bind(compteur), 100);   // ✅
´´´
>! Extraire une méthode de son objet (callback, gestionnaire d'événement) lui fait perdre son ´this´. Solutions : une fonction fléchée qui appelle la méthode, ou ´bind´.

### Fonctions fléchées
´´´js
const carre = x => x * x;
const somme = (a, b) => a + b;
const creer = (nom) => ({ nom });   // renvoyer un objet : parenthèses obligatoires
´´´
Elles sont idéales pour les callbacks (´map´, ´then´, ´setTimeout´) **parce qu'elles** gardent le ´this´ extérieur. Elles ne conviennent pas comme méthodes d'objet ou constructeurs.

### Les classes
´´´js
class Compte {
  #solde = 0;                       // champ privé (vraiment inaccessible de l'extérieur)
  static nbComptes = 0;

  constructor(titulaire) {
    this.titulaire = titulaire;
    Compte.nbComptes++;
  }
  deposer(montant) {
    if (montant <= 0) throw new RangeError("Montant invalide");
    this.#solde += montant;
    return this;                    // permet d'enchaîner : c.deposer(10).deposer(5)
  }
  get solde() { return this.#solde; }   // accesseur : c.solde
}

class CompteEpargne extends Compte {
  constructor(titulaire, taux) {
    super(titulaire);               // obligatoire avant d'utiliser this
    this.taux = taux;
  }
}
´´´

### Sous le capot : les prototypes
Les classes JavaScript sont une syntaxe plus agréable pour le système de **prototypes**. Chaque objet a un lien vers un autre objet, son prototype ; quand une propriété est absente, JavaScript la cherche dans le prototype, puis dans le prototype du prototype… (la **chaîne de prototypes**).
´´´js
const c = new Compte("Ana");
Object.getPrototypeOf(c) === Compte.prototype;     // true : les méthodes vivent là, partagées
c.hasOwnProperty("titulaire");                     // true  (propre à l'objet)
c.hasOwnProperty("deposer");                       // false (héritée du prototype)
[].map === Array.prototype.map;                    // true
´´´
>? C'est pourquoi les méthodes ne sont pas recopiées dans chaque objet : elles sont rangées une fois dans le prototype et partagées par toutes les instances.

>+ ´this´ dépend de l'appel ; une méthode passée en callback perd son ´this´ (fléchée ou ´bind´). Les fléchées n'ont pas de ´this´ propre. Classes : ´constructor´, ´#privé´, ´get´, ´static´, ´extends´ + ´super´. Héritage = chaîne de prototypes.
` },

    { t: 'Asynchrone : boucle d\'événements, promesses, async/await', md: R`
### Un seul fil d'exécution
JavaScript exécute votre code sur **un seul thread**. Pour ne pas bloquer pendant une attente (réseau, minuteur, fichier), il **délègue** l'attente au navigateur (ou à Node) et continue ; quand le résultat arrive, une fonction de rappel est mise en **file d'attente**.

La **boucle d'événements** (event loop) :
1. exécute le code en cours jusqu'au bout (la pile d'appels se vide) ;
2. exécute **toutes** les **microtâches** (callbacks de promesses : ´then´, suite d'un ´await´) ;
3. prend **une** **tâche** (macrotâche : ´setTimeout´, événement clic, réponse réseau…), et recommence.
´´´js
console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3"));
console.log("4");
// affiche 1, 4, 3, 2
´´´
>! Un calcul long (boucle de 2 secondes) **bloque tout** : l'interface ne répond plus, aucun événement n'est traité. Découpez-le, ou déplacez-le dans un **Web Worker** (c'est ce que fait cette plateforme pour exécuter votre code).

### Les promesses
Une **promesse** représente un résultat futur : en attente, puis tenue (valeur) ou rompue (erreur).
´´´js
fetch("/api/produits")
  .then(rep => {
    if (!rep.ok) throw new Error("HTTP " + rep.status);
    return rep.json();
  })
  .then(produits => afficher(produits))
  .catch(err => console.error(err))
  .finally(() => masquerChargement());
´´´

### async / await
La même chose, écrite comme du code séquentiel :
´´´js
async function chargerProduits() {
  try {
    const rep = await fetch("/api/produits");
    if (!rep.ok) throw new Error(´HTTP ${D}{rep.status}´);
    return await rep.json();
  } catch (err) {
    console.error("Chargement impossible", err);
    return [];
  }
}
´´´
Une fonction ´async´ renvoie **toujours** une promesse. ´await´ met la fonction en pause (sans bloquer le reste du programme) jusqu'au résultat.

>! ´fetch´ ne rejette **pas** la promesse sur une erreur HTTP (404, 500) : seulement sur une panne réseau. Vérifiez ´rep.ok´.

### En parallèle plutôt qu'en série
´´´js
// ❌ 3 appels l'un après l'autre : 3 × 200 ms
const a = await getA(); const b = await getB(); const c = await getC();
// ✅ en parallèle : ~200 ms
const [a2, b2, c2] = await Promise.all([getA(), getB(), getC()]);
´´´
´Promise.all´ échoue dès qu'une promesse échoue ; ´Promise.allSettled´ attend tout et donne le statut de chacune ; ´Promise.race´ / ´Promise.any´ prennent la première.

>! Oublier ´await´ est un bug très courant : la variable contient une **promesse** au lieu du résultat (´[object Promise]´), et les erreurs passent inaperçues. Dans une boucle ´forEach´, ´await´ ne fonctionne pas comme prévu : utilisez ´for...of´ ou ´Promise.all(t.map(...))´.

>+ Un seul thread + boucle d'événements : microtâches (promesses) avant macrotâches (timers, événements). Promesses : ´then / catch / finally´. ´async/await´ + ´try/catch´. ´Promise.all´ pour paralléliser. Vérifier ´rep.ok´ avec fetch. Ne jamais oublier ´await´.
` },

    { t: 'Le JavaScript moderne', md: R`
### Opérateurs utiles
´´´js
const ville = client?.adresse?.ville;          // chaînage optionnel : undefined au lieu d'une erreur
const nb = parametres.limite ?? 20;           // ?? : seulement si null/undefined (0 et "" sont conservés)
const nom = saisie || "Anonyme";              // || : remplace aussi 0, "", false
options.timeout ??= 5000;                     // affectation si absent
const { a, ...reste } = objet;                // déstructuration + reste
function f(...args) { }                       // paramètres du reste
Math.max(...nombres);                         // spread d'un tableau en arguments
´´´
>! ´||´ remplace toutes les valeurs « falsy » : ´quantite || 1´ transforme une quantité ´0´ en 1. Pour une valeur par défaut, préférez ´??´.

### Immutabilité au quotidien
Les frameworks (React notamment) détectent les changements par **référence** : on ne modifie pas un objet, on en crée un nouveau.
´´´js
const ajoute = [...liste, nouvel];
const retire = liste.filter(x => x.id !== id);
const modifie = liste.map(x => (x.id === id ? { ...x, fait: true } : x));
const maj = { ...etat, utilisateur: { ...etat.utilisateur, nom: "Ana" } };
Object.freeze(config);   // empêche les modifications (superficiellement)
´´´

### Gérer les erreurs
´´´js
class ErreurValidation extends Error {
  constructor(champ, message) {
    super(message);
    this.name = "ErreurValidation";
    this.champ = champ;
  }
}
try {
  valider(formulaire);
} catch (e) {
  if (e instanceof ErreurValidation) afficherErreur(e.champ, e.message);
  else throw e;                     // ne pas avaler les erreurs inattendues
}
´´´

### JSON
´´´js
const texte = JSON.stringify({ nom: "Ana", age: 30 });      // objet → texte
const objet = JSON.parse('{"nom":"Ana","age":30}');        // texte → objet
JSON.stringify(objet, null, 2);                            // joliment indenté
´´´
Les dates deviennent des chaînes, les fonctions et ´undefined´ disparaissent.

### Itérateurs et générateurs
´´´js
function* identifiants() {
  let id = 1;
  while (true) yield id++;
}
const gen = identifiants();
gen.next().value;   // 1
´´´
Tout objet qui implémente ´[Symbol.iterator]´ peut être parcouru avec ´for...of´ et étalé avec ´...´.

### Expressions régulières
´´´js
/^\d{5}$/.test("75011");                         // code postal
"2024-06-15".match(/(\d{4})-(\d{2})-(\d{2})/);    // groupes
"a  b   c".replace(/\s+/g, " ");                 // drapeau g : toutes les occurrences
´´´
(Voir la fiche Web de la Bibliothèque pour les motifs courants.)

### L'écosystème
- **npm** : gestionnaire de paquets (´package.json´, ´npm install´, ´npm run´).
- **Vite**, webpack, esbuild : outils de construction et serveur de développement.
- **ESLint** (analyse), **Prettier** (formatage), **Vitest** / **Jest** (tests).
- **Node.js** côté serveur : Express, Fastify, NestJS.
- **TypeScript** : JavaScript + types (module suivant), aujourd'hui standard dans les projets professionnels.

>+ ´?.´ et ´??´ plutôt que ´&&´ et ´||´ pour les valeurs absentes. Créer de nouveaux objets/tableaux plutôt que modifier (spread, ´map´, ´filter´). Erreurs personnalisées et ´instanceof´. ´JSON.stringify/parse´. npm, Vite, ESLint, Prettier, Vitest.
` },

    { t: 'JavaScript dans le navigateur : le DOM', md: R`
### Sélectionner et modifier la page
Le navigateur transforme le HTML en un arbre d'objets, le **DOM**, que JavaScript peut lire et modifier.
´´´js
const titre = document.querySelector("h1");            // premier élément correspondant (sélecteur CSS)
const boutons = document.querySelectorAll(".btn");     // tous
titre.textContent = "Nouveau titre";                   // texte (sûr)
titre.classList.add("actif"); titre.classList.toggle("masque");
titre.style.color = "crimson";
const li = document.createElement("li");
li.textContent = produit.nom;
document.querySelector("#liste").append(li);
li.remove();
´´´
>! ´element.innerHTML = saisieUtilisateur´ ouvre une faille **XSS** : si la saisie contient ´<img src=x onerror="vol()">´, le script s'exécute. Utilisez ´textContent´ pour du texte, ou échappez les données.

### Réagir aux événements
´´´js
bouton.addEventListener("click", (e) => {
  console.log("cliqué", e.target);
});
formulaire.addEventListener("submit", (e) => {
  e.preventDefault();                     // empêche le rechargement de la page
  const donnees = Object.fromEntries(new FormData(formulaire));
  envoyer(donnees);
});
´´´

### La délégation d'événements
Les événements **remontent** (bubbling) de l'élément cliqué vers ses parents. Un seul écouteur sur le parent suffit pour une liste qui change :
´´´js
liste.addEventListener("click", (e) => {
  const item = e.target.closest("li[data-id]");
  if (item) supprimer(item.dataset.id);
});
´´´

### Stocker côté navigateur
´´´js
localStorage.setItem("theme", "sombre");
localStorage.getItem("theme");
localStorage.setItem("panier", JSON.stringify(panier));   // uniquement du texte
´´´
>! ´localStorage´ est lisible par n'importe quel script de la page : n'y mettez jamais de jeton d'authentification sensible si vous craignez une faille XSS (préférez un cookie ´HttpOnly´).

### Pourquoi des frameworks ?
Modifier le DOM à la main devient vite ingérable : il faut penser à mettre à jour chaque endroit quand une donnée change. React, Angular, Vue ou Svelte inversent la logique : vous décrivez **à quoi doit ressembler l'interface pour un état donné**, et le framework se charge de mettre le DOM à jour. C'est l'objet des modules React et Angular.

>+ ´querySelector´, ´textContent´ (pas ´innerHTML´ avec des saisies), ´classList´, ´addEventListener´, ´preventDefault´, délégation via ´closest´. ´localStorage´ ne stocke que du texte et n'est pas sûr pour des secrets.
` },
  ]);
})();
