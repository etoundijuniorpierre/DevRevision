/* Leçons Python : logique (py-logic) et langage (py-lang). */
(function () {
  const R = String.raw;

  RD.lessons('py-logic', [
    { t: 'Python pour l\'algorithmique : l\'essentiel', md: R`
Cette leçon rassemble ce qu'il faut maîtriser pour résoudre les exercices de logique. Si vous débutez complètement, faites d'abord le parcours **Débuter de zéro**.

### Les nombres
´´´python
7 / 2      # 3.5   division « réelle », toujours un float
7 // 2     # 3     division entière (arrondie vers le bas)
-7 // 2    # -4    vers le bas, donc -4 et non -3 !
7 % 2      # 1     reste
2 ** 10    # 1024  puissance
abs(-3), round(2.675, 2), divmod(17, 5)   # 3, 2.67 (!), (3, 2)
´´´
Les entiers Python n'ont **pas de limite** de taille : ´2 ** 1000´ fonctionne. Java et JavaScript, eux, débordent (voir les leçons de ces langages).

>! Les décimaux sont approximatifs : ´0.1 + 0.2 == 0.3´ vaut ´False´. Comparez avec une tolérance (´abs(a - b) < 1e-9´ ou ´math.isclose´) et utilisez ´decimal.Decimal´ pour de l'argent.

### Les chaînes sont immuables
´´´python
s = "bonjour"
s[0]            # 'b'
s[-1]           # 'r'
s[1:4]          # 'onj'   (de 1 inclus à 4 exclu)
s[::-1]         # 'ruojnob'
s.upper(), s.split("o"), "-".join(["a", "b"]), s.count("o"), s.find("j")
s[0] = "B"      # TypeError : une chaîne ne se modifie pas, on en crée une nouvelle
s = "B" + s[1:] # 'Bonjour'
´´´
>! Construire une chaîne par ´+=´ dans une boucle recopie tout à chaque tour (O(n²)). Accumulez les morceaux dans une liste puis ´"".join(morceaux)´.

### Conditions et boucles idiomatiques
´´´python
if 0 <= x < 10: ...                 # comparaisons enchaînées
for i, valeur in enumerate(liste):  # indice + valeur
for a, b in zip(l1, l2):            # deux listes en parallèle
for i in range(len(l) - 1, -1, -1): # à l'envers
while gauche < droite: ...
´´´
Valeurs « fausses » en condition : ´0´, ´0.0´, ´""´, ´[]´, ´{}´, ´None´, ´False´. ´if liste:´ teste donc « la liste n'est pas vide ».

### Fonctions utiles à connaître
´len´, ´sum´, ´min´, ´max´ (avec ´key=´), ´sorted´ (avec ´key=´ et ´reverse=´), ´any´, ´all´, ´reversed´, ´enumerate´, ´zip´, ´map´, ´filter´, ´ord´/´chr´ (code d'un caractère), ´int(s, 2)´ / ´bin(n)´ (bases).

´´´python
max(mots, key=len)                       # le mot le plus long
sorted(personnes, key=lambda p: (-p.age, p.nom))   # âge décroissant puis nom
any(x < 0 for x in nombres)              # au moins un négatif ?
´´´

>+ ´//´ arrondit vers le bas ; les floats sont approximatifs ; les chaînes sont immuables (´join´ pour construire) ; ´enumerate´, ´zip´, ´sorted(key=...)´, ´any/all´ rendent le code court et lisible.
` },

    { t: 'Choisir la bonne structure de données', md: R`
Le choix de la structure fait souvent la différence entre une solution en O(n²) et une solution en O(n). Voici le coût des opérations courantes :

| Opération | ´list´ | ´dict´ / ´set´ | ´collections.deque´ |
|---|---|---|---|
| accès par indice ´l[i]´ | O(1) | — | O(n) |
| ajout à la fin | O(1) amorti | O(1) | O(1) |
| ajout / retrait au début | **O(n)** | — | O(1) |
| ´x in ...´ (recherche) | **O(n)** | **O(1)** en moyenne | O(n) |
| retrait d'un élément | O(n) | O(1) | O(n) |
| tri | O(n log n) | — | — |

>? Un ´dict´ et un ´set´ sont des **tables de hachage** : Python calcule un « numéro de case » à partir de la clé (son hash) et va directement à la bonne case. D'où la recherche en temps constant. Contrepartie : les clés doivent être **immuables** (nombres, chaînes, tuples), pas des listes.

### Le réflexe « set » et « dict »
´´´python
# ❌ O(n²) : "x in liste" parcourt toute la liste à chaque fois
doublons = [x for x in a if x in b]
# ✅ O(n)
deja = set(b)
doublons = [x for x in a if x in deja]
´´´

### collections : des outils tout prêts
´´´python
from collections import Counter, defaultdict, deque
Counter("abracadabra").most_common(2)     # [('a', 5), ('b', 2)]
groupes = defaultdict(list)                # valeur par défaut automatique
for mot in mots:
    groupes[len(mot)].append(mot)
file = deque([1, 2, 3])
file.appendleft(0); file.popleft()          # file d'attente efficace (BFS)
´´´

### heapq : toujours obtenir le plus petit
Un **tas** (heap) donne le minimum en O(1) et permet d'insérer / retirer en O(log n). Indispensable pour les « k plus grands », les files de priorité, Dijkstra.
´´´python
import heapq
h = []
for x in [5, 1, 8, 3]:
    heapq.heappush(h, x)
heapq.heappop(h)            # 1
heapq.nlargest(2, [5, 1, 8, 3])   # [8, 5]
´´´

### Piles et files
- **Pile** (dernier entré, premier sorti, LIFO) : une ´list´ avec ´append´ et ´pop()´. Parenthèses équilibrées, annulation, parcours en profondeur.
- **File** (premier entré, premier sorti, FIFO) : une ´deque´ avec ´append´ et ´popleft()´. Parcours en largeur, traitement dans l'ordre d'arrivée.

>+ Besoin de « est-ce que x existe ? » ou « combien de fois ? » → ´set´ / ´dict´ / ´Counter´. File → ´deque´. Minimum répété → ´heapq´. Une liste n'est efficace que pour l'accès par indice et l'ajout en fin.
` },

    { t: 'Les motifs de résolution', md: R`
La plupart des exercices d'algorithmique se résolvent avec une poignée de **motifs**. Les reconnaître est la compétence clé.

### 1. Dictionnaire de « déjà vus »
**Problème** : deux nombres dont la somme vaut une cible. La version naïve teste toutes les paires (O(n²)). Avec un dictionnaire, on se demande pour chaque nombre : « ai-je déjà vu son complément ? »
´´´python
def deux_sommes(nums, cible):
    vus = {}                          # valeur -> indice
    for i, x in enumerate(nums):
        if cible - x in vus:
            return [vus[cible - x], i]
        vus[x] = i
    return []
´´´
Utilisable pour : doublons, anagrammes (´Counter(a) == Counter(b)´), premier caractère unique, regroupements.

### 2. Deux pointeurs
Sur une liste **triée** ou une chaîne, deux indices qui se rapprochent :
´´´python
def est_palindrome(s):
    g, d = 0, len(s) - 1
    while g < d:
        if s[g] != s[d]:
            return False
        g += 1; d -= 1
    return True
´´´
Utilisable pour : palindromes, paire de somme cible dans un tableau trié, fusion de deux listes triées, suppression de doublons en place.

### 3. Fenêtre glissante
Pour une **sous-suite contiguë** (somme maximale de k éléments consécutifs, plus longue sous-chaîne sans répétition) : on fait glisser une fenêtre en ajoutant l'élément qui entre et en retirant celui qui sort, au lieu de tout recalculer.
´´´python
def max_somme_k(nums, k):
    s = sum(nums[:k]); best = s
    for i in range(k, len(nums)):
        s += nums[i] - nums[i - k]
        best = max(best, s)
    return best
´´´

### 4. Trier d'abord
Beaucoup de problèmes deviennent simples une fois les données triées (O(n log n)) : intervalles qui se chevauchent, médiane, éléments proches, regroupement.

### 5. Sommes préfixes
´prefix[i] = nums[0] + … + nums[i-1]´ : la somme de n'importe quel intervalle ´[a, b)´ se calcule ensuite en O(1) : ´prefix[b] - prefix[a]´.

### 6. Recherche dichotomique
Dans une liste triée, on coupe l'intervalle en deux à chaque étape : O(log n). Un million d'éléments = 20 comparaisons.
´´´python
def recherche(nums, x):
    g, d = 0, len(nums) - 1
    while g <= d:
        m = (g + d) // 2
        if nums[m] == x: return m
        if nums[m] < x: g = m + 1
        else: d = m - 1
    return -1
´´´
>! Les erreurs classiques de la dichotomie : ´<´ au lieu de ´<=´, oublier ´+ 1´ / ´- 1´ (boucle infinie). Testez sur une liste de 0, 1 et 2 éléments. Python offre aussi le module ´bisect´.

### 7. Parcours de graphe (BFS / DFS)
Grilles, labyrinthes, réseaux d'amis : **BFS** (file, ´deque´) trouve le plus court chemin en nombre d'étapes ; **DFS** (pile ou récursion) explore en profondeur (composantes connexes, détection de cycles).

>+ Déjà vus → dict/set. Liste triée ou chaîne → deux pointeurs ou dichotomie. Sous-tableau contigu → fenêtre glissante ou préfixes. Plus court chemin → BFS. Quand rien ne vient : trier, ou essayer la force brute puis l'optimiser.
` },

    { t: 'Récursivité et mémoïsation', md: R`
### Penser récursif
Une fonction **récursive** s'appelle elle-même sur un problème plus petit. Deux ingrédients obligatoires :
1. un **cas de base** qui s'arrête sans appel récursif ;
2. un **cas général** qui se rapproche du cas de base.
´´´python
def factorielle(n):
    if n <= 1:            # cas de base
        return 1
    return n * factorielle(n - 1)   # problème plus petit
´´´
>? Faites confiance à la récursion : supposez que ´factorielle(n - 1)´ renvoie la bonne valeur, et demandez-vous seulement comment obtenir ´factorielle(n)´ à partir d'elle.

### La pile d'appels
Chaque appel attend le résultat du suivant : ´factorielle(4)´ empile 4 appels avant de commencer à multiplier. Python limite la profondeur à environ 1000 (´RecursionError´). Pour de grandes profondeurs, écrivez une boucle.

### Le piège de l'explosion combinatoire
´´´python
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
´´´
´fib(40)´ prend des secondes : ´fib(38)´ est recalculé 2 fois, ´fib(37)´ 3 fois, ´fib(36)´ 5 fois… Le nombre d'appels croît en O(2ⁿ).

### Mémoïsation : retenir les résultats
´´´python
from functools import lru_cache

@lru_cache(maxsize=None)
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
´´´
Chaque valeur n'est plus calculée qu'une fois : O(n). C'est le principe de la **programmation dynamique** : découper en sous-problèmes qui se répètent, et mémoriser leurs résultats.

### Version itérative (« de bas en haut »)
´´´python
def fib(n):
    a, b = 0, 1
    for _ in range(n):
        a, b = b, a + b
    return a
´´´
O(n) en temps et O(1) en mémoire, sans risque de dépassement de pile.

### Où la récursion brille
Arbres (parcours, hauteur), découpage « diviser pour régner » (tri fusion, tri rapide), génération de combinaisons/permutations (backtracking), structures imbriquées (aplatir une liste de listes).

>+ Cas de base + appel sur un problème plus petit. Si les mêmes sous-problèmes reviennent : ´@lru_cache´ ou un tableau rempli de bas en haut. Profondeur limitée à ~1000 en Python.
` },

    { t: 'Tester et déboguer ses solutions', md: R`
### Lire les résultats des tests
Chaque exercice teste votre fonction sur plusieurs entrées : les exemples visibles et des cas limites. Un échec affiche l'entrée, la valeur **attendue** et la valeur **obtenue**. Partez toujours de l'exemple **le plus simple** qui échoue.

### Les cas limites à envisager systématiquement
- collection **vide** (´[]´, ´""´, ´{}´) ;
- **un seul** élément ;
- valeurs **négatives**, **zéro**, très grandes ;
- **doublons**, éléments tous identiques ;
- données déjà triées, ou triées à l'envers.

### Observer avec print
´print()´ fonctionne dans l'éditeur : la sortie s'affiche sous les résultats. Affichez l'état à chaque tour de boucle, avec des étiquettes :
´´´python
print(f"i={i} gauche={g} droite={d} somme={s}")
´´´
Retirez ces lignes une fois le bug trouvé.

### Vérifier ses hypothèses avec assert
´´´python
assert len(resultat) == len(entree), "la longueur ne doit pas changer"
´´´
Si la condition est fausse, le programme s'arrête avec votre message : le bug est signalé là où il naît, pas trois fonctions plus loin.

### Écrire ses propres tests (pytest)
Dans un vrai projet, on écrit les tests dans des fichiers ´test_*.py´ :
´´´python
# test_calcul.py
from calcul import deux_sommes

def test_cas_simple():
    assert deux_sommes([2, 7, 11], 9) == [0, 1]

def test_aucune_solution():
    assert deux_sommes([1, 2], 10) == []
´´´
Puis ´python -m pytest´ dans le terminal.

### Si vous bloquez
1. Relisez l'énoncé : un détail (« dans l'ordre », « sans doublon », « en place ») change tout.
2. Résolvez l'exemple **à la main** et notez chaque étape.
3. Écrivez d'abord une solution simple, même lente, qui marche.
4. Utilisez les **indices** (gratuits). Après 10 essais ratés, la solution se débloque : lisez-la, puis **réécrivez-la vous-même** sans la regarder.

>+ Commencer par le cas qui échoue le plus simple ; penser vide / un élément / négatifs / doublons ; observer avec ´print´ ; ´assert´ pour vérifier ses hypothèses ; ´pytest´ dans un vrai projet.
` },
  ]);

  RD.lessons('py-lang', [
    { t: 'Variables, références et mutabilité', md: R`
C'est la notion la plus importante (et la plus souvent mal comprise) de Python.

### Une variable est une étiquette, pas une boîte
En Python, une variable est un **nom collé sur un objet**. ´a = [1, 2]´ crée un objet liste et colle l'étiquette ´a´ dessus. ´b = a´ ne copie **rien** : il colle une deuxième étiquette sur **le même** objet.
´´´python
a = [1, 2]
b = a
b.append(3)
print(a)        # [1, 2, 3]  : a et b désignent la même liste !
print(a is b)   # True       : même objet
´´´

### Mutable ou immuable
| Immuables (ne changent jamais) | Mutables (modifiables sur place) |
|---|---|
| ´int´, ´float´, ´bool´, ´str´, ´tuple´, ´frozenset´, ´None´ | ´list´, ´dict´, ´set´, objets de vos classes |

Avec un objet immuable, « modifier » crée en réalité un **nouvel** objet : ´x = 5; y = x; x += 1´ laisse ´y´ à 5. Avec un objet mutable, toutes les étiquettes voient la modification.

### Les conséquences en pratique
**1. Passage d'arguments** : une fonction reçoit une référence vers l'objet. Elle peut donc modifier une liste reçue, et l'appelant le verra.
´´´python
def ajouter(liste):
    liste.append(99)      # modifie l'objet de l'appelant
def remplacer(liste):
    liste = [0]           # recolle l'étiquette locale : l'appelant ne voit rien
´´´

**2. Le piège de l'argument par défaut mutable** :
´´´python
def ajouter_tache(t, taches=[]):     # ❌ la liste est créée UNE fois, à la définition
    taches.append(t)
    return taches
ajouter_tache("a")   # ['a']
ajouter_tache("b")   # ['a', 'b']  !!
def ajouter_tache(t, taches=None):   # ✅
    if taches is None:
        taches = []
    taches.append(t)
    return taches
´´´

**3. Les listes de listes** :
´´´python
grille = [[0] * 3] * 3       # ❌ trois fois la MÊME ligne
grille[0][0] = 1             # [[1,0,0],[1,0,0],[1,0,0]]
grille = [[0] * 3 for _ in range(3)]   # ✅ trois lignes distinctes
´´´

### Copier
´´´python
import copy
b = a[:]              # ou list(a), a.copy() : copie superficielle
c = copy.deepcopy(a)  # copie profonde (copie aussi les objets imbriqués)
´´´
Une copie **superficielle** crée une nouvelle liste, mais les éléments à l'intérieur sont partagés. Pour une liste de listes, il faut ´deepcopy´.

### == ou is ?
- ´==´ compare les **valeurs** (contenu égal ?).
- ´is´ compare les **identités** (même objet ?). À réserver à ´None´ : ´if x is None:´.

>+ Variable = étiquette sur un objet. ´b = a´ ne copie pas. Les listes, dicts, sets sont mutables : attention aux arguments par défaut (utilisez ´None´) et à ´[[0] * n] * m´. ´==´ pour les valeurs, ´is´ pour ´None´.
` },

    { t: 'Fonctions : arguments, portée et fermetures', md: R`
### Toutes les façons de passer des arguments
´´´python
def creer_utilisateur(nom, age=18, *roles, actif=True, **options):
    ...
creer_utilisateur("Ana", 30, "admin", "editeur", actif=False, langue="fr")
# nom="Ana", age=30, roles=("admin", "editeur"), actif=False, options={"langue": "fr"}
´´´
| Forme | Rôle |
|---|---|
| ´nom´ | positionnel obligatoire |
| ´age=18´ | valeur par défaut |
| ´*args´ | les positionnels supplémentaires, dans un **tuple** |
| après ´*args´ (ou ´*´ seul) | **nommés obligatoirement** (´actif=...´) |
| ´**kwargs´ | les nommés supplémentaires, dans un **dict** |

À l'appel, ´*´ et ´**´ **déballent** : ´f(*[1, 2])´ = ´f(1, 2)´ ; ´f(**{"a": 1})´ = ´f(a=1)´.

### Portée : la règle LEGB
Quand Python lit un nom, il le cherche dans cet ordre :
1. **L**ocal : la fonction en cours ;
2. **E**nglobante : les fonctions qui contiennent celle-ci ;
3. **G**lobal : le module ;
4. **B**uilt-in : ´len´, ´print´…

´´´python
compteur = 0
def incrementer():
    compteur += 1          # UnboundLocalError !
´´´
Une affectation dans une fonction rend le nom **local** à toute la fonction. Pour modifier une variable du module : ´global compteur´ ; d'une fonction englobante : ´nonlocal´. Mais le mieux est souvent de **renvoyer** la nouvelle valeur.

### Les fonctions sont des valeurs
On peut les ranger dans une variable, une liste, un dict, et les passer en argument :
´´´python
operations = {"+": lambda a, b: a + b, "*": lambda a, b: a * b}
operations["*"](3, 4)        # 12
sorted(mots, key=str.lower)  # on passe la fonction, sans l'appeler
´´´
´lambda´ crée une petite fonction anonyme d'une seule expression.

### Fermetures (closures)
Une fonction définie dans une autre **se souvient** des variables de la fonction englobante, même après la fin de celle-ci :
´´´python
def multiplicateur(n):
    def f(x):
        return x * n
    return f
triple = multiplicateur(3)
triple(5)      # 15 : f se souvient de n = 3
´´´
C'est le mécanisme derrière les décorateurs et les fabriques de fonctions.

>! Piège des fermetures dans une boucle : ´[lambda: i for i in range(3)]´ donne trois fonctions qui renvoient toutes 2 (la valeur de ´i´ **au moment de l'appel**). Solution : ´lambda i=i: i´.

>+ Ordre des paramètres : positionnels, défauts, ´*args´, nommés, ´**kwargs´. Portée LEGB ; une affectation rend un nom local. Les fonctions sont des valeurs ; une fermeture capture les variables englobantes.
` },

    { t: 'Compréhensions, itérateurs et générateurs', md: R`
### Les compréhensions
Une façon concise de construire une collection à partir d'une autre :
´´´python
carres   = [x * x for x in range(10)]
pairs    = [x for x in nombres if x % 2 == 0]
etiquet  = ["pair" if x % 2 == 0 else "impair" for x in nombres]
longueur = {mot: len(mot) for mot in mots}          # dict
initiales = {mot[0] for mot in mots}                # set
aplatie  = [x for ligne in matrice for x in ligne]  # deux boucles
´´´
Lecture : « l'expression, **pour** chaque élément, **si** condition ». Au-delà de deux niveaux, une boucle classique est plus lisible.

### Itérable et itérateur
Un **itérable** est tout ce qu'on peut parcourir avec ´for´ (liste, chaîne, dict, fichier, range). Python lui demande un **itérateur** (´iter()´), puis appelle ´next()´ jusqu'à l'exception ´StopIteration´. C'est ce que fait ´for´ en coulisses.

### Les générateurs : produire à la demande
Une fonction qui contient ´yield´ devient un **générateur** : elle produit ses valeurs une par une, **en se mettant en pause** entre deux.
´´´python
def lire_grand_fichier(chemin):
    with open(chemin, encoding="utf-8") as f:
        for ligne in f:
            if ligne.strip():
                yield ligne.strip()

for ligne in lire_grand_fichier("journal.log"):   # une seule ligne en mémoire à la fois
    ...
´´´
**Expression génératrice** : comme une compréhension, mais entre parenthèses, sans construire de liste :
´´´python
total = sum(x * x for x in range(10_000_000))   # mémoire constante
´´´

>? Une liste, c'est un plat préparé à l'avance : tout est en mémoire. Un générateur, c'est un cuisinier qui prépare chaque assiette au moment où on la demande. Pour un million d'éléments qu'on ne parcourt qu'une fois, le générateur est bien plus économe.

>! Un générateur ne se parcourt **qu'une seule fois** : après, il est épuisé. Si vous devez le relire, convertissez-le en liste (´list(gen)´).

### itertools
´´´python
from itertools import islice, chain, groupby, combinations, permutations, product, accumulate
list(combinations("ABC", 2))     # [('A','B'), ('A','C'), ('B','C')]
list(accumulate([1, 2, 3, 4]))   # [1, 3, 6, 10]  (sommes cumulées)
´´´

>+ Compréhensions pour construire listes/dicts/sets. ´yield´ crée un générateur paresseux, idéal pour les gros volumes ; il ne se parcourt qu'une fois. ´itertools´ pour les combinaisons et enchaînements.
` },

    { t: 'Programmation orientée objet', md: R`
### Classe et instance
Une **classe** est un plan de construction ; une **instance** (objet) est une construction réalisée à partir de ce plan.
´´´python
class CompteBancaire:
    taux = 0.02                          # attribut de CLASSE (partagé)

    def __init__(self, titulaire, solde=0):
        self.titulaire = titulaire       # attributs d'INSTANCE
        self.solde = solde

    def deposer(self, montant):
        if montant <= 0:
            raise ValueError("Montant invalide")
        self.solde += montant

    def __repr__(self):
        return f"CompteBancaire({self.titulaire!r}, {self.solde})"

c = CompteBancaire("Ana", 100)
c.deposer(50)
print(c)        # CompteBancaire('Ana', 150)
´´´
- ´__init__´ initialise l'objet ; ´self´ est l'objet en cours (équivalent de ´this´), à écrire explicitement en premier paramètre.
- ´c.deposer(50)´ est un raccourci pour ´CompteBancaire.deposer(c, 50)´.

### Méthodes spéciales (« dunder »)
Elles branchent vos objets sur la syntaxe de Python :
| Méthode | Permet |
|---|---|
| ´__repr__´ / ´__str__´ | affichage (développeur / utilisateur) |
| ´__eq__´, ´__lt__´ | ´==´, ´<´ (et donc ´sorted´) |
| ´__hash__´ | utilisation comme clé de dict / élément de set |
| ´__len__´, ´__getitem__´, ´__iter__´ | ´len()´, ´obj[i]´, ´for x in obj´ |
| ´__add__´ | ´a + b´ |
| ´__enter__´ / ´__exit__´ | ´with obj:´ |

### Héritage
´´´python
class CompteEpargne(CompteBancaire):
    def __init__(self, titulaire, solde=0, plafond=22950):
        super().__init__(titulaire, solde)    # réutilise l'initialisation du parent
        self.plafond = plafond

    def deposer(self, montant):               # redéfinition (override)
        if self.solde + montant > self.plafond:
            raise ValueError("Plafond dépassé")
        super().deposer(montant)
´´´
>? Préférez la **composition** (« a un ») à l'héritage (« est un ») quand le lien n'est pas évident : une ´Voiture´ **a un** ´Moteur´, elle n'**est** pas un moteur.

### Encapsulation et propriétés
Python n'a pas de ´private´ : par **convention**, un nom qui commence par ´_´ est interne. ´@property´ permet de contrôler l'accès tout en gardant la syntaxe d'un attribut :
´´´python
class Temperature:
    def __init__(self, celsius):
        self.celsius = celsius
    @property
    def fahrenheit(self):
        return self.celsius * 9 / 5 + 32
t = Temperature(20); t.fahrenheit    # 68.0, sans parenthèses
´´´

### Méthodes de classe et statiques
´´´python
class Date:
    @classmethod
    def depuis_texte(cls, s):        # constructeur alternatif
        a, m, j = map(int, s.split("-"))
        return cls(a, m, j)
    @staticmethod
    def est_bissextile(a):           # simple fonction rangée dans la classe
        return a % 4 == 0 and (a % 100 != 0 or a % 400 == 0)
´´´

### dataclass : les classes de données sans code répétitif
´´´python
from dataclasses import dataclass, field

@dataclass(frozen=True)          # frozen : immuable et hashable
class Point:
    x: float
    y: float = 0.0

@dataclass
class Panier:
    articles: list[str] = field(default_factory=list)   # jamais [] directement
´´´
´@dataclass´ génère ´__init__´, ´__repr__´ et ´__eq__´ automatiquement.

### Duck typing et classes abstraites
« Si ça marche comme un canard et cancane comme un canard, c'est un canard » : Python ne vérifie pas le type d'un objet, seulement qu'il a les méthodes utilisées. Pour imposer un contrat : ´abc.ABC´ et ´@abstractmethod´, ou ´typing.Protocol´.

>+ ´__init__´ et ´self´ ; attributs de classe partagés vs d'instance ; méthodes spéciales pour s'intégrer à la syntaxe ; ´super()´ dans l'héritage ; ´@property´ ; ´@dataclass´ pour les objets de données ; composition plutôt qu'héritage.
` },

    { t: 'Exceptions et gestion des ressources', md: R`
### Lever et attraper
´´´python
def diviser(a, b):
    if b == 0:
        raise ValueError("Division par zéro impossible")
    return a / b

try:
    resultat = diviser(10, 0)
except ValueError as e:
    print("Erreur :", e)
else:
    print("Succès :", resultat)     # seulement s'il n'y a pas eu d'exception
finally:
    print("Toujours exécuté")       # nettoyage
´´´

### Les exceptions courantes
´ValueError´ (bon type, mauvaise valeur), ´TypeError´ (mauvais type), ´KeyError´, ´IndexError´, ´AttributeError´, ´FileNotFoundError´, ´ZeroDivisionError´. Toutes héritent d'´Exception´.

### Bonnes pratiques
>! N'écrivez jamais ´except:´ ni ´except Exception: pass´ seuls : ils avalent **toutes** les erreurs, y compris vos bugs, et rendent le programme impossible à déboguer. Attrapez l'exception **précise** que vous savez gérer.

- Attrapez au **bon niveau** : là où l'on sait quoi faire (afficher un message, réessayer, renvoyer une erreur HTTP).
- **EAFP** (« plus facile de demander pardon que la permission ») est l'idiome Python : on tente, puis on gère l'erreur, plutôt que de tout vérifier avant.
- Conservez la cause : ´raise ErreurMetier("...") from e´.

### Exceptions personnalisées
´´´python
class SoldeInsuffisant(Exception):
    def __init__(self, solde, montant):
        super().__init__(f"Solde {solde} insuffisant pour retirer {montant}")
        self.solde, self.montant = solde, montant
´´´
Elles rendent le code appelant explicite : ´except SoldeInsuffisant:´.

### with : libérer les ressources à coup sûr
Fichiers, connexions, verrous doivent être **fermés** même en cas d'erreur. Le bloc ´with´ s'en charge :
´´´python
with open("donnees.csv", encoding="utf-8") as f:
    for ligne in f:
        ...
# ici le fichier est fermé, même si une exception a eu lieu
´´´
On peut écrire son propre gestionnaire de contexte :
´´´python
from contextlib import contextmanager
import time

@contextmanager
def chrono(nom):
    debut = time.perf_counter()
    try:
        yield
    finally:
        print(f"{nom} : {time.perf_counter() - debut:.3f} s")

with chrono("calcul"):
    sum(range(10**6))
´´´

>+ ´try / except Précise / else / finally´ ; jamais d'´except´ vide ; ´raise ... from e´ ; exceptions métier personnalisées ; ´with´ pour tout ce qui doit être fermé.
` },

    { t: 'Décorateurs', md: R`
### Le principe
Un **décorateur** est une fonction qui prend une fonction et renvoie une version **enrichie** de celle-ci. La syntaxe ´@decorateur´ au-dessus d'une définition est un raccourci :
´´´python
@mon_decorateur
def f(): ...
# équivaut à :
f = mon_decorateur(f)
´´´

### Écrire un décorateur
´´´python
import functools, time

def chronometre(fonction):
    @functools.wraps(fonction)            # garde le nom et la doc de la fonction d'origine
    def enveloppe(*args, **kwargs):
        debut = time.perf_counter()
        resultat = fonction(*args, **kwargs)
        print(f"{fonction.__name__} : {time.perf_counter() - debut:.4f} s")
        return resultat
    return enveloppe

@chronometre
def calcul(n):
    return sum(range(n))
´´´
L'enveloppe accepte ´*args, **kwargs´ pour fonctionner avec n'importe quelle signature, appelle la fonction d'origine et **renvoie son résultat** (oubli fréquent).

### Décorateur avec paramètres
Il faut un niveau de plus : une fonction qui **fabrique** le décorateur.
´´´python
def reessayer(fois=3):
    def decorateur(fonction):
        @functools.wraps(fonction)
        def enveloppe(*args, **kwargs):
            for essai in range(fois):
                try:
                    return fonction(*args, **kwargs)
                except ConnectionError:
                    if essai == fois - 1:
                        raise
        return enveloppe
    return decorateur

@reessayer(fois=5)
def appeler_api(): ...
´´´

### Décorateurs que vous croiserez
´@property´, ´@staticmethod´, ´@classmethod´, ´@dataclass´, ´@functools.lru_cache´, et dans les frameworks web : ´@app.get("/produits")´ (FastAPI, Flask), ´@login_required´ (Django), ´@pytest.fixture´.

>+ Un décorateur reçoit une fonction et renvoie une fonction. Modèle : ´def deco(f): @wraps(f) def env(*args, **kwargs): ... return f(*args, **kwargs); return env´. Avec paramètres : un niveau de fonction en plus.
` },

    { t: 'Modules, environnement et qualité', md: R`
### Modules et paquets
Un **module** est un fichier ´.py´ ; un **paquet** est un dossier de modules.
´´´python
import math                       # math.sqrt(2)
from collections import Counter   # Counter(...)
from .modeles import Client       # import relatif dans un paquet
import numpy as np                # alias
´´´
´´´python
# outils.py
def aider(): ...
if __name__ == "__main__":        # exécuté seulement si on lance "python outils.py"
    aider()                       # pas quand un autre fichier fait "import outils"
´´´

### Environnements virtuels : un par projet
Deux projets peuvent avoir besoin de deux versions différentes d'une même bibliothèque. Un **environnement virtuel** isole les dépendances de chaque projet.
´´´bash
python -m venv .venv
source .venv/bin/activate          # Windows : .venv\Scripts\activate
pip install fastapi
pip freeze > requirements.txt      # figer les versions
pip install -r requirements.txt    # réinstaller ailleurs
´´´
Outils modernes : **uv** ou **Poetry** (gestion des dépendances et du verrouillage des versions dans ´pyproject.toml´).

>! N'installez pas les paquets d'un projet dans le Python du système, et ne versionnez pas le dossier ´.venv´ (ajoutez-le au ´.gitignore´).

### Annotations de type
Python est typé **dynamiquement**, mais on peut annoter le code. Python ne les vérifie pas à l'exécution ; des outils (**mypy**, **pyright**, votre éditeur) le font avant.
´´´python
def moyenne(notes: list[float]) -> float | None:
    return sum(notes) / len(notes) if notes else None

from typing import TypedDict, Optional
class Utilisateur(TypedDict):
    nom: str
    email: Optional[str]
´´´
Les annotations servent de documentation, améliorent l'autocomplétion et attrapent des bugs. FastAPI et Pydantic s'en servent même pour valider les données reçues.

### Style et qualité
- **PEP 8** : 4 espaces, ´snake_case´ pour les fonctions et variables, ´PascalCase´ pour les classes, ´MAJUSCULES´ pour les constantes, lignes raisonnables.
- Outils : **ruff** (analyse et formatage, très rapide), **black** (formatage), **mypy** (types), **pytest** (tests).
- **Docstrings** : ´"""Ce que fait la fonction."""´ juste sous le ´def´.

### Python côté backend
| Besoin | Outils |
|---|---|
| API web | **FastAPI** (moderne, async, typé), **Flask** (minimaliste), **Django** (complet : ORM, admin, auth) |
| Base de données | SQLAlchemy, ORM Django, psycopg |
| Validation | Pydantic |
| Tâches de fond | Celery, RQ |
| Données | pandas, NumPy |

### Asynchrone en bref
´async def´ / ´await´ permettent de gérer des milliers de connexions réseau simultanées sur un seul fil d'exécution : pendant qu'une requête attend la base de données, une autre avance.
´´´python
import asyncio
async def charger(i):
    await asyncio.sleep(1)        # simule un appel réseau
    return i
async def main():
    resultats = await asyncio.gather(*(charger(i) for i in range(10)))   # ~1 s au total, pas 10
asyncio.run(main())
´´´

>+ Un venv par projet, dépendances figées. ´if __name__ == "__main__"´. Annotations de type + mypy. PEP 8, ruff, pytest. FastAPI / Django / Flask pour le web ; ´async/await´ pour les entrées-sorties concurrentes.
` },
  ]);
})();
