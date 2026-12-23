/* Parcours « Débuter de zéro » : exercices très guidés pour quelqu'un qui n'a jamais programmé (Python). */
(function () {
  const R = String.raw;
  RD.module({
    id: 'debuter', track: 'debut', title: 'Premiers pas en programmation (Python)', lang: 'python',
    intro: 'Pour celles et ceux qui n\'ont jamais écrit une ligne de code. On avance très progressivement : chaque leçon explique une idée avec des exemples de la vie courante, chaque exercice est guidé avec des indices. Aucune connaissance préalable n\'est nécessaire.',
    exercises: [
      // ---------- 1. Comprendre avant de coder (questions) ----------
      { title: 'Qu\'est-ce qu\'un programme ?', lvl: 1,
        q: 'Parmi ces affirmations, laquelle décrit le mieux un programme ?',
        opts: ['Un ordinateur qui réfléchit tout seul', 'Une suite d\'instructions précises que l\'ordinateur exécute dans l\'ordre', 'Un site internet', 'Un fichier Word'],
        ans: 1, explain: 'Un programme est une **recette** : des instructions précises, exécutées dans l\'ordre. L\'ordinateur ne devine rien, il fait exactement ce qui est écrit.' },
      { title: 'Ordre des instructions', lvl: 1,
        q: 'Que vaut `x` à la fin ?\n\n´´´python\nx = 2\nx = x + 3\nx = x * 10\n´´´',
        opts: ['2', '5', '50', '23'], ans: 2,
        explain: 'Les lignes s\'exécutent **de haut en bas** : x vaut 2, puis 2 + 3 = 5, puis 5 × 10 = **50**. Le signe ´=´ veut dire « range dans la boîte », pas « est égal ».' },
      { title: 'Les types de valeurs', lvl: 1,
        q: 'Que donne `"3" + "4"` en Python ?',
        opts: ['7', '"34"', 'Une erreur', '"7"'], ans: 1,
        explain: 'Entre guillemets, ce sont des **textes** : ´+´ les colle bout à bout → ´"34"´. Sans guillemets, ´3 + 4´ donne le nombre 7. Le type d\'une valeur change le sens des opérations.' },
      { title: 'Afficher ou renvoyer', lvl: 1,
        q: 'Dans une fonction, quelle est la différence entre `print(x)` et `return x` ?',
        opts: ['Aucune', '`print` affiche à l\'écran ; `return` transmet le résultat au reste du programme', '`return` affiche à l\'écran ; `print` transmet le résultat', '`print` arrête le programme'],
        ans: 1, explain: '´print´ montre une valeur à l\'humain. ´return´ **rend** la valeur au code qui a appelé la fonction, pour qu\'il puisse la réutiliser. Les exercices de cette plateforme vérifient ce que vos fonctions **renvoient**.' },
      { title: 'Condition', lvl: 1,
        q: 'Qu\'affiche ce programme ?\n\n´´´python\nage = 16\nif age >= 18:\n    print("majeur")\nelse:\n    print("mineur")\n´´´',
        opts: ['majeur', 'mineur', 'majeur puis mineur', 'rien'], ans: 1,
        explain: '16 >= 18 est **faux**, donc on exécute le bloc ´else´ : « mineur ». Un seul des deux blocs s\'exécute.' },
      { title: 'Boucle', lvl: 1,
        q: 'Combien de fois « Bonjour » est-il affiché ?\n\n´´´python\nfor i in range(4):\n    print("Bonjour")\n´´´',
        opts: ['3', '4', '5', 'une infinité'], ans: 1,
        explain: '´range(4)´ produit 0, 1, 2, 3 : **4** valeurs, donc 4 tours de boucle.' },
      { title: 'Indices', lvl: 1,
        q: 'Avec `fruits = ["pomme", "kiwi", "poire"]`, que vaut `fruits[1]` ?',
        opts: ['"pomme"', '"kiwi"', '"poire"', 'une erreur'], ans: 1,
        explain: 'Les positions commencent à **0** : ´fruits[0]´ est "pomme", ´fruits[1]´ est **"kiwi"**.' },
      { title: 'Lire une erreur', lvl: 1,
        q: 'Python affiche : `NameError: name \'totl\' is not defined` (ligne 3). Que faire en premier ?',
        opts: ['Réinstaller Python', 'Regarder la ligne 3 : le nom « totl » est sans doute mal écrit (total ?)', 'Effacer tout le programme', 'Ajouter des print partout'],
        ans: 1, explain: 'Un message d\'erreur dit **quoi** (´NameError´ : nom inconnu), **où** (ligne 3) et **sur quoi** (´totl´). Ici, c\'est très probablement une faute de frappe.' },

      // ---------- 2. Premières fonctions ----------
      { title: 'Ma première fonction : doubler', lvl: 1, fn: 'doubler', sig: 'n:int -> int',
        desc: R`Complétez la fonction pour qu'elle **renvoie le double** du nombre reçu.

Exemple : ´doubler(4)´ doit renvoyer ´8´.

Remplacez ´pass´ par ´return n * 2´ puis cliquez sur **Tester**. Oui, c'est aussi simple que ça !`,
        hint: ['´return´ suivi d\'un calcul renvoie le résultat du calcul.', 'La solution tient en une ligne : ´return n * 2´'],
        t: [[[4], 8], [[0], 0], [[-3], -6], [[50], 100]],
        py: R`return n * 2` },
      { title: 'Ajouter la TVA', lvl: 1, fn: 'prixTtc', sig: 'prixHt:float -> float',
        desc: R`Un prix hors taxes est donné. Renvoyez le prix **toutes taxes comprises**, avec une TVA de 20 % : il faut multiplier par 1.2.

Exemple : ´prix_ttc(100)´ → ´120.0´. (Remarquez : en Python, les nombres à virgule s'écrivent avec un **point**.)`,
        hint: 'return prix_ht * 1.2',
        t: [[[100], 120], [[10], 12], [[0], 0], [[19.5], 23.4]],
        py: R`return prix_ht * 1.2` },
      { title: 'Saluer quelqu\'un', lvl: 1, fn: 'saluer', sig: 'prenom:str -> str',
        desc: R`Renvoyez le texte ´"Bonjour "´ suivi du prénom, puis d'un point d'exclamation.

Exemple : ´saluer("Awa")´ → ´"Bonjour Awa!"´

En Python, ´+´ entre deux textes les colle : ´"Bon" + "jour"´ donne ´"Bonjour"´.`,
        hint: ['Collez trois morceaux : "Bonjour ", le prénom, et "!".', 'return "Bonjour " + prenom + "!"'],
        t: [[['Awa'], 'Bonjour Awa!'], [['Léo'], 'Bonjour Léo!'], [[''], 'Bonjour !']],
        py: R`return "Bonjour " + prenom + "!"` },
      { title: 'Surface d\'un rectangle', lvl: 1, fn: 'surface', sig: 'longueur:int, largeur:int -> int',
        desc: R`Une fonction peut recevoir **plusieurs** valeurs. Renvoyez la surface d'un rectangle : longueur × largeur.

Exemple : ´surface(5, 3)´ → ´15´.`,
        hint: 'return longueur * largeur',
        t: [[[5, 3], 15], [[1, 1], 1], [[10, 0], 0], [[7, 8], 56]],
        py: R`return longueur * largeur` },
      { title: 'Moyenne de trois notes', lvl: 1, fn: 'moyenne3', sig: 'a:float, b:float, c:float -> float',
        desc: R`Renvoyez la moyenne de trois notes.

Exemple : ´moyenne3(10, 12, 17)´ → ´13.0´.

>! Attention aux parenthèses : ´a + b + c / 3´ ne divise que ´c´ par 3 (comme en maths, la division passe avant l'addition).`,
        hint: ['Additionnez les trois notes, puis divisez le tout par 3.', 'return (a + b + c) / 3'],
        t: [[[10, 12, 17], 13], [[0, 0, 0], 0], [[20, 20, 20], 20], [[9, 10, 11.5], 10.166667]],
        py: R`return (a + b + c) / 3` },
      { title: 'Convertir des minutes', lvl: 1, fn: 'enSecondes', sig: 'minutes:int -> int',
        desc: R`Renvoyez le nombre de secondes correspondant à un nombre de minutes. Une minute = 60 secondes.`,
        hint: 'return minutes * 60',
        t: [[[1], 60], [[0], 0], [[90], 5400]],
        py: R`return minutes * 60` },

      // ---------- 3. Conditions ----------
      { title: 'Majeur ou mineur', lvl: 1, fn: 'estMajeur', sig: 'age:int -> bool',
        desc: R`Renvoyez ´True´ (vrai) si la personne a **18 ans ou plus**, ´False´ (faux) sinon.

Une comparaison donne déjà vrai ou faux : on peut écrire directement ´return age >= 18´.`,
        hint: ['Le signe « supérieur ou égal » s\'écrit >=', 'return age >= 18'],
        t: [[[18], true], [[17], false], [[40], true], [[0], false]],
        py: R`return age >= 18` },
      { title: 'Le plus petit de deux nombres', lvl: 1, fn: 'plusPetit', sig: 'a:int, b:int -> int',
        desc: R`Renvoyez le plus petit des deux nombres, en utilisant ´if´ / ´else´.

´´´python
if condition:
    return ...
else:
    return ...
´´´
Le décalage (4 espaces) indique ce qui est **à l'intérieur** du if.`,
        hint: ['Si a est plus petit que b, on renvoie a. Sinon, on renvoie b.', '´´´python\nif a < b:\n    return a\nelse:\n    return b\n´´´'],
        t: [[[3, 8], 3], [[9, 2], 2], [[5, 5], 5], [[-1, -4], -4]],
        py: R`if a < b:
    return a
else:
    return b` },
      { title: 'Mention au bac', lvl: 1, fn: 'mention', sig: 'note:float -> str',
        desc: R`Renvoyez la mention correspondant à une note sur 20 :
- moins de 10 : ´"ajourné"´
- de 10 à moins de 12 : ´"passable"´
- de 12 à moins de 14 : ´"assez bien"´
- de 14 à moins de 16 : ´"bien"´
- 16 et plus : ´"très bien"´

Utilisez ´if´, ´elif´ (« sinon si ») et ´else´. Les conditions sont testées **dans l'ordre** : la première vraie gagne.`,
        hint: ['Commencez par le cas « moins de 10 », puis « moins de 12 », etc. Grâce à l\'ordre, pas besoin d\'écrire les deux bornes.', '´´´python\nif note < 10:\n    return "ajourné"\nelif note < 12:\n    return "passable"\n...\n´´´'],
        t: [[[8], 'ajourné'], [[10], 'passable'], [[13.5], 'assez bien'], [[14], 'bien'], [[16], 'très bien'], [[20], 'très bien'], [[11.99], 'passable']],
        py: R`if note < 10:
    return "ajourné"
elif note < 12:
    return "passable"
elif note < 14:
    return "assez bien"
elif note < 16:
    return "bien"
else:
    return "très bien"` },
      { title: 'Tarif du cinéma', lvl: 1, fn: 'tarif', sig: 'age:int, etudiant:bool -> float',
        desc: R`Le cinéma applique ces tarifs :
- moins de 14 ans : 5 €
- étudiant (à partir de 14 ans) : 7.5 €
- sinon : 11 €

Renvoyez le prix. ´etudiant´ vaut ´True´ ou ´False´.`,
        hint: ['Testez d\'abord l\'âge (le cas enfant est prioritaire), puis le statut étudiant.', '´´´python\nif age < 14:\n    return 5\nelif etudiant:\n    return 7.5\nelse:\n    return 11\n´´´'],
        t: [[[10, false], 5], [[10, true], 5], [[20, true], 7.5], [[20, false], 11], [[14, false], 11]],
        py: R`if age < 14:
    return 5
elif etudiant:
    return 7.5
else:
    return 11` },
      { title: 'Nombre pair', lvl: 1, fn: 'estPair', sig: 'n:int -> bool',
        desc: R`Un nombre est pair si le **reste** de sa division par 2 vaut 0. En Python, le reste s'obtient avec ´%´ : ´7 % 2´ vaut 1, ´8 % 2´ vaut 0.

Renvoyez ´True´ si n est pair.`,
        hint: 'return n % 2 == 0   (== compare, = range une valeur)',
        t: [[[4], true], [[7], false], [[0], true], [[-2], true]],
        py: R`return n % 2 == 0` },
      { title: 'Année bissextile', lvl: 2, fn: 'bissextile', sig: 'annee:int -> bool',
        desc: R`Une année est bissextile si elle est divisible par 4, **sauf** les années divisibles par 100… **sauf** celles divisibles par 400.

Exemples : 2024 oui, 1900 non, 2000 oui, 2023 non.

« a est divisible par b » s'écrit ´a % b == 0´. Combinez avec ´and´ (et), ´or´ (ou), ´not´ (non).`,
        hint: ['Divisible par 400 → oui. Sinon, divisible par 100 → non. Sinon, divisible par 4 → oui. Sinon non.', 'return annee % 4 == 0 and (annee % 100 != 0 or annee % 400 == 0)'],
        t: [[[2024], true], [[1900], false], [[2000], true], [[2023], false], [[2100], false]],
        py: R`return annee % 4 == 0 and (annee % 100 != 0 or annee % 400 == 0)` },

      // ---------- 4. Boucles ----------
      { title: 'Compter jusqu\'à n', lvl: 1, fn: 'sommeJusqua', sig: 'n:int -> int',
        desc: R`Renvoyez la somme 1 + 2 + 3 + … + n.

Méthode : une variable ´total´ qui commence à 0, et une boucle qui ajoute chaque nombre.
´´´python
total = 0
for i in range(1, n + 1):   # i prend les valeurs 1, 2, ..., n
    total = total + i
return total
´´´
Recopiez ce modèle et testez : c'est en tapant qu'on apprend.`,
        hint: ['´range(1, n + 1)´ s\'arrête **avant** n + 1, donc à n.', 'Le ´return´ doit être **après** la boucle (pas décalé), sinon on s\'arrête au premier tour.'],
        t: [[[1], 1], [[4], 10], [[10], 55], [[0], 0]],
        py: R`total = 0
for i in range(1, n + 1):
    total = total + i
return total` },
      { title: 'Somme d\'une liste', lvl: 1, fn: 'sommeListe', sig: 'nombres:int[] -> int',
        desc: R`Une **liste** contient plusieurs valeurs : ´[4, 1, 7]´. La boucle ´for x in nombres:´ donne chaque valeur, l'une après l'autre.

Renvoyez la somme de tous les nombres (sans utiliser ´sum´).`,
        hint: ['Même méthode que l\'exercice précédent : un total à 0, puis on ajoute chaque élément.', '´´´python\ntotal = 0\nfor x in nombres:\n    total += x\nreturn total\n´´´'],
        t: [[[[4, 1, 7]], 12], [[[]], 0], [[[-2, 2]], 0], [[[10]], 10]],
        py: R`total = 0
for x in nombres:
    total += x
return total` },
      { title: 'Compter les notes au-dessus de 10', lvl: 1, fn: 'nbReussites', sig: 'notes:float[] -> int',
        desc: R`Renvoyez **combien** de notes sont supérieures ou égales à 10.

On combine une boucle et une condition : un compteur qui augmente de 1 quand la condition est vraie.`,
        hint: ['compteur = 0, puis pour chaque note : si note >= 10, compteur += 1.', '´´´python\nn = 0\nfor note in notes:\n    if note >= 10:\n        n += 1\nreturn n\n´´´'],
        t: [[[[12, 8, 10, 15]], 3], [[[]], 0], [[[2, 4]], 0], [[[10, 10]], 2]],
        py: R`n = 0
for note in notes:
    if note >= 10:
        n += 1
return n` },
      { title: 'La plus grande valeur', lvl: 1, fn: 'plusGrand', sig: 'nombres:int[] -> int',
        desc: R`Renvoyez le plus grand nombre de la liste (elle contient au moins un nombre), **sans** utiliser ´max´.

Idée : on retient le premier élément comme « champion », puis on compare chaque élément au champion ; s'il est plus grand, il devient le nouveau champion.`,
        hint: ['champion = nombres[0]', '´´´python\nfor x in nombres:\n    if x > champion:\n        champion = x\nreturn champion\n´´´'],
        t: [[[[3, 9, 2]], 9], [[[5]], 5], [[[-4, -1, -7]], -1], [[[1, 1, 1]], 1]],
        py: R`champion = nombres[0]
for x in nombres:
    if x > champion:
        champion = x
return champion` },
      { title: 'Table de multiplication', lvl: 1, fn: 'table', sig: 'n:int -> int[]',
        desc: R`Renvoyez la liste ´[n×1, n×2, …, n×10]´.

On part d'une liste vide ´resultat = []´ et on ajoute chaque valeur avec ´resultat.append(valeur)´.`,
        hint: ['for i in range(1, 11): …', '´´´python\nresultat = []\nfor i in range(1, 11):\n    resultat.append(n * i)\nreturn resultat\n´´´'],
        t: [[[3], [3, 6, 9, 12, 15, 18, 21, 24, 27, 30]], [[0], [0, 0, 0, 0, 0, 0, 0, 0, 0, 0]], [[1], [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]]],
        py: R`resultat = []
for i in range(1, 11):
    resultat.append(n * i)
return resultat` },
      { title: 'Garder les nombres positifs', lvl: 1, fn: 'positifs', sig: 'nombres:int[] -> int[]',
        desc: R`Renvoyez une **nouvelle** liste ne contenant que les nombres strictement positifs, dans le même ordre.`,
        hint: 'Liste vide, boucle, condition, append.',
        t: [[[[3, -1, 0, 5]], [3, 5]], [[[]], []], [[[-2, -9]], []]],
        py: R`res = []
for x in nombres:
    if x > 0:
        res.append(x)
return res` },
      { title: 'Compte à rebours', lvl: 1, fn: 'rebours', sig: 'n:int -> int[]',
        desc: R`Renvoyez la liste ´[n, n-1, …, 1, 0]´ en utilisant une boucle ´while´ (« tant que »).

´´´python
while condition:
    ...   # répété tant que la condition est vraie
´´´
>! N'oubliez pas de faire **diminuer** n dans la boucle, sinon elle ne s'arrête jamais (boucle infinie).`,
        hint: ['´´´python\nres = []\nwhile n >= 0:\n    res.append(n)\n    n = n - 1\nreturn res\n´´´'],
        t: [[[3], [3, 2, 1, 0]], [[0], [0]], [[5], [5, 4, 3, 2, 1, 0]]],
        py: R`res = []
while n >= 0:
    res.append(n)
    n = n - 1
return res` },

      // ---------- 5. Textes ----------
      { title: 'Longueur d\'un mot', lvl: 1, fn: 'longueur', sig: 'mot:str -> int',
        desc: R`´len(...)´ donne la longueur d'un texte (ou d'une liste). Renvoyez le nombre de lettres du mot.`,
        hint: 'return len(mot)',
        t: [[['chat'], 4], [[''], 0], [['programmation'], 13]],
        py: R`return len(mot)` },
      { title: 'Crier', lvl: 1, fn: 'crier', sig: 'texte:str -> str',
        desc: R`Renvoyez le texte en **majuscules** suivi de ´"!!!"´. Les textes ont des **méthodes**, appelées avec un point : ´"abc".upper()´ donne ´"ABC"´.`,
        hint: 'return texte.upper() + "!!!"',
        t: [[['bonjour'], 'BONJOUR!!!'], [['Stop'], 'STOP!!!'], [[''], '!!!']],
        py: R`return texte.upper() + "!!!"` },
      { title: 'Compter une lettre', lvl: 1, fn: 'compterLettre', sig: 'texte:str, lettre:str -> int',
        desc: R`Renvoyez combien de fois ´lettre´ apparaît dans ´texte´. Une boucle ´for c in texte:´ parcourt les caractères un par un.`,
        hint: ['Un compteur, une boucle sur les caractères, une condition ´if c == lettre´.', '(Python a aussi ´texte.count(lettre)´, mais essayez d\'abord avec une boucle.)'],
        t: [[['banane', 'a'], 2], [['ananas', 'a'], 3], [['kiwi', 'z'], 0], [['', 'a'], 0], [['aaa', 'a'], 3]],
        py: R`n = 0
for c in texte:
    if c == lettre:
        n += 1
return n` },
      { title: 'Initiales', lvl: 1, fn: 'initiales', sig: 'prenom:str, nom:str -> str',
        desc: R`Renvoyez les initiales en majuscules, séparées par des points : ´initiales("marie", "curie")´ → ´"M.C."´.

´mot[0]´ donne la **première lettre** d'un texte.`,
        hint: 'return prenom[0].upper() + "." + nom[0].upper() + "."',
        t: [[['marie', 'curie'], 'M.C.'], [['Alan', 'Turing'], 'A.T.'], [['ada', 'Lovelace'], 'A.L.']],
        py: R`return prenom[0].upper() + "." + nom[0].upper() + "."` },
      { title: 'Palindrome', lvl: 2, fn: 'estPalindrome', sig: 'mot:str -> bool',
        desc: R`Un palindrome se lit pareil dans les deux sens : « kayak », « radar ». Renvoyez ´True´ si le mot en est un.

Astuce Python : ´mot[::-1]´ renvoie le mot à l'envers.`,
        hint: 'return mot == mot[::-1]',
        t: [[['kayak'], true], [['radar'], true], [['python'], false], [[''], true], [['ab'], false]],
        py: R`return mot == mot[::-1]` },

      // ---------- 6. Dictionnaires et petits problèmes ----------
      { title: 'Prix d\'un article', lvl: 1, fn: 'prixArticle', sig: 'catalogue:map, article:str -> int',
        desc: R`Un **dictionnaire** associe des clés à des valeurs, comme une carte de restaurant : ´{"café": 2, "thé": 3}´. On lit une valeur avec ´catalogue["café"]´.

Renvoyez le prix de l'article, ou ´0´ s'il n'est pas au catalogue. ´catalogue.get(article, 0)´ fait exactement cela.`,
        hint: 'return catalogue.get(article, 0)',
        t: [[[{ 'café': 2, 'thé': 3 }, 'thé'], 3], [[{ 'café': 2 }, 'jus'], 0], [[{}, 'eau'], 0]],
        py: R`return catalogue.get(article, 0)` },
      { title: 'Total d\'un panier', lvl: 2, fn: 'totalPanier', sig: 'quantites:map, prix:map -> int',
        desc: R`´quantites´ indique combien de chaque article on achète, ´prix´ le prix unitaire de chaque article. Renvoyez le total à payer.

Exemple : ´quantites = {"pain": 2, "lait": 1}´, ´prix = {"pain": 1, "lait": 2}´ → 2×1 + 1×2 = ´4´.

´for article, q in quantites.items():´ parcourt les paires (clé, valeur).`,
        hint: ['total = 0, puis pour chaque article : total += quantité × prix de cet article.', 'total += q * prix[article]'],
        t: [[[{ pain: 2, lait: 1 }, { pain: 1, lait: 2 }], 4], [[{}, { pain: 1 }], 0], [[{ a: 3 }, { a: 5, b: 9 }], 15]],
        py: R`total = 0
for article, q in quantites.items():
    total += q * prix[article]
return total` },
      { title: 'Compter les votes', lvl: 2, fn: 'compterVotes', sig: 'votes:str[] -> map',
        desc: R`Chaque élément de la liste est le nom d'un candidat qui a reçu une voix. Renvoyez un dictionnaire ´candidat → nombre de voix´.

Exemple : ´["Ana", "Bob", "Ana"]´ → ´{"Ana": 2, "Bob": 1}´.`,
        hint: ['Partez d\'un dictionnaire vide ´res = {}´.', 'Pour chaque vote : res[v] = res.get(v, 0) + 1'],
        t: [[[['Ana', 'Bob', 'Ana']], { Ana: 2, Bob: 1 }], [[[]], {}], [[['x', 'x', 'x']], { x: 3 }]],
        py: R`res = {}
for v in votes:
    res[v] = res.get(v, 0) + 1
return res` },
      { title: 'Rendu de monnaie', lvl: 2, fn: 'rendreMonnaie', sig: 'somme:int -> int[]',
        desc: R`Un distributeur rend la monnaie avec des pièces et billets de 50, 20, 10, 5, 2 et 1 euros, en donnant toujours **la plus grosse valeur possible** d'abord. Renvoyez la liste des valeurs rendues, de la plus grande à la plus petite.

Exemple : ´rendre_monnaie(78)´ → ´[50, 20, 5, 2, 1]´.`,
        hint: ['Pour chaque valeur (de 50 à 1) : tant que la somme restante est ≥ à cette valeur, on la rend et on la retire de la somme.', '´´´python\nfor v in [50, 20, 10, 5, 2, 1]:\n    while somme >= v:\n        res.append(v)\n        somme -= v\n´´´'],
        t: [[[78], [50, 20, 5, 2, 1]], [[0], []], [[40], [20, 20]], [[3], [2, 1]]],
        py: R`res = []
for v in [50, 20, 10, 5, 2, 1]:
    while somme >= v:
        res.append(v)
        somme -= v
return res` },
      { title: 'FizzBuzz', lvl: 2, fn: 'fizzbuzz', sig: 'n:int -> str',
        desc: R`Le grand classique des entretiens. Renvoyez :
- ´"FizzBuzz"´ si n est divisible par 3 **et** par 5,
- ´"Fizz"´ si n est divisible par 3,
- ´"Buzz"´ si n est divisible par 5,
- sinon le nombre écrit en texte : ´str(n)´.`,
        hint: ['Testez d\'abord le cas « 3 et 5 » : sinon, 15 serait capturé par le cas « 3 ».', 'if n % 15 == 0: return "FizzBuzz"'],
        t: [[[15], 'FizzBuzz'], [[9], 'Fizz'], [[10], 'Buzz'], [[7], '7'], [[30], 'FizzBuzz']],
        py: R`if n % 15 == 0:
    return "FizzBuzz"
if n % 3 == 0:
    return "Fizz"
if n % 5 == 0:
    return "Buzz"
return str(n)` },
    ],
  });
})();
