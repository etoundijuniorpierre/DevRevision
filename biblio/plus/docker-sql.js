/* Bibliothèque — SQL dans Docker : PostgreSQL, MySQL/MariaDB, SQL Server, SQLite, Redis, MongoDB. */
(function () {
  const R = String.raw;
  const D = '$';
  const I = (t, quand, code, o) => Object.assign({ t, quand, code }, o);
  const E = (err, quand, code, o) => Object.assign({ t: 'Message : ' + err.split('\n')[0].slice(0, 70), err, quand, code }, o);
  RD.addBiblio({
    id: 'docker-sql', titre: 'SQL dans Docker', icone: '🐘', lang: 'bash', mots: 'conteneur base de données postgres postgresql mysql mariadb',
    resume: 'Lancer, interroger, importer, sauvegarder, migrer et réparer une base de données en conteneur.',
    intro: R`Remplissez **Vos valeurs** : toutes les commandes de la page s'adaptent, il ne reste qu'à copier.

| Depuis… | Adresse de la base | Port |
|---|---|---|
| votre PC (DBeaver, pgAdmin, votre code) | ´localhost´ | celui de **gauche** dans ´-p´ |
| un autre conteneur du même réseau | le **nom** du conteneur ou du service | celui de **droite** (5432, 3306, 1433) |
| un conteneur vers une base installée sur le PC | ´host.docker.internal´ | celui du PC |

>! ´POSTGRES_PASSWORD´, ´MYSQL_ROOT_PASSWORD´… ne servent qu'à la **première** création du volume. Les changer ensuite n'a aucun effet.

>? ´docker exec -it´ pour taper des commandes soi-même ; ´docker exec -i´ (sans ´t´) pour envoyer un fichier.`,
    valeurs: [['pg', 'Conteneur PostgreSQL', 'pg'], ['my', 'Conteneur MySQL', 'mysql'], ['ms', 'Conteneur SQL Server', 'mssql'], ['base', 'Base', 'boutique'], ['user', 'Utilisateur', 'postgres'], ['mdp', 'Mot de passe', 'secret'], ['table', 'Table', 'clients'], ['f', 'Fichier SQL', 'script.sql']],
    groupes: [
      { titre: 'Lancer une base', items: [
        I('PostgreSQL, prêt à l\'emploi', 'Données conservées, accessible seulement depuis votre PC.', R`docker run -d --name {{pg}} -e POSTGRES_PASSWORD={{mdp}} -e POSTGRES_DB={{base}} \
  -p 127.0.0.1:5432:5432 -v {{pg}}-donnees:/var/lib/postgresql/data \
  --restart unless-stopped postgres:16`, { ps: 'docker run -d --name {{pg}} -e POSTGRES_PASSWORD={{mdp}} -e POSTGRES_DB={{base}} -p 127.0.0.1:5432:5432 -v {{pg}}-donnees:/var/lib/postgresql/data --restart unless-stopped postgres:16', note: 'À partir de l\'image ´postgres:18´, le volume se place sur ´/var/lib/postgresql´ (sans ´/data´).' }),
        I('MySQL ou MariaDB', '', R`docker run -d --name {{my}} -e MYSQL_ROOT_PASSWORD={{mdp}} -e MYSQL_DATABASE={{base}} \
  -p 127.0.0.1:3306:3306 -v {{my}}-donnees:/var/lib/mysql mysql:8.4`, { ps: 'docker run -d --name {{my}} -e MYSQL_ROOT_PASSWORD={{mdp}} -e MYSQL_DATABASE={{base}} -p 127.0.0.1:3306:3306 -v {{my}}-donnees:/var/lib/mysql mysql:8.4', note: 'MariaDB : image ´mariadb:11´, mêmes variables, client nommé ´mariadb´ au lieu de ´mysql´.' }),
        I('SQL Server', 'Mot de passe d\'au moins 8 caractères, avec majuscule, chiffre et symbole.', R`docker run -d --name {{ms}} -e ACCEPT_EULA=Y -e 'MSSQL_SA_PASSWORD=Motdepasse!1' \
  -p 127.0.0.1:1433:1433 -v {{ms}}-donnees:/var/opt/mssql mcr.microsoft.com/mssql/server:2022-latest`, { ps: "docker run -d --name {{ms}} -e ACCEPT_EULA=Y -e 'MSSQL_SA_PASSWORD=Motdepasse!1' -p 127.0.0.1:1433:1433 -v {{ms}}-donnees:/var/opt/mssql mcr.microsoft.com/mssql/server:2022-latest" }),
        I('Une base jetable, pour un essai', 'Tout disparaît à l\'arrêt, et c\'est très rapide.', R`docker run --rm -d --name essai -e POSTGRES_PASSWORD={{mdp}} --tmpfs /var/lib/postgresql/data -p 5433:5432 postgres:16`),
        I('Avec Docker Compose, base prête et saine', 'La bonne façon pour un projet.', R`services:
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: ${D}{DB_PASSWORD:?à définir dans .env}
      POSTGRES_DB: {{base}}
    ports: ["127.0.0.1:5432:5432"]
    volumes:
      - donnees:/var/lib/postgresql/data
      - ./init:/docker-entrypoint-initdb.d:ro
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d {{base}}"]
      interval: 5s
      retries: 10
volumes:
  donnees:`, { lang: 'yaml' }),
        I('Contrôle de santé pour MySQL', '', R`    healthcheck:
      test: ["CMD-SHELL", "mysqladmin ping -h 127.0.0.1 -uroot -p$$MYSQL_ROOT_PASSWORD"]
      interval: 5s
      retries: 20`, { lang: 'yaml', note: 'Deux ´$´ : Compose laisse alors la variable au conteneur. ´127.0.0.1´ et non ´localhost´ : pendant l\'initialisation, le serveur temporaire ne répond que par socket.' }),
        I('Attendre que la base réponde', 'Dans un script.', R`until docker exec {{pg}} pg_isready -U {{user}} -d {{base}}; do sleep 1; done`, { ps: 'do { Start-Sleep 1; docker exec {{pg}} pg_isready -U {{user}} -d {{base}} } until ($LASTEXITCODE -eq 0)' }),
        I('Une interface graphique', 'Voir et modifier les données dans le navigateur.', R`docker network create reseau-app
docker network connect reseau-app {{pg}}
docker run -d --name adminer --network reseau-app -p 127.0.0.1:8081:8080 adminer
# http://localhost:8081, serveur : {{pg}}`, { mots: 'pgadmin phpmyadmin' }),
      ] },
      { titre: 'Se connecter et interroger', items: [
        I('Ouvrir la console', '', R`docker exec -it {{pg}} psql -U {{user}} -d {{base}}
docker exec -it {{my}} mysql -uroot -p {{base}}
docker exec -it {{ms}} /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -C`, { note: '´-C´ accepte le certificat local de SQL Server. Pour quitter : ´\\q´ (psql), ´exit´ (mysql), ´QUIT´ (sqlcmd).' }),
        I('Lancer une seule requête', '', R`docker exec {{pg}} psql -U {{user}} -d {{base}} -c "SELECT count(*) FROM {{table}}"
docker exec {{my}} mysql -uroot -p{{mdp}} {{base}} -e "SELECT count(*) FROM {{table}}"
docker exec {{ms}} /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P 'Motdepasse!1' -C -Q "SELECT @@VERSION"`),
        I('Récupérer une valeur dans un script', 'Sans titre ni cadre.', R`n=$(docker exec {{pg}} psql -U {{user}} -d {{base}} -Atc "SELECT count(*) FROM {{table}}")
echo "$n lignes"`, { ps: R`$n = docker exec {{pg}} psql -U {{user}} -d {{base}} -Atc "SELECT count(*) FROM {{table}}"
"$n lignes"` }),
        I('Les commandes de psql', 'Dans la console PostgreSQL.', R`\l            bases             \c nom        changer de base
\dt           tables            \d {{table}}     colonnes, index, clés
\du           utilisateurs      \dn            schémas
\x            affichage en fiche  \timing      durée des requêtes
\i /tmp/f.sql exécuter un fichier \e           ouvrir l'éditeur
\?            aide              \q            quitter`, { lang: 'text' }),
        I('Les équivalents MySQL', '', R`SHOW DATABASES;   USE {{base}};   SHOW TABLES;
DESCRIBE {{table}};   SHOW CREATE TABLE {{table}}\G
SHOW PROCESSLIST;   SELECT user, host FROM mysql.user;`, { lang: 'text' }),
        I('Les adresses à mettre dans votre code', 'Première : code sur le PC. Seconde : code dans un conteneur.', R`postgresql://{{user}}:{{mdp}}@localhost:5432/{{base}}
postgresql://{{user}}:{{mdp}}@{{pg}}:5432/{{base}}
mysql://root:{{mdp}}@localhost:3306/{{base}}
jdbc:postgresql://localhost:5432/{{base}}
Server=localhost,1433;Database={{base}};User Id=sa;Password=…;TrustServerCertificate=True`, { lang: 'text', note: 'Un ´@´, ´:´, ´/´ ou ´#´ dans le mot de passe doit être encodé (´@´ → ´%40´).', mots: 'chaine de connexion connection string dbeaver' }),
      ] },
      { titre: 'Exécuter et importer', items: [
        I('Exécuter un fichier SQL', '', R`docker exec -i {{pg}} psql -U {{user}} -d {{base}} -v ON_ERROR_STOP=1 -1 < {{f}}
docker exec -i {{my}} mysql -uroot -p{{mdp}} {{base}} < {{f}}`, { ps: R`docker cp {{f}} {{pg}}:/tmp/f.sql
docker exec {{pg}} psql -U {{user}} -d {{base}} -v ON_ERROR_STOP=1 -1 -f /tmp/f.sql`, note: '´-1´ : tout le fichier dans une transaction, donc tout ou rien. ´ON_ERROR_STOP´ arrête à la première erreur.' }),
        I('Exécuter un fichier au premier démarrage', 'Création des tables et données de départ.', R`# placez 01-tables.sql, 02-donnees.sql… dans ./init
docker run -d --name {{pg}} -e POSTGRES_PASSWORD={{mdp}} \
  -v "$PWD/init":/docker-entrypoint-initdb.d:ro -v {{pg}}-donnees:/var/lib/postgresql/data postgres:16`, { ps: 'docker run -d --name {{pg}} -e POSTGRES_PASSWORD={{mdp}} -v "${PWD}/init:/docker-entrypoint-initdb.d:ro" -v {{pg}}-donnees:/var/lib/postgresql/data postgres:16', note: 'Ignoré si le volume contient déjà une base. Pour recommencer : supprimez le volume.' }),
        I('Importer un CSV', '', R`docker cp clients.csv {{pg}}:/tmp/c.csv
docker exec {{pg}} psql -U {{user}} -d {{base}} \
  -c "\copy {{table}} FROM '/tmp/c.csv' WITH (FORMAT csv, HEADER, DELIMITER ',')"`, { note: 'Fichier d\'Excel français : ´DELIMITER \';\'´ et souvent ´ENCODING \'WIN1252\'´.' }),
        I('Exporter en CSV', '', R`docker exec {{pg}} psql -U {{user}} -d {{base}} \
  -c "\copy (SELECT * FROM {{table}}) TO STDOUT WITH (FORMAT csv, HEADER)" > export.csv`, { ps: R`docker exec {{pg}} psql -U {{user}} -d {{base}} -c "\copy (SELECT * FROM {{table}}) TO '/tmp/e.csv' WITH (FORMAT csv, HEADER)"
docker cp {{pg}}:/tmp/e.csv export.csv` }),
        I('Importer un CSV dans MySQL', '', R`docker cp clients.csv {{my}}:/var/lib/mysql-files/c.csv
docker exec {{my}} mysql -uroot -p{{mdp}} {{base}} -e "LOAD DATA INFILE '/var/lib/mysql-files/c.csv' INTO TABLE {{table}} FIELDS TERMINATED BY ',' ENCLOSED BY '\"' LINES TERMINATED BY '\n' IGNORE 1 LINES"`, { note: 'Fichier créé sous Windows : ´LINES TERMINATED BY \'\\r\\n\'´.' }),
        I('Créer beaucoup de données de test', '', R`docker exec {{pg}} psql -U {{user}} -d {{base}} -c "CREATE TABLE essai AS SELECT i AS id, 'client ' || i AS nom, round((random() * 100)::numeric, 2) AS total FROM generate_series(1, 100000) i"`),
      ] },
      { titre: 'Sauvegarder et restaurer', items: [
        I('Sauvegarder une base PostgreSQL', 'Format compact, restauration à la carte.', R`docker exec {{pg}} pg_dump -U {{user}} -Fc {{base}} > {{base}}.dump`, { ps: R`docker exec {{pg}} pg_dump -U {{user}} -Fc -f /tmp/b.dump {{base}}
docker cp {{pg}}:/tmp/b.dump {{base}}.dump`, note: '**Windows PowerShell 5** : le signe ´>´ réécrit le fichier en UTF-16 et rend la sauvegarde illisible. Utilisez la version ci-dessus.' }),
        I('Restaurer une base PostgreSQL', '', R`docker exec {{pg}} createdb -U {{user}} {{base}}_copie
docker exec -i {{pg}} pg_restore -U {{user}} -d {{base}}_copie --no-owner < {{base}}.dump`, { ps: R`docker cp {{base}}.dump {{pg}}:/tmp/b.dump
docker exec {{pg}} createdb -U {{user}} {{base}}_copie
docker exec {{pg}} pg_restore -U {{user}} -d {{base}}_copie --no-owner /tmp/b.dump`, note: 'Restaurez dans une **copie**, vérifiez, puis basculez. Pour remplacer sur place : ´--clean --if-exists´.' }),
        I('Sauvegarder et restaurer une base MySQL', '', R`docker exec {{my}} sh -c 'exec mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" --single-transaction --routines {{base}}' > {{base}}.sql
docker exec -i {{my}} sh -c 'exec mysql -uroot -p"$MYSQL_ROOT_PASSWORD" {{base}}' < {{base}}.sql`, { ps: R`docker exec {{my}} sh -c 'exec mysqldump -uroot -p$MYSQL_ROOT_PASSWORD --single-transaction --routines --result-file=/tmp/b.sql {{base}}'
docker cp {{my}}:/tmp/b.sql {{base}}.sql
docker exec {{my}} sh -c 'exec mysql -uroot -p$MYSQL_ROOT_PASSWORD {{base}} < /tmp/b.sql'` }),
        I('Sauvegarder SQL Server', '', R`docker exec {{ms}} /opt/mssql-tools18/bin/sqlcmd -S localhost -U sa -P 'Motdepasse!1' -C \
  -Q "BACKUP DATABASE {{base}} TO DISK='/var/opt/mssql/data/{{base}}.bak' WITH INIT"
docker cp {{ms}}:/var/opt/mssql/data/{{base}}.bak .`),
        I('Une seule table, ou la structure seule', '', R`docker exec {{pg}} pg_dump -U {{user}} -t {{table}} {{base}} > {{table}}.sql
docker exec {{pg}} pg_dump -U {{user}} --schema-only {{base}} > structure.sql
docker exec {{pg}} pg_dumpall -U {{user}} --globals-only > utilisateurs.sql`),
        I('Sauvegarde automatique chaque nuit', 'Tâche planifiée Linux, 14 jours conservés.', R`# crontab -e   (le % doit être protégé)
0 2 * * * docker exec {{pg}} pg_dump -U {{user}} -Fc {{base}} > /sauvegardes/{{base}}-$(date +\%F).dump && find /sauvegardes -name '*.dump' -mtime +14 -delete`, { note: 'Testez une restauration chaque mois : c\'est la seule preuve qu\'elle fonctionne.' }),
        I('Copier une base d\'un serveur vers votre PC', 'Sans fichier intermédiaire.', R`ssh serveur "docker exec {{pg}} pg_dump -U {{user}} -Fc {{base}}" | docker exec -i {{pg}} pg_restore -U {{user}} -d {{base}} --clean --if-exists --no-owner`, { danger: '´--clean´ remplace les tables de votre base locale. Et des données réelles de clients n\'ont rien à faire sur un poste de développement : anonymisez-les.' }),
      ] },
      { titre: 'Administrer', items: [
        I('Créer une base et un utilisateur limité', '', R`docker exec -i {{pg}} psql -U {{user}} -v ON_ERROR_STOP=1 <<'SQL'
CREATE ROLE app LOGIN PASSWORD 'changez-moi';
CREATE DATABASE {{base}} OWNER app;
SQL`, { ps: R`docker exec {{pg}} psql -U {{user}} -c "CREATE ROLE app LOGIN PASSWORD 'changez-moi'"
docker exec {{pg}} psql -U {{user}} -c "CREATE DATABASE {{base}} OWNER app"` }),
        I('Changer ou retrouver un mot de passe oublié', '', R`docker exec {{pg}} psql -U {{user}} -c "ALTER USER {{user}} PASSWORD 'nouveau'"      # connexion locale, sans mot de passe
docker exec {{my}} printenv MYSQL_ROOT_PASSWORD     # celui d'origine`, { note: 'MySQL, mot de passe perdu : relancez un conteneur sur le même volume avec ´--skip-grant-tables --skip-networking´, puis ´FLUSH PRIVILEGES; ALTER USER …´.', mots: 'reset password oublié' }),
        I('Qui est connecté, que fait-il ?', '', R`docker exec {{pg}} psql -U {{user}} -c "SELECT pid, usename, state, wait_event_type, now() - query_start AS duree, left(query, 60) FROM pg_stat_activity WHERE state <> 'idle' ORDER BY duree DESC"
docker exec {{my}} mysql -uroot -p{{mdp}} -e "SHOW FULL PROCESSLIST"`),
        I('Arrêter une requête bloquante', '', R`docker exec {{pg}} psql -U {{user}} -c "SELECT pg_blocking_pids(pid), pid, left(query, 60) FROM pg_stat_activity WHERE cardinality(pg_blocking_pids(pid)) > 0"
docker exec {{pg}} psql -U {{user}} -c "SELECT pg_cancel_backend(1234)"       # annule la requête
docker exec {{pg}} psql -U {{user}} -c "SELECT pg_terminate_backend(1234)"    # ferme la connexion`, { mots: 'verrou lock deadlock bloqué' }),
        I('Taille des bases et des tables', '', R`docker exec {{pg}} psql -U {{user}} -d {{base}} -c "SELECT relname, pg_size_pretty(pg_total_relation_size(oid)) FROM pg_class WHERE relkind = 'r' ORDER BY pg_total_relation_size(oid) DESC LIMIT 10"`),
        I('Modifier un réglage', 'Sans fichier de configuration.', R`docker run -d --name {{pg}} -e POSTGRES_PASSWORD={{mdp}} postgres:16 -c max_connections=200 -c shared_buffers=512MB -c log_min_duration_statement=500
docker exec {{pg}} psql -U {{user}} -c "SHOW max_connections"`, { note: '´log_min_duration_statement=500´ écrit dans les journaux toute requête de plus de 500 ms : ´docker logs {{pg}}´.' }),
        I('Vider ou supprimer une base', '', R`docker exec {{pg}} psql -U {{user}} -c "DROP DATABASE {{base}} WITH (FORCE)"
docker exec {{pg}} createdb -U {{user}} {{base}}`, { danger: 'Toutes les données de « {{base}} » sont perdues. Faites une sauvegarde avant.' }),
        I('Tout recommencer', 'Supprimer le conteneur **et** ses données.', R`docker rm -f {{pg}}
docker volume rm {{pg}}-donnees`, { danger: 'Le volume contient la base : la suppression est définitive.' }),
        I('Changer de version majeure', 'De PostgreSQL 15 à 16, par exemple.', R`docker exec {{pg}} pg_dumpall -U {{user}} > tout.sql
docker stop {{pg}}
docker run -d --name {{pg}}16 -e POSTGRES_PASSWORD={{mdp}} -p 5432:5432 -v {{pg}}16-donnees:/var/lib/postgresql/data postgres:16
docker exec -i {{pg}}16 psql -U {{user}} < tout.sql`, { note: 'Gardez l\'ancien volume jusqu\'à ce que tout soit vérifié. PowerShell : ´pg_dumpall -f /tmp/tout.sql´, puis ´docker cp´.' }),
      ] },
      { titre: 'Redis, MongoDB et SQLite', items: [
        I('Redis', 'Cache, sessions, files de messages.', R`docker run -d --name redis -p 127.0.0.1:6379:6379 -v redis-donnees:/data redis:7 redis-server --appendonly yes --requirepass {{mdp}}
docker exec -it redis redis-cli -a {{mdp}}
# SET cle valeur EX 60    GET cle    TTL cle    SCAN 0 MATCH user:*    INFO memory`, { note: 'En production, jamais ´KEYS *´ : il bloque tout le serveur. Utilisez ´SCAN´.' }),
        I('MongoDB', '', R`docker run -d --name mongo -p 127.0.0.1:27017:27017 -e MONGO_INITDB_ROOT_USERNAME=root -e MONGO_INITDB_ROOT_PASSWORD={{mdp}} -v mongo-donnees:/data/db mongo:7
docker exec -it mongo mongosh -u root -p {{mdp}}
docker exec mongo mongodump -u root -p {{mdp}} --archive --gzip > sauvegarde.gz`, { note: 'PowerShell : ´--archive=/tmp/s.gz´, puis ´docker cp´.' }),
        I('SQLite, sans rien installer', '', R`docker run --rm -it -v "$PWD":/d -w /d keinos/sqlite3 sqlite3 ma-base.db`, { ps: 'docker run --rm -it -v "${PWD}:/d" -w /d keinos/sqlite3 sqlite3 ma-base.db' }),
      ] },
      { titre: 'Messages d\'erreur', items: [
        E('Error: Database is uninitialized and superuser password is not specified.', 'Il manque la variable obligatoire.', R`docker rm {{pg}}
docker run -d --name {{pg}} -e POSTGRES_PASSWORD={{mdp}} postgres:16`),
        E('FATAL: password authentication failed for user "postgres"', 'Mot de passe différent de celui du **premier** démarrage, ou une autre base répond sur ce port.', R`docker exec {{pg}} psql -U {{user}} -c "ALTER USER {{user}} PASSWORD '{{mdp}}'"
sudo ss -ltnp | grep 5432        # un PostgreSQL est-il installé sur le PC ?`, { ps: R`docker exec {{pg}} psql -U {{user}} -c "ALTER USER {{user}} PASSWORD '{{mdp}}'"
Get-Service *postgres*` }),
        E('connection to server at "localhost" (127.0.0.1), port 5432 failed: Connection refused', 'La base n\'est pas prête, le port n\'est pas publié, ou votre code tourne lui-même dans un conteneur.', R`docker ps                          # le port est-il publié ?
docker logs --tail 20 {{pg}}       # « ready to accept connections » ?
# code dans un conteneur : remplacez localhost par {{pg}}`, { mots: 'ECONNREFUSED could not connect Can\'t connect to MySQL server' }),
        E('could not translate host name "db" to address: Name or service not known', 'Les conteneurs ne partagent pas de réseau, ou le code tourne sur le PC.', R`docker network inspect reseau-app
docker network connect reseau-app {{pg}}
# code sur le PC : utilisez localhost`, { mots: 'getaddrinfo ENOTFOUND Temporary failure in name resolution' }),
        E('FATAL: database "boutique" does not exist', '´POSTGRES_DB´ n\'est lu qu\'à la création du volume.', R`docker exec {{pg}} createdb -U {{user}} {{base}}`, { mots: 'Unknown database' }),
        E('FATAL: role "root" does not exist', 'Utilisateur oublié : psql prend le nom du compte système.', R`docker exec -it {{pg}} psql -U {{user}} -d {{base}}`),
        E('database files are incompatible with server', 'Volume créé par une autre version majeure.', R`docker run -d --name {{pg}} -v {{pg}}-donnees:/var/lib/postgresql/data postgres:15     # revenir à l'ancienne version
# puis suivre « Changer de version majeure »`, { mots: 'The data directory was initialized by PostgreSQL version' }),
        E('ERROR 1045 (28000): Access denied for user \'root\'@\'172.17.0.1\'', 'Mauvais mot de passe, ou utilisateur limité à ´localhost´.', R`docker exec {{my}} printenv MYSQL_ROOT_PASSWORD
docker exec -it {{my}} mysql -uroot -p -e "SELECT user, host FROM mysql.user"
docker exec -it {{my}} mysql -uroot -p -e "CREATE USER 'app'@'%' IDENTIFIED BY '{{mdp}}'; GRANT ALL ON {{base}}.* TO 'app'@'%'"`),
        E('Authentication plugin \'caching_sha2_password\' cannot be loaded', 'Client trop ancien pour MySQL 8.', R`# mettez à jour le pilote (mysql2 pour Node, mysql-connector récent)
# dépannage avec MySQL 8.0 ou 8.4 :
docker run -d --name {{my}} -e MYSQL_ROOT_PASSWORD={{mdp}} mysql:8.4 --mysql-native-password=ON`, { mots: 'client does not support authentication protocol public key retrieval is not allowed' }),
        E('ERROR 2002 (HY000): Can\'t connect to local MySQL server through socket', 'Le serveur démarre encore (30 s la première fois), ou ´localhost´ utilise le socket.', R`docker logs -f {{my}}            # attendre « ready for connections », port 3306
mysql -h 127.0.0.1 -P 3306 -uroot -p`),
        E('pg_restore: error: input file appears to be a text format dump. Please use psql.', 'La sauvegarde est un ´.sql´ ordinaire.', R`docker exec -i {{pg}} psql -U {{user}} -d {{base}} < {{f}}`),
        E('pg_restore: error: input file does not appear to be a valid archive', 'Sauvegarde abîmée : ´docker exec -t´, ou ´>´ sous Windows PowerShell.', R`docker exec {{pg}} pg_dump -U {{user}} -Fc -f /tmp/b.dump {{base}}
docker cp {{pg}}:/tmp/b.dump .`, { mots: 'unsupported version in file header did not find magic string' }),
        E('L\'opérateur « < » est réservé à une utilisation future.', 'PowerShell ne connaît pas ´<´.', R`docker cp {{f}} {{pg}}:/tmp/f.sql
docker exec {{pg}} psql -U {{user}} -d {{base}} -f /tmp/f.sql`, { mots: 'The \'<\' operator is reserved for future use' }),
        E('FATAL: sorry, too many clients already', 'Connexions jamais refermées, ou pool trop grand.', R`docker exec {{pg}} psql -U {{user}} -c "SELECT application_name, state, count(*) FROM pg_stat_activity GROUP BY 1, 2"
# corrigez la fuite dans le code, utilisez un pool (10 à 20 connexions), éventuellement PgBouncer`),
        E('could not resize shared memory segment: No space left on device', '64 Mo de mémoire partagée par défaut.', R`docker run -d --name {{pg}} --shm-size=256m -e POSTGRES_PASSWORD={{mdp}} postgres:16`),
        E('psql:/tmp/f.sql: ERROR: invalid byte sequence for encoding "UTF8"', 'Fichier enregistré par Windows dans un autre encodage.', R`iconv -f WINDOWS-1252 -t UTF-8 {{f}} > propre.sql`, { ps: 'Get-Content {{f}} -Encoding Default | Set-Content propre.sql -Encoding utf8' }),
      ] },
    ],
  });
})();
