/* Bibliothèque — structures de données et complexité : choisir, écrire, réparer. */
(function () {
  const R = String.raw;
  const I = (t, quand, code, o) => Object.assign({ t, quand, code }, o);
  const E = (err, quand, code, o) => Object.assign({ t: 'Message : ' + err.split('\n')[0].slice(0, 70), err, quand, code }, o);
  RD.addBiblio({
    id: 'algo', titre: 'Structures et complexité', icone: '🧮', lang: 'python', mots: 'algorithme structure de données complexité big o performance lent rapide entretien',
    resume: 'Quelle structure choisir, combien elle coûte, comment l\'écrire dans chaque langage, et quoi faire quand un programme est trop lent.',
    intro: R`**Partez de l'opération que vous faites le plus souvent.**

| Structure | Lire | Chercher | Ajouter | Retirer |
|---|---|---|---|---|
| tableau dynamique | O(1) par position | O(n) | O(1) à la fin, O(n) ailleurs | O(1) à la fin, O(n) ailleurs |
| liste chaînée | O(n) | O(n) | O(1) en tête | O(1) si on tient le maillon |
| pile, file | O(1) au bout | O(n) | O(1) | O(1) |
| table de hachage, ensemble | O(1) par clé | O(1) en moyenne, O(n) au pire | O(1) | O(1) |
| arbre équilibré | O(log n) | O(log n) | O(log n) | O(log n) |
| tas | O(1) pour le plus petit | O(n) | O(log n) | O(log n) pour le plus petit |
| trie | O(longueur) | O(longueur) | O(longueur) | O(longueur) |

| Taille des données | Complexité à viser |
|---|---|
| n ≤ 20 | O(2ⁿ) |
| n ≤ 500 | O(n³) |
| n ≤ 5 000 | O(n²) |
| n ≤ 1 000 000 | O(n log n) |
| au-delà | O(n), O(√n), O(log n), O(1) |`,
    valeurs: [],
    groupes: [
      { titre: 'Choisir selon le besoin', items: [
        I('Tester si un élément est présent, très souvent', 'Liste noire, doublons, éléments déjà vus.', R`vus = set()
for x in donnees:
    if x in vus:
        print("doublon :", x)
    vus.add(x)`, { note: 'Avec une liste, chaque ´in´ coûte O(n). C\'est la première cause de lenteur.' }),
        I('Compter les apparitions', 'Votes, mots, codes d\'erreur.', R`from collections import Counter
c = Counter(mots)
c.most_common(3)          # les trois plus fréquents
c["absent"]               # 0, sans erreur`),
        I('Regrouper par critère', 'Commandes par client, fichiers par extension.', R`from collections import defaultdict
par_client = defaultdict(list)
for c in commandes:
    par_client[c["client"]].append(c)`),
        I('Ajouter et retirer aux deux bouts', 'File d\'attente, historique, derniers événements.', R`from collections import deque
f = deque(maxlen=100)     # garde les 100 derniers
f.append(x)               # à droite
f.appendleft(x)           # à gauche
f.popleft()               # O(1), contrairement à liste.pop(0)`),
        I('Toujours le plus petit suivant', 'Priorités, Dijkstra, fusion de listes triées.', R`import heapq
tas = []
heapq.heappush(tas, (priorite, numero, tache))
priorite, _, tache = heapq.heappop(tas)
heapq.nsmallest(5, donnees)          # les 5 plus petits
heapq.nlargest(5, donnees, key=len)  # les 5 plus longs`, { note: 'Tas-max : ajoutez ´-priorite´. Le ´numero´ d\'arrivée évite de comparer deux tâches.' }),
        I('Garder un ordre, chercher « le suivant »', 'Première date après…, valeurs entre a et b.', R`from bisect import bisect_left, bisect_right, insort
insort(triee, x)                              # insère à sa place
triee[bisect_right(triee, x)]                 # le premier strictement supérieur
triee[bisect_left(triee, a):bisect_right(triee, b)]   # entre a et b compris`, { note: '´insort´ décale : O(n). Pour beaucoup d\'ajouts, le paquet ´sortedcontainers´ reste en O(log n).' }),
        I('Chercher par début de mot', 'Saisie semi-automatique.', R`from bisect import bisect_left
def suggestions(mots_tries, debut, k=5):
    i = bisect_left(mots_tries, debut)
    r = []
    while i < len(mots_tries) and mots_tries[i].startswith(debut) and len(r) < k:
        r.append(mots_tries[i])
        i += 1
    return r`, { note: 'Une liste triée suffit souvent. Le trie devient utile avec des millions de mots.' }),
        I('Réunir des groupes', 'Machines connectées, comptes liés.', R`chef = {}
def trouver(x):
    chef.setdefault(x, x)
    while chef[x] != x:
        chef[x] = chef[chef[x]]    # raccourcit le chemin
        x = chef[x]
    return x
def reunir(a, b):
    chef[trouver(a)] = trouver(b)
def ensemble(a, b):
    return trouver(a) == trouver(b)`),
        I('Garder les résultats récents, avec une limite', 'Cache LRU.', R`from functools import lru_cache

@lru_cache(maxsize=1000)
def calcul_lent(x):
    ...
calcul_lent.cache_info()      # succès, échecs, taille
calcul_lent.cache_clear()     # tout oublier`, { note: 'Les arguments doivent être immuables, et le résultat ne dépendre que d\'eux.' }),
      ] },
      { titre: 'La même structure dans chaque langage', items: [
        I('Tableau dynamique', '', R`Python      l = []                       l.append(x)   l[i]   len(l)
JavaScript  const l = []                 l.push(x)     l[i]   l.length
Java        List<Integer> l = new ArrayList<>()    l.add(x)   l.get(i)   l.size()
C#          var l = new List<int>()      l.Add(x)      l[i]   l.Count
Kotlin      val l = mutableListOf<Int>() l.add(x)      l[i]   l.size
Go          l := []int{}                 l = append(l, x)     l[i]   len(l)
Rust        let mut l = Vec::new()       l.push(x)     l[i]   l.len()
C++         vector<int> l                l.push_back(x)       l[i]   l.size()
Dart        final l = <int>[]            l.add(x)      l[i]   l.length
C           int *l = malloc(...)         realloc quand c'est plein`, { lang: 'text' }),
        I('Table de hachage (dictionnaire)', '', R`Python      d = {}                       d[k] = v   d.get(k, 0)   k in d
JavaScript  const d = new Map()          d.set(k, v)   d.get(k) ?? 0   d.has(k)
Java        new HashMap<String,Integer>()   d.put(k, v)   d.getOrDefault(k, 0)   d.containsKey(k)
C#          new Dictionary<string,int>()    d[k] = v   d.TryGetValue(k, out var v)
Kotlin      mutableMapOf<String,Int>()   d[k] = v   d[k] ?: 0   k in d
Go          d := map[string]int{}        d[k] = v   v, ok := d[k]
Rust        HashMap::new()               d.insert(k, v)   *d.entry(k).or_insert(0) += 1
C++         unordered_map<string,int> d  d[k] = v   d.count(k)
Dart        <String, int>{}              d[k] = v   d[k] ?? 0   d.containsKey(k)`, { lang: 'text', note: 'En C++, ´d[k]´ **crée** la clé si elle manque : testez avec ´count´ ou ´find´.' }),
        I('Ensemble', '', R`Python      set()              s.add(x)      x in s        a & b   a | b   a - b
JavaScript  new Set()          s.add(x)      s.has(x)      a.intersection(b)  (navigateurs récents)
Java        new HashSet<>()    s.add(x)      s.contains(x) a.retainAll(b)
C#          new HashSet<int>() s.Add(x)      s.Contains(x) a.IntersectWith(b)
Kotlin      mutableSetOf()     s.add(x)      x in s        a intersect b
Go          map[int]bool{}     s[x] = true   s[x]
Rust        HashSet::new()     s.insert(x)   s.contains(&x)  a.intersection(&b)
C++         unordered_set<int> s.insert(x)   s.count(x)
Dart        <int>{}            s.add(x)      s.contains(x) a.intersection(b)`, { lang: 'text' }),
        I('Pile et file', '', R`Python      pile : l.append(x), l.pop()          file : deque, append, popleft
JavaScript  pile : l.push(x), l.pop()            file : l.push(x), l.shift()  (lent si elle est longue)
Java        Deque<Integer> d = new ArrayDeque<>()    push / pop   offer / poll
C#          Stack<int> : Push, Pop               Queue<int> : Enqueue, Dequeue
Kotlin      ArrayDeque<Int>()                    addLast / removeLast / removeFirst
Go          l = append(l, x) ; l = l[:len(l)-1]  file : l = l[1:]
Rust        Vec : push, pop                      VecDeque : push_back, pop_front
C++         stack<int> : push, top, pop          queue<int> : push, front, pop
Dart        l.add(x), l.removeLast()             Queue() : add, removeFirst`, { lang: 'text', note: 'En Java, évitez ´Stack´ : elle est ancienne et lente.' }),
        I('File de priorité (tas)', '', R`Python      heapq.heappush(t, x)   heapq.heappop(t)      tas-min
Java        new PriorityQueue<>()  add / poll            tas-min ; Comparator.reverseOrder() pour l'inverse
C#          new PriorityQueue<string,int>()   Enqueue(x, prio) / Dequeue()    tas-min
Kotlin      PriorityQueue<Int>()   add / poll            tas-min
Go          container/heap         Len, Less, Swap, Push, Pop à écrire
Rust        BinaryHeap::new()      push / pop            tas-MAX ; Reverse(x) pour l'inverse
C++         priority_queue<int>    push / top / pop      tas-MAX ; greater<int> pour l'inverse
JavaScript  aucun : bibliothèque, ou tableau trié si peu d'éléments
Dart        paquet collection : PriorityQueue`, { lang: 'text', note: 'Le piège : C++ et Rust sortent le plus **grand** d\'abord.' }),
        I('Structure triée', 'Ordre des clés, intervalle, « le suivant ».', R`Java        TreeMap : firstKey(), ceilingKey(k), floorKey(k), subMap(a, b)
C#          SortedDictionary, SortedSet : GetViewBetween(a, b)
C++         map, set : lower_bound(k), upper_bound(k)
Rust        BTreeMap, BTreeSet : range(a..b)
Kotlin      java.util.TreeMap, sortedMapOf()
Python      bisect sur une liste triée, ou le paquet sortedcontainers
Dart        SplayTreeMap (dart:collection)
JavaScript, Go   aucune : tableau trié et dichotomie`, { lang: 'text' }),
        I('Trier selon un critère', '', R`Python      l.sort(key=lambda p: (-p.note, p.nom))
JavaScript  l.sort((a, b) => b.note - a.note || a.nom.localeCompare(b.nom))
Java        l.sort(Comparator.comparing(P::note).reversed().thenComparing(P::nom))
C#          l.OrderByDescending(p => p.Note).ThenBy(p => p.Nom)
Kotlin      l.sortedWith(compareByDescending<P> { it.note }.thenBy { it.nom })
Go          sort.Slice(l, func(i, j int) bool { return l[i].Note > l[j].Note })
Rust        l.sort_by(|a, b| b.note.cmp(&a.note).then(a.nom.cmp(&b.nom)))
C++         sort(l.begin(), l.end(), [](auto& a, auto& b) { return a.note > b.note; })`, { lang: 'text', note: 'En JavaScript, ´l.sort()´ sans fonction trie comme du **texte** : ´[10, 9].sort()´ donne ´[10, 9]´.' }),
      ] },
      { titre: 'Modèles d\'algorithmes à copier', items: [
        I('Dichotomie', 'Première position où la valeur est ≥ x, dans une liste triée.', R`def premiere(l, x):
    g, d = 0, len(l)
    while g < d:
        m = (g + d) // 2
        if l[m] < x:
            g = m + 1
        else:
            d = m
    return g                 # vaut len(l) si tout est plus petit`),
        I('Dichotomie sur la réponse', '« La plus petite capacité qui suffit ».', R`def plus_petit(bas, haut, suffit):
    while bas < haut:
        m = (bas + haut) // 2
        if suffit(m):
            haut = m
        else:
            bas = m + 1
    return bas               # suffit() doit être : non, non, …, oui, oui`),
        I('Deux pointeurs', 'Paire de somme donnée, dans une liste triée.', R`def paire(l, cible):
    g, d = 0, len(l) - 1
    while g < d:
        s = l[g] + l[d]
        if s == cible:
            return g, d
        if s < cible:
            g += 1
        else:
            d -= 1`),
        I('Fenêtre glissante', 'La plus longue suite consécutive qui respecte une règle.', R`def plus_longue(l, budget):
    debut = somme = meilleur = 0
    for fin, x in enumerate(l):
        somme += x
        while somme > budget:        # la règle est cassée : on avance le début
            somme -= l[debut]
            debut += 1
        meilleur = max(meilleur, fin - debut + 1)
    return meilleur`),
        I('Sommes cumulées', 'Beaucoup de questions sur des intervalles.', R`from itertools import accumulate
c = [0, *accumulate(l)]
somme_a_b = c[b + 1] - c[a]          # de a à b compris`),
        I('Pile monotone', 'Prochain élément plus grand.', R`def prochain_plus_grand(l):
    r, pile = [-1] * len(l), []
    for i, x in enumerate(l):
        while pile and l[pile[-1]] < x:
            r[pile.pop()] = x
        pile.append(i)
    return r`),
        I('Parcours en largeur', 'Le moins d\'étapes possible.', R`from collections import deque
def etapes(voisins, depart, arrivee):
    dist, file = {depart: 0}, deque([depart])
    while file:
        x = file.popleft()
        if x == arrivee:
            return dist[x]
        for y in voisins[x]:
            if y not in dist:
                dist[y] = dist[x] + 1
                file.append(y)
    return -1`, { note: 'Marquez un sommet **en l\'ajoutant** à la file, pas en le sortant.' }),
        I('Parcours en profondeur, sans récursion', 'Explorer tout ce qui est relié.', R`def relies(voisins, depart):
    vus, pile = {depart}, [depart]
    while pile:
        x = pile.pop()
        for y in voisins[x]:
            if y not in vus:
                vus.add(y)
                pile.append(y)
    return vus`),
        I('Dijkstra', 'Trajet le moins cher, prix positifs.', R`import heapq
def dijkstra(voisins, depart):       # voisins[x] = [(y, prix), …]
    dist, tas = {depart: 0}, [(0, depart)]
    while tas:
        d, x = heapq.heappop(tas)
        if d > dist[x]:
            continue
        for y, prix in voisins[x]:
            if d + prix < dist.get(y, float("inf")):
                dist[y] = d + prix
                heapq.heappush(tas, (dist[y], y))
    return dist`),
        I('Tri topologique', 'Ordre des tâches, détection d\'un cycle.', R`from graphlib import TopologicalSorter, CycleError
try:
    ordre = list(TopologicalSorter({"app": {"base", "cache"}, "cache": {"base"}}).static_order())
except CycleError as e:
    print("cycle :", e.args[1])`),
        I('Retour sur trace', 'Toutes les combinaisons qui respectent des règles.', R`def combinaisons(choix, valide):
    solutions = []
    def essayer(i, prises):
        if i == len(choix):
            solutions.append(prises[:])
            return
        for option in choix[i]:
            prises.append(option)
            if valide(prises):
                essayer(i + 1, prises)
            prises.pop()             # on annule avant d'essayer autre chose
    essayer(0, [])
    return solutions`, { note: 'Pour des cas simples : ´itertools.permutations´, ´combinations´, ´product´.' }),
        I('Programmation dynamique : le sac à dos', 'Valeur maximale sans dépasser une capacité.', R`def sac(objets, capacite):           # objets = [(poids, valeur), …]
    m = [0] * (capacite + 1)
    for poids, valeur in objets:
        for c in range(capacite, poids - 1, -1):   # à l'envers : chaque objet une fois
            m[c] = max(m[c], m[c - poids] + valeur)
    return m[capacite]`, { note: 'À l\'endroit (´range(poids, capacite + 1)´), chaque objet peut être pris plusieurs fois.' }),
      ] },
      { titre: 'Les tris', items: [
        I('Comparer les tris', '', R`Tri          Moyen        Pire         Mémoire    Stable
insertion    n²           n²           1          oui     excellent si presque trié ou petit
sélection    n²           n²           1          non     peu d'échanges
fusion       n log n      n log n      n          oui     listes chaînées, fichiers énormes
rapide       n log n      n²           log n      non     très rapide en pratique
par tas      n log n      n log n      1          non     garantie sans mémoire
Timsort      n log n      n log n      n          oui     Python, Java (objets), JavaScript (V8)
comptage     n + k        n + k        k          oui     valeurs entières peu nombreuses (k)`, { lang: 'text', note: 'Stable : deux éléments égaux gardent leur ordre. On peut alors trier par nom, puis par note.' }),
        I('Trier un fichier plus grand que la mémoire', '', R`sort -S 2G --parallel=4 -T /grand/disque -k2,2n gros.txt > trie.txt`, { lang: 'bash', note: 'Tri fusion externe : des morceaux triés sont écrits sur disque, puis fusionnés.' }),
      ] },
      { titre: 'Mesurer et diagnostiquer', items: [
        I('Trouver la fonction lente', '', R`python -m cProfile -s cumtime programme.py | head -25`, { lang: 'bash', note: '´cumtime´ : temps passé dans la fonction et celles qu\'elle appelle. En Java : JFR ; Go : pprof ; Node : ´node --prof´ ; C et C++ : ´perf´.' }),
        I('Comparer deux écritures', '', R`python -m timeit -s "l = list(range(1000))" "999 in l"
python -m timeit -s "l = set(range(1000))" "999 in l"`, { lang: 'bash' }),
        I('Vérifier une complexité', 'Doublez n et regardez le rapport des durées : 2 → O(n), 4 → O(n²), 8 → O(n³).', R`import time
for n in (2000, 4000, 8000, 16000):
    donnees = list(range(n))
    t = time.perf_counter()
    ma_fonction(donnees)
    print(n, round(time.perf_counter() - t, 4))`),
        I('Mesurer la mémoire', '', R`import tracemalloc
tracemalloc.start()
ma_fonction(donnees)
actuelle, pic = tracemalloc.get_traced_memory()
print(pic // 1024, "Ko au maximum")`),
      ] },
      { titre: 'Erreurs et pannes fréquentes', items: [
        E('Temps limite dépassé', 'Le programme est juste, mais trop lent.', R`x in liste              →  set(liste) avant la boucle
liste.pop(0)            →  deque.popleft()
texte += morceau        →  "".join(morceaux)
sum(l[a:b]) répété      →  sommes cumulées
max(l) répété           →  tas, ou variable tenue à jour
f(n-1) + f(n-2)         →  @lru_cache`, { lang: 'text' }),
        E('RecursionError: maximum recursion depth exceeded', 'Récursion trop profonde (environ 1 000 étages en Python).', R`# 1. Le cas d'arrêt existe-t-il ? S'en rapproche-t-on à chaque appel ?
# 2. Remplacer la récursion par une pile explicite :
pile = [depart]
while pile:
    x = pile.pop()
    ...
# 3. En dernier recours :
import sys
sys.setrecursionlimit(10000)`, { note: 'Java : ´StackOverflowError´. JavaScript : ´Maximum call stack size exceeded´. C et C++ : ´Segmentation fault´.' }),
        E("TypeError: unhashable type: 'list'", 'Une liste ou un dictionnaire sert de clé.', R`d[tuple(l)] = v                       # une liste
d[frozenset(s)] = v                   # un ensemble
d[tuple(sorted(dico.items()))] = v    # un dictionnaire`),
        E('RuntimeError: dictionary changed size during iteration', 'On ajoute ou retire pendant le parcours.', R`for cle in list(d):          # parcourir une copie des clés
    if d[cle] == 0:
        del d[cle]
d = {k: v for k, v in d.items() if v}     # ou reconstruire`, { note: 'Java : ´ConcurrentModificationException´ ; utilisez ´removeIf´. C++ : itérateur invalidé, reprenez la valeur renvoyée par ´erase´.' }),
        E("TypeError: '<' not supported between instances of 'dict' and 'dict'", 'Deux priorités égales dans un tas : Python compare la suite du tuple.', R`from itertools import count
numero = count()
heapq.heappush(tas, (priorite, next(numero), objet))`),
        E('MemoryError', 'Trop de données en mémoire.', R`with open("gros.csv") as f:       # ligne par ligne, sans tout charger
    total = sum(float(l.split(",")[2]) for l in f)
import array
a = array.array("i", range(10**6))   # 4 octets par entier au lieu de 36`, { note: 'Java : ´OutOfMemoryError: Java heap space´, réglage ´-Xmx2g´. Cherchez d\'abord une collection qui grossit sans fin.' }),
        E('IndexError: list index out of range', 'Une borne dépasse d\'une case.', R`range(len(l))          # 0 à len(l) - 1
range(len(l) - 1)      # quand on lit l[i + 1]
if l: l[-1]            # la liste peut être vide`, { note: 'Testez toujours : liste vide, un élément, deux éléments.' }),
        I('Objet introuvable dans un HashMap ou un HashSet', 'En Java, C# ou Python, avec vos propres classes.', R`// Java : un record fournit equals et hashCode
record Point(int x, int y) {}
# Python : une dataclass figée peut servir de clé
@dataclass(frozen=True)
class Point:
    x: int
    y: int`, { lang: 'text', note: 'Sans cela, deux objets au contenu identique sont considérés comme différents. Ne modifiez jamais un objet qui sert de clé.' }),
      ] },
    ],
  });
})();
