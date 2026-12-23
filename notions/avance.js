/* Notions communes (3/3) : objets, héritage et interfaces, fonctions d'ordre supérieur, fichiers, modules et dépendances,
 * tests, concurrence et asynchrone, mémoire, bonnes pratiques. */
(function () {
  const R = String.raw;
  const D = '$';

  // =====================================================================
  RD.notion({
    id: 'objets', ordre: 13, icone: '🏗️', titre: 'Classes et objets', cats: [],
    resume: 'Regrouper données et comportements : classes, constructeurs, méthodes, encapsulation, égalité.',
    md: R`
Jusqu'ici, nos données étaient éparpillées : ´nom´, ´solde´, ´titulaire´… Une **classe** les regroupe avec les **actions** qui les concernent. C'est un **plan de construction** ; un **objet** est une chose construite à partir de ce plan.

| Plan (classe) | Objets (instances) |
|---|---|
| ´CompteBancaire´ : un titulaire, un solde ; on peut déposer, retirer | le compte d'Awa (solde 120 €), le compte de Léo (solde 0 €) |

- Les **attributs** (ou champs, propriétés) sont les données de l'objet : ´titulaire´, ´solde´.
- Les **méthodes** sont les fonctions attachées à l'objet : ´deposer(montant)´, ´retirer(montant)´.
- Le **constructeur** est la méthode spéciale qui initialise un nouvel objet.

@@code classe@@

### L'encapsulation : protéger l'état
Si n'importe quel code peut écrire ´compte.solde = -1000´, l'objet n'est plus fiable. On rend donc les attributs **privés** et on n'autorise les modifications qu'au travers de méthodes qui **vérifient les règles** (pas de dépôt négatif, pas de retrait au-delà du solde). C'est l'**encapsulation** : l'objet garantit lui-même sa cohérence (on parle d'**invariant**).

@@note encapsulation@@

### this / self : « moi-même »
Dans une méthode, ´this´ (Java, JS, C#, Kotlin, Dart, C++) ou ´self´ (Python, Rust) désigne **l'objet sur lequel la méthode est appelée**. Dans ´compteAwa.deposer(50)´, ´this´ est ´compteAwa´.

### Objets de données
Beaucoup d'objets servent juste à **transporter des données** (un point, un produit, un utilisateur). Les langages modernes offrent une écriture très courte qui génère automatiquement constructeur, égalité et affichage :

@@code donnees@@

### Égalité : même objet ou même contenu ?
Deux objets créés séparément avec les mêmes valeurs sont-ils « égaux » ? Par défaut, dans beaucoup de langages, ´==´ compare l'**identité** (est-ce le même objet en mémoire ?). Pour comparer le **contenu**, il faut définir l'égalité (´equals´, ´__eq__´…), ce que les objets de données ci-dessus font pour vous.

>* - Une classe = **une responsabilité** claire (´Panier´ gère le panier, pas l'envoi d'e-mails).
> - Attributs privés, méthodes publiques qui vérifient les règles.
> - Préférez les objets **non modifiables** (immuables) quand c'est possible : ils sont plus simples à comprendre et à partager.
> - Nommez les classes avec des **noms** (´Facture´), les méthodes avec des **verbes** (´calculerTotal´).

>+ - Classe = plan ; objet = instance construite avec le constructeur.
> - Attributs (données) + méthodes (comportements).
> - Encapsulation : l'objet protège sa cohérence.
> - ´==´ compare souvent l'identité ; les *records*/*data classes* comparent le contenu.

>> Écrivez une classe ´Rectangle´ avec une largeur et une hauteur (refusez les valeurs négatives), une méthode ´aire()´ et une méthode ´perimetre()´. Créez deux rectangles et comparez leurs aires.
`,
    code: {
      classe: {
        py: R`class CompteBancaire:
    def __init__(self, titulaire: str, solde: float = 0):   # constructeur
        self.titulaire = titulaire
        self._solde = solde          # _ : « privé » par convention

    def deposer(self, montant: float) -> None:
        if montant <= 0:
            raise ValueError("montant invalide")
        self._solde += montant

    def retirer(self, montant: float) -> None:
        if montant > self._solde:
            raise ValueError("solde insuffisant")
        self._solde -= montant

    @property
    def solde(self) -> float:        # lecture seule depuis l'extérieur
        return self._solde

compte = CompteBancaire("Awa", 100)
compte.deposer(50)
print(compte.solde)     # 150`,
        java: R`public class CompteBancaire {
    private final String titulaire;   // private : invisible de l'extérieur
    private double solde;

    public CompteBancaire(String titulaire, double solde) {   // constructeur
        this.titulaire = titulaire;
        this.solde = solde;
    }

    public void deposer(double montant) {
        if (montant <= 0) throw new IllegalArgumentException("montant invalide");
        solde += montant;
    }

    public void retirer(double montant) {
        if (montant > solde) throw new IllegalStateException("solde insuffisant");
        solde -= montant;
    }

    public double getSolde() { return solde; }   // accesseur (getter)
}

CompteBancaire compte = new CompteBancaire("Awa", 100);
compte.deposer(50);
System.out.println(compte.getSolde());   // 150.0`,
        js: R`class CompteBancaire {
  #solde;                              // # : champ réellement privé
  constructor(titulaire, solde = 0) {
    this.titulaire = titulaire;
    this.#solde = solde;
  }
  deposer(montant) {
    if (montant <= 0) throw new RangeError("montant invalide");
    this.#solde += montant;
  }
  retirer(montant) {
    if (montant > this.#solde) throw new Error("solde insuffisant");
    this.#solde -= montant;
  }
  get solde() { return this.#solde; }  // lecture : compte.solde
}

const compte = new CompteBancaire("Awa", 100);
compte.deposer(50);
console.log(compte.solde);   // 150`,
        ts: R`class CompteBancaire {
  constructor(public readonly titulaire: string, private solde = 0) {}  // champs déclarés dans le constructeur

  deposer(montant: number): void {
    if (montant <= 0) throw new RangeError("montant invalide");
    this.solde += montant;
  }
  getSolde(): number { return this.solde; }
}`,
        kt: R`class CompteBancaire(val titulaire: String, solde: Double = 0.0) {
    var solde = solde
        private set                 // lisible partout, modifiable seulement ici

    fun deposer(montant: Double) {
        require(montant > 0) { "montant invalide" }
        solde += montant
    }

    fun retirer(montant: Double) {
        check(montant <= solde) { "solde insuffisant" }
        solde -= montant
    }
}

val compte = CompteBancaire("Awa", 100.0)   // pas de new en Kotlin
compte.deposer(50.0)
println(compte.solde)`,
        cs: R`public class CompteBancaire
{
    public string Titulaire { get; }              // propriété en lecture seule
    public decimal Solde { get; private set; }    // lecture publique, écriture privée

    public CompteBancaire(string titulaire, decimal solde = 0)
    {
        Titulaire = titulaire;
        Solde = solde;
    }

    public void Deposer(decimal montant)
    {
        if (montant <= 0) throw new ArgumentException("montant invalide");
        Solde += montant;
    }
}

var compte = new CompteBancaire("Awa", 100);
compte.Deposer(50);
Console.WriteLine(compte.Solde);`,
        go: R`// Go n'a pas de classes : une struct + des méthodes attachées à ce type.
type CompteBancaire struct {
	Titulaire string    // Majuscule : exporté (public)
	solde     float64   // minuscule : privé au paquet
}

func NouveauCompte(titulaire string, solde float64) *CompteBancaire {   // « constructeur » par convention
	return &CompteBancaire{Titulaire: titulaire, solde: solde}
}

func (c *CompteBancaire) Deposer(montant float64) error {   // (c *CompteBancaire) : le receveur
	if montant <= 0 {
		return errors.New("montant invalide")
	}
	c.solde += montant
	return nil
}

func (c *CompteBancaire) Solde() float64 { return c.solde }`,
        rs: R`pub struct CompteBancaire {
    pub titulaire: String,
    solde: f64,               // privé au module
}

impl CompteBancaire {
    pub fn new(titulaire: &str, solde: f64) -> Self {      // constructeur par convention
        CompteBancaire { titulaire: titulaire.to_string(), solde }
    }

    pub fn deposer(&mut self, montant: f64) -> Result<(), String> {   // &mut self : modifie l'objet
        if montant <= 0.0 { return Err("montant invalide".into()); }
        self.solde += montant;
        Ok(())
    }

    pub fn solde(&self) -> f64 { self.solde }               // &self : lecture seule
}

let mut compte = CompteBancaire::new("Awa", 100.0);
compte.deposer(50.0).unwrap();`,
        c: R`/* C n'a pas de classes : une struct pour les données, des fonctions qui la reçoivent. */
typedef struct {
    char titulaire[50];
    double solde;
} CompteBancaire;

int compte_deposer(CompteBancaire *c, double montant) {
    if (montant <= 0) return -1;
    c->solde += montant;          // -> : accès à un champ via un pointeur
    return 0;
}

CompteBancaire compte = {"Awa", 100};
compte_deposer(&compte, 50);`,
        cpp: R`class CompteBancaire {
public:
    CompteBancaire(std::string titulaire, double solde = 0)
        : titulaire_(std::move(titulaire)), solde_(solde) {}   // liste d'initialisation

    void deposer(double montant) {
        if (montant <= 0) throw std::invalid_argument("montant invalide");
        solde_ += montant;
    }
    double solde() const { return solde_; }    // const : ne modifie pas l'objet

private:
    std::string titulaire_;
    double solde_;
};

CompteBancaire compte("Awa", 100);   // objet sur la pile, pas besoin de new
compte.deposer(50);`,
        dart: R`class CompteBancaire {
  final String titulaire;
  double _solde;                       // _ : privé à la bibliothèque (fichier)

  CompteBancaire(this.titulaire, [this._solde = 0]);

  void deposer(double montant) {
    if (montant <= 0) throw ArgumentError('montant invalide');
    _solde += montant;
  }

  double get solde => _solde;          // accesseur
}

final compte = CompteBancaire('Awa', 100);
compte.deposer(50);
print(compte.solde);`,
      },
      donnees: {
        py: R`from dataclasses import dataclass

@dataclass(frozen=True)        # frozen : non modifiable
class Point:
    x: float
    y: float

Point(1, 2) == Point(1, 2)     # True : compare le contenu
print(Point(1, 2))             # Point(x=1, y=2)`,
        java: R`public record Point(double x, double y) {}     // Java 16+

new Point(1, 2).equals(new Point(1, 2));    // true
System.out.println(new Point(1, 2));        // Point[x=1.0, y=2.0]`,
        js: R`// Pas d'équivalent natif : un objet littéral gelé
const p = Object.freeze({ x: 1, y: 2 });
// L'égalité de contenu doit être écrite à la main (ou avec une bibliothèque).`,
        ts: R`type Point = { readonly x: number; readonly y: number };
const p: Point = { x: 1, y: 2 };`,
        kt: R`data class Point(val x: Double, val y: Double)

Point(1.0, 2.0) == Point(1.0, 2.0)   // true
val p2 = Point(1.0, 2.0).copy(y = 5.0)  // copie modifiée`,
        cs: R`public record Point(double X, double Y);       // C# 9+

new Point(1, 2) == new Point(1, 2);          // true
var p2 = new Point(1, 2) with { Y = 5 };     // copie modifiée`,
        go: R`type Point struct{ X, Y float64 }

Point{1, 2} == Point{1, 2}     // true : les structs simples se comparent champ par champ`,
        rs: R`#[derive(Debug, Clone, Copy, PartialEq)]   // le compilateur génère égalité, copie, affichage
struct Point { x: f64, y: f64 }

assert_eq!(Point { x: 1.0, y: 2.0 }, Point { x: 1.0, y: 2.0 });
println!("{:?}", Point { x: 1.0, y: 2.0 });`,
        c: R`typedef struct { double x, y; } Point;
/* Pas d'opérateur == sur les structs en C : on compare champ par champ. */
bool point_egal(Point a, Point b) { return a.x == b.x && a.y == b.y; }`,
        cpp: R`struct Point {
    double x, y;
    bool operator==(const Point&) const = default;   // C++20 : égalité générée
};`,
        dart: R`// Dart 3 : les records
final p = (x: 1, y: 2);
print(p == (x: 1, y: 2));   // true`,
      },
    },
    notes: {
      encapsulation: {
        py: R`**Python** n'interdit rien : un attribut commençant par ´_´ est « privé par convention ». ´@property´ permet d'exposer une lecture sans écriture.`,
        java: R`**Java** : ´private´ (la classe seule), rien (le paquet), ´protected´ (paquet + sous-classes), ´public´ (tout le monde). Par défaut, mettez ´private´.`,
        js: R`**JavaScript** : les champs préfixés par ´#´ sont réellement privés (ES2022).`,
        go: R`**Go** : la visibilité dépend de la **première lettre** : Majuscule = exporté hors du paquet, minuscule = privé au paquet.`,
        rs: R`**Rust** : tout est privé par défaut ; ´pub´ rend visible hors du module.`,
        c: R`**C** : on obtient l'encapsulation en ne publiant dans le fichier ´.h´ qu'une déclaration opaque (´typedef struct Compte Compte;´) et des fonctions ; les champs restent cachés dans le ´.c´.`,
      },
    },
  });

  // =====================================================================
  RD.notion({
    id: 'heritage', ordre: 14, icone: '🧬', titre: 'Héritage, interfaces et polymorphisme', cats: [],
    resume: 'Spécialiser une classe, définir un contrat commun, traiter des objets différents de la même façon ; composition.',
    md: R`
### Le polymorphisme : une même question, des réponses différentes
On veut calculer l'aire de formes variées : cercles, rectangles, triangles. Plutôt qu'un énorme ´if (type == "cercle") … else if …´, on demande à **chaque forme** de calculer **sa propre** aire. Le code appelant ne connaît que le **contrat** commun : « une forme sait donner son aire ».

@@code interface@@

C'est le **polymorphisme** (« plusieurs formes ») : une même instruction ´forme.aire()´ exécute un code différent selon l'objet réel. Ajouter une nouvelle forme (un hexagone) ne demande **aucune modification** du code qui fait la somme : on ajoute juste une classe.

### Interface : un contrat
Une **interface** (ou *trait* en Rust, *protocol* en Swift/Python) liste des méthodes **sans** les implémenter. Toute classe qui l'implémente **promet** de fournir ces méthodes.

### Héritage : « est un »
L'**héritage** permet à une classe (fille) de **reprendre** tout ce qu'a une autre classe (mère) et d'y ajouter ou de **redéfinir** des comportements. Un ´ChienGuide´ **est un** ´Chien´.

@@code heritage@@

>! **L'héritage est souvent sur-utilisé.** Il crée un lien très fort entre classes : modifier la mère peut casser toutes les filles. Il n'est adapté que pour une vraie relation « **est un** » stable.

### Composition : « a un »
La plupart du temps, on préfère la **composition** : un objet **contient** d'autres objets et leur délègue du travail. Une ´Voiture´ **a un** ´Moteur´ ; elle n'**est pas** un moteur.

@@code composition@@

>* **Préférez la composition à l'héritage**, et programmez contre des **interfaces**, pas des classes concrètes. Votre code dépend alors d'un contrat stable (´Stockage´) et l'on peut brancher n'importe quelle implémentation (fichier, base de données, mémoire pour les tests).

>+ - Polymorphisme : ´objet.methode()´ exécute la version propre à l'objet réel.
> - Interface = contrat ; héritage = « est un » ; composition = « a un ».
> - Composition et interfaces d'abord, héritage avec parcimonie.
`,
    code: {
      interface: {
        py: R`from abc import ABC, abstractmethod
import math

class Forme(ABC):
    @abstractmethod
    def aire(self) -> float: ...

class Cercle(Forme):
    def __init__(self, r): self.r = r
    def aire(self): return math.pi * self.r ** 2

class Rectangle(Forme):
    def __init__(self, l, h): self.l, self.h = l, h
    def aire(self): return self.l * self.h

formes = [Cercle(1), Rectangle(2, 3)]
total = sum(f.aire() for f in formes)     # chacune calcule à sa façon`,
        java: R`interface Forme {
    double aire();
}

record Cercle(double r) implements Forme {
    public double aire() { return Math.PI * r * r; }
}

record Rectangle(double l, double h) implements Forme {
    public double aire() { return l * h; }
}

List<Forme> formes = List.of(new Cercle(1), new Rectangle(2, 3));
double total = 0;
for (Forme f : formes) total += f.aire();`,
        js: R`// JavaScript n'a pas d'interfaces : il suffit que chaque objet ait la méthode (« duck typing »).
class Cercle { constructor(r) { this.r = r; } aire() { return Math.PI * this.r ** 2; } }
class Rectangle { constructor(l, h) { this.l = l; this.h = h; } aire() { return this.l * this.h; } }

const formes = [new Cercle(1), new Rectangle(2, 3)];
const total = formes.reduce((s, f) => s + f.aire(), 0);`,
        ts: R`interface Forme {
  aire(): number;
}
class Cercle implements Forme {
  constructor(private r: number) {}
  aire() { return Math.PI * this.r ** 2; }
}
class Rectangle implements Forme {
  constructor(private l: number, private h: number) {}
  aire() { return this.l * this.h; }
}
const formes: Forme[] = [new Cercle(1), new Rectangle(2, 3)];`,
        kt: R`interface Forme { fun aire(): Double }

class Cercle(val r: Double) : Forme {
    override fun aire() = Math.PI * r * r
}
class Rectangle(val l: Double, val h: Double) : Forme {
    override fun aire() = l * h
}

val total = listOf(Cercle(1.0), Rectangle(2.0, 3.0)).sumOf { it.aire() }`,
        cs: R`interface IForme { double Aire(); }

record Cercle(double R) : IForme { public double Aire() => Math.PI * R * R; }
record Rectangle(double L, double H) : IForme { public double Aire() => L * H; }

var formes = new List<IForme> { new Cercle(1), new Rectangle(2, 3) };
double total = formes.Sum(f => f.Aire());`,
        go: R`type Forme interface {
	Aire() float64
}

type Cercle struct{ R float64 }
type Rectangle struct{ L, H float64 }

func (c Cercle) Aire() float64    { return math.Pi * c.R * c.R }
func (r Rectangle) Aire() float64 { return r.L * r.H }
// Pas de « implements » en Go : avoir les bonnes méthodes suffit.

formes := []Forme{Cercle{1}, Rectangle{2, 3}}
total := 0.0
for _, f := range formes {
	total += f.Aire()
}`,
        rs: R`trait Forme {
    fn aire(&self) -> f64;
}

struct Cercle { r: f64 }
struct Rectangle { l: f64, h: f64 }

impl Forme for Cercle { fn aire(&self) -> f64 { std::f64::consts::PI * self.r * self.r } }
impl Forme for Rectangle { fn aire(&self) -> f64 { self.l * self.h } }

let formes: Vec<Box<dyn Forme>> = vec![Box::new(Cercle { r: 1.0 }), Box::new(Rectangle { l: 2.0, h: 3.0 })];
let total: f64 = formes.iter().map(|f| f.aire()).sum();`,
        c: R`/* En C, le polymorphisme se fait « à la main » avec des pointeurs de fonctions. */
typedef struct Forme {
    double (*aire)(const struct Forme *self);
    double a, b;
} Forme;

double aire_cercle(const Forme *f) { return 3.14159 * f->a * f->a; }
double aire_rect(const Forme *f) { return f->a * f->b; }

Forme formes[] = {{aire_cercle, 1, 0}, {aire_rect, 2, 3}};
double total = 0;
for (int i = 0; i < 2; i++) total += formes[i].aire(&formes[i]);`,
        cpp: R`struct Forme {
    virtual double aire() const = 0;   // méthode virtuelle pure : classe abstraite
    virtual ~Forme() = default;
};
struct Cercle : Forme {
    double r;
    explicit Cercle(double r) : r(r) {}
    double aire() const override { return 3.14159 * r * r; }
};
struct Rectangle : Forme {
    double l, h;
    Rectangle(double l, double h) : l(l), h(h) {}
    double aire() const override { return l * h; }
};

std::vector<std::unique_ptr<Forme>> formes;
formes.push_back(std::make_unique<Cercle>(1));
formes.push_back(std::make_unique<Rectangle>(2, 3));`,
        dart: R`abstract interface class Forme {
  double aire();
}

class Cercle implements Forme {
  final double r;
  Cercle(this.r);
  @override
  double aire() => 3.14159 * r * r;
}

class Rectangle implements Forme {
  final double l, h;
  Rectangle(this.l, this.h);
  @override
  double aire() => l * h;
}

final total = <Forme>[Cercle(1), Rectangle(2, 3)].fold(0.0, (s, f) => s + f.aire());`,
      },
      heritage: {
        py: R`class Animal:
    def __init__(self, nom): self.nom = nom
    def parler(self): return "..."

class Chien(Animal):                 # Chien hérite d'Animal
    def parler(self): return "Wouf"  # redéfinition

class ChienGuide(Chien):
    def __init__(self, nom, maitre):
        super().__init__(nom)        # appelle le constructeur parent
        self.maitre = maitre`,
        java: R`class Animal {
    protected final String nom;
    Animal(String nom) { this.nom = nom; }
    String parler() { return "..."; }
}

class Chien extends Animal {
    Chien(String nom) { super(nom); }
    @Override
    String parler() { return "Wouf"; }
}`,
        js: R`class Animal {
  constructor(nom) { this.nom = nom; }
  parler() { return "..."; }
}
class Chien extends Animal {
  parler() { return "Wouf"; }
}`,
        kt: R`open class Animal(val nom: String) {     // open : héritable (fermé par défaut)
    open fun parler() = "..."
}
class Chien(nom: String) : Animal(nom) {
    override fun parler() = "Wouf"
}`,
        cs: R`class Animal
{
    public string Nom { get; }
    public Animal(string nom) => Nom = nom;
    public virtual string Parler() => "...";
}
class Chien : Animal
{
    public Chien(string nom) : base(nom) { }
    public override string Parler() => "Wouf";
}`,
        go: R`// Go n'a pas d'héritage : on « embarque » une struct dans une autre.
type Animal struct{ Nom string }
func (a Animal) Decrire() string { return "Je suis " + a.Nom }

type Chien struct {
	Animal            // embarqué : Chien récupère Nom et Decrire()
	Race string
}`,
        rs: R`// Rust n'a pas d'héritage de structures : traits (avec méthodes par défaut) et composition.
trait Animal {
    fn nom(&self) -> String;
    fn parler(&self) -> String { "...".into() }   // implémentation par défaut
}
struct Chien { nom: String }
impl Animal for Chien {
    fn nom(&self) -> String { self.nom.clone() }
    fn parler(&self) -> String { "Wouf".into() }
}`,
        cpp: R`class Animal {
public:
    explicit Animal(std::string nom) : nom(std::move(nom)) {}
    virtual std::string parler() const { return "..."; }
    virtual ~Animal() = default;     // destructeur virtuel : indispensable avec l'héritage
protected:
    std::string nom;
};
class Chien : public Animal {
public:
    using Animal::Animal;            // reprend le constructeur
    std::string parler() const override { return "Wouf"; }
};`,
        dart: R`class Animal {
  final String nom;
  Animal(this.nom);
  String parler() => '...';
}
class Chien extends Animal {
  Chien(super.nom);
  @override
  String parler() => 'Wouf';
}`,
      },
      composition: {
        py: R`class Moteur:
    def demarrer(self): return "vroum"

class Voiture:
    def __init__(self, moteur: Moteur):   # la voiture A un moteur (injecté)
        self.moteur = moteur
    def demarrer(self):
        return self.moteur.demarrer()     # délégation`,
        java: R`interface Stockage { void sauver(String cle, String valeur); }

class ServiceClients {
    private final Stockage stockage;              // A un stockage
    ServiceClients(Stockage stockage) {           // injection par le constructeur
        this.stockage = stockage;
    }
    void inscrire(String email) { stockage.sauver(email, "inscrit"); }
}
// En production : new ServiceClients(new StockagePostgres())
// En test       : new ServiceClients(new StockageEnMemoire())`,
        js: R`class ServiceClients {
  constructor(stockage) { this.stockage = stockage; }   // n'importe quel objet avec sauver()
  inscrire(email) { this.stockage.sauver(email, "inscrit"); }
}
const service = new ServiceClients(new Map());   // pour un test : une simple Map ?`,
        kt: R`interface Stockage { fun sauver(cle: String, valeur: String) }

class ServiceClients(private val stockage: Stockage) {
    fun inscrire(email: String) = stockage.sauver(email, "inscrit")
}`,
        cs: R`public interface IStockage { void Sauver(string cle, string valeur); }

public class ServiceClients(IStockage stockage)     // constructeur principal (C# 12)
{
    public void Inscrire(string email) => stockage.Sauver(email, "inscrit");
}`,
        go: R`type Stockage interface{ Sauver(cle, valeur string) error }

type ServiceClients struct{ stockage Stockage }

func (s *ServiceClients) Inscrire(email string) error {
	return s.stockage.Sauver(email, "inscrit")
}`,
        rs: R`trait Stockage { fn sauver(&mut self, cle: &str, valeur: &str); }

struct ServiceClients<S: Stockage> { stockage: S }

impl<S: Stockage> ServiceClients<S> {
    fn inscrire(&mut self, email: &str) { self.stockage.sauver(email, "inscrit"); }
}`,
        cpp: R`class ServiceClients {
public:
    explicit ServiceClients(Stockage& s) : stockage(s) {}
    void inscrire(const std::string& email) { stockage.sauver(email, "inscrit"); }
private:
    Stockage& stockage;
};`,
        dart: R`abstract interface class Stockage { void sauver(String cle, String valeur); }

class ServiceClients {
  final Stockage stockage;
  ServiceClients(this.stockage);
  void inscrire(String email) => stockage.sauver(email, 'inscrit');
}`,
        c: R`typedef struct { Moteur moteur; int nb_portes; } Voiture;   /* une struct contient une autre struct */`,
      },
    },
  });

  // =====================================================================
  RD.notion({
    id: 'lambdas', ordre: 15, icone: 'λ', titre: 'Fonctions anonymes, map, filter, reduce', cats: ['fonctions'],
    resume: 'Passer une fonction en paramètre ; transformer, filtrer et agréger une collection sans boucle explicite.',
    md: R`
Dans les langages modernes, une **fonction est une valeur** comme une autre : on peut la ranger dans une variable, la **passer en paramètre** à une autre fonction, ou la renvoyer. Une **fonction anonyme** (ou *lambda*) est une petite fonction écrite sur place, sans nom.

@@code lambda@@

### Les trois opérations reines
Presque tous les traitements de listes se ramènent à une combinaison de :

| Opération | Rôle | Exemple |
|---|---|---|
| **map** (transformer) | applique une fonction à **chaque** élément, renvoie une liste de **même taille** | les prix TTC à partir des prix HT |
| **filter** (filtrer) | garde les éléments qui **vérifient une condition** | les produits en stock |
| **reduce** / fold (agréger) | combine tous les éléments en **une seule valeur** | le total du panier |

@@code mapfilter@@

Comparez avec la version en boucle : on décrit **ce qu'on veut** (« les prix TTC des produits en stock, additionnés ») plutôt que **comment le faire** (variable temporaire, indice, ajout). C'est le style **déclaratif**.

>* - Utilisez ´map´/´filter´ quand ils rendent le code **plus clair**. Une boucle simple reste parfaitement acceptable, surtout si le traitement a plusieurs étapes ou des ´break´.
> - Les fonctions passées à ´map´ et ´filter´ doivent être **pures** (pas de modification extérieure).
> - Ne chaînez pas 8 opérations sur une ligne : nommez les étapes intermédiaires.

### Trier avec une fonction
Le tri est l'usage le plus courant des lambdas : on passe la règle de comparaison (ou la **clé** de tri).

@@code tri@@

### Les fermetures (closures)
Une lambda peut **capturer** des variables de l'endroit où elle est créée. Cela permet de fabriquer des fonctions sur mesure :

@@code closure@@

>+ - Une fonction est une valeur : on peut la passer et la renvoyer.
> - ´map´ transforme, ´filter´ sélectionne, ´reduce´ agrège.
> - Une lambda peut capturer son environnement (fermeture).
`,
    code: {
      lambda: {
        py: R`carre = lambda x: x * x          # lambda : une seule expression
print(carre(5))                    # 25

def appliquer(f, valeur):          # une fonction qui reçoit une fonction
    return f(valeur)

appliquer(carre, 3)                # 9
appliquer(lambda x: x + 1, 3)      # 4`,
        java: R`Function<Integer, Integer> carre = x -> x * x;   // java.util.function
System.out.println(carre.apply(5));               // 25

static int appliquer(Function<Integer, Integer> f, int v) { return f.apply(v); }
appliquer(x -> x + 1, 3);                          // 4
Runnable action = () -> System.out.println("go");  // sans paramètre, sans retour`,
        js: R`const carre = (x) => x * x;
console.log(carre(5));                 // 25
const appliquer = (f, v) => f(v);
appliquer((x) => x + 1, 3);            // 4
setTimeout(() => console.log("plus tard"), 1000);   // usage très courant : les rappels`,
        ts: R`const carre = (x: number): number => x * x;
const appliquer = (f: (n: number) => number, v: number) => f(v);`,
        kt: R`val carre = { x: Int -> x * x }
println(carre(5))
fun appliquer(f: (Int) -> Int, v: Int) = f(v)
appliquer({ it + 1 }, 3)            // it : nom implicite du paramètre unique
appliquer(3) { it + 1 }             // si la lambda est le dernier paramètre, elle sort des parenthèses`,
        cs: R`Func<int, int> carre = x => x * x;
Console.WriteLine(carre(5));
static int Appliquer(Func<int, int> f, int v) => f(v);
Appliquer(x => x + 1, 3);
Action dire = () => Console.WriteLine("go");`,
        go: R`carre := func(x int) int { return x * x }
fmt.Println(carre(5))

func appliquer(f func(int) int, v int) int { return f(v) }
appliquer(func(x int) int { return x + 1 }, 3)`,
        rs: R`let carre = |x: i32| x * x;           // fermeture
println!("{}", carre(5));
fn appliquer<F: Fn(i32) -> i32>(f: F, v: i32) -> i32 { f(v) }
appliquer(|x| x + 1, 3);`,
        c: R`/* C n'a pas de lambdas, mais des pointeurs de fonctions */
int carre(int x) { return x * x; }
int appliquer(int (*f)(int), int v) { return f(v); }
appliquer(carre, 3);    // 9`,
        cpp: R`auto carre = [](int x) { return x * x; };
std::cout << carre(5) << "\n";
auto appliquer = [](std::function<int(int)> f, int v) { return f(v); };
appliquer([](int x) { return x + 1; }, 3);`,
        dart: R`final carre = (int x) => x * x;
print(carre(5));
int appliquer(int Function(int) f, int v) => f(v);
appliquer((x) => x + 1, 3);`,
      },
      mapfilter: {
        py: R`produits = [{"nom": "stylo", "prix": 2.0, "stock": 10},
            {"nom": "cahier", "prix": 4.5, "stock": 0},
            {"nom": "règle", "prix": 1.5, "stock": 3}]

en_stock = [p for p in produits if p["stock"] > 0]          # filter
prix_ttc = [p["prix"] * 1.2 for p in en_stock]              # map
total = sum(prix_ttc)                                       # reduce : 4.2
# Les compréhensions de liste sont la façon « pythonique » ; map() et filter() existent aussi.`,
        java: R`double total = produits.stream()
        .filter(p -> p.stock() > 0)        // garde ceux en stock
        .mapToDouble(p -> p.prix() * 1.2)  // transforme en prix TTC
        .sum();                            // agrège
List<String> noms = produits.stream().map(Produit::nom).toList();`,
        js: R`const total = produits
  .filter((p) => p.stock > 0)
  .map((p) => p.prix * 1.2)
  .reduce((somme, x) => somme + x, 0);    // 0 : valeur de départ`,
        kt: R`val total = produits
    .filter { it.stock > 0 }
    .map { it.prix * 1.2 }
    .sum()
val noms = produits.map { it.nom }`,
        cs: R`double total = produits            // LINQ
    .Where(p => p.Stock > 0)
    .Select(p => p.Prix * 1.2)
    .Sum();
var noms = produits.Select(p => p.Nom).ToList();`,
        go: R`// Go privilégie les boucles explicites (pas de map/filter dans la bibliothèque standard)
total := 0.0
for _, p := range produits {
	if p.Stock > 0 {
		total += p.Prix * 1.2
	}
}`,
        rs: R`let total: f64 = produits.iter()
    .filter(|p| p.stock > 0)
    .map(|p| p.prix * 1.2)
    .sum();
let noms: Vec<&str> = produits.iter().map(|p| p.nom.as_str()).collect();
// Les itérateurs Rust sont « paresseux » et aussi rapides qu'une boucle écrite à la main.`,
        c: R`/* En C, on écrit la boucle. */
double total = 0;
for (int i = 0; i < n; i++)
    if (produits[i].stock > 0) total += produits[i].prix * 1.2;`,
        cpp: R`double total = 0;
for (const auto& p : produits) if (p.stock > 0) total += p.prix * 1.2;
// C++20 (ranges) :
auto prix = produits | std::views::filter([](auto& p) { return p.stock > 0; })
                     | std::views::transform([](auto& p) { return p.prix * 1.2; });`,
        dart: R`final total = produits
    .where((p) => p.stock > 0)
    .map((p) => p.prix * 1.2)
    .fold(0.0, (s, x) => s + x);`,
      },
      tri: {
        py: R`eleves = [("Awa", 15), ("Léo", 12), ("Ines", 18)]
eleves.sort(key=lambda e: e[1], reverse=True)   # par note décroissante
meilleur = max(eleves, key=lambda e: e[1])`,
        java: R`eleves.sort(Comparator.comparingInt(Eleve::note).reversed()
                     .thenComparing(Eleve::nom));    // puis par nom en cas d'égalité`,
        js: R`eleves.sort((a, b) => b.note - a.note || a.nom.localeCompare(b.nom));`,
        kt: R`val tries = eleves.sortedWith(compareByDescending<Eleve> { it.note }.thenBy { it.nom })
val meilleur = eleves.maxBy { it.note }`,
        cs: R`var tries = eleves.OrderByDescending(e => e.Note).ThenBy(e => e.Nom).ToList();`,
        go: R`sort.Slice(eleves, func(i, j int) bool { return eleves[i].Note > eleves[j].Note })`,
        rs: R`eleves.sort_by(|a, b| b.note.cmp(&a.note).then(a.nom.cmp(&b.nom)));`,
        c: R`int par_note(const void *a, const void *b) {
    return ((const Eleve *)b)->note - ((const Eleve *)a)->note;
}
qsort(eleves, n, sizeof(Eleve), par_note);`,
        cpp: R`std::sort(eleves.begin(), eleves.end(),
          [](const Eleve& a, const Eleve& b) { return a.note > b.note; });`,
        dart: R`eleves.sort((a, b) => b.note.compareTo(a.note));`,
      },
      closure: {
        py: R`def multiplicateur(n):
    return lambda x: x * n     # la lambda « se souvient » de n

double, triple = multiplicateur(2), multiplicateur(3)
double(5), triple(5)           # 10, 15`,
        java: R`static Function<Integer, Integer> multiplicateur(int n) {
    return x -> x * n;          // n doit être « effectivement final »
}`,
        js: R`const multiplicateur = (n) => (x) => x * n;
const double = multiplicateur(2);
double(5);   // 10`,
        kt: R`fun multiplicateur(n: Int): (Int) -> Int = { x -> x * n }`,
        cs: R`static Func<int, int> Multiplicateur(int n) => x => x * n;`,
        go: R`func multiplicateur(n int) func(int) int {
	return func(x int) int { return x * n }
}`,
        rs: R`fn multiplicateur(n: i32) -> impl Fn(i32) -> i32 {
    move |x| x * n        // move : la fermeture prend possession de n
}`,
        cpp: R`auto multiplicateur(int n) {
    return [n](int x) { return x * n; };   // [n] : capture n par copie
}`,
        dart: R`int Function(int) multiplicateur(int n) => (x) => x * n;`,
        c: R`/* Pas de fermetures en C : on passe le contexte explicitement (souvent un void *). */`,
      },
    },
  });

  // =====================================================================
  RD.notion({
    id: 'fichiers', ordre: 16, icone: '📄', titre: 'Lire et écrire des fichiers', cats: [],
    resume: 'Ouvrir, lire ligne par ligne, écrire, encodage, chemins, CSV et JSON.',
    md: R`
Les variables disparaissent quand le programme s'arrête. Pour **conserver** des données (paramètres, sauvegardes, journaux, exports), on les écrit dans des **fichiers** (ou une base de données, voir le parcours SQL).

### Lire et écrire un fichier texte
@@code texte@@

>! **L'encodage.** Un fichier texte est une suite d'octets ; l'**encodage** dit comment les transformer en caractères. Aujourd'hui, utilisez **toujours UTF-8** et précisez-le : sinon, sous Windows, les accents peuvent devenir ´Ã©´.

>! **Les chemins.** ´C:\Users\awa\notes.txt´ (Windows) et ´/home/awa/notes.txt´ (Linux, macOS) ne s'écrivent pas pareil. Utilisez les outils de chemin du langage (´pathlib´, ´Path.of´, ´path.join´, ´filepath.Join´…) plutôt que de coller des ´/´ à la main. Un chemin **relatif** (´donnees/notes.txt´) part du **dossier courant** d'exécution, pas forcément du dossier du programme.

### Les formats structurés : CSV et JSON
- **CSV** : un tableau, une ligne par enregistrement, des valeurs séparées par des virgules (ou des points-virgules en France). Lisible dans un tableur.
- **JSON** : des objets et des listes imbriqués (´{"nom": "Awa", "notes": [12, 15]}´). C'est le format d'échange des **API Web**.

@@code json@@

>* - Lisez les gros fichiers **ligne par ligne** au lieu de tout charger en mémoire.
> - Ne construisez jamais un CSV ou un JSON « à la main » avec des ´+´ : utilisez la bibliothèque prévue, qui gère guillemets, virgules et caractères spéciaux.
> - Fermez toujours vos fichiers (´with´, ´try-with-resources´, ´use´, ´using´, ´defer´).
> - Ne faites jamais confiance au contenu d'un fichier venant de l'extérieur : validez-le.

>+ - Ouvrir, lire/écrire, fermer : toujours en UTF-8.
> - Chemins : utilisez les outils du langage.
> - CSV pour les tableaux, JSON pour les données structurées et les API.
`,
    code: {
      texte: {
        py: R`from pathlib import Path

Path("notes.txt").write_text("Awa;15\nLéo;12\n", encoding="utf-8")   # écrire

with open("notes.txt", encoding="utf-8") as f:     # lire ligne par ligne
    for ligne in f:
        nom, note = ligne.strip().split(";")
        print(nom, int(note))

with open("journal.txt", "a", encoding="utf-8") as f:   # "a" : ajouter à la fin
    f.write("nouvelle entrée\n")`,
        java: R`Path p = Path.of("notes.txt");
Files.writeString(p, "Awa;15\nLéo;12\n", StandardCharsets.UTF_8);

for (String ligne : Files.readAllLines(p, StandardCharsets.UTF_8)) {
    String[] parts = ligne.split(";");
    System.out.println(parts[0] + " " + Integer.parseInt(parts[1]));
}
// Gros fichier : try (Stream<String> lignes = Files.lines(p)) { ... }`,
        js: R`// Node.js
const fs = require("fs");
fs.writeFileSync("notes.txt", "Awa;15\nLéo;12\n", "utf8");
const lignes = fs.readFileSync("notes.txt", "utf8").trim().split("\n");
for (const ligne of lignes) {
  const [nom, note] = ligne.split(";");
  console.log(nom, Number(note));
}
fs.appendFileSync("journal.txt", "nouvelle entrée\n");`,
        ts: R`import { readFile, writeFile } from "node:fs/promises";
await writeFile("notes.txt", "Awa;15\n", "utf8");
const contenu: string = await readFile("notes.txt", "utf8");`,
        kt: R`val f = File("notes.txt")
f.writeText("Awa;15\nLéo;12\n")                 // UTF-8 par défaut
f.forEachLine { ligne ->
    val (nom, note) = ligne.split(";")
    println("$nom ${D}{note.toInt()}")
}
File("journal.txt").appendText("nouvelle entrée\n")`,
        cs: R`File.WriteAllText("notes.txt", "Awa;15\nLéo;12\n");     // UTF-8 par défaut
foreach (var ligne in File.ReadLines("notes.txt"))      // paresseux : ligne par ligne
{
    var parts = ligne.Split(';');
    Console.WriteLine(${D}"{parts[0]} {int.Parse(parts[1])}");
}
File.AppendAllText("journal.txt", "nouvelle entrée\n");`,
        go: R`err := os.WriteFile("notes.txt", []byte("Awa;15\nLéo;12\n"), 0644)
f, err := os.Open("notes.txt")
if err != nil {
	log.Fatal(err)
}
defer f.Close()
sc := bufio.NewScanner(f)
for sc.Scan() {
	parts := strings.Split(sc.Text(), ";")
	fmt.Println(parts[0], parts[1])
}`,
        rs: R`use std::fs;
use std::io::{BufRead, BufReader};

fs::write("notes.txt", "Awa;15\nLéo;12\n")?;
let f = fs::File::open("notes.txt")?;
for ligne in BufReader::new(f).lines() {
    let ligne = ligne?;
    let parts: Vec<&str> = ligne.split(';').collect();
    println!("{} {}", parts[0], parts[1]);
}`,
        c: R`FILE *f = fopen("notes.txt", "w");
if (!f) { perror("fopen"); return 1; }
fprintf(f, "Awa;15\nLéo;12\n");
fclose(f);

f = fopen("notes.txt", "r");
char nom[50]; int note;
while (fscanf(f, "%49[^;];%d\n", nom, &note) == 2) {   // 49 : jamais plus que la taille du tableau
    printf("%s %d\n", nom, note);
}
fclose(f);`,
        cpp: R`{
    std::ofstream out("notes.txt");
    out << "Awa;15\nLéo;12\n";
}   // fermé ici
std::ifstream in("notes.txt");
std::string ligne;
while (std::getline(in, ligne)) {
    auto pos = ligne.find(';');
    std::cout << ligne.substr(0, pos) << " " << std::stoi(ligne.substr(pos + 1)) << "\n";
}`,
        dart: R`import 'dart:io';
final f = File('notes.txt');
f.writeAsStringSync('Awa;15\nLéo;12\n');
for (final ligne in f.readAsLinesSync()) {
  final parts = ligne.split(';');
  print('${D}{parts[0]} ${D}{int.parse(parts[1])}');
}`,
      },
      json: {
        py: R`import json
eleve = {"nom": "Awa", "notes": [12, 15]}
texte = json.dumps(eleve, ensure_ascii=False)     # objet -> texte JSON
retour = json.loads(texte)                        # texte JSON -> objet
with open("eleve.json", "w", encoding="utf-8") as f:
    json.dump(eleve, f, ensure_ascii=False, indent=2)`,
        java: R`// Avec la bibliothèque Jackson (la plus utilisée) :
ObjectMapper mapper = new ObjectMapper();
String texte = mapper.writeValueAsString(eleve);
Eleve e = mapper.readValue(texte, Eleve.class);`,
        js: R`const eleve = { nom: "Awa", notes: [12, 15] };
const texte = JSON.stringify(eleve);          // '{"nom":"Awa","notes":[12,15]}'
const retour = JSON.parse(texte);
JSON.stringify(eleve, null, 2);               // avec indentation`,
        kt: R`// Avec kotlinx.serialization :
@Serializable data class Eleve(val nom: String, val notes: List<Int>)
val texte = Json.encodeToString(Eleve("Awa", listOf(12, 15)))
val e = Json.decodeFromString<Eleve>(texte)`,
        cs: R`using System.Text.Json;
var eleve = new Eleve("Awa", new[] { 12, 15 });
string texte = JsonSerializer.Serialize(eleve);
var retour = JsonSerializer.Deserialize<Eleve>(texte);`,
        go: R`type Eleve struct {
	Nom   string ${'`'}json:"nom"${'`'}      // étiquette : nom du champ dans le JSON
	Notes []int  ${'`'}json:"notes"${'`'}
}
octets, _ := json.Marshal(Eleve{"Awa", []int{12, 15}})
var e Eleve
err := json.Unmarshal(octets, &e)`,
        rs: R`// Avec la bibliothèque serde :
#[derive(Serialize, Deserialize)]
struct Eleve { nom: String, notes: Vec<i32> }
let texte = serde_json::to_string(&eleve)?;
let e: Eleve = serde_json::from_str(&texte)?;`,
        c: R`/* Pas de JSON dans la bibliothèque standard du C : on utilise par exemple cJSON ou jansson. */`,
        cpp: R`// Avec la bibliothèque nlohmann/json :
nlohmann::json j = {{"nom", "Awa"}, {"notes", {12, 15}}};
std::string texte = j.dump();
auto retour = nlohmann::json::parse(texte);`,
        dart: R`import 'dart:convert';
final eleve = {'nom': 'Awa', 'notes': [12, 15]};
final texte = jsonEncode(eleve);
final retour = jsonDecode(texte) as Map<String, dynamic>;`,
      },
    },
  });

  // =====================================================================
  RD.notion({
    id: 'modules', ordre: 17, icone: '📦', titre: 'Modules, paquets et dépendances', cats: [],
    resume: 'Découper un projet en fichiers, importer, utiliser des bibliothèques externes avec un gestionnaire de paquets.',
    md: R`
Un vrai projet compte des centaines de fichiers. On les organise en **modules** (un fichier ou un dossier qui regroupe du code lié) et on réutilise le travail des autres via des **bibliothèques** (dépendances), installées par un **gestionnaire de paquets**.

### Importer du code
@@code importer@@

### Les gestionnaires de paquets
| Langage | Gestionnaire | Fichier de dépendances | Dépôt public |
|---|---|---|---|
| Python | pip (ou uv, poetry) | ´requirements.txt´ / ´pyproject.toml´ | PyPI |
| JavaScript / TypeScript | npm (ou pnpm, yarn) | ´package.json´ + ´package-lock.json´ | npm |
| Java / Kotlin | Maven ou Gradle | ´pom.xml´ / ´build.gradle.kts´ | Maven Central |
| C# | dotnet / NuGet | ´.csproj´ | NuGet |
| Go | go modules | ´go.mod´ + ´go.sum´ | proxy.golang.org |
| Rust | cargo | ´Cargo.toml´ + ´Cargo.lock´ | crates.io |
| Dart / Flutter | pub | ´pubspec.yaml´ | pub.dev |
| C / C++ | vcpkg, Conan (ou paquets système) | ´vcpkg.json´ / ´conanfile.txt´ | — |

@@code installer@@

>? **Le fichier de verrouillage** (´package-lock.json´, ´Cargo.lock´, ´go.sum´, ´poetry.lock´) fige les **versions exactes** de toutes les dépendances (y compris les dépendances de vos dépendances). Il garantit que votre collègue et le serveur de production installent **exactement la même chose** que vous. Il se met dans Git.

### Versions sémantiques (SemVer)
Une version ´2.5.1´ se lit **MAJEURE.MINEURE.CORRECTIF** :
- **CORRECTIF** (2.5.**1** → 2.5.**2**) : corrections de bogues, rien ne casse ;
- **MINEURE** (2.**5** → 2.**6**) : nouvelles fonctionnalités compatibles ;
- **MAJEURE** (**2** → **3**) : changements incompatibles, il faudra adapter votre code.

>! **Chaque dépendance est un risque** : une bibliothèque abandonnée, une faille de sécurité, ou un paquet malveillant au nom presque identique à un paquet connu (*typosquatting*). Avant d'ajouter une dépendance : est-elle maintenue ? populaire ? en ai-je vraiment besoin ? Mettez régulièrement à jour et utilisez les outils d'audit (´npm audit´, ´pip-audit´, ´cargo audit´, Dependabot).

### Les environnements isolés
Deux projets peuvent exiger deux versions différentes d'une même bibliothèque. On isole donc les dépendances **par projet** : environnement virtuel Python (´python -m venv .venv´), dossier ´node_modules´ local, ou un **conteneur Docker** (parcours DevOps).

>+ - Module = un fichier ou dossier de code ; on l'importe.
> - Un gestionnaire de paquets installe les bibliothèques et note leurs versions.
> - Le fichier de verrouillage garantit des installations identiques partout.
> - SemVer : MAJEURE.MINEURE.CORRECTIF ; une majeure peut casser votre code.
`,
    code: {
      importer: {
        py: R`# fichier geometrie.py
def aire_cercle(r): return 3.14159 * r * r

# fichier main.py
from geometrie import aire_cercle      # importe une fonction
import math                            # module de la bibliothèque standard
print(aire_cercle(2), math.sqrt(16))`,
        java: R`// fichier src/main/java/fr/ecole/geometrie/Cercle.java
package fr.ecole.geometrie;
public class Cercle { /* ... */ }

// fichier ailleurs
import fr.ecole.geometrie.Cercle;
import java.util.List;`,
        js: R`// fichier geometrie.js (module ES)
export function aireCercle(r) { return Math.PI * r * r; }
export default class Cercle { /* ... */ }

// fichier main.js
import Cercle, { aireCercle } from "./geometrie.js";
import express from "express";        // paquet installé avec npm`,
        kt: R`// fichier geometrie/Cercle.kt
package fr.ecole.geometrie
fun aireCercle(r: Double) = Math.PI * r * r

// ailleurs
import fr.ecole.geometrie.aireCercle`,
        cs: R`// fichier Geometrie/Cercle.cs
namespace Ecole.Geometrie;
public static class Cercle { public static double Aire(double r) => Math.PI * r * r; }

// ailleurs
using Ecole.Geometrie;`,
        go: R`// fichier geometrie/cercle.go
package geometrie
func AireCercle(r float64) float64 { return math.Pi * r * r }   // Majuscule : exportée

// fichier main.go
import "monprojet/geometrie"
geometrie.AireCercle(2)`,
        rs: R`// fichier src/geometrie.rs
pub fn aire_cercle(r: f64) -> f64 { std::f64::consts::PI * r * r }

// fichier src/main.rs
mod geometrie;                 // déclare le module
use geometrie::aire_cercle;`,
        c: R`/* geometrie.h : les déclarations (l'interface) */
#ifndef GEOMETRIE_H
#define GEOMETRIE_H
double aire_cercle(double r);
#endif

/* geometrie.c : les définitions */
#include "geometrie.h"
double aire_cercle(double r) { return 3.14159 * r * r; }

/* main.c */
#include "geometrie.h"
/* Compilation : gcc main.c geometrie.c -o programme */`,
        cpp: R`// geometrie.hpp
#pragma once
namespace geo { double aireCercle(double r); }

// main.cpp
#include "geometrie.hpp"
#include <vector>          // bibliothèque standard : chevrons
geo::aireCercle(2);`,
        dart: R`// lib/geometrie.dart
double aireCercle(double r) => 3.14159 * r * r;

// bin/main.dart
import 'package:mon_projet/geometrie.dart';
import 'dart:math';`,
      },
      installer: {
        py: R`python -m venv .venv            # crée un environnement isolé
.venv\Scripts\activate          # Windows (source .venv/bin/activate sous Linux/macOS)
pip install requests
pip freeze > requirements.txt   # note les versions
pip install -r requirements.txt # réinstalle ailleurs`,
        java: R`<!-- pom.xml (Maven) -->
<dependency>
  <groupId>com.fasterxml.jackson.core</groupId>
  <artifactId>jackson-databind</artifactId>
  <version>2.17.0</version>
</dependency>
<!-- mvn package : télécharge, compile, teste, empaquette -->`,
        js: R`npm init -y                # crée package.json
npm install express        # dépendance de production
npm install -D vitest      # dépendance de développement (tests)
npm ci                     # installe EXACTEMENT ce que dit package-lock.json (serveurs, CI)`,
        kt: R`// build.gradle.kts
dependencies {
    implementation("io.ktor:ktor-server-core:2.3.12")
    testImplementation(kotlin("test"))
}
// ./gradlew build`,
        cs: R`dotnet new console -n MonApp
dotnet add package Newtonsoft.Json
dotnet build
dotnet run`,
        go: R`go mod init github.com/moi/monprojet
go get github.com/gin-gonic/gin@latest
go mod tidy              # ajoute ce qui manque, retire ce qui ne sert plus
go build ./...`,
        rs: R`cargo new monprojet
cargo add serde --features derive
cargo build --release
cargo run`,
        c: R`# Souvent via les paquets du système :
sudo apt install libcurl4-openssl-dev
gcc main.c -lcurl -o programme      # -l : lier la bibliothèque`,
        cpp: R`vcpkg install fmt
# CMakeLists.txt :
# find_package(fmt CONFIG REQUIRED)
# target_link_libraries(monapp PRIVATE fmt::fmt)`,
        dart: R`dart pub add http
dart pub get
# pubspec.yaml :
# dependencies:
#   http: ^1.2.0`,
      },
    },
  });

  // =====================================================================
  RD.notion({
    id: 'tests', ordre: 18, icone: '✅', titre: 'Tester son code', cats: [],
    resume: 'Tests unitaires, assertions, cas limites, Arrange-Act-Assert, frameworks de test de chaque langage.',
    md: R`
Un **test automatisé** est un petit programme qui vérifie qu'un autre programme fait ce qu'on attend. C'est exactement ce que fait cette plateforme quand vous cliquez sur **Tester** : elle appelle votre fonction avec des entrées connues et compare le résultat à la valeur attendue.

### Pourquoi tester ?
- **Trouver les bogues tôt**, quand ils sont faciles à corriger.
- **Modifier sans peur** : si on améliore le code (*refactoring*) et que les tests passent toujours, on n'a rien cassé.
- **Documenter** : un test montre concrètement comment utiliser une fonction.

### Un test unitaire
Il teste **une petite unité** (une fonction, une classe) isolément. On le structure en trois temps, **Arrange – Act – Assert** (préparer, agir, vérifier) :

@@code unitaire@@

### Quels cas tester ?
Ne testez pas seulement le cas « normal ». Les bogues se cachent dans les **cas limites** :

| Catégorie | Exemples |
|---|---|
| Cas normal | une liste de quelques nombres |
| Vide | liste vide, chaîne vide, 0 |
| Un seul élément | ´[5]´ |
| Limites | la valeur exacte d'un seuil (10 pour « ≥ 10 »), juste en dessous, juste au-dessus |
| Négatifs, très grands | ´-1´, ´2 147 483 647´ |
| Doublons, ordre | ´[3, 3, 3]´, liste déjà triée, triée à l'envers |
| Entrées invalides | ´null´, texte au lieu d'un nombre : une erreur claire est-elle levée ? |

>* **Écrire le test avant le code** (*TDD*, Test-Driven Development) : on écrit un test qui échoue (rouge), le code minimal qui le fait passer (vert), puis on nettoie le code (*refactor*). C'est une excellente discipline pour réfléchir à ce qu'on veut **avant** de coder.

### Les autres niveaux de tests
- **Tests d'intégration** : plusieurs composants ensemble (le code + une vraie base de données).
- **Tests de bout en bout** (*end-to-end*) : on pilote l'application comme un utilisateur (navigateur automatisé avec Playwright, Cypress).
- La **pyramide des tests** : beaucoup de tests unitaires (rapides), moins d'intégration, peu de bout en bout (lents et fragiles).

>* - Un test vérifie **une seule chose** et porte un **nom explicite** (´moyenne_liste_vide_leve_erreur´).
> - Les tests doivent être **rapides**, **indépendants** (l'ordre d'exécution ne compte pas) et **déterministes** (pas de hasard, pas d'heure courante).
> - Un bogue trouvé = d'abord un test qui le reproduit, ensuite la correction.
> - Lancez les tests automatiquement à chaque modification (intégration continue, parcours DevOps).

>+ - Arrange, Act, Assert.
> - Testez les cas limites : vide, un élément, seuils, négatifs, invalides.
> - Unitaires nombreux et rapides ; quelques tests d'intégration et de bout en bout.
`,
    code: {
      unitaire: {
        py: R`# fichier test_calcul.py — lancer avec : pytest
import pytest
from calcul import moyenne

def test_moyenne_cas_normal():
    notes = [10, 12, 14]          # Arrange
    resultat = moyenne(notes)     # Act
    assert resultat == 12         # Assert

def test_moyenne_un_element():
    assert moyenne([7]) == 7

def test_moyenne_liste_vide_leve_erreur():
    with pytest.raises(ValueError):
        moyenne([])

def test_moyenne_decimale():
    assert moyenne([1, 2]) == pytest.approx(1.5)   # comparaison de flottants`,
        java: R`// JUnit 5 — lancer avec : mvn test
import org.junit.jupiter.api.Test;
import static org.junit.jupiter.api.Assertions.*;

class CalculTest {
    @Test
    void moyenneCasNormal() {
        int[] notes = {10, 12, 14};
        double resultat = Calcul.moyenne(notes);
        assertEquals(12.0, resultat, 1e-9);     // tolérance pour les flottants
    }

    @Test
    void moyenneListeVideLeveErreur() {
        assertThrows(IllegalArgumentException.class, () -> Calcul.moyenne(new int[0]));
    }
}`,
        js: R`// Vitest ou Jest — lancer avec : npx vitest
import { describe, it, expect } from "vitest";
import { moyenne } from "./calcul.js";

describe("moyenne", () => {
  it("calcule la moyenne d'une liste", () => {
    expect(moyenne([10, 12, 14])).toBe(12);
  });
  it("lève une erreur sur une liste vide", () => {
    expect(() => moyenne([])).toThrow();
  });
  it("gère les décimales", () => {
    expect(moyenne([1, 2])).toBeCloseTo(1.5);
  });
});`,
        kt: R`// kotlin.test / JUnit 5 — lancer avec : ./gradlew test
class CalculTest {
    @Test
    fun moyenneCasNormal() {
        assertEquals(12.0, moyenne(listOf(10, 12, 14)), 1e-9)
    }

    @Test
    fun moyenneListeVide() {
        assertFailsWith<IllegalArgumentException> { moyenne(emptyList()) }
    }
}`,
        cs: R`// xUnit — lancer avec : dotnet test
public class CalculTests
{
    [Fact]
    public void Moyenne_CasNormal()
    {
        Assert.Equal(12.0, Calcul.Moyenne(new[] { 10, 12, 14 }), precision: 9);
    }

    [Fact]
    public void Moyenne_ListeVide_LeveErreur()
    {
        Assert.Throws<ArgumentException>(() => Calcul.Moyenne(Array.Empty<int>()));
    }
}`,
        go: R`// fichier calcul_test.go — lancer avec : go test ./...
package calcul

import "testing"

func TestMoyenne(t *testing.T) {
	cas := []struct {           // tests « en table » : un idiome très courant en Go
		nom    string
		notes  []int
		attendu float64
	}{
		{"normal", []int{10, 12, 14}, 12},
		{"un élément", []int{7}, 7},
	}
	for _, c := range cas {
		t.Run(c.nom, func(t *testing.T) {
			if got := Moyenne(c.notes); got != c.attendu {
				t.Errorf("Moyenne(%v) = %v, attendu %v", c.notes, got, c.attendu)
			}
		})
	}
}`,
        rs: R`// dans le même fichier — lancer avec : cargo test
#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn moyenne_cas_normal() {
        assert_eq!(moyenne(&[10, 12, 14]), Some(12.0));
    }

    #[test]
    fn moyenne_liste_vide() {
        assert_eq!(moyenne(&[]), None);
    }
}`,
        c: R`/* Sans bibliothèque : assert.h (arrête le programme si la condition est fausse) */
#include <assert.h>
#include <math.h>

int main(void) {
    int notes[] = {10, 12, 14};
    assert(fabs(moyenne(notes, 3) - 12.0) < 1e-9);
    assert(moyenne(notes, 0) == 0);          /* convention choisie pour le vide */
    puts("tous les tests passent");
    return 0;
}
/* Frameworks : Unity, CMocka, Check */`,
        cpp: R`// GoogleTest
TEST(Moyenne, CasNormal) {
    EXPECT_DOUBLE_EQ(moyenne({10, 12, 14}), 12.0);
}
TEST(Moyenne, ListeVideLeveErreur) {
    EXPECT_THROW(moyenne({}), std::invalid_argument);
}`,
        dart: R`// package:test — lancer avec : dart test
import 'package:test/test.dart';

void main() {
  test('moyenne cas normal', () {
    expect(moyenne([10, 12, 14]), equals(12));
  });
  test('liste vide lève une erreur', () {
    expect(() => moyenne([]), throwsArgumentError);
  });
}`,
      },
    },
  });

  // =====================================================================
  RD.notion({
    id: 'concurrence', ordre: 19, icone: '⚡', titre: 'Asynchrone et concurrence', cats: [],
    resume: 'Faire plusieurs choses à la fois : attente non bloquante (async/await), fils d\'exécution, courses critiques.',
    md: R`
Un programme passe beaucoup de temps à **attendre** : une réponse du réseau, une lecture de fichier, une requête à la base de données. Pendant ce temps, le processeur ne fait rien. Et les ordinateurs ont aujourd'hui **plusieurs cœurs** qui peuvent travailler en même temps. Deux idées en découlent :

| | Asynchrone | Parallélisme |
|---|---|---|
| Idée | pendant qu'on **attend**, on fait autre chose | on **calcule** sur plusieurs cœurs à la fois |
| Utile pour | réseau, fichiers, bases de données (entrées/sorties) | calculs lourds (images, données, IA) |
| Image | un serveur de café qui prend la commande suivante pendant que la machine coule | plusieurs cuisiniers dans la même cuisine |

### async / await : attendre sans bloquer
Une fonction **asynchrone** renvoie immédiatement une « promesse » de résultat (*Promise*, *Future*, *Task*). ´await´ suspend la fonction jusqu'à ce que le résultat soit prêt, **sans bloquer** le reste du programme.

@@code async@@

>? Lancer trois requêtes réseau de 1 seconde **l'une après l'autre** prend 3 secondes ; les lancer **ensemble** puis attendre les trois prend environ 1 seconde. C'est tout l'intérêt de l'asynchrone pour un serveur Web qui gère des milliers de clients.

### Les fils d'exécution (threads)
Un **thread** est une suite d'instructions qui s'exécute **en parallèle** des autres dans le même programme. Ils partagent la mémoire… et c'est là que les problèmes commencent.

>! **La course critique (*race condition*).** Deux threads exécutent ´compteur = compteur + 1´ en même temps : chacun lit 5, chacun écrit 6. On a fait deux incréments mais le compteur n'a augmenté que de 1. Ce bogue est **aléatoire**, rare, et presque impossible à reproduire. Les solutions : un **verrou** (*mutex*) qui laisse passer un seul thread à la fois, des **variables atomiques**, ou mieux, **ne pas partager** de données modifiables (communiquer par messages).

@@code threads@@

>* - Pour les entrées/sorties (réseau, fichiers, base), préférez l'**asynchrone** ; pour le calcul lourd, le **parallélisme**.
> - Évitez de partager des données modifiables entre threads ; sinon, protégez-les **toutes** par un verrou.
> - N'oubliez pas un ´await´ : la fonction continuerait sans attendre le résultat.
> - Ne bloquez jamais le fil principal d'une interface (navigateur, Android, Flutter) : l'application se figerait.

>+ - Asynchrone = ne pas rester bloqué pendant une attente (´async´/´await´).
> - Parallélisme = calculer sur plusieurs cœurs (threads, processus).
> - Données partagées modifiables = danger : verrou, atomique, ou messages.
`,
    code: {
      async: {
        py: R`import asyncio

async def telecharger(nom: str, duree: float) -> str:
    await asyncio.sleep(duree)          # simule une attente réseau
    return f"{nom} prêt"

async def main():
    # lancées ensemble : ~1 s au total au lieu de 3
    resultats = await asyncio.gather(
        telecharger("A", 1), telecharger("B", 1), telecharger("C", 1))
    print(resultats)

asyncio.run(main())`,
        java: R`CompletableFuture<String> a = CompletableFuture.supplyAsync(() -> telecharger("A"));
CompletableFuture<String> b = CompletableFuture.supplyAsync(() -> telecharger("B"));
CompletableFuture.allOf(a, b).join();          // attend les deux
System.out.println(a.join() + " " + b.join());
// Java 21 : les threads virtuels rendent le code bloquant classique très léger.`,
        js: R`const attendre = (ms) => new Promise((ok) => setTimeout(ok, ms));

async function telecharger(nom) {
  await attendre(1000);
  return ${'`'}${D}{nom} prêt${'`'};
}

async function main() {
  const resultats = await Promise.all([telecharger("A"), telecharger("B"), telecharger("C")]);
  console.log(resultats);     // ~1 s
}
main();
// En vrai : const rep = await fetch("https://api.exemple.fr/produits"); const data = await rep.json();`,
        ts: R`async function chargerProduits(): Promise<Produit[]> {
  const rep = await fetch("/api/produits");
  if (!rep.ok) throw new Error(${'`'}HTTP ${D}{rep.status}${'`'});
  return rep.json();
}`,
        kt: R`// Coroutines Kotlin
suspend fun telecharger(nom: String): String {
    delay(1000)               // suspend sans bloquer le thread
    return "$nom prêt"
}

fun main() = runBlocking {
    val a = async { telecharger("A") }
    val b = async { telecharger("B") }
    println(listOf(a.await(), b.await()))    // ~1 s
}`,
        cs: R`static async Task<string> Telecharger(string nom)
{
    await Task.Delay(1000);
    return ${D}"{nom} prêt";
}

var resultats = await Task.WhenAll(Telecharger("A"), Telecharger("B"), Telecharger("C"));
Console.WriteLine(string.Join(", ", resultats));`,
        go: R`// Go : des goroutines (threads très légers) et des canaux
func telecharger(nom string, ch chan<- string) {
	time.Sleep(time.Second)
	ch <- nom + " prêt"            // envoie le résultat dans le canal
}

ch := make(chan string)
for _, n := range []string{"A", "B", "C"} {
	go telecharger(n, ch)          // go : lance en parallèle
}
for i := 0; i < 3; i++ {
	fmt.Println(<-ch)              // reçoit les 3 résultats (~1 s)
}`,
        rs: R`// Avec le runtime tokio
async fn telecharger(nom: &str) -> String {
    tokio::time::sleep(std::time::Duration::from_secs(1)).await;
    format!("{} prêt", nom)
}

#[tokio::main]
async fn main() {
    let (a, b) = tokio::join!(telecharger("A"), telecharger("B"));
    println!("{} {}", a, b);
}`,
        c: R`/* C n'a pas d'async/await : on utilise des threads (pthreads) ou une boucle d'événements (libuv, epoll). */`,
        cpp: R`auto a = std::async(std::launch::async, telecharger, "A");   // #include <future>
auto b = std::async(std::launch::async, telecharger, "B");
std::cout << a.get() << " " << b.get() << "\n";`,
        dart: R`Future<String> telecharger(String nom) async {
  await Future.delayed(const Duration(seconds: 1));
  return '$nom prêt';
}

void main() async {
  final resultats = await Future.wait([telecharger('A'), telecharger('B')]);
  print(resultats);
}`,
      },
      threads: {
        py: R`import threading
compteur = 0
verrou = threading.Lock()

def incrementer():
    global compteur
    for _ in range(100_000):
        with verrou:               # un seul thread à la fois ici
            compteur += 1

fils = [threading.Thread(target=incrementer) for _ in range(4)]
for f in fils: f.start()
for f in fils: f.join()            # attendre la fin
print(compteur)                    # 400000, toujours`,
        java: R`AtomicInteger compteur = new AtomicInteger();   // incrément atomique, sans verrou
try (var executor = Executors.newFixedThreadPool(4)) {
    for (int t = 0; t < 4; t++) {
        executor.submit(() -> {
            for (int i = 0; i < 100_000; i++) compteur.incrementAndGet();
        });
    }
}
System.out.println(compteur.get());   // 400000`,
        js: R`// JavaScript exécute votre code sur UN SEUL fil : pas de course critique sur les variables.
// Pour du calcul parallèle : Web Workers (navigateur) ou worker_threads (Node),
// qui communiquent par messages (postMessage).
const w = new Worker("calcul.js");
w.postMessage({ debut: 0, fin: 1e9 });
w.onmessage = (e) => console.log("résultat", e.data);`,
        kt: R`val compteur = AtomicInteger()
runBlocking {
    repeat(4) {
        launch(Dispatchers.Default) {
            repeat(100_000) { compteur.incrementAndGet() }
        }
    }
}
println(compteur.get())`,
        cs: R`int compteur = 0;
Parallel.For(0, 400_000, i => Interlocked.Increment(ref compteur));
Console.WriteLine(compteur);   // 400000

// avec un verrou :
object verrou = new();
lock (verrou) { /* section critique */ }`,
        go: R`var compteur int
var mu sync.Mutex
var wg sync.WaitGroup
for t := 0; t < 4; t++ {
	wg.Add(1)
	go func() {
		defer wg.Done()
		for i := 0; i < 100_000; i++ {
			mu.Lock()
			compteur++
			mu.Unlock()
		}
	}()
}
wg.Wait()
fmt.Println(compteur)   // 400000
// go run -race détecte les courses critiques !`,
        rs: R`use std::sync::{Arc, Mutex};
use std::thread;

let compteur = Arc::new(Mutex::new(0));     // Arc : partagé ; Mutex : protégé
let mut fils = vec![];
for _ in 0..4 {
    let c = Arc::clone(&compteur);
    fils.push(thread::spawn(move || {
        for _ in 0..100_000 { *c.lock().unwrap() += 1; }
    }));
}
for f in fils { f.join().unwrap(); }
println!("{}", *compteur.lock().unwrap());
// Le compilateur Rust REFUSE de compiler un partage non protégé : pas de course critique possible.`,
        c: R`#include <pthread.h>
int compteur = 0;
pthread_mutex_t verrou = PTHREAD_MUTEX_INITIALIZER;

void *incrementer(void *arg) {
    for (int i = 0; i < 100000; i++) {
        pthread_mutex_lock(&verrou);
        compteur++;
        pthread_mutex_unlock(&verrou);
    }
    return NULL;
}
/* pthread_create(&t, NULL, incrementer, NULL); ... pthread_join(t, NULL); */`,
        cpp: R`std::atomic<int> compteur{0};
std::vector<std::thread> fils;
for (int t = 0; t < 4; t++)
    fils.emplace_back([&] { for (int i = 0; i < 100000; i++) compteur++; });
for (auto& f : fils) f.join();
std::cout << compteur << "\n";`,
        dart: R`// Dart exécute le code sur un seul fil ; pour le calcul parallèle, des « isolates »
// qui ne partagent pas de mémoire et communiquent par messages.
final resultat = await Isolate.run(() => calculLourd(1000000));`,
      },
    },
  });

  // =====================================================================
  RD.notion({
    id: 'memoire', ordre: 20, icone: '🧠', titre: 'La mémoire : pile, tas, ramasse-miettes, propriété', cats: ['bits'],
    resume: 'Où vivent les variables, qui libère la mémoire : C manuel, ramasse-miettes, RAII, propriété Rust.',
    md: R`
Toute valeur occupe de la **mémoire vive** (RAM). Comprendre où elle vit et quand elle est libérée explique beaucoup de bogues (et de différences de performance) entre langages.

### La pile et le tas
| | Pile (*stack*) | Tas (*heap*) |
|---|---|---|
| Contenu | variables locales, paramètres, adresses de retour | objets, listes, chaînes de taille variable |
| Allocation | automatique, ultra-rapide (on empile) | à la demande, plus lente |
| Libération | automatique à la fin de la fonction | dépend du langage (voir ci-dessous) |
| Taille | petite (quelques Mo) | grande (toute la RAM disponible) |

Une **référence** (ou pointeur) est une petite valeur, souvent sur la pile, qui contient **l'adresse** d'un objet rangé dans le tas.

>! Une récursion trop profonde remplit la pile : c'est le **débordement de pile** (*stack overflow*), qui a donné son nom au célèbre site.

### Qui libère la mémoire du tas ?
Trois grandes stratégies :

1. **Manuelle** (C, et C++ ancien) : le programmeur alloue (´malloc´, ´new´) **et** libère (´free´, ´delete´). Rapide et maîtrisé, mais source des bogues les plus graves.
2. **Ramasse-miettes** (*garbage collector* : Java, Kotlin, C#, Go, Python, JS, Dart) : un mécanisme automatique détecte les objets qui ne sont plus accessibles et les libère. Confortable et sûr ; en contrepartie, un peu de mémoire et de temps processeur en plus, et des pauses (de plus en plus courtes).
3. **Propriété / RAII** (Rust, C++ moderne) : chaque valeur a **un propriétaire** ; quand le propriétaire sort de sa portée, la valeur est libérée automatiquement. Aucun ramasse-miettes, aucune libération oubliée, vérifié à la compilation (Rust).

@@code allocation@@

### Les bogues mémoire classiques (C, C++)
- **Fuite de mémoire** : on oublie de libérer ; le programme consomme de plus en plus de RAM.
- **Utilisation après libération** (*use after free*) : on utilise un pointeur vers une zone déjà libérée.
- **Dépassement de tampon** (*buffer overflow*) : on écrit au-delà de la fin d'un tableau, écrasant d'autres données. C'est la source historique de **failles de sécurité** majeures (voir le parcours Cybersécurité).
- **Double libération** : libérer deux fois la même zone.

>? Environ **70 %** des failles de sécurité graves corrigées par Microsoft et Google dans leurs grands logiciels écrits en C/C++ sont des erreurs de gestion mémoire. C'est pourquoi les agences de cybersécurité recommandent désormais les langages « sûrs en mémoire » (Rust, Go, Java, C#…) pour les nouveaux projets, et pourquoi Rust entre dans le noyau Linux et Windows.

@@note gc@@

>* - Dans les langages à ramasse-miettes, les fuites existent encore : un objet qui reste référencé (dans une liste globale, un cache sans limite, un écouteur d'événement jamais retiré) n'est jamais libéré.
> - En C++, n'utilisez pas ´new´/´delete´ directement : ´std::vector´, ´std::string´, ´std::unique_ptr´ libèrent pour vous.
> - En C, à chaque ´malloc´ son ´free´, et testez le retour de ´malloc´.

>+ - Pile : locales, automatique, petite. Tas : objets, grande, à gérer.
> - Libération manuelle (C), ramasse-miettes (Java, Python, JS, Go…), propriété (Rust, C++ RAII).
> - Bogues mémoire = fuites, accès après libération, débordements : failles de sécurité.
`,
    code: {
      allocation: {
        c: R`#include <stdlib.h>

int *t = malloc(100 * sizeof(int));   /* réserve 100 entiers dans le tas */
if (t == NULL) return 1;              /* l'allocation peut échouer */
t[0] = 42;
free(t);                              /* libération OBLIGATOIRE */
t = NULL;                             /* évite d'utiliser un pointeur « pendant » */

/* Agrandir un tableau dynamique */
int *plus = realloc(t2, 200 * sizeof(int));`,
        cpp: R`{
    std::vector<int> t(100);                 // les données sont dans le tas…
    auto p = std::make_unique<Client>("Awa"); // propriétaire unique
    auto s = std::make_shared<Config>();      // propriété partagée (compteur de références)
}   // …et tout est libéré ici automatiquement (RAII : les destructeurs s'exécutent)`,
        rs: R`{
    let v = vec![1, 2, 3];      // v possède le vecteur (données dans le tas)
    let w = v;                  // la propriété est DÉPLACÉE vers w
    // println!("{:?}", v);     // erreur de compilation : v n'est plus propriétaire
    let r = &w;                 // emprunt en lecture : w reste propriétaire
    println!("{:?}", r);
}   // w sort de portée : le vecteur est libéré, exactement une fois
// Règles : un seul propriétaire ; soit plusieurs emprunts en lecture, soit UN seul en écriture.`,
        py: R`liste = [1, 2, 3]       # l'objet liste vit dans le tas
autre = liste           # deux références vers le même objet
del liste               # supprime UNE référence ; l'objet vit encore (autre)
autre = None            # plus aucune référence : l'objet est libéré
# CPython compte les références + un ramasse-miettes pour les cycles.
import sys; sys.getrefcount([])`,
        java: R`Client c = new Client("Awa");   // objet dans le tas, référence c sur la pile
c = null;                       // l'objet n'est plus référencé :
                                // le ramasse-miettes le libérera « plus tard »
// Réglages : java -Xmx512m (taille max du tas) ; ramasse-miettes G1, ZGC…`,
        js: R`let client = { nom: "Awa" };   // dans le tas
client = null;                   // plus de référence : collecté plus tard
// Fuite classique : un écouteur jamais retiré garde ses objets en vie
// element.addEventListener("click", gros); -> removeEventListener quand on n'en a plus besoin`,
        kt: R`var c: Client? = Client("Awa")   // tas, géré par le ramasse-miettes de la JVM
c = null`,
        cs: R`var c = new Client("Awa");   // tas managé, ramasse-miettes .NET
// Les struct (types valeur) vivent souvent sur la pile : pas de travail pour le ramasse-miettes.
Span<int> tampon = stackalloc int[100];   // tableau sur la pile (avancé)`,
        go: R`p := &Point{1, 2}     // Go décide seul pile ou tas (« escape analysis »)
t := make([]int, 100)
// Ramasse-miettes concurrent à très faibles pauses.`,
        dart: R`var c = Client('Awa');   // tas, ramasse-miettes générationnel de Dart`,
      },
    },
    notes: {
      gc: {
        rs: R`>? **Rust** apporte la sécurité mémoire **sans** ramasse-miettes, grâce au *borrow checker* : le compilateur vérifie la propriété et les emprunts. Les messages d'erreur sont déroutants au début, puis deviennent un allié.`,
        c: R`>! **Outils indispensables en C** : compilez avec ´-fsanitize=address,undefined´ (détecte débordements et accès invalides à l'exécution) et utilisez *Valgrind* pour traquer les fuites.`,
        cpp: R`>? **C++ moderne** : avec ´std::vector´, ´std::string´, ´std::unique_ptr´ et ´std::shared_ptr´, vous n'écrivez presque jamais ´delete´. C'est le principe **RAII** (l'acquisition d'une ressource est liée à la vie d'un objet).`,
        go: R`>? **Go** combine ramasse-miettes et pointeurs explicites (´&´, ´*´), mais sans arithmétique de pointeurs : on ne peut pas sortir d'un tableau.`,
      },
    },
  });

  // =====================================================================
  RD.notion({
    id: 'pratiques', ordre: 21, icone: '🏅', titre: 'Bonnes pratiques et code propre', cats: [],
    resume: 'Nommer, découper, ne pas se répéter, garder simple, versionner, relire : les réflexes d\'un développeur professionnel.',
    md: R`
Un code est **lu dix fois plus souvent qu'il n'est écrit** : par vous dans six mois, par vos collègues, par la personne qui corrigera un bogue un vendredi soir. Un code « qui marche » n'est que la moitié du travail ; l'autre moitié, c'est un code **facile à comprendre et à modifier**.

### 1. Des noms qui disent tout
@@code noms@@

### 2. Des fonctions courtes qui font une seule chose
Si vous devez écrire « et » pour décrire une fonction (« elle valide la commande **et** calcule le total **et** envoie l'e-mail »), découpez-la. Une bonne fonction tient sur un écran, a peu de paramètres (3 au plus, idéalement) et un niveau d'imbrication faible (clauses de garde plutôt que ´if´ dans des ´if´).

### 3. Les principes à connaître
| Principe | En clair |
|---|---|
| **DRY** (*Don't Repeat Yourself*) | une connaissance ne doit exister qu'à **un seul endroit** ; un copier-coller est une dette |
| **KISS** (*Keep It Simple, Stupid*) | la solution la plus simple qui marche est la meilleure |
| **YAGNI** (*You Aren't Gonna Need It*) | n'écrivez pas de code « au cas où » ; écrivez ce dont on a besoin maintenant |
| **Responsabilité unique** (S de SOLID) | une classe, un module : une seule raison de changer |
| **Échouer tôt** | validez les entrées au début et signalez clairement les erreurs |
| **Pas de nombres magiques** | ´if (age >= AGE_MAJORITE)´ plutôt que ´if (age >= 18)´ éparpillé partout |

### 4. Avant / après
@@code refacto@@

### 5. Les outils du professionnel
- **Gestion de versions (Git)** : chaque modification est enregistrée, on peut revenir en arrière, travailler à plusieurs (parcours DevOps).
- **Formateur automatique** : *black*/*ruff* (Python), *Prettier* (JS/TS), ´gofmt´ (Go), ´rustfmt´, ´dart format´, *ktlint*, ´dotnet format´, *clang-format*. Plus aucun débat sur les espaces.
- **Analyseur (linter)** : *ruff*, *ESLint*, ´go vet´, ´cargo clippy´, *SonarLint*, ´-Wall -Wextra´ en C. Il repère les erreurs probables avant l'exécution.
- **Tests automatisés** et **intégration continue** : les tests tournent à chaque modification.
- **Revue de code** : un collègue relit avant la fusion. On y apprend énormément.
- **Débogueur** : points d'arrêt, exécution pas à pas, inspection des variables. Plus efficace que des ´print´ partout.

### 6. La démarche face à un problème
1. **Comprendre** l'énoncé : reformulez-le, faites des exemples à la main, y compris les cas limites.
2. **Découper** en étapes simples (en français d'abord : c'est le **pseudo-code**).
3. **Coder** l'étape la plus simple, **tester**, puis avancer.
4. **Améliorer** une fois que ça marche (noms, découpage, performance si nécessaire).

>* « Faites que ça marche, puis faites que ce soit propre, puis faites que ce soit rapide », dans cet ordre (d'après Kent Beck). L'optimisation prématurée complique le code pour un gain souvent nul.

>+ - Noms explicites, fonctions courtes, une responsabilité.
> - DRY, KISS, YAGNI, pas de nombres magiques.
> - Formateur, linter, tests, Git, revue de code.
> - Comprendre → découper → coder petit à petit → améliorer.
`,
    code: {
      noms: {
        py: R`# À éviter
def calc(l, t):
    r = 0
    for x in l:
        r += x * t
    return r

# Mieux
def total_ttc(prix_ht: list[float], taux_tva: float) -> float:
    return sum(prix * (1 + taux_tva) for prix in prix_ht)`,
        java: R`// À éviter
static double calc(double[] l, double t) { double r = 0; for (double x : l) r += x * t; return r; }

// Mieux
static double totalTtc(double[] prixHt, double tauxTva) {
    double total = 0;
    for (double prix : prixHt) total += prix * (1 + tauxTva);
    return total;
}`,
        js: R`// À éviter
const calc = (l, t) => l.reduce((r, x) => r + x * t, 0);

// Mieux
const totalTtc = (prixHt, tauxTva) =>
  prixHt.reduce((total, prix) => total + prix * (1 + tauxTva), 0);`,
        kt: R`// Mieux
fun totalTtc(prixHt: List<Double>, tauxTva: Double) = prixHt.sumOf { it * (1 + tauxTva) }`,
        cs: R`// Mieux
static decimal TotalTtc(IEnumerable<decimal> prixHt, decimal tauxTva) =>
    prixHt.Sum(prix => prix * (1 + tauxTva));`,
        go: R`// Mieux (en Go, les noms courts sont acceptés pour des portées très locales)
func totalTTC(prixHT []float64, tauxTVA float64) float64 {
	total := 0.0
	for _, prix := range prixHT {
		total += prix * (1 + tauxTVA)
	}
	return total
}`,
        rs: R`// Mieux
fn total_ttc(prix_ht: &[f64], taux_tva: f64) -> f64 {
    prix_ht.iter().map(|prix| prix * (1.0 + taux_tva)).sum()
}`,
        c: R`/* Mieux */
double total_ttc(const double *prix_ht, size_t nb_prix, double taux_tva) {
    double total = 0;
    for (size_t i = 0; i < nb_prix; i++) total += prix_ht[i] * (1 + taux_tva);
    return total;
}`,
        cpp: R`// Mieux
double totalTtc(const std::vector<double>& prixHt, double tauxTva) {
    double total = 0;
    for (double prix : prixHt) total += prix * (1 + tauxTva);
    return total;
}`,
        dart: R`// Mieux
double totalTtc(List<double> prixHt, double tauxTva) =>
    prixHt.fold(0, (total, prix) => total + prix * (1 + tauxTva));`,
      },
      refacto: {
        py: R`# AVANT : imbriqué, nombres magiques, deux responsabilités
def traiter(c):
    if c is not None:
        if c["age"] >= 18:
            if c["pays"] == "FR":
                prix = c["montant"] * 1.2
                print("Commande OK", prix)
                return prix
    return None

# APRÈS : clauses de garde, constantes, une responsabilité
AGE_MAJORITE = 18
TVA = {"FR": 0.20}

def prix_commande(client: dict) -> float:
    if client is None:
        raise ValueError("client manquant")
    if client["age"] < AGE_MAJORITE:
        raise ValueError("client mineur")
    taux = TVA.get(client["pays"])
    if taux is None:
        raise ValueError(f"pays non géré : {client['pays']}")
    return client["montant"] * (1 + taux)
# L'affichage est fait ailleurs, par l'appelant.`,
        java: R`// AVANT
static Double traiter(Client c) {
    if (c != null) {
        if (c.age() >= 18) {
            if (c.pays().equals("FR")) {
                double prix = c.montant() * 1.2;
                System.out.println("Commande OK " + prix);
                return prix;
            }
        }
    }
    return null;
}

// APRÈS
static final int AGE_MAJORITE = 18;
static final Map<String, Double> TVA = Map.of("FR", 0.20);

static double prixCommande(Client client) {
    Objects.requireNonNull(client, "client manquant");
    if (client.age() < AGE_MAJORITE) throw new IllegalArgumentException("client mineur");
    Double taux = TVA.get(client.pays());
    if (taux == null) throw new IllegalArgumentException("pays non géré : " + client.pays());
    return client.montant() * (1 + taux);
}`,
        js: R`// AVANT
function traiter(c) {
  if (c) { if (c.age >= 18) { if (c.pays === "FR") { const p = c.montant * 1.2; console.log("OK", p); return p; } } }
  return null;
}

// APRÈS
const AGE_MAJORITE = 18;
const TVA = { FR: 0.2 };

function prixCommande(client) {
  if (!client) throw new Error("client manquant");
  if (client.age < AGE_MAJORITE) throw new Error("client mineur");
  const taux = TVA[client.pays];
  if (taux === undefined) throw new Error(${'`'}pays non géré : ${D}{client.pays}${'`'});
  return client.montant * (1 + taux);
}`,
        go: R`// APRÈS (Go : erreurs renvoyées, clauses de garde)
const ageMajorite = 18

var tva = map[string]float64{"FR": 0.20}

func prixCommande(c *Client) (float64, error) {
	if c == nil {
		return 0, errors.New("client manquant")
	}
	if c.Age < ageMajorite {
		return 0, errors.New("client mineur")
	}
	taux, ok := tva[c.Pays]
	if !ok {
		return 0, fmt.Errorf("pays non géré : %s", c.Pays)
	}
	return c.Montant * (1 + taux), nil
}`,
        rs: R`// APRÈS
const AGE_MAJORITE: u32 = 18;

fn prix_commande(client: &Client) -> Result<f64, String> {
    if client.age < AGE_MAJORITE {
        return Err("client mineur".into());
    }
    let taux = match client.pays.as_str() {
        "FR" => 0.20,
        autre => return Err(format!("pays non géré : {}", autre)),
    };
    Ok(client.montant * (1.0 + taux))
}`,
        kt: R`// APRÈS
const val AGE_MAJORITE = 18
val TVA = mapOf("FR" to 0.20)

fun prixCommande(client: Client): Double {
    require(client.age >= AGE_MAJORITE) { "client mineur" }
    val taux = TVA[client.pays] ?: throw IllegalArgumentException("pays non géré : ${D}{client.pays}")
    return client.montant * (1 + taux)
}`,
        cs: R`// APRÈS
const int AgeMajorite = 18;
static readonly Dictionary<string, decimal> Tva = new() { ["FR"] = 0.20m };

static decimal PrixCommande(Client client)
{
    ArgumentNullException.ThrowIfNull(client);
    if (client.Age < AgeMajorite) throw new ArgumentException("client mineur");
    if (!Tva.TryGetValue(client.Pays, out var taux))
        throw new ArgumentException(${D}"pays non géré : {client.Pays}");
    return client.Montant * (1 + taux);
}`,
        c: R`/* APRÈS : codes d'erreur explicites, constantes nommées */
#define AGE_MAJORITE 18
#define TVA_FR 0.20

int prix_commande(const Client *c, double *prix) {
    if (c == NULL) return ERR_CLIENT_MANQUANT;
    if (c->age < AGE_MAJORITE) return ERR_CLIENT_MINEUR;
    if (strcmp(c->pays, "FR") != 0) return ERR_PAYS_NON_GERE;
    *prix = c->montant * (1 + TVA_FR);
    return OK;
}`,
        cpp: R`// APRÈS
constexpr int AGE_MAJORITE = 18;
const std::map<std::string, double> TVA = {{"FR", 0.20}};

double prixCommande(const Client& client) {
    if (client.age < AGE_MAJORITE) throw std::invalid_argument("client mineur");
    auto it = TVA.find(client.pays);
    if (it == TVA.end()) throw std::invalid_argument("pays non géré : " + client.pays);
    return client.montant * (1 + it->second);
}`,
        dart: R`// APRÈS
const ageMajorite = 18;
const tva = {'FR': 0.20};

double prixCommande(Client client) {
  if (client.age < ageMajorite) throw ArgumentError('client mineur');
  final taux = tva[client.pays];
  if (taux == null) throw ArgumentError('pays non géré : ${D}{client.pays}');
  return client.montant * (1 + taux);
}`,
      },
    },
  });
})();
