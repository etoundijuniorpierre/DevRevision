/* Compléments de cours : débuter, algorithmes, web, API, machine, liens entre technologies. */
(function () {
  const R = String.raw;

  RD.lessons('debuter-lire', [
    { t: 'Lire un programme comme l\'ordinateur', md: R`
### La méthode de la feuille
Prenez une feuille, une colonne par variable, et exécutez **ligne par ligne**. Rayez l'ancienne valeur quand elle change.
´´´python
total = 0
for n in [4, 1, 5]:
    if n > 2:
        total = total + n
print(total)
´´´
| Ligne exécutée | n | total |
|---|---|---|
| ´total = 0´ | | 0 |
| tour 1 : 4 > 2, on ajoute | 4 | 4 |
| tour 2 : 1 > 2 est faux | 1 | 4 |
| tour 3 : 5 > 2, on ajoute | 5 | 9 |
| ´print´ | | affiche **9** |

Cela paraît lent. C'est pourtant ce que font les professionnels devant un bug incompréhensible.

### Dans quel ordre lire ?
1. Les **noms** : fonctions et variables racontent l'histoire.
2. L'**entrée** et la **sortie** : que reçoit le programme, que rend-il ?
3. Les **boucles** : que se passe-t-il à chaque tour ?
4. Les **cas limites** : liste vide, zéro, un seul élément.

### Les quatre schémas à reconnaître
| Schéma | Départ | À chaque tour |
|---|---|---|
| additionner | ´total = 0´ | ´total += x´ |
| compter | ´n = 0´ | ´if …: n += 1´ |
| chercher le meilleur | ´m = liste[0]´ | ´if x > m: m = x´ |
| construire une liste | ´r = []´ | ´r.append(…)´ |

Neuf programmes de débutant sur dix combinent ces quatre schémas.

>+ Une feuille, une ligne à la fois. Reconnaître les schémas fait lire dix fois plus vite.
` },
    { t: 'Comprendre un message d\'erreur', md: R`
### Lire de bas en haut
´´´text
Traceback (most recent call last):
  File "main.py", line 5, in <module>
    print(moyenne([]))
  File "main.py", line 2, in moyenne
    return sum(notes) / len(notes)
ZeroDivisionError: division by zero
´´´
1. **Dernière ligne** : le type d'erreur et l'explication.
2. **Juste au-dessus** : la ligne où cela s'est produit (2).
3. **Plus haut** : qui l'a appelée (ligne 5), avec une liste vide. La **cause** est souvent là.

| Erreur | Cela veut dire | Vérifiez |
|---|---|---|
| ´SyntaxError´ | phrase mal écrite | deux-points, parenthèse, guillemet, parfois la ligne **d'avant** |
| ´IndentationError´ | mauvais décalage | 4 espaces, jamais de mélange avec des tabulations |
| ´NameError´ | nom inconnu | faute de frappe, variable créée plus tard |
| ´TypeError´ | mauvais type | texte + nombre ? mauvais nombre d'arguments ? |
| ´IndexError´ | hors de la liste | les indices vont de 0 à ´len - 1´ |
| ´KeyError´ | clé absente | ´dico.get(cle)´ |
| ´ValueError´ | bon type, valeur impossible | ´int("abc")´ |

### Pas d'erreur, mais un mauvais résultat
Affichez : ´print("total =", total, "n =", n)´ dans la boucle. Comparez avec votre feuille : la première différence désigne le coupable.

>* Expliquez votre code à voix haute, ligne par ligne, à un collègue ou à un canard en plastique. La réponse arrive souvent au milieu de la phrase.

>+ Le type d'erreur dit **quoi**, le numéro de ligne dit **où**, la pile d'appels dit **pourquoi**.
` },
  ]);

  RD.lessons('debuter-defis', [
    { t: 'Résoudre un problème en cinq étapes', md: R`
### Ne commencez jamais par le code
**Énoncé** : « Un cinéma fait payer 8 €, 5 € aux moins de 12 ans. Le mardi, tout le monde paie 5 €. Quel est le total pour une famille ? »

1. **Reformuler** : j'ai une liste d'âges et un jour ; je rends un montant.
2. **Un exemple à la main** : ´[40, 38, 9]´, samedi → 8 + 8 + 5 = 21.
3. **Les cas limites** : personne → 0 ; exactement 12 ans → 8 ; mardi → 5 chacun.
4. **Les étapes en français** : total à zéro ; pour chaque âge, trouver le prix, l'ajouter ; rendre le total.
5. **Traduire**, puis vérifier avec les exemples.
´´´python
def total(ages, jour):
    somme = 0
    for age in ages:
        if jour == "mardi" or age < 12:
            somme += 5
        else:
            somme += 8
    return somme

print(total([40, 38, 9], "samedi"), total([12], "lundi"), total([], "lundi"), total([40, 9], "mardi"))
´´´

### Découper
Un problème trop gros ? Cherchez un morceau qui a un **nom** : « le prix pour une personne ». Faites-en une fonction.

### Quand on est bloqué
| Depuis | Faire |
|---|---|
| 5 minutes | refaire un exemple à la main, plus petit |
| 15 minutes | premier indice, puis un nouvel essai |
| 30 minutes | lire la solution, la **comprendre**, la fermer, la réécrire de mémoire |
| le lendemain | refaire l'exercice : la révision programmée sert à cela |

>! Lire dix solutions n'apprend presque rien. En écrire une, maladroite, apprend beaucoup.

>+ Reformuler, exemple, cas limites, étapes, code. Le code n'est que la dernière étape.
` },
  ]);

  RD.lessons('ds-code', [
    { t: 'Quelle structure pour quel problème ?', md: R`
### Partir de l'opération la plus fréquente
| Je dois souvent… | Structure | Coût |
|---|---|---|
| lire par position | tableau | O(1) |
| tester la présence | ensemble | O(1) |
| associer une clé à une valeur | dictionnaire | O(1) |
| traiter le **dernier** arrivé | pile | O(1) |
| traiter le **premier** arrivé | file (´deque´) | O(1) |
| prendre le plus petit | tas (´heapq´) | O(log n) |
| garder un ordre, chercher un intervalle | arbre équilibré, liste triée | O(log n) |
| représenter des relations | graphe | selon le parcours |
| réunir des groupes | union-find | presque O(1) |
| chercher par début de mot | trie | O(longueur) |

### Reconnaître la technique dans l'énoncé
| Indice dans l'énoncé | Technique |
|---|---|
| « sous-tableau consécutif », « au plus k » | fenêtre glissante |
| « tableau trié », « paire dont la somme » | deux pointeurs |
| « plus court chemin » sans poids | parcours en largeur |
| « plus court chemin » avec prix | Dijkstra |
| « le plus petit x qui suffit » | dichotomie sur la réponse |
| « combien de façons », « le maximum en choisissant » | programmation dynamique |
| « toutes les combinaisons », n ≤ 20 | retour sur trace |
| « prochain plus grand » | pile monotone |
| « dépendances », « dans quel ordre » | tri topologique |

### Un exemple : la fenêtre glissante
La plus longue suite de lettres sans répétition :
´´´python
def plus_longue(s):
    vu, debut, meilleur = {}, 0, 0
    for fin, c in enumerate(s):
        if vu.get(c, -1) >= debut:
            debut = vu[c] + 1        # on saute après la répétition
        vu[c] = fin
        meilleur = max(meilleur, fin - debut + 1)
    return meilleur

print(plus_longue("abcabcbb"), plus_longue(""), plus_longue("abba"))
´´´
La version naïve essaie toutes les tranches : O(n³). Celle-ci passe **une** fois.

>+ Choisissez la structure d'après l'opération dominante, la technique d'après les mots de l'énoncé.
` },
    { t: 'Récursion et programmation dynamique', md: R`
### La récursion en deux questions
1. Quel est le cas **si simple** que je connais la réponse ?
2. Si je savais résoudre un problème **un peu plus petit**, comment finir ?

### De l'exponentiel au linéaire
Combien de façons de monter 40 marches, par pas de 1 ou 2 ?
´´´python
from functools import lru_cache

appels = 0
def naif(n):
    global appels
    appels += 1
    return 1 if n <= 1 else naif(n - 1) + naif(n - 2)

@lru_cache(maxsize=None)
def memo(n):                       # chaque valeur est calculée une seule fois
    return 1 if n <= 1 else memo(n - 1) + memo(n - 2)

def table(n):                      # du plus petit au plus grand, mémoire constante
    a = b = 1
    for _ in range(n - 1):
        a, b = b, a + b
    return b

print(naif(20), "en", appels, "appels")
print(memo(40), table(40))
´´´

### La recette
1. **État** : que doit-on savoir pour décider ? (´n´ marches restantes)
2. **Relation** : comment l'obtenir des états plus petits ?
3. **Départ** : les plus petits cas.
4. **Ordre** : calculer ce dont on a besoin **avant**.

| Problème classique | État |
|---|---|
| rendre la monnaie | montant |
| sac à dos | objets examinés, place restante |
| distance entre deux mots | position dans chacun |
| plus long sous-mot commun | position dans chacun |

>! La programmation dynamique ne sert que si les **mêmes** sous-problèmes reviennent. Sinon, une simple récursion suffit.

>+ Écrire la version récursive, y ajouter une mémoire, et seulement ensuite, si besoin, la transformer en tableau.
` },
  ]);

  RD.lessons('html-css', [
    { t: 'Une page complète, du squelette à la mise en page', md: R`
### Le squelette à connaître par cœur
´´´html
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Atelier vélo — réparations à Douala</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header><nav aria-label="Principale"><a href="/">Accueil</a> <a href="/tarifs">Tarifs</a></nav></header>
  <main>
    <h1>Votre vélo réparé en 24 heures</h1>
    <section aria-labelledby="t"><h2 id="t">Nos tarifs</h2> … </section>
  </main>
  <footer>Ouvert du mardi au samedi</footer>
</body>
</html>
´´´
Sans ´viewport´, un téléphone affiche la page en tout petit. Sans ´lang´, un lecteur d'écran prononce le français avec l'accent anglais.

### Trois réglages de départ
´´´css
*, *::before, *::after { box-sizing: border-box; }   /* la largeur comprend le padding */
body { margin: 0; font: 1rem/1.6 system-ui, sans-serif; }
img { max-width: 100%; height: auto; }
´´´

### Flex ou grid ?
| | Flexbox | Grid |
|---|---|---|
| Pense en | **une** direction | lignes **et** colonnes |
| Usage | barre de menu, boutons, alignement | page entière, galerie |
| Centrer | ´display:flex; justify-content:center; align-items:center´ | ´display:grid; place-items:center´ |

La galerie qui s'adapte toute seule, sans aucune condition d'écran :
´´´css
.galerie { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr)); }
´´´

### Le mobile d'abord
Écrivez le style du petit écran, puis ajoutez pour les grands : ´@media (min-width: 48rem) { … }´. Tailles en ´rem´, largeur de lecture limitée à ´65ch´.

>+ Des balises qui ont un sens, trois réglages de départ, flex pour une ligne, grid pour une grille, le mobile d'abord.
` },
    { t: 'La cascade, les couleurs et l\'accessibilité', md: R`
### Quelle règle gagne ?
1. l'**importance** (´!important´) ; 2. la **couche** (´@layer´) ; 3. la **spécificité** ; 4. l'**ordre** : la dernière.

| Sélecteur | Spécificité |
|---|---|
| ´p´ | 0-0-1 |
| ´.carte´ | 0-1-0 |
| ´.carte p:hover´ | 0-2-1 |
| ´#menu´ | 1-0-0 |

>* Des classes simples, peu imbriquées : vous n'aurez jamais besoin de ´!important´.

### Des variables, et un thème sombre en cinq lignes
´´´css
:root { color-scheme: light dark; --fond: #ffffff; --texte: #1c1c1e; --accent: #0a58ca; }
@media (prefers-color-scheme: dark) { :root { --fond: #16181d; --texte: #e8e8ea; --accent: #7db1ff; } }
body { background: var(--fond); color: var(--texte); }
a { color: var(--accent); }
´´´

### Accessible dès le départ
| Règle | Pourquoi |
|---|---|
| un ´<button>´ pour agir, un ´<a>´ pour aller | clavier et lecteurs d'écran fonctionnent sans rien ajouter |
| un ´<label for>´ par champ | sinon le champ n'a pas de nom |
| contraste d'au moins 4,5:1 | lisible au soleil et avec l'âge |
| ´:focus-visible´ bien visible | on navigue aussi au clavier |
| ´alt´ utile, ou ´alt=""´ si décoratif | l'image est lue, ou ignorée |
| pas d'information par la seule couleur | 1 homme sur 12 distingue mal le rouge et le vert |

Test rapide : débranchez la souris et utilisez votre page avec Tab, Entrée et Échap.

### Déboguer
Clic droit → *Inspecter*. L'onglet **Calculé** montre la valeur finale et la règle gagnante. ´* { outline: 1px solid red }´ révèle un débordement en une seconde.

>+ Peu de spécificité, des variables, le bon élément HTML plutôt que du JavaScript, et un essai au clavier.
` },
  ]);

  RD.lessons('api-pratique', [
    { t: 'Concevoir une API que l\'on aime utiliser', md: R`
### Des noms, pas des verbes
| Action | Requête | Réponse |
|---|---|---|
| lister | ´GET /commandes?statut=payee&limite=20´ | 200 |
| lire | ´GET /commandes/42´ | 200 ou 404 |
| créer | ´POST /commandes´ | **201** et l'en-tête ´Location´ |
| modifier une partie | ´PATCH /commandes/42´ | 200 |
| supprimer | ´DELETE /commandes/42´ | 204 |
| action particulière | ´POST /commandes/42/annulation´ | 200 |

### Le bon code
| Code | Quand |
|---|---|
| 400 / 422 | demande mal formée / valeurs invalides |
| 401 / 403 | non connecté / connecté mais interdit |
| 404 | absent (ou caché) |
| 409 | conflit : déjà existant, version dépassée |
| 429 | trop de demandes (avec ´Retry-After´) |
| 500 / 503 | bug / indisponible un moment |

>! Répondre ´200 {"erreur": "…"}´ trompe les clients, les caches et la surveillance.

### Des erreurs utiles
´´´json
{ "type": "https://api.exemple.fr/erreurs/stock", "title": "Stock insuffisant",
  "status": 409, "detail": "Il reste 2 gourdes, 5 demandées.", "produit": 7 }
´´´
C'est le format *Problem Details* (RFC 9457), servi en ´application/problem+json´.

### Paginer
| | ´?page=3´ | ´?apres=eyJpZCI6NDJ9´ (curseur) |
|---|---|---|
| Aller à la page 50 | oui | non |
| Données qui bougent | doublons, oublis | stable |
| Grande table | de plus en plus lent | constant |

### Ne pas créer deux fois
Le client envoie ´Idempotency-Key: 7f3a…´. Le serveur mémorise la réponse : une nouvelle tentative après une coupure la renvoie, sans rien recréer.

### Évoluer sans casser
Ajouter un champ facultatif : sans danger. Renommer, retirer, rendre obligatoire : **nouvelle version** (´/v2´) et une période de recouvrement annoncée.

>+ Noms au pluriel, codes justes, erreurs explicites, curseur, idempotence, et l'on n'enlève jamais rien par surprise.
` },
    { t: 'Appeler et tester une API', md: R`
### Un client qui résiste aux pannes
´´´python
import random, time

def reessayer(appel, essais=4):
    for i in range(essais):
        try:
            return appel()
        except ConnectionError:
            if i == essais - 1:
                raise
            attente = min(8, 2 ** i) * random.uniform(0.5, 1) / 100   # ÷ 100 pour la démonstration
            time.sleep(attente)

compteur = {"n": 0}
def capricieux():
    compteur["n"] += 1
    if compteur["n"] < 3:
        raise ConnectionError("503")
    return "ok après 3 essais"

print(reessayer(capricieux))
´´´
Quatre règles : un **délai** maximum sur chaque appel ; on ne réessaie que ce qui peut réussir (429, 502, 503, coupure), **jamais** un 400 ; attente croissante avec du **hasard** ; pour un ´POST´, une clé d'idempotence.

### Explorer
´´´bash
curl -i https://api.exemple.fr/produits/7
curl -X POST https://api.exemple.fr/produits -H 'Content-Type: application/json' -d '{"nom":"Gourde","prix":12.5}'
´´´
Sous PowerShell : ´Invoke-RestMethod -Method Post -Uri … -ContentType application/json -Body (@{nom="Gourde"} | ConvertTo-Json)´. Postman, Bruno ou un fichier ´.http´ dans VS Code gardent vos requêtes ; la ligne de commande ´postman collection run´ les rejoue dans la CI.

### Que tester ?
| Pour chaque route | Exemple |
|---|---|
| le cas normal | 201 et le bon contenu |
| chaque champ invalide | 422, message précis |
| sans connexion, puis avec un autre compte | 401, puis 404 |
| deux fois la même demande | une seule création |
| liste vide, dernière page | 200 et ´[]´ |

### Documenter sans effort
FastAPI, Spring (springdoc) et ASP.NET produisent un schéma **OpenAPI**. Il sert à la documentation, aux types du frontend, aux tests de contrat et aux faux serveurs.

### Les webhooks
Ici, c'est **vous** qui êtes appelé. Vérifiez la signature sur le corps **brut**, répondez 200 tout de suite, travaillez après, et attendez-vous à recevoir le même évènement deux fois.

>+ Délai, nouvelles tentatives raisonnées, idempotence, signature. Testez les refus autant que les succès.
` },
  ]);

  RD.moreLessons('archi', [
    { t: 'Nombres, mémoire et vitesse', md: R`
### Compter en binaire et en hexadécimal
´1011´ = 8 + 0 + 2 + 1 = **11**. Un chiffre hexadécimal vaut exactement 4 bits : ´0xB´ = ´1011´, ´0xFF´ = 255. D'où son usage pour les couleurs, les adresses et les empreintes.

### Les négatifs : complément à deux
Sur 8 bits, on va de −128 à 127. Pour obtenir −5 : écrire 5 (´00000101´), inverser (´11111010´), ajouter 1 (´11111011´). L'intérêt : le processeur additionne positifs et négatifs avec **le même circuit**. Le revers : 127 + 1 = −128, un **dépassement**.

### Les nombres à virgule
´´´python
from decimal import Decimal
print(0.1 + 0.2, 0.1 + 0.2 == 0.3)
print(Decimal("0.1") + Decimal("0.2"))
print(2.0 ** 53 + 1 == 2.0 ** 53)          # au-delà, les entiers ne sont plus tous représentés
´´´
Pour l'argent : des centimes entiers ou un type décimal, jamais ´float´.

### Les ordres de grandeur à retenir
| Accès | Temps | Si un cycle durait 1 seconde |
|---|---|---|
| registre | 0,3 ns | 1 s |
| cache L1 | 1 ns | 4 s |
| cache L3 | 15 ns | 1 min |
| mémoire vive | 80 ns | 4 min |
| SSD | 100 µs | 4 jours |
| réseau, même ville | 1 ms | 1 mois |
| réseau, autre continent | 150 ms | 15 ans |

>? Voilà pourquoi une boucle qui interroge la base 1 000 fois est lente, même si chaque requête est « rapide » : c'est le **trajet** qui coûte.

### Le cache aime l'ordre
Parcourir une grande matrice ligne par ligne peut être dix fois plus rapide que colonne par colonne : le processeur charge 64 octets voisins à la fois. Même calcul, autre ordre.

>+ Hexadécimal = 4 bits par chiffre. Entiers bornés, flottants approchés. La mémoire est lente, le réseau plus encore.
` },
  ]);

  RD.moreLessons('os', [
    { t: 'Processus, fils d\'exécution et synchronisation', md: R`
### Processus ou fil d'exécution ?
| | Processus | Thread |
|---|---|---|
| Mémoire | **séparée** | **partagée** |
| Création | lente | rapide |
| Un plantage | reste isolé | emporte tout le programme |
| Échange | tube, socket, fichier | une variable (avec un verrou) |

### La course critique
´compteur += 1´, ce sont **trois** opérations : lire, ajouter, écrire. Deux fils peuvent lire la même valeur, et une addition disparaît.
´´´python
import threading
compteur, verrou = 0, threading.Lock()

def travailler():
    global compteur
    for _ in range(50_000):
        with verrou:                 # un seul à la fois ici
            compteur += 1

fils = [threading.Thread(target=travailler) for _ in range(4)]
for f in fils: f.start()
for f in fils: f.join()
print(compteur)
´´´

### L'interblocage
A tient le verrou 1 et attend le 2 ; B tient le 2 et attend le 1. Plus rien n'avance.
Le remède le plus simple : **toujours prendre les verrous dans le même ordre**. Sinon, un délai d'attente. Les bases de données, elles, détectent le cercle et annulent une des transactions.

### La mémoire virtuelle
Chaque processus croit posséder toute la mémoire. Le système traduit ses adresses, page de 4 Ko par page de 4 Ko. Conséquences : les programmes sont isolés, la mémoire peut déborder sur le disque, et un fichier peut être « projeté » en mémoire.

### Attendre sans bloquer
Un serveur ne crée pas 10 000 threads pour 10 000 clients : il demande au système « préviens-moi quand l'un d'eux a quelque chose » (´epoll´, IOCP). C'est le moteur caché de Node, nginx et ´asyncio´.

>+ Processus isolés, threads partagés. Un verrou autour de chaque donnée partagée, toujours dans le même ordre.
` },
  ]);

  RD.moreLessons('memoire-c', [
    { t: 'Voir la mémoire pour de vrai', md: R`
### Où vivent les variables ?
´´´text
adresses hautes  │ pile (stack)   variables locales, retours de fonction   ▼
                 │      …
                 │ tas (heap)     malloc / new                              ▲
                 │ données        variables globales et static
adresses basses  │ code           instructions, chaînes littérales (lecture seule)
´´´
| | Pile | Tas |
|---|---|---|
| Vitesse | immédiate | plus lente |
| Durée de vie | la fonction | jusqu'à ´free´ |
| Taille | 1 à 8 Mo | toute la mémoire |
| Erreur typique | récursion infinie (*stack overflow*) | fuite, double libération |

### Le piège de l'adresse locale
´´´c
int *mauvais(void) { int x = 5; return &x; }   // x n'existe plus après le retour !
´´´
Renvoyez la **valeur**, remplissez une variable fournie par l'appelant, ou utilisez ´malloc´.

### Afficher les octets
´´´c
#include <stdio.h>
#include <stdint.h>
int main(void) {
    uint32_t n = 0x12345678;
    unsigned char *o = (unsigned char *)&n;
    for (int i = 0; i < 4; i++) printf("%02x ", o[i]);
    printf("\n");
    return 0;
}
´´´
Résultat ´78 56 34 12´ : votre processeur range d'abord l'octet **faible** (petit-boutiste). Le réseau fait l'inverse, d'où ´htonl()´.

### Comment naît une faille
Un tableau local de 16 octets, une copie sans vérification de 40 octets : les suivants écrasent l'**adresse de retour** de la fonction. L'attaquant choisit alors où le programme continue. Les défenses modernes (canari, adresses aléatoires, pile non exécutable) compliquent l'attaque ; borner la copie la **supprime**.

### Et avec un ramasse-miettes ?
Java, Go, Python libèrent pour vous, mais une fuite reste possible : une liste globale qui grossit, un cache sans limite, un abonnement jamais retiré.

>+ Pile pour le court terme, tas pour ce qui dure. Ne renvoyez jamais l'adresse d'une variable locale. Bornez chaque copie.
` },
  ]);

  RD.moreLessons('embarque', [
    { t: 'Un premier objet, du capteur au nuage', md: R`
### Le matériel conseillé
| Carte | Pour | Prix |
|---|---|---|
| **Arduino Uno** | débuter, moteurs, capteurs simples | 10 à 25 € |
| **ESP32** | Wi-Fi et Bluetooth intégrés | 5 à 10 € |
| **Raspberry Pi Pico** | MicroPython, très bon marché | 5 € |
| **Raspberry Pi 5** | un vrai Linux : caméra, serveur | 60 € et plus |

Sans matériel : le simulateur *Wokwi* fonctionne dans le navigateur (en ligne).

### Sans jamais bloquer
´´´cpp
const int LED = 2, BOUTON = 4;
unsigned long dernier = 0;
bool etat = false;

void setup() { pinMode(LED, OUTPUT); pinMode(BOUTON, INPUT_PULLUP); Serial.begin(115200); }

void loop() {
  if (millis() - dernier >= 1000) {      // une fois par seconde, sans delay()
    dernier = millis();
    etat = !etat;
    digitalWrite(LED, etat);
  }
  if (digitalRead(BOUTON) == LOW) Serial.println("appui");   // toujours réactif
}
´´´

### Les liaisons
| Bus | Fils | Vitesse | Usage |
|---|---|---|---|
| UART | 2 | faible | console, GPS |
| I²C | 2, plusieurs appareils | moyenne | capteurs, petit écran |
| SPI | 4 | élevée | carte SD, écran couleur |

>! Un ESP32 fonctionne en **3,3 V** : un signal de 5 V l'abîme. Une LED a toujours besoin d'une résistance (220 à 330 Ω).

### Envoyer les mesures
MQTT : l'objet **publie** sur ´serre/1/temperature´, d'autres **s'abonnent**. Mosquitto (serveur), une base temporelle, Grafana (courbes) : les trois tournent dans un seul ´compose.yaml´ sur votre PC.

### Avant de le confier au monde
Mot de passe différent par appareil, TLS, mise à jour à distance **signée**, chien de garde, et un comportement prévu quand le réseau tombe (stocker, puis envoyer).

>+ ´millis()´ plutôt que ´delay()´, attention aux tensions, MQTT pour parler, mises à jour signées.
` },
  ]);

  // ===== Liens
  RD.moreLessons('carte', [
    { t: 'Passer d\'un langage à l\'autre', md: R`
### Ce qui ne change pas
Variables, conditions, boucles, fonctions, collections : vous ne les réapprendrez **jamais**. Un deuxième langage prend quelques semaines, pas des mois.

| Idée | Python | JavaScript | Java | Go |
|---|---|---|---|---|
| afficher | ´print(x)´ | ´console.log(x)´ | ´System.out.println(x)´ | ´fmt.Println(x)´ |
| liste | ´[1, 2]´ | ´[1, 2]´ | ´List.of(1, 2)´ | ´[]int{1, 2}´ |
| dictionnaire | ´{"a": 1}´ | ´new Map([["a", 1]])´ | ´Map.of("a", 1)´ | ´map[string]int{"a": 1}´ |
| parcourir | ´for x in l:´ | ´for (const x of l)´ | ´for (var x : l)´ | ´for _, x := range l´ |
| fonction courte | ´lambda x: x * 2´ | ´x => x * 2´ | ´x -> x * 2´ | ´func(x int) int { … }´ |
| erreur | ´try / except´ | ´try / catch´ | ´try / catch´ | ´if err != nil´ |
| absence | ´None´ | ´null´, ´undefined´ | ´null´, ´Optional´ | ´nil´, valeur zéro |

La page **Comparer les langages** montre les onze côte à côte.

### Ce qui change vraiment
1. **Les types** : vérifiés avant (Java, Rust) ou pendant l'exécution (Python).
2. **La mémoire** : ramasse-miettes, propriété (Rust), à la main (C).
3. **La concurrence** : une boucle d'évènements (JavaScript), des goroutines (Go), des threads (Java).
4. **L'écosystème** : c'est lui que l'on met du temps à connaître.

### La méthode en une semaine
| Jour | Objectif |
|---|---|
| 1 | installer, afficher, lire une entrée, cinq exercices déjà résolus ailleurs |
| 2 | collections et textes |
| 3 | fonctions, erreurs, fichiers |
| 4 | classes ou structures, l'idiome du langage |
| 5 | tests et gestion des paquets |
| 6–7 | un petit outil utile, refait à partir d'un projet connu |

>* Refaites ici le **même** exercice dans deux langages : la barre de langue est faite pour cela.

>+ Traduisez d'abord, puis apprenez à écrire « comme les gens du pays ».
` },
  ]);

  RD.moreLessons('communication', [
    { t: 'Une même fonction, de la base à l\'écran', md: R`
Suivons **une seule** donnée à travers quatre technologies.

### 1. La base (SQL)
´´´sql
CREATE TABLE produits (id SERIAL PRIMARY KEY, nom TEXT NOT NULL, prix_centimes INT NOT NULL CHECK (prix_centimes >= 0));
´´´

### 2. L'API (Python)
´´´python
class Produit(BaseModel):
    id: int
    nom: str
    prix: float                                  # traduction : centimes -> euros

@app.get("/api/produits", response_model=list[Produit])
def lister(db: Session = Depends(session)):
    return [Produit(id=p.id, nom=p.nom, prix=p.prix_centimes / 100) for p in db.scalars(select(ProduitDB))]
´´´

### 3. Le frontend (TypeScript et React)
´´´tsx
type Produit = { id: number; nom: string; prix: number };       // même forme que l'API

export function Produits() {
  const { data, error, isPending } = useQuery({
    queryKey: ['produits'],
    queryFn: async (): Promise<Produit[]> => {
      const r = await fetch('/api/produits');
      if (!r.ok) throw new Error('HTTP ' + r.status);      // fetch n'échoue pas sur un 500
      return r.json();
    },
  });
  if (isPending) return <p>Chargement…</p>;
  if (error) return <p role="alert">Impossible de charger les produits.</p>;
  return <ul>{data.map((p) => <li key={p.id}>{p.nom} — {p.prix.toFixed(2)} €</li>)}</ul>;
}
´´´

### 4. L'assemblage (Docker Compose)
nginx sert le frontend et transmet ´/api´ à l'API, qui joint la base par le nom ´db´. Une seule adresse pour le navigateur : pas de CORS.

### Où cela casse, d'habitude
| Couture | Panne typique | Prévention |
|---|---|---|
| base ↔ API | colonne renommée | migrations, tests avec une vraie base |
| API ↔ front | champ absent, date en texte | types produits depuis OpenAPI |
| front ↔ navigateur | CORS, cookie refusé | même domaine, ´SameSite´ |
| conteneur ↔ conteneur | ´localhost´ | nom du service |

>+ Chaque frontière **traduit** la donnée. C'est là que se cachent les bugs : c'est là qu'il faut des types et des tests.
` },
  ]);

  RD.moreLessons('bout-en-bout', [
    { t: 'Trouver la panne : une enquête complète', md: R`
### Le signalement
« Depuis ce matin, je n'arrive plus à valider mon panier. »

### L'enquête
| Où regarder | Ce qu'on voit | Ce qu'on en déduit |
|---|---|---|
| navigateur, onglet Réseau | ´POST /api/commandes´ → **504** après 60 s | le front va bien, le serveur ne répond pas à temps |
| nginx | ´upstream timed out´ | l'API est trop lente |
| API, même identifiant de requête | la requête SQL a pris 58 s | ce n'est pas le code Python |
| base : ´pg_stat_activity´ | la transaction attend un **verrou** | une autre la bloque |
| base : qui tient le verrou ? | un script d'import lancé à 8 h, sans ´COMMIT´ | **cause trouvée** |

### Réparer, puis empêcher
1. **Tout de suite** : terminer la session bloquante.
2. **Cette semaine** : import par lots de 1 000 lignes, validés un par un.
3. **Pour toujours** : ´lock_timeout´ et ´idle_in_transaction_session_timeout´, alerte quand une transaction dépasse une minute.

### L'identifiant qui relie tout
Le premier serveur crée un identifiant (´X-Request-ID´), que chaque service recopie dans ses journaux et transmet. Une recherche suffit alors pour suivre un clic à travers toutes les couches. OpenTelemetry automatise cela.

### Les trois regards
- **métriques** : *est-ce que* cela va mal ? (débit, erreurs, durée, saturation)
- **traces** : *où* est-ce lent ?
- **journaux** : *pourquoi* ?

### L'arbre de décision
´´´text
Une requête part-elle du navigateur ?
 ├─ non ─▶ JavaScript : onglet Console
 └─ oui ─▶ code de réponse ?
        ├─ aucun ──▶ réseau, DNS, CORS, certificat
        ├─ 4xx ───▶ données envoyées, session, droits
        ├─ 502 ───▶ l'API est arrêtée
        ├─ 504 ───▶ l'API attend quelque chose : base, service externe
        └─ 500 ───▶ exception : journaux de l'API
´´´

>+ Une couche à la fois, une preuve à chaque étape, un identifiant commun. Puis une mesure qui empêche le retour du problème.
` },
  ]);

  RD.moreLessons('piles', [
    { t: 'Dix projets, dix choix argumentés', md: R`
| Projet | Pile raisonnable | Pourquoi |
|---|---|---|
| blog, site vitrine | Astro ou Hugo, hébergement statique | rien à maintenir |
| outil interne | Django, PostgreSQL | administration incluse |
| logiciel en ligne (SaaS) | Next.js ou React, API Python/Node, PostgreSQL | recrutement facile, écosystème |
| grande entreprise | Spring Boot ou ASP.NET, Angular, Kubernetes | conventions fortes, durée de vie longue |
| application mobile | Flutter (une équipe) ou Kotlin et Swift (natif) | selon le besoin d'intégration au téléphone |
| service très sollicité | Go, PostgreSQL, Redis | peu de mémoire, concurrence simple |
| outil en ligne de commande | Go ou Rust | un seul fichier à distribuer |
| analyse de données | Python, DuckDB, puis un entrepôt | on commence sans serveur |
| assistant documentaire | Python, ´pgvector´, Ollama ou une API | données et vecteurs au même endroit |
| objet connecté | ESP32 en C++, MQTT, base temporelle | sobre, robuste |

### Les cinq questions qui décident
1. Que sait **déjà** faire l'équipe ?
2. Combien d'utilisateurs, **mesurés**, pas rêvés ?
3. Quelle durée de vie : trois mois ou dix ans ?
4. Quelles contraintes : hors ligne, données sensibles, budget ?
5. Pourra-t-on revenir en arrière ?

### Un départ solide pour presque tout
**Un** monolithe bien découpé, **PostgreSQL**, des tests, une CI, Docker Compose. Il tient facilement des milliers d'utilisateurs. On sépare un service quand une **mesure** le demande.

### Écrire la décision
´´´text
Décision 7 — PostgreSQL plutôt que MongoDB                (23/12/2026)
Contexte      commandes, paiements et rapports : données très reliées
Décision      PostgreSQL 16, JSONB pour les caractéristiques variables
Conséquences  migrations à écrire ; une seule base à sauvegarder
À revoir si   plus de 5 000 écritures par seconde
´´´
Dans deux ans, quelqu'un demandera pourquoi. Cette page de dix lignes lui répondra.

>+ Ennuyeux et maîtrisé bat nouveau et à la mode. Une nouveauté à la fois. Écrivez pourquoi.
` },
  ]);

  RD.moreLessons('avenir', [
    { t: 'Bâtir son plan d\'apprentissage', md: R`
### Le profil en T
Une compétence **profonde** (on vous appelle pour cela) et une vue **large** du reste (vous comprenez vos collègues). Les pages *Métiers* et *Technologies* de la plateforme servent à dessiner le vôtre.

### Trois mois, réalistes
| Période | Objectif | Preuve |
|---|---|---|
| semaines 1–4 | un langage : logique, collections, erreurs | 100 exercices réussis |
| semaines 5–8 | SQL, Git, une API | une petite API testée, sur GitHub |
| semaines 9–12 | une spécialité et une mise en ligne | un projet **utilisé** par quelqu'un |

45 minutes par jour battent 6 heures le dimanche : le cerveau consolide pendant le sommeil. C'est aussi pourquoi un exercice réussi revient après 1, 3, 7, 16, 35 puis 90 jours.

### Travailler avec une IA sans désapprendre
| Bon usage | Mauvais usage |
|---|---|
| « explique-moi cette erreur » | « corrige » sans lire |
| « quels cas limites ai-je oubliés ? » | accepter une bibliothèque inconnue sans vérifier |
| « propose deux approches et leurs défauts » | coller des données de clients |
| essayer **d'abord**, demander ensuite | demander d'abord |

Test honnête : pourriez-vous expliquer chaque ligne à un collègue ? Sinon, ce n'est pas encore votre code.

### Les domaines qui recrutent
Sécurité, données et IA **appliquées**, cloud et fiabilité, backend solide. Leur point commun : ils reposent sur les bases (système, réseau, SQL, algorithmes) que l'on néglige souvent.

### Un entretien se prépare
- deux ou trois projets racontés en **deux minutes** : problème, choix, difficulté, résultat ;
- des exercices faits **à voix haute** ;
- des questions à poser : comment déployez-vous ? comment gérez-vous une panne ?

>+ Peu, souvent, avec une preuve publique. L'IA accélère ceux qui comprennent.
` },
  ]);
})();
