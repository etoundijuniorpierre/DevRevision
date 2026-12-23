/* Leçons du parcours « Relier les technologies ». */
(function () {
  const R = String.raw;

  RD.lessons('carte', [
    { t: 'La carte des technologies', md: R`
### Les quatre étages d'une application
´´´
[ Interface ]   web : HTML/CSS + JS/TS (React, Angular, Vue)   mobile : Flutter, Kotlin, Swift, React Native
      │  HTTP + JSON
[ API / backend ]  Python (FastAPI, Django) · Java/Kotlin (Spring) · C# (ASP.NET) · Go · Node (NestJS) · PHP · Rust
      │  SQL / pilotes
[ Données ]  PostgreSQL, MySQL, SQLite · Redis (cache) · MongoDB · Elasticsearch · stockage objet (S3)
      │
[ Infrastructure ]  Linux · Docker · Kubernetes / PaaS · nginx · CI/CD · cloud · observabilité
´´´

### Les familles de langages
| Plateforme | Langages | Exemples d'usage |
|---|---|---|
| navigateur | JavaScript, TypeScript, WebAssembly | interfaces web |
| JVM | Java, Kotlin, Scala | backends d'entreprise, Android |
| .NET | C#, F# | backends, Windows, Unity |
| natif | C, C++, Rust, Go, Swift | systèmes, performances, outils cloud, iOS |
| interprété | Python, Ruby, PHP | scripts, web, IA |
| Dart | Dart | Flutter (mobile, web, bureau) |

### Ce qui est commun à tous
Git, le terminal, SQL, HTTP/JSON, Docker, les tests, la CI/CD. C'est pourquoi un développeur qui maîtrise un langage et ces outils change de langage en quelques semaines.

>+ Un langage est un outil ; la logique, les structures de données, les protocoles et les bonnes pratiques se transfèrent de l'un à l'autre.
` },
  ]);

  RD.lessons('communication', [
    { t: 'Faire dialoguer les technologies', md: R`
### HTTP + JSON : la langue commune
´´´http
POST /api/produits HTTP/1.1
Content-Type: application/json
Authorization: Bearer eyJhbGciOi…

{"nom": "Stylo", "prix": 2.5}
´´´
Réponse : ´201 Created´ et le produit créé en JSON. Le frontend (React, Angular, Flutter) et le backend (Spring, FastAPI, ASP.NET) peuvent être écrits dans n'importe quels langages : ils partagent HTTP et JSON.

### Le même échange, côté par côté
| Côté | Code |
|---|---|
| React | ´await fetch("/api/produits", { method: "POST", headers: {"Content-Type": "application/json"}, body: JSON.stringify(p) })´ |
| Angular | ´this.http.post<Produit>("/api/produits", p)´ |
| Flutter | ´http.post(Uri.parse(url), headers: {...}, body: jsonEncode(p))´ |
| Spring | ´@PostMapping("/api/produits") Produit creer(@RequestBody Produit p)´ |
| FastAPI | ´@app.post("/api/produits", status_code=201) def creer(p: Produit)´ |
| ASP.NET | ´app.MapPost("/api/produits", (Produit p) => …)´ |

### Choisir le mode de communication
| Besoin | Technologie |
|---|---|
| API publique, CRUD | REST + JSON (documentée en OpenAPI) |
| clients aux besoins variés | GraphQL |
| services internes rapides et typés | gRPC |
| temps réel (chat, notifications) | WebSocket, Server-Sent Events |
| traitements différés, découplage | files de messages (RabbitMQ, Kafka, SQS) |

### Le backend et la base
Le backend parle SQL à la base via un pilote, souvent à travers un **ORM** (JPA/Hibernate, Entity Framework, SQLAlchemy, Prisma) ; le schéma évolue par **migrations** versionnées. Redis sert de cache. Les secrets et adresses viennent de la **configuration** (variables d'environnement).

>! CORS : un frontend sur ´localhost:5173´ et une API sur ´localhost:8080´ ont des origines différentes ; l'API doit autoriser explicitement le frontend.
` },
  ]);

  RD.lessons('bout-en-bout', [
    { t: 'Un clic, toutes les couches', md: R`
1. **Navigateur** : Angular appelle ´POST /api/commandes´.
2. **DNS** : ´boutique.exemple.fr´ → adresse IP.
3. **TCP + TLS** : connexion chiffrée, certificat vérifié.
4. **Répartiteur / nginx** : termine HTTPS, transmet à une instance de l'API.
5. **API** : filtre de sécurité (jeton) → contrôleur (validation du JSON) → service (règles métier) → dépôt (SQL).
6. **Base** : transaction ´BEGIN … COMMIT´ (commande + lignes + stock).
7. **Événement** : « commande créée » publié dans une file ; un autre service envoie l'e-mail.
8. **Réponse** : ´201 Created´ + JSON → Angular met à jour l'écran.
9. **Observabilité** : journaux, métriques, trace qui relie toutes les étapes.

### Quand ça casse
| Symptôme | Où regarder |
|---|---|
| le site ne s'affiche pas du tout | DNS, certificat, pare-feu |
| 502 / 504 | entre le proxy et l'API : instance arrêtée, port, délai |
| 500 | journaux de l'API (exception) |
| 401 / 403 | jeton, droits |
| lenteur | traces, ´EXPLAIN´ SQL, index, requêtes N+1, cache |

### Le chemin du code
Branche Git → pull request (revue) → CI (tests, analyse, image Docker) → déploiement automatique → surveillance. Chaque parcours de la plateforme couvre une de ces étapes.
` },
  ]);

  RD.lessons('piles', [
    { t: 'Choisir sa pile', md: R`
### Les bonnes questions
1. Quel est le **besoin** réel (utilisateurs, volume, temps réel, hors ligne, données sensibles) ?
2. Que connaît **l'équipe** ? Peut-on recruter ?
3. Quel est le **délai** et le **budget**, y compris de maintenance sur 5 ans ?
4. L'écosystème est-il **mature** (bibliothèques, documentation, sécurité) ?

### Des piles éprouvées
| Projet | Pile possible |
|---|---|
| SaaS web | React/Angular + Spring Boot / NestJS / Django / ASP.NET + PostgreSQL + Docker + PaaS |
| application mobile + web | Flutter (ou React + React Native) + API + PostgreSQL |
| outil interne de données | Python, pandas/DuckDB, Streamlit ou un outil de BI |
| assistant IA sur documents | FastAPI + LLM + pgvector + interface web |
| objet connecté | C/C++/Rust sur ESP32 + MQTT + API Go/Python + séries temporelles + Flutter |
| jeu vidéo | Unity (C#), Unreal (C++), Godot |

### Monolithe d'abord
Un monolithe bien découpé en modules est plus simple à développer, tester et déployer. On extrait un service quand une partie a des besoins vraiment différents (charge, équipe, technologie).

>* Documentez vos choix (« pourquoi PostgreSQL plutôt que MongoDB ») dans de courtes fiches de décision : vos successeurs vous remercieront.
` },
  ]);

  RD.lessons('avenir', [
    { t: 'Ce qui fera la différence', md: R`
### Les fondamentaux, toujours
Logique, structures de données, complexité, SQL, HTTP, Git, tests, sécurité : ils ne se démodent pas et permettent d'apprendre n'importe quel nouvel outil.

### Les tendances à suivre
| Tendance | Ce qu'il faut savoir faire |
|---|---|
| IA dans le développement | utiliser les assistants avec esprit critique, relire, tester |
| IA dans les produits | intégrer des LLM : API, RAG, outils, évaluation, sécurité |
| cloud native | Docker, CI/CD, un orchestrateur ou un PaaS, observabilité |
| sécurité dès la conception | OWASP, gestion des secrets, dépendances, réglementations |
| typage et sûreté | TypeScript, Kotlin, Rust, langages à mémoire sûre |
| données | SQL avancé, pipelines, analyse |

### Les compétences humaines
Comprendre le besoin, écrire clairement, expliquer ses choix, relire et accepter la relecture, travailler en équipe, apprendre en continu.

### Construire son portfolio
Un projet complet vaut mieux que dix tutoriels : interface + API + base + Docker + tests + CI + déploiement, avec un README qui explique les choix. C'est exactement ce que ce parcours vous prépare à réaliser.
` },
  ]);
})();
