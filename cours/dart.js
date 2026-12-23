/* Leçons Dart : logique (dart-logic) et langage (dart-lang). ${D} insère un « $ » dans les R`...`. */
(function () {
  const R = String.raw;
  const D = '$';

  RD.lessons('dart-logic', [
    { t: 'Dart : les bases pour l\'algorithmique', md: R`
### Un langage pensé pour les interfaces
**Dart** est le langage de **Flutter**. Il ressemble à Java et à JavaScript : typage statique (avec inférence), classes, accolades, ´async/await´. Il compile en code natif (mobile, bureau), en JavaScript ou en WebAssembly (web). La compilation à la volée en développement permet le **hot reload** de Flutter.

### Variables
´´´dart
var nom = 'Ana';            // type déduit : String
int age = 30;
double prix = 19.9;
final dateCreation = DateTime.now();   // affectée une seule fois (à l'exécution)
const tva = 0.2;                        // constante connue à la compilation
String? surnom;                         // ? : peut être null (null safety)
´´´
´final´ et ´const´ sont à privilégier : une valeur qui ne change pas élimine toute une catégorie de bugs. ´const´ permet aussi à Flutter de réutiliser des widgets sans les reconstruire.

### Nombres et texte
´´´dart
7 / 2        // 3.5   (toujours un double)
7 ~/ 2       // 3     division entière
7 % 2        // 1
-7 ~/ 2      // -3    (troncature vers zéro)
int.parse('42'); double.parse('3.14'); 42.toString(); 3.14159.toStringAsFixed(2);
'Bonjour $nom, vous avez ${D}{age + 1} ans';   // interpolation
'abc'.length; 'abc'[0]; 'abc'.toUpperCase(); 'a,b'.split(','); 'abc'.split('').reversed.join();
´´´
>! Les ´int´ Dart sont sur 64 bits en natif, mais deviennent des nombres JavaScript (précision limitée à 2⁵³) quand l'application est compilée pour le web.

### Conditions et boucles
´´´dart
if (age >= 18) { ... } else if (age > 12) { ... } else { ... }
final type = age >= 18 ? 'adulte' : 'mineur';
for (var i = 0; i < 5; i++) { }
for (final x in liste) { }
while (n > 0) { n ~/= 10; }
´´´

### Fonctions
´´´dart
int carre(int x) => x * x;                         // fonction fléchée (une expression)
int somme(List<int> l) {
  var total = 0;
  for (final x in l) total += x;
  return total;
}
String saluer(String nom, {String politesse = 'Bonjour'}) => '$politesse $nom';   // paramètre nommé
saluer('Ana', politesse: 'Salut');
double aire(double l, [double? h]) => l * (h ?? l);   // paramètre positionnel optionnel
´´´
Les paramètres **nommés** (entre accolades) sont omniprésents dans Flutter : ´Text('Bonjour', style: ..., maxLines: 2)´. On les rend obligatoires avec ´required´.

>+ ´var´ / ´final´ / ´const´, types avec ´?´ pour autoriser null. ´~/´ pour la division entière. Interpolation ´$nom´ et ´${D}{expr}´. Fonctions fléchées ´=>´, paramètres nommés ´{}´ (avec ´required´) et optionnels ´[]´.
` },

    { t: 'Collections et motifs en Dart', md: R`
### List, Set, Map
´´´dart
final nums = [5, 1, 8, 3];               // List<int>
nums.add(4); nums.length; nums.first; nums.last; nums.contains(8); nums.indexOf(1);
nums.sort();                              // en place ; sort((a, b) => b.compareTo(a)) pour décroissant
final vus = <int>{};                      // Set vide (attention : {} seul est une Map)
vus.add(3); vus.contains(3);
final stock = {'souris': 40, 'clavier': 15};   // Map<String, int>
stock['ecran'] = 5;
stock['inconnu'];                         // null (pas d'erreur)
stock.containsKey('souris');
stock.update('souris', (v) => v - 1, ifAbsent: () => 0);
for (final e in stock.entries) { print('${D}{e.key} : ${D}{e.value}'); }
´´´

### Les méthodes fonctionnelles
´´´dart
nums.where((x) => x > 2).toList();        // filtrer
nums.map((x) => x * 2).toList();          // transformer
nums.fold(0, (acc, x) => acc + x);        // réduire avec valeur initiale
nums.reduce((a, b) => a > b ? a : b);     // maximum (liste non vide)
nums.any((x) => x < 0); nums.every((x) => x > 0);
nums.firstWhere((x) => x > 4, orElse: () => -1);
nums.take(2); nums.skip(1); nums.reversed.toList(); nums.expand((x) => [x, x]);
List.generate(5, (i) => i * i);           // [0, 1, 4, 9, 16]
List.filled(3, 0);
´´´
>! ´map´, ´where´, ´take´… renvoient un ´Iterable´ **paresseux** : ajoutez ´.toList()´ pour obtenir une liste (et pour éviter de recalculer à chaque parcours).

>! ´List.filled(3, [])´ remplit avec **la même** liste trois fois. Pour une matrice : ´List.generate(3, (_) => List.filled(4, 0))´.

### Opérateurs de collection
´´´dart
final tous = [...a, ...b];                       // spread
final menu = ['Accueil', if (connecte) 'Profil', for (final c in categories) c.nom];
´´´
Très utilisés dans Flutter pour construire des listes de widgets conditionnelles.

### Les motifs, version Dart
´´´dart
List<int> deuxSommes(List<int> nums, int cible) {
  final vus = <int, int>{};
  for (var i = 0; i < nums.length; i++) {
    final j = vus[cible - nums[i]];
    if (j != null) return [j, i];
    vus[nums[i]] = i;
  }
  return [];
}
Map<String, int> frequences(List<String> mots) {
  final f = <String, int>{};
  for (final m in mots) f[m] = (f[m] ?? 0) + 1;
  return f;
}
´´´

>+ ´List´, ´Set´ (´<T>{}´), ´Map´ ; lecture d'une clé absente = ´null´. ´where/map/fold´ + ´.toList()´. ´List.generate´ pour les matrices. Spread ´...´, ´if´ et ´for´ dans les collections.
` },
  ]);

  RD.lessons('dart-lang', [
    { t: 'La null safety', md: R`
### Le problème du milliard de dollars
Dans beaucoup de langages, n'importe quelle variable peut valoir ´null´ et faire planter le programme au moment où on l'utilise. Dart a une **null safety** « solide » : un type **n'accepte pas** ´null´ sauf s'il est marqué ´?´, et le compilateur vérifie chaque utilisation.
´´´dart
String nom = 'Ana';
nom = null;              // ❌ erreur de compilation
String? surnom;          // peut être null (valeur par défaut : null)
surnom.length;           // ❌ erreur : surnom est peut-être null
´´´

### Les opérateurs
´´´dart
surnom?.length           // null si surnom est null (accès conditionnel)
surnom ?? 'aucun'        // valeur de remplacement
surnom ??= 'Nana';       // affecte seulement si null
surnom!.length           // « je garantis que ce n'est pas null » : plante sinon
´´´
>! ´!´ supprime la protection : si vous vous trompez, c'est un plantage à l'exécution. Préférez une vérification.

### La promotion de type
Après une vérification, le compilateur sait que la variable n'est plus null :
´´´dart
void afficher(String? s) {
  if (s == null) return;
  print(s.length);       // ✅ s est promu en String
}
´´´
La promotion fonctionne sur les variables locales, pas sur les attributs d'objet (qui pourraient changer entre-temps) : copiez l'attribut dans une variable locale (´final v = this.valeur;´).

### late : initialisée plus tard
´´´dart
late final String jeton;     // promis : sera affectée avant la première lecture
void init() { jeton = lireJeton(); }
´´´
Pratique dans ´initState´ de Flutter. Lire une variable ´late´ non initialisée lève une erreur.

>+ Pas de ´?´ = jamais null, garanti par le compilateur. ´?.´, ´??´, ´??=´ pour gérer l'absence. Vérifier puis profiter de la promotion. ´!´ et ´late´ avec prudence.
` },

    { t: 'Classes, constructeurs et immuabilité', md: R`
### Une classe Dart
´´´dart
class Produit {
  final int id;
  final String nom;
  final double prix;
  final int stock;

  const Produit({required this.id, required this.nom, required this.prix, this.stock = 0});

  bool get enStock => stock > 0;                       // getter calculé
  double prixTtc([double tva = 0.2]) => prix * (1 + tva);

  Produit copyWith({String? nom, double? prix, int? stock}) => Produit(
        id: id, nom: nom ?? this.nom, prix: prix ?? this.prix, stock: stock ?? this.stock);

  @override
  String toString() => 'Produit($id, $nom, $prix €)';
}
final p = Produit(id: 1, nom: 'Souris', prix: 19.9);
final promo = p.copyWith(prix: 14.9);     // nouvel objet, l'original ne change pas
´´´
- ´this.id´ dans les paramètres affecte directement l'attribut.
- Tout est public par défaut ; un nom qui commence par ´_´ est **privé au fichier** (à la bibliothèque).
- ´copyWith´ est le motif standard pour « modifier » un objet immuable : on en crée une copie modifiée. C'est essentiel pour la gestion d'état Flutter.

### Constructeurs nommés et factory
´´´dart
class Utilisateur {
  final String nom;
  final String email;
  Utilisateur(this.nom, this.email);
  Utilisateur.invite() : nom = 'Invité', email = '';               // constructeur nommé
  factory Utilisateur.fromJson(Map<String, dynamic> j) =>           // factory : peut renvoyer
      Utilisateur(j['nom'] as String, j['email'] as String);       // une instance existante ou calculée
  Map<String, dynamic> toJson() => {'nom': nom, 'email': email};
}
´´´
´fromJson´ / ´toJson´ sont la façon habituelle de convertir les objets échangés avec une API (souvent générés par ´json_serializable´ ou ´freezed´).

### Égalité
Par défaut, ´==´ compare les **identités**. Pour comparer par valeur, redéfinissez ´==´ **et** ´hashCode´ (ou utilisez les paquets ´equatable´ / ´freezed´) :
´´´dart
@override
bool operator ==(Object o) => o is Produit && o.id == id && o.prix == prix;
@override
int get hashCode => Object.hash(id, prix);
´´´

### Héritage, interfaces, mixins
´´´dart
abstract class Forme { double get aire; }
class Carre extends Forme {
  final double c;
  Carre(this.c);
  @override double get aire => c * c;
}
class Journal implements Comparable<Journal> { ... }   // toute classe peut servir d'interface
mixin Horodatage { DateTime cree = DateTime.now(); }
class Commande with Horodatage { }                       // un mixin ajoute des membres à une classe
´´´

### Records et pattern matching (Dart 3)
´´´dart
(double, double) minMax(List<double> l) => (l.reduce(min), l.reduce(max));
final (mini, maxi) = minMax([3, 1, 4]);

sealed class Etat {}
class Chargement extends Etat {}
class Succes extends Etat { final List<Produit> produits; Succes(this.produits); }
class Erreur extends Etat { final String message; Erreur(this.message); }

String libelle(Etat e) => switch (e) {
  Chargement() => 'Chargement…',
  Succes(produits: final p) => '${D}{p.length} produits',
  Erreur(message: final m) => 'Erreur : $m',
};   // le compilateur vérifie que tous les cas sont traités
´´´

>+ Attributs ´final´, constructeur avec paramètres nommés ´required this.x´, ´copyWith´ pour l'immuabilité. ´_´ = privé. ´factory fromJson´ / ´toJson´. Redéfinir ´==´ et ´hashCode´ ensemble. Classes ´sealed´ + ´switch´ pour des états exhaustifs.
` },

    { t: 'L\'asynchrone : Future, async/await, Stream', md: R`
### Future : un résultat à venir
Comme JavaScript, Dart exécute votre code sur un seul fil avec une **boucle d'événements**. Une opération longue (réseau, fichier, base locale) renvoie un ´Future´.
´´´dart
import 'dart:convert';
import 'package:http/http.dart' as http;

Future<List<Produit>> chargerProduits() async {
  final rep = await http.get(Uri.parse('https://api.boutique.fr/produits'));
  if (rep.statusCode != 200) {
    throw Exception('Erreur HTTP ${D}{rep.statusCode}');
  }
  final data = jsonDecode(rep.body) as List;
  return data.map((j) => Produit.fromJson(j as Map<String, dynamic>)).toList();
}

Future<void> main() async {
  try {
    final produits = await chargerProduits();
    print(produits.length);
  } catch (e) {
    print('Impossible de charger : $e');
  }
}
´´´
´´´dart
final resultats = await Future.wait([chargerProduits(), chargerCategories()]);   // en parallèle
await Future.delayed(const Duration(seconds: 1));                                  // attendre
final r = await appel().timeout(const Duration(seconds: 5));                       // délai maximal
´´´

>! Une fonction ´async´ qui n'est pas attendue (´await´ oublié) s'exécute « dans le vide » : ses erreurs ne sont pas attrapées par votre ´try/catch´. Le linter ´unawaited_futures´ le signale.

### Stream : une suite de valeurs
Un ´Stream´ émet plusieurs valeurs dans le temps : position GPS, messages d'un chat, changements d'une base Firestore.
´´´dart
Stream<int> compteARebours(int n) async* {
  for (var i = n; i >= 0; i--) {
    await Future.delayed(const Duration(seconds: 1));
    yield i;
  }
}
await for (final v in compteARebours(3)) { print(v); }
final abonnement = flux.listen((v) => print(v), onError: (e) => print(e));
await abonnement.cancel();      // toujours se désabonner quand on n'écoute plus
´´´
´map´, ´where´, ´distinct´, ´asyncMap´ fonctionnent sur les streams ; ´StreamController´ permet d'en créer un et d'y pousser des valeurs.

### Isolates : le vrai parallélisme
Un calcul lourd (analyse d'un gros JSON, traitement d'image) bloque l'interface. ´Isolate.run(() => calcul())´ (ou ´compute´ dans Flutter) l'exécute sur un autre cœur ; les isolates ne partagent pas la mémoire, ils échangent des messages.

>+ ´Future´ + ´async/await´ + ´try/catch´ pour une valeur à venir ; ´Future.wait´ pour paralléliser ; ´timeout´. ´Stream´ + ´await for´ / ´listen´ pour une suite de valeurs, toujours ´cancel´. ´Isolate.run´ pour les calculs lourds.
` },
  ]);
})();
