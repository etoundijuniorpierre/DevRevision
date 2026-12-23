/* Leçons Architecture, Réseaux, Déploiement, Technologies. */
(function () {
  const R = String.raw;

  RD.lessons('architecture', [
    { t: 'Bien concevoir le code : les principes', md: R`
### Pourquoi l'architecture ?
Un programme de 200 lignes peut être écrit n'importe comment. Une application de 200 000 lignes, modifiée par 15 personnes pendant 10 ans, non. L'architecture vise un code **facile à comprendre, à modifier et à tester**. Le coût d'un logiciel est surtout dans sa **maintenance**, pas dans sa première écriture.

### Cohésion et couplage
- **Forte cohésion** : un module (classe, fichier, service) regroupe des choses qui vont ensemble et a **une** raison d'exister.
- **Faible couplage** : les modules dépendent peu les uns des autres, et seulement via des interfaces claires. Modifier l'un ne casse pas les autres.

### SOLID
| Lettre | Principe | En clair |
|---|---|---|
| **S** | Responsabilité unique | une classe = une raison de changer (ne pas mélanger calcul de prix, envoi d'e-mail et accès base) |
| **O** | Ouvert/fermé | on ajoute un comportement par extension (nouvelle classe) plutôt qu'en modifiant du code qui marche |
| **L** | Substitution de Liskov | une sous-classe doit pouvoir remplacer sa classe mère sans surprise |
| **I** | Ségrégation des interfaces | plusieurs petites interfaces plutôt qu'une énorme |
| **D** | Inversion des dépendances | le code métier dépend d'**abstractions** (interface ´PaiementGateway´), pas d'implémentations (´StripeClient´) |

### D'autres principes utiles
- **DRY** (Don't Repeat Yourself) : une connaissance à un seul endroit… mais deux codes qui se ressemblent par hasard ne sont pas forcément une duplication.
- **KISS** (Keep It Simple) et **YAGNI** (You Aren't Gonna Need It) : ne pas construire pour des besoins hypothétiques.
- **Composition plutôt qu'héritage**.
- **Loi de Déméter** : ne parlez qu'à vos voisins directs (´commande.client.adresse.ville.codePostal´ est un signe de couplage excessif).

>? L'injection de dépendances (le principe **D** en pratique) rend le code testable : on passe un faux service de paiement en test, le vrai en production, sans toucher au code métier.

>+ Forte cohésion, faible couplage. SOLID, en particulier responsabilité unique et dépendance aux abstractions. KISS et YAGNI contre la sur-ingénierie. Un code testable est généralement un code bien découpé.
` },

    { t: 'Les patrons de conception', md: R`
Les **design patterns** sont des solutions éprouvées à des problèmes récurrents, avec un nom commun qui facilite la discussion entre développeurs.

### Création
- **Factory** : une méthode décide quelle classe instancier (´Notification.creer("sms")´ renvoie un ´SmsNotification´).
- **Builder** : construire pas à pas un objet complexe (´Requete.builder().url(u).timeout(5).build()´).
- **Singleton** : une seule instance (configuration, pool). À utiliser avec modération : c'est un état global déguisé ; l'injection de dépendances avec une portée « unique » est préférable.

### Structure
- **Adapter** : faire entrer une interface dans une autre (adapter l'API d'un prestataire de paiement à votre interface ´Paiement´).
- **Decorator** : ajouter un comportement en enveloppant un objet (journaliser, mettre en cache, réessayer). Les décorateurs Python et les middlewares HTTP en sont des cousins.
- **Facade** : une interface simple devant un sous-système compliqué.
- **Proxy** : un intermédiaire qui contrôle l'accès (chargement paresseux, cache, contrôle de droits).

### Comportement
- **Strategy** : des algorithmes interchangeables derrière une interface (calcul des frais de port selon le transporteur).
- **Observer** : des abonnés sont prévenus quand un sujet change (événements du DOM, signaux, RxJS, ´ChangeNotifier´ Flutter).
- **Command** : une action devient un objet (file d'attente, annulation).
- **Template Method** : un squelette d'algorithme avec des étapes redéfinissables.

´´´python
# Strategy : remplacer un grand if/elif par des objets interchangeables
class FraisColissimo:
    def calculer(self, poids): return 4.9 + 0.5 * poids
class FraisRelais:
    def calculer(self, poids): return 3.5
def total(panier, transport):        # transport : n'importe quel objet qui a calculer()
    return panier.montant + transport.calculer(panier.poids)
´´´

### Patrons d'architecture applicative
- **MVC** (Modèle, Vue, Contrôleur) et ses variantes MVVM, MVP : séparer données, affichage et logique de coordination.
- **Repository** : cacher l'accès aux données derrière une interface de collection (´repo.trouver(id)´, ´repo.enregistrer(c)´).
- **Unit of Work** : regrouper les modifications pour les enregistrer en une transaction.

>! Un patron est une réponse à un **problème**. En appliquer sans problème correspondant ajoute de la complexité. Commencez simple ; introduisez un patron quand la douleur apparaît (le troisième ´if´ sur le type de transporteur, par exemple).

>+ Factory/Builder pour créer, Adapter/Decorator/Facade pour structurer, Strategy/Observer/Command pour les comportements. Repository pour l'accès aux données. Un patron répond à un problème réel.
` },

    { t: 'Architectures d\'application', md: R`
### Architecture en couches
Présentation → logique métier → accès aux données. Simple et efficace ; c'est l'organisation de la plupart des applications (voir la leçon backend sur la structure).

### Hexagonale / Clean Architecture
Le **domaine métier** est au centre et ne dépend de **rien** (ni framework, ni base de données, ni HTTP). Autour, des **ports** (interfaces définies par le domaine : ´CommandeRepository´, ´ServicePaiement´) et des **adaptateurs** qui les implémentent (PostgreSQL, Stripe, contrôleur REST, CLI).
´´´text
[REST] [CLI] [Tests]  →  ports d'entrée  →  DOMAINE  →  ports de sortie  →  [PostgreSQL] [Stripe] [SMTP]
´´´
Avantages : domaine testable sans infrastructure, changement de technologie localisé. Coût : plus de fichiers et d'indirections ; pertinent quand la logique métier est riche.

### Monolithe, monolithe modulaire, microservices
| | Monolithe | Monolithe modulaire | Microservices |
|---|---|---|---|
| Déploiement | une seule application | une seule application | des services indépendants |
| Découpage | souvent flou | modules aux frontières strictes | un service par domaine, sa propre base |
| Communication | appels de fonctions | appels de fonctions via des interfaces | réseau (HTTP, gRPC, messages) |
| Forces | simple à développer, tester, déployer | simplicité + bonne organisation | équipes autonomes, montée en charge ciblée, technologies variées |
| Faiblesses | devient un « plat de spaghettis » s'il est mal organisé | discipline nécessaire | complexité réseau, données distribuées, observabilité, coût d'exploitation |

>? « Ne commencez pas par des microservices. » La plupart des projets gagnent à démarrer en **monolithe modulaire** bien découpé ; on extrait un service quand une vraie raison apparaît (une équipe dédiée, une partie qui doit monter en charge seule).

### Communication entre services
- **Synchrone** (HTTP/REST, gRPC) : simple, mais si un service tombe, ceux qui l'appellent souffrent (timeouts, circuit breaker).
- **Asynchrone** par **événements** (Kafka, RabbitMQ) : « commande créée » est publié ; facturation, stock et e-mails réagissent chacun de leur côté. Découplage fort, mais cohérence **à terme** (eventual consistency) et débogage plus difficile.
- **Saga** : une transaction métier répartie sur plusieurs services, avec des actions de **compensation** en cas d'échec (annuler la réservation si le paiement échoue).

### Le Domain-Driven Design (DDD) en bref
Construire le logiciel autour du **langage du métier** (le même vocabulaire pour les experts et le code), découper en **contextes délimités** (« client » ne veut pas dire la même chose pour la facturation et pour le support). Ces contextes sont de bons candidats pour des modules ou des services.

>+ Couches pour commencer ; hexagonale quand le métier est riche. Monolithe modulaire d'abord, microservices pour des raisons d'organisation ou de charge. Synchrone = simple mais couplé ; événements = découplé mais cohérence à terme. Le découpage suit le métier.
` },

    { t: 'Concevoir un système qui tient la charge', md: R`
### Les questions de départ
Combien d'utilisateurs ? Combien de requêtes par seconde (en moyenne et en pic) ? Quel volume de données ? Lecture majoritaire ou écriture ? Quelle disponibilité attendue (99,9 % = 8 h 45 d'indisponibilité par an ; 99,99 % = 52 minutes) ? Ces chiffres guident tous les choix.

### Monter en charge
- **Verticalement** : une machine plus puissante. Simple, mais limité et cher.
- **Horizontalement** : plus de machines derrière un **répartiteur de charge**. Exige des applications **sans état** (sessions dans Redis ou en jeton, fichiers dans un stockage objet).

### Les briques classiques
´´´text
Utilisateurs → DNS → CDN (fichiers statiques) → Répartiteur de charge
            → N instances de l'application (sans état)
            → Cache (Redis)          → Base de données principale (écritures)
            → File de messages → Workers        → Réplicas en lecture
            → Stockage objet (S3) pour les fichiers
´´´

### La base de données, goulot habituel
1. **Index** et requêtes optimisées (voir le module SQL).
2. **Cache** des lectures fréquentes.
3. **Réplicas en lecture** : copies de la base qui servent les SELECT.
4. **Partitionnement / sharding** : répartir les données sur plusieurs bases (par client, par région). Puissant mais complexe : à garder pour la fin.

### Le théorème CAP
Un système distribué qui subit une coupure réseau (**P**artition) doit choisir entre **C**ohérence (tout le monde voit la même donnée, quitte à refuser des requêtes) et **D**isponibilité (**A**vailability : répondre toujours, quitte à renvoyer une donnée un peu périmée). Une banque privilégie la cohérence ; un fil d'actualité, la disponibilité.

### La fiabilité
- **Redondance** : aucun composant unique dont la panne arrête tout (au moins deux instances, base répliquée, plusieurs zones).
- **Sauvegardes** testées (une sauvegarde jamais restaurée n'est pas une sauvegarde).
- **Dégradation gracieuse** : si les recommandations sont en panne, la boutique fonctionne sans.
- **Observabilité** et alertes pour savoir avant les utilisateurs.

>+ Partir des chiffres (charge, volume, disponibilité). Applications sans état + répartiteur pour monter en charge. Cache, réplicas, files de messages ; sharding en dernier recours. CAP : cohérence ou disponibilité pendant une coupure. Redondance et sauvegardes testées.
` },
  ]);

  RD.lessons('reseaux', [
    { t: 'Comment les machines communiquent', md: R`
### Les couches
La communication réseau est découpée en **couches**, chacune s'appuyant sur celle du dessous. Le modèle **TCP/IP** (pratique) en compte quatre ; le modèle **OSI** (théorique) sept.
| TCP/IP | OSI | Rôle | Exemples |
|---|---|---|---|
| Application | 7, 6, 5 | le « langage » des applications | HTTP, DNS, SMTP, SSH, TLS |
| Transport | 4 | acheminer entre deux **programmes** (ports), fiabilité | TCP, UDP, QUIC |
| Internet | 3 | acheminer entre deux **machines** à travers les réseaux | IP, ICMP (ping) |
| Accès réseau | 2, 1 | transmettre sur le support physique local | Ethernet, Wi-Fi, adresses MAC |

>? Comme un courrier : vous écrivez une lettre (application), la glissez dans une enveloppe avec le nom du destinataire (transport : le port), le facteur s'occupe de l'adresse postale (IP) et la camionnette roule sur la route (physique). Chaque couche ajoute son « enveloppe » (en-tête) : c'est l'**encapsulation**.

### Adresses IP
- **IPv4** : 4 nombres de 0 à 255 (´192.168.1.20´), environ 4 milliards d'adresses, toutes attribuées.
- **IPv6** : 128 bits (´2001:db8::1´), pratiquement illimité.
- **Adresses privées** (´10.x.x.x´, ´172.16-31.x.x´, ´192.168.x.x´) : utilisables seulement dans un réseau local. La box fait du **NAT** : toutes les machines de la maison sortent sur Internet avec la même adresse publique.
- ´127.0.0.1´ (´localhost´) : la machine elle-même.
- **Masque / CIDR** : ´192.168.1.0/24´ = les 256 adresses ´192.168.1.0´ à ´192.168.1.255´ (les 24 premiers bits identifient le réseau).

### Les ports
Une IP désigne une machine ; le **port** (0 à 65535) désigne le programme sur cette machine. Ports bien connus : 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS, 5432 PostgreSQL, 3306 MySQL, 6379 Redis, 27017 MongoDB.

### TCP ou UDP
| | TCP | UDP |
|---|---|---|
| Connexion | oui (poignée de main en 3 temps : SYN, SYN-ACK, ACK) | non |
| Fiabilité | livraison garantie, dans l'ordre, retransmissions | aucune garantie |
| Vitesse | plus de latence | minimale |
| Usages | web, e-mail, SSH, bases de données | DNS, visio, jeux, streaming, QUIC (HTTP/3) |

>+ Couches application / transport / internet / accès. IP = quelle machine (privée/publique, NAT, IPv6) ; port = quel programme. TCP fiable et ordonné, UDP rapide sans garantie.
` },

    { t: 'DNS, HTTP et TLS', md: R`
### DNS : l'annuaire d'Internet
Le DNS traduit ´boutique.fr´ en adresse IP. La résolution interroge, du plus général au plus précis : serveurs **racine** → serveurs du domaine ´.fr´ → serveurs **faisant autorité** pour ´boutique.fr´. Les réponses sont mises en **cache** pendant une durée (TTL).

| Enregistrement | Rôle |
|---|---|
| ´A´ / ´AAAA´ | nom → adresse IPv4 / IPv6 |
| ´CNAME´ | alias vers un autre nom (´www´ → ´boutique.fr´) |
| ´MX´ | serveurs de messagerie du domaine |
| ´TXT´ | texte (vérifications, SPF/DKIM pour l'e-mail) |
| ´NS´ | serveurs faisant autorité pour le domaine |

>! Après une modification DNS, l'ancien résultat peut rester en cache jusqu'à expiration du TTL : abaissez le TTL **avant** une migration.

### HTTP
Le protocole des échanges web : requête (méthode, chemin, en-têtes, corps) et réponse (code de statut, en-têtes, corps). Voir la leçon détaillée du module backend et la fiche « Web, HTTP & API » de la Bibliothèque.

### TLS : le S de HTTPS
TLS apporte trois garanties :
1. **Confidentialité** : les échanges sont chiffrés.
2. **Intégrité** : toute modification en route est détectée.
3. **Authentification** du serveur : un **certificat** signé par une autorité de confiance prouve que vous parlez bien à ´boutique.fr´.

Lors de la **poignée de main TLS**, client et serveur utilisent la cryptographie **asymétrique** (clé publique / clé privée, lente) pour se mettre d'accord sur une clé **symétrique** (rapide) qui chiffre ensuite la conversation.

>? Asymétrique : un cadenas que n'importe qui peut fermer (clé publique) mais que vous seul pouvez ouvrir (clé privée). Symétrique : une même clé pour fermer et ouvrir, très rapide, mais il faut d'abord se l'échanger en sécurité : c'est précisément ce que permet l'asymétrique.

Certificats gratuits et renouvelés automatiquement : **Let's Encrypt**. Le reverse proxy (nginx, Caddy, Traefik) ou le répartiteur de charge « termine » généralement le TLS.

>+ DNS : nom → IP, enregistrements A/AAAA/CNAME/MX/TXT, cache selon le TTL. TLS : confidentialité, intégrité, authentification par certificat ; asymétrique pour s'accorder, symétrique pour échanger.
` },

    { t: 'Sécurité réseau et diagnostic', md: R`
### Se protéger
- **Pare-feu** : n'ouvrir que les ports nécessaires (443 vers le répartiteur de charge ; la base de données ne doit **jamais** être exposée sur Internet).
- **Réseaux privés** (VPC dans le cloud, sous-réseaux privés) pour les bases et services internes ; **bastion** ou VPN pour l'administration.
- **Moindre privilège** entre services (groupes de sécurité, règles par port et par source).
- **HTTPS partout**, HSTS, certificats à jour.
- **Protection DDoS** et limitation de débit (CDN, WAF).
- **Zero Trust** : ne pas faire confiance au réseau interne par défaut ; chaque service s'authentifie.

### Les attaques réseau à connaître
| Attaque | Principe | Défense |
|---|---|---|
| Homme du milieu (MITM) | intercepter / modifier les échanges (Wi-Fi public) | TLS, HSTS |
| DDoS | saturer un service de requêtes | CDN, rate limiting, auto-scaling |
| Usurpation DNS | faire pointer un nom vers une fausse IP | DNSSEC, TLS (le certificat ne correspondra pas) |
| Balayage de ports | chercher des services exposés | pare-feu, rien d'inutile exposé |

### Diagnostiquer un problème de connexion
´´´bash
ping boutique.fr                 # la machine répond-elle ? (ICMP, parfois bloqué)
nslookup boutique.fr             # ou dig : le nom se résout-il vers la bonne IP ?
traceroute boutique.fr           # par où passent les paquets (Windows : tracert)
curl -v https://boutique.fr      # détail de la connexion TLS et de la réponse HTTP
nc -zv db.interne 5432           # le port est-il joignable ?
ss -tulpn                        # quels ports écoute ma machine ?
´´´
Méthode : remonter les couches. Le nom se résout-il (DNS) ? La machine est-elle joignable (IP) ? Le port est-il ouvert (pare-feu, service démarré, écoute sur ´0.0.0.0´ et pas seulement ´127.0.0.1´) ? Le TLS est-il valide ? Que dit la réponse HTTP ?

>+ Pare-feu et réseaux privés : seuls les points d'entrée nécessaires sont exposés, jamais la base. TLS contre l'interception, CDN et limitation contre le DDoS. Diagnostic couche par couche : DNS → IP → port → TLS → HTTP.
` },
  ]);

  RD.lessons('deploiement', [
    { t: 'Du code à la production', md: R`
### Les environnements
| Environnement | Rôle |
|---|---|
| **Développement** | la machine du développeur |
| **Intégration / test** | tests automatiques sur chaque modification |
| **Recette / staging** | copie fidèle de la production pour valider avant la mise en ligne |
| **Production** | les vrais utilisateurs, les vraies données |

Principe : **le même artefact** (la même image Docker, le même ´.jar´) passe d'un environnement à l'autre ; seule la **configuration** change (variables d'environnement).

### Les principes « 12-factor » (les plus importants)
1. Une base de code versionnée (Git), plusieurs déploiements.
2. Dépendances déclarées explicitement (´requirements.txt´, ´package.json´, ´pom.xml´).
3. **Configuration dans l'environnement**, jamais dans le code.
4. Services externes (base, cache) traités comme des ressources interchangeables par URL.
5. Construire → publier → exécuter : des étapes séparées.
6. Processus **sans état**.
7. Logs écrits sur la sortie standard, collectés par la plateforme.
8. Démarrage rapide et arrêt propre.

### Le cycle d'une modification
´´´text
branche → commit → pull request → CI (build + tests + analyse) → revue de code → fusion
→ CD : construction de l'image → déploiement en staging → tests → déploiement en production
→ surveillance (logs, métriques, alertes)
´´´

>+ Dev, test, staging, production ; même artefact partout, configuration par l'environnement. 12-factor : config hors du code, sans état, logs sur stdout. Chaque modification passe par PR, CI, revue, CD et surveillance.
` },

    { t: 'Conteneurs et Docker', md: R`
### Le problème
« Ça marche sur ma machine. » Versions différentes de Python, de bibliothèques système, de configuration : une application se comporte différemment selon l'endroit où elle tourne.

### La solution : le conteneur
Un **conteneur** embarque l'application **et** tout ce dont elle a besoin (système de base, bibliothèques, configuration par défaut). Il démarre en une seconde et s'exécute de façon identique partout où Docker est installé.

| | Machine virtuelle | Conteneur |
|---|---|---|
| Contient | un système d'exploitation complet | seulement l'application et ses dépendances |
| Taille | gigaoctets | mégaoctets |
| Démarrage | minutes | secondes |
| Isolation | forte (noyau séparé) | processus isolés partageant le noyau de l'hôte |

### Image, conteneur, registre
- Une **image** est construite à partir d'un **Dockerfile** (la recette) : elle est figée et versionnée (´monapp:1.4.2´).
- Un **conteneur** est une image en cours d'exécution ; on peut en lancer plusieurs.
- Un **registre** (Docker Hub, GitHub Container Registry, registres cloud) stocke et distribue les images.

´´´dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
USER 1000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
´´´

### Les bonnes pratiques
- Images de base **légères** et officielles (´-slim´, ´-alpine´, distroless).
- Ordre des instructions pensé pour le **cache** (dépendances avant le code).
- **Multi-étapes** : compiler dans une image, ne garder que le résultat.
- Ne pas tourner en ´root´ ; pas de secrets dans l'image (ils resteraient dans ses couches).
- Une image = un processus = une responsabilité.
- Données persistantes dans des **volumes**.

>? Toutes les commandes (run, logs, exec, volumes, réseaux, Compose, nettoyage) sont rangées par situation dans la fiche **Docker & Compose** de la Bibliothèque.

>+ Conteneur = application + dépendances, identique partout. Dockerfile → image → conteneurs, images stockées dans un registre. Images légères, cache bien utilisé, multi-étapes, pas root, pas de secrets, volumes pour les données.
` },

    { t: 'Intégration et déploiement continus', md: R`
### CI : intégration continue
À **chaque** push ou pull request, un serveur (GitHub Actions, GitLab CI, Jenkins…) récupère le code et exécute automatiquement : installation, compilation, **tests**, analyse statique (linters, types), analyse de sécurité des dépendances. Un échec bloque la fusion.
´´´yaml
# .github/workflows/ci.yml
name: CI
on: [push, pull_request]
jobs:
  tests:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with:
          python-version: "3.12"
      - run: pip install -r requirements.txt
      - run: ruff check .
      - run: pytest --maxfail=1
´´´
>? La CI rend les erreurs **bon marché** : un bug détecté quelques minutes après son écriture se corrige en un instant ; le même bug découvert en production coûte des heures, voire des clients.

### CD : livraison et déploiement continus
- **Livraison continue** : chaque version validée est **prête** à être déployée (un clic).
- **Déploiement continu** : elle est déployée **automatiquement** en production.

### Stratégies de déploiement
| Stratégie | Principe | Intérêt |
|---|---|---|
| Recréation | arrêter l'ancienne version, démarrer la nouvelle | simple, mais coupure |
| **Progressif** (rolling) | remplacer les instances une par une | sans coupure (par défaut dans Kubernetes) |
| **Bleu/vert** | deux environnements complets ; on bascule le trafic d'un coup | retour arrière instantané |
| **Canary** | envoyer 5 % du trafic à la nouvelle version, surveiller, augmenter | limite l'impact d'un bug |
| Feature flags | le code est déployé mais la fonctionnalité activée à la demande | découpler déploiement et mise en service |

>! Les **migrations de base de données** doivent être compatibles avec l'ancienne et la nouvelle version du code pendant le déploiement (ajouter une colonne d'abord, l'utiliser ensuite, supprimer l'ancienne plus tard). Sinon, le retour arrière devient impossible.

### Gérer les secrets
Mots de passe, clés d'API, certificats : jamais dans Git. On les stocke dans les **secrets** de la CI, un coffre-fort (Vault, AWS Secrets Manager, Azure Key Vault) ou les ´Secrets´ Kubernetes, et on les injecte en variables d'environnement au démarrage.

>+ CI : build + tests + analyses à chaque modification, échec = fusion bloquée. CD : chaque version validée est déployable (ou déployée). Rolling, bleu/vert, canary, feature flags. Migrations rétrocompatibles. Secrets hors du dépôt.
` },

    { t: 'Le cloud, Kubernetes et l\'exploitation', md: R`
### Les modèles de cloud
| Modèle | Vous gérez | Le fournisseur gère | Exemples |
|---|---|---|---|
| **IaaS** (infrastructure) | système, runtime, application | matériel, réseau, virtualisation | AWS EC2, Azure VM, OVH, Scaleway |
| **PaaS** (plateforme) | l'application et ses données | tout le reste | Heroku, Render, Railway, Google App Engine, Azure App Service |
| **Conteneurs managés** | images et configuration | orchestration | Cloud Run, AWS ECS/Fargate, Azure Container Apps |
| **Serverless / FaaS** | des fonctions | tout, y compris la montée en charge (facturation à l'appel) | AWS Lambda, Cloudflare Workers |
| **SaaS** | rien (vous utilisez) | tout | Gmail, Salesforce |

Services managés très utilisés : bases de données (RDS, Cloud SQL), stockage objet (S3), files de messages, CDN, DNS, gestion des secrets.

### Kubernetes
Quand on a des dizaines de conteneurs sur plusieurs serveurs, un **orchestrateur** les place, les relance s'ils plantent, les multiplie selon la charge, gère le réseau et les déploiements progressifs. Kubernetes (K8s) est le standard.
| Objet | Rôle |
|---|---|
| **Pod** | un ou plusieurs conteneurs déployés ensemble |
| **Deployment** | « je veux 3 copies de cette image en version 1.4 » ; gère les mises à jour |
| **Service** | une adresse stable qui répartit vers les pods |
| **Ingress** | l'entrée HTTP(S) depuis l'extérieur, par nom de domaine et chemin |
| **ConfigMap / Secret** | configuration et secrets |
| **HorizontalPodAutoscaler** | ajuste le nombre de pods selon le CPU ou d'autres métriques |
´´´bash
kubectl get pods
kubectl logs -f deploy/api
kubectl describe pod api-7d9f
kubectl rollout status deploy/api
kubectl rollout undo deploy/api        # retour à la version précédente
´´´
>? Kubernetes est puissant mais complexe. Pour une petite équipe, un PaaS ou un service de conteneurs managé est souvent un bien meilleur choix.

### Infrastructure as Code
On décrit l'infrastructure (réseaux, bases, serveurs, DNS) dans des fichiers versionnés plutôt que par des clics : **Terraform**/OpenTofu, Pulumi, CloudFormation ; et la configuration des machines avec **Ansible**. Résultat : reproductible, relu en pull request, documenté.

### Exploiter en production
- **Observabilité** : logs centralisés, métriques (Prometheus, Grafana), traces (OpenTelemetry), tableaux de bord.
- **Alertes** sur les symptômes qui touchent les utilisateurs (taux d'erreur, latence), pas sur chaque détail.
- **SLO** : des objectifs mesurables (« 99,9 % des requêtes en moins de 300 ms »).
- **Incidents** : rétablir d'abord (retour arrière), comprendre ensuite, puis un **post-mortem** sans recherche de coupable.
- **Sauvegardes** automatiques, chiffrées, hors site, et **restaurations testées**.

>+ IaaS, PaaS, conteneurs managés, serverless : plus on monte, moins on gère. Kubernetes orchestre les conteneurs (Pod, Deployment, Service, Ingress), au prix de la complexité. Infrastructure as Code. Observabilité, alertes sur les symptômes, SLO, post-mortems, sauvegardes testées.
` },
  ]);

  RD.lessons('technos', [
    { t: 'Le paysage technologique', md: R`
### Une carte pour s'y retrouver
| Domaine | Technologies principales | À retenir |
|---|---|---|
| Langages backend | Java/Kotlin, Python, JavaScript/TypeScript (Node), C#, Go, PHP, Rust | les concepts se transfèrent d'un langage à l'autre |
| Frameworks backend | Spring Boot, Django, FastAPI, Flask, Express, NestJS, ASP.NET, Laravel | un framework impose une structure et accélère |
| Frontend | React (+ Next.js), Angular, Vue (+ Nuxt), Svelte | tous suivent « UI = f(état) » |
| Mobile | Flutter, React Native, Kotlin (Android), Swift (iOS) | multiplateforme ou natif |
| Bases relationnelles | PostgreSQL, MySQL/MariaDB, SQL Server, Oracle, SQLite | SQL est universel |
| NoSQL | MongoDB (documents), Redis (clé-valeur, cache), Cassandra (colonnes), Neo4j (graphes), Elasticsearch (recherche) | chacune pour un besoin précis |
| Messagerie | Kafka, RabbitMQ, SQS, NATS | traitements asynchrones, événements |
| Conteneurs & orchestration | Docker, Kubernetes, Helm | déployer partout pareil |
| CI/CD | GitHub Actions, GitLab CI, Jenkins, Argo CD | automatiser tests et déploiements |
| Cloud | AWS, Azure, Google Cloud, OVHcloud, Scaleway | IaaS, PaaS, services managés |
| Observabilité | Prometheus, Grafana, ELK/OpenSearch, Datadog, Sentry, OpenTelemetry | savoir ce qui se passe |
| Infrastructure as Code | Terraform/OpenTofu, Ansible, Pulumi | infrastructure versionnée |

### Comment choisir une technologie
1. **Le besoin** d'abord : quel problème résout-elle, pour ce projet ?
2. **L'équipe** : ce qu'elle connaît (une technologie maîtrisée bat souvent une technologie « meilleure » sur le papier).
3. **La maturité et l'écosystème** : documentation, communauté, bibliothèques, recrutement, support à long terme.
4. **Le coût total** : licences, hébergement, mais surtout temps de formation et de maintenance.
5. **La réversibilité** : est-il facile d'en changer si ce n'était pas le bon choix ?

>? « Choisissez une technologie ennuyeuse » : pour l'essentiel d'un projet, préférez des outils éprouvés (PostgreSQL, un framework répandu) et gardez l'innovation pour ce qui fait la différence de votre produit.

>+ Les familles : langages, frameworks, bases SQL/NoSQL, messagerie, conteneurs, CI/CD, cloud, observabilité, IaC. Choisir selon le besoin, l'équipe, la maturité, le coût total et la réversibilité.
` },

    { t: 'Les outils du quotidien du développeur', md: R`
### L'environnement de travail
- **Éditeur / IDE** : VS Code (polyvalent), IntelliJ IDEA (Java/Kotlin), PyCharm, WebStorm, Android Studio. Apprenez ses raccourcis, le débogueur intégré (points d'arrêt, inspection des variables) et le refactoring automatique (renommer, extraire une méthode).
- **Terminal** : bash/zsh, PowerShell, WSL sous Windows. Voir la fiche Linux de la Bibliothèque.
- **Git** + une plateforme (GitHub, GitLab, Bitbucket) : versionnement, pull requests, revue de code, CI. Voir la fiche Git.
- **Docker** pour lancer localement une base, un cache, ou toute l'application.
- **Client HTTP** pour tester des API : curl, Postman, Bruno, Insomnia, l'extension REST Client.
- **Client de base de données** : DBeaver, pgAdmin, DataGrip.

### La qualité automatisée
| Type d'outil | Rôle | Exemples |
|---|---|---|
| Formateur | style uniforme sans débat | Prettier, Black, ruff format, dart format |
| Linter | erreurs probables et mauvaises pratiques | ESLint, ruff, Checkstyle, dart analyze |
| Vérificateur de types | erreurs de type avant l'exécution | TypeScript, mypy, compilateurs |
| Tests | non-régression | pytest, JUnit, Jest/Vitest, flutter test |
| Analyse de sécurité | dépendances vulnérables, secrets | Dependabot, npm audit, Snyk, gitleaks |
| Qualité globale | dette, duplication, couverture | SonarQube |

Ils tournent dans l'éditeur, dans des **hooks Git** (pre-commit) et dans la **CI**.

### Le travail en équipe
- **Méthodes agiles** : Scrum (sprints, daily, revue, rétrospective), Kanban (flux continu, limite du travail en cours).
- **Tickets** : Jira, Linear, GitHub Issues — une tâche claire avec critères d'acceptation.
- **Revue de code** : partager la connaissance, attraper les bugs, garder une base cohérente. Relire petit et souvent.
- **Documentation** : un README qui explique comment lancer le projet, des décisions d'architecture écrites (ADR), une API documentée (OpenAPI).

### Les assistants d'IA
Les assistants de code (complétion, génération, explication, revue) font désormais partie du quotidien. Ils accélèrent beaucoup, à condition de **comprendre et vérifier** ce qu'ils produisent : tests, relecture, attention à la sécurité et aux licences. Les fondamentaux de cette plateforme sont précisément ce qui permet de juger leur travail.

>+ Maîtriser son IDE (débogueur, refactoring), le terminal, Git, Docker, un client HTTP. Formateur, linter, types, tests, analyse de sécurité automatisés en local et en CI. Agile, tickets clairs, revue de code, README à jour. L'IA accélère ; les fondamentaux permettent de la vérifier.
` },
  ]);
})();
