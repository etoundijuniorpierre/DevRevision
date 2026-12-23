/* Complexité : compter les opérations, reconnaître un ordre de grandeur, accélérer un programme trop lent. */
(function () {
  const R = String.raw;
  const { q, t, out, fn } = RD.dsl;
  const S = (py, js) => ({ py, js });
  const suite = (n, max, g) => { let x = g || 7; return Array.from({ length: n }, () => (x = (x * 48271) % 2147483647) % max); };
  const melange = (n) => { const a = Array.from({ length: n }, (_, i) => i + 1), s = suite(n, 1e9, 5); for (let i = n - 1; i > 0; i--) { const j = s[i] % (i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  // écritures acceptées pour une complexité
  const O = { 1: ['O(1)', '1', 'constante'], log: ['O(log n)', 'O(logn)', 'log n', 'O(log(n))', 'O(log2 n)', 'O(log2(n))'], rac: ['O(√n)', 'O(sqrt(n))', 'O(sqrt n)', 'O(racine(n))', 'O(n^0.5)', '√n', 'O(n^(1/2))'],
    n: ['O(n)', 'n'], nlog: ['O(n log n)', 'O(nlogn)', 'n log n', 'O(n log(n))', 'O(n*log n)', 'O(n*log(n))', 'O(n log2 n)'], n2: ['O(n²)', 'O(n^2)', 'O(n*n)', 'n²', 'n^2'], n3: ['O(n³)', 'O(n^3)', 'O(n*n*n)', 'n³', 'n^3'],
    n2log: ['O(n² log n)', 'O(n^2 log n)', 'O(n^2*log n)', 'n² log n', 'n^2 log n'], exp: ['O(2^n)', 'O(2ⁿ)', '2^n', '2ⁿ'], nm: ['O(n*m)', 'O(nm)', 'O(n m)', 'O(n·m)', 'O(m*n)', 'O(mn)', 'n*m'], npm: ['O(n+m)', 'O(n + m)', 'O(m+n)', 'n+m'] };
  const big = (id, lvl, title, code, cle, explain, quoi) => t(id, lvl, title, quoi || 'Complexité **en temps**, dans le pire cas ? (exemples d\'écriture : `O(n)`, `O(n^2)`, `O(n log n)`, `O(sqrt(n))`, `O(2^n)`)', O[cle], explain, { code, codeLang: 'python' });

  RD.module({
    id: 'complexite-code', track: 'fonda', title: 'Complexité en pratique : compter, reconnaître, accélérer', lang: 'python',
    intro: 'Savoir dire « O(n²) » ne suffit pas : il faut savoir quoi faire ensuite. On compte d\'abord les opérations de vrais programmes, on reconnaît leur ordre de grandeur, puis on accélère. Les exercices « Accélérer » contiennent de grandes données cachées : une solution naïve dépasse le temps permis.',
    exercises: [
      // ---------- compter ----------
      out('triangle-compte', 1, 'Compter : le triangle', 'python', R`c = 0
for i in range(5):
    for j in range(i):
        c += 1
print(c)`, '10', '0 + 1 + 2 + 3 + 4 = n(n - 1)/2. Toujours O(n²).'),
      out('moities-compte', 1, 'Compter : les moitiés', 'python', R`n, c = 1000, 0
while n > 1:
    n //= 2
    c += 1
print(c)`, '9', '2⁹ = 512 ≤ 1 000 < 1 024 = 2¹⁰. Pour un million, on obtiendrait 19.'),
      out('harmonique', 3, 'Compter : des pas de plus en plus grands', 'python', R`n, c = 8, 0
for i in range(1, n + 1):
    for j in range(0, n, i):
        c += 1
print(c)`, '24', '8 + 4 + 3 + 2 + 2 + 2 + 2 + 1. La somme n/1 + n/2 + … + n/n vaut environ n ln(n) : c\'est O(n log n), un coût fréquent quand le pas grandit avec la première boucle.'),
      out('fib-appels', 2, 'Compter : les appels', 'python', R`c = 0
def f(n):
    global c
    c += 1
    return n if n < 2 else f(n - 1) + f(n - 2)
f(5)
print(c)`, '15', 'Pour 5, c\'est 15 appels ; pour 30, plus de 2,6 millions. Le même calcul est refait sans cesse.'),
      out('triplets-compte', 2, 'Compter : trois boucles', 'python', R`n, c = 5, 0
for i in range(n):
    for j in range(i + 1, n):
        for k in range(j + 1, n):
            c += 1
print(c)`, '10', 'n(n - 1)(n - 2)/6 triplets différents : O(n³), même divisé par 6.'),
      out('racine-compte', 2, 'Compter : jusqu\'à la racine', 'python', R`n, i = 100, 1
while i * i <= n:
    i += 1
print(i - 1)`, '10', 'La boucle s\'arrête à √n. C\'est la borne à retenir pour chercher des diviseurs.'),
      out('double-compte', 2, 'Compter : en doublant', 'python', R`c, i = 0, 1
while i < 64:
    for j in range(i):
        c += 1
    i *= 2
print(c)`, '63', '1 + 2 + 4 + … + 32 = 63 : une boucle dans une boucle, et pourtant O(n) au total. Il faut **additionner**, pas multiplier à l\'aveugle.'),
      out('arret-tot', 1, 'Compter : s\'arrêter tôt', 'python', R`l, c = [4, 8, 15, 16, 23], 0
for x in l:
    c += 1
    if x == 15:
        break
print(c)`, '3', 'Meilleur cas : 1 tour. Pire cas : tous. Le `O` annoncé est en général celui du pire cas.'),
      out('sous-ensembles-compte', 2, 'Compter : prendre ou laisser', 'python', R`def choix(n):
    if n == 0:
        return 1
    return choix(n - 1) + choix(n - 1)
print(choix(6))`, '64', 'Chaque élément est pris ou laissé : 2ⁿ possibilités. Un élément de plus double le travail.'),
      out('js-shift', 2, 'Compter : une ligne qui en cache mille', 'javascript', R`let decalages = 0;
const file = [1, 2, 3, 4, 5];
while (file.length) {
  file.shift();
  decalages += file.length;   // chaque shift décale le reste
}
console.log(decalages);`, '10', 'Vider une file de n éléments avec `shift` demande n²/2 décalages. Avancez un indice de tête, ou utilisez une vraie file.'),

      // ---------- reconnaître ----------
      big('rec-dernier', 1, 'Reconnaître : le dernier élément', 'def dernier(l):\n    return l[len(l) - 1]', 1, 'La longueur est déjà connue, et l\'accès par position est direct.'),
      big('rec-deux-suites', 1, 'Reconnaître : deux boucles à la suite', 'def ecart(l):\n    petit = grand = l[0]\n    for x in l:\n        petit = min(petit, x)\n    for x in l:\n        grand = max(grand, x)\n    return grand - petit', 'n', 'n + n = 2n : la constante disparaît.'),
      big('rec-in', 2, 'Reconnaître : un in dans une boucle', 'def communs(a, b):          # deux listes de n éléments\n    return [x for x in a if x in b]', 'n2', '`x in b` parcourt la liste. Avec `b = set(b)` avant la boucle, on passe à O(n).'),
      big('rec-set', 2, 'Reconnaître : la même avec un ensemble', 'def communs(a, b):          # deux listes de n éléments\n    b = set(b)\n    return [x for x in a if x in b]', 'n', 'Construire l\'ensemble coûte O(n), une seule fois ; chaque test coûte O(1).'),
      big('rec-tri-boucle', 2, 'Reconnaître : trier puis parcourir', 'def doublon(l):\n    l = sorted(l)\n    for i in range(len(l) - 1):\n        if l[i] == l[i + 1]:\n            return True\n    return False', 'nlog', 'n log n + n : le tri domine.'),
      big('rec-tri-dedans', 3, 'Reconnaître : trier à chaque tour', 'def rangs(l):\n    r = []\n    for x in l:\n        r.append(sorted(l).index(x))\n    return r', 'n2log', 'Un tri à chaque tour : n × n log n. Triez une fois avant la boucle, puis cherchez la place par dichotomie.'),
      big('rec-racine', 2, 'Reconnaître : les diviseurs', 'def premier(n):\n    d = 2\n    while d * d <= n:\n        if n % d == 0:\n            return False\n        d += 1\n    return n > 1', 'rac', 'On s\'arrête à √n. Pour n = 10¹², un million de tours au lieu de mille milliards.'),
      big('rec-dicho', 1, 'Reconnaître : couper en deux', 'def cherche(l, x):          # l est triée\n    g, d = 0, len(l) - 1\n    while g <= d:\n        m = (g + d) // 2\n        if l[m] == x:\n            return m\n        if l[m] < x:\n            g = m + 1\n        else:\n            d = m - 1\n    return -1', 'log', 'La zone de recherche est divisée par deux à chaque tour.'),
      big('rec-matrice', 2, 'Reconnaître : une grille', 'def total(m):                # n lignes, n colonnes\n    s = 0\n    for ligne in m:\n        for x in ligne:\n            s += x\n    return s', 'n2', 'La grille contient n² cases. Certains diront « linéaire en nombre de cases » : précisez toujours ce que vaut n.'),
      big('rec-produit', 2, 'Reconnaître : multiplier deux grilles', 'def produit(a, b, n):\n    c = [[0] * n for _ in range(n)]\n    for i in range(n):\n        for j in range(n):\n            for k in range(n):\n                c[i][j] += a[i][k] * b[k][j]\n    return c', 'n3', 'Trois boucles de n. C\'est l\'opération principale des réseaux de neurones, d\'où l\'intérêt des cartes graphiques.'),
      big('rec-deux-tailles', 2, 'Reconnaître : deux tailles', 'def paires(clients, produits):   # n clients, m produits\n    for c in clients:\n        for p in produits:\n            print(c, p)', 'nm', 'Deux données indépendantes gardent deux lettres : O(n·m), pas O(n²).'),
      big('rec-graphe', 3, 'Reconnaître : parcourir un graphe', 'def parcours(voisins, depart):   # n sommets, m arêtes\n    vus, file = {depart}, [depart]\n    for x in file:\n        for y in voisins[x]:\n            if y not in vus:\n                vus.add(y)\n                file.append(y)\n    return vus', 'npm', 'Chaque sommet entre une fois, chaque arête est regardée deux fois au plus : O(n + m), malgré les deux boucles.'),
      big('rec-deux-pointeurs', 3, 'Reconnaître : while dans un for', 'def plus_long(l, budget):\n    debut = somme = meilleur = 0\n    for fin, x in enumerate(l):\n        somme += x\n        while somme > budget:\n            somme -= l[debut]\n            debut += 1\n        meilleur = max(meilleur, fin - debut + 1)\n    return meilleur', 'n', '`debut` ne fait qu\'avancer : au total, le `while` tourne au plus n fois. Deux boucles imbriquées ne veulent pas toujours dire n².'),
      big('rec-fib', 2, 'Reconnaître : deux appels', 'def f(n):\n    if n < 2:\n        return n\n    return f(n - 1) + f(n - 2)', 'exp', 'Chaque appel en lance deux. (Précisément 1,618ⁿ, mais `O(2^n)` est la réponse attendue.)'),
      big('rec-memo', 2, 'Reconnaître : la même, avec mémoire', 'from functools import lru_cache\n\n@lru_cache(maxsize=None)\ndef f(n):\n    if n < 2:\n        return n\n    return f(n - 1) + f(n - 2)', 'n', 'Chaque valeur n\'est calculée qu\'une fois. Une ligne ajoutée, et l\'exponentiel devient linéaire.'),
      big('rec-fusion', 3, 'Reconnaître : diviser pour régner', 'def tri(l):\n    if len(l) < 2:\n        return l\n    m = len(l) // 2\n    return fusion(tri(l[:m]), tri(l[m:]))   # fusion : O(n)', 'nlog', 'log₂(n) étages, et chaque étage traite n éléments.'),
      big('rec-tranche', 3, 'Reconnaître : une tranche par appel', 'def somme(l):\n    if not l:\n        return 0\n    return l[0] + somme(l[1:])', 'n2', '`l[1:]` recopie tout le reste : n + (n - 1) + … = O(n²). Passez un indice au lieu d\'une copie.'),
      big('rec-espace', 2, 'Reconnaître : la mémoire', 'def inverse(l):\n    r = []\n    for x in l:\n        r.insert(0, x)\n    return r', 'n', 'Une nouvelle liste de n éléments. (En temps, `insert(0, …)` en fait un O(n²) ; écrivez `l[::-1]`.)', 'Complexité **en mémoire supplémentaire** ?'),
      big('rec-espace-pile', 3, 'Reconnaître : la mémoire d\'une récursion', 'def profondeur(n):\n    if n == 0:\n        return 0\n    return 1 + profondeur(n - 1)', 'n', 'Aucune liste, mais n appels attendent sur la pile. Python s\'arrête vers 1 000.', 'Complexité **en mémoire supplémentaire** ?'),

      // ---------- calculer un coût ----------
      fn('tours-dicho', 2, 'Le pire cas d\'une dichotomie', 'Combien de comparaisons **au plus** pour trouver un élément parmi `n` triés ? (0 si n = 0)', 'toursDicho', 'n:long -> int',
        [[[1], 1], [[1000], 10], [[0], 0], [[7], 3], [[8], 4], [[1000000000000], 40]],
        S(R`tours = 0
while n > 0:
    n //= 2
    tours += 1
return tours`, R`let tours = 0;
while (n > 0) { n = Math.floor(n / 2); tours++; }
return tours;`), 'Mille milliards d\'éléments, 40 comparaisons. Attention en JavaScript : `n >> 1` ne fonctionne que jusqu\'à 2³¹.'),
      fn('nb-appels-fib', 2, 'Le prix du Fibonacci naïf', 'Combien d\'appels au total déclenche le calcul récursif naïf de `fib(n)`, avec `fib(0)` et `fib(1)` comme cas d\'arrêt ? N\'exécutez pas la récursion : trouvez la relation.', 'appelsFib', 'n:int -> long',
        [[[1], 1], [[5], 15], [[0], 1], [[30], 2692537], [[60], 5009461563921]],
        S(R`a, b = 1, 1
for _ in range(n - 1):
    a, b = b, 1 + a + b
return b`, R`let a = 1, b = 1;
for (let i = 1; i < n; i++) [a, b] = [b, 1 + a + b];
return b;`), 'appels(n) = 1 + appels(n - 1) + appels(n - 2). Pour n = 60 : 5 000 milliards d\'appels, soit des heures.'),
      fn('deviner', 2, 'Deviner depuis des mesures', 'On mesure un programme avec n, 2n, 4n, 8n… éléments. Regardez le rapport entre les **deux dernières** mesures : proche de 1 → `O(1)`, de 2 → `O(n)`, de 4 → `O(n²)`, de 8 → `O(n³)`. Choisissez le plus proche.', 'deviner', 'temps:float[] -> str',
        [[[[1.0, 2.1, 4.0]], 'O(n)'], [[[0.5, 2.0, 8.3]], 'O(n²)'], [[[3.0, 3.1]], 'O(1)'], [[[1.0, 7.0, 57.0]], 'O(n³)'], [[[9.0, 1.0, 2.2]], 'O(n)']],
        S(R`rapport = temps[-1] / temps[-2]
classes = {1: "O(1)", 2: "O(n)", 4: "O(n²)", 8: "O(n³)"}
return classes[min(classes, key=lambda c: abs(c - rapport))]`, R`const rapport = temps[temps.length - 1] / temps[temps.length - 2];
const classes = [[1, 'O(1)'], [2, 'O(n)'], [4, 'O(n²)'], [8, 'O(n³)']];
return classes.reduce((a, b) => (Math.abs(b[0] - rapport) < Math.abs(a[0] - rapport) ? b : a))[1];`), 'Doublez les données et chronométrez : c\'est la façon la plus sûre de vérifier une analyse. Les premières mesures sont faussées par le démarrage.'),
      fn('n-max', 3, 'Quelle taille est possible ?', 'Un budget de `ops` opérations. Quel est le plus grand `n` possible pour un algorithme de classe `n`, `n2` (n²), `n3` (n³) ou `2n` (2ⁿ) ?', 'tailleMax', 'ops:long, classe:str -> long',
        [[[100000000, 'n2'], 10000], [[100000000, '2n'], 26], [[1000, 'n'], 1000], [[1000, 'n3'], 10], [[999, 'n3'], 9], [[1, '2n'], 0]],
        S(R`cout = {"n": lambda n: n, "n2": lambda n: n * n, "n3": lambda n: n ** 3, "2n": lambda n: 2 ** min(n, 200)}[classe]
g, d = 0, ops
while g < d:
    m = (g + d + 1) // 2
    if cout(m) <= ops:
        g = m
    else:
        d = m - 1
return g`, R`const cout = { n: (n) => n, n2: (n) => n * n, n3: (n) => n ** 3, '2n': (n) => 2 ** n }[classe];
let g = 0, d = ops;
while (g < d) {
  const m = Math.floor((g + d + 1) / 2);
  if (cout(m) <= ops) g = m; else d = m - 1;
}
return g;`), 'En une seconde (10⁸ opérations) : n = 10 000 en O(n²), 464 en O(n³), 26 en O(2ⁿ). Acheter une machine mille fois plus rapide ajoute... 10 éléments au dernier.'),
      fn('maitre', 3, 'Le théorème maître', 'Un algorithme fait `a` appels sur des données `b` fois plus petites, plus un travail en n^`d`. Comparez `a` à `b^d` : plus petit → `racine` (O(n^d)), égal → `partout` (O(n^d log n)), plus grand → `feuilles` (O(n^log_b a)).', 'maitre', 'a:int, b:int, d:int -> str',
        [[[2, 2, 1], 'partout'], [[1, 2, 0], 'partout'], [[4, 2, 1], 'feuilles'], [[2, 2, 2], 'racine'], [[3, 2, 1], 'feuilles'], [[8, 2, 3], 'partout']],
        S(R`if a < b ** d:
    return "racine"
return "partout" if a == b ** d else "feuilles"`, "return a < b ** d ? 'racine' : a === b ** d ? 'partout' : 'feuilles';"), '(2, 2, 1) : tri fusion, O(n log n). (1, 2, 0) : dichotomie, O(log n). (3, 2, 1) : multiplication de Karatsuba, O(n^1,58).'),

      // ---------- accélérer ----------
      fn('acc-multiples', 2, 'Accélérer : sans boucle', 'Somme des entiers de 1 à `n - 1` divisibles par 3 **ou** par 5. Un test va jusqu\'à cent millions : cherchez une formule.', 'sommeMultiples', 'n:long -> long',
        [[[10], 23], [[16], 60], [[1], 0], [[1000], 233168], [[100000000], 2333333316666668], [[99999999], 2333333216666669], [[90000001], 1890000045000000]],
        S(R`def s(k):                       # k + 2k + 3k + … sous n
    m = (n - 1) // k
    return k * m * (m + 1) // 2
return s(3) + s(5) - s(15)`, R`const s = (k) => { const m = Math.floor((n - 1) / k); return (k * m * (m + 1)) / 2; };
return s(3) + s(5) - s(15);`), 'Les multiples de 15 sont comptés deux fois : on les retire une fois. De O(n) à O(1).'),
      fn('acc-diviseurs', 2, 'Accélérer : compter les diviseurs', 'Nombre de diviseurs de `n`, jusqu\'à mille milliards. Les diviseurs vont **par paires** : d et n/d.', 'nbDiviseurs', 'n:long -> int',
        [[[12], 6], [[16], 5], [[1], 1], [[1000000000000], 169], [[999999000001], 2], [[963761198400], 6720]],
        S(R`c, d = 0, 1
while d * d <= n:
    if n % d == 0:
        c += 1 if d * d == n else 2
    d += 1
return c`, R`let c = 0;
for (let d = 1; d * d <= n; d++) if (n % d === 0) c += d * d === n ? 1 : 2;
return c;`), 'Un million de tours au lieu de mille milliards. Attention au carré parfait : √n est son propre partenaire.'),
      fn('acc-crible', 3, 'Accélérer : le crible', 'Combien de nombres premiers sont **strictement** inférieurs à `n` ? Un test monte à deux millions. Barrez les multiples au lieu de tester chaque nombre.', 'nbPremiers', 'n:int -> int',
        [[[10], 4], [[2], 0], [[0], 0], [[100], 25], [[2000000], 148933]],
        S(R`if n < 3:
    return 0
premier = bytearray([1]) * n
premier[0] = premier[1] = 0
i = 2
while i * i < n:
    if premier[i]:
        premier[i * i::i] = bytes(len(range(i * i, n, i)))
    i += 1
return sum(premier)`, R`const barre = new Uint8Array(Math.max(n, 2));
let c = 0;
for (let i = 2; i < n; i++) {
  if (barre[i]) continue;
  c++;
  for (let j = i * i; j < n; j += i) barre[j] = 1;
}
return c;`), 'Le crible d\'Ératosthène : O(n log log n), presque linéaire. On commence à i², car les multiples plus petits sont déjà barrés.'),
      fn('acc-puissance', 3, 'Accélérer : une puissance géante', 'Calculez `base` puissance `exp`, modulo `m` (m ≤ 1 000 000). L\'exposant atteint 10¹⁵ : élevez au carré.', 'puissanceMod', 'base:int, exp:long, m:int -> int',
        [[[2, 10, 1000], 24], [[3, 0, 7], 1], [[5, 3, 1], 0], [[7, 1000000000000000, 1000003], 942035], [[123456, 999999999999, 999983], 370539]],
        S(R`r, base = 1 % m, base % m
while exp > 0:
    if exp % 2 == 1:
        r = r * base % m
    base = base * base % m
    exp //= 2
return r`, R`let r = 1 % m;
base %= m;
while (exp > 0) {
  if (exp % 2 === 1) r = (r * base) % m;
  base = (base * base) % m;
  exp = Math.floor(exp / 2);
}
return r;`), '50 tours au lieu de 10¹⁵. Le chiffrement RSA et HTTPS reposent sur ce calcul. En Python : `pow(base, exp, m)`.'),
      fn('acc-fibo', 3, 'Accélérer : Fibonacci très loin', 'Le `n`-ième nombre de Fibonacci (0, 1, 1, 2…) modulo `m` (m ≤ 1 000 000), avec n jusqu\'à 10¹⁵. Utilisez F(2k) = F(k) × (2F(k+1) − F(k)) et F(2k+1) = F(k)² + F(k+1)².', 'fiboMod', 'n:long, m:int -> int',
        [[[10, 1000], 55], [[0, 10], 0], [[1, 10], 1], [[100, 1000], 75], [[1000000000000000, 1000], 875]],
        S(R`def paire(k):                   # (F(k), F(k + 1)) modulo m
    if k == 0:
        return 0, 1 % m
    a, b = paire(k // 2)
    c, d = a * (2 * b - a) % m, (a * a + b * b) % m
    return (d, (c + d) % m) if k % 2 else (c, d)
return paire(n)[0]`, R`const paire = (k) => {
  if (k === 0) return [0, 1 % m];
  const [a, b] = paire(Math.floor(k / 2));
  const c = (a * (((2 * b - a) % m) + m)) % m, d = (a * a + b * b) % m;
  return k % 2 ? [d, (c + d) % m] : [c, d];
};
return paire(n)[0];`), 'De 2ⁿ (naïf) à n (boucle), puis à log n (doublement) : le même problème, trois mondes.'),
      fn('acc-paires', 2, 'Accélérer : les paires', 'Combien de paires d\'indices `i < j` vérifient `l[i] + l[j] == cible` ? Un test contient 30 000 valeurs : une double boucle est trop lente.', 'nbPaires', 'l:int[], cible:int -> int',
        [[[[1, 5, 3, 3], 6], 2], [[[], 4], 0], [[[2, 2, 2], 4], 3], [[suite(30000, 5000, 3), 5000], 90598]],
        S(R`vus, n = {}, 0
for x in l:
    n += vus.get(cible - x, 0)
    vus[x] = vus.get(x, 0) + 1
return n`, R`const vus = new Map();
let n = 0;
for (const x of l) { n += vus.get(cible - x) ?? 0; vus.set(x, (vus.get(x) ?? 0) + 1); }
return n;`), 'Pour chaque valeur, on **sait** ce qui manque : un dictionnaire le retrouve en O(1).'),
      fn('acc-doublon', 1, 'Accélérer : y a-t-il un doublon ?', 'Répondez `true` si une valeur apparaît deux fois. Un test contient 40 000 valeurs différentes.', 'aDoublon', 'l:int[] -> bool',
        [[[[1, 2, 1]], true], [[[1, 2, 3]], false], [[[]], false], [[melange(40000)], false], [[[...melange(20000), 7]], true]],
        S('return len(set(l)) != len(l)', 'return new Set(l).size !== l.length;'), 'Pour s\'arrêter au premier doublon, parcourez en remplissant l\'ensemble au fur et à mesure.'),
      fn('acc-achat', 2, 'Accélérer : acheter puis revendre', 'Les cours d\'une action, jour après jour. Quel est le meilleur gain en achetant un jour et en revendant un jour **suivant** ? 0 si aucun gain n\'est possible.', 'meilleurGain', 'cours:int[] -> int',
        [[[[7, 1, 5, 3, 6, 4]], 5], [[[5, 4, 3]], 0], [[[]], 0], [[suite(40000, 100000, 9)], 99995]],
        S(R`plus_bas, gain = float("inf"), 0
for c in cours:
    plus_bas = min(plus_bas, c)
    gain = max(gain, c - plus_bas)
return gain`, R`let plusBas = Infinity, gain = 0;
for (const c of cours) { plusBas = Math.min(plusBas, c); gain = Math.max(gain, c - plusBas); }
return gain;`), 'Pour chaque jour de vente, seul compte le prix le plus bas **avant** lui : inutile de les revoir tous.'),
      fn('acc-tranche', 2, 'Accélérer : la meilleure semaine', 'La plus grande somme de `k` valeurs consécutives. Un test a 60 000 valeurs et k = 20 000.', 'meilleureTranche', 'l:int[], k:int -> int',
        [[[[1, 9, 2, 8], 2], 11], [[[5], 1], 5], [[[-1, -5, -2], 2], -6], [[suite(60000, 1000, 21), 20000], 10053362]],
        S(R`s = meilleur = sum(l[:k])
for i in range(k, len(l)):
    s += l[i] - l[i - k]
    meilleur = max(meilleur, s)
return meilleur`, R`let s = 0;
for (let i = 0; i < k; i++) s += l[i];
let meilleur = s;
for (let i = k; i < l.length; i++) { s += l[i] - l[i - k]; meilleur = Math.max(meilleur, s); }
return meilleur;`), 'La tranche glisse : une valeur entre, une sort. De O(n·k) à O(n).'),
      fn('acc-inversions', 3, 'Accélérer : compter les inversions', 'Combien de paires `i < j` avec `l[i] > l[j]` ? Un test a 20 000 valeurs. Comptez **pendant** un tri fusion.', 'inversions', 'l:int[] -> long',
        [[[[2, 1, 3]], 1], [[[3, 2, 1]], 3], [[[]], 0], [[[1, 1]], 0], [[melange(20000)], 100857066]],
        S(R`def trier(a):
    if len(a) < 2:
        return a, 0
    m = len(a) // 2
    g, x = trier(a[:m])
    d, y = trier(a[m:])
    r, n, i = [], x + y, 0
    for v in d:
        while i < len(g) and g[i] <= v:
            r.append(g[i])
            i += 1
        n += len(g) - i            # tous ceux qui restent à gauche dépassent v
        r.append(v)
    return r + g[i:], n
return trier(l)[1]`, R`const trier = (a) => {
  if (a.length < 2) return [a, 0];
  const m = a.length >> 1, [g, x] = trier(a.slice(0, m)), [d, y] = trier(a.slice(m));
  const r = [];
  let n = x + y, i = 0;
  for (const v of d) {
    while (i < g.length && g[i] <= v) r.push(g[i++]);
    n += g.length - i;
    r.push(v);
  }
  while (i < g.length) r.push(g[i++]);
  return [r, n];
};
return trier(l)[1];`), 'Ce nombre mesure à quel point deux classements diffèrent : utile pour comparer des goûts ou des résultats de recherche.'),
      fn('acc-rangs', 2, 'Accélérer : combien font moins ?', 'Pour chaque question, combien de valeurs de `l` sont inférieures **ou égales** ? 20 000 valeurs, 20 000 questions : triez une fois, puis cherchez.', 'nbInferieurs', 'l:int[], questions:int[] -> int[]',
        [[[[5, 1, 3], [3, 0, 9]], [2, 0, 3]], [[[], [1]], [0]], [[[2, 2], [2]], [2]], [[melange(20000), melange(20000)], melange(20000)]],
        S(R`from bisect import bisect_right
trie = sorted(l)
return [bisect_right(trie, x) for x in questions]`, R`const trie = [...l].sort((a, b) => a - b);
return questions.map((x) => {
  let g = 0, d = trie.length;
  while (g < d) { const m = (g + d) >> 1; if (trie[m] <= x) g = m + 1; else d = m; }
  return g;
});`), 'De n × q à (n + q) log n : 400 millions d\'opérations deviennent 600 000. Un index de base de données fait la même chose.'),
      fn('acc-manquants', 2, 'Accélérer : les numéros manquants', '`l` contient des numéros de facture entre 1 et `n`. Renvoyez ceux qui manquent, dans l\'ordre. Un test a 30 000 factures.', 'manquants', 'l:int[], n:int -> int[]',
        [[[[1, 3], 4], [2, 4]], [[[], 2], [1, 2]], [[[1, 2], 2], []], [[melange(30000).filter((x) => x % 9999 !== 0), 30000], [9999, 19998, 29997]]],
        S(R`presents = set(l)
return [i for i in range(1, n + 1) if i not in presents]`, R`const presents = new Set(l);
return Array.from({ length: n }, (_, i) => i + 1).filter((i) => !presents.has(i));`), 'La version lente tient à un mot : `i not in l`, avec une liste.'),
      fn('acc-requetes', 3, 'Accélérer : le pic de requêtes', 'Les instants (en secondes, triés) d\'arrivée des requêtes. Quel est le plus grand nombre de requêtes sur une période de `duree` secondes (`t` à `t + duree - 1`) ? Un test a 40 000 requêtes très rapprochées.', 'picRequetes', 'instants:int[], duree:int -> int',
        [[[[1, 2, 3, 100], 3], 3], [[[1, 2, 3, 4], 3], 3], [[[], 5], 0], [[[5, 5, 5], 1], 3], [[suite(40000, 50000, 17).sort((a, b) => a - b), 20000], 16306]],
        S(R`debut = pic = 0
for fin, instant in enumerate(instants):
    while instants[debut] <= instant - duree:
        debut += 1
    pic = max(pic, fin - debut + 1)
return pic`, R`let debut = 0, pic = 0;
instants.forEach((instant, fin) => {
  while (instants[debut] <= instant - duree) debut++;
  pic = Math.max(pic, fin - debut + 1);
});
return pic;`), 'Deux indices qui n\'avancent que vers la droite : O(n), quelle que soit la durée.'),
      fn('acc-pavage', 2, 'Accélérer : les façons de payer', 'De combien de façons peut-on monter `n` marches par pas de 1, 3 ou 4 (l\'ordre compte) ? n va jusqu\'à 60 : la récursion simple n\'en finit pas.', 'facons', 'n:int -> long',
        [[[4], 4], [[1], 1], [[0], 1], [[10], 64], [[60], 1812440220361]],
        S(R`f = [1]
for i in range(1, n + 1):
    f.append(sum(f[i - p] for p in (1, 3, 4) if i >= p))
return f[n]`, R`const f = [1];
for (let i = 1; i <= n; i++) f.push([1, 3, 4].reduce((s, p) => s + (i >= p ? f[i - p] : 0), 0));
return f[n];`), 'Du plus petit au plus grand, chaque valeur est calculée une fois : O(n) au lieu d\'une explosion.'),
      fn('acc-total', 3, 'Accélérer : atteindre un total', 'Peut-on obtenir exactement `cible` en additionnant certains montants, chacun utilisé au plus une fois ? 60 montants : 2⁶⁰ combinaisons sont hors de portée.', 'atteignable', 'montants:int[], cible:int -> bool',
        [[[[3, 7, 9], 12], true], [[[3, 7, 9], 11], false], [[[], 0], true], [[Array.from({ length: 60 }, (_, i) => 2 * i + 100), 4001], false], [[Array.from({ length: 60 }, (_, i) => 3 * i + 50), 4000], true]],
        S(R`possibles = {0}
for m in montants:
    possibles |= {p + m for p in possibles if p + m <= cible}
return cible in possibles`, R`const possibles = new Uint8Array(cible + 1);
possibles[0] = 1;
for (const m of montants) for (let p = cible; p >= m; p--) if (possibles[p - m]) possibles[p] = 1;
return possibles[cible] === 1;`), 'On ne retient pas **comment** on arrive à un total, seulement qu\'il est possible : au plus `cible` valeurs différentes, donc O(n × cible).'),
      fn('acc-min-tourne', 3, 'Accélérer : le tableau tourné', 'Un tableau trié de valeurs différentes a été coupé en deux et ses morceaux échangés. Trouvez le minimum en O(log n).', 'minTourne', 'l:int[] -> int',
        [[[[4, 5, 1, 2, 3]], 1], [[[1, 2, 3]], 1], [[[2, 1]], 1], [[[7]], 7], [[[3, 4, 5, 6, 7, 1]], 1]],
        S(R`g, d = 0, len(l) - 1
while g < d:
    m = (g + d) // 2
    if l[m] > l[d]:
        g = m + 1
    else:
        d = m
return l[g]`, R`let g = 0, d = l.length - 1;
while (g < d) { const m = (g + d) >> 1; if (l[m] > l[d]) g = m + 1; else d = m; }
return l[g];`), 'La dichotomie n\'exige pas un tableau trié : il suffit de savoir, à chaque fois, **quelle moitié** écarter.'),

      // ---------- décider ----------
      q('theta', 2, 'Au plus, au moins, exactement', 'Un algorithme fait toujours entre 2n et 5n opérations. Quelle affirmation est **la plus précise** ?', ['Θ(n)', 'O(n²)', 'Ω(1)', 'O(2ⁿ)'], 'Les autres sont vraies, mais vagues : O est une borne supérieure, Ω inférieure, Θ les deux.'),
      q('borne-tri', 3, 'La limite des tris', 'Pourquoi aucun tri **par comparaisons** ne peut-il faire mieux que O(n log n) ?', ['Il faut distinguer n! ordres possibles, par oui ou non', 'Les ordinateurs actuels ne savent pas aller plus vite', 'Il faut relire toute la liste après chaque échange', 'La mémoire vive limite le nombre de comparaisons'], 'log₂(n!) ≈ n log₂(n). Le tri par comptage est plus rapide car il ne compare pas : il range par valeur.'),
      q('tri-comptage', 2, 'Trier des âges', 'Trier l\'âge (0 à 120) de 50 millions de personnes. Quelle méthode est la plus rapide ?', ['Compter combien de personnes ont chaque âge', 'Un tri fusion sur la liste complète', 'Un tri rapide avec un pivot au hasard', 'Un tri par insertion amélioré'], 'Tri par comptage : O(n + 121). Il n\'est possible que si les valeurs sont peu nombreuses.'),
      q('n-plus-un', 2, 'Le piège du N + 1', 'Une page affiche 100 commandes et fait une requête SQL par commande pour le nom du client. Que faire ?', ['Une seule requête avec une jointure', 'Un serveur de base de données plus puissant', 'Afficher seulement une commande par page', 'Lancer les requêtes dans un ordre aléatoire'], '101 allers-retours au lieu d\'un. Le calcul est trivial, mais le **réseau** coûte : comptez les allers-retours comme des opérations.'),
      q('index-sql', 2, 'Ce que change un index', 'Chercher un client par e-mail parmi 10 millions, sans index puis avec. Que devient le coût ?', ['De O(n) à O(log n)', 'De O(n²) à O(n)', 'De O(n) à O(n log n)', 'De O(log n) à O(1)'], 'De 10 millions de lignes à 3 ou 4 lectures. En échange, chaque écriture met aussi l\'index à jour.'),
      q('regex-lente', 3, 'Une expression régulière piégée', '`^(a+)+$` appliquée à « aaaaaaaaaaaaaaaaaaaaaaaaaaaa! » bloque le programme. Pourquoi ?', ['Elle essaie un nombre exponentiel de découpages', 'Elle dépasse la longueur maximale d\'une expression', 'Le point d\'exclamation est un caractère interdit', 'Elle recharge le texte depuis le disque à chaque essai'], 'C\'est une attaque connue : ReDoS. Évitez les répétitions imbriquées et limitez la longueur du texte reçu.'),
      q('amdahl', 3, 'Dix processeurs', '20 % d\'un programme ne peut pas être parallélisé. Avec une infinité de processeurs, il ira au mieux…', ['5 fois plus vite', '20 fois plus vite', '80 fois plus vite', 'infiniment plus vite'], 'Loi d\'Amdahl : il restera toujours les 20 %. Un meilleur algorithme rapporte souvent plus que des machines.'),
      q('constante', 2, 'Quand O(n²) gagne', 'Pourquoi les tris des bibliothèques passent-ils au tri par insertion (O(n²)) pour les petites tranches ?', ['Sur 20 éléments, il fait moins de travail réel', 'Il occupe la mémoire vive de façon plus régulière', 'Il est le seul à garder l\'ordre des éléments égaux', 'Il se programme en une seule ligne de code'], 'Le O décrit les **grandes** tailles. Pour les petites, les constantes décident.'),
      q('np', 3, 'Un problème NP-complet', 'Votre problème est NP-complet et n vaut 2 000. Quelle est la bonne réaction ?', ['Chercher une solution approchée de bonne qualité', 'Attendre que le calcul exact se termine tout seul', 'Réécrire le même algorithme dans un langage compilé', 'Déclarer que le problème n\'a aucune solution'], 'Glouton, recherche locale, solveur dédié (OR-Tools)… Tournées, emplois du temps et découpes sont dans ce cas.'),
      q('verifier-trouver', 3, 'P et NP', 'Que veut dire « ce problème est dans NP » ?', ['On peut **vérifier** une solution rapidement', 'On ne peut pas le résoudre avec un ordinateur', 'Il demande toujours un temps exponentiel', 'Il n\'a pas encore été étudié par les chercheurs'], 'Vérifier un sudoku rempli est facile ; le remplir semble plus dur. Est-ce vraiment différent (P ≠ NP) ? Personne ne l\'a prouvé.'),
      q('profiler', 2, 'Par où commencer ?', 'Votre programme met 40 secondes. Quelle est la première chose à faire ?', ['Mesurer où le temps est passé, avec un profileur', 'Remplacer toutes les boucles par des fonctions', 'Le réécrire en C, qui est un langage plus rapide', 'Ajouter des fils d\'exécution à chaque fonction'], '`python -m cProfile -s cumtime prog.py`. L\'intuition se trompe souvent : 90 % du temps se cache dans 10 % du code.'),
      q('cache-resultat', 2, 'Accélérer sans changer l\'algorithme', 'Une fonction lente est appelée des milliers de fois avec les **mêmes** arguments. Que faire d\'abord ?', ['Garder ses résultats en mémoire', 'La découper en plusieurs fichiers', 'Augmenter la taille de la pile', 'Trier ses arguments avant chaque appel'], '`@lru_cache` en Python, une `Map` en JavaScript. À condition que le résultat ne dépende que des arguments.'),
      q('flux', 2, 'Un fichier trop grand', 'Compter les lignes « ERREUR » d\'un journal de 50 Go, avec 8 Go de mémoire. Comment faire ?', ['Lire ligne par ligne, sans tout garder', 'Tout charger, puis filtrer la liste obtenue', 'Trier le fichier avant de le parcourir', 'Copier le fichier sur un disque plus rapide'], '`for ligne in fichier` utilise O(1) de mémoire ; `fichier.readlines()` en utilise O(n).'),
      q('texte-boucle', 2, 'Construire un long texte', 'En Java, `s += mot` dans une boucle de 100 000 tours est très lent. Pourquoi ?', ['Chaque ajout recopie tout le texte déjà écrit', 'Le compilateur vérifie l\'orthographe des mots', 'Les textes sont limités à 65 535 caractères', 'Chaque ajout écrit le texte sur le disque'], 'O(n²) caractères recopiés. Utilisez `StringBuilder` en Java, `"".join(liste)` en Python.'),
      t('tournoi', 1, 'Un tournoi', 'Un tournoi à élimination directe réunit 128 équipes. Combien de tours faut-il ?', ['7'], '2⁷ = 128 : à chaque tour, la moitié disparaît. C\'est un logarithme.'),
      t('doubler-n2', 1, 'Deux fois plus de données', 'Un programme en O(n²) met 3 secondes. Combien de secondes avec **deux fois** plus de données ?', ['12', '12 s', '12 secondes'], '(2n)² = 4n² : quatre fois plus long. Avec dix fois plus de données : 300 secondes.'),
      t('doubler-log', 2, 'Encore deux fois plus', 'Une recherche dichotomique fait 20 comparaisons. Combien avec **deux fois** plus de données ?', ['21'], 'log₂(2n) = log₂(n) + 1.'),
      t('permutations-n', 2, 'Tous les ordres possibles', 'Combien d\'ordres différents pour livrer 6 clients ?', ['720'], '6! = 720. Pour 15 clients, 1 300 milliards : il faut une méthode approchée.'),
    ],
  });
})();
