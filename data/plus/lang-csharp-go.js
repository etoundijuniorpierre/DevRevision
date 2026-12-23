/* C# et Go : programmes complets (entrée → sortie), pièges d'exécution, usages professionnels. */
(function () {
  const R = String.raw;
  const { q, out } = RD.dsl;
  // ´ remplace l'accent grave dans le code (étiquettes de structures Go)
  const io = (lang) => (id, lvl, title, desc, t, sol, explain) => ({ id, kind: 'io', lang, lvl, title, desc, t, sol: sol.replace(/^\n/, '').replace(/´/g, '`'), explain });

  // ===================================================================== C#
  const cs = io('csharp');
  RD.extend('csharp-lang', [
    cs('annuler', 2, 'Un historique avec Stack', 'Chaque ligne vaut `ecrire <mot>` ou `annuler`. `annuler` retire le dernier mot encore présent (sans erreur s\'il n\'y en a plus). Affichez les mots restants, dans l\'ordre, séparés par une espace, ou `(vide)`.',
      [['ecrire bonjour\necrire tout\nannuler\necrire monde\n', 'bonjour monde'], ['annuler\necrire a\nannuler\n', '(vide)'], ['ecrire x\necrire y\n', 'x y']], R`
var pile = new Stack<string>();
string? ligne;
while ((ligne = Console.ReadLine()) != null)
{
    var m = ligne.Split(' ', 2);
    if (m[0] == "ecrire") pile.Push(m[1]);
    else if (m[0] == "annuler") pile.TryPop(out _);
}
Console.WriteLine(pile.Count == 0 ? "(vide)" : string.Join(" ", pile.Reverse()));`, '`TryPop` renvoie `false` au lieu de lever une exception sur une pile vide. Une `Stack` se parcourt du sommet vers la base : d\'où `Reverse()`.'),
    cs('stock', 1, 'Un stock avec Dictionary', 'Chaque ligne vaut `article quantité` (la quantité peut être négative). Affichez le stock final de chaque article, trié par nom : `article=quantité`.',
      [['vis 10\nclou 5\nvis -3\n', 'clou=5\nvis=7'], ['a 1\n', 'a=1'], ['b 2\na 2\nb -2\n', 'a=2\nb=0']], R`
var stock = new Dictionary<string, int>();
string? ligne;
while ((ligne = Console.ReadLine()) != null)
{
    var m = ligne.Split(' ');
    stock[m[0]] = stock.GetValueOrDefault(m[0]) + int.Parse(m[1]);
}
foreach (var (article, n) in stock.OrderBy(p => p.Key, StringComparer.Ordinal))
    Console.WriteLine($"{article}={n}");`, '`stock[cle]` sur une clé absente lève `KeyNotFoundException`. `GetValueOrDefault` renvoie 0 à la place. `StringComparer.Ordinal` évite un tri qui dépend de la langue du PC.'),
    cs('linq-groupe', 2, 'Chiffre d\'affaires par ville (LINQ)', 'Chaque ligne vaut `client;ville;montant` (entier). Affichez `ville : total` du plus grand total au plus petit ; à égalité, par ordre alphabétique.',
      [['Awa;Dakar;30\nLéo;Paris;50\nNoé;Dakar;40\n', 'Dakar : 70\nParis : 50'], ['a;Lyon;5\nb;Brest;5\n', 'Brest : 5\nLyon : 5']], R`
var lignes = Console.In.ReadToEnd().Split('\n', StringSplitOptions.RemoveEmptyEntries);
var totaux = lignes
    .Select(l => l.Trim().Split(';'))
    .GroupBy(c => c[1])
    .Select(g => (Ville: g.Key, Total: g.Sum(c => int.Parse(c[2]))))
    .OrderByDescending(x => x.Total)
    .ThenBy(x => x.Ville, StringComparer.Ordinal);
foreach (var (ville, total) in totaux)
    Console.WriteLine($"{ville} : {total}");`, '`GroupBy` puis `Sum` : l\'équivalent d\'un `GROUP BY` SQL. Le tuple nommé évite de créer une classe pour deux valeurs.'),
    cs('exception-perso', 2, 'Une exception qui a du sens', 'La première ligne donne un solde. Chaque ligne suivante est un retrait. Écrivez une exception `SoldeInsuffisant` ; pour un retrait impossible, affichez `refusé : il manque X`, sinon `ok : reste Y`.',
      [['100\n30\n80\n70\n', 'ok : reste 70\nrefusé : il manque 10\nok : reste 0'], ['0\n1\n', 'refusé : il manque 1']], R`
var compte = new Compte(int.Parse(Console.ReadLine()!));
string? ligne;
while ((ligne = Console.ReadLine()) != null)
{
    try { compte.Retirer(int.Parse(ligne)); Console.WriteLine($"ok : reste {compte.Solde}"); }
    catch (SoldeInsuffisant e) { Console.WriteLine($"refusé : il manque {e.Manque}"); }
}

class SoldeInsuffisant : Exception
{
    public int Manque { get; }
    public SoldeInsuffisant(int manque) : base($"il manque {manque}") => Manque = manque;
}
class Compte
{
    public int Solde { get; private set; }
    public Compte(int solde) => Solde = solde;
    public void Retirer(int m)
    {
        if (m > Solde) throw new SoldeInsuffisant(m - Solde);
        Solde -= m;
    }
}`, 'L\'exception transporte une **donnée** (`Manque`), pas seulement un texte. On attrape le type précis, jamais `Exception` par réflexe : une vraie erreur de programmation doit rester visible.'),
    cs('polymorphisme', 2, 'Des formes derrière une interface', 'Chaque ligne vaut `rectangle L H` ou `carre C`. Créez une interface `IForme` avec `int Aire()`. Affichez l\'aire de chaque forme, puis `total N`.',
      [['rectangle 2 3\ncarre 4\n', '6\n16\ntotal 22'], ['carre 1\n', '1\ntotal 1']], R`
var formes = new List<IForme>();
string? ligne;
while ((ligne = Console.ReadLine()) != null)
{
    var m = ligne.Split(' ');
    formes.Add(m[0] switch
    {
        "rectangle" => new Rectangle(int.Parse(m[1]), int.Parse(m[2])),
        "carre" => new Carre(int.Parse(m[1])),
        _ => throw new ArgumentException($"forme inconnue : {m[0]}"),
    });
}
foreach (var f in formes) Console.WriteLine(f.Aire());
Console.WriteLine($"total {formes.Sum(f => f.Aire())}");

interface IForme { int Aire(); }
record Rectangle(int L, int H) : IForme { public int Aire() => L * H; }
record Carre(int C) : IForme { public int Aire() => C * C; }`, 'La boucle ne sait pas quelles formes existent : ajouter un cercle ne modifie que l\'endroit où on le crée.'),
    cs('generique-borne', 3, 'Une méthode générique avec contrainte', 'Écrivez `static T Plus<T>(IEnumerable<T> l) where T : IComparable<T>` qui renvoie le plus grand élément. Première ligne : des entiers ; seconde ligne : des mots. Affichez le plus grand entier, puis le mot le plus long (à égalité, le premier).',
      [['3 9 4\nchat girafe chien\n', '9\ngirafe'], ['-5 -2\naa bb\n', '-2\naa']], R`
var nombres = Console.ReadLine()!.Split(' ').Select(int.Parse);
var mots = Console.ReadLine()!.Split(' ');
Console.WriteLine(Plus(nombres));
Console.WriteLine(mots.MaxBy(m => m.Length));

static T Plus<T>(IEnumerable<T> l) where T : IComparable<T>
{
    using var e = l.GetEnumerator();
    if (!e.MoveNext()) throw new InvalidOperationException("suite vide");
    var max = e.Current;
    while (e.MoveNext()) if (e.Current.CompareTo(max) > 0) max = e.Current;
    return max;
}`, 'Sans la contrainte `where`, le compilateur refuse `CompareTo` : il ne sait rien de `T`. `MaxBy` renvoie l\'élément, `Max` renverrait la longueur.'),
    cs('yield', 2, 'Produire une suite avec yield', 'Suite de Collatz : si n est pair, n / 2, sinon 3n + 1, jusqu\'à 1. Écrivez un itérateur avec `yield return` et affichez la suite sur une ligne, puis sa longueur.',
      [['6\n', '6 3 10 5 16 8 4 2 1\n9'], ['1\n', '1\n1'], ['8\n', '8 4 2 1\n4']], R`
var suite = Collatz(long.Parse(Console.ReadLine()!)).ToList();
Console.WriteLine(string.Join(" ", suite));
Console.WriteLine(suite.Count);

static IEnumerable<long> Collatz(long n)
{
    yield return n;
    while (n != 1)
    {
        n = n % 2 == 0 ? n / 2 : 3 * n + 1;
        yield return n;
    }
}`, 'Le code s\'arrête à chaque `yield return` et reprend au même endroit. Sans `ToList()`, la suite serait recalculée à chaque parcours.'),
    cs('evenement', 3, 'Prévenir avec un événement', 'Une cuve a une capacité (première ligne). Chaque ligne suivante ajoute des litres. Déclenchez un événement `Pleine` la **première** fois que le niveau atteint la capacité : affichez `alerte : N`. Terminez par `niveau N`.',
      [['10\n4\n4\n4\n4\n', 'alerte : 12\nniveau 16'], ['50\n10\n', 'niveau 10']], R`
var cuve = new Cuve(int.Parse(Console.ReadLine()!));
cuve.Pleine += n => Console.WriteLine($"alerte : {n}");
string? ligne;
while ((ligne = Console.ReadLine()) != null) cuve.Ajouter(int.Parse(ligne));
Console.WriteLine($"niveau {cuve.Niveau}");

class Cuve(int capacite)
{
    private bool prevenu;
    public int Niveau { get; private set; }
    public event Action<int>? Pleine;
    public void Ajouter(int l)
    {
        Niveau += l;
        if (Niveau < capacite || prevenu) return;
        prevenu = true;
        Pleine?.Invoke(Niveau);
    }
}`, '`event` interdit à l\'extérieur de déclencher ou d\'effacer les abonnés. `?.Invoke` évite l\'erreur quand personne n\'écoute.'),
    cs('motifs-liste', 3, 'Interpréter des commandes par motifs', 'Commandes : `plus a b`, `moins a b`, `somme a b c …`, autre chose. Utilisez un `switch` avec des motifs de liste. Affichez le résultat, ou `?` si la commande est inconnue.',
      [['plus 2 3\nmoins 9 4\nsomme 1 2 3 4\nbip\n', '5\n5\n10\n?'], ['plus 1\nsomme\n', '?\n0']], R`
string? ligne;
while ((ligne = Console.ReadLine()) != null)
{
    string r = ligne.Split(' ') switch
    {
        ["plus", var a, var b] => $"{int.Parse(a) + int.Parse(b)}",
        ["moins", var a, var b] => $"{int.Parse(a) - int.Parse(b)}",
        ["somme", .. var reste] => $"{reste.Sum(int.Parse)}",
        _ => "?",
    };
    Console.WriteLine(r);
}`, 'Un motif de liste vérifie la **longueur** et le contenu, et nomme les morceaux. `..` capture le reste. Plus de `if (m.Length == 3 && m[0] == …)`.'),
    cs('dates', 2, 'Calculer avec des dates', 'Deux dates au format `aaaa-mm-jj`. Affichez le nombre de jours entre elles, puis la première date plus 30 jours, au même format.',
      [['2024-02-01 2024-03-01\n', '29\n2024-03-02'], ['2025-12-25 2026-01-01\n', '7\n2026-01-24']], R`
var m = Console.ReadLine()!.Split(' ');
var a = DateOnly.ParseExact(m[0], "yyyy-MM-dd");
var b = DateOnly.ParseExact(m[1], "yyyy-MM-dd");
Console.WriteLine(b.DayNumber - a.DayNumber);
Console.WriteLine(a.AddDays(30).ToString("yyyy-MM-dd"));`, '`DateOnly` n\'a ni heure ni fuseau : parfait pour une échéance. Attention, `MM` = mois et `mm` = minutes.'),
    cs('whenall', 3, 'Attendre plusieurs tâches', 'Pour chaque nombre de la ligne, lancez une tâche asynchrone qui attend quelques millisecondes puis renvoie son carré. Attendez-les **ensemble** et affichez les carrés dans l\'ordre de départ, puis leur somme.',
      [['3 1 2\n', '9 1 4\n14'], ['5\n', '25\n25']], R`
var nombres = Console.ReadLine()!.Split(' ').Select(int.Parse).ToArray();
int[] carres = await Task.WhenAll(nombres.Select(CarreAsync));
Console.WriteLine(string.Join(" ", carres));
Console.WriteLine(carres.Sum());

static async Task<int> CarreAsync(int n)
{
    await Task.Delay(10 * n);
    return n * n;
}`, '`Task.WhenAll` garde l\'ordre de départ, même si la dernière tâche finit la première. Trois `await` à la suite attendraient chaque tâche l\'une après l\'autre.'),
    cs('flags', 3, 'Des droits avec [Flags]', 'Une ligne contient des droits séparés par des virgules parmi `Lire`, `Ecrire`, `Supprimer`. Affichez la valeur numérique (Lire = 1, Ecrire = 2, Supprimer = 4), puis `peut écrire` ou `lecture seule`.',
      [['Lire, Ecrire\n', '3\npeut écrire'], ['Lire\n', '1\nlecture seule'], ['Lire, Supprimer\n', '5\nlecture seule']], R`
var d = Enum.Parse<Droits>(Console.ReadLine()!);
Console.WriteLine((int)d);
Console.WriteLine(d.HasFlag(Droits.Ecrire) ? "peut écrire" : "lecture seule");

[Flags]
enum Droits { Aucun = 0, Lire = 1, Ecrire = 2, Supprimer = 4 }`, 'Chaque droit occupe un bit : `Lire | Ecrire` vaut 3. Les valeurs doivent être des puissances de deux.'),
    cs('culture', 2, 'Des nombres qui ne dépendent pas du PC', 'Lisez des prix écrits avec un **point** (`12.50`), un par ligne. Affichez leur total avec deux décimales et un point, quelle que soit la langue du système.',
      [['12.50\n7.25\n', '19.75'], ['0.1\n0.2\n', '0.30']], R`
using System.Globalization;

var fr = CultureInfo.InvariantCulture;
decimal total = 0;
string? ligne;
while ((ligne = Console.ReadLine()) != null) total += decimal.Parse(ligne, fr);
Console.WriteLine(total.ToString("F2", fr));`, 'Sur un PC français, `decimal.Parse("12.50")` échoue ou lit autre chose. Pour un fichier ou une API : toujours `InvariantCulture`. La langue de l\'utilisateur ne sert qu\'à l\'**affichage**.'),
    cs('json', 3, 'Lire du JSON vers des objets', 'L\'entrée est un tableau JSON d\'objets `{"nom": …, "prix": …}` (prix entier). Affichez le nom du plus cher, puis le total.',
      [['[{"nom":"vis","prix":3},{"nom":"scie","prix":25}]\n', 'scie\n28'], ['[{"nom":"a","prix":1}]\n', 'a\n1']], R`
using System.Text.Json;

var options = new JsonSerializerOptions { PropertyNameCaseInsensitive = true };
var produits = JsonSerializer.Deserialize<List<Produit>>(Console.In.ReadToEnd(), options)!;
Console.WriteLine(produits.MaxBy(p => p.Prix)!.Nom);
Console.WriteLine(produits.Sum(p => p.Prix));

record Produit(string Nom, int Prix);`, 'Sans `PropertyNameCaseInsensitive`, « nom » ne correspond pas à `Nom` et la propriété reste nulle, **sans erreur**. ASP.NET Core active ce réglage pour vous.'),
    cs('operateurs', 3, 'Additionner des montants', 'Créez un `readonly record struct Montant(int Centimes)` avec l\'opérateur `+` et un `ToString` du type `12,05 €`. Lisez des centimes, un par ligne ; affichez le total.',
      [['1200\n5\n', '12,05 €'], ['99\n1\n', '1,00 €']], R`
var total = new Montant(0);
string? ligne;
while ((ligne = Console.ReadLine()) != null) total += new Montant(int.Parse(ligne));
Console.WriteLine(total);

readonly record struct Montant(int Centimes)
{
    public static Montant operator +(Montant a, Montant b) => new(a.Centimes + b.Centimes);
    public override string ToString() => $"{Centimes / 100},{Centimes % 100:00} €";
}`, 'Un petit type évite d\'additionner des euros et des centimes par erreur. Définir `+` donne aussi `+=`. `readonly` garantit qu\'il ne change jamais.'),
    out('capture', 3, 'Une variable capturée', 'csharp', R`
var actions = new List<Action>();
for (int i = 0; i < 3; i++)
    actions.Add(() => Console.Write(i + " "));
foreach (var a in actions) a();`, '3 3 3', 'Les trois fonctions partagent la **même** variable `i`, qui vaut 3 à la fin. Copiez-la dans la boucle : `int n = i;`.'),
    out('differe', 3, 'LINQ attend le dernier moment', 'csharp', R`
var l = new List<int> { 1, 2, 3 };
var grands = l.Where(x => x > 1);
l.Add(10);
Console.WriteLine(grands.Count());
l.Clear();
Console.WriteLine(grands.Count());`, '3\n0', 'La requête n\'est exécutée qu\'au moment où on la lit, sur la liste **actuelle**. `ToList()` fige le résultat.'),
    out('struct-liste', 3, 'Modifier une struct sortie d\'une liste', 'csharp', R`
var l = new List<P> { new P { X = 1 } };
var p = l[0];
p.X = 9;
Console.WriteLine(l[0].X);
l[0] = p;
Console.WriteLine(l[0].X);

struct P { public int X; }`, '1\n9', '`l[0]` renvoie une **copie** de la struct. Il faut la remettre dans la liste.'),
    out('arrondi', 2, 'L\'arrondi du banquier', 'csharp', R`
Console.WriteLine(Math.Round(2.5));
Console.WriteLine(Math.Round(3.5));
Console.WriteLine(Math.Round(2.5, MidpointRounding.AwayFromZero));`, '2\n4\n3', 'Par défaut, .NET arrondit la moitié vers le nombre **pair**, pour ne pas fausser les grandes sommes.'),
    out('masquer', 3, 'new n\'est pas override', 'csharp', R`
A x = new B();
Console.WriteLine(x.Un());
Console.WriteLine(x.Deux());

class A { public virtual string Un() => "A1"; public string Deux() => "A2"; }
class B : A { public override string Un() => "B1"; public new string Deux() => "B2"; }`, 'B1\nA2', '`override` remplace la méthode, quel que soit le type de la variable. `new` en crée une autre : celle du type **déclaré** (`A`) est appelée.'),
    out('finally', 2, 'L\'ordre de finally', 'csharp', R`
Console.WriteLine(F());

static int F()
{
    try { Console.WriteLine("essai"); throw new Exception(); }
    catch { Console.WriteLine("erreur"); return 1; }
    finally { Console.WriteLine("fin"); }
}`, 'essai\nerreur\nfin\n1', '`finally` s\'exécute avant que la méthode ne rende la main, même après un `return`.'),
    out('ref-out', 2, 'ref et out', 'csharp', R`
int a = 1, b = 2;
Echange(ref a, ref b);
bool ok = int.TryParse("12x", out int n);
Console.WriteLine($"{a} {b} {ok} {n}");

static void Echange(ref int x, ref int y) => (x, y) = (y, x);`, '2 1 False 0', '`ref` donne accès à la variable de l\'appelant. `TryParse` signale l\'échec par `false` et met `n` à 0, sans exception.'),
    out('coalescence', 2, 'Affecter seulement si c\'est nul', 'csharp', R`
string? nom = null;
nom ??= "anonyme";
nom ??= "autre";
int[]? t = null;
Console.WriteLine($"{nom} {t?.Length ?? 0}");`, 'anonyme 0', '`??=` n\'affecte que si la variable est `null` : la seconde ligne ne fait rien.'),
    q('iqueryable', 3, 'IEnumerable ou IQueryable ?', 'Avec Entity Framework, `db.Clients.ToList().Where(c => c.Age > 30)` est lent. Pourquoi ?', ['Toute la table est chargée en mémoire avant le filtre', 'LINQ est interdit sur une base de données relationnelle', 'Le filtre s\'exécute deux fois sur le serveur de base', '`Where` ne peut pas utiliser un index déclaré'], 'Écrivez `db.Clients.Where(…).ToList()` : tant que la requête est un `IQueryable`, elle devient du SQL (`WHERE age > 30`).'),
    q('async-void', 3, 'async void', 'Pourquoi éviter `async void` en dehors d\'un gestionnaire d\'événement ?', ['On ne peut ni l\'attendre, ni attraper ses exceptions', 'La méthode devient synchrone et bloque l\'interface', 'Le compilateur refuse d\'y utiliser `await`', 'Elle utilise toujours un nouveau thread du système'], 'Une exception dans un `async void` arrête le programme. Renvoyez `Task`.'),
    q('result-bloque', 3, 'Attendre avec .Result', 'Une application de bureau se fige après `var x = ChargerAsync().Result;`. Que faire ?', ['Remplacer `.Result` par `await` dans une méthode `async`', 'Ajouter `Thread.Sleep` avant de lire `.Result`', 'Augmenter la priorité du thread de l\'interface', 'Lancer `ChargerAsync` deux fois de suite'], 'Le thread attend une tâche qui a besoin de ce même thread pour finir : c\'est un interblocage.'),
  ]);

  // ===================================================================== Go
  const go = io('go');
  RD.extend('go-lang', [
    go('mots-frequents', 2, 'Les mots les plus fréquents', 'Lisez tout le texte. Affichez les **deux** mots les plus fréquents sous la forme `mot nombre` ; à égalité, par ordre alphabétique.',
      [['le chat et le chien et le rat\n', 'le 3\net 2'], ['b a\nb a c\n', 'a 2\nb 2'], ['seul\n', 'seul 1']], R`
package main

import (
	"bufio"
	"fmt"
	"os"
	"sort"
)

func main() {
	sc := bufio.NewScanner(os.Stdin)
	sc.Split(bufio.ScanWords)
	compte := map[string]int{}
	for sc.Scan() {
		compte[sc.Text()]++
	}
	mots := make([]string, 0, len(compte))
	for m := range compte {
		mots = append(mots, m)
	}
	sort.Slice(mots, func(i, j int) bool {
		if compte[mots[i]] != compte[mots[j]] {
			return compte[mots[i]] > compte[mots[j]]
		}
		return mots[i] < mots[j]
	})
	for i := 0; i < len(mots) && i < 2; i++ {
		fmt.Println(mots[i], compte[mots[i]])
	}
}`, 'L\'ordre de parcours d\'une `map` est **volontairement aléatoire** en Go : il faut trier les clés. Une clé absente vaut 0, donc `compte[m]++` suffit.'),
    go('erreur-enveloppee', 3, 'Envelopper une erreur', 'Première ligne : un solde. Lignes suivantes : des retraits. Déclarez `var ErrSolde = errors.New("solde insuffisant")`, enveloppez-la avec `%w` pour donner le montant, et reconnaissez-la avec `errors.Is`. Affichez `reste N`, ou `retrait de M : solde insuffisant`.',
      [['100\n30\n90\n', 'reste 70\nretrait de 90 : solde insuffisant'], ['5\n5\n', 'reste 0']], R`
package main

import (
	"errors"
	"fmt"
)

var ErrSolde = errors.New("solde insuffisant")

func retirer(solde *int, m int) error {
	if m > *solde {
		return fmt.Errorf("retrait de %d : %w", m, ErrSolde)
	}
	*solde -= m
	return nil
}

func main() {
	var solde, m int
	fmt.Scan(&solde)
	for {
		if _, err := fmt.Scan(&m); err != nil {
			break
		}
		if err := retirer(&solde, m); errors.Is(err, ErrSolde) {
			fmt.Println(err)
			continue
		}
		fmt.Println("reste", solde)
	}
}`, '`%w` ajoute du contexte **sans perdre** l\'erreur d\'origine : `errors.Is` la retrouve. Avec `%v`, il ne resterait qu\'un texte.'),
    go('interface-formes', 2, 'Une interface implicite', 'Chaque ligne vaut `rectangle L H` ou `carre C 0`. Définissez `type Forme interface { Aire() int }` et deux structures. Affichez la somme des aires.',
      [['rectangle 2 3\ncarre 4 0\n', '22'], ['carre 1 0\n', '1']], R`
package main

import "fmt"

type Forme interface{ Aire() int }
type Rectangle struct{ L, H int }
type Carre struct{ C int }

func (r Rectangle) Aire() int { return r.L * r.H }
func (c Carre) Aire() int     { return c.C * c.C }

func main() {
	var nom string
	var a, b int
	formes := []Forme{}
	for {
		if _, err := fmt.Scan(&nom, &a, &b); err != nil {
			break
		}
		switch nom {
		case "rectangle":
			formes = append(formes, Rectangle{a, b})
		case "carre":
			formes = append(formes, Carre{a})
		}
	}
	total := 0
	for _, f := range formes {
		total += f.Aire()
	}
	fmt.Println(total)
}`, 'Aucun `implements` : une structure qui possède la méthode **est** une `Forme`. On peut donc créer une interface pour un type écrit par quelqu\'un d\'autre.'),
    go('waitgroup', 3, 'Additionner avec des goroutines', 'Lisez des entiers. Lancez une goroutine par nombre pour ajouter son carré à un total commun, protégé par un `sync.Mutex`. Attendez-les toutes avec un `sync.WaitGroup` et affichez le total.',
      [['1 2 3\n', '14'], ['10\n', '100'], ['1 1 1 1 1 1 1 1\n', '8']], R`
package main

import (
	"fmt"
	"sync"
)

func main() {
	var wg sync.WaitGroup
	var mu sync.Mutex
	total, n := 0, 0
	for {
		if _, err := fmt.Scan(&n); err != nil {
			break
		}
		wg.Add(1)
		go func(x int) {
			defer wg.Done()
			mu.Lock()
			total += x * x
			mu.Unlock()
		}(n)
	}
	wg.Wait()
	fmt.Println(total)
}`, 'Sans verrou, deux goroutines peuvent lire la même valeur et perdre un ajout. `go run -race` détecte ces courses. `wg.Add` se place **avant** `go`, jamais à l\'intérieur.'),
    go('pipeline', 3, 'Une chaîne de canaux', 'Lisez des entiers. Construisez trois étapes reliées par des canaux : émettre les nombres, garder les pairs, les doubler. Affichez les résultats dans l\'ordre, un par ligne, puis `fin`.',
      [['1 2 3 4\n', '4\n8\nfin'], ['1 3\n', 'fin']], R`
package main

import "fmt"

func emettre() <-chan int {
	c := make(chan int)
	go func() {
		defer close(c)
		var n int
		for {
			if _, err := fmt.Scan(&n); err != nil {
				return
			}
			c <- n
		}
	}()
	return c
}

func etape(entree <-chan int, garder func(int) bool, f func(int) int) <-chan int {
	c := make(chan int)
	go func() {
		defer close(c)
		for n := range entree {
			if garder(n) {
				c <- f(n)
			}
		}
	}()
	return c
}

func main() {
	pairs := etape(emettre(), func(n int) bool { return n%2 == 0 }, func(n int) int { return n })
	for n := range etape(pairs, func(int) bool { return true }, func(n int) int { return 2 * n }) {
		fmt.Println(n)
	}
	fmt.Println("fin")
}`, '`close` signale la fin : `range` sort de la boucle. Un canal que personne ne ferme bloque pour toujours : `all goroutines are asleep - deadlock!`.'),
    go('ouvriers', 3, 'Un groupe d\'ouvriers', 'Lisez des entiers. Trois goroutines (« ouvriers ») calculent leurs carrés en se partageant un canal de travaux. Affichez les carrés **dans l\'ordre de départ**, sur une ligne.',
      [['5 3 4 1\n', '25 9 16 1'], ['7\n', '49']], R`
package main

import (
	"fmt"
	"sync"
)

func main() {
	var l []int
	var n int
	for {
		if _, err := fmt.Scan(&n); err != nil {
			break
		}
		l = append(l, n)
	}
	res := make([]int, len(l))
	travaux := make(chan int)
	var wg sync.WaitGroup
	for w := 0; w < 3; w++ {
		wg.Add(1)
		go func() {
			defer wg.Done()
			for i := range travaux {
				res[i] = l[i] * l[i]
			}
		}()
	}
	for i := range l {
		travaux <- i
	}
	close(travaux)
	wg.Wait()
	for i, v := range res {
		if i > 0 {
			fmt.Print(" ")
		}
		fmt.Print(v)
	}
	fmt.Println()
}`, 'Le nombre d\'ouvriers limite la charge : un million de goroutines ouvriraient un million de connexions. Chaque ouvrier écrit dans sa **propre** case, donc sans verrou.'),
    go('json', 3, 'Lire du JSON avec des étiquettes', 'L\'entrée est un tableau JSON d\'objets `{"nom": …, "prix_ht": …}` (entier). Affichez `nom : prix` pour chacun, puis `total N`.',
      [['[{"nom":"vis","prix_ht":3},{"nom":"scie","prix_ht":25}]\n', 'vis : 3\nscie : 25\ntotal 28'], ['[]\n', 'total 0']], R`
package main

import (
	"encoding/json"
	"fmt"
	"os"
)

type Produit struct {
	Nom  string ´json:"nom"´
	Prix int    ´json:"prix_ht"´
}

func main() {
	var l []Produit
	if err := json.NewDecoder(os.Stdin).Decode(&l); err != nil {
		fmt.Println("erreur :", err)
		return
	}
	total := 0
	for _, p := range l {
		fmt.Printf("%s : %d\n", p.Nom, p.Prix)
		total += p.Prix
	}
	fmt.Println("total", total)
}`, 'Seuls les champs commençant par une **majuscule** sont remplis : les autres sont privés au paquet. L\'étiquette relie le nom JSON au nom Go.'),
    go('generiques', 3, 'Une fonction générique', 'Écrivez `func Filtrer[T any](l []T, garde func(T) bool) []T`. Première ligne : des entiers séparés par des espaces ; seconde : des mots. Affichez les entiers positifs, puis les mots de plus de 3 lettres.',
      [['3 -1 4\nchat le girafe\n', '[3 4]\n[chat girafe]'], ['-1\nun\n', '[]\n[]']], R`
package main

import (
	"bufio"
	"fmt"
	"os"
	"strconv"
	"strings"
)

func Filtrer[T any](l []T, garde func(T) bool) []T {
	r := []T{}
	for _, x := range l {
		if garde(x) {
			r = append(r, x)
		}
	}
	return r
}

func main() {
	sc := bufio.NewScanner(os.Stdin)
	sc.Scan()
	nombres := []int{}
	for _, s := range strings.Fields(sc.Text()) {
		n, _ := strconv.Atoi(s)
		nombres = append(nombres, n)
	}
	sc.Scan()
	fmt.Println(Filtrer(nombres, func(n int) bool { return n > 0 }))
	fmt.Println(Filtrer(strings.Fields(sc.Text()), func(s string) bool { return len(s) > 3 }))
}`, 'Go déduit `T` des arguments. Avant Go 1.18, il fallait écrire une fonction par type. Le paquet `slices` en contient déjà beaucoup.'),
    go('runes', 2, 'Compresser un texte', 'Remplacez chaque suite de caractères identiques par le caractère et sa longueur : `aaab` devient `a3b1`. Le texte peut contenir des accents.',
      [['aaab\n', 'a3b1'], ['ééa\n', 'é2a1'], ['z\n', 'z1']], R`
package main

import (
	"fmt"
	"strings"
)

func main() {
	var s string
	fmt.Scan(&s)
	r := []rune(s)
	var b strings.Builder
	for i := 0; i < len(r); {
		j := i
		for j < len(r) && r[j] == r[i] {
			j++
		}
		fmt.Fprintf(&b, "%c%d", r[i], j-i)
		i = j
	}
	fmt.Println(b.String())
}`, '`s[i]` donne un **octet** : `é` en occupe deux. `[]rune(s)` découpe en caractères. `strings.Builder` évite de recopier le texte à chaque ajout.'),
    go('stringer', 2, 'Choisir comment un type s\'affiche', 'Créez `type Duree int` (en secondes) avec une méthode `String()` qui renvoie `1h02m03s`. Lisez des secondes et affichez chaque durée.',
      [['3723\n59\n', '1h02m03s\n0h00m59s'], ['0\n', '0h00m00s']], R`
package main

import "fmt"

type Duree int

func (d Duree) String() string {
	return fmt.Sprintf("%dh%02dm%02ds", int(d)/3600, int(d)%3600/60, int(d)%60)
}

func main() {
	var n int
	for {
		if _, err := fmt.Scan(&n); err != nil {
			break
		}
		fmt.Println(Duree(n))
	}
}`, '`fmt` appelle `String()` tout seul : le type respecte l\'interface `fmt.Stringer`. Attention à ne pas écrire `Sprint(d)` dans `String()` : elle s\'appellerait sans fin.'),
    go('composition', 2, 'Composer au lieu d\'hériter', 'Une structure `Journal` contient des lignes et une méthode `Noter`. Une structure `Service` **embarque** `Journal`. Chaque mot lu est noté. Affichez le nombre de lignes, puis la dernière.',
      [['demarre arrete\n', '2\narrete'], ['seul\n', '1\nseul']], R`
package main

import "fmt"

type Journal struct{ lignes []string }

func (j *Journal) Noter(s string) { j.lignes = append(j.lignes, s) }

type Service struct {
	Journal
	Nom string
}

func main() {
	s := Service{Nom: "api"}
	var mot string
	for {
		if _, err := fmt.Scan(&mot); err != nil {
			break
		}
		s.Noter(mot)
	}
	fmt.Println(len(s.lignes))
	fmt.Println(s.lignes[len(s.lignes)-1])
}`, 'Les méthodes de `Journal` deviennent celles de `Service`, sans héritage. Le récepteur `*Journal` est nécessaire : avec une copie, l\'ajout serait perdu.'),
    go('delai', 3, 'Abandonner après un délai', 'Pour chaque durée lue (en millisecondes), attendez une réponse qui arrive après cette durée, avec une limite de 200 ms grâce à `select` et `time.After`. Affichez `réponse` ou `trop long`.',
      [['1 900\n', 'réponse\ntrop long'], ['900\n', 'trop long']], R`
package main

import (
	"fmt"
	"time"
)

func demander(ms int) <-chan string {
	c := make(chan string, 1)
	go func() {
		time.Sleep(time.Duration(ms) * time.Millisecond)
		c <- "réponse"
	}()
	return c
}

func main() {
	var ms int
	for {
		if _, err := fmt.Scan(&ms); err != nil {
			break
		}
		select {
		case r := <-demander(ms):
			fmt.Println(r)
		case <-time.After(200 * time.Millisecond):
			fmt.Println("trop long")
		}
	}
}`, 'Le canal a une place d\'avance (`make(chan string, 1)`) : sans elle, la goroutine abandonnée resterait bloquée sur l\'envoi, pour toujours. En production, passez un `context.Context`.'),
    out('partage', 3, 'Deux tranches, un seul tableau', 'go', R`
package main

import "fmt"

func main() {
	a := []int{1, 2, 3, 4}
	b := a[:2]
	b = append(b, 99)
	fmt.Println(a)
	fmt.Println(len(b), cap(b))
}`, '[1 2 99 4]\n3 4', '`b` regarde le même tableau que `a`, et il reste de la place : `append` écrase la case 2. Pour une vraie copie : `slices.Clone(a[:2])`.'),
    out('range-copie', 2, 'range donne une copie', 'go', R`
package main

import "fmt"

func main() {
	l := []int{1, 2, 3}
	for _, v := range l {
		v *= 10
	}
	fmt.Println(l)
	for i := range l {
		l[i] *= 10
	}
	fmt.Println(l)
}`, '[1 2 3]\n[10 20 30]', '`v` est une copie de l\'élément. Passez par l\'indice pour modifier la tranche.'),
    out('octets', 2, 'Octets et caractères', 'go', R`
package main

import (
	"fmt"
	"unicode/utf8"
)

func main() {
	s := "été"
	fmt.Println(len(s), utf8.RuneCountInString(s))
	for i, r := range s {
		fmt.Print(i, string(r), " ")
	}
}`, '5 3\n0é 2t 3é', '`len` compte les octets. `range` sur un texte avance de caractère en caractère : l\'indice saute de 0 à 2.'),
    out('defer-ordre', 3, 'defer : ordre et arguments', 'go', R`
package main

import "fmt"

func main() {
	for i := 0; i < 3; i++ {
		defer fmt.Print(i, " ")
	}
	x := 1
	defer fmt.Print("x=", x, " ")
	x = 5
	fmt.Print("fin ")
}`, 'fin x=1 2 1 0', 'Les `defer` s\'exécutent du dernier au premier, à la fin de la fonction. Leurs **arguments** sont calculés tout de suite : `x` valait 1.'),
    out('tableau-valeur', 3, 'Un tableau se copie, une tranche non', 'go', R`
package main

import "fmt"

func f(t [3]int, s []int) {
	t[0] = 99
	s[0] = 99
}

func main() {
	t := [3]int{1, 2, 3}
	s := []int{1, 2, 3}
	f(t, s)
	fmt.Println(t, s)
}`, '[1 2 3] [99 2 3]', '`[3]int` est une valeur, copiée à l\'appel. `[]int` contient un pointeur vers les données.'),
    out('iota', 2, 'Énumérer avec iota', 'go', R`
package main

import "fmt"

type Etat int

const (
	Ouvert Etat = iota
	EnCours
	Ferme
)

const (
	_  = iota
	Ko = 1 << (10 * iota)
	Mo
)

func main() { fmt.Println(Ouvert, Ferme, Ko, Mo) }`, '0 2 1024 1048576', '`iota` augmente de 1 à chaque ligne du bloc, et l\'expression est répétée.'),
    out('interface-nil', 3, 'Une interface qui n\'est pas nil', 'go', R`
package main

import "fmt"

type MonErreur struct{}

func (*MonErreur) Error() string { return "x" }

func verifier() error {
	var e *MonErreur
	return e
}

func main() { fmt.Println(verifier() == nil) }`, 'false', 'L\'interface contient un **type** (`*MonErreur`) et une valeur nulle : elle n\'est donc pas `nil`. Écrivez `return nil`.'),
    out('recover', 3, 'Rattraper une panique', 'go', R`
package main

import "fmt"

func lire(l []int, i int) (v int, err error) {
	defer func() {
		if r := recover(); r != nil {
			err = fmt.Errorf("rattrapé")
		}
	}()
	return l[i], nil
}

func main() {
	fmt.Println(lire([]int{7}, 0))
	fmt.Println(lire([]int{7}, 5))
}`, '7 <nil>\n0 rattrapé', '`recover` n\'agit que dans un `defer`. On le réserve aux frontières (un serveur ne doit pas tomber pour une requête) ; le reste du temps, on renvoie une erreur.'),
    out('boucle-122', 2, 'La variable de boucle depuis Go 1.22', 'go', R`
package main

import "fmt"

func main() {
	var f []func()
	for i := 0; i < 3; i++ {
		f = append(f, func() { fmt.Print(i, " ") })
	}
	for _, g := range f {
		g()
	}
}`, '0 1 2', 'Depuis Go 1.22, chaque tour a sa **propre** variable. Avant, ce programme affichait `3 3 3`.'),
    q('race', 2, 'Trouver une course', 'Un compteur partagé entre goroutines donne parfois un mauvais total. Quelle commande le confirme ?', ['`go test -race ./...`', '`go vet -shadow`', '`go build -v`', '`go mod tidy`'], 'Le détecteur surveille les accès mémoire pendant l\'exécution et montre les deux lignes en conflit.'),
    q('contexte', 3, 'À quoi sert context.Context ?', 'Pourquoi le passer en premier argument aux fonctions qui appellent le réseau ou la base ?', ['Pour annuler le travail quand le client part', 'Pour stocker les variables globales de l\'application', 'Pour choisir le nombre de goroutines au démarrage', 'Pour journaliser automatiquement chaque appel'], 'Sans lui, le serveur continue de calculer pour quelqu\'un qui n\'écoute plus.'),
    q('fuite', 3, 'Une goroutine qui fuit', 'La mémoire d\'un serveur Go monte sans arrêt et `runtime.NumGoroutine()` aussi. Cause la plus probable ?', ['Des goroutines bloquées sur un canal jamais lu', 'Le ramasse-miettes est désactivé par défaut', 'Les variables locales ne sont jamais libérées', 'Trop de paquets sont importés'], 'Prévoyez toujours comment une goroutine se termine : canal fermé, contexte annulé ou canal avec une place d\'avance.'),
    q('mod', 1, 'Les modules', 'Que fait `go mod tidy` ?', ['Il aligne les dépendances sur les imports du code', 'Il met en forme le code source du projet', 'Il compile le projet pour toutes les plateformes', 'Il supprime le cache de compilation'], '`go.mod` et `go.sum` se versionnent tous les deux. La mise en forme, c\'est `gofmt`.'),
  ]);
})();
