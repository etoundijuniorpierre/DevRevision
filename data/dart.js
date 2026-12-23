(function () {
  const R = String.raw;
  // Les blocs R`` ne peuvent pas contenir « ${ » : on l'insère par concaténation.
  const DI = "'Total : ${a + b}'";

  RD.coreModule({
    id: 'dart-logic', track: 'mobile', tous: true, title: 'Dart — Logique & algorithmes', lang: 'dart',
    intro: 'Les problèmes de logique classiques, en Dart (le langage de Flutter). Nécessite le SDK Dart installé sur la machine (voir l\'aide).',
    cours: R`
## Variables et types
´´´dart
var nom = 'Ana';          // type inféré (String), modifiable
final age = 30;           // affecté une seule fois (à l'exécution)
const pi = 3.14159;       // constante de compilation
int n = 0; double x = 1.5; bool ok = true; String s = "texte";
´´´
Interpolation : ´'Bonjour $nom'´, ou avec une expression : ´` + DI + R`´.

## Null safety
Un type ne peut pas contenir ´null´ sauf s'il est suivi de ´?´ : ´String? nom´.
| Opérateur | Rôle |
|---|---|
| ´a ?? b´ | ´a´ s'il n'est pas null, sinon ´b´ |
| ´a?.length´ | accès seulement si ´a´ non null (sinon null) |
| ´a!´ | « je garantis que ce n'est pas null » (exception sinon) |
| ´late´ | variable initialisée plus tard |

## Fonctions
´´´dart
int carre(int x) => x * x;                         // fonction fléchée
String saluer(String nom, {String politesse = 'Bonjour'}) => '$politesse $nom';
void log(String m, [int niveau = 0]) {}            // paramètre positionnel optionnel
saluer('Ana', politesse: 'Salut');
´´´
Paramètre nommé obligatoire : ´{required String nom}´.

## Collections
´´´dart
final liste = [1, 2, 3];              // List<int>
final map = {'a': 1, 'b': 2};         // Map<String, int>
final ens = {1, 2, 3};                // Set<int>
liste.where((x) => x.isEven).map((x) => x * 10).toList();
liste.fold(0, (s, x) => s + x);
[...liste, 4];  [for (final x in liste) if (x > 1) x];   // spread, collection for/if
´´´

## Boucles et contrôle
´for (var i = 0; i < n; i++)´, ´for (final x in liste)´, ´while´, ´switch´ (expressions avec motifs en Dart 3).
Division entière : ´~/´, reste : ´%´. Conversion : ´int.parse('42')´, ´x.toString()´, ´d.toStringAsFixed(2)´.
`,
  });

  RD.module({
    id: 'dart-lang', track: 'mobile', title: 'Dart — Classes, null safety, async', lang: 'dart',
    intro: 'Le langage Dart en profondeur : classes et constructeurs, null safety, collections, mixins, extensions, Future/Stream, et les nouveautés de Dart 3 (records, motifs, classes scellées). Nécessite le SDK Dart (3.0 ou plus).',
    cours: R`
## Classes
´´´dart
class Point {
  final int x, y;
  const Point(this.x, this.y);                 // raccourci d'initialisation
  Point.origine() : x = 0, y = 0;              // constructeur nommé + liste d'initialisation
  factory Point.depuis(String s) { … }         // factory : peut renvoyer une instance existante ou une sous-classe
  int get somme => x + y;                      // getter
  @override
  String toString() => 'Point($x, $y)';
}
´´´
Membres privés : préfixe ´_´ (privé à la **bibliothèque**, c'est-à-dire au fichier).
Cascade : ´Pile()..empiler(1)..empiler(2)´ appelle plusieurs méthodes sur le même objet.

## Héritage, interfaces, mixins, extensions
- ´extends´ : héritage simple. ´abstract class´ : non instanciable, peut déclarer des méthodes sans corps.
- ´implements´ : toute classe est aussi une interface implicite.
- ´mixin M { … }´ + ´class C extends B with M, N´ : réutiliser du code sans héritage multiple.
- ´extension Outils on String { … }´ : ajouter des méthodes à un type existant.

## Asynchrone
´´´dart
Future<int> charger() async {
  await Future.delayed(Duration(milliseconds: 100));
  return 42;
}
final valeurs = await Future.wait([charger(), charger()]);   // en parallèle

Stream<int> compter(int n) async* {
  for (var i = 1; i <= n; i++) yield i;
}
await for (final v in compter(3)) print(v);
´´´
Erreurs : ´try { … } on FormatException catch (e) { … } catch (e) { … } finally { … }´. Lever : ´throw ArgumentError('…')´. Exception personnalisée : ´class MonErreur implements Exception´.

## Dart 3
´´´dart
(int, String) paire = (1, 'a');                   // record ; accès : paire.$1, paire.$2
final (n, s) = paire;                             // déstructuration
String type(Object o) => switch (o) {             // switch expression + motifs
  int x when x < 0 => 'négatif',
  int() => 'entier',
  String() => 'texte',
  _ => 'autre',
};
sealed class Forme {}                             // sous-classes connues : switch exhaustif
enum Feu { vert(30), rouge(25); const Feu(this.duree); final int duree; }   // enum amélioré
´´´
`,
    exercises: [
      { title: 'Classe et getters', lvl: 1, kind: 'checks',
        desc: 'Complétez `Rectangle` : getters `aire`, `perimetre`, `estCarre`, et `toString()` qui renvoie `Rectangle <l> x <h>`.',
        starter: R`class Rectangle {
  final int largeur;
  final int hauteur;
  Rectangle(this.largeur, this.hauteur);

  int get aire => throw UnimplementedError();
  int get perimetre => throw UnimplementedError();
  bool get estCarre => throw UnimplementedError();
}
`,
        sol: R`class Rectangle {
  final int largeur;
  final int hauteur;
  Rectangle(this.largeur, this.hauteur);

  int get aire => largeur * hauteur;
  int get perimetre => 2 * (largeur + hauteur);
  bool get estCarre => largeur == hauteur;

  @override
  String toString() => 'Rectangle $largeur x $hauteur';
}
`,
        checks: [{ e: 'Rectangle(3, 4).aire', x: 12 }, { e: 'Rectangle(3, 4).perimetre', x: 14 }, { e: '[Rectangle(3, 4).estCarre, Rectangle(2, 2).estCarre]', x: [false, true] }, { e: 'Rectangle(2, 5).toString()', x: 'Rectangle 2 x 5' }] },

      { title: 'Constructeurs nommés et factory', lvl: 2, kind: 'checks',
        desc: '`Temperature` stocke des degrés Celsius dans un champ privé. Constructeurs nommés `Temperature.celsius(c)` et `Temperature.fahrenheit(f)` (`c = (f - 32) × 5 / 9`), getters `enCelsius` et `enFahrenheit`. Constructeur `factory Temperature.depuisTexte(s)` : `"20C"`, `" 68f "`… lève une `FormatException` si l\'unité n\'est ni C ni F.',
        starter: R`class Temperature {
  final double _celsius;

  Temperature.celsius(double c) : _celsius = c;

  // Temperature.fahrenheit(...)
  // factory Temperature.depuisTexte(String s) { ... }

  double get enCelsius => _celsius;
  double get enFahrenheit => throw UnimplementedError();
}
`,
        sol: R`class Temperature {
  final double _celsius;

  Temperature.celsius(double c) : _celsius = c;

  Temperature.fahrenheit(double f) : _celsius = (f - 32) * 5 / 9;

  factory Temperature.depuisTexte(String s) {
    final t = s.trim().toUpperCase();
    if (t.length < 2) throw FormatException('Texte invalide : $s');
    final valeur = double.parse(t.substring(0, t.length - 1));
    if (t.endsWith('C')) return Temperature.celsius(valeur);
    if (t.endsWith('F')) return Temperature.fahrenheit(valeur);
    throw FormatException('Unité inconnue : $s');
  }

  double get enCelsius => _celsius;
  double get enFahrenheit => _celsius * 9 / 5 + 32;
}
`,
        checks: [{ e: 'Temperature.celsius(100).enFahrenheit', x: 212 }, { e: 'Temperature.fahrenheit(32).enCelsius', x: 0 }, { e: "Temperature.depuisTexte(' 68f ').enCelsius", x: 20 }, { e: "raises(() => Temperature.depuisTexte('20K'))", x: 'FormatException' }] },

      { title: 'Null safety', lvl: 1, kind: 'checks',
        desc: 'Écrivez `longueurOuZero(String? s)`, `salutation(String? nom)` (`"Bonjour, <nom> !"` avec le nom sans espaces autour, ou `invité` si null ou vide) et `premierPair(List<int> l)` qui renvoie le premier nombre pair ou `null`.',
        starter: R`int longueurOuZero(String? s) {
  throw UnimplementedError();
}

String salutation(String? nom) {
  throw UnimplementedError();
}

int? premierPair(List<int> l) {
  throw UnimplementedError();
}
`,
        sol: R`int longueurOuZero(String? s) => s?.length ?? 0;

String salutation(String? nom) {
  final n = nom?.trim() ?? '';
  return 'Bonjour, ' + (n.isEmpty ? 'invité' : n) + ' !';
}

int? premierPair(List<int> l) {
  for (final x in l) {
    if (x.isEven) return x;
  }
  return null;
}
`,
        checks: [{ e: "[longueurOuZero(null), longueurOuZero('abc')]", x: [0, 3] }, { e: 'salutation(null)', x: 'Bonjour, invité !' }, { e: "salutation(' Ana ')", x: 'Bonjour, Ana !' }, { e: "salutation('   ')", x: 'Bonjour, invité !' },
          { e: '[premierPair([1, 3]), premierPair([1, 4, 6])]', x: [null, 4] }] },

      { title: 'Paramètres nommés', lvl: 1, kind: 'checks',
        desc: '`formaterPrix(montant, {devise = "€", decimales = 2, symboleAvant = false})` : `formaterPrix(3.5)` → `"3.50 €"`, `formaterPrix(3.5, devise: "$", symboleAvant: true)` → `"$3.50"`.',
        starter: R`String formaterPrix(double montant, {String devise = '€', int decimales = 2, bool symboleAvant = false}) {
  throw UnimplementedError();
}
`,
        sol: R`String formaterPrix(double montant, {String devise = '€', int decimales = 2, bool symboleAvant = false}) {
  final v = montant.toStringAsFixed(decimales);
  return symboleAvant ? '$devise$v' : '$v $devise';
}
`,
        checks: [{ e: 'formaterPrix(3.5)', x: '3.50 €' }, { e: "formaterPrix(3.5, devise: '\\$', symboleAvant: true)", x: '$3.50' }, { e: 'formaterPrix(2, decimales: 0)', x: '2 €' }, { e: "formaterPrix(1.234, decimales: 1, devise: 'EUR')", x: '1.2 EUR' }] },

      { title: 'Collections', lvl: 2, kind: 'checks',
        desc: '`compterMots(texte)` : occurrences de chaque mot (en minuscules, séparés par des espaces). `sommeCarresPairs(l)` : somme des carrés des nombres pairs (`where`, `map`, `fold`). `nomsMajeurs(personnes)` : noms des personnes de 18 ans ou plus (collection `for` / `if`).',
        starter: R`Map<String, int> compterMots(String texte) {
  throw UnimplementedError();
}

int sommeCarresPairs(List<int> l) {
  throw UnimplementedError();
}

List<String> nomsMajeurs(List<Map<String, dynamic>> personnes) {
  throw UnimplementedError();
}
`,
        sol: R`Map<String, int> compterMots(String texte) {
  final res = <String, int>{};
  for (final m in texte.toLowerCase().split(RegExp(r'\s+'))) {
    if (m.isEmpty) continue;
    res[m] = (res[m] ?? 0) + 1;
  }
  return res;
}

int sommeCarresPairs(List<int> l) =>
    l.where((x) => x.isEven).map((x) => x * x).fold(0, (a, b) => a + b);

List<String> nomsMajeurs(List<Map<String, dynamic>> personnes) =>
    [for (final p in personnes) if ((p['age'] as int) >= 18) p['nom'] as String];
`,
        checks: [{ e: "compterMots('Le chat et le chien')", x: { le: 2, chat: 1, et: 1, chien: 1 } }, { e: "compterMots('  ')", x: {} }, { e: 'sommeCarresPairs([1, 2, 3, 4])', x: 20 },
          { e: "nomsMajeurs([{'nom': 'Ana', 'age': 20}, {'nom': 'Bob', 'age': 15}, {'nom': 'Cid', 'age': 18}])", x: ['Ana', 'Cid'] }] },

      { title: 'Classes abstraites et polymorphisme', lvl: 2, kind: 'checks',
        desc: 'Implémentez `Cercle(rayon)` et `Carre(cote)` qui héritent de `Forme` (getter `nom` : `"Cercle"` / `"Carré"`, méthode `aire()`), puis `aireTotale(formes)`. `decrire()` est déjà fournie par la classe abstraite.',
        starter: R`import 'dart:math';

abstract class Forme {
  String get nom;
  double aire();
  String decrire() => '$nom : ' + aire().toStringAsFixed(2);
}

// class Cercle ...
// class Carre ...

double aireTotale(List<Forme> formes) {
  throw UnimplementedError();
}
`,
        sol: R`import 'dart:math';

abstract class Forme {
  String get nom;
  double aire();
  String decrire() => '$nom : ' + aire().toStringAsFixed(2);
}

class Cercle extends Forme {
  final double rayon;
  Cercle(this.rayon);
  @override
  String get nom => 'Cercle';
  @override
  double aire() => pi * rayon * rayon;
}

class Carre extends Forme {
  final double cote;
  Carre(this.cote);
  @override
  String get nom => 'Carré';
  @override
  double aire() => cote * cote;
}

double aireTotale(List<Forme> formes) => formes.fold(0.0, (s, f) => s + f.aire());
`,
        checks: [{ e: 'Carre(3).decrire()', x: 'Carré : 9.00' }, { e: 'Cercle(1).aire()', x: 3.141592653589793 }, { e: 'aireTotale([Carre(2), Carre(3)])', x: 13 }, { e: 'Cercle(2).decrire()', x: 'Cercle : 12.57' }] },

      { title: 'Mixins', lvl: 2, kind: 'checks',
        desc: 'Créez les mixins `Nageur` (méthode `nager()` → `"<nom> nage"`) et `Volant` (`voler()` → `"<nom> vole"`), les classes `Canard` (nage et vole, crie `"Coin !"`) et `Poisson` (nage, crie `"..."`), puis `nageurs(animaux)` qui renvoie les phrases `nager()` des seuls animaux nageurs.',
        hint: 'Un mixin peut déclarer `String get nom;` : la classe qui l\'utilise doit le fournir. `whereType<Nageur>()` filtre par type.',
        starter: R`abstract class Animal {
  final String nom;
  Animal(this.nom);
  String crier();
}

class Chien extends Animal {
  Chien(super.nom);
  @override
  String crier() => 'Wouf';
}

// mixin Nageur ...
// mixin Volant ...
// class Canard ...
// class Poisson ...

List<String> nageurs(List<Animal> animaux) {
  throw UnimplementedError();
}
`,
        sol: R`abstract class Animal {
  final String nom;
  Animal(this.nom);
  String crier();
}

class Chien extends Animal {
  Chien(super.nom);
  @override
  String crier() => 'Wouf';
}

mixin Nageur {
  String get nom;
  String nager() => '$nom nage';
}

mixin Volant {
  String get nom;
  String voler() => '$nom vole';
}

class Canard extends Animal with Nageur, Volant {
  Canard(super.nom);
  @override
  String crier() => 'Coin !';
}

class Poisson extends Animal with Nageur {
  Poisson(super.nom);
  @override
  String crier() => '...';
}

List<String> nageurs(List<Animal> animaux) =>
    animaux.whereType<Nageur>().map((a) => a.nager()).toList();
`,
        checks: [{ e: "Canard('Donald').voler()", x: 'Donald vole' }, { e: "[Canard('D').crier(), Poisson('Nemo').nager()]", x: ['Coin !', 'Nemo nage'] },
          { e: "nageurs([Canard('D'), Chien('Rex'), Poisson('Nemo')])", x: ['D nage', 'Nemo nage'] }, { e: "[Canard('D') is Volant, Poisson('N') is Volant]", x: [true, false] }] },

      { title: 'Méthodes d\'extension', lvl: 2, kind: 'checks',
        desc: 'Extension `ChaineOutils on String` : `capitaliser()`, getter `estPalindrome` (lettres et chiffres seulement, casse ignorée), `compter(c)`. Extension `ListeEntiers on List<int>` : getters `somme` et `moyenne` (0.0 si vide).',
        starter: R`extension ChaineOutils on String {
}

extension ListeEntiers on List<int> {
}
`,
        sol: R`extension ChaineOutils on String {
  String capitaliser() => isEmpty ? this : this[0].toUpperCase() + substring(1).toLowerCase();

  bool get estPalindrome {
    final s = toLowerCase().replaceAll(RegExp(r'[^a-z0-9]'), '');
    return s == s.split('').reversed.join();
  }

  int compter(String c) => split('').where((x) => x == c).length;
}

extension ListeEntiers on List<int> {
  int get somme => fold(0, (a, b) => a + b);
  double get moyenne => isEmpty ? 0.0 : somme / length;
}
`,
        checks: [{ e: "'bONJOUR'.capitaliser()", x: 'Bonjour' }, { e: "['Esope reste ici et se repose'.estPalindrome, 'Dart'.estPalindrome]", x: [true, false] }, { e: "'banane'.compter('a')", x: 2 },
          { e: '[[1, 2, 3, 4].somme, [1, 2, 3, 4].moyenne, <int>[].moyenne]', x: [10, 2.5, 0] }] },

      { title: 'Future et async/await', lvl: 2, kind: 'checks',
        desc: '`doubleApres(x)` attend `ms` millisecondes (10 par défaut) puis renvoie `x * 2`. `doublerTous(l)` lance tous les calculs **en parallèle** (`Future.wait`). `chargerOuDefaut(charger, defaut)` renvoie le résultat de `charger()` ou `defaut` si elle échoue.',
        starter: R`Future<int> doubleApres(int x, {int ms = 10}) async {
  throw UnimplementedError();
}

Future<List<int>> doublerTous(List<int> l) async {
  throw UnimplementedError();
}

Future<String> chargerOuDefaut(Future<String> Function() charger, String defaut) async {
  throw UnimplementedError();
}
`,
        sol: R`Future<int> doubleApres(int x, {int ms = 10}) async {
  await Future.delayed(Duration(milliseconds: ms));
  return x * 2;
}

Future<List<int>> doublerTous(List<int> l) => Future.wait(l.map((x) => doubleApres(x)));

Future<String> chargerOuDefaut(Future<String> Function() charger, String defaut) async {
  try {
    return await charger();
  } catch (_) {
    return defaut;
  }
}
`,
        checks: [{ e: 'doubleApres(21)', x: 42 }, { e: 'doublerTous([1, 2, 3])', x: [2, 4, 6] },
          { p: 'final sw = Stopwatch()..start();', e: 'doublerTous([1, 2, 3, 4, 5, 6]).then((_) => sw.elapsedMilliseconds < 50)', x: true, label: 'exécution en parallèle' },
          { e: "chargerOuDefaut(() async => throw Exception('réseau'), 'hors ligne')", x: 'hors ligne' }, { e: "chargerOuDefaut(() async => 'ok', 'x')", x: 'ok' }] },

      { title: 'Exceptions personnalisées', lvl: 2, kind: 'checks',
        desc: '`Compte` : `deposer(m)` et `retirer(m)` lèvent `ArgumentError` si `m <= 0` ; `retirer` lève `SoldeInsuffisant(manque)` (exception personnalisée avec le champ `manque`) si le solde ne suffit pas.',
        starter: R`class SoldeInsuffisant implements Exception {
}

class Compte {
  double _solde = 0;
  double get solde => _solde;

  void deposer(double m) {}
  void retirer(double m) {}
}
`,
        sol: R`class SoldeInsuffisant implements Exception {
  final double manque;
  SoldeInsuffisant(this.manque);
  @override
  String toString() => 'Solde insuffisant (manque ' + manque.toStringAsFixed(2) + ')';
}

class Compte {
  double _solde = 0;
  double get solde => _solde;

  void deposer(double m) {
    if (m <= 0) throw ArgumentError('Montant invalide');
    _solde += m;
  }

  void retirer(double m) {
    if (m <= 0) throw ArgumentError('Montant invalide');
    if (m > _solde) throw SoldeInsuffisant(m - _solde);
    _solde -= m;
  }
}
`,
        checks: [{ p: 'final c = Compte();\nc.deposer(100);\nc.retirer(30);', e: 'c.solde', x: 70 }, { e: 'raises(() => Compte().deposer(-5))', x: 'ArgumentError' },
          { p: 'final c = Compte()..deposer(10);', e: 'raises(() => c.retirer(500))', x: 'SoldeInsuffisant' },
          { p: 'final c = Compte()..deposer(50);', e: "(() { try { c.retirer(80); return -1.0; } on SoldeInsuffisant catch (e) { return e.manque; } })()", x: 30 }] },

      { title: 'Streams', lvl: 2, kind: 'checks',
        desc: '`compteARebours(n)` : générateur asynchrone (`async*`) qui émet n, n-1, …, 0. `carresPairs(source)` : garde les pairs et émet leur carré. `sommeFlux(s)` : somme de toutes les valeurs du flux.',
        starter: R`Stream<int> compteARebours(int n) async* {
}

Stream<int> carresPairs(Stream<int> source) {
  throw UnimplementedError();
}

Future<int> sommeFlux(Stream<int> s) {
  throw UnimplementedError();
}
`,
        sol: R`Stream<int> compteARebours(int n) async* {
  for (var i = n; i >= 0; i--) {
    yield i;
  }
}

Stream<int> carresPairs(Stream<int> source) => source.where((x) => x.isEven).map((x) => x * x);

Future<int> sommeFlux(Stream<int> s) => s.fold(0, (a, b) => a + b);
`,
        checks: [{ e: 'compteARebours(3).toList()', x: [3, 2, 1, 0] }, { e: 'carresPairs(Stream.fromIterable([1, 2, 3, 4])).toList()', x: [4, 16] }, { e: 'sommeFlux(compteARebours(4))', x: 10 }] },

      { title: 'Classe générique', lvl: 2, kind: 'checks',
        desc: '`Pile<T>` : `empiler(e)`, `depiler()` (lève `StateError` si vide), getters `sommet` (`T?`), `estVide`, `taille`.',
        starter: R`class Pile<T> {
  final List<T> _elements = [];
}
`,
        sol: R`class Pile<T> {
  final List<T> _elements = [];

  void empiler(T e) => _elements.add(e);

  T depiler() {
    if (_elements.isEmpty) throw StateError('Pile vide');
    return _elements.removeLast();
  }

  T? get sommet => _elements.isEmpty ? null : _elements.last;
  bool get estVide => _elements.isEmpty;
  int get taille => _elements.length;
}
`,
        checks: [{ p: 'final p = Pile<int>()..empiler(1)..empiler(2)..empiler(3);', e: '[p.depiler(), p.sommet, p.taille]', x: [3, 2, 2] }, { e: 'raises(() => Pile<String>().depiler())', x: 'StateError' },
          { e: '[Pile<String>().sommet, Pile<String>().estVide]', x: [null, true] }] },

      { title: 'Enum amélioré', lvl: 2, kind: 'checks',
        desc: 'Enum `Feu` avec les valeurs `vert(30)`, `orange(5)`, `rouge(25)` (champ `duree`), un getter `suivant` (vert → orange → rouge → vert) écrit avec une **switch expression**, et une fonction `dureeCycle()` qui additionne les durées.',
        starter: R`enum Feu {
  vert, orange, rouge;
}

int dureeCycle() {
  throw UnimplementedError();
}
`,
        sol: R`enum Feu {
  vert(30),
  orange(5),
  rouge(25);

  const Feu(this.duree);
  final int duree;

  Feu get suivant => switch (this) {
        Feu.vert => Feu.orange,
        Feu.orange => Feu.rouge,
        Feu.rouge => Feu.vert,
      };
}

int dureeCycle() => Feu.values.fold(0, (s, f) => s + f.duree);
`,
        checks: [{ e: '[Feu.vert.suivant.name, Feu.rouge.suivant.name]', x: ['orange', 'vert'] }, { e: 'Feu.orange.duree', x: 5 }, { e: 'dureeCycle()', x: 60 }] },

      { title: 'Records et motifs (Dart 3)', lvl: 3, kind: 'checks',
        desc: '`minMax(l)` renvoie le record `(min, max)` (`ArgumentError` si vide). `categorieAge(age)` avec une switch expression et des motifs relationnels : `< 0` → `ArgumentError`, `< 13` enfant, `< 18` adolescent, `< 65` adulte, sinon senior. `decrirePoint((x, y))` : `origine`, `axe des y` (x = 0), `axe des x` (y = 0), `diagonale` (x == y), sinon `quelconque`.',
        starter: R`(int, int) minMax(List<int> l) {
  throw UnimplementedError();
}

String categorieAge(int age) {
  throw UnimplementedError();
}

String decrirePoint((int, int) p) {
  throw UnimplementedError();
}
`,
        sol: R`(int, int) minMax(List<int> l) {
  if (l.isEmpty) throw ArgumentError('liste vide');
  var mn = l.first;
  var mx = l.first;
  for (final x in l) {
    if (x < mn) mn = x;
    if (x > mx) mx = x;
  }
  return (mn, mx);
}

String categorieAge(int age) => switch (age) {
      < 0 => throw ArgumentError('âge négatif'),
      < 13 => 'enfant',
      < 18 => 'adolescent',
      < 65 => 'adulte',
      _ => 'senior',
    };

String decrirePoint((int, int) p) => switch (p) {
      (0, 0) => 'origine',
      (0, _) => 'axe des y',
      (_, 0) => 'axe des x',
      (var x, var y) when x == y => 'diagonale',
      _ => 'quelconque',
    };
`,
        checks: [{ p: 'final r = minMax([3, 1, 4, 1, 5]);', e: '[r.$1, r.$2]', x: [1, 5] }, { e: '[categorieAge(12), categorieAge(15), categorieAge(40), categorieAge(70)]', x: ['enfant', 'adolescent', 'adulte', 'senior'] },
          { e: 'raises(() => categorieAge(-1))', x: 'ArgumentError' }, { e: '[decrirePoint((0, 0)), decrirePoint((0, 5)), decrirePoint((2, 0)), decrirePoint((3, 3)), decrirePoint((1, 2))]', x: ['origine', 'axe des y', 'axe des x', 'diagonale', 'quelconque'] }] },

      { title: 'Objet immuable et copyWith', lvl: 2, kind: 'checks',
        desc: '`Utilisateur` immuable (`final`, constructeur `const` à paramètres nommés requis `nom` et `age`), méthode `copyWith({nom, age})` et égalité **par valeur** (`operator ==` et `hashCode`).',
        hint: '`Object.hash(nom, age)` calcule un hashCode combiné.',
        starter: R`class Utilisateur {
  final String nom;
  final int age;
  const Utilisateur({required this.nom, required this.age});
}
`,
        sol: R`class Utilisateur {
  final String nom;
  final int age;
  const Utilisateur({required this.nom, required this.age});

  Utilisateur copyWith({String? nom, int? age}) =>
      Utilisateur(nom: nom ?? this.nom, age: age ?? this.age);

  @override
  bool operator ==(Object other) => other is Utilisateur && other.nom == nom && other.age == age;

  @override
  int get hashCode => Object.hash(nom, age);
}
`,
        checks: [{ p: "const a = Utilisateur(nom: 'Ana', age: 30);\nfinal b = a.copyWith(age: 31);", e: '[a.age, b.age, b.nom]', x: [30, 31, 'Ana'] },
          { e: "Utilisateur(nom: 'A', age: 1) == Utilisateur(nom: 'A', age: 1)", x: true }, { e: "{Utilisateur(nom: 'A', age: 1), Utilisateur(nom: 'A', age: 1)}.length", x: 1 }] },

      { title: 'Classe scellée (sealed)', lvl: 3, kind: 'checks',
        desc: 'Classe scellée `Resultat<T>` avec deux sous-classes `Succes<T>(valeur)` et `Echec<T>(message)`. `diviser(a, b)` renvoie `Echec("division par zéro")` ou `Succes(a ~/ b)`. `afficher(r)` utilise une switch expression **exhaustive** : `"OK : <v>"` ou `"Erreur : <m>"`.',
        starter: R`sealed class Resultat<T> {}

Resultat<int> diviser(int a, int b) {
  throw UnimplementedError();
}

String afficher(Resultat<int> r) {
  throw UnimplementedError();
}
`,
        sol: R`sealed class Resultat<T> {}

class Succes<T> extends Resultat<T> {
  final T valeur;
  Succes(this.valeur);
}

class Echec<T> extends Resultat<T> {
  final String message;
  Echec(this.message);
}

Resultat<int> diviser(int a, int b) => b == 0 ? Echec<int>('division par zéro') : Succes<int>(a ~/ b);

String afficher(Resultat<int> r) => switch (r) {
      Succes(valeur: final v) => 'OK : $v',
      Echec(message: final m) => 'Erreur : $m',
    };
`,
        checks: [{ e: 'afficher(diviser(7, 2))', x: 'OK : 3' }, { e: 'afficher(diviser(1, 0))', x: 'Erreur : division par zéro' }, { e: 'diviser(9, 3) is Succes<int>', x: true }] },
    ],
  });
})();
