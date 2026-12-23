/* Flutter : logique d'application exécutée en Dart, écrans à écrire, erreurs réelles. */
(function () {
  const R = String.raw;
  const { q, t, ck, file } = RD.dsl;
  const LOG = { group: 'Logique d\'une application (Dart)' }, ECR = { group: 'Écrire un écran' }, ERR = { group: 'Messages d\'erreur' }, MET = { group: 'Architecture et publication' };
  const d = (id, lvl, title, desc, starter, sol, checks, explain) => ck(id, lvl, title, 'dart', desc, starter.replace(/^\n/, '') + '\n', sol.replace(/^\n/, '') + '\n', checks, explain, LOG);
  const w = (id, lvl, title, desc, sol, checks, explain) => file(id, lvl, title, desc, 'lib/' + id.replace(/-/g, '_') + '.dart', 'text', sol, checks, explain, ECR);

  RD.extend('flutter', [
    // ===== Dart
    d('from-json', 1, 'Lire un JSON', 'Complétez `Produit.fromJson`. Le prix peut arriver en entier **ou** en décimal ; `description` peut manquer (chaîne vide).', R`
class Produit {
  final int id;
  final double prix;
  final String description;
  Produit(this.id, this.prix, this.description);

  factory Produit.fromJson(Map<String, dynamic> j) => throw UnimplementedError();
}`, R`
class Produit {
  final int id;
  final double prix;
  final String description;
  Produit(this.id, this.prix, this.description);

  factory Produit.fromJson(Map<String, dynamic> j) =>
      Produit(j['id'] as int, (j['prix'] as num).toDouble(), j['description'] as String? ?? '');
}`, [["Produit.fromJson({'id': 1, 'prix': 5}).prix", 5], ["Produit.fromJson({'id': 1, 'prix': 5.5, 'description': 'x'}).description", 'x'], ["Produit.fromJson({'id': 1, 'prix': 5}).description", '']], '`j[\'prix\'] as double` plante si le serveur envoie `5` : l\'erreur la plus fréquente des débutants. Passez par `num`.'),
    d('to-json', 1, 'Écrire un JSON', 'Complétez `toJson()` : `nom` toujours, `tel` **seulement** s\'il n\'est pas null.', R`
class Contact {
  final String nom;
  final String? tel;
  Contact(this.nom, {this.tel});

  Map<String, dynamic> toJson() => throw UnimplementedError();
}`, R`
class Contact {
  final String nom;
  final String? tel;
  Contact(this.nom, {this.tel});

  Map<String, dynamic> toJson() => {'nom': nom, if (tel != null) 'tel': tel};
}`, [["Contact('Awa').toJson()", { nom: 'Awa' }], ["Contact('Awa', tel: '699').toJson()", { nom: 'Awa', tel: '699' }]], 'Le `if` dans une collection est propre à Dart, très utilisé aussi dans les listes de widgets.'),
    d('liste-json', 2, 'Une liste d\'objets', '`lireVilles(json)` reçoit la réponse décodée `{\'data\': [{\'nom\': …}, …]}` et renvoie les noms triés. Clé absente ou null : liste vide.', R`
List<String> lireVilles(Map<String, dynamic> json) {
  throw UnimplementedError();
}`, R`
List<String> lireVilles(Map<String, dynamic> json) {
  final data = json['data'] as List<dynamic>? ?? [];
  return data.map((e) => e['nom'] as String).toList()..sort();
}`, [["lireVilles({'data': [{'nom': 'Lyon'}, {'nom': 'Douala'}]})", ['Douala', 'Lyon']], ['lireVilles({})', []]], '`..sort()` trie la liste et renvoie la liste elle-même, là où `.sort()` renvoie `void`.'),
    d('etat-ecran', 2, 'Les états d\'un écran', 'Avec les classes scellées fournies, écrivez `texte(etat)` : `Chargement…`, `N résultats` ou `Erreur : message`, par un `switch` sur le type.', R`
sealed class Etat {}
class Charge extends Etat {}
class Succes extends Etat { final List<String> donnees; Succes(this.donnees); }
class Echec extends Etat { final String message; Echec(this.message); }

String texte(Etat e) {
  throw UnimplementedError();
}`, R`
sealed class Etat {}
class Charge extends Etat {}
class Succes extends Etat { final List<String> donnees; Succes(this.donnees); }
class Echec extends Etat { final String message; Echec(this.message); }

String texte(Etat e) => switch (e) {
      Charge() => 'Chargement…',
      Succes(:final donnees) => '${'$'}{donnees.length} résultats',
      Echec(:final message) => 'Erreur : ${'$'}message',
    };`, [["texte(Succes(['a', 'b']))", '2 résultats'], ['texte(Charge())', 'Chargement…'], ["texte(Echec('réseau'))", 'Erreur : réseau']], 'Avec `sealed`, le compilateur signale un état oublié. Le même `switch` renvoie directement un widget dans `build`.'),
    d('notifier', 2, 'Un ChangeNotifier maison', 'Complétez `Panier` : `ajouter` et `vider` modifient la liste puis préviennent les écouteurs. `vider` ne prévient **pas** si le panier est déjà vide.', R`
class Notifieur {
  final List<void Function()> _ecouteurs = [];
  void addListener(void Function() f) => _ecouteurs.add(f);
  void notifyListeners() { for (final f in _ecouteurs) f(); }
}

class Panier extends Notifieur {
  final List<String> _articles = [];
  int get nombre => _articles.length;
  void ajouter(String a) {}
  void vider() {}
}`, R`
class Notifieur {
  final List<void Function()> _ecouteurs = [];
  void addListener(void Function() f) => _ecouteurs.add(f);
  void notifyListeners() { for (final f in _ecouteurs) f(); }
}

class Panier extends Notifieur {
  final List<String> _articles = [];
  int get nombre => _articles.length;
  void ajouter(String a) {
    _articles.add(a);
    notifyListeners();
  }
  void vider() {
    if (_articles.isEmpty) return;
    _articles.clear();
    notifyListeners();
  }
}`, [['[p.nombre, n]', [2, 2], { p: "final p = Panier(); var n = 0; p.addListener(() { n++; }); p.ajouter('a'); p.ajouter('b');" }], ['[p.nombre, n]', [0, 2], { p: "final p = Panier(); var n = 0; p.addListener(() { n++; }); p.ajouter('a'); p.vider(); p.vider();" }]], 'Le vrai `ChangeNotifier` de Flutter marche ainsi. `ListenableBuilder` ou Provider reconstruisent l\'écran à chaque notification.'),
    d('valid-form', 1, 'Un validateur de champ', '`validerEmail(v)` renvoie `null` si l\'adresse est correcte, `Obligatoire` si elle est null ou vide, `Adresse invalide` si elle ne contient pas `@` suivi d\'un point plus loin.', R`
String? validerEmail(String? v) {
  throw UnimplementedError();
}`, R`
String? validerEmail(String? v) {
  final s = v?.trim() ?? '';
  if (s.isEmpty) return 'Obligatoire';
  final i = s.indexOf('@');
  return i > 0 && s.indexOf('.', i) > i + 1 ? null : 'Adresse invalide';
}`, [["validerEmail('awa@mail.fr')", null], ['validerEmail(null)', 'Obligatoire'], ["validerEmail('awa')", 'Adresse invalide'], ["validerEmail('a@.fr')", 'Adresse invalide']], 'C\'est la signature attendue par `TextFormField(validator: …)` : `null` signifie « valide ».'),
    d('parse-nombre', 1, 'Un nombre saisi au clavier', '`lireMontant(texte)` accepte la virgule ou le point, ignore les espaces, et renvoie `null` si ce n\'est pas un nombre positif ou nul.', R`
double? lireMontant(String texte) {
  throw UnimplementedError();
}`, R`
double? lireMontant(String texte) {
  final n = double.tryParse(texte.replaceAll(' ', '').replaceAll(',', '.'));
  return n == null || n < 0 ? null : n;
}`, [["lireMontant('1 250,5')", 1250.5], ["lireMontant('abc')", null], ["lireMontant('-3')", null], ["lireMontant('0')", 0]], '`double.parse` lèverait une exception. Toute saisie passe par `tryParse`.'),
    d('format-prix', 2, 'Afficher un prix', '`formater(centimes)` : milliers séparés par une espace, virgule, deux décimales, ` €`. `1234567` → `12 345,67 €`.', R`
String formater(int centimes) {
  throw UnimplementedError();
}`, R`
String formater(int centimes) {
  final e = (centimes ~/ 100).toString();
  final b = StringBuffer();
  for (var i = 0; i < e.length; i++) {
    if (i > 0 && (e.length - i) % 3 == 0) b.write(' ');
    b.write(e[i]);
  }
  return '${'$'}b,${'$'}{(centimes % 100).toString().padLeft(2, '0')} €';
}`, [['formater(1234567)', '12 345,67 €'], ['formater(5)', '0,05 €'], ['formater(100000)', '1 000,00 €']], 'Dans un projet : `NumberFormat.currency(locale: \'fr_FR\')` du paquet `intl`.'),
    d('group-by', 2, 'Des sections par date', '`parJour(messages)` regroupe des enregistrements `(jour, texte)` : une `Map` jour → textes, en gardant l\'ordre.', R`
Map<String, List<String>> parJour(List<(String, String)> messages) {
  throw UnimplementedError();
}`, R`
Map<String, List<String>> parJour(List<(String, String)> messages) {
  final r = <String, List<String>>{};
  for (final (jour, texte) in messages) {
    r.putIfAbsent(jour, () => []).add(texte);
  }
  return r;
}`, [["parJour([('lun', 'a'), ('mar', 'b'), ('lun', 'c')])", { lun: ['a', 'c'], mar: ['b'] }], ['parJour([])', {}]], 'Idéal pour une conversation ou un relevé, avec un en-tête par groupe.'),
    d('cache', 2, 'Mémoriser une requête', 'Complétez `Cache.lire(id)` : appelle `charger(id)` la première fois, puis rend la valeur gardée. Deux appels **simultanés** ne lancent qu\'un chargement.', R`
class Cache {
  final Future<String> Function(int) charger;
  Cache(this.charger);

  Future<String> lire(int id) => charger(id);
}`, R`
class Cache {
  final Future<String> Function(int) charger;
  final _m = <int, Future<String>>{};
  Cache(this.charger);

  Future<String> lire(int id) => _m[id] ??= charger(id);
}`, [['[r, n]', [['p1', 'p1', 'p2'], 2], { p: "var n = 0; final c = Cache((i) async { n++; return 'p' + i.toString(); }); final r = await Future.wait([c.lire(1), c.lire(1), c.lire(2)]);" }]], 'On garde la **Future** elle-même, pas son résultat. C\'est aussi la solution à `FutureBuilder` qui recharge à chaque reconstruction.'),
    d('reessai', 3, 'Réessayer', '`reessayer(action, fois)` relance `action` en cas d\'exception, jusqu\'à `fois` tentatives au total. Après le dernier échec, l\'exception est transmise.', R`
Future<T> reessayer<T>(Future<T> Function() action, int fois) {
  throw UnimplementedError();
}`, R`
Future<T> reessayer<T>(Future<T> Function() action, int fois) async {
  for (var i = 1; ; i++) {
    try {
      return await action();
    } catch (_) {
      if (i >= fois) rethrow;
      await Future.delayed(Duration(milliseconds: 5 * i));
    }
  }
}`, [['[r, n]', ['ok', 3], { p: "var n = 0; final r = await reessayer(() async { n++; if (n < 3) throw Exception('x'); return 'ok'; }, 5);" }], ['[r, n]', ['échec', 2], { p: "var n = 0; String r; try { r = await reessayer<String>(() async { n++; throw Exception('x'); }, 2); } catch (_) { r = 'échec'; }" }]], 'Le `await` dans `return await` est indispensable : sans lui, le `try` ne voit pas l\'erreur.'),
    d('delai', 2, 'Un délai maximal', '`avecDelai(f)` renvoie le résultat de `f`, ou `hors ligne` si rien n\'arrive en **50 ms**.', R`
Future<String> avecDelai(Future<String> f) {
  throw UnimplementedError();
}`, R`
Future<String> avecDelai(Future<String> f) =>
    f.timeout(const Duration(milliseconds: 50), onTimeout: () => 'hors ligne');`, [["await avecDelai(Future.value('ok'))", 'ok'], ["await avecDelai(Future.delayed(const Duration(milliseconds: 400), () => 'tard'))", 'hors ligne']], 'Sur un téléphone, le réseau est lent ou absent : tout appel doit avoir un délai.'),
    d('recherche-stream', 3, 'Un flux transformé', '`resultats(saisies, villes)` : pour chaque texte d\'au moins 2 lettres, émet les villes qui commencent par ce texte (casse ignorée).', R`
Stream<List<String>> resultats(Stream<String> saisies, List<String> villes) {
  throw UnimplementedError();
}`, R`
Stream<List<String>> resultats(Stream<String> saisies, List<String> villes) => saisies
    .where((s) => s.length >= 2)
    .map((s) => villes.where((v) => v.toLowerCase().startsWith(s.toLowerCase())).toList());`, [["await resultats(Stream.fromIterable(['l', 'ly', 'do']), ['Lyon', 'Douala', 'Lille']).toList()", [['Lyon'], ['Douala']]]], 'Dans l\'écran, un `StreamBuilder` affiche chaque liste. Pour attendre la fin de la frappe, ajoutez un délai (`rxdart`, ou un `Timer`).'),
    d('routes', 2, 'Lire une route', '`idProduit(chemin)` renvoie l\'identifiant de `/produits/42`, ou `null` si le chemin ne correspond pas.', R`
int? idProduit(String chemin) {
  throw UnimplementedError();
}`, R`
int? idProduit(String chemin) => switch (Uri.parse(chemin).pathSegments) {
      ['produits', final id] => int.tryParse(id),
      _ => null,
    };`, [["idProduit('/produits/42')", 42], ["idProduit('/produits')", null], ["idProduit('/produits/abc')", null], ["idProduit('/clients/42')", null]], 'Motif de liste (Dart 3). Avec `go_router`, on écrit `/produits/:id` et on lit `state.pathParameters[\'id\']`.'),
    d('egalite', 2, 'Deux objets égaux', 'Faites que deux `Point` de mêmes coordonnées soient égaux, y compris dans un `Set`.', R`
class Point {
  final int x, y;
  const Point(this.x, this.y);
}`, R`
class Point {
  final int x, y;
  const Point(this.x, this.y);

  @override
  bool operator ==(Object o) => o is Point && o.x == x && o.y == y;

  @override
  int get hashCode => Object.hash(x, y);
}`, [['Point(a, 2) == Point(a, 2)', true, { p: 'var a = 1;' }], ['{Point(a, 2), Point(a, 2)}.length', 1, { p: 'var a = 1;' }], ['Point(a, 2) == Point(2, a)', false, { p: 'var a = 1;' }]], 'Sans égalité, Bloc ou Riverpod croient que l\'état a changé et reconstruisent tout. Les paquets `equatable` et `freezed` l\'écrivent pour vous.'),
    d('grille-colonnes', 1, 'Combien de colonnes ?', '`colonnes(largeur)` : 1 sous 600, 2 sous 900, sinon 4.', R`
int colonnes(double largeur) {
  throw UnimplementedError();
}`, R`
int colonnes(double largeur) => largeur < 600 ? 1 : largeur < 900 ? 2 : 4;`, [['[colonnes(390), colonnes(600), colonnes(1200)]', [1, 2, 4]]], 'À appeler dans un `LayoutBuilder` avec `constraints.maxWidth` : la largeur **disponible**, pas celle de l\'écran.'),
    d('file-hors-ligne', 3, 'Travailler hors ligne', '`FileEnvoi` : `ajouter(x)` met en attente ; `synchroniser(envoyer)` envoie dans l\'ordre et **s\'arrête** au premier échec en gardant le reste.', R`
class FileEnvoi {
  final List<String> attente = [];
  void ajouter(String x) => attente.add(x);

  Future<void> synchroniser(Future<bool> Function(String) envoyer) async {}
}`, R`
class FileEnvoi {
  final List<String> attente = [];
  void ajouter(String x) => attente.add(x);

  Future<void> synchroniser(Future<bool> Function(String) envoyer) async {
    while (attente.isNotEmpty && await envoyer(attente.first)) {
      attente.removeAt(0);
    }
  }
}`, [['f.attente', ['b', 'c'], { p: "final f = FileEnvoi()..ajouter('a')..ajouter('b')..ajouter('c'); await f.synchroniser((x) async => x != 'b');" }], ['f.attente', [], { p: "final f = FileEnvoi()..ajouter('a')..ajouter('b'); await f.synchroniser((x) async => true);" }]], 'On retire l\'élément **après** la réussite. La file se garde dans une base locale (`drift`, `sqflite`), car l\'application peut être fermée.'),
    d('theme-contraste', 3, 'Texte noir ou blanc ?', '`texteSombre(r, v, b)` renvoie vrai si le fond est clair : luminosité `0,299 r + 0,587 v + 0,114 b` supérieure à 150.', R`
bool texteSombre(int r, int v, int b) {
  throw UnimplementedError();
}`, R`
bool texteSombre(int r, int v, int b) => 0.299 * r + 0.587 * v + 0.114 * b > 150;`, [['texteSombre(255, 255, 255)', true], ['texteSombre(0, 0, 0)', false], ['texteSombre(255, 235, 59)', true], ['texteSombre(33, 150, 243)', false]], 'Flutter propose `ThemeData.estimateBrightnessForColor`, et `ColorScheme.fromSeed` choisit des couleurs déjà lisibles.'),

    d('copywith', 2, 'Un état immuable', 'Complétez `copyWith` : seuls les champs donnés changent.', R`
class Etat {
  final bool charge;
  final List<String> noms;
  const Etat({this.charge = false, this.noms = const []});

  Etat copyWith({bool? charge, List<String>? noms}) => throw UnimplementedError();
}`, R`
class Etat {
  final bool charge;
  final List<String> noms;
  const Etat({this.charge = false, this.noms = const []});

  Etat copyWith({bool? charge, List<String>? noms}) =>
      Etat(charge: charge ?? this.charge, noms: noms ?? this.noms);
}`, [["[e.charge, e.noms]", [true, ['a']], { p: "final e = const Etat(noms: ['a']).copyWith(charge: true);" }], ["e.noms", ['b'], { p: "final e = const Etat(charge: true).copyWith(noms: ['b']);" }]], 'Limite : `copyWith(message: null)` ne peut pas remettre un champ à null. `freezed` règle ce cas.'),
    d('reducteur', 2, 'Un Cubit sans Flutter', 'Complétez `CompteurCubit` : `state` (0 au départ), `plus()`, `moins()` qui ne descend pas sous 0. Chaque **changement** est ajouté à `historique`.', R`
class CompteurCubit {
  int state = 0;
  final List<int> historique = [];
  void emit(int s) {}
  void plus() {}
  void moins() {}
}`, R`
class CompteurCubit {
  int state = 0;
  final List<int> historique = [];
  void emit(int s) {
    if (s == state) return;
    state = s;
    historique.add(s);
  }
  void plus() => emit(state + 1);
  void moins() => emit(state > 0 ? state - 1 : 0);
}`, [['c.historique', [1, 2, 1], { p: 'final c = CompteurCubit()..plus()..plus()..moins();' }], ['[c.state, c.historique.length]', [0, 0], { p: 'final c = CompteurCubit()..moins();' }]], 'Le vrai `Cubit` ignore lui aussi un état identique au précédent : encore l\'égalité.'),
    d('distance', 2, 'Texte d\'une distance', '`distance(metres)` : moins de 1000 → `N m`, sinon `N,N km` avec une décimale et une virgule.', R`
String distance(num metres) {
  throw UnimplementedError();
}`, R`
String distance(num metres) => metres < 1000
    ? '${'$'}{metres.round()} m'
    : '${'$'}{(metres / 1000).toStringAsFixed(1).replaceAll('.', ',')} km';`, [['distance(350)', '350 m'], ['distance(1250)', '1,3 km', { p: '' }], ['distance(12000)', '12,0 km']], '`toStringAsFixed` arrondit et garde les zéros.'),

    // ===== Écrans
    w('mon-app', 1, 'La première application', 'Écrivez `main()` qui lance `MonApp`, un `StatelessWidget` avec `MaterialApp`, une `AppBar` de titre `Boutique` et `Bonjour` centré.', R`
import 'package:flutter/material.dart';

void main() => runApp(const MonApp());

class MonApp extends StatelessWidget {
  const MonApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      home: Scaffold(
        appBar: AppBar(title: const Text('Boutique')),
        body: const Center(child: Text('Bonjour')),
      ),
    );
  }
}
`, [["import\\s+'package:flutter/material\\.dart'", 'import de Material'], ['runApp\\(', '`runApp`'], ['class\\s+MonApp\\s+extends\\s+StatelessWidget', 'widget sans état'], ['Widget\\s+build\\(BuildContext', 'méthode `build`'], ['MaterialApp\\(', '`MaterialApp`'], ['Scaffold\\(', '`Scaffold`'], ["AppBar\\([\\s\\S]*Text\\('Boutique'\\)", 'titre `Boutique`'], ["Center\\([\\s\\S]*Text\\('Bonjour'\\)", 'texte centré']], '`Scaffold` fournit la structure Material : barre, corps, bouton flottant, menu latéral.'),
    w('compteur-page', 2, 'Un compteur', 'Écrivez `CompteurPage`, un `StatefulWidget` : un `Text` avec `_n` et un `FloatingActionButton` qui l\'augmente avec `setState`.', R`
class CompteurPage extends StatefulWidget {
  const CompteurPage({super.key});

  @override
  State<CompteurPage> createState() => _CompteurPageState();
}

class _CompteurPageState extends State<CompteurPage> {
  int _n = 0;

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      body: Center(child: Text('$_n')),
      floatingActionButton: FloatingActionButton(
        onPressed: () => setState(() => _n++),
        child: const Icon(Icons.add),
      ),
    );
  }
}
`, [['extends\\s+StatefulWidget', 'widget avec état'], ['createState\\(\\)', '`createState`'], ['extends\\s+State<CompteurPage>', 'classe `State`'], ['int\\s+_n\\s*=\\s*0', 'compteur à 0'], ['setState\\(', '`setState`'], ['_n\\s*(\\+\\+|\\+=\\s*1)|\\+\\+_n', 'augmentation'], ['FloatingActionButton\\(', 'bouton flottant']], 'Modifier `_n` sans `setState` change la variable, pas l\'écran.'),
    w('liste-produits', 2, 'Une longue liste', 'Écrivez le `ListView.builder` qui affiche un `ListTile` par élément de `produits` : titre `nom`, sous-titre `prix`, et une flèche à droite (`Icons.chevron_right`).', R`
ListView.builder(
  itemCount: produits.length,
  itemBuilder: (context, i) {
    final p = produits[i];
    return ListTile(
      title: Text(p.nom),
      subtitle: Text('${'$'}{p.prix} €'),
      trailing: const Icon(Icons.chevron_right),
    );
  },
)
`, [['ListView\\.builder\\(', '`ListView.builder`'], ['itemCount:\\s*produits\\.length', '`itemCount`'], ['itemBuilder:', '`itemBuilder`'], ['ListTile\\(', '`ListTile`'], ['title:[\\s\\S]*nom', 'titre'], ['subtitle:[\\s\\S]*prix', 'sous-titre'], ['trailing:[\\s\\S]*chevron_right', 'flèche']], 'Seuls les éléments visibles sont construits : mille ou un million, même vitesse.'),
    w('future-page', 3, 'Charger puis afficher', 'Écrivez un `State` qui crée la future dans `initState` (`_futur = chargerNoms()`), puis un `FutureBuilder` : indicateur circulaire pendant l\'attente, texte `Erreur` si `hasError`, sinon le nombre d\'éléments.', R`
class _NomsPageState extends State<NomsPage> {
  late final Future<List<String>> _futur;

  @override
  void initState() {
    super.initState();
    _futur = chargerNoms();
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<List<String>>(
      future: _futur,
      builder: (context, snapshot) {
        if (snapshot.hasError) return const Text('Erreur');
        if (!snapshot.hasData) return const CircularProgressIndicator();
        return Text('${'$'}{snapshot.data!.length} noms');
      },
    );
  }
}
`, [['late\\s+(final\\s+)?Future<', 'future gardée dans l\'état'], ['initState\\(\\)[\\s\\S]*super\\.initState\\(\\)', '`initState`'], ['_futur\\s*=\\s*chargerNoms\\(\\)', 'lancée une seule fois'], ['FutureBuilder', '`FutureBuilder`'], ['future:\\s*_futur', 'future réutilisée'], ['future:\\s*chargerNoms\\(\\)', 'pas d\'appel dans `build`', { not: true }], ['hasError', 'cas d\'erreur'], ['CircularProgressIndicator', 'indicateur']], 'Appeler `chargerNoms()` directement dans `future:` relance la requête à **chaque** reconstruction : l\'écran clignote sans fin.'),
    w('formulaire-page', 3, 'Un formulaire validé', 'Écrivez un `Form` avec sa `GlobalKey<FormState>`, un `TextFormField` d\'étiquette `Nom` (message `Obligatoire` s\'il est vide) et un `FilledButton` `Valider` qui appelle `enregistrer()` si tout est valide.', R`
final _cle = GlobalKey<FormState>();

Widget build(BuildContext context) {
  return Form(
    key: _cle,
    child: Column(
      children: [
        TextFormField(
          decoration: const InputDecoration(labelText: 'Nom'),
          validator: (v) => v == null || v.trim().isEmpty ? 'Obligatoire' : null,
        ),
        FilledButton(
          onPressed: () {
            if (_cle.currentState!.validate()) enregistrer();
          },
          child: const Text('Valider'),
        ),
      ],
    ),
  );
}
`, [['GlobalKey<FormState>\\(\\)', 'clé du formulaire'], ['Form\\(\\s*key:', 'clé reliée'], ['TextFormField\\(', 'champ'], ["labelText:\\s*'Nom'", 'étiquette'], ["validator:[\\s\\S]*'Obligatoire'", 'validateur'], ['currentState[!?]\\.validate\\(\\)', 'validation'], ['enregistrer\\(', 'enregistrement'], ["Text\\('Valider'\\)", 'bouton']], '`validate()` lance tous les validateurs et affiche les messages. `autovalidateMode` permet de vérifier pendant la frappe.'),
    w('navigation-detail', 2, 'Ouvrir un détail et revenir', 'Au clic (`onTap`), ouvrez `DetailPage(produit: p)` et attendez le booléen renvoyé. S\'il est vrai **et** que l\'écran existe toujours, appelez `recharger()`.', R`
onTap: () async {
  final modifie = await Navigator.push<bool>(
    context,
    MaterialPageRoute(builder: (_) => DetailPage(produit: p)),
  );
  if (!context.mounted) return;
  if (modifie == true) recharger();
},
`, [['onTap:', '`onTap`'], ['await\\s+Navigator(\\.of\\(context\\))?\\.push', 'attente du résultat'], ['MaterialPageRoute', 'route'], ['DetailPage\\(produit:\\s*p\\)', 'page de détail'], ['mounted', 'écran toujours présent'], ['recharger\\(\\)', 'rechargement']], 'La page de détail se ferme avec `Navigator.pop(context, true)`. Le résultat est `null` si l\'on revient avec le bouton du téléphone.'),
    w('dispose', 2, 'Libérer un contrôleur', 'Dans un `State`, déclarez un `TextEditingController` `_nom` et libérez-le correctement.', R`
final _nom = TextEditingController();

@override
void dispose() {
  _nom.dispose();
  super.dispose();
}
`, [['_nom\\s*=\\s*TextEditingController\\(', 'contrôleur'], ['void\\s+dispose\\(\\)', 'méthode `dispose`'], ['_nom\\.dispose\\(\\)', 'contrôleur libéré'], ['super\\.dispose\\(\\);\\s*\\}', '`super.dispose()` en dernier']], 'Même règle pour `AnimationController`, `ScrollController`, `FocusNode`, `Timer` et les abonnements à un `Stream`.'),
    w('carte-responsive', 2, 'Une rangée qui ne déborde pas', 'Écrivez une `Row` : une icône `Icons.shop`, un espace de 8, un texte `titre` qui prend la place restante et se coupe par des points, puis un texte `prix`.', R`
Row(
  children: [
    const Icon(Icons.shop),
    const SizedBox(width: 8),
    Expanded(child: Text(titre, overflow: TextOverflow.ellipsis)),
    Text(prix),
  ],
)
`, [['Row\\(', '`Row`'], ['Icons\\.shop', 'icône'], ['SizedBox\\(width:\\s*8', 'espace'], ['(Expanded|Flexible)\\([\\s\\S]*titre', 'texte extensible'], ['TextOverflow\\.ellipsis', 'points de suspension'], ['Text\\(prix\\)', 'prix']], 'Sans `Expanded`, un titre long produit la fameuse bande jaune et noire.'),
    file('pubspec', 1, 'Déclarer ses dépendances', 'Dans `pubspec.yaml`, ajoutez la dépendance `http` en version `^1.2.0`, la dépendance de développement `flutter_lints` `^5.0.0`, et le dossier d\'images `assets/images/`.', 'pubspec.yaml', 'yaml', R`
name: boutique
environment:
  sdk: ^3.5.0
dependencies:
  flutter:
    sdk: flutter
  http: ^1.2.0
dev_dependencies:
  flutter_lints: ^5.0.0
flutter:
  uses-material-design: true
  assets:
    - assets/images/
`, [['^dependencies:[\\s\\S]*^\\s+http:\\s*\\^1\\.2\\.0', '`http` dans `dependencies`'], ['^dev_dependencies:[\\s\\S]*flutter_lints:\\s*\\^5\\.0\\.0', '`flutter_lints` en développement'], ['^flutter:[\\s\\S]*assets:\\s*\\n\\s+-\\s*assets/images/', 'images déclarées']], 'Commande équivalente : `flutter pub add http`. Une image non déclarée donne `Unable to load asset`.', ECR),

    // ===== Erreurs
    q('unbounded', 2, 'unbounded height', '`Vertical viewport was given unbounded height` : une `ListView` est dans une `Column`. Quelle correction ?', ['L\'envelopper dans `Expanded`', 'L\'envelopper dans `Center`', 'Remplacer la `Column` par une `Row`', 'Ajouter un `Padding` autour de la liste'], 'La colonne laisse une hauteur infinie, la liste veut l\'occuper toute. `Expanded` lui donne la place **restante**.', ERR),
    q('setstate-dispose', 2, 'setState() called after dispose()', 'Quelle est la cause ?', ['Une réponse arrive après la fermeture de l\'écran', '`setState` est appelé deux fois de suite', 'Le widget n\'a pas de constructeur `const`', 'Le contrôleur de texte est vide'], 'Après chaque `await` : `if (!mounted) return;`. Mieux encore : annulez le travail dans `dispose`.', ERR),
    q('type-null', 2, 'type \'Null\' is not a subtype', '`type \'Null\' is not a subtype of type \'String\'` apparaît en lisant un JSON. Pourquoi ?', ['Une clé est absente ou mal orthographiée', 'Le fichier JSON est trop volumineux', 'Le serveur utilise HTTP au lieu de HTTPS', 'Dart ne sait pas lire les accents'], 'Affichez le JSON reçu, puis acceptez l\'absence : `as String? ?? \'\'`.', ERR),
    q('localhost-emulateur', 2, 'Connection refused', 'L\'API tourne sur le PC. Depuis l\'émulateur Android, `http://localhost:3000` échoue. Quelle adresse utiliser ?', ['`http://10.0.2.2:3000`', '`http://127.0.0.1:3000`', '`http://0.0.0.0:3000`', '`http://emulator:3000`'], 'Pour l\'émulateur, `localhost` est… lui-même. Sur un vrai téléphone : l\'adresse du PC sur le Wi-Fi, avec un serveur qui écoute sur `0.0.0.0`.', ERR),
    q('cleartext', 3, 'Cleartext not permitted', 'Une version publiée ne joint pas une API en `http://`. Quelle est la bonne solution ?', ['Servir l\'API en HTTPS', 'Demander la permission de stockage', 'Baisser la version d\'Android visée', 'Augmenter le délai des requêtes'], 'Android et iOS bloquent le trafic non chiffré. Vérifiez aussi la permission `INTERNET` dans `AndroidManifest.xml`, ajoutée seulement en mode développement.', ERR),
    q('no-material', 2, 'No Material widget found', 'Que manque-t-il au-dessus d\'un `TextField` ?', ['Un `Scaffold` ou un `Material`', 'Un `Container` coloré', 'Une clé `GlobalKey`', 'Un `SafeArea`'], 'Même famille d\'erreur : `No MediaQuery`, `No Directionality` → il manque `MaterialApp`.', ERR),
    q('scaffold-of', 3, 'Mauvais contexte', '`Navigator operation requested with a context that does not include a Navigator`. Pourquoi ?', ['Le `context` est celui d\'au-dessus de `MaterialApp`', 'La page suivante n\'a pas de titre', 'Le widget suivant est sans état', 'Le téléphone n\'a pas de bouton retour'], 'Extrayez l\'écran dans son propre widget, sous `MaterialApp`, ou utilisez un `Builder`.', ERR),
    q('hot-reload-initstate', 2, 'Le rechargement ne change rien', 'Vous modifiez `initState` puis enregistrez : rien ne change. Que faire ?', ['Un redémarrage à chaud (`R`)', 'Supprimer le dossier `lib`', 'Changer le nom du widget', 'Attendre la fin de la compilation'], 'Le rechargement à chaud garde l\'état : `initState`, `main` et les variables globales ne sont pas rejoués.', ERR),
    t('doctor', 1, 'Vérifier l\'installation', 'Quelle commande vérifie que Flutter, Android et les licences sont prêts ?', ['flutter doctor', 'flutter doctor -v'], 'Lisez les lignes marquées `✗` : chacune donne la commande à lancer.', ERR),
    t('clean', 1, 'Repartir de zéro', 'Après un changement de version, la compilation échoue bizarrement. Quelle commande vide le dossier de construction ?', ['flutter clean'], 'Puis `flutter pub get`.', ERR),

    q('overflow-clavier', 2, 'Le clavier recouvre tout', 'À l\'ouverture du clavier : `BOTTOM OVERFLOWED BY 180 PIXELS`. Que faire ?', ['Mettre le formulaire dans un `SingleChildScrollView`', 'Réduire la taille de police du formulaire', 'Masquer la barre du haut sur cette page', 'Placer le formulaire dans une `Row`'], 'Le clavier réduit la hauteur disponible : la page doit pouvoir défiler.', ERR),
    q('asset', 1, 'Unable to load asset', 'L\'image existe dans `images/logo.png` mais ne s\'affiche pas. Que vérifier ?', ['La section `assets:` de `pubspec.yaml`', 'La version de Dart installée', 'La couleur de fond du widget', 'Le nom de la classe'], 'Attention à l\'indentation du YAML et aux majuscules dans le nom. Puis relancez l\'application.', ERR),
    q('parentdata', 3, 'Incorrect use of ParentDataWidget', 'Où peut-on placer un `Expanded` ?', ['Directement dans une `Row` ou une `Column`', 'N\'importe où dans l\'arbre de widgets', 'Seulement à l\'intérieur d\'un `Stack`', 'Autour de la racine `MaterialApp`'], 'De même, `Positioned` ne va que dans un `Stack`.', ERR),
    q('gradle', 2, 'minSdkVersion', '`uses-sdk:minSdkVersion 21 cannot be smaller than version 23 declared in library`. Que faire ?', ['Monter `minSdk` à 23 dans `android/app/build.gradle`', 'Réinstaller Android Studio puis redémarrer le PC', 'Passer la bibliothèque dans `dev_dependencies`', 'Supprimer le dossier `ios` du projet'], 'Un paquet exige une version d\'Android plus récente. Vous perdez les téléphones plus anciens : vérifiez leur part.', ERR),
    q('const-error', 2, 'Invalid constant value', '`const Text(titre)` est refusé. Pourquoi ?', ['`titre` n\'est connu qu\'à l\'exécution', '`Text` n\'accepte pas de variable', '`const` est réservé aux nombres entiers', 'Il manque des guillemets autour de `titre`'], 'Retirez `const` à cet endroit, gardez-le sur les parties fixes.', ERR),

    // ===== Architecture
    q('couches', 2, 'Où appeler l\'API ?', 'Où placer l\'appel HTTP et la lecture du JSON ?', ['Dans un dépôt (repository), hors des widgets', 'Dans la méthode `build` de l\'écran', 'Dans `main.dart`, avant `runApp`', 'Dans le constructeur de chaque widget'], 'Écran → logique d\'état → dépôt → API ou base locale. L\'écran se teste avec un faux dépôt.', MET),
    q('lequel-etat', 2, 'Choisir une gestion d\'état', 'Un champ de recherche n\'est utilisé que dans un écran. Quel outil suffit ?', ['`setState`', 'Un `Bloc` global', 'Une base SQLite', '`SharedPreferences`'], 'État local : `setState`. État partagé (utilisateur, panier) : Provider, Riverpod ou Bloc.', MET),
    q('compute', 3, 'Un calcul qui bloque l\'écran', 'Analyser un JSON de 20 Mo fige l\'animation. Que faire ?', ['Le confier à un isolat (`Isolate.run`)', 'Ajouter `async` devant la fonction', 'Placer le calcul dans `build`', 'Augmenter la durée de l\'animation'], '`async` ne crée pas de fil d\'exécution : le calcul reste sur le même. Un isolat a sa propre mémoire.', MET),
    q('secure-storage', 2, 'Ranger un jeton', 'Où garder le jeton de connexion ?', ['`flutter_secure_storage`', '`SharedPreferences`', 'Un fichier texte dans les images', 'Une constante dans le code'], 'Il s\'appuie sur le Keystore d\'Android et le trousseau d\'iOS. `SharedPreferences` est un fichier lisible sur un appareil déverrouillé.', MET),
    q('cle-api-app', 3, 'Une clé dans l\'application', 'Une clé secrète est écrite dans le code Dart, compilé en mode production. Est-elle à l\'abri ?', ['Non, on la retrouve dans le fichier de l\'application', 'Oui, la compilation la chiffre', 'Oui, si la variable est privée (`_cle`)', 'Oui, avec `--obfuscate`'], '`strings libapp.so` suffit souvent. L\'appel qui a besoin de la clé passe par **votre** serveur.', MET),
    q('test-widget', 2, 'Tester un écran', 'Après `await tester.tap(find.byIcon(Icons.add));`, que faut-il appeler avant de vérifier l\'affichage ?', ['`await tester.pump()`', '`await tester.wait(1)`', '`setState(() {})`', '`runApp()`'], '`pump` dessine une image. `pumpAndSettle` attend la fin des animations.', MET),
    q('semantics', 2, 'Accessibilité', 'Un `IconButton` ne contient qu\'une icône. Comment le rendre compréhensible avec TalkBack ?', ['Remplir sa propriété `tooltip`', 'Agrandir l\'icône à 48 pixels', 'Changer la couleur au toucher', 'Ajouter un `Container` autour'], 'Pour un widget dessiné à la main : `Semantics(label: …)`. La zone tactile doit faire au moins 48 × 48.', MET),
    q('l10n', 2, 'Plusieurs langues', 'Où écrire les textes d\'une application en français et en anglais ?', ['Dans des fichiers `.arb`, un par langue', 'Dans deux copies du projet', 'Dans des `if` au milieu des écrans', 'Dans le nom des widgets'], '`flutter gen-l10n` crée la classe `AppLocalizations`. Elle gère aussi les pluriels et les dates.', MET),
    q('aab', 2, 'APK ou AAB', 'Quel format envoyer au Play Store ?', ['AAB, construit par `flutter build appbundle`', 'APK de débogage', 'Le dossier `lib` compressé', 'IPA, construit par `flutter build ipa`'], 'Google fabrique ensuite un APK adapté à chaque téléphone. IPA est pour l\'App Store.', MET),
    q('signature', 3, 'Perdre la clé de signature', 'Que se passe-t-il si l\'on perd la clé qui signe l\'application ?', ['On ne peut plus publier de mise à jour', 'L\'application disparaît des téléphones', 'Les utilisateurs doivent se reconnecter', 'Rien, une nouvelle clé suffit toujours'], 'La signature gérée par Google Play permet de réinitialiser la clé d\'envoi. Sauvegardez-la hors du dépôt Git.', MET),
    q('performance', 3, 'Défilement saccadé', 'Une liste saccade en mode débogage. Quelle est la première vérification ?', ['Mesurer en mode `--profile`', 'Passer toutes les listes en `Column`', 'Diviser la taille des textes', 'Retirer le thème de l\'application'], 'Le mode débogage est beaucoup plus lent. Ensuite : images trop grandes, `const` manquants, `Opacity` et découpes inutiles.', MET),
    q('platform', 3, 'Une fonction absente de Flutter', 'Aucun paquet ne gère votre lecteur de codes-barres. Quelle solution ?', ['Un canal vers du code Kotlin ou Swift', 'Réécrire l\'application en natif', 'Un script Python embarqué', 'Une page web cachée'], '`MethodChannel`, ou `pigeon` qui génère un code typé des deux côtés. `dart:ffi` appelle directement du C.', MET),
    q('stream-builder', 2, 'StreamBuilder', 'Une conversation reçoit des messages en continu. Quel widget suit le flux ?', ['`StreamBuilder`', '`FutureBuilder`', '`ListTile`', '`AnimatedBuilder`'], '`FutureBuilder` : une seule valeur. `StreamBuilder` : autant qu\'il en arrive.', MET),
    q('safe-area', 1, 'Sous l\'encoche', 'Le texte passe sous l\'encoche du téléphone. Quel widget l\'évite ?', ['`SafeArea`', '`Padding` de 24', '`Center`', '`SizedBox.expand`'], 'Il tient compte de l\'encoche, de la barre d\'état et des coins arrondis de chaque appareil.', MET),
    q('sliver', 3, 'Une barre qui rétrécit', 'Comment faire une barre de titre qui se réduit au défilement ?', ['`CustomScrollView` et `SliverAppBar`', 'Deux `AppBar` superposées', 'Un `Timer` qui change la hauteur', 'Un `Scaffold` dans un `ListView`'], 'Un sliver est un morceau de zone défilante : barre, liste, grille, dans le même défilement.', MET),
    q('animation', 2, 'Une petite animation', 'Quelle est la solution la plus simple pour animer un changement de couleur et de taille ?', ['`AnimatedContainer`', '`AnimationController` avec `Tween`', 'Un `Timer.periodic`', 'Une image GIF'], 'Les widgets `Animated…` animent seuls entre l\'ancienne et la nouvelle valeur. Le contrôleur sert aux animations en boucle ou enchaînées.', MET),
    q('drift', 2, 'Beaucoup de données locales', 'Il faut garder 5 000 notes consultables sans réseau. Quel stockage ?', ['Une base SQLite (`drift`, `sqflite`)', '`SharedPreferences`', 'Un widget `InheritedWidget`', 'Une variable statique'], '`SharedPreferences` convient à quelques réglages, pas à des milliers de lignes.', MET),
    q('permission', 2, 'Demander la caméra', 'Quand demander l\'accès à la caméra ?', ['Au moment où l\'utilisateur veut prendre une photo', 'Au premier lancement, avec toutes les autres', 'Juste après l\'installation, sans explication', 'À chaque ouverture de l\'application'], 'Expliquez pourquoi, et prévoyez le refus. Il faut aussi un texte dans `Info.plist` (iOS), sinon l\'application s\'arrête.', MET),
    q('flavors', 3, 'Test et production', 'Comment avoir deux versions, l\'une vers l\'API de test, l\'autre vers la production ?', ['Des saveurs (`--flavor`) et `--dart-define`', 'Deux dépôts Git recopiés à la main', 'Une question posée à l\'utilisateur', 'Un commentaire à modifier avant l\'envoi'], '`String.fromEnvironment(\'API\')` lit la valeur donnée à la construction. Les deux applications peuvent être installées ensemble.', MET),
    q('deep-link', 3, 'Ouvrir depuis un lien', 'Un lien `https://monsite.fr/produits/4` doit ouvrir l\'application sur ce produit. Que faut-il ?', ['Des liens vérifiés et un routeur déclaratif', 'Une notification envoyée au même moment', 'Un raccourci ajouté sur l\'écran d\'accueil', 'Une seconde application plus légère'], 'Le site publie un fichier `assetlinks.json` (Android) ou `apple-app-site-association` (iOS) qui prouve que l\'application lui appartient.', MET),
    t('add-package', 1, 'Ajouter un paquet', 'Quelle commande ajoute le paquet `http` ?', ['flutter pub add http', 'dart pub add http'], 'Elle modifie `pubspec.yaml` puis télécharge.', MET),
    t('build-apk', 1, 'Un APK pour un ami', 'Quelle commande construit un APK de production ?', ['flutter build apk', 'flutter build apk --release'], 'Résultat : `build/app/outputs/flutter-apk/app-release.apk`. Avec `--split-per-abi`, un fichier plus léger par type de processeur.', MET),
    t('run-device', 1, 'Choisir l\'appareil', 'Quelle commande lance l\'application dans Chrome ?', ['flutter run -d chrome', 'flutter run --device-id chrome'], '`flutter devices` donne la liste des appareils.', MET),
    t('test-cmd', 1, 'Lancer les tests', 'Quelle commande lance tous les tests avec la couverture ?', ['flutter test --coverage'], 'Rapport dans `coverage/lcov.info`.', MET),
    t('analyze', 1, 'Relire sans exécuter', 'Quelle commande cherche les erreurs et mauvaises pratiques sans lancer l\'application ?', ['flutter analyze', 'dart analyze'], 'Règles dans `analysis_options.yaml`. À lancer dans la CI. `dart fix --apply` corrige une partie tout seul.', MET),
  ]);

  // ===== Angular, complément
  const GAB = { group: 'Gabarits et outils' };
  RD.extend('angular', [
    q('input-required', 2, 'Une entrée obligatoire', 'Comment déclarer une entrée obligatoire avec les signaux ?', ['`produit = input.required<Produit>()`', '`produit = input<Produit>(!)`', '`@Required() produit: Produit`', '`produit!: input<Produit>`'], 'Le compilateur refuse alors un gabarit qui oublie `[produit]`. On lit la valeur avec `produit()`.', GAB),
    q('effect-abus', 3, 'Un effect de trop', 'On écrit `effect(() => this.total.set(this.a() + this.b()))`. Que préférer ?', ['`total = computed(() => this.a() + this.b())`', '`total = signal(this.a() + this.b())`', '`ngOnChanges` qui recopie les deux valeurs', 'Un `setTimeout` autour du calcul'], '`effect` sert à agir à l\'extérieur (stockage, journal, graphique), pas à recopier un état dans un autre.', GAB),
    q('resource', 3, 'Charger selon un signal', 'Quel outil recharge des données dès que le signal `id` change ?', ['`httpResource(() => \'/produits/\' + this.id())`', '`setInterval(() => this.charger(), 1000)`', '`this.id.subscribe(() => this.charger())`', '`ngOnInit` appelé à nouveau par le parent'], 'Il expose `value()`, `isLoading()` et `error()`, et annule la requête précédente. Version RxJS : `toObservable(id)` et `switchMap`.', GAB),
    q('tosignal', 2, 'D\'un flux vers un signal', 'Que faut-il pour lire un `Observable` HTTP comme un signal dans le gabarit ?', ['`toSignal(flux$)`', '`flux$.signal()`', '`signal(flux$)`', '`computed(flux$)`'], 'L\'abonnement est géré tout seul. Donnez une valeur initiale : `toSignal(flux$, { initialValue: [] })`.', GAB),
    q('host', 2, 'Style du composant lui-même', 'Quel sélecteur CSS vise l\'élément `<app-carte>` depuis ses propres styles ?', ['`:host`', '`:root`', '`app-carte`', '`.component`'], 'Les styles sont limités au composant (encapsulation émulée). Un composant est `display: inline` par défaut : pensez à `:host { display: block; }`.', GAB),
    q('lazy-route', 2, 'Une route chargée à la demande', 'Quelle déclaration charge `AdminComponent` seulement à l\'ouverture ?', ['`loadComponent: () => import(\'./admin\')`', '`component: lazy(AdminComponent)`', '`component: AdminComponent, defer: true`', '`import: \'./admin\', when: \'open\'`'], 'Le navigateur ne télécharge le fichier qu\'à la première visite. `loadChildren` fait de même pour un groupe de routes.', GAB),
    q('patch-set', 1, 'setValue ou patchValue', 'On veut remplir **une partie** des champs d\'un `FormGroup`. Que choisir ?', ['`patchValue`', '`setValue`', '`reset`', '`getRawValue`'], '`setValue` exige tous les champs, sinon il lève une erreur : utile pour ne rien oublier.', GAB),
    q('disabled-value', 3, 'Un champ disparu', 'Un champ désactivé n\'apparaît pas dans `form.value`. Comment l\'obtenir ?', ['`form.getRawValue()`', '`form.disabledValue`', '`form.value!`', '`form.controls.value`'], 'Un contrôle désactivé est exclu de `value` et de la validation.', GAB),
    t('async-pipe', 1, 'Lire un flux dans le gabarit', 'Complétez : `{{ total$ | ____ }}`', ['async'], 'Il s\'abonne, se désabonne et demande la mise à jour de l\'affichage.', GAB),
  ]);
})();
