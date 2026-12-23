/* Leçons « Concepts backend ». */
(function () {
  const R = String.raw;
  RD.lessons('backend-concepts', [
    { t: 'Le rôle du backend', md: R`
### Ce que fait un serveur d'application
Quand vous validez un panier, l'application mobile ou le site (le **frontend**) envoie une requête au **backend**. Celui-ci :
1. **reçoit** la requête HTTP (´POST /commandes´) ;
2. **authentifie** l'utilisateur (qui êtes-vous ?) et vérifie ses **droits** ;
3. **valide** les données (quantités positives, produit existant) ;
4. applique les **règles métier** (stock suffisant, calcul des remises, TVA) ;
5. **lit et écrit** dans la base de données, souvent dans une transaction ;
6. déclenche des **effets** : e-mail de confirmation, paiement, message vers un autre service ;
7. **répond** (´201 Created´ + la commande en JSON).

>? Règle d'or : **ne jamais faire confiance au client**. Tout ce qui vient du navigateur ou de l'appli peut être modifié par un utilisateur malveillant (prix, identifiant, rôle). Le backend revérifie tout.

### Les briques d'un backend
| Brique | Rôle | Exemples |
|---|---|---|
| Serveur web / reverse proxy | reçoit les connexions, HTTPS, fichiers statiques | nginx, Caddy, Traefik |
| Application | logique métier, API | Spring Boot, FastAPI, Django, Express, NestJS |
| Base de données | données durables | PostgreSQL, MySQL |
| Cache | réponses rapides, sessions | Redis |
| File de messages | traitements asynchrones | RabbitMQ, Kafka, SQS |
| Stockage de fichiers | images, documents | S3, MinIO |

### Sans état (stateless)
Un backend moderne ne garde **rien en mémoire** entre deux requêtes : l'état est dans la base, le cache ou le jeton du client. On peut alors lancer 10 copies identiques de l'application derrière un répartiteur de charge, en ajouter ou en retirer selon le trafic.

>+ Le backend reçoit, authentifie, valide, applique les règles métier, persiste et répond. Il ne fait jamais confiance au client. Sans état pour pouvoir se multiplier.
` },

    { t: 'HTTP en profondeur', md: R`
### Anatomie d'un échange
´´´text
POST /api/commandes HTTP/1.1
Host: boutique.fr
Content-Type: application/json
Authorization: Bearer eyJhbGciOi...

{"produitId": 42, "quantite": 2}
´´´
´´´text
HTTP/1.1 201 Created
Content-Type: application/json
Location: /api/commandes/1057

{"id": 1057, "statut": "en cours", "total": 99.80}
´´´
Une requête : **méthode**, **chemin**, **en-têtes**, **corps** optionnel. Une réponse : **code de statut**, en-têtes, corps.

### Méthodes et propriétés
| Méthode | Usage | Sûre (ne modifie rien) | Idempotente |
|---|---|---|---|
| GET | lire | oui | oui |
| POST | créer, action | non | **non** |
| PUT | remplacer | non | oui |
| PATCH | modifier partiellement | non | pas forcément |
| DELETE | supprimer | non | oui |

>? **Idempotente** : l'exécuter une ou dix fois laisse le serveur dans le même état. C'est crucial quand le réseau coupe : un client peut renvoyer un PUT sans risque, mais renvoyer un POST de paiement peut débiter deux fois. D'où les **clés d'idempotence** (´Idempotency-Key: uuid´) des API de paiement.

### Codes de statut à connaître
- **2xx** succès : 200 OK, 201 Created, 204 No Content.
- **3xx** redirection : 301 (définitive), 302 (temporaire), 304 (non modifié, utilisez votre cache).
- **4xx** erreur du client : 400 (requête invalide), 401 (non authentifié), 403 (interdit), 404 (introuvable), 409 (conflit), 422 (validation), 429 (trop de requêtes).
- **5xx** erreur du serveur : 500 (bug), 502 (le proxy ne joint pas l'app), 503 (indisponible), 504 (délai dépassé).

>! Renvoyer ´200 OK´ avec ´{"erreur": "..."}´ dans le corps est une mauvaise pratique : les clients, les caches et la supervision se fient au code.

### HTTP est sans état
Chaque requête est indépendante : le serveur ne « se souvient » pas de la précédente. Pour reconnaître un utilisateur, le client renvoie à chaque fois un **cookie de session** ou un **jeton**.

### HTTPS
HTTP + **TLS** : chiffrement (personne ne lit), intégrité (personne ne modifie) et authentification du serveur (certificat signé par une autorité). Obligatoire dès qu'il y a un mot de passe, un cookie ou une donnée personnelle, c'est-à-dire partout. Let's Encrypt fournit des certificats gratuits.

### Versions
HTTP/1.1 (une requête à la fois par connexion), HTTP/2 (multiplexage : plusieurs requêtes en parallèle sur une connexion), HTTP/3 (sur QUIC/UDP, plus rapide sur réseaux mobiles).

>+ Méthode + chemin + en-têtes + corps → code + en-têtes + corps. GET/PUT/DELETE idempotents, POST non. Le code de statut doit refléter le résultat. HTTP est sans état ; HTTPS partout.
` },

    { t: 'Concevoir une API REST', md: R`
### Ressources et URL
Une URL désigne une **ressource** (un nom au pluriel), la méthode HTTP dit l'**action** :
´´´text
GET    /produits                 liste (filtrable, paginée)
POST   /produits                 créer
GET    /produits/42              détail
PUT    /produits/42              remplacer
PATCH  /produits/42              modifier en partie
DELETE /produits/42              supprimer
GET    /clients/7/commandes      sous-ressource
POST   /commandes/1057/annulation    action métier exprimée comme une ressource
´´´
>! À éviter : des verbes dans l'URL (´/getProduits´, ´/supprimerProduit?id=42´), ou ´GET´ qui modifie des données (un robot d'indexation pourrait tout supprimer en suivant des liens).

### Listes : filtrer, trier, paginer
´´´text
GET /produits?categorie=livres&prixMax=30&tri=-prix&page=2&taille=20
´´´
Ne renvoyez jamais une liste sans limite : avec 2 millions de lignes, le serveur s'effondre. Renvoyez aussi les informations de pagination (total, page suivante).

### Validation et erreurs
Validez **chaque** entrée (types, bornes, formats, existence des références) et répondez avec un format d'erreur **constant** :
´´´json
{
  "status": 422,
  "code": "VALIDATION_ERROR",
  "message": "Les données envoyées sont invalides",
  "details": [{ "champ": "quantite", "message": "doit être supérieure à 0" }]
}
´´´
Les frameworks le font en grande partie : Bean Validation (´@NotNull´, ´@Min´) en Java, Pydantic avec FastAPI, class-validator avec NestJS.

### DTO : ne pas exposer ses tables
L'API expose des **DTO** (objets de transfert) dédiés, pas directement les entités de la base :
- on ne renvoie pas le ´hash_mot_de_passe´ ou des champs internes ;
- on peut faire évoluer la base sans casser les clients ;
- on évite l'**affectation de masse** : un client qui envoie ´{"role": "admin"}´ ne doit pas pouvoir modifier un champ qu'on n'a pas prévu.

### Versionner et documenter
- Version dans l'URL (´/api/v1/...´) ou un en-tête. Une nouvelle version majeure seulement pour les changements incompatibles (renommer ou supprimer un champ).
- Documentation **OpenAPI** (Swagger) : générée automatiquement par FastAPI, springdoc, NestJS. Elle permet aussi de générer des clients.

### Autres styles
- **GraphQL** : un seul endpoint, le client demande exactement les champs voulus. Pratique pour des fronts complexes ; plus difficile à mettre en cache et à protéger (requêtes coûteuses).
- **gRPC** : binaire, contrat strict (Protocol Buffers), très performant entre microservices.
- **WebSocket / SSE** : temps réel (chat, notifications).

>+ Des noms au pluriel + les méthodes HTTP. Toujours paginer. Valider toutes les entrées, erreurs au format constant. Exposer des DTO, jamais les entités brutes. Versionner et documenter (OpenAPI).
` },

    { t: 'Base de données côté application', md: R`
### Se connecter efficacement : le pool de connexions
Ouvrir une connexion à la base coûte cher (réseau, authentification). Une application garde un **pool** de connexions ouvertes (HikariCP en Java, intégré à SQLAlchemy, pg-pool en Node) et les prête aux requêtes.

>! Une connexion empruntée doit **toujours** être rendue (try-with-resources, ´with´, ou le framework). Une fuite de connexions bloque toute l'application quand le pool est vide.

### Requêtes paramétrées
´´´python
cur.execute("SELECT * FROM clients WHERE email = %s", (email,))   # ✅ jamais de concaténation
´´´
Voir la leçon SQL « SQL dans une application » : c'est la protection contre l'injection SQL.

### ORM et problème N+1
Un ORM (JPA/Hibernate, SQLAlchemy, Django ORM, Prisma) traduit des objets en tables. Piège classique : charger 100 commandes, puis **une requête par commande** pour son client = 101 requêtes.
´´´python
# Django
for c in Commande.objects.all():          # 1 requête
    print(c.client.nom)                   # + 1 requête par commande !
for c in Commande.objects.select_related("client"):   # 1 seule requête avec JOIN
    print(c.client.nom)
´´´
En JPA : ´JOIN FETCH´ ou ´@EntityGraph´. Activez l'affichage des requêtes SQL en développement pour repérer le problème.

### Transactions côté application
Une opération métier qui touche plusieurs tables doit être **atomique** :
´´´java
@Transactional
public Commande passerCommande(long clientId, List<Ligne> lignes) {
    stockService.reserver(lignes);       // si une exception survient ici ou plus loin,
    return commandeRepository.save(...); // tout est annulé (rollback)
}
´´´
>! Ne gardez pas une transaction ouverte pendant un appel réseau externe (paiement, e-mail) : elle bloque des verrous. Faites l'appel avant, ou après la validation (avec un mécanisme de reprise).

### Concurrence : deux utilisateurs, un seul stock
Deux clients achètent le dernier article en même temps : les deux lisent « stock = 1 », les deux valident. Solutions :
- une mise à jour **conditionnelle** : ´UPDATE produits SET stock = stock - 1 WHERE id = 42 AND stock >= 1´, puis vérifier le nombre de lignes modifiées ;
- un **verrou pessimiste** : ´SELECT ... FOR UPDATE´ ;
- un **verrou optimiste** : une colonne ´version´ ; la mise à jour échoue si la version a changé entre-temps (´@Version´ en JPA).

### Migrations
Le schéma évolue avec le code, via des **migrations** versionnées et appliquées automatiquement au déploiement : Flyway, Liquibase (Java), Alembic (SQLAlchemy), migrations Django, Prisma Migrate. Jamais de modification manuelle en production.

>+ Pool de connexions, toujours rendues. Requêtes paramétrées. Surveiller le N+1. ´@Transactional´ autour des opérations métier, sans appel réseau dedans. Mises à jour conditionnelles ou verrous pour les accès concurrents. Migrations versionnées.
` },

    { t: 'Authentification et sécurité', md: R`
### Stocker les mots de passe
On ne stocke **jamais** un mot de passe, ni en clair, ni chiffré : on stocke une **empreinte** (hash) calculée avec un algorithme **lent et salé** : **bcrypt**, **argon2**, scrypt.
- **Lent** : quelques dizaines de millisecondes par calcul, ce qui rend les attaques par force brute impraticables.
- **Salé** : une valeur aléatoire par utilisateur, pour que deux mots de passe identiques n'aient pas la même empreinte.

>! MD5 et SHA-256 seuls sont **trop rapides** pour des mots de passe : un attaquant en teste des milliards par seconde.

### Sessions ou jetons
| | Session côté serveur | Jeton (JWT) |
|---|---|---|
| Ce que garde le client | un cookie avec un identifiant aléatoire | un jeton signé contenant l'identité |
| Ce que garde le serveur | la session (base, Redis) | rien |
| Déconnexion / révocation | immédiate | difficile : durée de vie courte + jeton de rafraîchissement |
| Usage typique | application web classique | API, mobile, microservices |

Un JWT a trois parties ´entête.contenu.signature´ en base64. Il est **signé, pas chiffré** : tout le monde peut lire son contenu. Le serveur vérifie la signature et la date d'expiration à chaque requête.

### Cookies sécurisés
´´´text
Set-Cookie: session=8f3a...; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=3600
´´´
- ´HttpOnly´ : inaccessible au JavaScript (protège contre le vol par XSS) ;
- ´Secure´ : envoyé seulement en HTTPS ;
- ´SameSite´ : pas envoyé depuis d'autres sites (protège contre le CSRF).

### OAuth 2 et OpenID Connect
« Se connecter avec Google » : votre application ne voit jamais le mot de passe Google. Le flux **Authorization Code + PKCE** redirige l'utilisateur chez le fournisseur, qui renvoie un code échangé contre des jetons. Des services comme Keycloak, Auth0 ou Cognito gèrent tout cela pour vous.

### Autorisation : vérifier les droits à chaque requête
>! La faille la plus répandue (OWASP n°1) : l'**IDOR**. ´GET /factures/1058´ renvoie la facture… même si elle appartient à un autre client. Chaque requête doit vérifier que la ressource appartient à l'utilisateur ou qu'il a le rôle nécessaire. Masquer un bouton dans l'interface ne protège rien.

### Le top des risques (OWASP)
| Risque | Protection |
|---|---|
| Contrôle d'accès défaillant | vérification des droits côté serveur, à chaque requête |
| Injection (SQL, commandes) | requêtes paramétrées, jamais de saisie dans une commande système |
| XSS | échapper les données affichées, Content-Security-Policy |
| CSRF | cookies SameSite, jeton anti-CSRF |
| Secrets exposés | variables d'environnement, coffre-fort (Vault), jamais dans Git |
| Composants vulnérables | mises à jour, ´npm audit´, Dependabot |
| Configuration | pas de mode debug ni de traces d'erreur en production, en-têtes de sécurité |
| Force brute | limitation du débit (rate limiting), verrouillage temporaire, 2FA |

>+ Mots de passe : bcrypt/argon2. Session (révocable) ou JWT (sans état, courte durée). Cookies ´HttpOnly; Secure; SameSite´. Vérifier les droits sur chaque ressource. Requêtes paramétrées, secrets hors du code, dépendances à jour.
` },

    { t: 'Structurer une application backend', md: R`
### L'architecture en couches
´´´text
Contrôleur (HTTP)  →  Service (règles métier)  →  Repository (accès aux données)  →  Base
     ↑ DTO                    ↑ entités / objets métier
´´´
| Couche | Responsabilité | Ne fait pas |
|---|---|---|
| **Contrôleur** | traduire HTTP ↔ appels : lire la requête, valider le format, choisir le code de statut | de règles métier, de SQL |
| **Service** | règles métier, orchestration, transactions | de HTTP, de SQL direct |
| **Repository** | lire / écrire les données | de règles métier |

>? Intérêt : on peut tester le service sans serveur web ni base (avec des faux repositories), changer de base ou ajouter une interface en ligne de commande sans toucher aux règles métier.

### Injection de dépendances
Une classe **reçoit** ce dont elle a besoin au lieu de le créer elle-même :
´´´java
class CommandeService {
    private final CommandeRepository repo;
    private final PaiementClient paiement;
    CommandeService(CommandeRepository repo, PaiementClient paiement) {   // fournis de l'extérieur
        this.repo = repo; this.paiement = paiement;
    }
}
´´´
Le framework (Spring, NestJS, FastAPI avec ´Depends´, Angular) construit et relie les objets. En test, on passe des doublures.

### Configuration
Tout ce qui change d'un environnement à l'autre (URL de la base, clés d'API, niveau de log) vient de **variables d'environnement** ou de fichiers de configuration par environnement, jamais du code (principes **12-factor**).

### Gestion des erreurs centralisée
Les services lèvent des exceptions métier (´ProduitIntrouvable´, ´StockInsuffisant´) ; un **gestionnaire global** les traduit en réponses HTTP (404, 409) au format constant. Les erreurs inattendues donnent un 500 générique, et le détail part dans les logs, pas chez le client.

### Journaux (logs)
´´´text
2024-06-02T10:15:03Z INFO  commande.creee  commandeId=1057 clientId=7 total=99.80 requestId=ab12
´´´
- Niveaux : DEBUG, INFO, WARN, ERROR.
- Format structuré (JSON) pour pouvoir chercher et agréger.
- Un **identifiant de requête** propagé partout pour suivre une requête à travers les services.
- Jamais de mot de passe, jeton ou donnée bancaire dans les logs.

### Au-delà des couches
- **Architecture hexagonale** (ports et adaptateurs) / **Clean Architecture** : le cœur métier ne dépend d'aucun framework ; la base de données et HTTP sont des détails branchés autour.
- **Monolithe modulaire** d'abord, **microservices** seulement si l'organisation et la charge le justifient (voir le module Architecture).

>+ Contrôleur → Service → Repository, chacun son rôle. Injection de dépendances par constructeur. Configuration par l'environnement. Exceptions métier traduites en HTTP à un seul endroit. Logs structurés avec un identifiant de requête.
` },

    { t: 'Performance, fiabilité et tests', md: R`
### Le cache
Garder une copie d'un résultat coûteux pour le resservir vite :
- **cache HTTP** (en-têtes ´Cache-Control´, ´ETag´) côté navigateur et CDN ;
- **cache applicatif** (Redis, en mémoire) pour des requêtes lourdes ou des données lues très souvent.

Stratégie la plus courante, **cache-aside** : chercher dans le cache ; si absent, lire la base et stocker dans le cache avec une durée de vie (TTL).

>! « Il n'y a que deux choses difficiles en informatique : l'invalidation de cache et nommer les choses. » Une donnée en cache peut être périmée : choisissez des TTL adaptés et invalidez à la modification.

### Traitements asynchrones
Un envoi d'e-mail, la génération d'un PDF ou le redimensionnement d'une image ne doivent pas faire attendre l'utilisateur. L'API dépose un **message** dans une file (RabbitMQ, Kafka, SQS, Redis) et répond tout de suite (´202 Accepted´) ; des **workers** traitent les messages en arrière-plan.

Un message peut être livré **plusieurs fois** : le traitement doit être **idempotent** (vérifier qu'il n'a pas déjà été fait).

### Résister aux pannes des autres
Une API externe lente ne doit pas faire tomber la vôtre :
- **timeouts** sur tous les appels réseau ;
- **réessais** avec attente croissante (backoff), seulement sur les opérations idempotentes ;
- **circuit breaker** : après plusieurs échecs, on arrête d'appeler pendant un moment ;
- **limitation du débit** (rate limiting) pour se protéger des abus (429).

### Observabilité
- **Logs** : ce qui s'est passé.
- **Métriques** : combien, à quelle vitesse (requêtes/s, latence p95, taux d'erreur) — Prometheus, Grafana.
- **Traces** : le parcours d'une requête à travers les services — OpenTelemetry.
- **Health checks** : ´/health´ pour que l'orchestrateur sache si l'application est vivante et prête.

### La pyramide des tests
´´´text
        /\        tests de bout en bout (peu, lents)
       /  \       tests d'intégration (API + vraie base, Testcontainers)
      /____\      tests unitaires (beaucoup, rapides : services, règles métier)
´´´
- **Unitaires** : une classe isolée, dépendances simulées (Mockito, unittest.mock, Jest).
- **Intégration** : l'API appelée en HTTP avec une vraie base jetable (Testcontainers lance un PostgreSQL dans Docker).
- **Contrat** : vérifier que l'API respecte ce que les clients attendent.
- Tout cela tourne automatiquement en **CI** à chaque modification.

>+ Cache avec TTL (cache-aside). Files de messages pour le travail long, traitements idempotents. Timeouts, réessais, circuit breaker. Logs + métriques + traces + health check. Beaucoup de tests unitaires, des tests d'intégration avec une vraie base, en CI.
` },
  ]);
})();
