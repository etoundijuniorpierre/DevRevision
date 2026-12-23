/* Notions communes (2/3) : chaînes, tableaux et listes, dictionnaires et ensembles, absence de valeur, erreurs. */
(function () {
  const R = String.raw;
  const D = '$';

  // =====================================================================
  RD.notion({
    id: 'chaines', ordre: 8, icone: '🔤', titre: 'Les chaînes de caractères', cats: ['chaines'],
    resume: 'Indices, longueur, sous-chaînes, recherche, découpage, parcours caractère par caractère, immuabilité.',
    md: R`
Une **chaîne** (*string*) est une suite de caractères : un mot, une phrase, le contenu d'un fichier. C'est le type le plus manipulé en informatique de gestion : noms, adresses, e-mails, messages, JSON…

### Une chaîne, c'est une rangée de cases numérotées
Chaque caractère a une **position** (son **indice**), qui commence à **0** :

| Indice | 0 | 1 | 2 | 3 | 4 |
|---|---|---|---|---|---|
| Caractère | B | o | n | j | r |

Pour une chaîne de longueur ´n´, le premier caractère est à l'indice ´0´ et le **dernier à l'indice ´n - 1´**.

@@code bases@@

>! Accéder à l'indice ´n´ (ou plus) est une erreur : ´IndexError´ en Python, ´StringIndexOutOfBoundsException´ en Java, ´undefined´ en JavaScript, plantage en Rust, et **comportement indéfini** (lecture de mémoire au hasard) en C.

### Les opérations à connaître
@@code operations@@

### Parcourir une chaîne
Beaucoup d'exercices consistent à examiner chaque caractère : compter les voyelles, vérifier un mot de passe, inverser un mot…

@@code parcours@@

### Les chaînes sont (souvent) non modifiables
Dans la plupart des langages (Python, Java, JavaScript, C#, Kotlin, Go, Dart), une chaîne est **immuable** : ´s.toUpperCase()´ ne change pas ´s´, elle **renvoie une nouvelle chaîne**. Il faut récupérer le résultat : ´s = s.toUpperCase()´.

>! **Concaténer dans une boucle coûte cher.** Comme chaque ´+´ crée une nouvelle chaîne en recopiant tout, construire un texte de 100 000 morceaux avec ´s += morceau´ peut être très lent. Utilisez l'outil prévu : ´"".join(liste)´ (Python), ´StringBuilder´ (Java, C#, Kotlin), ´strings.Builder´ (Go), ´String::push_str´ (Rust), ´tableau.join("")´ (JS).

@@code builder@@

### Caractères et codes
Chaque caractère correspond à un **nombre** (son code Unicode) : ´'A'´ = 65, ´'a'´ = 97, ´'0'´ = 48. C'est ce qui permet de trier alphabétiquement, de passer en majuscule, ou de chiffrer un message (code de César : décaler chaque lettre).

@@code codes@@

@@note unicode@@

### Comparer des chaînes
@@note comparer@@

>+ - Indices de ´0´ à ´longueur - 1´.
> - Les méthodes renvoient une **nouvelle** chaîne : récupérez le résultat.
> - Pour construire un long texte, utilisez un *builder* ou un ´join´.
> - Un caractère est un nombre (code Unicode) : utile pour les décalages et comparaisons.

>> Écrivez ´estPalindrome(mot)´ qui renvoie vrai si le mot se lit pareil dans les deux sens (« kayak », « radar »). Indice : comparez le caractère ´i´ et le caractère ´n - 1 - i´.
`,
    code: {
      bases: {
        py: R`s = "Bonjour"
print(len(s))      # 7
print(s[0])        # B
print(s[-1])       # r   (indice négatif : depuis la fin)
print(s[0:3])      # Bon (de 0 inclus à 3 exclu)
print(s[::-1])     # ruojnoB (inversée)`,
        java: R`String s = "Bonjour";
System.out.println(s.length());              // 7
System.out.println(s.charAt(0));             // B
System.out.println(s.charAt(s.length() - 1)); // r
System.out.println(s.substring(0, 3));       // Bon
System.out.println(new StringBuilder(s).reverse()); // ruojnoB`,
        js: R`const s = "Bonjour";
console.log(s.length);        // 7
console.log(s[0]);            // B
console.log(s.at(-1));        // r
console.log(s.slice(0, 3));   // Bon
console.log([...s].reverse().join(""));  // ruojnoB`,
        kt: R`val s = "Bonjour"
println(s.length)        // 7
println(s[0])            // B
println(s.last())        // r
println(s.substring(0, 3)) // Bon
println(s.reversed())    // ruojnoB`,
        cs: R`string s = "Bonjour";
Console.WriteLine(s.Length);        // 7
Console.WriteLine(s[0]);            // B
Console.WriteLine(s[^1]);           // r  (^1 : le dernier)
Console.WriteLine(s.Substring(0, 3)); // Bon
Console.WriteLine(new string(s.Reverse().ToArray()));  // using System.Linq;`,
        go: R`s := "Bonjour"
fmt.Println(len(s))       // 7 (nombre d'OCTETS, pas de caractères !)
fmt.Println(string(s[0])) // B
fmt.Println(s[0:3])       // Bon
r := []rune(s)            // pour manipuler des caractères Unicode
fmt.Println(len(r))       // 7 caractères`,
        rs: R`let s = "Bonjour";
println!("{}", s.len());                  // 7 octets
println!("{}", s.chars().count());        // 7 caractères
println!("{}", s.chars().next().unwrap()); // B
println!("{}", &s[0..3]);                 // Bon (indices en octets)
let inverse: String = s.chars().rev().collect();`,
        c: R`#include <string.h>
char s[] = "Bonjour";            // 8 octets : 7 lettres + '\0' final
printf("%zu\n", strlen(s));      // 7 (compte jusqu'au '\0')
printf("%c\n", s[0]);            // B
printf("%c\n", s[strlen(s) - 1]); // r
/* En C, une chaîne est un tableau de char terminé par le caractère nul '\0'. */`,
        cpp: R`std::string s = "Bonjour";
std::cout << s.size() << "\n";       // 7
std::cout << s[0] << "\n";           // B
std::cout << s.back() << "\n";       // r
std::cout << s.substr(0, 3) << "\n"; // Bon (position, LONGUEUR)
std::string inv(s.rbegin(), s.rend());  // ruojnoB`,
        dart: R`final s = 'Bonjour';
print(s.length);            // 7
print(s[0]);                // B
print(s[s.length - 1]);     // r
print(s.substring(0, 3));   // Bon
print(s.split('').reversed.join());  // ruojnoB`,
      },
      operations: {
        py: R`s = "  Le chat dort  "
s.strip()                 # "Le chat dort"  (enlève les espaces autour)
s.lower(), s.upper()      # minuscules, majuscules
"chat" in s               # True  (contient ?)
s.find("chat")            # 5  (position, -1 si absent)
s.replace("chat", "chien")
"a,b,c".split(",")        # ['a', 'b', 'c']
"-".join(["a", "b"])      # "a-b"
"Bonjour".startswith("Bon")  # True`,
        java: R`String s = "  Le chat dort  ";
s.trim();                     // "Le chat dort"
s.toLowerCase(); s.toUpperCase();
s.contains("chat");           // true
s.indexOf("chat");            // 5  (-1 si absent)
s.replace("chat", "chien");
"a,b,c".split(",");           // ["a", "b", "c"]
String.join("-", List.of("a", "b"));  // "a-b"
"Bonjour".startsWith("Bon");`,
        js: R`const s = "  Le chat dort  ";
s.trim();
s.toLowerCase(); s.toUpperCase();
s.includes("chat");           // true
s.indexOf("chat");            // 5
s.replaceAll("chat", "chien");
"a,b,c".split(",");           // ["a", "b", "c"]
["a", "b"].join("-");         // "a-b"
"Bonjour".startsWith("Bon");`,
        kt: R`val s = "  Le chat dort  "
s.trim()
s.lowercase(); s.uppercase()
"chat" in s                   // true
s.indexOf("chat")
s.replace("chat", "chien")
"a,b,c".split(",")
listOf("a", "b").joinToString("-")
"Bonjour".startsWith("Bon")`,
        cs: R`string s = "  Le chat dort  ";
s.Trim();
s.ToLower(); s.ToUpper();
s.Contains("chat");
s.IndexOf("chat");
s.Replace("chat", "chien");
"a,b,c".Split(',');
string.Join("-", new[] { "a", "b" });
"Bonjour".StartsWith("Bon");`,
        go: R`import "strings"
s := "  Le chat dort  "
strings.TrimSpace(s)
strings.ToLower(s); strings.ToUpper(s)
strings.Contains(s, "chat")
strings.Index(s, "chat")
strings.ReplaceAll(s, "chat", "chien")
strings.Split("a,b,c", ",")
strings.Join([]string{"a", "b"}, "-")
strings.HasPrefix("Bonjour", "Bon")`,
        rs: R`let s = "  Le chat dort  ";
s.trim();
s.to_lowercase(); s.to_uppercase();
s.contains("chat");
s.find("chat");                 // Some(5) ou None
s.replace("chat", "chien");
let parts: Vec<&str> = "a,b,c".split(',').collect();
["a", "b"].join("-");
"Bonjour".starts_with("Bon");`,
        c: R`#include <string.h>
#include <ctype.h>
char s[] = "Le chat dort";
strstr(s, "chat");          // pointeur vers "chat dort", ou NULL si absent
strcmp("abc", "abd");       // < 0 : "abc" vient avant
char copie[32];
strcpy(copie, s);           // copie (attention à la taille du tableau !)
strcat(copie, " !");        // concaténation
toupper('a');               // 'A'`,
        cpp: R`std::string s = "Le chat dort";
s.find("chat");                  // 3, ou std::string::npos si absent
s.replace(s.find("chat"), 4, "chien");
s += " !";                       // concaténation
std::transform(s.begin(), s.end(), s.begin(), ::toupper);
bool commence = s.rfind("Le", 0) == 0;   // C++20 : s.starts_with("Le")`,
        dart: R`final s = '  Le chat dort  ';
s.trim();
s.toLowerCase(); s.toUpperCase();
s.contains('chat');
s.indexOf('chat');
s.replaceAll('chat', 'chien');
'a,b,c'.split(',');
['a', 'b'].join('-');
'Bonjour'.startsWith('Bon');`,
      },
      parcours: {
        py: R`def compter_voyelles(mot: str) -> int:
    n = 0
    for c in mot.lower():
        if c in "aeiouy":
            n += 1
    return n

compter_voyelles("Programmation")   # 5`,
        java: R`static int compterVoyelles(String mot) {
    int n = 0;
    for (char c : mot.toLowerCase().toCharArray()) {
        if ("aeiouy".indexOf(c) >= 0) n++;
    }
    return n;
}`,
        js: R`function compterVoyelles(mot) {
  let n = 0;
  for (const c of mot.toLowerCase()) {
    if ("aeiouy".includes(c)) n++;
  }
  return n;
}`,
        kt: R`fun compterVoyelles(mot: String): Int =
    mot.lowercase().count { it in "aeiouy" }`,
        cs: R`static int CompterVoyelles(string mot)
{
    int n = 0;
    foreach (char c in mot.ToLower())
        if ("aeiouy".Contains(c)) n++;
    return n;
}`,
        go: R`func compterVoyelles(mot string) int {
	n := 0
	for _, c := range strings.ToLower(mot) {   // range donne des runes (caractères)
		if strings.ContainsRune("aeiouy", c) {
			n++
		}
	}
	return n
}`,
        rs: R`fn compter_voyelles(mot: &str) -> usize {
    mot.to_lowercase().chars().filter(|c| "aeiouy".contains(*c)).count()
}`,
        c: R`int compter_voyelles(const char *mot) {
    int n = 0;
    for (int i = 0; mot[i] != '\0'; i++) {       // on avance jusqu'au caractère nul
        char c = tolower((unsigned char) mot[i]);
        if (strchr("aeiouy", c)) n++;
    }
    return n;
}`,
        cpp: R`int compterVoyelles(const std::string& mot) {
    int n = 0;
    for (char c : mot) {
        if (std::string("aeiouy").find(std::tolower(c)) != std::string::npos) n++;
    }
    return n;
}`,
        dart: R`int compterVoyelles(String mot) {
  var n = 0;
  for (final c in mot.toLowerCase().split('')) {
    if ('aeiouy'.contains(c)) n++;
  }
  return n;
}`,
      },
      builder: {
        py: R`morceaux = []
for i in range(5):
    morceaux.append(str(i))
texte = ",".join(morceaux)     # "0,1,2,3,4"`,
        java: R`StringBuilder sb = new StringBuilder();
for (int i = 0; i < 5; i++) {
    if (i > 0) sb.append(',');
    sb.append(i);
}
String texte = sb.toString();   // "0,1,2,3,4"`,
        js: R`const morceaux = [];
for (let i = 0; i < 5; i++) morceaux.push(i);
const texte = morceaux.join(",");`,
        kt: R`val texte = buildString {
    for (i in 0 until 5) {
        if (i > 0) append(',')
        append(i)
    }
}`,
        cs: R`var sb = new System.Text.StringBuilder();
for (int i = 0; i < 5; i++)
{
    if (i > 0) sb.Append(',');
    sb.Append(i);
}
string texte = sb.ToString();`,
        go: R`var sb strings.Builder
for i := 0; i < 5; i++ {
	if i > 0 {
		sb.WriteByte(',')
	}
	sb.WriteString(strconv.Itoa(i))
}
texte := sb.String()`,
        rs: R`let mut texte = String::new();
for i in 0..5 {
    if i > 0 { texte.push(','); }
    texte.push_str(&i.to_string());
}`,
        c: R`char texte[64] = "";
char tmp[8];
for (int i = 0; i < 5; i++) {
    snprintf(tmp, sizeof tmp, i ? ",%d" : "%d", i);
    strncat(texte, tmp, sizeof texte - strlen(texte) - 1);   // jamais dépasser la taille !
}`,
        cpp: R`std::ostringstream out;        // #include <sstream>
for (int i = 0; i < 5; i++) {
    if (i > 0) out << ',';
    out << i;
}
std::string texte = out.str();`,
        dart: R`final sb = StringBuffer();
for (var i = 0; i < 5; i++) {
  if (i > 0) sb.write(',');
  sb.write(i);
}
final texte = sb.toString();`,
      },
      codes: {
        py: R`ord("A")          # 65
chr(66)           # "B"
chr(ord("a") + 2) # "c"   décaler une lettre
"5".isdigit()     # True
int("7") + 1      # 8`,
        java: R`int code = 'A';               // 65
char c = (char) ('a' + 2);    // 'c'
Character.isDigit('5');       // true
int chiffre = '7' - '0';      // 7 : astuce classique pour convertir un chiffre`,
        js: R`"A".charCodeAt(0);              // 65
String.fromCharCode(66);        // "B"
String.fromCharCode("a".charCodeAt(0) + 2);  // "c"`,
        kt: R`'A'.code               // 65
'a' + 2                // 'c'
'5'.isDigit()          // true
'7'.digitToInt()       // 7`,
        cs: R`int code = 'A';               // 65
char c = (char)('a' + 2);     // 'c'
char.IsDigit('5');
int chiffre = '7' - '0';`,
        go: R`code := int('A')          // 65
c := rune('a' + 2)        // 'c'
chiffre := int('7' - '0') // 7
unicode.IsDigit('5')`,
        rs: R`let code = 'A' as u32;            // 65
let c = (b'a' + 2) as char;       // 'c'
'5'.is_ascii_digit();
let chiffre = '7'.to_digit(10);   // Some(7)`,
        c: R`int code = 'A';             // 65 : un char EST un petit entier
char c = 'a' + 2;           // 'c'
isdigit('5');               // vrai (#include <ctype.h>)
int chiffre = '7' - '0';    // 7`,
        cpp: R`int code = 'A';
char c = 'a' + 2;
std::isdigit('5');
int chiffre = '7' - '0';`,
        dart: R`'A'.codeUnitAt(0);                       // 65
String.fromCharCode('a'.codeUnitAt(0) + 2); // 'c'`,
      },
    },
    notes: {
      unicode: {
        py: R`En **Python 3**, une chaîne est une suite de caractères Unicode : ´len("été")´ vaut 3, comme on s'y attend.`,
        go: R`En **Go**, une chaîne est une suite d'**octets** (encodés en UTF-8) : ´len("été")´ vaut **5** (é prend 2 octets). Pour compter ou parcourir des caractères, utilisez ´for _, r := range s´ ou ´[]rune(s)´.`,
        rs: R`En **Rust**, une ´String´ est en UTF-8 : ´"été".len()´ vaut **5** (octets) et ´"été".chars().count()´ vaut 3. On ne peut pas écrire ´s[0]´ : il faut ´s.chars().nth(0)´.`,
        c: R`En **C**, un ´char´ est un octet. Les lettres accentuées en UTF-8 occupent plusieurs ´char´ : ´strlen("été")´ vaut 5.`,
        js: R`En **JavaScript**, ´length´ compte des unités UTF-16 : les emojis comptent pour 2 (´"😀".length === 2´). ´[...s].length´ compte les vrais caractères.`,
      },
      comparer: {
        py: R`En Python, ´==´ compare le **contenu** des chaînes. ´<´ compare dans l'ordre alphabétique (en fait l'ordre des codes : les majuscules avant les minuscules).`,
        java: R`**Piège majeur en Java** : ´==´ compare les **références** (est-ce le même objet ?), pas le contenu. Utilisez toujours ´a.equals(b)´ (ou ´equalsIgnoreCase´), et ´a.compareTo(b)´ pour l'ordre alphabétique.`,
        js: R`En JavaScript, ´===´ compare le contenu. Pour un tri respectant les accents : ´a.localeCompare(b, "fr")´.`,
        kt: R`En Kotlin, ´==´ compare le **contenu** (il appelle ´equals´) ; ´===´ compare les références.`,
        cs: R`En C#, ´==´ compare le contenu des chaînes. ´string.Compare(a, b)´ donne l'ordre.`,
        go: R`En Go, ´==´ et ´<´ comparent le contenu, octet par octet.`,
        rs: R`En Rust, ´==´ et ´<´ comparent le contenu.`,
        c: R`**En C, ´==´ compare des adresses**, jamais le contenu ! Utilisez ´strcmp(a, b) == 0´ pour tester l'égalité.`,
        cpp: R`En C++, ´==´ sur des ´std::string´ compare le contenu (mais pas sur des ´const char*´ hérités du C).`,
        dart: R`En Dart, ´==´ compare le contenu ; ´a.compareTo(b)´ donne l'ordre.`,
      },
    },
  });

  // =====================================================================
  RD.notion({
    id: 'tableaux', ordre: 9, icone: '📚', titre: 'Tableaux et listes', cats: ['tableaux'],
    resume: 'Ranger plusieurs valeurs : indices, ajout, suppression, parcours, tri, recherche, copie, matrices.',
    md: R`
Quand on doit manipuler **plusieurs valeurs du même genre** (les notes d'une classe, les produits d'un panier), on ne crée pas ´note1´, ´note2´, ´note3´… On les range dans **une seule variable** : un **tableau** ou une **liste**.

### Tableau fixe ou liste dynamique
- Un **tableau** (*array*) a une **taille fixée** à sa création (Java ´int[]´, C, Go ´[5]int´, Rust ´[i32; 5]´).
- Une **liste dynamique** **grandit et rétrécit** à volonté (Python ´list´, JS ´Array´, Java ´ArrayList´, C# ´List´, Kotlin ´MutableList´, Go *slice*, Rust ´Vec´, C++ ´vector´, Dart ´List´).

En pratique, on utilise presque toujours la liste dynamique.

@@code creer@@

### Les opérations de base
@@code operations@@

>! **Modifier une liste pendant qu'on la parcourt** (supprimer des éléments dans un ´for´) provoque des éléments sautés ou une erreur (´ConcurrentModificationException´ en Java). Construisez plutôt une **nouvelle liste** avec les éléments à garder (filtrage).

### Parcourir avec ou sans indice
- Quand seule la **valeur** compte : boucle « pour chaque » (´for x in liste´).
- Quand la **position** compte (comparer un élément à son voisin, modifier en place) : boucle sur les indices de ´0´ à ´taille - 1´.

@@code voisins@@

>! Dans une boucle qui regarde ´t[i + 1]´, l'indice ´i´ doit s'arrêter à ´taille - 2´ (donc ´i < taille - 1´), sinon on lit une case qui n'existe pas.

### Trier et chercher
@@code trier@@

>? Chercher un élément dans une liste non triée oblige à regarder les éléments **un par un** (recherche linéaire). Dans une liste **triée**, la **recherche dichotomique** coupe l'intervalle en deux à chaque étape : 20 étapes suffisent pour un million d'éléments (voir le parcours Fondamentaux).

### Copie ou référence ?
Écrire ´b = a´ ne copie **pas** la liste : ´a´ et ´b´ désignent la **même** liste. Modifier ´b´ modifie ´a´.

@@code copie@@

### Tableaux à deux dimensions (matrices)
Une grille (plateau de jeu, image, tableau de notes par élève et par matière) est une **liste de listes** : ´grille[ligne][colonne]´.

@@code matrice@@

>+ - Indices de ´0´ à ´taille - 1´ ; la liste dynamique est l'outil par défaut.
> - Ne supprimez pas d'éléments pendant un parcours : filtrez dans une nouvelle liste.
> - ´b = a´ partage la liste ; faites une vraie copie si besoin.
> - Matrice = liste de listes, accès ´m[ligne][colonne]´.

>> Écrivez ´secondPlusGrand(liste)´ qui renvoie la deuxième plus grande valeur **distincte** d'une liste (ex. ´[5, 8, 8, 3]´ → ´5´). Faites-le en un seul parcours, sans trier.
`,
    code: {
      creer: {
        py: R`notes = [12, 15, 9]          # liste
vide = []
zeros = [0] * 5                # [0, 0, 0, 0, 0]
carres = [i * i for i in range(5)]   # compréhension : [0, 1, 4, 9, 16]`,
        java: R`int[] fixe = {12, 15, 9};               // tableau : taille fixe
int[] zeros = new int[5];                // [0, 0, 0, 0, 0]
List<Integer> notes = new ArrayList<>(List.of(12, 15, 9));   // liste dynamique
// Les génériques n'acceptent pas les types primitifs : Integer, pas int.`,
        js: R`const notes = [12, 15, 9];
const vide = [];
const zeros = new Array(5).fill(0);
const carres = Array.from({ length: 5 }, (_, i) => i * i);`,
        ts: R`const notes: number[] = [12, 15, 9];
const noms: Array<string> = [];`,
        kt: R`val fixe = listOf(12, 15, 9)              // liste en lecture seule
val notes = mutableListOf(12, 15, 9)      // liste modifiable
val zeros = IntArray(5)                   // tableau [0, 0, 0, 0, 0]
val carres = List(5) { i -> i * i }`,
        cs: R`int[] fixe = { 12, 15, 9 };
int[] zeros = new int[5];
var notes = new List<int> { 12, 15, 9 };`,
        go: R`fixe := [3]int{12, 15, 9}         // tableau (taille dans le type)
notes := []int{12, 15, 9}         // slice : liste dynamique
zeros := make([]int, 5)           // [0 0 0 0 0]
vide := []int{}`,
        rs: R`let fixe = [12, 15, 9];               // tableau [i32; 3]
let mut notes = vec![12, 15, 9];       // Vec<i32> : liste dynamique
let zeros = vec![0; 5];
let carres: Vec<i32> = (0..5).map(|i| i * i).collect();`,
        c: R`int notes[] = {12, 15, 9};        // taille fixe, déduite : 3
int zeros[5] = {0};               // tout à zéro
int n = sizeof notes / sizeof notes[0];   // nombre d'éléments
/* Une liste dynamique en C se gère « à la main » avec malloc/realloc (voir la notion Mémoire). */`,
        cpp: R`std::vector<int> notes = {12, 15, 9};   // #include <vector>
std::vector<int> zeros(5, 0);
std::array<int, 3> fixe = {12, 15, 9};  // taille fixe`,
        dart: R`final notes = [12, 15, 9];               // List<int>
final zeros = List.filled(5, 0);
final carres = List.generate(5, (i) => i * i);
final vide = <int>[];`,
      },
      operations: {
        py: R`notes = [12, 15, 9]
notes.append(18)        # ajout à la fin : [12, 15, 9, 18]
notes.insert(0, 7)      # insertion au début
notes.pop()             # retire et renvoie le dernier (18)
notes.remove(15)        # retire la première valeur 15
len(notes)              # taille
9 in notes              # True
notes.index(9)          # position de 9
sum(notes), max(notes), min(notes)`,
        java: R`List<Integer> notes = new ArrayList<>(List.of(12, 15, 9));
notes.add(18);              // ajout à la fin
notes.add(0, 7);            // insertion à l'indice 0
notes.remove(notes.size() - 1);    // retire le dernier
notes.remove(Integer.valueOf(15)); // retire la VALEUR 15 (et non l'indice 15 !)
notes.size();
notes.contains(9);
notes.get(0);               // lire ; notes.set(0, 10) pour écrire`,
        js: R`const notes = [12, 15, 9];
notes.push(18);           // ajout à la fin
notes.unshift(7);         // ajout au début
notes.pop();              // retire le dernier
notes.splice(notes.indexOf(15), 1);  // retire 15
notes.length;
notes.includes(9);
Math.max(...notes);`,
        kt: R`val notes = mutableListOf(12, 15, 9)
notes.add(18)
notes.add(0, 7)
notes.removeLast()
notes.remove(15)        // retire la valeur
notes.size
9 in notes
notes.sum(); notes.max()`,
        cs: R`var notes = new List<int> { 12, 15, 9 };
notes.Add(18);
notes.Insert(0, 7);
notes.RemoveAt(notes.Count - 1);
notes.Remove(15);           // retire la valeur
int n = notes.Count;
notes.Contains(9);
notes.Sum(); notes.Max();   // using System.Linq;`,
        go: R`notes := []int{12, 15, 9}
notes = append(notes, 18)                 // TOUJOURS réaffecter le résultat d'append
notes = notes[:len(notes)-1]              // retire le dernier
i := slices.Index(notes, 15)              // Go 1.21+ : paquet slices
notes = slices.Delete(notes, i, i+1)      // retire l'élément à l'indice i
fmt.Println(len(notes), slices.Contains(notes, 9))`,
        rs: R`let mut notes = vec![12, 15, 9];
notes.push(18);
notes.insert(0, 7);
notes.pop();                  // Some(18)
notes.retain(|&x| x != 15);   // garde tout sauf 15
notes.len();
notes.contains(&9);
notes.iter().sum::<i32>();
notes.iter().max();           // Some(&12)`,
        c: R`/* Un tableau C a une taille fixe : on garde à côté le nombre d'éléments utilisés. */
int t[10] = {12, 15, 9};
int n = 3;
t[n++] = 18;                  // « ajout » à la fin (si n < 10 !)
n--;                          // « retrait » du dernier`,
        cpp: R`std::vector<int> notes = {12, 15, 9};
notes.push_back(18);
notes.insert(notes.begin(), 7);
notes.pop_back();
notes.erase(std::find(notes.begin(), notes.end(), 15));
notes.size();
std::find(notes.begin(), notes.end(), 9) != notes.end();   // contient ?`,
        dart: R`final notes = [12, 15, 9];
notes.add(18);
notes.insert(0, 7);
notes.removeLast();
notes.remove(15);
notes.length;
notes.contains(9);`,
      },
      voisins: {
        py: R`def est_croissante(t: list[int]) -> bool:
    for i in range(len(t) - 1):        # i va jusqu'à len - 2
        if t[i] > t[i + 1]:
            return False
    return True`,
        java: R`static boolean estCroissante(int[] t) {
    for (int i = 0; i < t.length - 1; i++) {
        if (t[i] > t[i + 1]) return false;
    }
    return true;
}`,
        js: R`function estCroissante(t) {
  for (let i = 0; i < t.length - 1; i++) {
    if (t[i] > t[i + 1]) return false;
  }
  return true;
}`,
        kt: R`fun estCroissante(t: List<Int>): Boolean =
    t.zipWithNext().all { (a, b) -> a <= b }`,
        cs: R`static bool EstCroissante(int[] t)
{
    for (int i = 0; i < t.Length - 1; i++)
        if (t[i] > t[i + 1]) return false;
    return true;
}`,
        go: R`func estCroissante(t []int) bool {
	for i := 0; i < len(t)-1; i++ {
		if t[i] > t[i+1] {
			return false
		}
	}
	return true
}`,
        rs: R`fn est_croissante(t: &[i32]) -> bool {
    t.windows(2).all(|w| w[0] <= w[1])     // windows(2) : chaque paire de voisins
}`,
        c: R`bool est_croissante(const int *t, int n) {
    for (int i = 0; i < n - 1; i++)
        if (t[i] > t[i + 1]) return false;
    return true;
}`,
        cpp: R`bool estCroissante(const std::vector<int>& t) {
    return std::is_sorted(t.begin(), t.end());
}`,
        dart: R`bool estCroissante(List<int> t) {
  for (var i = 0; i < t.length - 1; i++) {
    if (t[i] > t[i + 1]) return false;
  }
  return true;
}`,
      },
      trier: {
        py: R`t = [5, 2, 9, 1]
t.sort()                       # trie EN PLACE : [1, 2, 5, 9]
u = sorted(t, reverse=True)    # nouvelle liste triée : [9, 5, 2, 1]
mots = ["kiwi", "ananas", "pomme"]
mots.sort(key=len)             # par longueur`,
        java: R`int[] t = {5, 2, 9, 1};
Arrays.sort(t);                              // [1, 2, 5, 9]
List<String> mots = new ArrayList<>(List.of("kiwi", "ananas", "pomme"));
mots.sort(Comparator.comparing(String::length));
int pos = Arrays.binarySearch(t, 5);         // recherche dichotomique : 2`,
        js: R`const t = [5, 2, 9, 1];
t.sort((a, b) => a - b);     // OBLIGATOIRE pour des nombres !
// Sans comparateur, sort() trie comme du TEXTE : [10, 9, 1].sort() donne [1, 10, 9]
const mots = ["kiwi", "ananas", "pomme"];
mots.sort((a, b) => a.length - b.length);`,
        kt: R`val t = mutableListOf(5, 2, 9, 1)
t.sort()                              // en place
val u = t.sortedDescending()          // nouvelle liste
val mots = listOf("kiwi", "ananas", "pomme").sortedBy { it.length }`,
        cs: R`int[] t = { 5, 2, 9, 1 };
Array.Sort(t);
var mots = new List<string> { "kiwi", "ananas", "pomme" };
mots.Sort((a, b) => a.Length.CompareTo(b.Length));
var tries = mots.OrderBy(m => m.Length).ToList();   // LINQ`,
        go: R`t := []int{5, 2, 9, 1}
slices.Sort(t)                          // [1 2 5 9]
mots := []string{"kiwi", "ananas", "pomme"}
sort.Slice(mots, func(i, j int) bool { return len(mots[i]) < len(mots[j]) })
pos, trouve := slices.BinarySearch(t, 5)`,
        rs: R`let mut t = vec![5, 2, 9, 1];
t.sort();                                 // [1, 2, 5, 9]
t.sort_by(|a, b| b.cmp(a));               // décroissant
let mut mots = vec!["kiwi", "ananas", "pomme"];
mots.sort_by_key(|m| m.len());
let pos = t.binary_search(&5);            // Ok(indice) ou Err(position d'insertion)`,
        c: R`int comparer(const void *a, const void *b) {
    return *(const int *)a - *(const int *)b;
}
int t[] = {5, 2, 9, 1};
qsort(t, 4, sizeof(int), comparer);     // #include <stdlib.h>`,
        cpp: R`std::vector<int> t = {5, 2, 9, 1};
std::sort(t.begin(), t.end());                       // #include <algorithm>
std::sort(t.begin(), t.end(), std::greater<int>());  // décroissant
bool present = std::binary_search(t.begin(), t.end(), 5);`,
        dart: R`final t = [5, 2, 9, 1];
t.sort();
final mots = ['kiwi', 'ananas', 'pomme'];
mots.sort((a, b) => a.length.compareTo(b.length));`,
      },
      copie: {
        py: R`a = [1, 2, 3]
b = a            # même liste !
b.append(4)      # a vaut aussi [1, 2, 3, 4]
c = a.copy()     # vraie copie (ou list(a), ou a[:])
c.append(5)      # a ne change pas`,
        java: R`List<Integer> a = new ArrayList<>(List.of(1, 2, 3));
List<Integer> b = a;                    // même liste
List<Integer> c = new ArrayList<>(a);   // vraie copie
int[] t2 = Arrays.copyOf(t, t.length);  // copie d'un tableau`,
        js: R`const a = [1, 2, 3];
const b = a;           // même tableau
const c = [...a];      // vraie copie (superficielle)
const d = structuredClone(objetComplexe);   // copie profonde`,
        kt: R`val a = mutableListOf(1, 2, 3)
val b = a                  // même liste
val c = a.toMutableList()  // vraie copie`,
        cs: R`var a = new List<int> { 1, 2, 3 };
var b = a;                   // même liste
var c = new List<int>(a);    // vraie copie`,
        go: R`a := []int{1, 2, 3}
b := a                      // partage le même tableau sous-jacent
c := slices.Clone(a)        // vraie copie (ou append([]int(nil), a...))`,
        rs: R`let a = vec![1, 2, 3];
let b = a;            // DÉPLACEMENT : a n'est plus utilisable !
let c = b.clone();    // vraie copie explicite`,
        c: R`int a[3] = {1, 2, 3};
int b[3];
memcpy(b, a, sizeof a);   // copie octet par octet (#include <string.h>)
/* b = a; est interdit sur des tableaux en C */`,
        cpp: R`std::vector<int> a = {1, 2, 3};
std::vector<int> b = a;          // COPIE complète en C++ (comportement par valeur)
std::vector<int>& r = a;         // référence : même vecteur`,
        dart: R`final a = [1, 2, 3];
final b = a;              // même liste
final c = [...a];         // vraie copie (ou List.of(a))`,
      },
      matrice: {
        py: R`grille = [[0] * 3 for _ in range(2)]   # 2 lignes, 3 colonnes
grille[1][2] = 5
for ligne in grille:
    print(ligne)
# [0, 0, 0]
# [0, 0, 5]
# Piège : [[0] * 3] * 2 crée 2 fois la MÊME ligne !`,
        java: R`int[][] grille = new int[2][3];
grille[1][2] = 5;
for (int[] ligne : grille) System.out.println(Arrays.toString(ligne));`,
        js: R`const grille = Array.from({ length: 2 }, () => new Array(3).fill(0));
grille[1][2] = 5;
// Piège : new Array(2).fill(new Array(3)) partage la même ligne.`,
        kt: R`val grille = Array(2) { IntArray(3) }
grille[1][2] = 5`,
        cs: R`int[,] grille = new int[2, 3];   // tableau rectangulaire
grille[1, 2] = 5;
int[][] escalier = new int[2][]; // tableau de tableaux`,
        go: R`grille := make([][]int, 2)
for i := range grille {
	grille[i] = make([]int, 3)
}
grille[1][2] = 5`,
        rs: R`let mut grille = vec![vec![0; 3]; 2];
grille[1][2] = 5;`,
        c: R`int grille[2][3] = {0};
grille[1][2] = 5;`,
        cpp: R`std::vector<std::vector<int>> grille(2, std::vector<int>(3, 0));
grille[1][2] = 5;`,
        dart: R`final grille = List.generate(2, (_) => List.filled(3, 0));
grille[1][2] = 5;`,
      },
    },
  });

  // =====================================================================
  RD.notion({
    id: 'dicos', ordre: 10, icone: '🗂️', titre: 'Dictionnaires et ensembles', cats: ['dicos'],
    resume: 'Associer une clé à une valeur, compter, regrouper ; les ensembles pour l\'unicité et les tests d\'appartenance rapides.',
    md: R`
### Le dictionnaire : un répertoire clé → valeur
Une liste range les valeurs par **position** (0, 1, 2…). Un **dictionnaire** (*map*, table de hachage) les range par **clé** : on retrouve une valeur à partir d'un nom, comme dans un répertoire téléphonique (nom → numéro) ou un vrai dictionnaire (mot → définition).

| Clé | Valeur |
|---|---|
| "FR" | "Paris" |
| "SN" | "Dakar" |
| "CM" | "Yaoundé" |

@@code bases@@

>? **Pourquoi c'est rapide ?** Le dictionnaire calcule à partir de la clé un numéro de case (le **hachage**) et va directement à cette case. Chercher une clé prend donc à peu près le même temps qu'il y ait 10 ou 10 millions d'entrées, alors que chercher dans une liste oblige à tout parcourir.

>! Lire une clé **absente** : ´KeyError´ en Python, ´null´ en Java/Kotlin, ´undefined´ en JS, la valeur zéro en Go, une exception en C#. Testez la présence ou utilisez une valeur par défaut.

### Le motif « compter les occurrences »
C'est l'usage n° 1 des dictionnaires : combien de fois apparaît chaque mot, chaque lettre, chaque produit vendu ?

@@code compter@@

### Le motif « regrouper »
Ranger des éléments par catégorie : les élèves par classe, les mots par première lettre… La valeur associée à chaque clé est alors une **liste**.

@@code regrouper@@

### L'ensemble : une collection sans doublon
Un **ensemble** (*set*) contient des valeurs **uniques**, sans ordre particulier. Il répond très vite à la question « cet élément est-il présent ? ».

@@code ensemble@@

Usages typiques :
- **supprimer les doublons** d'une liste ;
- savoir si on a **déjà vu** un élément (détecter un doublon, éviter de revisiter un nœud dans un graphe) ;
- opérations mathématiques : **union**, **intersection**, **différence** (« les clients qui ont acheté A mais pas B »).

>* Quand vous écrivez ´if x in liste´ **dans une boucle**, vous parcourez la liste à chaque tour : sur de gros volumes, convertissez d'abord la liste en ensemble. Passer de ´O(n²)´ à ´O(n)´ peut transformer 10 minutes en 1 seconde.

>! Les clés d'un dictionnaire et les éléments d'un ensemble doivent être **non modifiables** (nombres, chaînes, tuples) : une liste ne peut pas servir de clé en Python.

>+ - Dictionnaire = clé → valeur, accès direct par la clé.
> - Motifs : compter (´compte[x] += 1´), regrouper (´groupes[cle].append(x)´).
> - Ensemble = valeurs uniques, test de présence immédiat.
> - Gérez toujours le cas de la clé absente.

>> Écrivez ´premierDoublon(liste)´ qui renvoie le premier élément qui apparaît pour la deuxième fois (´[3, 1, 4, 1, 5, 3]´ → ´1´), en un seul parcours grâce à un ensemble.
`,
    code: {
      bases: {
        py: R`capitales = {"FR": "Paris", "SN": "Dakar"}
capitales["CM"] = "Yaoundé"         # ajouter ou modifier
print(capitales["SN"])              # Dakar
print(capitales.get("XX", "?"))     # ? : valeur par défaut si absente
print("FR" in capitales)            # True
del capitales["FR"]                 # supprimer
for code, ville in capitales.items():
    print(code, ville)`,
        java: R`Map<String, String> capitales = new HashMap<>();
capitales.put("FR", "Paris");
capitales.put("SN", "Dakar");
capitales.get("SN");                    // "Dakar"
capitales.getOrDefault("XX", "?");
capitales.containsKey("FR");
capitales.remove("FR");
for (Map.Entry<String, String> e : capitales.entrySet()) {
    System.out.println(e.getKey() + " " + e.getValue());
}`,
        js: R`const capitales = new Map([["FR", "Paris"], ["SN", "Dakar"]]);
capitales.set("CM", "Yaoundé");
capitales.get("SN");            // "Dakar"
capitales.has("FR");
capitales.delete("FR");
for (const [code, ville] of capitales) console.log(code, ville);
// On utilise aussi souvent un objet simple : const o = { FR: "Paris" }; o.FR`,
        ts: R`const capitales = new Map<string, string>([["FR", "Paris"]]);
const age: Record<string, number> = { awa: 25 };`,
        kt: R`val capitales = mutableMapOf("FR" to "Paris", "SN" to "Dakar")
capitales["CM"] = "Yaoundé"
capitales["SN"]                       // "Dakar" (type String? : peut être null)
capitales.getOrDefault("XX", "?")
"FR" in capitales
capitales.remove("FR")
for ((code, ville) in capitales) println("$code $ville")`,
        cs: R`var capitales = new Dictionary<string, string> { ["FR"] = "Paris", ["SN"] = "Dakar" };
capitales["CM"] = "Yaoundé";
string v = capitales["SN"];
if (capitales.TryGetValue("XX", out var ville)) { /* trouvée */ }
capitales.ContainsKey("FR");
capitales.Remove("FR");
foreach (var (code, nom) in capitales) Console.WriteLine(${D}"{code} {nom}");`,
        go: R`capitales := map[string]string{"FR": "Paris", "SN": "Dakar"}
capitales["CM"] = "Yaoundé"
ville, ok := capitales["XX"]      // ok vaut false si la clé est absente
delete(capitales, "FR")
for code, nom := range capitales { // ordre de parcours ALÉATOIRE
	fmt.Println(code, nom)
}`,
        rs: R`use std::collections::HashMap;
let mut capitales = HashMap::new();
capitales.insert("FR", "Paris");
capitales.insert("SN", "Dakar");
capitales.get("SN");                 // Some(&"Dakar")
capitales.contains_key("FR");
capitales.remove("FR");
for (code, ville) in &capitales { println!("{} {}", code, ville); }`,
        c: R`/* La bibliothèque standard du C n'a pas de dictionnaire.
   Pour de petites clés entières, un tableau suffit : compte[lettre - 'a'].
   Sinon, on écrit sa propre table de hachage (voir le parcours Systèmes). */
int compte[26] = {0};
compte['e' - 'a']++;`,
        cpp: R`std::unordered_map<std::string, std::string> capitales = {{"FR", "Paris"}, {"SN", "Dakar"}};
capitales["CM"] = "Yaoundé";
capitales.at("SN");                  // exception si absente
capitales.count("FR");               // 1 si présente, 0 sinon
capitales.erase("FR");
for (const auto& [code, ville] : capitales) std::cout << code << " " << ville << "\n";
// std::map : même chose, mais clés TRIÉES`,
        dart: R`final capitales = {'FR': 'Paris', 'SN': 'Dakar'};
capitales['CM'] = 'Yaoundé';
capitales['SN'];                      // 'Dakar' (String? : null si absente)
capitales.containsKey('FR');
capitales.remove('FR');
capitales.forEach((code, ville) => print('$code $ville'));`,
      },
      compter: {
        py: R`def frequences(mots: list[str]) -> dict[str, int]:
    compte = {}
    for m in mots:
        compte[m] = compte.get(m, 0) + 1
    return compte

frequences(["chat", "chien", "chat"])   # {'chat': 2, 'chien': 1}
# Raccourci : from collections import Counter ; Counter(mots)`,
        java: R`static Map<String, Integer> frequences(List<String> mots) {
    Map<String, Integer> compte = new HashMap<>();
    for (String m : mots) {
        compte.merge(m, 1, Integer::sum);   // ou put(m, getOrDefault(m, 0) + 1)
    }
    return compte;
}`,
        js: R`function frequences(mots) {
  const compte = new Map();
  for (const m of mots) compte.set(m, (compte.get(m) ?? 0) + 1);
  return compte;
}`,
        kt: R`fun frequences(mots: List<String>): Map<String, Int> =
    mots.groupingBy { it }.eachCount()`,
        cs: R`static Dictionary<string, int> Frequences(List<string> mots)
{
    var compte = new Dictionary<string, int>();
    foreach (var m in mots)
        compte[m] = compte.GetValueOrDefault(m) + 1;
    return compte;
}`,
        go: R`func frequences(mots []string) map[string]int {
	compte := map[string]int{}
	for _, m := range mots {
		compte[m]++            // une clé absente vaut 0 : pratique !
	}
	return compte
}`,
        rs: R`fn frequences(mots: &[&str]) -> HashMap<String, i32> {
    let mut compte = HashMap::new();
    for m in mots {
        *compte.entry(m.to_string()).or_insert(0) += 1;
    }
    compte
}`,
        c: R`/* Compter les lettres d'un mot avec un tableau de 26 cases */
void frequences(const char *mot, int compte[26]) {
    for (int i = 0; mot[i]; i++)
        if (mot[i] >= 'a' && mot[i] <= 'z') compte[mot[i] - 'a']++;
}`,
        cpp: R`std::map<std::string, int> frequences(const std::vector<std::string>& mots) {
    std::map<std::string, int> compte;
    for (const auto& m : mots) compte[m]++;    // une clé absente est créée à 0
    return compte;
}`,
        dart: R`Map<String, int> frequences(List<String> mots) {
  final compte = <String, int>{};
  for (final m in mots) {
    compte[m] = (compte[m] ?? 0) + 1;
  }
  return compte;
}`,
      },
      regrouper: {
        py: R`eleves = [("Awa", "6A"), ("Léo", "6B"), ("Ines", "6A")]
par_classe = {}
for nom, classe in eleves:
    par_classe.setdefault(classe, []).append(nom)
# {'6A': ['Awa', 'Ines'], '6B': ['Léo']}`,
        java: R`Map<String, List<String>> parClasse = new HashMap<>();
for (String[] e : eleves) {
    parClasse.computeIfAbsent(e[1], k -> new ArrayList<>()).add(e[0]);
}`,
        js: R`const parClasse = Object.groupBy(eleves, (e) => e.classe);   // récent
// ou : for (const e of eleves) (parClasse[e.classe] ??= []).push(e.nom);`,
        kt: R`val parClasse = eleves.groupBy({ it.classe }, { it.nom })`,
        cs: R`var parClasse = eleves.GroupBy(e => e.Classe)
                      .ToDictionary(g => g.Key, g => g.Select(e => e.Nom).ToList());`,
        go: R`parClasse := map[string][]string{}
for _, e := range eleves {
	parClasse[e.Classe] = append(parClasse[e.Classe], e.Nom)
}`,
        rs: R`let mut par_classe: HashMap<&str, Vec<&str>> = HashMap::new();
for (nom, classe) in &eleves {
    par_classe.entry(classe).or_default().push(nom);
}`,
        cpp: R`std::map<std::string, std::vector<std::string>> parClasse;
for (const auto& [nom, classe] : eleves) parClasse[classe].push_back(nom);`,
        dart: R`final parClasse = <String, List<String>>{};
for (final e in eleves) {
  parClasse.putIfAbsent(e.classe, () => []).add(e.nom);
}`,
      },
      ensemble: {
        py: R`vus = set()
vus.add(3); vus.add(3)          # {3} : pas de doublon
print(3 in vus)                 # True, instantané
uniques = set([1, 2, 2, 3])     # {1, 2, 3}
a, b = {1, 2, 3}, {2, 3, 4}
a | b, a & b, a - b             # union {1,2,3,4}, intersection {2,3}, différence {1}`,
        java: R`Set<Integer> vus = new HashSet<>();
vus.add(3); vus.add(3);          // add renvoie false la 2e fois
vus.contains(3);
Set<Integer> a = new HashSet<>(List.of(1, 2, 3));
a.retainAll(Set.of(2, 3, 4));    // intersection (modifie a) : {2, 3}`,
        js: R`const vus = new Set();
vus.add(3).add(3);
vus.has(3);                          // true
const uniques = [...new Set([1, 2, 2, 3])];   // [1, 2, 3]`,
        kt: R`val vus = mutableSetOf<Int>()
vus.add(3)
3 in vus
val a = setOf(1, 2, 3); val b = setOf(2, 3, 4)
a union b; a intersect b; a subtract b`,
        cs: R`var vus = new HashSet<int>();
vus.Add(3);
vus.Contains(3);
var a = new HashSet<int> { 1, 2, 3 };
a.IntersectWith(new[] { 2, 3, 4 });`,
        go: R`// Go n'a pas de type ensemble : on utilise une map vers struct{} (ou bool)
vus := map[int]struct{}{}
vus[3] = struct{}{}
_, present := vus[3]`,
        rs: R`use std::collections::HashSet;
let mut vus = HashSet::new();
vus.insert(3);                 // renvoie false si déjà présent
vus.contains(&3);
let a: HashSet<i32> = [1, 2, 3].into();
let b: HashSet<i32> = [2, 3, 4].into();
let inter: HashSet<_> = a.intersection(&b).collect();`,
        c: R`/* Pour de petits entiers, un tableau de booléens fait un ensemble parfait */
bool vus[100] = {false};
vus[42] = true;
if (vus[42]) { /* déjà vu */ }`,
        cpp: R`std::unordered_set<int> vus;
vus.insert(3);
bool present = vus.count(3) > 0;      // C++20 : vus.contains(3)
std::set<int> trie = {3, 1, 2};       // std::set : éléments triés`,
        dart: R`final vus = <int>{};
vus.add(3);
vus.contains(3);
final a = {1, 2, 3}, b = {2, 3, 4};
a.union(b); a.intersection(b); a.difference(b);`,
      },
    },
  });

  // =====================================================================
  RD.notion({
    id: 'null', ordre: 11, icone: '∅', titre: 'L\'absence de valeur : null, None, Option', cats: [],
    resume: 'Représenter « rien », éviter l\'erreur la plus fréquente du monde, types nullables et Option.',
    md: R`
Souvent, une valeur **peut manquer** : l'utilisateur n'a pas de deuxième prénom, la recherche n'a rien trouvé, le champ du formulaire est vide. Les langages représentent ce « rien » de différentes façons : ´null´ (Java, JS, C#, Kotlin, Dart), ´None´ (Python), ´nil´ (Go), ´NULL´ / ´nullptr´ (C, C++), ou un type ´Option´ (Rust).

>! **L'erreur à un milliard de dollars.** Utiliser une valeur absente comme si elle existait (´null.length´, appeler une méthode sur ´None´) est l'erreur la plus fréquente en production : ´NullPointerException´ (Java), ´TypeError: Cannot read properties of null´ (JS), ´AttributeError: 'NoneType'´ (Python), *segmentation fault* (C). Son inventeur, Tony Hoare, l'a appelée son « erreur à un milliard de dollars ».

### Tester avant d'utiliser
@@code tester@@

### Les langages modernes rendent l'absence visible
Kotlin, Swift, C# (avec les types nullables), TypeScript (avec ´strict´), Dart et Rust distinguent dans le **type** une valeur qui **peut** être absente d'une valeur **toujours** présente. Le compilateur vous **oblige** alors à traiter le cas « absent » : l'erreur disparaît avant même l'exécution.

@@code nullable@@

@@note option@@

### Les opérateurs pratiques
- **Navigation sûre** ´?.´ : ´client?.adresse?.ville´ renvoie ´null´ au lieu de planter si un maillon manque (JS, TS, Kotlin, C#, Dart).
- **Valeur par défaut** ´??´ (´?:´ en Kotlin, ´or´ en Python) : ´nom ?? "anonyme"´.

>* - Une fonction qui « ne trouve pas » renvoie une absence **explicite** (´None´, ´null´, ´Option´) ou lève une erreur : jamais une valeur piège comme ´-1´ ou ´""´ quand elle pourrait être une vraie valeur.
> - Renvoyez une **liste vide** plutôt que ´null´ pour « aucun résultat » : l'appelant peut la parcourir sans test.
> - Validez les données **à l'entrée** du programme (formulaire, API, fichier) ; ensuite, le cœur du code peut compter sur des valeurs présentes.

>+ - « Rien » s'écrit ´null´, ´None´, ´nil´, ´NULL´ ou ´Option::None´ selon le langage.
> - Testez avant d'utiliser, ou laissez le type vous y obliger (Kotlin, TS strict, Rust, C#, Dart).
> - ´?.´ et ´??´ évitent beaucoup de ´if´.
`,
    code: {
      tester: {
        py: R`def trouver(utilisateurs: dict, nom: str):
    return utilisateurs.get(nom)       # None si absent

u = trouver({"awa": 25}, "léo")
if u is None:                          # « is None », pas « == None »
    print("inconnu")
else:
    print(u + 1)`,
        java: R`String nom = map.get("léo");           // null si absent
if (nom != null) {
    System.out.println(nom.length());
}
Optional<String> o = Optional.ofNullable(nom);    // Java 8+
System.out.println(o.map(String::length).orElse(0));`,
        js: R`const u = utilisateurs.find((x) => x.nom === "léo");   // undefined si absent
if (u !== undefined) console.log(u.age);
console.log(u?.age ?? "inconnu");     // navigation sûre + valeur par défaut`,
        kt: R`val nom: String? = map["léo"]       // String? : peut être null
if (nom != null) {
    println(nom.length)              // ici, Kotlin sait que nom n'est pas null
}
println(nom?.length ?: 0)            // ?. et ?: (« Elvis »)`,
        cs: R`string? nom = Chercher("léo");
if (nom is not null)
{
    Console.WriteLine(nom.Length);
}
Console.WriteLine(nom?.Length ?? 0);`,
        go: R`// En Go, beaucoup de fonctions renvoient (valeur, ok) ou (valeur, err)
age, ok := ages["léo"]
if !ok {
	fmt.Println("inconnu")
}
var p *Personne        // un pointeur non initialisé vaut nil
if p != nil {
	fmt.Println(p.Nom)
}`,
        rs: R`let ages: HashMap<&str, i32> = HashMap::new();
match ages.get("léo") {               // Option<&i32>
    Some(age) => println!("{}", age),
    None => println!("inconnu"),
}
let age = ages.get("léo").copied().unwrap_or(0);`,
        c: R`char *p = strchr(texte, '@');   // NULL si absent
if (p != NULL) {
    printf("arobase en position %ld\n", p - texte);
}
/* Déréférencer un pointeur NULL fait planter le programme (segmentation fault). */`,
        cpp: R`std::optional<int> trouver(const std::vector<int>& t, int x);   // C++17
auto r = trouver(t, 5);
if (r) std::cout << *r << "\n";
int v = r.value_or(-1);
// Pour les pointeurs : if (ptr != nullptr) { ... }`,
        dart: R`String? nom = map['léo'];
if (nom != null) {
  print(nom.length);           // promotion de type : nom est String ici
}
print(nom?.length ?? 0);`,
      },
      nullable: {
        py: R`from typing import Optional
def trouver(nom: str) -> Optional[int]:     # ou : int | None (3.10+)
    ...
# Les annotations ne sont pas vérifiées à l'exécution,
# mais mypy et votre éditeur signalent les oublis de test.`,
        java: R`// Java ne distingue pas les références nullables dans le type.
// Conventions : Optional<T> pour un retour qui peut manquer,
// annotations @Nullable / @NonNull pour les outils d'analyse.
Optional<Client> chercher(String id);`,
        ts: R`function trouver(nom: string): number | undefined { /* ... */ }
const age = trouver("léo");
// age + 1;          // erreur de compilation (mode strict) : age peut être undefined
if (age !== undefined) console.log(age + 1);`,
        kt: R`var a: String = "abc"
// a = null           // ne compile pas
var b: String? = "abc"
b = null              // autorisé
// b.length           // ne compile pas : il faut b?.length ou un test
val n = b!!.length    // !! : « je garantis que ce n'est pas null » (à éviter)`,
        cs: R`#nullable enable
string a = "abc";
// a = null;           // avertissement : a n'est pas nullable
string? b = null;      // autorisé
int n = b?.Length ?? 0;`,
        rs: R`// Rust n'a PAS de null : l'absence est un type à part entière.
fn diviser(a: i32, b: i32) -> Option<i32> {
    if b == 0 { None } else { Some(a / b) }
}
// On ne peut pas utiliser le résultat sans traiter le cas None :
if let Some(q) = diviser(10, 2) {
    println!("{}", q);
}`,
        dart: R`String a = 'abc';
// a = null;           // ne compile pas (null safety)
String? b;             // vaut null par défaut
print(b?.length ?? 0);
final n = b!.length;   // ! : affirmation, plante si b est null`,
        go: R`// Go n'a pas de type nullable ; la convention est de renvoyer
// une seconde valeur booléenne ou une erreur.
func trouver(nom string) (int, bool) { /* ... */ }`,
      },
    },
    notes: {
      option: {
        rs: R`>? En **Rust**, ´Option<T>´ vaut soit ´Some(valeur)´, soit ´None´. Les méthodes ´unwrap_or´, ´map´, ´?´ et l'instruction ´match´ obligent à traiter les deux cas. ´unwrap()´ plante si la valeur est ´None´ : réservez-le aux tests et prototypes.`,
        kt: R`>? En **Kotlin**, ´String´ et ´String?´ sont deux types différents. Après un test ´if (x != null)´, le compilateur « promeut » automatiquement ´x´ en type non nullable (*smart cast*).`,
        ts: R`>? Activez toujours ´"strict": true´ dans ´tsconfig.json´ : c'est ce qui fait que TypeScript refuse d'utiliser une valeur possiblement ´undefined´.`,
      },
    },
  });

  // =====================================================================
  RD.notion({
    id: 'erreurs', ordre: 12, icone: '🚨', titre: 'Gérer les erreurs et les exceptions', cats: [],
    resume: 'Lever, attraper, propager ; valeurs d\'erreur (Go, Rust, C) ; bonnes pratiques et nettoyage des ressources.',
    md: R`
Un programme réel rencontre des situations anormales : fichier introuvable, réseau coupé, saisie invalide, division par zéro. Il faut les **signaler** clairement et les **traiter** au bon endroit, au lieu de planter ou, pire, de continuer avec des données fausses.

Il existe deux grandes approches.

### 1. Les exceptions (Python, Java, JS, C#, Kotlin, Dart, C++)
Quand une fonction rencontre un problème, elle **lève** (*throw*, *raise*) une exception. L'exécution s'arrête net et **remonte** la pile d'appels jusqu'à trouver un bloc qui l'**attrape** (*catch*, *except*). Si personne ne l'attrape, le programme s'arrête et affiche la trace (*stack trace*).

@@code exceptions@@

>? **Lire une trace d'erreur (stack trace).** La trace liste les appels imbriqués au moment de l'erreur, avec fichier et numéro de ligne. Cherchez la **première ligne qui concerne votre code** : c'est presque toujours là qu'est le problème.

### 2. Les erreurs comme valeurs (Go, Rust, C)
Ici, une fonction qui peut échouer **renvoie** l'erreur comme une valeur ordinaire, et l'appelant **doit** la tester. Rien n'est caché : on voit sur chaque ligne ce qui peut échouer.

@@code valeurs@@

@@note valeurs@@

### Toujours libérer les ressources : finally / with / using / defer
Un fichier ouvert, une connexion à une base de données, un verrou : il faut les **fermer même en cas d'erreur**, sinon on épuise les ressources du système.

@@code nettoyage@@

### Les bonnes pratiques
>* - **N'avalez jamais une erreur en silence** (´catch (e) {}´ vide, ´except: pass´) : le bogue deviendra invisible et bien plus difficile à trouver.
> - Attrapez l'exception **la plus précise** possible (´ValueError´, ´FileNotFoundException´), pas « toutes les erreurs ».
> - Traitez l'erreur **là où vous savez quoi en faire** (réessayer, demander une autre saisie, afficher un message clair). Sinon, laissez-la remonter.
> - Écrivez des messages utiles : **quoi** a échoué et **avec quelle valeur** (´"âge invalide : -3"´), pas juste ´"erreur"´.
> - Validez les entrées **tôt** (clauses de garde) et échouez **vite**.
> - N'utilisez pas les exceptions pour le déroulement normal du programme (par exemple pour sortir d'une boucle).

### Exceptions vérifiées ou non ?
@@note java@@

>+ - Exceptions : ´throw´/´raise´ pour signaler, ´try/catch´ pour traiter, la pile est remontée jusqu'au premier ´catch´ adapté.
> - Erreurs comme valeurs (Go, Rust, C) : on teste le résultat de chaque appel.
> - Libérez les ressources avec ´finally´, ´with´, ´using´, ´defer´ ou la portée (Rust, C++).
> - Jamais de ´catch´ vide ; des messages précis.

>> Écrivez ´lireAge(texte)´ qui convertit le texte en entier et lève une erreur claire si ce n'est pas un nombre ou si l'âge n'est pas entre 0 et 150. Appelez-la avec ´"25"´, ´"abc"´ et ´"-4"´ et affichez un message adapté à chaque cas.
`,
    code: {
      exceptions: {
        py: R`def diviser(a: float, b: float) -> float:
    if b == 0:
        raise ValueError("division par zéro impossible")
    return a / b

try:
    r = diviser(10, 0)
except ValueError as e:
    print("Erreur :", e)        # Erreur : division par zéro impossible
else:
    print("Résultat :", r)      # seulement s'il n'y a pas eu d'erreur
finally:
    print("toujours exécuté")`,
        java: R`static double diviser(double a, double b) {
    if (b == 0) throw new IllegalArgumentException("division par zéro impossible");
    return a / b;
}

try {
    double r = diviser(10, 0);
    System.out.println(r);
} catch (IllegalArgumentException e) {
    System.out.println("Erreur : " + e.getMessage());
} finally {
    System.out.println("toujours exécuté");
}`,
        js: R`function diviser(a, b) {
  if (b === 0) throw new RangeError("division par zéro impossible");
  return a / b;
}

try {
  console.log(diviser(10, 0));
} catch (e) {
  if (e instanceof RangeError) console.log("Erreur :", e.message);
  else throw e;              // on relance ce qu'on ne sait pas traiter
} finally {
  console.log("toujours exécuté");
}`,
        kt: R`fun diviser(a: Double, b: Double): Double {
    require(b != 0.0) { "division par zéro impossible" }   // lève IllegalArgumentException
    return a / b
}

try {
    println(diviser(10.0, 0.0))
} catch (e: IllegalArgumentException) {
    println("Erreur : ${D}{e.message}")
}
val r = runCatching { diviser(10.0, 0.0) }.getOrElse { 0.0 }`,
        cs: R`static double Diviser(double a, double b)
{
    if (b == 0) throw new DivideByZeroException("division par zéro impossible");
    return a / b;
}

try
{
    Console.WriteLine(Diviser(10, 0));
}
catch (DivideByZeroException e)
{
    Console.WriteLine(${D}"Erreur : {e.Message}");
}
finally
{
    Console.WriteLine("toujours exécuté");
}`,
        cpp: R`double diviser(double a, double b) {
    if (b == 0) throw std::invalid_argument("division par zéro impossible");
    return a / b;
}

try {
    std::cout << diviser(10, 0) << "\n";
} catch (const std::invalid_argument& e) {
    std::cout << "Erreur : " << e.what() << "\n";
}`,
        dart: R`double diviser(double a, double b) {
  if (b == 0) throw ArgumentError('division par zéro impossible');
  return a / b;
}

try {
  print(diviser(10, 0));
} on ArgumentError catch (e) {
  print('Erreur : ${D}{e.message}');
} finally {
  print('toujours exécuté');
}`,
        go: R`// Go n'a pas d'exceptions classiques : voir les erreurs comme valeurs ci-dessous.
// panic/recover existent mais sont réservés aux situations vraiment anormales.`,
        rs: R`// Rust n'a pas d'exceptions : voir Result ci-dessous.
// panic! arrête le programme pour les bogues irrécupérables.`,
        c: R`/* C n'a pas d'exceptions : on renvoie un code d'erreur (voir ci-dessous). */`,
      },
      valeurs: {
        go: R`func diviser(a, b float64) (float64, error) {
	if b == 0 {
		return 0, errors.New("division par zéro impossible")
	}
	return a / b, nil              // nil : pas d'erreur
}

r, err := diviser(10, 0)
if err != nil {                    // le motif le plus fréquent de tout le code Go
	fmt.Println("Erreur :", err)
	return
}
fmt.Println(r)
// Ajouter du contexte en remontant : fmt.Errorf("calcul du prix : %w", err)`,
        rs: R`fn diviser(a: f64, b: f64) -> Result<f64, String> {
    if b == 0.0 {
        return Err("division par zéro impossible".into());
    }
    Ok(a / b)
}

match diviser(10.0, 0.0) {
    Ok(r) => println!("{}", r),
    Err(e) => println!("Erreur : {}", e),
}

// L'opérateur ? propage l'erreur à l'appelant en une ligne :
fn calcul() -> Result<f64, String> {
    let x = diviser(10.0, 2.0)?;     // si Err, on sort de calcul() avec cette erreur
    Ok(x * 2.0)
}`,
        c: R`/* Convention : la fonction renvoie un code (0 = succès) et écrit le résultat via un pointeur */
int diviser(double a, double b, double *resultat) {
    if (b == 0) return -1;           // code d'erreur
    *resultat = a / b;
    return 0;
}

double r;
if (diviser(10, 0, &r) != 0) {
    fprintf(stderr, "Erreur : division par zéro\n");   // stderr : la sortie d'erreur
}
/* Beaucoup de fonctions système renseignent errno : perror("fopen") affiche la cause. */`,
        py: R`# Python utilise des exceptions, mais on peut aussi renvoyer None
# ou un couple (succès, valeur) quand l'échec est un cas normal :
def lire_entier(s: str) -> int | None:
    return int(s) if s.lstrip("-").isdigit() else None`,
        java: R`// Java utilise les exceptions ; Optional sert pour « pas de résultat » (non pour une erreur).`,
        js: R`// En JavaScript asynchrone, une Promise rejetée joue le rôle d'exception :
// try { await fetch(url) } catch (e) { ... }   ou   promesse.catch(e => ...)`,
        kt: R`// Kotlin propose Result<T> : runCatching { ... } renvoie Success ou Failure.
val r: Result<Int> = runCatching { "abc".toInt() }
r.onFailure { println("pas un nombre") }`,
        cs: R`// C# : le motif TryXxx évite l'exception quand l'échec est attendu
if (!int.TryParse(texte, out int n)) Console.WriteLine("pas un nombre");`,
        cpp: R`// C++ moderne : std::optional, ou std::expected<T, E> (C++23) pour une erreur typée.`,
        dart: R`// Dart : int.tryParse renvoie null au lieu de lever une exception.
final n = int.tryParse(texte);
if (n == null) print('pas un nombre');`,
      },
      nettoyage: {
        py: R`with open("notes.txt", encoding="utf-8") as f:    # fermé automatiquement
    contenu = f.read()
# même si une exception survient dans le bloc, le fichier est fermé`,
        java: R`try (BufferedReader r = Files.newBufferedReader(Path.of("notes.txt"))) {
    String ligne = r.readLine();
}   // try-with-resources : r.close() est appelé automatiquement`,
        js: R`const f = await fs.promises.open("notes.txt");
try {
  const contenu = await f.readFile("utf8");
} finally {
  await f.close();
}`,
        kt: R`File("notes.txt").bufferedReader().use { r ->     // use ferme la ressource
    println(r.readLine())
}`,
        cs: R`using (var r = new StreamReader("notes.txt"))
{
    Console.WriteLine(r.ReadLine());
}   // r.Dispose() appelé automatiquement
// ou simplement : using var r = new StreamReader("notes.txt");`,
        go: R`f, err := os.Open("notes.txt")
if err != nil {
	return err
}
defer f.Close()       // exécuté à la sortie de la fonction, quoi qu'il arrive`,
        rs: R`{
    let f = File::open("notes.txt")?;
    // ...
}   // f est fermé automatiquement à la fin de sa portée (trait Drop)`,
        c: R`FILE *f = fopen("notes.txt", "r");
if (f == NULL) { perror("fopen"); return 1; }
/* ... */
fclose(f);    // à ne pas oublier, y compris dans chaque chemin d'erreur !`,
        cpp: R`{
    std::ifstream f("notes.txt");
    // ...
}   // RAII : le destructeur ferme le fichier à la fin de la portée`,
        dart: R`final f = File('notes.txt').openSync();
try {
  // ...
} finally {
  f.closeSync();
}`,
      },
    },
    notes: {
      valeurs: {
        go: R`>* En **Go**, ne jamais ignorer une erreur avec ´_´ sans raison. Le motif ´if err != nil { return err }´ est verbeux mais rend chaque échec visible.`,
        rs: R`>* En **Rust**, ´Result<T, E>´ oblige à traiter l'erreur : le compilateur avertit si on ignore un ´Result´. Dans une application, la bibliothèque *anyhow* simplifie la propagation ; dans une bibliothèque, *thiserror* aide à définir des erreurs précises.`,
        c: R`>! En **C**, rien n'oblige à tester les codes de retour : c'est la source de nombreux bogues et failles de sécurité. Testez **chaque** appel à ´malloc´, ´fopen´, ´scanf´…`,
      },
      java: {
        java: R`Java distingue les exceptions **vérifiées** (´IOException´, ´SQLException´ : le compilateur oblige à les attraper ou à les déclarer avec ´throws´) et **non vérifiées** (´RuntimeException´ et ses filles : ´NullPointerException´, ´IllegalArgumentException´…). Une méthode qui lit un fichier s'écrit donc ´void lire() throws IOException´.`,
        kt: R`Contrairement à Java, **Kotlin** n'a pas d'exceptions vérifiées : aucune obligation de déclarer ´throws´.`,
        cs: R`**C#** n'a pas d'exceptions vérifiées : documentez celles que vos méthodes peuvent lever (´/// <exception>´).`,
        py: R`**Python** n'a pas d'exceptions vérifiées : documentez dans la docstring les exceptions que la fonction peut lever.`,
      },
    },
  });
})();
