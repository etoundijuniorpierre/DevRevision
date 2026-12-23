/* Notions communes à tous les langages (1/3) : programme, variables, opérateurs, entrées/sorties, conditions, boucles, fonctions.
 * Chaque notion est expliquée une fois ; « @@code nom@@ » insère l'exemple écrit dans le langage du module.
 * Clés de langage : py, java, js, ts, kt, cs, go, rs, c, cpp, dart.  « ´ » remplace l'accent grave dans le texte.
 */
(function () {
  const R = String.raw;
  const D = '$';
  const B = '`';

  // =====================================================================
  RD.notion({
    id: 'programme', ordre: 1, icone: '▶️', titre: 'Un programme, du texte à l\'exécution', cats: [],
    resume: 'Ce qu\'est un programme, compilé ou interprété, et les trois familles d\'erreurs.',
    md: R`
Un **programme** est une suite d'instructions écrites dans un fichier texte, qu'un ordinateur exécute **dans l'ordre**, une ligne après l'autre. C'est une recette de cuisine pour une machine très rapide mais sans aucune imagination : elle fait exactement ce qui est écrit, ni plus, ni moins.

### Le plus petit programme
Le programme traditionnel affiche « Bonjour » à l'écran :

@@code hello@@

@@note hello@@

### Du texte à la machine : compilé ou interprété ?
Le processeur ne comprend que des nombres (le **langage machine**). Il faut donc **traduire** votre texte. Il y a deux grandes façons de faire :

| | Compilé | Interprété |
|---|---|---|
| Principe | un **compilateur** traduit tout le programme **avant** de le lancer, et produit un exécutable | un **interpréteur** lit et exécute le programme **au fur et à mesure** |
| Exemples | C, C++, Rust, Go (en code machine) ; Java, Kotlin, C# (en *bytecode*, exécuté par une machine virtuelle) | Python, JavaScript (moteurs modernes avec compilation « à la volée ») |
| Avantages | rapide à l'exécution, beaucoup d'erreurs détectées avant de lancer | on teste tout de suite, souple |
| Inconvénients | étape de compilation à chaque modification | certaines erreurs n'apparaissent qu'en exécutant la ligne fautive |

>? Dans cette plateforme, quand vous cliquez sur **Tester**, votre code est compilé (si le langage l'exige) puis exécuté sur votre ordinateur ou dans le navigateur. Les erreurs de compilation s'affichent en rouge avec le **numéro de ligne**.

### Les commentaires
Un **commentaire** est du texte ignoré par la machine, écrit pour les humains (vous dans six mois, ou vos collègues).

@@code commentaires@@

>* Commentez le **pourquoi**, pas le **quoi**. ´i = i + 1  // ajoute 1 à i´ n'apprend rien ; ´// on saute l'en-tête du fichier CSV´ explique une intention.

### Les trois familles d'erreurs
1. **Erreur de syntaxe** (ou de compilation) : le texte ne respecte pas la grammaire du langage (parenthèse oubliée, faute de frappe dans un mot-clé). Le programme ne démarre même pas.
2. **Erreur d'exécution** : le programme démarre puis plante (division par zéro, accès à une case qui n'existe pas, valeur absente).
3. **Erreur de logique** : le programme tourne sans planter… mais donne un mauvais résultat. Ce sont les plus sournoises : seuls les **tests** les révèlent.

>! Lisez toujours le message d'erreur **en entier**, en commençant par le **numéro de ligne** et le **type d'erreur**. 90 % des erreurs de débutant se corrigent en lisant attentivement ce message.

### Le point d'entrée
Un programme a un **point d'entrée** : l'endroit où l'exécution commence. En Python ou JavaScript, c'est simplement le haut du fichier. En Java, C#, C, C++, Go, Rust, Kotlin et Dart, c'est une fonction spéciale nommée ´main´.

>+ - Un programme = des instructions exécutées **dans l'ordre**.
> - Compilé : traduit avant d'être lancé. Interprété : traduit pendant l'exécution.
> - Trois familles d'erreurs : syntaxe, exécution, logique.
> - Les commentaires expliquent le **pourquoi**.

>> Dans le bac à sable, écrivez le programme « Bonjour » puis provoquez volontairement une erreur de syntaxe (supprimez un guillemet). Lisez le message : quelle ligne indique-t-il ?
`,
    code: {
      hello: {
        py: R`print("Bonjour !")`,
        java: R`public class Main {
    public static void main(String[] args) {
        System.out.println("Bonjour !");
    }
}`,
        js: R`console.log("Bonjour !");`,
        ts: R`console.log("Bonjour !");`,
        kt: R`fun main() {
    println("Bonjour !")
}`,
        cs: R`using System;

class Program
{
    static void Main()
    {
        Console.WriteLine("Bonjour !");
    }
}`,
        go: R`package main

import "fmt"

func main() {
	fmt.Println("Bonjour !")
}`,
        rs: R`fn main() {
    println!("Bonjour !");
}`,
        c: R`#include <stdio.h>

int main(void) {
    printf("Bonjour !\n");
    return 0;   // 0 = tout s'est bien passé
}`,
        cpp: R`#include <iostream>

int main() {
    std::cout << "Bonjour !" << std::endl;
    return 0;
}`,
        dart: R`void main() {
  print('Bonjour !');
}`,
      },
      commentaires: {
        py: R`# Un commentaire sur une ligne
"""Une docstring : la documentation d'une fonction ou d'un module."""`,
        java: R`// Un commentaire sur une ligne
/* Un commentaire
   sur plusieurs lignes */
/** Javadoc : documentation d'une classe ou d'une méthode */`,
        js: R`// Un commentaire sur une ligne
/* Un commentaire
   sur plusieurs lignes */
/** JSDoc : documentation d'une fonction */`,
        kt: R`// Un commentaire sur une ligne
/* Un commentaire sur plusieurs lignes */
/** KDoc : documentation */`,
        cs: R`// Un commentaire sur une ligne
/* Un commentaire sur plusieurs lignes */
/// <summary>Documentation XML d'une méthode</summary>`,
        go: R`// Un commentaire sur une ligne
/* Un commentaire sur plusieurs lignes */
// Somme renvoie a + b.   <- en Go, la doc est un commentaire qui commence par le nom`,
        rs: R`// Un commentaire sur une ligne
/* Un commentaire sur plusieurs lignes */
/// Documentation (générée par ´cargo doc´)`,
        c: R`// Un commentaire sur une ligne (C99 et plus)
/* Un commentaire
   sur plusieurs lignes */`,
        cpp: R`// Un commentaire sur une ligne
/* Un commentaire sur plusieurs lignes */`,
        dart: R`// Un commentaire sur une ligne
/* Un commentaire sur plusieurs lignes */
/// Documentation (dartdoc)`,
      },
    },
    notes: {
      hello: {
        py: R`En Python, pas de ´main´ obligatoire : le fichier est exécuté de haut en bas. Pas de point-virgule non plus : **la fin de ligne termine l'instruction**.`,
        java: R`En Java, **tout** code vit dans une classe. ´public static void main(String[] args)´ est la porte d'entrée : ´public´ (visible de partout), ´static´ (appelable sans créer d'objet), ´void´ (ne renvoie rien). Chaque instruction se termine par un **point-virgule**.`,
        js: R`JavaScript s'exécute dans un navigateur ou avec Node.js. ´console.log´ affiche dans la console. Le point-virgule est facultatif mais recommandé.`,
        ts: R`TypeScript est du JavaScript **avec des types**. Il est compilé (« transpilé ») en JavaScript avant d'être exécuté.`,
        kt: R`En Kotlin, une fonction ´main´ suffit, pas besoin de classe. Pas de point-virgule.`,
        cs: R`En C#, le point d'entrée est la méthode ´Main´ d'une classe. Depuis C# 9, on peut aussi écrire les instructions directement en haut du fichier (« instructions de niveau supérieur »).`,
        go: R`Un programme Go exécutable est dans le paquet ´main´ et commence par la fonction ´main´. ´import "fmt"´ charge la bibliothèque de formatage.`,
        rs: R`´println!´ se termine par un ´!´ : c'est une **macro**, pas une fonction (elle est développée à la compilation).`,
        c: R`´#include <stdio.h>´ importe les déclarations d'entrée/sortie. ´\n´ est le caractère « retour à la ligne ». ´main´ renvoie un entier : ´0´ signale au système que tout s'est bien passé.`,
        cpp: R`´std::cout << ...´ envoie du texte vers la sortie standard. ´std::´ indique que ´cout´ appartient à l'**espace de noms** de la bibliothèque standard.`,
        dart: R`En Dart, le programme commence par ´main()´. Les chaînes s'écrivent indifféremment entre ´'...'´ ou ´"..."´.`,
      },
    },
  });

  // =====================================================================
  RD.notion({
    id: 'variables', ordre: 2, icone: '📦', titre: 'Variables, types et constantes', cats: ['bases'],
    resume: 'Ranger une valeur sous un nom, les types de base, typage statique ou dynamique, constantes, conversions.',
    md: R`
### Une variable, c'est une boîte étiquetée
Une **variable** est un nom qui désigne une valeur rangée dans la mémoire. Imaginez une boîte avec une étiquette : ´age´ contient ´25´, ´prenom´ contient ´"Awa"´. On peut lire ce qu'il y a dans la boîte, et (si c'est permis) remplacer son contenu.

@@code declarer@@

L'**affectation** ´=´ ne veut pas dire « égal » comme en maths, mais **« ranger dans »** : ´x = x + 1´ signifie « calcule ´x + 1´, puis range le résultat dans ´x´ ».

### Les types de base
Chaque valeur a un **type**, qui dit ce qu'elle représente et ce qu'on peut faire avec :

| Type | Représente | Exemples |
|---|---|---|
| entier | nombres sans virgule | ´0´, ´42´, ´-7´ |
| flottant (décimal) | nombres à virgule (approximés) | ´3.14´, ´-0.5´ |
| booléen | vrai ou faux | ´true´ / ´false´ |
| caractère | un seul symbole | ´'a'´ |
| chaîne | du texte | ´"Bonjour"´ |

@@code types@@

### Typage statique ou dynamique
- **Typage statique** (Java, C#, Kotlin, Go, Rust, C, C++, TypeScript, Dart) : le type de chaque variable est connu **à la compilation** et ne change jamais. Le compilateur refuse ´age = "vingt"´ si ´age´ est un entier : beaucoup d'erreurs sont attrapées avant d'exécuter.
- **Typage dynamique** (Python, JavaScript) : c'est la **valeur** qui porte le type ; une même variable peut contenir un nombre puis du texte. Plus souple, mais les erreurs de type n'apparaissent qu'à l'exécution.
- **Inférence de type** : beaucoup de langages statiques devinent le type tout seuls (´var´, ´val´, ´let´, ´auto´, ´:=´). Le type existe toujours, on évite juste de l'écrire.

@@note typage@@

### Les constantes
Une **constante** est une variable qu'on ne peut plus modifier après l'avoir remplie. Utilisez-en **dès que possible** : un lecteur sait que la valeur ne bougera pas, et le compilateur vous protège des modifications accidentelles.

@@code constantes@@

>* Par défaut, déclarez vos variables **non modifiables** (´const´, ´final´, ´val´, ´let´ sans ´mut´…) et ne rendez modifiables que celles qui doivent vraiment changer.

### Convertir d'un type à l'autre
Le texte ´"42"´ (deux caractères) n'est pas le nombre ´42´. Quand on lit une saisie au clavier ou un fichier, on reçoit **du texte** : il faut le **convertir**.

@@code conversions@@

>! **Les flottants sont approximatifs.** ´0.1 + 0.2´ ne vaut pas exactement ´0.3´ mais ´0.30000000000000004´ : l'ordinateur stocke les nombres en binaire, où ´0.1´ n'a pas d'écriture exacte (comme 1/3 en décimal). Ne comparez jamais deux flottants avec ´==´ ; pour de l'argent, utilisez des **centimes entiers** ou un type décimal (´Decimal´, ´BigDecimal´, ´decimal´).

>! **Débordement d'entier.** Dans les langages à entiers de taille fixe (Java, C#, C, C++, Go, Rust, Kotlin), un ´int´ sur 32 bits va de −2 147 483 648 à 2 147 483 647. Au-delà, il « déborde » (repart des négatifs, ou plante en Rust en mode débogage). Utilisez un entier 64 bits (´long´, ´i64´, ´int64´) pour les grands nombres.

### Bien nommer
- Un nom dit **ce que contient** la variable : ´prixTotal´, ´nbEleves´, ´estConnecte´ plutôt que ´x´, ´tmp´, ´data2´.
- Un booléen se lit comme une question : ´estMajeur´, ´aPaye´, ´peutVoter´.
- Respectez la convention du langage : ´snake_case´ en Python et Rust, ´camelCase´ en Java, JS, Kotlin, Go, Dart, ´PascalCase´ pour les méthodes C#.

>+ - Une variable = un nom + une valeur + un type.
> - ´=´ range une valeur ; ce n'est pas une égalité.
> - Statique : le type est vérifié avant l'exécution. Dynamique : il est porté par la valeur.
> - Préférez les constantes ; convertissez le texte en nombre avant de calculer ; méfiez-vous des flottants.

>> Déclarez une variable ´prixHT´ à 80, une constante ´TVA´ à 0.2, puis calculez et affichez le prix TTC. Que se passe-t-il si vous essayez de modifier ´TVA´ ?
`,
    code: {
      declarer: {
        py: R`age = 25          # pas de mot-clé : on nomme et on affecte
prenom = "Awa"
age = age + 1     # age vaut maintenant 26`,
        java: R`int age = 25;              // type, nom, valeur
String prenom = "Awa";
age = age + 1;             // age vaut maintenant 26
var ville = "Dakar";       // var : type déduit (String), Java 10+`,
        js: R`let age = 25;              // let : modifiable
const prenom = "Awa";      // const : non réaffectable
age = age + 1;             // age vaut maintenant 26`,
        ts: R`let age: number = 25;      // type écrit explicitement
const prenom = "Awa";      // type déduit : string
age = age + 1;`,
        kt: R`var age = 25              // var : modifiable (type Int déduit)
val prenom = "Awa"        // val : non modifiable
age = age + 1`,
        cs: R`int age = 25;
string prenom = "Awa";
var ville = "Dakar";      // type déduit : string
age = age + 1;`,
        go: R`var age int = 25        // forme longue
prenom := "Awa"         // forme courte : déclare et déduit le type
age = age + 1           // = pour modifier une variable existante`,
        rs: R`let mut age = 25;          // mut : modifiable (sinon interdit)
let prenom = "Awa";        // non modifiable par défaut
age = age + 1;`,
        c: R`int age = 25;
const char *prenom = "Awa";   // une chaîne en C : un pointeur vers des caractères
age = age + 1;`,
        cpp: R`int age = 25;
std::string prenom = "Awa";
auto ville = std::string("Dakar");   // auto : type déduit
age = age + 1;`,
        dart: R`var age = 25;              // type déduit : int
String prenom = 'Awa';
final ville = 'Dakar';     // final : une seule affectation
age = age + 1;`,
      },
      types: {
        py: R`n = 42            # int (taille illimitée !)
x = 3.14          # float
ok = True         # bool (majuscule)
nom = "Ana"       # str
rien = None       # absence de valeur
print(type(n))    # <class 'int'>`,
        java: R`int n = 42;            // entier 32 bits
long grand = 9_000_000_000L; // entier 64 bits
double x = 3.14;       // flottant 64 bits
boolean ok = true;
char c = 'a';          // un caractère (apostrophes)
String nom = "Ana";    // une chaîne (guillemets)`,
        js: R`const n = 42;          // number (entiers ET décimaux)
const x = 3.14;        // number aussi
const ok = true;       // boolean
const nom = "Ana";     // string
const rien = null;     // absence volontaire
let pasDefini;         // undefined
console.log(typeof n); // "number"`,
        ts: R`const n: number = 42;
const ok: boolean = true;
const nom: string = "Ana";
const grand: bigint = 9007199254740993n;  // entiers géants`,
        kt: R`val n: Int = 42
val grand: Long = 9_000_000_000L
val x: Double = 3.14
val ok: Boolean = true
val c: Char = 'a'
val nom: String = "Ana"`,
        cs: R`int n = 42;
long grand = 9_000_000_000L;
double x = 3.14;
decimal prix = 19.99m;   // décimal exact : idéal pour l'argent
bool ok = true;
char c = 'a';
string nom = "Ana";`,
        go: R`var n int = 42
var grand int64 = 9_000_000_000
var x float64 = 3.14
var ok bool = true
var c rune = 'a'     // un caractère Unicode
var nom string = "Ana"`,
        rs: R`let n: i32 = 42;          // entier signé 32 bits
let grand: i64 = 9_000_000_000;
let x: f64 = 3.14;
let ok: bool = true;
let c: char = 'a';
let nom: &str = "Ana";`,
        c: R`int n = 42;
long long grand = 9000000000LL;
double x = 3.14;
bool ok = true;        // nécessite #include <stdbool.h>
char c = 'a';          // un octet
char nom[] = "Ana";    // tableau de 4 octets : 'A','n','a','\0'`,
        cpp: R`int n = 42;
long long grand = 9'000'000'000LL;
double x = 3.14;
bool ok = true;
char c = 'a';
std::string nom = "Ana";`,
        dart: R`int n = 42;
double x = 3.14;
bool ok = true;
String nom = 'Ana';
num quelconque = 7;   // int ou double`,
      },
      constantes: {
        py: R`TVA = 0.2   # convention : MAJUSCULES = ne pas modifier
# Python ne l'interdit pas : c'est une promesse entre développeurs.`,
        java: R`final double TVA = 0.2;          // final : affectée une seule fois
static final int MAX_ESSAIS = 10; // constante de classe`,
        js: R`const TVA = 0.2;
// const empêche de réaffecter la variable,
// mais un objet const reste modifiable de l'intérieur :
const panier = [];
panier.push("pomme");  // autorisé !`,
        kt: R`val tva = 0.2                 // non réaffectable
const val MAX_ESSAIS = 10     // constante de compilation (niveau fichier/objet)`,
        cs: R`const double Tva = 0.2;              // constante de compilation
readonly int maxEssais = 10;         // champ en lecture seule (fixé au constructeur)`,
        go: R`const TVA = 0.2
const MaxEssais = 10`,
        rs: R`const TVA: f64 = 0.2;   // constante (type obligatoire)
let x = 5;               // les variables sont déjà non modifiables par défaut`,
        c: R`const double TVA = 0.2;
#define MAX_ESSAIS 10    // macro du préprocesseur : remplacée avant la compilation`,
        cpp: R`const double TVA = 0.2;
constexpr int MAX_ESSAIS = 10;   // calculée à la compilation`,
        dart: R`const tva = 0.2;      // constante de compilation
final debut = DateTime.now();   // fixée une fois, à l'exécution`,
      },
      conversions: {
        py: R`n = int("42")         # texte -> entier : 42
x = float("3.5")      # texte -> flottant
s = str(42)           # nombre -> texte : "42"
print("Total : " + str(n))   # "Total : " + 42 provoquerait une TypeError`,
        java: R`int n = Integer.parseInt("42");
double x = Double.parseDouble("3.5");
String s = String.valueOf(42);       // ou "" + 42
int tronque = (int) 3.99;            // cast : 3 (on coupe la partie décimale)`,
        js: R`const n = Number("42");      // 42  (ou parseInt("42", 10))
const x = parseFloat("3.5");
const s = String(42);        // "42"
console.log("5" + 1);        // "51"  ! le + colle du texte
console.log("5" - 1);        // 4     ! le - convertit en nombre`,
        ts: R`const n = Number("42");
const s = String(42);
const nb = Number("abc");    // NaN (« pas un nombre ») : à tester avec Number.isNaN`,
        kt: R`val n = "42".toInt()
val x = "3.5".toDouble()
val s = 42.toString()
val peutEtre = "abc".toIntOrNull()   // null au lieu d'une exception`,
        cs: R`int n = int.Parse("42");
double x = double.Parse("3.5", System.Globalization.CultureInfo.InvariantCulture);
string s = 42.ToString();
bool ok = int.TryParse("abc", out int v);   // false, sans exception`,
        go: R`n, err := strconv.Atoi("42")      // renvoie la valeur ET une erreur éventuelle
x, _ := strconv.ParseFloat("3.5", 64)
s := strconv.Itoa(42)
f := float64(n)                   // conversion explicite obligatoire entre types numériques`,
        rs: R`let n: i32 = "42".parse().unwrap();     // parse renvoie un Result
let x: f64 = "3.5".parse().unwrap();
let s = 42.to_string();
let f = n as f64;                        // conversion numérique avec as`,
        c: R`int n = atoi("42");             // #include <stdlib.h>
double x = atof("3.5");
char s[16];
snprintf(s, sizeof s, "%d", 42);  // nombre -> texte
int tronque = (int) 3.99;          // 3`,
        cpp: R`int n = std::stoi("42");
double x = std::stod("3.5");
std::string s = std::to_string(42);
int tronque = static_cast<int>(3.99);   // 3`,
        dart: R`final n = int.parse('42');
final x = double.parse('3.5');
final s = 42.toString();
final peutEtre = int.tryParse('abc');   // null`,
      },
    },
    notes: {
      typage: {
        py: R`**Python** est dynamique, mais on peut **annoter** les types (´age: int = 25´) : l'interpréteur les ignore, mais des outils comme *mypy* et votre éditeur s'en servent pour détecter les erreurs. Les exercices de cette plateforme utilisent ces annotations.`,
        js: R`**JavaScript** est dynamique et très permissif (il convertit tout seul ´"5" * 2´ en ´10´). C'est pour corriger cela qu'est né **TypeScript**.`,
        ts: R`**TypeScript** ajoute un typage statique à JavaScript. Les types disparaissent à la compilation : ils servent à attraper les erreurs **avant** l'exécution.`,
        go: R`**Go** est statique et strict : une variable déclarée mais jamais utilisée est une **erreur de compilation**.`,
        rs: R`**Rust** est statique, strict et **immuable par défaut** : il faut écrire ´mut´ pour pouvoir modifier une variable.`,
        c: R`**C** est statique mais permissif : il convertit silencieusement beaucoup de types entre eux. Activez les avertissements (´-Wall -Wextra´) pour être prévenu.`,
      },
    },
  });

  // =====================================================================
  RD.notion({
    id: 'operateurs', ordre: 3, icone: '➗', titre: 'Opérateurs et expressions', cats: ['maths'],
    resume: 'Calculer, comparer, combiner : arithmétique, division entière, modulo, priorités, logique.',
    md: R`
Une **expression** est un morceau de code qui **produit une valeur** : ´3 + 4´, ´prix * quantite´, ´age >= 18´. Les **opérateurs** sont les symboles qui combinent les valeurs.

### Arithmétique
| Opérateur | Rôle | Exemple | Résultat |
|---|---|---|---|
| ´+´ ´-´ ´*´ | addition, soustraction, multiplication | ´7 * 3´ | ´21´ |
| ´/´ | division | ´7 / 2´ | ´3.5´ **ou** ´3´ selon le langage ! |
| ´%´ | **modulo** : le reste de la division entière | ´17 % 5´ | ´2´ |
| ´**´ ou fonction | puissance | ´2 ** 10´ | ´1024´ |

@@code arithmetique@@

>! **La division de deux entiers.** En Java, C#, Kotlin, Go, Rust, C, C++, ´7 / 2´ vaut ´3´ : la division de deux entiers est **entière** (la partie décimale est coupée). Pour obtenir ´3.5´, au moins un des deux nombres doit être un flottant : ´7.0 / 2´. En Python, ´/´ donne toujours un flottant et ´//´ la division entière. En JavaScript, tous les nombres sont des flottants : ´7 / 2´ vaut ´3.5´.

### Le modulo, un outil à tout faire
Le reste de la division ´a % b´ répond à beaucoup de questions :
- ´n % 2 == 0´ : ´n´ est-il **pair** ?
- ´n % 10´ : le **dernier chiffre** de ´n´ (´1234 % 10 = 4´), et ´n / 10´ (division entière) enlève ce dernier chiffre.
- ´(i + 1) % taille´ : revenir au début d'un tableau **circulaire** (après la dernière case, la première).
- ´minutes % 60´ et ´minutes / 60´ : convertir 135 minutes en 2 h 15.

>! Avec un nombre **négatif**, le modulo diffère selon les langages : ´-7 % 2´ vaut ´-1´ en Java, C, JS, Go, Rust, mais ´1´ en Python. Pour tester l'imparité, écrivez ´n % 2 != 0´ plutôt que ´n % 2 == 1´.

### Comparaisons et logique
Les comparaisons produisent un **booléen** : ´==´ (égal), ´!=´ (différent), ´<´, ´<=´, ´>´, ´>=´. On les combine avec les opérateurs logiques **ET**, **OU**, **NON** :

| A | B | A ET B | A OU B | NON A |
|---|---|---|---|---|
| vrai | vrai | vrai | vrai | faux |
| vrai | faux | faux | vrai | faux |
| faux | vrai | faux | vrai | vrai |
| faux | faux | faux | faux | vrai |

@@code logique@@

### Priorité des opérateurs
Comme en maths, ´*´ et ´/´ passent avant ´+´ et ´-´ : ´2 + 3 * 4´ vaut ´14´. Les comparaisons passent après l'arithmétique, puis viennent ET, puis OU.

>* Dès qu'il y a un doute, **mettez des parenthèses** : ´(a + b) * c´, ´(age >= 18) && (aPaye || estInvite)´. Elles ne coûtent rien et évitent des heures de débogage.

### Raccourcis d'affectation
´x += 5´ signifie ´x = x + 5´ ; de même ´-=´, ´*=´, ´/=´, ´%=´. ´x++´ (ou ´x += 1´) ajoute 1.

@@code raccourcis@@

>+ - ´%´ donne le reste : parité, dernier chiffre, tableaux circulaires.
> - Division de deux entiers = division **entière** dans la plupart des langages typés.
> - ET (´&&´, ´and´), OU (´||´, ´or´), NON (´!´, ´not´) combinent des conditions.
> - Dans le doute, des parenthèses.
`,
    code: {
      arithmetique: {
        py: R`print(7 / 2)     # 3.5   division « normale »
print(7 // 2)    # 3     division entière
print(7 % 2)     # 1     reste
print(2 ** 10)   # 1024  puissance
print(-7 // 2)   # -4    (arrondi vers le bas)`,
        java: R`System.out.println(7 / 2);      // 3   (deux int -> division entière)
System.out.println(7.0 / 2);    // 3.5
System.out.println(7 % 2);      // 1
System.out.println(Math.pow(2, 10));  // 1024.0 (un double)`,
        js: R`console.log(7 / 2);           // 3.5
console.log(Math.floor(7 / 2)); // 3  division entière
console.log(Math.trunc(-7 / 2)); // -3 (coupe vers zéro)
console.log(7 % 2);           // 1
console.log(2 ** 10);         // 1024`,
        kt: R`println(7 / 2)      // 3
println(7.0 / 2)    // 3.5
println(7 % 2)      // 1
println(Math.pow(2.0, 10.0))  // 1024.0`,
        cs: R`Console.WriteLine(7 / 2);        // 3
Console.WriteLine(7.0 / 2);      // 3.5
Console.WriteLine(7 % 2);        // 1
Console.WriteLine(Math.Pow(2, 10));  // 1024`,
        go: R`fmt.Println(7 / 2)        // 3
fmt.Println(7.0 / 2)      // 3.5
fmt.Println(7 % 2)        // 1
fmt.Println(math.Pow(2, 10))   // 1024`,
        rs: R`println!("{}", 7 / 2);      // 3
println!("{}", 7.0 / 2.0);  // 3.5   (pas de mélange int/float en Rust)
println!("{}", 7 % 2);      // 1
println!("{}", 2i32.pow(10)); // 1024`,
        c: R`printf("%d\n", 7 / 2);      // 3
printf("%.1f\n", 7.0 / 2);  // 3.5
printf("%d\n", 7 % 2);      // 1
printf("%.0f\n", pow(2, 10)); // 1024  (#include <math.h>)`,
        cpp: R`std::cout << 7 / 2 << "\n";     // 3
std::cout << 7.0 / 2 << "\n";   // 3.5
std::cout << 7 % 2 << "\n";     // 1
std::cout << std::pow(2, 10) << "\n";  // 1024`,
        dart: R`print(7 / 2);    // 3.5
print(7 ~/ 2);   // 3   division entière
print(7 % 2);    // 1`,
      },
      logique: {
        py: R`age, a_paye = 20, True
print(age >= 18 and a_paye)     # True
print(age < 12 or age > 65)     # False
print(not a_paye)               # False
print(10 <= age <= 30)          # True : Python accepte les comparaisons en chaîne`,
        java: R`int age = 20; boolean aPaye = true;
System.out.println(age >= 18 && aPaye);    // true
System.out.println(age < 12 || age > 65);  // false
System.out.println(!aPaye);                // false`,
        js: R`const age = 20, aPaye = true;
console.log(age >= 18 && aPaye);     // true
console.log(age < 12 || age > 65);   // false
console.log(!aPaye);                 // false
console.log(1 === 1, "1" == 1, "1" === 1);  // true true false`,
        kt: R`val age = 20; val aPaye = true
println(age >= 18 && aPaye)
println(age < 12 || age > 65)
println(!aPaye)
println(age in 10..30)     // true : intervalle`,
        cs: R`int age = 20; bool aPaye = true;
Console.WriteLine(age >= 18 && aPaye);
Console.WriteLine(age < 12 || age > 65);
Console.WriteLine(!aPaye);
Console.WriteLine(age is >= 10 and <= 30);   // motif relationnel (C# 9)`,
        go: R`age, aPaye := 20, true
fmt.Println(age >= 18 && aPaye)
fmt.Println(age < 12 || age > 65)
fmt.Println(!aPaye)`,
        rs: R`let (age, a_paye) = (20, true);
println!("{}", age >= 18 && a_paye);
println!("{}", age < 12 || age > 65);
println!("{}", !a_paye);
println!("{}", (10..=30).contains(&age));`,
        c: R`int age = 20; bool a_paye = true;
printf("%d\n", age >= 18 && a_paye);    // 1 (vrai)
printf("%d\n", age < 12 || age > 65);   // 0 (faux)
printf("%d\n", !a_paye);                // 0`,
        cpp: R`int age = 20; bool aPaye = true;
std::cout << std::boolalpha;            // afficher true/false au lieu de 1/0
std::cout << (age >= 18 && aPaye) << "\n";
std::cout << (age < 12 || age > 65) << "\n";`,
        dart: R`final age = 20, aPaye = true;
print(age >= 18 && aPaye);
print(age < 12 || age > 65);
print(!aPaye);`,
      },
      raccourcis: {
        py: R`score = 10
score += 5      # 15
score *= 2      # 30
# Python n'a pas de ++ : on écrit score += 1`,
        java: R`int score = 10;
score += 5;     // 15
score *= 2;     // 30
score++;        // 31`,
        js: R`let score = 10;
score += 5; score *= 2; score++;   // 31`,
        kt: R`var score = 10
score += 5; score *= 2; score++    // 31`,
        cs: R`int score = 10;
score += 5; score *= 2; score++;   // 31`,
        go: R`score := 10
score += 5
score *= 2
score++         // en Go, ++ est une instruction, pas une expression`,
        rs: R`let mut score = 10;
score += 5;
score *= 2;
score += 1;     // Rust n'a pas de ++`,
        c: R`int score = 10;
score += 5; score *= 2; score++;   // 31`,
        cpp: R`int score = 10;
score += 5; score *= 2; ++score;   // 31`,
        dart: R`var score = 10;
score += 5; score *= 2; score++;   // 31`,
      },
    },
  });

  // =====================================================================
  RD.notion({
    id: 'es', ordre: 4, icone: '⌨️', titre: 'Afficher et lire : entrées et sorties', cats: [],
    resume: 'Écrire à l\'écran, lire au clavier, construire un texte avec des valeurs.',
    md: R`
Un programme communique avec le monde par ses **entrées** (clavier, fichier, réseau) et ses **sorties** (écran, fichier). Dans un terminal, on parle d'**entrée standard** (*stdin*) et de **sortie standard** (*stdout*).

### Afficher du texte avec des valeurs
Plutôt que de coller des morceaux avec ´+´, tous les langages modernes proposent l'**interpolation** : on écrit le texte avec des « trous » remplis par les valeurs.

@@code afficher@@

### Lire une saisie
Une saisie arrive toujours sous forme de **texte**. Pour faire un calcul, il faut la **convertir** (voir la notion *Variables*).

@@code lire@@

>! La plupart des fonctions de lecture renvoient la ligne **sans** convertir. ´"12" + "5"´ donne ´"125"´, pas ´17´ !

>? Dans les exercices de cette plateforme, on écrit le plus souvent des **fonctions** qui reçoivent des paramètres et **renvoient** un résultat : c'est plus facile à tester que des affichages, et c'est ainsi qu'on structure un vrai logiciel. Gardez l'affichage pour le point d'entrée du programme (´main´) et pour déboguer.

### Formater les nombres
Afficher ´3.3333333333´ quand on veut ´3.33´ : on précise le **format** (nombre de décimales, largeur, zéros devant).

@@code formater@@

>+ - Sortie : ´print´, ´println´, ´console.log´, ´printf´…
> - Entrée : on lit du **texte**, qu'on convertit.
> - Interpolation : un texte avec des trous, plus lisible que les ´+´.
`,
    code: {
      afficher: {
        py: R`nom, age = "Awa", 25
print("Bonjour", nom)                 # Bonjour Awa  (print ajoute un espace)
print(f"{nom} a {age} ans")           # f-string : Awa a 25 ans
print(f"Dans 5 ans : {age + 5}")      # on peut calculer dans les accolades`,
        java: R`String nom = "Awa"; int age = 25;
System.out.println("Bonjour " + nom);
System.out.println(String.format("%s a %d ans", nom, age));
System.out.printf("Dans 5 ans : %d%n", age + 5);`,
        js: R`const nom = "Awa", age = 25;
console.log("Bonjour", nom);
console.log(${B}${D}{nom} a ${D}{age} ans${B});       // gabarit (template literal)
console.log(${B}Dans 5 ans : ${D}{age + 5}${B});`,
        ts: R`const nom = "Awa", age = 25;
console.log(${B}${D}{nom} a ${D}{age} ans${B});`,
        kt: R`val nom = "Awa"; val age = 25
println("Bonjour $nom")
println("$nom a $age ans")
println("Dans 5 ans : ${D}{age + 5}")`,
        cs: R`string nom = "Awa"; int age = 25;
Console.WriteLine("Bonjour " + nom);
Console.WriteLine(${D}"{nom} a {age} ans");          // chaîne interpolée
Console.WriteLine(${D}"Dans 5 ans : {age + 5}");`,
        go: R`nom, age := "Awa", 25
fmt.Println("Bonjour", nom)
fmt.Printf("%s a %d ans\n", nom, age)
msg := fmt.Sprintf("Dans 5 ans : %d", age+5)   // Sprintf construit une chaîne
fmt.Println(msg)`,
        rs: R`let (nom, age) = ("Awa", 25);
println!("Bonjour {}", nom);
println!("{nom} a {age} ans");              // variables directement dans {}
println!("Dans 5 ans : {}", age + 5);
let msg = format!("{} a {} ans", nom, age);  // format! construit une String`,
        c: R`const char *nom = "Awa"; int age = 25;
printf("Bonjour %s\n", nom);         // %s chaîne, %d entier, %f flottant, %c caractère
printf("%s a %d ans\n", nom, age);`,
        cpp: R`std::string nom = "Awa"; int age = 25;
std::cout << "Bonjour " << nom << "\n";
std::cout << nom << " a " << age << " ans\n";`,
        dart: R`final nom = 'Awa', age = 25;
print('Bonjour $nom');
print('$nom a $age ans');
print('Dans 5 ans : ${D}{age + 5}');`,
      },
      lire: {
        py: R`texte = input("Votre âge ? ")   # renvoie toujours une chaîne
age = int(texte)
print(f"L'an prochain : {age + 1}")`,
        java: R`Scanner sc = new Scanner(System.in);   // import java.util.Scanner;
System.out.print("Votre âge ? ");
int age = sc.nextInt();                // lit et convertit
String ligne = sc.nextLine();          // lit une ligne de texte`,
        js: R`// Dans Node.js :
const readline = require("readline");
const rl = readline.createInterface({ input: process.stdin });
rl.on("line", (ligne) => {
  const age = Number(ligne);
  console.log("L'an prochain :", age + 1);
});`,
        ts: R`// Dans un navigateur : const texte = prompt("Votre âge ?");
// Dans Node.js : même principe qu'en JavaScript (module readline).`,
        kt: R`print("Votre âge ? ")
val age = readln().toInt()       // readln() lit une ligne
println("L'an prochain : ${D}{age + 1}")`,
        cs: R`Console.Write("Votre âge ? ");
string texte = Console.ReadLine();
int age = int.Parse(texte);`,
        go: R`var age int
fmt.Print("Votre âge ? ")
fmt.Scan(&age)          // &age : l'adresse où ranger la valeur lue
// pour une ligne entière : bufio.NewScanner(os.Stdin)`,
        rs: R`use std::io;
let mut texte = String::new();
io::stdin().read_line(&mut texte).expect("lecture impossible");
let age: i32 = texte.trim().parse().expect("ce n'est pas un nombre");`,
        c: R`int age;
printf("Votre âge ? ");
if (scanf("%d", &age) == 1) {      // scanf renvoie le nombre de valeurs lues
    printf("L'an prochain : %d\n", age + 1);
}`,
        cpp: R`int age;
std::cout << "Votre âge ? ";
std::cin >> age;
std::string ligne;
std::getline(std::cin, ligne);     // une ligne entière`,
        dart: R`import 'dart:io';
final texte = stdin.readLineSync() ?? '';
final age = int.parse(texte);`,
      },
      formater: {
        py: R`x = 10 / 3
print(f"{x:.2f}")       # 3.33
print(f"{7:03d}")       # 007
print(f"{1234567:,}")   # 1,234,567`,
        java: R`double x = 10.0 / 3;
System.out.println(String.format("%.2f", x));   // 3,33 ou 3.33 selon la langue du système
System.out.println(String.format("%03d", 7));   // 007`,
        js: R`const x = 10 / 3;
console.log(x.toFixed(2));                  // "3.33"
console.log(String(7).padStart(3, "0"));    // "007"
console.log((1234567.891).toLocaleString("fr-FR"));  // "1 234 567,891"`,
        kt: R`val x = 10.0 / 3
println("%.2f".format(x))      // 3.33
println("%03d".format(7))      // 007`,
        cs: R`double x = 10.0 / 3;
Console.WriteLine(x.ToString("F2"));    // 3.33 (ou 3,33)
Console.WriteLine(${D}"{7:D3}");          // 007`,
        go: R`x := 10.0 / 3
fmt.Printf("%.2f\n", x)     // 3.33
fmt.Printf("%03d\n", 7)     // 007`,
        rs: R`let x = 10.0 / 3.0;
println!("{:.2}", x);     // 3.33
println!("{:03}", 7);     // 007`,
        c: R`double x = 10.0 / 3;
printf("%.2f\n", x);      // 3.33
printf("%03d\n", 7);      // 007`,
        cpp: R`double x = 10.0 / 3;
std::cout << std::fixed << std::setprecision(2) << x << "\n";   // #include <iomanip>`,
        dart: R`final x = 10 / 3;
print(x.toStringAsFixed(2));          // 3.33
print('7'.padLeft(3, '0'));           // 007`,
      },
    },
  });

  // =====================================================================
  RD.notion({
    id: 'conditions', ordre: 5, icone: '🔀', titre: 'Les conditions : faire des choix', cats: ['conditions'],
    resume: 'if / else, else if, conditions combinées, switch / match, opérateur ternaire, retour anticipé.',
    md: R`
Un programme qui exécuterait toujours les mêmes lignes ne servirait pas à grand-chose. Les **conditions** lui permettent de **choisir** quoi faire selon la situation : « **si** il pleut, **alors** je prends un parapluie, **sinon** je prends des lunettes de soleil ».

### if / else : si… sinon
@@code ifelse@@

Le principe est toujours le même :
1. on évalue une **condition** : une expression qui vaut **vrai** ou **faux** ;
2. si elle est vraie, on exécute le **bloc** du ´if´ ;
3. sinon, on exécute le bloc du ´else´ (s'il existe ; il est facultatif) ;
4. dans tous les cas, le programme continue **après** la structure.

@@note blocs@@

### Plusieurs cas : else if
Quand il y a plus de deux possibilités, on enchaîne les tests. Ils sont évalués **dans l'ordre**, et **seul le premier vrai** est exécuté.

@@code elseif@@

>! **L'ordre des tests compte.** Si l'on testait d'abord ´note >= 10´ puis ´note >= 16´, une note de 18 tomberait dans le premier cas (« Passable ») et le cas « Très bien » ne serait jamais atteint. Rangez les cas du **plus restrictif au plus large**.

>? Faites un **tableau de cas** avant de coder : listez les entrées possibles (y compris les limites : 0, 10, 20, une note négative…) et le résultat attendu pour chacune. Vos tests découlent directement de ce tableau.

| Note | Mention attendue |
|---|---|
| 18 | Très bien |
| 16 | Très bien (limite incluse) |
| 15.5 | Bien |
| 10 | Passable (limite) |
| 9.9 | Ajourné |

### Combiner des conditions
On combine avec **ET** (les deux doivent être vraies), **OU** (au moins une) et **NON** (inverse).

@@code combiner@@

>? **L'évaluation paresseuse (court-circuit).** Avec ET, si la première condition est fausse, la seconde n'est **même pas évaluée** (le résultat sera faux quoi qu'il arrive). Avec OU, si la première est vraie, la seconde est ignorée. C'est très utile pour se protéger : ´liste non vide ET premier élément > 0´ ne plantera jamais sur une liste vide.

>! **´=´ n'est pas ´==´.** ´=´ range une valeur, ´==´ compare. En C et C++, ´if (x = 5)´ est accepté par le compilateur (il range 5 dans x, puis teste 5, qui est « vrai ») : un bogue classique. En JavaScript, utilisez ´===´ (comparaison stricte, sans conversion de type) plutôt que ´==´.

### Choisir parmi des valeurs : switch / match / when
Quand on compare **une même valeur** à une liste de cas, une structure dédiée est plus lisible qu'une longue chaîne de ´else if´.

@@code switch@@

@@note switch@@

### L'opérateur ternaire : une condition dans une expression
Pour choisir entre **deux valeurs** (et non entre deux actions), on peut écrire la condition en une ligne.

@@code ternaire@@

>* Réservez le ternaire aux cas **courts et simples**. Un ternaire imbriqué dans un ternaire est illisible : utilisez alors un ´if´.

### Le retour anticipé (« clause de garde »)
Au lieu d'imbriquer des ´if´ dans des ´if´, on traite d'abord les cas particuliers et on **sort tout de suite** de la fonction. Le cas normal reste aligné à gauche, facile à lire.

@@code garde@@

### Les valeurs « vraies » et « fausses »
@@note verite@@

>+ - ´if (condition) { … } else { … }´ : la condition vaut vrai ou faux.
> - ´else if´ : seul le **premier** cas vrai est exécuté ; rangez du plus précis au plus large.
> - ET / OU sont évalués de gauche à droite et s'arrêtent dès que le résultat est connu.
> - ´switch´/´match´/´when´ pour comparer une valeur à une liste ; le ternaire pour choisir entre deux valeurs.
> - Testez toujours les **valeurs limites** (0, égalité, vide, négatif).

>> Écrivez une fonction ´categorieAge(age)´ qui renvoie « enfant » (moins de 12 ans), « ado » (12 à 17), « adulte » (18 à 64) ou « senior » (65 et plus). Écrivez d'abord le tableau de cas, avec les limites 11, 12, 17, 18, 64, 65.
`,
    code: {
      ifelse: {
        py: R`temperature = 28
if temperature > 25:
    print("Il fait chaud")
else:
    print("Il fait bon")
print("Fin")   # exécuté dans tous les cas`,
        java: R`int temperature = 28;
if (temperature > 25) {
    System.out.println("Il fait chaud");
} else {
    System.out.println("Il fait bon");
}
System.out.println("Fin");`,
        js: R`const temperature = 28;
if (temperature > 25) {
  console.log("Il fait chaud");
} else {
  console.log("Il fait bon");
}
console.log("Fin");`,
        kt: R`val temperature = 28
if (temperature > 25) {
    println("Il fait chaud")
} else {
    println("Il fait bon")
}
println("Fin")`,
        cs: R`int temperature = 28;
if (temperature > 25)
{
    Console.WriteLine("Il fait chaud");
}
else
{
    Console.WriteLine("Il fait bon");
}`,
        go: R`temperature := 28
if temperature > 25 {          // pas de parenthèses, accolades obligatoires
	fmt.Println("Il fait chaud")
} else {                       // else sur la même ligne que }
	fmt.Println("Il fait bon")
}`,
        rs: R`let temperature = 28;
if temperature > 25 {
    println!("Il fait chaud");
} else {
    println!("Il fait bon");
}`,
        c: R`int temperature = 28;
if (temperature > 25) {
    printf("Il fait chaud\n");
} else {
    printf("Il fait bon\n");
}`,
        cpp: R`int temperature = 28;
if (temperature > 25) {
    std::cout << "Il fait chaud\n";
} else {
    std::cout << "Il fait bon\n";
}`,
        dart: R`final temperature = 28;
if (temperature > 25) {
  print('Il fait chaud');
} else {
  print('Il fait bon');
}`,
      },
      elseif: {
        py: R`def mention(note: float) -> str:
    if note >= 16:
        return "Très bien"
    elif note >= 14:
        return "Bien"
    elif note >= 12:
        return "Assez bien"
    elif note >= 10:
        return "Passable"
    else:
        return "Ajourné"`,
        java: R`static String mention(double note) {
    if (note >= 16) {
        return "Très bien";
    } else if (note >= 14) {
        return "Bien";
    } else if (note >= 12) {
        return "Assez bien";
    } else if (note >= 10) {
        return "Passable";
    } else {
        return "Ajourné";
    }
}`,
        js: R`function mention(note) {
  if (note >= 16) return "Très bien";
  else if (note >= 14) return "Bien";
  else if (note >= 12) return "Assez bien";
  else if (note >= 10) return "Passable";
  else return "Ajourné";
}`,
        ts: R`function mention(note: number): string {
  if (note >= 16) return "Très bien";
  else if (note >= 14) return "Bien";
  else if (note >= 12) return "Assez bien";
  else if (note >= 10) return "Passable";
  else return "Ajourné";
}`,
        kt: R`fun mention(note: Double): String {
    if (note >= 16) return "Très bien"
    else if (note >= 14) return "Bien"
    else if (note >= 12) return "Assez bien"
    else if (note >= 10) return "Passable"
    else return "Ajourné"
}`,
        cs: R`static string Mention(double note)
{
    if (note >= 16) return "Très bien";
    else if (note >= 14) return "Bien";
    else if (note >= 12) return "Assez bien";
    else if (note >= 10) return "Passable";
    else return "Ajourné";
}`,
        go: R`func mention(note float64) string {
	if note >= 16 {
		return "Très bien"
	} else if note >= 14 {
		return "Bien"
	} else if note >= 12 {
		return "Assez bien"
	} else if note >= 10 {
		return "Passable"
	}
	return "Ajourné"
}`,
        rs: R`fn mention(note: f64) -> &'static str {
    if note >= 16.0 {
        "Très bien"           // en Rust, if est une expression : pas besoin de return
    } else if note >= 14.0 {
        "Bien"
    } else if note >= 12.0 {
        "Assez bien"
    } else if note >= 10.0 {
        "Passable"
    } else {
        "Ajourné"
    }
}`,
        c: R`const char *mention(double note) {
    if (note >= 16) return "Très bien";
    else if (note >= 14) return "Bien";
    else if (note >= 12) return "Assez bien";
    else if (note >= 10) return "Passable";
    else return "Ajourné";
}`,
        cpp: R`std::string mention(double note) {
    if (note >= 16) return "Très bien";
    else if (note >= 14) return "Bien";
    else if (note >= 12) return "Assez bien";
    else if (note >= 10) return "Passable";
    else return "Ajourné";
}`,
        dart: R`String mention(double note) {
  if (note >= 16) return 'Très bien';
  else if (note >= 14) return 'Bien';
  else if (note >= 12) return 'Assez bien';
  else if (note >= 10) return 'Passable';
  else return 'Ajourné';
}`,
      },
      combiner: {
        py: R`age, a_billet, est_vip = 20, False, True
if age >= 18 and (a_billet or est_vip):
    print("Entrée autorisée")
if not a_billet:
    print("Pensez à acheter un billet")`,
        java: R`int age = 20; boolean aBillet = false, estVip = true;
if (age >= 18 && (aBillet || estVip)) {
    System.out.println("Entrée autorisée");
}
if (!aBillet) System.out.println("Pensez à acheter un billet");`,
        js: R`const age = 20, aBillet = false, estVip = true;
if (age >= 18 && (aBillet || estVip)) console.log("Entrée autorisée");
if (!aBillet) console.log("Pensez à acheter un billet");`,
        kt: R`val age = 20; val aBillet = false; val estVip = true
if (age >= 18 && (aBillet || estVip)) println("Entrée autorisée")
if (!aBillet) println("Pensez à acheter un billet")`,
        cs: R`int age = 20; bool aBillet = false, estVip = true;
if (age >= 18 && (aBillet || estVip)) Console.WriteLine("Entrée autorisée");
if (!aBillet) Console.WriteLine("Pensez à acheter un billet");`,
        go: R`age, aBillet, estVip := 20, false, true
if age >= 18 && (aBillet || estVip) {
	fmt.Println("Entrée autorisée")
}`,
        rs: R`let (age, a_billet, est_vip) = (20, false, true);
if age >= 18 && (a_billet || est_vip) {
    println!("Entrée autorisée");
}`,
        c: R`int age = 20; bool a_billet = false, est_vip = true;
if (age >= 18 && (a_billet || est_vip)) {
    printf("Entrée autorisée\n");
}`,
        cpp: R`int age = 20; bool aBillet = false, estVip = true;
if (age >= 18 && (aBillet || estVip)) std::cout << "Entrée autorisée\n";`,
        dart: R`final age = 20, aBillet = false, estVip = true;
if (age >= 18 && (aBillet || estVip)) print('Entrée autorisée');`,
      },
      switch: {
        py: R`def nom_jour(n: int) -> str:
    match n:                      # Python 3.10+
        case 1:
            return "lundi"
        case 6 | 7:               # plusieurs valeurs
            return "week-end"
        case _:                   # _ : tous les autres cas
            return "semaine"
# Avant 3.10, on utilisait if/elif ou un dictionnaire.`,
        java: R`static String nomJour(int n) {
    switch (n) {                     // forme moderne (Java 14+) : pas de break
        case 1 -> { return "lundi"; }
        case 6, 7 -> { return "week-end"; }
        default -> { return "semaine"; }
    }
}
// Forme classique : chaque case doit finir par break, sinon on « tombe » dans le suivant.`,
        js: R`function nomJour(n) {
  switch (n) {
    case 1:
      return "lundi";
    case 6:
    case 7:
      return "week-end";
    default:
      return "semaine";
  }
}
// Sans return, il faut un break à la fin de chaque case !`,
        kt: R`fun nomJour(n: Int): String = when (n) {
    1 -> "lundi"
    6, 7 -> "week-end"
    in 2..5 -> "semaine"          // when accepte aussi des intervalles
    else -> "inconnu"
}`,
        cs: R`static string NomJour(int n) => n switch      // expression switch (C# 8+)
{
    1 => "lundi",
    6 or 7 => "week-end",
    >= 2 and <= 5 => "semaine",
    _ => "inconnu"
};`,
        go: R`func nomJour(n int) string {
	switch n {               // en Go, pas de « chute » : pas besoin de break
	case 1:
		return "lundi"
	case 6, 7:
		return "week-end"
	default:
		return "semaine"
	}
}`,
        rs: R`fn nom_jour(n: u32) -> &'static str {
    match n {                    // match doit couvrir TOUS les cas
        1 => "lundi",
        6 | 7 => "week-end",
        2..=5 => "semaine",
        _ => "inconnu",
    }
}`,
        c: R`const char *nom_jour(int n) {
    switch (n) {
        case 1: return "lundi";
        case 6:
        case 7: return "week-end";
        default: return "semaine";
    }
}
// Sans return, chaque case doit se terminer par break;`,
        cpp: R`std::string nomJour(int n) {
    switch (n) {
        case 1: return "lundi";
        case 6: case 7: return "week-end";
        default: return "semaine";
    }
}`,
        dart: R`String nomJour(int n) => switch (n) {      // Dart 3
      1 => 'lundi',
      6 || 7 => 'week-end',
      >= 2 && <= 5 => 'semaine',
      _ => 'inconnu',
    };`,
      },
      ternaire: {
        py: R`statut = "majeur" if age >= 18 else "mineur"`,
        java: R`String statut = age >= 18 ? "majeur" : "mineur";`,
        js: R`const statut = age >= 18 ? "majeur" : "mineur";`,
        kt: R`val statut = if (age >= 18) "majeur" else "mineur"   // if est une expression en Kotlin`,
        cs: R`string statut = age >= 18 ? "majeur" : "mineur";`,
        go: R`// Go n'a pas d'opérateur ternaire, volontairement :
statut := "mineur"
if age >= 18 {
	statut = "majeur"
}`,
        rs: R`let statut = if age >= 18 { "majeur" } else { "mineur" };`,
        c: R`const char *statut = age >= 18 ? "majeur" : "mineur";`,
        cpp: R`std::string statut = age >= 18 ? "majeur" : "mineur";`,
        dart: R`final statut = age >= 18 ? 'majeur' : 'mineur';`,
      },
      garde: {
        py: R`def prix_billet(age: int, etudiant: bool) -> float:
    if age < 0:
        raise ValueError("âge invalide")   # cas anormal : on sort tout de suite
    if age < 4:
        return 0.0                         # cas particulier : on sort
    if age < 18 or etudiant:
        return 6.5
    return 10.0                            # cas normal, sans imbrication`,
        java: R`static double prixBillet(int age, boolean etudiant) {
    if (age < 0) throw new IllegalArgumentException("âge invalide");
    if (age < 4) return 0;
    if (age < 18 || etudiant) return 6.5;
    return 10;
}`,
        js: R`function prixBillet(age, etudiant) {
  if (age < 0) throw new RangeError("âge invalide");
  if (age < 4) return 0;
  if (age < 18 || etudiant) return 6.5;
  return 10;
}`,
        kt: R`fun prixBillet(age: Int, etudiant: Boolean): Double {
    require(age >= 0) { "âge invalide" }
    if (age < 4) return 0.0
    if (age < 18 || etudiant) return 6.5
    return 10.0
}`,
        cs: R`static double PrixBillet(int age, bool etudiant)
{
    if (age < 0) throw new ArgumentException("âge invalide");
    if (age < 4) return 0;
    if (age < 18 || etudiant) return 6.5;
    return 10;
}`,
        go: R`func prixBillet(age int, etudiant bool) (float64, error) {
	if age < 0 {
		return 0, errors.New("âge invalide")
	}
	if age < 4 {
		return 0, nil
	}
	if age < 18 || etudiant {
		return 6.5, nil
	}
	return 10, nil
}`,
        rs: R`fn prix_billet(age: i32, etudiant: bool) -> Result<f64, String> {
    if age < 0 {
        return Err("âge invalide".to_string());
    }
    if age < 4 {
        return Ok(0.0);
    }
    if age < 18 || etudiant {
        return Ok(6.5);
    }
    Ok(10.0)
}`,
        c: R`double prix_billet(int age, bool etudiant) {
    if (age < 0) return -1;          // en C, on signale souvent l'erreur par une valeur spéciale
    if (age < 4) return 0;
    if (age < 18 || etudiant) return 6.5;
    return 10;
}`,
        cpp: R`double prixBillet(int age, bool etudiant) {
    if (age < 0) throw std::invalid_argument("âge invalide");
    if (age < 4) return 0;
    if (age < 18 || etudiant) return 6.5;
    return 10;
}`,
        dart: R`double prixBillet(int age, bool etudiant) {
  if (age < 0) throw ArgumentError('âge invalide');
  if (age < 4) return 0;
  if (age < 18 || etudiant) return 6.5;
  return 10;
}`,
      },
    },
    notes: {
      blocs: {
        py: R`En **Python**, le bloc est défini par l'**indentation** (4 espaces) après les deux-points ´:´. Une indentation incohérente provoque une ´IndentationError´.`,
        java: R`En **Java**, le bloc est entre accolades ´{ }´. Elles sont facultatives pour une seule instruction, mais **mettez-les toujours** : ajouter une 2e ligne sans accolades est un bogue classique.`,
        js: R`En **JavaScript**, le bloc est entre accolades. Mettez-les toujours, même pour une seule ligne.`,
        go: R`En **Go**, les accolades sont **obligatoires** et les parenthèses autour de la condition sont **interdites**.`,
        rs: R`En **Rust**, les accolades sont obligatoires, et la condition doit être un vrai ´bool´ (pas de ´if 1´).`,
        c: R`En **C**, la condition est un entier : 0 = faux, tout le reste = vrai.`,
        kt: R`En **Kotlin**, ´if´ est une **expression** : il renvoie une valeur (´val max = if (a > b) a else b´).`,
      },
      switch: {
        java: R`**Java** : le ´switch´ classique « tombe » dans le cas suivant si on oublie ´break´. La forme fléchée ´case X ->´ (Java 14+) supprime ce piège.`,
        js: R`**JavaScript** : oublier ´break´ fait « tomber » dans le cas suivant. ´switch´ compare avec ´===´.`,
        c: R`**C/C++** : ´switch´ ne fonctionne qu'avec des entiers (ou des caractères), pas avec des chaînes.`,
        rs: R`**Rust** : ´match´ est **exhaustif** : le compilateur refuse un ´match´ qui oublie un cas. C'est une sécurité précieuse.`,
        kt: R`**Kotlin** : ´when´ remplace ´switch´ et accepte valeurs, intervalles, types (´is String´) ou conditions libres.`,
        py: R`**Python** : ´match´ (3.10+) va bien au-delà d'un switch : il sait aussi « déstructurer » des listes et des objets.`,
      },
      verite: {
        py: R`En **Python**, les valeurs « vides » sont considérées comme fausses : ´0´, ´0.0´, ´""´, ´[]´, ´{}´, ´None´. Tout le reste est vrai. On écrit donc ´if liste:´ pour « si la liste n'est pas vide ».`,
        js: R`En **JavaScript**, sont « falsy » : ´false´, ´0´, ´""´, ´null´, ´undefined´, ´NaN´. Tout le reste est « truthy », y compris ´"0"´ et ´[]´ ! Pour une valeur par défaut, préférez ´??´ (seulement null/undefined) à ´||´ (qui remplace aussi 0 et "").`,
        ts: R`Mêmes règles qu'en JavaScript : ´0´, ´""´, ´null´, ´undefined´, ´NaN´ sont « falsy ». Préférez ´??´ à ´||´ pour les valeurs par défaut.`,
        java: R`En **Java**, une condition doit être un vrai ´boolean´ : ´if (liste.size())´ ne compile pas, il faut écrire ´if (!liste.isEmpty())´. C'est plus explicite.`,
        kt: R`En **Kotlin**, une condition doit être un ´Boolean´ : on écrit ´if (liste.isNotEmpty())´.`,
        cs: R`En **C#**, une condition doit être un ´bool´ : pas de conversion implicite depuis un nombre.`,
        go: R`En **Go**, une condition doit être un ´bool´ : on écrit ´if len(liste) > 0´.`,
        rs: R`En **Rust**, une condition doit être un ´bool´ : on écrit ´if !liste.is_empty()´.`,
        c: R`En **C**, toute valeur numérique peut servir de condition : 0 est faux, tout le reste est vrai, et un pointeur ´NULL´ est faux.`,
        cpp: R`En **C++**, comme en C, 0 et ´nullptr´ sont faux ; mais préférez des conditions explicites (´if (!v.empty())´).`,
        dart: R`En **Dart**, une condition doit être un vrai ´bool´ : ´if (liste.isNotEmpty)´.`,
      },
    },
  });

  // =====================================================================
  RD.notion({
    id: 'boucles', ordre: 6, icone: '🔁', titre: 'Les boucles : répéter', cats: ['boucles'],
    resume: 'for, for-each, while, do-while, break / continue, motifs accumulateur, compteur, maximum, drapeau.',
    md: R`
Une **boucle** répète un bloc d'instructions. Sans elle, afficher les nombres de 1 à 1 000 demanderait 1 000 lignes. Avec elle : trois lignes.

Il y a deux grandes familles :
- **on sait combien de tours faire** (ou on parcourt une collection) : boucle ´for´ ;
- **on répète tant qu'une condition est vraie**, sans savoir à l'avance combien de fois : boucle ´while´.

### for : compter
@@code forcompteur@@

>! **L'erreur « off-by-one » (décalage de un).** La plupart des intervalles de boucle **excluent la borne de fin** : ´range(1, 5)´ en Python donne 1, 2, 3, 4 (pas 5). En C, Java, JS…, ´for (i = 0; i < n; i++)´ fait exactement ´n´ tours, de 0 à n−1. Pour inclure la fin, on écrit ´<=´ (ou ´1..=5´ en Rust, ´1..5´ en Kotlin). Vérifiez toujours le **premier** et le **dernier** tour.

### for-each : parcourir une collection
Quand on veut juste visiter **chaque élément** d'une liste, sans avoir besoin de sa position, la boucle « pour chaque » est plus simple et évite les erreurs d'indice.

@@code foreach@@

### while : tant que…
@@code while@@

>! **La boucle infinie.** Si la condition d'un ´while´ ne devient jamais fausse, le programme tourne sans fin. Vérifiez que **quelque chose change** à chaque tour et rapproche de la sortie (ici, ´solde´ augmente). Dans cette plateforme, un programme qui tourne trop longtemps est arrêté au bout de 10 secondes.

### do… while : au moins une fois
Variante où la condition est testée **à la fin** : le bloc est donc toujours exécuté au moins une fois. Pratique pour « demander une saisie jusqu'à ce qu'elle soit valide ».

@@code dowhile@@

### break et continue
- ´break´ **sort** immédiatement de la boucle (on a trouvé ce qu'on cherchait).
- ´continue´ **passe au tour suivant** (on ignore cet élément).

@@code breakcontinue@@

### Les motifs à connaître par cœur
Presque tous les exercices de boucle reposent sur quatre motifs. Reconnaissez-les et 80 % du travail est fait.

| Motif | Avant la boucle | Dans la boucle | Exemple |
|---|---|---|---|
| **Accumulateur** | ´total = 0´ | ´total += x´ | somme, produit (départ à 1), concaténation |
| **Compteur** | ´n = 0´ | ´if (condition) n += 1´ | combien de notes ≥ 10 ? |
| **Meilleur** (max/min) | ´meilleur = premier élément´ | ´if (x > meilleur) meilleur = x´ | plus grande valeur, plus long mot |
| **Drapeau** | ´trouve = faux´ | ´if (condition) { trouve = vrai; break }´ | la liste contient-elle un négatif ? |

@@code motifs@@

>! Pour le maximum, n'initialisez pas ´meilleur = 0´ : si tous les nombres sont négatifs, vous renverriez 0, qui n'est même pas dans la liste ! Partez du **premier élément**.

### Boucles imbriquées
Une boucle dans une boucle : pour chaque tour de la boucle extérieure, la boucle intérieure fait **tous** ses tours. Idéal pour les tableaux à deux dimensions (lignes × colonnes), les tables de multiplication, ou comparer chaque élément à tous les autres.

@@code imbriquees@@

>? Deux boucles imbriquées sur une liste de ´n´ éléments font ´n × n´ tours. Pour 1 000 éléments, c'est 1 million d'opérations ; pour 1 million d'éléments, mille milliards : beaucoup trop. Voir la notion de **complexité** dans le parcours Fondamentaux.

>+ - ´for´ quand on connaît le nombre de tours (ou qu'on parcourt une collection) ; ´while´ quand on répète « tant que ».
> - La borne de fin est généralement **exclue** : vérifiez le premier et le dernier tour.
> - Une boucle ´while´ doit faire évoluer sa condition, sinon elle est infinie.
> - Quatre motifs : accumulateur, compteur, meilleur, drapeau.

>> Écrivez une boucle qui affiche la table de multiplication de 7 (de 7 × 1 à 7 × 10), puis une fonction qui compte les voyelles d'un mot.
`,
    code: {
      forcompteur: {
        py: R`for i in range(1, 6):        # 1, 2, 3, 4, 5  (6 exclu)
    print(i)
for i in range(10, 0, -2):    # 10, 8, 6, 4, 2 (pas de -2)
    print(i)`,
        java: R`for (int i = 1; i <= 5; i++) {      // départ ; condition ; pas
    System.out.println(i);
}
for (int i = 10; i > 0; i -= 2) System.out.println(i);   // 10 8 6 4 2`,
        js: R`for (let i = 1; i <= 5; i++) {
  console.log(i);
}
for (let i = 10; i > 0; i -= 2) console.log(i);`,
        kt: R`for (i in 1..5) println(i)              // 1 à 5 inclus
for (i in 0 until 5) println(i)         // 0 à 4
for (i in 10 downTo 1 step 2) println(i) // 10 8 6 4 2`,
        cs: R`for (int i = 1; i <= 5; i++)
{
    Console.WriteLine(i);
}`,
        go: R`for i := 1; i <= 5; i++ {      // en Go, for est la SEULE boucle
	fmt.Println(i)
}`,
        rs: R`for i in 1..=5 {          // 1 à 5 inclus (1..5 exclurait 5)
    println!("{}", i);
}
for i in (2..=10).rev().step_by(2) { println!("{}", i); }   // 10 8 6 4 2`,
        c: R`for (int i = 1; i <= 5; i++) {
    printf("%d\n", i);
}`,
        cpp: R`for (int i = 1; i <= 5; i++) {
    std::cout << i << "\n";
}`,
        dart: R`for (var i = 1; i <= 5; i++) {
  print(i);
}`,
      },
      foreach: {
        py: R`fruits = ["pomme", "kiwi", "mangue"]
for fruit in fruits:
    print(fruit)
for i, fruit in enumerate(fruits):     # avec la position
    print(i, fruit)`,
        java: R`List<String> fruits = List.of("pomme", "kiwi", "mangue");
for (String fruit : fruits) {
    System.out.println(fruit);
}`,
        js: R`const fruits = ["pomme", "kiwi", "mangue"];
for (const fruit of fruits) {        // of : les valeurs
  console.log(fruit);
}
fruits.forEach((fruit, i) => console.log(i, fruit));
// Attention : for...in parcourt les CLÉS (indices "0", "1"…), pas les valeurs.`,
        kt: R`val fruits = listOf("pomme", "kiwi", "mangue")
for (fruit in fruits) println(fruit)
for ((i, fruit) in fruits.withIndex()) println("$i $fruit")`,
        cs: R`var fruits = new List<string> { "pomme", "kiwi", "mangue" };
foreach (var fruit in fruits)
{
    Console.WriteLine(fruit);
}`,
        go: R`fruits := []string{"pomme", "kiwi", "mangue"}
for i, fruit := range fruits {     // range donne l'indice ET la valeur
	fmt.Println(i, fruit)
}
for _, fruit := range fruits {     // _ : on ignore l'indice
	fmt.Println(fruit)
}`,
        rs: R`let fruits = vec!["pomme", "kiwi", "mangue"];
for fruit in &fruits {            // & : on emprunte, la liste reste utilisable
    println!("{}", fruit);
}
for (i, fruit) in fruits.iter().enumerate() {
    println!("{} {}", i, fruit);
}`,
        c: R`const char *fruits[] = {"pomme", "kiwi", "mangue"};
int n = sizeof fruits / sizeof fruits[0];   // nombre d'éléments
for (int i = 0; i < n; i++) {
    printf("%s\n", fruits[i]);
}`,
        cpp: R`std::vector<std::string> fruits = {"pomme", "kiwi", "mangue"};
for (const auto& fruit : fruits) {     // const auto& : sans copie, sans modification
    std::cout << fruit << "\n";
}`,
        dart: R`final fruits = ['pomme', 'kiwi', 'mangue'];
for (final fruit in fruits) {
  print(fruit);
}`,
      },
      while: {
        py: R`solde = 100.0
annees = 0
while solde < 200:          # tant que le solde n'a pas doublé
    solde *= 1.05           # +5 % par an : la condition évolue
    annees += 1
print(annees, "ans")        # 15 ans`,
        java: R`double solde = 100;
int annees = 0;
while (solde < 200) {
    solde *= 1.05;
    annees++;
}
System.out.println(annees + " ans");`,
        js: R`let solde = 100, annees = 0;
while (solde < 200) {
  solde *= 1.05;
  annees++;
}
console.log(annees, "ans");`,
        kt: R`var solde = 100.0
var annees = 0
while (solde < 200) {
    solde *= 1.05
    annees++
}`,
        cs: R`double solde = 100; int annees = 0;
while (solde < 200)
{
    solde *= 1.05;
    annees++;
}`,
        go: R`solde, annees := 100.0, 0
for solde < 200 {          // « for condition » joue le rôle de while
	solde *= 1.05
	annees++
}`,
        rs: R`let mut solde = 100.0;
let mut annees = 0;
while solde < 200.0 {
    solde *= 1.05;
    annees += 1;
}
// loop { ... break; } : boucle infinie dont on sort avec break`,
        c: R`double solde = 100; int annees = 0;
while (solde < 200) {
    solde *= 1.05;
    annees++;
}`,
        cpp: R`double solde = 100; int annees = 0;
while (solde < 200) {
    solde *= 1.05;
    ++annees;
}`,
        dart: R`var solde = 100.0, annees = 0;
while (solde < 200) {
  solde *= 1.05;
  annees++;
}`,
      },
      dowhile: {
        py: R`# Python n'a pas de do-while : on utilise while True + break
while True:
    reponse = input("Nombre entre 1 et 10 : ")
    if reponse.isdigit() and 1 <= int(reponse) <= 10:
        break`,
        java: R`Scanner sc = new Scanner(System.in);
int n;
do {
    System.out.print("Nombre entre 1 et 10 : ");
    n = sc.nextInt();
} while (n < 1 || n > 10);`,
        js: R`let n;
do {
  n = Number(prompt("Nombre entre 1 et 10 :"));
} while (!(n >= 1 && n <= 10));`,
        kt: R`var n: Int
do {
    print("Nombre entre 1 et 10 : ")
    n = readln().toIntOrNull() ?: 0
} while (n !in 1..10)`,
        cs: R`int n;
do
{
    Console.Write("Nombre entre 1 et 10 : ");
} while (!int.TryParse(Console.ReadLine(), out n) || n < 1 || n > 10);`,
        go: R`// Go n'a pas de do-while : for { ... if ok { break } }
var n int
for {
	fmt.Print("Nombre entre 1 et 10 : ")
	fmt.Scan(&n)
	if n >= 1 && n <= 10 {
		break
	}
}`,
        rs: R`// Rust : loop + break
let n = loop {
    let mut s = String::new();
    std::io::stdin().read_line(&mut s).unwrap();
    if let Ok(v) = s.trim().parse::<i32>() {
        if (1..=10).contains(&v) { break v; }   // break peut renvoyer une valeur
    }
};`,
        c: R`int n;
do {
    printf("Nombre entre 1 et 10 : ");
    if (scanf("%d", &n) != 1) return 1;
} while (n < 1 || n > 10);`,
        cpp: R`int n;
do {
    std::cout << "Nombre entre 1 et 10 : ";
    std::cin >> n;
} while (n < 1 || n > 10);`,
        dart: R`int? n;
do {
  n = int.tryParse(stdin.readLineSync() ?? '');
} while (n == null || n < 1 || n > 10);`,
      },
      breakcontinue: {
        py: R`for n in [4, 7, -1, 9, 12]:
    if n < 0:
        break          # arrêt total au premier négatif
    if n % 2 == 1:
        continue       # on saute les impairs
    print(n)           # affiche 4 seulement`,
        java: R`for (int n : new int[]{4, 7, -1, 9, 12}) {
    if (n < 0) break;
    if (n % 2 == 1) continue;
    System.out.println(n);
}`,
        js: R`for (const n of [4, 7, -1, 9, 12]) {
  if (n < 0) break;
  if (n % 2 === 1) continue;
  console.log(n);
}`,
        kt: R`for (n in listOf(4, 7, -1, 9, 12)) {
    if (n < 0) break
    if (n % 2 == 1) continue
    println(n)
}`,
        cs: R`foreach (int n in new[] { 4, 7, -1, 9, 12 })
{
    if (n < 0) break;
    if (n % 2 == 1) continue;
    Console.WriteLine(n);
}`,
        go: R`for _, n := range []int{4, 7, -1, 9, 12} {
	if n < 0 {
		break
	}
	if n%2 == 1 {
		continue
	}
	fmt.Println(n)
}`,
        rs: R`for n in [4, 7, -1, 9, 12] {
    if n < 0 { break; }
    if n % 2 == 1 { continue; }
    println!("{}", n);
}`,
        c: R`int t[] = {4, 7, -1, 9, 12};
for (int i = 0; i < 5; i++) {
    if (t[i] < 0) break;
    if (t[i] % 2 == 1) continue;
    printf("%d\n", t[i]);
}`,
        cpp: R`for (int n : {4, 7, -1, 9, 12}) {
    if (n < 0) break;
    if (n % 2 == 1) continue;
    std::cout << n << "\n";
}`,
        dart: R`for (final n in [4, 7, -1, 9, 12]) {
  if (n < 0) break;
  if (n % 2 == 1) continue;
  print(n);
}`,
      },
      motifs: {
        py: R`notes = [12, 8, 15, 9, 18]
total = 0                      # accumulateur
admis = 0                      # compteur
meilleure = notes[0]           # meilleur : on part du premier élément
a_echoue = False               # drapeau
for n in notes:
    total += n
    if n >= 10:
        admis += 1
    if n > meilleure:
        meilleure = n
    if n < 10:
        a_echoue = True
moyenne = total / len(notes)   # 12.2`,
        java: R`int[] notes = {12, 8, 15, 9, 18};
int total = 0, admis = 0, meilleure = notes[0];
boolean aEchoue = false;
for (int n : notes) {
    total += n;
    if (n >= 10) admis++;
    if (n > meilleure) meilleure = n;
    if (n < 10) aEchoue = true;
}
double moyenne = (double) total / notes.length;   // cast : sinon division entière !`,
        js: R`const notes = [12, 8, 15, 9, 18];
let total = 0, admis = 0, meilleure = notes[0], aEchoue = false;
for (const n of notes) {
  total += n;
  if (n >= 10) admis++;
  if (n > meilleure) meilleure = n;
  if (n < 10) aEchoue = true;
}
const moyenne = total / notes.length;`,
        kt: R`val notes = listOf(12, 8, 15, 9, 18)
var total = 0; var admis = 0; var meilleure = notes[0]; var aEchoue = false
for (n in notes) {
    total += n
    if (n >= 10) admis++
    if (n > meilleure) meilleure = n
    if (n < 10) aEchoue = true
}
val moyenne = total.toDouble() / notes.size`,
        cs: R`int[] notes = { 12, 8, 15, 9, 18 };
int total = 0, admis = 0, meilleure = notes[0];
bool aEchoue = false;
foreach (int n in notes)
{
    total += n;
    if (n >= 10) admis++;
    if (n > meilleure) meilleure = n;
    if (n < 10) aEchoue = true;
}
double moyenne = (double)total / notes.Length;`,
        go: R`notes := []int{12, 8, 15, 9, 18}
total, admis, meilleure, aEchoue := 0, 0, notes[0], false
for _, n := range notes {
	total += n
	if n >= 10 {
		admis++
	}
	if n > meilleure {
		meilleure = n
	}
	if n < 10 {
		aEchoue = true
	}
}
moyenne := float64(total) / float64(len(notes))`,
        rs: R`let notes = [12, 8, 15, 9, 18];
let (mut total, mut admis, mut meilleure, mut a_echoue) = (0, 0, notes[0], false);
for &n in &notes {
    total += n;
    if n >= 10 { admis += 1; }
    if n > meilleure { meilleure = n; }
    if n < 10 { a_echoue = true; }
}
let moyenne = total as f64 / notes.len() as f64;`,
        c: R`int notes[] = {12, 8, 15, 9, 18};
int n = 5, total = 0, admis = 0, meilleure = notes[0];
bool a_echoue = false;
for (int i = 0; i < n; i++) {
    total += notes[i];
    if (notes[i] >= 10) admis++;
    if (notes[i] > meilleure) meilleure = notes[i];
    if (notes[i] < 10) a_echoue = true;
}
double moyenne = (double) total / n;`,
        cpp: R`std::vector<int> notes = {12, 8, 15, 9, 18};
int total = 0, admis = 0, meilleure = notes[0];
bool aEchoue = false;
for (int n : notes) {
    total += n;
    if (n >= 10) admis++;
    if (n > meilleure) meilleure = n;
    if (n < 10) aEchoue = true;
}
double moyenne = static_cast<double>(total) / notes.size();`,
        dart: R`final notes = [12, 8, 15, 9, 18];
var total = 0, admis = 0, meilleure = notes[0], aEchoue = false;
for (final n in notes) {
  total += n;
  if (n >= 10) admis++;
  if (n > meilleure) meilleure = n;
  if (n < 10) aEchoue = true;
}
final moyenne = total / notes.length;`,
      },
      imbriquees: {
        py: R`for i in range(1, 4):
    ligne = ""
    for j in range(1, 4):
        ligne += f"{i * j:4}"
    print(ligne)
#    1   2   3
#    2   4   6
#    3   6   9`,
        java: R`for (int i = 1; i <= 3; i++) {
    StringBuilder ligne = new StringBuilder();
    for (int j = 1; j <= 3; j++) ligne.append(String.format("%4d", i * j));
    System.out.println(ligne);
}`,
        js: R`for (let i = 1; i <= 3; i++) {
  let ligne = "";
  for (let j = 1; j <= 3; j++) ligne += String(i * j).padStart(4);
  console.log(ligne);
}`,
        kt: R`for (i in 1..3) {
    println((1..3).joinToString("") { j -> "%4d".format(i * j) })
}`,
        cs: R`for (int i = 1; i <= 3; i++)
{
    for (int j = 1; j <= 3; j++) Console.Write(${D}"{i * j,4}");
    Console.WriteLine();
}`,
        go: R`for i := 1; i <= 3; i++ {
	for j := 1; j <= 3; j++ {
		fmt.Printf("%4d", i*j)
	}
	fmt.Println()
}`,
        rs: R`for i in 1..=3 {
    for j in 1..=3 {
        print!("{:4}", i * j);
    }
    println!();
}`,
        c: R`for (int i = 1; i <= 3; i++) {
    for (int j = 1; j <= 3; j++) printf("%4d", i * j);
    printf("\n");
}`,
        cpp: R`for (int i = 1; i <= 3; i++) {
    for (int j = 1; j <= 3; j++) std::cout << std::setw(4) << i * j;
    std::cout << "\n";
}`,
        dart: R`for (var i = 1; i <= 3; i++) {
  var ligne = '';
  for (var j = 1; j <= 3; j++) ligne += '${D}{i * j}'.padLeft(4);
  print(ligne);
}`,
      },
    },
  });

  // =====================================================================
  RD.notion({
    id: 'fonctions', ordre: 7, icone: '🧩', titre: 'Les fonctions : découper et réutiliser', cats: ['fonctions'],
    resume: 'Définir, appeler, paramètres, valeur de retour, portée, valeurs par défaut, passage par valeur ou référence, récursivité.',
    md: R`
Une **fonction** est un petit programme dans le programme : on lui donne un **nom**, des **entrées** (les paramètres), elle fait un travail et rend un **résultat** (la valeur de retour). Comme une machine à café : on y met de l'eau et une capsule (entrées), on appuie (appel), on récupère un café (retour). On n'a pas besoin de savoir comment elle fonctionne à l'intérieur pour s'en servir.

### Pourquoi des fonctions ?
- **Ne pas se répéter** : un calcul écrit une fois, utilisé partout. Si on le corrige, il est corrigé partout.
- **Nommer une idée** : ´calculerTva(prix)´ se lit mieux que la formule brute.
- **Découper** un gros problème en petites étapes faciles à comprendre et à **tester**.

### Définir et appeler
@@code definir@@

- Les **paramètres** sont les variables déclarées dans la définition (´prixHt´, ´taux´).
- Les **arguments** sont les valeurs réelles passées à l'appel (´100´, ´0.2´).
- ´return´ **renvoie** le résultat **et termine** la fonction immédiatement.

>! **Renvoyer n'est pas afficher.** Une fonction qui fait ´print(resultat)´ au lieu de ´return resultat´ affiche le nombre à l'écran, mais l'appelant ne peut rien en faire (ni l'additionner, ni le tester). Dans les exercices, on vous demande presque toujours de **renvoyer**.

### Une fonction sans résultat
Certaines fonctions agissent (afficher, enregistrer un fichier) sans rien renvoyer. Leur type de retour est ´void´ (Java, C, C#, Dart…), ´Unit´ (Kotlin), ´()´ (Rust), ou elles renvoient ´None´ en Python.

### Valeurs par défaut et arguments nommés
@@code defaut@@

### La portée : où vit une variable ?
Une variable déclarée **dans** une fonction est **locale** : elle naît à l'appel et disparaît à la fin. Elle n'est pas visible de l'extérieur, et deux fonctions peuvent avoir chacune leur variable ´total´ sans conflit.

@@code portee@@

>* Évitez les **variables globales** modifiées par plusieurs fonctions : on ne sait plus qui change quoi. Faites entrer les données par les **paramètres** et sortir par le **retour**.

### Passage par valeur, passage par référence
Quand on passe un argument, la fonction reçoit-elle **une copie** ou **l'original** ?
- Les **nombres, booléens** (et les chaînes, qui sont non modifiables dans la plupart des langages) se comportent comme des **copies** : modifier le paramètre ne change rien chez l'appelant.
- Les **objets, listes, tableaux** sont transmis par **référence** (on passe « l'adresse » de l'objet) : si la fonction **modifie** la liste, l'appelant voit la modification.

@@code reference@@

@@note reference@@

### Fonctions pures
Une fonction est **pure** si son résultat ne dépend **que** de ses paramètres et qu'elle ne modifie **rien** à l'extérieur. ´carre(x)´ est pure ; une fonction qui lit l'heure ou modifie une variable globale ne l'est pas. Les fonctions pures sont faciles à tester, à comprendre et à réutiliser : écrivez-en le plus possible.

### La récursivité : une fonction qui s'appelle elle-même
Certains problèmes se définissent naturellement à partir d'une version **plus petite** d'eux-mêmes : la factorielle ´5! = 5 × 4!´, parcourir un dossier qui contient des sous-dossiers, un arbre généalogique…

@@code recursif@@

Une fonction récursive a toujours deux parties :
1. un **cas de base** qui s'arrête sans s'appeler (´n <= 1´) ;
2. un **cas récursif** qui s'appelle sur un problème **plus petit** (´n - 1´), pour finir par atteindre le cas de base.

>! Sans cas de base (ou si le problème ne rapetisse pas), la fonction s'appelle à l'infini jusqu'à **déborder la pile d'appels** : ´RecursionError´ en Python, ´StackOverflowError´ en Java, plantage en C.

>+ - Une fonction : un nom, des paramètres, un corps, une valeur de retour.
> - ´return´ renvoie le résultat **et** sort de la fonction ; ce n'est pas un affichage.
> - Les variables locales n'existent que pendant l'appel.
> - Nombres : copiés ; listes et objets : partagés (une modification se voit à l'extérieur).
> - Récursivité = cas de base + appel sur un problème plus petit.

>> Écrivez ´aire(largeur, hauteur)´ qui renvoie l'aire d'un rectangle, avec ´hauteur´ égale à ´largeur´ par défaut (un carré). Puis écrivez ´puissance(x, n)´ de manière récursive (´x^0 = 1´, ´x^n = x × x^(n-1)´).
`,
    code: {
      definir: {
        py: R`def prix_ttc(prix_ht: float, taux: float) -> float:
    """Renvoie le prix toutes taxes comprises."""
    return prix_ht * (1 + taux)

total = prix_ttc(100, 0.2)      # appel : total vaut 120.0
print(prix_ttc(50, 0.055))      # 52.75`,
        java: R`static double prixTtc(double prixHt, double taux) {
    return prixHt * (1 + taux);
}

double total = prixTtc(100, 0.2);    // 120.0`,
        js: R`function prixTtc(prixHt, taux) {
  return prixHt * (1 + taux);
}
// forme « fonction fléchée », très courante :
const prixTtc2 = (prixHt, taux) => prixHt * (1 + taux);

const total = prixTtc(100, 0.2);   // 120`,
        ts: R`function prixTtc(prixHt: number, taux: number): number {
  return prixHt * (1 + taux);
}
const prixTtc2 = (prixHt: number, taux: number): number => prixHt * (1 + taux);`,
        kt: R`fun prixTtc(prixHt: Double, taux: Double): Double {
    return prixHt * (1 + taux)
}
// forme courte quand le corps est une seule expression :
fun prixTtc2(prixHt: Double, taux: Double) = prixHt * (1 + taux)`,
        cs: R`static double PrixTtc(double prixHt, double taux)
{
    return prixHt * (1 + taux);
}
static double PrixTtc2(double prixHt, double taux) => prixHt * (1 + taux);`,
        go: R`func prixTtc(prixHt, taux float64) float64 {
	return prixHt * (1 + taux)
}

// Go peut renvoyer PLUSIEURS valeurs :
func division(a, b int) (int, int) {
	return a / b, a % b
}
// q, r := division(17, 5)   ->  3, 2`,
        rs: R`fn prix_ttc(prix_ht: f64, taux: f64) -> f64 {
    prix_ht * (1.0 + taux)      // dernière expression SANS point-virgule = valeur renvoyée
}

let total = prix_ttc(100.0, 0.2);`,
        c: R`double prix_ttc(double prix_ht, double taux) {
    return prix_ht * (1 + taux);
}
/* En C, une fonction doit être déclarée AVANT d'être utilisée
   (ou annoncée par un prototype : double prix_ttc(double, double);) */`,
        cpp: R`double prixTtc(double prixHt, double taux) {
    return prixHt * (1 + taux);
}
auto prixTtc2 = [](double prixHt, double taux) { return prixHt * (1 + taux); };   // lambda`,
        dart: R`double prixTtc(double prixHt, double taux) {
  return prixHt * (1 + taux);
}
double prixTtc2(double prixHt, double taux) => prixHt * (1 + taux);`,
      },
      defaut: {
        py: R`def saluer(nom: str, formule: str = "Bonjour") -> str:
    return f"{formule} {nom} !"

saluer("Awa")                      # "Bonjour Awa !"
saluer("Awa", formule="Salut")     # argument nommé`,
        java: R`// Java n'a pas de valeurs par défaut : on écrit plusieurs versions (surcharge)
static String saluer(String nom, String formule) { return formule + " " + nom + " !"; }
static String saluer(String nom) { return saluer(nom, "Bonjour"); }`,
        js: R`function saluer(nom, formule = "Bonjour") {
  return ${B}${D}{formule} ${D}{nom} !${B};
}
saluer("Awa");             // "Bonjour Awa !"
// arguments « nommés » : on passe un objet
function creerCompte({ nom, actif = true }) { /* ... */ }`,
        kt: R`fun saluer(nom: String, formule: String = "Bonjour") = "$formule $nom !"

saluer("Awa")
saluer("Awa", formule = "Salut")     // argument nommé`,
        cs: R`static string Saluer(string nom, string formule = "Bonjour") => ${D}"{formule} {nom} !";

Saluer("Awa");
Saluer("Awa", formule: "Salut");     // argument nommé`,
        go: R`// Go n'a ni valeurs par défaut ni arguments nommés : on écrit deux fonctions,
// ou on passe une structure d'options.
func saluer(nom string) string { return saluerAvec(nom, "Bonjour") }
func saluerAvec(nom, formule string) string { return formule + " " + nom + " !" }`,
        rs: R`// Rust n'a pas de valeurs par défaut : on utilise Option, ou deux fonctions.
fn saluer(nom: &str, formule: Option<&str>) -> String {
    format!("{} {} !", formule.unwrap_or("Bonjour"), nom)
}
saluer("Awa", None);`,
        c: R`/* Pas de valeurs par défaut en C : deux fonctions aux noms différents. */
void saluer_avec(const char *nom, const char *formule) { printf("%s %s !\n", formule, nom); }
void saluer(const char *nom) { saluer_avec(nom, "Bonjour"); }`,
        cpp: R`std::string saluer(const std::string& nom, const std::string& formule = "Bonjour") {
    return formule + " " + nom + " !";
}`,
        dart: R`String saluer(String nom, {String formule = 'Bonjour'}) => '$formule $nom !';

saluer('Awa');
saluer('Awa', formule: 'Salut');     // paramètre nommé entre { }`,
      },
      portee: {
        py: R`def double(x):
    resultat = x * 2      # variable locale
    return resultat

double(4)
print(resultat)           # NameError : resultat n'existe pas ici`,
        java: R`static int doubler(int x) {
    int resultat = x * 2;   // locale à doubler
    return resultat;
}
// En dehors : resultat est inconnu (erreur de compilation).
// Une variable déclarée dans un bloc { } n'existe que dans ce bloc.`,
        js: R`function doubler(x) {
  const resultat = x * 2;   // locale
  return resultat;
}
// let et const sont limités au bloc { } ; var (ancien) à la fonction entière : évitez var.`,
        kt: R`fun doubler(x: Int): Int {
    val resultat = x * 2    // locale
    return resultat
}`,
        cs: R`static int Doubler(int x)
{
    int resultat = x * 2;   // locale
    return resultat;
}`,
        go: R`func doubler(x int) int {
	resultat := x * 2   // locale
	return resultat
}
// En Go, un nom qui commence par une MAJUSCULE est exporté (visible hors du paquet).`,
        rs: R`fn doubler(x: i32) -> i32 {
    let resultat = x * 2;   // locale : libérée à la fin du bloc
    resultat
}`,
        c: R`int doubler(int x) {
    int resultat = x * 2;   // locale : stockée sur la pile, disparaît au retour
    return resultat;
}`,
        cpp: R`int doubler(int x) {
    int resultat = x * 2;
    return resultat;
}`,
        dart: R`int doubler(int x) {
  final resultat = x * 2;
  return resultat;
}`,
      },
      reference: {
        py: R`def ajouter_bonus(notes: list, n: int):
    notes.append(20)      # modifie la liste de l'appelant
    n = n + 1             # ne modifie que la copie locale

mes_notes, compteur = [12, 15], 0
ajouter_bonus(mes_notes, compteur)
print(mes_notes, compteur)   # [12, 15, 20] 0`,
        java: R`static void ajouterBonus(List<Integer> notes, int n) {
    notes.add(20);   // l'appelant voit le 20
    n = n + 1;       // sans effet à l'extérieur
}
// Java passe TOUJOURS une copie… mais pour un objet, c'est une copie de la référence :
// les deux références désignent le même objet.`,
        js: R`function ajouterBonus(notes, n) {
  notes.push(20);   // modifie le tableau de l'appelant
  n = n + 1;        // copie locale
}
const mesNotes = [12, 15];
ajouterBonus(mesNotes, 0);   // mesNotes vaut [12, 15, 20]
// Pour ne PAS modifier l'original : const copie = [...notes];`,
        kt: R`fun ajouterBonus(notes: MutableList<Int>, n: Int) {
    notes.add(20)     // visible par l'appelant
    // n = n + 1      // interdit : les paramètres Kotlin sont non modifiables
}`,
        cs: R`static void AjouterBonus(List<int> notes, int n)
{
    notes.Add(20);   // visible par l'appelant
    n = n + 1;       // copie locale
}
static void Incrementer(ref int n) { n++; }   // ref : passage par référence explicite`,
        go: R`func ajouterBonus(notes []int, n int) []int {
	n = n + 1                    // copie locale
	return append(notes, 20)     // append peut créer un nouveau tableau : on RENVOIE la tranche
}
func incrementer(n *int) { *n++ }   // un pointeur pour modifier l'original
// x := 0; incrementer(&x)   -> x vaut 1`,
        rs: R`fn ajouter_bonus(notes: &mut Vec<i32>) {   // &mut : emprunt modifiable, explicite
    notes.push(20);
}
let mut mes_notes = vec![12, 15];
ajouter_bonus(&mut mes_notes);    // l'appel aussi doit écrire &mut`,
        c: R`void incrementer(int *n) {   // on passe l'ADRESSE de la variable
    (*n)++;                  // *n : la valeur à cette adresse
}
int x = 0;
incrementer(&x);             // &x : l'adresse de x ; x vaut maintenant 1
/* Un tableau passé à une fonction est toujours transmis par son adresse. */`,
        cpp: R`void ajouterBonus(std::vector<int>& notes) {   // & : référence, pas de copie
    notes.push_back(20);
}
void afficher(const std::vector<int>& notes);  // const & : sans copie ET sans modification
void parCopie(std::vector<int> notes);         // copie complète du vecteur`,
        dart: R`void ajouterBonus(List<int> notes, int n) {
  notes.add(20);   // visible par l'appelant
  n = n + 1;       // copie locale
}`,
      },
      recursif: {
        py: R`def factorielle(n: int) -> int:
    if n <= 1:               # cas de base
        return 1
    return n * factorielle(n - 1)   # cas récursif : problème plus petit

# factorielle(4) = 4 * factorielle(3)
#                = 4 * 3 * factorielle(2)
#                = 4 * 3 * 2 * factorielle(1) = 24`,
        java: R`static long factorielle(int n) {
    if (n <= 1) return 1;
    return n * factorielle(n - 1);
}`,
        js: R`function factorielle(n) {
  if (n <= 1) return 1;
  return n * factorielle(n - 1);
}`,
        kt: R`fun factorielle(n: Int): Long = if (n <= 1) 1 else n * factorielle(n - 1)`,
        cs: R`static long Factorielle(int n) => n <= 1 ? 1 : n * Factorielle(n - 1);`,
        go: R`func factorielle(n int) int {
	if n <= 1 {
		return 1
	}
	return n * factorielle(n-1)
}`,
        rs: R`fn factorielle(n: u64) -> u64 {
    if n <= 1 { 1 } else { n * factorielle(n - 1) }
}`,
        c: R`long long factorielle(int n) {
    if (n <= 1) return 1;
    return n * factorielle(n - 1);
}`,
        cpp: R`long long factorielle(int n) {
    return n <= 1 ? 1 : n * factorielle(n - 1);
}`,
        dart: R`int factorielle(int n) => n <= 1 ? 1 : n * factorielle(n - 1);`,
      },
    },
    notes: {
      reference: {
        py: R`**Python** : tout est référence, mais les nombres, chaînes et tuples sont **non modifiables** ; « modifier » un paramètre de ce type crée un nouvel objet local.`,
        java: R`**Java** passe toujours une copie de la valeur ; pour un objet, cette valeur est une **référence** : les modifications de l'objet sont donc visibles.`,
        go: R`**Go** copie tout ce qu'on passe ; une tranche (slice) ou une map contient en interne un pointeur, donc modifier ses éléments est visible. Pour modifier une variable de l'appelant, passez un **pointeur** (´*int´).`,
        rs: R`**Rust** rend tout explicite : ´x´ (on donne la propriété), ´&x´ (on prête en lecture), ´&mut x´ (on prête en écriture). Le compilateur garantit qu'aucune donnée n'est modifiée par deux endroits à la fois.`,
        c: R`**C** passe **toujours une copie**. Pour qu'une fonction modifie une variable, on lui passe son **adresse** (un pointeur). C'est aussi pour cela que ´scanf´ reçoit ´&age´.`,
        cpp: R`**C++** laisse le choix : par copie (´T´), par référence (´T&´) ou par référence constante (´const T&´, le plus courant pour les gros objets).`,
        cs: R`**C#** : les types valeur (int, double, struct) sont copiés, les classes (List, string…) passent par référence. Les mots-clés ´ref´ et ´out´ forcent le passage par référence.`,
      },
    },
  });
})();
