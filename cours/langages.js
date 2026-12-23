/* Leçons « l'essentiel » des langages Kotlin, C#, Go, Rust, C, C++. */
(function () {
  const R = String.raw;
  const D = '$';

  RD.lessons('kotlin-lang', [
    { t: 'L\'essentiel de Kotlin', md: R`
### Syntaxe de base
´´´kotlin
val nom = "Awa"              // non réassignable (à privilégier)
var age = 30                 // réassignable
val majeur = age >= 18
fun saluer(n: String, poli: Boolean = true): String =
    if (poli) "Bonjour ${D}n" else "Salut ${D}n"
´´´

### Null-safety
´´´kotlin
var ville: String? = null    // peut être null
val n = ville?.length ?: 0   // appel sûr + valeur par défaut
ville!!.length               // « je sais que ce n'est pas null » : à éviter
´´´

### Conditions et boucles
´´´kotlin
val mention = when {
    note >= 16 -> "Très bien"
    note >= 12 -> "Bien"
    else -> "Passable"
}
for (i in 1..10) { }         // 1 à 10 inclus
for (i in 0 until n) { }     // 0 à n-1
for ((i, x) in liste.withIndex()) { }
´´´

### Classes
´´´kotlin
data class Produit(val nom: String, val prix: Double)
class Panier {
    private val lignes = mutableListOf<Produit>()
    fun ajouter(p: Produit) { lignes += p }
    val total get() = lignes.sumOf { it.prix }
}
´´´

### Collections
´filter´, ´map´, ´sumOf´, ´groupBy´, ´sortedBy´, ´first´, ´any´, ´all´, ´associate´ : la plupart des boucles s'écrivent en une ligne lisible.

>* Préférez ´val´, les collections immuables (´listOf´), les ´data class´ et les ´sealed class´ pour représenter les états d'un écran.
` },
  ]);

  RD.lessons('csharp-lang', [
    { t: 'L\'essentiel de C#', md: R`
### Syntaxe de base
´´´csharp
var nom = "Awa";                 // type déduit : string
int age = 30;
decimal prix = 19.99m;           // decimal pour l'argent
string Saluer(string n) => ${D}"Bonjour {n}";
´´´

### Conditions modernes
´´´csharp
string type = jour switch
{
    6 or 7 => "week-end",
    >= 1 and <= 5 => "semaine",
    _ => "invalide"
};
´´´

### Classes, propriétés, records
´´´csharp
public class Compte
{
    public decimal Solde { get; private set; }
    public void Deposer(decimal m) { if (m <= 0) throw new ArgumentException("montant"); Solde += m; }
}
public record Produit(string Nom, decimal Prix);
´´´

### LINQ
´´´csharp
var chers = produits.Where(p => p.Prix > 10).OrderBy(p => p.Nom).Select(p => p.Nom).ToList();
var parCategorie = produits.GroupBy(p => p.Categorie).Select(g => new { g.Key, Total = g.Sum(p => p.Prix) });
´´´

### Asynchrone
´´´csharp
async Task<string> ChargerAsync(HttpClient http) => await http.GetStringAsync("https://exemple.fr");
´´´

>* Activez les types nullables (´<Nullable>enable</Nullable>´), utilisez l'injection de dépendances d'ASP.NET Core, et ´using´ pour toute ressource à libérer.
` },
  ]);

  RD.lessons('go-lang', [
    { t: 'L\'essentiel de Go', md: R`
### Syntaxe de base
´´´go
package main

import "fmt"

func somme(nums []int) int {
    total := 0
    for _, n := range nums {
        total += n
    }
    return total
}

func main() {
    fmt.Println(somme([]int{1, 2, 3}))
}
´´´

### Erreurs explicites
´´´go
f, err := os.Open("config.json")
if err != nil {
    return fmt.Errorf("ouverture de la config : %w", err)
}
defer f.Close()
´´´

### Structures, méthodes, interfaces
´´´go
type Rect struct{ L, H float64 }
func (r Rect) Aire() float64 { return r.L * r.H }

type Forme interface{ Aire() float64 }   // Rect l'implémente implicitement
´´´

### Concurrence
´´´go
resultats := make(chan int)
for _, url := range urls {
    go func(u string) { resultats <- telecharger(u) }(url)
}
for range urls {
    fmt.Println(<-resultats)
}
´´´

### Un serveur HTTP en quelques lignes
´´´go
http.HandleFunc("/ping", func(w http.ResponseWriter, r *http.Request) {
    w.Write([]byte("pong"))
})
http.ListenAndServe(":8080", nil)
´´´

>* ´go fmt´ formate, ´go vet´ analyse, ´go test´ teste : l'outillage standard suffit à la plupart des projets.
` },
  ]);

  RD.lessons('rust-lang', [
    { t: 'L\'essentiel de Rust', md: R`
### Variables et types
´´´rust
let x = 5;            // immuable
let mut total = 0;    // mutable
let nom: String = String::from("Awa");
let mot: &str = "salut";
´´´

### Propriété et emprunts
1. chaque valeur a **un seul propriétaire** ;
2. quand le propriétaire sort de portée, la valeur est libérée ;
3. on peut **emprunter** : plusieurs ´&T´ (lecture) **ou** un seul ´&mut T´ (écriture).

´´´rust
fn longueur(s: &String) -> usize { s.len() }   // emprunt
let s = String::from("bonjour");
let n = longueur(&s);                         // s reste utilisable
let t = s;                                    // déplacement : s n'est plus valide
´´´

### Option et Result
´´´rust
fn diviser(a: f64, b: f64) -> Option<f64> {
    if b == 0.0 { None } else { Some(a / b) }
}
fn lire_age(s: &str) -> Result<u32, std::num::ParseIntError> {
    let age: u32 = s.trim().parse()?;   // ? propage l'erreur
    Ok(age)
}
´´´

### match, structures, traits
´´´rust
enum Forme { Cercle(f64), Rect(f64, f64) }
fn aire(f: &Forme) -> f64 {
    match f {
        Forme::Cercle(r) => std::f64::consts::PI * r * r,
        Forme::Rect(l, h) => l * h,
    }
}
´´´

>? Le compilateur Rust est exigeant mais pédagogue : lisez ses messages, ils proposent souvent la correction.
` },
  ]);

  RD.lessons('c-lang', [
    { t: 'L\'essentiel du C', md: R`
### Un programme complet
´´´c
#include <stdio.h>

int somme(const int *t, int n) {
    int s = 0;
    for (int i = 0; i < n; i++) s += t[i];
    return s;
}

int main(void) {
    int t[] = {1, 2, 3};
    printf("%d\n", somme(t, 3));
    return 0;
}
´´´
Compilation : ´gcc -Wall -Wextra -O2 main.c -o main´.

### Les pièges classiques
| Piège | Correct |
|---|---|
| ´if (x = 3)´ | ´if (x == 3)´ |
| ´5 / 2´ vaut 2 | ´5.0 / 2´ ou ´(double)a / b´ |
| ´switch´ sans ´break´ | un ´break´ par cas |
| ´strcpy´, ´gets´ | ´snprintf´, ´fgets´ avec la taille |
| macro ´#define CARRE(x) x*x´ | parenthèses partout, ou fonction ´static inline´ |
| tableau sans sa taille | toujours passer ´n´ |

### Mémoire dynamique
´´´c
int *t = malloc(n * sizeof *t);
if (t == NULL) return 1;      // toujours vérifier
/* … */
free(t);
t = NULL;
´´´

### Organiser un projet
´module.h´ (déclarations) + ´module.c´ (définitions), ´#include "module.h"´, protection contre la double inclusion, un ´Makefile´ ou CMake.
` },
  ]);

  RD.lessons('cpp-lang', [
    { t: 'L\'essentiel du C++ moderne', md: R`
### Les conteneurs plutôt que la mémoire brute
´´´cpp
#include <vector>
#include <string>
#include <map>
#include <algorithm>

std::vector<int> v = {3, 1, 2};
std::sort(v.begin(), v.end());
std::string s = "Bonjour";
std::map<std::string, int> stock{{"stylo", 3}};
´´´

### Références, const, auto
´´´cpp
void afficher(const std::vector<int>& v) {   // pas de copie, pas de modification
    for (const auto& x : v) std::cout << x << ' ';
}
´´´

### RAII et pointeurs intelligents
´´´cpp
auto p = std::make_unique<Moteur>();   // libéré automatiquement
std::ifstream f("donnees.txt");        // fermé automatiquement en fin de portée
´´´
Règle : pas de ´new´/´delete´ à la main.

### Classes et polymorphisme
´´´cpp
struct Forme {
    virtual double aire() const = 0;
    virtual ~Forme() = default;
};
struct Cercle : Forme {
    double r;
    explicit Cercle(double r) : r(r) {}
    double aire() const override { return 3.14159 * r * r; }
};
´´´

### Algorithmes et lambdas
´´´cpp
auto pairs = std::count_if(v.begin(), v.end(), [](int x) { return x % 2 == 0; });
´´´
Compilation : ´g++ -std=c++20 -Wall -Wextra -O2 main.cpp -o main´ ; projets : CMake.
` },
  ]);
})();
