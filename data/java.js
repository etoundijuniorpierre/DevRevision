(function () {
  const R = String.raw;

  RD.coreModule({
    id: 'java-logic', track: 'backend', title: 'Java — Logique & algorithmes', lang: 'java',
    intro: 'Les mêmes problèmes de logique qu\'en Python, cette fois en Java : typage statique, tableaux de taille fixe, collections. Chaque fonction est une méthode `static` de la classe `Solution`.',
    cours: R`
## Java en une page
| Notion | Syntaxe |
|---|---|
| Types primitifs | ´int´, ´long´, ´double´, ´boolean´, ´char´ |
| Chaînes | ´String s = "abc"; s.length(); s.charAt(0); s.substring(1, 3); s.equals(t)´ |
| Tableaux | ´int[] t = new int[5]; int[] u = {1, 2}; t.length; Arrays.sort(t); t.clone()´ |
| Listes | ´List<Integer> l = new ArrayList<>(); l.add(3); l.get(0); l.size()´ |
| Dictionnaires | ´Map<String, Integer> m = new HashMap<>(); m.put("a", 1); m.getOrDefault("b", 0); m.merge(k, 1, Integer::sum)´ |
| Ensembles | ´Set<Integer> s = new HashSet<>(); s.add(x)´ renvoie false si déjà présent |
| Pile / file | ´Deque<Integer> d = new ArrayDeque<>(); d.push/pop/peek´ (pile), ´d.add/poll´ (file) |
| Boucles | ´for (int i = 0; i < n; i++)´, ´for (int x : tab)´, ´while (cond)´ |
| Construire une chaîne | ´StringBuilder sb = new StringBuilder(); sb.append(x); sb.reverse(); sb.toString()´ |

## Pièges fréquents
- Comparer des chaînes avec ´equals´, jamais ´==´.
- ´7 / 2 == 3´ (division entière entre ´int´) ; écrivez ´7 / 2.0´ ou ´(double) a / b´.
- Dépassement d'´int´ au-delà de 2 147 483 647 : utilisez ´long´.
- ´Integer´ comparés avec ´==´ au-delà de 127 : utilisez ´equals´ ou ´intValue()´.
- Une méthode ´static´ ne peut pas utiliser ´this´.

> La plateforme compile avec le JDK installé. Les solutions sont écrites en Java 8 (compatible avec toutes les versions récentes). Avec un JDK 11+, vous pouvez aussi utiliser ´var´, ´List.of(...)´, ´String.repeat´.
`,
  });

  const IMP = 'import java.util.*;\n\n';

  RD.module({
    id: 'java-lang', track: 'backend', title: 'Java — POO, collections, streams', lang: 'java',
    intro: 'La programmation orientée objet en Java comme en entreprise : encapsulation, héritage, interfaces, génériques, exceptions, collections, streams et quelques design patterns.',
    cours: R`
## Les 4 piliers de la POO
| Pilier | Idée | En Java |
|---|---|---|
| Encapsulation | cacher l'état, exposer des méthodes | ´private´ + getters/méthodes métier |
| Héritage | réutiliser et spécialiser | ´class Chien extends Animal´ |
| Polymorphisme | un même appel, des comportements différents | ´Forme f = new Cercle(); f.aire()´ |
| Abstraction | contrat sans implémentation | ´interface´, ´abstract class´ |

## Interface ou classe abstraite ?
- **Interface** : un contrat (« peut faire »). Une classe peut en implémenter plusieurs. Méthodes ´default´ possibles depuis Java 8.
- **Classe abstraite** : une base commune avec de l'état et du code partagé (« est un »). Héritage simple uniquement.

## equals et hashCode
Deux objets égaux (´equals´) **doivent** avoir le même ´hashCode´, sinon ´HashSet´ et ´HashMap´ se comportent mal.
´´´java
@Override public boolean equals(Object o) {
    if (this == o) return true;
    if (!(o instanceof Point)) return false;
    Point p = (Point) o;
    return x == p.x && y == p.y;
}
@Override public int hashCode() { return Objects.hash(x, y); }
´´´

## Exceptions
- **Vérifiées** (´extends Exception´) : à déclarer avec ´throws´ ou à attraper.
- **Non vérifiées** (´extends RuntimeException´) : erreurs de programmation (´IllegalArgumentException´, ´IllegalStateException´, ´NullPointerException´).

## Streams (Java 8)
´´´java
int somme = nombres.stream()
    .filter(n -> n % 2 == 0)
    .mapToInt(n -> n * n)
    .sum();
Map<Integer, List<String>> parLongueur = mots.stream()
    .collect(Collectors.groupingBy(String::length));
´´´
Pensez à ´import java.util.stream.*;´.

## Génériques
´class Boite<T> { private T valeur; }´ et méthodes génériques ´static <T extends Comparable<T>> T max(List<T> l)´.

> Dans les vérifications, ´J.raises(() -> ...)´ renvoie le nom simple de l'exception levée, ou ´"none"´.
`,
    exercises: [
      { title: 'Encapsulation : Rectangle', lvl: 1, kind: 'checks',
        desc: 'Complétez `Rectangle` : constructeur qui lève `IllegalArgumentException` si une dimension est ≤ 0, getters `getLargeur()` / `getHauteur()`, méthodes `aire()`, `perimetre()` et `estCarre()`.',
        starter: IMP + R`class Rectangle {
    private double largeur;
    private double hauteur;

    public Rectangle(double largeur, double hauteur) {
        // À vous de jouer !
    }
}
`,
        sol: IMP + R`class Rectangle {
    private final double largeur;
    private final double hauteur;

    public Rectangle(double largeur, double hauteur) {
        if (largeur <= 0 || hauteur <= 0) throw new IllegalArgumentException("dimensions invalides");
        this.largeur = largeur;
        this.hauteur = hauteur;
    }

    public double getLargeur() { return largeur; }
    public double getHauteur() { return hauteur; }
    public double aire() { return largeur * hauteur; }
    public double perimetre() { return 2 * (largeur + hauteur); }
    public boolean estCarre() { return largeur == hauteur; }
}
`,
        checks: [{ e: 'new Rectangle(3, 4).aire()', x: 12 }, { e: 'new Rectangle(3, 4).perimetre()', x: 14 }, { e: 'new Rectangle(2, 2).estCarre()', x: true },
          { e: 'J.raises(() -> new Rectangle(-1, 2))', x: 'IllegalArgumentException' }, { e: 'new Rectangle(5, 1).getLargeur()', x: 5 }] },

      { title: 'Compte bancaire et exceptions', lvl: 1, kind: 'checks',
        desc: '`CompteBancaire(titulaire, soldeInitial)` avec `getSolde()`, `deposer(m)` et `retirer(m)` (`IllegalArgumentException` si m ≤ 0 ; `IllegalStateException` si solde insuffisant) et `virer(destinataire, m)`.',
        starter: IMP + R`class CompteBancaire {
    private final String titulaire;
    private double solde;

    public CompteBancaire(String titulaire, double soldeInitial) {
        this.titulaire = titulaire;
        this.solde = soldeInitial;
    }
}
`,
        sol: IMP + R`class CompteBancaire {
    private final String titulaire;
    private double solde;

    public CompteBancaire(String titulaire, double soldeInitial) {
        this.titulaire = titulaire;
        this.solde = soldeInitial;
    }

    public double getSolde() { return solde; }

    public void deposer(double m) {
        if (m <= 0) throw new IllegalArgumentException("montant invalide");
        solde += m;
    }

    public void retirer(double m) {
        if (m <= 0) throw new IllegalArgumentException("montant invalide");
        if (m > solde) throw new IllegalStateException("solde insuffisant");
        solde -= m;
    }

    public void virer(CompteBancaire dest, double m) {
        retirer(m);
        dest.deposer(m);
    }
}
`,
        checks: [{ p: 'CompteBancaire c = new CompteBancaire("Ana", 100);\nc.deposer(50);', e: 'c.getSolde()', x: 150 },
          { p: 'CompteBancaire c = new CompteBancaire("Ana", 20);', e: 'J.raises(() -> c.retirer(50))', x: 'IllegalStateException' },
          { e: 'J.raises(() -> new CompteBancaire("B", 0).deposer(-1))', x: 'IllegalArgumentException' },
          { p: 'CompteBancaire a = new CompteBancaire("A", 100);\nCompteBancaire b = new CompteBancaire("B", 0);\na.virer(b, 30);', e: 'new double[]{a.getSolde(), b.getSolde()}', x: [70, 30] }] },

      { title: 'Interface et polymorphisme : Formes', lvl: 1, kind: 'checks',
        desc: 'Implémentez l\'interface `Forme` dans `Cercle(rayon)` et `Carre(cote)` (`nom()` renvoie `"Cercle"` ou `"Carre"`), puis `Formes.aireTotale(List<Forme>)`.',
        starter: IMP + R`interface Forme {
    double aire();
    String nom();
}

// class Cercle implements Forme { ... }
// class Carre implements Forme { ... }

class Formes {
    static double aireTotale(List<Forme> formes) {
        return 0;
    }
}
`,
        sol: IMP + R`interface Forme {
    double aire();
    String nom();
}

class Cercle implements Forme {
    private final double rayon;
    Cercle(double rayon) { this.rayon = rayon; }
    public double aire() { return Math.PI * rayon * rayon; }
    public String nom() { return "Cercle"; }
}

class Carre implements Forme {
    private final double cote;
    Carre(double cote) { this.cote = cote; }
    public double aire() { return cote * cote; }
    public String nom() { return "Carre"; }
}

class Formes {
    static double aireTotale(List<Forme> formes) {
        double t = 0;
        for (Forme f : formes) t += f.aire();
        return t;
    }
}
`,
        checks: [{ e: 'Math.round(new Cercle(1).aire() * 100) / 100.0', x: 3.14 }, { e: 'new Carre(3).aire()', x: 9 }, { e: 'new Cercle(2).nom()', x: 'Cercle' },
          { e: 'Formes.aireTotale(Arrays.<Forme>asList(new Carre(2), new Carre(3)))', x: 13 }, { e: 'Formes.aireTotale(new ArrayList<Forme>())', x: 0 }] },

      { title: 'Classe abstraite : employés', lvl: 2, kind: 'checks',
        desc: 'Classe abstraite `Employe(nom, salaireBase)` avec `abstract double salaire()` et `fiche()` → `"<nom> : <salaire>"`. `Developpeur` : salaire = base. `Manager(nom, base, tailleEquipe)` : salaire = base + 100 × taille de l\'équipe.',
        starter: IMP + R`abstract class Employe {
    protected final String nom;
    protected final double salaireBase;

    Employe(String nom, double salaireBase) {
        this.nom = nom;
        this.salaireBase = salaireBase;
    }

    abstract double salaire();

    String fiche() {
        return "";
    }
}
`,
        sol: IMP + R`abstract class Employe {
    protected final String nom;
    protected final double salaireBase;

    Employe(String nom, double salaireBase) {
        this.nom = nom;
        this.salaireBase = salaireBase;
    }

    abstract double salaire();

    String fiche() {
        return nom + " : " + salaire();
    }
}

class Developpeur extends Employe {
    Developpeur(String nom, double base) { super(nom, base); }
    double salaire() { return salaireBase; }
}

class Manager extends Employe {
    private final int equipe;
    Manager(String nom, double base, int equipe) { super(nom, base); this.equipe = equipe; }
    double salaire() { return salaireBase + 100 * equipe; }
}
`,
        checks: [{ e: 'new Developpeur("Ana", 3000).salaire()', x: 3000 }, { e: 'new Manager("Bob", 4000, 5).salaire()', x: 4500 }, { e: 'new Manager("Bob", 4000, 5).fiche()', x: 'Bob : 4500.0' },
          { p: 'List<Employe> l = Arrays.asList(new Developpeur("A", 1000), new Manager("B", 2000, 2));\ndouble t = 0;\nfor (Employe e : l) t += e.salaire();', e: 't', x: 3200 }] },

      { title: 'equals, hashCode, toString', lvl: 2, kind: 'checks',
        desc: 'Classe immuable `Point(x, y)` (entiers). Redéfinissez `equals` (égalité par valeur), `hashCode` (cohérent avec equals) et `toString` → `"(x, y)"`.',
        starter: IMP + R`class Point {
    private final int x;
    private final int y;

    Point(int x, int y) {
        this.x = x;
        this.y = y;
    }
}
`,
        sol: IMP + R`class Point {
    private final int x;
    private final int y;

    Point(int x, int y) {
        this.x = x;
        this.y = y;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Point)) return false;
        Point p = (Point) o;
        return x == p.x && y == p.y;
    }

    @Override
    public int hashCode() { return Objects.hash(x, y); }

    @Override
    public String toString() { return "(" + x + ", " + y + ")"; }
}
`,
        checks: [{ e: 'new Point(1, 2).equals(new Point(1, 2))', x: true }, { p: 'Set<Point> s = new HashSet<>();\ns.add(new Point(1, 1));\ns.add(new Point(1, 1));\ns.add(new Point(2, 3));', e: 's.size()', x: 2 },
          { e: 'new Point(3, 4).toString()', x: '(3, 4)' }, { e: 'new Point(1, 2).equals(null)', x: false }, { e: 'new Point(1, 2).equals("(1, 2)")', x: false }] },

      { title: 'Comparable : classement d\'étudiants', lvl: 2, kind: 'checks',
        desc: '`Etudiant(nom, note)` implémente `Comparable<Etudiant>` : tri par note **décroissante**, puis par nom croissant. `toString()` renvoie le nom.',
        starter: IMP + R`class Etudiant implements Comparable<Etudiant> {
    final String nom;
    final double note;

    Etudiant(String nom, double note) {
        this.nom = nom;
        this.note = note;
    }

    @Override
    public int compareTo(Etudiant autre) {
        return 0;
    }
}
`,
        sol: IMP + R`class Etudiant implements Comparable<Etudiant> {
    final String nom;
    final double note;

    Etudiant(String nom, double note) {
        this.nom = nom;
        this.note = note;
    }

    @Override
    public int compareTo(Etudiant autre) {
        int c = Double.compare(autre.note, note);
        return c != 0 ? c : nom.compareTo(autre.nom);
    }

    @Override
    public String toString() { return nom; }
}
`,
        checks: [{ p: 'List<Etudiant> l = new ArrayList<>(Arrays.asList(new Etudiant("Zoé", 15), new Etudiant("Ana", 18), new Etudiant("Bob", 15)));\nCollections.sort(l);', e: 'l.toString()', x: '[Ana, Bob, Zoé]' },
          { e: 'new Etudiant("A", 10).compareTo(new Etudiant("B", 12)) > 0', x: true }, { e: 'new Etudiant("A", 10).compareTo(new Etudiant("A", 10))', x: 0 }] },

      { title: 'Comparator et lambdas', lvl: 1, kind: 'checks',
        desc: '`Tri.parLongueurPuisAlpha(mots)` renvoie une **nouvelle** liste triée par longueur puis ordre alphabétique, sans modifier la liste reçue. Utilisez `Comparator.comparing(...).thenComparing(...)`.',
        starter: IMP + R`class Tri {
    static List<String> parLongueurPuisAlpha(List<String> mots) {
        return null;
    }
}
`,
        sol: IMP + R`class Tri {
    static List<String> parLongueurPuisAlpha(List<String> mots) {
        List<String> copie = new ArrayList<>(mots);
        copie.sort(Comparator.comparing(String::length).thenComparing(Comparator.naturalOrder()));
        return copie;
    }
}
`,
        checks: [{ e: 'Tri.parLongueurPuisAlpha(Arrays.asList("poire", "kiwi", "fig", "ananas", "abc"))', x: ['abc', 'fig', 'kiwi', 'poire', 'ananas'] },
          { p: 'List<String> src = new ArrayList<>(Arrays.asList("bb", "a"));\nTri.parLongueurPuisAlpha(src);', e: 'src', x: ['bb', 'a'], label: 'liste d\'origine inchangée' }, { e: 'Tri.parLongueurPuisAlpha(new ArrayList<String>())', x: [] }] },

      { title: 'Manipuler des ArrayList', lvl: 1, kind: 'checks',
        desc: 'Dans `Listes`, sans streams : `filtrerPairs(l)` (nouvelle liste des pairs), `somme(l)` et `sansDoublons(l)` (ordre conservé).',
        starter: IMP + R`class Listes {
    static List<Integer> filtrerPairs(List<Integer> l) {
        return null;
    }

    static int somme(List<Integer> l) {
        return 0;
    }

    static List<Integer> sansDoublons(List<Integer> l) {
        return null;
    }
}
`,
        sol: IMP + R`class Listes {
    static List<Integer> filtrerPairs(List<Integer> l) {
        List<Integer> r = new ArrayList<>();
        for (int x : l) if (x % 2 == 0) r.add(x);
        return r;
    }

    static int somme(List<Integer> l) {
        int s = 0;
        for (int x : l) s += x;
        return s;
    }

    static List<Integer> sansDoublons(List<Integer> l) {
        return new ArrayList<>(new LinkedHashSet<>(l));
    }
}
`,
        checks: [{ e: 'Listes.filtrerPairs(Arrays.asList(1, 2, 3, 4, 6))', x: [2, 4, 6] }, { e: 'Listes.somme(Arrays.asList(5, 10, -3))', x: 12 }, { e: 'Listes.sansDoublons(Arrays.asList(3, 1, 3, 2, 1))', x: [3, 1, 2] }, { e: 'Listes.somme(new ArrayList<Integer>())', x: 0 }] },

      { title: 'HashMap : compter les mots', lvl: 1, kind: 'checks',
        desc: '`Mots.compter(texte)` renvoie une `Map<String, Integer>` mot (en minuscules) → occurrences. Les mots sont séparés par tout caractère non alphanumérique (`split("\\\\W+")`). Ignorez les chaînes vides.',
        starter: IMP + R`class Mots {
    static Map<String, Integer> compter(String texte) {
        return null;
    }
}
`,
        sol: IMP + R`class Mots {
    static Map<String, Integer> compter(String texte) {
        Map<String, Integer> m = new TreeMap<>();
        for (String mot : texte.toLowerCase().split("\\W+")) {
            if (!mot.isEmpty()) m.merge(mot, 1, Integer::sum);
        }
        return m;
    }
}
`,
        checks: [{ e: 'Mots.compter("Le chat et le chien")', x: { le: 2, chat: 1, et: 1, chien: 1 } }, { e: 'Mots.compter("")', x: {} }, { e: 'Mots.compter("Oui, oui... OUI !")', x: { oui: 3 } }] },

      { title: 'Streams : filter, map, sum', lvl: 1, kind: 'checks',
        desc: '`Flux.sommeCarresPairs(l)` : somme des carrés des nombres pairs, en **un seul pipeline** de stream.',
        starter: IMP + R`import java.util.stream.*;

class Flux {
    static int sommeCarresPairs(List<Integer> l) {
        return 0;
    }
}
`,
        sol: IMP + R`import java.util.stream.*;

class Flux {
    static int sommeCarresPairs(List<Integer> l) {
        return l.stream().filter(n -> n % 2 == 0).mapToInt(n -> n * n).sum();
    }
}
`,
        checks: [{ e: 'Flux.sommeCarresPairs(Arrays.asList(1, 2, 3, 4))', x: 20 }, { e: 'Flux.sommeCarresPairs(new ArrayList<Integer>())', x: 0 }, { e: 'Flux.sommeCarresPairs(Arrays.asList(-2, 5))', x: 4 }] },

      { title: 'Streams : transformer des noms', lvl: 1, kind: 'checks',
        desc: '`Flux.nomsLongs(noms)` : garde les noms de plus de 3 lettres, les met en MAJUSCULES, les trie, et renvoie une `List<String>`.',
        starter: IMP + R`import java.util.stream.*;

class Flux {
    static List<String> nomsLongs(List<String> noms) {
        return null;
    }
}
`,
        sol: IMP + R`import java.util.stream.*;

class Flux {
    static List<String> nomsLongs(List<String> noms) {
        return noms.stream()
            .filter(n -> n.length() > 3)
            .map(String::toUpperCase)
            .sorted()
            .collect(Collectors.toList());
    }
}
`,
        checks: [{ e: 'Flux.nomsLongs(Arrays.asList("Zoe", "Paul", "anna", "Bob", "Lucie"))', x: ['ANNA', 'LUCIE', 'PAUL'] }, { e: 'Flux.nomsLongs(new ArrayList<String>())', x: [] }] },

      { title: 'Streams : groupingBy', lvl: 2, kind: 'checks',
        desc: '`Flux.parLongueur(mots)` renvoie une `Map<Integer, List<String>>` longueur → mots, avec les clés triées (`TreeMap`) et les mots dans l\'ordre d\'origine.',
        hint: '`Collectors.groupingBy(String::length, TreeMap::new, Collectors.toList())`',
        starter: IMP + R`import java.util.stream.*;

class Flux {
    static Map<Integer, List<String>> parLongueur(List<String> mots) {
        return null;
    }
}
`,
        sol: IMP + R`import java.util.stream.*;

class Flux {
    static Map<Integer, List<String>> parLongueur(List<String> mots) {
        return mots.stream().collect(Collectors.groupingBy(String::length, TreeMap::new, Collectors.toList()));
    }
}
`,
        checks: [{ e: 'Flux.parLongueur(Arrays.asList("bob", "alice", "eve"))', x: { 3: ['bob', 'eve'], 5: ['alice'] } }, { e: 'Flux.parLongueur(new ArrayList<String>())', x: {} }] },

      { title: 'Optional', lvl: 1, kind: 'checks',
        desc: '`Annuaire` stocke nom → téléphone. `chercher(nom)` renvoie un `Optional<String>` (vide si inconnu) au lieu de `null`.',
        starter: IMP + R`class Annuaire {
    private final Map<String, String> numeros = new HashMap<>();

    void ajouter(String nom, String tel) {
        numeros.put(nom, tel);
    }

    Optional<String> chercher(String nom) {
        return null;
    }
}
`,
        sol: IMP + R`class Annuaire {
    private final Map<String, String> numeros = new HashMap<>();

    void ajouter(String nom, String tel) {
        numeros.put(nom, tel);
    }

    Optional<String> chercher(String nom) {
        return Optional.ofNullable(numeros.get(nom));
    }
}
`,
        checks: [{ p: 'Annuaire a = new Annuaire();\na.ajouter("Ana", "0601");', e: 'a.chercher("Ana").orElse("inconnu")', x: '0601' }, { e: 'new Annuaire().chercher("Bob").isPresent()', x: false },
          { p: 'Annuaire a = new Annuaire();', e: 'a.chercher("X").map(String::length).orElse(-1)', x: -1 }] },

      { title: 'Classe générique Paire<A, B>', lvl: 2, kind: 'checks',
        desc: 'Créez `Paire<A, B>` avec `getPremier()`, `getSecond()`, `inverser()` (renvoie une `Paire<B, A>`) et `toString()` → `"(a, b)"`.',
        starter: IMP + R`class Paire<A, B> {
}
`,
        sol: IMP + R`class Paire<A, B> {
    private final A premier;
    private final B second;

    Paire(A premier, B second) {
        this.premier = premier;
        this.second = second;
    }

    A getPremier() { return premier; }
    B getSecond() { return second; }
    Paire<B, A> inverser() { return new Paire<>(second, premier); }

    @Override
    public String toString() { return "(" + premier + ", " + second + ")"; }
}
`,
        checks: [{ e: 'new Paire<>("x", 1).inverser().toString()', x: '(1, x)' }, { e: 'new Paire<>(1, 2).getSecond()', x: 2 }, { e: 'new Paire<String, Integer>("a", 5).getPremier().length()', x: 1 }] },

      { title: 'Méthode générique bornée', lvl: 2, kind: 'checks',
        desc: '`Generiques.max(liste)` renvoie le plus grand élément d\'une liste d\'éléments `Comparable` ; liste vide → `NoSuchElementException`. Signature : `static <T extends Comparable<T>> T max(List<T> l)`.',
        starter: IMP + R`class Generiques {
}
`,
        sol: IMP + R`class Generiques {
    static <T extends Comparable<T>> T max(List<T> l) {
        if (l.isEmpty()) throw new NoSuchElementException("liste vide");
        T m = l.get(0);
        for (T x : l) if (x.compareTo(m) > 0) m = x;
        return m;
    }
}
`,
        checks: [{ e: 'Generiques.max(Arrays.asList(3, 9, 2))', x: 9 }, { e: 'Generiques.max(Arrays.asList("pomme", "abricot"))', x: 'pomme' }, { e: 'J.raises(() -> Generiques.max(new ArrayList<Integer>()))', x: 'NoSuchElementException' }] },

      { title: 'Enum avec méthodes', lvl: 1, kind: 'checks',
        desc: 'Créez `enum Jour { LUNDI, …, DIMANCHE }` avec `estWeekEnd()` et `suivant()` (après DIMANCHE vient LUNDI).',
        hint: '`values()` renvoie le tableau des constantes et `ordinal()` la position.',
        starter: IMP + R`enum Jour {
    LUNDI, MARDI, MERCREDI, JEUDI, VENDREDI, SAMEDI, DIMANCHE;
}
`,
        sol: IMP + R`enum Jour {
    LUNDI, MARDI, MERCREDI, JEUDI, VENDREDI, SAMEDI, DIMANCHE;

    boolean estWeekEnd() {
        return this == SAMEDI || this == DIMANCHE;
    }

    Jour suivant() {
        return values()[(ordinal() + 1) % values().length];
    }
}
`,
        checks: [{ e: 'Jour.SAMEDI.estWeekEnd()', x: true }, { e: 'Jour.LUNDI.estWeekEnd()', x: false }, { e: 'Jour.DIMANCHE.suivant()', x: 'LUNDI' }, { e: 'Jour.MARDI.suivant()', x: 'MERCREDI' }] },

      { title: 'Interface fonctionnelle et lambdas', lvl: 2, kind: 'checks',
        desc: '`Calculatrice.calculer(op, a, b)` pour `"+"`, `"-"`, `"*"`, `"/"` en s\'appuyant sur une `Map<String, Operation>` remplie de lambdas. Opérateur inconnu → `IllegalArgumentException`.',
        starter: IMP + R`@FunctionalInterface
interface Operation {
    int appliquer(int a, int b);
}

class Calculatrice {
    private static final Map<String, Operation> OPS = new HashMap<>();

    static int calculer(String op, int a, int b) {
        return 0;
    }
}
`,
        sol: IMP + R`@FunctionalInterface
interface Operation {
    int appliquer(int a, int b);
}

class Calculatrice {
    private static final Map<String, Operation> OPS = new HashMap<>();

    static {
        OPS.put("+", (a, b) -> a + b);
        OPS.put("-", (a, b) -> a - b);
        OPS.put("*", (a, b) -> a * b);
        OPS.put("/", (a, b) -> a / b);
    }

    static int calculer(String op, int a, int b) {
        Operation o = OPS.get(op);
        if (o == null) throw new IllegalArgumentException("opérateur inconnu : " + op);
        return o.appliquer(a, b);
    }
}
`,
        checks: [{ e: 'Calculatrice.calculer("+", 2, 3)', x: 5 }, { e: 'Calculatrice.calculer("*", 4, 5)', x: 20 }, { e: 'Calculatrice.calculer("-", 1, 5)', x: -4 }, { e: 'J.raises(() -> Calculatrice.calculer("%", 1, 2))', x: 'IllegalArgumentException' }] },

      { title: 'StringBuilder', lvl: 1, kind: 'checks',
        desc: 'Avec `StringBuilder` : `Texte.repeter(s, n, sep)` → `"ab-ab-ab"` pour `("ab", 3, "-")` (n = 0 → `""`), et `Texte.inverserMots(phrase)` → les mots dans l\'ordre inverse.',
        starter: IMP + R`class Texte {
    static String repeter(String s, int n, String sep) {
        return "";
    }

    static String inverserMots(String phrase) {
        return "";
    }
}
`,
        sol: IMP + R`class Texte {
    static String repeter(String s, int n, String sep) {
        StringBuilder sb = new StringBuilder();
        for (int i = 0; i < n; i++) {
            if (i > 0) sb.append(sep);
            sb.append(s);
        }
        return sb.toString();
    }

    static String inverserMots(String phrase) {
        String[] mots = phrase.trim().split("\\s+");
        StringBuilder sb = new StringBuilder();
        for (int i = mots.length - 1; i >= 0; i--) {
            sb.append(mots[i]);
            if (i > 0) sb.append(' ');
        }
        return sb.toString();
    }
}
`,
        checks: [{ e: 'Texte.repeter("ab", 3, "-")', x: 'ab-ab-ab' }, { e: 'Texte.repeter("x", 0, ",")', x: '' }, { e: 'Texte.inverserMots("le chat dort")', x: 'dort chat le' }, { e: 'Texte.inverserMots("seul")', x: 'seul' }] },

      { title: 'Exception vérifiée personnalisée', lvl: 2, kind: 'checks',
        desc: 'Créez l\'exception **vérifiée** `AgeInvalideException` et `Personne.creer(nom, age)` qui la lève si l\'âge est hors de [0, 150]. `getAge()` et `getNom()` sont des getters.',
        starter: IMP + R`class Personne {
    private final String nom;
    private final int age;

    private Personne(String nom, int age) {
        this.nom = nom;
        this.age = age;
    }
}
`,
        sol: IMP + R`class AgeInvalideException extends Exception {
    AgeInvalideException(String message) { super(message); }
}

class Personne {
    private final String nom;
    private final int age;

    private Personne(String nom, int age) {
        this.nom = nom;
        this.age = age;
    }

    static Personne creer(String nom, int age) throws AgeInvalideException {
        if (age < 0 || age > 150) throw new AgeInvalideException("âge invalide : " + age);
        return new Personne(nom, age);
    }

    String getNom() { return nom; }
    int getAge() { return age; }
}
`,
        checks: [{ e: 'J.raises(() -> Personne.creer("A", -1))', x: 'AgeInvalideException' }, { e: 'Personne.creer("Ana", 30).getAge()', x: 30 },
          { e: 'Exception.class.isAssignableFrom(AgeInvalideException.class) && !RuntimeException.class.isAssignableFrom(AgeInvalideException.class)', x: true, label: 'exception vérifiée (pas une RuntimeException)' }] },

      { title: 'Membres statiques', lvl: 1, kind: 'checks',
        desc: 'Chaque `Ticket` créé reçoit un numéro unique croissant (`getNumero()`). `Ticket.nombreEmis()` renvoie le nombre total de tickets créés. Utilisez un compteur `static`.',
        starter: IMP + R`class Ticket {
    private final int numero;

    Ticket() {
        numero = 0;
    }
}
`,
        sol: IMP + R`class Ticket {
    private static int compteur = 0;
    private final int numero;

    Ticket() {
        numero = ++compteur;
    }

    int getNumero() { return numero; }
    static int nombreEmis() { return compteur; }
}
`,
        checks: [{ p: 'int avant = Ticket.nombreEmis();\nnew Ticket();\nnew Ticket();', e: 'Ticket.nombreEmis() - avant', x: 2 }, { p: 'Ticket a = new Ticket();\nTicket b = new Ticket();', e: 'b.getNumero() - a.getNumero()', x: 1 }] },

      { title: 'Pile générique', lvl: 2, kind: 'checks',
        desc: 'Implémentez `Pile<T>` (avec une `ArrayList` interne) : `empiler`, `depiler` et `sommet` (lèvent `EmptyStackException` si vide), `estVide`, `taille`.',
        starter: IMP + R`class Pile<T> {
    private final List<T> elements = new ArrayList<>();
}
`,
        sol: IMP + R`class Pile<T> {
    private final List<T> elements = new ArrayList<>();

    void empiler(T x) { elements.add(x); }

    T depiler() {
        if (elements.isEmpty()) throw new EmptyStackException();
        return elements.remove(elements.size() - 1);
    }

    T sommet() {
        if (elements.isEmpty()) throw new EmptyStackException();
        return elements.get(elements.size() - 1);
    }

    boolean estVide() { return elements.isEmpty(); }
    int taille() { return elements.size(); }
}
`,
        checks: [{ p: 'Pile<String> p = new Pile<>();\np.empiler("a");\np.empiler("b");', e: 'p.depiler() + p.taille()', x: 'b1' }, { e: 'new Pile<Integer>().estVide()', x: true },
          { e: 'J.raises(() -> new Pile<Integer>().depiler())', x: 'EmptyStackException' }, { p: 'Pile<Integer> p = new Pile<>();\np.empiler(7);', e: 'p.sommet()', x: 7 }] },

      { title: 'Liste chaînée from scratch', lvl: 3, kind: 'checks',
        desc: 'Implémentez une liste chaînée d\'entiers **sans** utiliser les collections Java : `ajouter(x)` (en fin), `get(i)`, `taille()`, `supprimer(i)` (renvoie la valeur), `toString()` → `"[1, 2, 3]"`. Indice invalide → `IndexOutOfBoundsException`.',
        hint: ['Une classe interne `Noeud { int valeur; Noeud suivant; }`.', 'Pour supprimer l\'élément i, reliez le nœud i-1 au nœud i+1 (cas particulier : i = 0).'],
        starter: R`class ListeChainee {
    private static class Noeud {
        int valeur;
        Noeud suivant;
        Noeud(int v) { valeur = v; }
    }

    private Noeud tete;
    private int taille;
}
`,
        sol: R`class ListeChainee {
    private static class Noeud {
        int valeur;
        Noeud suivant;
        Noeud(int v) { valeur = v; }
    }

    private Noeud tete;
    private int taille;

    void ajouter(int x) {
        Noeud n = new Noeud(x);
        if (tete == null) tete = n;
        else {
            Noeud c = tete;
            while (c.suivant != null) c = c.suivant;
            c.suivant = n;
        }
        taille++;
    }

    private Noeud noeud(int i) {
        if (i < 0 || i >= taille) throw new IndexOutOfBoundsException("indice " + i);
        Noeud c = tete;
        for (int k = 0; k < i; k++) c = c.suivant;
        return c;
    }

    int get(int i) { return noeud(i).valeur; }
    int taille() { return taille; }

    int supprimer(int i) {
        Noeud cible = noeud(i);
        if (i == 0) tete = tete.suivant;
        else noeud(i - 1).suivant = cible.suivant;
        taille--;
        return cible.valeur;
    }

    @Override
    public String toString() {
        StringBuilder sb = new StringBuilder("[");
        for (Noeud c = tete; c != null; c = c.suivant) {
            sb.append(c.valeur);
            if (c.suivant != null) sb.append(", ");
        }
        return sb.append("]").toString();
    }
}
`,
        checks: [{ p: 'ListeChainee l = new ListeChainee();\nl.ajouter(1); l.ajouter(2); l.ajouter(3);', e: 'l.toString()', x: '[1, 2, 3]' },
          { p: 'ListeChainee l = new ListeChainee();\nl.ajouter(5); l.ajouter(6);', e: 'l.get(1) + l.taille()', x: 8 },
          { p: 'ListeChainee l = new ListeChainee();\nl.ajouter(1); l.ajouter(2); l.ajouter(3);\nint v = l.supprimer(1);', e: 'v + " " + l', x: '2 [1, 3]' },
          { p: 'ListeChainee l = new ListeChainee();\nl.ajouter(1); l.ajouter(2);\nl.supprimer(0);', e: 'l.toString()', x: '[2]' },
          { e: 'J.raises(() -> new ListeChainee().get(0))', x: 'IndexOutOfBoundsException' }] },

      { title: 'Objet immuable : Argent', lvl: 2, kind: 'checks',
        desc: 'Classe **immuable** `Argent` (montant en centimes, `long`). `ajouter(autre)` et `multiplier(n)` renvoient un **nouvel** objet. `toString()` → `"12.50 €"`. Pourquoi des centimes ? Les `double` font des erreurs d\'arrondi avec l\'argent.',
        hint: '`String.format("%d.%02d €", c / 100, c % 100)`',
        starter: IMP + R`final class Argent {
    private final long centimes;

    Argent(long centimes) {
        this.centimes = centimes;
    }
}
`,
        sol: IMP + R`final class Argent {
    private final long centimes;

    Argent(long centimes) {
        this.centimes = centimes;
    }

    long getCentimes() { return centimes; }
    Argent ajouter(Argent autre) { return new Argent(centimes + autre.centimes); }
    Argent multiplier(int n) { return new Argent(centimes * n); }

    @Override
    public String toString() { return String.format("%d.%02d €", centimes / 100, centimes % 100); }
}
`,
        checks: [{ e: 'new Argent(1250).toString()', x: '12.50 €' }, { e: 'new Argent(199).multiplier(3).toString()', x: '5.97 €' },
          { p: 'Argent a = new Argent(100);\na.ajouter(new Argent(50));', e: 'a.getCentimes()', x: 100, label: 'a n\'est pas modifié' }, { e: 'new Argent(5).ajouter(new Argent(5)).toString()', x: '0.10 €' }] },

      { title: 'Design pattern : Builder', lvl: 2, kind: 'checks',
        desc: '`Pizza.builder().taille("L").ajouter("fromage").ajouter("olives").build()` construit une pizza. `build()` sans taille → `IllegalStateException`. `toString()` → `"Pizza L : fromage, olives"`.',
        starter: IMP + R`class Pizza {
    private final String taille;
    private final List<String> garnitures;

    private Pizza(String taille, List<String> garnitures) {
        this.taille = taille;
        this.garnitures = garnitures;
    }

    static Builder builder() {
        return new Builder();
    }

    static class Builder {
    }
}
`,
        sol: IMP + R`class Pizza {
    private final String taille;
    private final List<String> garnitures;

    private Pizza(String taille, List<String> garnitures) {
        this.taille = taille;
        this.garnitures = garnitures;
    }

    static Builder builder() {
        return new Builder();
    }

    List<String> getGarnitures() { return Collections.unmodifiableList(garnitures); }

    @Override
    public String toString() { return "Pizza " + taille + " : " + String.join(", ", garnitures); }

    static class Builder {
        private String taille;
        private final List<String> garnitures = new ArrayList<>();

        Builder taille(String t) { taille = t; return this; }
        Builder ajouter(String g) { garnitures.add(g); return this; }

        Pizza build() {
            if (taille == null) throw new IllegalStateException("taille obligatoire");
            return new Pizza(taille, new ArrayList<>(garnitures));
        }
    }
}
`,
        checks: [{ e: 'Pizza.builder().taille("L").ajouter("fromage").ajouter("olives").build().toString()', x: 'Pizza L : fromage, olives' },
          { e: 'J.raises(() -> Pizza.builder().ajouter("x").build())', x: 'IllegalStateException' }, { e: 'Pizza.builder().taille("S").build().getGarnitures().size()', x: 0 }] },

      { title: 'Design pattern : Singleton', lvl: 1, kind: 'checks',
        desc: '`Configuration` ne doit avoir qu\'une seule instance, obtenue par `Configuration.getInstance()`. Elle stocke des paires clé/valeur : `set(cle, valeur)`, `get(cle)` (null si absente). Le constructeur est privé.',
        starter: IMP + R`class Configuration {
    private final Map<String, String> valeurs = new HashMap<>();
}
`,
        sol: IMP + R`class Configuration {
    private static Configuration instance;
    private final Map<String, String> valeurs = new HashMap<>();

    private Configuration() { }

    static synchronized Configuration getInstance() {
        if (instance == null) instance = new Configuration();
        return instance;
    }

    void set(String cle, String valeur) { valeurs.put(cle, valeur); }
    String get(String cle) { return valeurs.get(cle); }
}
`,
        checks: [{ e: 'Configuration.getInstance() == Configuration.getInstance()', x: true }, { p: 'Configuration.getInstance().set("mode", "prod");', e: 'Configuration.getInstance().get("mode")', x: 'prod' },
          { e: 'Configuration.getInstance().get("absent")', x: null }] },

      { title: 'Design pattern : Stratégie', lvl: 2, kind: 'checks',
        desc: 'Interface `Remise { double appliquer(double total); }` avec `SansRemise`, `RemisePourcentage(p)` et `RemiseFixe(m)` (jamais en dessous de 0). `Panier(remise)` : `ajouter(prix)` et `total()` (somme puis remise).',
        starter: IMP + R`interface Remise {
    double appliquer(double total);
}

class Panier {
    private final Remise remise;
    private double somme;

    Panier(Remise remise) {
        this.remise = remise;
    }
}
`,
        sol: IMP + R`interface Remise {
    double appliquer(double total);
}

class SansRemise implements Remise {
    public double appliquer(double total) { return total; }
}

class RemisePourcentage implements Remise {
    private final double pourcentage;
    RemisePourcentage(double p) { pourcentage = p; }
    public double appliquer(double total) { return total * (1 - pourcentage / 100); }
}

class RemiseFixe implements Remise {
    private final double montant;
    RemiseFixe(double m) { montant = m; }
    public double appliquer(double total) { return Math.max(0, total - montant); }
}

class Panier {
    private final Remise remise;
    private double somme;

    Panier(Remise remise) {
        this.remise = remise;
    }

    void ajouter(double prix) { somme += prix; }
    double total() { return remise.appliquer(somme); }
}
`,
        checks: [{ p: 'Panier p = new Panier(new SansRemise());\np.ajouter(10); p.ajouter(5);', e: 'p.total()', x: 15 }, { p: 'Panier p = new Panier(new RemisePourcentage(20));\np.ajouter(50);', e: 'p.total()', x: 40 },
          { p: 'Panier p = new Panier(new RemiseFixe(30));\np.ajouter(20);', e: 'p.total()', x: 0 }, { p: 'Panier p = new Panier(t -> t / 2);\np.ajouter(8);', e: 'p.total()', x: 4, label: 'une lambda est aussi une Remise' }] },

      { title: 'Iterable : intervalle', lvl: 2, kind: 'checks',
        desc: '`Intervalle(debut, fin, pas)` implémente `Iterable<Integer>` (début inclus, fin exclue) pour être utilisable dans une boucle for-each.',
        starter: IMP + R`class Intervalle implements Iterable<Integer> {
    private final int debut, fin, pas;

    Intervalle(int debut, int fin, int pas) {
        this.debut = debut;
        this.fin = fin;
        this.pas = pas;
    }

    @Override
    public Iterator<Integer> iterator() {
        return null;
    }
}
`,
        sol: IMP + R`class Intervalle implements Iterable<Integer> {
    private final int debut, fin, pas;

    Intervalle(int debut, int fin, int pas) {
        this.debut = debut;
        this.fin = fin;
        this.pas = pas;
    }

    @Override
    public Iterator<Integer> iterator() {
        return new Iterator<Integer>() {
            private int courant = debut;
            public boolean hasNext() { return courant < fin; }
            public Integer next() {
                if (!hasNext()) throw new NoSuchElementException();
                int v = courant;
                courant += pas;
                return v;
            }
        };
    }
}
`,
        checks: [{ p: 'List<Integer> l = new ArrayList<>();\nfor (int x : new Intervalle(0, 10, 3)) l.add(x);', e: 'l', x: [0, 3, 6, 9] }, { p: 'List<Integer> l = new ArrayList<>();\nfor (int x : new Intervalle(5, 5, 1)) l.add(x);', e: 'l', x: [] },
          { p: 'int s = 0;\nfor (int x : new Intervalle(1, 5, 1)) s += x;', e: 's', x: 10 }] },

      { title: 'try-with-resources', lvl: 2, kind: 'checks',
        desc: '`Ressource(nom)` implémente `AutoCloseable` : son constructeur ajoute `"ouverture <nom>"` au journal (statique), `close()` ajoute `"fermeture <nom>"`. Écrivez `Utilisation.utiliser()` qui ouvre A puis B dans **un seul** try-with-resources. Observez l\'ordre de fermeture.',
        starter: IMP + R`class Ressource implements AutoCloseable {
    static final List<String> journal = new ArrayList<>();
    private final String nom;

    Ressource(String nom) {
        this.nom = nom;
    }

    @Override
    public void close() {
    }
}

class Utilisation {
    static void utiliser() {
    }
}
`,
        sol: IMP + R`class Ressource implements AutoCloseable {
    static final List<String> journal = new ArrayList<>();
    private final String nom;

    Ressource(String nom) {
        this.nom = nom;
        journal.add("ouverture " + nom);
    }

    @Override
    public void close() {
        journal.add("fermeture " + nom);
    }
}

class Utilisation {
    static void utiliser() {
        try (Ressource a = new Ressource("A"); Ressource b = new Ressource("B")) {
            // travail avec a et b
        }
    }
}
`,
        checks: [{ p: 'Ressource.journal.clear();\nUtilisation.utiliser();', e: 'Ressource.journal', x: ['ouverture A', 'ouverture B', 'fermeture B', 'fermeture A'] }] },
    ],
  });
})();
