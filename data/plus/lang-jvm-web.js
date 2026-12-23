/* Java, JavaScript, TypeScript et Python : usages modernes et pièges d'exécution. */
(function () {
  const R = String.raw;
  const { q, out, ck } = RD.dsl;
  const io = (lang) => (id, lvl, title, desc, tests, sol, explain) => ({ id, kind: 'io', lang, lvl, title, desc, t: tests, sol: sol.replace(/^\n/, ''), explain });
  const o = (lang) => (id, lvl, title, code, ans, explain) => out(id, lvl, title, lang, code, ans, explain);

  // ===================================================================== Java
  const j = io('java'), jo = o('java');
  RD.extend('java-lang', [
    j('records-stream', 2, 'Des records et un classement', 'Chaque ligne vaut `client;ville;montant`. Créez un `record` et affichez `ville : total` du plus grand total au plus petit ; à égalité, par ordre alphabétique.',
      [['Awa;Dakar;30\nLeo;Paris;50\nNoe;Dakar;40\n', 'Dakar : 70\nParis : 50'], ['a;Lyon;5\nb;Brest;5\n', 'Brest : 5\nLyon : 5']], R`
import java.io.*;
import java.util.*;
import java.util.stream.*;

public class Main {
    record Vente(String client, String ville, int montant) {
        static Vente lire(String l) {
            String[] m = l.split(";");
            return new Vente(m[0], m[1], Integer.parseInt(m[2].trim()));
        }
    }

    public static void main(String[] args) {
        Map<String, Integer> totaux = new BufferedReader(new InputStreamReader(System.in)).lines()
            .map(Vente::lire)
            .collect(Collectors.groupingBy(Vente::ville, Collectors.summingInt(Vente::montant)));
        totaux.entrySet().stream()
            .sorted(Map.Entry.<String, Integer>comparingByValue().reversed().thenComparing(Map.Entry.comparingByKey()))
            .forEach(e -> System.out.println(e.getKey() + " : " + e.getValue()));
    }
}`, 'Un `record` écrit pour vous constructeur, accès, `equals`, `hashCode` et `toString`. `groupingBy` avec un second collecteur équivaut à `GROUP BY … SUM(…)`.'),
    j('sealed-switch', 3, 'Interface scellée et switch par motifs', 'Chaque ligne vaut `cercle R`, `rectangle L H` ou `carre C`. Avec une `sealed interface` et un `switch` par motifs (Java 21), affichez l\'aire ; pour un cercle, affichez `pi * R²` sous la forme `9 pi`.',
      [['cercle 3\nrectangle 2 5\ncarre 4\n', '9 pi\n10\n16'], ['carre 1\n', '1']], R`
import java.util.*;

public class Main {
    sealed interface Forme permits Cercle, Rectangle, Carre {}
    record Cercle(int r) implements Forme {}
    record Rectangle(int l, int h) implements Forme {}
    record Carre(int c) implements Forme {}

    static String aire(Forme f) {
        return switch (f) {
            case Cercle(int r) -> r * r + " pi";
            case Rectangle(int l, int h) -> "" + l * h;
            case Carre(int c) -> "" + c * c;
        };
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        while (in.hasNext()) {
            Forme f = switch (in.next()) {
                case "cercle" -> new Cercle(in.nextInt());
                case "rectangle" -> new Rectangle(in.nextInt(), in.nextInt());
                default -> new Carre(in.nextInt());
            };
            System.out.println(aire(f));
        }
    }
}`, 'Pas de `default` : le compilateur connaît toutes les formes et signalera un oubli. `case Rectangle(int l, int h)` vérifie le type et extrait les champs.'),
    j('priorite', 2, 'Une file de priorité', 'Chaque ligne vaut `priorité tâche` (1 = le plus urgent). Affichez les tâches dans l\'ordre de traitement ; à priorité égale, dans l\'ordre d\'arrivée.',
      [['3 ranger\n1 panne\n3 classer\n2 appel\n', 'panne\nappel\nranger\nclasser'], ['5 a\n', 'a']], R`
import java.util.*;

public class Main {
    record Tache(int priorite, int ordre, String nom) {}

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        PriorityQueue<Tache> f = new PriorityQueue<>(
            Comparator.comparingInt(Tache::priorite).thenComparingInt(Tache::ordre));
        for (int i = 0; in.hasNext(); i++) f.add(new Tache(in.nextInt(), i, in.next()));
        while (!f.isEmpty()) System.out.println(f.poll().nom());
    }
}`, 'Une `PriorityQueue` ne garantit rien entre deux éléments égaux : on ajoute l\'ordre d\'arrivée. La parcourir avec `for` ne donne **pas** l\'ordre ; seul `poll` le fait.'),
    j('executor', 3, 'Des calculs en parallèle', 'Lisez des entiers. Calculez leurs carrés avec un `ExecutorService` de 4 fils. Affichez les résultats dans l\'ordre de départ, puis leur somme.',
      [['3 1 2\n', '9 1 4\n14'], ['5\n', '25\n25']], R`
import java.util.*;
import java.util.concurrent.*;

public class Main {
    public static void main(String[] args) throws Exception {
        Scanner in = new Scanner(System.in);
        List<Callable<Integer>> travaux = new ArrayList<>();
        while (in.hasNextInt()) {
            int n = in.nextInt();
            travaux.add(() -> n * n);
        }
        ExecutorService fils = Executors.newFixedThreadPool(4);
        try {
            StringJoiner s = new StringJoiner(" ");
            int total = 0;
            for (Future<Integer> f : fils.invokeAll(travaux)) {
                s.add("" + f.get());
                total += f.get();
            }
            System.out.println(s);
            System.out.println(total);
        } finally {
            fils.shutdown();
        }
    }
}`, 'Sans `shutdown()`, le programme ne se termine jamais : les fils attendent du travail. Depuis Java 21, `Executors.newVirtualThreadPerTaskExecutor()` convient aux attentes réseau.'),
    j('dates', 2, 'Dates et durées', 'Deux dates `aaaa-mm-jj`. Affichez le nombre de jours entre elles, puis la première plus un mois, puis son jour de la semaine en chiffre (1 = lundi).',
      [['2024-01-31 2024-03-01\n', '30\n2024-02-29\n3'], ['2025-12-25 2026-01-01\n', '7\n2026-01-25\n4']], R`
import java.time.*;
import java.time.temporal.ChronoUnit;
import java.util.*;

public class Main {
    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        LocalDate a = LocalDate.parse(in.next()), b = LocalDate.parse(in.next());
        System.out.println(ChronoUnit.DAYS.between(a, b));
        System.out.println(a.plusMonths(1));
        System.out.println(a.getDayOfWeek().getValue());
    }
}`, '`java.time` est immuable : `plusMonths` renvoie une **nouvelle** date. 31 janvier + 1 mois donne le 29 février. Oubliez `Date` et `Calendar`. Pour un instant précis : `Instant` ou `ZonedDateTime`.'),
    j('optional-chaine', 2, 'Enchaîner sans null', 'Chaque ligne vaut `nom=valeur`. La dernière ligne contient un nom. Affichez le double de sa valeur si elle existe et si c\'est un entier, sinon `inconnu`.',
      [['a=4\nb=x\na\n', '8'], ['a=4\nb=x\nb\n', 'inconnu'], ['a=1\nz\n', 'inconnu']], R`
import java.util.*;

public class Main {
    static Optional<Integer> entier(String s) {
        try { return Optional.of(Integer.parseInt(s)); }
        catch (NumberFormatException e) { return Optional.empty(); }
    }

    public static void main(String[] args) {
        Scanner in = new Scanner(System.in);
        Map<String, String> m = new HashMap<>();
        String cle = "";
        while (in.hasNextLine()) {
            cle = in.nextLine().trim();
            String[] p = cle.split("=", 2);
            if (p.length == 2) m.put(p[0], p[1]);
        }
        System.out.println(Optional.ofNullable(m.get(cle))
            .flatMap(Main::entier)
            .map(n -> String.valueOf(2 * n))
            .orElse("inconnu"));
    }
}`, '`map` transforme la valeur, `flatMap` enchaîne une fonction qui renvoie déjà un `Optional`. Un `Optional` sert de **valeur de retour**, pas de champ ni de paramètre.'),
    jo('egalite-texte', 1, 'Comparer deux textes', R`
public class Main {
    public static void main(String[] args) {
        String a = "chat";
        String b = new String("chat");
        String c = "chat";
        System.out.println((a == b) + " " + a.equals(b) + " " + (a == c));
    }
}`, 'false true true', '`==` compare les objets. Les constantes identiques partagent le même objet, ce qui masque l\'erreur dans les essais. Toujours `equals`.'),
    jo('integer-cache', 3, 'Le piège des Integer', R`
public class Main {
    public static void main(String[] args) {
        Integer a = 127, b = 127, c = 128, d = 128;
        System.out.println((a == b) + " " + (c == d) + " " + c.equals(d));
    }
}`, 'true false true', 'Java garde en réserve les `Integer` de -128 à 127. Un test avec de petits nombres passe, puis échoue en production.'),
    jo('init-ordre', 3, 'L\'ordre d\'initialisation', R`
public class Main {
    static class A {
        static { System.out.print("sA "); }
        A() { System.out.print("A "); init(); }
        void init() { System.out.print("iA "); }
    }
    static class B extends A {
        static { System.out.print("sB "); }
        int x = 7;
        B() { System.out.print("B" + x + " "); }
        @Override void init() { System.out.print("x=" + x + " "); }
    }
    public static void main(String[] args) { new B(); }
}`, 'sA sB A x=0 B7', 'Le constructeur parent s\'exécute avant que `x` ne reçoive 7. N\'appelez jamais une méthode redéfinissable dans un constructeur.'),
    jo('liste-asList', 2, 'Trois listes, trois comportements', R`
import java.util.*;

public class Main {
    static String essai(List<Integer> l) {
        String r = "";
        try { l.set(0, 9); r += "set "; } catch (UnsupportedOperationException e) { r += "- "; }
        try { l.add(4); r += "add"; } catch (UnsupportedOperationException e) { r += "-"; }
        return r;
    }
    public static void main(String[] args) {
        System.out.println(essai(new ArrayList<>(List.of(1, 2))));
        System.out.println(essai(Arrays.asList(1, 2)));
        System.out.println(essai(List.of(1, 2)));
    }
}`, 'set add\nset -\n- -', '`Arrays.asList` a une taille fixe ; `List.of` est immuable. Pour modifier : `new ArrayList<>(…)`.'),
    jo('finally-return', 2, 'finally et ressources', R`
public class Main {
    record R(String n) implements AutoCloseable {
        public void close() { System.out.print("fin" + n + " "); }
    }
    static int f() {
        try (R a = new R("A"); R b = new R("B")) {
            System.out.print("corps ");
            return 1;
        } finally {
            System.out.print("finally ");
        }
    }
    public static void main(String[] args) { System.out.println(f()); }
}`, 'corps finB finA finally 1', 'Les ressources se ferment dans l\'ordre inverse de leur ouverture, **avant** le `finally`.'),
    jo('retrait-liste', 2, 'remove(int) ou remove(Object)', R`
import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> l = new ArrayList<>(List.of(5, 1, 7));
        l.remove(1);
        System.out.print(l + " ");
        l.remove(Integer.valueOf(5));
        System.out.println(l);
    }
}`, '[5, 7] [7]', 'Avec un `int`, `remove` retire **la position**. Avec un `Integer`, il retire la valeur.'),
    q('volatile-atomic', 3, 'Un compteur partagé', 'Deux fils exécutent chacun un million de `compteur++` sur le même champ `int`. Le total est inférieur à deux millions. Quelle correction ?', ['Utiliser un `AtomicInteger` et `incrementAndGet()`', 'Déclarer le champ `volatile int compteur`, rien d\'autre', 'Déclarer le champ `final int compteur`', 'Donner la même priorité aux deux fils'], '`compteur++` lit, ajoute, puis écrit : deux fils peuvent lire la même valeur. `volatile` rend la lecture à jour, mais ne regroupe pas les trois étapes.'),
    q('exceptions-avaler', 1, 'Une exception avalée', 'Que reprocher à `catch (Exception e) { }` ?', ['L\'erreur disparaît sans aucune trace', 'Le programme s\'arrête immédiatement à cet endroit', 'Le compilateur refuse un bloc vide', 'Le `finally` ne sera pas exécuté'], 'Au minimum, journalisez avec la pile d\'appels (`log.error("…", e)`), ou relancez une exception qui explique le contexte.'),
  ]);

  // ===================================================================== JavaScript
  const jso = o('javascript');
  RD.extend('js-lang', [
    jso('boucle-evenements', 3, 'Micro-tâches et minuteurs', R`
console.log('A');
setTimeout(() => console.log('E'), 0);
Promise.resolve().then(() => console.log('C')).then(() => console.log('D'));
console.log('B');`, 'A\nB\nC\nD\nE', 'D\'abord le code en cours, puis **toutes** les promesses, puis les minuteurs, même avec un délai de 0.'),
    jso('var-let', 2, 'var et let dans une boucle', R`
const f = [];
for (var i = 0; i < 3; i++) f.push(() => i);
const g = [];
for (let k = 0; k < 3; k++) g.push(() => k);
console.log(f.map((x) => x()).join(''), g.map((x) => x()).join(''));`, '333 012', '`var` crée une seule variable pour toute la fonction ; `let` en crée une par tour.'),
    jso('egalite-faible', 2, 'Les surprises de ==', R`
console.log(0 == '', null == undefined, null == 0, [1] == 1, NaN === NaN, Object.is(NaN, NaN));`, 'true true false true false true', '`==` convertit avant de comparer. Utilisez `===`, et `Number.isNaN(x)` pour reconnaître `NaN`.'),
    jso('tri-defaut', 1, 'sort sans fonction', R`
const l = [10, 9, 2, 1];
console.log([...l].sort().join(' '));
console.log([...l].sort((a, b) => a - b).join(' '));`, '1 10 2 9\n1 2 9 10', 'Sans fonction, `sort` compare des **textes**. Et il modifie le tableau d\'origine, d\'où la copie (`toSorted` existe dans les moteurs récents).'),
    jso('copie-superficielle', 2, 'Une copie qui partage', R`
const a = { nom: 'x', adresse: { ville: 'Dakar' } };
const b = { ...a };
b.nom = 'y';
b.adresse.ville = 'Paris';
console.log(a.nom, a.adresse.ville);
const c = structuredClone(a);
c.adresse.ville = 'Lyon';
console.log(a.adresse.ville);`, 'x Paris\nParis', '`...` ne copie que le premier niveau. `structuredClone` copie tout, sauf les fonctions.'),
    jso('this-perdu', 3, 'Le this perdu', R`
class C {
  constructor() { this.n = 5; }
  lire() { return this ? this.n : 'perdu'; }
  fleche = () => this.n;
}
const c = new C();
const { lire, fleche } = c;
console.log(c.lire(), lire(), fleche());`, '5 perdu 5', '`this` dépend de **la façon d\'appeler**. Une fonction fléchée garde celui de l\'endroit où elle est écrite. C\'est la cause classique d\'un gestionnaire de clic qui échoue.'),
    jso('hissage', 2, 'Avant la déclaration', R`
console.log(typeof f, typeof v);
function f() {}
var v = 1;
try { x; let x = 1; } catch (e) { console.log(e.name); }`, 'function undefined\nReferenceError', 'Une fonction est utilisable avant sa ligne, `var` vaut alors `undefined`, et `let` provoque une erreur : c\'est la plus sûre des trois.'),
    ck('all-settled', 3, 'Garder ce qui a réussi', 'javascript', 'Écrivez `async function toutCharger(fonctions)` : elle lance toutes les fonctions asynchrones en même temps et renvoie `{ ok: [valeurs], ko: nombre d\'échecs }`, dans l\'ordre de départ.', 'async function toutCharger(fonctions) {\n  \n}\n',
      R`async function toutCharger(fonctions) {
  const r = await Promise.allSettled(fonctions.map((f) => f()));
  return {
    ok: r.filter((x) => x.status === 'fulfilled').map((x) => x.value),
    ko: r.filter((x) => x.status === 'rejected').length,
  };
}`, [['await toutCharger([async () => 1, async () => { throw new Error("x"); }, async () => 3])', { ok: [1, 3], ko: 1 }], ['await toutCharger([])', { ok: [], ko: 0 }], ['(await toutCharger([() => new Promise((r) => setTimeout(() => r("lent"), 30)), async () => "vite"])).ok', ['lent', 'vite']]], '`Promise.all` abandonne au premier échec. `allSettled` attend tout le monde et raconte chaque résultat.'),
    ck('limite', 3, 'Limiter les requêtes simultanées', 'javascript', 'Écrivez `async function parLots(elements, max, f)` : applique `f` (asynchrone) à chaque élément, avec **au plus `max`** appels en cours, et renvoie les résultats dans l\'ordre.', 'async function parLots(elements, max, f) {\n  \n}\n',
      R`async function parLots(elements, max, f) {
  const res = new Array(elements.length);
  let i = 0;
  async function ouvrier() {
    while (i < elements.length) {
      const k = i++;
      res[k] = await f(elements[k]);
    }
  }
  await Promise.all(Array.from({ length: Math.min(max, elements.length) }, ouvrier));
  return res;
}`, [['await parLots([1, 2, 3], 2, async (x) => x * 10)', [10, 20, 30]], ['pic', 2, { p: 'let enCours = 0, pic = 0; await parLots([1, 2, 3, 4, 5], 2, async (x) => { enCours++; pic = Math.max(pic, enCours); await new Promise((r) => setTimeout(r, 5)); enCours--; return x; });', label: 'nombre maximal d\'appels simultanés' }], ['await parLots([], 3, async (x) => x)', []]], 'Mille `fetch` lancés d\'un coup saturent le serveur et le navigateur. Quelques « ouvriers » se partagent la liste. `i++` est sans danger : JavaScript n\'exécute qu\'une fonction à la fois.'),
    ck('proxy', 3, 'Observer un objet avec Proxy', 'javascript', 'Écrivez `function observer(objet, prevenir)` qui renvoie un `Proxy` : chaque modification appelle `prevenir(cle, ancienne, nouvelle)`, sauf si la valeur ne change pas.', 'function observer(objet, prevenir) {\n  \n}\n',
      R`function observer(objet, prevenir) {
  return new Proxy(objet, {
    set(cible, cle, valeur) {
      const ancienne = cible[cle];
      cible[cle] = valeur;
      if (!Object.is(ancienne, valeur)) prevenir(cle, ancienne, valeur);
      return true;
    },
  });
}`, [['j', [['n', 1, 2]], { p: 'const j = []; const o = observer({ n: 1 }, (...a) => j.push(a)); o.n = 2; o.n = 2;', label: 'journal des changements' }], ['o2.x', 5, { p: 'const o2 = observer({}, () => {}); o2.x = 5;' }]], 'C\'est le principe de la réactivité de Vue 3. Oublier `return true` provoque une erreur en mode strict.'),
  ]);

  // ===================================================================== TypeScript
  const tso = o('typescript');
  RD.extend('ts', [
    tso('effacement', 2, 'Ce qui reste à l\'exécution', R`
interface Produit { nom: string; prix: number }
const brut: unknown = JSON.parse('{"nom":"vis","prix":"3"}');
const p = brut as Produit;
console.log(typeof p.prix, p.prix + 1);`, 'string 31', '`as` ne convertit rien et ne vérifie rien. Les types disparaissent à la compilation : une donnée extérieure se **valide** (garde de type, Zod).'),
    tso('enum-inverse', 2, 'Un enum numérique et son inverse', R`
enum Etat { Ouvert, Ferme = 5, Archive }
console.log(Etat.Archive, Etat[5], Object.keys(Etat).length);`, '6 Ferme 6', 'Un `enum` numérique crée un vrai objet, avec les deux sens. Beaucoup d\'équipes préfèrent `type Etat = \'ouvert\' | \'ferme\'`, sans code produit.'),
    tso('satisfies', 3, 'satisfies garde le type précis', R`
const couleurs = {
  rouge: [255, 0, 0],
  vert: '#0f0',
} satisfies Record<string, string | number[]>;
console.log(couleurs.vert.toUpperCase(), couleurs.rouge.length);`, '#0F0 3', 'Avec `: Record<…>`, `couleurs.vert` serait `string | number[]` et `toUpperCase` serait refusé. `satisfies` vérifie la forme **sans** élargir le type.'),
    ck('infer', 3, 'Extraire un type avec infer', 'typescript', 'Définissez `type Resolu<T>` : pour `Promise<X>`, il vaut `X`, sinon `T`. Écrivez ensuite `async function mesurer<T>(f: () => Promise<T>): Promise<{ valeur: Resolu<Promise<T>>; ms: number }>`.', 'type Resolu<T> = unknown;\n\nasync function mesurer<T>(f: () => Promise<T>): Promise<{ valeur: Resolu<Promise<T>>; ms: number }> {\n  throw new Error("à écrire");\n}\n',
      R`type Resolu<T> = T extends Promise<infer X> ? X : T;

async function mesurer<T>(f: () => Promise<T>): Promise<{ valeur: Resolu<Promise<T>>; ms: number }> {
  const debut = Date.now();
  const valeur = await f();
  return { valeur: valeur as Resolu<Promise<T>>, ms: Date.now() - debut };
}`, [['(await mesurer(async () => 42)).valeur', 42], ['(await mesurer(() => new Promise<string>((r) => setTimeout(() => r("x"), 30)))).ms >= 25', true], ['typeof (await mesurer(async () => "a")).ms', 'number']], '`infer` nomme un morceau du type. TypeScript fournit déjà `Awaited<T>`, `ReturnType<F>` et `Parameters<F>`, construits ainsi.'),
    ck('litteral-gabarit', 3, 'Des textes vérifiés par le compilateur', 'typescript', 'Définissez `type Taille = "s" | "m" | "l"`, `type Couleur = "rouge" | "bleu"` et `type Classe` = `` `${Taille}-${Couleur}` ``. Écrivez `function classe(t: Taille, c: Couleur): Classe` et `function estClasse(s: string): s is Classe`.', 'type Taille = "s" | "m" | "l";\ntype Couleur = "rouge" | "bleu";\n\n',
      'type Taille = "s" | "m" | "l";\ntype Couleur = "rouge" | "bleu";\ntype Classe = `${Taille}-${Couleur}`;\n\nfunction classe(t: Taille, c: Couleur): Classe {\n  return `${t}-${c}`;\n}\n\nfunction estClasse(s: string): s is Classe {\n  return /^(s|m|l)-(rouge|bleu)$/.test(s);\n}\n',
      [['classe("m", "bleu")', 'm-bleu'], ['[estClasse("s-rouge"), estClasse("xl-vert"), estClasse("s-rouge-2")]', [true, false, false]]], 'Le compilateur calcule les six combinaisons et propose les valeurs dans l\'éditeur. Très pratique pour des routes ou des noms d\'événements.'),
    q('strict', 1, 'Le réglage qui change tout', 'Quelle option de `tsconfig.json` active la vérification de `null` et des types implicites ?', ['`"strict": true`', '`"noEmitOnError": true`', '`"target": "ES2022"`', '`"esModuleInterop": true`'], 'Sans `strict`, `null` passe partout et une grande partie de l\'intérêt de TypeScript disparaît.'),
    q('unknown-catch', 2, 'Le type d\'une erreur attrapée', 'En mode strict, dans `catch (e)`, quel est le type de `e` ?', ['`unknown` : il faut tester `e instanceof Error`', '`Error` : on peut lire `e.message` directement', '`string` : le texte du message', '`never` : on ne peut rien en faire'], 'En JavaScript, on peut écrire `throw "texte"` : rien ne garantit une `Error`.'),
  ]);

  // ===================================================================== Python
  const p = io('python'), po = o('python');
  RD.extend('py-lang', [
    po('defaut-mutable', 2, 'Une valeur par défaut qui dure', R`
def ajouter(x, l=[]):
    l.append(x)
    return l

print(ajouter(1), ajouter(2), ajouter(3, []))`, '[1, 2] [1, 2] [3]', 'La liste par défaut est créée **une seule fois**, à la définition. Le premier résultat montre aussi 2, car c\'est la même liste. Écrivez `l=None`, puis `if l is None: l = []`.'),
    po('fermeture-tardive', 3, 'Des lambdas dans une boucle', R`
f = [lambda x: x * i for i in range(3)]
g = [lambda x, i=i: x * i for i in range(3)]
print([h(10) for h in f], [h(10) for h in g])`, '[20, 20, 20] [0, 10, 20]', 'La lambda lit `i` au moment de l\'**appel**. `i=i` fige la valeur à la création.'),
    po('generateur-epuise', 2, 'Un générateur ne sert qu\'une fois', R`
g = (n * n for n in range(4))
print(sum(g), sum(g), 9 in (n * n for n in range(4)))`, '14 0 True', 'Le premier `sum` a tout consommé. Refaites le générateur, ou gardez une liste.'),
    po('is-egal', 2, 'is et ==', R`
a = [1, 2]
b = a
c = a[:]
print(a is b, a is c, a == c, None is None)
b.append(3)
print(a, c)`, 'True False True True\n[1, 2, 3] [1, 2]', '`is` demande « est-ce le même objet ? ». Réservez-le à `None`. `a[:]` copie la liste, `b = a` non.'),
    po('try-else', 2, 'try, except, else, finally', R`
def f(x):
    try:
        r = 10 // x
    except ZeroDivisionError:
        print("zéro", end=" ")
        return -1
    else:
        print("ok", end=" ")
        return r
    finally:
        print("fin", end=" ")

print(f(5))
print(f(0))`, 'ok fin 2\nzéro fin -1', '`else` ne s\'exécute que sans exception : il garde le `try` le plus court possible. `finally` s\'exécute toujours, avant le `return`.'),
    po('mro', 3, 'super() et l\'héritage multiple', R`
class A:
    def f(self): return "A"
class B(A):
    def f(self): return "B" + super().f()
class C(A):
    def f(self): return "C" + super().f()
class D(B, C):
    def f(self): return "D" + super().f()

print(D().f(), [k.__name__ for k in D.__mro__][:4])`, "DBCA ['D', 'B', 'C', 'A']", '`super()` n\'appelle pas « le parent » mais **le suivant** dans l\'ordre de résolution. Ainsi `A.f` n\'est appelée qu\'une fois.'),
    p('match', 2, 'Interpréter des commandes avec match', 'Commandes : `ajouter nom prix`, `retirer nom`, `total`. Affichez le total quand il est demandé, et `inconnu : …` pour toute autre ligne.',
      [['ajouter vis 3\najouter scie 25\nretirer vis\ntotal\nbip\n', '25\ninconnu : bip'], ['total\n', '0']], R`
import sys

panier = {}
for ligne in sys.stdin:
    match ligne.split():
        case ["ajouter", nom, prix] if prix.isdigit():
            panier[nom] = int(prix)
        case ["retirer", nom]:
            panier.pop(nom, None)
        case ["total"]:
            print(sum(panier.values()))
        case []:
            pass
        case _:
            print("inconnu :", ligne.strip())`, '`match` vérifie la longueur **et** nomme les morceaux. `if` ajoute une condition. Attention : `case x` seul capture tout, il ne compare pas à la variable `x`.'),
    p('asyncio', 3, 'Attendre à plusieurs avec asyncio', 'Chaque mot vaut `nom:ms`. Une fonction asynchrone attend `ms` millisecondes puis ajoute `nom` à une liste. Lancez-les **ensemble**. Affichez les noms par ordre d\'arrivée, puis les noms dans l\'ordre de départ.',
      [['a:120 b:10 c:60\n', 'b c a\na b c'], ['x:1\n', 'x\nx']], R`
import asyncio

async def attendre(nom, ms, arrivees):
    await asyncio.sleep(ms / 1000)
    arrivees.append(nom)
    return nom

async def main():
    arrivees = []
    couples = [m.split(":") for m in input().split()]
    noms = await asyncio.gather(*(attendre(n, int(ms), arrivees) for n, ms in couples))
    print(*arrivees)
    print(*noms)

asyncio.run(main())`, '`gather` renvoie les résultats dans l\'ordre de départ. `asyncio` aide pour les **attentes** ; un calcul long bloque tout, utilisez alors `multiprocessing`. N\'appelez jamais `time.sleep` dans une fonction `async`.'),
    p('protocole', 3, 'Typer par le comportement', 'Avec `typing.Protocol`, définissez `Exportable` (méthode `exporter() -> str`). `Texte` renvoie son contenu, `Table` relie ses cases par des virgules. Chaque ligne vaut `texte …` ou `table a b c`. Affichez l\'export de chacune.',
      [['texte bonjour à tous\ntable 1 2 3\n', 'bonjour à tous\n1,2,3'], ['table x\n', 'x']], R`
import sys
from dataclasses import dataclass
from typing import Protocol

class Exportable(Protocol):
    def exporter(self) -> str: ...

@dataclass
class Texte:
    contenu: str
    def exporter(self) -> str:
        return self.contenu

@dataclass
class Table:
    cases: list[str]
    def exporter(self) -> str:
        return ",".join(self.cases)

def lire(ligne: str) -> Exportable:
    genre, _, reste = ligne.strip().partition(" ")
    return Table(reste.split()) if genre == "table" else Texte(reste)

for ligne in sys.stdin:
    print(lire(ligne).exporter())`, '`Texte` et `Table` n\'héritent de rien : avoir la bonne méthode suffit. L\'outil `mypy` le vérifie avant l\'exécution.'),
  ]);
})();
