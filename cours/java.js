/* Leçons Java : logique (java-logic) et langage (java-lang). */
(function () {
  const R = String.raw;

  RD.lessons('java-logic', [
    { t: 'Comment Java fonctionne : JVM, compilation, structure', md: R`
### Du code source à l'exécution
Java est un langage **compilé** puis **exécuté par une machine virtuelle** :
1. vous écrivez ´Main.java´ ;
2. le compilateur ´javac´ le traduit en **bytecode** (´Main.class´), un code intermédiaire indépendant du système ;
3. la **JVM** (Java Virtual Machine) exécute ce bytecode sur Windows, Linux ou macOS. Elle le compile même à la volée en code machine optimisé (**JIT**) pour les parties souvent utilisées.

« Write once, run anywhere » : le même ´.class´ tourne partout où il y a une JVM.

| Sigle | Contenu |
|---|---|
| **JVM** | la machine virtuelle qui exécute le bytecode |
| **JRE** | JVM + bibliothèques standard : de quoi **exécuter** |
| **JDK** | JRE + compilateur et outils : de quoi **développer** |

>? Le compilateur vérifie beaucoup de choses **avant** l'exécution : types, méthodes existantes, exceptions déclarées. Une partie des erreurs qu'on découvre en Python à l'exécution est attrapée en Java dès la compilation.

### La structure minimale
´´´java
public class Main {
    public static void main(String[] args) {
        int total = 0;
        for (int i = 1; i <= 10; i++) {
            total += i;
        }
        System.out.println("Total : " + total);
    }
}
´´´
- Tout code est dans une **classe** ; le fichier porte le nom de la classe publique.
- ´main´ est le point d'entrée ; ´static´ : elle appartient à la classe, pas à un objet.
- Blocs entre accolades, instructions terminées par ´;´. L'indentation n'a pas de sens pour le compilateur, mais elle en a pour les humains.

### Les types primitifs
| Type | Taille | Plage / usage |
|---|---|---|
| ´int´ | 32 bits | environ ±2,1 milliards |
| ´long´ | 64 bits | ±9,2 × 10¹⁸ (suffixe ´L´ : ´10_000_000_000L´) |
| ´double´ | 64 bits | décimaux (approximatifs) |
| ´boolean´ | — | ´true´ / ´false´ |
| ´char´ | 16 bits | un caractère : ´'a'´ (apostrophes simples) |
| ´byte´, ´short´, ´float´ | | plus rares |

>! **Dépassement silencieux** : ´Integer.MAX_VALUE + 1´ donne ´-2147483648´, sans erreur. Pour des sommes ou produits qui peuvent être grands, utilisez ´long´ (ou ´Math.addExact´ qui lève une exception, ou ´BigInteger´).

>! ´7 / 2´ vaut ´3´ (division entière entre ´int´). ´7 / 2.0´ ou ´(double) 7 / 2´ vaut ´3.5´. Et ´-7 / 2´ vaut ´-3´ (troncature vers zéro, contrairement à Python), ´-7 % 2´ vaut ´-1´.

### Déclarer des variables
´´´java
int age = 30;
final double TVA = 0.2;          // constante
var nom = "Ana";                 // type déduit (String), Java 10+
long grand = 3_000_000_000L;
´´´
Le type est **fixé** à la déclaration : on ne peut pas ranger un texte dans un ´int´.

>+ ´javac´ compile en bytecode, la JVM l'exécute. Tout est dans une classe, ´main´ est le point d'entrée. Primitifs : ´int´ (attention au dépassement), ´long´, ´double´, ´boolean´, ´char´. ´int / int´ = division entière.
` },

    { t: 'Chaînes, tableaux et conversions', md: R`
### String : immuable, comparé avec equals
´´´java
String s = "Bonjour";
s.length();            // 7
s.charAt(0);           // 'B'  (un char)
s.substring(1, 4);     // "onj"
s.toUpperCase(); s.trim(); s.split(" "); s.contains("jour"); s.indexOf('j');
String.join("-", List.of("a", "b"));   // "a-b"
"abc".repeat(2);       // "abcabc"
´´´
>! **Ne comparez jamais deux String avec ´==´** : ´==´ compare les **références** (même objet en mémoire ?), pas le contenu. Utilisez ´a.equals(b)´ (ou ´a.equalsIgnoreCase(b)´). ´==´ « marche » parfois par hasard grâce au cache des littéraux, ce qui rend le bug encore plus traître.

### Construire une chaîne : StringBuilder
Une ´String´ ne se modifie pas : ´s += x´ dans une boucle recrée une chaîne à chaque tour (O(n²)).
´´´java
StringBuilder sb = new StringBuilder();
for (int i = 0; i < 5; i++) sb.append(i).append(',');
sb.reverse();
String resultat = sb.toString();
´´´

### Caractères
´´´java
char c = 'a';
Character.isDigit(c); Character.isLetter(c); Character.toUpperCase(c);
int code = c;              // 97 : un char est un nombre
char suivant = (char) (c + 1);   // 'b'
int chiffre = '7' - '0';   // 7
´´´

### Tableaux : taille fixe
´´´java
int[] notes = new int[5];              // [0, 0, 0, 0, 0]
int[] premiers = {2, 3, 5, 7};
premiers.length;                       // 4 (attribut, pas de parenthèses)
int[][] grille = new int[3][4];        // 3 lignes, 4 colonnes
Arrays.sort(premiers);
Arrays.toString(premiers);             // "[2, 3, 5, 7]"  (println(tableau) affiche une adresse)
Arrays.fill(notes, -1);
int[] copie = Arrays.copyOf(premiers, premiers.length);
´´´
>! Un tableau a une taille **fixe**. Pour une collection qui grandit, utilisez ´ArrayList´ (leçon sur les collections). Accéder à ´t[t.length]´ lève une ´ArrayIndexOutOfBoundsException´.

### Conversions
´´´java
int n = Integer.parseInt("42");
double d = Double.parseDouble("3.14");
String s = String.valueOf(42);        // ou "" + 42
int tronque = (int) 3.99;             // 3 (cast)
long l = n;                           // élargissement automatique
´´´

### Boucles
´´´java
for (int i = 0; i < t.length; i++) { ... }   // avec indice
for (int x : t) { ... }                      // for-each : chaque valeur
while (cond) { ... }
do { ... } while (cond);                     // au moins une fois
´´´
´break´ sort de la boucle, ´continue´ passe au tour suivant.

### switch moderne (Java 14+)
´´´java
String type = switch (jour) {
    case "samedi", "dimanche" -> "week-end";
    default -> "semaine";
};
´´´

>+ ´equals´ pour comparer des chaînes, jamais ´==´. ´StringBuilder´ pour construire. Tableaux de taille fixe, ´.length´, ´Arrays.toString/sort´. ´Integer.parseInt´, cast ´(int)´.
` },

    { t: 'Méthodes et algorithmes en Java', md: R`
### Écrire une méthode
´´´java
static int somme(int[] nombres) {
    int total = 0;
    for (int x : nombres) total += x;
    return total;
}
´´´
Le **type de retour** (´int´) et le type de chaque paramètre sont obligatoires. ´void´ = ne renvoie rien. Dans les exercices, les méthodes sont ´static´ : on les appelle sans créer d'objet.

### Passage par valeur… de références
Java passe **toujours une copie** de l'argument. Pour un primitif, c'est une copie de la valeur. Pour un tableau ou un objet, c'est une copie de la **référence** : la méthode peut modifier le contenu de l'objet, mais pas faire pointer la variable de l'appelant ailleurs.
´´´java
static void modifier(int[] t) { t[0] = 99; }   // l'appelant voit le changement
static void remplacer(int[] t) { t = new int[]{0}; }  // l'appelant ne voit rien
´´´

### Surcharge
Plusieurs méthodes peuvent porter le même nom avec des paramètres différents : ´max(int, int)´ et ´max(double, double)´.

### Les motifs d'algorithmique, version Java
´´´java
// Dictionnaire de « déjà vus » : deux nombres dont la somme vaut la cible
static int[] deuxSommes(int[] nums, int cible) {
    Map<Integer, Integer> vus = new HashMap<>();
    for (int i = 0; i < nums.length; i++) {
        Integer j = vus.get(cible - nums[i]);
        if (j != null) return new int[]{j, i};
        vus.put(nums[i], i);
    }
    return new int[0];
}
´´´
´´´java
// Compter les occurrences
Map<Character, Integer> freq = new HashMap<>();
for (char c : texte.toCharArray()) freq.merge(c, 1, Integer::sum);
´´´
´´´java
// Recherche dichotomique (attention au dépassement : pas (g + d) / 2 sur de grands indices)
int g = 0, d = t.length - 1;
while (g <= d) {
    int m = g + (d - g) / 2;
    if (t[m] == x) return m;
    if (t[m] < x) g = m + 1; else d = m - 1;
}
´´´

### Outils utiles
´Math.max´, ´Math.min´, ´Math.abs´, ´Math.pow´ (renvoie un double), ´Math.sqrt´, ´Integer.MAX_VALUE´ (valeur initiale d'un minimum), ´Collections.sort´, ´Arrays.stream(t).sum()´.

>! ´Math.pow(2, 10)´ renvoie ´1024.0´ (double). Pour un entier : ´(int) Math.pow(2, 10)´ ou un décalage ´1 << 10´.

>+ Types de paramètres et de retour obligatoires. Java passe des copies (de valeurs ou de références). Les motifs sont les mêmes qu'en Python : ´HashMap´ pour les déjà-vus et les comptages, deux pointeurs, dichotomie avec ´g + (d - g) / 2´.
` },
  ]);

  RD.lessons('java-lang', [
    { t: 'Classes, objets et encapsulation', md: R`
### Une classe complète
´´´java
public class Compte {
    private final String titulaire;     // attributs privés : encapsulation
    private double solde;
    private static int nbComptes = 0;   // static : partagé par toute la classe

    public Compte(String titulaire, double soldeInitial) {   // constructeur
        if (soldeInitial < 0) throw new IllegalArgumentException("Solde négatif");
        this.titulaire = titulaire;
        this.solde = soldeInitial;
        nbComptes++;
    }

    public void deposer(double montant) {
        if (montant <= 0) throw new IllegalArgumentException("Montant invalide");
        solde += montant;
    }

    public double getSolde() { return solde; }        // accesseur (getter)
    public String getTitulaire() { return titulaire; }

    @Override
    public String toString() { return titulaire + " : " + solde + " €"; }
}

Compte c = new Compte("Ana", 100);
c.deposer(50);
System.out.println(c);      // Ana : 150.0 €
´´´

### Les modificateurs d'accès
| Mot-clé | Visible depuis |
|---|---|
| ´private´ | la classe seulement |
| (rien) | le même paquet |
| ´protected´ | le paquet + les sous-classes |
| ´public´ | partout |

>? **Encapsulation** : les attributs sont ´private´ et l'objet expose des **méthodes** qui garantissent ses règles (pas de dépôt négatif). Personne ne peut écrire ´c.solde = -1000´ : l'objet reste toujours dans un état valide.

### static, final, this
- ´this´ : l'objet courant (lève l'ambiguïté entre attribut et paramètre).
- ´static´ : appartient à la **classe** (compteur partagé, méthodes utilitaires comme ´Math.max´).
- ´final´ : non réaffectable (attribut), non redéfinissable (méthode), non héritable (classe).

### equals et hashCode
Par défaut, deux objets ne sont ´equals´ que s'ils sont **le même objet**. Pour comparer par contenu (et pour les utiliser comme clés de ´HashMap´ ou dans un ´HashSet´), il faut redéfinir **les deux** :
´´´java
@Override public boolean equals(Object o) {
    if (this == o) return true;
    if (!(o instanceof Point p)) return false;
    return x == p.x && y == p.y;
}
@Override public int hashCode() { return Objects.hash(x, y); }
´´´
>! Redéfinir ´equals´ sans ´hashCode´ casse les ´HashMap´/´HashSet´ : deux objets « égaux » finissent dans des cases différentes et ne se retrouvent pas.

### Les records (Java 16+)
Pour les objets qui ne font que **porter des données**, un ´record´ génère constructeur, accesseurs, ´equals´, ´hashCode´ et ´toString´ :
´´´java
public record Point(int x, int y) {
    public Point {                         // validation dans le constructeur compact
        if (x < 0) throw new IllegalArgumentException();
    }
    public double distance() { return Math.sqrt(x * x + y * y); }
}
Point p = new Point(3, 4);
p.x();          // 3 (accesseur sans "get")
´´´
Un record est **immuable**. C'est le bon choix pour les DTO, les résultats de calcul, les clés composées.

>+ Attributs ´private´ + méthodes publiques qui protègent les règles. ´static´ = de la classe, ´final´ = constant. Redéfinir ´equals´ **et** ´hashCode´ ensemble. ´record´ pour les objets de données immuables.
` },

    { t: 'Héritage, interfaces et polymorphisme', md: R`
### Héritage
´´´java
public abstract class Forme {
    public abstract double aire();               // pas de corps : à définir par les sous-classes
    public String decrire() { return getClass().getSimpleName() + " d'aire " + aire(); }
}
public class Cercle extends Forme {
    private final double r;
    public Cercle(double r) { this.r = r; }
    @Override public double aire() { return Math.PI * r * r; }
}
public class Rectangle extends Forme {
    private final double l, h;
    public Rectangle(double l, double h) { this.l = l; this.h = h; }
    @Override public double aire() { return l * h; }
}
´´´
- ´extends´ : une seule classe mère (pas d'héritage multiple de classes).
- ´abstract´ : classe qu'on ne peut pas instancier, qui sert de modèle.
- ´@Override´ : demande au compilateur de vérifier qu'on redéfinit bien une méthode existante (évite les fautes de frappe).
- ´super(...)´ appelle le constructeur parent ; ´super.methode()´ la version parente.

### Polymorphisme
´´´java
List<Forme> formes = List.of(new Cercle(1), new Rectangle(2, 3));
for (Forme f : formes) System.out.println(f.aire());   // chaque objet utilise SA version
´´´
Le code manipule des ´Forme´ sans savoir lesquelles : ajouter un ´Triangle´ ne demande aucune modification de cette boucle. C'est le cœur de la POO.

### Interfaces : des contrats
´´´java
public interface Payable {
    double montant();
    default String resume() { return "À payer : " + montant(); }   // méthode par défaut
}
public class Facture implements Payable, Comparable<Facture> {
    ...
}
´´´
Une classe peut implémenter **plusieurs** interfaces. Une interface décrit **ce que** l'objet sait faire, pas comment.

| | Classe abstraite | Interface |
|---|---|---|
| Héritage multiple | non | oui |
| État (attributs) | oui | non (constantes seulement) |
| Usage | partager du code entre classes proches | définir une capacité (´Comparable´, ´Runnable´) |

### Interfaces fonctionnelles et lambdas
Une interface avec **une seule** méthode abstraite peut être implémentée par une **lambda** :
´´´java
Comparator<Personne> parAge = (a, b) -> Integer.compare(a.age(), b.age());
personnes.sort(Comparator.comparing(Personne::nom).thenComparing(Personne::age));
Runnable tache = () -> System.out.println("go");
Function<Integer, Integer> carre = x -> x * x;
Predicate<String> vide = String::isEmpty;      // référence de méthode
´´´

### Classes scellées et pattern matching (Java 17-21)
´´´java
sealed interface Resultat permits Succes, Echec {}
record Succes(String valeur) implements Resultat {}
record Echec(String erreur) implements Resultat {}

String message = switch (r) {
    case Succes s -> "OK : " + s.valeur();
    case Echec e -> "Erreur : " + e.erreur();
};      // le compilateur vérifie que tous les cas sont traités
´´´

>+ ´extends´ (une seule classe), ´implements´ (plusieurs interfaces), ´abstract´, ´@Override´. Le polymorphisme permet de traiter des objets différents de façon uniforme. Les interfaces à une méthode s'implémentent avec des lambdas.
` },

    { t: 'Les collections', md: R`
Le framework **Collections** est l'outil quotidien du développeur Java. On déclare avec l'**interface** et on construit avec une **implémentation**.
´´´java
List<String> noms = new ArrayList<>();
Map<String, Integer> stock = new HashMap<>();
Set<Integer> vus = new HashSet<>();
´´´

### Choisir
| Besoin | Interface | Implémentation habituelle | Remarques |
|---|---|---|---|
| liste ordonnée, accès par indice | ´List´ | ´ArrayList´ | ´LinkedList´ rarement utile |
| éléments uniques | ´Set´ | ´HashSet´ | ´LinkedHashSet´ garde l'ordre d'insertion, ´TreeSet´ trie |
| clé → valeur | ´Map´ | ´HashMap´ | ´LinkedHashMap´ ordre d'insertion, ´TreeMap´ trié par clé |
| file / pile | ´Deque´ | ´ArrayDeque´ | remplace ´Stack´ (obsolète) |
| file de priorité | ´Queue´ | ´PriorityQueue´ | tas : plus petit en premier |

### Opérations courantes
´´´java
List<Integer> l = new ArrayList<>(List.of(3, 1, 2));
l.add(4); l.get(0); l.set(0, 9); l.remove(Integer.valueOf(1)); l.size(); l.contains(2);
Collections.sort(l); l.sort(Comparator.reverseOrder());

Map<String, Integer> m = new HashMap<>();
m.put("pomme", 3);
m.getOrDefault("kiwi", 0);
m.merge("pomme", 1, Integer::sum);              // incrémenter
m.computeIfAbsent("fruits", k -> new ArrayList<>()).add("kiwi");   // Map<String, List<String>>
for (Map.Entry<String, Integer> e : m.entrySet()) { e.getKey(); e.getValue(); }

Deque<Integer> pile = new ArrayDeque<>();
pile.push(1); pile.pop(); pile.peek();          // pile
pile.offer(1); pile.poll();                      // file
´´´

### Génériques
´List<String>´ : le type entre chevrons est vérifié à la compilation. Les génériques n'acceptent que des **objets** : on écrit ´List<Integer>´, pas ´List<int>´. Java convertit automatiquement ´int´ ↔ ´Integer´ (**autoboxing**).

>! Deux pièges de l'autoboxing : ´Integer´ peut être ´null´ (´int x = map.get("absent")´ lève une ´NullPointerException´) ; et ´==´ entre deux ´Integer´ compare des références (vrai entre -128 et 127, faux au-delà). Utilisez ´equals´ ou travaillez en ´int´.

>! ´l.remove(1)´ sur une ´List<Integer>´ retire l'élément à l'**indice** 1 ; ´l.remove(Integer.valueOf(1))´ retire la **valeur** 1.

### Collections immuables
´List.of(...)´, ´Set.of(...)´, ´Map.of(...)´ créent des collections **non modifiables** (´add´ lève une ´UnsupportedOperationException´). Pour une copie modifiable : ´new ArrayList<>(List.of(...))´.

### Modifier pendant le parcours
Retirer des éléments dans un ´for-each´ lève une ´ConcurrentModificationException´. Utilisez ´l.removeIf(x -> x < 0)´ ou un ´Iterator´.

>+ Déclarer avec l'interface (´List´, ´Map´, ´Set´), construire avec ´ArrayList´, ´HashMap´, ´HashSet´, ´ArrayDeque´. ´merge´ et ´computeIfAbsent´ pour les compteurs et regroupements. Méfiance avec ´Integer´ (null, ´==´). ´List.of´ est immuable.
` },

    { t: 'Streams et programmation fonctionnelle', md: R`
### Le principe
Un **stream** décrit une chaîne de traitements sur une collection : filtrer, transformer, agréger. Il ne modifie pas la source.
´´´java
List<String> noms = personnes.stream()
    .filter(p -> p.age() >= 18)          // garder
    .sorted(Comparator.comparing(Personne::nom))
    .map(Personne::nom)                  // transformer
    .toList();                           // collecter (Java 16+)
´´´
Une chaîne = une **source** (´.stream()´), des opérations **intermédiaires** (paresseuses : rien ne s'exécute encore), une opération **terminale** qui déclenche le calcul.

### Opérations courantes
| Intermédiaires | Terminales |
|---|---|
| ´filter´, ´map´, ´flatMap´, ´sorted´, ´distinct´, ´limit´, ´skip´, ´peek´ | ´toList´, ´collect´, ´forEach´, ´count´, ´sum´ (sur IntStream), ´min´, ´max´, ´anyMatch´, ´allMatch´, ´findFirst´, ´reduce´ |

### Les collecteurs
´´´java
import static java.util.stream.Collectors.*;

Map<String, List<Personne>> parVille = personnes.stream().collect(groupingBy(Personne::ville));
Map<String, Long> nbParVille = personnes.stream().collect(groupingBy(Personne::ville, counting()));
Map<String, Double> ageMoyen = personnes.stream().collect(groupingBy(Personne::ville, averagingInt(Personne::age)));
String csv = noms.stream().collect(joining(", "));
Map<Boolean, List<Integer>> pairsImpairs = nombres.stream().collect(partitioningBy(n -> n % 2 == 0));
´´´
C'est l'équivalent d'un ´GROUP BY´ SQL en mémoire.

### Streams de primitifs
´´´java
int total = commandes.stream().mapToInt(Commande::quantite).sum();
IntStream.rangeClosed(1, 10).map(i -> i * i).sum();
OptionalDouble moy = IntStream.of(notes).average();
´´´

### Optional : représenter l'absence
´´´java
Optional<Personne> p = personnes.stream().filter(x -> x.nom().equals("Ana")).findFirst();
String ville = p.map(Personne::ville).orElse("inconnue");
p.ifPresent(x -> System.out.println(x));
´´´
>! N'appelez pas ´optional.get()´ sans vérifier : cela lève une exception si vide. Utilisez ´orElse´, ´orElseThrow´, ´map´, ´ifPresent´. Et n'utilisez pas Optional pour les attributs ou paramètres : il est fait pour les **valeurs de retour**.

### Quand ne pas utiliser de stream
Pour une boucle simple avec ´break´, des indices ou des effets de bord, un ´for´ classique est souvent plus lisible et aussi rapide. Les streams brillent pour les **transformations** de données.

>+ ´source.stream().filter().map().toList()´. ´groupingBy´ / ´counting´ / ´joining´ pour agréger. ´mapToInt().sum()´ pour les nombres. ´Optional´ pour une valeur de retour peut-être absente : ´orElse´, jamais ´get()´ à l'aveugle.
` },

    { t: 'Exceptions et ressources', md: R`
### Lever et attraper
´´´java
try {
    int n = Integer.parseInt(saisie);
    traiter(n);
} catch (NumberFormatException e) {
    System.out.println("Ce n'est pas un nombre : " + saisie);
} catch (IOException | SQLException e) {        // plusieurs types
    log.error("Erreur technique", e);
} finally {
    // toujours exécuté
}
´´´

### Checked et unchecked
| | Checked | Unchecked |
|---|---|---|
| Hérite de | ´Exception´ | ´RuntimeException´ |
| Exemples | ´IOException´, ´SQLException´ | ´NullPointerException´, ´IllegalArgumentException´, ´IndexOutOfBoundsException´ |
| Le compilateur oblige à… | les attraper **ou** les déclarer (´throws´) | rien |
| Signifie | un problème extérieur prévisible (fichier absent, réseau) | généralement un **bug** ou une mauvaise utilisation |

´´´java
public String lire(Path p) throws IOException { return Files.readString(p); }
´´´

### try-with-resources
Tout ce qui implémente ´AutoCloseable´ (fichiers, connexions, flux) est fermé automatiquement, même en cas d'exception :
´´´java
try (BufferedReader r = Files.newBufferedReader(Path.of("data.csv"));
     Connection c = dataSource.getConnection()) {
    ...
}   // r et c sont fermés ici, dans l'ordre inverse
´´´

### Bonnes pratiques
>! Ne laissez jamais un ´catch´ vide : ´catch (Exception e) {}´ cache les erreurs. Au minimum, journalisez avec la pile d'appels (´log.error("...", e)´).

- Levez des exceptions **explicites** : ´throw new IllegalArgumentException("L'âge doit être positif : " + age)´.
- Validez tôt (au début de la méthode) : « fail fast ».
- Encapsulez sans perdre la cause : ´throw new ServiceException("Paiement impossible", e)´.
- Exceptions métier : ´class StockInsuffisantException extends RuntimeException´.

### NullPointerException
La plus fréquente des erreurs Java : appeler une méthode sur ´null´. Défenses : initialiser les attributs, renvoyer des collections vides plutôt que ´null´, ´Optional´ pour les retours, ´Objects.requireNonNull(x, "x")´ en entrée de méthode. Depuis Java 14, le message indique précisément quelle variable était ´null´.

>+ Checked (à déclarer ou attraper) vs unchecked (bugs). ´try-with-resources´ pour fermer automatiquement. Jamais de ´catch´ vide. Messages explicites, validation précoce, cause conservée.
` },

    { t: 'Mémoire, concurrence et écosystème', md: R`
### Pile et tas, ramasse-miettes
- Les variables locales et les primitifs vivent sur la **pile** (stack) de chaque appel de méthode.
- Les objets (´new ...´) vivent sur le **tas** (heap) ; les variables n'en contiennent que la référence.
- Le **ramasse-miettes** (garbage collector) libère automatiquement les objets qui ne sont plus référencés. Pas de ´free´ manuel, mais attention aux références oubliées dans des collections statiques (fuites mémoire).

´StackOverflowError´ : récursion trop profonde. ´OutOfMemoryError´ : tas plein (fuite ou données trop volumineuses ; option ´-Xmx´ pour augmenter la taille).

### Concurrence : plusieurs tâches en même temps
´´´java
ExecutorService pool = Executors.newFixedThreadPool(4);
Future<Integer> f = pool.submit(() -> calculLong());
Integer r = f.get();            // attend le résultat
pool.shutdown();

CompletableFuture.supplyAsync(() -> appelApi())
    .thenApply(String::toUpperCase)
    .thenAccept(System.out::println);
´´´
Java 21 apporte les **threads virtuels** : des millions de tâches légères, idéales pour un serveur qui attend beaucoup (base de données, réseau).
´´´java
try (var exec = Executors.newVirtualThreadPerTaskExecutor()) {
    requetes.forEach(r -> exec.submit(() -> traiter(r)));
}
´´´

>! Plusieurs threads qui modifient la même donnée provoquent des **conditions de course** (résultats faux, aléatoires). Solutions : ne pas partager (objets immuables, records), collections concurrentes (´ConcurrentHashMap´), ´AtomicInteger´, ou ´synchronized´ / verrous. ´HashMap´ et ´ArrayList´ ne sont **pas** sûres entre threads.

### Construire un projet : Maven et Gradle
´´´xml
<!-- pom.xml (Maven) : déclarer une dépendance -->
<dependency>
  <groupId>org.junit.jupiter</groupId>
  <artifactId>junit-jupiter</artifactId>
  <version>5.10.2</version>
  <scope>test</scope>
</dependency>
´´´
´mvn package´ compile, teste et produit un ´.jar´. Gradle fait la même chose avec ´./gradlew build´.

### Tester avec JUnit
´´´java
class CompteTest {
    @Test
    void depotAugmenteLeSolde() {
        Compte c = new Compte("Ana", 100);
        c.deposer(50);
        assertEquals(150, c.getSolde());
    }
    @Test
    void depotNegatifRefuse() {
        assertThrows(IllegalArgumentException.class, () -> new Compte("Ana", 0).deposer(-5));
    }
}
´´´

### Java côté backend
**Spring Boot** domine : contrôleurs REST (´@RestController´, ´@GetMapping´), injection de dépendances (´@Service´, constructeurs), accès aux données (Spring Data JPA, Hibernate), sécurité (Spring Security), configuration (´application.yml´). Alternatives : Quarkus, Micronaut, Jakarta EE.
´´´java
@RestController
@RequestMapping("/produits")
class ProduitController {
    private final ProduitService service;
    ProduitController(ProduitService service) { this.service = service; }   // injection par constructeur

    @GetMapping("/{id}")
    Produit detail(@PathVariable long id) { return service.trouver(id); }
}
´´´

>+ Objets sur le tas, libérés par le GC. Concurrence : ´ExecutorService´, ´CompletableFuture´, threads virtuels (Java 21) ; jamais de données mutables partagées sans protection. Maven/Gradle pour construire, JUnit pour tester, Spring Boot pour le web.
` },
  ]);
})();
