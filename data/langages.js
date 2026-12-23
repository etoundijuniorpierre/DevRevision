/* Modules propres à chaque langage (en plus des ≈ 180 problèmes de logique communs) :
 * Kotlin, C#, Go, Rust, C, C++. Questions de cours et « que affiche ce programme ? ».
 */
(function () {
  const R = String.raw;
  const D = '$';
  const Q = (title, lvl, q, opts, ans, explain) => ({ title, lvl, q, opts, ans, explain });
  const T = (lang) => (title, lvl, q, code, ans, explain) => ({ kind: 'text', title, lvl, q, code, codeLang: lang, ans: [].concat(ans), explain });

  // =====================================================================
  const kt = T('kotlin');
  RD.module({
    id: 'kotlin-lang', track: 'mobile', title: 'Kotlin : le langage en profondeur', lang: 'kotlin',
    intro: 'Kotlin est le langage officiel d\'Android et un excellent langage backend (Spring, Ktor). Concis, sûr face à `null`, 100 % compatible Java.',
    exercises: [
      Q('val ou var', 1, 'Quelle est la différence entre `val` et `var` ?', ['Aucune', '`val` : référence non réassignable (comme `final` en Java) ; `var` : réassignable', '`var` est plus rapide', '`val` est réservé aux nombres'], 1, 'Règle : `val` par défaut, `var` seulement si nécessaire.'),
      Q('Sûreté face à null', 1, 'Que signifie le type `String?` ?', ['Une chaîne optionnelle dans une fonction', 'Une chaîne qui **peut** valoir `null` ; le compilateur oblige à gérer ce cas', 'Une chaîne vide', 'Une erreur de syntaxe'], 1, 'Un `String` (sans `?`) ne peut jamais être `null` : finies les `NullPointerException` surprises.'),
      kt('Appel sûr et Elvis', 1, 'Qu\'affiche ce programme ?', R`val nom: String? = null
println(nom?.length ?: 0)`, '0', '`?.` renvoie `null` si l\'objet est `null` ; `?:` (Elvis) fournit une valeur par défaut.'),
      kt('Gabarits de chaînes', 1, 'Qu\'affiche ce programme ?', R`val a = 3
val b = 4
println("$a + $b = ${D}{a + b}")`, '3 + 4 = 7', ''),
      kt('when', 1, 'Qu\'affiche ce programme ?', R`val note = 14
val mention = when {
    note >= 16 -> "Très bien"
    note >= 14 -> "Bien"
    note >= 12 -> "Assez bien"
    else -> "Passable"
}
println(mention)`, 'Bien', '`when` est une **expression** : il renvoie une valeur. La première branche vraie gagne.'),
      kt('Intervalles', 1, 'Qu\'affiche ce programme ?', R`var s = 0
for (i in 1..10 step 3) s += i
println(s)`, '22', '1, 4, 7, 10 → 22. `1 until 10` exclut 10 ; `10 downTo 1` descend.'),
      kt('Classes de données', 2, 'Qu\'affiche ce programme ?', R`data class Point(val x: Int, val y: Int)

val a = Point(1, 2)
val b = a.copy(y = 5)
println(a == Point(1, 2))
println(b)`, 'true\nPoint(x=1, y=5)', 'Une `data class` génère `equals`, `hashCode`, `toString` et `copy`. Le `==` de Kotlin compare le **contenu** (il appelle `equals`).'),
      kt('Collections fonctionnelles', 2, 'Qu\'affiche ce programme ?', R`val nombres = listOf(1, 2, 3, 4, 5, 6)
println(nombres.filter { it % 2 == 0 }.map { it * it }.sum())`, '56', '4 + 16 + 36. `it` est le nom implicite du paramètre d\'une lambda à un argument.'),
      kt('groupBy', 2, 'Qu\'affiche ce programme ?', R`val mots = listOf("chat", "chien", "ours", "cerf")
println(mots.groupBy { it.first() }.mapValues { it.value.size })`, '{c=3, o=1}', ''),
      kt('Fonctions d\'extension', 2, 'Qu\'affiche ce programme ?', R`fun String.crier() = uppercase() + "!"

println("bonjour".crier())`, 'BONJOUR!', 'On ajoute une méthode à une classe existante sans en hériter.'),
      kt('let et apply', 3, 'Qu\'affiche ce programme ?', R`val sb = StringBuilder().apply {
    append("a")
    append("b")
}
val n = sb.toString().let { it.length * 10 }
println(n)`, '20', '`apply` configure l\'objet et le renvoie (`this`) ; `let` transforme une valeur (`it`) et renvoie le résultat du bloc.'),
      Q('Classes scellées', 3, 'À quoi sert une `sealed class` (ou `sealed interface`) ?', ['À chiffrer une classe', 'À définir une hiérarchie **fermée** : le `when` sur ses sous-types est vérifié exhaustif par le compilateur', 'À empêcher l\'instanciation', 'À rendre une classe immuable'], 1, '´´´kotlin\nsealed interface Etat\nobject Chargement : Etat\ndata class Succes(val donnees: List<String>) : Etat\ndata class Erreur(val message: String) : Etat\n´´´\nTrès utilisé pour l\'état d\'un écran Android.'),
      Q('Coroutines', 2, 'Que permettent les **coroutines** Kotlin (`suspend`, `launch`, `async`) ?', ['Du calcul GPU', 'D\'écrire du code asynchrone (réseau, base) de façon séquentielle et lisible, sans bloquer le fil principal de l\'interface', 'De créer des classes', 'De compiler en JavaScript'], 1, '´´´kotlin\nsuspend fun chargerProfil(): Profil = api.profil()   // ne bloque pas le thread\n´´´'),
      Q('object', 2, 'Que déclare le mot-clé `object` ?', ['Une interface', 'Un **singleton** : une classe avec une seule instance, créée à la première utilisation', 'Un objet JSON', 'Une variable'], 1, '`companion object` sert pour les membres « statiques » d\'une classe.'),
      Q('Jetpack Compose', 2, 'Qu\'est-ce que **Jetpack Compose** ?', ['Un outil de compression', 'Le framework d\'interface **déclaratif** moderne d\'Android : on décrit l\'écran avec des fonctions `@Composable` qui se redessinent quand l\'état change', 'Un gestionnaire de paquets', 'Un émulateur'], 1, 'Même philosophie que React ou Flutter.'),
      Q('Kotlin Multiplatform', 3, 'Que permet **Kotlin Multiplatform** ?', ['De compiler en Python', 'De partager la logique métier (réseau, données, règles) entre Android, iOS, web et serveur, tout en gardant des interfaces natives', 'D\'écrire du CSS', 'Rien de plus que Java'], 1, ''),
    ],
  });

  // =====================================================================
  const cs = T('csharp');
  RD.module({
    id: 'csharp-lang', track: 'backend', title: 'C# et .NET en profondeur', lang: 'csharp',
    intro: 'C# est le langage de .NET : applications web (ASP.NET Core), bureau, jeux (Unity), cloud Azure. Typage fort, LINQ, async/await.',
    exercises: [
      cs('Interpolation', 1, 'Qu\'affiche ce programme ?', R`int a = 7, b = 2;
Console.WriteLine($"{a} / {b} = {a / b}");`, '7 / 2 = 3', 'Division entière entre deux `int`.'),
      cs('var et types', 1, 'Qu\'affiche ce programme ?', R`var x = 5;
var y = 2.0;
Console.WriteLine(x / y);`, ['2.5', '2,5'], '`var` laisse le compilateur déduire le type (ici `int` et `double`), le typage reste statique. (L\'affichage peut utiliser une virgule selon la culture du système.)'),
      cs('switch expression', 2, 'Qu\'affiche ce programme ?', R`int jour = 6;
string type = jour switch
{
    6 or 7 => "week-end",
    >= 1 and <= 5 => "semaine",
    _ => "invalide"
};
Console.WriteLine(type);`, 'week-end', 'Les motifs (`or`, `and`, comparaisons) rendent les conditions très lisibles.'),
      cs('LINQ', 2, 'Qu\'affiche ce programme ?', R`var notes = new List<int> { 12, 8, 15, 19, 7 };
var r = notes.Where(n => n >= 10).OrderByDescending(n => n).First();
Console.WriteLine(r);`, '19', 'LINQ (`Where`, `Select`, `OrderBy`, `GroupBy`…) est l\'équivalent des streams Java, et peut être traduit en SQL par Entity Framework.'),
      cs('LINQ : agrégats', 2, 'Qu\'affiche ce programme ?', R`var mots = new[] { "c#", "java", "go", "rust" };
Console.WriteLine(mots.Where(m => m.Length > 2).Sum(m => m.Length));`, '8', '"java" (4) + "rust" (4).'),
      cs('Types valeur et référence', 2, 'Qu\'affiche ce programme ?', R`struct P { public int X; }
class C { public int X; }

var p1 = new P { X = 1 }; var p2 = p1; p2.X = 9;
var c1 = new C { X = 1 }; var c2 = c1; c2.X = 9;
Console.WriteLine($"{p1.X} {c1.X}");`, '1 9', 'Une `struct` est **copiée** à l\'affectation ; une `class` est partagée par référence.'),
      cs('Records', 2, 'Qu\'affiche ce programme ?', R`record Personne(string Nom, int Age);

var a = new Personne("Awa", 30);
var b = a with { Age = 31 };
Console.WriteLine(a == new Personne("Awa", 30));
Console.WriteLine(b.Age);`, 'True\n31', 'Un `record` compare par valeur et se copie avec `with`, comme une `data class` Kotlin.'),
      cs('Nullable', 1, 'Qu\'affiche ce programme ?', R`string? ville = null;
Console.WriteLine(ville?.Length ?? -1);`, '-1', '`?.` et `??` : mêmes idées que Kotlin.'),
      cs('Propriétés', 2, 'Qu\'affiche ce programme ?', R`class Compte
{
    public decimal Solde { get; private set; }
    public void Deposer(decimal m) { if (m > 0) Solde += m; }
}

var c = new Compte();
c.Deposer(50); c.Deposer(-10);
Console.WriteLine(c.Solde);`, '50', 'L\'encapsulation : le solde se lit de partout mais ne se modifie que par les méthodes de la classe. `decimal` est le bon type pour l\'argent.'),
      Q('async / await', 2, 'Que fait `await` dans `var data = await http.GetStringAsync(url);` ?', ['Il bloque tout le programme', 'Il libère le thread pendant l\'attente du réseau ; la suite de la méthode reprend quand la réponse arrive', 'Il crée un nouveau processus', 'Il ignore les erreurs'], 1, 'Une méthode qui utilise `await` est marquée `async` et renvoie une `Task`.'),
      Q('using', 2, 'À quoi sert `using var fichier = File.OpenRead("x.txt");` ?', ['À importer un espace de noms', 'À libérer automatiquement la ressource (fermer le fichier) à la fin du bloc, même en cas d\'exception', 'À rendre le fichier public', 'À compresser'], 1, 'Équivalent du `try-with-resources` Java ou du `with` Python.'),
      Q('Injection de dépendances', 3, 'Dans ASP.NET Core, pourquoi écrire `builder.Services.AddScoped<IProduitService, ProduitService>();` ?', ['Pour compiler plus vite', 'Pour enregistrer le service dans le conteneur d\'**injection de dépendances** : les contrôleurs reçoivent une instance via leur constructeur, ce qui facilite les tests et le découplage', 'Pour créer une table', 'Pour activer HTTPS'], 1, ''),
      Q('Minimal API', 2, 'Que fait `app.MapGet("/produits", () => produits);` ?', ['Il crée une base de données', 'Il déclare une route HTTP GET qui renvoie la liste en JSON', 'Il dessine une carte', 'Il lance des tests'], 1, ''),
      Q('Entity Framework', 2, 'Qu\'est-ce qu\'Entity Framework Core ?', ['Un moteur de jeu', 'L\'ORM de .NET : classes C# ↔ tables, requêtes LINQ traduites en SQL, migrations', 'Un serveur web', 'Un framework CSS'], 1, ''),
      Q('Où est utilisé C# ?', 1, 'Lequel de ces domaines n\'est **pas** un usage courant de C# ?', ['Jeux vidéo avec Unity', 'API web avec ASP.NET Core', 'Applications de bureau Windows', 'Pilotes du noyau Linux'], 3, 'Les pilotes Linux s\'écrivent en C (et de plus en plus en Rust).'),
    ],
  });

  // =====================================================================
  const go = T('go');
  RD.module({
    id: 'go-lang', track: 'backend', title: 'Go en profondeur', lang: 'go',
    intro: 'Go (Google) : simple, compilé, très rapide à démarrer, conçu pour les services réseau et la concurrence. Docker, Kubernetes et Terraform sont écrits en Go.',
    exercises: [
      go('Déclaration courte', 1, 'Qu\'affiche ce programme ?', R`x := 10
x += 5
fmt.Println(x)`, '15', '`:=` déclare et initialise en déduisant le type. Une variable déclarée mais inutilisée est une **erreur de compilation**.'),
      go('Valeurs multiples', 1, 'Qu\'affiche ce programme ?', R`func divmod(a, b int) (int, int) {
    return a / b, a % b
}

q, r := divmod(17, 5)
fmt.Println(q, r)`, '3 2', ''),
      go('Gestion des erreurs', 2, 'Qu\'affiche ce programme ?', R`n, err := strconv.Atoi("12a")
if err != nil {
    fmt.Println("invalide")
} else {
    fmt.Println(n * 2)
}`, 'invalide', 'Pas d\'exceptions en Go : les fonctions renvoient une erreur qu\'on teste explicitement avec `if err != nil`.'),
      go('Slices', 2, 'Qu\'affiche ce programme ?', R`s := []int{1, 2, 3}
s = append(s, 4, 5)
fmt.Println(len(s), s[1:3])`, '5 [2 3]', '`s[1:3]` : de l\'indice 1 inclus à 3 exclu.'),
      go('Maps', 2, 'Qu\'affiche ce programme ?', R`stock := map[string]int{"stylo": 3}
v, ok := stock["gomme"]
fmt.Println(v, ok)`, '0 false', 'Une clé absente donne la valeur zéro du type ; le second retour indique si elle existait.'),
      go('Une seule boucle', 1, 'Qu\'affiche ce programme ?', R`s := 0
for i := 1; i <= 4; i++ {
    s += i * i
}
fmt.Println(s)`, '30', 'Go n\'a que `for` (qui sert aussi de `while` : `for cond { }`).'),
      go('Structures et méthodes', 2, 'Qu\'affiche ce programme ?', R`type Rect struct{ L, H int }

func (r Rect) Aire() int { return r.L * r.H }

fmt.Println(Rect{L: 3, H: 4}.Aire())`, '12', 'Pas de classes : des structures et des méthodes attachées à des types.'),
      go('Récepteur pointeur', 3, 'Qu\'affiche ce programme ?', R`type Compteur struct{ n int }

func (c Compteur) IncValeur()    { c.n++ }
func (c *Compteur) IncPointeur() { c.n++ }

c := Compteur{}
c.IncValeur()
c.IncPointeur()
fmt.Println(c.n)`, '1', 'Avec un récepteur valeur, la méthode travaille sur une **copie**. Pour modifier, on utilise un récepteur pointeur.'),
      go('defer', 2, 'Qu\'affiche ce programme ? (une valeur par ligne)', R`func main() {
    defer fmt.Println("c")
    defer fmt.Println("b")
    fmt.Println("a")
}`, 'a\nb\nc', '`defer` exécute l\'appel à la sortie de la fonction, dans l\'ordre **inverse** : idéal pour fermer fichiers et connexions.'),
      Q('Goroutines', 2, 'Que fait `go traiter(commande)` ?', ['Il compile la fonction', 'Il lance `traiter` dans une **goroutine** : une tâche concurrente très légère (on peut en lancer des centaines de milliers)', 'Il quitte le programme', 'Il importe un paquet'], 1, ''),
      Q('Canaux', 3, 'À quoi servent les **canaux** (`chan`) ?', ['À stocker des fichiers', 'À faire communiquer et synchroniser des goroutines en s\'envoyant des valeurs : « ne communiquez pas en partageant la mémoire, partagez la mémoire en communiquant »', 'À se connecter au réseau', 'À déclarer des constantes'], 1, '´´´go\nresultats := make(chan int)\ngo func() { resultats <- calcul() }()\nfmt.Println(<-resultats)\n´´´'),
      Q('Interfaces implicites', 3, 'Comment un type implémente-t-il une interface en Go ?', ['Avec `implements`', 'Implicitement : il suffit qu\'il possède les méthodes demandées', 'Par héritage', 'Avec une annotation'], 1, 'Exemple : tout type qui a `Read(p []byte) (int, error)` est un `io.Reader`.'),
      Q('Visibilité', 1, 'Comment rend-on une fonction accessible depuis un autre paquet ?', ['Avec `public`', 'En commençant son nom par une **majuscule** (`Calculer`) ; en minuscule, elle reste privée au paquet', 'Avec `export`', 'C\'est automatique'], 1, ''),
      Q('Déploiement', 2, 'Pourquoi Go est-il apprécié pour les conteneurs ?', ['Il a besoin d\'une machine virtuelle', 'Il produit un **binaire unique**, statique, qui démarre instantanément : une image Docker de quelques Mo suffit', 'Il est interprété', 'Il ne fonctionne que sous Windows'], 1, ''),
    ],
  });

  // =====================================================================
  const rs = T('rust');
  RD.module({
    id: 'rust-lang', track: 'systemes', title: 'Rust : propriété, emprunts et sûreté', lang: 'rust',
    intro: 'Rust offre la vitesse du C++ avec la sûreté mémoire garantie à la compilation. Le concept central : la **propriété** (ownership) et les **emprunts**.',
    exercises: [
      rs('Immuable par défaut', 1, 'Ce code compile-t-il ? Répondez `oui` ou `non`.', R`let x = 5;
x = 6;
println!("{}", x);`, 'non', 'Les variables sont immuables par défaut. Il faut `let mut x = 5;`.'),
      rs('Masquage', 1, 'Qu\'affiche ce programme ?', R`let x = 5;
let x = x * 2;
{
    let x = x + 1;
    println!("{}", x);
}
println!("{}", x);`, '11\n10', 'Le *shadowing* crée une nouvelle variable du même nom ; la portée intérieure ne modifie pas l\'extérieure.'),
      rs('Déplacement', 2, 'Ce code compile-t-il ? Répondez `oui` ou `non`.', R`let a = String::from("salut");
let b = a;
println!("{}", a);`, 'non', 'La propriété de la chaîne est **déplacée** dans `b` : `a` n\'est plus utilisable. Il n\'y a ainsi jamais deux propriétaires qui libèrent la même mémoire. Solutions : `let b = a.clone();` ou emprunter `&a`.'),
      rs('Emprunt', 2, 'Qu\'affiche ce programme ?', R`fn longueur(s: &String) -> usize { s.len() }

let s = String::from("bonjour");
let n = longueur(&s);
println!("{} {}", s, n);`, 'bonjour 7', '`&s` **prête** la chaîne sans en transférer la propriété.'),
      rs('Emprunt mutable', 2, 'Qu\'affiche ce programme ?', R`fn ajouter(v: &mut Vec<i32>) { v.push(4); }

let mut v = vec![1, 2, 3];
ajouter(&mut v);
println!("{:?}", v);`, '[1, 2, 3, 4]', 'Règle d\'or : à un instant donné, **soit** plusieurs emprunts en lecture, **soit** un seul emprunt mutable. Cela élimine les courses de données.'),
      rs('match', 1, 'Qu\'affiche ce programme ?', R`let n = 7;
let s = match n {
    0 => "zéro",
    1..=5 => "petit",
    _ => "grand",
};
println!("{}", s);`, 'grand', '`match` doit être **exhaustif** : `_` couvre tous les autres cas.'),
      rs('Option', 2, 'Qu\'affiche ce programme ?', R`let v = vec![10, 20, 30];
match v.get(5) {
    Some(x) => println!("{}", x),
    None => println!("absent"),
}`, 'absent', 'Pas de `null` en Rust : une valeur possiblement absente est une `Option<T>` (`Some` ou `None`), que le compilateur oblige à traiter.'),
      rs('Result et ?', 3, 'Qu\'affiche ce programme ?', R`fn double(s: &str) -> Result<i32, std::num::ParseIntError> {
    let n: i32 = s.parse()?;
    Ok(n * 2)
}

println!("{:?} {}", double("21"), double("x").is_err());`, 'Ok(42) true', 'L\'opérateur `?` renvoie l\'erreur à l\'appelant si l\'opération échoue : la gestion d\'erreurs est explicite et concise.'),
      rs('Itérateurs', 2, 'Qu\'affiche ce programme ?', R`let s: i32 = (1..=10).filter(|x| x % 3 == 0).map(|x| x * x).sum();
println!("{}", s);`, '126', '9 + 36 + 81. Les itérateurs Rust sont des **abstractions à coût nul** : aussi rapides qu\'une boucle écrite à la main.'),
      rs('Structures et impl', 2, 'Qu\'affiche ce programme ?', R`struct Compte { solde: i64 }

impl Compte {
    fn deposer(&mut self, m: i64) { self.solde += m; }
}

let mut c = Compte { solde: 10 };
c.deposer(5);
println!("{}", c.solde);`, '15', ''),
      Q('Traits', 2, 'Qu\'est-ce qu\'un **trait** en Rust ?', ['Une variable globale', 'Un ensemble de méthodes qu\'un type peut implémenter (comme une interface) : `impl Display for Point { … }`', 'Une macro', 'Un module'], 1, ''),
      Q('Durées de vie', 3, 'Que garantissent les **durées de vie** (`\'a`) ?', ['Que le programme ne s\'arrête jamais', 'Qu\'une référence ne survit jamais à la donnée qu\'elle désigne : pas de pointeur pendant', 'La vitesse d\'exécution', 'Le nombre de threads'], 1, ''),
      Q('Cargo', 1, 'Que fait `cargo` ?', ['Il transporte des conteneurs', 'C\'est l\'outil officiel de Rust : création de projet, compilation, dépendances (crates), tests (`cargo test`), documentation', 'Un éditeur de texte', 'Un débogueur'], 1, ''),
      Q('unsafe', 3, 'Que signifie un bloc `unsafe` ?', ['Le code sera supprimé', 'Le programmeur prend la responsabilité de certaines garanties (pointeurs bruts, appels C) que le compilateur ne peut pas vérifier ; on l\'isole et le minimise', 'Le code est plus lent', 'C\'est interdit'], 1, ''),
    ],
  });

  // =====================================================================
  const c = T('c');
  RD.module({
    id: 'c-lang', track: 'systemes', title: 'Le langage C : précision et rigueur', lang: 'c',
    intro: 'Le C est le langage des systèmes d\'exploitation, de l\'embarqué et des bibliothèques de base. Peu de mots-clés, mais aucune protection : il faut tout maîtriser. (Voir aussi le module « Compilation, mémoire et pointeurs ».)',
    exercises: [
      c('printf et formats', 1, 'Qu\'affiche ce programme ?', R`printf("%d|%5.2f|%c|%s\n", 42, 3.14159, 'A', "ok");`, '42| 3.14|A|ok', '`%5.2f` : 5 caractères au total, 2 décimales.'),
      c('Conversion implicite', 1, 'Qu\'affiche ce programme ?', R`int a = 5, b = 2;
double r1 = a / b;
double r2 = (double)a / b;
printf("%.1f %.1f\n", r1, r2);`, '2.0 2.5', 'La division est faite **avant** la conversion : il faut convertir un opérande.'),
      c('Incrémentation', 2, 'Qu\'affiche ce programme ?', R`int i = 5;
int a = i++;
int b = ++i;
printf("%d %d %d\n", a, b, i);`, '5 7 7', '`i++` renvoie l\'ancienne valeur, `++i` la nouvelle.'),
      c('Vrai et faux en C', 1, 'Qu\'affiche ce programme ?', R`int x = 0;
if (x = 3) printf("oui\n"); else printf("non\n");`, 'oui', 'Piège classique : `x = 3` est une **affectation** qui vaut 3 (donc vrai). Il fallait `x == 3`. Activez les avertissements (`-Wall`) !'),
      c('switch sans break', 2, 'Qu\'affiche ce programme ? (sur une ligne)', R`int n = 2;
switch (n) {
    case 1: printf("un ");
    case 2: printf("deux ");
    case 3: printf("trois ");
    default: printf("fin");
}`, 'deux trois fin', 'Sans `break`, l\'exécution « tombe » dans les cas suivants.'),
      c('Boucle et tableau', 1, 'Qu\'affiche ce programme ?', R`int t[5] = {3, 1, 4, 1, 5};
int max = t[0];
for (int i = 1; i < 5; i++) if (t[i] > max) max = t[i];
printf("%d\n", max);`, '5', 'En C, la taille d\'un tableau n\'est pas transmise aux fonctions : on passe toujours un pointeur **et** une longueur.'),
      c('Chaînes : copier proprement', 2, 'Qu\'affiche ce programme ?', R`char dst[6];
snprintf(dst, sizeof dst, "%s", "bonjour");
printf("%s\n", dst);`, 'bonjo', '`snprintf` tronque pour ne jamais déborder (5 caractères + `\\0`). `strcpy` aurait écrit hors du tableau.'),
      c('Pointeur de pointeur', 3, 'Qu\'affiche ce programme ?', R`int x = 1;
int *p = &x;
int **pp = &p;
**pp = 8;
printf("%d\n", x);`, '8', ''),
      c('Arithmétique de pointeurs', 2, 'Qu\'affiche ce programme ?', R`char s[] = "abcdef";
char *p = s + 2;
printf("%c%c\n", *p, *(p + 3));`, 'cf', ''),
      c('Macros', 3, 'Qu\'affiche ce programme ?', R`#define CARRE(x) x * x

printf("%d\n", CARRE(2 + 1));`, '5', 'Le préprocesseur fait un simple remplacement de texte : `2 + 1 * 2 + 1` = 5. Il fallait `#define CARRE(x) ((x) * (x))` — ou mieux, une fonction `static inline`.'),
      c('Énumérations', 1, 'Qu\'affiche ce programme ?', R`enum Couleur { ROUGE, VERT = 5, BLEU };
printf("%d %d\n", ROUGE, BLEU);`, '0 6', ''),
      Q('Fichiers d\'en-tête', 2, 'À quoi sert un fichier `.h` ?', ['À contenir le `main`', 'À déclarer les fonctions, types et constantes d\'un module, pour que d\'autres fichiers `.c` puissent les utiliser ; la définition reste dans le `.c`', 'À stocker des données', 'À compiler plus vite uniquement'], 1, 'On le protège contre la double inclusion avec `#ifndef … #define … #endif` (ou `#pragma once`).'),
      Q('Makefile', 2, 'À quoi sert un `Makefile` (ou CMake) ?', ['À éditer le code', 'À décrire comment compiler le projet et ne recompiler que les fichiers modifiés', 'À tester la mémoire', 'À déployer sur le cloud'], 1, ''),
      Q('const', 2, 'Que signifie `void afficher(const char *s)` ?', ['`s` est une constante globale', 'La fonction promet de ne pas modifier les caractères pointés par `s`', 'Le pointeur ne peut pas être nul', 'Rien'], 1, ''),
    ],
  });

  // =====================================================================
  const cpp = T('cpp');
  RD.module({
    id: 'cpp-lang', track: 'systemes', title: 'C++ moderne', lang: 'cpp',
    intro: 'C++ : performance du C avec abstractions puissantes (classes, templates, bibliothèque standard). Jeux vidéo, moteurs, finance, navigateurs. On apprend le C++ **moderne** (C++17/20) : RAII, pointeurs intelligents, conteneurs.',
    exercises: [
      cpp('vector', 1, 'Qu\'affiche ce programme ?', R`std::vector<int> v = {4, 1, 3};
v.push_back(2);
std::sort(v.begin(), v.end());
for (int x : v) std::cout << x << ' ';`, '1 2 3 4', 'Préférez `std::vector` aux tableaux C : taille dynamique, mémoire gérée automatiquement.'),
      cpp('string', 1, 'Qu\'affiche ce programme ?', R`std::string s = "Bonjour";
s += " le monde";
std::cout << s.size() << ' ' << s.substr(0, 3);`, '16 Bon', ''),
      cpp('Références', 2, 'Qu\'affiche ce programme ?', R`void doubler(int &n) { n *= 2; }

int a = 5;
doubler(a);
std::cout << a;`, '10', 'Une **référence** (`int &`) est un alias : pas besoin de manipuler des adresses comme en C.'),
      cpp('map', 2, 'Qu\'affiche ce programme ?', R`std::map<std::string, int> m;
for (auto mot : {"b", "a", "b"}) m[mot]++;
for (auto& [cle, n] : m) std::cout << cle << n << ' ';`, 'a1 b2', '`std::map` est trié par clé ; `std::unordered_map` est une table de hachage (plus rapide, non triée).'),
      cpp('auto et lambdas', 2, 'Qu\'affiche ce programme ?', R`std::vector<int> v = {1, 2, 3, 4, 5, 6};
auto n = std::count_if(v.begin(), v.end(), [](int x) { return x % 2 == 0; });
std::cout << n;`, '3', ''),
      cpp('RAII : constructeur et destructeur', 3, 'Qu\'affiche ce programme ?', R`struct Trace {
    std::string n;
    Trace(std::string s) : n(s) { std::cout << "+" << n; }
    ~Trace() { std::cout << "-" << n; }
};

int main() {
    Trace a("a");
    {
        Trace b("b");
    }
    std::cout << "|";
}`, '+a+b-b|-a', '**RAII** : la ressource est libérée par le destructeur, automatiquement, à la sortie de la portée. C\'est ainsi que C++ gère fichiers, verrous et mémoire sans ramasse-miettes.'),
      cpp('unique_ptr', 3, 'Qu\'affiche ce programme ?', R`auto p = std::make_unique<int>(42);
auto q = std::move(p);
std::cout << (p == nullptr) << ' ' << *q;`, '1 42', '`unique_ptr` : un seul propriétaire, mémoire libérée automatiquement. On ne le copie pas, on le **déplace**. En C++ moderne, on n\'écrit presque jamais `new` et `delete`.'),
      cpp('Héritage et virtual', 2, 'Qu\'affiche ce programme ?', R`struct Forme { virtual double aire() const { return 0; } virtual ~Forme() = default; };
struct Carre : Forme { double c; Carre(double c) : c(c) {} double aire() const override { return c * c; } };

std::unique_ptr<Forme> f = std::make_unique<Carre>(3);
std::cout << f->aire();`, '9', 'Sans `virtual`, c\'est la méthode de `Forme` qui serait appelée (0). Une classe de base polymorphe doit avoir un destructeur virtuel.'),
      cpp('Templates', 2, 'Qu\'affiche ce programme ?', R`template <typename T>
T maxi(T a, T b) { return a > b ? a : b; }

std::cout << maxi(3, 7) << ' ' << maxi<std::string>("pomme", "kiwi");`, '7 pomme', 'Les templates génèrent une version de la fonction par type utilisé. "pomme" > "kiwi" dans l\'ordre lexicographique.'),
      Q('Pourquoi pas new/delete ?', 2, 'Pourquoi le C++ moderne évite-t-il `new` et `delete` écrits à la main ?', ['Ils n\'existent plus', 'Un oubli de `delete` fait une fuite, un double `delete` un crash ; `std::vector`, `std::string`, `unique_ptr` et `shared_ptr` s\'en chargent automatiquement (RAII)', 'Ils sont plus lents', 'Ils sont réservés à Windows'], 1, ''),
      Q('Bibliothèque standard', 1, 'Quel conteneur choisir pour une file d\'attente (ajout à la fin, retrait au début) ?', ['`std::vector`', '`std::queue` (ou `std::deque`)', '`std::map`', '`std::string`'], 1, ''),
      Q('Compilation en C++', 2, 'Quelle commande compile `main.cpp` en C++20 avec les avertissements ?', ['`gcc main.cpp`', '`g++ -std=c++20 -Wall -Wextra -O2 main.cpp -o main`', '`python main.cpp`', '`make main.cpp`'], 1, 'Pour les projets réels : **CMake**, et un gestionnaire de dépendances (vcpkg, Conan).'),
      Q('Où trouve-t-on du C++ ?', 1, 'Lequel est majoritairement écrit en C++ ?', ['Le moteur Unreal Engine et les navigateurs (Chrome, Firefox)', 'Les pages HTML', 'Les requêtes SQL', 'Les feuilles de style'], 0, ''),
    ],
  });
})();
