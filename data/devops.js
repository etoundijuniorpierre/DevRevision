/* Parcours DevOps : Docker (CLI, Dockerfile, Compose, bases SQL en conteneur), Git, Linux & Bash, CI/CD, Kubernetes, Cloud.
 * La plupart des exercices sont SIMULÉS (terminal, fichiers) : rien à installer. Les scripts Bash sont réellement exécutés (Git Bash).
 */
(function () {
  const R = String.raw;
  // fabriques compactes
  const C = (title, lvl, desc, ans, out, extra) => Object.assign({ kind: 'cmd', title, lvl, desc, ans, out }, extra || {});
  const Q = (title, lvl, q, opts, ans, explain) => ({ title, lvl, q, opts, ans, explain });
  const F = (title, lvl, desc, o) => Object.assign({ kind: 'file', title, lvl, desc }, o);
  const DK = { shell: 'PowerShell — Docker', prompt: 'PS C:\\projet>' };
  const SH = { shell: 'bash', prompt: 'awa@serveur:~$' };
  const GT = { shell: 'Git Bash — ~/projet (main)', prompt: '$' };

  // =====================================================================
  RD.module({
    id: 'docker-cli', track: 'devops', title: 'Docker — les commandes essentielles', lang: 'sim',
    intro: 'Lancer, observer, arrêter et nettoyer des conteneurs. Terminal **simulé** : tapez la commande comme dans un vrai terminal, les options peuvent être dans n\'importe quel ordre.',
    exercises: [
      C('Vérifier l\'installation', 1, 'Affichez la version de Docker installée.', ['docker --version', 'docker -v', 'docker version'], 'Docker version 27.3.1, build ce12230', DK),
      C('Premier conteneur', 1, 'Lancez le conteneur de test officiel `hello-world`.', ['docker run hello-world'], 'Unable to find image \'hello-world:latest\' locally\nlatest: Pulling from library/hello-world\nHello from Docker!\nThis message shows that your installation appears to be working correctly.', DK),
      C('Télécharger une image', 1, 'Téléchargez l\'image `nginx` (sans lancer de conteneur).', ['docker pull nginx', 'docker pull nginx:latest', 'docker image pull nginx'], 'latest: Pulling from library/nginx\nStatus: Downloaded newer image for nginx:latest', DK),
      C('Télécharger une version précise', 1, 'Téléchargez l\'image `postgres` en version **16** (étiquette `16`). En production, on fixe toujours la version.', ['docker pull postgres:16'], '16: Pulling from library/postgres\nStatus: Downloaded newer image for postgres:16', DK),
      C('Lister les images', 1, 'Affichez les images présentes sur la machine.', ['docker images', 'docker image ls', 'docker image list'], 'REPOSITORY   TAG       IMAGE ID       CREATED       SIZE\nnginx        latest    a8758716bb6a   2 weeks ago   192MB\npostgres     16        b781f3a53e61   3 weeks ago   432MB', DK),
      C('Un serveur web en arrière-plan', 1, 'Lancez `nginx` **en arrière-plan** (détaché), nommé `web`, en publiant le port **80 du conteneur** sur le port **8080 de votre machine**.\n\nRappel : `-p hôte:conteneur`.', ['docker run -d -p 8080:80 --name web nginx'], 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855\n→ ouvrez http://localhost:8080', Object.assign({ hint: ['`-d` : détaché ; `-p 8080:80` ; `--name web`.'] }, DK)),
      C('Conteneurs en cours', 1, 'Affichez les conteneurs **en cours d\'exécution**.', ['docker ps', 'docker container ls', 'docker container list'], 'CONTAINER ID   IMAGE   COMMAND                  STATUS         PORTS                  NAMES\ne3b0c44298fc   nginx   "/docker-entrypoint.…"   Up 2 minutes   0.0.0.0:8080->80/tcp   web', DK),
      C('Tous les conteneurs', 1, 'Affichez **tous** les conteneurs, y compris ceux qui sont arrêtés.', ['docker ps -a', 'docker container ls -a', 'docker ps --all'], 'CONTAINER ID   IMAGE         STATUS                     NAMES\ne3b0c44298fc   nginx         Up 5 minutes               web\n1f2e3d4c5b6a   hello-world   Exited (0) 10 minutes ago  happy_turing', DK),
      C('Lire les journaux', 1, 'Affichez les journaux (logs) du conteneur `web`.', ['docker logs web', 'docker container logs web'], '172.17.0.1 - - [07/Dec/2026:10:12:01 +0000] "GET / HTTP/1.1" 200 615 "-" "Mozilla/5.0"', DK),
      C('Suivre les journaux en direct', 2, 'Suivez les journaux de `web` **en continu** (comme `tail -f`).', ['docker logs -f web', 'docker logs --follow web'], '… les nouvelles lignes s\'affichent au fil de l\'eau (Ctrl+C pour quitter)', DK),
      C('Les 50 dernières lignes', 2, 'Affichez seulement les **50 dernières lignes** des journaux de `web`.', ['docker logs --tail 50 web', 'docker logs -n 50 web'], '(50 dernières lignes)', DK),
      C('Entrer dans un conteneur', 2, 'Ouvrez un shell **interactif** `bash` dans le conteneur `web` déjà lancé.', ['docker exec -it web bash', 'docker exec -ti web bash', 'docker exec -i -t web bash'], 'root@e3b0c44298fc:/#', DK),
      C('Exécuter une commande ponctuelle', 2, 'Sans ouvrir de shell, affichez le contenu du fichier `/etc/nginx/nginx.conf` du conteneur `web` avec `cat`.', ['docker exec web cat /etc/nginx/nginx.conf'], 'user  nginx;\nworker_processes  auto;\n…', DK),
      C('Arrêter un conteneur', 1, 'Arrêtez proprement le conteneur `web`.', ['docker stop web', 'docker container stop web'], 'web', DK),
      C('Redémarrer', 1, 'Redémarrez le conteneur `web`.', ['docker restart web', 'docker container restart web'], 'web', DK),
      C('Supprimer un conteneur', 1, 'Supprimez le conteneur **arrêté** `web`.', ['docker rm web', 'docker container rm web'], 'web', DK),
      C('Supprimer de force', 2, 'Supprimez le conteneur `web` **même s\'il tourne encore**.', ['docker rm -f web', 'docker rm --force web', 'docker container rm -f web'], 'web', DK),
      C('Supprimer une image', 1, 'Supprimez l\'image `nginx`.', ['docker rmi nginx', 'docker image rm nginx', 'docker rmi nginx:latest'], 'Untagged: nginx:latest\nDeleted: sha256:a8758716bb6a…', DK),
      C('Conteneur jetable', 2, 'Lancez un conteneur `python:3.12` **interactif** qui sera **supprimé automatiquement** à sa sortie, et qui exécute `python`.', ['docker run --rm -it python:3.12 python', 'docker run -it --rm python:3.12 python'], 'Python 3.12.7 (main, Oct  1 2026, 22:28:49) [GCC 12.2.0] on linux\n>>>', DK),
      C('Variables d\'environnement', 2, 'Lancez `postgres:16` en arrière-plan, nommé `db`, avec la variable d\'environnement `POSTGRES_PASSWORD` égale à `secret`.', ['docker run -d --name db -e POSTGRES_PASSWORD=secret postgres:16', 'docker run -d --name db --env POSTGRES_PASSWORD=secret postgres:16'], 'c1d2e3f4a5b6…', Object.assign({ hint: '`-e NOM=valeur`.' }, DK)),
      C('Volume nommé', 2, 'Lancez `postgres:16` en arrière-plan, nommé `db`, mot de passe `secret`, en stockant les données dans le **volume nommé** `pgdata` monté sur `/var/lib/postgresql/data`. Ainsi, les données survivent à la suppression du conteneur.', ['docker run -d --name db -e POSTGRES_PASSWORD=secret -v pgdata:/var/lib/postgresql/data postgres:16'], 'a9b8c7d6e5f4…', Object.assign({ hint: '`-v nom_du_volume:/chemin/dans/le/conteneur`.' }, DK)),
      C('Monter un dossier local', 2, 'Servez le dossier courant `C:\\projet\\site` avec nginx : lancez `nginx` en arrière-plan, nommé `site`, port 8080 → 80, en montant `./site` sur `/usr/share/nginx/html` en **lecture seule** (`:ro`).', ['docker run -d --name site -p 8080:80 -v ./site:/usr/share/nginx/html:ro nginx'], '5e4d3c2b1a09…  → vos fichiers HTML sont servis sur http://localhost:8080', DK),
      C('Lister les volumes', 1, 'Affichez les volumes Docker.', ['docker volume ls', 'docker volume list'], 'DRIVER    VOLUME NAME\nlocal     pgdata', DK),
      C('Créer un réseau', 2, 'Créez un réseau Docker nommé `reseau-app` : les conteneurs de ce réseau se joignent **par leur nom**.', ['docker network create reseau-app'], 'b1c2d3e4f5a6…', DK),
      C('Brancher un conteneur sur un réseau', 2, 'Lancez `redis:7` en arrière-plan, nommé `cache`, sur le réseau `reseau-app`.', ['docker run -d --name cache --network reseau-app redis:7', 'docker run -d --name cache --net reseau-app redis:7'], 'f6e5d4c3b2a1…  → les autres conteneurs du réseau joignent Redis à l\'adresse cache:6379', DK),
      C('Inspecter', 2, 'Affichez la configuration complète (JSON) du conteneur `db` : adresse IP, volumes, variables…', ['docker inspect db', 'docker container inspect db'], '[\n  {\n    "Id": "c1d2e3f4…",\n    "State": { "Status": "running" },\n    "Mounts": [ { "Name": "pgdata", "Destination": "/var/lib/postgresql/data" } ]\n  }\n]', DK),
      C('Consommation des ressources', 2, 'Affichez la consommation CPU / mémoire des conteneurs en temps réel.', ['docker stats'], 'NAME   CPU %   MEM USAGE / LIMIT     NET I/O\ndb     0.02%   38.5MiB / 7.6GiB      1.2kB / 0B', DK),
      C('Faire le ménage', 2, 'Supprimez en une commande les conteneurs arrêtés, réseaux inutilisés, images orphelines et le cache de construction (Docker vous demandera confirmation).', ['docker system prune'], 'WARNING! This will remove: all stopped containers…\nTotal reclaimed space: 1.24GB', DK),
      C('Limiter les ressources', 3, 'Lancez `nginx` en arrière-plan, nommé `web`, limité à **512 Mo** de mémoire (`512m`) et **1** CPU (`--cpus 1`).', ['docker run -d --name web --memory 512m --cpus 1 nginx', 'docker run -d --name web -m 512m --cpus 1 nginx', 'docker run -d --name web --memory=512m --cpus=1 nginx'], '9a8b7c6d5e4f…', DK),
      C('Redémarrage automatique', 3, 'Lancez `nginx` en arrière-plan, nommé `web`, qui **redémarre automatiquement** sauf si on l\'arrête volontairement (politique `unless-stopped`).', ['docker run -d --name web --restart unless-stopped nginx', 'docker run -d --name web --restart=unless-stopped nginx'], '3c4d5e6f7a8b…', DK),
      C('Copier un fichier hors du conteneur', 2, 'Copiez le fichier `/var/log/nginx/access.log` du conteneur `web` vers le dossier courant.', ['docker cp web:/var/log/nginx/access.log .', 'docker container cp web:/var/log/nginx/access.log .'], 'Successfully copied 2.05kB to C:\\projet\\.', DK),
      Q('Image ou conteneur ?', 1, 'Quelle est la différence entre une **image** et un **conteneur** ?', ['Aucune, ce sont deux noms pour la même chose', 'L\'image est un modèle figé (en lecture seule) ; un conteneur est une instance en cours d\'exécution créée à partir d\'une image', 'Le conteneur est le modèle, l\'image est l\'instance', 'Une image ne contient que du code source'], 1, 'Comme une classe et ses objets : une même image peut lancer plusieurs conteneurs, chacun avec sa propre couche modifiable.'),
      Q('Conteneur ou machine virtuelle ?', 1, 'Pourquoi un conteneur démarre-t-il en une seconde alors qu\'une machine virtuelle met une minute ?', ['Parce qu\'il est écrit en Go', 'Parce qu\'il partage le noyau du système hôte au lieu d\'embarquer un système d\'exploitation complet', 'Parce qu\'il n\'a pas de réseau', 'Parce qu\'il n\'a pas de disque'], 1, 'Une VM émule une machine entière avec son propre noyau. Un conteneur est un processus isolé (espaces de noms, cgroups) qui partage le noyau de l\'hôte : plus léger, plus rapide, mais isolation un peu moins forte.'),
      Q('Où sont mes données ?', 2, 'Vous supprimez un conteneur PostgreSQL lancé **sans volume**. Que deviennent les données de la base ?', ['Elles sont conservées dans l\'image', 'Elles sont perdues avec le conteneur', 'Elles sont envoyées sur Docker Hub', 'Elles sont copiées dans le dossier courant'], 1, 'La couche modifiable d\'un conteneur disparaît avec lui. Pour persister des données : un **volume** (`-v pgdata:/var/lib/postgresql/data`) ou un montage de dossier.'),
      Q('localhost dans un conteneur', 2, 'Dans un conteneur `api`, le code se connecte à la base avec l\'adresse `localhost:5432`, mais la base tourne dans un **autre** conteneur `db`. Que se passe-t-il ?', ['Ça marche, localhost désigne la machine hôte', 'La connexion échoue : localhost désigne le conteneur api lui-même ; il faut utiliser `db:5432` sur un réseau commun', 'Docker redirige automatiquement', 'Il faut redémarrer Docker'], 1, 'Chaque conteneur a sa propre interface réseau. Sur un même réseau Docker (ou dans Compose), on se joint par le **nom du service**.'),
      Q('-p 3000:80', 1, 'Avec `-p 3000:80`, quelle adresse ouvrez-vous dans votre navigateur ?', ['http://localhost:80', 'http://localhost:3000', 'http://80:3000', 'http://conteneur:3000'], 1, 'La syntaxe est `hôte:conteneur` : le port 3000 de votre machine est relié au port 80 du conteneur.'),
      Q('latest en production', 2, 'Pourquoi éviter l\'étiquette `:latest` en production ?', ['Elle est payante', 'Elle peut désigner une version différente demain : les déploiements ne sont plus reproductibles', 'Elle est plus lente', 'Elle ne fonctionne pas avec Kubernetes'], 1, 'Fixez une version (`postgres:16.4`, voire un condensé `@sha256:…`) pour que chaque déploiement utilise exactement la même image.'),
    ],
  });

  // =====================================================================
  RD.module({
    id: 'dockerfile', track: 'devops', title: 'Docker — écrire un Dockerfile', lang: 'sim',
    intro: 'Un **Dockerfile** est la recette qui fabrique une image : image de base, fichiers copiés, dépendances, commande de démarrage. Chaque exercice vérifie votre fichier règle par règle.',
    exercises: [
      F('Une application Python', 1, 'Écrivez le Dockerfile d\'une application Python :\n1. partir de `python:3.12-slim` ;\n2. se placer dans `/app` ;\n3. copier `requirements.txt` puis installer les dépendances avec `pip install --no-cache-dir -r requirements.txt` ;\n4. copier le reste du code ;\n5. démarrer avec `python app.py` (forme tableau JSON).', {
        fmt: 'dockerfile', fname: 'Dockerfile', starter: '# Votre Dockerfile\n',
        checks: [
          { re: '^FROM\\s+python:3\\.12-slim\\s*$', label: '`FROM python:3.12-slim`' },
          { re: '^WORKDIR\\s+/app\\s*$', label: '`WORKDIR /app`' },
          { re: '^COPY\\s+requirements\\.txt\\s+\\.(/)?\\s*$', label: 'copie de `requirements.txt` seul, **avant** le reste du code' },
          { re: '^RUN\\s+pip\\s+install\\s+.*-r\\s+requirements\\.txt', label: 'installation des dépendances' },
          { re: 'requirements\\.txt[\\s\\S]*RUN\\s+pip[\\s\\S]*^COPY\\s+\\.\\s+\\.', label: 'le code est copié **après** l\'installation (cache des couches)', why: 'Si le code est copié avant `pip install`, la moindre modification du code relance l\'installation des dépendances.' },
          { re: '^CMD\\s+\\[\\s*"python"\\s*,\\s*"app\\.py"\\s*\\]', label: '`CMD ["python", "app.py"]`' },
        ],
        sol: 'FROM python:3.12-slim\nWORKDIR /app\nCOPY requirements.txt .\nRUN pip install --no-cache-dir -r requirements.txt\nCOPY . .\nCMD ["python", "app.py"]\n',
        explain: 'L\'ordre compte : Docker met en cache chaque couche. En copiant `requirements.txt` seul d\'abord, l\'installation des dépendances n\'est refaite que si ce fichier change.' }),
      F('Une API Node.js', 1, 'Dockerfile d\'une API Node :\n1. `node:20-alpine` ;\n2. dossier `/app` ;\n3. copier `package.json` **et** `package-lock.json` (par exemple `COPY package*.json ./`) ;\n4. installer avec `npm ci` ;\n5. copier le code ;\n6. documenter le port `3000` avec `EXPOSE` ;\n7. démarrer avec `node server.js`.', {
        fmt: 'dockerfile', fname: 'Dockerfile', starter: '',
        checks: [
          { re: '^FROM\\s+node:20-alpine', label: 'image `node:20-alpine`' },
          { re: '^WORKDIR\\s+/app', label: '`WORKDIR /app`' },
          { re: '^COPY\\s+(package\\*\\.json|package\\.json\\s+package-lock\\.json)\\s+\\./?\\s*$', label: 'copie des fichiers `package*.json` d\'abord' },
          { re: '^RUN\\s+npm\\s+ci', label: '`npm ci` (installation exacte selon le fichier de verrouillage)' },
          { re: '^COPY\\s+\\.\\s+\\.', label: 'copie du code' },
          { re: '^EXPOSE\\s+3000', label: '`EXPOSE 3000`' },
          { re: '^CMD\\s+\\[\\s*"node"\\s*,\\s*"server\\.js"\\s*\\]', label: '`CMD ["node", "server.js"]`' },
        ],
        sol: 'FROM node:20-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nEXPOSE 3000\nCMD ["node", "server.js"]\n' }),
      F('Ne pas tourner en root', 2, 'Complétez ce Dockerfile pour que l\'application **ne s\'exécute pas en administrateur** : créez un utilisateur `app` (`RUN adduser -D app` sur Alpine) et basculez dessus avec `USER` **avant** `CMD`.', {
        fmt: 'dockerfile', fname: 'Dockerfile', starter: 'FROM node:20-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\n\nCMD ["node", "server.js"]\n',
        checks: [
          { re: '^RUN\\s+(adduser|addgroup|useradd)', label: 'création d\'un utilisateur' },
          { re: '^USER\\s+app', label: '`USER app`' },
          { re: '^USER\\s+app[\\s\\S]*^CMD', label: '`USER` avant `CMD`' },
        ],
        sol: 'FROM node:20-alpine\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci --omit=dev\nCOPY . .\nRUN adduser -D app\nUSER app\nCMD ["node", "server.js"]\n',
        explain: 'Si un attaquant prend le contrôle de l\'application, il n\'aura que les droits de l\'utilisateur `app`, pas ceux de root dans le conteneur. C\'est une règle de base de sécurité.' }),
      F('Construction en plusieurs étapes (Java)', 3, 'Écrivez un Dockerfile **multi-étapes** pour une application Spring Boot :\n- étape 1 nommée `build`, à partir de `maven:3.9-eclipse-temurin-21`, qui copie le projet dans `/src` et exécute `mvn -q package -DskipTests` ;\n- étape 2 à partir de `eclipse-temurin:21-jre`, qui copie **depuis l\'étape build** le fichier `/src/target/app.jar` vers `/app.jar` ;\n- démarrage : `java -jar /app.jar`.', {
        fmt: 'dockerfile', fname: 'Dockerfile', starter: '',
        checks: [
          { re: '^FROM\\s+maven:3\\.9-eclipse-temurin-21\\s+AS\\s+build', label: 'étape `build` nommée avec `AS build`', flags: 'im' },
          { re: 'RUN\\s+mvn\\s+.*package', label: 'compilation avec Maven' },
          { re: '^FROM\\s+eclipse-temurin:21-jre', label: 'deuxième étape légère (JRE seulement)' },
          { re: '^COPY\\s+--from=build\\s+/src/target/app\\.jar\\s+/app\\.jar', label: '`COPY --from=build` du jar' },
          { re: '^(CMD|ENTRYPOINT)\\s+\\[\\s*"java"\\s*,\\s*"-jar"\\s*,\\s*"/app\\.jar"\\s*\\]', label: 'démarrage `java -jar /app.jar`' },
        ],
        sol: 'FROM maven:3.9-eclipse-temurin-21 AS build\nWORKDIR /src\nCOPY pom.xml .\nRUN mvn -q dependency:go-offline\nCOPY . .\nRUN mvn -q package -DskipTests\n\nFROM eclipse-temurin:21-jre\nCOPY --from=build /src/target/app.jar /app.jar\nEXPOSE 8080\nENTRYPOINT ["java", "-jar", "/app.jar"]\n',
        explain: 'L\'image finale ne contient ni Maven, ni le code source, ni le JDK complet : elle est plus petite (≈ 200 Mo au lieu de 800) et expose moins de failles.' }),
      F('Un front-end statique (React/Angular)', 3, 'Multi-étapes pour une application front :\n- étape `build` depuis `node:20-alpine` : `npm ci` puis `npm run build` (le résultat est dans `/app/dist`) ;\n- étape finale depuis `nginx:alpine` qui copie `/app/dist` vers `/usr/share/nginx/html`.', {
        fmt: 'dockerfile', fname: 'Dockerfile', starter: '',
        checks: [
          { re: '^FROM\\s+node:20-alpine\\s+AS\\s+build', label: 'étape `build` Node' },
          { re: 'RUN\\s+npm\\s+ci', label: '`npm ci`' },
          { re: 'RUN\\s+npm\\s+run\\s+build', label: '`npm run build`' },
          { re: '^FROM\\s+nginx(:[\\w.-]+)?', label: 'étape finale nginx' },
          { re: '^COPY\\s+--from=build\\s+/app/dist/?\\s+/usr/share/nginx/html/?', label: 'copie du site compilé dans nginx' },
        ],
        sol: 'FROM node:20-alpine AS build\nWORKDIR /app\nCOPY package*.json ./\nRUN npm ci\nCOPY . .\nRUN npm run build\n\nFROM nginx:alpine\nCOPY --from=build /app/dist /usr/share/nginx/html\nEXPOSE 80\n' }),
      F('Une API Go minimale', 3, 'Multi-étapes pour Go : compilez dans `golang:1.23` avec `CGO_ENABLED=0 go build -o /serveur .`, puis copiez le binaire dans une image **vide** `scratch` et lancez `/serveur`.', {
        fmt: 'dockerfile', fname: 'Dockerfile', starter: '',
        checks: [
          { re: '^FROM\\s+golang:1\\.23\\S*\\s+AS\\s+\\w+', label: 'étape de compilation Go nommée' },
          { re: 'CGO_ENABLED=0', label: 'binaire statique (`CGO_ENABLED=0`)' },
          { re: 'go\\s+build\\s+.*-o\\s+/serveur', label: '`go build -o /serveur`' },
          { re: '^FROM\\s+scratch', label: 'image finale `scratch`' },
          { re: '^COPY\\s+--from=\\w+\\s+/serveur\\s+/serveur', label: 'copie du binaire' },
          { re: '^(CMD|ENTRYPOINT)\\s+\\[\\s*"/serveur"\\s*\\]', label: 'lancement de `/serveur`' },
        ],
        sol: 'FROM golang:1.23 AS build\nWORKDIR /src\nCOPY . .\nRUN CGO_ENABLED=0 go build -o /serveur .\n\nFROM scratch\nCOPY --from=build /serveur /serveur\nENTRYPOINT ["/serveur"]\n',
        explain: 'Une image `scratch` ne contient **que** votre binaire : quelques Mo, aucune commande système exploitable par un attaquant.' }),
      F('Fichier .dockerignore', 1, 'Écrivez un `.dockerignore` qui exclut du contexte de construction : `node_modules`, `.git`, les fichiers `.env` et le dossier `dist`.', {
        fmt: 'text', fname: '.dockerignore', starter: '',
        checks: [
          { re: '^node_modules/?$', label: '`node_modules`' }, { re: '^\\.git/?$', label: '`.git`' },
          { re: '^\\*?\\.env(\\*|\\.\\*)?$', label: 'les fichiers `.env`' }, { re: '^dist/?$', label: '`dist`' },
        ],
        sol: 'node_modules\n.git\n.env\n*.env\ndist\n',
        explain: 'Sans `.dockerignore`, `COPY . .` envoie tout au démon Docker : construction lente, image énorme, et **secrets** (`.env`) copiés dans l\'image !' }),
      F('Contrôle de santé', 2, 'Ajoutez une instruction `HEALTHCHECK` qui appelle `curl -f http://localhost:8000/health || exit 1` toutes les 30 secondes (`--interval=30s`).', {
        fmt: 'dockerfile', fname: 'Dockerfile', starter: 'FROM python:3.12-slim\nWORKDIR /app\nCOPY . .\nRUN pip install --no-cache-dir -r requirements.txt\n\nCMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]\n',
        checks: [
          { re: '^HEALTHCHECK\\s+.*--interval=30s', label: '`HEALTHCHECK --interval=30s`' },
          { re: '^HEALTHCHECK\\s+.*CMD\\s+curl\\s+-f\\s+http://localhost:8000/health', label: 'appel de `/health` avec `curl -f`' },
        ],
        sol: 'FROM python:3.12-slim\nWORKDIR /app\nCOPY . .\nRUN pip install --no-cache-dir -r requirements.txt\nHEALTHCHECK --interval=30s CMD curl -f http://localhost:8000/health || exit 1\nCMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]\n' }),
      C('Construire l\'image', 1, 'Construisez l\'image à partir du Dockerfile du dossier courant, avec le nom `monapp` et l\'étiquette `1.0`.', ['docker build -t monapp:1.0 .', 'docker build --tag monapp:1.0 .', 'docker image build -t monapp:1.0 .'], '[+] Building 12.3s (10/10) FINISHED\n => naming to docker.io/library/monapp:1.0', DK),
      C('Construire depuis un autre fichier', 2, 'Construisez l\'image `monapp:dev` en utilisant le fichier `Dockerfile.dev` (dossier courant comme contexte).', ['docker build -f Dockerfile.dev -t monapp:dev .', 'docker build -t monapp:dev -f Dockerfile.dev .'], '[+] Building 8.1s (9/9) FINISHED', DK),
      C('Étiqueter pour un registre', 2, 'Ajoutez à l\'image `monapp:1.0` l\'étiquette `ghcr.io/awa/monapp:1.0` (pour la publier sur le registre GitHub).', ['docker tag monapp:1.0 ghcr.io/awa/monapp:1.0', 'docker image tag monapp:1.0 ghcr.io/awa/monapp:1.0'], '', DK),
      C('Publier l\'image', 2, 'Envoyez l\'image `ghcr.io/awa/monapp:1.0` sur le registre.', ['docker push ghcr.io/awa/monapp:1.0', 'docker image push ghcr.io/awa/monapp:1.0'], 'The push refers to repository [ghcr.io/awa/monapp]\n1.0: digest: sha256:4f2a… size: 1784', DK),
      C('Historique des couches', 3, 'Affichez les couches qui composent l\'image `monapp:1.0` (et leur taille).', ['docker history monapp:1.0', 'docker image history monapp:1.0'], 'IMAGE          CREATED BY                                      SIZE\n7d8e9f0a1b2c   CMD ["python" "app.py"]                         0B\n<missing>      COPY . .                                        24kB\n<missing>      RUN pip install --no-cache-dir -r requirements  48MB', DK),
      Q('CMD ou RUN ?', 1, 'Quelle est la différence entre `RUN` et `CMD` ?', ['Aucune', '`RUN` s\'exécute pendant la **construction** de l\'image ; `CMD` définit la commande lancée au **démarrage** du conteneur', '`CMD` s\'exécute pendant la construction', '`RUN` n\'existe que sous Windows'], 1, '`RUN apt-get install …` crée une couche de l\'image. `CMD ["python", "app.py"]` est ce qui tourne quand on fait `docker run`.'),
      Q('COPY ou ADD ?', 2, 'Pourquoi préfère-t-on `COPY` à `ADD` ?', ['`ADD` est obsolète et ne marche plus', '`COPY` fait simplement une copie ; `ADD` a des comportements implicites (télécharger une URL, décompresser une archive) qui surprennent', '`COPY` est plus rapide', 'Aucune raison'], 1, 'Règle : `COPY` par défaut, `ADD` seulement si on veut explicitement extraire une archive locale.'),
      Q('Secrets dans une image', 2, 'Un Dockerfile contient `ENV DB_PASSWORD=MonSecret123`. Quel est le problème ?', ['Aucun', 'Le mot de passe est gravé dans l\'image : toute personne qui récupère l\'image peut le lire (`docker history`, `docker inspect`)', 'ENV ne fonctionne pas avec les mots de passe', 'L\'image sera plus lourde'], 1, 'Les secrets se passent à l\'**exécution** (variables d\'environnement, fichiers montés, gestionnaire de secrets), jamais dans l\'image ni dans Git.'),
      Q('Ordre des instructions', 2, 'Vous modifiez une ligne de votre code Python. Avec ce Dockerfile, que se passe-t-il au `docker build` suivant ?\n\n´´´dockerfile\nFROM python:3.12-slim\nCOPY . /app\nRUN pip install -r /app/requirements.txt\n´´´', ['Seule la couche du code est reconstruite', 'Le cache est invalidé dès `COPY . /app` : les dépendances sont **réinstallées** à chaque modification du code', 'Rien n\'est reconstruit', 'La construction échoue'], 1, 'Copiez d\'abord le fichier de dépendances, installez, puis copiez le code : les dépendances restent en cache tant qu\'elles ne changent pas.'),
      Q('Taille d\'image', 2, 'Quelle image de base donne généralement l\'image la plus légère pour une application Python ?', ['python:3.12 (Debian complète)', 'python:3.12-slim', 'ubuntu:24.04 puis installation de Python', 'Toutes pèsent pareil'], 1, '`-slim` retire les outils de compilation et la documentation. `-alpine` est encore plus petite mais pose parfois des problèmes de compatibilité (musl) avec des bibliothèques compilées.'),
    ],
  });

  // =====================================================================
  RD.module({
    id: 'compose', track: 'devops', title: 'Docker Compose — plusieurs services', lang: 'sim',
    intro: 'Une vraie application, c\'est souvent une API + une base de données + un cache. **Docker Compose** décrit tout cela dans un seul fichier `compose.yaml` et le lance d\'une commande.',
    exercises: [
      F('Une API et sa base PostgreSQL', 2, 'Écrivez un `compose.yaml` avec deux services :\n- `db` : image `postgres:16`, variables `POSTGRES_USER=app`, `POSTGRES_PASSWORD=secret`, `POSTGRES_DB=boutique`, volume nommé `pgdata` sur `/var/lib/postgresql/data` ;\n- `api` : construit depuis le dossier courant (`build: .`), port `8000:8000`, variable `DATABASE_URL=postgresql://app:secret@db:5432/boutique`, et qui **dépend** de `db`.\n\nDéclarez le volume `pgdata` en bas du fichier.', {
        fmt: 'yaml', fname: 'compose.yaml', starter: 'services:\n  db:\n    \n  api:\n    \n',
        checks: [
          { re: '^services:', label: 'clé `services`' },
          { re: '^\\s+db:\\s*$[\\s\\S]*image:\\s*postgres:16', label: 'service `db` avec `postgres:16`' },
          { re: 'POSTGRES_PASSWORD[:=]\\s*"?secret', label: 'mot de passe de la base' },
          { re: 'POSTGRES_DB[:=]\\s*"?boutique', label: 'base `boutique`' },
          { re: '-\\s*"?pgdata:/var/lib/postgresql/data', label: 'volume `pgdata` monté' },
          { re: '^\\s+api:\\s*$[\\s\\S]*build:\\s*\\.', label: 'service `api` construit avec `build: .`' },
          { re: '-\\s*"?8000:8000', label: 'port 8000 publié' },
          { re: '@db:5432/boutique', label: 'l\'API joint la base par le **nom du service** `db`', why: 'Dans Compose, les services se joignent par leur nom : `db`, pas `localhost`.' },
          { re: 'depends_on:', label: '`depends_on` vers `db`' },
          { re: '^volumes:\\s*$[\\s\\S]*^\\s+pgdata:', label: 'volume `pgdata` déclaré' },
        ],
        sol: 'services:\n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_USER: app\n      POSTGRES_PASSWORD: secret\n      POSTGRES_DB: boutique\n    volumes:\n      - pgdata:/var/lib/postgresql/data\n\n  api:\n    build: .\n    ports:\n      - "8000:8000"\n    environment:\n      DATABASE_URL: postgresql://app:secret@db:5432/boutique\n    depends_on:\n      - db\n\nvolumes:\n  pgdata:\n' }),
      F('MySQL avec script d\'initialisation', 2, 'Service unique `mysql` : image `mysql:8.4`, variables `MYSQL_ROOT_PASSWORD=root` et `MYSQL_DATABASE=ecole`, port `3306:3306`, et montez le dossier local `./init` sur `/docker-entrypoint-initdb.d` : les fichiers `.sql` qu\'il contient sont **exécutés automatiquement** à la première création de la base.', {
        fmt: 'yaml', fname: 'compose.yaml', starter: 'services:\n  mysql:\n    \n',
        checks: [
          { re: 'image:\\s*mysql:8\\.4', label: 'image `mysql:8.4`' },
          { re: 'MYSQL_ROOT_PASSWORD[:=]\\s*"?root', label: 'mot de passe root' },
          { re: 'MYSQL_DATABASE[:=]\\s*"?ecole', label: 'base `ecole` créée au démarrage' },
          { re: '-\\s*"?3306:3306', label: 'port 3306' },
          { re: '-\\s*"?\\./init:/docker-entrypoint-initdb\\.d', label: 'scripts d\'initialisation montés' },
        ],
        sol: 'services:\n  mysql:\n    image: mysql:8.4\n    environment:\n      MYSQL_ROOT_PASSWORD: root\n      MYSQL_DATABASE: ecole\n    ports:\n      - "3306:3306"\n    volumes:\n      - ./init:/docker-entrypoint-initdb.d\n      - mysqldata:/var/lib/mysql\n\nvolumes:\n  mysqldata:\n',
        explain: 'Même mécanisme pour PostgreSQL. Attention : ces scripts ne s\'exécutent que si le volume de données est **vide** (première initialisation).' }),
      F('Attendre que la base soit prête', 3, 'Améliorez ce fichier : ajoutez à `db` un `healthcheck` qui lance `pg_isready -U app` toutes les 5 secondes (`interval: 5s`), et faites dépendre `api` de `db` avec la **condition** `service_healthy`.', {
        fmt: 'yaml', fname: 'compose.yaml', starter: 'services:\n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_USER: app\n      POSTGRES_PASSWORD: secret\n\n  api:\n    build: .\n    depends_on:\n      - db\n',
        checks: [
          { re: 'healthcheck:', label: 'bloc `healthcheck`' },
          { re: 'test:.*pg_isready.*-U\\s*"?,?\\s*"?app', label: 'test avec `pg_isready -U app`' },
          { re: 'interval:\\s*5s', label: '`interval: 5s`' },
          { re: 'depends_on:\\s*\\n\\s+db:\\s*\\n\\s+condition:\\s*service_healthy', label: '`depends_on` avec `condition: service_healthy`' },
        ],
        sol: 'services:\n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_USER: app\n      POSTGRES_PASSWORD: secret\n    healthcheck:\n      test: ["CMD-SHELL", "pg_isready -U app"]\n      interval: 5s\n      retries: 10\n\n  api:\n    build: .\n    depends_on:\n      db:\n        condition: service_healthy\n',
        explain: 'Un simple `depends_on` attend que le conteneur **démarre**, pas que PostgreSQL soit **prêt** à accepter des connexions. Sans healthcheck, l\'API plante souvent au premier lancement.' }),
      F('Pile complète : web, API, base, cache', 3, 'Écrivez un `compose.yaml` avec quatre services :\n- `web` : image `nginx:alpine`, port `80:80`, dépend de `api` ;\n- `api` : `build: ./api`, variable `REDIS_URL=redis://cache:6379` ;\n- `db` : `postgres:16` avec volume nommé `pgdata` ;\n- `cache` : `redis:7-alpine`.\n\nSeul `web` publie un port : la base et le cache ne sont **pas exposés** sur la machine hôte.', {
        fmt: 'yaml', fname: 'compose.yaml', starter: 'services:\n',
        checks: [
          { re: '^\\s+web:[\\s\\S]*image:\\s*nginx', label: 'service `web` nginx' },
          { re: '-\\s*"?80:80', label: 'port 80 publié' },
          { re: 'build:\\s*\\./api', label: '`api` construit depuis `./api`' },
          { re: 'redis://cache:6379', label: 'l\'API joint Redis par le nom `cache`' },
          { re: 'image:\\s*postgres:16', label: 'base PostgreSQL' },
          { re: 'image:\\s*redis:7', label: 'cache Redis' },
          { re: '5432:5432|6379:6379', not: true, label: 'base et cache **non exposés** à l\'extérieur', why: 'Publier les ports de la base sur l\'hôte n\'est pas nécessaire (les services se parlent par le réseau interne) et augmente la surface d\'attaque.' },
          { re: '^volumes:[\\s\\S]*pgdata:', label: 'volume `pgdata` déclaré' },
        ],
        sol: 'services:\n  web:\n    image: nginx:alpine\n    ports:\n      - "80:80"\n    depends_on:\n      - api\n  api:\n    build: ./api\n    environment:\n      DATABASE_URL: postgresql://app:secret@db:5432/app\n      REDIS_URL: redis://cache:6379\n    depends_on:\n      - db\n      - cache\n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_USER: app\n      POSTGRES_PASSWORD: secret\n    volumes:\n      - pgdata:/var/lib/postgresql/data\n  cache:\n    image: redis:7-alpine\n\nvolumes:\n  pgdata:\n' }),
      F('Variables dans un fichier .env', 2, 'Remplacez le mot de passe écrit en dur par une **variable** lue depuis le fichier `.env` : `POSTGRES_PASSWORD: ${DB_PASSWORD}`.', {
        fmt: 'yaml', fname: 'compose.yaml', starter: 'services:\n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_PASSWORD: secret\n',
        checks: [
          { re: 'POSTGRES_PASSWORD:\\s*"?\\$\\{DB_PASSWORD\\}', label: 'mot de passe lu depuis `${DB_PASSWORD}`' },
          { re: 'POSTGRES_PASSWORD:\\s*secret', not: true, label: 'plus de mot de passe en clair dans le fichier' },
        ],
        sol: 'services:\n  db:\n    image: postgres:16\n    environment:\n      POSTGRES_PASSWORD: ${DB_PASSWORD}\n',
        explain: 'Le fichier `.env` (contenant `DB_PASSWORD=...`) est lu automatiquement par Compose. Ajoutez `.env` au `.gitignore` et fournissez un `.env.example` sans vraies valeurs.' }),
      C('Tout démarrer', 1, 'Démarrez tous les services du `compose.yaml` **en arrière-plan**.', ['docker compose up -d', 'docker compose up --detach'], '[+] Running 3/3\n ✔ Network projet_default  Created\n ✔ Container projet-db-1   Started\n ✔ Container projet-api-1  Started', DK),
      C('Reconstruire et démarrer', 2, 'Démarrez en arrière-plan en **reconstruisant** les images (après une modification du code).', ['docker compose up -d --build', 'docker compose up --build -d'], '[+] Building 6.2s\n[+] Running 2/2', DK),
      C('État des services', 1, 'Affichez l\'état des services du projet Compose.', ['docker compose ps'], 'NAME           SERVICE   STATUS                   PORTS\nprojet-api-1   api       Up 2 minutes             0.0.0.0:8000->8000/tcp\nprojet-db-1    db        Up 2 minutes (healthy)   5432/tcp', DK),
      C('Journaux d\'un service', 1, 'Suivez en continu les journaux du service `api`.', ['docker compose logs -f api', 'docker compose logs --follow api'], 'api-1  | INFO:     Application startup complete.', DK),
      C('Commande dans un service', 2, 'Lancez les migrations de base de données dans le service `api` : commande `python manage.py migrate`.', ['docker compose exec api python manage.py migrate'], 'Operations to perform:\n  Apply all migrations: admin, auth, boutique\nRunning migrations:\n  Applying boutique.0001_initial... OK', DK),
      C('Tout arrêter', 1, 'Arrêtez et supprimez les conteneurs et le réseau du projet (les volumes sont conservés).', ['docker compose down'], '[+] Running 3/3\n ✔ Container projet-api-1  Removed\n ✔ Container projet-db-1   Removed\n ✔ Network projet_default  Removed', DK),
      C('Repartir de zéro', 2, 'Arrêtez tout **et supprimez aussi les volumes** (la base de données sera vidée !).', ['docker compose down -v', 'docker compose down --volumes'], '[+] Running 4/4\n ✔ Volume projet_pgdata  Removed', DK),
      C('Plusieurs instances', 3, 'Lancez en arrière-plan avec **3 instances** du service `worker`.', ['docker compose up -d --scale worker=3'], '[+] Running 5/5\n ✔ Container projet-worker-1  Started\n ✔ Container projet-worker-2  Started\n ✔ Container projet-worker-3  Started', DK),
      Q('Fichier de production', 3, 'Comment utiliser un fichier `compose.prod.yaml` qui **surcharge** quelques réglages du fichier principal ?', ['`docker compose up compose.prod.yaml`', '`docker compose -f compose.yaml -f compose.prod.yaml up -d`', 'Il faut fusionner les fichiers à la main', 'Ce n\'est pas possible'], 1, 'Les fichiers passés avec `-f` sont fusionnés dans l\'ordre : le dernier l\'emporte.'),
      Q('Compose en production ?', 3, 'Compose suffit-il pour la production ?', ['Jamais', 'Pour une petite application sur un seul serveur, oui ; pour plusieurs serveurs, la haute disponibilité et la mise à l\'échelle automatique, on passe à Kubernetes (ou un service managé)', 'Toujours, Kubernetes est inutile', 'Seulement sous Windows'], 1, 'Beaucoup de projets tournent très bien avec Compose sur un VPS. Kubernetes devient utile quand il faut répartir sur un cluster.'),
    ],
  });

  // =====================================================================
  RD.module({
    id: 'docker-sql', track: 'devops', title: 'Bases de données SQL sous Docker', lang: 'sim',
    intro: 'Lancer PostgreSQL ou MySQL en une commande, s\'y connecter, importer, sauvegarder et restaurer : le quotidien d\'un développeur backend.',
    exercises: [
      C('PostgreSQL en une commande', 1, 'Lancez en arrière-plan un conteneur `pg` (`postgres:16`), mot de passe `secret`, port `5432:5432`, volume nommé `pgdata` sur `/var/lib/postgresql/data`.', ['docker run -d --name pg -e POSTGRES_PASSWORD=secret -p 5432:5432 -v pgdata:/var/lib/postgresql/data postgres:16'], 'b7c8d9e0f1a2…  → PostgreSQL écoute sur localhost:5432 (utilisateur postgres)', DK),
      C('Ouvrir la console psql', 1, 'Ouvrez la console `psql` dans le conteneur `pg`, avec l\'utilisateur `postgres`.', ['docker exec -it pg psql -U postgres', 'docker exec -ti pg psql -U postgres'], 'psql (16.4)\nType "help" for help.\n\npostgres=#', DK),
      C('Créer une base', 2, 'Sans ouvrir de console, exécutez dans le conteneur `pg` : `psql -U postgres -c "CREATE DATABASE boutique"`.', ['docker exec pg psql -U postgres -c "CREATE DATABASE boutique"', 'docker exec pg psql -c "CREATE DATABASE boutique" -U postgres'], 'CREATE DATABASE', DK),
      C('Se connecter à une base précise', 2, 'Ouvrez `psql` interactif dans `pg` avec l\'utilisateur `postgres` sur la base `boutique`.', ['docker exec -it pg psql -U postgres -d boutique', 'docker exec -it pg psql -d boutique -U postgres'], 'boutique=#', DK),
      C('Lister les tables (dans psql)', 1, 'Vous êtes dans la console `psql`. Quelle méta-commande liste les tables de la base courante ?', ['\\dt'], '          List of relations\n Schema |   Name    | Type  |  Owner\n--------+-----------+-------+----------\n public | clients   | table | postgres\n public | commandes | table | postgres', { shell: 'psql', prompt: 'boutique=#' }),
      C('Décrire une table (dans psql)', 1, 'Dans `psql`, affichez la structure de la table `clients`.', ['\\d clients'], '                Table "public.clients"\n Column |  Type   | Nullable |               Default\n--------+---------+----------+-------------------------------------\n id     | integer | not null | nextval(\'clients_id_seq\'::regclass)\n nom    | text    | not null |', { shell: 'psql', prompt: 'boutique=#' }),
      C('Lister les bases (dans psql)', 1, 'Dans `psql`, listez toutes les bases de données.', ['\\l', '\\list'], '   Name    |  Owner   | Encoding\n-----------+----------+----------\n boutique  | postgres | UTF8\n postgres  | postgres | UTF8', { shell: 'psql', prompt: 'postgres=#' }),
      C('Sauvegarder une base', 2, 'Sauvegardez la base `boutique` dans un fichier SQL : dans le conteneur `pg`, exécutez `pg_dump -U postgres -d boutique -f /tmp/boutique.sql`.', ['docker exec pg pg_dump -U postgres -d boutique -f /tmp/boutique.sql', 'docker exec pg pg_dump -d boutique -U postgres -f /tmp/boutique.sql', 'docker exec pg pg_dump -U postgres -f /tmp/boutique.sql -d boutique'], '', DK),
      C('Récupérer la sauvegarde', 2, 'Copiez `/tmp/boutique.sql` du conteneur `pg` vers le dossier courant.', ['docker cp pg:/tmp/boutique.sql .', 'docker cp pg:/tmp/boutique.sql ./boutique.sql'], 'Successfully copied 48.1kB to C:\\projet\\.', DK),
      C('Importer un script SQL', 3, 'Le fichier `schema.sql` a été copié dans le conteneur `pg` à `/tmp/schema.sql`. Exécutez-le sur la base `boutique` avec `psql` (option `-f`).', ['docker exec pg psql -U postgres -d boutique -f /tmp/schema.sql', 'docker exec pg psql -d boutique -U postgres -f /tmp/schema.sql'], 'CREATE TABLE\nCREATE TABLE\nINSERT 0 25', DK),
      C('MySQL en une commande', 1, 'Lancez en arrière-plan un conteneur `mysql` (`mysql:8.4`), mot de passe root `root` (`MYSQL_ROOT_PASSWORD`), base `ecole` (`MYSQL_DATABASE`), port `3306:3306`.', ['docker run -d --name mysql -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=ecole -p 3306:3306 mysql:8.4'], 'd4e5f6a7b8c9…', DK),
      C('Requête MySQL ponctuelle', 2, 'Dans le conteneur `mysql`, exécutez avec le client `mysql` (utilisateur `root`, base `ecole`) la requête `SHOW TABLES` (option `-e`). On suppose le mot de passe fourni par la variable `MYSQL_PWD`.', ['docker exec mysql mysql -u root -D ecole -e "SHOW TABLES"', 'docker exec mysql mysql -u root -e "SHOW TABLES" -D ecole', 'docker exec mysql mysql -D ecole -u root -e "SHOW TABLES"'], '+-----------------+\n| Tables_in_ecole |\n+-----------------+\n| eleves          |\n| notes           |\n+-----------------+', DK),
      C('Adminer : une interface web', 2, 'Lancez l\'interface web `adminer` (image `adminer`) en arrière-plan, nommée `adminer`, port `8081:8080`, sur le même réseau `reseau-app` que vos bases.', ['docker run -d --name adminer -p 8081:8080 --network reseau-app adminer'], '→ http://localhost:8081 : choisissez le système, le serveur (nom du conteneur), l\'utilisateur et le mot de passe.', DK),
      Q('Chaîne de connexion', 2, 'Votre application tourne **sur votre machine** (pas dans Docker) et la base dans le conteneur `pg` lancé avec `-p 5432:5432`. Quelle adresse utiliser ?', ['postgresql://postgres:secret@pg:5432/boutique', 'postgresql://postgres:secret@localhost:5432/boutique', 'postgresql://pg/boutique', 'http://localhost:5432'], 1, 'Depuis l\'hôte, on passe par le port publié sur `localhost`. Le nom `pg` n\'est résolu qu\'**entre conteneurs** du même réseau.'),
      Q('Volume ou dossier monté pour une base ?', 2, 'Pour les données de PostgreSQL sous Windows/macOS, que privilégier ?', ['Un dossier monté (`-v ./data:/var/lib/postgresql/data`)', 'Un volume nommé (`-v pgdata:/var/lib/postgresql/data`)', 'Aucun des deux', 'Une variable d\'environnement'], 1, 'Les volumes nommés sont gérés par Docker, plus rapides et évitent les problèmes de droits des systèmes de fichiers partagés.'),
      Q('Sauvegarde cohérente', 3, 'Copier à chaud le dossier `/var/lib/postgresql/data` est-il une bonne sauvegarde ?', ['Oui, c\'est la méthode recommandée', 'Non : les fichiers peuvent être dans un état incohérent pendant l\'écriture ; utilisez `pg_dump` (logique) ou les outils de sauvegarde physique de PostgreSQL', 'Oui si on compresse', 'Oui sous Linux uniquement'], 1, '`pg_dump` produit une image cohérente (dans une transaction) même pendant que l\'application écrit.'),
    ],
  });

  // =====================================================================
  RD.module({
    id: 'git', track: 'devops', title: 'Git — versionner et collaborer', lang: 'sim',
    intro: 'Git enregistre l\'historique de votre code et permet de travailler à plusieurs sans se marcher dessus. Terminal simulé.',
    exercises: [
      C('Se présenter à Git', 1, 'Configurez votre nom **globalement** : `Awa Diop`.', ['git config --global user.name "Awa Diop"'], '', GT),
      C('Configurer son e-mail', 1, 'Configurez globalement l\'e-mail `awa@exemple.fr`.', ['git config --global user.email "awa@exemple.fr"', 'git config --global user.email awa@exemple.fr'], '', GT),
      C('Créer un dépôt', 1, 'Transformez le dossier courant en dépôt Git.', ['git init'], 'Initialized empty Git repository in C:/projet/.git/', GT),
      C('Où en suis-je ?', 1, 'Affichez l\'état du dépôt : fichiers modifiés, ajoutés, non suivis.', ['git status'], 'On branch main\nChanges not staged for commit:\n  modified:   app.py\nUntracked files:\n  README.md', GT),
      C('Préparer un fichier', 1, 'Ajoutez `app.py` à la zone de préparation (*staging*).', ['git add app.py'], '', GT),
      C('Tout préparer', 1, 'Ajoutez **tous** les changements du dossier courant.', ['git add .', 'git add -A', 'git add --all'], '', GT),
      C('Valider (commit)', 1, 'Validez avec le message exact `Ajoute la page de connexion`.', ['git commit -m "Ajoute la page de connexion"', 'git commit --message "Ajoute la page de connexion"'], '[main 3f2a1b9] Ajoute la page de connexion\n 2 files changed, 48 insertions(+)', GT),
      C('Historique', 1, 'Affichez l\'historique sur **une ligne par commit**.', ['git log --oneline'], '3f2a1b9 (HEAD -> main) Ajoute la page de connexion\n8c7d6e5 Initialise le projet', GT),
      C('Voir les modifications', 1, 'Affichez les différences entre vos fichiers et la dernière version préparée.', ['git diff'], 'diff --git a/app.py b/app.py\n-    return "Bonjour"\n+    return "Bienvenue"', GT),
      C('Créer une branche et y aller', 1, 'Créez la branche `feature/panier` et basculez dessus en une commande.', ['git switch -c feature/panier', 'git checkout -b feature/panier'], 'Switched to a new branch \'feature/panier\'', GT),
      C('Changer de branche', 1, 'Revenez sur la branche `main`.', ['git switch main', 'git checkout main'], 'Switched to branch \'main\'', GT),
      C('Lister les branches', 1, 'Listez les branches locales.', ['git branch'], '  feature/panier\n* main', GT),
      C('Fusionner', 2, 'Vous êtes sur `main`. Fusionnez la branche `feature/panier` dans `main`.', ['git merge feature/panier'], 'Updating 3f2a1b9..a1b2c3d\nFast-forward\n panier.py | 62 ++++++++', GT),
      C('Supprimer une branche fusionnée', 2, 'Supprimez la branche locale `feature/panier`, déjà fusionnée.', ['git branch -d feature/panier', 'git branch --delete feature/panier'], 'Deleted branch feature/panier (was a1b2c3d).', GT),
      C('Relier un dépôt distant', 2, 'Ajoutez le dépôt distant `origin` à l\'adresse `https://github.com/awa/boutique.git`.', ['git remote add origin https://github.com/awa/boutique.git'], '', GT),
      C('Premier envoi', 2, 'Envoyez la branche `main` sur `origin` et définissez-la comme branche suivie (option `-u`).', ['git push -u origin main', 'git push --set-upstream origin main'], 'To https://github.com/awa/boutique.git\n * [new branch]      main -> main\nbranch \'main\' set up to track \'origin/main\'.', GT),
      C('Récupérer les nouveautés', 1, 'Récupérez et intégrez les modifications de vos collègues sur la branche courante.', ['git pull'], 'Updating a1b2c3d..f9e8d7c\nFast-forward\n README.md | 4 ++--', GT),
      C('Cloner un projet', 1, 'Copiez le dépôt `https://github.com/awa/boutique.git` sur votre machine.', ['git clone https://github.com/awa/boutique.git'], 'Cloning into \'boutique\'...\nReceiving objects: 100% (214/214), done.', GT),
      C('Mettre de côté', 2, 'Mettez temporairement de côté vos modifications non validées (pour changer de branche en urgence).', ['git stash', 'git stash push'], 'Saved working directory and index state WIP on main: a1b2c3d Ajoute le panier', GT),
      C('Reprendre ce qui était de côté', 2, 'Réappliquez les modifications mises de côté et retirez-les de la réserve.', ['git stash pop'], 'On branch main\nChanges not staged for commit:\n  modified:   app.py\nDropped refs/stash@{0}', GT),
      C('Retirer de la préparation', 2, 'Vous avez fait `git add secret.txt` par erreur. Retirez-le de la zone de préparation **sans** perdre son contenu.', ['git restore --staged secret.txt', 'git reset secret.txt', 'git reset HEAD secret.txt'], '', GT),
      C('Annuler les modifications d\'un fichier', 2, 'Abandonnez les modifications non validées de `app.py` (retour à la dernière version validée).', ['git restore app.py', 'git checkout -- app.py'], '', GT),
      C('Corriger le dernier message', 2, 'Le dernier commit (pas encore envoyé) a une faute. Remplacez son message par `Corrige le calcul de la TVA`.', ['git commit --amend -m "Corrige le calcul de la TVA"'], '[main 7e6d5c4] Corrige le calcul de la TVA', GT),
      C('Annuler un commit publié', 3, 'Le commit `7e6d5c4` est déjà sur le serveur et introduit un bogue. Créez un **nouveau commit** qui annule ses effets (sans réécrire l\'historique).', ['git revert 7e6d5c4'], '[main 2b3c4d5] Revert "Corrige le calcul de la TVA"', GT),
      C('Étiqueter une version', 2, 'Créez l\'étiquette annotée `v1.0.0` avec le message `Première version`.', ['git tag -a v1.0.0 -m "Première version"'], '', GT),
      C('Qui a écrit cette ligne ?', 3, 'Affichez, pour chaque ligne de `panier.py`, le dernier commit et l\'auteur qui l\'a modifiée.', ['git blame panier.py'], 'a1b2c3d (Awa Diop 2026-11-30 14:02:11) def total(self):\nf9e8d7c (Léo Martin 2026-12-02 09:15:40)     return sum(l.prix for l in self.lignes)', GT),
      C('Rebaser sa branche', 3, 'Vous êtes sur `feature/paiement`. Rejouez vos commits **par-dessus** la dernière version de `main` (historique linéaire).', ['git rebase main'], 'Successfully rebased and updated refs/heads/feature/paiement.', GT),
      F('Le fichier .gitignore', 1, 'Écrivez un `.gitignore` pour un projet Python : ignorez l\'environnement virtuel `.venv/`, le dossier `__pycache__/`, les fichiers `.env` et les fichiers `*.log`.', {
        fmt: 'text', fname: '.gitignore', starter: '',
        checks: [
          { re: '^/?\\.venv/?$', label: '`.venv/`' }, { re: '^/?__pycache__/?$', label: '`__pycache__/`' },
          { re: '^\\.env$', label: '`.env` (les secrets ne vont jamais dans Git !)' }, { re: '^\\*\\.log$', label: '`*.log`' },
        ],
        sol: '.venv/\n__pycache__/\n.env\n*.log\n' }),
      Q('Conflit de fusion', 2, 'Git affiche `CONFLICT (content): Merge conflict in app.py`. Que faire ?', ['Supprimer le dépôt et recloner', 'Ouvrir `app.py`, choisir le bon contenu entre les marqueurs `<<<<<<<`, `=======`, `>>>>>>>`, les retirer, puis `git add app.py` et `git commit`', 'Lancer `git push --force`', 'Attendre que Git résolve seul'], 1, 'Un conflit survient quand deux branches modifient les mêmes lignes. C\'est à un humain de décider.'),
      Q('push --force', 3, 'Pourquoi `git push --force` sur une branche partagée est-il dangereux ?', ['Il est lent', 'Il remplace l\'historique distant : les commits de vos collègues peuvent disparaître', 'Il supprime le dépôt', 'Il est interdit par Git'], 1, 'Si vous devez réécrire, préférez `--force-with-lease`, qui refuse si quelqu\'un a poussé entre-temps, et ne le faites jamais sur `main`.'),
      Q('Un bon message de commit', 1, 'Lequel est le meilleur message de commit ?', ['`modif`', '`Corrige l\'arrondi du total TTC quand la remise dépasse 50 %`', '`wip wip wip`', '`fichiers`'], 1, 'Un bon message dit **quoi** et **pourquoi**, au présent ou à l\'impératif. Beaucoup d\'équipes utilisent les *Conventional Commits* : `fix: …`, `feat: …`.'),
      Q('Pull request', 2, 'À quoi sert une *pull request* (ou *merge request*) ?', ['À télécharger le code', 'À proposer la fusion d\'une branche, avec revue de code et exécution automatique des tests avant d\'intégrer', 'À supprimer une branche', 'À créer un dépôt'], 1, 'C\'est le cœur du travail en équipe : discussion, relecture, CI verte, puis fusion.'),
      Q('Les trois zones', 1, 'Dans quel ordre un changement traverse-t-il les zones de Git ?', ['dépôt → préparation → dossier de travail', 'dossier de travail → zone de préparation (`git add`) → historique local (`git commit`) → dépôt distant (`git push`)', 'commit → add → push', 'push → commit → add'], 1, 'La zone de préparation permet de choisir précisément ce qui ira dans le prochain commit.'),
    ],
  });

  // =====================================================================
  RD.module({
    id: 'linux', track: 'devops', title: 'Linux & terminal', lang: 'sim',
    intro: 'Plus de 90 % des serveurs tournent sous Linux. Se déplacer, manipuler des fichiers, gérer les droits, les processus, le réseau : en terminal simulé.',
    exercises: [
      C('Où suis-je ?', 1, 'Affichez le dossier courant.', ['pwd'], '/home/awa', SH),
      C('Lister les fichiers', 1, 'Listez **tous** les fichiers (y compris cachés) en format **détaillé**.', ['ls -la', 'ls -al', 'ls -l -a', 'ls -a -l'], 'drwxr-xr-x 5 awa awa 4096 déc.  7 10:02 .\n-rw-r--r-- 1 awa awa  220 déc.  1 09:00 .bashrc\ndrwxr-xr-x 2 awa awa 4096 déc.  7 10:02 projet', SH),
      C('Se déplacer', 1, 'Allez dans le dossier `/var/log`.', ['cd /var/log'], '', SH),
      C('Revenir au dossier personnel', 1, 'Revenez à votre dossier personnel (le plus court possible).', ['cd', 'cd ~'], '', SH),
      C('Créer des dossiers', 1, 'Créez `projet/src/api` en une commande, **y compris les dossiers parents** manquants.', ['mkdir -p projet/src/api'], '', SH),
      C('Créer un fichier vide', 1, 'Créez le fichier vide `notes.txt`.', ['touch notes.txt'], '', SH),
      C('Afficher un fichier', 1, 'Affichez le contenu de `config.ini`.', ['cat config.ini'], '[serveur]\nport = 8080', SH),
      C('Fin d\'un journal', 1, 'Affichez les **20 dernières lignes** de `/var/log/syslog`.', ['tail -n 20 /var/log/syslog'], 'Dec  7 10:15:01 serveur CRON[1234]: (root) CMD (run-parts /etc/cron.hourly)', SH),
      C('Suivre un journal', 2, 'Suivez en direct `/var/log/nginx/access.log`.', ['tail -f /var/log/nginx/access.log'], '203.0.113.7 - - [07/Dec/2026:10:16:22] "GET /api/produits HTTP/1.1" 200 1532', SH),
      C('Copier un dossier', 1, 'Copiez le dossier `site` (et tout son contenu) vers `site-sauvegarde`.', ['cp -r site site-sauvegarde', 'cp -R site site-sauvegarde'], '', SH),
      C('Renommer', 1, 'Renommez `brouillon.txt` en `final.txt`.', ['mv brouillon.txt final.txt'], '', SH),
      C('Supprimer un dossier', 2, 'Supprimez le dossier `tmp` et tout son contenu (attention, irréversible !).', ['rm -r tmp', 'rm -rf tmp', 'rm -R tmp'], '', SH),
      C('Chercher dans les fichiers', 2, 'Cherchez **récursivement** le mot `TODO` dans le dossier `src`, en affichant les **numéros de ligne**.', ['grep -rn TODO src', 'grep -nr TODO src', 'grep -r -n TODO src', 'grep -rn "TODO" src', 'grep -rn TODO src/'], 'src/api/routes.py:42:    # TODO: vérifier les droits\nsrc/app.py:7:# TODO: lire la config', SH),
      C('Trouver des fichiers', 2, 'Trouvez dans `/var/log` tous les fichiers dont le nom se termine par `.log`.', ['find /var/log -name "*.log"', 'find /var/log -name *.log', 'find /var/log -type f -name "*.log"'], '/var/log/nginx/access.log\n/var/log/nginx/error.log\n/var/log/dpkg.log', SH),
      C('Rendre un script exécutable', 1, 'Rendez `deploy.sh` exécutable.', ['chmod +x deploy.sh', 'chmod u+x deploy.sh', 'chmod 755 deploy.sh'], '', SH),
      C('Droits en octal', 2, 'Donnez à `cle.pem` les droits **lecture et écriture pour le propriétaire seulement** (`600`).', ['chmod 600 cle.pem'], '', SH),
      C('Changer de propriétaire', 2, 'Donnez le dossier `/var/www/site` (récursivement) à l\'utilisateur `www-data` et au groupe `www-data`, en administrateur.', ['sudo chown -R www-data:www-data /var/www/site'], '', SH),
      C('Processus', 1, 'Listez **tous** les processus avec leur utilisateur (forme BSD classique).', ['ps aux'], 'USER       PID %CPU %MEM COMMAND\nroot         1  0.0  0.1 /sbin/init\nwww-data  1234  0.3  1.2 nginx: worker process', SH),
      C('Arrêter un processus', 2, 'Arrêtez le processus de PID `1234` (signal de fin normal).', ['kill 1234', 'kill -15 1234', 'kill -TERM 1234'], '', SH),
      C('Espace disque', 1, 'Affichez l\'espace disque libre, en unités lisibles (Go, Mo).', ['df -h'], 'Filesystem      Size  Used Avail Use% Mounted on\n/dev/sda1        40G   18G   20G  48% /', SH),
      C('Taille d\'un dossier', 2, 'Affichez la taille totale du dossier `/var/log`, en unités lisibles, sans détailler les sous-dossiers.', ['du -sh /var/log', 'du -hs /var/log'], '1.2G\t/var/log', SH),
      C('Mémoire', 1, 'Affichez l\'utilisation de la mémoire en unités lisibles.', ['free -h'], '               total        used        free      shared  buff/cache   available\nMem:           7.6Gi       2.1Gi       3.0Gi       120Mi       2.5Gi       5.1Gi', SH),
      C('Installer un paquet', 1, 'Sur Debian/Ubuntu, installez `nginx` (en administrateur).', ['sudo apt install nginx', 'sudo apt-get install nginx', 'sudo apt install -y nginx', 'sudo apt-get install -y nginx'], 'Reading package lists... Done\nSetting up nginx (1.24.0-2ubuntu7) ...', SH),
      C('État d\'un service', 1, 'Affichez l\'état du service `nginx`.', ['systemctl status nginx', 'sudo systemctl status nginx'], '● nginx.service - A high performance web server\n     Active: active (running) since Sat 2026-12-07 09:00:12 UTC', SH),
      C('Redémarrer un service', 1, 'Redémarrez le service `nginx` en administrateur.', ['sudo systemctl restart nginx'], '', SH),
      C('Démarrer au boot', 2, 'Faites en sorte que `nginx` démarre automatiquement au démarrage du serveur.', ['sudo systemctl enable nginx'], 'Created symlink /etc/systemd/system/multi-user.target.wants/nginx.service', SH),
      C('Journaux d\'un service', 2, 'Affichez les journaux systemd du service `nginx` (unité `-u`).', ['journalctl -u nginx', 'sudo journalctl -u nginx'], 'déc. 07 09:00:12 serveur systemd[1]: Started nginx.service.', SH),
      C('Ports en écoute', 2, 'Listez les ports TCP en écoute avec le programme associé (options `-tlnp`).', ['ss -tlnp', 'sudo ss -tlnp', 'netstat -tlnp', 'sudo netstat -tlnp'], 'State   Local Address:Port  Process\nLISTEN  0.0.0.0:80          users:(("nginx",pid=1234))\nLISTEN  127.0.0.1:5432      users:(("postgres",pid=987))', SH),
      C('Tester une API', 2, 'Envoyez une requête `GET` à `http://localhost:8000/api/produits` avec `curl`.', ['curl http://localhost:8000/api/produits', 'curl -X GET http://localhost:8000/api/produits'], '[{"id":1,"nom":"Stylo","prix":2.0}]', SH),
      C('Envoyer du JSON', 3, 'Avec `curl`, envoyez une requête `POST` à `http://localhost:8000/api/produits`, avec l\'en-tête `Content-Type: application/json` et le corps `{"nom":"Cahier","prix":4.5}`.', ['curl -X POST -H "Content-Type: application/json" -d \'{"nom":"Cahier","prix":4.5}\' http://localhost:8000/api/produits'], '{"id":2,"nom":"Cahier","prix":4.5}', SH),
      C('Connexion SSH', 2, 'Connectez-vous au serveur `203.0.113.10` avec l\'utilisateur `ubuntu` et la clé privée `cle.pem`.', ['ssh -i cle.pem ubuntu@203.0.113.10'], 'Welcome to Ubuntu 24.04.1 LTS\nubuntu@ip-203-0-113-10:~$', SH),
      C('Copier vers un serveur', 2, 'Copiez `site.zip` vers le dossier `/tmp` du serveur `ubuntu@203.0.113.10` avec la clé `cle.pem`.', ['scp -i cle.pem site.zip ubuntu@203.0.113.10:/tmp', 'scp -i cle.pem site.zip ubuntu@203.0.113.10:/tmp/'], 'site.zip                100% 2048KB   4.1MB/s   00:00', SH),
      C('Archiver', 2, 'Créez l\'archive compressée `site.tar.gz` du dossier `site` (options `-czf`).', ['tar -czf site.tar.gz site', 'tar -czvf site.tar.gz site', 'tar czf site.tar.gz site'], '', SH),
      C('Pare-feu', 3, 'Avec `ufw`, autorisez le trafic entrant sur le port `443/tcp` (en administrateur).', ['sudo ufw allow 443/tcp', 'sudo ufw allow https'], 'Rule added\nRule added (v6)', SH),
      C('Compter les lignes', 2, 'Comptez le nombre de lignes du fichier `access.log`.', ['wc -l access.log'], '15234 access.log', SH),
      C('Enchaîner avec un tube', 3, 'Affichez les 5 adresses IP les plus fréquentes du journal : `cut -d" " -f1 access.log | sort | uniq -c | sort -rn | head -5`.', ['cut -d" " -f1 access.log | sort | uniq -c | sort -rn | head -5', 'cut -d " " -f1 access.log | sort | uniq -c | sort -rn | head -5', 'cut -f1 -d" " access.log | sort | uniq -c | sort -rn | head -5'], '   4210 203.0.113.7\n   1877 198.51.100.23\n    912 192.0.2.44\n    455 203.0.113.99\n    301 198.51.100.5', Object.assign({}, SH, { explain: 'Le tube `|` envoie la sortie d\'une commande à l\'entrée de la suivante : c\'est toute la philosophie Unix (de petits outils qu\'on combine).' })),
      Q('Les droits rwx', 1, 'Que signifient les droits `-rwxr-x---` ?', ['Tout le monde peut tout faire', 'Propriétaire : lire, écrire, exécuter ; groupe : lire, exécuter ; les autres : rien', 'Le fichier est un dossier', 'Seul root peut lire'], 1, 'Trois groupes de trois lettres : propriétaire (u), groupe (g), autres (o). En octal : 7 = rwx, 5 = r-x, 0 = --- → `750`.'),
      Q('Pourquoi sudo ?', 1, 'À quoi sert `sudo` ?', ['À accélérer une commande', 'À exécuter une commande avec les droits d\'administrateur (root), après authentification', 'À changer de dossier', 'À installer Linux'], 1, 'On travaille en utilisateur normal et on n\'élève ses droits que ponctuellement : une erreur fait moins de dégâts.'),
      Q('Chemin absolu ou relatif', 1, 'Vous êtes dans `/home/awa`. Où mène `cd ../leo` ?', ['/home/awa/leo', '/home/leo', '/leo', '/home/awa/../leo n\'existe pas'], 1, '`..` désigne le dossier parent (`/home`), puis on descend dans `leo`.'),
    ],
  });

  // =====================================================================
  RD.module({
    id: 'bash', track: 'devops', title: 'Scripts Bash (exécutés pour de vrai)', lang: 'bash',
    intro: 'Automatiser avec des scripts shell. Ces exercices sont **réellement exécutés** avec Bash (Git Bash sous Windows) : le script lit l\'entrée standard et doit afficher exactement la sortie attendue.',
    exercises: [
      { kind: 'io', title: 'Bonjour', lvl: 1, desc: 'Lisez un prénom sur l\'entrée standard (`read`) et affichez `Bonjour <prénom> !`.', t: [['Awa\n', 'Bonjour Awa !'], ['Léo\n', 'Bonjour Léo !']],
        sol: R`#!/bin/bash
read prenom
echo "Bonjour $prenom !"` },
      { kind: 'io', title: 'Additionner deux nombres', lvl: 1, desc: 'Lisez deux entiers sur une ligne (séparés par une espace) et affichez leur somme. L\'arithmétique s\'écrit `$(( a + b ))`.', t: [['3 4\n', '7'], ['10 -2\n', '8'], ['0 0\n', '0']],
        sol: R`#!/bin/bash
read a b
echo $(( a + b ))` },
      { kind: 'io', title: 'Pair ou impair', lvl: 1, desc: 'Lisez un entier et affichez `pair` ou `impair`. Condition arithmétique : `if (( n % 2 == 0 )); then … else … fi`.', t: [['4\n', 'pair'], ['7\n', 'impair'], ['0\n', 'pair']],
        sol: R`#!/bin/bash
read n
if (( n % 2 == 0 )); then
  echo pair
else
  echo impair
fi` },
      { kind: 'io', title: 'Compter jusqu\'à n', lvl: 1, desc: 'Lisez `n` et affichez les nombres de 1 à n, un par ligne. Boucle : `for (( i = 1; i <= n; i++ )); do … done`.', t: [['3\n', '1\n2\n3'], ['1\n', '1'], ['5\n', '1\n2\n3\n4\n5']],
        sol: R`#!/bin/bash
read n
for (( i = 1; i <= n; i++ )); do
  echo $i
done` },
      { kind: 'io', title: 'Somme de toutes les lignes', lvl: 2, desc: 'L\'entrée contient un nombre par ligne. Affichez leur somme. Lire ligne par ligne : `while read x; do … done`.', t: [['1\n2\n3\n', '6'], ['10\n', '10'], ['5\n-5\n7\n', '7']],
        sol: R`#!/bin/bash
total=0
while read -r x; do
  total=$(( total + x ))
done
echo $total` },
      { kind: 'io', title: 'Compter les lignes contenant ERROR', lvl: 2, desc: 'L\'entrée est un journal. Affichez le nombre de lignes contenant `ERROR`. Indice : `grep -c` (ajoutez `|| true` : grep renvoie un code d\'erreur quand il ne trouve rien).', t: [['INFO ok\nERROR disque\nWARN lent\nERROR réseau\n', '2'], ['INFO ok\n', '0']],
        sol: R`#!/bin/bash
grep -c "ERROR" || true` },
      { kind: 'io', title: 'Les mots en majuscules', lvl: 2, desc: 'Lisez une ligne et affichez-la en **majuscules**. Indice : `tr \'a-z\' \'A-Z\'`.', t: [['bonjour le monde\n', 'BONJOUR LE MONDE'], ['Abc 123\n', 'ABC 123']],
        sol: R`#!/bin/bash
tr 'a-z' 'A-Z'` },
      { kind: 'io', title: 'Mots uniques triés', lvl: 2, desc: 'L\'entrée contient un mot par ligne. Affichez les mots **distincts**, triés par ordre alphabétique. Indice : `sort -u`.', t: [['pomme\nkiwi\npomme\nbanane\n', 'banane\nkiwi\npomme'], ['z\na\n', 'a\nz']],
        sol: R`#!/bin/bash
sort -u` },
      { kind: 'io', title: 'L\'adresse IP la plus fréquente', lvl: 3, desc: 'Chaque ligne d\'un journal web commence par une adresse IP suivie d\'un espace. Affichez l\'adresse IP la plus fréquente (on garantit qu\'il n\'y a pas d\'égalité). Combinez `cut`, `sort`, `uniq -c`, `sort -rn`, `head`, et `awk \'{print $2}\'`.', t: [['1.1.1.1 GET /\n2.2.2.2 GET /a\n1.1.1.1 GET /b\n3.3.3.3 GET /\n1.1.1.1 POST /c\n', '1.1.1.1'], ['9.9.9.9 x\n8.8.8.8 y\n8.8.8.8 z\n', '8.8.8.8']],
        sol: R`#!/bin/bash
cut -d' ' -f1 | sort | uniq -c | sort -rn | head -1 | awk '{print $2}'` },
      { kind: 'io', title: 'Moyenne d\'une colonne CSV', lvl: 3, desc: 'L\'entrée est un CSV `nom,note` **avec une ligne d\'en-tête**. Affichez la moyenne des notes avec 2 décimales. `awk` est l\'outil idéal : `awk -F, \'NR > 1 { s += $2; n++ } END { printf "%.2f\\n", s / n }\'`.', t: [['nom,note\nAwa,12\nLéo,15\nIna,9\n', '12.00'], ['nom,note\nA,10\nB,11\n', '10.50']],
        sol: R`#!/bin/bash
awk -F, 'NR > 1 { s += $2; n++ } END { printf "%.2f\n", s / n }'` },
      { kind: 'io', title: 'Vérifier les arguments', lvl: 2, desc: 'Lisez un nom de service. S\'il est vide, affichez `usage: nom_du_service` ; sinon affichez `redémarrage de <nom>`. Test de chaîne vide : `[ -z "$nom" ]`.', t: [['nginx\n', 'redémarrage de nginx'], ['\n', 'usage: nom_du_service']],
        sol: R`#!/bin/bash
read -r nom
if [ -z "$nom" ]; then
  echo "usage: nom_du_service"
else
  echo "redémarrage de $nom"
fi` },
      { kind: 'io', title: 'Une fonction Bash', lvl: 3, desc: 'Écrivez une fonction `carre` qui affiche le carré de son argument (`$1`), puis lisez des nombres (un par ligne) et appelez `carre` pour chacun.', t: [['2\n3\n', '4\n9'], ['10\n', '100']],
        sol: R`#!/bin/bash
carre() {
  echo $(( $1 * $1 ))
}
while read -r x; do
  carre "$x"
done` },
      Q('set -euo pipefail', 3, 'Pourquoi beaucoup de scripts commencent-ils par `set -euo pipefail` ?', ['Pour accélérer le script', 'Pour arrêter le script à la première erreur (`-e`), refuser les variables non définies (`-u`) et détecter une erreur au milieu d\'un tube (`pipefail`)', 'Pour afficher chaque commande', 'C\'est obligatoire'], 1, 'Sans cela, un script continue après une erreur et peut faire des dégâts (par exemple `rm -rf "$DOSSIER/"` avec une variable vide !).'),
      Q('Guillemets', 2, 'Pourquoi écrire `"$fichier"` plutôt que `$fichier` ?', ['C\'est plus joli', 'Sans guillemets, une valeur contenant des espaces est découpée en plusieurs arguments (et les jokers `*` sont développés)', 'Les guillemets accélèrent Bash', 'Il n\'y a pas de différence'], 1, 'Règle : mettez toujours vos variables entre guillemets doubles.'),
    ],
  });

  // =====================================================================
  RD.module({
    id: 'cicd', track: 'devops', title: 'Intégration et déploiement continus (CI/CD)', lang: 'sim',
    intro: 'À chaque `git push`, un robot installe le projet, lance les tests, construit l\'image et la déploie. On l\'écrit en YAML, ici pour **GitHub Actions** (les principes sont les mêmes pour GitLab CI).',
    exercises: [
      F('Lancer les tests à chaque push', 2, 'Écrivez `.github/workflows/ci.yml` :\n- nom `CI` ;\n- déclenché sur `push` et `pull_request` ;\n- un job `tests` sur `ubuntu-latest` ;\n- étapes : `actions/checkout@v4`, `actions/setup-python@v5` avec `python-version: "3.12"`, `pip install -r requirements.txt`, puis `pytest`.', {
        fmt: 'yaml', fname: '.github/workflows/ci.yml', starter: 'name: CI\n\non:\n\njobs:\n',
        checks: [
          { re: '^name:\\s*CI', label: 'nom `CI`' },
          { re: '^on:[\\s\\S]*push', label: 'déclenché sur `push`' },
          { re: '^on:[\\s\\S]*pull_request', label: 'déclenché sur `pull_request`' },
          { re: '^\\s+tests:\\s*$', label: 'job `tests`' },
          { re: 'runs-on:\\s*ubuntu-latest', label: '`runs-on: ubuntu-latest`' },
          { re: 'uses:\\s*actions/checkout@v4', label: 'récupération du code' },
          { re: 'uses:\\s*actions/setup-python@v5', label: 'installation de Python' },
          { re: 'python-version:\\s*"?3\\.12', label: 'Python 3.12' },
          { re: 'run:\\s*pip install -r requirements\\.txt', label: 'installation des dépendances' },
          { re: 'run:\\s*(python -m )?pytest', label: 'exécution des tests' },
        ],
        sol: 'name: CI\n\non:\n  push:\n  pull_request:\n\njobs:\n  tests:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with:\n          python-version: "3.12"\n      - run: pip install -r requirements.txt\n      - run: pytest\n' }),
      F('CI pour un projet Node', 2, 'Workflow `CI Node` déclenché sur `push`, job `build` sur `ubuntu-latest` : checkout, `actions/setup-node@v4` avec `node-version: 20` et le cache `npm`, puis `npm ci`, `npm run lint`, `npm test`.', {
        fmt: 'yaml', fname: '.github/workflows/node.yml', starter: '',
        checks: [
          { re: 'uses:\\s*actions/setup-node@v4', label: 'installation de Node' },
          { re: 'node-version:\\s*"?20', label: 'Node 20' },
          { re: 'cache:\\s*"?npm', label: 'cache npm (installations plus rapides)' },
          { re: 'run:\\s*npm ci', label: '`npm ci`' },
          { re: 'run:\\s*npm run lint', label: 'analyse statique' },
          { re: 'run:\\s*npm (run )?test', label: 'tests' },
        ],
        sol: 'name: CI Node\non: push\njobs:\n  build:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-node@v4\n        with:\n          node-version: 20\n          cache: npm\n      - run: npm ci\n      - run: npm run lint\n      - run: npm test\n' }),
      F('Matrice de versions', 3, 'Faites tourner le job `tests` sur **trois versions** de Python (`"3.11"`, `"3.12"`, `"3.13"`) grâce à `strategy.matrix`, et utilisez `${{ matrix.python }}` dans `setup-python`.', {
        fmt: 'yaml', fname: '.github/workflows/ci.yml', starter: 'name: CI\non: push\njobs:\n  tests:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with:\n          python-version: "3.12"\n      - run: pip install -r requirements.txt && pytest\n',
        checks: [
          { re: 'strategy:\\s*\\n\\s+matrix:', label: 'bloc `strategy.matrix`' },
          { re: 'python:\\s*\\[\\s*"?3\\.11"?\\s*,\\s*"?3\\.12"?\\s*,\\s*"?3\\.13"?\\s*\\]', label: 'trois versions listées' },
          { re: 'python-version:\\s*\\$\\{\\{\\s*matrix\\.python\\s*\\}\\}', label: 'version prise dans la matrice' },
        ],
        sol: 'name: CI\non: push\njobs:\n  tests:\n    runs-on: ubuntu-latest\n    strategy:\n      matrix:\n        python: ["3.11", "3.12", "3.13"]\n    steps:\n      - uses: actions/checkout@v4\n      - uses: actions/setup-python@v5\n        with:\n          python-version: ${{ matrix.python }}\n      - run: pip install -r requirements.txt && pytest\n' }),
      F('Construire et publier l\'image Docker', 3, 'Ajoutez un job `image` qui **dépend** du job `tests` (`needs: tests`), ne s\'exécute que sur la branche `main` (`if: github.ref == \'refs/heads/main\'`), se connecte au registre avec `docker/login-action@v3` en utilisant le **secret** `${{ secrets.REGISTRY_TOKEN }}`, puis construit et pousse avec `docker/build-push-action@v6` (`push: true`).', {
        fmt: 'yaml', fname: '.github/workflows/ci.yml', starter: 'name: CI\non: push\njobs:\n  tests:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: make test\n\n',
        checks: [
          { re: '^\\s+image:\\s*$', label: 'job `image`' },
          { re: 'needs:\\s*\\[?\\s*tests', label: 'attend la réussite des tests (`needs: tests`)' },
          { re: "if:\\s*github\\.ref\\s*==\\s*'refs/heads/main'", label: 'seulement sur `main`' },
          { re: 'uses:\\s*docker/login-action@v3', label: 'connexion au registre' },
          { re: '\\$\\{\\{\\s*secrets\\.REGISTRY_TOKEN\\s*\\}\\}', label: 'jeton lu depuis les **secrets** (jamais en clair)' },
          { re: 'uses:\\s*docker/build-push-action@v6', label: 'construction et envoi' },
          { re: 'push:\\s*true', label: '`push: true`' },
        ],
        sol: "name: CI\non: push\njobs:\n  tests:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: make test\n\n  image:\n    needs: tests\n    if: github.ref == 'refs/heads/main'\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - uses: docker/login-action@v3\n        with:\n          registry: ghcr.io\n          username: ${{ github.actor }}\n          password: ${{ secrets.REGISTRY_TOKEN }}\n      - uses: docker/build-push-action@v6\n        with:\n          push: true\n          tags: ghcr.io/awa/boutique:${{ github.sha }}\n" }),
      F('Une base PostgreSQL pour les tests', 3, 'Les tests d\'intégration ont besoin d\'une vraie base. Ajoutez au job `tests` un **service** `postgres` (image `postgres:16`, variable `POSTGRES_PASSWORD: test`, port `5432:5432`).', {
        fmt: 'yaml', fname: '.github/workflows/ci.yml', starter: 'name: CI\non: push\njobs:\n  tests:\n    runs-on: ubuntu-latest\n    steps:\n      - uses: actions/checkout@v4\n      - run: pytest\n        env:\n          DATABASE_URL: postgresql://postgres:test@localhost:5432/postgres\n',
        checks: [
          { re: 'services:\\s*\\n\\s+postgres:', label: 'bloc `services.postgres`' },
          { re: 'image:\\s*postgres:16', label: 'image `postgres:16`' },
          { re: 'POSTGRES_PASSWORD:\\s*"?test', label: 'mot de passe de test' },
          { re: '-\\s*"?5432:5432', label: 'port 5432' },
        ],
        sol: 'name: CI\non: push\njobs:\n  tests:\n    runs-on: ubuntu-latest\n    services:\n      postgres:\n        image: postgres:16\n        env:\n          POSTGRES_PASSWORD: test\n        ports:\n          - 5432:5432\n        options: --health-cmd pg_isready --health-interval 5s\n    steps:\n      - uses: actions/checkout@v4\n      - run: pytest\n        env:\n          DATABASE_URL: postgresql://postgres:test@localhost:5432/postgres\n' }),
      Q('CI, CD, CD', 1, 'Que désignent CI et CD ?', ['Compiler et Déboguer', 'Intégration continue (chaque modification est automatiquement testée) ; livraison/déploiement continus (chaque version validée est prête à être, ou est automatiquement, mise en production)', 'Code Interne et Code Distant', 'Ce sont des langages'], 1, 'L\'objectif : détecter les problèmes tôt et livrer souvent, en petites étapes peu risquées.'),
      Q('Secret dans le dépôt', 2, 'Un mot de passe de production a été commité dans le dépôt puis supprimé au commit suivant. Est-ce réglé ?', ['Oui, il a été supprimé', 'Non : il reste dans l\'historique Git ; il faut **changer** le mot de passe immédiatement (puis éventuellement nettoyer l\'historique)', 'Oui si le dépôt est privé', 'Oui après un git pull'], 1, 'Tout secret publié doit être considéré comme compromis. Des robots scannent GitHub en permanence à la recherche de clés.'),
      Q('Déploiement sans interruption', 3, 'Qu\'est-ce qu\'un déploiement **blue/green** ?', ['Un thème graphique', 'Deux environnements identiques : on déploie la nouvelle version sur l\'inactif, on bascule le trafic d\'un coup, et on peut revenir en arrière instantanément', 'Déployer seulement le vendredi', 'Déployer sur deux clouds'], 1, 'Variantes : *rolling update* (remplacement progressif des instances, par défaut dans Kubernetes) et *canary* (une petite part du trafic d\'abord).'),
    ],
  });

  // =====================================================================
  RD.module({
    id: 'k8s', track: 'devops', title: 'Kubernetes — orchestrer des conteneurs', lang: 'sim',
    intro: 'Kubernetes fait tourner des conteneurs sur un **cluster** de machines : il les redémarre s\'ils plantent, les répartit, les met à l\'échelle et les met à jour sans interruption. On décrit l\'**état voulu** en YAML, il s\'en occupe.',
    exercises: [
      F('Un Deployment', 2, 'Écrivez un `Deployment` nommé `api` (`apiVersion: apps/v1`) avec **3 répliques**, dont les pods portent l\'étiquette `app: api` et exécutent le conteneur `api` de l\'image `ghcr.io/awa/api:1.2.0` sur le port `8000`.', {
        fmt: 'yaml', fname: 'deployment.yaml', starter: 'apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: api\nspec:\n',
        checks: [
          { re: '^apiVersion:\\s*apps/v1', label: '`apiVersion: apps/v1`' },
          { re: '^kind:\\s*Deployment', label: '`kind: Deployment`' },
          { re: 'replicas:\\s*3', label: '3 répliques' },
          { re: 'selector:\\s*\\n\\s+matchLabels:\\s*\\n\\s+app:\\s*api', label: 'sélecteur `matchLabels: app: api`' },
          { re: 'template:[\\s\\S]*labels:\\s*\\n\\s+app:\\s*api', label: 'étiquette des pods identique au sélecteur' },
          { re: 'image:\\s*ghcr\\.io/awa/api:1\\.2\\.0', label: 'image versionnée' },
          { re: 'containerPort:\\s*8000', label: 'port du conteneur' },
        ],
        sol: 'apiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: api\nspec:\n  replicas: 3\n  selector:\n    matchLabels:\n      app: api\n  template:\n    metadata:\n      labels:\n        app: api\n    spec:\n      containers:\n        - name: api\n          image: ghcr.io/awa/api:1.2.0\n          ports:\n            - containerPort: 8000\n' }),
      F('Un Service', 2, 'Écrivez un `Service` nommé `api` (`apiVersion: v1`) qui envoie le trafic vers les pods `app: api` : port `80` du service → port `8000` des pods (`targetPort`). Type `ClusterIP` (interne au cluster).', {
        fmt: 'yaml', fname: 'service.yaml', starter: '',
        checks: [
          { re: '^apiVersion:\\s*v1', label: '`apiVersion: v1`' }, { re: '^kind:\\s*Service', label: '`kind: Service`' },
          { re: 'selector:\\s*\\n\\s+app:\\s*api', label: 'sélectionne les pods `app: api`' },
          { re: '-?\\s*port:\\s*80', label: 'port 80' }, { re: 'targetPort:\\s*8000', label: '`targetPort: 8000`' },
          { re: 'type:\\s*ClusterIP', label: '`type: ClusterIP`' },
        ],
        sol: 'apiVersion: v1\nkind: Service\nmetadata:\n  name: api\nspec:\n  type: ClusterIP\n  selector:\n    app: api\n  ports:\n    - port: 80\n      targetPort: 8000\n' }),
      F('Ressources et sondes', 3, 'Ajoutez au conteneur : des **requêtes** de ressources (`cpu: 100m`, `memory: 128Mi`), une **limite** mémoire `256Mi`, et une sonde `readinessProbe` HTTP sur `/health` port `8000`.', {
        fmt: 'yaml', fname: 'deployment.yaml', starter: '      containers:\n        - name: api\n          image: ghcr.io/awa/api:1.2.0\n',
        checks: [
          { re: 'resources:\\s*\\n\\s+requests:', label: 'bloc `resources.requests`' },
          { re: 'cpu:\\s*"?100m', label: 'CPU demandé 100m' }, { re: 'memory:\\s*"?128Mi', label: 'mémoire demandée 128Mi' },
          { re: 'limits:\\s*\\n\\s+memory:\\s*"?256Mi', label: 'limite mémoire 256Mi' },
          { re: 'readinessProbe:\\s*\\n\\s+httpGet:\\s*\\n\\s+path:\\s*/health', label: 'sonde de disponibilité sur `/health`' },
        ],
        sol: '      containers:\n        - name: api\n          image: ghcr.io/awa/api:1.2.0\n          resources:\n            requests:\n              cpu: 100m\n              memory: 128Mi\n            limits:\n              memory: 256Mi\n          readinessProbe:\n            httpGet:\n              path: /health\n              port: 8000\n',
        explain: 'Les *requests* servent au placement des pods ; les *limits* empêchent un pod de consommer toute la machine. La *readinessProbe* évite d\'envoyer du trafic à un pod pas encore prêt.' }),
      C('Appliquer un manifeste', 1, 'Créez ou mettez à jour les ressources décrites dans `deployment.yaml`.', ['kubectl apply -f deployment.yaml'], 'deployment.apps/api created', { shell: 'kubectl', prompt: '$' }),
      C('Voir les pods', 1, 'Listez les pods de l\'espace de noms courant.', ['kubectl get pods', 'kubectl get pod', 'kubectl get po'], 'NAME                   READY   STATUS    RESTARTS   AGE\napi-7d9f8c6b5d-2xkqp   1/1     Running   0          40s\napi-7d9f8c6b5d-8hj4m   1/1     Running   0          40s\napi-7d9f8c6b5d-qw7zn   1/1     Running   0          40s', { shell: 'kubectl', prompt: '$' }),
      C('Pods d\'un espace de noms', 1, 'Listez les pods de l\'espace de noms `production`.', ['kubectl get pods -n production', 'kubectl get pods --namespace production', 'kubectl get pods --namespace=production'], 'NAME                   READY   STATUS    RESTARTS   AGE\nweb-5c8d7f9b6-abcde    1/1     Running   0          3d', { shell: 'kubectl', prompt: '$' }),
      C('Détails d\'un pod', 2, 'Affichez les détails et les **événements** du pod `api-7d9f8c6b5d-2xkqp` (utile quand il ne démarre pas).', ['kubectl describe pod api-7d9f8c6b5d-2xkqp'], 'Events:\n  Normal  Scheduled  50s  default-scheduler  Successfully assigned default/api-… to node-2\n  Normal  Pulled     48s  kubelet            Container image "ghcr.io/awa/api:1.2.0" already present', { shell: 'kubectl', prompt: '$' }),
      C('Journaux d\'un pod', 1, 'Affichez les journaux du pod `api-7d9f8c6b5d-2xkqp`.', ['kubectl logs api-7d9f8c6b5d-2xkqp'], 'INFO:     Uvicorn running on http://0.0.0.0:8000', { shell: 'kubectl', prompt: '$' }),
      C('Mettre à l\'échelle', 2, 'Passez le deployment `api` à **5** répliques.', ['kubectl scale deployment api --replicas=5', 'kubectl scale deployment api --replicas 5', 'kubectl scale deploy api --replicas=5', 'kubectl scale deployment/api --replicas=5'], 'deployment.apps/api scaled', { shell: 'kubectl', prompt: '$' }),
      C('Mettre à jour l\'image', 2, 'Déployez la version `1.3.0` : changez l\'image du conteneur `api` du deployment `api` en `ghcr.io/awa/api:1.3.0`.', ['kubectl set image deployment/api api=ghcr.io/awa/api:1.3.0', 'kubectl set image deployment api api=ghcr.io/awa/api:1.3.0'], 'deployment.apps/api image updated', { shell: 'kubectl', prompt: '$' }),
      C('Suivre le déploiement', 2, 'Suivez la progression de la mise à jour du deployment `api`.', ['kubectl rollout status deployment/api', 'kubectl rollout status deployment api'], 'Waiting for deployment "api" rollout to finish: 2 of 3 updated replicas are available...\ndeployment "api" successfully rolled out', { shell: 'kubectl', prompt: '$' }),
      C('Revenir en arrière', 3, 'La version 1.3.0 a un bogue : revenez à la version précédente du deployment `api`.', ['kubectl rollout undo deployment/api', 'kubectl rollout undo deployment api'], 'deployment.apps/api rolled back', { shell: 'kubectl', prompt: '$' }),
      C('Accéder à un service en local', 2, 'Redirigez le port local `8080` vers le port `80` du service `api` (pour tester sans l\'exposer).', ['kubectl port-forward service/api 8080:80', 'kubectl port-forward svc/api 8080:80'], 'Forwarding from 127.0.0.1:8080 -> 8000', { shell: 'kubectl', prompt: '$' }),
      C('Créer un secret', 3, 'Créez un secret générique `db` contenant la clé `password` égale à `S3cret!`.', ['kubectl create secret generic db --from-literal=password=S3cret!'], 'secret/db created', { shell: 'kubectl', prompt: '$' }),
      Q('Pod, Deployment, Service', 2, 'Quel est le rôle de chacun ?', ['Ce sont trois noms du même objet', 'Pod : un ou plusieurs conteneurs qui tournent ensemble ; Deployment : maintient N pods identiques et gère les mises à jour ; Service : adresse stable qui répartit le trafic vers les pods', 'Service : un conteneur ; Pod : un réseau', 'Deployment : un serveur physique'], 1, 'Les pods sont éphémères (leur IP change) : c\'est pourquoi on passe toujours par un Service.'),
      Q('CrashLoopBackOff', 3, 'Un pod est en `CrashLoopBackOff`. Que signifie cet état et que regarder en premier ?', ['Le cluster est saturé ; ajouter des machines', 'Le conteneur démarre puis plante en boucle ; regarder `kubectl logs <pod> --previous` et `kubectl describe pod`', 'L\'image n\'existe pas', 'Le réseau est coupé'], 1, 'Causes fréquentes : variable d\'environnement manquante, base injoignable, mauvaise commande de démarrage. `ImagePullBackOff` signale, lui, une image introuvable.'),
      Q('Faut-il Kubernetes ?', 2, 'Une start-up lance une application avec une API et une base, 200 utilisateurs. Kubernetes est-il indispensable ?', ['Oui, toujours', 'Non : un PaaS (Render, Railway, Fly.io, Cloud Run) ou Docker Compose sur un serveur suffit largement ; Kubernetes apporte une complexité qui se justifie à plus grande échelle', 'Oui car c\'est gratuit', 'Non, il faut des machines virtuelles'], 1, 'Choisir l\'outil à la mesure du problème est une compétence clé.'),
    ],
  });

  // =====================================================================
  RD.module({
    id: 'cloud', track: 'devops', title: 'Serveurs web, cloud et infrastructure as code', lang: 'sim',
    intro: 'Nginx en reverse proxy, HTTPS, les grands services du cloud, Terraform : comment une application arrive vraiment sur Internet.',
    exercises: [
      F('Nginx en reverse proxy', 2, 'Écrivez un bloc `server` nginx qui écoute sur le port `80` pour `boutique.exemple.fr` et transmet toutes les requêtes (`location /`) à l\'API sur `http://127.0.0.1:8000` (`proxy_pass`), en transmettant l\'en-tête `Host` (`proxy_set_header Host $host;`).', {
        fmt: 'nginx', fname: '/etc/nginx/sites-available/boutique', starter: 'server {\n\n}\n',
        checks: [
          { re: 'listen\\s+80\\s*;', label: '`listen 80;`' },
          { re: 'server_name\\s+boutique\\.exemple\\.fr\\s*;', label: '`server_name`' },
          { re: 'location\\s+/\\s*\\{', label: '`location / { … }`' },
          { re: 'proxy_pass\\s+http://127\\.0\\.0\\.1:8000/?\\s*;', label: '`proxy_pass` vers l\'API' },
          { re: 'proxy_set_header\\s+Host\\s+\\$host\\s*;', label: 'en-tête `Host` transmis' },
        ],
        sol: 'server {\n    listen 80;\n    server_name boutique.exemple.fr;\n\n    location / {\n        proxy_pass http://127.0.0.1:8000;\n        proxy_set_header Host $host;\n        proxy_set_header X-Real-IP $remote_addr;\n        proxy_set_header X-Forwarded-Proto $scheme;\n    }\n}\n' }),
      F('Servir un front et une API', 3, 'Un même domaine sert le site statique (dossier `/var/www/front`, avec `try_files $uri /index.html;` pour les routes d\'une application monopage) et l\'API sous `/api/` (vers `http://127.0.0.1:8000`).', {
        fmt: 'nginx', fname: 'boutique.conf', starter: 'server {\n    listen 80;\n    server_name boutique.exemple.fr;\n\n}\n',
        checks: [
          { re: 'root\\s+/var/www/front\\s*;', label: '`root /var/www/front;`' },
          { re: 'try_files\\s+\\$uri\\s+(\\$uri/\\s+)?/index\\.html\\s*;', label: 'repli sur `index.html` (routes du front)' },
          { re: 'location\\s+/api/\\s*\\{[^}]*proxy_pass\\s+http://127\\.0\\.0\\.1:8000', label: '`/api/` transmis à l\'API' },
        ],
        sol: 'server {\n    listen 80;\n    server_name boutique.exemple.fr;\n    root /var/www/front;\n\n    location / {\n        try_files $uri /index.html;\n    }\n\n    location /api/ {\n        proxy_pass http://127.0.0.1:8000;\n        proxy_set_header Host $host;\n    }\n}\n' }),
      C('Tester la configuration nginx', 1, 'Vérifiez la syntaxe de la configuration nginx avant de recharger.', ['sudo nginx -t', 'nginx -t'], 'nginx: the configuration file /etc/nginx/nginx.conf syntax is ok\nnginx: configuration file /etc/nginx/nginx.conf test is successful', SH),
      C('Certificat HTTPS gratuit', 2, 'Obtenez et installez un certificat Let\'s Encrypt pour `boutique.exemple.fr` avec certbot et son extension nginx.', ['sudo certbot --nginx -d boutique.exemple.fr'], 'Successfully received certificate.\nCertificate is saved at: /etc/letsencrypt/live/boutique.exemple.fr/fullchain.pem\nCongratulations! You have successfully enabled HTTPS on https://boutique.exemple.fr', SH),
      F('Terraform : un bucket de stockage', 3, 'Écrivez en HCL (Terraform) une ressource `aws_s3_bucket` nommée `site` dont l\'attribut `bucket` vaut `"boutique-site-statique"`, et un bloc `provider "aws"` avec `region = "eu-west-3"` (Paris).', {
        fmt: 'text', fname: 'main.tf', starter: '',
        checks: [
          { re: 'provider\\s+"aws"\\s*\\{[^}]*region\\s*=\\s*"eu-west-3"', label: 'fournisseur AWS, région Paris' },
          { re: 'resource\\s+"aws_s3_bucket"\\s+"site"\\s*\\{', label: 'ressource `aws_s3_bucket` « site »' },
          { re: 'bucket\\s*=\\s*"boutique-site-statique"', label: 'nom du bucket' },
        ],
        sol: 'provider "aws" {\n  region = "eu-west-3"\n}\n\nresource "aws_s3_bucket" "site" {\n  bucket = "boutique-site-statique"\n}\n',
        explain: 'L\'**infrastructure as code** décrit les serveurs, réseaux et bases dans des fichiers versionnés : reproductible, relisible en revue de code, et recréable en cas de désastre.' }),
      C('Terraform : prévisualiser', 2, 'Affichez ce que Terraform **va** créer, modifier ou détruire, sans rien appliquer.', ['terraform plan'], 'Plan: 1 to add, 0 to change, 0 to destroy.', { shell: 'terraform', prompt: '$' }),
      C('Terraform : appliquer', 2, 'Appliquez les changements.', ['terraform apply'], 'aws_s3_bucket.site: Creating...\naws_s3_bucket.site: Creation complete after 2s\nApply complete! Resources: 1 added, 0 changed, 0 destroyed.', { shell: 'terraform', prompt: '$' }),
      Q('IaaS, PaaS, SaaS', 1, 'Classez : une machine virtuelle EC2, Heroku/Render, Gmail.', ['SaaS, IaaS, PaaS', 'IaaS (on gère le système), PaaS (on fournit le code, la plateforme gère le reste), SaaS (logiciel prêt à l\'emploi)', 'Tous IaaS', 'PaaS, SaaS, IaaS'], 1, 'Plus on monte (IaaS → PaaS → SaaS), moins on a à gérer, mais moins on a de contrôle.'),
      Q('Équivalences entre clouds', 2, 'Quels services sont équivalents (machines virtuelles) chez AWS, Azure et Google Cloud ?', ['S3, Blob, GCS', 'EC2, Virtual Machines, Compute Engine', 'Lambda, Functions, Cloud Functions', 'RDS, Azure SQL, Cloud SQL'], 1, 'Retenez les catégories : calcul (EC2/VM/Compute Engine), stockage objet (S3/Blob/GCS), fonctions (Lambda/Functions/Cloud Functions), bases managées (RDS/Azure SQL/Cloud SQL), conteneurs managés (EKS/AKS/GKE).'),
      Q('Haute disponibilité', 3, 'Pourquoi répartir ses serveurs sur plusieurs **zones de disponibilité** ?', ['Pour payer moins cher', 'Pour que la panne d\'un centre de données (électricité, réseau, incendie) n\'arrête pas le service', 'Pour aller plus vite', 'C\'est obligatoire légalement'], 1, 'Une zone = un ou plusieurs centres de données indépendants dans une même région. Plusieurs zones + un répartiteur de charge = tolérance aux pannes.'),
      Q('Observabilité', 2, 'Quels sont les trois piliers de l\'observabilité d\'une application en production ?', ['HTML, CSS, JS', 'Journaux (logs), métriques, traces', 'CPU, RAM, disque', 'Tests, revue, déploiement'], 1, 'Outils courants : Prometheus + Grafana (métriques), Loki/ELK (journaux), OpenTelemetry + Jaeger/Tempo (traces), Sentry (erreurs).'),
      Q('Variables d\'environnement', 2, 'Selon la méthode « 12-factor app », où mettre la configuration (adresse de la base, clés d\'API) ?', ['Dans le code source', 'Dans des variables d\'environnement, différentes par environnement (dev, test, prod)', 'Dans un commentaire', 'Dans le README'], 1, 'Le même artefact (image Docker) est déployé partout ; seule la configuration change.'),
    ],
  });
})();
