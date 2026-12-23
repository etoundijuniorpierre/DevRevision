/* Explications des corrigés des problèmes de logique partagés (core.js, core2.js).
 * Une explication par problème, valable pour tous les langages : l'idée, les étapes, le piège, le coût.
 */
(function () {
  const R = String.raw;
  RD.explain({
    // ---------------- core.js : les bases ----------------
    'max2': R`**Idée** : une seule comparaison suffit. Si ´a > b´, c'est ´a´ le plus grand, sinon c'est ´b´ (y compris quand ils sont égaux : on peut alors renvoyer l'un ou l'autre).

**À retenir** : une condition qui choisit entre deux valeurs s'écrit souvent avec l'opérateur ternaire (´a > b ? a : b´, ou ´a if a > b else b´ en Python).`,
    'pair': R`**Idée** : un nombre est pair quand le reste de sa division par 2 vaut 0, ce qu'on teste avec l'opérateur modulo ´%´.

**Piège** : pour un nombre négatif impair, ´n % 2´ vaut ´-1´ en Java, C, JS… (et ´1´ en Python). Tester ´n % 2 == 1´ pour « impair » échoue donc sur ´-3´. Tester ´n % 2 == 0´ fonctionne dans tous les langages.`,
    'abs': R`**Idée** : si le nombre est négatif, on renvoie son opposé ´-n´ ; sinon on le renvoie tel quel.

**Exemple** : ´-7´ → ´7´, ´4´ → ´4´, ´0´ → ´0´.`,
    'signe': R`**Idée** : trois cas qui s'excluent, donc une suite de conditions. On traite ´> 0´, puis ´< 0´ ; s'il ne reste rien d'autre, c'est forcément 0.

**Bonne pratique** : le dernier cas n'a pas besoin de test (´else´ ou ´return´ final) : c'est ce qui reste.`,
    'somme-n': R`**Idée** : un **accumulateur** ´total´ démarre à 0, et la boucle lui ajoute chaque entier de 1 à n.

**Piège** : la borne. En Python, ´range(1, n + 1)´ s'arrête **avant** ´n + 1´, donc inclut ´n´.

**Pour aller plus loin** : la formule de Gauss ´n × (n + 1) / 2´ donne le même résultat sans boucle, en temps constant.`,
    'fact': R`**Idée** : accumulateur **multiplicatif**, qui démarre donc à 1 (élément neutre de la multiplication), pas à 0.

On multiplie par 2, 3, … n. Pour ´n = 0´ ou ´1´, la boucle ne tourne pas et on renvoie 1, ce qui est correct (0! = 1).

**Piège** : 21! dépasse la capacité d'un ´long´ 64 bits ; 13! dépasse déjà un ´int´ 32 bits.`,
    'table': R`**Idée** : on construit une liste en parcourant i de 1 à 10 et en ajoutant ´n × i´.

En Python, la **compréhension de liste** ´[n * i for i in range(1, 11)]´ fait la boucle et l'ajout en une ligne ; en Java ou C on remplit un tableau de taille 10 à l'indice ´i - 1´.`,
    'fizzbuzz': R`**Idée** : pour chaque nombre, on choisit le texte à ajouter.

**Piège classique** : l'ordre des tests. Il faut tester « multiple de 15 » (3 **et** 5) **en premier** ; sinon 15 tomberait dans le cas « multiple de 3 » et donnerait ´"Fizz"´.

**À retenir** : dans une suite de ´if / else if´, mettez les cas les plus particuliers d'abord.`,
    'mention': R`**Idée** : une suite de seuils testés du plus haut au plus bas. Dès qu'une condition est vraie, on renvoie la mention : les tests suivants ne sont pas atteints.

C'est pour cela que ´note >= 14´ suffit pour « Bien » : si la note valait 16 ou plus, on serait déjà sorti au test précédent.

**Piège** : tester dans l'ordre croissant (´>= 10´ d'abord) donnerait « Passable » à tout le monde.`,
    'bissextile': R`**Idée** : traduire la règle mot pour mot en expression booléenne : (divisible par 4 **et** pas par 100) **ou** divisible par 400.

**Exemples** : 2024 → oui ; 1900 → non (divisible par 100 mais pas par 400) ; 2000 → oui (divisible par 400).

**Bonne pratique** : les parenthèses rendent la priorité entre ´and´ et ´or´ évidente.`,
    'nb-chiffres': R`**Idée** : diviser par 10 (division entière) enlève le dernier chiffre. On compte combien de divisions sont nécessaires pour arriver à 0.

**Piège** : 0 a un chiffre, mais la boucle ´while n > 0´ ne tourne pas pour 0 : il faut le traiter à part.

**Coût** : autant de tours que de chiffres, soit O(log n).`,
    'somme-chiffres': R`**Idée** : deux opérations à connaître par cœur :
- ´n % 10´ donne le **dernier chiffre** ;
- ´n // 10´ (division entière) **retire** le dernier chiffre.

On répète jusqu'à ce que ´n´ vaille 0. Pour 123 : on ajoute 3, puis 2, puis 1 → 6.`,
    'inverser-nb': R`**Idée** : on « décale » le résultat d'un chiffre vers la gauche (´r * 10´) et on y ajoute le dernier chiffre de ´n´.

Pour 123 : r = 3, puis 32, puis 321. Les zéros finaux disparaissent naturellement (1230 → 321), car ´0 * 10 + 0 = 0´.`,
    'puissance': R`**Idée** : multiplier ´exp´ fois par ´base´, en partant de 1. Pour ´exp = 0´, la boucle ne tourne pas et on renvoie 1 (tout nombre puissance 0 vaut 1).

**Pour aller plus loin** : l'exponentiation rapide (on élève au carré quand l'exposant est pair) ramène le coût de O(exp) à O(log exp).`,
    'premier': R`**Idée** : on cherche un diviseur entre 2 et √n. S'il y en a un, le nombre n'est pas premier.

**Pourquoi s'arrêter à √n** : si ´n = a × b´ avec ´a ≤ b´, alors ´a ≤ √n´. Un diviseur plus grand que √n aurait un « partenaire » plus petit déjà testé. La condition ´i * i <= n´ évite le calcul de racine.

**Piège** : 0 et 1 ne sont pas premiers, on les écarte d'abord.`,
    'pgcd': R`**Idée** : l'algorithme d'Euclide repose sur ´pgcd(a, b) = pgcd(b, a mod b)´. On remplace le couple jusqu'à ce que le second nombre vaille 0 : le premier est alors le PGCD.

**Exemple** : (48, 18) → (18, 12) → (12, 6) → (6, 0) → 6.

**Coût** : très rapide, O(log min(a, b)).`,
    'ppcm': R`**Idée** : on utilise la relation ´ppcm(a, b) × pgcd(a, b) = a × b´. On calcule donc le PGCD (Euclide), puis ´a / pgcd × b´.

**Bonne pratique** : diviser **avant** de multiplier (´a // x * b´) évite de dépasser la capacité des entiers quand a et b sont grands.`,
    'fibo': R`**Idée** : on ne garde que les **deux derniers termes** ´a´ et ´b´. À chaque tour, le couple devient ´(b, a + b)´. Après n tours, ´a´ vaut F(n).

**Pourquoi pas la récursion** : ´fibo(n - 1) + fibo(n - 2)´ recalcule les mêmes valeurs des milliards de fois (coût exponentiel). La boucle est en O(n).

**Piège** : en Java/C, F(50) dépasse un ´int´ : il faut un ´long´.`,
    'diviseurs': R`**Idée** : tester chaque entier d de 1 à n et compter ceux pour lesquels ´n % d == 0´.

**Pour aller plus loin** : les diviseurs vont par paires (d et n / d). En ne parcourant que jusqu'à √n et en comptant 2 par paire (1 seul si d × d = n), on passe de O(n) à O(√n).`,
    'parfait': R`**Idée** : additionner les diviseurs **stricts** (de 1 à n - 1) et comparer la somme à n.

**Exemples** : 6 = 1 + 2 + 3 et 28 = 1 + 2 + 4 + 7 + 14 sont parfaits.

**Piège** : 1 n'a aucun diviseur strict (somme 0), il n'est pas parfait. Le cas ´n < 2´ est donc traité à part.`,
    'binaire': R`**Idée** : divisions successives par 2. Le reste (´n % 2´) donne le bit de poids faible ; on le place **devant** les bits déjà trouvés, puis on divise n par 2.

**Exemple** : 10 → reste 0 (n = 5) → reste 1 (n = 2) → reste 0 (n = 1) → reste 1 (n = 0) : ´"1010"´.

**Piège** : 0 doit donner ´"0"´ et pas une chaîne vide.`,
    'bin-dec': R`**Idée** : lire les bits de gauche à droite. À chaque bit, on décale la valeur d'un rang (´× 2´) puis on ajoute le bit.

**Exemple** : ´"1010"´ → 1 → 2 → 5 → 10.

C'est la même méthode que ´r * 10 + chiffre´ en base 10 : seule la base change.`,
    'fahrenheit': R`**Idée** : appliquer la formule ´F = C × 9 / 5 + 32´.

**Piège** : en Java, C ou C#, ´9 / 5´ entre deux entiers vaut **1** (division entière). Écrivez ´c * 9 / 5´ avec ´c´ décimal, ou ´9.0 / 5´. Vérification : 100 °C → 212 °F, 0 °C → 32 °F.`,
    'triangle': R`**Idée** : on vérifie d'abord la **validité** (côtés positifs et inégalité triangulaire : chaque côté est strictement plus petit que la somme des deux autres). Ensuite seulement, on classe.

**Ordre des tests** : équilatéral (3 côtés égaux) **avant** isocèle (au moins 2 égaux), sinon un triangle équilatéral serait déclaré isocèle.

**À retenir** : on élimine les cas invalides en premier (« clause de garde »).`,
    'inverser': R`**Idée** : parcourir la chaîne de la fin vers le début. En Python, la tranche ´s[::-1]´ (pas de -1) le fait directement.

Dans les autres langages : ´new StringBuilder(s).reverse()´ (Java), ´s.split("").reverse().join("")´ (JS), ou une boucle qui ajoute les caractères de l'indice ´n - 1´ à 0.`,
    'palindrome': R`**Idée** : on **nettoie** d'abord (on garde seulement lettres et chiffres, en minuscules), puis on compare le texte nettoyé à son inverse.

**Exemple** : ´"Ésope reste ici et se repose"´ devient ´"ésoperesteicietserepose"´, identique à l'envers.

**Variante économe** : deux indices, l'un au début et l'autre à la fin, qui avancent l'un vers l'autre en sautant les caractères ignorés.`,
    'voyelles': R`**Idée** : mettre le texte en minuscules (pour gérer les majuscules) et compter les caractères qui appartiennent à ´"aeiouy"´.

**Bonne pratique** : tester l'appartenance à une chaîne ou à un ensemble de voyelles est plus lisible qu'une longue condition ´c == 'a' || c == 'e' || …´.`,
    'capitaliser': R`**Idée** : découper la phrase en mots, transformer chaque mot (première lettre en majuscule, le reste en minuscules), puis recoller avec un espace.

**Piège** : un mot vide (deux espaces consécutifs) ne doit pas faire planter le programme. ´m[:1]´ renvoie ´""´ au lieu de provoquer une erreur, contrairement à ´m[0]´.`,
    'mots': R`**Idée** : un mot est une suite de caractères non-espaces. ´split()´ **sans argument** en Python découpe sur n'importe quel nombre d'espaces et ignore ceux du début et de la fin.

**Piège** : ´split(" ")´ produirait des chaînes vides entre deux espaces. En Java, on écrit ´s.trim().split("\\s+")´, en traitant à part la chaîne vide.`,
    'anagramme': R`**Idée** : deux mots sont anagrammes si, une fois nettoyés (sans espaces, en minuscules), leurs lettres **triées** sont identiques.

**Exemple** : « chien » et « niche » donnent tous deux ´c e h i n´.

**Variante en O(n)** : compter les lettres de chaque mot dans un dictionnaire et comparer les deux comptes.`,
    'compresser': R`**Idée** : parcourir la chaîne en mémorisant le caractère courant et le nombre de répétitions. Quand le caractère change, on écrit le couple (caractère, compte) et on repart à 1.

**Piège** : ne pas oublier d'écrire le **dernier groupe** après la boucle, et traiter la chaîne vide.

**Bonne pratique** : accumuler les morceaux dans une liste puis faire ´join´ est plus efficace que des concaténations répétées.`,
    'unique': R`**Idée** : deux passages.
1. Compter les occurrences de chaque caractère dans un dictionnaire.
2. Reparcourir la chaîne **dans l'ordre** et renvoyer le premier indice dont le compte vaut 1.

**Coût** : O(n), contre O(n²) si l'on recompte tout pour chaque caractère.`,
    'mot-long': R`**Idée** : garder le « meilleur mot vu jusqu'ici » et le remplacer seulement par un mot **strictement** plus long.

**Pourquoi strictement** : avec ´>=´, en cas d'égalité, on garderait le **dernier** mot au lieu du premier.`,
    'frequences': R`**Idée** : un dictionnaire sert de compteur. Pour chaque lettre a à z (après mise en minuscules), on incrémente sa valeur ; ´f.get(c, 0)´ renvoie 0 si la lettre n'a pas encore été vue.

**À retenir** : « compter des choses » se traduit presque toujours par un dictionnaire (´Map´ en Java, objet ou ´Map´ en JS).`,
    'cesar': R`**Idée** : convertir la lettre en position 0 à 25 (´ord(c) - 97´ pour les minuscules), ajouter k, revenir au début avec ´% 26´, puis reconvertir en lettre.

**Exemple** : ´z´ avec k = 3 → (25 + 3) % 26 = 2 → ´c´.

**Piège** : traiter majuscules et minuscules séparément (bases 65 et 97), et laisser intacts les autres caractères.`,
    'doublons-str': R`**Idée** : un **ensemble** retient les caractères déjà vus. On parcourt la chaîne et on n'ajoute au résultat que les caractères absents de l'ensemble.

**Coût** : O(n), car tester l'appartenance à un ensemble est quasi instantané. Tester ´c in resultat´ sur une liste serait en O(n²).`,
    'rotation-str': R`**Idée élégante** : toutes les rotations de ´a´ apparaissent dans ´a + a´. Par exemple ´"abcdeabcde"´ contient ´"cdeab"´.

Il faut aussi vérifier que les longueurs sont égales, sinon ´"ab"´ serait vu comme une rotation de ´"abc"´.`,
    'sous-chaine': R`**Idée** : tester **chaque position de départ** possible (de 0 à ´len(s) - len(motif)´) et comparer la tranche au motif.

**Pourquoi pas ´count´** : ´s.count(motif)´ ne compte pas les chevauchements (´"aaaa".count("aa")´ vaut 2, pas 3).

**Piège** : un motif vide est un cas à part, sinon on compterait toutes les positions.`,
    'snake': R`**Idée** : parcourir les caractères ; une majuscule devient ´_´ suivi de la même lettre en minuscule, les autres caractères restent tels quels.

**Exemple** : ´monNomDeVariable´ → ´mon_nom_de_variable´.`,
    'somme-tab': R`**Idée** : un accumulateur initialisé à 0, auquel on ajoute chaque élément.

C'est le schéma de base de presque tous les calculs sur une liste : **initialiser**, **parcourir**, **mettre à jour**, **renvoyer**.`,
    'moyenne': R`**Idée** : somme divisée par le nombre d'éléments.

**Pièges** :
- tableau vide : division par zéro, d'où le cas particulier ;
- en Java ou C, ´somme / n´ entre deux entiers donne un entier. Il faut convertir : ´(double) somme / n´.`,
    'maximum': R`**Idée** : on suppose que le premier élément est le maximum, puis on le remplace dès qu'on trouve plus grand.

**Piège** : initialiser à 0 serait faux pour un tableau de nombres négatifs (le maximum de ´[-5, -2]´ est -2, pas 0). On part toujours d'un élément du tableau.`,
    'indice-min': R`**Idée** : on garde l'**indice** du plus petit élément (et non sa valeur) et on compare ´nums[i] < nums[best]´.

**Pourquoi ´<´ et pas ´<=´** : on veut la **première** occurrence ; avec ´<=´, on retiendrait la dernière.`,
    'occurrences': R`**Idée** : un compteur, incrémenté à chaque élément égal à ´x´.

En Python, ´sum(1 for v in nums if v == x)´ (ou ´nums.count(x)´) fait la même chose en une ligne.`,
    'inverser-tab': R`**Idée** : construire un **nouveau** tableau en lisant l'original de la fin vers le début : l'élément d'indice i va à l'indice ´n - 1 - i´.

**Piège** : modifier le tableau reçu au lieu d'en créer un nouveau. L'énoncé demande un nouveau tableau ; ne pas modifier les données reçues est une bonne pratique.`,
    'est-trie': R`**Idée** : un tableau est trié si **chaque élément est inférieur ou égal à son voisin de droite**. Il suffit d'une seule paire en désordre pour répondre faux.

**Piège** : la boucle va jusqu'à ´n - 2´ (on compare i et i + 1), sinon on sort du tableau. Un tableau vide ou d'un seul élément est trié.`,
    'doublons': R`**Idée** : un ensemble ´vus´ pour savoir en O(1) si une valeur est déjà apparue, et une liste résultat pour **garder l'ordre** de première apparition.

**Piège** : convertir directement en ensemble (´set(nums)´) supprime bien les doublons mais **perd l'ordre**.`,
    'fusion': R`**Idée** : deux indices, un par tableau. À chaque étape, on prend le plus petit des deux éléments courants et on avance dans le tableau d'où il vient. Quand un tableau est épuisé, on recopie la fin de l'autre.

**Coût** : O(n + m), au lieu de O((n + m) log(n + m)) pour tout concaténer puis trier. C'est l'étape clé du **tri fusion**.`,
    'two-sum': R`**Idée** : pour chaque nombre x, on cherche son **complément** ´cible - x´ parmi les nombres déjà vus. Un dictionnaire valeur → indice répond en O(1).

**Ordre important** : on cherche le complément **avant** d'ajouter x, pour ne pas utiliser deux fois le même élément.

**Coût** : O(n) au lieu de O(n²) avec deux boucles imbriquées. C'est l'exemple type du compromis « mémoire contre temps ».`,
    'rotation': R`**Idée** : une rotation de k vers la droite revient à mettre les **k derniers éléments en tête**.

**Piège** : k peut dépasser la taille. Une rotation de n positions ne change rien, donc on réduit d'abord ´k %= n´ (et on traite le tableau vide, sinon division par zéro).

**Exemple** : ´[1,2,3,4,5]´, k = 2 → ´[4,5]´ + ´[1,2,3]´.`,
    'second': R`**Idée** : un seul parcours avec deux variables : le plus grand (´premier´) et le deuxième (´second´).
- Si x dépasse le premier, l'ancien premier **descend** en second et x devient premier.
- Sinon, si x est différent du premier et dépasse le second, il devient second.

**Piège** : les doublons. Dans ´[5, 5, 3]´, la deuxième valeur **distincte** est 3, d'où le test ´x != premier´.`,
    'kadane': R`**Idée (Kadane)** : ´cur´ est la meilleure somme d'un sous-tableau qui **se termine** à la position courante. Pour chaque x, deux choix : prolonger le sous-tableau précédent (´cur + x´) ou repartir de x seul. On garde le meilleur, puis on met à jour le record ´best´.

**Pourquoi repartir** : si la somme accumulée est négative, elle ne peut que faire baisser la suite.

**Coût** : O(n), contre O(n²) ou O(n³) en testant tous les sous-tableaux. **Piège** : partir de 0 serait faux si tous les nombres sont négatifs.`,
    'majoritaire': R`**Idée (vote de Boyer-Moore)** : on garde un candidat et un compteur. Un élément égal au candidat ajoute une voix, un élément différent en retire une. Quand le compteur tombe à 0, on change de candidat.

**Pourquoi ça marche** : l'élément majoritaire est présent plus de n/2 fois. Même si chaque autre élément « annule » une de ses voix, il lui en reste.

**Coût** : O(n) en temps et O(1) en mémoire. Un dictionnaire de comptes marche aussi, mais avec O(n) de mémoire.`,
    'zeros': R`**Idée** : on garde les éléments non nuls **dans leur ordre**, puis on complète avec autant de zéros qu'il en manque (´len(nums) - len(nz)´).

**Variante sur place** : un indice d'écriture ´k´. Chaque non-zéro est copié en ´nums[k]´ (et k avance), puis on remplit la fin avec des zéros.`,
    'intersection': R`**Idée** : convertir chaque tableau en **ensemble** (ce qui supprime les doublons), prendre l'intersection (´&´), puis trier le résultat comme demandé.

Sans ensembles : trier les deux tableaux, puis avancer avec deux indices comme pour une fusion.`,
    'produit': R`**Idée** : le produit « sauf moi » est le produit de **tout ce qui est à ma gauche** multiplié par **tout ce qui est à ma droite**.
1. Premier passage de gauche à droite : ´res[i]´ reçoit le produit des éléments avant i (variable ´g´).
2. Second passage de droite à gauche : on multiplie ´res[i]´ par le produit des éléments après i (variable ´d´).

**Pourquoi sans division** : diviser le produit total par ´nums[i]´ échoue dès qu'un élément vaut 0.`,
    'manquant': R`**Idée** : la somme de 0 à n vaut ´n × (n + 1) / 2´ (formule de Gauss). En retirant la somme du tableau, il reste exactement le nombre manquant.

**Exemple** : ´[3, 0, 1]´ : n = 3, somme attendue 6, somme réelle 4 → il manque 2.

**Variante** : le XOR de tous les indices et de toutes les valeurs donne aussi le manquant, sans risque de dépassement.`,
    'paires': R`**Idée** : deux boucles imbriquées. Pour chaque i, j parcourt **seulement** les indices après i (´j = i + 1´), pour ne compter chaque paire qu'une fois et ne jamais associer un élément à lui-même.

**Coût** : O(n²). Pour aller plus loin, un dictionnaire des valeurs déjà vues permet de compter en O(n).`,
    'transposer': R`**Idée** : l'élément de la ligne i, colonne j va en ligne j, colonne i. Le résultat a donc ´colonnes´ lignes et ´lignes´ colonnes.

En Python, ´zip(*m)´ regroupe les premiers éléments de chaque ligne, puis les deuxièmes, etc. Ailleurs, on crée un tableau ´[nbColonnes][nbLignes]´ et on remplit ´t[j][i] = m[i][j]´.`,
    'diagonale': R`**Idée** : sur la diagonale principale, l'indice de ligne est égal à l'indice de colonne. Une seule boucle suffit : on additionne ´m[i][i]´.

**À retenir** : l'autre diagonale (anti-diagonale) est ´m[i][n - 1 - i]´.`,
    'spirale': R`**Idée** : quatre bornes (´haut´, ´bas´, ´g´, ´d´) délimitent la partie pas encore parcourue. À chaque tour : ligne du haut de gauche à droite, colonne de droite vers le bas, ligne du bas vers la gauche, colonne de gauche vers le haut. Après chaque côté, on **resserre** la borne correspondante.

**Piège** : sur une matrice non carrée, il peut ne rester qu'une ligne ou une colonne. Les tests ´if haut <= bas´ et ´if g <= d´ évitent de reparcourir des cases déjà lues.`,
    'dicho': R`**Idée** : comme chercher un mot dans un dictionnaire. On regarde l'élément du **milieu** :
- c'est x : trouvé ;
- il est plus petit que x : x est forcément à droite (´g = m + 1´) ;
- sinon x est à gauche (´d = m - 1´).

L'intervalle est divisé par deux à chaque étape : un million d'éléments demandent au plus 20 comparaisons (O(log n)).

**Piège** : ´while g <= d´ (et non ´<´), sinon le dernier élément candidat n'est pas testé.`,
    'tri-bulles': R`**Idée** : on parcourt le tableau en échangeant chaque paire de voisins mal ordonnés. Après le premier passage, le plus grand élément est arrivé à la fin (il « remonte comme une bulle ») ; après le i-ème, les i derniers sont en place, d'où ´range(n - 1 - i)´.

**Coût** : O(n²). Il est surtout pédagogique ; en vrai, on utilise le tri du langage.

**Bonne pratique** : on trie une **copie** (´list(nums)´) pour ne pas modifier les données reçues.`,
    'tri-selection': R`**Idée** : à l'étape i, on cherche l'**indice du minimum** dans la partie non triée (de i à la fin), puis on l'échange avec l'élément i. La partie gauche grandit d'un élément trié à chaque étape.

**Coût** : toujours O(n²) comparaisons, mais au plus n échanges, ce qui est utile quand écrire coûte cher.`,
    'tri-insertion': R`**Idée** : comme on range des cartes en main. On prend l'élément ´x = a[i]´, on décale vers la droite tous les éléments plus grands que lui dans la partie déjà triée, puis on le dépose dans le trou laissé.

**Coût** : O(n²) dans le pire cas, mais presque O(n) sur des données **presque triées**. C'est pour cela que les tris réels (Timsort) l'utilisent sur les petits morceaux.`,
    'tri-fusion': R`**Idée (diviser pour régner)** :
1. **Cas de base** : un tableau de 0 ou 1 élément est déjà trié.
2. **Diviser** : couper en deux moitiés et trier chacune **récursivement**.
3. **Combiner** : fusionner les deux moitiés triées avec deux indices (voir « Fusionner deux tableaux triés »).

**Coût** : O(n log n) dans tous les cas, avec log n niveaux de découpage et O(n) de travail par niveau. Le tri est **stable** grâce au ´<=´ dans la fusion.`,
    'tri-rapide': R`**Idée** : choisir un **pivot**, puis répartir les éléments en trois groupes : plus petits, égaux, plus grands. On trie récursivement les deux groupes extrêmes et on les recolle autour des égaux.

**Coût** : O(n log n) en moyenne. Le pire cas O(n²) arrive si le pivot est toujours le plus petit ou le plus grand ; prendre le milieu (ou un pivot au hasard) le rend improbable.

**Le groupe des égaux** évite une récursion infinie quand il y a beaucoup de doublons.`,
    'permutations': R`**Idée (backtracking)** : on construit la permutation lettre par lettre. ´gen(pref, reste)´ essaie chaque lettre de ´reste´ comme lettre suivante, puis s'appelle avec la lettre retirée. Quand ´reste´ est vide, ´pref´ est une permutation complète.

**Doublons** : avec ´"aab"´, des permutations identiques apparaissent. Un **ensemble** les élimine, puis on trie.

**Coût** : n! permutations, ce qui grandit extrêmement vite (10 lettres donnent 3,6 millions).`,
    'sous-ensembles': R`**Idée** : on part de ´[[]]´ (le sous-ensemble vide). Pour chaque nouvel élément x, chaque sous-ensemble existant donne naissance à une copie **avec x**. Le nombre de sous-ensembles double donc à chaque élément : 2ⁿ au total.

**Exemple** : ´[1, 2]´ → ´[[]]´ → ´[[], [1]]´ → ´[[], [1], [2], [1, 2]]´.

**Variante** : chaque entier de 0 à 2ⁿ - 1, écrit en binaire, indique quels éléments prendre.`,
    'borne-inf': R`**Idée** : une recherche dichotomique qui ne s'arrête pas au premier x trouvé. On cherche la **frontière** entre les éléments ´< x´ et les éléments ´>= x´.
- ´nums[m] < x´ : la frontière est à droite de m, donc ´g = m + 1´ ;
- sinon m est peut-être la réponse, on la garde : ´d = m´.

L'intervalle ´[g, d)´ est **semi-ouvert**, d'où ´d = len(nums)´ au départ et ´while g < d´. Quand g = d, c'est la réponse.`,
    'kieme': R`**Idée** : une fois le tableau trié, le k-ième plus petit est à l'indice ´k - 1´ (les indices commencent à 0).

**Coût** : O(n log n). Pour aller plus loin, l'algorithme Quickselect le trouve en O(n) en moyenne, sans tout trier.`,
    'iles': R`**Idée** : parcourir la grille. Chaque fois qu'on rencontre une case de terre (1) **non visitée**, c'est une nouvelle île : on la compte, puis on « coule » toute l'île (on passe ses cases à 0) avec un parcours en profondeur récursif dans les 4 directions.

**Pourquoi couler** : sinon, les autres cases de la même île seraient comptées comme de nouvelles îles.

**Bonne pratique** : on travaille sur une **copie** de la grille. Chaque case n'est visitée qu'une fois : O(h × w).`,
    'bfs-grille': R`**Idée** : le **parcours en largeur (BFS)** explore les cases par distance croissante : d'abord toutes celles à 1 pas, puis à 2 pas… La première fois qu'on atteint l'arrivée, c'est donc par le plus court chemin.

On utilise une **file** (FIFO) et un dictionnaire ´dist´ qui sert à la fois à marquer les cases visitées et à mémoriser leur distance.

**Piège** : un parcours en profondeur (DFS) trouve **un** chemin, pas forcément le plus court.`,
    'hanoi': R`**Idée récursive** : pour déplacer k disques de A vers C :
1. déplacer les k - 1 disques du dessus de A vers B (en passant par C) ;
2. déplacer le plus grand disque de A vers C ;
3. déplacer les k - 1 disques de B vers C (en passant par A).

On **suppose** que la fonction sait déjà déplacer k - 1 disques : c'est tout l'art de la récursion. Le cas de base k = 0 ne fait rien.

**Coût** : 2ⁿ - 1 mouvements.`,
    'parentheses': R`**Idée** : une **pile**. Chaque ouvrante est empilée. À chaque fermante, le sommet de la pile doit être l'ouvrante correspondante : on la dépile ; sinon (pile vide ou mauvaise paire), l'expression est fausse.

À la fin, la pile doit être **vide**, sinon une parenthèse est restée ouverte.

**Exemple** : ´"([)]"´ échoue, car au moment de ´)´ le sommet est ´[´.`,
    'rpn': R`**Idée** : une **pile**. Un nombre est empilé. Un opérateur dépile **deux** valeurs, calcule et empile le résultat. À la fin, le résultat est au sommet.

**Piège 1** : l'ordre. Le premier dépilé est l'opérande de **droite** (´b´), le second celui de gauche (´a´) : ´a - b´, ´a / b´.

**Piège 2** : la division tronquée vers zéro. En Python, ´//´ arrondit vers moins l'infini (´-7 // 2 = -4´), d'où ´int(a / b)´ qui donne -3.`,
    'josephus': R`**Idée** : simuler le cercle avec une **file**. Pour éliminer la k-ième personne, on fait passer les k - 1 premières de l'avant vers l'arrière de la file (´rotate´), puis on retire celle qui est devant. On recommence jusqu'à ce qu'il n'en reste qu'une.

**Pour aller plus loin** : une formule de récurrence, ´J(n) = (J(n - 1) + k) mod n´, donne la réponse en O(n) sans simulation.`,
    'next-greater': R`**Idée (pile monotone)** : la pile contient les **indices** des éléments qui attendent encore leur « plus grand suivant ». Quand un nouvel élément x arrive, il est la réponse de tous les éléments plus petits au sommet de la pile : on les dépile en leur affectant x. Puis on empile x.

Les éléments restés dans la pile à la fin n'ont pas de plus grand à droite (-1).

**Coût** : O(n), car chaque indice est empilé et dépilé une seule fois.`,
    'premier-doublon': R`**Idée** : un ensemble des éléments déjà vus. Le premier élément qu'on trouve **déjà** dans l'ensemble est le premier doublon rencontré.

**Coût** : O(n). Avec deux boucles imbriquées, ce serait O(n²).`,
    'groupes-anagrammes': R`**Idée** : deux anagrammes ont la même **signature** : leurs lettres triées (chien, niche, chine → ´cehin´). On met toutes les signatures dans un ensemble ; le nombre de groupes est la taille de l'ensemble.

**À retenir** : trouver une **clé canonique** commune à des objets « équivalents » est une technique très générale (regroupement, détection de doublons).`,
    'top-k': R`**Idée** :
1. compter les fréquences avec un dictionnaire ;
2. trier les valeurs distinctes selon la clé ´(-fréquence, valeur)´ : le signe moins trie les fréquences par ordre décroissant, et la valeur départage les égalités par ordre croissant ;
3. garder les k premières.

**À retenir** : trier sur un **tuple** permet d'exprimer plusieurs critères de tri à la fois.`,
    'composantes': R`**Idée (Union-Find)** : chaque sommet commence seul dans son groupe (´parent[x] = x´), donc il y a n composantes. Pour chaque arête (a, b), on cherche la racine du groupe de a et celle de b. Si elles diffèrent, on fusionne les deux groupes : une composante de moins.

**Alternative** : un parcours en profondeur depuis chaque sommet non visité, en comptant le nombre de parcours lancés.

**Optimisation** : la compression de chemin (rattacher directement chaque nœud à sa racine) rend les recherches quasi instantanées.`,
    'bfs': R`**Idée** : construire d'abord la **liste d'adjacence** (pour chaque sommet, ses voisins). Puis on utilise une **file** : on retire le premier sommet, on l'ajoute à l'ordre de visite, et on enfile ses voisins non encore vus, par ordre croissant.

**Piège** : marquer un sommet comme vu **au moment où on l'enfile**, et non quand on le retire. Sinon, il peut être ajouté plusieurs fois dans la file.`,
    'hauteur': R`**Idée** : pour chaque nœud, on remonte de parent en parent jusqu'à la racine (´-1´) en comptant les nœuds traversés. La hauteur est la plus grande de ces profondeurs.

**Coût** : O(n × h). Pour aller plus loin, on peut mémoriser la profondeur déjà calculée de chaque nœud et obtenir O(n).`,
    'chemin': R`**Idée** : une **pile** de dossiers. On découpe le chemin sur ´/´ :
- morceau vide ou ´.´ : on l'ignore ;
- ´..´ : on remonte, c'est-à-dire qu'on dépile (si la pile n'est pas vide : on ne remonte pas au-dessus de la racine) ;
- sinon, on empile le nom.

On recolle enfin avec ´/´ devant. La pile vide donne ´"/"´.`,
    'escaliers': R`**Idée** : pour arriver à la marche n, le dernier pas vient soit de la marche n - 1 (pas de 1), soit de n - 2 (pas de 2). Donc ´façons(n) = façons(n - 1) + façons(n - 2)´ : c'est la suite de Fibonacci.

On garde seulement les deux dernières valeurs, en O(n) et sans récursion.

**À retenir** : trouver la **relation de récurrence** est la première étape de toute programmation dynamique.`,
    'monnaie': R`**Idée (programmation dynamique)** : ´dp[m]´ = nombre minimal de pièces pour faire le montant m. Pour faire m, on choisit une dernière pièce p, puis on complète le reste ´m - p´ de façon optimale : ´dp[m] = min(dp[m - p] + 1)´ sur toutes les pièces p ≤ m. On remplit dp de 0 à montant.

**Pourquoi pas le glouton** : avec les pièces {1, 3, 4} et 6, le glouton prend 4 + 1 + 1 (3 pièces) alors que 3 + 3 en suffit (2 pièces).

**Infini** : valeur de départ « impossible », transformée en -1 à la fin.`,
    'lcs': R`**Idée** : ´dp[i][j]´ = longueur de la plus longue sous-séquence commune entre les i premières lettres de a et les j premières de b.
- Si ´a[i-1] == b[j-1]´ : cette lettre prolonge la solution sans elle, donc ´dp[i-1][j-1] + 1´.
- Sinon, on ignore une lettre de l'un ou de l'autre : ´max(dp[i-1][j], dp[i][j-1])´.

La ligne et la colonne 0 valent 0 (chaîne vide). **Coût** : O(n × m). C'est la base de l'outil ´diff´.`,
    'sac': R`**Idée** : ´dp[c]´ = meilleure valeur avec une capacité c. Pour chaque objet (p, v), on a deux choix à chaque capacité : ne pas le prendre (´dp[c]´) ou le prendre (´dp[c - p] + v´).

**Piège clé** : parcourir les capacités **de la plus grande à la plus petite**. Ainsi ´dp[c - p]´ correspond encore à l'état **sans** l'objet courant, ce qui garantit que chaque objet n'est pris qu'une fois. Dans l'ordre croissant, on pourrait le prendre plusieurs fois.

**Coût** : O(n × capacité).`,
    'lis': R`**Idée** : ´dp[i]´ = longueur de la plus longue sous-suite croissante qui **se termine** par nums[i]. Elle vaut au moins 1 (l'élément seul). Pour chaque j < i avec ´nums[j] < nums[i]´, on peut prolonger la suite qui finit en j : ´dp[j] + 1´.

La réponse est le maximum de dp. **Coût** : O(n²). Une version en O(n log n) existe, avec une recherche dichotomique.`,
    'levenshtein': R`**Idée** : ´dp[i][j]´ = distance entre les i premières lettres de a et les j premières de b.
- **Bords** : passer de i lettres à une chaîne vide demande i suppressions (´dp[i][0] = i´), et de même ´dp[0][j] = j´.
- **Cas général**, minimum de trois options : supprimer (´dp[i-1][j] + 1´), insérer (´dp[i][j-1] + 1´), remplacer ou garder (´dp[i-1][j-1] + coût´, avec coût 0 si les lettres sont égales).

**Usage réel** : correcteurs orthographiques, recherche approximative.`,
    'chemins': R`**Idée** : on n'arrive dans une case que depuis la case du **dessus** ou celle de **gauche**. Le nombre de chemins vers une case est donc la somme de ces deux nombres. La première ligne et la première colonne valent 1 (un seul chemin, tout droit).

**Astuce mémoire** : une seule ligne ´dp´ suffit. ´dp[j] += dp[j - 1]´ additionne « la valeur du dessus » (l'ancienne ´dp[j]´) et « celle de gauche ».

**Formule directe** : C(l + c - 2, l - 1).`,
    'voleur': R`**Idée** : pour chaque maison, deux choix : la **sauter** (on garde le meilleur jusqu'à la précédente, ´cur´) ou la **prendre** (on ajoute son montant au meilleur jusqu'à l'avant-dernière, ´avant + x´).

´avant´ et ´cur´ glissent d'une maison à chaque tour : O(n) en temps, O(1) en mémoire.

**Récurrence** : ´best(i) = max(best(i-1), best(i-2) + nums[i])´.`,

    // ---------------- core2.js : conditions ----------------
    'c-age': R`**Idée** : une suite de tests du plus petit âge au plus grand. Chaque ´return´ sort de la fonction ; arrivé au test ´age < 18´, on sait donc déjà que l'âge est au moins 12. **Inutile de répéter la borne basse** (´age >= 12 and age < 18´).

**Méthode** : avant de coder, listez les valeurs limites (11, 12, 17, 18, 64, 65) et vérifiez chacune. La plupart des erreurs de conditions sont des erreurs de borne (´<´ au lieu de ´<=´).`,
    'c-max3': R`**Idée** : la technique du « meilleur jusqu'ici ». On suppose que ´a´ est le plus grand, puis on le remplace si ´b´ est plus grand, puis si ´c´ est plus grand.

**Avantage** : deux comparaisons seulement, et la méthode se généralise à n valeurs avec une boucle. Elle évite aussi d'écrire toutes les combinaisons (´a >= b and a >= c´…).`,
    'c-cinema': R`**Idée** : l'**ordre des tests** traduit les priorités de la règle. On teste d'abord la gratuité (moins de 4 ans), puis le tarif senior, puis le tarif réduit (mineur **ou** étudiant), et enfin le plein tarif.

**Piège** : un étudiant de 70 ans paie le tarif senior (7,5) et non le tarif étudiant (6,5), car le test senior vient avant. Changer l'ordre change le résultat.`,
    'c-imc': R`**Idée** : calculer l'IMC **une seule fois** dans une variable, puis le comparer à des seuils croissants.

**Pièges** :
- les parenthèses : ´poids / (taille * taille)´, et non ´poids / taille * taille´ qui vaudrait ´poids´ ;
- les bornes : 25 exactement est « surpoids », d'où le test ´imc < 25´ pour « normal ».`,
    'c-saison': R`**Idée** : **éliminer d'abord** les valeurs invalides (clause de garde), puis traiter le cas qui « fait le tour de l'année » (hiver : 12, 1, 2), et enfin des intervalles croissants.

**Pourquoi l'hiver en premier** : c'est le seul intervalle discontinu. Une fois traité, les autres saisons se testent par simples seuils ´<= 5´, ´<= 8´.`,
    'c-jours-mois': R`**Idée** : trois familles de mois.
- **Février** : 28 ou 29 selon la règle bissextile.
- **Avril, juin, septembre, novembre** : 30 jours, testés par appartenance à une liste.
- **Tous les autres** : 31.

**Bonne pratique** : nommer la condition bissextile dans une variable rend le code lisible comme une phrase.`,
    'c-feu': R`**Idée** : une table de correspondance entre l'état courant et l'état suivant, écrite avec ´if / elif´ (ou ´switch´ / ´when´ / ´match´ selon le langage).

**Bonne pratique** : toujours prévoir un cas par défaut (´"inconnu"´) pour une valeur inattendue. Pour aller plus loin, un dictionnaire ´{"vert": "orange", …}´ et ´.get(couleur, "inconnu")´ remplacent toute la cascade.`,
    'c-chifoumi': R`**Idée** : d'abord l'égalité (0). Sinon, il n'y a que **trois** situations où le joueur a gagne. On les écrit dans une seule condition reliée par ´or´ ; dans tous les autres cas, a perd.

**Bonne pratique** : nommer la condition (´gagne´) rend le ´return´ final évident. Pour aller plus loin, un dictionnaire ´{"pierre": "ciseaux", …}´ (« qui bat qui ») réduit la condition à ´bat[a] == b´.`,
    'c-date': R`**Idée** : vérifier en deux temps.
1. **Garde** : mois entre 1 et 12, jour au moins 1. Sinon, c'est faux tout de suite.
2. Calculer le **nombre maximal de jours** du mois (28/29, 30 ou 31), puis comparer le jour.

**Piège** : le 29 février n'existe que les années bissextiles (29/02/1900 est invalide, 29/02/2000 est valide).`,
    'c-equation': R`**Idée** : on calcule le discriminant ´Δ = b² - 4ac´ une seule fois, puis on applique la règle : Δ > 0 → 2 solutions, Δ = 0 → 1 solution, Δ < 0 → aucune solution réelle.

**À retenir** : les valeurs intermédiaires se stockent dans une variable bien nommée plutôt que d'être recalculées dans chaque condition.`,
    'c-remise': R`**Idée** : tester le seuil le plus élevé **en premier**. Un montant de 120 € vérifie aussi « ≥ 50 », et doit pourtant recevoir 10 %.

**Calcul** : retirer 10 % revient à multiplier par 0,9 (100 % - 10 %) ; retirer 5 %, par 0,95.

**Piège** : la borne incluse. Exactement 100 € donne droit à 10 %, d'où ´>=´.`,
    'c-lettre': R`**Idée** : des seuils décroissants, comme pour une mention. Chaque ´return´ quitte la fonction ; atteindre ´note >= 80´ signifie donc que la note est forcément inférieure à 90.

**Vérification par les bornes** : 90 → A, 89 → B, 60 → D, 59 → F.`,
    'c-intervalle': R`**Idée** : on **remet l'intervalle dans l'ordre** (´bas´ = le plus petit, ´haut´ = le plus grand), puis on teste ´bas <= x <= haut´.

**À retenir** : normaliser les données au début (ici, ordonner les bornes) supprime des cas particuliers dans la suite du code. En Java ou C, ´bas <= x <= haut´ s'écrit ´bas <= x && x <= haut´.`,
    'c-mdp': R`**Idée** :
1. **Garde** : moins de 8 caractères donne « faible » directement.
2. Un parcours lève quatre **drapeaux booléens** (minuscule, majuscule, chiffre, autre).
3. On compte les drapeaux levés : 4 → fort, 3 → moyen, sinon faible.

**Astuce** : en Python, ´True + True´ vaut 2. Dans les autres langages, on compte avec ´if (minus) n++´.

**Piège** : utiliser ´if / elif´ pour classer **chaque caractère** dans une seule catégorie.`,
    'c-heure': R`**Idée** : deux conditions d'intervalle reliées par **et** : l'heure doit être valide **et** les minutes aussi.

**Piège** : 24:00 n'est pas une heure valide sur 24 h (de 0 à 23), et 12:60 non plus (minutes de 0 à 59).`,
    'c-tri3': R`**Idée** : un mini réseau de tri à trois comparaisons.
1. Ordonner a et b (échanger si besoin).
2. Ordonner b et c : le plus grand est alors en c.
3. Réordonner a et b, car b a pu changer à l'étape 2.

**Exemple** : (3, 2, 1) → (2, 3, 1) → (2, 1, 3) → (1, 2, 3).

**À retenir** : l'échange de deux variables (´a, b = b, a´ en Python, ou une variable temporaire ailleurs).`,

    // ---------------- core2.js : boucles ----------------
    'b-rebours': R`**Idée** : une boucle qui **décrémente**. En Python, ´range(n, -1, -1)´ part de n, s'arrête **avant** -1 (donc inclut 0) avec un pas de -1.

Ailleurs : ´for (int i = n; i >= 0; i--)´. **Piège** : la condition ´i > 0´ oublierait le 0.`,
    'b-somme-pairs': R`**Idée** : une boucle avec un **pas de 2** qui part de 0 ne visite que les nombres pairs : ´range(0, n + 1, 2)´ ou ´i += 2´.

C'est plus clair et deux fois plus rapide que de tester ´i % 2 == 0´ à chaque tour.

**Formule** : avec k = n // 2, la somme vaut k × (k + 1).`,
    'b-multiples': R`**Idée** : les multiples de n sont ´n × i´ pour i allant de 1 à k. On les ajoute à une liste au fil de la boucle.

**Variante** : un accumulateur qui démarre à n et augmente de n à chaque tour (additions au lieu de multiplications).`,
    'b-produit-chiffres': R`**Idée** : la même mécanique que pour la somme des chiffres (´% 10´ pour lire le dernier chiffre, ´// 10´ pour le retirer), mais avec un accumulateur **multiplicatif** qui démarre à 1.

**Piège** : la convention ´produit(0) = 0´. Sans le cas particulier, la boucle ne tournerait pas et renverrait 1.`,
    'b-collatz': R`**Idée** : une boucle ´while´, car on ne sait pas à l'avance combien de tours il faudra. On applique la règle (pair : ´n / 2´, impair : ´3n + 1´) et on compte les étapes jusqu'à 1.

**À retenir** : ´for´ quand le nombre de tours est connu, ´while´ quand on s'arrête sur une condition.

**Piège** : utiliser la division **entière** (´//´), sinon n devient un nombre décimal.`,
    'b-premiers': R`**Idée (crible d'Ératosthène)** : on suppose tous les nombres premiers, puis, pour chaque premier i, on **barre tous ses multiples** à partir de i × i (les plus petits ont déjà été barrés par des facteurs plus petits).

On s'arrête quand ´i × i > n´. Les nombres restés « premiers » sont la réponse.

**Coût** : O(n log log n), bien plus rapide que de tester chaque nombre séparément.`,
    'b-carres': R`**Idée** : un accumulateur auquel on ajoute ´i × i´ pour i de 1 à n.

**Formule** : ´n(n + 1)(2n + 1) / 6´. Pratique pour vérifier : n = 3 → 1 + 4 + 9 = 14.`,
    'b-triangle': R`**Idée** : la ligne i contient i étoiles. On construit chaque ligne en répétant le caractère : ´"*" * i´ en Python, ´"*".repeat(i)´ en JS/Java 11+, ou une boucle interne.

**À retenir** : produire du texte ligne par ligne, c'est souvent **une boucle pour les lignes** et une **répétition pour le contenu**.`,
    'b-pyramide': R`**Idée** : pour chaque ligne i (de 1 à n), on calcule deux quantités :
- ´n - i´ espaces pour centrer ;
- ´2i - 1´ étoiles (1, 3, 5…).

**Méthode** : écrire un petit tableau (ligne, espaces, étoiles) pour n = 3, puis **deviner la formule** à partir des colonnes. Les « dessins » se résolvent presque toujours ainsi.`,
    'b-damier': R`**Idée** : deux boucles imbriquées (lignes r, colonnes c). La couleur dépend de la **parité de r + c** : elle alterne à chaque pas horizontal **et** à chaque pas vertical.

**À retenir** : la parité de la somme des coordonnées est l'astuce classique pour tout motif en damier.`,
    'b-armstrong': R`**Idée** : k = nombre de chiffres. On additionne chaque chiffre élevé à la puissance k, puis on compare au nombre.

**Exemple** : 153 a 3 chiffres ; 1³ + 5³ + 3³ = 1 + 125 + 27 = 153, c'est donc un nombre d'Armstrong.

En Python, passer par ´str(n)´ est le plus simple. Ailleurs, on extrait les chiffres avec ´% 10´.`,
    'b-chiffre-max': R`**Idée** : extraire les chiffres un par un (´% 10´, puis ´// 10´) en gardant le plus grand vu jusqu'ici.

Partir de ´m = 0´ est sûr ici, car un chiffre n'est jamais négatif.`,
    'b-epargne': R`**Idée** : simuler année par année avec une boucle ´while capital < 200´ : multiplier le capital par ´1 + taux / 100´ et compter les années.

**Exemple** : à 7 %, il faut 11 ans (la « règle de 72 » donne environ 72 / 7 ≈ 10,3).

**Piège** : en Java ou C, ´taux / 100´ avec un taux entier donnerait 0. Ici le taux est un ´double´.`,
    'b-suite': R`**Idée** : une suite récurrente se calcule terme après terme. On part de u₀ = 1 et on applique n fois la règle ´u = 2u + 1´.

On obtient 1, 3, 7, 15… c'est-à-dire ´2ⁿ⁺¹ - 1´. Vérifier une formule sur les premiers termes est un bon réflexe de test.`,

    // ---------------- core2.js : fonctions ----------------
    'f-cercle': R`**Idée** : appliquer la formule ´π × r²´ avec la constante du langage (´math.pi´, ´Math.PI´, ´math.Pi´ en Go…).

**Bonne pratique** : ne jamais recopier ´3.14´ à la main. La constante du langage est plus précise et indique clairement l'intention.`,
    'f-distance': R`**Idée** : théorème de Pythagore. On calcule les écarts ´dx = x2 - x1´ et ´dy = y2 - y1´, puis ´√(dx² + dy²)´.

**À retenir** : une fonction courte et bien nommée (´distance´) se réutilise partout : jeux, cartes, apprentissage automatique (k plus proches voisins).`,
    'f-ttc': R`**Idée** : ajouter ´taux´ % revient à multiplier par ´1 + taux / 100´. Pour 100 € HT à 20 % : 100 × 1,2 = 120 €.

**Piège** : la division entière en Java ou C si le taux était un ´int´ (´20 / 100 = 0´). Les paramètres sont ici des décimaux.`,
    'f-duree': R`**Idée** : des divisions successives avec reste.
- heures = s // 3600, reste = s % 3600 ;
- minutes = reste // 60, secondes = reste % 60.

Python fait les deux d'un coup avec ´divmod´. Le format ´:02d´ (ou ´String.format("%02d")´, ´padStart(2, "0")´) complète par un zéro à gauche.`,
    'f-voyelle': R`**Idée** : mettre le caractère en minuscule, puis tester son appartenance à ´"aeiouy"´.

**À retenir** : ces petites fonctions « prédicat » (qui renvoient vrai/faux) rendent le code appelant lisible : ´if est_voyelle(c)´ se lit comme une phrase.`,
    'f-puissance-rapide': R`**Idée (diviser pour régner)** : on calcule **une seule fois** ´x^(n/2)´ (appel récursif), puis on l'élève au carré. Si n est impair, on multiplie en plus par x. Le cas de base est ´x⁰ = 1´.

**Piège** : écrire ´puissance(x, n/2) * puissance(x, n/2)´ fait **deux** appels et annule tout le gain. On stocke le résultat dans une variable.

**Coût** : O(log n) appels. x¹⁰⁰⁰ demande une dizaine d'appels au lieu de 1 000 multiplications.`,
    'f-somme-rec': R`**Idée récursive** :
- **cas de base** : à la fin de la liste (i = longueur), la somme vaut 0 ;
- **cas général** : l'élément i plus la somme du reste (appel avec i + 1).

**Pourquoi un indice** : passer un indice évite de recopier la liste à chaque appel (´nums[1:]´ crée une copie, soit un coût O(n²)).

**Piège** : oublier le cas de base provoque une récursion infinie (« stack overflow »).`,
    'f-binomial': R`**Idée** : la formule multiplicative ´C(n, k) = ∏ (n - k + i) / i´ pour i de 1 à k. On multiplie **puis** on divise à chaque étape. La division tombe toujours juste, car le résultat intermédiaire est lui-même un coefficient binomial C(n - k + i, i).

**Pourquoi pas les factorielles** : n! dépasse vite la capacité des entiers, même quand le résultat final est petit.

**Garde** : k < 0 ou k > n donne 0.`,
    'm-ponderee': R`**Idée** : deux accumulateurs, ´Σ(note × coef)´ et ´Σ(coef)´, puis on divise.

Les deux listes sont parcourues **en parallèle** : ´zip(notes, coefs)´ en Python, un même indice i ailleurs.

**Exemple** : notes 10 (coef 1) et 16 (coef 2) → (10 + 32) / 3 = 14.`,
    'm-facteurs': R`**Idée** : essayer les diviseurs d = 2, 3, 4… Tant que d divise n, on note d et on divise n par d (la boucle ´while´ interne gère les répétitions, comme 2 × 2 × 2).

**Pourquoi seulement des premiers** : quand on arrive à d = 4, tous les facteurs 2 ont déjà été retirés, donc 4 ne peut plus diviser n.

**Fin** : on s'arrête à √n. S'il reste n > 1, ce reste est lui-même un facteur premier.`,
    'm-amis': R`**Idée** : écrire une fonction auxiliaire ´sd(n)´ (somme des diviseurs propres), puis vérifier ´sd(a) == b´ **et** ´sd(b) == a´ **et** ´a != b´.

**Exemple** : 220 et 284 (sd(220) = 284, sd(284) = 220).

**Piège** : un nombre parfait (6) vérifie ´sd(6) == 6´, mais n'est pas « ami » avec lui-même, d'où ´a != b´.`,
    'm-racine': R`**Idée** : une **recherche dichotomique sur la réponse**. On cherche le plus grand r tel que ´r × r ≤ n´, entre 0 et n.
- Si ´milieu² ≤ n´, milieu convient : la réponse est au moins milieu (´bas = milieu´).
- Sinon, elle est plus petite (´haut = milieu - 1´).

**Piège** : ´(bas + haut + 1) // 2´ arrondit **vers le haut**. Sans le +1, quand bas = haut - 1, milieu vaudrait bas et la boucle ne finirait jamais.`,
    'm-base': R`**Idée** : la même méthode que pour le binaire, avec une base b quelconque. Le reste ´n % b´ donne le dernier chiffre ; on le cherche dans ´"0123456789ABCDEF"´ et on le place **devant** le résultat, puis on divise n par b.

**Exemple** : 255 en base 16 : 255 % 16 = 15 → F, 255 // 16 = 15 → F, d'où ´"FF"´.`,
    'm-romain': R`**Idée (algorithme glouton)** : une table des valeurs de la plus grande à la plus petite, **y compris les formes soustractives** (900 = CM, 400 = CD, 90 = XC, 40 = XL, 9 = IX, 4 = IV). Pour chaque valeur, tant qu'elle « rentre » dans n, on écrit son symbole et on la retire.

**Exemple** : 1994 = M (1000) + CM (900) + XC (90) + IV (4).

Intégrer les cas soustractifs dans la table évite toute logique particulière.`,
    'm-depuis-romain': R`**Idée** : on lit les symboles de gauche à droite. Si un symbole est **plus petit que le suivant**, il se soustrait (le I de IV) ; sinon il s'ajoute.

**Exemple** : MCMXCIV = 1000 - 100 + 1000 - 10 + 100 - 1 + 5 = 1994.

**Piège** : vérifier ´i + 1 < len(s)´ avant de lire le symbole suivant, pour ne pas sortir de la chaîne.`,
    'm-racine-num': R`**Idée** : tant que le nombre a au moins deux chiffres (´n >= 10´), on le remplace par la somme de ses chiffres.

**Curiosité** : le résultat est aussi ´1 + (n - 1) % 9´ pour n > 0, la « preuve par 9 » de l'école.`,
    'm-pascal': R`**Idée** : on construit les lignes une par une. Chaque nouvelle ligne commence et finit par 1 ; entre les deux, chaque nombre est la somme de **deux voisins** de la ligne précédente.

**Exemple** : [1, 2, 1] → [1, 1+2, 2+1, 1] = [1, 3, 3, 1].

Les nombres de la ligne n sont les coefficients binomiaux C(n, k).`,
    'm-pgcd-liste': R`**Idée** : le PGCD se « replie » sur une liste : ´pgcd(a, b, c) = pgcd(pgcd(a, b), c)´. On part de 0, car ´pgcd(0, x) = x´ (0 est l'élément neutre), et on combine chaque élément.

**À retenir** : ce schéma de **réduction** (un accumulateur et une opération binaire) sert aussi pour la somme, le produit et le maximum.`,
    'm-luhn': R`**Idée** : on lit les chiffres **de droite à gauche**. Un chiffre sur deux (positions 1, 3, 5… en partant de 0 à droite) est doublé ; si le double dépasse 9, on retire 9 (ce qui revient à additionner ses deux chiffres). Le numéro est valide si le total est un multiple de 10.

**Garde** : retirer les espaces, puis refuser tout autre caractère et les numéros de moins de 2 chiffres.

**À quoi ça sert** : détecter une faute de frappe dans un numéro de carte, sans interroger la banque.`,
    's-majuscules': R`**Idée** : compter les caractères pour lesquels ´isupper()´ (Python), ´Character.isUpperCase´ (Java) ou ´c !== c.toLowerCase()´ (JS) est vrai.

L'avantage de ces fonctions : elles gèrent aussi les lettres accentuées (É, À), contrairement à un test ´'A' <= c <= 'Z'´.`,
    's-initiales': R`**Idée** : découper en mots avec ´split()´ (sans argument, il gère les espaces multiples), prendre la **première lettre** de chaque mot, la mettre en majuscule et coller le tout.

**Piège** : avec ´split(" ")´, deux espaces consécutifs produisent un mot vide, et ´mot[0]´ plante.`,
    's-pangramme': R`**Idée** : construire l'**ensemble** des lettres a à z présentes (en minuscules). C'est un pangramme si l'ensemble contient les 26 lettres.

**À retenir** : un ensemble élimine automatiquement les répétitions, ce qui permet de compter des valeurs **distinctes**.`,
    's-sans-voyelles': R`**Idée** : un **filtre** sur les caractères. On garde ceux dont la version minuscule n'est pas dans ´"aeiouy"´, puis on recolle.

**Bonne pratique** : construire le résultat dans une liste (ou un ´StringBuilder´) plutôt que par concaténations successives, qui recopient la chaîne à chaque fois.`,
    's-inverser-mots': R`**Idée** : trois étapes classiques : **découper** (´split´), **inverser** la liste, **recoller** (´join´).

Le même schéma (découper, transformer, recoller) résout une grande partie des exercices sur les phrases.`,
    's-email': R`**Idée** : traduire chaque règle en une vérification, et répondre faux dès qu'une règle échoue (clauses de garde) :
1. exactement un ´@´ et aucun espace ;
2. partie locale (avant ´@´) non vide ;
3. un point dans le domaine, **ni au début ni à la fin** : on cherche dans ´domaine[1:-1]´.

**En vrai** : la seule validation fiable d'un e-mail est d'y envoyer un lien de confirmation. Ce test ne fait qu'écarter les fautes de frappe.`,
    's-compter-mot': R`**Idée** : comparer des **mots entiers**, pas des sous-chaînes. On découpe le texte en mots, puis on compte ceux qui sont égaux au mot cherché (tout en minuscules).

**Piège** : ´texte.count(mot)´ compterait « la » dans « lalala » (3 fois) alors qu'il n'y a aucun mot « la ».`,
    's-tronquer': R`**Idée** : si le texte tient (´len <= n´), on le renvoie tel quel. Sinon, on garde ´n - 3´ caractères et on ajoute ´"..."´, ce qui fait exactement n caractères au total.

**Piège** : garder n caractères **puis** ajouter les points produirait un texte trop long de 3.`,
    's-decompresser': R`**Idée** : un parcours avec un indice manuel ´i´ (et non un ´for´), car on avance d'un nombre variable de caractères :
1. lire la lettre ;
2. lire **tous** les chiffres qui suivent et construire le nombre (´nb = nb * 10 + chiffre´), pour gérer ´a10´ ;
3. ajouter la lettre répétée nb fois.

**Piège** : lire un seul chiffre transformerait ´a10´ en « a » répété 1 fois, suivi d'une erreur.`,
    's-isogramme': R`**Idée** : un ensemble des lettres déjà vues. Si une lettre (en minuscule) est déjà dans l'ensemble, ce n'est pas un isogramme. On saute les espaces et les tirets avec ´continue´.

**Variante** : comparer le nombre de lettres au nombre de lettres **distinctes**.`,
    's-prefixe': R`**Idée** : on part du premier mot comme préfixe candidat. Pour chaque mot suivant, tant qu'il ne commence pas par le préfixe, on **raccourcit** le préfixe d'une lettre.

**Exemple** : fleur → « fleur » ; flamme → « fl » ; flute → « fl ».

Le préfixe peut devenir vide (aucun début commun), et la boucle s'arrête alors, car tout mot commence par ´""´.`,
    's-somme-chiffres-texte': R`**Idée** : parcourir les caractères, garder les chiffres (´isdigit()´) et additionner leur **valeur** (´int(c)´).

**Piège** : additionner directement le caractère. En Java ou C, ´'2'´ vaut 50 (son code), il faut écrire ´c - '0'´.`,
    's-alterner-casse': R`**Idée** : pour chaque caractère, une minuscule devient majuscule, une majuscule devient minuscule, le reste ne change pas. Python l'offre directement (´swapcase()´) ; ailleurs, on écrit la condition dans une boucle.

**À retenir** : connaître la bibliothèque standard évite de réécrire ce qui existe, mais il faut savoir le faire à la main.`,
    's-slug': R`**Idée** : mettre en minuscules, puis remplacer **toute suite** de caractères « non a-z, non 0-9 » par un seul tiret. Une expression régulière ´[^a-z0-9]+´ le fait en une fois. Enfin, retirer les tirets au début et à la fin (´strip("-")´).

**Exemple** : ´"Hello, World !"´ → ´"hello-world"´.

**Sans regex** : une boucle avec un drapeau « le dernier caractère ajouté était un tiret ».`,
    't-pairs': R`**Idée** : un **filtre** construit une nouvelle liste avec les éléments qui vérifient une condition (ici ´x % 2 == 0´), sans modifier l'originale.

Selon le langage : ´[x for x in nums if …]´ (Python), ´nums.filter(x => …)´ (JS), ´stream().filter(…)´ (Java), ´filter { … }´ (Kotlin).`,
    't-cumul': R`**Idée** : un accumulateur ´total´ qui grandit au fil du parcours. À chaque élément, on ajoute x au total **puis** on enregistre le total.

**Usage** : les sommes cumulées (préfixes) permettent ensuite de calculer la somme de n'importe quelle tranche en O(1) : ´cumul[j] - cumul[i - 1]´.`,
    't-ecart': R`**Idée** : suivre **en même temps** le minimum et le maximum pendant un seul parcours, puis renvoyer leur différence.

**Pourquoi deux ´if´ séparés** (et pas ´elif´) : le premier élément est à la fois min et max. Avec ´elif´, ce serait correct ici, mais deux tests indépendants sont plus simples à relire.`,
    't-superieurs': R`**Idée** : un compteur incrémenté à chaque élément **strictement** supérieur à x.

**Piège** : ´>´ et non ´>=´. Les éléments égaux à x ne comptent pas.`,
    't-plus-proche': R`**Idée** : garder le « meilleur candidat » et sa distance ´|v - x|´. On le remplace si la nouvelle distance est plus petite, **ou** égale avec une valeur plus petite (règle de départage).

**À retenir** : écrire la règle de départage explicitement dans la condition rend le résultat déterministe, quel que soit l'ordre de la liste.`,
    't-serie': R`**Idée** : un compteur ´courante´ qui grandit tant que l'élément est égal au précédent et **repart à 1** sinon. On met à jour le record ´meilleure´ à chaque tour.

**Piège** : au premier élément, il n'y a pas de précédent (´i > 0´). Pour une liste vide, la réponse est 0.`,
    't-rotation-gauche': R`**Idée** : dans le résultat, la case i reçoit l'élément d'indice ´(i + k) % n´. Le modulo fait « revenir au début » et gère un k plus grand que la taille.

**Exemple** : ´[1,2,3,4,5]´, k = 2 → la case 0 reçoit ´nums[2]´ = 3, d'où ´[3,4,5,1,2]´.

**Piège** : une liste vide (n = 0) provoquerait une division par zéro dans d'autres langages.`,
    't-entrelacer': R`**Idée** : une boucle jusqu'à la **plus grande** des deux longueurs. À chaque indice, on ajoute ´a[i]´ s'il existe, puis ´b[i]´ s'il existe. La fin de la liste la plus longue est ainsi ajoutée naturellement.`,
    't-sommes-lignes': R`**Idée** : une matrice est une liste de lignes. Pour chaque ligne, on calcule sa somme et on l'ajoute au résultat.

En Java ou C, ce sont deux boucles imbriquées : l'extérieure sur les lignes, l'intérieure qui accumule les valeurs d'une ligne.`,
    't-max-matrice': R`**Idée** : le même algorithme que le maximum d'une liste, avec **deux boucles imbriquées** pour visiter chaque case. On initialise avec une vraie valeur de la matrice (´m[0][0]´), jamais avec 0.`,
    't-pic': R`**Idée** : un élément est un pic s'il est plus grand que son voisin de gauche **et** que son voisin de droite. Au bord, le voisin manquant ne compte pas : ´i == 0 or x > nums[i - 1]´.

**À retenir** : le court-circuit du ´or´. Si ´i == 0´ est vrai, ´nums[i - 1]´ n'est jamais évalué, ce qui évite de lire hors du tableau.`,
    't-glissante': R`**Idée (fenêtre glissante)** : on calcule la somme des k premiers éléments une seule fois. Ensuite, quand la fenêtre avance d'une case, on **ajoute l'élément qui entre** et on **retire celui qui sort** (´nums[i - k]´).

**Coût** : O(n) au lieu de O(n × k) en recalculant chaque somme.

**Garde** : si k dépasse la taille, il n'y a aucune fenêtre complète.`,
    'd-mots': R`**Idée** : le schéma « compter avec un dictionnaire » : pour chaque mot (en minuscules), ´compte[mot] = compte.get(mot, 0) + 1´.

Selon le langage : ´merge(mot, 1, Integer::sum)´ (Java), ´(m[mot] ?? 0) + 1´ (JS), ´getOrDefault´ (Kotlin, Java). Python propose aussi ´collections.Counter´.`,
    'd-mode': R`**Idée** : compter les occurrences dans un dictionnaire, puis choisir la valeur selon la clé ´(-compte, valeur)´ : le plus grand compte d'abord, la plus petite valeur en cas d'égalité.

**Sans astuce** : parcourir le dictionnaire avec un « meilleur jusqu'ici » et une règle de départage explicite.`,
    'd-mot-repete': R`**Idée** : un ensemble des mots déjà vus. Le premier mot qu'on retrouve dans l'ensemble est le premier mot répété.

**Différence avec « mot le plus fréquent »** : ici, on s'arrête dès la **première répétition** en lisant de gauche à droite.`,
    'd-tous-differents': R`**Idée** : un ensemble ne garde qu'un exemplaire de chaque valeur. Si sa taille est égale à celle de la liste, il n'y avait aucun doublon.

**Variante** : un parcours avec un ensemble ´vus´ qui s'arrête au premier doublon, plus rapide quand il y en a tôt.`,
    'd-communs3': R`**Idée** : l'**intersection** (´&´) de trois ensembles donne les valeurs présentes dans les trois listes, sans doublon. On trie ensuite.

**À retenir** : les opérations ensemblistes (´&´ intersection, ´|´ union, ´-´ différence, ´^´ différence symétrique) remplacent beaucoup de boucles imbriquées.`,
    'd-diff-sym': R`**Idée** : la **différence symétrique** (´^´ en Python) garde les éléments qui sont dans un seul des deux ensembles. C'est aussi ´(A - B) ∪ (B - A)´.

En Java : deux ´HashSet´, puis ´removeAll´ croisé et ´addAll´.`,
    'd-scrabble': R`**Idée** : construire un dictionnaire **lettre → points** à partir des groupes (1 point : a e i l n o r s t u…), puis additionner les points de chaque lettre du mot (en minuscules).

**À retenir** : une table de correspondance (dictionnaire) remplace avantageusement une longue cascade de ´if´. Les données sont séparées de la logique.`,
    'sim-monnaie': R`**Idée (glouton)** : partir de la plus grande coupure ; tant qu'elle « rentre » dans le reste à rendre, on la donne et on la retire du reste. Puis on passe à la coupure suivante.

**Pourquoi le glouton marche ici** : avec le système 50, 20, 10, 5, 2, 1, il donne toujours le minimum de coupures. Ce n'est pas vrai pour tous les systèmes (voir « Rendu de monnaie » en programmation dynamique).`,
    'sim-ascenseur': R`**Idée** : mémoriser la **position courante**. Pour chaque étage demandé, on ajoute la distance ´|étage - position|´, puis la position devient cet étage.

**À retenir** : beaucoup de simulations reviennent à « un état + une boucle qui le met à jour ».`,
    'sim-robot': R`**Idée** : l'état du robot tient en deux variables (x, y). Chaque commande modifie l'une d'elles ; les caractères inconnus ne déclenchent aucune branche et sont donc ignorés.

**Variante** : un dictionnaire ´{"U": (0, 1), "D": (0, -1), …}´ des déplacements, et une seule ligne d'addition.`,
    'sim-panier': R`**Idée** : total = somme des ´prix[i] × qte[i]´ (deux listes parcourues en parallèle), puis application de la remise si le total dépasse **strictement** 100 €.

**Piège** : exactement 100 € ne donne pas de remise (´>´ et non ´>=´).`,
    'sim-stock': R`**Idée** : on applique chaque mouvement **seulement s'il laisse un stock positif ou nul**. Une livraison passe toujours ; une vente trop grosse est ignorée.

**À retenir** : vérifier une règle métier **avant** de modifier l'état, plutôt que de corriger après coup.`,
    'sim-stats': R`**Idée** : un seul parcours met à jour trois informations : minimum, maximum et compteur d'admis. On initialise min et max avec la première note.

**Bonne pratique** : un passage unique sur les données est plus efficace que trois parcours séparés (´min()´, ´max()´, puis un comptage).`,
    'sim-parking': R`**Idée** :
1. Jusqu'à 30 min, c'est gratuit.
2. Au-delà, le temps payant est ´minutes - 30´. Chaque **heure entamée** compte : c'est une division **arrondie au supérieur**, qui s'écrit ´(t + 59) // 60´ en entiers.
3. Le prix est ´2 × heures´, plafonné à 20 avec ´min´.

**Exemple** : 91 min → 61 min payantes → 2 heures entamées → 4 €.`,
    'sim-guichets': R`**Idée** : un tableau ´libre´ indique pour chaque guichet l'instant où il sera libre. Chaque client, dans l'ordre, va au guichet libre le plus tôt (le minimum), qui sera occupé ´d´ unités de temps de plus. Le dernier client a fini au maximum de ´libre´.

**Pour aller plus loin** : avec beaucoup de guichets, une **file de priorité** (tas) trouve le minimum en O(log g) au lieu de O(g).`,
    'sim-banque': R`**Idée** : pour chaque opération, on la **découpe** en type et montant (´split()´), on convertit le montant en entier, puis :
- dépôt : on ajoute ;
- retrait : on retire **seulement si le solde suffit**.

**À retenir** : analyser (« parser ») une entrée texte, puis appliquer une règle métier, est le cœur de nombreux programmes réels.`,
    'sim-points': R`**Idée** : une table ´{"V": 3, "N": 1, "D": 0}´, puis la somme des points de chaque résultat.

**Bonne pratique** : si le barème change, on ne modifie que la table, pas la logique.`,
    'bits-uns': R`**Idée** : ´n & 1´ lit le bit de droite (0 ou 1), et ´n >>= 1´ décale tous les bits d'un cran vers la droite. On additionne les bits lus jusqu'à ce que n vaille 0.

**Variante astucieuse** : ´n &= n - 1´ efface le bit à 1 le plus à droite. On compte alors seulement autant de tours que de bits à 1.`,
    'bits-puiss2': R`**Idée** : une puissance de 2 a **un seul bit à 1** (8 = ´1000´). Soustraire 1 inverse ce bit et tous ceux à sa droite (7 = ´0111´). Donc ´n & (n - 1) == 0´ exactement pour les puissances de 2.

**Piège** : 0 vérifie aussi cette égalité, d'où la condition ´n > 0´.`,
    'bits-basculer': R`**Idée** : ´1 << k´ fabrique un **masque** avec seulement le bit k à 1. Le XOR (´^´) avec ce masque inverse ce bit et laisse les autres intacts.

**À retenir** : OR ´|´ met un bit à 1, AND avec ´~masque´ le met à 0, XOR ´^´ le bascule.`,
    'bits-unique': R`**Idée** : le XOR a deux propriétés clés : ´x ^ x = 0´ et ´x ^ 0 = x´, et il est commutatif. En combinant tous les éléments par XOR, chaque paire s'annule et il ne reste que l'élément sans jumeau.

**Coût** : O(n) en temps, O(1) en mémoire, sans dictionnaire ni ensemble.`,
    'bits-actif': R`**Idée** : décaler n de k crans vers la droite amène le bit k en position 0, puis ´& 1´ isole ce bit.

**Variante** : ´n & (1 << k) != 0´.

**Usage réel** : les droits Unix (´rwx´ = 3 bits), les registres de microcontrôleurs et les options combinées (« drapeaux ») se lisent ainsi.`,
    'bits-gray': R`**Idée** : la formule ´n ^ (n >> 1)´. Chaque bit du code de Gray vaut le XOR de deux bits voisins de n. Quand n augmente de 1, un seul bit du résultat change.

**Usage** : capteurs de position rotatifs. Si deux bits changeaient en même temps, une lecture pendant la transition pourrait donner une valeur complètement fausse.`,
  });
})();
