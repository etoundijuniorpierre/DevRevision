/* Structures de données, deuxième niveau : l'intérieur des structures, les arbres équilibrés, les intervalles, les graphes pondérés. */
(function () {
  const R = String.raw;
  const { q, t, out, fn } = RD.dsl;
  const S = (py, js) => ({ py, js });
  // suite pseudo-aléatoire fixe : de grandes données, toujours les mêmes
  const suite = (n, max, g) => { let x = g || 7; return Array.from({ length: n }, () => (x = (x * 48271) % 2147483647) % max); };
  const grand = suite(60000, 100000, 11);
  const fenMax = (l, k) => { const f = [], r = []; l.forEach((x, i) => { while (f.length && l[f[f.length - 1]] <= x) f.pop(); f.push(i); if (f[0] <= i - k) f.shift(); if (i >= k - 1) r.push(l[f[0]]); }); return r; };

  RD.module({
    id: 'ds-avance', track: 'fonda', title: 'Structures de données : à l\'intérieur et au-delà', lang: 'python',
    intro: 'Comment un tableau grandit, comment une table de hachage range ses clés, pourquoi un arbre reste équilibré, comment répondre à des milliers de questions sur un intervalle. Chaque structure est reconstruite, puis utilisée sur un cas réel : cache, limiteur de requêtes, urgences, réseau.',
    exercises: [
      // ---------- tableaux et listes chaînées ----------
      fn('tableau-dyn', 2, 'Un tableau qui grandit', 'Un tableau dynamique commence avec **1** case. Quand il est plein, on réserve le double et on recopie tout. Combien de recopies d\'éléments faut-il au total pour `n` ajouts ?', 'recopies', 'n:int -> int',
        [[[2], 1], [[5], 7], [[0], 0], [[1], 0], [[8], 7], [[1000], 1023]],
        S(R`capacite, total = 1, 0
for taille in range(n):
    if taille == capacite:
        total += taille
        capacite *= 2
return total`, R`let capacite = 1, total = 0;
for (let taille = 0; taille < n; taille++) {
  if (taille === capacite) { total += taille; capacite *= 2; }
}
return total;`), 'Le total reste inférieur à 2n : en moyenne, chaque ajout coûte moins de deux recopies. C\'est cela, « O(1) amorti ».'),
      fn('decalages', 2, 'Insérer à sa place', 'La liste est triée. Combien d\'éléments faut-il décaler pour insérer `x` **après** les valeurs égales ? Cherchez la place par dichotomie.', 'decalages', 'l:int[], x:int -> int',
        [[[[1, 3, 5, 7], 4], 2], [[[1, 3, 3, 9], 3], 1], [[[], 5], 0], [[[2, 4], 1], 2], [[[2, 4], 9], 0]],
        S(R`g, d = 0, len(l)
while g < d:
    m = (g + d) // 2
    if l[m] <= x:
        g = m + 1
    else:
        d = m
return len(l) - g`, R`let g = 0, d = l.length;
while (g < d) {
  const m = (g + d) >> 1;
  if (l[m] <= x) g = m + 1; else d = m;
}
return l.length - g;`), 'Trouver la place coûte O(log n), mais décaler coûte O(n). C\'est la limite d\'un tableau trié, et la raison d\'être des arbres équilibrés.'),
      fn('chaine-fusion', 2, 'Fusionner deux listes chaînées', '`valeurs[i]` est la valeur du maillon `i`, `suivant[i]` le maillon d\'après (`-1` à la fin). `a` et `b` sont les têtes de deux listes triées (`-1` si vide). Renvoyez les valeurs fusionnées.', 'fusionChaines', 'valeurs:int[], suivant:int[], a:int, b:int -> int[]',
        [[[[1, 4, 2, 3], [1, -1, 3, -1], 0, 2], [1, 2, 3, 4]], [[[5, 6], [1, -1], 0, -1], [5, 6]], [[[], [], -1, -1], []], [[[2, 2], [-1, -1], 1, 0], [2, 2]]],
        S(R`r = []
while a != -1 or b != -1:
    if b == -1 or (a != -1 and valeurs[a] <= valeurs[b]):
        r.append(valeurs[a])
        a = suivant[a]
    else:
        r.append(valeurs[b])
        b = suivant[b]
return r`, R`const r = [];
while (a !== -1 || b !== -1) {
  if (b === -1 || (a !== -1 && valeurs[a] <= valeurs[b])) { r.push(valeurs[a]); a = suivant[a]; }
  else { r.push(valeurs[b]); b = suivant[b]; }
}
return r;`), 'Avec de vrais maillons, on ne recopie rien : on change seulement les liens. C\'est l\'atout des listes chaînées.'),
      fn('chaine-milieu', 2, 'Le milieu en un seul passage', 'La liste chaînée part du maillon 0. Renvoyez le maillon du milieu (le **second** des deux si la longueur est paire), sans compter d\'abord les maillons.', 'milieu', 'suivant:int[] -> int',
        [[[[1, 2, -1]], 1], [[[1, 2, 3, -1]], 2], [[[-1]], 0], [[[3, -1, 1, 2]], 2]],
        S(R`lent = vite = 0
while vite != -1 and suivant[vite] != -1:
    lent = suivant[lent]
    vite = suivant[suivant[vite]]
return lent`, R`let lent = 0, vite = 0;
while (vite !== -1 && suivant[vite] !== -1) { lent = suivant[lent]; vite = suivant[suivant[vite]]; }
return lent;`), 'Quand le curseur rapide atteint la fin, le lent n\'a fait que la moitié du chemin.'),
      fn('chaine-k-fin', 2, 'Le k-ième en partant de la fin', 'Même représentation. Renvoyez le maillon numéro `k` en partant de la fin (1 = le dernier), ou `-1` si la liste est trop courte.', 'depuisLaFin', 'suivant:int[], k:int -> int',
        [[[[1, 2, -1], 1], 2], [[[1, 2, -1], 3], 0], [[[1, -1], 5], -1], [[[2, -1, 1], 2], 2]],
        S(R`avant = 0
for _ in range(k):
    if avant == -1:
        return -1
    avant = suivant[avant]
arriere = 0
while avant != -1:
    avant = suivant[avant]
    arriere = suivant[arriere]
return arriere`, R`let avant = 0;
for (let i = 0; i < k; i++) {
  if (avant === -1) return -1;
  avant = suivant[avant];
}
let arriere = 0;
while (avant !== -1) { avant = suivant[avant]; arriere = suivant[arriere]; }
return arriere;`), 'Deux curseurs séparés de k maillons avancent ensemble : quand le premier sort, le second est à la bonne place.'),
      fn('chaine-retirer', 2, 'Retirer un maillon', 'Retirez le maillon `cible` (jamais le 0, qui est la tête) : celui d\'avant doit pointer vers celui d\'après, et `suivant[cible]` devient `-1`. Renvoyez le tableau `suivant`.', 'retirerMaillon', 'suivant:int[], cible:int -> int[]',
        [[[[1, 2, -1], 1], [2, -1, -1]], [[[1, -1], 1], [-1, -1]], [[[2, 3, 1, -1], 2], [1, 3, -1, -1]]],
        S(R`s = suivant[:]
i = 0
while s[i] != cible:
    i = s[i]
s[i] = s[cible]
s[cible] = -1
return s`, R`const s = [...suivant];
let i = 0;
while (s[i] !== cible) i = s[i];
s[i] = s[cible];
s[cible] = -1;
return s;`), 'Dans une liste **doublement** chaînée, chaque maillon connaît aussi son précédent : le retrait devient O(1). Un cache LRU s\'appuie là-dessus.'),
      // ---------- piles, files ----------
      fn('navigateur', 2, 'Précédent et suivant', 'Un navigateur garde deux piles. Actions : `va PAGE`, `retour`, `avance`. Aller sur une page efface les pages « suivantes ». Un retour ou une avance impossible ne fait rien. Renvoyez la page affichée après chaque action. On part de `accueil`.', 'navigateur', 'actions:str[] -> str[]',
        [[[['va a', 'va b', 'retour', 'avance']], ['a', 'b', 'a', 'b']], [[['retour', 'va a', 'retour', 'va c', 'avance']], ['accueil', 'a', 'accueil', 'c', 'c']], [[[]], []]],
        S(R`page, passe, futur, r = "accueil", [], [], []
for action in actions:
    if action.startswith("va "):
        passe.append(page)
        page = action[3:]
        futur.clear()
    elif action == "retour" and passe:
        futur.append(page)
        page = passe.pop()
    elif action == "avance" and futur:
        passe.append(page)
        page = futur.pop()
    r.append(page)
return r`, R`let page = 'accueil', passe = [], futur = [];
return actions.map((action) => {
  if (action.startsWith('va ')) { passe.push(page); page = action.slice(3); futur = []; }
  else if (action === 'retour' && passe.length) { futur.push(page); page = passe.pop(); }
  else if (action === 'avance' && futur.length) { passe.push(page); page = futur.pop(); }
  return page;
});`), 'Annuler et Rétablir, dans un éditeur, fonctionnent exactement ainsi.'),
      fn('fenetre-max', 3, 'Le maximum de chaque fenêtre', 'Renvoyez le maximum de chaque tranche de `k` valeurs consécutives. Un test contient 60 000 valeurs et une fenêtre de 50 000 : recalculer le maximum à chaque fois est trop lent. Gardez une file des candidats, du plus grand au plus petit.', 'maxFenetres', 'l:int[], k:int -> int[]',
        [[[[1, 3, 2, 5, 4], 3], [3, 5, 5]], [[[4, 2], 1], [4, 2]], [[[9, 8, 7], 2], [9, 8]], [[grand, 50000], fenMax(grand, 50000)]],
        S(R`from collections import deque
file, r = deque(), []
for i, x in enumerate(l):
    while file and l[file[-1]] <= x:
        file.pop()
    file.append(i)
    if file[0] <= i - k:
        file.popleft()
    if i >= k - 1:
        r.append(l[file[0]])
return r`, R`const file = [], r = [];
let tete = 0;
l.forEach((x, i) => {
  while (file.length > tete && l[file[file.length - 1]] <= x) file.pop();
  file.push(i);
  if (file[tete] <= i - k) tete++;
  if (i >= k - 1) r.push(l[file[tete]]);
});
return r;`), 'Chaque indice entre et sort une seule fois de la file : O(n), quelle que soit la largeur de la fenêtre.'),
      fn('limiteur', 2, 'Limiter les requêtes', 'Un serveur accepte au plus `max` requêtes acceptées par période de 60 secondes. Pour chaque instant (en secondes, croissants), dites si la requête est acceptée. Une requête acceptée à l\'instant `t` compte jusqu\'à `t + 59`.', 'limiteur', 'instants:int[], max:int -> bool[]',
        [[[[0, 10, 20, 61], 2], [true, true, false, true]], [[[0, 60], 1], [true, true]], [[[0, 59], 1], [true, false]], [[[], 3], []]],
        S(R`from collections import deque
file, r = deque(), []
for instant in instants:
    while file and file[0] <= instant - 60:
        file.popleft()
    ok = len(file) < max
    if ok:
        file.append(instant)
    r.append(ok)
return r`, R`const file = [];
return instants.map((instant) => {
  while (file.length && file[0] <= instant - 60) file.shift();
  const ok = file.length < max;
  if (ok) file.push(instant);
  return ok;
});`), 'C\'est la « fenêtre glissante » des API : au-delà, le serveur répond 429 Too Many Requests.'),
      // ---------- tas ----------
      fn('urgences', 3, 'La file des urgences', 'Actions : `ajoute NOM PRIORITE` (1 = le plus grave) et `suivant`. Renvoyez les patients appelés, dans l\'ordre. À priorité égale, le premier arrivé passe d\'abord. `suivant` sans patient ne renvoie rien.', 'urgences', 'actions:str[] -> str[]',
        [[[['ajoute Ana 3', 'ajoute Bob 1', 'suivant', 'suivant']], ['Bob', 'Ana']], [[['ajoute Ana 2', 'ajoute Bob 2', 'suivant']], ['Ana']], [[['suivant', 'ajoute Zoe 1', 'suivant']], ['Zoe']], [[['ajoute a 5', 'ajoute b 5', 'ajoute c 1', 'suivant', 'suivant', 'suivant']], ['c', 'a', 'b']]],
        S(R`import heapq
tas, r = [], []
for ordre, action in enumerate(actions):
    mots = action.split()
    if mots[0] == "ajoute":
        heapq.heappush(tas, (int(mots[2]), ordre, mots[1]))
    elif tas:
        r.append(heapq.heappop(tas)[2])
return r`, R`const attente = [], r = [];
for (const action of actions) {
  const [quoi, nom, prio] = action.split(' ');
  if (quoi === 'ajoute') {
    // JavaScript n'a pas de tas intégré : on insère à la bonne place
    let i = attente.length;
    while (i > 0 && attente[i - 1].prio > Number(prio)) i--;
    attente.splice(i, 0, { nom, prio: Number(prio) });
  } else if (attente.length) r.push(attente.shift().nom);
}
return r;`), 'Le tuple `(priorité, ordre, nom)` règle les égalités : sans `ordre`, le tas comparerait les noms.'),
      fn('mediane-flux', 3, 'La médiane en direct', 'Les valeurs arrivent une par une. Après chacune, renvoyez la médiane (la **plus petite** des deux valeurs centrales si leur nombre est pair).', 'medianes', 'valeurs:int[] -> int[]',
        [[[[5, 1, 3]], [5, 1, 3]], [[[2, 4, 6, 8]], [2, 2, 4, 4]], [[[]], []], [[[1, 1, 9]], [1, 1, 1]]],
        S(R`import heapq
bas, haut, r = [], [], []            # bas : tas-max (valeurs négatives) ; haut : tas-min
for v in valeurs:
    heapq.heappush(bas, -v)
    heapq.heappush(haut, -heapq.heappop(bas))
    if len(haut) > len(bas):
        heapq.heappush(bas, -heapq.heappop(haut))
    r.append(-bas[0])
return r`, R`const trie = [];
return valeurs.map((v) => {
  let g = 0, d = trie.length;
  while (g < d) { const m = (g + d) >> 1; if (trie[m] < v) g = m + 1; else d = m; }
  trie.splice(g, 0, v);
  return trie[(trie.length - 1) >> 1];
});`), 'Deux tas se partagent les valeurs : la petite moitié et la grande. La médiane est toujours au sommet. O(log n) par valeur.'),
      fn('k-plus-grands', 2, 'Garder les k meilleurs', 'Renvoyez les `k` plus grandes valeurs, de la plus grande à la plus petite, sans jamais garder plus de `k` valeurs en mémoire.', 'meilleurs', 'l:int[], k:int -> int[]',
        [[[[4, 9, 1, 7], 2], [9, 7]], [[[3, 3, 3], 2], [3, 3]], [[[5], 3], [5]], [[[], 2], []]],
        S(R`import heapq
tas = []
for x in l:
    if len(tas) < k:
        heapq.heappush(tas, x)
    elif x > tas[0]:
        heapq.heapreplace(tas, x)
return sorted(tas, reverse=True)`, R`const gardes = [];                 // triés du plus grand au plus petit
for (const x of l) {
  if (gardes.length === k && x <= gardes[k - 1]) continue;
  let i = gardes.length;
  while (i > 0 && gardes[i - 1] < x) i--;
  gardes.splice(i, 0, x);
  if (gardes.length > k) gardes.pop();
}
return gardes;`), 'Un tas-**min** pour garder les plus **grands** : son sommet est le moins bon des gardés, celui à remplacer. O(n log k), avec une mémoire de k valeurs même pour un milliard de lignes.'),
      fn('est-tas', 1, 'Est-ce un tas ?', 'Dans un tas-min rangé dans un tableau, chaque élément est supérieur ou égal à son parent, en `(i - 1) // 2`. Vérifiez.', 'estTas', 'l:int[] -> bool',
        [[[[1, 3, 2, 5]], true], [[[2, 1]], false], [[[]], true], [[[1, 2, 3, 0]], false], [[[4, 4, 4]], true]],
        S('return all(l[(i - 1) // 2] <= l[i] for i in range(1, len(l)))', 'return l.every((x, i) => i === 0 || l[(i - 1) >> 1] <= x);'), 'Un tas n\'est **pas** trié : seule la relation parent-enfant est garantie. Le minimum est donc toujours en tête.'),
      fn('entasser', 3, 'Transformer un tableau en tas', 'Partez du dernier parent (`n // 2 - 1`) et remontez jusqu\'à 0 : à chaque fois, faites descendre la valeur vers son plus petit enfant (le gauche en cas d\'égalité) tant qu\'il est strictement plus petit qu\'elle.', 'entasser', 'l:int[] -> int[]',
        [[[[3, 1, 2]], [1, 3, 2]], [[[5, 4, 3, 2, 1]], [1, 2, 3, 5, 4]], [[[]], []], [[[1, 2]], [1, 2]]],
        S(R`t, n = l[:], len(l)
for depart in range(n // 2 - 1, -1, -1):
    i = depart
    while True:
        petit = i
        for e in (2 * i + 1, 2 * i + 2):
            if e < n and t[e] < t[petit]:
                petit = e
        if petit == i:
            break
        t[i], t[petit] = t[petit], t[i]
        i = petit
return t`, R`const t = [...l], n = t.length;
for (let depart = (n >> 1) - 1; depart >= 0; depart--) {
  let i = depart;
  for (;;) {
    let petit = i;
    for (const e of [2 * i + 1, 2 * i + 2]) if (e < n && t[e] < t[petit]) petit = e;
    if (petit === i) break;
    [t[i], t[petit]] = [t[petit], t[i]];
    i = petit;
  }
}
return t;`), 'Surprise : cela coûte O(n), pas O(n log n), car la plupart des nœuds sont tout en bas et n\'ont presque rien à descendre.'),
      // ---------- hachage ----------
      fn('sondage', 3, 'Trouver une case libre', 'Table de hachage à **adressage ouvert** : la clé `c` va dans la case `c % taille`, ou, si elle est prise, dans la suivante (en revenant au début). Renvoyez la table, `-1` pour une case vide. Une clé déjà présente n\'est pas ajoutée deux fois.', 'sondage', 'cles:int[], taille:int -> int[]',
        [[[[5, 10, 15], 5], [5, 10, 15, -1, -1]], [[[4, 9], 5], [9, -1, -1, -1, 4]], [[[], 2], [-1, -1]], [[[3, 3], 4], [-1, -1, -1, 3]]],
        S(R`table = [-1] * taille
for c in cles:
    i = c % taille
    while table[i] not in (-1, c):
        i = (i + 1) % taille
    table[i] = c
return table`, R`const table = new Array(taille).fill(-1);
for (const c of cles) {
  let i = c % taille;
  while (table[i] !== -1 && table[i] !== c) i = (i + 1) % taille;
  table[i] = c;
}
return table;`), 'Python range ses dictionnaires avec une variante de cette idée. L\'autre solution est le chaînage : une petite liste par case (Java).'),
      fn('rehachage', 2, 'Quand la table grandit', 'Une table commence avec 8 cases. Après chaque ajout, si elle est remplie à **plus de** 75 %, elle double. Combien de cases a-t-elle après `n` ajouts de clés différentes ?', 'nbCases', 'n:int -> int',
        [[[6], 8], [[7], 16], [[0], 8], [[12], 16], [[13], 32], [[1000], 2048]],
        S(R`cases = 8
for remplies in range(1, n + 1):
    if remplies > cases * 0.75:
        cases *= 2
return cases`, R`let cases = 8;
for (let remplies = 1; remplies <= n; remplies++) if (remplies > cases * 0.75) cases *= 2;
return cases;`), 'Trop remplie, la table multiplie les collisions. Trop vide, elle gâche de la mémoire. 75 % est le choix de Java. Si vous connaissez la taille d\'avance, donnez-la à la création.'),
      fn('nb-documents', 2, 'L\'index d\'un moteur de recherche', 'Pour chaque mot (séparés par des espaces), dans combien de textes **différents** apparaît-il ?', 'nbDocuments', 'textes:str[] -> map',
        [[[['le chat dort', 'le chien']], { le: 2, chat: 1, dort: 1, chien: 1 }], [[['a a a']], { a: 1 }], [[[]], {}]],
        S(R`compte = {}
for texte in textes:
    for mot in set(texte.split()):
        compte[mot] = compte.get(mot, 0) + 1
return compte`, R`const compte = {};
for (const texte of textes) for (const mot of new Set(texte.split(' ').filter(Boolean))) compte[mot] = (compte[mot] ?? 0) + 1;
return compte;`), 'C\'est l\'**index inversé** : du mot vers les documents. Avec ce nombre, un moteur sait qu\'un mot rare est plus informatif qu\'un mot courant.'),
      fn('meme-motif', 2, 'Le même motif', 'Deux mots ont le même motif si l\'on passe de l\'un à l\'autre en remplaçant chaque lettre par une autre, toujours la même, et jamais deux lettres par la même.', 'memeMotif', 'a:str, b:str -> bool',
        [[['titi', 'papa'], true], [['titi', 'papi'], false], [['ab', 'cc'], false], [['', ''], true], [['abc', 'ab'], false]],
        S('return len(a) == len(b) and len(set(a)) == len(set(b)) == len(set(zip(a, b)))', R`if (a.length !== b.length) return false;
const vers = new Map(), pris = new Set();
for (let i = 0; i < a.length; i++) {
  if (vers.has(a[i])) { if (vers.get(a[i]) !== b[i]) return false; }
  else { if (pris.has(b[i])) return false; vers.set(a[i], b[i]); pris.add(b[i]); }
}
return true;`), 'Un dictionnaire pour l\'aller, un ensemble pour interdire deux fois la même arrivée.'),
      fn('hachage-coherent', 3, 'Répartir sans tout déplacer', 'Des serveurs sont placés sur un cercle de 0 à 359, dans l\'ordre croissant. Chaque clé va au premier serveur rencontré **à partir de** sa position, en tournant (après 359, on revient à 0). Renvoyez la position du serveur de chaque clé.', 'repartir', 'serveurs:int[], cles:int[] -> int[]',
        [[[[90, 180, 270], [10, 100, 300]], [90, 180, 90]], [[[0], [5, 0]], [0, 0]], [[[10, 20], [20, 21]], [20, 10]], [[[10], []], []]],
        S(R`from bisect import bisect_left
return [serveurs[bisect_left(serveurs, c) % len(serveurs)] for c in cles]`, R`return cles.map((c) => {
  let g = 0, d = serveurs.length;
  while (g < d) { const m = (g + d) >> 1; if (serveurs[m] < c) g = m + 1; else d = m; }
  return serveurs[g % serveurs.length];
});`), 'Avec `cle % nombre_de_serveurs`, ajouter un serveur déplace presque toutes les clés. Ici, seules celles d\'un arc changent de place. Les caches et bases réparties s\'en servent.'),
      fn('bloom-jouet', 3, 'Un filtre de Bloom', 'Un tableau de `m` bits. Pour un mot, `s` est la somme des codes de ses lettres : on allume les bits `s % m` et `(s * 7 + 3) % m`. Pour chaque mot de `tests`, répondez `true` si ses deux bits sont allumés.', 'bloom', 'mots:str[], tests:str[], m:int -> bool[]',
        [[[['a', 'b'], ['a', 'z'], 50], [true, false]], [[['ab'], ['ba'], 100], [true]], [[[], ['x'], 10], [false]]],
        S(R`def bits(mot):
    s = sum(map(ord, mot))
    return {s % m, (s * 7 + 3) % m}
allumes = set()
for mot in mots:
    allumes |= bits(mot)
return [bits(mot) <= allumes for mot in tests]`, R`const bits = (mot) => { let s = 0; for (const c of mot) s += c.charCodeAt(0); return [s % m, (s * 7 + 3) % m]; };
const allumes = new Set(mots.flatMap(bits));
return tests.map((mot) => bits(mot).every((b) => allumes.has(b)));`), '`ba` est annoncé présent alors que seul `ab` a été ajouté : c\'est un **faux positif**. L\'inverse n\'arrive jamais.'),
      // ---------- arbres ----------
      fn('abr-valide', 3, 'Est-ce un arbre de recherche ?', 'Nœud `i` : `valeurs[i]`, enfants `gauche[i]` et `droite[i]` (`-1` si absent), racine 0. **Tout** le sous-arbre gauche doit être strictement plus petit, tout le droit strictement plus grand.', 'abrValide', 'valeurs:int[], gauche:int[], droite:int[] -> bool',
        [[[[5, 3, 8], [1, -1, -1], [2, -1, -1]], true], [[[5, 3, 8, 6], [1, -1, -1, -1], [2, 3, -1, -1]], false], [[[1], [-1], [-1]], true], [[[2, 2], [1, -1], [-1, -1]], false]],
        S(R`def ok(i, mini, maxi):
    if i == -1:
        return True
    v = valeurs[i]
    return mini < v < maxi and ok(gauche[i], mini, v) and ok(droite[i], v, maxi)
return ok(0, float("-inf"), float("inf"))`, R`const ok = (i, mini, maxi) => i === -1 || (mini < valeurs[i] && valeurs[i] < maxi && ok(gauche[i], mini, valeurs[i]) && ok(droite[i], valeurs[i], maxi));
return ok(0, -Infinity, Infinity);`), 'Le piège : comparer seulement au parent. Dans le deuxième exemple, 6 est bien à droite de 3, mais il se trouve à gauche de 5.'),
      fn('abr-comparaisons', 2, 'Combien de nœuds visités ?', 'Insérez `valeurs` dans un arbre de recherche (toutes différentes), puis cherchez `x`. Combien de nœuds examine-t-on, trouvé ou non ?', 'visites', 'valeurs:int[], x:int -> int',
        [[[[4, 2, 6, 1, 3], 3], 3], [[[1, 2, 3, 4], 4], 4], [[[4, 2, 6], 5], 2], [[[], 1], 0], [[[7], 7], 1]],
        S(R`arbre, racine = {}, None
for v in valeurs:
    arbre[v] = [None, None]
    if racine is None:
        racine = v
        continue
    n = racine
    while arbre[n][v > n] is not None:
        n = arbre[n][v > n]
    arbre[n][v > n] = v
n, nb = racine, 0
while n is not None:
    nb += 1
    if n == x:
        break
    n = arbre[n][x > n]
return nb`, R`let racine = null;
const noeud = (v) => ({ v, g: null, d: null });
for (const v of valeurs) {
  if (!racine) { racine = noeud(v); continue; }
  let n = racine;
  for (;;) { const c = v < n.v ? 'g' : 'd'; if (!n[c]) { n[c] = noeud(v); break; } n = n[c]; }
}
let n = racine, nb = 0;
while (n) { nb++; if (n.v === x) break; n = x < n.v ? n.g : n.d; }
return nb;`), 'Les mêmes valeurs insérées dans l\'ordre croissant donnent une longue branche : la recherche devient linéaire. D\'où les arbres qui se rééquilibrent.'),
      fn('ancetre', 2, 'Le responsable commun', '`parent[i]` est le supérieur de `i` (`-1` pour la direction). Trouvez le plus proche responsable commun de `a` et `b`. Une personne est son propre responsable.', 'ancetreCommun', 'parent:int[], a:int, b:int -> int',
        [[[[-1, 0, 0, 1, 1], 3, 4], 1], [[[-1, 0, 0, 1, 1], 3, 2], 0], [[[-1, 0, 1], 2, 1], 1], [[[-1], 0, 0], 0]],
        S(R`chaine = set()
while a != -1:
    chaine.add(a)
    a = parent[a]
while b not in chaine:
    b = parent[b]
return b`, R`const chaine = new Set();
while (a !== -1) { chaine.add(a); a = parent[a]; }
while (!chaine.has(b)) b = parent[b];
return b;`), 'Git fait la même chose pour trouver la « base » d\'une fusion entre deux branches.'),
      fn('equilibre', 3, 'Un arbre bien équilibré', 'Un arbre est équilibré si, pour **chaque** nœud, les hauteurs des deux côtés diffèrent d\'au plus 1. Racine 0, `-1` = absent.', 'equilibre', 'gauche:int[], droite:int[] -> bool',
        [[[[1, -1, -1], [2, -1, -1]], true], [[[1, 2, -1], [-1, -1, -1]], false], [[[-1], [-1]], true], [[[1, 3, -1, -1], [2, -1, -1, -1]], true]],
        S(R`def hauteur(i):                 # -1 : déséquilibre trouvé plus bas
    if i == -1:
        return 0
    g, d = hauteur(gauche[i]), hauteur(droite[i])
    if g < 0 or d < 0 or abs(g - d) > 1:
        return -1
    return 1 + max(g, d)
return hauteur(0) >= 0`, R`const hauteur = (i) => {
  if (i === -1) return 0;
  const g = hauteur(gauche[i]), d = hauteur(droite[i]);
  return g < 0 || d < 0 || Math.abs(g - d) > 1 ? -1 : 1 + Math.max(g, d);
};
return hauteur(0) >= 0;`), 'Un seul parcours calcule la hauteur et vérifie l\'équilibre : O(n). Recalculer la hauteur à chaque nœud coûterait bien plus.'),
      fn('rotation-avl', 3, 'Quelle rotation ?', 'On insère trois valeurs différentes `a`, `b`, `c` dans un arbre AVL vide. Quelle rotation le rééquilibre ? Répondez `aucune`, `droite` (tout penche à gauche), `gauche`, `gauche-droite` (coude : gauche puis droite) ou `droite-gauche`.', 'rotation', 'a:int, b:int, c:int -> str',
        [[[3, 2, 1], 'droite'], [[1, 2, 3], 'gauche'], [[2, 1, 3], 'aucune'], [[3, 1, 2], 'gauche-droite'], [[1, 3, 2], 'droite-gauche'], [[2, 3, 1], 'aucune']],
        S(R`if (b < a) != (c < a):
    return "aucune"
if b < a:
    return "droite" if c < b else "gauche-droite"
return "gauche" if c > b else "droite-gauche"`, R`if ((b < a) !== (c < a)) return 'aucune';
if (b < a) return c < b ? 'droite' : 'gauche-droite';
return c > b ? 'gauche' : 'droite-gauche';`), 'Une rotation change trois liens, donc O(1). Grâce à elle, la hauteur d\'un AVL reste proche de log₂(n).'),
      fn('diametre', 3, 'Les deux points les plus éloignés', 'Un réseau en arbre de `n` machines (0 à n-1). Combien de liaisons séparent les deux machines les plus éloignées ?', 'diametre', 'n:int, liens:int[][] -> int',
        [[[4, [[0, 1], [1, 2], [1, 3]]], 2], [[5, [[0, 1], [1, 2], [2, 3], [3, 4]]], 4], [[1, []], 0]],
        S(R`voisins = [[] for _ in range(n)]
for a, b in liens:
    voisins[a].append(b)
    voisins[b].append(a)
def plus_loin(depart):
    dist, file = {depart: 0}, [depart]
    for x in file:
        for y in voisins[x]:
            if y not in dist:
                dist[y] = dist[x] + 1
                file.append(y)
    return file[-1], dist[file[-1]]
bout, _ = plus_loin(0)
return plus_loin(bout)[1]`, R`const voisins = Array.from({ length: n }, () => []);
for (const [a, b] of liens) { voisins[a].push(b); voisins[b].push(a); }
const plusLoin = (depart) => {
  const dist = new Map([[depart, 0]]), file = [depart];
  for (const x of file) for (const y of voisins[x]) if (!dist.has(y)) { dist.set(y, dist.get(x) + 1); file.push(y); }
  const bout = file[file.length - 1];
  return [bout, dist.get(bout)];
};
return plusLoin(plusLoin(0)[0])[1];`), 'Partez de n\'importe où, allez au plus loin, puis repartez de là. Cette astuce ne marche que dans un arbre.'),
      fn('taille-equipes', 2, 'La taille des équipes', '`parent[i]` est le responsable de `i` (`-1` pour la direction), et un responsable a toujours un numéro **plus petit** que son équipe. Renvoyez, pour chacun, la taille de son équipe, lui compris.', 'taillesEquipes', 'parent:int[] -> int[]',
        [[[[-1, 0, 0, 1]], [4, 2, 1, 1]], [[[-1]], [1]], [[[-1, 0, 1, 2]], [4, 3, 2, 1]]],
        S(R`t = [1] * len(parent)
for i in range(len(parent) - 1, 0, -1):
    t[parent[i]] += t[i]
return t`, R`const t = parent.map(() => 1);
for (let i = parent.length - 1; i > 0; i--) t[parent[i]] += t[i];
return t;`), 'En partant des plus grands numéros, chaque équipe est complète avant d\'être ajoutée à celle du dessus. Aucune récursion.'),
      fn('serialiser', 2, 'Écrire un arbre dans un fichier', 'Écrivez l\'arbre en ordre préfixe (nœud, gauche, droite), séparé par des espaces, avec `#` pour un enfant absent.', 'serialiser', 'valeurs:int[], gauche:int[], droite:int[] -> str',
        [[[[1, 2, 3], [1, -1, -1], [2, -1, -1]], '1 2 # # 3 # #'], [[[7], [-1], [-1]], '7 # #'], [[[1, 2], [-1, -1], [1, -1]], '1 # 2 # #']],
        S(R`def ecrire(i):
    return "#" if i == -1 else f"{valeurs[i]} {ecrire(gauche[i])} {ecrire(droite[i])}"
return ecrire(0)`, R`const ecrire = (i) => (i === -1 ? '#' : valeurs[i] + ' ' + ecrire(gauche[i]) + ' ' + ecrire(droite[i]));
return ecrire(0);`), 'Les `#` suffisent à reconstruire l\'arbre exact. Sans eux, il faudrait un second parcours.'),
      fn('trie-noeuds', 2, 'Un arbre de préfixes', 'Dans un trie, les mots partagent leurs débuts. Combien de nœuds faut-il pour ranger ces mots, sans compter la racine ?', 'noeudsTrie', 'mots:str[] -> int',
        [[[['car', 'cas', 'cou']], 6], [[['a', 'a']], 1], [[[]], 0], [[['ab', 'abc', 'b']], 4]],
        S(R`racine, n = {}, 0
for mot in mots:
    ici = racine
    for c in mot:
        if c not in ici:
            ici[c] = {}
            n += 1
        ici = ici[c]
return n`, R`const racine = new Map();
let n = 0;
for (const mot of mots) {
  let ici = racine;
  for (const c of mot) {
    if (!ici.has(c)) { ici.set(c, new Map()); n++; }
    ici = ici.get(c);
  }
}
return n;`), 'Chercher un mot coûte sa longueur, quel que soit le nombre de mots. Routes d\'un serveur web, correcteurs et adresses IP utilisent cette idée.'),
      fn('abreviations', 3, 'La plus courte abréviation', 'Pour chaque mot, donnez le plus court début qui n\'est celui d\'aucun autre mot. Aucun mot n\'est le début d\'un autre.', 'abreviations', 'mots:str[] -> str[]',
        [[[['zebre', 'chien', 'chat']], ['z', 'chi', 'cha']], [[['seul']], ['s']], [[['aa', 'ab', 'b']], ['aa', 'ab', 'b']]],
        S(R`compte = {}
for mot in mots:
    for i in range(1, len(mot) + 1):
        compte[mot[:i]] = compte.get(mot[:i], 0) + 1
return [next(mot[:i] for i in range(1, len(mot) + 1) if compte[mot[:i]] == 1) for mot in mots]`, R`const compte = new Map();
for (const mot of mots) for (let i = 1; i <= mot.length; i++) { const p = mot.slice(0, i); compte.set(p, (compte.get(p) ?? 0) + 1); }
return mots.map((mot) => { let i = 1; while (compte.get(mot.slice(0, i)) > 1) i++; return mot.slice(0, i); });`), 'Git abrège ainsi ses identifiants : assez de caractères pour désigner un seul commit.'),
      // ---------- intervalles ----------
      fn('fenwick', 3, 'Des sommes qui changent', 'Un tableau de `n` zéros. Actions : `ajoute i v` et `somme i` (somme des cases 0 à i comprises). Renvoyez la réponse de chaque `somme`, en O(log n) par action, avec un arbre de Fenwick.', 'sommesVivantes', 'n:int, actions:str[] -> int[]',
        [[[5, ['ajoute 1 10', 'somme 0', 'somme 4', 'ajoute 4 5', 'somme 4']], [0, 10, 15]], [[1, ['somme 0']], [0]], [[8, ['ajoute 7 1', 'ajoute 0 2', 'somme 7', 'somme 6', 'ajoute 0 -2', 'somme 0']], [3, 2, 0]]],
        S(R`arbre, r = [0] * (n + 1), []
for action in actions:
    mots = action.split()
    i = int(mots[1]) + 1
    if mots[0] == "ajoute":
        while i <= n:
            arbre[i] += int(mots[2])
            i += i & -i            # passe au bloc plus grand
    else:
        s = 0
        while i > 0:
            s += arbre[i]
            i -= i & -i            # passe au bloc d'avant
        r.append(s)
return r`, R`const arbre = new Array(n + 1).fill(0), r = [];
for (const action of actions) {
  const [quoi, pos, v] = action.split(' ');
  let i = Number(pos) + 1;
  if (quoi === 'ajoute') for (; i <= n; i += i & -i) arbre[i] += Number(v);
  else { let s = 0; for (; i > 0; i -= i & -i) s += arbre[i]; r.push(s); }
}
return r;`), '`i & -i` isole le dernier bit à 1. Les sommes cumulées répondent en O(1), mais chaque modification coûterait O(n).'),
      fn('segment-min', 3, 'Le minimum d\'un intervalle', 'Actions sur le tableau `l` : `met i v` remplace une case, `min a b` demande le minimum des cases a à b comprises. Renvoyez les réponses. Construisez un arbre de segments.', 'minimums', 'l:int[], actions:str[] -> int[]',
        [[[[5, 2, 8, 1], ['min 0 2', 'min 2 3', 'met 1 9', 'min 0 2']], [2, 1, 5]], [[[4], ['min 0 0', 'met 0 7', 'min 0 0']], [4, 7]], [[[3, 1, 2], ['min 0 2', 'met 1 5', 'min 0 1']], [1, 3]]],
        S(R`n = len(l)
arbre = [0] * n + l[:]
for i in range(n - 1, 0, -1):
    arbre[i] = min(arbre[2 * i], arbre[2 * i + 1])
r = []
for action in actions:
    quoi, x, y = action.split()
    a, b = int(x) + n, int(y)
    if quoi == "met":
        arbre[a] = b
        while a > 1:
            a //= 2
            arbre[a] = min(arbre[2 * a], arbre[2 * a + 1])
    else:
        b += n + 1
        m = float("inf")
        while a < b:
            if a & 1:
                m = min(m, arbre[a]); a += 1
            if b & 1:
                b -= 1; m = min(m, arbre[b])
            a //= 2; b //= 2
        r.append(m)
return r`, R`const n = l.length, arbre = [...new Array(n).fill(0), ...l], r = [];
for (let i = n - 1; i > 0; i--) arbre[i] = Math.min(arbre[2 * i], arbre[2 * i + 1]);
for (const action of actions) {
  const [quoi, x, y] = action.split(' ');
  let a = Number(x) + n, b = Number(y);
  if (quoi === 'met') {
    arbre[a] = b;
    while (a > 1) { a >>= 1; arbre[a] = Math.min(arbre[2 * a], arbre[2 * a + 1]); }
  } else {
    let m = Infinity;
    for (b += n + 1; a < b; a >>= 1, b >>= 1) {
      if (a & 1) m = Math.min(m, arbre[a++]);
      if (b & 1) m = Math.min(m, arbre[--b]);
    }
    r.push(m);
  }
}
return r;`), 'Chaque nœud résume un intervalle : une question se découpe en au plus 2 log₂(n) morceaux. Remplacez `min` par une somme ou un maximum : tout le reste est identique.'),
      fn('differences', 2, 'Des ajouts en bloc', 'Un tableau de `n` zéros. Chaque `[a, b, v]` ajoute `v` aux cases a à b comprises. Renvoyez le tableau final, en O(n + nombre d\'ajouts).', 'enBloc', 'n:int, ajouts:int[][] -> int[]',
        [[[5, [[0, 2, 1], [1, 4, 2]]], [1, 3, 3, 2, 2]], [[3, []], [0, 0, 0]], [[2, [[1, 1, 5], [0, 1, -1]]], [-1, 4]]],
        S(R`d = [0] * (n + 1)
for a, b, v in ajouts:
    d[a] += v
    d[b + 1] -= v
r, s = [], 0
for x in d[:n]:
    s += x
    r.append(s)
return r`, R`const d = new Array(n + 1).fill(0);
for (const [a, b, v] of ajouts) { d[a] += v; d[b + 1] -= v; }
let s = 0;
return d.slice(0, n).map((x) => (s += x));`), 'On note seulement où cela commence et où cela finit, puis une somme cumulée reconstruit tout. Idéal pour compter les personnes présentes heure par heure.'),
      fn('rectangle', 3, 'La somme d\'un rectangle', 'Chaque question `[l1, c1, l2, c2]` demande la somme des cases du rectangle, coins compris. Préparez les sommes cumulées en deux dimensions.', 'sommesRectangles', 'g:int[][], questions:int[][] -> int[]',
        [[[[[1, 2], [3, 4]], [[0, 0, 1, 1], [1, 0, 1, 1], [0, 1, 0, 1]]], [10, 7, 2]], [[[[5]], [[0, 0, 0, 0]]], [5]], [[[[1, 1, 1], [1, 1, 1], [1, 1, 1]], [[0, 0, 1, 1], [1, 1, 2, 2]]], [4, 4]]],
        S(R`h, w = len(g), len(g[0])
c = [[0] * (w + 1) for _ in range(h + 1)]
for i in range(h):
    for j in range(w):
        c[i + 1][j + 1] = g[i][j] + c[i][j + 1] + c[i + 1][j] - c[i][j]
return [c[l2 + 1][c2 + 1] - c[l1][c2 + 1] - c[l2 + 1][c1] + c[l1][c1] for l1, c1, l2, c2 in questions]`, R`const h = g.length, w = g[0].length;
const c = Array.from({ length: h + 1 }, () => new Array(w + 1).fill(0));
for (let i = 0; i < h; i++) for (let j = 0; j < w; j++) c[i + 1][j + 1] = g[i][j] + c[i][j + 1] + c[i + 1][j] - c[i][j];
return questions.map(([l1, c1, l2, c2]) => c[l2 + 1][c2 + 1] - c[l1][c2 + 1] - c[l2 + 1][c1] + c[l1][c1]);`), 'On retire deux bandes, puis on rajoute le coin retiré deux fois. La reconnaissance de visages classique utilise ces « images intégrales ».'),
      // ---------- graphes ----------
      fn('vers-listes', 1, 'De la matrice aux listes', '`m[i][j]` vaut 1 si `i` est relié à `j`. Renvoyez, pour chaque sommet, la liste de ses voisins, dans l\'ordre.', 'voisins', 'm:int[][] -> int[][]',
        [[[[[0, 1, 1], [1, 0, 0], [1, 0, 0]]], [[1, 2], [0], [0]]], [[[[0]]], [[]]], [[[[0, 1], [0, 0]]], [[1], []]]],
        S('return [[j for j, x in enumerate(ligne) if x] for ligne in m]', 'return m.map((ligne) => ligne.flatMap((x, j) => (x ? [j] : [])));'), 'La matrice répond tout de suite à « a et b sont-ils reliés ? », la liste à « quels sont les voisins de a ? ». Les parcours ont besoin de la seconde.'),
      fn('deux-equipes', 3, 'Former deux équipes', 'Des paires de personnes ne veulent pas être ensemble. Peut-on répartir les `n` personnes en deux équipes ?', 'deuxEquipes', 'n:int, conflits:int[][] -> bool',
        [[[3, [[0, 1], [1, 2]]], true], [[3, [[0, 1], [1, 2], [2, 0]]], false], [[2, []], true], [[5, [[3, 4], [0, 1], [1, 2], [2, 0]]], false]],
        S(R`voisins = [[] for _ in range(n)]
for a, b in conflits:
    voisins[a].append(b)
    voisins[b].append(a)
equipe = [None] * n
for depart in range(n):
    if equipe[depart] is not None:
        continue
    equipe[depart], file = 0, [depart]
    for x in file:
        for y in voisins[x]:
            if equipe[y] is None:
                equipe[y] = 1 - equipe[x]
                file.append(y)
            elif equipe[y] == equipe[x]:
                return False
return True`, R`const voisins = Array.from({ length: n }, () => []);
for (const [a, b] of conflits) { voisins[a].push(b); voisins[b].push(a); }
const equipe = new Array(n).fill(null);
for (let depart = 0; depart < n; depart++) {
  if (equipe[depart] !== null) continue;
  equipe[depart] = 0;
  const file = [depart];
  for (const x of file) for (const y of voisins[x]) {
    if (equipe[y] === null) { equipe[y] = 1 - equipe[x]; file.push(y); }
    else if (equipe[y] === equipe[x]) return false;
  }
}
return true;`), 'Un tel graphe est dit **biparti**. C\'est impossible dès qu\'un cycle a une longueur impaire. N\'oubliez pas les groupes séparés : on relance depuis chaque personne non placée.'),
      fn('kruskal', 3, 'Câbler au moindre coût', 'Reliez `n` bâtiments pour le prix total le plus bas. `cables` contient `[a, b, prix]`. Renvoyez ce prix, ou `-1` si c\'est impossible. Prenez les câbles du moins cher au plus cher, sauf s\'ils ferment une boucle.', 'coutCablage', 'n:int, cables:int[][] -> int',
        [[[3, [[0, 1, 5], [1, 2, 3], [0, 2, 9]]], 8], [[3, [[0, 1, 5]]], -1], [[1, []], 0], [[4, [[0, 1, 1], [1, 2, 1], [2, 0, 1], [2, 3, 7]]], 9]],
        S(R`chef = list(range(n))
def trouver(x):
    while chef[x] != x:
        chef[x] = chef[chef[x]]
        x = chef[x]
    return x
total, poses = 0, 0
for a, b, prix in sorted(cables, key=lambda c: c[2]):
    ra, rb = trouver(a), trouver(b)
    if ra != rb:
        chef[ra] = rb
        total += prix
        poses += 1
return total if poses == n - 1 else -1`, R`const chef = Array.from({ length: n }, (_, i) => i);
const trouver = (x) => { while (chef[x] !== x) x = chef[x] = chef[chef[x]]; return x; };
let total = 0, poses = 0;
for (const [a, b, prix] of [...cables].sort((x, y) => x[2] - y[2])) {
  const ra = trouver(a), rb = trouver(b);
  if (ra !== rb) { chef[ra] = rb; total += prix; poses++; }
}
return poses === n - 1 ? total : -1;`), 'C\'est l\'**arbre couvrant minimal** (Kruskal). L\'union-find dit immédiatement si deux bâtiments sont déjà reliés.'),
      fn('toutes-distances', 3, 'Toutes les distances', '`routes` contient `[a, b, km]`, à **sens unique**. Renvoyez la table des distances minimales entre toutes les villes, `-1` si inaccessible, 0 vers soi-même.', 'distances', 'n:int, routes:int[][] -> int[][]',
        [[[3, [[0, 1, 4], [1, 2, 1], [0, 2, 9]]], [[0, 4, 5], [-1, 0, 1], [-1, -1, 0]]], [[1, []], [[0]]], [[2, [[0, 1, 3], [0, 1, 2]]], [[0, 2], [-1, 0]]]],
        S(R`inf = float("inf")
d = [[0 if i == j else inf for j in range(n)] for i in range(n)]
for a, b, km in routes:
    d[a][b] = min(d[a][b], km)
for etape in range(n):
    for i in range(n):
        for j in range(n):
            d[i][j] = min(d[i][j], d[i][etape] + d[etape][j])
return [[-1 if x == inf else x for x in ligne] for ligne in d]`, R`const d = Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => (i === j ? 0 : Infinity)));
for (const [a, b, km] of routes) d[a][b] = Math.min(d[a][b], km);
for (let e = 0; e < n; e++) for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) d[i][j] = Math.min(d[i][j], d[i][e] + d[e][j]);
return d.map((l) => l.map((x) => (x === Infinity ? -1 : x)));`), 'Floyd-Warshall : trois boucles, O(n³), parfait jusqu\'à quelques centaines de villes. La boucle de l\'**étape** doit être à l\'extérieur.'),
      fn('gain-infini', 3, 'La boucle qui rapporte', '`echanges` contient `[a, b, cout]` : passer de `a` à `b` coûte `cout`, qui peut être négatif (un gain). Existe-t-il une boucle dont le coût total est négatif ?', 'boucleNegative', 'n:int, echanges:int[][] -> bool',
        [[[3, [[0, 1, 1], [1, 2, -3], [2, 0, 1]]], true], [[3, [[0, 1, 1], [1, 2, -3], [2, 0, 2]]], false], [[1, []], false], [[4, [[2, 3, -1], [3, 2, 0]]], true]],
        S(R`d = [0] * n                     # partir de partout à la fois
for _ in range(n):
    change = False
    for a, b, cout in echanges:
        if d[a] + cout < d[b]:
            d[b] = d[a] + cout
            change = True
    if not change:
        return False
return True`, R`const d = new Array(n).fill(0);
for (let tour = 0; tour < n; tour++) {
  let change = false;
  for (const [a, b, cout] of echanges) if (d[a] + cout < d[b]) { d[b] = d[a] + cout; change = true; }
  if (!change) return false;
}
return true;`), 'Bellman-Ford : après n - 1 tours, plus rien ne devrait changer. Si cela bouge encore, une boucle fait baisser le coût sans fin. Dijkstra, lui, est faux avec des coûts négatifs.'),
      fn('poignees', 2, 'À k poignées de main', 'Combien de personnes sont à **exactement** `k` relations de `depart` (par le chemin le plus court) ?', 'aDistance', 'n:int, liens:int[][], depart:int, k:int -> int',
        [[[4, [[0, 1], [1, 2], [2, 3]], 0, 2], 1], [[4, [[0, 1], [0, 2], [1, 2], [2, 3]], 0, 1], 2], [[2, [], 0, 1], 0], [[3, [[0, 1]], 0, 0], 1]],
        S(R`voisins = [[] for _ in range(n)]
for a, b in liens:
    voisins[a].append(b)
    voisins[b].append(a)
vus, etage = {depart}, [depart]
for _ in range(k):
    etage = [y for x in etage for y in voisins[x]]
    etage = [y for y in dict.fromkeys(etage) if y not in vus]
    vus.update(etage)
return len(etage)`, R`const voisins = Array.from({ length: n }, () => []);
for (const [a, b] of liens) { voisins[a].push(b); voisins[b].push(a); }
const vus = new Set([depart]);
let etage = [depart];
for (let i = 0; i < k; i++) {
  etage = [...new Set(etage.flatMap((x) => voisins[x]))].filter((y) => !vus.has(y));
  etage.forEach((y) => vus.add(y));
}
return etage.length;`), 'Le parcours en largeur avance **étage par étage** : l\'étage k contient exactement les sommets à distance k.'),
      fn('de-mot-en-mot', 3, 'D\'un mot à l\'autre', 'Passez de `debut` à `fin` en changeant **une** lettre à la fois. Chaque mot intermédiaire, et `fin`, doit être dans `dico`. Renvoyez le nombre minimal de changements, `-1` si c\'est impossible.', 'changements', 'debut:str, fin:str, dico:str[] -> int',
        [[['sac', 'lit', ['lac', 'las', 'lis', 'lit', 'sol']], 4], [['ab', 'cd', ['cb']], -1], [['a', 'a', ['a']], 0], [['pot', 'mot', ['mot']], 1]],
        S(R`from collections import deque
mots, vus, file = set(dico), {debut}, deque([(debut, 0)])
while file:
    mot, n = file.popleft()
    if mot == fin:
        return n
    for autre in mots - vus:
        if len(autre) == len(mot) and sum(x != y for x, y in zip(mot, autre)) == 1:
            vus.add(autre)
            file.append((autre, n + 1))
return -1`, R`const vus = new Set([debut]), file = [[debut, 0]];
for (const [mot, n] of file) {
  if (mot === fin) return n;
  for (const autre of dico) {
    if (vus.has(autre) || autre.length !== mot.length) continue;
    if ([...mot].filter((c, i) => c !== autre[i]).length === 1) { vus.add(autre); file.push([autre, n + 1]); }
  }
}
return -1;`), 'Aucun graphe n\'est donné : c\'est à vous de le voir. Les mots sont les sommets, un changement d\'une lettre est une arête.'),
      fn('matrice-creuse', 2, 'Une matrice presque vide', 'Une grande matrice de `lignes` lignes n\'est donnée que par ses cases non nulles `[ligne, colonne, valeur]`. Multipliez-la par le vecteur `v`.', 'produitCreux', 'lignes:int, cases:int[][], v:int[] -> int[]',
        [[[2, [[0, 0, 2], [1, 2, 3]], [1, 1, 4]], [2, 12]], [[3, [], [5]], [0, 0, 0]], [[1, [[0, 0, 1], [0, 1, 1]], [3, 4]], [7]]],
        S(R`r = [0] * lignes
for i, j, x in cases:
    r[i] += x * v[j]
return r`, R`const r = new Array(lignes).fill(0);
for (const [i, j, x] of cases) r[i] += x * v[j];
return r;`), 'Le coût dépend du nombre de cases non nulles, pas de la taille. Les recommandations (utilisateurs × films) seraient impossibles à stocker autrement.'),
      // ---------- lecture de code ----------
      out('heapq-ordre', 2, 'Le contenu d\'un tas', 'python', R`import heapq
t = []
for x in [5, 3, 8, 1]:
    heapq.heappush(t, x)
print(t)`, '[1, 3, 8, 5]', 'Le tableau n\'est pas trié : seul `t[0]` est garanti. Pour obtenir l\'ordre, retirez les éléments un par un.'),
      out('deque-maxlen', 1, 'Une file à taille fixe', 'python', R`from collections import deque
d = deque(maxlen=3)
for x in range(5):
    d.append(x)
print(list(d))`, '[2, 3, 4]', 'Les plus anciens sortent tout seuls : idéal pour « les 100 dernières lignes d\'un journal ».'),
      out('copie-listes', 2, 'Trois lignes identiques', 'python', R`g = [[0] * 2] * 3
g[0][0] = 7
print(g)`, '[[7, 0], [7, 0], [7, 0]]', 'La même ligne est utilisée trois fois. Écrivez `[[0] * 2 for _ in range(3)]`.'),
      out('dict-ordre', 1, 'Ordre d\'un dictionnaire', 'python', R`d = {"b": 1, "a": 2}
d["c"] = 3
d["b"] = 9
print(list(d))`, "['b', 'a', 'c']", 'Un dictionnaire Python garde l\'ordre d\'insertion ; modifier une valeur ne déplace pas la clé.'),
      out('set-js', 2, 'Des objets dans un Set', 'javascript', R`const s = new Set();
s.add([1, 2]);
s.add([1, 2]);
s.add('1');
s.add(1);
console.log(s.size);`, '4', 'Deux tableaux différents restent différents, même avec le même contenu : JavaScript compare les **références**. En Python, un tuple est comparé par son contenu.'),
      // ---------- choisir ----------
      q('contigu', 2, 'Tableau contre liste chaînée', 'Les deux se parcourent en O(n). Pourquoi le tableau est-il souvent dix fois plus rapide ?', ['Ses cases voisines arrivent ensemble dans le cache', 'Il contient moins d\'éléments pour les mêmes données', 'Le processeur sait trier un tableau automatiquement', 'Une liste chaînée relit toujours son premier maillon'], 'Le processeur charge la mémoire par blocs de 64 octets. Les maillons, eux, sont éparpillés.'),
      q('arraylist-linkedlist', 2, 'ArrayList ou LinkedList ?', 'En Java, vous ajoutez surtout à la fin et lisez par position. Que choisir ?', ['`ArrayList`', '`LinkedList`', '`TreeSet`', '`PriorityQueue`'], '`LinkedList.get(i)` parcourt la moitié de la liste. Pour une file, préférez `ArrayDeque`.'),
      q('treemap', 2, 'Des clés toujours triées', 'Vous cherchez souvent « la première réservation **après** 14 h ». Quelle structure Java convient ?', ['`TreeMap`', '`HashMap`', '`ArrayList`', '`ArrayDeque`'], '`ceilingKey(14h)` répond en O(log n). Une `HashMap` ne connaît aucun ordre. En Python : `bisect` sur une liste triée.'),
      q('skip-list', 3, 'Le choix de Redis', 'Redis range ses ensembles triés dans une « skip list ». De quoi s\'agit-il ?', ['Des listes chaînées superposées, qui sautent des éléments', 'Une liste dont on efface les éléments les plus anciens', 'Un tableau trié dont une case sur deux reste vide', 'Une file qui ignore les éléments déjà présents'], 'On avance vite sur l\'étage du haut, puis on descend. En moyenne O(log n), et c\'est plus simple à écrire qu\'un arbre rouge-noir.'),
      q('persistante', 3, 'Garder les anciennes versions', 'Avec une structure **immuable**, modifier une case crée une nouvelle version. Pourquoi n\'est-ce pas ruineux ?', ['Les deux versions partagent tout ce qui n\'a pas changé', 'L\'ancienne version est compressée puis mise sur le disque', 'La copie est faite plus tard, quand la machine est libre', 'Le langage interdit de garder plus de deux versions'], 'Dans un arbre, seuls les nœuds du chemin modifié sont recréés : O(log n). Git, React et Clojure reposent sur cette idée.'),
      q('concurrent', 3, 'Une table partagée', 'Plusieurs fils d\'exécution écrivent dans une même `HashMap` Java. Que risque-t-on ?', ['Des données perdues ou une table corrompue', 'Un simple ralentissement, sans erreur possible', 'Une erreur de compilation sur chaque écriture', 'Le tri automatique des clés par ordre d\'arrivée'], '`ConcurrentHashMap` verrouille seulement la case concernée. Même règle en C#, Go et Rust : la structure ordinaire n\'est pas protégée.'),
      q('fenwick-segment', 3, 'Fenwick ou arbre de segments ?', 'Vous devez donner le **maximum** d\'un intervalle quelconque, avec des valeurs qui changent. Que choisir ?', ['Un arbre de segments', 'Un arbre de Fenwick', 'Des sommes cumulées', 'Une table de hachage'], 'Fenwick calcule un intervalle par **soustraction** de deux préfixes. Cela marche pour une somme, pas pour un maximum.'),
      q('autocompletion', 2, 'Suggérer pendant la frappe', 'Une barre de recherche propose les 5 mots les plus demandés pour chaque début de mot. Quelle structure prépare le mieux la réponse ?', ['Un trie avec les 5 meilleurs mots à chaque nœud', 'Une table de hachage des mots complets', 'Une pile des dernières recherches', 'Un tas de tous les mots du dictionnaire'], 'Le calcul est fait d\'avance ; il ne reste qu\'à descendre de quelques lettres.'),
      t('hauteur-min', 2, 'La plus petite hauteur', 'Un arbre binaire contient 1 000 nœuds. Combien d\'étages a-t-il **au minimum** ?', ['10'], '2¹⁰ - 1 = 1 023 nœuds tiennent dans 10 étages, alors que 9 étages n\'en contiennent que 511.'),
      t('aretes-arbre', 1, 'Les arêtes d\'un arbre', 'Combien de liaisons compte un arbre de 50 sommets ?', ['49'], 'Toujours n - 1 : une de moins et il est coupé, une de plus et il y a une boucle.'),
    ],
  });
})();
