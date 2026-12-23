/* Explications des corrigés : Débuter de zéro, modules propres à chaque langage (Python, Java, JS, TS, React, Angular, Dart…). */
(function () {
  const R = String.raw;
  RD.explain({
    // ---------------- Débuter de zéro ----------------
    'debuter:9': R`´return´ **renvoie** une valeur à celui qui a appelé la fonction. ´n * 2´ calcule le double, et ´return´ le donne en résultat : ´doubler(4)´ « vaut » alors 8.

**À retenir** : ´print´ affiche à l'écran, ´return´ renvoie une valeur utilisable par le reste du programme. Les exercices vérifient ce que la fonction **renvoie**.`,
    'debuter:10': R`Ajouter 20 % revient à multiplier par ´1 + 20/100 = 1.2´. Pour 100 € HT : 100 × 1,2 = 120 € TTC.

**À retenir** : en Python, les nombres à virgule s'écrivent avec un **point** (´1.2´), jamais avec une virgule.`,
    'debuter:11': R`Avec des textes, ´+´ **colle** les morceaux bout à bout : ´"Bonjour " + "Awa" + "!"´ donne ´"Bonjour Awa!"´.

**Piège** : l'espace fait partie du texte ´"Bonjour "´. Sans lui, on obtiendrait ´"BonjourAwa!"´.`,
    'debuter:12': R`Une fonction peut recevoir plusieurs **paramètres**, séparés par des virgules. À l'appel ´surface(5, 3)´, ´longueur´ vaut 5 et ´largeur´ vaut 3 : l'**ordre** compte.`,
    'debuter:13': R`On additionne les trois notes **puis** on divise par 3. Les parenthèses sont indispensables : la division est prioritaire sur l'addition, comme en mathématiques. ´a + b + c / 3´ ne diviserait que ´c´.

**Vérification** : (10 + 12 + 17) / 3 = 39 / 3 = 13.`,
    'debuter:14': R`Une minute vaut 60 secondes, donc on multiplie par 60. 3 minutes → 180 secondes.

**Bonne habitude** : vérifier son calcul sur un exemple simple, fait de tête, avant de soumettre.`,
    'debuter:15': R`´age >= 18´ est une **comparaison** : elle vaut déjà ´True´ ou ´False´. Inutile d'écrire ´if age >= 18: return True else: return False´ : on renvoie directement le résultat de la comparaison.

**Piège** : ´>´ au lieu de ´>=´ rendrait mineure une personne de 18 ans pile.`,
    'debuter:16': R`´if´ teste une condition : si ´a < b´ est vrai, on exécute le bloc décalé sous le ´if´ ; sinon, celui sous le ´else´.

**À retenir** : en Python, le **décalage** (4 espaces) indique quelles lignes appartiennent au ´if´ ou au ´else´. Si a et b sont égaux, on renvoie b, ce qui est correct puisqu'ils ont la même valeur.`,
    'debuter:17': R`´elif´ (« sinon si ») enchaîne les cas. Python teste les conditions **de haut en bas** et s'arrête à la première vraie.

Quand on arrive à ´elif note < 12´, on sait déjà que la note n'est **pas** inférieure à 10. Pas besoin d'écrire ´note >= 10 and note < 12´.

**Vérifiez les bornes** : 10 → passable, 12 → assez bien, 16 → très bien.`,
    'debuter:18': R`L'**ordre** des tests traduit la règle : on teste d'abord l'âge (moins de 14 ans), puis le statut étudiant, et enfin le tarif normal.

´elif etudiant:´ suffit, car ´etudiant´ est déjà un booléen (vrai ou faux) : inutile d'écrire ´etudiant == True´.`,
    'debuter:19': R`L'opérateur ´%´ donne le **reste** de la division. Un nombre pair divisé par 2 a un reste de 0. La comparaison ´n % 2 == 0´ vaut ´True´ ou ´False´ : on la renvoie directement.

**Attention** : ´==´ compare, ´=´ range une valeur dans une variable.`,
    'debuter:20': R`On traduit la règle avec ´and´ (les deux conditions doivent être vraies) et ´or´ (une seule suffit) : divisible par 4, **et** (pas divisible par 100, **ou** divisible par 400).

**Exemples** : 2024 → oui ; 1900 → non ; 2000 → oui. Les parenthèses indiquent ce qui va ensemble.`,
    'debuter:21': R`Le schéma de l'**accumulateur** :
1. une variable ´total´ qui commence à 0 ;
2. une boucle qui lui ajoute chaque nombre ;
3. on renvoie ´total´ **après** la boucle (pas dedans).

´range(1, n + 1)´ donne 1, 2, …, n : la borne de droite est **exclue**, d'où le ´+ 1´.`,
    'debuter:22': R`´for x in nombres:´ donne chaque valeur de la liste, l'une après l'autre, dans la variable ´x´. On l'ajoute au total.

´total += x´ est une écriture courte de ´total = total + x´.`,
    'debuter:23': R`On combine une **boucle** (pour voir chaque note) et une **condition** (pour ne compter que celles ≥ 10). Le compteur ´n´ n'augmente que lorsque la condition est vraie.

**Piège** : ´>= 10´ et non ´> 10´, car un 10 compte.`,
    'debuter:24': R`On garde un « champion » : au départ, le premier nombre. Chaque nombre plus grand que le champion prend sa place. À la fin, le champion est le plus grand.

**Pourquoi pas ´champion = 0´** : avec une liste de nombres négatifs comme ´[-3, -8]´, on renverrait 0, qui n'est même pas dans la liste.`,
    'debuter:25': R`On part d'une liste vide, et ´append´ ajoute un élément **à la fin**. La boucle va de 1 à 10 (´range(1, 11)´) et ajoute ´n * i´.`,
    'debuter:26': R`C'est un **filtre** : on parcourt la liste et on n'ajoute au résultat que les nombres qui vérifient la condition (´x > 0´). L'ordre est conservé, car on ajoute dans l'ordre du parcours.

**Strictement positifs** : 0 n'est pas retenu.`,
    'debuter:27': R`´while´ répète son bloc **tant que** la condition est vraie. On ajoute n, puis on le diminue de 1. Quand n devient -1, ´n >= 0´ est faux et la boucle s'arrête.

**Piège** : oublier ´n = n - 1´ crée une **boucle infinie**, car la condition reste toujours vraie.`,
    'debuter:28': R`´len()´ renvoie le nombre d'éléments : de caractères pour un texte, d'éléments pour une liste. ´len("python")´ vaut 6.`,
    'debuter:29': R`Les textes ont des **méthodes**, appelées avec un point : ´texte.upper()´ renvoie une copie en majuscules (le texte d'origine ne change pas). On colle ensuite ´"!!!"´ avec ´+´.`,
    'debuter:30': R`Une boucle ´for c in texte:´ donne chaque caractère. On compte ceux qui sont égaux à la lettre cherchée.

Python propose aussi ´texte.count(lettre)´, mais savoir l'écrire avec une boucle est la compétence visée.`,
    'debuter:31': R`´mot[0]´ donne le **premier caractère** (on compte à partir de 0 en programmation). On le met en majuscule avec ´.upper()´ et on colle les morceaux : initiale, point, initiale, point.`,
    'debuter:32': R`´mot[::-1]´ renvoie le mot à l'envers. Si le mot est égal à son inverse, c'est un palindrome : la comparaison ´==´ donne directement ´True´ ou ´False´.`,
    'debuter:33': R`´catalogue.get(article, 0)´ lit la valeur associée à la clé. Si la clé n'existe pas, on obtient la valeur par défaut 0 au lieu d'une erreur.

**À retenir** : ´catalogue[article]´ provoquerait une erreur (´KeyError´) pour un article absent.`,
    'debuter:34': R`´.items()´ parcourt un dictionnaire par paires (clé, valeur). Pour chaque article, on multiplie la quantité achetée par son prix (lu dans l'autre dictionnaire) et on ajoute au total.`,
    'debuter:35': R`Le schéma « compter avec un dictionnaire » : pour chaque vote, on lit le nombre actuel de voix (0 si le candidat n'a encore rien, grâce à ´get(v, 0)´) et on ajoute 1.

Ce schéma sert partout : compter des mots, des visites, des ventes par produit…`,
    'debuter:36': R`On essaie les valeurs de la plus grande à la plus petite. **Tant que** la valeur rentre dans la somme restante, on la donne et on la retire de la somme. Puis on passe à la valeur suivante.

**Exemple** : 38 € → 20, 10, 5, 2, 1.`,
    'debuter:37': R`**Le piège de l'ordre** : il faut tester « divisible par 3 **et** par 5 » (c'est-à-dire par 15) **en premier**. Sinon, 15 serait capté par le test « divisible par 3 » et donnerait ´"Fizz"´.

´str(n)´ transforme le nombre en texte, car la fonction doit toujours renvoyer du texte.`,

    // ---------------- Python : le langage ----------------
    'py-lang:1': R`Une **compréhension de liste** se lit comme une phrase : « x × x **pour** chaque x de 0 à n-1, **si** x est pair ». Elle remplace une boucle + un ´if´ + des ´append´.

**Structure** : ´[expression for variable in itérable if condition]´.`,
    'py-lang:2': R`Même principe que la compréhension de liste, avec des accolades et une paire ´clé: valeur´. ´{m: len(m) for m in mots}´ associe chaque mot à sa longueur.

**À savoir** : si un mot apparaît deux fois, la clé n'est gardée qu'une fois (un dictionnaire a des clés uniques).`,
    'py-lang:3': R`´sorted(..., key=...)´ trie selon la valeur renvoyée par la fonction ´key´. Avec un **tuple** ´(age, nom)´, Python compare d'abord l'âge, puis le nom en cas d'égalité.

La compréhension finale garde seulement les noms. **Déballage** : ´for nom, age in ...´ sépare chaque tuple en deux variables.`,
    'py-lang:4': R`Le **déballage étendu** : ´premier, *milieu, dernier = lst´ range le premier élément dans ´premier´, le dernier dans ´dernier´, et **tout le reste** (sous forme de liste) dans ´milieu´.

Avec deux éléments, ´milieu´ vaut ´[]´.`,
    'py-lang:5': R`On part d'une **copie** de ´a´ (´dict(a)´) pour ne pas modifier le dictionnaire reçu. Puis, pour chaque clé de ´b´, on additionne sa valeur à celle déjà présente (0 si absente, grâce à ´get´).

**Piège** : ´{**a, **b}´ fusionne aussi les dictionnaires, mais **remplace** les valeurs communes au lieu de les additionner.`,
    'py-lang:6': R`Un ´set´ (ensemble) ne contient que des valeurs uniques, et ´&´ calcule l'**intersection**. On trie le résultat, car un ensemble n'a pas d'ordre.`,
    'py-lang:7': R`Un **générateur** est une fonction qui contient ´yield´. À chaque ´yield´, il **produit** une valeur et se met en pause ; il reprend au même endroit à la demande suivante.

Grâce à cela, la boucle ´while True´ n'est pas infinie en pratique : on ne calcule que les valeurs demandées (avec ´next()´ ou ´itertools.islice´). La mémoire utilisée reste constante.`,
    'py-lang:8': R`´range(0, len(lst), n)´ donne les débuts de morceau 0, n, 2n… et ´lst[i:i + n]´ découpe la tranche. Une tranche qui dépasse la fin s'arrête simplement au dernier élément, ce qui donne un dernier morceau plus court, sans erreur.

**Usage réel** : traiter un gros fichier ou une API par lots de 100.`,
    'py-lang:9': R`Un **décorateur** est une fonction qui reçoit une fonction et renvoie une version « enveloppée ». ´@compter_appels´ au-dessus de ´saluer´ équivaut à ´saluer = compter_appels(saluer)´.
- ´wrapper´ augmente le compteur, puis appelle la vraie fonction avec ´*args, **kwargs´ (tous les arguments, quels qu'ils soient) ;
- ´@functools.wraps(f)´ recopie le nom et la documentation d'origine sur ´wrapper´.`,
    'py-lang:10': R`La **mémoïsation** consiste à garder en mémoire les résultats déjà calculés. Le dictionnaire ´cache´ (capturé par ´wrapper´, c'est une fermeture) associe les arguments au résultat.

Appliquée à ´fib´, elle transforme un coût exponentiel en coût linéaire : chaque ´fib(k)´ n'est calculé qu'**une fois**. Les appels récursifs passent aussi par le cache, car ´fib´ désigne désormais la version décorée.

**En pratique** : ´@functools.lru_cache´ fait la même chose.`,
    'py-lang:11': R`Un **gestionnaire de contexte** définit ´__enter__´ (début du bloc ´with´) et ´__exit__´ (fin du bloc, même en cas d'exception).
- ´__enter__´ mémorise une copie de la liste ;
- ´__exit__´ reçoit le type d'exception (´None´ si tout s'est bien passé). En cas d'erreur, ´self.liste[:] = self.copie´ remet le contenu **dans la même liste**, sans en créer une nouvelle ;
- ´return False´ laisse l'exception se propager après le retour en arrière.

C'est le principe des transactions de base de données.`,
    'py-lang:12': R`Points clés :
- une **exception métier** (´SoldeInsuffisant´) hérite de ´Exception´. L'appelant peut l'intercepter précisément, sans confondre avec d'autres erreurs ;
- le solde est stocké dans ´_solde´ (le tiret bas signale « interne ») et exposé en **lecture seule** par ´@property´ : on ne peut pas écrire ´compte.solde = 1000´ ;
- chaque méthode **valide ses entrées** avant de modifier l'état.`,
    'py-lang:13': R`Les **méthodes spéciales** (« dunder ») branchent la classe sur les opérateurs de Python :
- ´__str__´ pour ´print´ / ´str()´, ´__repr__´ pour le débogage ;
- ´__eq__´ définit ´==´ (égalité par valeur) ;
- ´__hash__´ est **obligatoire** pour aller dans un ´set´ ou servir de clé de dictionnaire, et doit être cohérent avec ´__eq__´ (deux points égaux ont le même hash) ;
- ´__add__´ définit ´+´.`,
    'py-lang:14': R`**Héritage** : ´Chien´ et ´Chat´ héritent de ´presenter()´ sans la réécrire, et chacun **redéfinit** ´parler()´.

**Polymorphisme** : ´presenter()´ appelle ´self.parler()´, et Python exécute la version de la **classe réelle** de l'objet. ´NotImplementedError´ dans la classe de base signale qu'une sous-classe doit fournir la méthode.`,
    'py-lang:15': R`Une **propriété avec setter** intercepte l'affectation ´t.celsius = v´ pour la valider.

Le constructeur écrit ´self.celsius = celsius´ (sans tiret bas) : il passe donc **aussi** par le setter, et la validation s'applique dès la création. La valeur est stockée dans ´self._c´.

´fahrenheit´ est une propriété **calculée** : elle n'est pas stockée, donc toujours cohérente avec ´celsius´.`,
    'py-lang:16': R`- ´@classmethod´ reçoit la **classe** (´cls´) et sert de **constructeur alternatif** : ´cls(j, m, a)´ fonctionne aussi pour une sous-classe de ´Date´.
- ´@staticmethod´ ne reçoit ni ´self´ ni ´cls´ : c'est une fonction utilitaire rangée dans la classe.
- ´{self.jour:02d}´ complète par un zéro à gauche (5 → 05).`,
    'py-lang:17': R`´@dataclass´ génère automatiquement ´__init__´, ´__repr__´ et ´__eq__´ à partir des champs annotés. On n'écrit que la logique métier (´total´).

Un champ avec valeur par défaut (´quantite: int = 1´) doit venir **après** ceux qui n'en ont pas. ´min(produits, key=…)´ trouve l'objet de prix minimal.`,
    'py-lang:18': R`´*nombres´ rassemble tous les arguments positionnels dans un **tuple**. ´operation´, placé après, devient un argument **nommé uniquement** : ´calculer(1, 2, operation="produit")´.

Lever ´ValueError´ pour une opération inconnue vaut mieux que renvoyer une valeur arbitraire : l'erreur est visible tout de suite.`,
    'py-lang:19': R`´**params´ rassemble les arguments nommés dans un **dictionnaire**. On trie les clés (pour un résultat stable), on forme les paires ´cle=valeur´ et on les joint avec ´&´.

**En vrai** : ´urllib.parse.urlencode´ s'occupe aussi d'encoder les caractères spéciaux (espaces, accents).`,
    'py-lang:20': R`Une **fermeture** (closure) est une fonction qui se souvient des variables de la fonction qui l'a créée. Chaque appel à ´fabrique_compteur´ crée un ´valeur´ distinct, et donc des compteurs indépendants.

´nonlocal valeur´ est indispensable pour **modifier** la variable englobante. Sans lui, ´valeur += pas´ créerait une variable locale et provoquerait une erreur.`,
    'py-lang:21': R`La clé ´(len(m), m)´ est un tuple : Python compare d'abord la longueur, puis le mot lui-même (ordre alphabétique) à longueur égale.`,
    'py-lang:22': R`´any(...)´ renvoie vrai si **au moins un** élément est vrai, ´all(...)´ si **tous** le sont. Avec une expression génératrice, ´any´ s'arrête dès le premier caractère qui convient.

Les parenthèses autour de l'expression permettent de l'écrire sur plusieurs lignes.`,
    'py-lang:23': R`´combinations(nums, k)´ produit tous les groupes de k éléments pris à des **positions distinctes**, sans tenir compte de l'ordre. On compte ceux dont la somme vaut la cible.

**Coût** : C(n, k) combinaisons, ce qui convient pour de petites listes.`,
    'py-lang:24': R`La mini-syntaxe de format des f-strings :
- ´:<12´ aligne à gauche sur 12 caractères ;
- ´:>3´ aligne à droite sur 3 ;
- ´:>8.2f´ aligne à droite sur 8, avec 2 décimales.

Idéal pour produire des tableaux en texte (factures, rapports en console).`,
    'py-lang:25': R`´defaultdict(list)´ crée automatiquement une liste vide pour une clé absente : ´g[k].append(m)´ fonctionne sans test préalable.

À la fin, on trie chaque groupe avec ´key=str.lower´, pour que « Bob » et « bob » soient comparés sans tenir compte de la casse.`,
    'py-lang:26': R`´try / except ValueError´ attrape **seulement** l'erreur de conversion attendue. Les autres erreurs (vrais bugs) continuent de remonter.

**Piège** : un ´except:´ nu attraperait tout, y compris les bugs, et les cacherait. On attrape toujours l'exception la plus précise possible.`,
    'py-lang:27': R`**Récursion sur une structure imbriquée** : pour chaque élément, si c'est une liste, on l'aplatit **par un appel récursif** et on ajoute ses éléments (´extend´) ; sinon, on ajoute l'élément (´append´).

Le cas de base est implicite : une liste sans sous-liste ne déclenche aucun appel récursif.`,
    'py-lang:28': R`La classe **encapsule** une liste Python (´_elements´) et n'expose que les opérations d'une pile : on ajoute et on retire **au sommet** (fin de liste, en O(1)).

´__len__´ permet d'écrire ´len(pile)´. Lever ´IndexError´ sur une pile vide donne un message clair plutôt qu'une erreur obscure.`,
    'py-lang:29': R`Un **cache LRU** (« le moins récemment utilisé sort en premier ») avec ´OrderedDict´, qui retient l'ordre des clés :
- chaque accès (´get´ ou ´put´) déplace la clé **à la fin** (´move_to_end´) : la fin contient les plus récentes ;
- quand la capacité est dépassée, ´popitem(last=False)´ retire la **première**, la plus ancienne.

Toutes les opérations sont en O(1). C'est la stratégie de nombreux caches (navigateurs, bases de données).`,
    'py-lang:30': R`Le **protocole d'itération** : ´__iter__´ renvoie l'itérateur (ici l'objet lui-même) et ´__next__´ renvoie la valeur suivante, ou lève ´StopIteration´ quand c'est fini. C'est exactement ce qu'utilise une boucle ´for´.

**Limite** : l'objet se « consomme ». Une seconde boucle sur le même objet ne produit rien.`,
    'py-lang:31': R`´filter´ garde les impairs, et ´reduce´ les combine deux à deux avec la multiplication. La **valeur initiale** ´1´ (3e argument) est renvoyée s'il n'y a aucun élément, et évite une erreur sur une séquence vide.

**Lisibilité** : en Python, une boucle ou ´math.prod´ est souvent plus claire que ´reduce´.`,

    // ---------------- Java : le langage ----------------
    'java-lang:1': R`**Encapsulation** : les champs sont ´private´ (inaccessibles de l'extérieur) et ´final´ (fixés une fois pour toutes). On les lit par des **getters**.

Le constructeur **valide** les dimensions et lève une exception si elles sont invalides : il est impossible de créer un rectangle incohérent. Les méthodes ´aire´, ´perimetre´ et ´estCarre´ calculent à partir des champs.`,
    'java-lang:2': R`Le solde est ´private´ et ne change que par ´deposer´ et ´retirer´, qui vérifient les règles :
- ´IllegalArgumentException´ : l'**argument** est invalide (montant ≤ 0) ;
- ´IllegalStateException´ : l'**état** de l'objet ne permet pas l'opération (solde insuffisant).

Choisir l'exception qui décrit le bon problème aide celui qui appelle la méthode.`,
    'java-lang:3': R`Une **interface** est un contrat : toute classe qui l'implémente (´implements Forme´) doit fournir ´aire()´ et ´nom()´.

**Polymorphisme** : ´aireTotale(List<Forme>)´ appelle ´f.aire()´ sans savoir si c'est un cercle ou un carré. Java exécute la bonne version, et ajouter un ´Triangle´ ne demande aucune modification de ´aireTotale´.`,
    'java-lang:4': R`Une **classe abstraite** factorise ce qui est commun (champs ´nom´ et ´salaireBase´, méthode ´fiche()´) et déclare ´abstract double salaire()´ sans l'implémenter. Chaque sous-classe doit la définir.

´fiche()´ appelle ´salaire()´ : c'est la version de la sous-classe réelle qui s'exécute (patron « méthode modèle »). ´super(nom, base)´ appelle le constructeur parent.

**Classe abstraite ou interface ?** La classe abstraite partage aussi de l'**état** (des champs).`,
    'java-lang:5': R`Par défaut, ´equals´ compare les **adresses** : deux ´Point(1, 2)´ distincts seraient différents.
- ´equals´ : même référence → vrai ; autre type → faux ; sinon on compare les champs.
- ´hashCode´ doit être **cohérent** avec ´equals´ (deux objets égaux ont le même hash), sinon ´HashSet´ et ´HashMap´ fonctionnent mal. ´Objects.hash(x, y)´ le calcule proprement.
- ´@Override´ fait vérifier par le compilateur qu'on redéfinit bien une méthode existante.`,
    'java-lang:6': R`´Comparable´ définit l'**ordre naturel** d'une classe, utilisé par ´Collections.sort´. ´compareTo´ renvoie un nombre négatif, nul ou positif.
- ´Double.compare(autre.note, note)´, avec les arguments **inversés**, donne l'ordre décroissant ;
- en cas d'égalité (´c == 0´), on départage par le nom.

**Piège** : ´(int)(note - autre.note)´ serait faux pour des écarts inférieurs à 1 (0,5 devient 0).`,
    'java-lang:7': R`´Comparator.comparing(String::length)´ trie par longueur, et ´.thenComparing(...)´ ajoute un critère secondaire. On trie une **copie** (´new ArrayList<>(mots)´) pour ne pas modifier la liste reçue.

´String::length´ est une **référence de méthode**, une lambda plus courte que ´s -> s.length()´.`,
    'java-lang:8': R`Trois schémas de base sur une ´List´ :
- **filtrer** : nouvelle liste, ´add´ si la condition est vraie ;
- **réduire** : un accumulateur ;
- **dédoublonner en gardant l'ordre** : un ´LinkedHashSet´ garde l'ordre d'insertion et ignore les doublons, puis on reconvertit en ´ArrayList´.

**À savoir** : une boucle ´for (int x : l)´ sur une ´List<Integer>´ « déballe » automatiquement chaque ´Integer´ en ´int´.`,
    'java-lang:9': R`- ´split("\\W+")´ découpe sur toute suite de caractères **non alphanumériques** (espaces, ponctuation) ;
- ´m.merge(mot, 1, Integer::sum)´ met 1 si le mot est absent, sinon additionne 1 à la valeur existante ;
- ´TreeMap´ garde les clés **triées**, ce qui donne un affichage stable.

On ignore la chaîne vide produite quand le texte commence par une ponctuation.`,
    'java-lang:10': R`Un **stream** décrit un traitement en étapes : ´filter´ garde les pairs, ´mapToInt´ transforme en carrés (en ´IntStream´, sans objets ´Integer´), et ´sum´ termine.

Le traitement est **paresseux** : rien ne s'exécute avant l'opération terminale (´sum´, ´collect´…).`,
    'java-lang:11': R`Le pipeline se lit dans l'ordre : filtrer (plus de 3 lettres) → transformer (majuscules) → trier → collecter dans une liste.

´String::toUpperCase´ est une référence de méthode. ´Collectors.toList()´ rassemble le résultat (en Java 16+, ´.toList()´ directement).`,
    'java-lang:12': R`´Collectors.groupingBy(clé, fabriqueDeMap, collecteurAval)´ :
- la clé de groupe est la longueur du mot ;
- ´TreeMap::new´ choisit une map **triée** par clé ;
- ´Collectors.toList()´ dit quoi faire des éléments de chaque groupe.

C'est l'équivalent Java du ´GROUP BY´ en SQL.`,
    'java-lang:13': R`´Optional´ rend l'**absence** de résultat explicite dans le type : l'appelant doit la traiter (´orElse("inconnu")´, ´ifPresent(...)´), au lieu de risquer une ´NullPointerException´.

´Optional.ofNullable(x)´ donne un Optional vide si x est null, plein sinon.

**Bonne pratique** : utiliser ´Optional´ en **retour** de méthode, pas comme champ ni comme paramètre.`,
    'java-lang:14': R`Une classe **générique** est paramétrée par des types (´A´, ´B´) : ´Paire<String, Integer>´ est vérifiée à la compilation, sans conversion.

´inverser()´ renvoie une ´Paire<B, A>´ : les types sont échangés en même temps que les valeurs. L'opérateur diamant ´new Paire<>(...)´ laisse le compilateur déduire les types.`,
    'java-lang:15': R`´<T extends Comparable<T>>´ est une **borne** : la méthode accepte n'importe quel type T, à condition qu'on puisse comparer ses éléments. On peut donc appeler ´compareTo´.

On lève ´NoSuchElementException´ pour une liste vide (il n'y a pas de maximum), comme le fait ´Collections.max´.`,
    'java-lang:16': R`Une ´enum´ Java est une vraie classe, qui peut avoir des méthodes.
- ´this == SAMEDI´ : les constantes d'enum se comparent avec ´==´ en toute sécurité ;
- ´ordinal()´ donne la position (LUNDI = 0) et ´values()´ le tableau de toutes les constantes. ´(ordinal() + 1) % 7´ fait revenir à LUNDI après DIMANCHE.`,
    'java-lang:17': R`Une **interface fonctionnelle** n'a qu'une méthode abstraite, et on peut donc l'implémenter avec une **lambda** : ´(a, b) -> a + b´.

La ´Map<String, Operation>´ associe chaque symbole à son comportement. On évite ainsi un grand ´switch´, et ajouter une opération se fait en une ligne. Le bloc ´static { … }´ remplit la map une seule fois, au chargement de la classe.`,
    'java-lang:18': R`Les ´String´ Java sont **immuables** : ´s = s + x´ dans une boucle crée une nouvelle chaîne à chaque tour (coût O(n²)). ´StringBuilder´ accumule dans un tampon modifiable, puis ´toString()´ produit le résultat.

**Séparateur** : on l'ajoute **avant** chaque élément sauf le premier (´if (i > 0)´), pour ne pas en avoir à la fin. ´String.join(sep, liste)´ fait de même quand on a déjà une liste.`,
    'java-lang:19': R`Une **exception vérifiée** hérite de ´Exception´ (et non de ´RuntimeException´). Le compilateur **oblige** l'appelant à la traiter (´try/catch´) ou à la déclarer (´throws´).

**Fabrique statique** : le constructeur est ´private´ et ´creer()´ valide **avant** de construire. Il est donc impossible d'obtenir une ´Personne´ avec un âge invalide.`,
    'java-lang:20': R`Un membre ´static´ appartient à la **classe**, pas à chaque objet : ´compteur´ est partagé par tous les tickets. ´++compteur´ incrémente **puis** renvoie la nouvelle valeur, ce qui donne des numéros à partir de 1.

´numero´ est ´final´ : propre à chaque ticket et fixé à la création.

**À savoir** : en multithread, il faudrait un ´AtomicInteger´.`,
    'java-lang:21': R`La pile **délègue** à une ´ArrayList´ et ajoute ou retire à la **fin** de la liste, en O(1). Retirer au début serait en O(n), car tous les éléments seraient décalés.

´EmptyStackException´ signale clairement l'erreur d'usage. Le paramètre générique ´<T>´ permet une pile de n'importe quel type.`,
    'java-lang:22': R`Une **liste chaînée** est une suite de nœuds, chacun contenant une valeur et une référence vers le suivant. ´tete´ pointe vers le premier.
- ajouter en fin : on parcourt jusqu'au dernier nœud (´suivant == null´) et on l'y accroche ;
- ´get(i)´ : on avance de i nœuds, en O(n) (contre O(1) pour un tableau) ;
- la classe interne ´Noeud´ est ´private static´ : un détail d'implémentation caché.

Le compteur ´taille´ évite de parcourir la liste pour connaître sa longueur.`,
    'java-lang:23': R`Un objet **immuable** ne change jamais après sa création : classe ´final´, champs ´private final´, aucune méthode qui modifie l'état. ´ajouter´ et ´multiplier´ renvoient un **nouvel** objet.

**Pourquoi des centimes en ´long´** : ´0.1 + 0.2´ ne vaut pas exactement 0,3 en ´double´. Pour l'argent, on compte en entiers (ou avec ´BigDecimal´).

L'immuabilité rend l'objet sûr à partager, y compris entre threads.`,
    'java-lang:24': R`Le **Builder** construit un objet complexe étape par étape, avec des appels chaînés (chaque méthode renvoie ´this´). ´build()´ valide l'ensemble (ici, une taille obligatoire) avant de créer la ´Pizza´.

Le constructeur de ´Pizza´ est ´private´ : on passe forcément par le builder. ´unmodifiableList´ empêche de modifier les garnitures de l'extérieur.

**Quand l'utiliser** : beaucoup de paramètres optionnels, plutôt qu'une dizaine de constructeurs.`,
    'java-lang:25': R`Le **Singleton** garantit une seule instance : constructeur ´private´, instance stockée dans un champ ´static´, créée au premier appel de ´getInstance()´. ´synchronized´ évite que deux threads la créent en même temps.

**Attention** : un singleton est un état global, difficile à tester. Dans les applications modernes, on préfère l'injection de dépendances (Spring crée par défaut une seule instance de chaque service).`,
    'java-lang:26': R`Le patron **Stratégie** : chaque façon de calculer une remise est une classe qui implémente ´Remise´. Le code qui calcule le prix reçoit une ´Remise´ et appelle ´appliquer´, sans savoir laquelle c'est.

Ajouter une nouvelle remise = ajouter une classe, **sans modifier** le code existant (principe ouvert/fermé). ´Math.max(0, …)´ empêche un total négatif.`,
    'java-lang:27': R`Implémenter ´Iterable<Integer>´ rend l'objet utilisable dans une boucle ´for (int x : intervalle)´. La méthode ´iterator()´ renvoie un ´Iterator´ avec :
- ´hasNext()´ : reste-t-il une valeur (´courant < fin´) ?
- ´next()´ : renvoie la valeur courante et avance de ´pas´ (exception s'il n'y a plus rien).

Une nouvelle instance d'itérateur à chaque appel permet de parcourir l'intervalle plusieurs fois.`,
    'java-lang:28': R`´try-with-resources´ ferme **automatiquement** toute ressource ´AutoCloseable´ déclarée entre les parenthèses, même en cas d'exception. Les ressources sont fermées dans l'**ordre inverse** de leur ouverture (B puis A), comme une pile.

**Usage réel** : fichiers, connexions à la base de données, sockets. On ne les ferme jamais « à la main » dans un ´finally´.`,

    // ---------------- JavaScript : le langage ----------------
    'js-lang:1': R`Une **fermeture** : les trois fonctions renvoyées se souviennent de la variable ´n´ de ´creerCompteur´, même après la fin de son exécution. ´n´ est **privée** : on ne peut la modifier qu'à travers ces fonctions.

´++n´ incrémente **puis** renvoie la nouvelle valeur. Chaque appel à ´creerCompteur´ crée un ´n´ distinct.`,
    'js-lang:2': R`´reduce(fn, 0)´ parcourt le tableau en accumulant : ´s´ est le total courant, ´a´ l'article. La valeur initiale ´0´ est indispensable (sans elle, un panier vide provoque une erreur).

´Math.round(t * 100) / 100´ arrondit à 2 décimales, car les nombres à virgule produisent des résultats comme ´0.30000000000000004´.`,
    'js-lang:3': R`Un **pipeline** de méthodes de tableau : ´filter´ (garder) → ´sort´ (ordonner) → ´map´ (transformer).
- ´sort((a, b) => a.prix - b.prix)´ : un résultat négatif place a avant b ;
- **piège** : ´sort()´ sans fonction trie **comme du texte** (´[10, 9].sort()´ donne ´[10, 9]´).

´filter´ crée un nouveau tableau, donc ´sort´ (qui modifie sur place) ne touche pas l'original.`,
    'js-lang:4': R`La **déstructuration** dans les paramètres extrait directement les propriétés de l'objet reçu, et ´age = 18´ fournit une valeur par défaut quand la propriété est **absente** (´undefined´).

Le **gabarit** entre accents graves insère les valeurs dans le texte. **Piège** : la valeur par défaut ne s'applique pas si la propriété vaut ´null´.`,
    'js-lang:5': R`- **rest** (´...objets´ en paramètre) rassemble tous les arguments dans un tableau ;
- **spread** (´{ ...acc, ...o }´) recopie les propriétés dans un nouvel objet. En cas de conflit, la **dernière** gagne ;
- ´Math.max(...nombres)´ « étale » le tableau en arguments.

On part d'un objet vide ´{}´ : les objets reçus ne sont jamais modifiés.`,
    'js-lang:6': R`´reduce´ construit un objet de groupes. ´(acc[k] ||= [])´ crée le tableau s'il n'existe pas encore, puis ´push´ ajoute l'élément.

Les navigateurs récents proposent ´Object.groupBy(liste, x => x[cle])´ qui fait la même chose.`,
    'js-lang:7': R`´Object.entries(obj)´ transforme l'objet en tableau de paires ´[clé, valeur]´. On inverse chaque paire avec ´map´, puis ´Object.fromEntries´ reconstruit un objet.

**À retenir** : passer par les paires permet d'utiliser toutes les méthodes de tableau (´filter´, ´map´, ´sort´) sur un objet.`,
    'js-lang:8': R`Dans une méthode classique, ´this´ désigne **l'objet à gauche du point au moment de l'appel**. Si on « détache » la méthode (´const f = p.saluer; f()´), ´this´ est perdu.

´bind(obj)´ crée une fonction dont le ´this´ est **fixé** pour toujours. C'est utile pour passer une méthode comme callback (écouteur d'événement, ´setTimeout´).

**Piège** : une fonction fléchée n'a pas son propre ´this´. Elle n'est donc pas adaptée comme méthode d'objet littéral.`,
    'js-lang:9': R`- ´extends´ fait hériter ´Chien´ de ´Animal´ ; il redéfinit seulement ´parler()´ ;
- ´get description()´ est un **getter** : on l'utilise comme une propriété (´chien.description´, sans parenthèses) ;
- ´description´ appelle ´this.parler()´, qui exécute la version de la classe réelle (**polymorphisme**) ;
- ´static creer´ est une **fabrique** appelée sur la classe (´Animal.creer('chien', 'Rex')´).`,
    'js-lang:10': R`Un champ ´#solde´ est **réellement privé** : ´compte.#solde´ hors de la classe est une erreur de syntaxe. On le lit par le getter ´solde´ et on ne le modifie que par ´deposer´ et ´retirer´, qui valident.

´return this´ permet le **chaînage** : ´compte.deposer(100).retirer(30)´. ´RangeError´ indique une valeur hors des limites permises.`,
    'js-lang:11': R`´new Promise((resolve) => …)´ crée une promesse ; on appelle ´resolve(valeur)´ quand le résultat est prêt. Ici, ´setTimeout´ appelle ´resolve´ après ´ms´ millisecondes.

On l'utilise ensuite avec ´await attendre(500, "ok")´. C'est la façon de transformer une API à callback en promesse.`,
    'js-lang:12': R`´ids.map(charger)´ **lance tous les chargements immédiatement** et produit un tableau de promesses. ´Promise.all´ attend qu'elles soient **toutes** résolues et renvoie les résultats **dans l'ordre des ids**, quel que soit l'ordre d'arrivée.

**Piège** : un ´await´ dans une boucle ´for´ ferait les chargements **l'un après l'autre** (temps total = somme des durées au lieu du maximum). Si une promesse échoue, ´Promise.all´ échoue ; ´Promise.allSettled´ les attend toutes.`,
    'js-lang:13': R`Avec ´async/await´, une promesse rejetée se comporte comme une exception : ´try/catch´ l'intercepte.

**Piège** : écrire ´return promesse´ sans ´await´ dans le ´try´ laisserait passer l'erreur. Le ´catch´ ne voit que les promesses **attendues** à l'intérieur du bloc.`,
    'js-lang:14': R`Une boucle de n tentatives : ´return await fn()´ sort dès la première réussite. En cas d'échec, on mémorise l'erreur et on recommence. Après n échecs, on relance la **dernière** erreur, pour que l'appelant sache pourquoi.

**En vrai** : on ajoute une attente croissante entre les essais (« backoff exponentiel ») pour ne pas surcharger un serveur en difficulté.`,
    'js-lang:15': R`Le **debounce** n'exécute la fonction qu'après un temps de calme. Chaque appel **annule** le minuteur précédent (´clearTimeout´) et en relance un nouveau. Seul le dernier appel d'une rafale aboutit.

L'identifiant ´id´ est gardé dans une fermeture, partagée entre les appels.

**Usage** : recherche pendant la frappe (une requête quand l'utilisateur s'arrête), redimensionnement de fenêtre.`,
    'js-lang:16': R`Le cache est une ´Map´ capturée par la fermeture. La clé est ´JSON.stringify(args)´ : deux appels avec les mêmes arguments donnent la même chaîne. Si le résultat est connu, on le renvoie sans recalculer.

**Limites** : la fonction doit être **pure** (même entrée, même sortie, sans effet de bord), et les arguments doivent être sérialisables.`,
    'js-lang:17': R`´fn.length´ donne le nombre de paramètres attendus. ´suite´ accumule les arguments reçus :
- s'il y en a assez, on appelle ´fn´ ;
- sinon, on renvoie une nouvelle fonction qui attend la suite et rappelle ´suite´ avec **tous** les arguments réunis.

Ainsi ´curry(add3)(1)(2)(3)´, ´(1, 2)(3)´ et ´(1)(2, 3)´ donnent le même résultat.`,
    'js-lang:18': R`´pipe´ renvoie une fonction qui passe la valeur à travers chaque fonction, de gauche à droite. ´reduce´ est parfait pour cela : l'accumulateur est la **valeur courante**, et chaque étape la transforme.

**Usage** : construire des traitements lisibles à partir de petites fonctions (´pipe(nettoyer, valider, enregistrer)´).`,
    'js-lang:19': R`Une **copie profonde récursive** :
- tableau : on copie chaque élément récursivement (´map´) ;
- objet : nouvel objet, et copie récursive de chaque propriété ;
- valeur primitive (nombre, texte, booléen, null) : on la renvoie telle quelle, car elle est déjà immuable.

**Piège** : une copie superficielle (´{...obj}´) partage les sous-objets. Modifier ´copie.adresse.ville´ modifierait aussi l'original.`,
    'js-lang:20': R`- ´a === b´ règle les primitives identiques et les références identiques ;
- si l'un n'est pas un objet (ou vaut ´null´, car ´typeof null === 'object'´), ils sont différents ;
- un tableau n'est pas égal à un objet ;
- sinon : même nombre de clés, et chaque valeur **récursivement** égale.

**Pourquoi** : ´===´ sur deux objets compare leur **identité**, pas leur contenu (´{a: 1} === {a: 1}´ vaut ´false´).`,
    'js-lang:21': R`Pour chaque élément, si c'est un tableau **et** qu'il reste de la profondeur, on l'aplatit récursivement avec ´profondeur - 1´ et on étale le résultat (´push(...)´). Sinon, on l'ajoute tel quel.

´Infinity - 1´ vaut toujours ´Infinity´ : la valeur par défaut aplatit donc complètement.`,
    'js-lang:22': R`Le patron **observateur** : une ´Map´ associe chaque nom d'événement à la liste de ses écouteurs.
- ´on´ ajoute un écouteur, ´off´ le retire (en filtrant la liste) ;
- ´emit´ appelle chaque écouteur avec les arguments ;
- ´once´ enveloppe la fonction pour qu'elle se désinscrive après son premier appel. La propriété ´origine´ permet de la retirer avec ´off(fn)´.

C'est le mécanisme des ´addEventListener´ du navigateur et des ´EventEmitter´ de Node.`,
    'js-lang:23': R`Une ´Map´ accepte des clés de **n'importe quel type** (le nombre 1 et le texte « 1 » sont distincts) et garde l'**ordre d'insertion**, d'où l'ordre de première apparition.

´(m.get(x) || 0) + 1´ : on part de 0 si la valeur n'a pas encore été vue.`,
    'js-lang:24': R`´function*´ déclare un **générateur** : chaque ´yield´ produit une valeur et met la fonction en pause jusqu'à la demande suivante.
- ´naturels()´ est infini, mais ne calcule que ce qu'on lui demande ;
- ´prendre´ parcourt n'importe quel itérable avec ´for…of´ et s'arrête (´break´) après n éléments, ce qui arrête aussi le générateur.`,
    'js-lang:25': R`Un objet est **itérable** s'il a une méthode ´[Symbol.iterator]´ qui renvoie un itérateur. En l'écrivant comme générateur (´*[Symbol.iterator]()´), chaque appel crée un **nouvel** itérateur, et l'objet peut donc être parcouru plusieurs fois.

Il devient utilisable avec ´for…of´, ´[...intervalle]´ et ´Array.from´.`,
    'js-lang:26': R`- ´[\w.+-]+´ : un ou plusieurs caractères autorisés avant le ´@´ ;
- ´[\w-]+(\.[\w-]+)+´ : un domaine avec **au moins un point** ;
- l'option ´g´ renvoie **toutes** les correspondances. ´match´ renvoie ´null´ s'il n'y en a aucune, d'où ´|| []´ ;
- ´^\d{5}$´ : exactement 5 chiffres, du **début** (´^´) à la **fin** (´$´) du texte. Sans ces ancres, ´"a12345b"´ serait accepté.`,
    'js-lang:27': R`- ´?.´ (**chaînage optionnel**) : si la valeur à gauche est ´null´ ou ´undefined´, l'expression entière vaut ´undefined´, sans erreur ;
- ´??´ (**coalescence des nuls**) : valeur par défaut seulement si la gauche vaut ´null´ ou ´undefined´.

**Piège** : avec ´||´, une quantité de ´0´ serait remplacée par 1, car 0 est « faux ». ´??´ garde le 0.`,
    'js-lang:28': R`´JSON.parse´ lève une ´SyntaxError´ sur un texte invalide. On l'entoure d'un ´try/catch´ pour renvoyer la valeur par défaut. ´catch {´ sans variable est permis quand on n'a pas besoin de l'erreur.

**Règle** : toute donnée venue de l'extérieur (fichier, réseau, ´localStorage´) peut être invalide.`,
    'js-lang:29': R`Divisions avec reste : heures = ´Math.floor(s / 3600)´, minutes = ´Math.floor((s % 3600) / 60)´, secondes = ´s % 60´. Puis ´padStart(2, '0')´ complète chaque nombre à 2 caractères, et ´join(':')´ assemble.`,
    'js-lang:30': R`Soustraire deux ´Date´ donne un écart en **millisecondes**. On divise par 86 400 000 (24 × 60 × 60 × 1000) pour obtenir des jours.

´Math.round´ absorbe le décalage d'une heure lors des changements d'heure été/hiver, qui donnerait sinon 0,958 jour.`,

    // ---------------- TypeScript ----------------
    'ts:1': R`Les annotations (´notes: number[]´, ´: number´ en retour) font vérifier par le compilateur qu'on passe les bons types. Une erreur de type est signalée **avant** l'exécution.

La logique : deux accumulateurs (somme pondérée et somme des coefficients), puis la garde contre la division par zéro.`,
    'ts:2': R`Une ´interface´ décrit la **forme** d'un objet. ´email?´ est **optionnelle** : son type est ´string | undefined´, et TypeScript oblige à tester sa présence avant de l'utiliser.

La fonction construit le texte de base selon la présence de l'e-mail, puis ajoute « [inactif] » si nécessaire.`,
    'ts:3': R`Une **union discriminée** : chaque variante a un champ ´type´ littéral différent. Dans chaque ´case´, TypeScript **rétrécit** ´f´ à la bonne variante (dans ´case 'cercle'´, ´f.rayon´ existe).

**Exhaustivité** : dans ´default´, ´f´ est de type ´never´ si tous les cas sont traités. Si on ajoute une forme sans la gérer, l'affectation à une variable ´never´ devient une **erreur de compilation**.`,
    'ts:4': R`Le **rétrécissement** (narrowing) : après ´if (v === null) return´, TypeScript sait que v n'est plus ´null´. Après chaque test ´typeof´, il connaît le type exact, ce qui autorise ´toFixed´ seulement sur un nombre.

Le dernier ´return´ ne peut concerner qu'un booléen : tous les autres cas ont été éliminés.`,
    'ts:5': R`Une fonction **générique** ´<T>´ fonctionne pour n'importe quel type, **en conservant** ce type : ´premier([1, 2])´ est un ´number | undefined´, ´premier(["a"])´ un ´string | undefined´.

´| undefined´ rappelle qu'un tableau vide n'a pas de premier élément. ´[A, B]´ → ´[B, A]´ inverse aussi les **types**.`,
    'ts:6': R`´T extends { length: number }´ est une **contrainte** : T peut être n'importe quel type **qui possède** ´length´ (string, tableau…). On peut donc lire ´a.length´, et le résultat garde le type exact passé en argument.`,
    'ts:7': R`´keyof T´ est l'union des noms de propriétés de T. ´K extends keyof T´ n'autorise donc que des clés existantes. ´T[K]´ est le **type de la propriété** K.

Résultat : ´extraire(users, "nom")´ est typé ´string[]´, et ´extraire(users, "nmo")´ est refusé à la compilation.`,
    'ts:8': R`La classe générique ´Pile<T>´ garantit qu'une ´Pile<number>´ ne contient que des nombres. ´private´ cache le tableau interne. ´depiler´ et ´sommet´ renvoient ´T | undefined´ pour une pile vide, ce que l'appelant doit gérer.

´get taille()´ est un getter : on écrit ´pile.taille´.`,
    'ts:9': R`´T extends { id: number }´ : le dépôt accepte n'importe quelle entité **qui a un id numérique**. Il peut donc indexer par ´item.id´.

La ´Map´ donne des recherches et suppressions en O(1). ´[...this.items.values()]´ transforme l'itérateur de valeurs en tableau. C'est le patron **Repository**, très utilisé côté backend.`,
    'ts:10': R`Un ´enum´ numérique associe un nom à un nombre (Brouillon = 0…). TypeScript génère aussi la correspondance **inverse** : ´Statut[0]´ vaut ´"Brouillon"´, ce qu'utilise ´libelle´.

**Alternative moderne** : une union de littéraux, ´type Statut = 'brouillon' | 'publie'´, plus légère et lisible dans les données JSON.`,
    'ts:11': R`- ´Readonly<T>´ rend toutes les propriétés non modifiables : le compilateur refuse ´obj.nom = …´ ;
- ´Partial<T>´ rend toutes les propriétés optionnelles : parfait pour des modifications partielles.

´{ ...obj, ...modifs }´ crée un **nouvel** objet (immutabilité), comme le font les reducers Redux et les signaux Angular.`,
    'ts:12': R`´Record<string, number>´ décrit un objet dont les clés sont des textes et les valeurs des nombres. On compte avec ´(r[k] ?? 0) + 1´ : ´??´ fournit 0 pour une catégorie pas encore vue.`,
    'ts:13': R`´Omit<T, 'motDePasse'>´ fabrique un type **sans** cette propriété. La déstructuration ´const { motDePasse, ...reste } = u´ sépare le mot de passe du reste, et on ne renvoie que ´reste´.

**Sécurité** : le type garantit à la compilation qu'aucune réponse d'API typée ´UtilisateurPublic´ ne peut contenir le mot de passe.`,
    'ts:14': R`Une **garde de type** personnalisée renvoie ´a is Poisson´ : quand elle renvoie vrai, TypeScript sait que ´a´ est un ´Poisson´ dans la branche correspondante (et un ´Oiseau´ dans l'autre). ´'nager' in a´ teste la présence de la propriété à l'exécution.`,
    'ts:15': R`Un **tuple** ´[number, number]´ est un tableau de longueur et de types fixés. L'appelant déstructure : ´const [min, max] = minMax(t)´.

On lève une ´RangeError´ pour un tableau vide (´Math.min()´ sans argument renverrait ´Infinity´). **Limite** : ´Math.min(...t)´ échoue sur des tableaux de plusieurs centaines de milliers d'éléments ; une boucle est alors préférable.`,
    'ts:16': R`´type Operation = (a: number, b: number) => number´ nomme un **type de fonction**. ´Record<string, Operation>´ est un objet de fonctions. On applique chacune avec ´Object.entries´.

Toute fonction de la bonne signature est acceptée, sans héritage ni classe.`,
    'ts:17': R`Les **surcharges** déclarent plusieurs signatures publiques : l'appelant obtient le **type de retour exact** selon l'argument (un ´string´ donne un ´string´). Une seule implémentation (la dernière signature, non visible de l'extérieur) traite tous les cas avec des tests ´typeof´.

Pour le nombre : on inverse les chiffres de la valeur absolue, puis on remet le signe avec ´Math.sign´.`,
    'ts:18': R`- ´abstract aire()´ oblige chaque sous-classe à l'implémenter, et on ne peut pas instancier ´Forme´ directement ;
- ´constructor(public readonly nom: string)´ déclare **et** initialise la propriété en une ligne (propriété de paramètre) ;
- ´decrire()´ est commun et appelle ´aire()´ de la sous-classe ; ´super('carré')´ appelle le constructeur parent.`,
    'ts:19': R`´implements Comparable<Version>´ oblige à fournir ´comparerA´. La comparaison de versions se fait **numériquement, partie par partie** : 1.10 > 1.2, car 10 > 2. Comparés comme du texte, « 1.10 » < « 1.2 ».

´?? 0´ traite une partie manquante comme 0 : 1.0 = 1.0.0. Le premier écart non nul décide.`,
    'ts:20': R`Les **propriétés de paramètres** (´public readonly titulaire´, ´private solde = 0´) déclarent et affectent les champs directement dans la signature du constructeur.
- ´readonly´ : le titulaire ne peut plus changer ;
- ´private´ : le solde n'est accessible que par les méthodes, qui valident.

L'historique garde chaque opération (dépôt positif, retrait négatif).`,
    'ts:21': R`Le type ´Resultat<T>´ rend l'échec **visible dans le type de retour** : l'appelant doit tester ´r.ok´ avant d'accéder à ´r.valeur´, et TypeScript l'y oblige grâce à l'union discriminée.

C'est l'approche de Rust (´Result´) et de nombreuses bibliothèques. Les exceptions, elles, sont invisibles dans les signatures.`,
    'ts:22': R`Une fonction ´async´ renvoie toujours une ´Promise´ : ´Promise<string[]>´ décrit le résultat **après** ´await´. Recevoir la fonction ´charger´ en paramètre (injection) permet de la remplacer par une fausse source dans les tests.

Ensuite, c'est un pipeline classique : ´filter´ → ´map´ → ´sort´.`,
    'ts:23': R`´K extends PropertyKey´ (string, number ou symbol) garantit que la valeur renvoyée par ´cle´ peut servir de clé d'objet. ´Record<K, T[]>´ type précisément le résultat.

´{} as Record<K, T[]>´ est une **assertion** : l'objet est vide au départ, mais il sera rempli au fil de la boucle.`,
    'ts:24': R`Un **type mappé** ´{ [K in keyof T]: (v: T[K]) => boolean }´ crée, pour chaque propriété de T, un validateur qui reçoit **le bon type** : le validateur de ´age´ reçoit un ´number´.

La fonction garde les clés dont le validateur renvoie faux. L'assertion ´as (keyof T)[]´ est nécessaire, car ´Object.keys´ renvoie toujours ´string[]´.`,
    'ts:25': R`Les données externes doivent être typées ´unknown´ (et non ´any´) : TypeScript interdit alors de les utiliser **avant vérification**.

La garde ´estProduit´ teste chaque champ (type texte, nombre, tableau de textes). Après ´filter(estProduit)´, le tableau est typé ´Produit[]´.

**À retenir** : les types TypeScript disparaissent à l'exécution. Pour des données externes, seule une vérification réelle (ou une bibliothèque comme Zod) protège.`,
    'ts:26': R`La ´Map´ est ´private´ et ne change que par les méthodes, qui appliquent les règles :
- ´retirer´ refuse (´false´) si le stock est insuffisant ;
- une quantité tombée à 0 supprime l'entrée, ce qui garde l'inventaire propre ;
- ´quantite()´ renvoie 0 pour un produit inconnu (´?? 0´), et sert aux autres méthodes.`,
    'ts:27': R`Modéliser l'état d'un écran par une **union discriminée** rend les états impossibles **impossibles à écrire** : on ne peut pas avoir à la fois des données et une erreur.

Dans chaque ´case´, seules les propriétés de ce statut sont accessibles. C'est le modèle recommandé pour les écrans React, Angular et Flutter qui chargent des données.`,
    'ts:28': R`Les génériques ´A extends unknown[]´ (types des arguments) et ´R´ (type de retour) font que la version mémoïsée a **exactement la même signature** que l'originale : l'appelant ne perd aucune information de type.

Le cache utilise ´JSON.stringify(args)´ comme clé. ´as R´ est sûr ici, car la valeur vient d'être enregistrée.`,
    'ts:29': R`Le type ´E´ décrit chaque événement et le type de sa charge : ´{ connexion: string; achat: number }´. Grâce à ´K extends keyof E´, ´on('achat', f)´ impose que ´f´ reçoive un ´number´, et ´emit('achat', "x")´ est refusé à la compilation.

´on´ renvoie une fonction de **désinscription**, un motif courant (React ´useEffect´, RxJS).`,

    // ---------------- React ----------------
    'react:1': R`Un composant React est une **fonction qui renvoie du JSX** (du HTML dans le JavaScript). Les accolades ´{nom}´ insèrent une valeur JavaScript dans le rendu.

Le nom du composant commence par une **majuscule** : c'est ainsi que React distingue ´<Salut />´ d'une balise HTML.`,
    'react:2': R`Les **props** sont les paramètres du composant, reçus dans un objet qu'on déstructure : ´({ actif })´. L'opérateur ternaire choisit la classe et le texte selon ´actif´.

**Piège** : en JSX, on écrit ´className´ (et non ´class´, mot réservé en JavaScript).`,
    'react:3': R`´articles.map(a => <li key={a}>{a}</li>)´ transforme chaque donnée en élément. La prop ´key´ permet à React de reconnaître chaque élément d'un rendu à l'autre, et de ne mettre à jour que ce qui a changé.

**Piège** : utiliser l'indice comme ´key´ cause des bugs si la liste est réordonnée ou filtrée. Préférez un identifiant stable.`,
    'react:4': R`´useState(0)´ renvoie la valeur courante et une fonction pour la modifier. Appeler ´setN´ **redessine** le composant avec la nouvelle valeur.

´onClick={() => setN(n + 1)}´ passe une **fonction** (et non ´setN(n + 1)´, qui s'exécuterait à chaque rendu). Pour se baser sur la valeur précédente, la forme ´setN(v => v + 1)´ est la plus sûre.`,
    'react:5': R`L'attribut ´disabled={n === 0}´ désactive le bouton selon l'état : l'interface **découle** de l'état, on ne la modifie pas à la main.

On borne aussi dans le gestionnaire (´Math.min(max, v + 1)´) pour que la règle reste vraie même si le bouton est déclenché autrement.`,
    'react:6': R`Un état booléen et une bascule : ´setAllume(a => !a)´. Le texte du paragraphe et du bouton sont **calculés** à partir de l'état avec des ternaires. Il n'y a qu'une seule source de vérité.`,
    'react:7': R`Un **champ contrôlé** : sa valeur vient de l'état (´value={nom}´), et chaque frappe met l'état à jour (´onChange={e => setNom(e.target.value)}´). React est ainsi la seule source de vérité, et l'affichage « Bonjour, … » se met à jour à chaque touche.

´nom.trim() || "inconnu"´ (ou un ternaire) gère le champ vide.`,
    'react:8': R`À la soumission :
1. ´e.preventDefault()´ empêche le navigateur de recharger la page ;
2. on **valide** (e-mail contenant ´@´, mot de passe assez long) et on range les messages d'erreur dans l'état ;
3. on n'affiche les erreurs qu'après une tentative.

**À retenir** : la validation côté client améliore l'expérience utilisateur, mais le serveur doit **toujours** revalider.`,
    'react:9': R`L'état contient le texte saisi et la liste des tâches. À l'ajout :
- on ignore une saisie vide (´trim()´) ;
- on crée un **nouveau tableau** ´[...taches, texte]´ : React ne détecte un changement que si la référence change, et ´push´ ne suffit pas ;
- on vide le champ.`,
    'react:10': R`On ne stocke **que** le terme de recherche dans l'état. La liste filtrée est **calculée** à chaque rendu : ´fruits.filter(f => f.toLowerCase().includes(terme.toLowerCase()))´.

**Bonne pratique** : ne mettez pas dans l'état ce qui se calcule à partir d'autres données. On évite ainsi les incohérences.`,
    'react:11': R`**Remonter l'état** : quand deux composants ont besoin de la même donnée, on la place dans leur **parent commun**. Le parent passe la valeur et une fonction de rappel (´onChoisir´) en props. L'enfant appelle cette fonction au clic, sans posséder l'état.

Les données **descendent** par les props, les événements **remontent** par les callbacks.`,
    'react:12': R`´children´ contient ce qui est placé **entre** les balises du composant : ´<Carte titre="…">contenu</Carte>´. ´Carte´ fournit le cadre, l'appelant fournit le contenu.

C'est la **composition**, le moyen principal de réutiliser des composants en React (plutôt que l'héritage).`,
    'react:13': R`Un composant qui renvoie ´null´ n'affiche **rien**. ´if (messages.length === 0) return null;´ en tête de fonction, puis le rendu normal.

Pour l'accord (« 1 message », « 3 messages »), un ternaire sur la longueur.

**Piège** : ´{messages.length && <p>…</p>}´ affiche « 0 » quand la liste est vide. Préférez ´length > 0 &&´.`,
    'react:14': R`L'état ne retient que l'**indice** de l'onglet actif. Chaque bouton le change au clic, et on affiche ´onglets[actif].contenu´.

Ajouter une classe « actif » au bouton sélectionné (´className={i === actif ? "actif" : ""}´) donne le retour visuel.`,
    'react:15': R`L'état est le **numéro de page**. Tout le reste est calculé :
- nombre de pages = ´Math.ceil(elements.length / parPage)´ ;
- éléments affichés = ´elements.slice((page - 1) * parPage, page * parPage)´ ;
- boutons précédent et suivant ´disabled´ aux extrémités.`,
    'react:16': R`´useEffect(() => { … }, [intervalle])´ s'exécute **après** l'affichage. On y démarre le ´setInterval´. La fonction renvoyée est le **nettoyage** : React l'appelle au démontage (ou avant de relancer l'effet), et elle arrête l'intervalle avec ´clearInterval´.

**Sans nettoyage** : l'intervalle continue après la disparition du composant (fuite de mémoire, et mises à jour d'un composant qui n'existe plus).`,
    'react:17': R`Trois états possibles : chargement, données ou erreur. Dans ´useEffect´ (tableau de dépendances vide : une fois au montage), on appelle ´charger()´, puis ´then´ range les données et ´catch´ range l'erreur. Le rendu affiche l'état correspondant.

**Bonne pratique** : un drapeau « annulé » dans le nettoyage évite de mettre à jour un composant démonté si la réponse arrive tard.`,
    'react:18': R`Un **reducer** est une fonction **pure** ´(état, action) => nouvelÉtat´ : jamais de modification de l'état reçu, toujours un nouvel objet (´{ ...etat, articles: […] }´). Un ´switch´ sur ´action.type´ traite chaque action, et ´default´ renvoie l'état inchangé.

**Pourquoi pur** : facile à tester (pas besoin d'interface), prévisible, et React détecte les changements par référence.`,
    'react:19': R`´useReducer(reducer, "vert")´ renvoie l'état et ´dispatch´. Le bouton appelle ´dispatch({ type: "suivant" })´ et le reducer décrit les transitions vert → orange → rouge → vert.

**useReducer ou useState ?** useReducer convient quand l'état suit des **règles de transition** : toute la logique est au même endroit.`,
    'react:20': R`Un **hook personnalisé** est une fonction qui commence par ´use´ et utilise d'autres hooks. Il **regroupe une logique réutilisable** (état + fonctions) et la partage entre composants.

Chaque composant qui appelle ´useCompteur()´ obtient **son propre** état. On partage la logique, pas les données.`,
    'react:21': R`Renvoyer un **tuple** ´[valeur, basculer]´ (comme ´useState´) permet à l'appelant de nommer librement : ´const [ouvert, basculerMenu] = useBascule()´. ´basculer´ utilise la forme fonctionnelle ´setV(v => !v)´.`,
    'react:22': R`Le **Context** évite de passer une prop à travers de nombreux niveaux (« prop drilling »).
1. ´createContext()´ crée le contexte ;
2. le ´Provider´ fournit une valeur (le thème et la fonction de bascule) à tout son sous-arbre ;
3. ´useContext(ThemeContext)´ la lit dans n'importe quel descendant.

Quand la valeur change, tous les consommateurs sont redessinés.`,
    'react:23': R`´useRef´ garde une valeur **entre les rendus sans en provoquer** : modifier ´ref.current´ ne redessine pas. Dans un ´useEffect´ exécuté **après** chaque rendu, on mémorise la valeur actuelle. Au rendu suivant, ´ref.current´ contient donc encore la précédente.

**Autre usage** : référencer un élément du DOM (focus d'un champ).`,
    'react:24': R`´useMemo(() => calcul, [joueurs, ordre])´ ne refait le tri que si ´joueurs´ ou ´ordre´ changent.

**Piège** : ´sort()´ modifie le tableau **sur place**. On trie une copie, ´[...joueurs].sort(...)´, sinon on modifierait la prop reçue, ce qui est interdit en React.`,
    'react:25': R`L'état est l'**ensemble des produits cochés** (un tableau d'ids ou un ´Set´). Cocher ou décocher crée un nouvel ensemble. Le total est **calculé** : on filtre les produits sélectionnés et on additionne leurs prix (´reduce´).

On ne stocke pas le total dans l'état, car il se déduit de la sélection.`,

    // ---------------- Angular ----------------
    'angular:1': R`Un **pipe** transforme une valeur pour l'affichage : ´{{ texte | tronquer:30 }}´. Sa méthode ´transform(valeur, ...params)´ doit être **pure** (même entrée, même sortie).

Logique : si le texte tient, on le renvoie ; sinon, on coupe et on ajoute « … ». Le paramètre ´max = 20´ a une valeur par défaut.`,
    'angular:2': R`´nom.trim().split(/\s+/)´ découpe sur un ou plusieurs espaces. On prend la première lettre de chaque mot en majuscule, puis ´join('')´.

**Garde** : une chaîne vide ou nulle renvoie ´""´. Un pipe ne doit jamais planter sur une valeur inattendue, car il est appelé directement par le gabarit.`,
    'angular:3': R`On divise par 1024 tant que la valeur dépasse 1024, en avançant dans la liste des unités ´['o', 'Ko', 'Mo', 'Go']´. On formate ensuite avec une décimale.

**À retenir** : une boucle sur un tableau d'unités évite une cascade de ´if´.`,
    'angular:4': R`Le formatage français : séparateur de milliers (espace), virgule décimale, symbole après le nombre. On sépare partie entière et décimales, on insère les espaces tous les 3 chiffres en partant de la droite (expression régulière ´\B(?=(\d{3})+(?!\d))´), puis on assemble.

**En vrai** : le pipe intégré ´currency´ avec la locale ´fr´, ou ´Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' })´.`,
    'angular:5': R`Un **service** centralise la logique métier et l'état partagé ; les composants restent simples.
- ´ajouter´ incrémente la quantité si la ligne existe, sinon l'ajoute ;
- ´total´ est **calculé** (´reduce´) ;
- ´getLignes()´ renvoie une **copie** : un composant ne peut pas modifier l'état interne sans passer par les méthodes du service.`,
    'angular:6': R`Un ´BehaviorSubject´ garde une **valeur courante** et la renvoie immédiatement à tout nouvel abonné (contrairement à un ´Subject´ simple).

Le sujet est ´private´ ; on expose ´valeur$ = sujet.asObservable()´ en **lecture seule** : seul le service peut émettre (´next´). C'est le patron classique du « store » avec RxJS.`,
    'angular:7': R`Chaque ajout reçoit un id croissant (compteur interne). L'état est **remplacé** par un nouveau tableau à chaque changement (´[...liste, n]´, ´liste.filter(...)´), puis réémis.

**Immutabilité** : les abonnés reçoivent une nouvelle référence. La détection de changements (et ´OnPush´) le voit, et l'ancienne liste reste intacte.`,
    'angular:8': R`Un **signal** contient une valeur réactive : ´compte()´ la lit, ´compte.set(v)´ ou ´compte.update(v => v + 1)´ la modifie.

´computed(() => compte() * 2)´ crée un signal **dérivé**, recalculé automatiquement quand ´compte´ change, et seulement à ce moment-là (mémoïsé). Le gabarit se met à jour sans abonnement manuel.`,
    'angular:9': R`Un **store à signaux** : ´taches´ est la source, ´restantes´ un ´computed´. Les méthodes utilisent ´update´ avec des copies : ´[...t, nouvelle]´ pour ajouter, ´t.map(x => x.id === id ? { ...x, faite: !x.faite } : x)´ pour basculer.

**Pourquoi immuable** : modifier l'objet en place ne change pas la référence, et le signal ne détecte pas la modification.`,
    'angular:10': R`Deux signaux sources (´terme´, ´elements´) et un ´computed´ ´resultats´ qui filtre ´elements()´ selon ´terme()´ (insensible à la casse). Modifier l'un ou l'autre recalcule automatiquement les résultats.

**À retenir** : l'état minimal en signaux, tout le reste en ´computed´.`,
    'angular:11': R`- ´@Input()´ (ou ´input()´) : données reçues **du parent** (´[note]="3"´) ;
- ´@Output()´ avec un ´EventEmitter´ : événement envoyé **au parent** (´(noteChange)="…"´).

Le getter ´etoiles´ calcule un tableau de booléens (pleine ou vide) à partir de ´note´ et ´max´. Au clic, on émet la nouvelle note ; c'est le parent qui décide de la garder. Ensemble, ´note´ et ´noteChange´ permettent la liaison bidirectionnelle ´[(note)]´.`,
    'angular:12': R`La liste affichée est **calculée** (getter ou ´computed´) à partir de ´produits´, ´filtre´ et ´tri´ : on filtre, puis on trie une **copie** (´[...liste].sort(...)´).

Le tri par nom utilise ´localeCompare´ (qui gère les accents), le tri par prix une soustraction. La propriété ´produits´ reçue n'est jamais modifiée.`,
    'angular:13': R`- ´ngOnInit´ : on s'abonne à l'Observable et on garde la ´Subscription´ ;
- ´ngOnDestroy´ : ´unsubscribe()´.

**Sans désabonnement**, l'abonnement continue après la destruction du composant (fuite de mémoire, traitements fantômes). Alternatives modernes : le pipe ´async´ dans le gabarit, ou ´takeUntilDestroyed()´.`,
    'angular:14': R`Une **directive d'attribut** modifie le comportement ou l'apparence d'un élément existant. ´@HostBinding('style.backgroundColor')´ lie une propriété de la directive au style de l'élément hôte. ´@HostListener('mouseenter')´ et ´('mouseleave')´ réagissent aux événements.

L'input porte le même nom que le sélecteur (´appSurligner´), ce qui permet d'écrire ´<p appSurligner="pink">´.`,
    'angular:15': R`´@Injectable({ providedIn: 'root' })´ enregistre le service au niveau de l'application : il n'existe qu'**une seule instance**, partagée par tous ceux qui l'injectent. ´inject(JournalService)´ (ou un paramètre du constructeur) la récupère.

Les deux composants écrivent donc dans le **même** tableau de messages.`,
    'angular:16': R`Le service reçoit le client HTTP par injection, ce qui permet de le remplacer par un faux dans les tests. Il renvoie un ´Observable´ transformé avec ´pipe(map(produits => produits.filter(p => p.stock > 0)))´.

**À retenir** : le composant ne fait pas d'HTTP lui-même. Il s'abonne au service (ou utilise le pipe ´async´).`,
    'angular:17': R`Les opérateurs RxJS s'enchaînent dans ´pipe()´, comme les méthodes de tableau, mais sur des valeurs **qui arrivent dans le temps** : ´filter(n => n % 2 === 0)´ puis ´map(n => n * n)´.

Rien ne s'exécute tant que personne ne s'abonne (Observable « froid »).`,
    'angular:18': R`´scan´ est le ´reduce´ des flux : il émet **chaque valeur intermédiaire** de l'accumulateur. On part de 0, et pour chaque opération on calcule le nouveau solde ; un débit qui rendrait le solde négatif est ignoré (on renvoie le solde inchangé).

Différence avec ´reduce´ : ´reduce´ n'émet qu'une fois, quand le flux se termine.`,
    'angular:19': R`´combineLatest([prixHT$, taux$])´ émet un tableau des **dernières valeurs** de chaque flux, dès que l'un d'eux émet, mais seulement quand **tous** ont émis au moins une fois. D'où « rien tant que le taux n'est pas connu ».

On calcule ensuite le TTC dans un ´map´ et on arrondit.`,
    'angular:20': R`Le pipeline type d'une recherche en direct :
- ´map(t => t.trim())´ puis ´filter(t => t.length >= 2)´ : nettoyer et ignorer les termes trop courts ;
- ´distinctUntilChanged()´ : ignorer un terme identique au précédent ;
- ´switchMap(t => api(t))´ : lancer la requête **et annuler la précédente** si un nouveau terme arrive.

**Pourquoi switchMap** : sans annulation, une réponse lente à un ancien terme pourrait arriver après la nouvelle et écraser le bon résultat. (On ajoute souvent ´debounceTime(300)´.)`,
    'angular:21': R`´retry(2)´ se réabonne à la source jusqu'à 2 fois après une erreur (3 tentatives au total). Si tout échoue, ´catchError(() => of(repli))´ remplace l'erreur par une valeur de secours, et le flux se termine proprement.

**L'ordre compte** : ´catchError´ placé avant ´retry´ intercepterait l'erreur avant toute nouvelle tentative.`,
    'angular:22': R`Un **validateur** reçoit un ´AbstractControl´ et renvoie ´null´ si c'est valide, sinon un objet d'erreurs (´{ motDePasseFaible: { manque: [...] } }´).

Une valeur vide renvoie ´null´ : c'est le rôle de ´Validators.required´, et on évite ainsi deux messages pour la même cause. On teste ensuite chaque critère (longueur, majuscule, chiffre…) avec des expressions régulières.`,
    'angular:23': R`Un **validateur de groupe** est placé sur le ´FormGroup´, car il compare **plusieurs** champs. Il lit ´groupe.get('mdp')?.value´ et ´groupe.get('confirmation')?.value´, puis renvoie ´{ differents: true }´ ou ´null´.

Un validateur sur un seul champ ne verrait pas l'autre.`,
    'angular:24': R`Une **fabrique** : ´motsInterdits(liste)´ **renvoie** une fonction validateur qui se souvient de la liste (fermeture). Le même code sert ainsi avec des listes différentes : ´[motsInterdits(['admin', 'root'])]´.

Comme ´Validators.minLength(3)´, qui fonctionne exactement ainsi.`,
    'angular:25': R`´new FormGroup({ pseudo: new FormControl('', [Validators.required, Validators.minLength(3)]), … })´ : chaque contrôle a une valeur initiale et une liste de validateurs. Le validateur de groupe (mots de passe identiques) va dans les options du groupe.

´form.valid´, ´form.get('pseudo')?.errors´ et ´touched´ servent à afficher les messages au bon moment.`,
    'angular:26': R`Un **guard** décide si la navigation est autorisée :
- personne n'est connecté → redirection vers ´/connexion´ (on renvoie un ´UrlTree´) ;
- connecté mais sans le rôle requis → redirection vers une page « accès refusé » ;
- sinon → ´true´.

**Sécurité** : un guard ne protège que l'**interface**. L'API doit **toujours** revérifier les droits côté serveur.`,
    'angular:27': R`On découpe le motif et l'URL en segments (en ignorant les ´/´ de début et de fin). Les deux doivent avoir le même nombre de segments. Un segment ´:id´ **capture** la valeur correspondante dans un objet de paramètres ; un segment fixe doit être identique. Le premier écart renvoie ´null´.

C'est exactement ce que fait le routeur pour ´produits/:id´.`,
    'angular:28': R`Un **intercepteur** modifie chaque requête HTTP sortante. Les requêtes sont **immuables** : on renvoie une copie, ´req.clone({ setHeaders: { Authorization: 'Bearer ' + jeton } })´, et la requête d'origine reste intacte.

On n'ajoute le jeton que s'il existe, et idéalement seulement vers sa propre API, pour ne pas l'envoyer à un site tiers.`,

    // ---------------- Dart ----------------
    'dart-lang:1': R`Un **getter** (´double get aire => largeur * hauteur;´) se lit comme une propriété, sans parenthèses, mais il est calculé à chaque accès. La flèche ´=>´ est un raccourci pour une fonction d'une seule expression.

´@override String toString()´ définit l'affichage avec ´print´ et l'interpolation.`,
    'dart-lang:2': R`- un **constructeur nommé** (´Temperature.fahrenheit(f)´) offre plusieurs façons de créer un objet, avec des noms explicites ;
- un champ préfixé par ´_´ est **privé à la bibliothèque** (au fichier) ;
- un constructeur ´factory´ peut renvoyer une instance existante ou faire des calculs avant la création.

Toutes les températures sont stockées en Celsius : une seule représentation interne.`,
    'dart-lang:3': R`La **null safety** de Dart : ´String?´ peut être null, ´String´ jamais. Les outils :
- ´s?.length´ : accès sûr (null si s est null) ;
- ´?? 0´ : valeur par défaut ;
- ´!´ : « je garantis que ce n'est pas null ». À éviter, car il plante si on se trompe.

Après ´if (s == null) return …´, le compilateur sait que s n'est plus null (promotion de type).`,
    'dart-lang:4': R`Les **paramètres nommés** entre accolades (´{devise = '€', decimales = 2}´) s'utilisent par leur nom, dans n'importe quel ordre : ´formaterPrix(3.5, decimales: 0)´. Ils rendent les appels lisibles sans retenir l'ordre.

´toStringAsFixed(decimales)´ formate le nombre ; ´symboleAvant´ choisit la position du symbole.`,
    'dart-lang:5': R`- compter : ´Map<String, int>´, et ´m.update(mot, (n) => n + 1, ifAbsent: () => 1)´ ;
- ´where´ (filtrer), ´map´ (transformer), ´fold´ (accumuler) : l'équivalent de ´filter / map / reduce´ ;
- ces méthodes renvoient un ´Iterable´ paresseux, d'où ´.toList()´ quand on veut une liste.`,
    'dart-lang:6': R`´abstract class Forme´ déclare ´double get aire;´ sans l'implémenter. ´Cercle´ et ´Carre´ l'étendent (´extends´) et fournissent leur version avec ´@override´. Une fonction qui reçoit une ´List<Forme>´ appelle ´f.aire´ sans connaître le type exact : c'est le **polymorphisme**.`,
    'dart-lang:7': R`Un **mixin** ajoute des capacités à une classe sans héritage multiple : ´class Canard extends Animal with Nageur, Volant´. Le mixin peut utiliser les membres de la classe hôte (´nom´) grâce à ´mixin Nageur on Animal´.

C'est utile pour partager un comportement entre des classes sans lien de parenté.`,
    'dart-lang:8': R`Une **extension** ajoute des méthodes à un type existant (même ´String´) sans le modifier ni en hériter : ´"bonjour".capitaliser()´. Dans l'extension, ´this´ désigne la chaîne.

Le palindrome : on garde lettres et chiffres en minuscules, puis on compare au texte inversé (´split('').reversed.join()´).`,
    'dart-lang:9': R`Un ´Future´ représente une valeur **à venir**. ´await Future.delayed(Duration(milliseconds: ms))´ attend sans bloquer.

Pour traiter une liste **en parallèle**, on lance tous les futurs d'un coup, puis ´await Future.wait(l.map(doubleApres))´. La durée totale est celle du plus lent. Un ´await´ dans une boucle ´for´ les exécuterait l'un après l'autre.`,
    'dart-lang:10': R`On distingue :
- ´ArgumentError´ : l'appelant a passé un argument invalide (montant ≤ 0) ;
- une **exception métier** (´class SoldeInsuffisant implements Exception´) pour une règle métier, que l'appelant peut intercepter précisément avec ´on SoldeInsuffisant catch (e)´.

Le solde reste privé et ne change que par les méthodes qui valident.`,
    'dart-lang:11': R`Un ´Stream´ est une suite de valeurs **asynchrones**. Un générateur ´async*´ en produit une avec ´yield´ (et peut ´await´ entre deux). Les streams se transforment comme des listes : ´source.where((n) => n.isEven).map((n) => n * n)´.

On les consomme avec ´await for (final v in stream)´ ou ´listen´. En Flutter, ´StreamBuilder´ affiche leurs valeurs.`,
    'dart-lang:12': R`´class Pile<T>´ : la pile ne contient que des éléments de type T. Dépiler une pile vide lève ´StateError´, l'erreur standard pour un « état invalide ». ´sommet´ renvoie ´T?´ (null si vide), ce qui oblige l'appelant à gérer ce cas.`,
    'dart-lang:13': R`Les **enums améliorés** (Dart 2.17+) ont des champs, un constructeur ´const´ et des méthodes : ´vert(30)´ stocke la durée. ´suivant´ utilise ´Feu.values[(index + 1) % Feu.values.length]´ pour revenir au début.

Les données et le comportement de chaque état sont regroupés au même endroit.`,
    'dart-lang:14': R`Un **record** ´(int, int)´ regroupe plusieurs valeurs sans créer de classe : ´final (mini, maxi) = minMax(l);´ les déstructure.

Le ´switch´ **expression** avec des motifs (´< 12 => 'enfant'´, ´>= 12 && < 18 => 'ado'´) renvoie directement une valeur. Le compilateur vérifie l'exhaustivité.`,
    'dart-lang:15': R`Un objet **immuable** : tous les champs sont ´final´, avec un constructeur ´const´ à paramètres nommés ´required´. Pour « modifier », ´copyWith({String? nom, int? age})´ renvoie une **nouvelle** instance : ´nom: nom ?? this.nom´ garde l'ancienne valeur quand rien n'est fourni.

C'est le modèle utilisé pour l'état des applications Flutter (Bloc, Riverpod).`,
    'dart-lang:16': R`Une classe ´sealed´ ne peut être étendue que **dans le même fichier**. Le compilateur connaît donc **toutes** ses sous-classes (´Succes´, ´Echec´), et un ´switch´ sur un ´Resultat´ doit traiter les deux cas, sinon il y a une erreur de compilation.

´diviser´ renvoie ´Echec´ pour une division par zéro, au lieu de lever une exception : l'échec fait partie du type de retour.`,
  });
})();
