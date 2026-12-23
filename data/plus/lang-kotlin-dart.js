/* Kotlin et Dart : programmes complets, pièges d'exécution, usages dans une application mobile. */
(function () {
  const R = String.raw;
  const { q, out } = RD.dsl;
  // § remplace le dollar devant une accolade, que JavaScript interpréterait
  const d = (s) => s.replace(/^\n/, '').replace(/§/g, '$');
  const io = (lang) => (id, lvl, title, desc, t, sol, explain) => ({ id, kind: 'io', lang, lvl, title, desc, t, sol: d(sol), explain });
  const o = (lang) => (id, lvl, title, code, ans, explain) => out(id, lvl, title, lang, d(code), ans, explain);

  // ===================================================================== Kotlin
  const kt = io('kotlin'), ko = o('kotlin');
  RD.extend('kotlin-lang', [
    kt('tri-multiple', 2, 'Trier selon deux critères', 'Chaque ligne vaut `nom note`. Affichez les noms par note décroissante ; à égalité, par ordre alphabétique.',
      [['Zoe 12\nAwa 15\nBob 12\n', 'Awa\nBob\nZoe'], ['A 1\n', 'A']], R`
data class Eleve(val nom: String, val note: Int)

fun main() {
    generateSequence(::readLine)
        .map { it.split(" ") }
        .map { (nom, note) -> Eleve(nom, note.toInt()) }
        .sortedWith(compareByDescending<Eleve> { it.note }.thenBy { it.nom })
        .forEach { println(it.nom) }
}`, '`compareByDescending … thenBy` compose les critères. `(nom, note)` déstructure la liste. `generateSequence(::readLine)` lit jusqu\'à la fin de l\'entrée.'),
    kt('frequences', 2, 'Compter avec groupingBy', 'Lisez des mots, un par ligne. Affichez `mot nombre` du plus fréquent au moins fréquent ; à égalité, par ordre alphabétique.',
      [['b\na\nb\nc\n', 'b 2\na 1\nc 1'], ['x\n', 'x 1']], R`
fun main() {
    generateSequence(::readLine)
        .groupingBy { it }
        .eachCount()
        .entries
        .sortedWith(compareByDescending<Map.Entry<String, Int>> { it.value }.thenBy { it.key })
        .forEach { (mot, n) -> println("§mot §n") }
}`, '`groupingBy { it }.eachCount()` compte sans créer une liste par groupe, contrairement à `groupBy`.'),
    kt('scellee', 2, 'Des opérations en classes scellées', 'Chaque ligne vaut `depot N`, `retrait N` ou `cloture`. Modélisez-les avec une `sealed interface` et un `when` sans `else`. Affichez le solde après chaque opération, `refusé` pour un retrait trop grand, et `clos` pour la clôture (qui arrête tout).',
      [['depot 50\nretrait 80\nretrait 20\ncloture\ndepot 5\n', '50\nrefusé\n30\nclos'], ['cloture\n', 'clos']], R`
sealed interface Op
data class Depot(val n: Int) : Op
data class Retrait(val n: Int) : Op
object Cloture : Op

fun lire(l: String): Op {
    val m = l.split(" ")
    return when (m[0]) {
        "depot" -> Depot(m[1].toInt())
        "retrait" -> Retrait(m[1].toInt())
        else -> Cloture
    }
}

fun main() {
    var solde = 0
    for (l in generateSequence(::readLine)) {
        when (val op = lire(l)) {
            is Depot -> { solde += op.n; println(solde) }
            is Retrait -> if (op.n > solde) println("refusé") else { solde -= op.n; println(solde) }
            Cloture -> { println("clos"); return }
        }
    }
}`, 'Sans `else`, le compilateur vérifie que chaque cas est traité. Ajouter `Virement` provoquera une erreur à chaque endroit à compléter : c\'est voulu.'),
    kt('extension', 1, 'Une fonction d\'extension', 'Ajoutez à `String` une fonction `initiales()` qui renvoie les premières lettres des mots, en majuscules. Affichez-la pour chaque ligne.',
      [['awa ndiaye\nléo paul martin\n', 'AN\nLPM'], ['x\n', 'X']], R`
fun String.initiales(): String =
    split(" ").filter { it.isNotEmpty() }.map { it.first().uppercaseChar() }.joinToString("")

fun main() = generateSequence(::readLine).forEach { println(it.initiales()) }`, 'L\'extension se lit comme une méthode, mais `String` n\'est pas modifiée. Elle est choisie à la compilation, selon le type **déclaré**.'),
    kt('orNull', 1, 'Lire sans exception', 'Chaque ligne contient peut-être un entier. Additionnez les lignes valides, puis affichez `somme N` et `ignorées M`.',
      [['4\nabc\n6\n\n', 'somme 10\nignorées 2'], ['1\n', 'somme 1\nignorées 0']], R`
fun main() {
    val valeurs = generateSequence(::readLine).map { it.trim().toIntOrNull() }.toList()
    println("somme §{valeurs.filterNotNull().sum()}")
    println("ignorées §{valeurs.count { it == null }}")
}`, '`toIntOrNull` renvoie `null` au lieu de lever `NumberFormatException`. `filterNotNull` transforme une `List<Int?>` en `List<Int>`.'),
    kt('sequence', 2, 'Une suite infinie, prise à la demande', 'Lisez n. Affichez les n premiers nombres de Fibonacci (0, 1, 1, 2…) avec `generateSequence` ou `sequence`.',
      [['7\n', '0 1 1 2 3 5 8'], ['1\n', '0']], R`
fun main() {
    val fibo = sequence {
        var a = 0L
        var b = 1L
        while (true) {
            yield(a)
            val c = a + b
            a = b
            b = c
        }
    }
    println(fibo.take(readln().toInt()).joinToString(" "))
}`, 'Une `Sequence` calcule un élément quand on le demande : la boucle infinie ne pose aucun problème. Sur une grande liste, elle évite aussi les copies intermédiaires de `map` et `filter`.'),
    kt('operateur', 2, 'Surcharger des opérateurs', 'Créez une `data class Vecteur(val x: Int, val y: Int)` avec `+`, `*` (par un entier) et `-` devant. Lisez `x1 y1 x2 y2`, puis affichez la somme, le premier multiplié par 3, et l\'opposé du second.',
      [['1 2 3 4\n', 'Vecteur(x=4, y=6)\nVecteur(x=3, y=6)\nVecteur(x=-3, y=-4)'], ['0 0 1 1\n', 'Vecteur(x=1, y=1)\nVecteur(x=0, y=0)\nVecteur(x=-1, y=-1)']], R`
data class Vecteur(val x: Int, val y: Int) {
    operator fun plus(o: Vecteur) = Vecteur(x + o.x, y + o.y)
    operator fun times(k: Int) = Vecteur(x * k, y * k)
    operator fun unaryMinus() = Vecteur(-x, -y)
}

fun main() {
    val (a, b, c, d) = readln().split(" ").map { it.toInt() }
    val u = Vecteur(a, b)
    val v = Vecteur(c, d)
    println(u + v)
    println(u * 3)
    println(-v)
}`, 'Chaque opérateur correspond à un nom de fonction (`plus`, `times`, `get`, `contains`…). À réserver aux types où le sens est évident.'),
    kt('enum', 2, 'Une énumération avec des données', 'Créez `enum class Planete(val gravite: Double)` : TERRE 9.8, LUNE 1.6, MARS 3.7. Lisez une masse entière ; affichez pour chaque planète `NOM poids`, le poids étant arrondi à l\'entier inférieur.',
      [['10\n', 'TERRE 98\nLUNE 16\nMARS 37'], ['100\n', 'TERRE 980\nLUNE 160\nMARS 370']], R`
enum class Planete(val gravite: Double) {
    TERRE(9.8), LUNE(1.6), MARS(3.7);

    fun poids(masse: Int): Int = (masse * gravite + 1e-9).toInt()
}

fun main() {
    val m = readln().toInt()
    Planete.entries.forEach { println("§{it.name} §{it.poids(m)}") }
}`, 'Une constante d\'énumération est un objet : elle peut porter des données et des méthodes. Le petit ajout évite qu\'un calcul en virgule flottante donne 36,999.'),
    kt('delegation', 3, 'Déléguer avec by', 'Une interface `Depot` a une méthode `lire(cle: String): String`. `DepotLent` renvoie la clé en majuscules. Écrivez un `DepotEnCache(private val source: Depot) : Depot by source` qui retient les réponses. Pour chaque clé lue, affichez la valeur, puis `appels N` à la fin (nombre d\'appels au dépôt lent).',
      [['a\nb\na\n', 'A\nB\nA\nappels 2'], ['x\nx\nx\n', 'X\nX\nX\nappels 1']], R`
interface Depot {
    fun lire(cle: String): String
}

class DepotLent : Depot {
    var appels = 0
    override fun lire(cle: String): String { appels++; return cle.uppercase() }
}

class DepotEnCache(private val source: Depot) : Depot by source {
    private val cache = mutableMapOf<String, String>()
    override fun lire(cle: String) = cache.getOrPut(cle) { source.lire(cle) }
}

fun main() {
    val lent = DepotLent()
    val depot: Depot = DepotEnCache(lent)
    generateSequence(::readLine).forEach { println(depot.lire(it)) }
    println("appels §{lent.appels}")
}`, '`by source` transmet toutes les méthodes de l\'interface à `source` ; on ne réécrit que celle qui change. C\'est le motif « décorateur », sans code répétitif.'),
    kt('lazy', 2, 'Calculer au premier usage', 'Une classe `Rapport` a une propriété `val contenu by lazy { … }` qui affiche `calcul` puis renvoie `prêt`. Lisez un entier n et lisez `contenu` n fois en l\'affichant. Terminez par `fin`.',
      [['2\n', 'calcul\nprêt\nprêt\nfin'], ['0\n', 'fin']], R`
class Rapport {
    val contenu: String by lazy {
        println("calcul")
        "prêt"
    }
}

fun main() {
    val r = Rapport()
    repeat(readln().toInt()) { println(r.contenu) }
    println("fin")
}`, 'Le bloc s\'exécute **une fois**, et seulement si on lit la propriété. Utile pour une connexion ou un gros fichier.'),
    kt('fabrique', 2, 'Valider avec une fabrique', 'Un `Email` ne doit exister que s\'il est valable (un `@`, puis un point plus loin). Rendez le constructeur privé et écrivez `companion object { fun creer(s: String): Email? }`. Pour chaque ligne, affichez `ok : domaine` ou `invalide`.',
      [['a@b.fr\nrate\n', 'ok : b.fr\ninvalide'], ['x@y\n', 'invalide']], R`
class Email private constructor(val valeur: String) {
    val domaine get() = valeur.substringAfter("@")

    companion object {
        private val forme = Regex("[^@\\s]+@[^@\\s]+\\.[^@\\s.]+")
        fun creer(s: String): Email? = if (forme.matches(s)) Email(s) else null
    }
}

fun main() = generateSequence(::readLine).forEach { l ->
    println(Email.creer(l)?.let { "ok : §{it.domaine}" } ?: "invalide")
}`, 'Impossible de fabriquer un `Email` faux : le reste du programme n\'a plus à vérifier. `?.let { … } ?: …` traite les deux cas en une ligne.'),
    kt('runcatching', 3, 'Transformer une exception en résultat', 'Chaque ligne vaut `a/b`. Affichez le quotient entier. Avec `runCatching`, affichez `division par zéro` pour une `ArithmeticException` et `illisible` pour toute autre erreur.',
      [['8/2\n1/0\nabc\n', '4\ndivision par zéro\nillisible'], ['9/4\n', '2']], R`
fun main() = generateSequence(::readLine).forEach { l ->
    val texte = runCatching {
        val (a, b) = l.split("/").map { it.toInt() }
        a / b
    }.fold(
        onSuccess = { "§it" },
        onFailure = { if (it is ArithmeticException) "division par zéro" else "illisible" },
    )
    println(texte)
}`, '`Result` porte soit une valeur, soit l\'erreur. Dans une coroutine, évitez `runCatching` autour d\'un appel suspendu : il avalerait aussi l\'annulation.'),
    kt('fold', 2, 'Réduire avec fold', 'Lisez des mots sur une ligne. En une seule passe avec `fold`, affichez la longueur totale et le mot le plus long, séparés par une espace.',
      [['le chat dort\n', '10 chat'], ['a\n', '1 a']], R`
fun main() {
    val (total, long) = readln().split(" ").fold(0 to "") { (n, l), m ->
        (n + m.length) to (if (m.length > l.length) m else l)
    }
    println("§total §long")
}`, '`fold` part d\'une valeur initiale et accumule. `reduce` part du premier élément, et échoue sur une liste vide.'),
    ko('egalites', 1, 'Deux sortes d\'égalité', R`
data class P(val x: Int)

fun main() {
    val a = P(1)
    val b = P(1)
    println("§{a == b} §{a === b}")
}`, 'true false', '`==` appelle `equals` (le contenu). `===` compare l\'objet lui-même. En Java, c\'est `==` qui compare les objets : attention en passant de l\'un à l\'autre.'),
    ko('vue', 3, 'Une liste en lecture seule peut changer', R`
fun main() {
    val m = mutableListOf(1, 2)
    val l: List<Int> = m
    val copie = m.toList()
    m.add(3)
    println("§{l.size} §{copie.size}")
}`, '3 2', '`List` interdit de modifier **par cette variable**, mais l\'objet reste le même. Exposez `m.toList()` pour une vraie copie.'),
    ko('portee', 2, 'Ce que renvoient let, apply et also', R`
fun main() {
    val a = "abc".let { it.length }
    val b = StringBuilder().apply { append("x"); append("y") }
    val c = "abc".also { println("vu §it") }
    println("§a §b §c")
}`, 'vu abc\n3 xy abc', '`let` renvoie le résultat du bloc ; `apply` et `also` renvoient l\'objet de départ.'),
    ko('paresse', 3, 'Liste ou séquence : l\'ordre des opérations', R`
fun main() {
    listOf(1, 2, 3).map { print("m§it "); it }.first { print("f§it "); it == 1 }
    println()
    sequenceOf(1, 2, 3).map { print("m§it "); it }.first { print("f§it "); it == 1 }
    println()
}`, 'm1 m2 m3 f1\nm1 f1', 'Une liste traite **tout** à chaque étape. Une séquence fait passer les éléments un par un, et s\'arrête dès qu\'elle a trouvé.'),
    ko('defauts', 1, 'Arguments nommés et par défaut', R`
fun prix(ht: Int, tva: Int = 20, remise: Int = 0) = ht + ht * tva / 100 - remise

fun main() {
    println(prix(100))
    println(prix(100, remise = 5))
    println(prix(remise = 10, ht = 200, tva = 10))
}`, '120\n115\n210', 'Les arguments nommés se donnent dans n\'importe quel ordre : plus besoin de quatre versions de la même fonction.'),
    ko('when-plages', 1, 'when avec des plages', R`
fun f(x: Any) = when (x) {
    in 1..9 -> "chiffre"
    is String -> "texte de §{x.length}"
    0, 10 -> "limite"
    else -> "autre"
}

fun main() = println(listOf(5, "abc", 10, 2.5).joinToString(" | ") { f(it) })`, 'chiffre | texte de 3 | limite | autre', 'Après `is String`, `x` est déjà converti : `x.length` est accepté.'),
    ko('retour-lambda', 3, 'Sortir d\'un forEach', R`
fun f() {
    listOf(1, 2, 3).forEach {
        if (it == 2) return@forEach
        print("§it ")
    }
    print("A ")
    listOf(1, 2, 3).forEach {
        if (it == 2) return
        print("§it ")
    }
    print("B ")
}

fun main() = f()`, '1 3 A 1', '`return@forEach` passe à l\'élément suivant. `return` seul quitte la **fonction** `f` : « B » ne s\'affiche jamais.'),
    q('lateinit', 2, 'lateinit ou lazy ?', 'Une vue Android est créée dans `onCreate`, bien après le constructeur. Comment déclarer la propriété non nulle ?', ['`lateinit var vue: TextView`', '`val vue: TextView = null`', '`const val vue: TextView`', '`var vue: TextView by lazy()`'], 'Lire une propriété `lateinit` avant de l\'avoir remplie lève `UninitializedPropertyAccessException`. `lazy` convient quand on sait déjà **comment** la calculer.'),
    q('portee-coroutine', 3, 'Où lancer une coroutine ?', 'Dans un `ViewModel` Android, pourquoi préférer `viewModelScope.launch` à `GlobalScope.launch` ?', ['Le travail s\'arrête quand l\'écran est détruit', 'Le travail s\'exécute sur un processeur plus rapide que les autres', 'Les exceptions y sont toujours ignorées sans bruit', 'Le code devient synchrone et donc plus simple'], 'Une coroutine globale continue après la fermeture de l\'écran : mémoire gardée, réseau utilisé pour rien.'),
    q('dispatchers', 3, 'Choisir le bon Dispatcher', 'Une lecture de gros fichier fige l\'interface. Que faire ?', ['L\'entourer de `withContext(Dispatchers.IO)`', 'L\'entourer de `runBlocking` sur le fil principal', 'Ajouter `suspend` devant la fonction, sans autre changement', 'La lancer dans `Dispatchers.Main`'], '`suspend` seul ne change pas de fil d\'exécution. `Dispatchers.IO` : attentes. `Dispatchers.Default` : calculs.'),
    q('data-tableau', 3, 'Une data class avec un tableau', 'Deux `data class Image(val pixels: IntArray)` au même contenu ne sont pas égales. Pourquoi ?', ['`equals` compare la référence du tableau, pas son contenu', 'Les `data class` n\'ont pas de méthode `equals` par défaut', '`IntArray` ne peut contenir que des valeurs nulles', 'Il manque le mot-clé `operator` devant la classe'], 'Utilisez `List<Int>`, ou écrivez `equals` avec `contentEquals`.'),
  ]);

  // ===================================================================== Dart
  const da = io('dart'), dao = o('dart');
  RD.extend('dart-lang', [
    da('stock', 1, 'Un stock avec Map.update', 'Chaque ligne vaut `article quantité`. Affichez le total par article, trié par nom : `article: total`.',
      [['vis 10\nclou 5\nvis 3\n', 'clou: 5\nvis: 13'], ['a 1\n', 'a: 1']], R`
import 'dart:io';

void main() {
  final stock = <String, int>{};
  String? l;
  while ((l = stdin.readLineSync()) != null) {
    final m = l!.split(' ');
    stock.update(m[0], (v) => v + int.parse(m[1]), ifAbsent: () => int.parse(m[1]));
  }
  for (final cle in stock.keys.toList()..sort()) {
    print('§cle: §{stock[cle]}');
  }
}`, '`update` avec `ifAbsent` gère les deux cas. `..sort()` renvoie la liste, alors que `.sort()` ne renvoie rien.'),
    da('scellee', 2, 'Des états d\'écran en classes scellées', 'Chaque ligne vaut `chargement`, `ok N` ou `erreur texte`. Modélisez-les avec `sealed class Etat` et une expression `switch`. Affichez `…`, `N élément(s)` ou `Erreur : texte`.',
      [['chargement\nok 3\nerreur réseau\n', '…\n3 élément(s)\nErreur : réseau'], ['ok 0\n', '0 élément(s)']], R`
import 'dart:convert';
import 'dart:io';

sealed class Etat {}
class Chargement extends Etat {}
class Succes extends Etat { final int n; Succes(this.n); }
class Erreur extends Etat { final String texte; Erreur(this.texte); }

Etat lire(String l) {
  final m = l.split(' ');
  return switch (m[0]) {
    'ok' => Succes(int.parse(m[1])),
    'erreur' => Erreur(m.skip(1).join(' ')),
    _ => Chargement(),
  };
}

String afficher(Etat e) => switch (e) {
  Chargement() => '…',
  Succes(:final n) => '§n élément(s)',
  Erreur(:final texte) => 'Erreur : §texte',
};

void main() {
  String? l;
  while ((l = stdin.readLineSync(encoding: utf8)) != null) {
    print(afficher(lire(l!)));
  }
}`, 'C\'est la base d\'un écran Flutter solide : le compilateur refuse d\'oublier un état. `Succes(:final n)` vérifie le type et extrait le champ. Sous Windows, `encoding: utf8` est nécessaire pour lire correctement les accents.'),
    da('generateur', 2, 'Un générateur sync*', 'Lisez n. Avec une fonction `Iterable<int> diviseurs(int n) sync*`, affichez les diviseurs de n sur une ligne, puis leur somme.',
      [['12\n', '1 2 3 4 6 12\n28'], ['7\n', '1 7\n8']], R`
import 'dart:io';

Iterable<int> diviseurs(int n) sync* {
  for (var d = 1; d <= n; d++) {
    if (n % d == 0) yield d;
  }
}

void main() {
  final l = diviseurs(int.parse(stdin.readLineSync()!)).toList();
  print(l.join(' '));
  print(l.fold<int>(0, (s, x) => s + x));
}`, '`sync*` produit un `Iterable` calculé à la demande ; `async*` produirait un `Stream`.'),
    da('future-wait', 2, 'Charger en parallèle', 'Pour chaque nombre de la ligne, une fonction asynchrone attend `n` millisecondes et renvoie `n * 10`. Chargez-les **ensemble** avec `Future.wait` et affichez les résultats dans l\'ordre de départ.',
      [['30 10 20\n', '300 100 200'], ['1\n', '10']], R`
import 'dart:io';

Future<int> charger(int n) async {
  await Future.delayed(Duration(milliseconds: n));
  return n * 10;
}

Future<void> main() async {
  final l = stdin.readLineSync()!.split(' ').map(int.parse);
  final r = await Future.wait(l.map(charger));
  print(r.join(' '));
}`, 'La durée totale est celle du plus lent, pas la somme. Si un seul échoue, `Future.wait` échoue : gérez l\'erreur dans `charger` pour garder les autres.'),
    da('flux', 3, 'Transformer un flux', 'Transformez les lignes lues en `Stream<int>`, gardez les nombres positifs, puis émettez la somme courante après chacun avec une fonction `async*`. Affichez chaque somme.',
      [['3\n-1\n4\n', '3\n7'], ['5\n5\n5\n', '5\n10\n15']], R`
import 'dart:convert';
import 'dart:io';

Stream<int> cumul(Stream<int> source) async* {
  var s = 0;
  await for (final x in source) {
    s += x;
    yield s;
  }
}

Future<void> main() async {
  final nombres = stdin
      .transform(utf8.decoder)
      .transform(const LineSplitter())
      .where((l) => l.trim().isNotEmpty)
      .map(int.parse)
      .where((n) => n > 0);
  await cumul(nombres).forEach(print);
}`, 'Un `Stream` est une suite de valeurs qui arrivent **dans le temps** : clics, messages, position GPS. Dans Flutter, `StreamBuilder` l\'affiche.'),
    da('json', 2, 'Du JSON vers un objet', 'L\'entrée est un tableau JSON d\'objets `{"nom": …, "prix": …}`. Écrivez une classe `Produit` avec un constructeur `factory Produit.fromJson`. Affichez `nom (prix)` pour chacun, le moins cher d\'abord.',
      [['[{"nom":"scie","prix":25},{"nom":"vis","prix":3}]\n', 'vis (3)\nscie (25)'], ['[{"nom":"a","prix":1}]\n', 'a (1)']], R`
import 'dart:convert';
import 'dart:io';

class Produit {
  final String nom;
  final int prix;
  const Produit(this.nom, this.prix);
  factory Produit.fromJson(Map<String, dynamic> j) => Produit(j['nom'] as String, j['prix'] as int);
}

void main() {
  final brut = jsonDecode(stdin.readLineSync()!) as List;
  final l = brut.map((e) => Produit.fromJson(e as Map<String, dynamic>)).toList()
    ..sort((a, b) => a.prix.compareTo(b.prix));
  for (final p in l) {
    print('§{p.nom} (§{p.prix})');
  }
}`, 'Tout le reste de l\'application manipule des `Produit`, jamais des `Map`. Une faute de frappe dans une clé ne se cache plus que dans `fromJson`.'),
    da('cascade', 1, 'La notation en cascade', 'Lisez des nombres sur une ligne. En une seule expression avec `..`, créez la liste, triez-la et retirez le dernier élément. Affichez-la.',
      [['3 1 2\n', '[1, 2]'], ['5 5\n', '[5]']], R`
import 'dart:io';

void main() {
  final l = stdin.readLineSync()!.split(' ').map(int.parse).toList()
    ..sort()
    ..removeLast();
  print(l);
}`, '`..` appelle la méthode puis renvoie l\'**objet**, pas le résultat de la méthode. Très utilisé pour configurer un `Paint` ou un contrôleur.'),
    da('egalite', 3, 'Des objets utilisables dans un Set', 'Chaque ligne vaut `x y`. Redéfinissez `==` et `hashCode` d\'une classe `Point`, puis affichez le nombre de points différents.',
      [['1 2\n1 2\n2 1\n', '2'], ['0 0\n', '1']], R`
import 'dart:io';

class Point {
  final int x, y;
  const Point(this.x, this.y);
  @override
  bool operator ==(Object o) => o is Point && o.x == x && o.y == y;
  @override
  int get hashCode => Object.hash(x, y);
}

void main() {
  final vus = <Point>{};
  String? l;
  while ((l = stdin.readLineSync()) != null) {
    final m = l!.split(' ').map(int.parse).toList();
    vus.add(Point(m[0], m[1]));
  }
  print(vus.length);
}`, 'Sans `hashCode`, deux points égaux tombent dans des cases différentes et sont comptés deux fois. Un **record** `(int, int)` fait tout cela sans une ligne de code.'),
    da('regexp', 2, 'Extraire avec RegExp', 'Lisez un texte sur une ligne. Affichez chaque hashtag (`#mot`) sans le dièse, un par ligne, ou `aucun`.',
      [['super #soleil et #mer !\n', 'soleil\nmer'], ['rien\n', 'aucun']], R`
import 'dart:io';

void main() {
  final l = RegExp(r'#(\w+)').allMatches(stdin.readLineSync()!).map((m) => m.group(1)!).toList();
  print(l.isEmpty ? 'aucun' : l.join('\n'));
}`, 'Le `r` devant la chaîne évite de doubler les barres obliques inverses. `group(1)` contient la première parenthèse, `group(0)` tout le morceau trouvé.'),
    da('exceptions', 2, 'on, catch et finally', 'Chaque ligne doit contenir un entier compris entre 0 et 20. Levez `RangeError` hors limites. Affichez la note, `illisible` pour une `FormatException` et `hors limites` pour une `RangeError`. À la fin de chaque ligne traitée, comptez-la dans un `finally`, puis affichez `N lignes`.',
      [['12\nabc\n25\n', '12\nillisible\nhors limites\n3 lignes'], ['0\n', '0\n1 lignes']], R`
import 'dart:io';

int note(String s) {
  final n = int.parse(s);
  if (n < 0 || n > 20) throw RangeError.range(n, 0, 20);
  return n;
}

void main() {
  var lignes = 0;
  String? l;
  while ((l = stdin.readLineSync()) != null) {
    try {
      print(note(l!));
    } on FormatException {
      print('illisible');
    } on RangeError {
      print('hors limites');
    } finally {
      lignes++;
    }
  }
  print('§lignes lignes');
}`, '`on Type` choisit l\'exception, `catch (e, pile)` la récupère. Un `catch` seul attrape tout, y compris vos propres erreurs de programmation.'),
    da('minuteur', 3, 'Attendre que l\'utilisateur ait fini de taper', 'L\'entrée contient des lignes `délai texte` : on attend `délai` ms, puis l\'utilisateur a tapé `texte`. Une recherche n\'est lancée que si rien ne se passe pendant 100 ms. Affichez les textes recherchés.',
      [['0 c\n10 ch\n10 chat\n300 chien\n', 'chat\nchien'], ['0 a\n', 'a']], R`
import 'dart:async';
import 'dart:io';

Future<void> main() async {
  Timer? minuteur;
  String? l;
  while ((l = stdin.readLineSync()) != null) {
    final i = l!.indexOf(' ');
    await Future.delayed(Duration(milliseconds: int.parse(l.substring(0, i))));
    final texte = l.substring(i + 1);
    minuteur?.cancel();
    minuteur = Timer(const Duration(milliseconds: 100), () => print(texte));
  }
}`, 'Cette technique (« debounce ») évite une requête par lettre tapée. Dans un widget, annulez aussi le minuteur dans `dispose()`.'),
    da('generique', 2, 'Un cache générique', 'Écrivez `class Cache<K, V>` avec une taille maximale : quand il est plein, l\'entrée la plus **ancienne** part. Première ligne : la taille. Puis `cle valeur` par ligne. Affichez les clés restantes, séparées par des espaces.',
      [['2\na 1\nb 2\nc 3\n', 'b c'], ['3\nx 1\ny 2\n', 'x y'], ['2\na 1\nb 2\na 3\nc 4\n', 'a c']], R`
import 'dart:io';

class Cache<K, V> {
  final int taille;
  final _m = <K, V>{};
  Cache(this.taille);
  void met(K cle, V valeur) {
    _m.remove(cle);
    _m[cle] = valeur;
    if (_m.length > taille) _m.remove(_m.keys.first);
  }
  Iterable<K> get cles => _m.keys;
}

void main() {
  final c = Cache<String, int>(int.parse(stdin.readLineSync()!));
  String? l;
  while ((l = stdin.readLineSync()) != null) {
    final m = l!.split(' ');
    c.met(m[0], int.parse(m[1]));
  }
  print(c.cles.join(' '));
}`, 'Une `Map` Dart garde l\'ordre d\'insertion : retirer puis remettre une clé la place à la fin. Le `_` rend le champ privé au **fichier**, pas à la classe.'),
    dao('collection-if', 1, 'if et for dans une liste', R`
void main() {
  final admin = false;
  final l = ['accueil', if (admin) 'réglages', for (var i = 1; i <= 2; i++) 'page §i', ...['aide']];
  print(l);
}`, '[accueil, page 1, page 2, aide]', 'Très utile dans Flutter pour construire une liste de widgets sans variable intermédiaire.'),
    dao('evenements', 3, 'L\'ordre de la boucle d\'événements', R`
import 'dart:async';

void main() {
  print('1');
  Future(() => print('4'));
  scheduleMicrotask(() => print('3'));
  Future.value().then((_) => print('3b'));
  print('2');
}`, '1\n2\n3\n3b\n4', 'D\'abord tout le code en cours, puis les micro-tâches (`scheduleMicrotask`, `then`), puis les événements (`Future(…)`, minuteurs, clics).'),
    dao('const-identique', 2, 'const partage le même objet', R`
class P { final int x; const P(this.x); }

void main() {
  print(identical(const P(1), const P(1)));
  print(identical(P(1), P(1)));
}`, 'true\nfalse', 'Deux objets `const` identiques n\'existent qu\'une fois. Flutter saute la reconstruction d\'un widget `const` : c\'est gratuit et efficace.'),
    dao('final-liste', 2, 'final n\'est pas immuable', R`
void main() {
  final l = [1, 2];
  l.add(3);
  print(l);
  final fige = List.unmodifiable(l);
  try { (fige as List).add(4); } on UnsupportedError { print('refusé'); }
}`, '[1, 2, 3]\nrefusé', '`final` interdit de réaffecter la variable, pas de modifier l\'objet.'),
    dao('division', 1, 'Trois divisions', R`
void main() {
  print(7 / 2);
  print(7 ~/ 2);
  print(-7 % 3);
}`, '3.5\n3\n2', '`/` donne toujours un `double`. `~/` est la division entière. Le reste `%` n\'est jamais négatif en Dart (en Java et en C, il vaudrait -1).'),
    dao('ordre-await', 2, 'Ce qu\'await suspend', R`
Future<void> tache() async {
  print('B');
  await Future.delayed(Duration.zero);
  print('D');
}

Future<void> main() async {
  print('A');
  final f = tache();
  print('C');
  await f;
  print('E');
}`, 'A\nB\nC\nD\nE', 'Une fonction `async` s\'exécute **tout de suite** jusqu\'à son premier `await`, puis rend la main.'),
    dao('motifs', 2, 'Déstructurer une map', R`
void main() {
  final json = {'nom': 'Awa', 'notes': [12, 15]};
  if (json case {'nom': String nom, 'notes': [int a, int b]}) {
    print('§nom §{a + b}');
  }
  final (x, y) = (3, 4);
  print(x * y);
}`, 'Awa 27\n12', 'Le motif vérifie la forme **et** extrait les valeurs, sans `as`. Si la forme ne correspond pas, le bloc est ignoré.'),
    q('isolate', 3, 'Un calcul qui fige l\'écran', 'Dans Flutter, l\'analyse d\'un fichier JSON de 20 Mo fait sauter les animations, même avec `async`. Que faire ?', ['Utiliser `compute` ou `Isolate.run`', 'Ajouter plusieurs `await` dans la boucle', 'Entourer le calcul de `setState`', 'Déclarer la fonction `static final`'], '`async` n\'aide que pour **attendre**. Un calcul occupe le fil unique : il faut un autre isolat, qui a sa propre mémoire.'),
    q('mounted', 3, 'setState après la fermeture', 'Erreur « setState() called after dispose() » après un appel réseau. Quelle ligne ajouter après l\'`await` ?', ['`if (!mounted) return;`', '`setState(() {});`', '`dispose();`', '`await super.initState();`'], 'L\'utilisateur a quitté l\'écran pendant l\'attente. Même précaution avant d\'utiliser `context`.'),
    q('pubspec', 1, 'Une version qui commence par ^', 'Dans `pubspec.yaml`, que permet `http: ^1.2.0` ?', ['Toute version de 1.2.0 à 2.0.0 exclue', 'Seulement la version 1.2.0 exactement', 'Toute version supérieure, y compris 5.0.0', 'Les versions antérieures à 1.2.0'], 'Un changement du premier nombre annonce une rupture. `pubspec.lock` retient la version réellement installée : versionnez-le pour une application.'),
    q('late', 2, 'Le mot-clé late', 'Que se passe-t-il si on lit une variable `late String nom;` avant de lui donner une valeur ?', ['Une `LateInitializationError` à l\'exécution', 'Elle vaut une chaîne vide par défaut', 'Le compilateur refuse toujours le programme', 'Elle vaut `null` jusqu\'à la première écriture'], '`late` est une promesse faite au compilateur. Si vous n\'êtes pas certain de la tenir, préférez `String?`.'),
  ]);
})();
