/* Bases : débuter, lire du code, défis, structures, complexité, Bash — ce qui manquait encore. */
(function () {
  const R = String.raw;
  const { q, t, fn, out, cmd } = RD.dsl;
  const io = (lang) => (id, lvl, title, desc, t, sol, explain) => ({ id, kind: 'io', lang, lvl, title, desc, t, sol, explain });

  RD.extend('debuter', [
    fn('remise', 1, 'Appliquer une remise', 'Au-dessus de 100 € d\'achats, la remise est de 10 €. Renvoyez le montant à payer.', 'a_payer', 'total:int -> int',
      [[[150], 140], [[100], 100], [[101], 91], [[0], 0]],
      { py: R`
if total > 100:
    return total - 10
return total`, js: R`
if (total > 100) {
  return total - 10;
}
return total;` }, '« Au-dessus de 100 » veut dire `>`, pas `>=`. Testez toujours la valeur limite, ici 100.'),
    fn('compter-voyelles', 2, 'Compter les voyelles', 'Renvoyez le nombre de voyelles (a, e, i, o, u, y) d\'un mot en minuscules.', 'voyelles', 'mot:str -> int',
      [[['bonjour'], 3], [['rythme'], 2], [[''], 0], [['xz'], 0]],
      { py: R`
n = 0
for c in mot:
    if c in "aeiouy":
        n += 1
return n`, js: R`
let n = 0;
for (const c of mot) {
  if ("aeiouy".includes(c)) n++;
}
return n;` }, 'Le même schéma sert toujours : un compteur à 0, une boucle, une condition.'),
    fn('double-lettre', 2, 'Deux fois la même lettre', 'Renvoyez vrai si le mot contient deux lettres identiques côte à côte.', 'double', 'mot:str -> bool',
      [[['balle'], true], [['balade'], false], [[''], false], [['a'], false], [['aa'], true]],
      { py: R`
for i in range(len(mot) - 1):
    if mot[i] == mot[i + 1]:
        return True
return False`, js: R`
for (let i = 0; i < mot.length - 1; i++) {
  if (mot[i] === mot[i + 1]) return true;
}
return false;` }, 'On s\'arrête une case **avant** la fin, car on regarde la suivante. `return False` est après la boucle, jamais dedans.'),
  ]);

  RD.extend('debuter-lire', [
    out('valeur-defaut', 1, 'Un paramètre facultatif', 'python', R`
def saluer(nom, mot="Bonjour"):
    return mot + " " + nom

print(saluer("Awa"))
print(saluer("Paul", "Salut"))`, 'Bonjour Awa\nSalut Paul', 'Le deuxième paramètre prend sa valeur par défaut si on ne le donne pas.'),
    out('fstring', 1, 'Mettre une valeur dans un texte', 'python', R`
prix = 3.5
n = 4
print(f"{n} cafés : {prix * n:.2f} €")`, '4 cafés : 14.00 €', '`:.2f` affiche deux chiffres après la virgule. Le calcul se fait dans les accolades.'),
    out('while-compte', 2, 'Combien de tours ?', 'python', R`
n = 20
tours = 0
while n > 1:
    n = n // 2
    tours += 1
print(tours, n)`, '4 1', '20 → 10 → 5 → 2 → 1 : quatre tours.'),
    out('booleens', 2, 'Des comparaisons enchaînées', 'python', R`
age = 17
permis = False
print(age >= 18 or permis)
print(not permis and age > 15)
print(10 < age < 20)`, 'False\nTrue\nTrue', '`not` passe avant `and`, qui passe avant `or`. Avec un doute, mettez des parenthèses.'),
    out('enumerate', 2, 'La position et la valeur', 'python', R`
fruits = ["kiwi", "mangue", "figue"]
for i, f in enumerate(fruits, 1):
    if len(f) > 4:
        print(i, f)`, '2 mangue\n3 figue', '`enumerate(…, 1)` numérote à partir de 1. « kiwi » n\'a que 4 lettres : 4 > 4 est faux.'),
  ]);

  RD.extend('debuter-defis', [
    fn('jour-semaine', 1, 'Quel jour dans n jours ?', 'Les jours vont de 0 (lundi) à 6 (dimanche). Renvoyez le jour dans `n` jours.', 'jour', 'depart:int, n:int -> int',
      [[[0, 3], 3], [[6, 1], 0], [[2, 14], 2], [[5, 100], 0]],
      { py: 'return (depart + n) % 7', js: 'return (depart + n) % 7;' }, '`% 7` fait « revenir au début ». La même idée sert pour les heures, les tours de jeu, les carrousels.'),
    fn('facture-electricite', 2, 'La facture par tranches', 'Les 100 premiers kWh coûtent 10 centimes, les suivants 15. Renvoyez le prix en centimes.', 'facture', 'kwh:int -> int',
      [[[50], 500], [[100], 1000], [[150], 1750], [[0], 0]],
      { py: R`
if kwh <= 100:
    return kwh * 10
return 1000 + (kwh - 100) * 15`, js: R`
if (kwh <= 100) return kwh * 10;
return 1000 + (kwh - 100) * 15;` }, 'Seule la partie au-dessus de 100 est au tarif cher. L\'impôt sur le revenu fonctionne exactement ainsi.'),
    fn('plus-frequent', 3, 'Le plat préféré', 'Renvoyez le plat le plus voté ; à égalité, celui qui a été voté en premier. Liste vide : texte vide.', 'prefere', 'votes:str[] -> str',
      [[[['riz', 'ndolé', 'riz', 'pizza']], 'riz'], [[['a', 'b', 'b', 'a']], 'a'], [[[]], '']],
      { py: R`
compte = {}
for v in votes:
    compte[v] = compte.get(v, 0) + 1
meilleur = ""
for v in compte:
    if meilleur == "" or compte[v] > compte[meilleur]:
        meilleur = v
return meilleur`, js: R`
const compte = new Map();
for (const v of votes) compte.set(v, (compte.get(v) || 0) + 1);
let meilleur = "";
for (const [v, n] of compte) {
  if (meilleur === "" || n > compte.get(meilleur)) meilleur = v;
}
return meilleur;` }, 'Avec `>` strict, le premier garde sa place en cas d\'égalité.'),
    fn('zigzag', 2, 'Une lettre sur deux', 'Mettez en majuscule une lettre sur deux, en commençant par la première.', 'zigzag', 'mot:str -> str',
      [[['bonjour'], 'BoNjOuR'], [['a'], 'A'], [[''], '']],
      { py: R`
r = ""
for i in range(len(mot)):
    if i % 2 == 0:
        r += mot[i].upper()
    else:
        r += mot[i]
return r`, js: R`
let r = "";
for (let i = 0; i < mot.length; i++) {
  r += i % 2 === 0 ? mot[i].toUpperCase() : mot[i];
}
return r;` }, 'Ici, on a besoin de la **position** : la boucle parcourt donc les indices, pas les lettres.'),
    fn('escalier', 2, 'Monter l\'escalier', 'Un escargot monte de `jour` mètres le jour et glisse de `nuit` mètres la nuit. En combien de jours atteint-il `hauteur` ? (`jour` > `nuit`)', 'jours', 'hauteur:int, jour:int, nuit:int -> int',
      [[[10, 3, 2], 8], [[3, 3, 1], 1], [[20, 5, 1], 5], [[5, 3, 1], 2]],
      { py: R`
h = 0
j = 0
while True:
    j += 1
    h += jour
    if h >= hauteur:
        return j
    h -= nuit`, js: R`
let h = 0, j = 0;
while (true) {
  j++;
  h += jour;
  if (h >= hauteur) return j;
  h -= nuit;
}` }, 'Piège : le dernier jour, il est arrivé et ne glisse plus. Il faut donc vérifier **avant** la nuit.'),
    fn('separer-pairs', 1, 'Les pairs d\'abord', 'Renvoyez la liste avec les nombres pairs d\'abord, puis les impairs, sans changer l\'ordre à l\'intérieur de chaque groupe.', 'ranger', 'l:int[] -> int[]',
      [[[[3, 4, 1, 8]], [4, 8, 3, 1]], [[[]], []], [[[1, 3]], [1, 3]]],
      { py: R`
pairs = []
impairs = []
for x in l:
    if x % 2 == 0:
        pairs.append(x)
    else:
        impairs.append(x)
return pairs + impairs`, js: 'return [...l.filter(x => x % 2 === 0), ...l.filter(x => x % 2 !== 0)];' }, 'Deux listes que l\'on remplit, puis que l\'on colle : simple et sans erreur.'),
    fn('horaires', 2, 'Le magasin est-il ouvert ?', 'Ouvert de 9 h à 12 h et de 14 h à 19 h (l\'heure de fermeture est exclue), sauf le dimanche (jour 6). Renvoyez vrai s\'il est ouvert.', 'ouvert', 'jour:int, heure:int -> bool',
      [[[0, 9], true], [[0, 12], false], [[3, 18], true], [[3, 19], false], [[6, 10], false], [[2, 13], false]],
      { py: R`
if jour == 6:
    return False
return 9 <= heure < 12 or 14 <= heure < 19`, js: R`
if (jour === 6) return false;
return (heure >= 9 && heure < 12) || (heure >= 14 && heure < 19);` }, 'On traite d\'abord le cas particulier, et la suite devient simple.'),
    fn('chiffres', 2, 'La somme des chiffres', 'Renvoyez la somme des chiffres d\'un nombre positif, sans le transformer en texte.', 'somme_chiffres', 'n:int -> int',
      [[[123], 6], [[0], 0], [[9999], 36], [[1000], 1]],
      { py: R`
s = 0
while n > 0:
    s += n % 10
    n = n // 10
return s`, js: R`
let s = 0;
while (n > 0) {
  s += n % 10;
  n = Math.floor(n / 10);
}
return s;` }, '`n % 10` donne le dernier chiffre, `n // 10` l\'enlève. En JavaScript, `/` donne une virgule : il faut `Math.floor`.'),
    fn('ecart-max', 2, 'Le plus grand saut', 'Renvoyez le plus grand écart entre deux mesures voisines (0 s\'il y a moins de deux mesures).', 'saut', 'l:int[] -> int',
      [[[[1, 5, 3, 10]], 7], [[[10, 1]], 9], [[[4]], 0], [[[]], 0]],
      { py: R`
m = 0
for i in range(1, len(l)):
    e = abs(l[i] - l[i - 1])
    if e > m:
        m = e
return m`, js: R`
let m = 0;
for (let i = 1; i < l.length; i++) m = Math.max(m, Math.abs(l[i] - l[i - 1]));
return m;` }, 'On commence à l\'indice 1 pour regarder **en arrière**. `abs` rend un écart toujours positif.'),
    fn('pendu', 2, 'Le jeu du pendu', 'Affichez le mot en remplaçant par `_` les lettres qui ne sont pas dans `trouvees`.', 'afficher', 'mot:str, trouvees:str -> str',
      [[['maison', 'aos'], '_a_so_'], [['abc', ''], '___'], [['aa', 'a'], 'aa']],
      { py: R`
r = ""
for c in mot:
    if c in trouvees:
        r += c
    else:
        r += "_"
return r`, js: 'return [...mot].map(c => trouvees.includes(c) ? c : "_").join("");' }, 'Vous avez là le cœur du jeu. Il ne manque qu\'une boucle qui demande une lettre et compte les erreurs.'),
  ]);

  RD.extend('ds', [
    out('pile-file', 1, 'Pile et file, le même contenu', 'python', R`
from collections import deque
l = deque([1, 2, 3])
l.append(4)
print(l.pop(), l.popleft(), list(l))`, '4 1 [2, 3]', '`pop` prend à la fin (pile), `popleft` au début (file). Sur une liste, `pop(0)` déplace tout le reste.'),
    out('tas-python', 2, 'Un tas n\'est pas trié', 'python', R`
import heapq
t = []
for x in [1, 5, 2, 4]:
    heapq.heappush(t, x)
print(t[0], sorted(t) == t)
print([heapq.heappop(t) for _ in range(4)])`, '1 False\n[1, 2, 4, 5]', 'Seule la tête est garantie : c\'est le minimum. En retirant tout, on obtient un tri.'),
    out('ensemble', 1, 'Les opérations d\'un ensemble', 'python', R`
a, b = {1, 2, 3}, {3, 4}
print(sorted(a | b), sorted(a & b), sorted(a - b), sorted(a ^ b))`, '[1, 2, 3, 4] [3] [1, 2] [1, 2, 4]', 'Réunion, points communs, différence, et « dans un seul des deux ». Tester `x in a` est immédiat, même avec un million d\'éléments.'),
    out('copie-profonde', 2, 'Une copie trop légère', 'python', R`
import copy
a = [[1], [2]]
b = a.copy()
c = copy.deepcopy(a)
a[0].append(9)
print(b, c)`, '[[1, 9], [2]] [[1], [2]]', '`copy` ne copie que la liste extérieure : les listes intérieures restent partagées.'),
    q('lru-composition', 2, 'De quoi est fait un cache LRU ?', 'Quelles deux structures permettent de lire **et** d\'oublier le plus ancien en temps constant ?', ['Une table de hachage et une liste doublement chaînée', 'Deux tableaux triés que l\'on parcourt en même temps', 'Un arbre binaire et une pile', 'Une file de priorité seule'], 'La table trouve l\'élément, la liste le déplace en tête. En Python : `OrderedDict` ou `functools.lru_cache`.'),
    q('arbre-equilibre', 2, 'Des clés triées, et rapides', 'Il faut ajouter, chercher, et lister les clés entre 10 et 20 sans tout parcourir. Quelle structure ?', ['Un arbre équilibré', 'Une table de hachage', 'Une pile', 'Une liste chaînée simple'], '`TreeMap` en Java, `SortedDictionary` en C#, `std::map` en C++, `BTreeMap` en Rust. Une table de hachage ne connaît pas l\'ordre.'),
    q('graphe-matrice', 2, 'Liste ou matrice d\'adjacence ?', 'Un réseau de 100 000 personnes, 50 amis chacune. Quelle représentation ?', ['Une liste d\'adjacence', 'Une matrice d\'adjacence', 'Un tableau trié de noms', 'Un arbre binaire de recherche'], 'La matrice demanderait 10 milliards de cases, presque toutes vides. Elle convient aux petits graphes très denses.'),
    t('file-priorite', 1, 'Les urgences', 'Aux urgences, on soigne d\'abord le cas le plus grave. Quelle structure ?', ['file de priorité', 'une file de priorité', 'tas', 'un tas', 'file de priorite', 'priority queue', 'heap'], 'Un tas ajoute et retire en O(log n). `heapq` en Python, `PriorityQueue` en Java et en C#.'),
    t('hachage-pire', 2, 'Le pire cas d\'une table', 'Si toutes les clés tombent dans la même case, quelle est la complexité d\'une recherche ? (notation O)', ['O(n)', 'o(n)', 'n', 'linéaire'], 'La table devient une simple liste. Java transforme alors la case en arbre : O(log n).'),
  ]);

  RD.extend('ds-code', [
    fn('file-priorite-code', 2, 'Les urgences de l\'hôpital', 'Actions : `arrive nom gravité` ou `soigner`. On soigne le plus grave d\'abord ; à gravité égale, le premier arrivé. Renvoyez les noms soignés.', 'urgences', 'actions:str[] -> str[]',
      [[[['arrive a 2', 'arrive b 5', 'arrive c 5', 'soigner', 'soigner', 'soigner']], ['b', 'c', 'a']], [[['soigner']], []]],
      { py: R`
import heapq
tas, n, r = [], 0, []
for x in actions:
    p = x.split()
    if p[0] == "arrive":
        heapq.heappush(tas, (-int(p[2]), n, p[1]))
        n += 1
    elif tas:
        r.append(heapq.heappop(tas)[2])
return r`, js: R`
const l = [], r = [];
for (const x of actions) {
  const p = x.split(" ");
  if (p[0] === "arrive") {
    const g = Number(p[2]);
    let i = l.length;
    while (i > 0 && l[i - 1][0] < g) i--;
    l.splice(i, 0, [g, p[1]]);
  } else if (l.length) r.push(l.shift()[1]);
}
return r;` }, 'Le numéro d\'arrivée départage les égalités. On met −gravité, car `heapq` donne toujours le plus petit.'),
    fn('anagrammes-groupes', 2, 'Regrouper les anagrammes', 'Renvoyez les groupes d\'anagrammes, dans l\'ordre d\'apparition.', 'grouper', 'mots:str[] -> str[][]',
      [[[['chien', 'niche', 'chat', 'chine']], [['chien', 'niche', 'chine'], ['chat']]], [[[]], []]],
      { py: R`
g = {}
for m in mots:
    g.setdefault("".join(sorted(m)), []).append(m)
return list(g.values())`, js: R`
const g = new Map();
for (const m of mots) {
  const c = [...m].sort().join("");
  if (!g.has(c)) g.set(c, []);
  g.get(c).push(m);
}
return [...g.values()];` }, 'Toute l\'astuce est de choisir une **clé** identique pour les mots à réunir : ici, les lettres triées.'),
    fn('ilots', 3, 'Compter les îles', 'Dans une grille de 0 (eau) et de 1 (terre), comptez les îles (cases voisines par un côté).', 'iles', 'g:int[][] -> int',
      [[[[[1, 1, 0], [0, 0, 1], [1, 0, 1]]], 3], [[[[0]]], 0], [[[[1, 1], [1, 1]]], 1], [[[]], 0]],
      { py: R`
vus, n = set(), 0
for i in range(len(g)):
    for j in range(len(g[0])):
        if not g[i][j] or (i, j) in vus:
            continue
        n += 1
        pile = [(i, j)]
        vus.add((i, j))
        while pile:
            a, b = pile.pop()
            for c, d in ((a + 1, b), (a - 1, b), (a, b + 1), (a, b - 1)):
                if 0 <= c < len(g) and 0 <= d < len(g[0]) and g[c][d] and (c, d) not in vus:
                    vus.add((c, d))
                    pile.append((c, d))
return n`, js: R`
let n = 0;
const m = g.map(l => [...l]);
for (let i = 0; i < m.length; i++) for (let j = 0; j < m[0].length; j++) {
  if (!m[i][j]) continue;
  n++;
  const pile = [[i, j]];
  m[i][j] = 0;
  while (pile.length) {
    const [a, b] = pile.pop();
    for (const [c, d] of [[a + 1, b], [a - 1, b], [a, b + 1], [a, b - 1]]) {
      if (m[c] && m[c][d]) { m[c][d] = 0; pile.push([c, d]); }
    }
  }
}
return n;` }, 'On marque une case **quand on l\'ajoute**, pas quand on la traite : sinon, elle entre plusieurs fois dans la pile.'),
    fn('serialiser-arbre', 3, 'Relire un arbre', 'Un arbre binaire est écrit en préfixe, `#` marquant un enfant absent : `1 2 # # 3 # #`. Renvoyez sa hauteur (0 pour un arbre vide).', 'hauteur', 's:str -> int',
      [[['1 2 # # 3 # #'], 2], [['#'], 0], [['1 # 2 # 3 # #'], 3], [['5 # #'], 1]],
      { py: R`
jetons = iter(s.split())
def lire():
    if next(jetons) == "#":
        return 0
    g = lire()
    d = lire()
    return 1 + max(g, d)
return lire()`, js: R`
const j = s.split(" ");
let i = 0;
const lire = () => {
  if (j[i++] === "#") return 0;
  const g = lire(), d = lire();
  return 1 + Math.max(g, d);
};
return lire();` }, 'Les `#` rendent le texte sans ambiguïté : un seul parcours suffit pour reconstruire l\'arbre.'),
  ]);

  RD.extend('complexite', [
    out('compter-triple', 2, 'Trois boucles qui dépendent', 'python', R`
n, c = 5, 0
for i in range(n):
    for j in range(i):
        for k in range(j):
            c += 1
print(c)`, '10', 'C\'est le nombre de façons de choisir 3 éléments parmi 5 : n(n−1)(n−2)/6. Toujours O(n³), malgré la division par 6.'),
    out('compter-racine', 2, 'S\'arrêter à la racine', 'python', R`
def tours(n):
    c, d = 0, 1
    while d * d <= n:
        c += 1
        d += 1
    return c
print(tours(100), tours(10000))`, '10 100', 'O(√n) : cent fois plus grand, dix fois plus long. C\'est le coût du test de primalité simple.'),
    q('nlogn-harmonique', 3, 'Une boucle par multiples', '`for i in 1..n` puis `for j in i, 2i, 3i… ≤ n`. Quelle complexité ?', ['O(n log n)', 'O(n²)', 'O(n)', 'O(n√n)'], 'n/1 + n/2 + n/3 + … ≈ n ln n. Le crible d\'Ératosthène est même un peu meilleur : O(n log log n).'),
    q('double-taille', 1, 'Deviner par la mesure', 'Un programme prend 1 s pour 1 000 éléments, 4 s pour 2 000 et 16 s pour 4 000. Quelle complexité ?', ['O(n²)', 'O(n)', 'O(n log n)', 'O(2ⁿ)'], 'Doubler l\'entrée multiplie le temps par 4 = 2². S\'il doublait : O(n). S\'il était multiplié par 8 : O(n³).'),
    t('operations-seconde', 2, 'Une borne à connaître', 'Un langage compilé fait environ 10⁸ opérations simples par seconde. Pour n = 10⁶, un algorithme en O(n²) prendrait combien de secondes ? (écrivez le nombre)', ['10000', '10 000', '10^4', '10⁴'], '10¹² / 10⁸ = 10 000 s, soit près de trois heures. En O(n log n) : 0,2 s.'),
  ]);

  RD.extend('bash', [
    io('bash')('renommer', 2, 'Changer une extension', 'Chaque ligne contient un nom de fichier. Affichez-le en remplaçant l\'extension `.jpeg` finale par `.jpg` ; les autres noms ne changent pas.', [['a.jpeg\nb.png\n', 'a.jpg\nb.png'], ['photo.jpeg.txt\nmes vacances.jpeg\n', 'photo.jpeg.txt\nmes vacances.jpg']], R`while IFS= read -r f; do
  case "$f" in
    *.jpeg) echo "${'$'}{f%.jpeg}.jpg" ;;
    *) echo "$f" ;;
  esac
done`, '`${f%.jpeg}` enlève la fin. Pour renommer vraiment : `mv -- "$f" "${f%.jpeg}.jpg"`. Les guillemets protègent les espaces.'),
    io('bash')('doublons-lignes', 2, 'Les lignes en double', 'Affichez, triées, les lignes qui apparaissent plus d\'une fois (chacune une seule fois).', [['b\na\nb\nc\na\na\n', 'a\nb'], ['x\n', '']], R`sort | uniq -d`, '`uniq` ne compare que des lignes **voisines** : il faut donc trier avant. `uniq -c` compte, `uniq -u` garde les lignes uniques.'),
  ]);

  RD.extend('cyber-defense', [
    fn('hote-autorise', 2, 'L\'en-tête Host menteur', 'Un lien de réinitialisation est construit avec l\'en-tête `Host`, que l\'attaquant peut changer. Renvoyez l\'hôte (sans le port, en minuscules) s\'il est dans la liste, sinon le premier de la liste.', 'hote', 'recu:str, autorises:str[] -> str',
      [[['Exemple.fr:443', ['exemple.fr', 'www.exemple.fr']], 'exemple.fr'], [['pirate.com', ['exemple.fr']], 'exemple.fr'], [['www.exemple.fr', ['exemple.fr', 'www.exemple.fr']], 'www.exemple.fr'], [['exemple.fr.pirate.com', ['exemple.fr']], 'exemple.fr']],
      R`
h = recu.split(":")[0].lower()
return h if h in autorises else autorises[0]`, 'Sans ce contrôle, la victime reçoit un vrai e-mail de votre site, avec un lien vers le serveur du pirate. Django l\'impose avec `ALLOWED_HOSTS`.'),
  ]);

  RD.extend('docker-sql', [
    cmd('lister-volumes', 1, 'Retrouver ses données', 'Listez les volumes Docker dont le nom contient `pg`.', ['docker volume ls --filter name=pg', 'docker volume ls -f name=pg', 'docker volume ls --filter "name=pg"'], 'Un conteneur supprimé laisse son volume : vos données sont encore là. `docker volume inspect nom` indique où, et quel projet l\'a créé.'),
  ]);
})();
