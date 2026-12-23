/* Leçons « Débuter de zéro » : pour quelqu'un qui n'a jamais programmé. */
(function () {
  const R = String.raw;
  RD.lessons('debuter', [
    { t: 'Bienvenue : comment apprendre ici', md: R`
### Vous êtes au bon endroit
Ce parcours part de **zéro**. Pas besoin d'être « bon en maths », ni d'avoir installé quoi que ce soit : tout fonctionne dans votre navigateur. Programmer, c'est surtout apprendre à **découper un problème en petites étapes très précises**. Ça s'apprend, comme une langue.

### Comment fonctionne la plateforme
1. **Lisez une leçon** (comme celle-ci). Elles sont courtes, avec des exemples de la vie courante. Les encadrés colorés vous guident :

>+ **À retenir** : l'essentiel de la leçon, à relire avant les exercices.

>! **Piège fréquent** : l'erreur que presque tout le monde fait au début.

>? **Pour bien comprendre** : une image ou une explication supplémentaire.

>> **À vous** : un petit essai à faire tout de suite.

2. **Faites les exercices** (onglet « ✍️ Exercices »). Vous écrivez un peu de code dans l'éditeur, puis vous cliquez sur **Tester** (ou Ctrl+Entrée). La plateforme vérifie automatiquement votre réponse sur plusieurs exemples et vous dit lesquels passent.
3. **Bloqué ?** Cliquez sur **Afficher un indice** : les indices sont gratuits. La **solution** se débloque après 10 essais ratés : on apprend beaucoup plus en cherchant qu'en lisant la réponse.
4. **Le bac à sable** (menu en haut) est un espace libre pour essayer du code sans exercice.
5. **La Bibliothèque** contient un **glossaire** : chaque mot technique y est expliqué simplement.

>? Se tromper fait partie du métier. Les développeurs expérimentés voient des messages d'erreur toute la journée : la compétence, c'est de savoir les lire et corriger. Chaque test raté vous apprend quelque chose.

>> Ouvrez la leçon suivante. Vous écrirez votre premier programme dans moins de dix minutes.
` },

    { t: 'Programmer, c\'est quoi ?', md: R`
### Une recette ultra-précise
Un **programme** est une suite d'**instructions** que l'ordinateur exécute **dans l'ordre**, une par une. C'est une recette de cuisine, mais pour quelqu'un qui prendrait tout au pied de la lettre.

Si vous dites à un humain « fais cuire les pâtes », il sait qu'il faut de l'eau, la faire bouillir, saler… Un ordinateur, lui, ne devine **rien**. Il faut tout lui dire :
1. remplir la casserole d'eau ;
2. allumer le feu ;
3. **tant que** l'eau ne bout pas, attendre ;
4. verser les pâtes ;
5. **répéter** 10 fois : attendre une minute, puis remuer ;
6. **si** les pâtes sont tendres, égoutter, **sinon** attendre encore une minute.

Dans cette recette, vous avez déjà les briques de tous les programmes du monde :
| Brique | Dans la recette | Nom en programmation |
|---|---|---|
| Faire les choses dans l'ordre | étapes 1, 2, 4 | **séquence** |
| Choisir selon la situation | « si… sinon… » | **condition** |
| Répéter | « répéter 10 fois », « tant que » | **boucle** |
| Se souvenir d'une information | le nombre de minutes écoulées | **variable** |
| Regrouper des étapes sous un nom | « faire cuire les pâtes » | **fonction** |

### Algorithme et langage
- L'**algorithme**, c'est la méthode, en français, indépendamment de l'ordinateur.
- Le **langage de programmation** sert à écrire cette méthode pour que l'ordinateur la comprenne. Ici, nous utilisons **Python**, choisi par beaucoup d'écoles car il ressemble à de l'anglais simple.

´´´python
temperature = 23
if temperature > 25:
    print("Il fait chaud")
else:
    print("Il fait bon")
´´´
Même sans rien connaître, vous devinez ce que fait ce programme. C'est la force de Python.

### Que se passe-t-il quand on « lance » un programme ?
Un logiciel, l'**interpréteur Python**, lit votre texte ligne par ligne et exécute chaque instruction. S'il rencontre quelque chose qu'il ne comprend pas, il s'arrête et affiche un **message d'erreur** qui dit où est le problème.

>+ Un programme = des instructions exécutées dans l'ordre. Les briques : séquence, condition, boucle, variable, fonction. L'ordinateur ne devine rien : il fait exactement ce qui est écrit.

>> Ouvrez le **Bac à sable** (menu du haut), choisissez Python, tapez ´print("Bonjour !")´ puis cliquez sur **Exécuter**. Bravo : vous venez d'écrire votre premier programme.
` },

    { t: 'Les variables : des boîtes étiquetées', md: R`
### Ranger une valeur
Un programme a besoin de **se souvenir** d'informations : un âge, un prix, un nom. On les range dans des **variables**.

>? Imaginez une boîte avec une étiquette. ´age = 30´ veut dire : « prends une boîte, colle l'étiquette ´age´ dessus, et mets 30 dedans ». Ensuite, chaque fois que le programme lit ´age´, il regarde dans la boîte.

´´´python
age = 30
prenom = "Awa"
print(prenom)        # affiche : Awa
print(age + 1)       # affiche : 31
´´´
Tout ce qui suit un ´#´ est un **commentaire** : une note pour les humains, ignorée par l'ordinateur.

### Le signe = n'est pas l'égalité des maths
En programmation, ´=´ veut dire « **range** la valeur de droite dans la boîte de gauche ». On peut donc écrire :
´´´python
score = 10
score = score + 5    # on lit l'ancienne valeur (10), on ajoute 5, on range 15
print(score)         # 15
´´´
En maths, « score = score + 5 » serait absurde. En programmation, c'est l'opération la plus courante. Raccourci : ´score += 5´.

### Les types : chaque valeur a une nature
| Type | Exemples | Sert à |
|---|---|---|
| entier (´int´) | ´42´, ´-7´, ´0´ | compter, numéroter |
| décimal (´float´) | ´3.14´, ´19.90´ | prix, mesures |
| texte (´str´) | ´"Bonjour"´, ´'Paris'´ | noms, messages |
| booléen (´bool´) | ´True´, ´False´ | oui / non |

Le type change le sens des opérations :
´´´python
print(3 + 4)         # 7      (addition de nombres)
print("3" + "4")     # 34     (on colle deux textes)
print("ha" * 3)      # hahaha
print("3" + 4)       # ERREUR : on ne peut pas ajouter un texte et un nombre
´´´
Pour convertir : ´int("3")´ donne le nombre 3, ´str(4)´ donne le texte ´"4"´.

>! Les nombres décimaux s'écrivent avec un **point** : ´19.90´ et non ´19,90´. La virgule sert à séparer des valeurs.

### Bien nommer ses variables
- Un nom clair : ´prix_total´ plutôt que ´x´ ou ´pt´.
- Pas d'espace ni d'accent, pas de chiffre au début : ´note_1´ oui, ´1note´ non.
- Les majuscules comptent : ´Age´ et ´age´ sont deux boîtes différentes.

>+ Une variable = une boîte étiquetée qui contient une valeur. ´=´ range une valeur (ce n'est pas une égalité). Les types principaux : entier, décimal, texte, booléen. Le type change le comportement des opérations.

>> Dans le bac à sable : créez ´prix = 12.5´ et ´quantite = 3´, puis affichez ´prix * quantite´.
` },

    { t: 'Calculer et manipuler du texte', md: R`
### Les opérations sur les nombres
| Opération | Symbole | Exemple | Résultat |
|---|---|---|---|
| addition | ´+´ | ´7 + 2´ | 9 |
| soustraction | ´-´ | ´7 - 2´ | 5 |
| multiplication | ´*´ | ´7 * 2´ | 14 |
| division | ´/´ | ´7 / 2´ | 3.5 |
| division entière | ´//´ | ´7 // 2´ | 3 |
| reste (modulo) | ´%´ | ´7 % 2´ | 1 |
| puissance | ´**´ | ´2 ** 3´ | 8 |

>? Le **reste** (´%´) est très utile : un nombre est pair si ´n % 2 == 0´ ; ´minutes % 60´ donne les minutes restantes après avoir compté les heures ; ´jour % 7´ fait tourner les jours de la semaine.

Comme en maths, ´*´ et ´/´ passent avant ´+´ et ´-´. Dans le doute, ajoutez des **parenthèses** : ´(a + b) / 2´.

### Les textes (chaînes de caractères)
´´´python
nom = "Lovelace"
print(len(nom))          # 8 : le nombre de caractères
print(nom.upper())       # LOVELACE
print(nom.lower())       # lovelace
print(nom[0])            # L : le premier caractère (position 0)
print(nom[-1])           # e : le dernier
print("Ada " + nom)      # Ada Lovelace
´´´
´nom.upper()´ est une **méthode** : une action propre aux textes, appelée avec un point.

### Insérer des valeurs dans un texte
La façon la plus pratique est la **f-string** : un ´f´ devant les guillemets, et les variables entre accolades.
´´´python
prenom = "Awa"
age = 30
print(f"{prenom} a {age} ans")              # Awa a 30 ans
print(f"Total : {12.5 * 3:.2f} €")          # Total : 37.50 €  (2 décimales)
´´´

### Afficher et demander
´´´python
print("Bonjour")                 # afficher
nom = input("Votre nom ? ")      # demander une saisie (dans un vrai programme)
´´´
>! ´input()´ renvoie toujours du **texte**. Pour faire un calcul avec une saisie, convertissez-la : ´age = int(input("Âge ? "))´.

>+ Opérateurs : ´+ - * /´, ´//´ (division entière), ´%´ (reste), ´**´ (puissance). Textes : ´len´, ´.upper()´, ´[0]´, ´+´ pour coller, f-string ´f"{variable}"´ pour insérer des valeurs.
` },

    { t: 'Les conditions : faire des choix', md: R`
### Si… sinon…
Un programme doit souvent **choisir** : si le mot de passe est bon, on entre, sinon on refuse.
´´´python
age = 16
if age >= 18:
    print("Vous pouvez voter")
else:
    print("Encore un peu de patience")
´´´
Points importants :
- la ligne ´if´ se termine par **deux-points** ´:´ ;
- les instructions « à l'intérieur » sont **décalées de 4 espaces** (l'**indentation**) ;
- un seul des deux blocs s'exécute.

>! En Python, le décalage n'est pas décoratif : c'est lui qui dit ce qui est dans le ´if´. Une ligne mal décalée provoque une ´IndentationError´ ou, pire, un programme qui fait autre chose que prévu.

### Les comparaisons
| Écriture | Question posée |
|---|---|
| ´a == b´ | a est-il **égal** à b ? (deux signes =) |
| ´a != b´ | a est-il différent de b ? |
| ´a < b´, ´a <= b´ | plus petit, plus petit ou égal |
| ´a > b´, ´a >= b´ | plus grand, plus grand ou égal |

Une comparaison donne un **booléen** : ´True´ (vrai) ou ´False´ (faux).

>! ´=´ range une valeur, ´==´ compare. Écrire ´if age = 18:´ est une erreur.

### Plusieurs cas : elif
´´´python
note = 13
if note >= 16:
    mention = "très bien"
elif note >= 14:
    mention = "bien"
elif note >= 12:
    mention = "assez bien"
else:
    mention = "pas de mention"
´´´
Python teste les conditions **dans l'ordre** et s'arrête à la **première vraie**. Pour 13 : ´>= 16´ faux, ´>= 14´ faux, ´>= 12´ vrai → « assez bien ». Les suivantes ne sont même pas regardées.

### Combiner : and, or, not
´´´python
if age >= 18 and a_le_permis:
    print("Vous pouvez conduire")
if jour == "samedi" or jour == "dimanche":
    print("Week-end !")
if not connecte:
    print("Veuillez vous connecter")
´´´
- ´A and B´ : vrai si **les deux** sont vrais ;
- ´A or B´ : vrai si **au moins un** est vrai ;
- ´not A´ : l'inverse.

>+ ´if condition:´ + bloc décalé de 4 espaces ; ´elif´ pour les cas suivants ; ´else´ pour « tous les autres cas ». ´==´ compare, ´=´ range. ´and´, ´or´, ´not´ combinent les conditions.

>> Faites les exercices « Majeur ou mineur », « Mention au bac » et « Tarif du cinéma ».
` },

    { t: 'Les boucles : répéter sans se fatiguer', md: R`
### Pourquoi des boucles ?
Afficher les nombres de 1 à 1000 avec 1000 lignes de ´print´ ? Non : on écrit l'instruction **une fois**, et on demande de la **répéter**.

### for : répéter un nombre de fois connu
´´´python
for i in range(5):
    print("Tour numéro", i)
´´´
Affiche les tours 0, 1, 2, 3, 4. La variable ´i´ prend successivement chaque valeur.

| Écriture | Valeurs produites |
|---|---|
| ´range(5)´ | 0, 1, 2, 3, 4 (5 valeurs, en partant de 0) |
| ´range(1, 6)´ | 1, 2, 3, 4, 5 (la fin n'est **pas** incluse) |
| ´range(0, 10, 2)´ | 0, 2, 4, 6, 8 (de 2 en 2) |

### for : parcourir une collection
´´´python
for fruit in ["pomme", "kiwi", "poire"]:
    print("J'aime la", fruit)
for lettre in "chat":
    print(lettre)
´´´

### Le motif de l'accumulateur
C'est **le** schéma à connaître. Pour calculer un total, on prépare une variable **avant** la boucle et on la met à jour **dans** la boucle :
´´´python
notes = [12, 15, 9]
total = 0                 # 1. avant : on initialise
for note in notes:
    total = total + note  # 2. dedans : on accumule
print(total / len(notes)) # 3. après : on utilise le résultat → 12.0
´´´
Même schéma pour **compter** (´compteur += 1´ sous une condition), trouver le **maximum** (on garde le meilleur vu jusqu'ici) ou **construire une liste** (´resultat.append(...)´).

>? Faites tourner la boucle « à la main » sur papier : écrivez un tableau avec une colonne par variable et une ligne par tour. C'est la meilleure façon de comprendre (et de trouver un bug).
>
> | tour | note | total |
> |---|---|---|
> | avant | — | 0 |
> | 1 | 12 | 12 |
> | 2 | 15 | 27 |
> | 3 | 9 | 36 |

### while : répéter tant qu'une condition est vraie
Quand on ne sait pas à l'avance combien de tours il faudra :
´´´python
solde = 100
annees = 0
while solde < 200:
    solde = solde * 1.05   # +5 % par an
    annees += 1
print(annees)              # 15 ans pour doubler
´´´
>! Si la condition ne devient jamais fausse, la boucle tourne **à l'infini** et le programme se bloque. Vérifiez que quelque chose change à chaque tour.

>! Le ´return´ ou le ´print´ du résultat final se place **après** la boucle (sans décalage). Décalé dans la boucle, il s'exécute à chaque tour, ou arrête la fonction dès le premier.

### Sortir plus tôt
´break´ arrête la boucle immédiatement ; ´continue´ passe directement au tour suivant.

>+ ´for x in collection´ ou ´for i in range(n)´ quand on sait combien de tours ; ´while condition´ sinon. Motif de l'accumulateur : initialiser avant, mettre à jour dedans, utiliser après.
` },

    { t: 'Les fonctions : des machines réutilisables', md: R`
### Donner un nom à un morceau de programme
Une **fonction** regroupe des instructions sous un nom. On la **définit** une fois, on l'**appelle** autant qu'on veut.
´´´python
def prix_ttc(prix_ht):
    return prix_ht * 1.2

print(prix_ttc(100))    # 120.0
print(prix_ttc(15))     # 18.0
´´´
- ´def´ commence la définition, suivi du nom et des **paramètres** entre parenthèses, puis ´:´ ;
- le corps est décalé de 4 espaces ;
- ´return´ **renvoie** le résultat à celui qui a appelé la fonction.

>? Une fonction est une **machine** : on met des ingrédients à l'entrée (les paramètres), elle rend un résultat à la sortie (le return). Un mixeur ne sait pas d'où viennent les fruits ; il les mixe et rend un jus.

### Plusieurs paramètres
´´´python
def surface(longueur, largeur):
    return longueur * largeur

piece = surface(4, 3.5)     # 14.0
´´´
Les valeurs données à l'appel (´4´, ´3.5´) s'appellent les **arguments** ; elles sont rangées dans les paramètres dans l'ordre.

### return n'est pas print
´´´python
def double_affiche(n):
    print(n * 2)        # montre le résultat… et le perd

def double(n):
    return n * 2        # rend le résultat au programme

x = double(5) + 1       # 11 : on peut réutiliser le résultat
y = double_affiche(5)   # affiche 10, mais y vaut None (rien)
´´´
>! Dans les exercices, on vous demande de **renvoyer** (´return´) le résultat : c'est lui qui est vérifié. Un ´print´ seul ne suffit pas (mais il est très utile pour observer ce qui se passe : sa sortie s'affiche sous les résultats des tests).

´return´ **arrête** la fonction immédiatement : les lignes en dessous ne sont pas exécutées.

### Pourquoi des fonctions ?
- **Ne pas se répéter** : le calcul de TVA est écrit une seule fois. S'il change, on corrige un seul endroit.
- **Lisibilité** : ´if est_majeur(age):´ se lit comme une phrase.
- **Tester** : on vérifie chaque fonction séparément. C'est exactement ce que fait la plateforme avec vos exercices.

### Variables locales
Une variable créée dans une fonction n'existe que **dans** cette fonction (on parle de **portée**). C'est une bonne chose : deux fonctions peuvent utiliser un ´total´ chacune sans se gêner.

>+ ´def nom(parametres):´ puis un corps décalé qui se termine par ´return resultat´. On l'appelle avec ´nom(arguments)´. ´return´ rend une valeur réutilisable ; ´print´ ne fait qu'afficher.
` },

    { t: 'Les listes : ranger plusieurs valeurs', md: R`
### Une collection ordonnée
´´´python
courses = ["pain", "lait", "œufs"]
notes = [12, 15, 9, 17]
vide = []
´´´
Une **liste** garde plusieurs valeurs dans un ordre précis. Chaque élément a une **position** (un **indice**) qui commence à **0**.

| | ´"pain"´ | ´"lait"´ | ´"œufs"´ |
|---|---|---|---|
| indice | 0 | 1 | 2 |
| indice négatif | -3 | -2 | -1 |

´´´python
print(courses[0])       # pain
print(courses[-1])      # œufs (le dernier)
print(len(courses))     # 3
courses[1] = "beurre"   # remplacer
´´´
>! ´courses[3]´ provoque une ´IndexError´ : il n'y a que les indices 0, 1, 2. Le dernier indice est toujours ´len(liste) - 1´.

### Modifier une liste
´´´python
courses.append("café")      # ajouter à la fin
courses.insert(0, "sel")    # insérer en position 0
courses.remove("lait")      # retirer une valeur
dernier = courses.pop()     # retirer et récupérer le dernier
print("pain" in courses)    # True : la valeur est-elle présente ?
´´´

### Parcourir, filtrer, transformer
´´´python
notes = [12, 15, 9, 17]
for note in notes:
    print(note)

reussies = []
for note in notes:
    if note >= 10:
        reussies.append(note)      # [12, 15, 17]
´´´
Outils prêts à l'emploi : ´sum(notes)´, ´max(notes)´, ´min(notes)´, ´sorted(notes)´ (nouvelle liste triée), ´notes.sort()´ (trie la liste elle-même).

### Une tranche de liste
´notes[1:3]´ donne ´[15, 9]´ : de l'indice 1 inclus à 3 exclu. ´notes[:2]´ : les deux premiers. ´notes[::-1]´ : la liste à l'envers.

>+ ´[a, b, c]´ crée une liste ; les indices commencent à 0 ; ´len´, ´append´, ´in´, ´for x in liste´. Pour construire une nouvelle liste : liste vide + boucle + ´append´.
` },

    { t: 'Les dictionnaires : associer des informations', md: R`
### Chercher par nom plutôt que par position
Une liste range par **numéro**. Un **dictionnaire** range par **clé** : comme un vrai dictionnaire (mot → définition) ou un répertoire (nom → téléphone).
´´´python
prix = {"café": 2.0, "thé": 2.5, "croissant": 1.2}
print(prix["thé"])          # 2.5
prix["jus"] = 3.0            # ajouter (ou modifier) une entrée
print(len(prix))             # 4
print("café" in prix)        # True : la clé existe-t-elle ?
´´´

>! ´prix["chocolat"]´ provoque une ´KeyError´ si la clé n'existe pas. ´prix.get("chocolat", 0)´ renvoie 0 à la place : c'est souvent plus sûr.

### Parcourir un dictionnaire
´´´python
for produit, p in prix.items():
    print(f"{produit} : {p} €")
´´´
´.keys()´ donne les clés, ´.values()´ les valeurs, ´.items()´ les paires.

### Le motif du compteur
Compter des occurrences est un besoin très fréquent (votes, mots, ventes) :
´´´python
votes = ["Ana", "Bob", "Ana", "Cléo", "Ana"]
resultat = {}
for nom in votes:
    resultat[nom] = resultat.get(nom, 0) + 1
print(resultat)       # {'Ana': 3, 'Bob': 1, 'Cléo': 1}
´´´

### Décrire un objet du monde réel
´´´python
client = {"nom": "Diallo", "prenom": "Moussa", "ville": "Lyon", "age": 34}
clients = [client, {"nom": "Koné", "prenom": "Awa", "ville": "Lyon", "age": 29}]
for c in clients:
    print(c["prenom"], "habite à", c["ville"])
´´´
Une liste de dictionnaires, c'est déjà presque une **table de base de données** : chaque dictionnaire est une ligne, chaque clé une colonne. C'est aussi exactement la forme du **JSON**, le format échangé par les applications web.

>+ ´{clé: valeur}´ ; lecture ´d[clé]´ ou ´d.get(clé, défaut)´ ; écriture ´d[clé] = valeur´ ; parcours ´for k, v in d.items()´. Compter : ´d[x] = d.get(x, 0) + 1´.
` },

    { t: 'Les erreurs et le débogage', md: R`
### Les erreurs sont normales
Aucun développeur n'écrit un programme juste du premier coup. La différence entre un débutant et un professionnel n'est pas le nombre d'erreurs, mais la **vitesse à laquelle il les comprend**.

### Lire un message d'erreur
´´´text
Traceback (most recent call last):
  File "main.py", line 4, in <module>
    print(totl)
NameError: name 'totl' is not defined
´´´
Lisez **de bas en haut** :
1. **Le type** : ´NameError´.
2. **Le message** : le nom ´totl´ n'existe pas.
3. **L'endroit** : ligne 4.
Conclusion : faute de frappe, c'était ´total´.

### Les erreurs les plus fréquentes
| Erreur | Signification | Cause habituelle |
|---|---|---|
| ´SyntaxError´ | le texte n'est pas du Python valide | ´:´ oublié, parenthèse ou guillemet non fermé |
| ´IndentationError´ | mauvais décalage | mélange d'espaces, ligne pas alignée |
| ´NameError´ | nom inconnu | faute de frappe, variable utilisée avant d'être créée |
| ´TypeError´ | opération impossible sur ce type | ´"3" + 4´, appel avec le mauvais nombre d'arguments |
| ´IndexError´ | position inexistante dans une liste | ´liste[len(liste)]´ |
| ´KeyError´ | clé absente d'un dictionnaire | utiliser ´.get()´ |
| ´ZeroDivisionError´ | division par zéro | liste vide dans une moyenne |
| ´ValueError´ | valeur inadaptée | ´int("abc")´ |

### Quand il n'y a pas d'erreur… mais un mauvais résultat
C'est le cas le plus fréquent dans les exercices : « attendu 10, obtenu 9 ». La méthode :
1. **Reprenez l'exemple qui échoue** (la plateforme vous le montre).
2. **Faites tourner le programme à la main** sur cet exemple, sur papier.
3. **Ajoutez des ´print´** pour voir les valeurs à chaque étape :
´´´python
for note in notes:
    print("note =", note, "total =", total)   # affiché sous les résultats des tests
    total += note
´´´
4. Comparez avec ce que vous attendiez : la première différence est le bug.

>? **La méthode du canard en plastique** : expliquez votre code, ligne par ligne, à voix haute (à un canard, une plante, un collègue). Très souvent, on trouve l'erreur en plein milieu de l'explication.

### Les cas limites
Beaucoup de bugs apparaissent sur les cas extrêmes. Demandez-vous toujours : et si la liste est **vide** ? Si le nombre vaut **0** ou est **négatif** ? Si le texte est vide ? Les tests de la plateforme vérifient justement ces cas.

>+ Lire l'erreur de bas en haut : type, message, ligne. Pour un mauvais résultat : rejouer l'exemple à la main et ajouter des ´print´. Toujours penser aux cas limites (vide, zéro, négatif).
` },

    { t: 'Résoudre un problème, étape par étape', md: R`
### Ne pas commencer par le code
Devant un exercice, la tentation est d'écrire du code tout de suite. Les bons développeurs font l'inverse : ils **comprennent** d'abord, **planifient** ensuite, **codent** en dernier.

### La méthode en 5 étapes
1. **Reformuler** avec vos mots. Qu'est-ce qui entre (les paramètres) ? Qu'est-ce qui doit sortir (le return) ?
2. **Faire des exemples à la main**, y compris les cas limites. Que doit renvoyer la fonction pour une liste vide ?
3. **Écrire l'algorithme en français**, en petites étapes. Si vous ne savez pas le faire en français, vous ne saurez pas le faire en Python.
4. **Traduire en code**, étape par étape.
5. **Tester**, lire les échecs, corriger.

### Exemple complet
**Énoncé** : renvoyer la note la plus fréquente d'une liste.

1. *Entrée* : une liste de nombres. *Sortie* : un nombre.
2. *Exemple* : ´[12, 15, 12, 9]´ → 12 (présent deux fois).
3. *Algorithme* :
   - compter combien de fois chaque note apparaît (motif du compteur avec un dictionnaire) ;
   - parcourir les comptes et garder la note qui a le plus grand compte (motif du maximum).
4. *Code* :
´´´python
def plus_frequente(notes):
    comptes = {}
    for n in notes:
        comptes[n] = comptes.get(n, 0) + 1
    meilleure = None
    for n, c in comptes.items():
        if meilleure is None or c > comptes[meilleure]:
            meilleure = n
    return meilleure
´´´
5. *Tester* : ´[12, 15, 12, 9]´ → 12 ✔ ; liste vide → None ✔.

### Les motifs à reconnaître
La plupart des exercices combinent quelques **motifs** que vous connaissez déjà :
| Besoin | Motif |
|---|---|
| un total, une moyenne | accumulateur (´total += x´) |
| combien de… | compteur avec condition |
| le plus grand / petit | garder le meilleur vu jusqu'ici |
| garder certains éléments | nouvelle liste + condition + ´append´ |
| compter par catégorie | dictionnaire ´d[x] = d.get(x, 0) + 1´ |
| chercher si un élément existe | ´in´, ou boucle avec ´return True´ dès qu'on trouve |

>+ Comprendre → exemples à la main → algorithme en français → code → tests. Reconnaître les motifs : accumulateur, compteur, maximum, filtre, dictionnaire de comptes.
` },

    { t: 'Et après ? Choisir sa suite', md: R`
### Vous savez maintenant programmer
Variables, conditions, boucles, fonctions, listes, dictionnaires : ce sont les mêmes briques dans **tous** les langages. Passer de Python à Java ou JavaScript, c'est surtout apprendre une nouvelle écriture des mêmes idées (la fiche « Langages » de la Bibliothèque les met côte à côte).

### Les grands métiers du développement
| Domaine | Ce qu'on y fait | Parcours ici |
|---|---|---|
| **Backend** | la logique cachée côté serveur : API, sécurité, base de données | Python, Java, concepts backend |
| **Données / SQL** | stocker, interroger, analyser des données | Bases de données & SQL |
| **Frontend** | ce que l'utilisateur voit dans le navigateur | JavaScript, TypeScript, React, Angular |
| **Mobile** | applications Android et iOS | Dart & Flutter |
| **DevOps / infrastructure** | mettre en ligne, automatiser, surveiller | Architecture, réseaux, déploiement |

### Un ordre conseillé
1. **Python — Logique & algorithmes** : consolider les bases avec des problèmes classiques.
2. **SQL** : presque toutes les applications utilisent une base de données. Le module est très progressif et s'exécute dans votre navigateur.
3. **Concepts du web** : comprendre comment un navigateur parle à un serveur.
4. Puis le domaine qui vous attire : frontend, backend ou mobile.
5. **Structures de données** et **complexité** : pour écrire du code efficace et réussir les entretiens techniques.

>? Le plus important n'est pas de tout lire, c'est de **pratiquer régulièrement** : 30 minutes par jour valent mieux que 5 heures le dimanche. La page **Révision** vous propose des exercices à refaire, choisis parmi ceux que vous avez ratés.

>+ Les bases sont universelles. Choisissez un domaine, pratiquez un peu chaque jour, et utilisez la Bibliothèque comme aide-mémoire.
` },
  ]);
})();
