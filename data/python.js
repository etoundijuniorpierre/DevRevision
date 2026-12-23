(function () {
  const R = String.raw;

  RD.coreModule({
    id: 'py-logic', track: 'backend', title: 'Python — Logique & algorithmes', lang: 'python',
    intro: 'Les grands classiques de la logique de programmation, à résoudre en Python. Chaque exercice existe aussi en Java et en JavaScript : comparez vos solutions d\'un langage à l\'autre.',
    cours: R`
## Python en une page
| Notion | Syntaxe |
|---|---|
| Variables | ` + '`x = 5`, `nom = "Ana"`, `ok = True`, `rien = None`' + R` |
| Conditions | ` + '`if x > 0: … elif x < 0: … else: …`' + R` |
| Boucle for | ` + '`for i in range(1, 11):` (1 à 10), `for x in liste:`' + R` |
| Boucle while | ` + '`while n > 0: n //= 10`' + R` |
| Division | ` + '`7 / 2 = 3.5`, `7 // 2 = 3` (entière), `7 % 2 = 1` (reste)' + R` |
| Listes | ` + '`l = [1, 2]`, `l.append(3)`, `l[-1]`, `l[1:3]`, `len(l)`' + R` |
| Dictionnaires | ` + '`d = {"a": 1}`, `d.get("b", 0)`, `for k, v in d.items():`' + R` |
| Ensembles | ` + '`s = set()`, `s.add(x)`, `x in s` (O(1))' + R` |
| Chaînes | ` + '`s.lower()`, `s.split()`, `" ".join(l)`, `s[::-1]`, `f"{x:.2f}"`' + R` |
| Fonctions | ` + '`def f(a, b=0): return a + b`' + R` |

## Méthode pour résoudre un exercice
1. **Reformulez** : quelles sont les entrées, la sortie, les cas limites (liste vide, 0, négatifs) ?
2. **Faites un exemple à la main** et notez les étapes : elles deviennent l'algorithme.
3. Écrivez une version simple qui marche, **testez**, puis améliorez la complexité.
4. Utilisez ` + '`print()`' + R` pour observer vos variables : la sortie s'affiche sous les résultats.

## Pièges fréquents
- ` + '`//`' + R` arrondit vers le bas : ` + '`-7 // 2 == -4`' + R`. Pour tronquer vers zéro : ` + '`int(-7 / 2) == -3`' + R`.
- Copier une liste : ` + '`b = a[:]`' + R` ou ` + '`list(a)`' + R` ; ` + '`b = a`' + R` ne copie pas.
- ` + '`[[0] * 3] * 3`' + R` crée 3 fois **la même** ligne : utilisez ` + '`[[0] * 3 for _ in range(3)]`' + R`.
- L'indentation fait partie de la syntaxe (4 espaces).
`,
  });

  RD.module({
    id: 'py-lang', track: 'backend', title: 'Python — Langage, POO & idiomes', lang: 'python',
    intro: 'Les spécificités de Python qu\'on attend d\'un développeur backend : compréhensions, générateurs, décorateurs, classes, exceptions, gestionnaires de contexte.',
    cours: R`
## Idiomes Python
` + '```python' + R`
carres = [x * x for x in range(10) if x % 2 == 0]   # compréhension de liste
longueurs = {m: len(m) for m in mots}               # compréhension de dictionnaire
premier, *milieu, dernier = [1, 2, 3, 4]            # déballage
for i, nom in enumerate(noms, start=1): ...         # indice + valeur
for a, b in zip(liste1, liste2): ...                # parcours parallèle
tries = sorted(personnes, key=lambda p: (p.age, p.nom))
` + '```' + R`

## Générateurs
Une fonction contenant ` + '`yield`' + R` renvoie un **générateur** : les valeurs sont produites à la demande (paresseusement), ce qui économise la mémoire.
` + '```python' + R`
def compte(n):
    i = 0
    while i < n:
        yield i
        i += 1
` + '```' + R`

## Décorateurs
Un décorateur est une fonction qui prend une fonction et renvoie une fonction enrichie. ` + '`@deco`' + R` au-dessus de ` + '`def f`' + R` équivaut à ` + '`f = deco(f)`' + R`. Utilisez ` + '`functools.wraps`' + R` pour conserver le nom de la fonction d'origine.

## Classes
` + '```python' + R`
class Compte:
    taux = 0.02                      # attribut de classe
    def __init__(self, solde=0):     # constructeur
        self._solde = solde          # _ : « privé » par convention
    @property
    def solde(self):                 # lecture seule : c.solde
        return self._solde
    def __str__(self):               # str(c), print(c)
        return f"Compte({self._solde})"
    @classmethod
    def vide(cls): return cls(0)     # constructeur alternatif
    @staticmethod
    def valider(m): return m > 0     # fonction utilitaire rangée dans la classe
` + '```' + R`
Méthodes spéciales utiles : ` + '`__eq__`, `__hash__`, `__lt__`, `__add__`, `__len__`, `__iter__`, `__enter__/__exit__`' + R`.

## Exceptions
` + '```python' + R`
class SoldeInsuffisant(Exception): pass
try:
    compte.retirer(100)
except SoldeInsuffisant as e:
    print("Refusé :", e)
finally:
    journaliser()
` + '```' + R`
> Dans les vérifications des exercices, ` + '`raises(lambda: …)`' + R` renvoie le nom de l'exception levée, ou ` + '`"none"`' + R`.
`,
    exercises: [
      { title: 'Compréhension de liste', lvl: 1, fn: 'carresPairs', sig: 'n:int -> int[]',
        desc: 'Renvoyez les carrés des nombres **pairs** de 0 à n-1, en **une seule** compréhension de liste.',
        t: [[[10], [0, 4, 16, 36, 64]], [[0], []], [[3], [0, 4]], [[1], [0]]],
        py: R`return [x * x for x in range(n) if x % 2 == 0]` },

      { title: 'Compréhension de dictionnaire', lvl: 1, fn: 'dictLongueurs', sig: 'mots:str[] -> map',
        desc: 'Renvoyez un dictionnaire `mot → longueur` avec une compréhension de dictionnaire.',
        t: [[[['chat', 'oiseau']], { chat: 4, oiseau: 6 }], [[[]], {}], [[['a', 'a']], { a: 1 }]],
        py: R`return {m: len(m) for m in mots}` },

      { title: 'Trier avec une clé', lvl: 1, kind: 'checks',
        desc: '`personnes` est une liste de tuples `(nom, age)`. Renvoyez la liste des **noms** triés par âge croissant, puis par nom en cas d\'égalité. Utilisez `sorted` avec `key=lambda …`.',
        starter: R`def trier_par_age(personnes):
    pass
`,
        sol: R`def trier_par_age(personnes):
    return [nom for nom, age in sorted(personnes, key=lambda p: (p[1], p[0]))]
`,
        checks: [{ e: 'trier_par_age([("Ana", 30), ("Bob", 25), ("Cid", 30)])', x: ['Bob', 'Ana', 'Cid'] }, { e: 'trier_par_age([])', x: [] }, { e: 'trier_par_age([("Zoé", 20), ("Abel", 20)])', x: ['Abel', 'Zoé'] }] },

      { title: 'Déballage étendu', lvl: 1, kind: 'checks',
        desc: 'Écrivez `separer(lst)` qui renvoie le tuple `(premier, milieu, dernier)` où `milieu` est la liste des éléments intermédiaires. Utilisez `premier, *milieu, dernier = lst` (liste d\'au moins 2 éléments).',
        starter: R`def separer(lst):
    pass
`,
        sol: R`def separer(lst):
    premier, *milieu, dernier = lst
    return premier, milieu, dernier
`,
        checks: [{ e: 'separer([1, 2, 3, 4])', x: [1, [2, 3], 4] }, { e: 'separer([1, 2])', x: [1, [], 2] }, { e: 'separer(["a", "b", "c"])', x: ['a', ['b'], 'c'] }] },

      { title: 'Fusionner deux dictionnaires', lvl: 1, kind: 'checks',
        desc: '`fusionner_dicts(a, b)` renvoie un **nouveau** dictionnaire contenant toutes les clés ; les valeurs des clés communes sont additionnées. Les dictionnaires d\'origine ne doivent pas être modifiés.',
        starter: R`def fusionner_dicts(a, b):
    pass
`,
        sol: R`def fusionner_dicts(a, b):
    res = dict(a)
    for k, v in b.items():
        res[k] = res.get(k, 0) + v
    return res
`,
        checks: [{ e: 'fusionner_dicts({"a": 1, "b": 2}, {"b": 3, "c": 4})', x: { a: 1, b: 5, c: 4 } }, { e: 'fusionner_dicts({}, {"x": 1})', x: { x: 1 } },
          { p: 'a = {"k": 1}\nfusionner_dicts(a, {"k": 2})', e: 'a', x: { k: 1 }, label: 'a reste inchangé' }] },

      { title: 'Ensembles : éléments communs', lvl: 1, fn: 'elementsCommuns', sig: 'a:int[], b:int[], c:int[] -> int[]',
        desc: 'Renvoyez, triés, les éléments présents dans les **trois** listes. Utilisez les opérations d\'ensembles (`&`).',
        t: [[[[1, 2, 3, 4], [2, 4, 6], [4, 2, 0]], [2, 4]], [[[1], [2], [3]], []], [[[5, 5], [5], [5, 1]], [5]]],
        py: R`return sorted(set(a) & set(b) & set(c))` },

      { title: 'Générateur infini de Fibonacci', lvl: 2, kind: 'checks',
        desc: 'Écrivez le **générateur** `fibonacci_gen()` qui produit 0, 1, 1, 2, 3, 5… indéfiniment (avec `yield`).',
        hint: 'Une boucle `while True` avec `yield a` puis `a, b = b, a + b`.',
        starter: R`def fibonacci_gen():
    pass
`,
        sol: R`def fibonacci_gen():
    a, b = 0, 1
    while True:
        yield a
        a, b = b, a + b
`,
        checks: [{ p: 'from itertools import islice', e: 'list(islice(fibonacci_gen(), 10))', x: [0, 1, 1, 2, 3, 5, 8, 13, 21, 34] }, { e: 'next(fibonacci_gen())', x: 0 }, { e: 'type(fibonacci_gen()).__name__', x: 'generator' }] },

      { title: 'Générateur de morceaux', lvl: 2, kind: 'checks',
        desc: '`morceaux(lst, n)` est un générateur qui produit des sous-listes de taille n (la dernière peut être plus courte).',
        starter: R`def morceaux(lst, n):
    pass
`,
        sol: R`def morceaux(lst, n):
    for i in range(0, len(lst), n):
        yield lst[i:i + n]
`,
        checks: [{ e: 'list(morceaux([1, 2, 3, 4, 5], 2))', x: [[1, 2], [3, 4], [5]] }, { e: 'list(morceaux([], 3))', x: [] }, { e: 'type(morceaux([1], 1)).__name__', x: 'generator' }, { e: 'list(morceaux([1, 2, 3], 5))', x: [[1, 2, 3]] }] },

      { title: 'Décorateur : compter les appels', lvl: 2, kind: 'checks',
        desc: 'Écrivez le décorateur `compter_appels` : la fonction décorée garde un attribut `.appels` (nombre d\'appels) et conserve son nom d\'origine (`functools.wraps`).',
        hint: ['Le décorateur définit une fonction interne `wrapper(*args, **kwargs)` qui incrémente un compteur puis appelle `f`.', 'Une fonction est un objet : `wrapper.appels = 0` est permis.'],
        starter: R`import functools

def compter_appels(f):
    pass

@compter_appels
def saluer(nom):
    return "Bonjour " + nom
`,
        sol: R`import functools

def compter_appels(f):
    @functools.wraps(f)
    def wrapper(*args, **kwargs):
        wrapper.appels += 1
        return f(*args, **kwargs)
    wrapper.appels = 0
    return wrapper

@compter_appels
def saluer(nom):
    return "Bonjour " + nom
`,
        checks: [{ e: 'saluer("Ana")', x: 'Bonjour Ana' }, { p: '@compter_appels\ndef f(x):\n    return x * 2\nf(1)\nf(2)\nf(3)', e: 'f.appels', x: 3, label: 'f appelée 3 fois → f.appels' },
          { p: '@compter_appels\ndef g():\n    return 1', e: 'g.appels', x: 0 }, { e: 'saluer.__name__', x: 'saluer' }] },

      { title: 'Décorateur de mémoïsation', lvl: 2, kind: 'checks',
        desc: 'Écrivez le décorateur `memoize` qui met en cache les résultats selon les arguments. Appliqué à la version récursive naïve de `fib`, il doit permettre de calculer `fib(60)` instantanément.',
        starter: R`def memoize(f):
    pass

@memoize
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
`,
        sol: R`def memoize(f):
    cache = {}
    def wrapper(*args):
        if args not in cache:
            cache[args] = f(*args)
        return cache[args]
    return wrapper

@memoize
def fib(n):
    return n if n < 2 else fib(n - 1) + fib(n - 2)
`,
        checks: [{ e: 'fib(10)', x: 55 }, { e: 'fib(0)', x: 0 }, { e: 'fib(60)', x: 1548008755920 }] },

      { title: 'Gestionnaire de contexte : transaction', lvl: 3, kind: 'checks',
        desc: 'Créez la classe `Transaction(liste)` utilisable avec `with`. Dans le bloc, on modifie la liste ; si une exception survient, la liste **retrouve son contenu initial** (rollback) et l\'exception est propagée.',
        hint: ['`__enter__` sauvegarde une copie et renvoie la liste.', '`__exit__(self, typ, val, tb)` : si `typ` n\'est pas None, restaurez avec `liste[:] = copie`. Renvoyez False pour propager.'],
        starter: R`class Transaction:
    def __init__(self, liste):
        self.liste = liste

    def __enter__(self):
        pass

    def __exit__(self, typ, val, tb):
        pass
`,
        sol: R`class Transaction:
    def __init__(self, liste):
        self.liste = liste

    def __enter__(self):
        self.copie = list(self.liste)
        return self.liste

    def __exit__(self, typ, val, tb):
        if typ is not None:
            self.liste[:] = self.copie
        return False
`,
        checks: [{ p: 'l = [1, 2]\nwith Transaction(l) as t:\n    t.append(3)', e: 'l', x: [1, 2, 3], label: 'bloc sans erreur' },
          { p: 'l = [1, 2]\ntry:\n    with Transaction(l) as t:\n        t.append(3)\n        raise ValueError("oups")\nexcept ValueError:\n    pass', e: 'l', x: [1, 2], label: 'erreur → rollback' },
          { p: 'l = []\ndef f():\n    with Transaction(l):\n        raise KeyError("x")', e: 'raises(f)', x: 'KeyError', label: 'l\'exception est propagée' }] },

      { title: 'Classe CompteBancaire et exception métier', lvl: 2, kind: 'checks',
        desc: 'Créez l\'exception `SoldeInsuffisant` et la classe `CompteBancaire(titulaire, solde=0)` : `deposer(m)` et `retirer(m)` lèvent `ValueError` si m ≤ 0 ; `retirer` lève `SoldeInsuffisant` si le solde ne suffit pas. `solde` est une **propriété en lecture seule**.',
        starter: R`class SoldeInsuffisant(Exception):
    pass


class CompteBancaire:
    def __init__(self, titulaire, solde=0):
        pass
`,
        sol: R`class SoldeInsuffisant(Exception):
    pass


class CompteBancaire:
    def __init__(self, titulaire, solde=0):
        self.titulaire = titulaire
        self._solde = solde

    @property
    def solde(self):
        return self._solde

    def deposer(self, montant):
        if montant <= 0:
            raise ValueError("montant invalide")
        self._solde += montant

    def retirer(self, montant):
        if montant <= 0:
            raise ValueError("montant invalide")
        if montant > self._solde:
            raise SoldeInsuffisant("solde insuffisant")
        self._solde -= montant
`,
        checks: [{ p: 'c = CompteBancaire("Ana", 100)\nc.deposer(50)', e: 'c.solde', x: 150 }, { p: 'c = CompteBancaire("Ana")', e: 'raises(lambda: c.retirer(10))', x: 'SoldeInsuffisant' },
          { e: 'raises(lambda: CompteBancaire("A").deposer(-5))', x: 'ValueError' }, { p: 'c = CompteBancaire("Ana", 100)\nc.retirer(30)', e: 'c.solde', x: 70 },
          { e: 'issubclass(SoldeInsuffisant, Exception)', x: true }, { p: 'c = CompteBancaire("Ana", 10)', e: 'raises(lambda: setattr(c, "solde", 999))', x: 'AttributeError', label: 'solde en lecture seule' }] },

      { title: 'Méthodes spéciales : Point', lvl: 2, kind: 'checks',
        desc: 'Classe `Point(x, y)` avec : `str()` → `"(1, 2)"`, `repr()` → `"Point(1, 2)"`, égalité par valeur (`==`), utilisable dans un `set` (`__hash__`), et addition `p1 + p2`.',
        starter: R`class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y
`,
        sol: R`class Point:
    def __init__(self, x, y):
        self.x = x
        self.y = y

    def __str__(self):
        return f"({self.x}, {self.y})"

    def __repr__(self):
        return f"Point({self.x}, {self.y})"

    def __eq__(self, autre):
        return isinstance(autre, Point) and (self.x, self.y) == (autre.x, autre.y)

    def __hash__(self):
        return hash((self.x, self.y))

    def __add__(self, autre):
        return Point(self.x + autre.x, self.y + autre.y)
`,
        checks: [{ e: 'str(Point(1, 2))', x: '(1, 2)' }, { e: 'repr(Point(3, 4))', x: 'Point(3, 4)' }, { e: 'Point(1, 2) == Point(1, 2)', x: true },
          { e: 'str(Point(1, 2) + Point(3, 4))', x: '(4, 6)' }, { e: 'len({Point(1, 1), Point(1, 1), Point(2, 2)})', x: 2 }] },

      { title: 'Héritage et polymorphisme', lvl: 1, kind: 'checks',
        desc: 'Classe de base `Animal(nom)` avec `parler()` qui lève `NotImplementedError` et `presenter()` qui renvoie `"<nom> dit <cri>"`. Sous-classes `Chien` (`"Wouf"`) et `Chat` (`"Miaou"`).',
        starter: R`class Animal:
    def __init__(self, nom):
        self.nom = nom

    def parler(self):
        raise NotImplementedError

    def presenter(self):
        pass
`,
        sol: R`class Animal:
    def __init__(self, nom):
        self.nom = nom

    def parler(self):
        raise NotImplementedError

    def presenter(self):
        return f"{self.nom} dit {self.parler()}"


class Chien(Animal):
    def parler(self):
        return "Wouf"


class Chat(Animal):
    def parler(self):
        return "Miaou"
`,
        checks: [{ e: 'Chien("Rex").presenter()', x: 'Rex dit Wouf' }, { e: '[a.parler() for a in [Chat("Tom"), Chien("Rex")]]', x: ['Miaou', 'Wouf'] },
          { e: 'isinstance(Chat("x"), Animal)', x: true }, { e: 'raises(lambda: Animal("x").parler())', x: 'NotImplementedError' }] },

      { title: 'Propriétés avec validation', lvl: 2, kind: 'checks',
        desc: 'Classe `Temperature(celsius=0.0)` : la propriété `celsius` refuse (ValueError) toute valeur < -273.15, y compris dans le constructeur ; la propriété en lecture seule `fahrenheit` est calculée.',
        starter: R`class Temperature:
    def __init__(self, celsius=0.0):
        pass
`,
        sol: R`class Temperature:
    def __init__(self, celsius=0.0):
        self.celsius = celsius

    @property
    def celsius(self):
        return self._c

    @celsius.setter
    def celsius(self, v):
        if v < -273.15:
            raise ValueError("sous le zéro absolu")
        self._c = v

    @property
    def fahrenheit(self):
        return self._c * 9 / 5 + 32
`,
        checks: [{ e: 'Temperature(100).fahrenheit', x: 212 }, { p: 't = Temperature()\nt.celsius = 37', e: 't.celsius', x: 37 },
          { e: 'raises(lambda: Temperature(-300))', x: 'ValueError' }, { p: 't = Temperature(10)', e: 'raises(lambda: setattr(t, "celsius", -500))', x: 'ValueError' }] },

      { title: '@classmethod et @staticmethod', lvl: 2, kind: 'checks',
        desc: 'Classe `Date(jour, mois, annee)` avec : `Date.depuis_chaine("2024-03-05")` (constructeur alternatif, classmethod), `Date.est_bissextile(annee)` (staticmethod) et `str()` au format `"05/03/2024"`.',
        hint: 'Format sur deux chiffres : `f"{self.jour:02d}"`.',
        starter: R`class Date:
    def __init__(self, jour, mois, annee):
        self.jour = jour
        self.mois = mois
        self.annee = annee
`,
        sol: R`class Date:
    def __init__(self, jour, mois, annee):
        self.jour = jour
        self.mois = mois
        self.annee = annee

    @classmethod
    def depuis_chaine(cls, s):
        a, m, j = map(int, s.split("-"))
        return cls(j, m, a)

    @staticmethod
    def est_bissextile(annee):
        return (annee % 4 == 0 and annee % 100 != 0) or annee % 400 == 0

    def __str__(self):
        return f"{self.jour:02d}/{self.mois:02d}/{self.annee}"
`,
        checks: [{ e: 'str(Date.depuis_chaine("2024-03-05"))', x: '05/03/2024' }, { e: 'Date.est_bissextile(2000)', x: true }, { e: 'Date.depuis_chaine("1999-12-31").annee', x: 1999 }, { e: 'str(Date(1, 1, 2025))', x: '01/01/2025' }] },

      { title: 'Dataclass', lvl: 2, kind: 'checks',
        desc: 'Avec `@dataclass`, créez `Produit` avec les champs `nom: str`, `prix: float`, `quantite: int = 1` et une méthode `total()`. Écrivez aussi `moins_cher(produits)` qui renvoie le nom du produit au plus petit prix.',
        starter: R`from dataclasses import dataclass


@dataclass
class Produit:
    pass


def moins_cher(produits):
    pass
`,
        sol: R`from dataclasses import dataclass


@dataclass
class Produit:
    nom: str
    prix: float
    quantite: int = 1

    def total(self):
        return self.prix * self.quantite


def moins_cher(produits):
    return min(produits, key=lambda p: p.prix).nom
`,
        checks: [{ e: 'Produit("stylo", 2.5, 4).total()', x: 10 }, { e: 'Produit("x", 3).quantite', x: 1 }, { e: 'repr(Produit("gomme", 1.5))', x: "Produit(nom='gomme', prix=1.5, quantite=1)" },
          { e: 'Produit("a", 1) == Produit("a", 1)', x: true }, { e: 'moins_cher([Produit("a", 5), Produit("b", 2), Produit("c", 3)])', x: 'b' }] },

      { title: 'Arguments variables et nommés', lvl: 2, kind: 'checks',
        desc: '`calculer(*nombres, operation="somme")` : `operation` vaut `"somme"`, `"produit"` ou `"moyenne"` (moyenne de rien → 0). Une autre opération lève `ValueError`.',
        starter: R`def calculer(*nombres, operation="somme"):
    pass
`,
        sol: R`def calculer(*nombres, operation="somme"):
    if operation == "somme":
        return sum(nombres)
    if operation == "produit":
        r = 1
        for n in nombres:
            r *= n
        return r
    if operation == "moyenne":
        return sum(nombres) / len(nombres) if nombres else 0
    raise ValueError("opération inconnue : " + operation)
`,
        checks: [{ e: 'calculer(1, 2, 3)', x: 6 }, { e: 'calculer(2, 3, 4, operation="produit")', x: 24 }, { e: 'calculer(1, 2, operation="moyenne")', x: 1.5 }, { e: 'calculer()', x: 0 }, { e: 'raises(lambda: calculer(1, operation="max"))', x: 'ValueError' }] },

      { title: '**kwargs : construire une URL', lvl: 1, kind: 'checks',
        desc: '`construire_url(base, **params)` renvoie `base?cle1=val1&cle2=val2` avec les paramètres **triés par clé** ; sans paramètre, renvoie `base`.',
        starter: R`def construire_url(base, **params):
    pass
`,
        sol: R`def construire_url(base, **params):
    if not params:
        return base
    return base + "?" + "&".join(f"{k}={params[k]}" for k in sorted(params))
`,
        checks: [{ e: 'construire_url("https://api.io/users", page=2, tri="nom")', x: 'https://api.io/users?page=2&tri=nom' }, { e: 'construire_url("https://x.fr")', x: 'https://x.fr' }, { e: 'construire_url("u", b=1, a=2)', x: 'u?a=2&b=1' }] },

      { title: 'Fermetures (closures)', lvl: 2, kind: 'checks',
        desc: '`fabrique_compteur(depart=0, pas=1)` renvoie une **fonction** qui, à chaque appel, ajoute `pas` au compteur et renvoie la nouvelle valeur. Chaque compteur est indépendant.',
        hint: 'Le mot-clé `nonlocal` permet de modifier une variable de la fonction englobante.',
        starter: R`def fabrique_compteur(depart=0, pas=1):
    pass
`,
        sol: R`def fabrique_compteur(depart=0, pas=1):
    valeur = depart
    def suivant():
        nonlocal valeur
        valeur += pas
        return valeur
    return suivant
`,
        checks: [{ p: 'c = fabrique_compteur()\nc()\nc()', e: 'c()', x: 3 }, { p: 'c = fabrique_compteur(10, 5)', e: '[c(), c()]', x: [15, 20] }, { p: 'a = fabrique_compteur()\nb = fabrique_compteur()\na()\na()', e: 'b()', x: 1, label: 'compteurs indépendants' }] },

      { title: 'Trier par longueur puis alphabet', lvl: 1, fn: 'trierMots', sig: 'mots:str[] -> str[]',
        desc: 'Triez les mots par longueur croissante, puis par ordre alphabétique à longueur égale. Une seule instruction avec `sorted` et une clé tuple.',
        t: [[[['poire', 'kiwi', 'ananas', 'fig', 'pomme']], ['fig', 'kiwi', 'poire', 'pomme', 'ananas']], [[[]], []], [[['bb', 'a', 'ab']], ['a', 'ab', 'bb']]],
        py: R`return sorted(mots, key=lambda m: (len(m), m))` },

      { title: 'any / all : mot de passe valide', lvl: 1, fn: 'motDePasseValide', sig: 'mdp:str -> bool',
        desc: 'Un mot de passe est valide s\'il fait au moins 8 caractères et contient au moins un chiffre, une majuscule et une minuscule. Utilisez `any()`.',
        t: [[['Secret123'], true], [['secret123'], false], [['SECRET123'], false], [['Secret'], false], [['SecretSecret'], false], [['Ab1Ab1Ab'], true]],
        py: R`return (len(mdp) >= 8 and any(c.isdigit() for c in mdp)
        and any(c.isupper() for c in mdp) and any(c.islower() for c in mdp))` },

      { title: 'itertools.combinations', lvl: 2, fn: 'combinaisonsSomme', sig: 'nums:int[], k:int, cible:int -> int',
        desc: 'Combien de façons de choisir k éléments (positions distinctes) dont la somme vaut `cible` ? Utilisez `itertools.combinations`.',
        t: [[[[1, 2, 3, 4, 5], 2, 5], 2], [[[1, 2, 3, 4, 5], 3, 9], 2], [[[2, 2, 2], 2, 4], 3], [[[], 1, 0], 0]],
        py: R`from itertools import combinations
return sum(1 for c in combinations(nums, k) if sum(c) == cible)` },

      { title: 'f-strings : aligner une facture', lvl: 2, fn: 'ligneFacture', sig: 'nom:str, prix:float, qte:int -> str',
        desc: 'Formatez une ligne : nom aligné à gauche sur 12 caractères, quantité alignée à droite sur 3, puis `" x "`, prix aligné à droite sur 8 avec 2 décimales, puis `" €"`. Exemple : `"Stylo         4 x     1.50 €"`.',
        hint: 'Spécificateurs : `{nom:<12}`, `{qte:>3}`, `{prix:>8.2f}`.',
        t: [[['Stylo', 1.5, 4], 'Stylo         4 x     1.50 €'], [['Cahier grand', 12, 10], 'Cahier grand 10 x    12.00 €'], [['Gomme', 0.333, 100], 'Gomme       100 x     0.33 €']],
        py: R`return f"{nom:<12}{qte:>3} x {prix:>8.2f} €"` },

      { title: 'Grouper par initiale', lvl: 2, kind: 'checks',
        desc: '`grouper_par_initiale(mots)` renvoie un dictionnaire `initiale en minuscule → liste des mots`, chaque liste triée sans tenir compte de la casse (`key=str.lower`).',
        hint: '`dict.setdefault(cle, []).append(mot)` ou `collections.defaultdict(list)`.',
        starter: R`def grouper_par_initiale(mots):
    pass
`,
        sol: R`from collections import defaultdict

def grouper_par_initiale(mots):
    g = defaultdict(list)
    for m in mots:
        g[m[0].lower()].append(m)
    return {k: sorted(v, key=str.lower) for k, v in g.items()}
`,
        checks: [{ e: 'grouper_par_initiale(["banane", "Abricot", "avocat", "cerise"])', x: { a: ['Abricot', 'avocat'], b: ['banane'], c: ['cerise'] } }, { e: 'grouper_par_initiale([])', x: {} }, { e: 'grouper_par_initiale(["Zèbre", "zoo"])', x: { z: ['zoo', 'Zèbre'] } }] },

      { title: 'try / except : conversion tolérante', lvl: 1, fn: 'convertirEntiers', sig: 'valeurs:str[] -> int[]',
        desc: 'Convertissez chaque chaîne en entier avec `int()` ; ignorez celles qui lèvent `ValueError`.',
        t: [[[['1', 'x', '3', ' 4 ', '2.5']], [1, 3, 4]], [[[]], []], [[['-7', '007']], [-7, 7]]],
        py: R`res = []
for v in valeurs:
    try:
        res.append(int(v))
    except ValueError:
        pass
return res` },

      { title: 'Récursion : aplatir une liste', lvl: 2, kind: 'checks',
        desc: '`aplatir(liste)` renvoie tous les éléments d\'une liste imbriquée à n\'importe quelle profondeur, dans l\'ordre.',
        hint: '`isinstance(x, list)` pour savoir s\'il faut descendre récursivement.',
        starter: R`def aplatir(liste):
    pass
`,
        sol: R`def aplatir(liste):
    res = []
    for x in liste:
        if isinstance(x, list):
            res.extend(aplatir(x))
        else:
            res.append(x)
    return res
`,
        checks: [{ e: 'aplatir([1, [2, [3, [4]]], 5])', x: [1, 2, 3, 4, 5] }, { e: 'aplatir([])', x: [] }, { e: 'aplatir([[[]]])', x: [] }, { e: 'aplatir([[1, 2], [3]])', x: [1, 2, 3] }] },

      { title: 'Classe Pile', lvl: 1, kind: 'checks',
        desc: 'Implémentez une pile : `empiler(x)`, `depiler()` et `sommet()` (lèvent `IndexError` si vide), `est_vide()` et `len(pile)`.',
        starter: R`class Pile:
    def __init__(self):
        self._elements = []
`,
        sol: R`class Pile:
    def __init__(self):
        self._elements = []

    def empiler(self, x):
        self._elements.append(x)

    def depiler(self):
        if not self._elements:
            raise IndexError("pile vide")
        return self._elements.pop()

    def sommet(self):
        if not self._elements:
            raise IndexError("pile vide")
        return self._elements[-1]

    def est_vide(self):
        return not self._elements

    def __len__(self):
        return len(self._elements)
`,
        checks: [{ p: 'p = Pile()\np.empiler(1)\np.empiler(2)', e: '[p.depiler(), len(p)]', x: [2, 1] }, { e: 'Pile().est_vide()', x: true }, { e: 'raises(lambda: Pile().depiler())', x: 'IndexError' }, { p: 'p = Pile()\np.empiler("a")', e: '[p.sommet(), len(p)]', x: ['a', 1] }] },

      { title: 'Cache LRU', lvl: 3, kind: 'checks',
        desc: 'Implémentez `CacheLRU(capacite)` : `get(cle)` renvoie la valeur ou -1 ; `put(cle, valeur)` ajoute/met à jour. Quand la capacité est dépassée, on retire l\'élément **le moins récemment utilisé** (un `get` compte comme une utilisation).',
        hint: '`collections.OrderedDict` possède `move_to_end(cle)` et `popitem(last=False)`.',
        starter: R`class CacheLRU:
    def __init__(self, capacite):
        pass
`,
        sol: R`from collections import OrderedDict


class CacheLRU:
    def __init__(self, capacite):
        self.capacite = capacite
        self.donnees = OrderedDict()

    def get(self, cle):
        if cle not in self.donnees:
            return -1
        self.donnees.move_to_end(cle)
        return self.donnees[cle]

    def put(self, cle, valeur):
        if cle in self.donnees:
            self.donnees.move_to_end(cle)
        self.donnees[cle] = valeur
        if len(self.donnees) > self.capacite:
            self.donnees.popitem(last=False)
`,
        checks: [{ p: 'c = CacheLRU(2)\nc.put(1, 1)\nc.put(2, 2)\nc.get(1)\nc.put(3, 3)', e: '[c.get(2), c.get(1), c.get(3)]', x: [-1, 1, 3] }, { p: 'c = CacheLRU(1)\nc.put("a", 1)\nc.put("a", 5)', e: 'c.get("a")', x: 5 }, { e: 'CacheLRU(3).get("x")', x: -1 }] },

      { title: 'Itérateur personnalisé', lvl: 2, kind: 'checks',
        desc: 'Classe `CompteARebours(n)` itérable : `list(CompteARebours(3))` → `[3, 2, 1]`. Implémentez `__iter__` et `__next__` (qui lève `StopIteration`).',
        starter: R`class CompteARebours:
    def __init__(self, n):
        self.n = n
`,
        sol: R`class CompteARebours:
    def __init__(self, n):
        self.n = n

    def __iter__(self):
        return self

    def __next__(self):
        if self.n <= 0:
            raise StopIteration
        self.n -= 1
        return self.n + 1
`,
        checks: [{ e: 'list(CompteARebours(3))', x: [3, 2, 1] }, { e: 'list(CompteARebours(0))', x: [] }, { e: 'sum(CompteARebours(4))', x: 10 }] },

      { title: 'functools.reduce', lvl: 1, fn: 'produitDesImpairs', sig: 'nums:int[] -> int',
        desc: 'Renvoyez le produit des nombres impairs (1 s\'il n\'y en a pas) en combinant `filter` et `functools.reduce`.',
        t: [[[[1, 2, 3, 4, 5]], 15], [[[2, 4]], 1], [[[]], 1], [[[-3, 3]], -9]],
        py: R`from functools import reduce
return reduce(lambda a, b: a * b, filter(lambda x: x % 2 != 0, nums), 1)` },
    ],
  });
})();
