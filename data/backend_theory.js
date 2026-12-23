(function () {
  const R = String.raw;
  RD.module({
    id: 'backend-concepts', track: 'backend', title: 'Concepts backend : HTTP, API, SQL, sécurité',
    intro: 'Ce qu\'un développeur backend doit maîtriser au-delà du langage : le protocole HTTP, la conception d\'API REST, les bases de données, l\'authentification et la sécurité.',
    cours: R`
## HTTP
Protocole requête/réponse **sans état** (chaque requête est indépendante). Une requête = méthode + URL + en-têtes + corps éventuel.

| Méthode | Usage | Idempotente | Sûre |
|---|---|---|---|
| GET | lire une ressource | oui | oui |
| POST | créer / déclencher une action | non | non |
| PUT | remplacer entièrement | oui | non |
| PATCH | modifier partiellement | non (en général) | non |
| DELETE | supprimer | oui | non |

**Idempotent** : répéter la requête produit le même état final. **Sûre** : ne modifie rien.

| Code | Sens |
|---|---|
| 200 OK, 201 Created, 204 No Content | succès |
| 301/302 redirection, 304 Not Modified | cache / redirections |
| 400 Bad Request, 401 Unauthorized (non authentifié), 403 Forbidden (authentifié mais pas autorisé), 404 Not Found, 409 Conflict, 422 Unprocessable, 429 Too Many Requests | erreur du client |
| 500 Internal Server Error, 502 Bad Gateway, 503 Service Unavailable, 504 Gateway Timeout | erreur du serveur |

## API REST
- Les URL désignent des **ressources** (noms au pluriel) : ´GET /utilisateurs/42/commandes´.
- Le verbe HTTP porte l'action : pas de ´/getUser´ ni ´/supprimerCommande´.
- Pagination (´?page=2&taille=20´), filtres (´?statut=payee´), tri (´?tri=-date´).
- Versionnement : ´/api/v1/...´. Réponses en JSON, erreurs avec un corps explicite.
- Alternatives : **GraphQL** (le client choisit les champs), **gRPC** (binaire, rapide, contrats protobuf), **WebSocket** (bidirectionnel temps réel).

## Bases de données
- **SQL / relationnel** (PostgreSQL, MySQL) : tables, clés primaires/étrangères, jointures, **transactions ACID** (Atomicité, Cohérence, Isolation, Durabilité).
- **NoSQL** : documents (MongoDB), clé-valeur (Redis), colonnes (Cassandra), graphes (Neo4j). Schéma souple, montée en charge horizontale.
- **Index** : accélère les lectures (B-tree, O(log n)) mais ralentit les écritures.
- **Normalisation** : éviter la redondance (1NF, 2NF, 3NF).
- **ORM** (Hibernate/JPA, SQLAlchemy, Prisma) : objets ↔ tables. Attention au **problème N+1** (une requête par élément d'une liste).

´´´sql
SELECT c.nom, COUNT(*) AS nb, SUM(co.montant) AS total
FROM clients c
JOIN commandes co ON co.client_id = c.id
WHERE co.date >= '2024-01-01'
GROUP BY c.nom
HAVING COUNT(*) > 2
ORDER BY total DESC
LIMIT 10;
´´´

## Authentification et autorisation
- **Authentification** : qui êtes-vous ? **Autorisation** : avez-vous le droit ?
- **Session + cookie** : l'état est côté serveur. Simple, révocable.
- **JWT** : jeton signé (en-tête.charge.signature), auto-portant, sans état côté serveur ; difficile à révoquer → durée courte + jeton de rafraîchissement. Il est **signé, pas chiffré** : n'y mettez pas de secrets.
- **OAuth 2.0 / OpenID Connect** : délégation (« Se connecter avec… »).
- Mots de passe : jamais en clair, hachés avec **bcrypt / argon2** (lents et salés), jamais avec MD5/SHA-1.

## Sécurité (OWASP Top 10, extraits)
- **Injection SQL** → requêtes paramétrées / préparées, jamais de concaténation.
- **XSS** → échapper les sorties, Content-Security-Policy.
- **CSRF** → jetons anti-CSRF, cookies ´SameSite´.
- Contrôle d'accès défaillant → vérifier les droits côté serveur à chaque requête.
- Secrets → variables d'environnement / coffre-fort, jamais dans le dépôt Git.
- HTTPS partout, en-têtes de sécurité, limitation de débit (rate limiting).

## Performance et architecture backend
- **Cache** : Redis/Memcached, en-têtes HTTP (´Cache-Control´, ´ETag´). Difficulté : l'invalidation.
- **Files de messages** (RabbitMQ, Kafka) : traitements asynchrones, découplage, absorption des pics.
- **Pool de connexions** à la base de données.
- Journalisation structurée, métriques, traces (observabilité).
- Tests : unitaires (JUnit, pytest), d'intégration, de bout en bout ; mocks pour isoler.
`,
    exercises: [
      { title: 'Méthode HTTP pour créer', q: 'Quelle méthode HTTP utiliser pour **créer** une nouvelle ressource dont le serveur choisit l\'identifiant ?', opts: ['GET', 'POST', 'PUT', 'DELETE'], ans: 1,
        explain: '**POST** sur la collection (´POST /utilisateurs´) crée une ressource ; le serveur renvoie généralement **201 Created** avec un en-tête ´Location´.' },
      { title: 'Idempotence', q: 'Quelles méthodes sont **idempotentes** ?', opts: ['GET', 'POST', 'PUT', 'DELETE'], ans: [0, 2, 3],
        explain: 'Répéter GET, PUT ou DELETE laisse le serveur dans le même état. Répéter un POST peut créer plusieurs ressources.' },
      { title: '401 ou 403 ?', q: 'Un utilisateur **connecté** tente d\'accéder à la page d\'administration sans en avoir le droit. Quel code renvoyer ?', opts: ['400 Bad Request', '401 Unauthorized', '403 Forbidden', '404 Not Found'], ans: 2,
        explain: '**401** = non authentifié (identité inconnue). **403** = authentifié mais non autorisé. (Certaines API renvoient 404 pour ne pas révéler l\'existence de la ressource.)' },
      { title: 'Code de création', q: 'Quel code de statut indique qu\'une ressource a bien été **créée** ?', opts: ['200', '201', '204', '302'], ans: 1, explain: '201 Created. 204 No Content est typique d\'un DELETE réussi sans corps de réponse.' },
      { title: 'Erreur serveur', q: 'Votre API plante à cause d\'une exception non gérée. Quel code le client reçoit-il typiquement ?', opts: ['400', '404', '500', '503'], ans: 2, explain: '500 Internal Server Error. 503 signifie que le service est indisponible (surcharge, maintenance).' },
      { title: 'Conception d\'URL REST', q: 'Quelle URL respecte le mieux les conventions REST pour lister les commandes du client 42 ?', opts: ['GET /getCommandes?client=42', 'GET /clients/42/commandes', 'POST /clients/42/listerCommandes', 'GET /commande/client/42/liste'], ans: 1,
        explain: 'Ressources au pluriel, hiérarchie claire, le verbe HTTP porte l\'action.' },
      { title: 'HTTP sans état', q: 'Que signifie « HTTP est un protocole **sans état** » ?', opts: ['Il ne peut pas transporter de données', 'Chaque requête est indépendante : le serveur ne se souvient pas des précédentes par défaut', 'Il ne fonctionne pas avec les cookies', 'Il ne gère pas les erreurs'], ans: 1,
        explain: 'L\'état (session) doit être transporté à chaque requête : cookie de session, jeton JWT…' },
      { title: 'Injection SQL', q: 'Quelle est la bonne protection contre l\'injection SQL ?', code: 'requete = "SELECT * FROM users WHERE nom = \'" + nom + "\'"', codeLang: 'python',
        opts: ['Supprimer les apostrophes de la saisie', 'Utiliser des requêtes paramétrées (préparées)', 'Passer la requête en majuscules', 'Utiliser HTTPS'], ans: 1,
        explain: 'Avec une requête paramétrée (´WHERE nom = ?´), la base traite la saisie comme une **donnée**, jamais comme du code SQL. Filtrer les caractères à la main est fragile.' },
      { title: 'Stocker des mots de passe', q: 'Comment stocker les mots de passe des utilisateurs ?', opts: ['En clair, la base est protégée', 'Chiffrés en AES avec une clé dans le code', 'Hachés avec bcrypt ou argon2 (avec sel)', 'Hachés en MD5'], ans: 2,
        explain: 'bcrypt/argon2 sont volontairement **lents** et intègrent un **sel**, ce qui rend les attaques par force brute et par tables précalculées coûteuses. MD5/SHA-1 sont bien trop rapides.' },
      { title: 'JWT', q: 'Laquelle de ces affirmations sur un JWT est **vraie** ?', opts: ['Son contenu est chiffré, on peut y mettre des secrets', 'Il est signé : le serveur peut vérifier qu\'il n\'a pas été modifié', 'Il est stocké dans la base de données du serveur', 'Il ne peut jamais expirer'], ans: 1,
        explain: 'La charge d\'un JWT est seulement encodée en Base64URL : tout le monde peut la lire. La **signature** garantit l\'intégrité. On fixe une expiration courte (´exp´).' },
      { title: 'ACID', q: 'Dans ACID, que garantit l\'**atomicité** d\'une transaction ?', opts: ['Qu\'elle est très rapide', 'Que toutes ses opérations réussissent, ou aucune', 'Qu\'elle est isolée des autres', 'Qu\'elle survit à une panne une fois validée'], ans: 1,
        explain: 'Atomicité = tout ou rien (rollback en cas d\'échec). La survie après validation, c\'est la **durabilité**.' },
      { title: 'Rôle d\'un index', q: 'Quel est l\'effet principal d\'un **index** sur une colonne ?', opts: ['Accélérer les recherches sur cette colonne, au prix d\'écritures un peu plus lentes', 'Chiffrer la colonne', 'Interdire les valeurs nulles', 'Réduire la taille de la table'], ans: 0,
        explain: 'Un index B-tree permet une recherche en O(log n) au lieu d\'un parcours complet O(n), mais il doit être mis à jour à chaque insertion/modification.' },
      { title: 'Jointure', q: 'Quelle jointure renvoie **tous** les clients, y compris ceux sans commande ?', opts: ['INNER JOIN', 'LEFT JOIN clients → commandes', 'CROSS JOIN', 'RIGHT JOIN clients → commandes'], ans: 1,
        explain: '´FROM clients LEFT JOIN commandes ON ...´ garde toutes les lignes de la table de gauche ; les colonnes de commandes valent NULL quand il n\'y a pas de correspondance.' },
      { title: 'WHERE ou HAVING ?', q: 'Pour ne garder que les clients ayant **plus de 3 commandes** après un ´GROUP BY client_id´, on utilise :', opts: ['WHERE COUNT(*) > 3', 'HAVING COUNT(*) > 3', 'ORDER BY COUNT(*) > 3', 'LIMIT 3'], ans: 1,
        explain: '´WHERE´ filtre les lignes **avant** le regroupement ; ´HAVING´ filtre les **groupes** après agrégation.' },
      { title: 'Résultat d\'une requête SQL', kind: 'text', q: 'Table ´notes(eleve, note)´ contenant : (Ana, 12), (Ana, 16), (Bob, 9), (Bob, 10), (Cid, 15). Que renvoie cette requête ? (un seul nombre)',
        code: 'SELECT COUNT(*) FROM (\n  SELECT eleve FROM notes GROUP BY eleve HAVING AVG(note) >= 10\n) t;', codeLang: 'sql', ans: ['2'],
        explain: 'Moyennes par élève : Ana 14, Bob 9,5, Cid 15. Seuls Ana et Cid passent le filtre ´HAVING´, la requête externe compte donc **2** lignes.' },
      { title: 'Problème N+1', q: 'Avec un ORM, afficher 100 articles et le nom de leur auteur déclenche 101 requêtes SQL. Comment s\'appelle ce problème et comment le résoudre ?', opts: ['Deadlock — ajouter des verrous', 'Problème N+1 — charger les auteurs avec une jointure (fetch join / eager loading)', 'Injection — requêtes préparées', 'Cache miss — augmenter la RAM'], ans: 1,
        explain: '1 requête pour la liste + N requêtes (une par auteur). Solution : jointure (´JOIN FETCH´, ´select_related´, ´include´) ou chargement groupé.' },
      { title: 'SQL ou NoSQL ?', q: 'Pour un système bancaire avec des virements entre comptes, quel choix est le plus adapté par défaut ?', opts: ['Une base relationnelle avec transactions ACID', 'Un cache Redis seul', 'Des fichiers JSON', 'Une base orientée graphe'], ans: 0,
        explain: 'Les virements exigent des transactions fiables (débit et crédit atomiques). Les bases relationnelles excellent ici.' },
      { title: 'CORS', q: 'Le navigateur bloque l\'appel de ´https://app.fr´ vers ´https://api.fr´ avec une erreur **CORS**. Où se règle le problème ?', opts: ['Dans le navigateur de l\'utilisateur', 'Côté serveur de l\'API, en renvoyant l\'en-tête Access-Control-Allow-Origin adapté', 'En passant en HTTP', 'En désactivant JavaScript'], ans: 1,
        explain: 'CORS est une protection du navigateur ; c\'est le **serveur** qui déclare quelles origines ont le droit d\'appeler l\'API.' },
      { title: 'XSS', q: 'Une faille **XSS** permet à un attaquant de :', opts: ['Lire directement la base de données', 'Faire exécuter son JavaScript dans le navigateur d\'autres utilisateurs', 'Saturer le serveur de requêtes', 'Intercepter le Wi-Fi'], ans: 1,
        explain: 'On s\'en protège en **échappant** toute donnée affichée (les frameworks modernes le font par défaut) et avec une Content-Security-Policy.' },
      { title: 'Cache HTTP', q: 'Quel en-tête permet au serveur de répondre **304 Not Modified** si la ressource n\'a pas changé ?', opts: ['ETag (avec If-None-Match côté client)', 'Content-Type', 'Authorization', 'Accept-Language'], ans: 0,
        explain: 'Le client renvoie l\'ETag reçu dans ´If-None-Match´ ; si la version n\'a pas changé, le serveur répond 304 sans corps.' },
      { title: 'File de messages', q: 'Pourquoi placer une file de messages (RabbitMQ, Kafka) entre le service « commandes » et le service « e-mails » ?', opts: ['Pour chiffrer les e-mails', 'Pour découpler les services et traiter l\'envoi de façon asynchrone, même si le service e-mail est momentanément indisponible', 'Pour remplacer la base de données', 'Pour accélérer le CSS'], ans: 1,
        explain: 'La commande est validée immédiatement ; l\'envoi d\'e-mail est traité plus tard, avec réessais. Les pics de charge sont absorbés par la file.' },
      { title: 'Rate limiting', q: 'Quel code HTTP renvoyer quand un client dépasse son quota de requêtes ?', opts: ['403', '418', '429', '503'], ans: 2, explain: '**429 Too Many Requests**, idéalement avec un en-tête ´Retry-After´.' },
      { title: 'Variables d\'environnement', q: 'Où ranger le mot de passe de la base de données de production ?', opts: ['En dur dans le code source', 'Dans un fichier commité sur Git', 'Dans une variable d\'environnement ou un gestionnaire de secrets', 'Dans le README'], ans: 2,
        explain: 'Principe des 12 facteurs : la configuration et les secrets vivent dans l\'environnement, pas dans le dépôt.' },
      { title: 'Tests unitaires', q: 'Qu\'est-ce qui caractérise un bon **test unitaire** ?', opts: ['Il dépend d\'une base de données réelle', 'Il est rapide, isolé et teste une seule unité de comportement', 'Il teste toute l\'application de bout en bout', 'Il n\'a pas d\'assertion'], ans: 1,
        explain: 'Les dépendances externes sont remplacées par des doublures (mocks, stubs). Les tests d\'intégration et de bout en bout complètent la pyramide.' },
      { title: 'Pagination', q: 'Une API doit renvoyer 2 millions de produits. Que faire ?', opts: ['Tout renvoyer en une seule réponse', 'Paginer (page/taille ou curseur) et limiter la taille maximale', 'Compresser en ZIP', 'Renvoyer uniquement les 10 premiers sans le dire'], ans: 1,
        explain: 'La pagination par **curseur** (´?apres=<id>´) est plus stable et plus performante que ´OFFSET´ sur de très grandes tables.' },
      { title: 'GraphQL', q: 'Quel est l\'avantage principal de **GraphQL** par rapport à REST ?', opts: ['Il est plus sécurisé par nature', 'Le client demande exactement les champs dont il a besoin, en une requête', 'Il n\'utilise pas HTTP', 'Il remplace la base de données'], ans: 1,
        explain: 'On évite le sur-chargement (trop de données) et le sous-chargement (plusieurs appels). En contrepartie : cache HTTP plus difficile, complexité côté serveur.' },
    ],
  });
})();
