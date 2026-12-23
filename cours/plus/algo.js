/* Cours — structures de données en profondeur, complexité en pratique. */
(function () {
  const R = String.raw;

  RD.lessons('ds-avance', [
    { t: 'Tableaux et listes chaînées, sous le capot', md: R`
### Un tableau : des cases voisines
Les cases se suivent en mémoire. Pour lire la case 5, l'ordinateur calcule son adresse : ´début + 5 × taille d'une case´. C'est pour cela que ´t[5]´ coûte autant que ´t[5000000]´.

Mais un tableau a une **taille fixe**. Comment ´list.append´ fait-il ? Il réserve plus de place que nécessaire, et quand tout est plein, il déménage :
´´´python
import sys
tailles, avant = [], 0
l = []
for i in range(40):
    l.append(i)
    if sys.getsizeof(l) != avant:
        avant = sys.getsizeof(l)
        tailles.append(i + 1)      # un déménagement a eu lieu à ce moment
print(tailles)
´´´
Les déménagements s'espacent de plus en plus. Sur n ajouts, on recopie moins de 2n éléments au total : chaque ajout coûte O(1) **amorti**.

### Une liste chaînée : des maillons éparpillés
Chaque maillon contient une valeur et l'adresse du suivant.
´´´python
class Maillon:
    def __init__(self, valeur, suivant=None):
        self.valeur = valeur
        self.suivant = suivant

tete = Maillon("a", Maillon("b", Maillon("c")))
tete = Maillon("z", tete)            # ajout en tête : un seul lien à créer

m = tete
while m:                              # parcours : on suit les liens
    print(m.valeur, end=" ")
    m = m.suivant
print()
´´´

| Opération | Tableau dynamique | Liste chaînée |
|---|---|---|
| lire la position i | O(1) | O(n) |
| ajouter à la fin | O(1) amorti | O(1) avec un lien vers la fin |
| ajouter en tête | O(n) | **O(1)** |
| retirer un élément que l'on **tient déjà** | O(n) | **O(1)** si elle est double |
| parcourir | très rapide | lent en pratique |

### Pourquoi le tableau gagne presque toujours
Le processeur lit la mémoire par blocs de 64 octets et devine la suite. Avec des cases voisines, le bloc suivant est déjà là. Avec des maillons éparpillés, il attend à chaque pas : jusqu'à cent fois plus long qu'un calcul.

>! Une liste chaînée n'est utile que si l'on **garde l'adresse** du maillon à retirer. « Chercher puis retirer » coûte O(n) dans les deux cas.

### Les trois astuces à connaître
1. **Deux curseurs à des vitesses différentes** : trouver le milieu, détecter une boucle.
2. **Deux curseurs décalés de k** : trouver le k-ième en partant de la fin.
3. **Un faux maillon devant la tête** : plus de cas particulier quand on retire le premier.

>+ Par défaut, un tableau dynamique. Une liste chaînée seulement pour retirer ou déplacer des éléments dont on tient déjà le maillon.
` },
    { t: 'La table de hachage, pièce par pièce', md: R`
### L'idée
Transformer une clé en numéro de case, pour y aller **directement**.
´´´python
class Table:
    def __init__(self):
        self.cases = [[] for _ in range(4)]      # chaque case est une petite liste
        self.n = 0

    def _case(self, cle):
        return self.cases[hash(cle) % len(self.cases)]

    def __setitem__(self, cle, valeur):
        case = self._case(cle)
        for paire in case:
            if paire[0] == cle:                  # déjà là : on remplace
                paire[1] = valeur
                return
        case.append([cle, valeur])
        self.n += 1
        if self.n > 0.75 * len(self.cases):      # trop pleine : on double
            anciennes = [p for c in self.cases for p in c]
            self.cases = [[] for _ in range(2 * len(self.cases))]
            for c, v in anciennes:
                self._case(c).append([c, v])

    def __getitem__(self, cle):
        for c, v in self._case(cle):
            if c == cle:
                return v
        raise KeyError(cle)

t = Table()
for i in range(100):
    t[i] = i * i
print(t[9], len(t.cases), max(len(c) for c in t.cases))
´´´
Après 100 ajouts, la case la plus chargée contient très peu de clés : on trouve presque tout de suite.

### Quand deux clés tombent au même endroit
| Méthode | Principe | Utilisée par |
|---|---|---|
| **chaînage** | une petite liste par case | Java, C++, Go (par paquets) |
| **adressage ouvert** | essayer la case suivante | Python, Rust, C# en partie |

### Les deux règles d'or
1. Deux clés **égales** doivent avoir la **même** empreinte. En Java, redéfinir ´equals´ oblige à redéfinir ´hashCode´.
2. Une clé ne doit **jamais changer** après son ajout : elle resterait dans l'ancienne case, introuvable. D'où ´TypeError: unhashable type: 'list'´ en Python.

>! Ne comptez pas sur l'ordre. Python et JavaScript gardent l'ordre d'insertion ; Java, Go et Rust, non. Go mélange même exprès.

### Ses cousins
- **Ensemble** (´set´) : une table sans valeurs.
- **Filtre de Bloom** : quelques bits par clé. « Absent » est certain, « présent » est probable. Il évite des lectures de disque inutiles.
- **Hachage cohérent** : clés et serveurs sur un même cercle. Ajouter un serveur ne déplace qu'une petite partie des clés.

>+ O(1) en moyenne, grâce à une bonne empreinte et à une table jamais trop pleine. Clés immuables, pas d'ordre garanti.
` },
    { t: 'Tas et files de priorité', md: R`
### Le besoin
Les urgences d'un hôpital : on traite le plus **grave**, pas le premier arrivé. Trier la file à chaque arrivée coûte O(n log n). Un tas fait mieux.

### Un arbre rangé dans un tableau
Dans un tas-min, chaque parent est plus petit que ses enfants. Pas besoin de liens : la position suffit.
- parent de ´i´ : ´(i - 1) // 2´
- enfants de ´i´ : ´2i + 1´ et ´2i + 2´

´´´python
import heapq

tas = []
for patient in [(3, "entorse"), (1, "malaise"), (2, "fracture")]:
    heapq.heappush(tas, patient)       # remonte à sa place : O(log n)
print(tas[0])                          # le plus urgent, sans le retirer : O(1)
while tas:
    print(heapq.heappop(tas))          # le retire et réorganise : O(log n)
´´´

| Opération | Coût |
|---|---|
| lire le plus petit | O(1) |
| ajouter, retirer le plus petit | O(log n) |
| transformer une liste en tas (´heapify´) | **O(n)** |
| chercher une valeur quelconque | O(n) : un tas n'est pas fait pour cela |

### Trois usages à reconnaître
**1. Les k plus grands d'un flux immense.** Un tas-**min** de k éléments : son sommet est le moins bon des gardés.
´´´python
import heapq
def meilleurs(flux, k):
    tas = []
    for x in flux:
        if len(tas) < k:
            heapq.heappush(tas, x)
        elif x > tas[0]:
            heapq.heapreplace(tas, x)
    return sorted(tas, reverse=True)
print(meilleurs((i * 7919 % 1000003 for i in range(200000)), 3))
´´´
**2. La médiane en direct.** Deux tas : la petite moitié (tas-max) et la grande (tas-min).
**3. Le plus court chemin.** Dijkstra sort toujours la ville la plus proche.

>! Python ne propose qu'un tas-**min**. Pour un tas-max, ajoutez ´-x´. Et si deux priorités sont égales, Python compare l'élément suivant du tuple : ajoutez un numéro d'arrivée pour éviter l'erreur ´'<' not supported´.

En Java : ´PriorityQueue´. En C++ : ´priority_queue´ (tas-**max** par défaut). En C# : ´PriorityQueue<T, P>´. En Go : ´container/heap´. JavaScript n'en a pas.

>+ « Toujours le plus petit suivant » : un tas. Un tri complet n'est utile que si l'on a besoin de **tout** l'ordre.
` },
    { t: 'Des arbres qui restent équilibrés', md: R`
### Le problème
Un arbre de recherche simple devient une longue branche si les valeurs arrivent triées. La recherche passe de O(log n) à O(n).

### La rotation
Trois liens changent, et la hauteur baisse d'un étage.
´´´text
    3                2
   /                / \
  2       →        1   3
 /
1
´´´

| Arbre | Règle | Où le trouver |
|---|---|---|
| **AVL** | les deux côtés diffèrent d'un étage au plus | bases en mémoire, beaucoup de lectures |
| **rouge-noir** | règles de couleurs, équilibre plus souple | ´TreeMap´ (Java), ´std::map´ (C++), noyau Linux |
| **arbre B** | des centaines de clés par nœud | index PostgreSQL, MySQL, SQLite, systèmes de fichiers |
| **skip list** | étages de raccourcis tirés au hasard | ensembles triés de Redis |

### Pourquoi l'arbre B pour les disques ?
Lire un bloc sur un disque est très lent, mais ce bloc contient 8 Ko. Autant y mettre des centaines de clés : 3 ou 4 étages suffisent pour des millions de lignes.

### Quand un dictionnaire ne suffit pas
Un dictionnaire répond à « quelle est la valeur de cette clé ? ». Il ne sait pas répondre à :
- quelle est la **première** réservation après 14 h ?
- quels clients ont entre 20 et 30 ans ?
- quelle est la plus petite clé ?

Il faut alors une structure **ordonnée** : ´TreeMap´, ´std::map´, ´SortedDictionary´, ou une liste triée avec ´bisect´ :
´´´python
from bisect import bisect_left, bisect_right
heures = [9, 11, 14, 16, 18]
i = bisect_right(heures, 14)
print("après 14 h :", heures[i])
print("entre 10 et 16 h :", heures[bisect_left(heures, 10):bisect_right(heures, 16)])
´´´

### Le trie : l'arbre des mots
Une lettre par étage. Les mots partagent leurs débuts, et chercher coûte la **longueur du mot**, pas le nombre de mots.
´´´python
trie = {}
for mot in ["chat", "char", "chien"]:
    ici = trie
    for lettre in mot:
        ici = ici.setdefault(lettre, {})
    ici["fin"] = True

def commence_par(debut):
    ici = trie
    for lettre in debut:
        if lettre not in ici:
            return []
        ici = ici[lettre]
    def mots(n, p):
        for k in n:
            if k == "fin":
                yield p
            else:
                yield from mots(n[k], p + k)
    return list(mots(ici, debut))
print(commence_par("cha"))
´´´

>+ Clé exacte : table de hachage. Ordre, intervalle, « le suivant » : arbre équilibré. Débuts de mots : trie. Disque : arbre B.
` },
    { t: 'Répondre à des milliers de questions sur un intervalle', md: R`
### Quatre outils, du plus simple au plus puissant
| Les valeurs… | Je demande… | Outil | Question | Modification |
|---|---|---|---|---|
| ne changent pas | une somme | sommes cumulées | O(1) | impossible |
| reçoivent des ajouts en bloc, **puis** sont lues | l'état final | tableau de différences | — | O(1) |
| changent | une somme | arbre de Fenwick | O(log n) | O(log n) |
| changent | somme, minimum, maximum… | arbre de segments | O(log n) | O(log n) |

### Les sommes cumulées
´´´python
from itertools import accumulate
ventes = [3, 1, 4, 1, 5, 9, 2]
c = [0, *accumulate(ventes)]
def somme(a, b):                 # de la case a à la case b comprises
    return c[b + 1] - c[a]
print(somme(2, 5), somme(0, 6))
´´´

### L'arbre de segments
Chaque nœud résume un intervalle, chaque parent réunit ses deux enfants. Une modification ne touche que les ancêtres : log₂(n) nœuds.
´´´python
class Segments:
    def __init__(self, valeurs, f):
        self.n, self.f = len(valeurs), f
        self.a = [None] * self.n + list(valeurs)
        for i in range(self.n - 1, 0, -1):
            self.a[i] = f(self.a[2 * i], self.a[2 * i + 1])

    def met(self, i, v):
        i += self.n
        self.a[i] = v
        while i > 1:
            i //= 2
            self.a[i] = self.f(self.a[2 * i], self.a[2 * i + 1])

    def demande(self, a, b):     # de a à b compris
        a, b, r = a + self.n, b + self.n + 1, []
        while a < b:
            if a & 1:
                r.append(self.a[a]); a += 1
            if b & 1:
                b -= 1; r.append(self.a[b])
            a //= 2; b //= 2
        m = r[0]
        for x in r[1:]:
            m = self.f(m, x)
        return m

s = Segments([5, 2, 8, 1, 9], min)
print(s.demande(0, 2), s.demande(2, 4))
s.met(3, 7)
print(s.demande(2, 4))
´´´
Remplacez ´min´ par ´max´ : rien d'autre ne change.

### L'union-find
Une question proche : « ces deux éléments sont-ils dans le même groupe ? ». Chaque groupe a un **chef** ; réunir deux groupes, c'est donner un chef à l'autre. En raccourcissant les chemins à chaque recherche, le coût devient presque constant. On l'utilise pour les réseaux connectés, les images, l'arbre couvrant minimal.

>+ Rien ne change : sommes cumulées. Des sommes qui changent : Fenwick. Tout le reste : arbre de segments.
` },
    { t: 'Choisir le bon algorithme de graphe', md: R`
### Voir le graphe
Un énoncé dit rarement « graphe ». Cherchez **des choses** (sommets) et **des liens** (arêtes) : villes et routes, pages et hyperliens, tâches et dépendances, mots qui diffèrent d'une lettre, cases voisines d'une grille.

| Question | Algorithme | Coût |
|---|---|---|
| peut-on aller de A à B ? | parcours en largeur ou en profondeur | O(n + m) |
| le moins d'étapes possible | parcours en **largeur** | O(n + m) |
| le trajet le moins cher (prix ≥ 0) | **Dijkstra**, avec un tas | O(m log n) |
| des prix négatifs | Bellman-Ford | O(n × m) |
| toutes les distances, petit graphe | Floyd-Warshall | O(n³) |
| relier tout le monde au moindre coût | Kruskal ou Prim | O(m log m) |
| dans quel ordre faire les tâches | tri topologique | O(n + m) |
| former deux camps sans conflit | graphe biparti | O(n + m) |

### Dijkstra, en quinze lignes
´´´python
import heapq

def dijkstra(voisins, depart):
    dist = {depart: 0}
    tas = [(0, depart)]
    while tas:
        d, x = heapq.heappop(tas)
        if d > dist[x]:
            continue                       # une meilleure route a été trouvée entre-temps
        for y, prix in voisins.get(x, []):
            nd = d + prix
            if nd < dist.get(y, float("inf")):
                dist[y] = nd
                heapq.heappush(tas, (nd, y))
    return dist

routes = {"Lyon": [("Paris", 465), ("Nice", 470)], "Paris": [("Lille", 225)], "Nice": [("Lille", 1200)]}
print(dijkstra(routes, "Lyon"))
´´´
L'idée : la ville la plus proche non encore traitée a **déjà** sa distance définitive, puisque tout détour serait plus long. Un prix négatif casse ce raisonnement.

### Les quatre erreurs classiques
1. Marquer un sommet « vu » en le **sortant** de la file, au lieu de le faire en l'**ajoutant** : il y entre plusieurs fois.
2. Oublier les morceaux **séparés** : il faut relancer depuis chaque sommet non vu.
3. Utiliser un parcours en largeur alors que les routes ont des prix.
4. Une récursion trop profonde sur un grand graphe : utilisez une pile explicite.

>+ Nommez les sommets, les arêtes et leur prix. Le tableau ci-dessus donne ensuite l'algorithme.
` },
  ]);

  RD.lessons('complexite-code', [
    { t: 'Compter sans se tromper', md: R`
### Les quatre sommes à reconnaître
| Travail à chaque tour | Total | Exemple |
|---|---|---|
| toujours n | n × n = **O(n²)** | comparer chacun à tous |
| 0, 1, 2, …, n − 1 | n(n − 1)/2 = **O(n²)** | comparer chaque paire une fois |
| 1, 2, 4, …, n | 2n = **O(n)** | un tableau qui double |
| n, n/2, n/3, …, 1 | n ln(n) = **O(n log n)** | crible d'Ératosthène |

La troisième surprend : une boucle dans une boucle, et pourtant O(n). **Additionnez** le travail réel, au lieu de multiplier par réflexe.

### D'où vient le logarithme ?
Combien de fois peut-on couper 1 000 000 en deux avant d'arriver à 1 ? Vingt fois. Le logarithme apparaît dès qu'une quantité est **divisée** à chaque étape : dichotomie, arbre équilibré, tournoi.

### Deux indices ne font pas toujours un carré
´´´python
def plus_long(l, budget):
    debut = somme = meilleur = tours = 0
    for fin, x in enumerate(l):
        somme += x
        while somme > budget:
            somme -= l[debut]
            debut += 1
            tours += 1
        meilleur = max(meilleur, fin - debut + 1)
    return meilleur, tours
print(plus_long([3, 1, 2, 5, 1, 1, 4] * 1000, 8))
´´´
Sur 7 000 valeurs, le ´while´ fait moins de 7 000 tours **au total**, car ´debut´ ne recule jamais. C'est O(n).

### La méthode
1. Que vaut **n** ? Y a-t-il deux tailles (n et m) ?
2. Combien de fois chaque boucle tourne-t-elle **au total** ?
3. Quelles lignes cachent une boucle (´in´ sur une liste, ´sort´, une tranche, ´+=´ sur un texte) ?
4. Garder le plus grand terme.
5. Vérifier en **mesurant** avec n, puis 2n.

>+ Additionner le travail réel, se méfier des lignes qui cachent une boucle, vérifier par une mesure.
` },
    { t: 'La récursion et le théorème maître', md: R`
### Dessiner l'arbre des appels
Coût total = somme du travail de **tous** les nœuds.
- **Tri fusion** : à chaque étage, n éléments à fusionner ; log₂(n) étages. Total : O(n log n).
- **Fibonacci naïf** : un seul calcul par nœud, mais environ 1,6ⁿ nœuds. Total : exponentiel.

### Le théorème maître
Un algorithme lance ´a´ appels sur des données ´b´ fois plus petites, plus un travail en nᵈ. On compare ´a´ à ´bᵈ´ :

| Cas | Où est le travail ? | Coût |
|---|---|---|
| a < bᵈ | à la racine | O(nᵈ) |
| a = bᵈ | réparti sur les étages | O(nᵈ log n) |
| a > bᵈ | dans les feuilles | O(n^(log_b a)) |

| Algorithme | a | b | d | Coût |
|---|---|---|---|---|
| dichotomie | 1 | 2 | 0 | O(log n) |
| tri fusion | 2 | 2 | 1 | O(n log n) |
| parcours d'un arbre équilibré | 2 | 2 | 0 | O(n) |
| Karatsuba (grands nombres) | 3 | 2 | 1 | O(n^1,58) |

### Le cas des « n − 1 »
Quand la taille baisse d'**une** unité, le théorème ne s'applique pas :
- un appel sur n − 1, travail O(1) : O(n) ;
- un appel sur n − 1, travail O(n) : O(n²), comme le tri rapide avec un mauvais pivot ;
- **deux** appels sur n − 1 : O(2ⁿ), comme les tours de Hanoï.

### Garder les résultats
´´´python
from functools import lru_cache
import time

def naif(n):
    return n if n < 2 else naif(n - 1) + naif(n - 2)

@lru_cache(maxsize=None)
def memo(n):
    return n if n < 2 else memo(n - 1) + memo(n - 2)

t = time.perf_counter(); naif(24); a = time.perf_counter() - t
t = time.perf_counter(); memo(24); b = time.perf_counter() - t
print("avec mémoire, plus rapide :", b < a)
print(memo(200))
´´´
Avec mémoire, le coût devient : nombre d'arguments **différents** × travail par appel.

>! Une récursion occupe aussi de la **mémoire** : un appel en attente par étage. Python s'arrête vers 1 000 étages.

>+ Travail par étage × nombre d'étages. Un appel de plus par nœud peut transformer un algorithme instantané en calcul impossible.
` },
    { t: 'Accélérer un programme lent', md: R`
### 1. Mesurer avant de toucher
´´´bash
python -m cProfile -s cumtime programme.py | head -20
node --prof app.js
´´´
La première ligne est presque toujours la coupable. Sans mesure, on optimise le mauvais endroit.

### 2. Chercher parmi ces neuf remèdes
| Symptôme | Remède | Gain habituel |
|---|---|---|
| ´x in liste´ dans une boucle | ´set´ ou ´dict´ | n² → n |
| toutes les paires | mémoriser ce qui manque | n² → n |
| somme d'une tranche, encore et encore | sommes cumulées | n·q → n + q |
| tranche de taille fixe ou variable | fenêtre glissante | n·k → n |
| beaucoup de recherches | trier une fois, puis dichotomie | n·q → (n + q) log n |
| mêmes calculs refaits | mémoire (´lru_cache´) | 2ⁿ → n |
| « le plus petit suivant » | tas | n² → n log n |
| « prochain plus grand » | pile monotone | n² → n |
| tester chaque diviseur | s'arrêter à √n, ou crible | n → √n |

### Un exemple complet
Trouver les clients présents dans deux fichiers de 20 000 lignes :
´´´python
import time
a = list(range(0, 40000, 2))
b = list(range(0, 40000, 3))

def chrono(f):
    t = time.perf_counter()
    r = len(f())
    return r, time.perf_counter() - t

petits = a[:2000]
lent = chrono(lambda: [x for x in petits if x in b])
rapide = chrono(lambda: (lambda s: [x for x in petits if x in s])(set(b)))
print("même résultat :", lent[0] == rapide[0], "- plus rapide :", rapide[1] < lent[1])
´´´
**Un seul mot** a changé.

### 3. Penser à ce qui n'est pas du calcul
| Opération | Durée approximative |
|---|---|
| une addition | 0,3 ns |
| lire la mémoire vive | 100 ns |
| lire sur un SSD | 100 000 ns |
| requête dans le même centre de données | 500 000 ns |
| requête à l'autre bout du monde | 150 000 000 ns |

Cent requêtes SQL dans une boucle coûtent plus cher que des millions d'additions. Regroupez-les.

### 4. S'arrêter
Un programme qui répond en 20 ms n'a pas besoin d'aller plus vite. Un code clair vaut mieux qu'un code illisible 3 % plus rapide.

>+ Mesurer, changer la **structure de données** ou l'algorithme, mesurer à nouveau. Le changement de langage vient en dernier.
` },
    { t: 'Lire les contraintes, estimer le temps', md: R`
### La taille annonce la solution
Comptez environ 10⁸ opérations simples par seconde dans un langage compilé, **10⁷** en Python.

| n maximal | Complexité acceptable | Techniques probables |
|---|---|---|
| 10 | O(n!) | essayer tous les ordres |
| 20 | O(2ⁿ) | tous les sous-ensembles, masques de bits |
| 500 | O(n³) | trois boucles, Floyd-Warshall |
| 5 000 | O(n²) | deux boucles, programmation dynamique |
| 10⁵ à 10⁶ | O(n log n) | tri, tas, dichotomie, arbre de segments |
| 10⁷ | O(n) | un seul passage, deux pointeurs |
| 10¹² et plus | O(√n), O(log n) ou O(1) | formule, dichotomie, puissance rapide |

### Estimer la mémoire
| Donnée | Place |
|---|---|
| un entier C, Java, Go | 4 ou 8 octets |
| un entier dans une liste Python | environ 36 octets |
| 10 millions d'entiers en C | 40 Mo |
| les mêmes en Python | environ 360 Mo |

Trop gros ? Lisez **en flux** (ligne par ligne), utilisez ´numpy´ ou ´array´, ou laissez une base de données faire le travail.

### Exemple de raisonnement
« 200 000 commandes ; pour chacune, le nombre de commandes plus chères passées avant. »
1. Tout comparer : 200 000² / 2 = 2 × 10¹⁰. En Python : une demi-heure. **Trop lent.**
2. Il faut donc O(n log n).
3. « Plus grand et avant » : c'est un comptage d'**inversions**, avec un tri fusion ou un arbre de Fenwick.

### En entretien
1. **Reformuler** et demander la taille des données.
2. Donner d'abord la solution **simple**, avec son coût.
3. Dire ce qui la ralentit.
4. Proposer mieux, annoncer temps **et** mémoire.
5. Tester sur un cas vide, un cas à un élément, des doublons.

>! Personne n'attend la solution parfaite en silence. Une solution simple, juste et bien expliquée vaut mieux qu'une solution brillante inachevée.

>+ La taille des données élimine la plupart des algorithmes avant même d'écrire une ligne.
` },
  ]);
})();
