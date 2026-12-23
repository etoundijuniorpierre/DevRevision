/* Compléments de cours : Kotlin, C#, Go, Rust, C, C++. Les programmes complets sont compilés par le contrôle. */
(function () {
  const R = String.raw;

  RD.moreLessons('kotlin-lang', [
    { t: 'Classes scellées, extensions et fonctions de portée', md: R`
### Représenter des états sans oubli
Une **classe scellée** a une liste fermée de sous-types. Le ´when´ est alors vérifié par le compilateur : ajouter un état oblige à le traiter partout.
´´´kotlin
sealed interface Etat
data object Chargement : Etat
data class Succes(val lignes: List<String>) : Etat
data class Erreur(val message: String) : Etat

fun afficher(e: Etat): String = when (e) {
    Chargement -> "…"
    is Succes -> "${'$'}{e.lignes.size} ligne(s)"   // e est déjà converti
    is Erreur -> "Erreur : ${'$'}{e.message}"
}

fun main() {
    println(afficher(Succes(listOf("a", "b"))))
    println(afficher(Erreur("réseau")))
}
´´´

### Ajouter une fonction à un type existant
´´´kotlin
fun String.initiales() = split(" ").filter { it.isNotEmpty() }.joinToString("") { it.first().uppercase() }

fun main() = println("awa ndiaye".initiales())
´´´
Rien n'est modifié dans ´String´ : c'est une fonction ordinaire, avec une écriture plus agréable.

### Les fonctions de portée
| Fonction | L'objet s'appelle | Renvoie | Usage typique |
|---|---|---|---|
| ´let´ | ´it´ | le bloc | agir seulement si non null : ´x?.let { … }´ |
| ´apply´ | ´this´ | l'objet | configurer un objet qu'on vient de créer |
| ´also´ | ´it´ | l'objet | ajouter un effet (journal) sans casser une chaîne |
| ´run´ | ´this´ | le bloc | calculer à partir de plusieurs propriétés |
| ´with´ | ´this´ | le bloc | grouper des appels sur le même objet |

>! Trois fonctions de portée imbriquées deviennent illisibles. Une variable nommée vaut mieux.

>+ États en classes scellées, ´when´ sans ´else´, extensions pour les petits outils, ´?.let´ pour le null.
` },
    { t: 'Coroutines : faire plusieurs choses à la fois', md: R`
### Le problème
Un appel réseau dure 300 ms. Bloquer le fil principal d'Android pendant ce temps fige l'écran. Une **coroutine** se **suspend** : elle rend le fil, puis reprend au même endroit.

´´´kotlin
suspend fun profil(id: Int): Profil = api.charger(id)    // « suspend » : peut attendre

viewModelScope.launch {
    val p = profil(4)                 // écrit comme du code ordinaire
    _etat.value = Succes(p)
}
´´´

### En parallèle
´´´kotlin
coroutineScope {
    val a = async { profil(1) }
    val b = async { commandes(1) }
    afficher(a.await(), b.await())    // durée = la plus longue, pas la somme
}
´´´

### Choisir le bon fil
| Répartiteur | Pour |
|---|---|
| ´Dispatchers.Main´ | toucher à l'écran |
| ´Dispatchers.IO´ | réseau, disque, base |
| ´Dispatchers.Default´ | calcul |

´withContext(Dispatchers.IO) { … }´ change de fil le temps d'un bloc.

### La concurrence structurée
Une coroutine appartient à une **portée**. Quand l'écran disparaît, ´viewModelScope´ annule tout ce qu'il contient : pas de fuite, pas de réponse qui arrive sur un écran fermé.

>! ´GlobalScope.launch´ échappe à cette règle : à éviter. Et n'avalez pas ´CancellationException´ dans un ´catch (e: Exception)´ : relancez-la.

### Flow : une suite de valeurs dans le temps
´´´kotlin
recherche.debounce(300).filter { it.length > 2 }
    .flatMapLatest { api.chercher(it) }     // annule la recherche précédente
    .collect { afficher(it) }
´´´

>+ ´suspend´ = peut attendre sans bloquer. ´async/await´ = en parallèle. Portée = annulation automatique. ´Flow´ = plusieurs valeurs.
` },
    { t: 'Projet, tests et interopérabilité avec Java', md: R`
### L'organisation d'un projet Gradle
´´´text
mon-app/
  build.gradle.kts        dépendances et version de Kotlin
  src/main/kotlin/        le code
  src/test/kotlin/        les tests
´´´
´´´kotlin
plugins { kotlin("jvm") version "2.1.0" }
dependencies { testImplementation(kotlin("test")) }
tasks.test { useJUnitPlatform() }
´´´

### Un test
´´´kotlin
class PanierTest {
    @Test fun ´le total additionne les prix´() {     // un nom en toutes lettres
        val p = Panier().apply { ajouter(Produit("Stylo", 2.5)) }
        assertEquals(2.5, p.total)
    }
}
´´´

### Avec Java
Kotlin et Java se mélangent dans un même projet. Deux pièges :
- un type venu de Java s'écrit ´String!´ : Kotlin **ne sait pas** s'il peut être null. Donnez-lui un type explicite (´val s: String? = javaObj.nom´) ;
- depuis Java, ajoutez ´@JvmStatic´ ou ´@JvmOverloads´ pour des appels naturels.

### Où utiliser Kotlin ?
| Domaine | Outil |
|---|---|
| Android | Jetpack Compose |
| serveur | Ktor, Spring Boot |
| code commun Android et iOS | Kotlin Multiplatform |

>+ Gradle construit, ´kotlin.test´ vérifie, et tout l'écosystème Java reste disponible.
` },
  ]);

  RD.moreLessons('csharp-lang', [
    { t: 'Null, exceptions et ressources', md: R`
### Les types nullables
Avec ´<Nullable>enable</Nullable>´ dans le ´.csproj´, ´string´ ne doit jamais être null et ´string?´ peut l'être. Le compilateur prévient.
´´´csharp
string? ville = null;
int n = ville?.Length ?? 0;        // appel sûr + valeur par défaut
ville ??= "Douala";                // affecte seulement si null
if (ville is { Length: > 3 } v) Console.WriteLine(v);
Console.WriteLine(n);
´´´

### Les exceptions
´´´csharp
try { Payer(montant); }
catch (HttpRequestException e) when (e.StatusCode == HttpStatusCode.TooManyRequests) { await Task.Delay(1000); }
catch (PaiementRefuse e) { journal.LogWarning(e, "Refusé {Id}", id); throw; }
´´´
>! ´throw;´ garde l'origine de l'erreur, ´throw e;´ l'efface.

### Libérer les ressources
Fichier, connexion, verrou : tout objet ´IDisposable´ se déclare avec ´using´, qui le ferme même en cas d'exception.
´´´csharp
using var flux = File.OpenRead("donnees.csv");
using var lecteur = new StreamReader(flux);
´´´

### Classe, struct ou record ?
| Type | Copie | Égalité | Usage |
|---|---|---|---|
| ´class´ | référence | même objet | entités, services |
| ´record´ | référence | **mêmes valeurs** | données échangées (DTO) |
| ´struct´ | valeur | mêmes valeurs | petits objets (point, montant) |

´´´csharp
var a = new Produit("Stylo", 2m);
var b = a with { Prix = 3m };          // copie modifiée
Console.WriteLine($"{a == new Produit("Stylo", 2m)} {b.Prix}");
record Produit(string Nom, decimal Prix);
´´´

>+ Nullable activé, ´??´ et ´?.´, ´using´ pour tout ce qui se ferme, ´record´ pour les données.
` },
    { t: 'LINQ et asynchrone sans piège', md: R`
### LINQ est paresseux
Une requête LINQ ne calcule rien avant d'être parcourue.
´´´csharp
var nums = new List<int> { 1, 2, 3 };
var grands = nums.Where(n => n > 1);     // rien n'est calculé
nums.Add(4);
Console.WriteLine(grands.Count());       // 3 : le 4 est compté
Console.WriteLine(string.Join(",", nums.Chunk(2).Select(c => c.Sum())));
´´´
´ToList()´ fige le résultat. Sans lui, parcourir deux fois refait deux fois le travail (deux requêtes SQL avec Entity Framework).

### Les opérations à connaître
| Besoin | Méthode |
|---|---|
| filtrer, transformer | ´Where´, ´Select´, ´SelectMany´ |
| regrouper | ´GroupBy´, ´ToLookup´, ´ToDictionary´ |
| un élément | ´First´, ´FirstOrDefault´, ´Single´ |
| tester | ´Any´ (plus rapide que ´Count() > 0´), ´All´ |
| ordonner | ´OrderBy(…).ThenByDescending(…)´ |

### async / await
´´´csharp
public async Task<Profil> ChargerAsync(int id, CancellationToken ct)
{
    var profil = http.GetFromJsonAsync<Profil>($"/p/{id}", ct);
    var notes  = http.GetFromJsonAsync<Note[]>($"/n/{id}", ct);
    await Task.WhenAll(profil, notes);            // en parallèle
    return (await profil)! with { Notes = (await notes)! };
}
´´´
>! Trois erreurs classiques : ´.Result´ ou ´.Wait()´ (interblocage), ´async void´ (l'exception fait tomber le programme), et oublier de transmettre le ´CancellationToken´.

>+ ´ToList()´ quand on réutilise, ´Task.WhenAll´ en parallèle, ´await´ jusqu'en haut.
` },
    { t: 'ASP.NET Core, injection et tests', md: R`
### Une API en quinze lignes
´´´csharp
var b = WebApplication.CreateBuilder(args);
b.Services.AddDbContext<Boutique>(o => o.UseNpgsql(b.Configuration.GetConnectionString("Db")));
b.Services.AddScoped<ServiceCommande>();
var app = b.Build();

app.MapGet("/produits/{id:int}", async (int id, Boutique db) =>
    await db.Produits.FindAsync(id) is { } p ? Results.Ok(p) : Results.NotFound());
app.Run();
´´´

### Les durées de vie
| Enregistrement | Une instance par | Exemple |
|---|---|---|
| ´AddSingleton´ | application | cache, configuration |
| ´AddScoped´ | requête HTTP | ´DbContext´, services métier |
| ´AddTransient´ | demande | petits outils sans état |

>! Un singleton qui reçoit un service *scoped* le garde pour toujours : connexions partagées, données mélangées.

### Tester
´´´csharp
public class PanierTests
{
    [Theory]
    [InlineData(2, 5, 10)]
    [InlineData(0, 5, 0)]
    public void Total(int qte, int prix, int attendu) => Assert.Equal(attendu, Panier.Total(qte, prix));
}
´´´

### Les commandes
´´´powershell
dotnet new webapi -n Boutique        # créer
dotnet add package Dapper            # ajouter une bibliothèque
dotnet watch run                     # relancer à chaque modification
dotnet test                          # tester
dotnet publish -c Release            # préparer la mise en ligne
´´´

>+ L'injection de dépendances est au centre d'ASP.NET : choisissez bien la durée de vie, testez avec xUnit.
` },
  ]);

  RD.moreLessons('go-lang', [
    { t: 'Slices, maps, structures et interfaces', md: R`
### Une slice est une fenêtre sur un tableau
´´´go
package main

import "fmt"

func main() {
	a := []int{1, 2, 3, 4}
	b := a[:2]          // partage la mémoire de a
	b[0] = 99
	fmt.Println(a[0])   // 99
	b = append(b, 7)    // écrase a[2] !
	fmt.Println(a)

	c := make([]int, 2)
	copy(c, a)          // vraie copie
	c[0] = 0
	fmt.Println(a[0], len(b), cap(b))
}
´´´
>! ´append´ écrit dans le tableau d'origine s'il reste de la place. Pour une copie sûre : ´slices.Clone(a)´.

### Les maps
´´´go
v, ok := stock["stylo"]     // ok vaut false si la clé est absente
delete(stock, "stylo")
´´´
L'ordre de parcours est **volontairement aléatoire** : triez les clés pour un affichage stable.

### Structures et méthodes
´´´go
type Compte struct{ Solde int }

func (c *Compte) Deposer(m int) { c.Solde += m }    // pointeur : modifie
func (c Compte) Vide() bool     { return c.Solde == 0 } // valeur : copie
´´´

### Les interfaces sont implicites
´´´go
type Notifieur interface{ Envoyer(msg string) error }
´´´
Tout type qui possède cette méthode **est** un ´Notifieur´, sans le déclarer. En Go, on définit l'interface du côté de celui qui l'**utilise**, et on la garde petite.

>+ Slice = fenêtre partagée. Récepteur pointeur pour modifier. Petites interfaces, déclarées chez le consommateur.
` },
    { t: 'Erreurs et concurrence', md: R`
### Les erreurs sont des valeurs
´´´go
f, err := os.Open(chemin)
if err != nil {
	return fmt.Errorf("lire la configuration %s : %w", chemin, err)   // %w garde la cause
}
defer f.Close()                       // exécuté à la sortie de la fonction
´´´
Plus haut : ´errors.Is(err, os.ErrNotExist)´ retrouve la cause, ´errors.As´ récupère un type précis.

### Goroutines et canaux
´´´go
package main

import (
	"fmt"
	"sync"
)

func main() {
	taches := make(chan int)
	resultats := make(chan int, 10)
	var wg sync.WaitGroup
	for i := 0; i < 3; i++ {          // trois ouvriers
		wg.Add(1)
		go func() {
			defer wg.Done()
			for t := range taches {
				resultats <- t * t
			}
		}()
	}
	for i := 1; i <= 5; i++ {
		taches <- i
	}
	close(taches)                     // plus de travail : les ouvriers s'arrêtent
	wg.Wait()
	close(resultats)
	total := 0
	for r := range resultats {
		total += r
	}
	fmt.Println(total)
}
´´´

### Attendre avec une limite
´´´go
ctx, annuler := context.WithTimeout(ctx, 2*time.Second)
defer annuler()
select {
case r := <-reponse:
	return r, nil
case <-ctx.Done():
	return nil, ctx.Err()
}
´´´
>! Une goroutine bloquée sur un canal que personne ne lit **ne meurt jamais** : c'est la fuite la plus courante. ´go test -race´ détecte les accès concurrents.

>+ ´%w´ pour envelopper, ´defer´ pour fermer, un canal fermé termine un ´range´, un ´context´ pour chaque appel extérieur.
` },
    { t: 'Serveur, tests et outillage', md: R`
### Une API avec la bibliothèque standard
´´´go
mux := http.NewServeMux()
mux.HandleFunc("GET /produits/{id}", func(w http.ResponseWriter, r *http.Request) {
	p, err := depot.Trouver(r.Context(), r.PathValue("id"))
	if errors.Is(err, ErrAbsent) {
		http.Error(w, "introuvable", http.StatusNotFound)
		return                        // indispensable : http.Error n'arrête rien
	}
	w.Header().Set("Content-Type", "application/json")
	json.NewEncoder(w).Encode(p)
})
srv := &http.Server{Addr: ":8080", Handler: mux, ReadHeaderTimeout: 5 * time.Second}
log.Fatal(srv.ListenAndServe())
´´´

### Les tests en tableau
´´´go
func TestTotal(t *testing.T) {
	cas := []struct{ nom string; qte, prix, attendu int }{
		{"normal", 2, 5, 10}, {"vide", 0, 5, 0},
	}
	for _, c := range cas {
		t.Run(c.nom, func(t *testing.T) {
			if got := Total(c.qte, c.prix); got != c.attendu {
				t.Errorf("obtenu %d, attendu %d", got, c.attendu)
			}
		})
	}
}
´´´

### Les commandes
| Commande | Rôle |
|---|---|
| ´go mod init exemple.fr/app´ | créer un module |
| ´go get paquet@version´ | ajouter une dépendance |
| ´go test ./... -race -cover´ | tout tester |
| ´go vet ./...´ | erreurs suspectes |
| ´CGO_ENABLED=0 go build -o app .´ | un seul fichier, prêt pour une image ´scratch´ |

>+ Peu de dépendances, un format unique (´gofmt´), un binaire autonome : idéal pour les services et les outils en ligne de commande.
` },
  ]);

  RD.moreLessons('rust-lang', [
    { t: 'La propriété, vraiment comprise', md: R`
### Trois règles
1. Chaque valeur a **un** propriétaire.
2. Quand il sort de portée, la valeur est libérée.
3. On peut prêter : soit **plusieurs** lectures (´&T´), soit **une seule** écriture (´&mut T´), jamais les deux.

´´´rust
fn longueur(s: &str) -> usize { s.chars().count() }   // emprunte
fn crier(s: &mut String) { s.push('!'); }             // emprunte pour modifier
fn avaler(s: String) -> usize { s.len() }             // prend possession

fn main() {
    let mut mot = String::from("été");
    println!("{}", longueur(&mot));
    crier(&mut mot);
    println!("{mot}");
    println!("{}", avaler(mot));
    // println!("{mot}");   // erreur : la valeur a été déplacée
}
´´´
Le dernier nombre vaut 6 : ´len()´ compte des **octets**, et ´é´ en occupe deux.

### Les messages du compilateur
| Message | Ce qui se passe | Solutions |
|---|---|---|
| ´borrow of moved value´ | valeur donnée puis réutilisée | passer ´&x´, ou ´x.clone()´ si la copie est voulue |
| ´cannot borrow as mutable … also borrowed as immutable´ | on modifie ce qu'on est en train de lire | terminer la lecture avant, ou collecter d'abord |
| ´does not live long enough´ | une référence survit à sa valeur | renvoyer la valeur elle-même |

### ´String´ ou ´&str´ ?
Paramètre : ´&str´ (accepte tout). Champ de structure ou valeur créée : ´String´.

>? Grâce à ces règles, pas de ramasse-miettes, pas de double libération, et pas d'accès concurrent dangereux : tout est vérifié **à la compilation**.

>+ Empruntez par défaut, prenez possession quand vous gardez la valeur, clonez en dernier recours mais sans honte au début.
` },
    { t: 'Option, Result, traits et itérateurs', md: R`
### L'absence et l'erreur dans le type
´´´rust
use std::num::ParseIntError;

fn somme(texte: &str) -> Result<i32, ParseIntError> {
    let mut total = 0;
    for m in texte.split(',') {
        total += m.trim().parse::<i32>()?;   // « ? » : renvoie l'erreur aussitôt
    }
    Ok(total)
}

fn main() {
    println!("{:?}", somme("1, 2,3"));
    println!("{}", somme("1,x").is_err());
    let premier: Option<&str> = "a b".split(' ').next();
    if let Some(p) = premier {
        println!("{p}");
    }
}
´´´
>! ´unwrap()´ arrête le programme en cas d'erreur. Acceptable dans un essai ou un test ; ailleurs : ´?´, ´unwrap_or(…)´ ou ´match´.

### Les traits
´´´rust
trait Aire { fn aire(&self) -> f64; }
struct Carre(f64);
impl Aire for Carre { fn aire(&self) -> f64 { self.0 * self.0 } }

fn total(formes: &[Box<dyn Aire>]) -> f64 { formes.iter().map(|f| f.aire()).sum() }

fn main() { println!("{}", total(&[Box::new(Carre(2.0)), Box::new(Carre(1.0))])); }
´´´
´#[derive(Debug, Clone, PartialEq)]´ écrit les implémentations courantes à votre place.

### Les itérateurs
´iter()´ prête, ´iter_mut()´ prête pour modifier, ´into_iter()´ consomme. Ils sont paresseux : rien ne se passe avant ´collect´, ´sum´, ´for´…

>+ ´Option´ pour l'absence, ´Result´ et ´?´ pour l'erreur, traits pour le comportement commun, itérateurs sans coût supplémentaire.
` },
    { t: 'Cargo, concurrence et usages', md: R`
### Cargo
´´´powershell
cargo new outil          # créer
cargo add serde --features derive
cargo run                # compiler et lancer
cargo test               # tester
cargo clippy             # conseils d'un relecteur expérimenté
cargo build --release    # version rapide (bien plus que la version de mise au point)
´´´

### Tests, à côté du code
´´´rust
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn total_vide() { assert_eq!(total(&[]), 0); }
}
´´´

### Partager entre fils d'exécution
´´´rust
use std::sync::{Arc, Mutex};
use std::thread;

fn main() {
    let compteur = Arc::new(Mutex::new(0));
    let fils: Vec<_> = (0..4).map(|_| {
        let c = Arc::clone(&compteur);
        thread::spawn(move || { for _ in 0..1000 { *c.lock().unwrap() += 1; } })
    }).collect();
    for f in fils { f.join().unwrap(); }
    println!("{}", *compteur.lock().unwrap());
}
´´´
´Arc´ partage la propriété, ´Mutex´ garantit un seul accès à la fois. Oublier le verrou **ne compile pas**.

### Où Rust s'impose
Outils en ligne de commande (´ripgrep´, ´uv´), moteurs web, embarqué, WebAssembly, extensions rapides pour Python (PyO3) et Node.

>* Apprenez dans cet ordre : propriété, ´Result´, traits, itérateurs, puis seulement ´async´.
` },
  ]);

  RD.moreLessons('c-lang', [
    { t: 'Chaînes, structures et mémoire', md: R`
### Une chaîne est un tableau terminé par zéro
´´´c
#include <stdio.h>
#include <string.h>

int main(void) {
    char s[10] = "chat";
    printf("%zu %zu\n", strlen(s), sizeof s);   // 4 lettres, 10 octets réservés
    snprintf(s, sizeof s, "%s-%d", "lion", 42); // n'écrit jamais au-delà
    printf("%s %d\n", s, strcmp("a", "b") < 0);
    return 0;
}
´´´
>! ´strcpy´, ´strcat´, ´sprintf´ et ´gets´ ne connaissent pas la taille du tableau : débordement assuré un jour. Préférez ´snprintf´. Et ´s1 == s2´ compare deux **adresses**, pas deux textes.

### Structures
´´´c
typedef struct { char nom[32]; int age; } Personne;

void vieillir(Personne *p) { p->age++; }   // -> à travers un pointeur
´´´

### La mémoire à la main
´´´c
int *t = malloc(n * sizeof *t);
if (t == NULL) { perror("malloc"); return 1; }
int *plus = realloc(t, 2 * n * sizeof *t);
if (plus == NULL) { free(t); return 1; }     // ne pas perdre l'ancien
t = plus;
free(t);
t = NULL;
´´´
| Erreur | Conséquence |
|---|---|
| oublier ´free´ | fuite de mémoire |
| utiliser après ´free´ | résultat imprévisible, faille |
| ´free´ deux fois | arrêt brutal, faille |
| écrire hors du tableau | corruption silencieuse |

>+ Chaque ´malloc´ a son ´free´, chaque tableau voyage avec sa taille, chaque écriture est bornée.
` },
    { t: 'Fichiers, préprocesseur et compilation', md: R`
### Du code à l'exécutable
1. **préprocesseur** : remplace les ´#include´ et ´#define´ ;
2. **compilation** : chaque ´.c´ devient un ´.o´ ;
3. **édition de liens** : les ´.o´ et les bibliothèques forment le programme.

| Message | Étape | Cause |
|---|---|---|
| ´implicit declaration of function´ | compilation | ´#include´ manquant |
| ´undefined reference to 'sqrt'´ | liens | bibliothèque manquante (´-lm´) |
| ´multiple definition of´ | liens | une fonction **définie** dans un ´.h´ |
| ´Segmentation fault´ | exécution | pointeur invalide |

### Plusieurs fichiers
´´´c
/* pile.h : ce que les autres ont le droit d'utiliser */
#ifndef PILE_H
#define PILE_H
typedef struct Pile Pile;
Pile *pile_creer(void);
void pile_empiler(Pile *p, int v);
#endif
´´´

### Compiler sérieusement
´´´bash
gcc -std=c17 -Wall -Wextra -g -fsanitize=address,undefined main.c pile.c -o app
´´´
Les avertissements signalent de vrais bugs. ´-fsanitize´ arrête le programme **à la ligne fautive**.

### Un Makefile minimal
´´´makefile
CFLAGS = -Wall -Wextra -g
app: main.o pile.o
	$(CC) $^ -o $@
clean:
	rm -f *.o app
´´´
>! Dans un Makefile, le décalage est une **tabulation**. Des espaces donnent ´missing separator´.

>+ ´.h´ pour les déclarations, ´.c´ pour le code, tous les avertissements, et l'AddressSanitizer pendant le développement.
` },
    { t: 'Pointeurs de fonction et lecture robuste', md: R`
### Une fonction en paramètre
´´´c
#include <stdio.h>
#include <stdlib.h>

static int croissant(const void *a, const void *b) {
    int x = *(const int *)a, y = *(const int *)b;
    return (x > y) - (x < y);           // évite le dépassement de x - y
}

int main(void) {
    int t[] = {5, -3, 9, 1};
    size_t n = sizeof t / sizeof t[0];
    qsort(t, n, sizeof t[0], croissant);
    for (size_t i = 0; i < n; i++) printf("%d ", t[i]);
    printf("\n");
    return 0;
}
´´´
Même principe pour les pilotes, les menus et les évènements : une table de pointeurs de fonction.

### Lire un nombre sans se faire piéger
´´´c
char ligne[64];
if (fgets(ligne, sizeof ligne, stdin)) {
    char *fin;
    errno = 0;
    long v = strtol(ligne, &fin, 10);
    if (fin == ligne || errno == ERANGE) puts("nombre invalide");
}
´´´
´scanf("%d")´ laisse les caractères invalides dans le tampon : la boucle suivante tourne alors à l'infini.

### Types de taille fixe
´#include <stdint.h>´ : ´int32_t´, ´uint8_t´, ´uint64_t´. Indispensable pour un protocole, un fichier binaire ou un microcontrôleur.

>+ Comparer sans soustraire, lire avec ´fgets´ puis ´strtol´, choisir des tailles fixes pour tout ce qui sort du programme.
` },
  ]);

  RD.moreLessons('cpp-lang', [
    { t: 'RAII et pointeurs intelligents', md: R`
### L'idée centrale du C++
Une ressource est acquise dans un **constructeur** et rendue dans le **destructeur**, appelé automatiquement à la fin de la portée, même en cas d'exception. C'est le **RAII**.
´´´cpp
#include <iostream>
#include <memory>

struct Fichier {
    explicit Fichier(const char* n) { std::cout << "ouvre " << n << "\n"; }
    ~Fichier() { std::cout << "ferme\n"; }
};

int main() {
    {
        auto f = std::make_unique<Fichier>("a.txt");
        std::cout << "travail\n";
    }                                   // fermé ici, sans rien écrire
    std::cout << "fin\n";
}
´´´

| Pointeur | Propriétaire | Usage |
|---|---|---|
| ´std::unique_ptr´ | un seul | **par défaut** |
| ´std::shared_ptr´ | plusieurs | partage réel, compteur de références |
| ´std::weak_ptr´ | aucun | casser un cycle de ´shared_ptr´ |
| ´T*´ ou ´T&´ | aucun | simplement regarder |

>! ´new´ et ´delete´ n'ont presque plus leur place dans du code moderne.

### La règle de zéro
Composez vos classes avec ´std::string´, ´std::vector´ et des pointeurs intelligents : copie, déplacement et destruction sont alors corrects **sans rien écrire**.

>+ Une ressource = un objet. ´unique_ptr´ d'abord. Zéro ´delete´.
` },
    { t: 'La bibliothèque standard et le C++ moderne', md: R`
### Choisir un conteneur
| Besoin | Conteneur |
|---|---|
| presque toujours | ´std::vector´ |
| clé → valeur | ´std::unordered_map´ |
| clés triées | ´std::map´ |
| valeurs uniques | ´std::unordered_set´ |
| ajout aux deux bouts | ´std::deque´ |

´´´cpp
#include <algorithm>
#include <iostream>
#include <map>
#include <string>
#include <vector>

int main() {
    std::vector<std::string> mots{"kiwi", "figue", "kiwi", "noix"};
    std::map<std::string, int> n;
    for (const auto& m : mots) ++n[m];
    for (const auto& [mot, nb] : n) std::cout << mot << nb << " ";
    std::erase_if(mots, [](const auto& m) { return m.size() > 4; });
    std::sort(mots.begin(), mots.end(), std::greater<>());
    std::cout << "\n" << mots.front() << " " << mots.size() << "\n";
}
´´´

### Copier ou déplacer
Un paramètre se passe par ´const T&´ quand on lit, par valeur puis ´std::move´ quand on garde. ´std::move´ ne déplace rien lui-même : il **autorise** à vider l'objet, qu'il ne faut plus utiliser ensuite.

### Les pièges
- ajouter à un ´vector´ peut **invalider** les itérateurs et références déjà pris ;
- ´v[i]´ ne vérifie rien, ´v.at(i)´ lève une exception ;
- ´map[cle]´ **crée** l'entrée absente : utilisez ´find´ ou ´contains´ ;
- une lambda ´[&]´ gardée plus longtemps que ses variables lit de la mémoire libérée.

>+ ´vector´ par défaut, ´const auto&´ dans les boucles, algorithmes plutôt que boucles à la main.
` },
    { t: 'Modèles, héritage et construction du projet', md: R`
### Du code générique
´´´cpp
#include <concepts>
#include <iostream>

template <typename T>
concept Nombre = std::integral<T> || std::floating_point<T>;

template <Nombre T>
T borner(T v, T bas, T haut) { return v < bas ? bas : v > haut ? haut : v; }

int main() { std::cout << borner(12, 0, 10) << " " << borner(-0.5, 0.0, 1.0) << "\n"; }
´´´
Un **concept** (C++20) remplace trois pages d'erreurs par une phrase compréhensible.

### Polymorphisme
´´´cpp
struct Forme {
    virtual double aire() const = 0;
    virtual ~Forme() = default;          // indispensable
};
struct Carre final : Forme {
    explicit Carre(double c) : c(c) {}
    double aire() const override { return c * c; }
    double c;
};
´´´
>! Sans destructeur virtuel, supprimer un ´Carre´ à travers un ´Forme*´ est un comportement indéfini. Et passer une ´Forme´ **par valeur** coupe l'objet : utilisez une référence.

### CMake
´´´cmake
cmake_minimum_required(VERSION 3.20)
project(app CXX)
set(CMAKE_CXX_STANDARD 20)
add_executable(app main.cpp panier.cpp)
target_compile_options(app PRIVATE -Wall -Wextra)
´´´
´´´powershell
cmake -S . -B build
cmake --build build
´´´

### Où le C++ est utilisé
Jeux (Unreal), finance, navigateurs, robotique, moteurs d'IA (PyTorch est en C++ sous le capot).

>+ Concepts pour contraindre, ´override´ et destructeur virtuel pour hériter, CMake pour construire.
` },
  ]);
})();
