(function () {
  const R = String.raw;

  RD.module({
    id: 'ds', track: 'fonda', title: 'Structures de données',
    intro: 'Choisir la bonne structure de données, c\'est souvent passer d\'un programme lent à un programme instantané. Ce module révise leur fonctionnement, leurs coûts et leurs cas d\'usage. Les exercices de code correspondants se trouvent dans les catégories « Structures de données » des modules de logique (Python, Java, JavaScript, Dart).',
    cours: R`
## Vue d'ensemble
| Structure | Accès par indice | Recherche | Insertion / suppression | Usage typique |
|---|---|---|---|---|
| Tableau dynamique (list, ArrayList) | O(1) | O(n) | O(1) amorti en fin, O(n) ailleurs | séquence ordonnée |
| Liste chaînée | O(n) | O(n) | O(1) si on a le nœud | insertions fréquentes au milieu, files |
| Pile (LIFO) | — | — | push/pop O(1) | annuler, parenthèses, récursivité, DFS |
| File (FIFO) | — | — | enfiler/défiler O(1) | tâches, BFS, tampon |
| Table de hachage (dict, HashMap, Map) | — | O(1) moyen | O(1) moyen | dictionnaire, comptage, cache, déduplication |
| Ensemble (set) | — | O(1) moyen | O(1) moyen | appartenance, doublons |
| Arbre binaire de recherche équilibré (TreeMap) | — | O(log n) | O(log n) | données triées, intervalles |
| Tas binaire (heapq, PriorityQueue) | — | min O(1) | O(log n) | file de priorité, top-k, Dijkstra |
| Graphe (liste d'adjacence) | — | — | — | réseaux, dépendances, chemins |

## Tableaux
Cases **contiguës** en mémoire : l'adresse de l'élément i se calcule directement (O(1)). Un tableau dynamique double sa capacité quand il est plein : l'ajout en fin coûte O(1) **amorti**. Insérer au début décale tous les éléments : O(n).

## Listes chaînées
Chaque nœud contient une valeur et une référence vers le suivant (et le précédent si doublement chaînée). Pas d'accès direct par indice. Utile pour une file (´collections.deque´, ´LinkedList´).

## Hachage
Une fonction de hachage transforme la clé en indice d'un tableau de « seaux ». Deux clés au même indice = **collision** (gérée par chaînage ou adressage ouvert). Pire cas O(n) si tout collisionne. Les clés doivent être **immuables** et cohérentes : en Java, redéfinir ´equals´ **et** ´hashCode´.

## Arbres
- **Arbre binaire de recherche (ABR)** : gauche < nœud < droite. Recherche O(hauteur) : O(log n) s'il est équilibré (AVL, rouge-noir), O(n) s'il dégénère en liste (insertion de valeurs déjà triées).
- Parcours : **préfixe** (nœud, gauche, droite), **infixe** (gauche, nœud, droite : donne l'ordre trié d'un ABR), **suffixe** (gauche, droite, nœud), **en largeur** (niveau par niveau, avec une file).
- **Tas binaire** : arbre presque complet stocké dans un tableau ; le parent est ≤ à ses enfants (tas min). Enfants de i : 2i+1 et 2i+2.
- **Trie** : arbre de préfixes pour l'autocomplétion.

## Graphes
Sommets + arêtes (orientées ou non, pondérées ou non). Représentations : **liste d'adjacence** (mémoire O(V+E), idéale pour les graphes creux) ou **matrice d'adjacence** (O(V²), test d'arête en O(1)).
- **BFS** (largeur, file) : plus court chemin en nombre d'arêtes.
- **DFS** (profondeur, pile ou récursion) : composantes connexes, détection de cycles, tri topologique.
- **Dijkstra** (tas) : plus court chemin avec poids positifs. **Union-Find** : composantes, Kruskal.
`,
    exercises: [
      { title: 'Pile ou file', lvl: 1, q: 'La fonction « Annuler » (Ctrl+Z) d\'un éditeur s\'implémente naturellement avec :', opts: ['une file', 'une pile', 'une table de hachage', 'un tas'], ans: 1, explain: 'Dernière action effectuée = première annulée : LIFO.' },
      { title: 'File d\'attente', lvl: 1, q: 'Une imprimante traite les documents dans l\'ordre d\'arrivée. Structure ?', opts: ['Pile', 'File (FIFO)', 'Arbre', 'Ensemble'], ans: 1, explain: 'Premier arrivé, premier servi.' },
      { title: 'Accès par indice', lvl: 1, q: 'Pourquoi l\'accès ´t[i]´ dans un tableau est-il en O(1) ?', opts: ['Le tableau est trié', 'Les éléments sont contigus en mémoire : adresse = début + i × taille', 'Grâce au hachage', 'Le processeur met tout en cache'], ans: 1, explain: 'Une liste chaînée, elle, doit suivre i pointeurs.' },
      { title: 'Insertion en tête', lvl: 1, q: 'Quel est le coût de l\'insertion au **début** d\'un tableau dynamique de n éléments ?', opts: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], ans: 2, explain: 'Tous les éléments sont décalés d\'une case. Pour des ajouts aux deux bouts, utilisez une ´deque´.' },
      { title: 'Amorti', lvl: 2, q: 'Que signifie « l\'ajout en fin de tableau dynamique est en O(1) **amorti** » ?', opts: ['Chaque ajout est toujours O(1)', 'Un ajout coûte parfois O(n) (redimensionnement), mais le coût moyen sur une longue suite d\'ajouts est constant', 'Le coût diminue avec le temps', 'L\'ajout est gratuit'], ans: 1,
        explain: 'En doublant la capacité, les copies totales pour n ajouts sont ≤ 2n.' },
      { title: 'Recherche de doublons', lvl: 1, q: 'Pour savoir si une liste de n éléments contient un doublon, quelle approche est la plus rapide ?', opts: ['Comparer chaque paire : O(n²)', 'Parcourir en ajoutant dans un ensemble (set) : O(n)', 'Trier à chaque élément', 'Une pile'], ans: 1, explain: 'Trier puis comparer les voisins donne O(n log n) sans mémoire supplémentaire.' },
      { title: 'Collision', lvl: 2, q: 'Qu\'est-ce qu\'une collision dans une table de hachage ?', opts: ['Deux clés identiques', 'Deux clés différentes qui tombent dans le même seau', 'Un dépassement de mémoire', 'Une clé null'], ans: 1, explain: 'Gérée par chaînage (liste par seau) ou adressage ouvert (chercher la case libre suivante).' },
      { title: 'Clé de dictionnaire', lvl: 2, q: 'Pourquoi une liste Python ne peut-elle pas être une clé de ´dict´ ?', opts: ['Elle est trop grande', 'Elle est mutable : son hash pourrait changer après insertion', 'Python l\'interdit pour les nombres', 'Elle n\'est pas triée'], ans: 1, explain: 'Utilisez un tuple (immuable) : ´d[(x, y)] = …´.' },
      { title: 'equals et hashCode', lvl: 2, q: 'En Java, on redéfinit ´equals´ dans ´Point´ mais pas ´hashCode´. Conséquence ?', opts: ['Aucune', 'Deux points égaux peuvent aller dans des seaux différents : ´HashSet´ contiendra des doublons, ´contains´ échouera', 'Erreur de compilation', 'Le programme est plus rapide'], ans: 1, explain: 'Contrat : a.equals(b) ⇒ a.hashCode() == b.hashCode().' },
      { title: 'ABR : parcours trié', lvl: 2, q: 'Quel parcours d\'un arbre binaire de recherche donne les valeurs dans l\'ordre croissant ?', opts: ['Préfixe', 'Infixe', 'Suffixe', 'En largeur'], ans: 1, explain: 'Gauche (plus petits), nœud, droite (plus grands).' },
      { title: 'ABR dégénéré', lvl: 2, q: 'On insère 1, 2, 3, …, 1000 dans un ABR **non équilibré**. Coût d\'une recherche ?', opts: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], ans: 2, explain: 'L\'arbre devient une liste. Les arbres équilibrés (AVL, rouge-noir, utilisés par TreeMap) garantissent O(log n).' },
      { title: 'Hauteur', lvl: 2, kind: 'text', q: 'Hauteur minimale (en nombre de niveaux) d\'un arbre binaire contenant 1000 nœuds ?', ans: ['10'], explain: 'Un arbre binaire complet de h niveaux contient au plus 2^h − 1 nœuds : 2^10 − 1 = 1023 ≥ 1000.' },
      { title: 'Parcours préfixe', lvl: 2, kind: 'text', q: 'Donnez le parcours **préfixe** de cet arbre (lettres sans espace).', code: '      A\n     / \\\n    B   C\n   / \\   \\\n  D   E   F', codeLang: 'text',
        ans: ['ABDECF', 'A B D E C F'], explain: 'Nœud, puis sous-arbre gauche, puis droit : A, B, D, E, C, F. (Infixe : DBEACF ; suffixe : DEBFCA ; largeur : ABCDEF.)' },
      { title: 'Tas binaire', lvl: 2, q: 'Pour obtenir rapidement les 10 plus grandes valeurs d\'un flux de millions de nombres, on utilise :', opts: ['Un tri complet', 'Un tas min de taille 10', 'Une pile', 'Une liste chaînée'], ans: 1, explain: 'On garde les 10 meilleurs ; si une valeur dépasse le minimum du tas, on la remplace. O(n log 10).' },
      { title: 'Indices du tas', lvl: 2, kind: 'text', q: 'Dans un tas stocké dans un tableau (indices à partir de 0), quel est l\'indice du **parent** de l\'élément d\'indice 9 ?', ans: ['4'], explain: 'Parent de i = ⌊(i − 1) / 2⌋ = ⌊8/2⌋ = 4. Enfants de i : 2i + 1 et 2i + 2.' },
      { title: 'Trie', lvl: 2, q: 'Quelle structure est la plus adaptée à l\'autocomplétion (mots commençant par un préfixe) ?', opts: ['Table de hachage', 'Trie (arbre de préfixes)', 'Pile', 'File'], ans: 1, explain: 'On descend une lettre à la fois : O(longueur du préfixe), puis on énumère le sous-arbre.' },
      { title: 'Représenter un graphe', lvl: 2, q: 'Un réseau social de 10 millions d\'utilisateurs ayant ~200 amis chacun. Représentation ?', opts: ['Matrice d\'adjacence', 'Liste d\'adjacence', 'Un tableau trié', 'Une pile'], ans: 1, explain: 'Matrice : 10^14 cases, presque toutes vides. Liste : proportionnelle au nombre d\'arêtes.' },
      { title: 'BFS ou DFS', lvl: 2, q: 'Pour trouver le plus court chemin (en nombre d\'étapes) dans un labyrinthe, on utilise :', opts: ['DFS', 'BFS', 'Un tri', 'Une recherche dichotomique'], ans: 1, explain: 'BFS explore par distance croissante : le premier chemin trouvé est le plus court.' },
      { title: 'Structure du BFS', lvl: 1, q: 'Quelle structure le parcours en largeur (BFS) utilise-t-il ?', opts: ['Une pile', 'Une file', 'Un tas', 'Un ensemble seulement'], ans: 1, explain: 'Plus un ensemble des sommets déjà visités. Le DFS itératif utilise une pile.' },
      { title: 'Tri topologique', lvl: 3, q: 'Pour ordonner des tâches qui dépendent les unes des autres (compiler des modules), on utilise :', opts: ['Dijkstra', 'Un tri topologique sur un graphe orienté acyclique', 'Un tri rapide', 'Un BFS sur un graphe non orienté'], ans: 1, explain: 'Algorithme de Kahn (file des sommets sans prédécesseur) ou DFS. Un cycle rend l\'ordre impossible.' },
      { title: 'Dijkstra', lvl: 3, q: 'Dans quel cas l\'algorithme de Dijkstra donne-t-il un résultat faux ?', opts: ['Graphe orienté', 'Arêtes de poids négatif', 'Graphe non connexe', 'Plus de 1000 sommets'], ans: 1, explain: 'Avec des poids négatifs, on utilise Bellman-Ford.' },
      { title: 'Union-Find', lvl: 3, q: 'Quelle structure permet de savoir très rapidement si deux éléments sont dans le même groupe, en fusionnant des groupes au fil du temps ?', opts: ['Union-Find (ensembles disjoints)', 'Pile', 'Trie', 'Liste chaînée'], ans: 0, explain: 'Avec compression de chemin et union par rang : quasi O(1) par opération. Utilisé par Kruskal.' },
      { title: 'Cache LRU', lvl: 3, q: 'Un cache LRU (O(1) pour lire et insérer) combine :', opts: ['Une pile et une file', 'Une table de hachage et une liste doublement chaînée', 'Deux tableaux triés', 'Un tas et un arbre'], ans: 1, explain: 'La table trouve le nœud ; la liste ordonne par récence (déplacer en tête, retirer en queue). ´OrderedDict´ / ´LinkedHashMap´ le font pour vous.' },
      { title: 'Structure adaptée', lvl: 2, q: 'Vous devez vérifier des millions de fois si un identifiant fait partie d\'une liste noire de 100 000 identifiants. Le meilleur choix :', opts: ['Une liste et ´in´', 'Un ensemble (set / HashSet)', 'Une liste triée et une boucle', 'Une pile'], ans: 1, explain: 'O(1) par test au lieu de O(n).' },
      { title: 'Parenthèses', lvl: 2, q: 'Pour vérifier qu\'une expression ´{[()()]}´ est bien parenthésée, on utilise :', opts: ['Une file', 'Une pile', 'Un tas', 'Un compteur unique suffit toujours'], ans: 1, explain: 'On empile les ouvrantes ; chaque fermante doit correspondre au sommet. Un compteur ne distingue pas ´([)]´.' },
    ],
  });

  RD.module({
    id: 'complexite', track: 'fonda', title: 'Complexité algorithmique (Big-O)',
    intro: 'Estimer comment le temps (et la mémoire) d\'un algorithme évolue quand la taille des données augmente : un savoir indispensable en entretien technique comme en production.',
    cours: R`
## La notation O
O(f(n)) décrit la **croissance** du coût dans le pire cas quand n devient grand. On garde le terme dominant et on supprime les constantes : 3n² + 5n + 100 → **O(n²)**.

| Complexité | Nom | n = 1 000 | Exemple |
|---|---|---|---|
| O(1) | constante | 1 | accès ´t[i]´, ´dict[k]´ |
| O(log n) | logarithmique | ~10 | recherche dichotomique |
| O(n) | linéaire | 1 000 | parcours, somme, max |
| O(n log n) | quasi linéaire | ~10 000 | tri efficace (fusion, Timsort) |
| O(n²) | quadratique | 1 000 000 | deux boucles imbriquées, tri à bulles |
| O(2ⁿ) | exponentielle | astronomique | sous-ensembles, Fibonacci récursif naïf |
| O(n!) | factorielle | — | toutes les permutations |

Ordre de grandeur : un ordinateur fait ~10⁸ opérations simples par seconde. Pour n = 10⁵, O(n²) = 10¹⁰ → trop lent ; O(n log n) ≈ 1,7·10⁶ → instantané.

## Règles de calcul
- Instructions **successives** : on additionne, puis on garde le maximum. O(n) + O(n²) = O(n²).
- Boucles **imbriquées** : on multiplie. Deux boucles de n → O(n²) ; une boucle de n et une de m → O(n·m).
- Boucle où i **double** (ou est divisé par 2) à chaque tour → O(log n).
- Récursivité : nombre d'appels × coût par appel. Diviser pour régner : T(n) = 2T(n/2) + O(n) → O(n log n).
- Attention aux opérations « cachées » : ´x in liste´ (O(n)), ´liste.insert(0, x)´ (O(n)), concaténation de chaînes dans une boucle, ´slice´ (copie).

## Meilleur, moyen, pire cas
Tri rapide : O(n log n) en moyenne, O(n²) au pire (pivot mal choisi). Table de hachage : O(1) en moyenne, O(n) au pire. Sauf mention contraire, on parle du pire cas.

## Complexité en espace
Mémoire supplémentaire utilisée : O(1) (quelques variables), O(n) (copie, ensemble, mémoïsation), pile d'appels récursifs (profondeur de la récursion).

## Améliorer un algorithme
- Remplacer une recherche linéaire répétée par un **ensemble / dictionnaire** (O(n²) → O(n)).
- **Trier** d'abord puis utiliser la dichotomie ou deux pointeurs.
- **Mémoïser** / programmation dynamique pour éviter de recalculer (exponentiel → polynomial).
- Fenêtre glissante, sommes préfixes, tas pour le top-k.
`,
    exercises: [
      { title: 'Boucle simple', lvl: 1, kind: 'text', q: 'Complexité en temps (notation O) ?', code: 'def somme(t):\n    s = 0\n    for x in t:\n        s += x\n    return s', codeLang: 'python', ans: ['O(n)', 'n'], explain: 'Un passage sur les n éléments.' },
      { title: 'Boucles imbriquées', lvl: 1, kind: 'text', q: 'Complexité en temps ?', code: 'for i in range(n):\n    for j in range(n):\n        print(i, j)', codeLang: 'python', ans: ['O(n^2)', 'O(n²)', 'O(n*n)', 'n^2', 'n²'], explain: 'n × n itérations.' },
      { title: 'Triangle', lvl: 2, kind: 'text', q: 'Complexité en temps ?', code: 'for i in range(n):\n    for j in range(i):\n        compter += 1', codeLang: 'python', ans: ['O(n^2)', 'O(n²)', 'O(n*n)', 'n^2', 'n²'], explain: '0 + 1 + … + (n−1) = n(n−1)/2 → on supprime la constante 1/2 : O(n²).' },
      { title: 'Divisions par 2', lvl: 2, kind: 'text', q: 'Complexité en temps ?', code: 'i = n\nwhile i > 1:\n    i = i // 2', codeLang: 'python', ans: ['O(log n)', 'O(logn)', 'log n', 'O(log(n))'], explain: 'Le nombre de divisions par 2 avant d\'atteindre 1 est log₂(n).' },
      { title: 'Boucles successives', lvl: 1, kind: 'text', q: 'Complexité en temps ?', code: 'for x in t:          # n éléments\n    traiter(x)        # O(1)\nfor x in t:\n    for y in t:\n        comparer(x, y)  # O(1)', codeLang: 'python', ans: ['O(n^2)', 'O(n²)', 'n^2', 'n²'], explain: 'O(n) + O(n²) = O(n²) : le terme dominant l\'emporte.' },
      { title: 'Deux tailles', lvl: 2, kind: 'text', q: 'Complexité en temps (n = len(a), m = len(b)) ?', code: 'for x in a:\n    for y in b:\n        if x == y:\n            print(x)', codeLang: 'python', ans: ['O(n*m)', 'O(nm)', 'O(n×m)', 'O(n * m)', 'O(m*n)', 'O(mn)'], explain: 'On ne peut pas écrire O(n²) : les deux tailles sont indépendantes.' },
      { title: 'Opération cachée', lvl: 2, q: 'Quelle est la complexité de ce code Python ?\n\n´´´python\nvus = []\nfor x in t:\n    if x not in vus:\n        vus.append(x)\n´´´', opts: ['O(n)', 'O(n log n)', 'O(n²)', 'O(1)'], ans: 2,
        explain: '´x not in vus´ parcourt la liste : O(n) à chaque tour. Avec ´vus = set()´ on obtient O(n).' },
      { title: 'Recherche dichotomique', lvl: 1, q: 'Combien de comparaisons au maximum pour trouver un élément par dichotomie dans un tableau trié d\'un million d\'éléments ?', opts: ['~20', '~1 000', '~500 000', '1 000 000'], ans: 0, explain: '2²⁰ ≈ 10⁶ : log₂(10⁶) ≈ 20.' },
      { title: 'Tri', lvl: 1, q: 'Quelle est la meilleure complexité possible (pire cas) pour un tri **par comparaisons** ?', opts: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], ans: 1, explain: 'Borne inférieure prouvée. Le tri par dénombrement peut faire O(n + k) car il ne compare pas.' },
      { title: 'Comparer les tris', lvl: 2, q: 'Associez correctement : tri à bulles / tri fusion / tri rapide (pire cas).', opts: ['O(n²) / O(n log n) / O(n²)', 'O(n log n) / O(n²) / O(n log n)', 'O(n) / O(n log n) / O(n log n)', 'O(n²) / O(n²) / O(n²)'], ans: 0,
        explain: 'Le tri rapide est O(n log n) en moyenne mais O(n²) dans le pire cas. Le tri fusion est toujours O(n log n) mais utilise O(n) de mémoire.' },
      { title: 'Fibonacci récursif', lvl: 2, q: 'Complexité de ´fib(n) = fib(n-1) + fib(n-2)´ sans mémoïsation ?', opts: ['O(n)', 'O(n²)', 'O(2ⁿ) (exponentielle)', 'O(log n)'], ans: 2, explain: 'Chaque appel en génère deux. Avec mémoïsation ou une boucle : O(n).' },
      { title: 'Mémoïsation', lvl: 2, q: 'Que coûte la mémoïsation de Fibonacci en **mémoire** ?', opts: ['O(1)', 'O(n)', 'O(n²)', 'O(2ⁿ)'], ans: 1, explain: 'On stocke n résultats. La version itérative avec deux variables est O(1) en espace.' },
      { title: 'Diviser pour régner', lvl: 3, q: 'Un algorithme coupe le problème en 2 moitiés, se rappelle sur chacune et fusionne en O(n). Complexité ?', opts: ['O(n)', 'O(n log n)', 'O(n²)', 'O(log n)'], ans: 1, explain: 'log n niveaux de récursion, O(n) de travail par niveau (théorème maître : T(n) = 2T(n/2) + n).' },
      { title: 'Une seule moitié', lvl: 3, q: 'Et s\'il ne se rappelle que sur **une** moitié avec un travail O(1) par appel (T(n) = T(n/2) + 1) ?', opts: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], ans: 1, explain: 'C\'est exactement la recherche dichotomique.' },
      { title: 'Sous-ensembles', lvl: 2, q: 'Combien de sous-ensembles a un ensemble de n éléments ?', opts: ['n', 'n²', '2ⁿ', 'n!'], ans: 2, explain: 'Chaque élément est pris ou non : 2 × 2 × … × 2. Énumérer toutes les permutations coûte n!.' },
      { title: 'Ordre de grandeur', lvl: 2, q: 'n = 100 000. Quelle complexité reste raisonnable (environ une seconde ou moins) ?', opts: ['O(n²)', 'O(n log n)', 'O(2ⁿ)', 'O(n³)'], ans: 1, explain: 'n² = 10¹⁰ opérations ≈ 100 s ; n log n ≈ 1,7·10⁶.' },
      { title: 'Constantes', lvl: 1, q: 'Pourquoi O(3n + 50) s\'écrit-il O(n) ?', opts: ['Parce que 3 et 50 sont petits', 'Parce que O décrit la croissance pour n grand : les constantes multiplicatives et additives ne changent pas l\'allure', 'C\'est une approximation fausse', 'Parce que n est toujours grand'], ans: 1,
        explain: 'En pratique les constantes comptent quand même (cache, langage) : à complexité égale, on mesure.' },
      { title: 'Deux pointeurs', lvl: 2, q: 'Dans un tableau **trié**, trouver deux nombres dont la somme vaut k avec deux indices qui se rapprochent coûte :', opts: ['O(n²)', 'O(n)', 'O(n log n)', 'O(1)'], ans: 1, explain: 'Chaque étape avance un des deux indices : au plus n étapes. Sans tri : une table de hachage donne aussi O(n).' },
      { title: 'Sommes préfixes', lvl: 2, q: 'On doit répondre à 10⁵ questions « somme de t[a..b] ? » sur un tableau de 10⁵ éléments. Meilleure approche ?', opts: ['Calculer chaque somme avec une boucle : O(n) par question', 'Précalculer les sommes préfixes une fois (O(n)), puis chaque réponse en O(1)', 'Trier le tableau', 'Utiliser une pile'], ans: 1, explain: 'somme(a..b) = P[b+1] − P[a]. Total O(n + q) au lieu de O(n·q).' },
      { title: 'Espace de la récursion', lvl: 2, q: 'Une fonction récursive qui descend n niveaux (factorielle) utilise en mémoire :', opts: ['O(1)', 'O(n) à cause de la pile d\'appels', 'O(log n)', 'O(n²)'], ans: 1, explain: 'D\'où le risque de dépassement de pile (RecursionError, StackOverflowError) pour n grand.' },
      { title: 'Structures et coûts', lvl: 2, q: 'Lesquelles de ces opérations sont en O(1) en moyenne ?', opts: ['´d[k]´ dans un dictionnaire', '´x in ensemble´', '´liste.append(x)´', '´liste.insert(0, x)´'], ans: [0, 1, 2], explain: '´insert(0, x)´ décale tous les éléments : O(n).' },
      { title: 'Chaînes dans une boucle', lvl: 3, q: 'En Java, construire une chaîne avec ´s = s + mot´ dans une boucle de n mots coûte :', opts: ['O(n)', 'O(n²) (copie de la chaîne à chaque tour)', 'O(log n)', 'O(1)'], ans: 1, explain: 'Les chaînes sont immuables. ´StringBuilder´ (Java), ´\'\'.join(...)´ (Python), ´tableau.join(\'\')´ (JS) donnent O(n).' },
      { title: 'Analyse', lvl: 3, kind: 'text', q: 'Complexité en temps ?', code: 'i = 1\nwhile i < n:\n    for j in range(n):\n        faire(j)   # O(1)\n    i *= 2', codeLang: 'python', ans: ['O(n log n)', 'O(nlogn)', 'n log n', 'O(n*log n)', 'O(n log(n))'], explain: 'La boucle externe fait log n tours, l\'interne n : O(n log n).' },
      { title: 'Amélioration', lvl: 3, q: 'Un algorithme cherche, pour chaque élément, s\'il existe un autre élément égal à ´k - x´ avec une boucle interne. Comment passer de O(n²) à O(n) ?', opts: ['Paralléliser', 'Stocker les éléments déjà vus dans un ensemble et tester ´k - x in vus´', 'Utiliser une récursion', 'Ce n\'est pas possible'], ans: 1, explain: 'C\'est le problème « two sum ».' },
      { title: 'Lequel est le plus rapide ?', lvl: 1, q: 'Pour n très grand, classez du plus rapide au plus lent : O(n²), O(log n), O(n log n), O(n), O(2ⁿ).', opts: ['O(log n) < O(n) < O(n log n) < O(n²) < O(2ⁿ)', 'O(n) < O(log n) < O(n²) < O(n log n) < O(2ⁿ)', 'O(2ⁿ) < O(n²) < O(n log n) < O(n) < O(log n)', 'O(log n) < O(n log n) < O(n) < O(2ⁿ) < O(n²)'], ans: 0, explain: 'À retenir par cœur.' },
    ],
  });
})();
