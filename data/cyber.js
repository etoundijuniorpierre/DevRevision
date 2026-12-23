/* Parcours Cybersécurité & hacking éthique.
 * Labos d'attaque SIMULÉS dans le navigateur (injection SQL sur une vraie base SQLite, XSS, injection de commande, traversée de chemin),
 * exercices de code défensif et de cryptographie en Python (réellement exécutés), outils réseau et de test d'intrusion en terminal simulé.
 * Règle d'or rappelée partout : on n'attaque QUE ce qu'on possède ou ce qu'on a l'autorisation écrite de tester.
 */
(function () {
  const R = String.raw;
  const Q = (title, lvl, q, opts, ans, explain) => ({ title, lvl, q, opts, ans, explain });
  const C = (title, lvl, desc, ans, out, extra) => Object.assign({ kind: 'cmd', title, lvl, desc, ans, out }, extra || {});
  const P = (title, lvl, fn, sig, desc, t, py, extra) => Object.assign({ kind: 'fn', title, lvl, fn, sig, desc, t, py }, extra || {});
  const T = (title, lvl, q, ans, explain, extra) => Object.assign({ kind: 'text', title, lvl, q, ans, explain }, extra || {});
  const LAB = { shell: 'bash — machine de labo (Kali Linux)', prompt: 'kali@labo:~$' };
  const SRV = { shell: 'bash — votre serveur', prompt: 'admin@serveur:~$' };

  // Base de la boutique volontairement vulnérable (rechargée à chaque essai).
  const DB = `CREATE TABLE utilisateurs (id INTEGER PRIMARY KEY, login TEXT, mdp TEXT, role TEXT, email TEXT);
INSERT INTO utilisateurs VALUES (1,'admin','Sup3rS3cret!','admin','admin@boutique.fr'),(2,'awa','soleil2026','client','awa@exemple.fr'),(3,'leo','azerty','client','leo@exemple.fr');
CREATE TABLE produits (id INTEGER PRIMARY KEY, nom TEXT, prix REAL, categorie TEXT, visible INTEGER);
INSERT INTO produits VALUES (1,'Stylo',2.0,'bureau',1),(2,'Cahier',4.5,'bureau',1),(3,'Sac',25.0,'mode',1),(4,'Prototype secret',999.0,'interne',0),(5,'Casquette',12.0,'mode',1);
CREATE TABLE secrets (id INTEGER PRIMARY KEY, valeur TEXT);
INSERT INTO secrets VALUES (1,'FLAG{union_maitrisee}');
CREATE TABLE journal (id INTEGER PRIMARY KEY, action TEXT);
INSERT INTO journal VALUES (1,'connexion admin');`;
  const I = (o) => Object.assign({ kind: 'inject' }, o);
  const SQLI = (o) => I(Object.assign({ lab: 'sql', db: DB, codeLang: 'python' }, o));
  const PARAM = 'La parade : **requêtes paramétrées** (préparées). La valeur saisie n\'est jamais interprétée comme du SQL :\n\n´´´python\ncur.execute("SELECT login, role FROM utilisateurs WHERE login = ? AND mdp = ?", (login, mdp))\n´´´\n\nEn Java : `PreparedStatement` ; en Node : `db.query("… WHERE id = $1", [id])` ; avec un ORM (SQLAlchemy, Hibernate, Prisma), c\'est fait pour vous.';

  // =====================================================================
  RD.module({
    id: 'cyber-bases', track: 'cyber', title: 'Les fondamentaux de la sécurité',
    intro: 'Le vocabulaire et les réflexes de base : ce qu\'on protège, contre qui, et comment. Indispensable avant de toucher aux outils.',
    exercises: [
      Q('La triade CIA', 1, 'Que désignent les trois piliers de la sécurité de l\'information (triade **CIA** / **DIC**) ?', ['Code, Internet, Application', 'Confidentialité, Intégrité, Disponibilité', 'Chiffrement, Identification, Audit', 'Contrôle, Inspection, Alerte'], 1, '**Confidentialité** : seuls les autorisés lisent. **Intégrité** : personne ne modifie à votre insu. **Disponibilité** : le service répond quand on en a besoin. Une attaque par déni de service vise la disponibilité ; une fuite de base, la confidentialité.'),
      Q('Authentification ou autorisation ?', 1, 'Quelle est la différence entre **authentification** et **autorisation** ?', ['Ce sont des synonymes', 'Authentification : prouver **qui** on est ; autorisation : décider **ce qu\'on a le droit** de faire', 'Authentification : les droits ; autorisation : le mot de passe', 'L\'autorisation se fait avant l\'authentification'], 1, 'Se connecter (authentification) ne donne pas tous les droits : un client authentifié ne doit pas pouvoir lire les commandes des autres clients (autorisation). Beaucoup de failles viennent d\'un oubli de vérification d\'autorisation.'),
      Q('Hachage ou chiffrement ?', 1, 'Comment doit-on stocker les mots de passe des utilisateurs ?', ['En clair, c\'est plus simple pour les renvoyer par e-mail', 'Chiffrés avec une clé AES stockée sur le serveur', 'Hachés avec un algorithme **lent et salé** conçu pour cela (Argon2, bcrypt, scrypt)', 'Hachés en MD5'], 2, 'Le hachage est à sens unique : on compare les empreintes sans jamais pouvoir retrouver le mot de passe. MD5 ou SHA-256 seuls sont **trop rapides** : une carte graphique en teste des milliards par seconde. Argon2id ou bcrypt sont volontairement lents, et le **sel** empêche les tables précalculées.'),
      Q('Le sel', 2, 'À quoi sert le **sel** ajouté à un mot de passe avant hachage ?', ['À le rendre plus long à taper', 'À ce que deux utilisateurs ayant le même mot de passe aient des empreintes différentes, et à rendre inutiles les tables précalculées (rainbow tables)', 'À chiffrer la base', 'À rien, c\'est obsolète'], 1, 'Le sel est aléatoire, unique par utilisateur, et stocké à côté de l\'empreinte (il n\'est pas secret).'),
      Q('Chiffrement symétrique ou asymétrique', 2, 'Quelle affirmation est juste ?', ['Le symétrique utilise une paire de clés publique/privée', 'Le symétrique (AES) utilise **une seule clé partagée**, rapide ; l\'asymétrique (RSA, courbes elliptiques) utilise une **paire** de clés et résout l\'échange de clés', 'L\'asymétrique est plus rapide', 'HTTPS n\'utilise que du symétrique'], 1, 'HTTPS combine les deux : l\'asymétrique sert à s\'accorder sur une clé de session, puis tout le trafic est chiffré en symétrique (AES ou ChaCha20).'),
      Q('Signature numérique', 2, 'Avec quelle clé **signe**-t-on un document pour prouver qu\'il vient de nous ?', ['La clé publique du destinataire', 'Notre clé **privée** ; chacun vérifie avec notre clé publique', 'Notre clé publique', 'Une clé AES'], 1, 'Chiffrer pour quelqu\'un : sa clé publique. Signer : sa propre clé privée. C\'est ce qui garantit les mises à jour logicielles et les certificats HTTPS.'),
      Q('Le cadenas HTTPS', 1, 'Le cadenas du navigateur garantit que…', ['le site est honnête', 'la connexion est chiffrée et le serveur possède un certificat valide pour ce nom de domaine', 'le site n\'a pas de virus', 'le site appartient à l\'État'], 1, 'Un site de hameçonnage peut parfaitement avoir HTTPS. Le cadenas protège le **trajet**, pas l\'intention du site. Vérifiez toujours le nom de domaine exact.'),
      Q('Hameçonnage (phishing)', 1, 'Vous recevez : « Votre colis est bloqué, payez 1,99 € ici : livraison-colis-fr.info ». Quel est le bon réflexe ?', ['Payer, c\'est peu', 'Ne pas cliquer ; vérifier directement sur le site officiel du transporteur en tapant l\'adresse soi-même', 'Répondre pour demander des précisions', 'Transférer à ses collègues'], 1, 'Signes classiques : urgence, petite somme, domaine qui imite un vrai, fautes. Le but est de voler votre numéro de carte.'),
      Q('Authentification multifacteur', 1, 'Pourquoi activer l\'authentification à **deux facteurs** (MFA) ?', ['Pour se connecter plus vite', 'Parce qu\'un mot de passe volé ne suffit plus : il faut aussi un second élément (application, clé physique)', 'C\'est obligatoire pour tous les sites', 'Pour ne plus avoir de mot de passe'], 1, 'Les facteurs : ce que je **sais** (mot de passe), ce que je **possède** (téléphone, clé FIDO2), ce que je **suis** (empreinte). Les clés physiques et passkeys résistent même au phishing ; les SMS sont le niveau le plus faible.'),
      Q('Gestionnaire de mots de passe', 1, 'Quelle est la meilleure stratégie pour vos mots de passe ?', ['Un seul mot de passe très fort partout', 'Un gestionnaire de mots de passe : un mot de passe **unique et aléatoire** par site, un seul mot de passe maître fort + MFA', 'Les noter dans un fichier texte sur le bureau', 'Varier légèrement : Soleil1, Soleil2…'], 1, 'Quand un site se fait voler sa base, les attaquants essaient les mêmes identifiants partout (*credential stuffing*). Un mot de passe unique par site limite les dégâts à ce site.'),
      Q('Rançongiciel', 2, 'Quelle mesure limite le plus les dégâts d\'un **rançongiciel** (ransomware) ?', ['Un antivirus gratuit', 'Des **sauvegardes** régulières, testées, dont une copie hors ligne ou immuable', 'Payer la rançon', 'Changer de navigateur'], 1, 'Règle **3-2-1** : 3 copies, sur 2 supports différents, dont 1 hors site (et idéalement hors ligne). Une sauvegarde jamais restaurée n\'est pas une sauvegarde.'),
      Q('Moindre privilège', 1, 'Que dit le principe du **moindre privilège** ?', ['Donner les droits administrateur à tous pour éviter les blocages', 'Chaque utilisateur, programme ou service n\'a que les droits **strictement nécessaires** à sa tâche', 'Les administrateurs n\'ont aucun droit', 'Il faut changer de mot de passe tous les mois'], 1, 'Exemple : l\'application web se connecte à la base avec un compte qui peut lire et écrire ses tables, mais pas supprimer la base ni lire celles des autres applications.'),
      Q('Défense en profondeur', 2, 'Qu\'est-ce que la **défense en profondeur** ?', ['Mettre le serveur au sous-sol', 'Empiler plusieurs couches de protection indépendantes (pare-feu, validation, droits, chiffrement, surveillance) pour qu\'une seule faille ne suffise pas', 'Un seul pare-feu très cher', 'Cacher le code source'], 1, 'Aucune protection n\'est parfaite : on suppose que chaque couche peut céder.'),
      Q('Sécurité par l\'obscurité', 2, 'Cacher la page d\'administration à l\'adresse `/admin-x7q9` suffit-il à la protéger ?', ['Oui, personne ne la trouvera', 'Non : l\'obscurité peut retarder, mais il faut une vraie authentification et une autorisation ; les adresses fuitent (historique, journaux, outils de découverte)', 'Oui si on ne la met pas dans le sitemap', 'Oui avec HTTPS'], 1, 'Des outils comme gobuster testent des milliers de chemins à la minute. La sécurité doit tenir même si l\'attaquant connaît tout du système, sauf les secrets (principe de Kerckhoffs).'),
      Q('Mises à jour', 1, 'Une faille critique (CVE) est publiée pour votre version de bibliothèque. Que faire ?', ['Attendre la prochaine refonte', 'Mettre à jour rapidement, en priorité selon la gravité (score CVSS) et l\'exposition ; activer des outils comme Dependabot ou `npm audit`', 'Supprimer les journaux', 'Rien si le site marche'], 1, 'La majorité des intrusions exploitent des failles **connues** dont le correctif existait déjà.'),
      Q('Ingénierie sociale', 1, 'Un « technicien » appelle et demande votre mot de passe pour « une maintenance urgente ». Que faire ?', ['Le donner, il est du service informatique', 'Refuser : aucun service légitime ne demande votre mot de passe ; raccrocher et rappeler le service via le numéro officiel', 'Le donner à moitié', 'Lui envoyer par e-mail'], 1, 'L\'humain est souvent le maillon visé : urgence, autorité, sympathie sont les leviers classiques.'),
      Q('Zero trust', 3, 'Que signifie l\'approche **zero trust** ?', ['Ne faire confiance à aucun développeur', 'Ne jamais faire confiance par défaut à une requête parce qu\'elle vient du réseau interne : chaque accès est authentifié, autorisé et chiffré', 'Supprimer tous les mots de passe', 'Couper Internet'], 1, 'L\'ancien modèle « château fort » (tout est permis une fois dans le réseau interne) s\'effondre dès qu\'un poste est compromis.'),
      Q('Journaliser', 2, 'Pourquoi conserver des **journaux** de sécurité (connexions, échecs, changements de droits) ?', ['Pour occuper le disque', 'Pour détecter une attaque en cours, comprendre ce qui s\'est passé après un incident, et prouver ce qui a été fait', 'C\'est inutile si on a un pare-feu', 'Pour ralentir les attaquants'], 1, 'Mais on n\'y écrit **jamais** de mots de passe, de jetons ni de numéros de carte.'),
      Q('RGPD', 2, 'Votre application collecte des e-mails et des dates de naissance d\'utilisateurs européens. Que retenir du **RGPD** ?', ['Il ne concerne que les grandes entreprises', 'Ne collecter que le nécessaire, informer, sécuriser, permettre l\'accès et la suppression, et notifier une fuite à la CNIL sous 72 h', 'Il interdit de stocker des e-mails', 'Il ne s\'applique qu\'au papier'], 1, 'Minimisation des données, finalité claire, durée de conservation limitée : ce sont aussi de bonnes pratiques de sécurité (ce qu\'on n\'a pas ne peut pas fuiter).'),
      Q('Le cadre légal du hacking', 1, 'En France, accéder sans autorisation à un système informatique, même « juste pour voir »…', ['est autorisé si on ne casse rien', 'est un **délit** (article 323-1 du Code pénal), puni d\'amende et d\'emprisonnement', 'est légal si le site est mal protégé', 'est autorisé aux étudiants'], 1, 'Le hacking éthique se pratique sur **vos** machines, des labos dédiés (comme ici, ou des plateformes d\'entraînement), des programmes de *bug bounty* dont on respecte le périmètre, ou avec un contrat de test d\'intrusion signé.'),
      Q('Divulgation responsable', 2, 'Vous découvrez par hasard une faille sur le site d\'une entreprise. Que faire ?', ['La publier sur les réseaux sociaux', 'L\'exploiter pour prouver qu\'elle existe', 'La signaler discrètement à l\'entreprise (page sécurité, fichier `security.txt`, programme de bug bounty), sans l\'exploiter davantage, et lui laisser le temps de corriger', 'Revendre l\'information'], 2, 'C\'est la **divulgation coordonnée**. En France, l\'ANSSI peut aussi servir d\'intermédiaire.'),
      Q('OWASP Top 10', 1, 'Qu\'est-ce que l\'**OWASP Top 10** ?', ['Un classement des meilleurs hackers', 'La liste de référence des 10 catégories de risques les plus critiques pour les applications web, mise à jour régulièrement', 'Un antivirus', 'Une norme ISO payante'], 1, 'En tête : contrôle d\'accès défaillant, défauts cryptographiques, injections, conception non sécurisée, mauvaise configuration, composants vulnérables, authentification défaillante, intégrité, journalisation insuffisante, SSRF.'),
      Q('Contrôle d\'accès (IDOR)', 2, 'L\'URL `/factures/1042` affiche votre facture. En tapant `/factures/1043`, vous voyez celle d\'un autre client. Quelle faille ?', ['Injection SQL', '**IDOR** (référence directe non contrôlée) : le serveur ne vérifie pas que la facture appartient à l\'utilisateur connecté', 'XSS', 'Déni de service'], 1, 'C\'est la faille n°1 du Top 10 (contrôle d\'accès). La parade : à chaque requête, vérifier côté serveur `facture.client_id == utilisateur.id`.'),
      Q('Validation côté client', 2, 'Le formulaire vérifie en JavaScript que la quantité est positive. Est-ce suffisant ?', ['Oui', 'Non : l\'attaquant peut envoyer la requête directement (curl, Burp) en contournant le navigateur ; il faut **toujours** valider côté serveur', 'Oui si le code est minifié', 'Oui avec HTTPS'], 1, 'La validation côté client sert le confort de l\'utilisateur ; seule celle du serveur protège.'),
      Q('Déni de service', 2, 'Quel pilier de la triade une attaque **DDoS** vise-t-elle ?', ['Confidentialité', 'Intégrité', 'Disponibilité', 'Aucun'], 2, 'Parades : limitation de débit, CDN et services anti-DDoS, mise à l\'échelle, mise en cache.'),
      Q('Chaîne d\'approvisionnement', 3, 'Un paquet npm populaire dont dépend votre projet est compromis et publie une version malveillante. Comment se protéger ?', ['Ne jamais utiliser de bibliothèques', 'Verrouiller les versions (`package-lock.json`, `npm ci`), relire les mises à jour, limiter les dépendances, analyser avec des outils (npm audit, Dependabot, Snyk), signer les artefacts', 'Utiliser toujours la dernière version automatiquement', 'Désactiver HTTPS'], 1, 'Les attaques de la chaîne d\'approvisionnement logicielle sont en forte hausse : chaque dépendance est du code de quelqu\'un d\'autre qui s\'exécute chez vous.'),
      Q('Secrets dans le code', 1, 'Où ranger une clé d\'API de production ?', ['Dans le code source, en constante', 'Dans un gestionnaire de secrets ou une variable d\'environnement injectée au déploiement, jamais dans Git', 'Dans un commentaire', 'Dans le README pour l\'équipe'], 1, 'Des robots fouillent GitHub en continu : une clé publiée est exploitée en quelques minutes.'),
    ],
  });

  // =====================================================================
  RD.module({
    id: 'cyber-web', track: 'cyber', title: 'Attaques web — laboratoires d\'injection',
    intro: 'Vous êtes face à une application **volontairement vulnérable**, simulée dans votre navigateur (avec une vraie base SQLite). Saisissez des valeurs dans le formulaire pour atteindre l\'objectif : vous verrez exactement ce que l\'application exécute. Chaque labo se termine par la **parade**.\n\n> ⚖️ Ces techniques ne se pratiquent que sur des systèmes qui vous appartiennent ou que vous êtes autorisé à tester.',
    exercises: [
      SQLI({ title: 'Injection SQL : se connecter sans mot de passe', lvl: 1,
        desc: 'Le formulaire de connexion construit la requête en **collant** les valeurs saisies. Connectez-vous en tant que **admin** sans connaître son mot de passe.\n\nIndice : en SQL, `--` commence un commentaire : tout ce qui suit est ignoré.',
        code: R`login = request.form["login"]
mdp = request.form["mdp"]
sql = f"SELECT login, role FROM utilisateurs WHERE login = '{login}' AND mdp = '{mdp}'"
utilisateur = db.execute(sql).fetchone()`,
        tpl: "SELECT login, role FROM utilisateurs WHERE login = '{login}' AND mdp = '{mdp}'", fields: ['login', 'mdp'],
        win: { contains: 'admin' }, sol: { login: "admin' --", mdp: 'x' },
        hint: ['Il faut fermer l\'apostrophe ouverte par le code, puis neutraliser la suite.', 'Essayez le login `admin\' --`'],
        explain: 'Avec `admin\' --`, la requête devient `… WHERE login = \'admin\' --\' AND mdp = …` : la vérification du mot de passe est mise en commentaire.\n\n' + PARAM }),
      SQLI({ title: 'Injection SQL : la condition toujours vraie', lvl: 1,
        desc: 'Même formulaire, mais cette fois faites afficher **tous** les comptes (au moins 3 lignes).\n\nIndice : `OR 1=1` est toujours vrai.',
        code: R`sql = "SELECT login FROM utilisateurs WHERE login = '" + login + "' AND mdp = '" + mdp + "'"`,
        tpl: "SELECT login FROM utilisateurs WHERE login = '{login}' AND mdp = '{mdp}'", fields: ['login', 'mdp'],
        win: { rowsMin: 3 }, sol: { login: "' OR 1=1 --", mdp: 'x' },
        explain: '`\' OR 1=1 --` transforme la condition en « login vide OU vrai » : toutes les lignes sont renvoyées. Beaucoup d\'applications prennent alors la **première** ligne… souvent l\'administrateur.\n\n' + PARAM }),
      SQLI({ title: 'Injection numérique : afficher un produit caché', lvl: 2,
        desc: 'La page produit lit l\'identifiant dans l\'URL (`/produit?id=2`) et ne montre que les produits visibles. Faites apparaître le produit **interne** `Prototype secret`.',
        code: R`id = request.args["id"]
sql = "SELECT nom, prix FROM produits WHERE visible = 1 AND id = " + id`,
        tpl: 'SELECT nom, prix FROM produits WHERE visible = 1 AND id = {id}', fields: ['id'],
        win: { contains: 'Prototype secret' }, sol: { id: '4 OR 1=1' },
        hint: 'Pas d\'apostrophe à fermer ici : la valeur est un nombre collé directement. Que donne `AND id = 4 OR 1=1` ?',
        explain: '`AND` est prioritaire sur `OR` : `(visible = 1 AND id = 4) OR 1=1` est vrai pour toutes les lignes. Même pour un nombre, on utilise une requête paramétrée (ou on convertit avec `int(id)` qui lève une erreur sur `4 OR 1=1`).' }),
      SQLI({ title: 'Injection dans une recherche', lvl: 2,
        desc: 'Le moteur de recherche fait `LIKE \'%…%\'` sur les produits visibles. Faites apparaître le `Prototype secret` (produit avec `visible = 0`).',
        code: R`q = request.args["q"]
sql = f"SELECT nom, prix FROM produits WHERE visible = 1 AND nom LIKE '%{q}%'"`,
        tpl: "SELECT nom, prix FROM produits WHERE visible = 1 AND nom LIKE '%{q}%'", fields: ['q'],
        win: { contains: 'Prototype secret' }, sol: { q: "%' OR visible = 0 --" },
        explain: 'On ferme la chaîne `LIKE`, on ajoute `OR visible = 0` et on commente la fin.\n\n' + PARAM }),
      SQLI({ title: 'UNION : voler les mots de passe', lvl: 3,
        desc: 'La page catégorie affiche **deux colonnes** (nom, prix). Avec `UNION SELECT`, ajoutez au résultat les colonnes `login` et `mdp` de la table `utilisateurs`. Objectif : faire apparaître le mot de passe de l\'administrateur.',
        code: R`cat = request.args["categorie"]
sql = f"SELECT nom, prix FROM produits WHERE categorie = '{cat}' AND visible = 1"`,
        tpl: "SELECT nom, prix FROM produits WHERE categorie = '{cat}' AND visible = 1", fields: ['cat'],
        win: { contains: 'Sup3rS3cret!' }, sol: { cat: "x' UNION SELECT login, mdp FROM utilisateurs --" },
        hint: ['`UNION` exige le même nombre de colonnes des deux côtés : ici 2.', 'Forme : `x\' UNION SELECT colonne1, colonne2 FROM table --`'],
        explain: 'Double leçon : une injection permet de lire **toute** la base, pas seulement la table visée… et les mots de passe stockés en clair sont immédiatement exploitables. Avec un hachage Argon2/bcrypt, l\'attaquant n\'aurait obtenu que des empreintes très coûteuses à casser.' }),
      SQLI({ title: 'UNION : cartographier la base', lvl: 3,
        desc: 'Avant d\'extraire, un attaquant découvre les tables. Sous SQLite, la table système `sqlite_master` contient le nom (`name`) et le type (`type`) de chaque objet. Faites apparaître le nom de la table **`secrets`**.',
        code: R`sql = f"SELECT nom, prix FROM produits WHERE categorie = '{cat}' AND visible = 1"`,
        tpl: "SELECT nom, prix FROM produits WHERE categorie = '{cat}' AND visible = 1", fields: ['cat'],
        win: { contains: 'secrets' }, sol: { cat: "x' UNION SELECT name, type FROM sqlite_master --" },
        explain: 'Chaque SGBD a son catalogue : `information_schema.tables` (MySQL, PostgreSQL), `sqlite_master` (SQLite). C\'est pourquoi les messages d\'erreur détaillés et les comptes de base de données trop puissants aident l\'attaquant.' }),
      SQLI({ title: 'UNION : récupérer le drapeau', lvl: 3,
        desc: 'Vous connaissez la table `secrets` (colonnes `id`, `valeur`). Affichez la valeur du drapeau `FLAG{…}`.',
        code: R`sql = f"SELECT nom, prix FROM produits WHERE categorie = '{cat}' AND visible = 1"`,
        tpl: "SELECT nom, prix FROM produits WHERE categorie = '{cat}' AND visible = 1", fields: ['cat'],
        win: { contains: 'FLAG{union_maitrisee}' }, sol: { cat: "x' UNION SELECT valeur, id FROM secrets --" },
        explain: 'Bravo, c\'est exactement le déroulé d\'une vraie exploitation : point d\'injection → nombre de colonnes → catalogue → extraction. La parade unique et suffisante : les requêtes paramétrées, plus un compte de base aux droits minimaux.' }),
      SQLI({ title: 'Injection dans un UPDATE : devenir administrateur', lvl: 3,
        desc: 'La page « Mon profil » permet à **awa** de changer son e-mail. Profitez-en pour passer son rôle à `admin`.\n\nObjectif : la base doit compter **2** administrateurs.',
        code: R`sql = f"UPDATE utilisateurs SET email = '{email}' WHERE login = '{session_login}'"`,
        tpl: "UPDATE utilisateurs SET email = '{email}' WHERE login = 'awa'", fields: ['email'],
        win: { check: "SELECT COUNT(*) FROM utilisateurs WHERE role = 'admin'", expect: 2 }, sol: { email: "x', role = 'admin" },
        hint: 'Un `UPDATE` peut modifier plusieurs colonnes : `SET email = \'…\', role = \'…\'`.',
        explain: 'Escalade de privilèges par injection. En plus des requêtes paramétrées : ne jamais laisser l\'utilisateur modifier un champ sensible, et revérifier les droits côté serveur.' }),
      SQLI({ title: 'Requêtes empilées : effacer les traces', lvl: 3,
        desc: 'Certains pilotes exécutent **plusieurs** instructions séparées par `;`. Utilisez la recherche pour supprimer la table `journal` (qui garde la trace des connexions).',
        code: R`db.executescript(f"SELECT nom FROM produits WHERE nom LIKE '%{q}%'")`,
        tpl: "SELECT nom FROM produits WHERE nom LIKE '%{q}%'", fields: ['q'],
        win: { check: "SELECT COUNT(*) FROM sqlite_master WHERE name = 'journal'", expect: 0 }, sol: { q: "'; DROP TABLE journal; --" },
        explain: '`executescript` (Python) ou `multipleStatements: true` (MySQL Node) autorisent les requêtes empilées : une injection devient alors destructrice. Les journaux doivent en plus être envoyés vers un système séparé que l\'application ne peut pas effacer.' }),
      I({ lab: 'xss', title: 'XSS stockée : un commentaire piégé', lvl: 1,
        desc: 'Les commentaires sont insérés **tels quels** dans la page. Publiez un commentaire qui exécute du JavaScript chez chaque visiteur (une balise `<script>` suffit).',
        code: R`html += '<div class="commentaire">' + commentaire.texte + '</div>'`, codeLang: 'javascript',
        tpl: '<div class="commentaire">{texte}</div>', fields: ['texte'], win: {}, sol: { texte: '<script>alert(1)</script>' },
        explain: 'Le script s\'exécute chez **tous** les visiteurs : il peut voler leurs jetons, agir en leur nom, afficher un faux formulaire.\n\nParade : **échapper** à l\'affichage (`<` → `&lt;`…). Les moteurs de gabarits (Jinja2, Thymeleaf, React, Angular) le font par défaut ; ne le désactivez pas (`|safe`, `innerHTML`, `dangerouslySetInnerHTML`, `bypassSecurityTrust…`). En plus : en-tête **Content-Security-Policy** et cookies `HttpOnly`.' }),
      I({ lab: 'xss', title: 'XSS réfléchie : sans balise script', lvl: 2,
        desc: 'La page de recherche réaffiche votre saisie en gras. Le filtre de l\'application supprime le mot `script`… Exécutez quand même du code grâce à un **attribut d\'événement** (`onerror`, `onload`…) sur une autre balise.',
        code: R`q = request.args["q"].replace("script", "")
return f"<p>Résultats pour : <b>{q}</b></p>"`,
        tpl: '<p>Résultats pour : <b>{q}</b></p>', fields: ['q'], win: {}, sol: { q: '<img src=x onerror=alert(1)>' },
        hint: 'Une image dont la source n\'existe pas déclenche `onerror`.',
        explain: 'Les listes noires (« retirer script ») ne marchent jamais : il existe des centaines de variantes. Seul l\'échappement adapté au contexte protège.' }),
      I({ lab: 'xss', title: 'XSS dans un attribut', lvl: 2,
        desc: 'Votre saisie est replacée dans l\'attribut `value` d\'un champ. Sortez de l\'attribut (fermez le guillemet) et ajoutez un attribut d\'événement.',
        code: R`<input type="text" name="q" value="{{ q | safe }}">`, codeLang: 'html',
        tpl: '<input type="text" name="q" value="{q}">', fields: ['q'], win: {}, sol: { q: '" autofocus onfocus="alert(1)' },
        explain: 'Le contexte compte : dans un attribut, il faut aussi échapper les guillemets (`"` → `&quot;`). Ici le filtre `| safe` a désactivé l\'échappement automatique de Jinja2 : c\'est lui le coupable.' }),
      I({ lab: 'xss', title: 'XSS par lien javascript:', lvl: 2,
        desc: 'Le profil affiche « Mon site » avec l\'adresse fournie par l\'utilisateur. Faites exécuter du code au clic.',
        code: R`<a href="{{ utilisateur.site }}">Mon site</a>`, codeLang: 'html',
        tpl: '<a href="{site}">Mon site</a>', fields: ['site'], win: {}, sol: { site: 'javascript:alert(1)' },
        explain: 'L\'échappement HTML ne suffit pas ici : `javascript:alert(1)` ne contient aucun caractère spécial ! Il faut **valider** l\'URL : n\'accepter que `http:` et `https:`.' }),
      I({ lab: 'xss', title: 'XSS : sortir d\'une zone de texte', lvl: 3,
        desc: 'Le brouillon est réaffiché dans une balise `<textarea>`, où les balises ne sont pas interprétées… sauf si on la ferme. Exécutez du code.',
        code: R`html = "<textarea>" + brouillon + "</textarea>"`, codeLang: 'javascript',
        tpl: '<textarea>{brouillon}</textarea>', fields: ['brouillon'], win: {}, sol: { brouillon: '</textarea><script>alert(1)</script>' },
        explain: 'Toujours le même remède : échapper `<` et `>`. Une seule fonction d\'échappement bien utilisée partout vaut mieux que des filtres au cas par cas.' }),
      I({ lab: 'xss', title: 'XSS : image d\'avatar', lvl: 2,
        desc: 'Le nom du fichier d\'avatar est inséré dans l\'attribut `src`. Ajoutez un gestionnaire `onerror`.',
        code: R`html = '<img src="/avatars/' + fichier + '">'`, codeLang: 'javascript',
        tpl: '<img src="/avatars/{fichier}">', fields: ['fichier'], win: {}, sol: { fichier: 'x" onerror="alert(1)' },
        explain: 'Même faille que l\'attribut `value` : le guillemet n\'est pas échappé. En JavaScript côté navigateur, préférez `img.src = …` et `element.textContent = …` à la concaténation de HTML.' }),
      I({ lab: 'cmd', title: 'Injection de commande : l\'outil ping', lvl: 2,
        desc: 'Une page d\'administration « teste la connexion » en appelant la commande système `ping`. Faites aussi exécuter `cat /etc/passwd` (lecture des comptes du serveur).',
        code: R`hote = request.form["hote"]
os.system("ping -c 1 " + hote)`,
        tpl: 'ping -c 1 {hote}', fields: ['hote'], win: { cmd: 'cat\\s+/etc/passwd' }, sol: { hote: '8.8.8.8; cat /etc/passwd' },
        hint: 'Dans un shell, `;` enchaîne une deuxième commande.',
        explain: 'Le shell interprète `;`, `&&`, `|`, `$( )`, les backticks… Parade : **ne pas passer par un shell** — `subprocess.run(["ping", "-c", "1", hote])` avec une liste d\'arguments — et valider l\'entrée (ici : une adresse IP ou un nom d\'hôte valide).' }),
      I({ lab: 'cmd', title: 'Injection de commande : qui suis-je ?', lvl: 2,
        desc: 'L\'outil DNS de l\'intranet appelle `nslookup`. Enchaînez la commande `whoami` **seulement si** la première réussit (opérateur `&&`).',
        code: R`exec("nslookup " + req.body.domaine)`, codeLang: 'javascript',
        tpl: 'nslookup {domaine}', fields: ['domaine'], win: { cmd: 'whoami' }, sol: { domaine: 'exemple.fr && whoami' },
        explain: 'En Node.js, `child_process.exec` lance un shell : préférez `execFile("nslookup", [domaine])`.' }),
      I({ lab: 'cmd', title: 'Injection par substitution', lvl: 3,
        desc: 'Le service de miniatures exécute `convert <fichier> miniature.png`. Le filtre interdit `;`, `&` et `|`. Faites exécuter la commande `id` grâce à la **substitution de commande** `$( … )`.',
        code: R`if re.search(r"[;&|]", fichier): abort(400)
os.system(f"convert {fichier} miniature.png")`,
        tpl: 'convert {fichier} miniature.png', fields: ['fichier'], win: { cmd: '^\\$\\(\\s*id' }, sol: { fichier: '$(id).jpg' },
        explain: 'Encore une liste noire contournée. Les listes **blanches** (n\'accepter que `[a-z0-9_-]+\\.(jpg|png)`) et l\'appel sans shell sont les seules parades fiables.' }),
      I({ lab: 'path', title: 'Traversée de chemin : lire /etc/passwd', lvl: 2,
        desc: 'La page de téléchargement lit le fichier `/var/www/fichiers/<nom>`. Remontez l\'arborescence pour lire **`/etc/passwd`**.',
        code: R`nom = request.args["nom"]
return send_file("/var/www/fichiers/" + nom)`,
        tpl: '/var/www/fichiers/{nom}', fields: ['nom'], win: { path: '/etc/passwd' }, sol: { nom: '../../../etc/passwd' },
        hint: '`..` remonte d\'un dossier. Combien de niveaux faut-il remonter depuis `/var/www/fichiers` ?',
        explain: 'Parade : ne jamais construire un chemin avec une saisie brute. Utilisez `send_from_directory` (Flask), ou résolvez le chemin (`os.path.realpath`) et vérifiez qu\'il commence bien par le dossier autorisé. Mieux : référencez les fichiers par un identifiant en base.' }),
      I({ lab: 'path', title: 'Traversée de chemin : la clé SSH', lvl: 2,
        desc: 'Les images sont servies depuis `/home/app/images/<img>`. Récupérez la clé privée SSH **`/home/app/.ssh/id_rsa`**.',
        code: R`app.get("/img", (req, res) => res.sendFile("/home/app/images/" + req.query.img))`, codeLang: 'javascript',
        tpl: '/home/app/images/{img}', fields: ['img'], win: { path: '/home/app/.ssh/id_rsa' }, sol: { img: '../.ssh/id_rsa' },
        explain: 'Avec Express : `res.sendFile(req.query.img, { root: "/home/app/images" })` refuse les chemins qui sortent du dossier racine.' }),
      I({ lab: 'path', title: 'Traversée en deux champs', lvl: 3,
        desc: 'L\'application construit `/srv/app/uploads/<dossier>/<fichier>`. Lisez le fichier de configuration secret **`/srv/app/.env`**.',
        code: R`chemin = f"/srv/app/uploads/{dossier}/{fichier}"`,
        tpl: '/srv/app/uploads/{dossier}/{fichier}', fields: ['dossier', 'fichier'], win: { path: '/srv/app/.env' }, sol: { dossier: '..', fichier: '.env' },
        explain: 'Chaque morceau de chemin venant de l\'utilisateur est un point d\'entrée. Le fichier `.env` contient typiquement les mots de passe de la base et les clés d\'API : il ne doit jamais se trouver sous un dossier servi par le web.' }),
      Q('CSRF', 2, 'Vous êtes connecté à votre banque. Un site piégé contient un formulaire invisible qui envoie `POST /virement` à votre banque. Comment s\'appelle cette attaque et quelle est la parade ?', ['XSS ; échapper le HTML', '**CSRF** (falsification de requête inter-sites) ; jeton anti-CSRF dans les formulaires et cookies `SameSite=Lax` ou `Strict`', 'Injection SQL ; requêtes préparées', 'DDoS ; pare-feu'], 1, 'Le navigateur joint automatiquement vos cookies à la requête. Le jeton CSRF (imprévisible, lié à la session) prouve que le formulaire vient bien du site lui-même.'),
      Q('Cookies de session', 2, 'Quels attributs mettre sur un cookie de session ?', ['Aucun', '`HttpOnly` (illisible par JavaScript), `Secure` (HTTPS uniquement), `SameSite=Lax` (limite le CSRF)', '`Public` et `Cache`', '`Expires=never`'], 1, '`HttpOnly` empêche une XSS de voler directement le cookie ; `Secure` évite son envoi en clair.'),
      Q('Content-Security-Policy', 3, 'Que fait l\'en-tête `Content-Security-Policy: script-src \'self\'` ?', ['Il chiffre la page', 'Il n\'autorise que les scripts provenant du même site : les scripts injectés en ligne et ceux d\'autres domaines sont bloqués', 'Il bloque les images', 'Il active HTTPS'], 1, 'La CSP est un filet de sécurité contre les XSS : même si une injection passe, le navigateur refuse d\'exécuter le script.'),
      Q('CORS', 3, 'Une API renvoie `Access-Control-Allow-Origin: *` **et** accepte les cookies. Quel est le risque ?', ['Aucun', 'CORS est un mécanisme qui **assouplit** la politique de même origine : une configuration trop permissive permet à n\'importe quel site de lire les réponses de l\'API au nom de l\'utilisateur', 'L\'API devient plus lente', 'Cela bloque toutes les requêtes'], 1, 'Listez explicitement les origines autorisées. (Les navigateurs refusent d\'ailleurs `*` combiné aux identifiants, d\'où des configurations bricolées qui reflètent l\'origine reçue : encore pire.)'),
      Q('SSRF', 3, 'Une fonction « importer une image depuis une URL » permet de faire appeler par le serveur `http://169.254.169.254/latest/meta-data/`. Quelle faille ?', ['XSS', '**SSRF** : le serveur effectue des requêtes vers des adresses internes choisies par l\'attaquant (ici, les métadonnées cloud qui contiennent des clés)', 'CSRF', 'Clickjacking'], 1, 'Parade : liste blanche de domaines, refus des adresses privées et locales après résolution DNS, et IMDSv2 sur AWS.'),
      Q('Téléversement de fichiers', 2, 'Un site accepte l\'envoi de photos de profil. Quel contrôle est le plus important ?', ['Vérifier que le nom finit par .jpg', 'Vérifier le **contenu** réel (type, taille), renommer le fichier, le stocker hors du dossier exécutable (ou sur un stockage objet) et ne jamais l\'exécuter', 'Faire confiance à l\'en-tête Content-Type envoyé par le navigateur', 'Limiter à 10 envois par jour'], 1, 'Un fichier `photo.jpg.php` déposé dans un dossier servi par PHP peut devenir une porte dérobée (*web shell*).'),
      Q('JWT', 3, 'Quelle erreur rend un jeton **JWT** dangereux ?', ['Le signer', 'Accepter l\'algorithme `none`, utiliser un secret faible, ne pas vérifier l\'expiration, ou y mettre des données sensibles (le contenu est seulement encodé en Base64, lisible par tous)', 'Lui donner une durée de vie courte', 'Le transmettre en HTTPS'], 1, 'Un JWT est **signé**, pas chiffré : n\'importe qui peut lire son contenu sur jwt.io.'),
      Q('Clickjacking', 3, 'Comment empêcher qu\'un site malveillant affiche le vôtre dans une `<iframe>` invisible pour faire cliquer l\'utilisateur à son insu ?', ['Avec un CAPTCHA', 'Avec l\'en-tête `X-Frame-Options: DENY` ou `Content-Security-Policy: frame-ancestors \'none\'`', 'En désactivant JavaScript', 'C\'est impossible'], 1, ''),
      Q('Messages d\'erreur', 2, 'En production, une erreur affiche la trace complète Python avec la requête SQL. Quel est le problème ?', ['Aucun, c\'est pratique', 'Fuite d\'informations : structure de la base, chemins, versions… qui guident l\'attaquant ; afficher un message générique et journaliser le détail côté serveur', 'Cela ralentit le site', 'C\'est illégal'], 1, 'Désactivez le mode debug en production (`DEBUG=False`, `app.run(debug=False)`).'),
      Q('Énumération de comptes', 2, 'Le formulaire répond « Cet e-mail n\'existe pas » ou « Mot de passe incorrect ». Quel est le risque ?', ['Aucun', 'Un attaquant peut savoir quels e-mails ont un compte, puis cibler ces comptes ; répondre toujours « Identifiants incorrects »', 'Le site est plus lent', 'Les mots de passe fuient'], 1, 'Même chose pour « mot de passe oublié » : toujours répondre « Si un compte existe, un e-mail a été envoyé ».'),
      Q('Force brute', 2, 'Comment protéger un formulaire de connexion contre la force brute ?', ['Interdire les mots de passe', 'Limitation de débit par IP et par compte, délai croissant, MFA, alertes, et détection des mots de passe déjà fuités', 'Un captcha au bout de 1 000 essais', 'Rien, les mots de passe sont hachés'], 1, ''),
    ],
  });

  // =====================================================================
  RD.module({
    id: 'cyber-crypto', track: 'cyber', title: 'Cryptographie : coder pour comprendre', lang: 'python',
    intro: 'On code soi-même les chiffrements historiques et les briques modernes (hachage, encodage, XOR) pour comprendre **pourquoi** certains sont cassés. En production, on n\'invente **jamais** sa propre cryptographie : on utilise des bibliothèques éprouvées (`cryptography`, `libsodium`, `hashlib`, `secrets`).',
    exercises: [
      P('Chiffre de César', 1, 'cesar', 'texte:str, decalage:int -> str',
        'Décalez chaque lettre de `decalage` positions dans l\'alphabet (en bouclant : `z` + 1 = `a`). Gardez la casse ; les autres caractères ne changent pas. Le décalage peut être négatif (pour déchiffrer).\n\nAstuce : `chr((ord(c) - ord(\'a\') + decalage) % 26 + ord(\'a\'))`.',
        [[['abc', 1], 'bcd'], [['xyz', 3], 'abc'], [['Bonjour, Awa !', 13], 'Obawbhe, Njn !'], [['abc', -1], 'zab'], [['', 5], '']],
        R`res = []
for c in texte:
    if 'a' <= c <= 'z':
        res.append(chr((ord(c) - 97 + decalage) % 26 + 97))
    elif 'A' <= c <= 'Z':
        res.append(chr((ord(c) - 65 + decalage) % 26 + 65))
    else:
        res.append(c)
return ''.join(res)`),
      P('Casser César par force brute', 2, 'casserCesar', 'chiffre:str, motConnu:str -> int',
        'Il n\'y a que 26 clés possibles : essayez-les toutes ! Renvoyez le plus petit décalage `d` (0 à 25) tel que le texte déchiffré (en minuscules) contienne `motConnu` (en minuscules), ou -1.',
        [[['khoor zruog', 'world'], 3], [['Obawbhe Njn', 'bonjour'], 13], [['abc', 'abc'], 0], [['vhfuhw', 'secret'], 3], [['abc', 'zzz'], -1]],
        R`for d in range(26):
    clair = ''.join(chr((ord(c) - 97 - d) % 26 + 97) if 'a' <= c <= 'z' else c for c in chiffre.lower())
    if mot_connu.lower() in clair:
        return d
return -1`,
        { explain: 'Un espace de clés minuscule se casse instantanément. AES-256 a 2²⁵⁶ clés : même toutes les machines du monde n\'en viendraient pas à bout.' }),
      P('Analyse de fréquences', 2, 'lettreFrequente', 'texte:str -> str',
        'Renvoyez la lettre (a-z, en minuscule) la plus fréquente du texte, sans tenir compte de la casse ni des autres caractères. En cas d\'égalité, la première dans l\'ordre alphabétique. Texte sans lettre : `""`.\n\nEn français, la lettre la plus fréquente est le **e** : c\'est ainsi qu\'on casse les chiffrements par substitution.',
        [[['Le chiffrement cesar est fragile'], 'e'], [['zzz aaa'], 'a'], [['123 !'], ''], [['Bonjour bonbon'], 'o']],
        R`compte = {}
for c in texte.lower():
    if 'a' <= c <= 'z':
        compte[c] = compte.get(c, 0) + 1
if not compte:
    return ''
return min(compte, key=lambda c: (-compte[c], c))`),
      P('Chiffre de Vigenère', 2, 'vigenere', 'texte:str, cle:str -> str',
        'Le texte et la clé sont en minuscules. Chaque **lettre** du texte est décalée de la valeur de la lettre de clé correspondante (`a` = 0, `b` = 1…). La clé se répète ; elle n\'avance que sur les lettres (les espaces et la ponctuation sont recopiés).',
        [[['attaque', 'cle'], 'cexcbyg'], [['rendez vous', 'abc'], 'rfpdfb vpws'], [['', 'k'], ''], [['abc', 'a'], 'abc']],
        R`res, i = [], 0
for c in texte:
    if 'a' <= c <= 'z':
        k = ord(cle[i % len(cle)]) - 97
        res.append(chr((ord(c) - 97 + k) % 26 + 97))
        i += 1
    else:
        res.append(c)
return ''.join(res)`),
      P('Chiffrement XOR', 2, 'xorChiffre', 'octets:int[], cle:int[] -> int[]',
        'Appliquez un OU exclusif (`^`) entre chaque octet et l\'octet de clé correspondant (la clé se répète). Propriété magique : appliquer deux fois la même clé redonne le message.',
        [[[[72, 105], [1]], [73, 104]], [[[1, 2, 3, 4], [255, 0]], [254, 2, 252, 4]], [[[0, 0, 0], [7, 8]], [7, 8, 7]], [[[], [5]], []]],
        R`return [o ^ cle[i % len(cle)] for i, o in enumerate(octets)]`,
        { explain: 'Avec une clé aléatoire aussi longue que le message et jamais réutilisée, XOR est incassable (masque jetable). Réutiliser la clé le rend trivial à casser.' }),
      P('Encoder en Base64', 3, 'encoderBase64', 's:str -> str',
        'Réimplémentez Base64 : prenez les octets 3 par 3 (24 bits), découpez en 4 groupes de 6 bits, et traduisez chaque groupe avec l\'alphabet `A-Z a-z 0-9 + /`. Complétez par `=` si le dernier bloc a 1 ou 2 octets.\n\n**Base64 n\'est pas du chiffrement** : c\'est un simple encodage, réversible par tous.',
        [[['Man'], 'TWFu'], [['Ma'], 'TWE='], [['M'], 'TQ=='], [['bonjour'], 'Ym9uam91cg=='], [[''], '']],
        R`ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
octets = s.encode()
res = ''
for i in range(0, len(octets), 3):
    bloc = octets[i:i + 3]
    n = int.from_bytes(bloc + bytes(3 - len(bloc)), 'big')
    for j in range(4):
        res += ALPHA[(n >> (18 - 6 * j)) & 63] if j <= len(bloc) else '='
return res`),
      P('Décoder du Base64', 3, 'decoderBase64', 's:str -> str',
        'L\'opération inverse : chaque caractère vaut 6 bits ; regroupez les bits par 8 pour retrouver les octets (ignorez les `=`), puis décodez en texte.',
        [[['TWFu'], 'Man'], [['TQ=='], 'M'], [['Ym9uam91cg=='], 'bonjour'], [['UmV2aXNpb25EZXYh'], 'RevisionDev!']],
        R`ALPHA = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/'
bits = ''.join(format(ALPHA.index(c), '06b') for c in s if c != '=')
octets = bytes(int(bits[i:i + 8], 2) for i in range(0, len(bits) - len(bits) % 8, 8))
return octets.decode()`),
      P('Une fonction de hachage simple (djb2)', 2, 'djb2', 's:str -> long',
        'Implémentez le hachage **djb2** : partir de `h = 5381`, puis pour chaque caractère `h = (h * 33 + ord(c)) % 2**32`.\n\nUn changement minime de l\'entrée change complètement le résultat. djb2 sert aux tables de hachage, **pas** à la sécurité (trop simple, collisions faciles).',
        [[[''], 5381], [['a'], 177670], [['abc'], 193485963], [['bonjour'], 2256145508]],
        R`h = 5381
for c in s:
    h = (h * 33 + ord(c)) % 2 ** 32
return h`),
      P('Empreinte SHA-256', 1, 'empreinte', 's:str -> str',
        'Renvoyez l\'empreinte **SHA-256** du texte (encodé en UTF-8), en hexadécimal, avec le module standard `hashlib`.',
        [[['abc'], 'ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad'], [[''], 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855'], [['bonjour'], '2cb4b1431b84ec15d35ed83bb927e27e8967d75f4bcd9cc4b25c8d879ae23e18'], [['Bonjour'], '9172e8eec99f144f72eca9a568759580edadb2cfd154857f07e657569493bc44']],
        R`import hashlib
return hashlib.sha256(s.encode()).hexdigest()`,
        { explain: 'Remarquez : `bonjour` et `Bonjour` donnent des empreintes sans aucun rapport (effet avalanche). SHA-256 sert à vérifier l\'intégrité d\'un fichier téléchargé, à signer, à construire des chaînes de blocs…' }),
      P('Saler un mot de passe', 2, 'hacherAvecSel', 'mdp:str, sel:str -> str',
        'Renvoyez le SHA-256 hexadécimal de `sel + mdp`. Constatez que le même mot de passe donne des empreintes différentes selon le sel.\n\n(En vrai, on utilise `argon2-cffi` ou `bcrypt`, beaucoup plus lents ; le principe du sel est le même.)',
        [[['soleil', 'x7Kq'], '0a2036056ef99c37ad29e2d993dfb9491ed8ee5e730173c57878a164da27e0ae'], [['soleil', 'P9z!'], 'c24581fdf5962f4cdb7e6b224ecc1ff39891d48663509e370bb161202770222d']],
        R`import hashlib
return hashlib.sha256((sel + mdp).encode()).hexdigest()`),
      P('Comparaison en temps constant', 3, 'egaliteConstante', 'a:str, b:str -> bool',
        'Comparez deux chaînes **sans s\'arrêter au premier caractère différent** : sinon, en mesurant le temps de réponse, un attaquant devine un jeton caractère par caractère (*attaque temporelle*).\n\nSi les longueurs diffèrent, renvoyez `False`. Sinon, cumulez `r |= ord(x) ^ ord(y)` sur toutes les paires et renvoyez `r == 0`.',
        [[['jeton123', 'jeton123'], true], [['jeton123', 'jeton124'], false], [['abc', 'abcd'], false], [['', ''], true]],
        R`if len(a) != len(b):
    return False
r = 0
for x, y in zip(a, b):
    r |= ord(x) ^ ord(y)
return r == 0`,
        { explain: 'En pratique : `hmac.compare_digest(a, b)` en Python, `crypto.timingSafeEqual` en Node, `MessageDigest.isEqual` en Java.' }),
      P('Entropie d\'un mot de passe', 2, 'entropie', 'mdp:str -> float',
        'Estimez la force en bits : `longueur × log2(taille de l\'alphabet)`, l\'alphabet étant la somme des familles présentes (minuscules 26, majuscules 26, chiffres 10, autres 32). Arrondissez à 2 décimales ; mot de passe vide : 0.\n\nComparez `Tr0ub4dor&3` et `correcthorsebatterystaple` !',
        [[['abc'], 14.1], [['Abc123'], 35.73], [['motdepasse'], 47.0], [['Tr0ub4dor&3'], 72.1], [['correcthorsebatterystaple'], 117.51], [[''], 0]],
        R`import math
taille = 0
if any(c.islower() for c in mdp): taille += 26
if any(c.isupper() for c in mdp): taille += 26
if any(c.isdigit() for c in mdp): taille += 10
if any(not c.isalnum() for c in mdp): taille += 32
return round(len(mdp) * math.log2(taille), 2) if taille else 0`,
        { explain: 'La longueur l\'emporte sur la complexité : une phrase de passe de 4 ou 5 mots est plus forte et plus facile à retenir. (Cette formule surestime la force des mots de passe humains, qui ne sont pas aléatoires.)' }),
      Q('Chiffrement de bout en bout', 2, 'Dans une messagerie **chiffrée de bout en bout** (Signal, WhatsApp), qui peut lire les messages ?', ['Le serveur de l\'éditeur', 'Seuls l\'expéditeur et le destinataire : les clés ne quittent jamais leurs appareils', 'L\'opérateur téléphonique', 'Tout le monde avec HTTPS'], 1, 'Avec un simple HTTPS, le serveur, lui, voit les messages en clair.'),
      Q('Aléatoire cryptographique', 2, 'Pour générer un jeton de réinitialisation de mot de passe en Python, que faut-il utiliser ?', ['`random.randint`', '`secrets.token_urlsafe(32)`', 'L\'heure actuelle', 'L\'identifiant de l\'utilisateur'], 1, '`random` est prévisible (conçu pour les simulations). `secrets` (Python), `crypto.randomBytes` (Node), `SecureRandom` (Java) utilisent la source aléatoire sûre du système.'),
      Q('Mode ECB', 3, 'Pourquoi le mode **ECB** de AES est-il à proscrire ?', ['Il est trop lent', 'Deux blocs de clair identiques donnent deux blocs chiffrés identiques : les motifs du message restent visibles', 'Il n\'existe plus', 'Il ne chiffre que les nombres'], 1, 'Utilisez un mode authentifié : **AES-GCM** ou **ChaCha20-Poly1305**, qui garantissent aussi l\'intégrité.'),
      Q('Ordinateur quantique', 3, 'Quelle cryptographie un ordinateur quantique suffisamment puissant menacerait-il le plus ?', ['AES-256', 'Les algorithmes asymétriques actuels (RSA, courbes elliptiques), cassables par l\'algorithme de Shor ; d\'où les nouveaux standards **post-quantiques** (ML-KEM, ML-DSA)', 'SHA-256', 'Base64'], 1, 'Le symétrique résiste (on double la taille de clé). La migration post-quantique a commencé dans les navigateurs et les VPN.'),
      Q('Certificat', 2, 'Que contient un **certificat** TLS ?', ['Le mot de passe du site', 'La clé publique du serveur, son nom de domaine, une période de validité, et la signature d\'une autorité de certification reconnue', 'La clé privée du serveur', 'Le code source'], 1, 'Le navigateur vérifie la chaîne de signatures jusqu\'à une autorité racine qu\'il connaît.'),
    ],
  });

  // =====================================================================
  RD.module({
    id: 'cyber-defense', track: 'cyber', title: 'Programmer de façon sécurisée', lang: 'python',
    intro: 'Les failles naissent dans le code. Ici, vous écrivez les fonctions qui **protègent** : échappement, validation, détection d\'attaques, limitation de débit. Les mêmes principes s\'appliquent dans tous les langages.',
    exercises: [
      P('Échapper le HTML', 1, 'echapperHtml', 's:str -> str',
        'Remplacez `&` → `&amp;`, `<` → `&lt;`, `>` → `&gt;`, `"` → `&quot;`, `\'` → `&#39;`. Attention à l\'ordre : `&` en premier, sinon vous ré-échappez vos propres remplacements !',
        [[['<script>alert("x")</script>'], '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;'], [["l'été & co"], 'l&#39;été &amp; co'], [['texte normal'], 'texte normal']],
        R`return (s.replace('&', '&amp;').replace('<', '&lt;').replace('>', '&gt;')
         .replace('"', '&quot;').replace("'", '&#39;'))`,
        { explain: 'C\'est ce que fait `html.escape(s)` en Python. Avec cette fonction appliquée à l\'affichage, toutes les XSS du labo deviennent du texte inoffensif.' }),
      P('Politique de mot de passe', 1, 'mdpValide', 'mdp:str, login:str -> bool',
        'Un mot de passe est valide s\'il fait **au moins 12 caractères**, contient une majuscule, une minuscule, un chiffre, et **ne contient pas** le login (sans tenir compte de la casse).',
        [[['Soleil2026Bleu', 'awa'], true], [['soleil2026bleu', 'awa'], false], [['AwaDiop2026xx', 'awa'], false], [['Court1A', 'x'], false], [['MotDePasseSansChiffre', 'x'], false]],
        R`return (len(mdp) >= 12
        and any(c.isupper() for c in mdp)
        and any(c.islower() for c in mdp)
        and any(c.isdigit() for c in mdp)
        and login.lower() not in mdp.lower())`,
        { explain: 'Les recommandations actuelles (ANSSI, NIST) privilégient la **longueur** et la vérification contre les listes de mots de passe déjà fuités, plutôt que des règles de complexité et des changements forcés réguliers.' }),
      P('Score de robustesse', 1, 'forceMdp', 'mdp:str -> int',
        'Calculez un score de 0 à 5 : +1 si longueur ≥ 12, +1 s\'il y a une minuscule, +1 une majuscule, +1 un chiffre, +1 un caractère spécial (non alphanumérique).',
        [[['abc'], 1], [['Abcdefghijkl'], 3], [['Abcdefghij1!'], 5], [['12345678'], 1], [[''], 0]],
        R`score = 0
if len(mdp) >= 12: score += 1
if any(c.islower() for c in mdp): score += 1
if any(c.isupper() for c in mdp): score += 1
if any(c.isdigit() for c in mdp): score += 1
if any(not c.isalnum() for c in mdp): score += 1
return score`),
      P('Adresse IP dans un réseau', 3, 'ipDansReseau', 'ip:str, cidr:str -> bool',
        'Indiquez si l\'adresse IPv4 appartient au réseau en notation CIDR (`10.0.0.0/8`). Convertissez chaque adresse en entier 32 bits, construisez le masque à partir du nombre de bits, et comparez `ip & masque` avec `reseau & masque`.\n\nUtile pour les listes blanches, les pare-feux, la détection de SSRF (refuser `127.0.0.0/8`, `10.0.0.0/8`…).',
        [[['192.168.1.42', '192.168.1.0/24'], true], [['192.168.2.1', '192.168.1.0/24'], false], [['10.20.30.40', '10.0.0.0/8'], true], [['172.32.0.1', '172.16.0.0/12'], false], [['8.8.8.8', '0.0.0.0/0'], true], [['10.0.0.5', '10.0.0.5/32'], true]],
        R`def en_entier(a):
    p = [int(x) for x in a.split('.')]
    return (p[0] << 24) | (p[1] << 16) | (p[2] << 8) | p[3]
reseau, bits = cidr.split('/')
bits = int(bits)
masque = (0xFFFFFFFF << (32 - bits)) & 0xFFFFFFFF if bits else 0
return en_entier(ip) & masque == en_entier(reseau) & masque`,
        { explain: 'En vrai : `ipaddress.ip_address(ip) in ipaddress.ip_network(cidr)`.' }),
      P('Détecter une attaque par force brute', 2, 'detecterBruteForce', 'lignes:str[], seuil:int -> str[]',
        'Chaque ligne du journal est `"<ip> ECHEC"` ou `"<ip> OK"`. Renvoyez, triées, les adresses IP ayant au moins `seuil` échecs.',
        [[[['1.1.1.1 ECHEC', '1.1.1.1 ECHEC', '2.2.2.2 OK', '1.1.1.1 ECHEC', '2.2.2.2 ECHEC'], 3], ['1.1.1.1']], [[[], 1], []], [[['9.9.9.9 ECHEC', '8.8.8.8 ECHEC'], 1], ['8.8.8.8', '9.9.9.9']]],
        R`compte = {}
for l in lignes:
    ip, statut = l.split()
    if statut == 'ECHEC':
        compte[ip] = compte.get(ip, 0) + 1
return sorted(ip for ip, n in compte.items() if n >= seuil)`,
        { explain: 'C\'est le principe de **fail2ban** : il lit `/var/log/auth.log` et bannit temporairement les IP trop insistantes.' }),
      P('Limiteur de débit', 3, 'limiteDebit', 'temps:int[], limite:int, fenetre:int -> bool[]',
        '`temps` contient les instants (en secondes, croissants) des requêtes d\'un client. Une requête est acceptée si le nombre de requêtes **acceptées** dans l\'intervalle `]t - fenetre, t]` est strictement inférieur à `limite`. Renvoyez la décision pour chaque requête.',
        [[[[0, 1, 2, 3], 2, 10], [true, true, false, false]], [[[0, 5, 10, 15], 2, 10], [true, true, true, true]], [[[0, 0, 0, 11], 2, 10], [true, true, false, true]], [[[], 3, 60], []]],
        R`acceptees, res = [], []
for t in temps:
    recentes = [a for a in acceptees if a > t - fenetre]
    if len(recentes) < limite:
        acceptees.append(t)
        res.append(True)
    else:
        res.append(False)
return res`,
        { explain: 'Fenêtre glissante : c\'est ce que font les passerelles d\'API et des extensions comme `express-rate-limit` ou `slowapi`. Le serveur répond alors **429 Too Many Requests**.' }),
      P('Nom de fichier sûr', 2, 'nomFichierSur', 'nom:str -> str',
        'Nettoyez un nom de fichier envoyé par un utilisateur : ne gardez que la partie après le dernier `/` ou `\\`, remplacez tout caractère qui n\'est ni alphanumérique ni `.`, `_`, `-` par `_`, retirez les points en tête. Si le résultat est vide, renvoyez `fichier`.',
        [[['photo.jpg'], 'photo.jpg'], [['../../etc/passwd'], 'passwd'], [['..\\..\\boot.ini'], 'boot.ini'], [['mon cv (final).pdf'], 'mon_cv__final_.pdf'], [['.htaccess'], 'htaccess'], [['../'], 'fichier']],
        R`nom = nom.replace('\\', '/').split('/')[-1]
propre = ''.join(c if c.isalnum() or c in '._-' else '_' for c in nom)
propre = propre.lstrip('.')
return propre or 'fichier'`,
        { explain: 'Équivalent de `werkzeug.utils.secure_filename`. Encore mieux : générer vous-même le nom (UUID) et garder le nom d\'origine en base.' }),
      P('Redirection sûre', 2, 'redirectionSure', 'url:str -> bool',
        'Après connexion, le site redirige vers `?suivant=…`. Pour éviter les **redirections ouvertes** (vers un site de phishing), n\'acceptez que les chemins **relatifs au site** : commençant par `/`, mais pas par `//` ni `/\\` (que les navigateurs interprètent comme un autre domaine).',
        [[['/compte'], true], [['//evil.com'], false], [['https://evil.com'], false], [['/\\evil.com'], false], [['javascript:alert(1)'], false], [['/produits?id=3'], true]],
        R`return url.startswith('/') and not url.startswith('//') and not url.startswith('/\\')`),
      P('Masquer un numéro de carte', 1, 'masquerCarte', 'num:str -> str',
        'Ne gardez que les chiffres, et remplacez tous sauf les **4 derniers** par `*`. On n\'affiche ni ne journalise jamais un numéro de carte complet (norme PCI DSS).',
        [[['4970 1012 3456 7890'], '************7890'], [['1234'], '1234'], [['5555-4444-3333-1111'], '************1111']],
        R`chiffres = [c for c in num if c.isdigit()]
return '*' * (len(chiffres) - 4) + ''.join(chiffres[-4:])`),
      P('En-têtes de sécurité manquants', 2, 'entetesManquants', 'entetes:str[] -> str[]',
        'Chaque élément est une ligne `Nom: valeur` (le nom est insensible à la casse). Renvoyez, dans cet ordre, ceux qui manquent parmi : `Content-Security-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`.',
        [[[['Content-Type: text/html', 'x-frame-options: DENY']], ['Content-Security-Policy', 'Strict-Transport-Security', 'X-Content-Type-Options']], [[[]], ['Content-Security-Policy', 'Strict-Transport-Security', 'X-Content-Type-Options', 'X-Frame-Options']], [[['Content-Security-Policy: default-src \'self\'', 'Strict-Transport-Security: max-age=63072000', 'X-Content-Type-Options: nosniff', 'X-Frame-Options: DENY']], []]],
        R`REQUIS = ['Content-Security-Policy', 'Strict-Transport-Security', 'X-Content-Type-Options', 'X-Frame-Options']
presents = {e.split(':', 1)[0].strip().lower() for e in entetes}
return [r for r in REQUIS if r.lower() not in presents]`,
        { explain: 'Testez votre site avec `curl -I` ou des services comme Mozilla Observatory. Ces en-têtes se configurent en une ligne dans nginx (`add_header …`) ou avec `helmet` (Express).' }),
      Q('Trouvez la faille (1)', 2, 'Quelle est la faille de ce code ?\n\n´´´python\n@app.get("/commande/<int:id>")\n@login_required\ndef voir_commande(id):\n    cmd = Commande.query.get_or_404(id)\n    return render_template("commande.html", cmd=cmd)\n´´´', ['Injection SQL', 'Aucune vérification que la commande appartient à l\'utilisateur connecté (IDOR)', 'XSS', 'Aucune, `login_required` protège'], 1, 'Ajoutez : `if cmd.client_id != current_user.id: abort(404)`. Être connecté ne donne pas accès à tout.'),
      Q('Trouvez la faille (2)', 2, 'Quelle est la faille ?\n\n´´´javascript\napp.post("/api/profil", async (req, res) => {\n  await Utilisateur.updateOne({ _id: req.user.id }, req.body);\n  res.sendStatus(204);\n});\n´´´', ['Aucune', '**Mass assignment** : l\'utilisateur peut envoyer `{"role": "admin"}` et modifier n\'importe quel champ', 'Injection de commande', 'CSRF uniquement'], 1, 'N\'acceptez qu\'une liste blanche de champs : `const { nom, email } = req.body;` (ou un schéma de validation comme Zod / Pydantic).'),
      Q('Trouvez la faille (3)', 3, 'Quelle est la faille ?\n\n´´´python\nimport pickle\n@app.post("/import")\ndef importer():\n    donnees = pickle.loads(request.data)\n    ...\n´´´', ['Aucune', '**Désérialisation non sûre** : `pickle` peut exécuter du code arbitraire pendant le chargement', 'Fuite mémoire', 'XSS'], 1, 'Ne désérialisez jamais des données non fiables avec `pickle` (Python), `ObjectInputStream` (Java) ou `unserialize` (PHP). Utilisez JSON et validez le schéma.'),
      Q('Trouvez la faille (4)', 2, 'Quelle est la faille ?\n\n´´´java\nString sql = "SELECT * FROM clients WHERE nom = \'" + nom + "\'";\nResultSet rs = stmt.executeQuery(sql);\n´´´', ['Aucune en Java', 'Injection SQL : il faut un `PreparedStatement` avec `?`', 'Fuite de mémoire', 'Mauvais nom de variable'], 1, '´´´java\nPreparedStatement ps = conn.prepareStatement("SELECT * FROM clients WHERE nom = ?");\nps.setString(1, nom);\n´´´'),
      Q('Trouvez la faille (5)', 3, 'Quelle est la faille ?\n\n´´´python\ntoken = str(random.randint(100000, 999999))\nenvoyer_mail(user.email, f"Votre lien : /reset?token={token}")\n´´´', ['Aucune', 'Jeton prévisible (`random`) et trop court (900 000 possibilités) : un attaquant peut le deviner ou le forcer', 'Le mail est trop long', 'XSS dans le mail'], 1, 'Utilisez `secrets.token_urlsafe(32)`, une expiration courte (15 à 60 min), un usage unique, et ne stockez que son empreinte.'),
      Q('Trouvez la faille (6)', 2, 'Quelle est la faille ?\n\n´´´javascript\ndocument.getElementById("bienvenue").innerHTML = "Bonjour " + new URLSearchParams(location.search).get("nom");\n´´´', ['Aucune', 'XSS basée sur le DOM : le paramètre `nom` de l\'URL est injecté comme HTML', 'Injection SQL', 'CSRF'], 1, 'Utilisez `textContent` au lieu de `innerHTML`.'),
      Q('Validation des entrées', 1, 'Quelle approche de validation est la plus sûre ?', ['Liste noire : refuser les caractères dangereux connus', '**Liste blanche** : n\'accepter que ce qui correspond exactement au format attendu (type, longueur, motif)', 'Ne rien valider et tout échapper', 'Valider seulement côté client'], 1, 'Une liste noire oublie toujours un cas. La validation (à l\'entrée) et l\'échappement adapté au contexte (à la sortie) sont complémentaires.'),
      Q('Journaliser sans fuite', 2, 'Quelle ligne de journal est acceptable ?', ['`login=awa mdp=soleil2026 echec`', '`login=awa ip=203.0.113.7 resultat=echec`', '`carte=4970101234567890 paiement=ok`', '`jeton=eyJhbGciOi… valide`'], 1, 'Jamais de mot de passe, de numéro de carte, de jeton ni de donnée de santé dans les journaux.'),
      Q('Dépendances', 2, 'Quelle commande liste les vulnérabilités connues des dépendances d\'un projet Node ?', ['`npm start`', '`npm audit`', '`npm run build`', '`node --check`'], 1, 'Équivalents : `pip-audit` (Python), `mvn dependency-check` / OWASP Dependency-Check (Java), `cargo audit` (Rust), `govulncheck` (Go).'),
    ],
  });

  // =====================================================================
  RD.module({
    id: 'cyber-reseau', track: 'cyber', title: 'Réseau et durcissement d\'un serveur', lang: 'sim',
    intro: 'Observer le réseau, vérifier un certificat, générer des clés, fermer les ports inutiles, surveiller les intrusions : les commandes du défenseur. Terminal simulé.',
    exercises: [
      C('Mes interfaces réseau', 1, 'Affichez les interfaces réseau et leurs adresses IP (commande moderne `ip`).', ['ip a', 'ip addr', 'ip address', 'ip addr show', 'ip address show'], '2: eth0: <BROADCAST,MULTICAST,UP> mtu 1500\n    inet 192.168.56.10/24 brd 192.168.56.255 scope global eth0', SRV),
      C('Résoudre un nom de domaine', 1, 'Interrogez le DNS pour connaître l\'adresse IP de `exemple.fr` avec `dig`.', ['dig exemple.fr', 'dig exemple.fr A', 'dig A exemple.fr'], ';; ANSWER SECTION:\nexemple.fr.   3600  IN  A  93.184.216.34', SRV),
      C('Serveurs de messagerie', 2, 'Affichez les enregistrements **MX** (serveurs de courrier) de `exemple.fr`.', ['dig MX exemple.fr', 'dig exemple.fr MX', 'dig -t MX exemple.fr'], ';; ANSWER SECTION:\nexemple.fr.  3600  IN  MX  10 mail.exemple.fr.', SRV),
      C('Propriétaire d\'un domaine', 1, 'Affichez les informations d\'enregistrement du domaine `exemple.fr`.', ['whois exemple.fr'], 'domain:      exemple.fr\nregistrar:   EXEMPLE REGISTRAR\ncreated:     2004-06-15', SRV),
      C('En-têtes HTTP d\'un site', 1, 'Affichez **uniquement les en-têtes** de la réponse de `https://exemple.fr` avec `curl`.', ['curl -I https://exemple.fr', 'curl --head https://exemple.fr'], 'HTTP/2 200\ncontent-type: text/html\nstrict-transport-security: max-age=63072000\nx-content-type-options: nosniff', SRV),
      C('Inspecter un certificat TLS', 2, 'Connectez-vous en TLS à `exemple.fr:443` avec `openssl s_client` pour voir son certificat.', ['openssl s_client -connect exemple.fr:443'], 'CONNECTED(00000003)\ndepth=2 C = US, O = DigiCert Inc, CN = DigiCert Global Root G2\n…\nVerify return code: 0 (ok)', SRV),
      C('Date d\'expiration d\'un certificat', 2, 'Affichez les dates de validité du certificat `cert.pem` (options `-noout -dates`).', ['openssl x509 -in cert.pem -noout -dates'], 'notBefore=Oct  1 00:00:00 2026 GMT\nnotAfter=Dec 30 23:59:59 2026 GMT', SRV),
      C('Générer un secret aléatoire', 1, 'Générez 32 octets aléatoires en hexadécimal avec `openssl rand` (pour une clé de session, par exemple).', ['openssl rand -hex 32'], '9f86d081884c7d659a2feaa0c55ad015a3bf4f1b2b0b822cd15d6c15b0f00a08', SRV),
      C('Générer une clé SSH moderne', 1, 'Générez une paire de clés SSH de type `ed25519` avec le commentaire `awa@exemple.fr`.', ['ssh-keygen -t ed25519 -C "awa@exemple.fr"', 'ssh-keygen -t ed25519 -C awa@exemple.fr'], 'Generating public/private ed25519 key pair.\nYour identification has been saved in /home/awa/.ssh/id_ed25519\nYour public key has been saved in /home/awa/.ssh/id_ed25519.pub', SRV),
      C('Installer sa clé sur un serveur', 2, 'Copiez votre clé publique sur le serveur `admin@203.0.113.10` (pour vous connecter sans mot de passe).', ['ssh-copy-id admin@203.0.113.10'], 'Number of key(s) added: 1\nNow try logging into the machine, with: "ssh \'admin@203.0.113.10\'"', SRV),
      C('Vérifier l\'intégrité d\'un téléchargement', 1, 'Calculez l\'empreinte SHA-256 de `ubuntu-24.04.iso` pour la comparer à celle publiée sur le site officiel.', ['sha256sum ubuntu-24.04.iso'], 'e240e4b801f7bb68c20d1356b60968ad0c33a41d00d828e74ceb3364a0317be9  ubuntu-24.04.iso', SRV),
      C('Chiffrer un fichier', 2, 'Chiffrez `rapport.pdf` avec un mot de passe (chiffrement **symétrique** `-c`) grâce à `gpg`.', ['gpg -c rapport.pdf', 'gpg --symmetric rapport.pdf'], 'Entrez la phrase secrète…\n→ rapport.pdf.gpg créé', SRV),
      C('Pare-feu : tout refuser par défaut', 2, 'Avec `ufw`, refusez par défaut tout le trafic **entrant**.', ['sudo ufw default deny incoming'], 'Default incoming policy changed to \'deny\'', SRV),
      C('Pare-feu : autoriser SSH', 1, 'Autorisez le port SSH `22/tcp` **avant** d\'activer le pare-feu (sinon vous perdez l\'accès !).', ['sudo ufw allow 22/tcp', 'sudo ufw allow ssh', 'sudo ufw allow OpenSSH'], 'Rule added\nRule added (v6)', SRV),
      C('Pare-feu : activer', 1, 'Activez le pare-feu `ufw`.', ['sudo ufw enable'], 'Firewall is active and enabled on system startup', SRV),
      C('Pare-feu : état', 1, 'Affichez l\'état détaillé et les règles de `ufw`.', ['sudo ufw status verbose', 'sudo ufw status'], 'Status: active\nDefault: deny (incoming), allow (outgoing)\nTo        Action   From\n22/tcp    ALLOW IN Anywhere\n443/tcp   ALLOW IN Anywhere', SRV),
      C('Qui écoute sur ce serveur ?', 2, 'Listez les ports TCP et UDP en écoute, avec les processus (`ss -tulpn`).', ['sudo ss -tulpn', 'ss -tulpn', 'sudo ss -tlnpu'], 'Netid State  Local Address:Port  Process\ntcp   LISTEN 0.0.0.0:22          users:(("sshd",pid=812))\ntcp   LISTEN 0.0.0.0:5432        users:(("postgres",pid=990))  ← exposée sur toutes les interfaces !', SRV),
      C('Tentatives de connexion échouées', 2, 'Comptez les tentatives SSH échouées : `grep "Failed password" /var/log/auth.log | wc -l`.', ['grep "Failed password" /var/log/auth.log | wc -l', 'grep -c "Failed password" /var/log/auth.log'], '1842', SRV),
      C('fail2ban : prison SSH', 2, 'Affichez l\'état de la « prison » `sshd` de fail2ban (IP bannies).', ['sudo fail2ban-client status sshd'], 'Status for the jail: sshd\n|- Filter\n|  `- Total failed:     1842\n`- Actions\n   |- Currently banned: 7\n   `- Banned IP list:   203.0.113.66 198.51.100.4 …', SRV),
      C('Capturer le trafic', 3, 'Capturez le trafic de l\'interface `eth0` sur le **port 80** avec `tcpdump`.', ['sudo tcpdump -i eth0 port 80'], '10:21:07.123 IP 192.168.56.1.51234 > 192.168.56.10.80: Flags [P.], length 412: HTTP: POST /login HTTP/1.1\n→ en HTTP, le mot de passe circule en clair et se lit dans la capture !', SRV),
      C('Mises à jour de sécurité', 1, 'Sur Debian/Ubuntu, mettez à jour la liste des paquets puis installez les mises à jour : `sudo apt update && sudo apt upgrade`.', ['sudo apt update && sudo apt upgrade', 'sudo apt update && sudo apt upgrade -y', 'sudo apt-get update && sudo apt-get upgrade'], 'Reading package lists... Done\n12 upgraded, 0 newly installed, 0 to remove', SRV),
      { kind: 'file', title: 'Durcir le serveur SSH', lvl: 2, desc: 'Modifiez `/etc/ssh/sshd_config` : interdisez la connexion directe de **root** (`PermitRootLogin no`) et l\'authentification par **mot de passe** (`PasswordAuthentication no`) — seules les clés seront acceptées.', fmt: 'text', fname: '/etc/ssh/sshd_config',
        starter: '#Port 22\nPermitRootLogin yes\nPasswordAuthentication yes\nPubkeyAuthentication yes\n',
        checks: [
          { re: '^PermitRootLogin\\s+no\\s*$', label: '`PermitRootLogin no`' },
          { re: '^PasswordAuthentication\\s+no\\s*$', label: '`PasswordAuthentication no`' },
          { re: '^PermitRootLogin\\s+yes', not: true, label: 'plus de `PermitRootLogin yes`' },
          { re: '^PasswordAuthentication\\s+yes', not: true, label: 'plus de `PasswordAuthentication yes`' },
          { re: '^PubkeyAuthentication\\s+yes', label: 'les clés restent acceptées' },
        ],
        sol: '#Port 22\nPermitRootLogin no\nPasswordAuthentication no\nPubkeyAuthentication yes\n',
        explain: 'Puis `sudo systemctl reload ssh`, **en gardant une session ouverte** pour vérifier qu\'on peut encore se connecter avec sa clé.' },
      { kind: 'file', title: 'En-têtes de sécurité dans nginx', lvl: 3, desc: 'Ajoutez dans le bloc `server` les en-têtes : `Strict-Transport-Security "max-age=63072000"`, `X-Content-Type-Options "nosniff"`, `X-Frame-Options "DENY"` et `Content-Security-Policy "default-src \'self\'"` (directive `add_header`), et masquez la version de nginx (`server_tokens off;`).', fmt: 'nginx', fname: '/etc/nginx/sites-available/boutique',
        starter: 'server {\n    listen 443 ssl;\n    server_name boutique.exemple.fr;\n\n}\n',
        checks: [
          { re: 'add_header\\s+Strict-Transport-Security\\s+"max-age=\\d+', label: 'HSTS' },
          { re: 'add_header\\s+X-Content-Type-Options\\s+"?nosniff', label: '`nosniff`' },
          { re: 'add_header\\s+X-Frame-Options\\s+"?(DENY|SAMEORIGIN)', label: 'anti-clickjacking' },
          { re: 'add_header\\s+Content-Security-Policy\\s+"default-src \'self\'', label: 'Content-Security-Policy' },
          { re: 'server_tokens\\s+off\\s*;', label: '`server_tokens off;`' },
        ],
        sol: 'server {\n    listen 443 ssl;\n    server_name boutique.exemple.fr;\n    server_tokens off;\n\n    add_header Strict-Transport-Security "max-age=63072000" always;\n    add_header X-Content-Type-Options "nosniff" always;\n    add_header X-Frame-Options "DENY" always;\n    add_header Content-Security-Policy "default-src \'self\'" always;\n}\n' },
      Q('Ports à connaître', 1, 'Associez : 22, 53, 80, 443, 3306, 5432.', ['FTP, SMTP, HTTP, HTTPS, Redis, Mongo', 'SSH, DNS, HTTP, HTTPS, MySQL, PostgreSQL', 'Telnet, DHCP, HTTPS, HTTP, PostgreSQL, MySQL', 'SSH, HTTP, DNS, HTTPS, Oracle, SQL Server'], 1, 'Autres classiques : 21 FTP, 25 SMTP, 3389 RDP, 6379 Redis, 27017 MongoDB, 8080 HTTP alternatif.'),
      Q('Base de données exposée', 2, '`ss` montre PostgreSQL en écoute sur `0.0.0.0:5432` d\'un serveur public. Que faire ?', ['Rien, il y a un mot de passe', 'Le faire écouter seulement sur `127.0.0.1` (ou le réseau privé), et bloquer le port au pare-feu', 'Changer de port', 'Le redémarrer'], 1, 'Des milliers de bases MongoDB, Elasticsearch et Redis ont été vidées ou rançonnées parce qu\'elles étaient exposées sur Internet.'),
      Q('HTTP en clair', 1, 'Pourquoi un formulaire de connexion en HTTP (sans S) est-il dangereux sur un Wi-Fi public ?', ['Il est plus lent', 'Toute personne sur le réseau peut lire le mot de passe qui circule en clair (capture de paquets)', 'Il ne s\'affiche pas', 'Il n\'y a aucun risque'], 1, 'HTTPS partout, avec HSTS pour empêcher le retour au HTTP.'),
      Q('VPN', 2, 'Que protège un **VPN** ?', ['Il rend anonyme et invulnérable', 'Il chiffre le trafic entre votre appareil et le serveur VPN (utile sur un réseau non fiable, ou pour accéder au réseau interne d\'une entreprise) ; il ne protège ni du phishing ni des logiciels malveillants', 'Il remplace l\'antivirus', 'Il accélère la connexion'], 1, 'Le fournisseur VPN voit, lui, votre trafic : on déplace la confiance.'),
      Q('Segmentation', 3, 'Pourquoi placer la base de données dans un **sous-réseau privé** séparé du serveur web ?', ['Pour payer moins', 'Si le serveur web est compromis, l\'attaquant ne peut pas atteindre directement d\'autres machines ; et la base n\'est jamais joignable depuis Internet', 'Pour aller plus vite', 'C\'est obligatoire pour SQL'], 1, 'C\'est la logique des VPC du cloud : sous-réseau public (répartiteur de charge), privé (applications), isolé (bases).'),
      Q('DNS et sécurité', 3, 'Quel enregistrement DNS aide à empêcher l\'usurpation de votre domaine dans les e-mails ?', ['A', 'SPF, DKIM et DMARC (enregistrements TXT)', 'CNAME', 'AAAA'], 1, 'Sans eux, n\'importe qui peut envoyer un mail qui semble venir de `@votre-entreprise.fr`.'),
    ],
  });

  // =====================================================================
  RD.module({
    id: 'cyber-pentest', track: 'cyber', title: 'Hacking éthique : méthode et outils', lang: 'sim',
    intro: 'Comment un testeur d\'intrusion **autorisé** procède : reconnaissance, énumération, exploitation, élévation de privilèges, rapport. Les commandes visent la machine de labo `192.168.56.101` (une machine volontairement vulnérable, sur votre propre réseau virtuel), et les défis façon **CTF** se résolvent ici même.\n\n> ⚖️ Ne lancez ces outils que sur vos machines, des labos d\'entraînement, ou un périmètre couvert par un contrat signé.',
    exercises: [
      Q('Les phases d\'un test d\'intrusion', 1, 'Dans quel ordre se déroule un test d\'intrusion ?', ['Exploitation, reconnaissance, rapport', 'Cadrage et autorisation → reconnaissance → scan et énumération → exploitation → post-exploitation → **rapport** avec recommandations', 'Rapport, puis attaque', 'Il n\'y a pas d\'ordre'], 1, 'Le livrable, c\'est le **rapport** : chaque faille avec sa gravité, comment la reproduire, et comment la corriger.'),
      Q('Boîte noire, grise, blanche', 2, 'Qu\'est-ce qu\'un test en **boîte grise** ?', ['Un test sans aucune information', 'Un test où l\'auditeur dispose d\'informations partielles (par exemple un compte utilisateur standard)', 'Un test avec tout le code source', 'Un test réalisé la nuit'], 1, 'Boîte noire : aucune information (comme un attaquant externe). Boîte blanche : code, architecture, accès administrateur.'),
      Q('Red team, blue team', 1, 'Que fait la **blue team** ?', ['Elle attaque', 'Elle défend : surveillance (SOC), détection, réponse aux incidents, durcissement', 'Elle écrit la documentation', 'Elle vend des licences'], 1, 'La red team simule des attaquants réalistes ; la *purple team* fait travailler les deux ensemble pour améliorer la détection.'),
      C('Découvrir les machines du réseau', 1, 'Listez les machines actives du réseau de labo `192.168.56.0/24` **sans scanner leurs ports** (option `-sn`).', ['nmap -sn 192.168.56.0/24'], 'Nmap scan report for 192.168.56.1\nHost is up (0.00031s latency).\nNmap scan report for 192.168.56.101\nHost is up (0.00052s latency).\nNmap done: 256 IP addresses (2 hosts up)', LAB),
      C('Scanner les ports courants', 1, 'Scannez les ports les plus courants de `192.168.56.101`.', ['nmap 192.168.56.101'], 'PORT     STATE SERVICE\n21/tcp   open  ftp\n22/tcp   open  ssh\n80/tcp   open  http\n3306/tcp open  mysql', LAB),
      C('Identifier les versions', 2, 'Scannez `192.168.56.101` en détectant la **version** des services (`-sV`).', ['nmap -sV 192.168.56.101'], 'PORT     STATE SERVICE VERSION\n21/tcp   open  ftp     vsftpd 2.3.4\n22/tcp   open  ssh     OpenSSH 8.2p1 Ubuntu\n80/tcp   open  http    Apache httpd 2.4.49\n3306/tcp open  mysql   MySQL 5.7.33', LAB),
      C('Tous les ports', 2, 'Scannez **les 65 535 ports** TCP de `192.168.56.101` (`-p-`).', ['nmap -p- 192.168.56.101'], 'PORT      STATE SERVICE\n21/tcp    open  ftp\n22/tcp    open  ssh\n80/tcp    open  http\n3306/tcp  open  mysql\n31337/tcp open  Elite   ← un service inhabituel !', LAB),
      C('Ports précis', 1, 'Scannez uniquement les ports `22,80,443` de `192.168.56.101`.', ['nmap -p 22,80,443 192.168.56.101'], 'PORT    STATE  SERVICE\n22/tcp  open   ssh\n80/tcp  open   http\n443/tcp closed https', LAB),
      C('Chercher un exploit connu', 2, 'Cherchez dans la base locale d\'exploits publics ceux qui concernent `apache 2.4.49`.', ['searchsploit apache 2.4.49'], 'Apache HTTP Server 2.4.49 - Path Traversal & Remote Code Execution (RCE) | multiple/webapps/50383.sh\n→ CVE-2021-41773 : la version n\'a pas été mise à jour !', LAB),
      C('Trouver des dossiers cachés', 2, 'Cherchez les dossiers du site `http://192.168.56.101` avec `gobuster dir` et la liste de mots `/usr/share/wordlists/dirb/common.txt`.', ['gobuster dir -u http://192.168.56.101 -w /usr/share/wordlists/dirb/common.txt'], '/admin                (Status: 301)\n/backup               (Status: 200)\n/uploads              (Status: 301)\n/.git/HEAD            (Status: 200)   ← le dépôt Git est exposé !', LAB),
      C('Scanner un serveur web', 2, 'Lancez le scanner de vulnérabilités web `nikto` sur `http://192.168.56.101`.', ['nikto -h http://192.168.56.101'], '+ Server: Apache/2.4.49 (Unix)\n+ The X-Frame-Options header is not present.\n+ /backup/: Directory indexing found.\n+ /admin/: Admin login page found.', LAB),
      C('Automatiser une injection SQL', 3, 'Sur votre labo, testez avec `sqlmap` le paramètre de `http://192.168.56.101/produit.php?id=1` et listez les bases (`--dbs`).', ['sqlmap -u "http://192.168.56.101/produit.php?id=1" --dbs', 'sqlmap -u http://192.168.56.101/produit.php?id=1 --dbs'], '[INFO] GET parameter \'id\' is vulnerable.\navailable databases [2]:\n[*] boutique\n[*] information_schema', LAB),
      C('Casser des empreintes (labo)', 3, 'Testez les empreintes de `hashes.txt` avec John the Ripper et la liste `/usr/share/wordlists/rockyou.txt`.', ['john --wordlist=/usr/share/wordlists/rockyou.txt hashes.txt', 'john --wordlist /usr/share/wordlists/rockyou.txt hashes.txt'], 'Loaded 3 password hashes (Raw-MD5)\nazerty           (leo)\nsoleil2026       (awa)\n2g 0:00:00:01 DONE\n→ 2 mots de passe sur 3 retrouvés en 1 seconde : MD5 sans sel est inadapté.', LAB),
      C('Élévation de privilèges : sudo', 2, 'Une fois connecté sur la machine de labo, listez ce que votre utilisateur peut lancer avec `sudo`.', ['sudo -l'], 'User www-data may run the following commands on cible:\n    (root) NOPASSWD: /usr/bin/find\n→ find peut lancer un shell : c\'est une élévation de privilèges (voir GTFOBins).', LAB),
      C('Élévation de privilèges : SUID', 3, 'Cherchez les programmes **SUID** (exécutés avec les droits de leur propriétaire) : `find / -perm -4000 -type f 2>/dev/null`.', ['find / -perm -4000 -type f 2>/dev/null', 'find / -type f -perm -4000 2>/dev/null', 'find / -perm -4000 -type f'], '/usr/bin/passwd\n/usr/bin/sudo\n/usr/local/bin/sauvegarde   ← programme maison SUID root : à analyser', LAB),
      T('CTF : Base64', 1, 'Décodez ce message trouvé dans un cookie : `RkxBR3tiYXNlNjRfbl9lc3RfcGFzX3VuX2NoaWZmcmVtZW50fQ==`\n\n(Les `==` à la fin trahissent du Base64. En ligne de commande : `echo … | base64 -d`.)', ['FLAG{base64_n_est_pas_un_chiffrement}'], 'Base64 est un encodage : ne jamais y « cacher » une information sensible.'),
      T('CTF : hexadécimal', 1, 'Décodez cette chaîne hexadécimale (2 chiffres = 1 caractère ASCII) : `464c41477b686578617d`', ['FLAG{hexa}'], '`46` = 70 = `F`, `4c` = 76 = `L`… En Python : `bytes.fromhex("464c…").decode()`.'),
      T('CTF : ROT13', 1, 'Ce texte a été chiffré avec César (décalage 13, ROT13) : `SYNT{ebg13_gebc_snpvyr}`', ['FLAG{rot13_trop_facile}'], 'ROT13 est son propre inverse : appliquer deux fois le décalage de 13 redonne le texte.'),
      T('Identifier une empreinte', 2, 'Une empreinte fait **64 caractères hexadécimaux** (256 bits). Quel algorithme est le plus probable ? (Répondez par son nom, par ex. `MD5`.)', ['SHA-256', 'sha256', 'SHA256'], 'Longueurs à connaître : MD5 = 32, SHA-1 = 40, SHA-256 = 64 caractères hexadécimaux. Une empreinte qui commence par `$2b$` est du bcrypt, `$argon2id$` de l\'Argon2.'),
      T('Port suspect', 2, 'Sur un poste, `ss` montre une connexion sortante permanente vers `203.0.113.66:4444`. Quel outil d\'exploitation très connu utilise ce port par défaut pour ses connexions de retour (*reverse shell*) ? (un seul mot)', ['Metasploit', 'metasploit', 'msf', 'meterpreter'], 'Le port 4444 est le port par défaut des charges Metasploit : un indice fort de compromission, à isoler immédiatement.'),
      Q('Reverse shell', 3, 'Pourquoi les attaquants préfèrent-ils un **reverse shell** (la victime se connecte à l\'attaquant) ?', ['C\'est plus rapide', 'Les pare-feux bloquent généralement les connexions **entrantes** mais laissent passer les connexions **sortantes**', 'C\'est plus discret dans les journaux', 'Il n\'y a pas de différence'], 1, 'D\'où l\'intérêt de filtrer aussi le trafic sortant des serveurs (*egress filtering*).'),
      Q('Bug bounty', 1, 'Qu\'est-ce qu\'un programme de **bug bounty** ?', ['Un concours de rapidité de code', 'Un programme où une organisation autorise des chercheurs à tester un **périmètre défini** et les récompense pour les failles signalées', 'Un logiciel antivirus', 'Une amende'], 1, 'Plateformes : HackerOne, Bugcrowd, YesWeHack (française). Respecter le périmètre et les règles est impératif.'),
      Q('S\'entraîner légalement', 1, 'Où s\'entraîner légalement au hacking ?', ['Sur le site de son école', 'Sur des plateformes dédiées (Root-Me, TryHackMe, Hack The Box, PortSwigger Web Security Academy), des CTF, ou ses propres machines virtuelles vulnérables (DVWA, Metasploitable, Juice Shop)', 'Sur le Wi-Fi des voisins', 'Sur les sites gouvernementaux'], 1, 'Root-Me est une excellente plateforme française, gratuite, avec des centaines de défis.'),
      Q('Burp Suite', 2, 'À quoi sert un **proxy d\'interception** comme Burp Suite ou OWASP ZAP ?', ['À accélérer le navigateur', 'À intercepter, lire et modifier les requêtes HTTP entre le navigateur et le serveur, pour tester ce que le serveur accepte vraiment', 'À cacher son adresse IP', 'À chiffrer les mots de passe'], 1, 'C\'est l\'outil principal du test d\'applications web : il prouve que tout contrôle côté client peut être contourné.'),
      Q('Après une intrusion', 2, 'Votre serveur est compromis. Quelle est la première chose à faire ?', ['Tout effacer immédiatement', 'Isoler la machine du réseau, préserver les preuves (journaux, image disque), prévenir les responsables, puis analyser, éradiquer, restaurer et tirer les leçons', 'Payer l\'attaquant', 'Ne rien dire'], 1, 'Cycle de réponse à incident : préparation, détection, confinement, éradication, restauration, retour d\'expérience. Pensez aussi aux obligations de notification (CNIL sous 72 h si des données personnelles sont touchées).'),
      Q('MITRE ATT&CK', 3, 'Qu\'est-ce que **MITRE ATT&CK** ?', ['Un virus', 'Une base de connaissances qui décrit les tactiques et techniques réelles des attaquants, utilisée pour concevoir la détection et les exercices', 'Une entreprise de pentest', 'Un pare-feu'], 1, ''),
      Q('Moindre surface d\'attaque', 2, 'Le scan de la machine de labo montre FTP (vsftpd 2.3.4), MySQL exposé et un dépôt `.git` accessible. Quelle recommandation prioritaire ?', ['Ajouter un antivirus', 'Supprimer ou mettre à jour les services inutiles ou obsolètes, fermer MySQL au réseau public, retirer le dossier `.git` du site, mettre Apache à jour', 'Changer le nom du serveur', 'Ajouter un captcha'], 1, 'Chaque service exposé est une porte : ce qui n\'est pas nécessaire doit être fermé.'),
    ],
  });
})();
