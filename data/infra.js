(function () {
  const R = String.raw;

  // ------------------------------------------------------------------ ARCHITECTURE
  RD.module({
    id: 'architecture', track: 'infra', title: 'Architecture logicielle & conception',
    intro: 'Organiser le code pour qu\'il reste compréhensible, testable et évolutif : principes SOLID, architectures en couches, patrons de conception, monolithe et microservices.',
    cours: R`
## Principes de base
- **Séparation des responsabilités** : chaque module a un rôle clair (affichage, logique métier, accès aux données).
- **Couplage faible, cohésion forte** : les modules dépendent peu les uns des autres ; ce qui va ensemble est regroupé.
- **DRY** (ne pas se répéter), **KISS** (rester simple), **YAGNI** (ne pas coder ce dont on n'a pas encore besoin).

## SOLID
| Lettre | Principe | En une phrase |
|---|---|---|
| S | Responsabilité unique | une classe n'a qu'une raison de changer |
| O | Ouvert/fermé | on étend le comportement sans modifier le code existant (polymorphisme, stratégie) |
| L | Substitution de Liskov | une sous-classe doit pouvoir remplacer sa classe mère sans surprise |
| I | Ségrégation des interfaces | plusieurs petites interfaces valent mieux qu'une interface « fourre-tout » |
| D | Inversion des dépendances | dépendre d'abstractions (interfaces), pas d'implémentations ; les injecter |

## Architectures
- **MVC** : Modèle (données, règles), Vue (affichage), Contrôleur (reçoit les actions, orchestre). Variantes : MVVM (Angular, WPF, Flutter avec ViewModel), MVP.
- **En couches** : présentation → service (métier) → accès aux données (repository/DAO) → base. Une couche n'appelle que celle du dessous.
- **Hexagonale / Clean Architecture** : le **domaine** (entités, cas d'usage) est au centre et ne dépend de rien ; la base de données, le web, les API externes sont des **adaptateurs** branchés sur des **ports** (interfaces). Les dépendances pointent vers l'intérieur.
- **Monolithe** : une seule application déployée. Simple à développer, tester et déployer au début ; « monolithe modulaire » pour rester organisé.
- **Microservices** : plusieurs services indépendants (chacun sa base), communiquant par HTTP/gRPC ou messages. Déploiement et passage à l'échelle indépendants, mais complexité opérationnelle forte (réseau, cohérence, observabilité).
- **Événementielle** : des services publient des événements dans un broker (Kafka, RabbitMQ) ; d'autres s'y abonnent. Découplage, asynchronisme, cohérence à terme.
- **Serverless** : des fonctions exécutées à la demande (AWS Lambda…), facturées à l'usage.

## Patrons de conception (Design Patterns)
| Famille | Patrons courants |
|---|---|
| Création | **Singleton**, **Factory**, **Builder** |
| Structure | **Adapter**, **Decorator**, **Facade**, Proxy, Composite |
| Comportement | **Strategy**, **Observer**, Command, State, Template Method, Iterator |
Ajoutons les patrons d'architecture : **Repository**, **Injection de dépendances**, DTO, CQRS, Event Sourcing.

## Systèmes distribués
- **Scalabilité** verticale (machine plus puissante) ou horizontale (plus de machines derrière un **répartiteur de charge**). Pour scaler horizontalement, les serveurs doivent être **sans état** (sessions dans Redis ou jetons JWT).
- **Cache** (Redis, CDN) pour réduire la charge et la latence ; difficile : l'invalidation.
- **Théorème CAP** : en cas de partition réseau, il faut choisir entre cohérence et disponibilité.
- **Files de messages** pour lisser les pics et découpler (traitements longs en arrière-plan).
- Résilience : timeouts, retries avec backoff, circuit breaker, idempotence.
`,
    exercises: [
      { title: 'Responsabilité unique', lvl: 1, q: 'Une classe ´Facture´ calcule le total, génère le PDF et envoie l\'e-mail. Quel principe est violé ?', opts: ['Ouvert/fermé', 'Responsabilité unique (S)', 'Liskov', 'Aucun'], ans: 1, explain: 'Trois raisons de changer : règles de calcul, mise en page, envoi. Séparez en ´Facture´, ´GenerateurPdf´, ´ServiceEmail´.' },
      { title: 'Ouvert/fermé', lvl: 2, q: 'Un ´switch´ sur le type de paiement doit être modifié à chaque nouveau moyen de paiement. Quelle solution respecte le principe ouvert/fermé ?', opts: ['Ajouter un ´else if´', 'Une interface ´MoyenPaiement´ avec une implémentation par moyen (Strategy)', 'Copier la méthode', 'Utiliser des variables globales'], ans: 1, explain: 'Ajouter un moyen = ajouter une classe, sans toucher au code existant.' },
      { title: 'Liskov', lvl: 3, q: '´Carre extends Rectangle´ : ´setLargeur(5)´ change aussi la hauteur. Quel principe est en cause ?', opts: ['Responsabilité unique', 'Substitution de Liskov', 'Ségrégation des interfaces', 'DRY'], ans: 1, explain: 'Un code qui attend un Rectangle (largeur et hauteur indépendantes) est surpris par un Carre : l\'héritage est mal choisi.' },
      { title: 'Inversion des dépendances', lvl: 2, q: 'Comment rendre ´ServiceCommande´ testable sans vraie base de données ?', opts: ['Créer la connexion dans le constructeur avec ´new MySqlConnexion()´', 'Le faire dépendre d\'une interface ´DepotCommandes´ injectée dans le constructeur', 'Utiliser une variable statique', 'Désactiver les tests'], ans: 1, explain: 'En test, on injecte un faux dépôt en mémoire. C\'est le D de SOLID + l\'injection de dépendances.' },
      { title: 'MVC', lvl: 1, q: 'Dans MVC, quel composant reçoit la requête de l\'utilisateur et choisit quoi faire ?', opts: ['Le modèle', 'La vue', 'Le contrôleur', 'La base de données'], ans: 2, explain: 'Le contrôleur appelle le modèle (logique, données) et choisit la vue à afficher.' },
      { title: 'Architecture en couches', lvl: 1, q: 'Dans une architecture en couches classique, où placer la règle « une commande de plus de 100 € a la livraison gratuite » ?', opts: ['Dans le contrôleur HTTP', 'Dans la couche service / domaine (métier)', 'Dans la requête SQL', 'Dans le template HTML'], ans: 1, explain: 'La logique métier ne doit dépendre ni du web ni de la base pour être réutilisable et testable.' },
      { title: 'Clean Architecture', lvl: 3, q: 'En Clean Architecture / hexagonale, quelle affirmation est vraie ?', opts: ['Le domaine dépend du framework web', 'Le domaine ne dépend de rien ; la base de données et le web sont des adaptateurs qui implémentent des interfaces (ports) du domaine', 'Tout est dans le contrôleur', 'Les entités sont générées par l\'ORM'], ans: 1, explain: 'On peut changer de base ou de framework sans toucher aux règles métier.' },
      { title: 'Monolithe ou microservices', lvl: 2, q: 'Une start-up de 3 développeurs lance son premier produit. Architecture recommandée ?', opts: ['50 microservices dès le départ', 'Un monolithe bien modularisé, découpé plus tard si nécessaire', 'Serverless obligatoire', 'Un seul fichier'], ans: 1, explain: 'Les microservices résolvent des problèmes d\'organisation à grande échelle mais ajoutent beaucoup de complexité opérationnelle.' },
      { title: 'Microservices', lvl: 2, q: 'Quels sont des **inconvénients** des microservices ?', opts: ['Appels réseau (latence, pannes partielles)', 'Cohérence des données entre services plus difficile', 'Besoin d\'observabilité (logs centralisés, traces)', 'Impossible de déployer un service indépendamment'], ans: [0, 1, 2], explain: 'Le déploiement indépendant est au contraire leur principal avantage.' },
      { title: 'Singleton', lvl: 1, q: 'Le patron Singleton garantit :', opts: ['Qu\'une classe n\'a qu\'une seule instance, accessible globalement', 'Qu\'une méthode n\'est appelée qu\'une fois', 'Que les objets sont immuables', 'Qu\'une classe n\'a qu\'un attribut'], ans: 0, explain: 'À utiliser avec modération : c\'est un état global qui complique les tests. L\'injection de dépendances (scope singleton) est souvent préférable.' },
      { title: 'Observer', lvl: 2, q: 'Quel patron décrit « des abonnés sont notifiés quand l\'état d\'un sujet change » ?', opts: ['Factory', 'Observer', 'Adapter', 'Builder'], ans: 1, explain: 'Événements du DOM, RxJS, ´addEventListener´, ´ChangeNotifier´ en Flutter.' },
      { title: 'Adapter', lvl: 2, q: 'Vous devez utiliser une bibliothèque de paiement dont l\'interface ne correspond pas à votre interface ´MoyenPaiement´. Patron ?', opts: ['Singleton', 'Adapter', 'Observer', 'Template Method'], ans: 1, explain: 'Une classe adaptatrice implémente votre interface et traduit les appels vers la bibliothèque.' },
      { title: 'Decorator', lvl: 3, q: 'Ajouter dynamiquement de la journalisation et du cache autour d\'un service, sans le modifier ni créer une sous-classe par combinaison :', opts: ['Decorator', 'Singleton', 'Factory', 'Iterator'], ans: 0, explain: 'Chaque décorateur implémente la même interface et enveloppe l\'objet suivant. Les décorateurs Python (´@lru_cache´) suivent la même idée.' },
      { title: 'Builder', lvl: 2, q: 'Un objet a 12 paramètres dont 9 optionnels. Quel patron rend sa création lisible ?', opts: ['Builder', 'Observer', 'Proxy', 'State'], ans: 0, explain: '´Pizza.builder().taille(L).fromage().build()´. En Python/Dart/Kotlin, les paramètres nommés jouent souvent ce rôle.' },
      { title: 'Repository', lvl: 2, q: 'Quel est le rôle d\'un *repository* ?', opts: ['Stocker le code source', 'Isoler l\'accès aux données derrière une interface orientée métier (´trouverParEmail´, ´enregistrer´)', 'Gérer les routes HTTP', 'Compiler le projet'], ans: 1, explain: 'Le reste de l\'application ne sait pas si les données viennent de SQL, d\'une API ou de la mémoire.' },
      { title: 'Scalabilité horizontale', lvl: 2, q: 'Pour placer 5 instances d\'une API derrière un répartiteur de charge, que faut-il éviter ?', opts: ['Stocker la session utilisateur dans la mémoire d\'une instance', 'Utiliser une base de données partagée', 'Utiliser des jetons JWT', 'Journaliser les requêtes'], ans: 0, explain: 'La requête suivante peut arriver sur une autre instance. Serveurs sans état : sessions dans Redis ou jeton côté client.' },
      { title: 'Cache', lvl: 2, q: 'Quelle est la principale difficulté d\'un cache ?', opts: ['Il ralentit les lectures', 'L\'invalidation : servir des données périmées après une modification', 'Il est impossible à mettre en place', 'Il remplace la base de données'], ans: 1, explain: 'Stratégies : durée de vie (TTL), invalidation à l\'écriture, cache-aside.' },
      { title: 'File de messages', lvl: 2, q: 'L\'envoi d\'un e-mail de confirmation rend l\'inscription lente (3 s). Solution architecturale ?', opts: ['Augmenter le timeout', 'Publier un message dans une file ; un worker envoie l\'e-mail en arrière-plan', 'Supprimer l\'e-mail', 'Mettre l\'e-mail en cache'], ans: 1, explain: 'La réponse est immédiate ; le traitement est réessayé en cas d\'échec.' },
      { title: 'CAP', lvl: 3, q: 'Selon le théorème CAP, lors d\'une partition réseau, un système distribué doit choisir entre :', opts: ['Coût et performance', 'Cohérence et disponibilité', 'Sécurité et rapidité', 'SQL et NoSQL'], ans: 1, explain: 'Une base bancaire privilégie la cohérence ; un compteur de « j\'aime » peut privilégier la disponibilité (cohérence à terme).' },
      { title: 'Idempotence', lvl: 3, q: 'Pourquoi un endpoint de paiement doit-il être **idempotent** (clé d\'idempotence) ?', opts: ['Pour être plus rapide', 'Un client qui réessaie après un timeout ne doit pas être débité deux fois', 'Pour le SEO', 'C\'est imposé par HTTP pour POST'], ans: 1, explain: 'Le serveur mémorise la clé de la requête et renvoie le même résultat si elle est rejouée.' },
      { title: 'Circuit breaker', lvl: 3, q: 'Que fait un *circuit breaker* ?', opts: ['Coupe le courant du serveur', 'Après plusieurs échecs d\'un service distant, arrête temporairement de l\'appeler et répond immédiatement en mode dégradé', 'Chiffre les communications', 'Répartit la charge'], ans: 1, explain: 'Il évite d\'aggraver une panne et d\'épuiser les ressources en attendant des timeouts.' },
      { title: 'CQRS', lvl: 3, q: 'Que signifie CQRS ?', opts: ['Séparer le modèle d\'écriture (commandes) du modèle de lecture (requêtes)', 'Un protocole réseau', 'Un format de fichier', 'Une méthode de test'], ans: 0, explain: 'Utile quand lectures et écritures ont des besoins très différents ; souvent associé à l\'event sourcing.' },
    ],
  });

  // ------------------------------------------------------------------ RÉSEAUX
  RD.module({
    id: 'reseaux', track: 'infra', title: 'Réseaux : TCP/IP, DNS, HTTP, sécurité',
    intro: 'Comprendre ce qui se passe entre le navigateur et le serveur : modèles en couches, adressage IP, TCP/UDP, DNS, HTTP(S), TLS, ports et notions de sécurité réseau.',
    cours: R`
## Modèles en couches
| OSI | TCP/IP | Exemples | Unité |
|---|---|---|---|
| 7 Application, 6 Présentation, 5 Session | Application | HTTP, DNS, SMTP, SSH, TLS | message |
| 4 Transport | Transport | TCP, UDP | segment |
| 3 Réseau | Internet | IP, ICMP (ping) | paquet |
| 2 Liaison | Accès réseau | Ethernet, Wi-Fi, adresses MAC, switch | trame |
| 1 Physique | | câble, fibre, ondes | bits |
Chaque couche **encapsule** les données de la couche du dessus en ajoutant son en-tête.

## Adressage IP
- **IPv4** : 32 bits, ex. ´192.168.1.10´. **IPv6** : 128 bits, ex. ´2001:db8::1´.
- **CIDR** : ´192.168.1.0/24´ → 24 bits de réseau, 8 bits d'hôtes → 256 adresses (254 utilisables : on retire l'adresse réseau et le broadcast).
- Adresses **privées** (non routées sur Internet) : ´10.0.0.0/8´, ´172.16.0.0/12´, ´192.168.0.0/16´. ´127.0.0.1´ = localhost.
- **NAT** : la box traduit les adresses privées en une adresse publique. **DHCP** attribue automatiquement les adresses. **Passerelle** : routeur vers les autres réseaux.

## TCP et UDP
| TCP | UDP |
|---|---|
| connexion (poignée de main SYN, SYN-ACK, ACK) | sans connexion |
| fiable : accusés de réception, retransmission, ordre garanti | pas de garantie |
| contrôle de flux et de congestion | léger, faible latence |
| HTTP/1.1, HTTP/2, SSH, bases de données | DNS, streaming, jeux, VoIP, HTTP/3 (QUIC) |

## Ports courants
22 SSH · 25 SMTP · 53 DNS · 80 HTTP · 443 HTTPS · 3306 MySQL · 5432 PostgreSQL · 6379 Redis · 27017 MongoDB. Une connexion = (IP source, port source, IP destination, port destination, protocole).

## DNS
Traduit un nom (´www.exemple.fr´) en adresse IP. Résolution : cache local → résolveur (FAI, 1.1.1.1, 8.8.8.8) → serveurs racine → serveurs du TLD ´.fr´ → serveur faisant autorité. Enregistrements : **A** (IPv4), **AAAA** (IPv6), **CNAME** (alias), **MX** (mail), **TXT** (vérifications, SPF), **NS**. Le **TTL** fixe la durée de mise en cache.

## Que se passe-t-il quand on tape une URL ?
1. Résolution DNS du nom. 2. Connexion TCP (port 443). 3. Poignée de main **TLS** : le serveur présente son **certificat** (signé par une autorité de certification), on négocie une clé de session. 4. Requête HTTP ´GET /´. 5. Réponse (HTML), puis requêtes des ressources (CSS, JS, images). 6. Rendu.

## HTTP et HTTPS
HTTP/1.1 (texte, une requête à la fois par connexion), **HTTP/2** (binaire, multiplexage sur une connexion), **HTTP/3** (sur QUIC/UDP). HTTPS = HTTP dans TLS : **confidentialité** (chiffrement), **intégrité**, **authentification** du serveur.
Chiffrement **asymétrique** (clé publique/privée, lent) pour l'échange de clés et les signatures ; **symétrique** (AES, rapide) pour les données.

## Équipements et sécurité
**Switch** (relie les machines d'un réseau local, adresses MAC), **routeur** (relie des réseaux, adresses IP), **pare-feu** (filtre par IP/port/protocole), **répartiteur de charge**, **proxy inverse** (Nginx : TLS, cache, routage vers les applications), **VPN** (tunnel chiffré), **CDN** (copies du contenu près des utilisateurs).
Outils : ´ping´, ´traceroute´/´tracert´, ´nslookup´/´dig´, ´curl -v´, ´netstat´/´ss´.
`,
    exercises: [
      { title: 'Couche OSI de TCP', lvl: 1, q: 'À quelle couche du modèle OSI appartient TCP ?', opts: ['Réseau (3)', 'Transport (4)', 'Application (7)', 'Liaison (2)'], ans: 1, explain: 'IP est en couche 3, Ethernet en couche 2, HTTP en couche 7.' },
      { title: 'TCP ou UDP', lvl: 1, q: 'Pour un appel vidéo en temps réel, quel protocole de transport est généralement préféré ?', opts: ['TCP', 'UDP', 'SMTP', 'FTP'], ans: 1, explain: 'Mieux vaut perdre une image que la recevoir en retard : la retransmission de TCP ajouterait de la latence.' },
      { title: 'Poignée de main TCP', lvl: 2, kind: 'text', q: 'Quelle est la séquence de la poignée de main TCP (3 messages, séparés par des espaces) ?', ans: ['SYN SYN-ACK ACK', 'SYN SYNACK ACK', 'SYN SYN/ACK ACK', 'SYN, SYN-ACK, ACK'], explain: 'Le client envoie SYN, le serveur répond SYN-ACK, le client confirme avec ACK.' },
      { title: 'Ports', lvl: 1, q: 'Quel est le port par défaut de HTTPS ?', opts: ['80', '22', '443', '8080'], ans: 2, explain: '80 : HTTP, 22 : SSH, 8080 : port de développement courant.' },
      { title: 'Port de PostgreSQL', lvl: 2, kind: 'text', q: 'Port par défaut de PostgreSQL ?', ans: ['5432'], explain: 'MySQL : 3306, Redis : 6379, MongoDB : 27017.' },
      { title: 'DNS : enregistrement', lvl: 1, q: 'Quel enregistrement DNS associe un nom à une adresse IPv4 ?', opts: ['MX', 'A', 'CNAME', 'TXT'], ans: 1, explain: 'AAAA pour IPv6, CNAME pour un alias vers un autre nom, MX pour les serveurs de messagerie.' },
      { title: 'DNS : propagation', lvl: 2, q: 'Vous changez l\'IP de votre domaine mais certains utilisateurs voient encore l\'ancien serveur pendant des heures. Pourquoi ?', opts: ['Un bug du navigateur', 'Les résolveurs gardent l\'ancienne réponse en cache jusqu\'à expiration du TTL', 'Le serveur est en panne', 'HTTPS est mal configuré'], ans: 1, explain: 'Astuce : baissez le TTL quelques heures avant une migration.' },
      { title: 'DNS : protocole', lvl: 2, q: 'Sur quel protocole et port les requêtes DNS classiques circulent-elles ?', opts: ['TCP 80', 'UDP 53 (TCP 53 pour les grosses réponses)', 'UDP 443', 'TCP 22'], ans: 1, explain: 'Il existe aussi DNS over HTTPS (DoH) et DNS over TLS (DoT) pour la confidentialité.' },
      { title: 'Calcul CIDR', lvl: 2, kind: 'text', q: 'Combien d\'adresses **utilisables** pour des machines dans le réseau ´192.168.10.0/24´ ?', ans: ['254'], explain: '2^8 = 256 adresses, moins l\'adresse réseau (.0) et le broadcast (.255).' },
      { title: 'Calcul CIDR /26', lvl: 3, kind: 'text', q: 'Combien d\'adresses au total dans un réseau ´/26´ ?', ans: ['64'], explain: '32 − 26 = 6 bits d\'hôtes : 2^6 = 64 adresses (62 utilisables). Masque : 255.255.255.192.' },
      { title: 'Même réseau ?', lvl: 3, q: 'Avec le masque ´/24´, les machines ´192.168.1.20´ et ´192.168.2.20´ sont-elles sur le même réseau ?', opts: ['Oui', 'Non : les 24 premiers bits (192.168.1 vs 192.168.2) diffèrent, il faut passer par un routeur', 'Seulement en IPv6', 'Ça dépend du DNS'], ans: 1, explain: 'Avec ´/16´, elles le seraient.' },
      { title: 'Adresses privées', lvl: 1, q: 'Laquelle est une adresse IPv4 **privée** ?', opts: ['8.8.8.8', '192.168.0.12', '172.217.0.1', '1.1.1.1'], ans: 1, explain: 'Plages privées : 10/8, 172.16/12, 192.168/16. Elles sortent sur Internet via le NAT de la box.' },
      { title: 'localhost', lvl: 1, q: 'Un serveur écoute sur ´127.0.0.1:8000´. Qui peut s\'y connecter ?', opts: ['Tout Internet', 'Seulement la machine elle-même', 'Le réseau local', 'Personne'], ans: 1, explain: 'Pour accepter les connexions du réseau, il faut écouter sur ´0.0.0.0´ (et ouvrir le pare-feu) : c\'est pour cela qu\'un conteneur Docker doit écouter sur 0.0.0.0.' },
      { title: 'NAT', lvl: 2, q: 'À quoi sert le NAT d\'une box Internet ?', opts: ['Chiffrer le Wi-Fi', 'Partager une seule adresse IP publique entre plusieurs appareils aux adresses privées', 'Résoudre les noms de domaine', 'Accélérer le débit'], ans: 1, explain: 'Pour exposer un serveur local, on configure une redirection de port (port forwarding).' },
      { title: 'DHCP', lvl: 1, q: 'Quel protocole attribue automatiquement une adresse IP à un ordinateur qui rejoint un réseau ?', opts: ['DNS', 'DHCP', 'ARP', 'SMTP'], ans: 1, explain: 'Il fournit aussi le masque, la passerelle et les serveurs DNS. ARP, lui, associe une IP à une adresse MAC.' },
      { title: 'Switch ou routeur', lvl: 1, q: 'Quel équipement relie **plusieurs réseaux** différents en se basant sur les adresses IP ?', opts: ['Switch', 'Routeur', 'Répéteur', 'Câble'], ans: 1, explain: 'Le switch relie les machines d\'un même réseau local avec les adresses MAC (couche 2).' },
      { title: 'TLS', lvl: 2, q: 'Que garantit HTTPS (TLS) ?', opts: ['La confidentialité des échanges', 'L\'intégrité des données (non modifiées en route)', 'L\'authentification du serveur via son certificat', 'Que le site n\'a pas de faille XSS'], ans: [0, 1, 2], explain: 'HTTPS ne protège pas des failles applicatives.' },
      { title: 'Certificat', lvl: 2, q: 'Pourquoi le navigateur fait-il confiance au certificat de ´exemple.fr´ ?', opts: ['Parce qu\'il est long', 'Parce qu\'il est signé par une autorité de certification (CA) dont la clé publique est préinstallée dans le système', 'Parce que le DNS le garantit', 'Il ne vérifie rien'], ans: 1, explain: 'Let\'s Encrypt délivre gratuitement des certificats (renouvellement automatique avec certbot).' },
      { title: 'Symétrique ou asymétrique', lvl: 3, q: 'Pourquoi TLS utilise-t-il les deux types de chiffrement ?', opts: ['Par tradition', 'L\'asymétrique (lent) sert à authentifier et à établir une clé secrète ; le symétrique (rapide, AES) chiffre ensuite les données', 'Le symétrique est plus sûr', 'Pour la compatibilité IPv6'], ans: 1, explain: 'Échange de clés type Diffie-Hellman (ECDHE) : même une clé privée volée plus tard ne déchiffre pas les anciens échanges (*forward secrecy*).' },
      { title: 'HTTP/2', lvl: 2, q: 'Quel est l\'apport principal de HTTP/2 ?', opts: ['Le chiffrement obligatoire', 'Le multiplexage : plusieurs requêtes en parallèle sur une seule connexion TCP', 'Le passage à UDP', 'La suppression des en-têtes'], ans: 1, explain: 'HTTP/3 va plus loin en utilisant QUIC (sur UDP) pour éviter le blocage en tête de ligne de TCP.' },
      { title: 'Proxy inverse', lvl: 2, q: 'Quel rôle joue Nginx placé devant une application Node ou Python ?', opts: ['Il remplace la base de données', 'Proxy inverse : terminaison TLS, fichiers statiques, compression, répartition de charge, routage vers l\'application', 'Il compile le code', 'Il sert de DNS'], ans: 1, explain: 'L\'application écoute en local (ex. 127.0.0.1:3000) ; seul Nginx est exposé sur 80/443.' },
      { title: 'Diagnostic', lvl: 2, q: '´ping api.exemple.fr´ répond, mais le navigateur affiche « connexion refusée » sur le port 443. Hypothèse la plus probable ?', opts: ['Le DNS est faux', 'Aucun service n\'écoute sur 443, ou un pare-feu bloque ce port', 'Le câble est débranché', 'Le site n\'a pas de favicon'], ans: 1, explain: 'Ping (ICMP) prouve que la machine est joignable, pas que le port est ouvert. Testez avec ´curl -v´ ou ´nc -zv hôte 443´.' },
      { title: 'Ordre des étapes', lvl: 2, kind: 'text', q: 'Remettez dans l\'ordre ce qui se passe quand on ouvre ´https://site.fr´ (lettres sans espace).', code: 'A. Requête HTTP GET\nB. Résolution DNS\nC. Poignée de main TLS\nD. Connexion TCP', codeLang: 'text',
        ans: ['BDCA'], explain: 'DNS → TCP → TLS → HTTP.' },
      { title: 'CDN', lvl: 1, q: 'À quoi sert un CDN (Cloudflare, CloudFront…) ?', opts: ['Héberger la base de données', 'Servir les contenus (images, JS, CSS) depuis des serveurs proches des utilisateurs', 'Écrire le code', 'Remplacer HTTPS'], ans: 1, explain: 'Il réduit la latence et absorbe le trafic ; beaucoup offrent aussi une protection anti-DDoS.' },
    ],
  });

  // ------------------------------------------------------------------ DÉPLOIEMENT
  RD.module({
    id: 'deploiement', track: 'infra', title: 'Déploiement : Linux, Git, Docker, CI/CD, cloud',
    intro: 'Mettre une application en production et l\'y maintenir : ligne de commande Linux, Git, conteneurs, intégration et déploiement continus, cloud, configuration et supervision.',
    cours: R`
## Linux essentiel
´´´bash
pwd; ls -la; cd /var/www; mkdir -p app/logs; cp -r src dst; mv a b; rm -r dossier
cat f; less f; tail -f app.log; grep -rn "ERROR" logs/
chmod 755 script.sh; chown www-data:www-data fichier; sudo commande
ps aux | grep node; top; kill PID; df -h; du -sh *; free -h
systemctl status nginx; systemctl restart nginx; journalctl -u monapp -f
ssh utilisateur@serveur; scp fichier utilisateur@serveur:/chemin
´´´
Permissions ´rwx´ pour propriétaire, groupe, autres : ´755´ = rwx r-x r-x, ´644´ = rw- r-- r--.

## Git
´´´bash
git clone URL; git status; git add .; git commit -m "message"; git push; git pull
git switch -c feature/panier; git merge main; git rebase main; git log --oneline --graph
git stash; git revert <commit>; git tag v1.2.0
´´´
Flux courant : une branche par fonctionnalité → **pull request** → revue de code + CI → fusion dans ´main´. Ne jamais versionner de secrets (´.env´ dans ´.gitignore´).

## Docker
Une **image** est un modèle immuable (système de fichiers + commande) ; un **conteneur** en est une instance en cours d'exécution, isolée. Contrairement à une machine virtuelle, il partage le noyau de l'hôte : léger et rapide.
´´´dockerfile
FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["gunicorn", "-b", "0.0.0.0:8000", "app:app"]
´´´
´docker build -t monapp:1.0 .´ · ´docker run -d -p 8080:8000 --env-file .env monapp:1.0´ · ´docker ps´ · ´docker logs -f id´ · ´docker compose up -d´ (plusieurs services : app + base + cache). Les données persistantes vont dans des **volumes**.

## CI/CD
- **Intégration continue** : à chaque push, un pipeline installe, lint, teste et construit (GitHub Actions, GitLab CI, Jenkins).
- **Livraison / déploiement continu** : l'artefact validé est déployé automatiquement (staging puis production).
- Stratégies : **rolling** (instances remplacées une à une), **blue/green** (bascule d'un environnement complet à l'autre), **canary** (petit pourcentage du trafic d'abord), feature flags. Toujours prévoir un **retour arrière** (rollback).

## Configuration et secrets (12-factor)
La configuration vient de l'**environnement** (variables d'environnement), pas du code. Même artefact pour tous les environnements. Secrets dans un coffre (Vault, secrets du CI, AWS Secrets Manager). Logs sur la sortie standard. Processus sans état.

## Cloud
| Modèle | On gère | Exemples |
|---|---|---|
| IaaS | OS, runtime, application | AWS EC2, machines virtuelles |
| PaaS | application seulement | Heroku, Render, App Engine, Azure App Service |
| Serverless / FaaS | fonctions | AWS Lambda, Cloud Functions |
| SaaS | rien (on utilise) | Gmail, Slack |
Services courants : stockage objet (S3), bases managées (RDS), conteneurs managés (ECS, Cloud Run), Kubernetes managé (EKS, GKE, AKS). **Infrastructure as Code** : Terraform, CloudFormation, Ansible.

## Kubernetes (notions)
Orchestrateur de conteneurs : **Pod** (un ou plusieurs conteneurs), **Deployment** (nombre de réplicas, mises à jour progressives), **Service** (adresse stable + répartition), **Ingress** (entrée HTTP), **ConfigMap** / **Secret**. Redémarre les conteneurs en échec, ajuste le nombre d'instances (autoscaling).

## Observabilité
**Logs** (structurés, centralisés), **métriques** (Prometheus + Grafana : latence, taux d'erreur, CPU), **traces** distribuées (OpenTelemetry), **alertes**, sondes de santé (´/health´). Sauvegardes testées de la base de données.
`,
    exercises: [
      { title: 'Permissions', lvl: 1, kind: 'text', q: 'Quelle valeur numérique ´chmod´ donne ´rwxr-xr-x´ ?', ans: ['755'], explain: 'r = 4, w = 2, x = 1 : rwx = 7, r-x = 5, r-x = 5.' },
      { title: 'Suivre un log', lvl: 1, q: 'Quelle commande affiche les nouvelles lignes d\'un fichier de log en temps réel ?', opts: ['´cat app.log´', '´tail -f app.log´', '´head app.log´', '´ls app.log´'], ans: 1, explain: 'Pour un service systemd : ´journalctl -u monapp -f´.' },
      { title: 'Trouver un processus', lvl: 1, q: 'Le port 3000 est déjà utilisé. Quelle commande aide à trouver le processus responsable sous Linux ?', opts: ['´ss -ltnp | grep 3000´ (ou ´lsof -i :3000´)', '´git status´', '´chmod 3000´', '´docker build´'], ans: 0, explain: 'Puis ´kill PID´ si nécessaire.' },
      { title: 'Git : annuler en production', lvl: 2, q: 'Un commit déjà poussé sur ´main´ (partagé) introduit un bug. Comment l\'annuler proprement ?', opts: ['´git reset --hard´ puis ´git push --force´', '´git revert <commit>´ puis ´git push´', 'Supprimer le dépôt', 'Modifier l\'historique à la main'], ans: 1, explain: '´revert´ crée un nouveau commit inverse sans réécrire l\'historique partagé.' },
      { title: 'merge ou rebase', lvl: 2, q: 'Quelle est la différence entre ´git merge main´ et ´git rebase main´ sur une branche de fonctionnalité ?', opts: ['Aucune', '´merge´ crée un commit de fusion ; ´rebase´ rejoue les commits de la branche au-dessus de main (historique linéaire, commits réécrits)', '´rebase´ supprime les commits', '´merge´ est interdit'], ans: 1, explain: 'Règle : ne pas rebaser une branche déjà partagée avec d\'autres.' },
      { title: 'Secrets', lvl: 1, q: 'Vous avez poussé par erreur un fichier ´.env´ contenant une clé d\'API sur un dépôt public. Première action ?', opts: ['Supprimer le fichier dans un nouveau commit et ne rien faire d\'autre', '**Révoquer / régénérer la clé** immédiatement, puis nettoyer l\'historique et ajouter ´.env´ au ´.gitignore´', 'Rendre le dépôt privé suffit', 'Attendre'], ans: 1, explain: 'La clé reste dans l\'historique et a pu être copiée par des robots en quelques secondes.' },
      { title: 'Image et conteneur', lvl: 1, q: 'Quelle est la différence entre une image et un conteneur Docker ?', opts: ['Aucune', 'L\'image est le modèle immuable ; le conteneur est une instance en cours d\'exécution de cette image', 'Le conteneur est un fichier ZIP', 'L\'image est une machine virtuelle'], ans: 1, explain: 'Comme une classe et ses objets : on peut lancer plusieurs conteneurs à partir d\'une même image.' },
      { title: 'Conteneur ou VM', lvl: 2, q: 'Pourquoi un conteneur démarre-t-il beaucoup plus vite qu\'une machine virtuelle ?', opts: ['Il est écrit en Go', 'Il partage le noyau du système hôte au lieu d\'émuler une machine complète avec son propre OS', 'Il n\'a pas de système de fichiers', 'Il utilise le GPU'], ans: 1, explain: 'L\'isolation repose sur les namespaces et cgroups du noyau Linux.' },
      { title: 'Cache des couches', lvl: 3, q: 'Pourquoi copier ´requirements.txt´ et installer les dépendances **avant** ´COPY . .´ dans un Dockerfile ?', opts: ['C\'est obligatoire', 'Pour profiter du cache des couches : si seul le code change, l\'installation des dépendances n\'est pas refaite', 'Pour réduire la sécurité', 'Pour changer de langage'], ans: 1, explain: 'Chaque instruction crée une couche ; une couche modifiée invalide toutes les suivantes.' },
      { title: 'Publication de port', lvl: 2, q: 'Que fait ´docker run -p 8080:3000 monapp´ ?', opts: ['Le conteneur écoute sur 8080', 'Le port 8080 de l\'hôte est redirigé vers le port 3000 du conteneur', 'Il lance 8080 conteneurs', 'Il limite la mémoire à 3000 Mo'], ans: 1, explain: 'L\'application doit écouter sur 0.0.0.0:3000 **dans** le conteneur.' },
      { title: 'Persistance', lvl: 2, q: 'Les données de PostgreSQL disparaissent quand on recrée le conteneur. Solution ?', opts: ['Ne jamais arrêter le conteneur', 'Monter un **volume** pour le dossier de données', 'Utiliser une image plus grosse', 'Copier les fichiers à la main chaque jour'], ans: 1, explain: 'Le système de fichiers d\'un conteneur est éphémère.' },
      { title: 'docker compose', lvl: 1, q: 'À quoi sert ´docker compose´ ?', opts: ['Compiler du code', 'Décrire et lancer ensemble plusieurs conteneurs (app, base, cache) avec leurs réseaux et volumes, dans un fichier YAML', 'Publier sur le Play Store', 'Remplacer Git'], ans: 1, explain: 'Dans un réseau compose, les services se joignent par leur nom (ex. ´postgres://db:5432´).' },
      { title: 'Intégration continue', lvl: 1, q: 'Quel est le but de l\'intégration continue (CI) ?', opts: ['Déployer sans tests', 'Vérifier automatiquement chaque modification (build, lint, tests) pour détecter les problèmes au plus tôt', 'Écrire la documentation', 'Remplacer la revue de code'], ans: 1, explain: 'Une pull request ne devrait être fusionnée que si la CI est verte.' },
      { title: 'Stratégies de déploiement', lvl: 2, q: 'Quelle stratégie envoie d\'abord 5 % du trafic vers la nouvelle version pour surveiller les erreurs ?', opts: ['Blue/green', 'Canary', 'Big bang', 'Recreate'], ans: 1, explain: 'Blue/green bascule tout le trafic d\'un coup vers un environnement complet déjà prêt (retour arrière immédiat).' },
      { title: '12-factor', lvl: 2, q: 'Selon la méthode 12-factor, où doit se trouver l\'URL de la base de données de production ?', opts: ['En dur dans le code', 'Dans une variable d\'environnement', 'Dans un commentaire', 'Dans le README'], ans: 1, explain: 'Le même artefact est ainsi déployé en dev, staging et production avec des configurations différentes.' },
      { title: 'IaaS, PaaS, SaaS', lvl: 1, q: 'Vous déployez simplement votre code et la plateforme gère serveurs, OS et mise à l\'échelle. C\'est du :', opts: ['IaaS', 'PaaS', 'SaaS', 'On-premise'], ans: 1, explain: 'IaaS : vous gérez la machine virtuelle. SaaS : vous utilisez un logiciel fini.' },
      { title: 'Serverless', lvl: 2, q: 'Quel est un inconvénient classique des fonctions serverless ?', opts: ['Facturation à l\'usage', 'Démarrage à froid (latence au premier appel) et durée d\'exécution limitée', 'Pas de mise à l\'échelle', 'Il faut gérer l\'OS'], ans: 1, explain: 'Idéal pour des traitements événementiels ponctuels ; moins pour des connexions longues ou un trafic constant élevé.' },
      { title: 'Infrastructure as Code', lvl: 2, q: 'Quel est l\'intérêt de Terraform ?', opts: ['Écrire des tests unitaires', 'Décrire l\'infrastructure (serveurs, réseaux, bases) dans des fichiers versionnés et reproductibles', 'Remplacer Docker', 'Surveiller les logs'], ans: 1, explain: 'Plus de configuration manuelle « par clics » impossible à reproduire.' },
      { title: 'Kubernetes', lvl: 2, q: 'Dans Kubernetes, quel objet maintient 3 réplicas d\'une application et gère les mises à jour progressives ?', opts: ['Service', 'Deployment', 'ConfigMap', 'Namespace'], ans: 1, explain: 'Le Service fournit une adresse stable et répartit le trafic entre les Pods.' },
      { title: 'Sonde de santé', lvl: 2, q: 'À quoi sert un endpoint ´/health´ ?', opts: ['Afficher la documentation', 'Permettre au répartiteur de charge ou à l\'orchestrateur de savoir si l\'instance peut recevoir du trafic, et de la redémarrer sinon', 'Stocker les mots de passe', 'Tester le CSS'], ans: 1, explain: 'Kubernetes distingue *liveness* (redémarrer ?) et *readiness* (envoyer du trafic ?).' },
      { title: 'Observabilité', lvl: 2, q: 'Quels sont les trois piliers de l\'observabilité ?', opts: ['Logs, métriques, traces', 'HTML, CSS, JS', 'CPU, RAM, disque', 'Dev, staging, prod'], ans: 0, explain: 'Logs = événements détaillés ; métriques = valeurs agrégées dans le temps ; traces = parcours d\'une requête à travers les services.' },
      { title: 'Sauvegardes', lvl: 2, q: 'Quelle affirmation sur les sauvegardes est vraie ?', opts: ['Une sauvegarde jamais restaurée en test n\'est pas une sauvegarde fiable', 'Le RAID remplace les sauvegardes', 'Une copie sur le même serveur suffit', 'Les sauvegardes sont inutiles dans le cloud'], ans: 0, explain: 'Règle 3-2-1 : 3 copies, 2 supports différents, 1 hors site. Testez régulièrement la restauration.' },
      { title: 'Pipeline', lvl: 2, kind: 'text', q: 'Remettez dans l\'ordre les étapes d\'un pipeline CI/CD (lettres sans espace).', code: 'A. Déployer en production\nB. Exécuter les tests\nC. Construire l\'image Docker\nD. Installer les dépendances\nE. Déployer en staging et vérifier', codeLang: 'text',
        ans: ['DBCEA'], explain: 'Dépendances → tests → construction de l\'artefact → staging → production.' },
    ],
  });

  // ------------------------------------------------------------------ TECHNOLOGIES
  RD.module({
    id: 'technos', track: 'infra', title: 'Technologies & outils du développeur',
    intro: 'Le paysage technique autour du code : bases de données, API, authentification, outils, tests, qualité. Savoir quel outil choisir et pourquoi.',
    cours: R`
## Bases de données
| Type | Exemples | Points forts |
|---|---|---|
| Relationnelle (SQL) | PostgreSQL, MySQL, SQL Server, SQLite | schéma, jointures, transactions **ACID**, intégrité |
| Document | MongoDB, Firestore | documents JSON flexibles, données imbriquées |
| Clé-valeur | Redis | très rapide en mémoire : cache, sessions, files |
| Colonnes larges | Cassandra | énormes volumes d'écritures distribuées |
| Graphe | Neo4j | relations complexes (réseaux sociaux, recommandations) |
| Recherche | Elasticsearch, OpenSearch | recherche plein texte, agrégations |
Par défaut, **PostgreSQL** convient à la grande majorité des applications. ORM : SQLAlchemy/Django ORM (Python), JPA/Hibernate (Java), Prisma/TypeORM (TS).

## API
- **REST** : ressources + verbes HTTP + JSON. Simple, cacheable. Documentation **OpenAPI/Swagger**.
- **GraphQL** : le client demande exactement les champs voulus via un seul endpoint.
- **gRPC** : binaire (Protocol Buffers), rapide, contrat strict : communication entre microservices.
- **WebSocket** : connexion bidirectionnelle permanente (chat, temps réel). **SSE** : flux serveur → client.
- **Webhooks** : un service appelle votre URL quand un événement se produit.

## Authentification
- **Session** : cookie contenant un identifiant ; état côté serveur.
- **JWT** : jeton signé contenant des informations (claims) ; vérifiable sans base. Courte durée de vie + jeton de rafraîchissement.
- **OAuth 2.0** : déléguer une **autorisation** (« se connecter avec Google »). **OpenID Connect** ajoute l'**identité**. Flux recommandé pour les applications web/mobiles : *authorization code* + **PKCE**.
- Mots de passe : jamais en clair, hachés avec **bcrypt / Argon2** (salés, lents). MFA.

## Frameworks (repères)
| Domaine | Choix courants |
|---|---|
| Backend Python | Django (complet), FastAPI (API, typage, async), Flask (minimal) |
| Backend Java | Spring Boot (référence), Quarkus, Micronaut |
| Backend JS/TS | Express, NestJS (structuré, proche d'Angular), Fastify |
| Frontend | React (+ Next.js), Angular, Vue (+ Nuxt), Svelte |
| Mobile | Flutter, React Native, natif (Kotlin, Swift) |
| Build/paquets | pip/poetry/uv, Maven/Gradle, npm/pnpm + Vite, pub |

## Tests et qualité
**Pyramide des tests** : beaucoup de tests **unitaires** (rapides, isolés), des tests d'**intégration** (avec base, API), quelques tests **de bout en bout** (Playwright, Cypress). Outils : pytest, JUnit + Mockito, Jest/Vitest, flutter_test. **TDD** : écrire le test qui échoue, le faire passer, refactoriser.
Qualité : linters/formatters (ruff/black, Checkstyle, ESLint/Prettier, dart format), analyse statique (SonarQube), revue de code, couverture de tests (indicateur, pas objectif).

## Méthodes
Agile/**Scrum** (sprints, daily, rétrospective), **Kanban** (flux, limite du travail en cours), user stories, **Git flow / trunk-based**, versionnage sémantique **SemVer** (MAJEUR.MINEUR.CORRECTIF).
`,
    exercises: [
      { title: 'SQL ou NoSQL', lvl: 1, q: 'Une application bancaire avec des virements entre comptes nécessite avant tout :', opts: ['Une base clé-valeur sans transactions', 'Une base relationnelle avec transactions ACID', 'Un fichier CSV', 'Un cache Redis seul'], ans: 1, explain: 'Un virement = débit + crédit : les deux réussissent ou aucun (atomicité).' },
      { title: 'ACID', lvl: 2, q: 'Que signifie le « A » de ACID ?', opts: ['Accessibilité', 'Atomicité : une transaction s\'exécute entièrement ou pas du tout', 'Asynchronisme', 'Authentification'], ans: 1, explain: 'Cohérence, Isolation (transactions concurrentes), Durabilité (survit à une panne une fois validée).' },
      { title: 'Redis', lvl: 1, q: 'Quel usage est typique de Redis ?', opts: ['Stockage principal de documents légaux', 'Cache, sessions, compteurs, files et limitation de débit (en mémoire, très rapide)', 'Compiler du Java', 'Hébergement de site statique'], ans: 1, explain: 'Les données sont en mémoire (persistance optionnelle).' },
      { title: 'Index', lvl: 2, q: 'Une requête ´SELECT * FROM utilisateurs WHERE email = ?´ est lente sur 10 millions de lignes. Que faire en premier ?', opts: ['Changer de langage', 'Créer un index sur la colonne ´email´', 'Ajouter de la RAM au client', 'Passer en NoSQL'], ans: 1, explain: 'Sans index : parcours complet O(n). Avec un index B-tree : O(log n). Vérifiez avec ´EXPLAIN´.' },
      { title: 'N+1', lvl: 3, q: 'Un ORM affiche 100 articles puis exécute une requête par article pour charger son auteur. Comment s\'appelle ce problème ?', opts: ['Injection SQL', 'Problème N+1 requêtes', 'Deadlock', 'Cache miss'], ans: 1, explain: 'Solution : jointure / chargement anticipé (´select_related´, ´JOIN FETCH´, ´include´).' },
      { title: 'REST ou GraphQL', lvl: 2, q: 'Un écran mobile a besoin de champs provenant de 4 ressources différentes et le réseau est lent. Quelle technologie limite le nombre d\'allers-retours ?', opts: ['REST classique', 'GraphQL', 'FTP', 'SMTP'], ans: 1, explain: 'Une seule requête décrit exactement les données nécessaires. REST reste plus simple et se met mieux en cache.' },
      { title: 'Temps réel', lvl: 1, q: 'Pour une messagerie instantanée dans le navigateur, quelle technologie utiliser ?', opts: ['Requêtes GET toutes les 10 minutes', 'WebSocket', 'Un cookie', 'Un webhook'], ans: 1, explain: 'Connexion bidirectionnelle permanente. SSE suffit quand seul le serveur envoie.' },
      { title: 'gRPC', lvl: 2, q: 'Dans quel cas gRPC est-il particulièrement adapté ?', opts: ['Une page web publique consultée par des navigateurs', 'Les communications internes entre microservices (binaire, rapide, contrat typé)', 'L\'envoi d\'e-mails', 'Le stockage de fichiers'], ans: 1, explain: 'Les navigateurs ne le supportent pas directement (gRPC-Web nécessaire).' },
      { title: 'Webhook', lvl: 2, q: 'Le prestataire de paiement doit prévenir votre application quand un paiement est validé. Mécanisme habituel ?', opts: ['Votre application interroge en boucle', 'Un **webhook** : le prestataire appelle une URL de votre API (et vous vérifiez sa signature)', 'Un e-mail', 'Un fichier partagé'], ans: 1, explain: 'Toujours vérifier la signature et traiter de façon idempotente (les webhooks peuvent être rejoués).' },
      { title: 'Hachage des mots de passe', lvl: 1, q: 'Comment stocker les mots de passe des utilisateurs ?', opts: ['En clair', 'Chiffrés avec une clé (AES)', 'Hachés avec un algorithme lent et salé (bcrypt, Argon2)', 'Avec MD5'], ans: 2, explain: 'MD5/SHA-1 sont bien trop rapides : attaques par force brute. Le sel empêche les tables précalculées.' },
      { title: 'JWT', lvl: 2, q: 'Quelle affirmation sur un JWT est vraie ?', opts: ['Son contenu est chiffré et secret', 'Son contenu est lisible (base64) mais signé : on ne peut pas le modifier sans invalider la signature', 'Il ne peut pas expirer', 'Il remplace HTTPS'], ans: 1, explain: 'Ne mettez pas de données sensibles dedans ; donnez-lui une courte durée de vie.' },
      { title: 'OAuth et OpenID Connect', lvl: 3, q: 'Quelle est la différence entre OAuth 2.0 et OpenID Connect ?', opts: ['Aucune', 'OAuth 2.0 délègue une **autorisation** (accès à une API) ; OpenID Connect ajoute l\'**authentification** (qui est l\'utilisateur, ´id_token´)', 'OpenID Connect est plus ancien', 'OAuth chiffre les mots de passe'], ans: 1, explain: 'Pour les applications mobiles et SPA : flux *authorization code* avec PKCE.' },
      { title: 'Framework Python', lvl: 1, q: 'Vous voulez créer rapidement une API Python typée, avec documentation OpenAPI générée automatiquement. Choix naturel ?', opts: ['FastAPI', 'Tkinter', 'NumPy', 'Pygame'], ans: 0, explain: 'Django convient à une application complète avec back-office ; Flask pour un service minimal.' },
      { title: 'Framework Java', lvl: 1, q: 'Quel framework est la référence pour créer des API REST en Java ?', opts: ['Spring Boot', 'JavaFX', 'Swing', 'JUnit'], ans: 0, explain: 'Injection de dépendances, Spring Web, Spring Data JPA, Spring Security.' },
      { title: 'NestJS', lvl: 2, q: 'Quel framework Node.js reprend l\'organisation d\'Angular (modules, décorateurs, injection de dépendances) ?', opts: ['Express', 'NestJS', 'jQuery', 'Next.js'], ans: 1, explain: 'Next.js est un framework React pour le rendu côté serveur et les sites full-stack.' },
      { title: 'Pyramide des tests', lvl: 1, q: 'Selon la pyramide des tests, quels tests doivent être les plus nombreux ?', opts: ['Tests de bout en bout', 'Tests unitaires', 'Tests manuels', 'Tests de charge'], ans: 1, explain: 'Rapides, fiables, précis. Les tests E2E sont lents et fragiles : on en garde quelques-uns pour les parcours critiques.' },
      { title: 'Mock', lvl: 2, q: 'À quoi sert un *mock* dans un test unitaire ?', opts: ['À ralentir le test', 'À remplacer une dépendance (API, base, horloge) par un faux objet contrôlé', 'À générer de la documentation', 'À déployer'], ans: 1, explain: 'Mockito (Java), unittest.mock (Python), jest.fn() (JS).' },
      { title: 'TDD', lvl: 2, kind: 'text', q: 'Le cycle du TDD comporte trois étapes, souvent appelées par trois couleurs ou mots. Donnez-les dans l\'ordre (en anglais : ... ... ...).', ans: ['red green refactor', 'rouge vert refactoriser', 'red, green, refactor', 'red green refactoring'], explain: 'Écrire un test qui échoue (rouge), le faire passer avec le code minimal (vert), améliorer le code (refactor).' },
      { title: 'SemVer', lvl: 1, q: 'Une bibliothèque passe de ´2.4.1´ à ´3.0.0´. Qu\'est-ce que cela signifie selon SemVer ?', opts: ['Une correction de bug', 'Une nouvelle fonctionnalité compatible', 'Un changement **incompatible** de l\'API', 'Rien de particulier'], ans: 2, explain: 'MAJEUR (incompatible) . MINEUR (ajout compatible) . CORRECTIF (correction).' },
      { title: 'Linter', lvl: 1, q: 'Quel outil détecte automatiquement les erreurs probables et les problèmes de style dans du code JavaScript/TypeScript ?', opts: ['ESLint', 'Docker', 'Nginx', 'Redis'], ans: 0, explain: 'Prettier formate ; ESLint analyse. Équivalents : ruff (Python), Checkstyle/SpotBugs (Java), dart analyze.' },
      { title: 'Scrum', lvl: 1, q: 'Dans Scrum, comment s\'appelle l\'itération de durée fixe (souvent 2 semaines) ?', opts: ['Sprint', 'Release', 'Epic', 'Pipeline'], ans: 0, explain: 'Cérémonies : planification, mêlée quotidienne (daily), revue, rétrospective.' },
      { title: 'Choisir sa stack', lvl: 2, q: 'Quels critères comptent vraiment pour choisir une technologie dans un projet professionnel ?', opts: ['Les compétences de l\'équipe et le recrutement', 'La maturité, la communauté et la maintenance à long terme', 'L\'adéquation au besoin (temps réel, volumétrie, mobile…)', 'La nouveauté avant tout'], ans: [0, 1, 2], explain: '« Choose boring technology » : une technologie éprouvée laisse l\'innovation au produit.' },
    ],
  });
})();
