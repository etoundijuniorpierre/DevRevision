/* Leçons Fondamentaux : structures de données (ds) et complexité (complexite). */
(function () {
  const R = String.raw;

  RD.lessons('ds', [
    { t: 'Pourquoi des structures de données ?', md: R`
### Ranger pour retrouver
Une **structure de données** est une façon d'organiser des données en mémoire pour rendre certaines opérations rapides. Aucune n'est la meilleure en tout : chacune fait un **compromis**.

>? Pensez à une bibliothèque. Des livres en pile par terre : ajouter est instantané, trouver un titre prend des heures. Des livres classés par ordre alphabétique : trouver est rapide, mais ranger un nouveau livre oblige à décaler les autres. Un fichier informatisé par titre : trouver et ajouter sont rapides, mais il faut maintenir l'index. C'est exactement le choix entre liste, tableau trié et table de hachage.

### La mémoire en deux mots
La mémoire est une immense suite de cases numérotées (adresses). Deux façons de ranger une collection :
- **contiguë** (tableau) : les éléments sont côte à côte. L'adresse de l'élément i se calcule directement (début + i × taille) : accès en **O(1)**. Insérer au milieu oblige à décaler la suite : **O(n)**.
- **chaînée** (liste chaînée) : chaque élément (nœud) contient la valeur et l'**adresse du suivant**. Insérer après un nœud connu ne change que deux liens : O(1). Mais pour atteindre le i-ème élément, il faut suivre i liens : O(n).

´´´python
class Noeud:
    def __init__(self, valeur, suivant=None):
        self.valeur = valeur
        self.suivant = suivant

tete = Noeud(1, Noeud(2, Noeud(3)))      # 1 -> 2 -> 3
n = tete
while n:                                  # parcours
    print(n.valeur)
    n = n.suivant
´´´

### Tableaux dynamiques
Les ´list´ Python, ´ArrayList´ Java, tableaux JavaScript et ´List´ Dart sont des **tableaux dynamiques** : un tableau contigu avec de la place en réserve. Quand il est plein, on alloue un tableau deux fois plus grand et on recopie. Cette recopie est rare : l'ajout en fin coûte **O(1) amorti** (en moyenne sur beaucoup d'ajouts).

### Les opérations à comparer
Pour choisir une structure, demandez-vous quelles opérations votre programme fait **le plus souvent** : accès par position ? recherche d'une valeur ? insertion / suppression ? au début, au milieu, à la fin ? obtenir le minimum ? parcourir dans l'ordre ?

| Structure | Accès i-ème | Recherche | Insertion | Suppression | Remarque |
|---|---|---|---|---|---|
| Tableau dynamique | O(1) | O(n) | O(1) fin, O(n) ailleurs | O(n) | le plus utilisé |
| Tableau trié | O(1) | O(log n) | O(n) | O(n) | recherche dichotomique |
| Liste chaînée | O(n) | O(n) | O(1) si position connue | O(1) si position connue | rarement le bon choix en pratique |
| Table de hachage | — | O(1) moyen | O(1) moyen | O(1) moyen | pas d'ordre |
| Arbre équilibré | — | O(log n) | O(log n) | O(log n) | garde l'ordre trié |
| Tas | — | O(n) | O(log n) | O(log n) le min | minimum en O(1) |

>+ Une structure = un compromis entre opérations. Contigu (tableau) : accès direct, insertion au milieu coûteuse. Chaîné : insertion locale facile, accès séquentiel. Choisissez selon les opérations les plus fréquentes.
` },

    { t: 'Piles et files', md: R`
### La pile (LIFO : dernier entré, premier sorti)
Comme une pile d'assiettes : on pose et on reprend **au sommet**.
| Opération | Rôle | Coût |
|---|---|---|
| ´push(x)´ | empiler | O(1) |
| ´pop()´ | dépiler (retirer le sommet) | O(1) |
| ´peek()´ | regarder le sommet | O(1) |

Usages : **annuler** (Ctrl+Z), historique « précédent » du navigateur, **pile d'appels** des fonctions, vérification de parenthèses, évaluation d'expressions, parcours en profondeur.
´´´python
def parentheses_ok(s):
    paires = {")": "(", "]": "[", "}": "{"}
    pile = []
    for c in s:
        if c in "([{":
            pile.append(c)
        elif c in paires:
            if not pile or pile.pop() != paires[c]:
                return False
    return not pile          # tout doit être refermé
´´´

### La file (FIFO : premier entré, premier sorti)
Comme une file d'attente : on entre **à la fin**, on sort **au début**.
| Opération | Rôle | Coût |
|---|---|---|
| ´enqueue(x)´ | entrer | O(1) |
| ´dequeue()´ | sortir | O(1) |

Usages : traitement dans l'ordre d'arrivée (impressions, requêtes, messages), **parcours en largeur** (BFS), tampons.

>! Une liste Python utilisée comme file (´liste.pop(0)´) ou un tableau JS (´shift()´) coûte O(n) par retrait : tous les éléments sont décalés. Utilisez ´collections.deque´ (Python), ´ArrayDeque´ (Java), ´Queue´ (Dart), ou un indice de lecture qui avance (JS).

### Variantes
- **Deque** (double-ended queue) : ajout et retrait aux deux bouts en O(1).
- **File de priorité** : on sort toujours l'élément le plus prioritaire (implémentée par un **tas**, voir la leçon sur les arbres).
- **File circulaire** : tableau de taille fixe où les indices « reviennent au début » (tampons audio, réseau).

>+ Pile = LIFO (annuler, appels, parenthèses, DFS). File = FIFO (ordre d'arrivée, BFS). Jamais ´pop(0)´ / ´shift()´ en boucle : deque.
` },

    { t: 'Tables de hachage', md: R`
### Le principe
Une **table de hachage** associe des clés à des valeurs avec une recherche en **O(1) en moyenne**. C'est la structure derrière ´dict´ (Python), ´HashMap´ (Java), ´Map´ et les objets (JavaScript), ´Map´ (Dart), et les index « hash » des bases de données.

1. Une **fonction de hachage** transforme la clé en un nombre (´hash("pomme") = 8472930...´).
2. Ce nombre, modulo la taille du tableau interne, donne l'**indice de la case** (le « seau »).
3. On range ou cherche la paire (clé, valeur) directement dans cette case.

>? C'est comme un vestiaire : votre ticket (la clé) donne directement le numéro du crochet. Pas besoin de parcourir tous les manteaux.

### Les collisions
Deux clés différentes peuvent tomber dans la même case. Solutions :
- **chaînage** : chaque case contient une petite liste de paires ;
- **adressage ouvert** : on essaie la case suivante (Python fait ainsi).

Si la fonction de hachage répartit mal, ou si la table est trop pleine, les collisions s'accumulent et les opérations tendent vers O(n). C'est pourquoi la table **s'agrandit** (et redistribue tout) quand elle dépasse un taux de remplissage (≈ 2/3 ou 3/4) : O(1) **amorti**.

### Les règles à respecter
- Les clés doivent être **immuables** (ou au moins ne pas changer pendant qu'elles sont dans la table) : si la clé change, son hash change, et on ne la retrouve plus. D'où l'interdiction des listes comme clés en Python.
- Deux objets **égaux** doivent avoir le **même hash**. C'est le contrat ´equals´ / ´hashCode´ en Java, ´__eq__´ / ´__hash__´ en Python, ´==´ / ´hashCode´ en Dart.
- L'ordre de parcours n'est pas un ordre trié (Python et JavaScript gardent l'ordre d'**insertion**, Java ´HashMap´ aucun ordre garanti).

### Les usages typiques
| Problème | Avec un hachage |
|---|---|
| « Ai-je déjà vu x ? » | ´set´ : O(n) au total au lieu de O(n²) |
| Compter des occurrences | ´dict´ de compteurs |
| Regrouper par catégorie | ´dict´ de listes |
| Retrouver un objet par identifiant | ´dict´ id → objet |
| Mémoriser des résultats (mémoïsation, cache) | ´dict´ entrée → résultat |
| Deux éléments dont la somme vaut une cible | ´dict´ des compléments |

>+ Hachage de la clé → case → O(1) en moyenne. Collisions gérées par chaînage ou sondage ; la table s'agrandit. Clés immuables ; égaux ⇒ même hash. Le réflexe pour « existe ? », « combien ? », « regrouper ».
` },

    { t: 'Arbres, arbres binaires de recherche et tas', md: R`
### Le vocabulaire
Un **arbre** est une structure hiérarchique : une **racine**, des **nœuds** qui ont des **enfants**, des **feuilles** (sans enfants). La **hauteur** est la longueur du plus long chemin de la racine à une feuille. Exemples : système de fichiers, DOM d'une page, organigramme, arbre de décision, catégories imbriquées.

Un **arbre binaire** : chaque nœud a au plus deux enfants (gauche et droit).
´´´python
class Noeud:
    def __init__(self, v, gauche=None, droit=None):
        self.v, self.gauche, self.droit = v, gauche, droit

def hauteur(n):
    return 0 if n is None else 1 + max(hauteur(n.gauche), hauteur(n.droit))
´´´
Les arbres se traitent naturellement par **récursion** : « la réponse pour un arbre = combinaison des réponses pour ses sous-arbres ».

### Les parcours
| Parcours | Ordre | Usage |
|---|---|---|
| préfixe | nœud, gauche, droit | copier un arbre, sérialiser |
| **infixe** | gauche, nœud, droit | dans un ABR : valeurs **triées** |
| postfixe | gauche, droit, nœud | supprimer, calculer des tailles |
| en largeur (par niveaux) | niveau 0, puis 1, puis 2… (avec une file) | plus court chemin, affichage par niveaux |

### L'arbre binaire de recherche (ABR)
Règle : pour chaque nœud, **tout** le sous-arbre gauche est plus petit, **tout** le sous-arbre droit est plus grand. Chercher une valeur = descendre à gauche ou à droite comme dans une dichotomie : O(hauteur).
´´´python
def contient(n, x):
    while n:
        if x == n.v: return True
        n = n.gauche if x < n.v else n.droit
    return False
´´´
>! Si on insère des valeurs déjà triées (1, 2, 3, 4…), l'ABR devient une ligne (hauteur n) et tout passe en O(n). Les **arbres équilibrés** (AVL, rouge-noir) se rééquilibrent automatiquement pour garantir une hauteur O(log n). C'est ce qu'utilisent ´TreeMap´ (Java) et ´SortedDict´ ; les **B-arbres**, variante à nombreux enfants par nœud, sont la structure des **index de bases de données**.

### Le tas (heap)
Un **tas min** est un arbre binaire presque complet où chaque parent est **plus petit** que ses enfants. Le minimum est donc toujours à la racine : lecture en O(1), retrait et insertion en O(log n). Il se stocke dans un simple tableau (les enfants de l'indice i sont aux indices 2i+1 et 2i+2).

Usages : **file de priorité** (urgences, tâches planifiées), les k plus grands éléments, fusion de listes triées, algorithme de **Dijkstra**, tri par tas.
´´´python
import heapq
taches = []
heapq.heappush(taches, (2, "répondre aux e-mails"))
heapq.heappush(taches, (1, "corriger la panne"))
heapq.heappop(taches)     # (1, 'corriger la panne') : la plus prioritaire
´´´

### Le trie (arbre préfixe)
Chaque nœud représente une lettre ; les mots partagent leurs préfixes. Idéal pour l'**autocomplétion** et les dictionnaires : chercher tous les mots commençant par « pro » coûte O(longueur du préfixe).

>+ Arbre = hiérarchie, traitée récursivement. Parcours infixe d'un ABR = ordre trié. ABR : O(hauteur), d'où les arbres équilibrés (et B-arbres des bases). Tas : minimum en O(1), insertion/retrait O(log n), pour les files de priorité. Trie pour les préfixes.
` },

    { t: 'Les graphes', md: R`
### Des points et des liens
Un **graphe** est un ensemble de **sommets** (nœuds) reliés par des **arêtes**. Réseau social (personnes, amitiés), carte routière (villes, routes), web (pages, liens), dépendances entre tâches ou entre paquets, réseau informatique.
- **Orienté** (les arêtes ont un sens : A suit B) ou non.
- **Pondéré** (les arêtes ont un poids : distance, coût, durée) ou non.
- **Cycle** : chemin qui revient à son point de départ. Un graphe orienté sans cycle est un **DAG**.

### Représenter un graphe
´´´python
# liste d'adjacence : le plus courant (graphes peu denses)
graphe = {
    "A": ["B", "C"],
    "B": ["D"],
    "C": ["D"],
    "D": [],
}
# matrice d'adjacence : m[i][j] = 1 s'il y a une arête (graphes denses, test d'arête en O(1))
´´´

### Parcours en largeur (BFS)
On explore par **cercles concentriques** à l'aide d'une **file** : d'abord les voisins directs, puis les voisins des voisins… BFS trouve le **plus court chemin en nombre d'arêtes** (graphe non pondéré).
´´´python
from collections import deque
def distance(graphe, depart, arrivee):
    file = deque([(depart, 0)])
    vus = {depart}
    while file:
        sommet, d = file.popleft()
        if sommet == arrivee:
            return d
        for v in graphe[sommet]:
            if v not in vus:            # ne jamais revisiter : sinon boucle infinie sur un cycle
                vus.add(v)
                file.append((v, d + 1))
    return -1
´´´

### Parcours en profondeur (DFS)
On va **le plus loin possible** avant de revenir en arrière (récursion ou pile). Usages : explorer toutes les possibilités, composantes connexes (îles d'une grille), détection de cycles, tri topologique, labyrinthes.

>? Une **grille** (labyrinthe, carte de pixels) est un graphe implicite : chaque case est un sommet relié à ses 4 voisines. Pas besoin de construire le graphe : on calcule les voisins à la volée.

### Plus court chemin pondéré : Dijkstra
Avec des poids positifs (distances), on utilise une **file de priorité** : on traite toujours le sommet le plus proche non encore traité. Complexité O((S + A) log S). C'est le cœur des GPS (avec des optimisations comme A*).

### Tri topologique
Dans un DAG (dépendances), on ordonne les tâches pour que chacune vienne **après** ses prérequis : ordre de compilation, installation de paquets, planification de cours. Algorithme de Kahn : prendre répétitivement les sommets sans prérequis restants.

### Complexités
BFS et DFS : **O(S + A)** (chaque sommet et chaque arête traités une fois), à condition de marquer les sommets visités.

>+ Sommets + arêtes, orienté ou non, pondéré ou non. Liste d'adjacence. BFS (file) = plus court chemin en nombre d'étapes ; DFS (pile/récursion) = exploration, cycles, composantes. Dijkstra avec un tas pour les poids. Toujours un ensemble « visités ».
` },
  ]);

  RD.lessons('complexite', [
    { t: 'Mesurer l\'efficacité d\'un algorithme', md: R`
### Pourquoi ne pas simplement chronométrer ?
Le temps mesuré dépend de la machine, du langage, des autres programmes en cours, des données. On veut une mesure **indépendante** de tout cela : **comment le nombre d'opérations grandit quand la taille des données (n) grandit**.

>? Deux façons de chercher un nom dans un annuaire de n pages : tourner les pages une à une (au pire n pages), ou ouvrir au milieu et éliminer la moitié à chaque fois (au pire log₂ n pages). Pour 1 000 pages : 1 000 contre 10. Pour 1 000 000 de pages : 1 000 000 contre 20. Aucun ordinateur plus rapide ne compense une telle différence.

### La notation O (« grand O »)
´O(f(n))´ décrit l'**ordre de grandeur** du nombre d'opérations dans le **pire cas**, quand n devient grand. On garde le terme dominant et on oublie les constantes :
- ´3n + 5´ → **O(n)** ;
- ´n²/2 + 100n´ → **O(n²)** ;
- ´5 log n + 20´ → **O(log n)**.

Pourquoi oublier les constantes ? Parce que pour n grand, la **forme** de la croissance l'emporte toujours : un algorithme en 100n finit par battre un algorithme en n².

### Les classes courantes
| Complexité | Nom | Exemple | n = 1 000 | n = 1 000 000 |
|---|---|---|---|---|
| O(1) | constante | accès ´t[i]´, ´dict[cle]´ | 1 | 1 |
| O(log n) | logarithmique | recherche dichotomique | 10 | 20 |
| O(n) | linéaire | parcourir une liste, trouver le max | 1 000 | 1 000 000 |
| O(n log n) | quasi linéaire | bons tris (fusion, rapide, Timsort) | 10 000 | 20 000 000 |
| O(n²) | quadratique | deux boucles imbriquées sur les données | 1 000 000 | 10¹² (des heures) |
| O(2ⁿ) | exponentielle | tester tous les sous-ensembles | ≈ 10³⁰⁰ | impossible |
| O(n!) | factorielle | tester toutes les permutations | impossible | impossible |

Un ordinateur fait de l'ordre de 10⁸ à 10⁹ opérations simples par seconde : un O(n²) sur un million d'éléments ne termine pas dans un délai raisonnable.

### Pire cas, cas moyen, meilleur cas
On analyse surtout le **pire cas** (garantie). Le cas moyen compte aussi : le tri rapide est en O(n²) au pire mais O(n log n) en moyenne, et très rapide en pratique. La table de hachage est O(1) en moyenne mais O(n) au pire.

### Ω et Θ (pour la culture)
- O : borne **supérieure** (« au plus ») ;
- Ω : borne **inférieure** (« au moins ») ;
- Θ : les deux à la fois (« exactement de cet ordre »).
Dans la pratique (et les entretiens), on dit « O » en voulant généralement dire Θ.

>+ La complexité mesure la croissance du nombre d'opérations avec n. On garde le terme dominant, sans constantes. Ordre à connaître : 1 < log n < n < n log n < n² < 2ⁿ < n!. On raisonne au pire cas.
` },

    { t: 'Analyser du code', md: R`
### Les règles de calcul
**Instructions successives** : on additionne, puis on garde le plus grand terme.
´´´python
for x in l: ...          # O(n)
for x in l: ...          # O(n)
# total : O(n) + O(n) = O(n)
´´´

**Boucles imbriquées** : on multiplie.
´´´python
for i in range(n):
    for j in range(n):   # n × n = O(n²)
        ...
for i in range(n):
    for j in range(i):   # 0 + 1 + ... + (n-1) = n(n-1)/2 → toujours O(n²)
        ...
´´´

**Division de l'espace par deux à chaque tour** : logarithme.
´´´python
while n > 1:
    n //= 2              # O(log n)
´´´

### Les coûts cachés
>! Une seule ligne peut cacher une boucle. Ces lignes ne sont **pas** en O(1) :
> - ´x in liste´ (O(n)), ´liste.index(x)´, ´liste.count(x)´, ´liste.remove(x)´
> - ´liste.insert(0, x)´, ´liste.pop(0)´ (décalage de tout le tableau)
> - ´sorted(l)´ / ´l.sort()´ (O(n log n))
> - ´s1 + s2´ sur des chaînes, ´l[a:b]´ (copie de la tranche), ´list(...)´, ´copy()´
> - ´tableau.includes()´, ´indexOf()´, ´shift()´, ´splice()´ en JavaScript
>
> Une telle ligne **dans** une boucle de n tours donne du O(n²).

´´´python
# O(n²) caché
resultat = []
for x in a:
    if x in b and x not in resultat:     # deux recherches linéaires par tour
        resultat.append(x)
# O(n)
deja = set(b); vus = set(); resultat = []
for x in a:
    if x in deja and x not in vus:
        vus.add(x); resultat.append(x)
´´´

### La récursion
Le coût = (nombre d'appels) × (travail par appel).
- ´factorielle(n)´ : n appels, O(1) chacun → **O(n)**.
- ´fib(n)´ naïf : chaque appel en fait deux → arbre de ≈ 2ⁿ appels → **O(2ⁿ)**. Avec mémoïsation : n valeurs distinctes calculées une fois → O(n).
- Dichotomie récursive : un appel sur la moitié → O(log n).
- **Diviser pour régner** (tri fusion) : deux appels sur des moitiés + un travail O(n) pour fusionner → log n niveaux × O(n) par niveau = **O(n log n)**.

### Le coût amorti
Ajouter à la fin d'un tableau dynamique est en général O(1), mais parfois O(n) (quand il faut agrandir et recopier). Comme la taille double à chaque agrandissement, les recopies coûtent au total O(n) pour n ajouts : **O(1) amorti** par ajout.

### Plusieurs variables
Si une fonction reçoit deux listes de tailles n et m, la complexité s'exprime avec les deux : parcourir l'une puis l'autre = O(n + m) ; tester chaque paire = O(n × m). Pour un graphe : O(S + A) (sommets + arêtes).

>+ Successions : on additionne ; imbrications : on multiplie ; division par deux : log. Repérer les opérations linéaires cachées (´in´ sur une liste, ´insert(0)´, tranches, tris) dans les boucles. Récursion : nombre d'appels × travail par appel.
` },

    { t: 'Espace mémoire et compromis', md: R`
### La complexité en espace
On mesure aussi la **mémoire supplémentaire** utilisée en fonction de n (sans compter l'entrée elle-même) :
- quelques variables → **O(1)** ;
- une copie, un ´set´ des éléments vus, un tableau de résultats → **O(n)** ;
- une matrice n × n → **O(n²)** ;
- la récursion consomme de la mémoire : chaque appel en attente occupe la **pile** (O(profondeur)).

### Échanger de la mémoire contre du temps
C'est le compromis le plus fréquent en algorithmique :
| Problème | Sans mémoire en plus | Avec mémoire en plus |
|---|---|---|
| Détecter un doublon | comparer toutes les paires : O(n²) temps, O(1) espace | ´set´ des vus : O(n) temps, O(n) espace |
| Fibonacci | récursion naïve : O(2ⁿ) | mémoïsation : O(n) temps, O(n) espace |
| Somme d'un intervalle, répétée q fois | O(n) par requête | sommes préfixes : O(1) par requête, O(n) espace |
| Tri | — | trier une copie plutôt que modifier l'original |

Et parfois l'inverse : trier sur place (O(1) espace) plutôt que construire un ´set´ quand la mémoire est limitée.

### En place ou non
Un algorithme **en place** modifie les données reçues sans allouer d'espace proportionnel à n (inverser un tableau avec deux pointeurs, tri par insertion). Avantage : mémoire. Inconvénient : on perd l'original (souvent indésirable dans une application ; c'est un choix à documenter).

### Les limites concrètes
- Des millions d'éléments en mémoire : on raisonne en mégaoctets (un entier Python occupe ≈ 28 octets, un ´int´ Java 4 octets).
- Données plus grandes que la mémoire : traitement en **flux** (générateurs, lecture ligne à ligne), base de données, traitement par lots.
- Récursion profonde : risque de dépassement de pile → version itérative.

>+ Espace = mémoire supplémentaire selon n, y compris la pile de récursion. On échange souvent de la mémoire contre du temps (set, mémo, préfixes). En place = O(1) espace mais l'entrée est modifiée.
` },

    { t: 'Tris et recherches : les complexités à connaître', md: R`
### Les tris
| Algorithme | Pire cas | Moyenne | Espace | Stable | Principe |
|---|---|---|---|---|---|
| Sélection | O(n²) | O(n²) | O(1) | non | chercher le min, le placer, recommencer |
| Insertion | O(n²) | O(n²) | O(1) | oui | insérer chaque élément à sa place dans la partie triée ; **O(n) si presque trié** |
| Bulles | O(n²) | O(n²) | O(1) | oui | échanger les voisins mal ordonnés (pédagogique) |
| **Fusion** | O(n log n) | O(n log n) | O(n) | oui | couper en deux, trier chaque moitié, fusionner |
| **Rapide** (quicksort) | O(n²) | O(n log n) | O(log n) | non | partitionner autour d'un pivot |
| Tas | O(n log n) | O(n log n) | O(1) | non | construire un tas, extraire le max |
| Comptage | O(n + k) | O(n + k) | O(k) | oui | entiers dans un petit intervalle [0, k] |

Les langages utilisent des tris hybrides optimisés : **Timsort** (Python, Java pour les objets, fusion + insertion, excellent sur les données partiellement triées), introsort / dual-pivot quicksort (Java pour les primitifs, C++).

>? **Stable** : deux éléments égaux gardent leur ordre d'origine. Utile pour trier en plusieurs passes : trier par nom, puis (de façon stable) par ville → les clients de chaque ville restent triés par nom.

>! On ne peut pas trier par **comparaisons** plus vite que O(n log n) dans le pire cas : c'est une limite mathématique. Seuls les tris qui exploitent la nature des clés (comptage, base) font mieux.

### Les recherches
| Situation | Méthode | Coût |
|---|---|---|
| liste non triée | parcours | O(n) |
| liste triée | dichotomie | O(log n) |
| recherches répétées sur des données fixes | trier une fois O(n log n), puis dichotomie | O(log n) par recherche |
| ou | construire un ´set´/´dict´ O(n) | O(1) par recherche |
| plus proche / intervalle sur des données triées dynamiques | arbre équilibré | O(log n) |

### Ce qu'il faut retenir pour un entretien
- Utilisez le tri de votre langage (O(n log n)) plutôt que d'en écrire un, sauf si on vous le demande.
- Avant de trier, demandez-vous si un ´dict´ / ´set´ ne suffit pas (O(n)).
- Le tri fusion est le modèle de « diviser pour régner » ; le tri rapide celui de la partition.

>+ Tris simples O(n²), bons tris O(n log n) (fusion stable mais O(n) espace, rapide très rapide en moyenne). Impossible de faire mieux que n log n par comparaisons. Recherche : O(n), O(log n) si trié, O(1) avec un hachage.
` },

    { t: 'Problèmes difficiles et approches pratiques', md: R`
### Tous les problèmes ne se résolvent pas vite
Certains problèmes n'ont **aucun** algorithme connu en temps polynomial (O(n), O(n²), O(n³)…). Le plus célèbre : le **voyageur de commerce** (le plus court circuit qui passe par n villes). Tester toutes les tournées coûte O(n!) : 20 villes ≈ 2,4 × 10¹⁸ possibilités.

### P et NP, sans formules
- **P** : les problèmes qu'on sait **résoudre** en temps polynomial (trier, plus court chemin, rechercher).
- **NP** : les problèmes dont on sait **vérifier** une solution proposée en temps polynomial (vérifier qu'une grille de sudoku remplie est correcte est facile ; la remplir l'est beaucoup moins).
- **NP-complets** : les plus difficiles de NP (voyageur de commerce en version décision, sac à dos, coloration de graphe, emploi du temps). Si l'on trouvait un algorithme polynomial pour l'un, on en aurait pour tous.
- La question « P = NP ? » est l'un des grands problèmes ouverts des mathématiques (et un prix d'un million de dollars).

>? La cryptographie repose sur des problèmes **supposés** difficiles (factoriser un très grand nombre) : vérifier est facile, retrouver la clé est hors de portée.

### Que faire face à un problème difficile ?
1. **La taille est petite ?** La force brute ou le **backtracking** (exploration avec abandon des branches sans issue) suffit souvent : un sudoku se résout en millisecondes.
2. **Programmation dynamique** : le sac à dos avec des poids entiers se résout en O(n × capacité).
3. **Algorithmes gloutons** : prendre à chaque étape le meilleur choix local. Rapide, parfois optimal (rendu de monnaie avec les pièces européennes, Dijkstra), souvent seulement « bon ».
4. **Heuristiques et approximations** : une solution très bonne, pas forcément parfaite (plus proche voisin, recuit simulé, algorithmes génétiques). Les logiciels de tournées de livraison fonctionnent ainsi.
5. **Solveurs** spécialisés (programmation linéaire, SAT, contraintes) : des outils industriels très optimisés (OR-Tools).

### Le bon réflexe
Devant un exercice ou un problème réel :
1. Écrire la solution **naïve** et estimer sa complexité.
2. Comparer à la taille des données : n = 20 ? 10 000 ? 10 millions ? (Avec 10⁸ opérations par seconde : n ≤ 10⁴ supporte O(n²), n ≤ 10⁶ demande O(n log n), n ≤ 25 tolère O(2ⁿ).)
3. Si c'est trop lent : chercher la bonne structure (hachage, tas, tri), un motif (deux pointeurs, fenêtre, préfixes), la mémoïsation.
4. Mesurer réellement : la complexité guide, le profileur tranche.

>+ Certains problèmes (NP-complets) n'ont pas d'algorithme rapide connu. Petites tailles : force brute / backtracking ; sinon programmation dynamique, glouton, heuristiques, solveurs. Toujours confronter la complexité à la taille réelle des données.
` },
  ]);
})();
