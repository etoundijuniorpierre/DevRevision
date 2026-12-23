/* Dockerfile, Docker Compose et bases SQL en conteneur : fichiers complets, commandes utiles, pannes réelles. */
(function () {
  const { q, t, cmd, file } = RD.dsl;
  const D = '$';

  // ===================================================================== Dockerfile
  RD.extend('dockerfile', [
    file('python-uv', 2, 'Une API FastAPI soignée', 'Écrivez un Dockerfile : `python:3.13-slim`, dossier `/app`, variable `PYTHONUNBUFFERED=1`, copie de `requirements.txt` **avant** le code, installation sans cache pip, port 8000 annoncé, lancement de `uvicorn main:app --host 0.0.0.0 --port 8000`.', 'Dockerfile', 'dockerfile', `
FROM python:3.13-slim
WORKDIR /app
ENV PYTHONUNBUFFERED=1
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
`, [[/^FROM\s+python:3\.13-slim/, 'bonne image de base'], [/PYTHONUNBUFFERED[= ]1/, 'journaux affichés sans attendre'], [/COPY\s+requirements\.txt[\s\S]*RUN\s+pip\s+install[\s\S]*COPY\s+\.\s+\./, 'dépendances installées avant la copie du code'], [/--no-cache-dir/, 'pas de cache pip dans l\'image'], [/--host"?,?\s*"?0\.0\.0\.0/, 'écoute sur toutes les interfaces']], 'Avec `127.0.0.1`, le serveur n\'écouterait que **dans** le conteneur : la page resterait inaccessible malgré `-p`. `PYTHONUNBUFFERED` fait apparaître les `print` dans `docker logs`.'),
    file('dotnet', 3, 'Une API .NET en deux étapes', 'Étape `build` : `mcr.microsoft.com/dotnet/sdk:8.0`, dossier `/src`, copie, `dotnet publish -c Release -o /app`. Étape finale : `mcr.microsoft.com/dotnet/aspnet:8.0`, dossier `/app`, copie du résultat, utilisateur `$APP_UID`, lancement de `dotnet Api.dll`.', 'Dockerfile', 'dockerfile', `
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src
COPY *.csproj ./
RUN dotnet restore
COPY . .
RUN dotnet publish -c Release -o /app

FROM mcr.microsoft.com/dotnet/aspnet:8.0
WORKDIR /app
COPY --from=build /app .
USER $APP_UID
ENTRYPOINT ["dotnet", "Api.dll"]
`, [[/dotnet\/sdk:8\.0\s+AS\s+build/, 'étape de construction nommée'], [/dotnet\s+publish[^\n]*(-c|--configuration)\s+Release/, 'publication en mode Release'], [/^FROM\s+mcr\.microsoft\.com\/dotnet\/aspnet:8\.0/, 'image finale sans le SDK'], [/COPY\s+--from=build\s+\/app/, 'copie depuis l\'étape build'], [/USER\s+\$\{?APP_UID/, 'pas de root'], [/(ENTRYPOINT|CMD)\s+\[\s*"dotnet"\s*,\s*"Api\.dll"/, 'lancement de l\'API']], 'Le SDK pèse environ 900 Mo, l\'image d\'exécution 220 Mo. Depuis .NET 8, l\'API écoute sur le port **8080**, et non 80.'),
    file('rust', 3, 'Un programme Rust dans une image vide', 'Étape `build` : `rust:1-alpine`, dossier `/src`, copie, `cargo build --release`. Étape finale : `scratch`, copie de `/src/target/release/outil` vers `/outil`, lancement de `/outil`.', 'Dockerfile', 'dockerfile', `
FROM rust:1-alpine AS build
WORKDIR /src
COPY . .
RUN cargo build --release

FROM scratch
COPY --from=build /src/target/release/outil /outil
ENTRYPOINT ["/outil"]
`, [[/^FROM\s+rust:1-alpine\s+AS\s+build/, 'étape de construction'], [/cargo\s+build\s+--release/, 'compilation optimisée'], [/^FROM\s+scratch/, 'image finale vide'], [/COPY\s+--from=build\s+\/src\/target\/release\/outil\s+\/outil/, 'seul le programme est copié'], [/(ENTRYPOINT|CMD)\s+\[\s*"\/outil"/, 'lancement direct, sans shell']], '`scratch` ne contient rien : pas de shell, donc `docker exec … sh` est impossible, et la forme `CMD /outil` (sans crochets) échouerait. Pour appeler du HTTPS, copiez aussi les certificats.'),
    file('entrypoint', 3, 'ENTRYPOINT et CMD ensemble', 'L\'image `alpine:3.21` doit lancer `ping` ; sans argument, elle vise `localhost` avec `-c 3`. Avec `docker run image exemple.fr`, seuls les arguments changent.', 'Dockerfile', 'dockerfile', `
FROM alpine:3.21
ENTRYPOINT ["ping"]
CMD ["-c", "3", "localhost"]
`, [[/^ENTRYPOINT\s+\[\s*"ping"\s*\]/, 'le programme dans ENTRYPOINT'], [/^CMD\s+\[\s*"-c"\s*,\s*"3"\s*,\s*"localhost"\s*\]/, 'les arguments par défaut dans CMD']], '`ENTRYPOINT` : ce que l\'image **est**. `CMD` : les arguments par défaut, remplacés par ce qui suit le nom de l\'image. Pour changer le programme : `--entrypoint`.'),
    file('utilisateur', 2, 'Des fichiers au bon propriétaire', 'Dans une image `node:22-alpine`, dossier `/app` : copiez tout en donnant les fichiers à l\'utilisateur et au groupe `node`, passez à cet utilisateur, puis lancez `node server.js`.', 'Dockerfile', 'dockerfile', `
FROM node:22-alpine
WORKDIR /app
COPY --chown=node:node . .
USER node
CMD ["node", "server.js"]
`, [[/COPY\s+--chown=node:node/, 'propriétaire donné à la copie'], [/^USER\s+node/, 'passage à l\'utilisateur node'], [/^CMD\s+\[/, 'forme avec crochets'], [/RUN\s+chown/, 'pas de RUN chown (il doublerait la taille)', { not: true }]], '`RUN chown -R` recopie tous les fichiers dans une nouvelle couche. `COPY --chown` le fait en une fois.'),
    file('apt', 2, 'Installer un paquet proprement', 'Dans `debian:12-slim`, installez `curl` et `ca-certificates` en **une seule** instruction : mise à jour de la liste, sans paquets recommandés, puis suppression de `/var/lib/apt/lists/*`.', 'Dockerfile', 'dockerfile', `
FROM debian:12-slim
RUN apt-get update \\
 && apt-get install -y --no-install-recommends curl ca-certificates \\
 && rm -rf /var/lib/apt/lists/*
`, [[/RUN\s+apt-get\s+update[\s\S]*&&[\s\S]*apt-get\s+install/, 'mise à jour et installation ensemble'], [/-y\b/, 'sans question'], [/--no-install-recommends/, 'sans paquets recommandés'], [/&&\s*\\?\s*rm\s+-rf\s+\/var\/lib\/apt\/lists/, 'nettoyage dans la même couche']], 'Dans une instruction séparée, `apt-get update` resterait en cache pendant des mois, et l\'installation échouerait un jour (404). Un `rm` dans une autre couche ne réduit pas la taille.'),
    file('nginx-spa', 3, 'Une application à page unique', 'Étape `build` : `node:22-alpine`, `/app`, `npm ci`, `npm run build` (résultat dans `/app/dist`). Étape finale : `nginx:1.27-alpine`, copie de `nginx.conf` vers `/etc/nginx/conf.d/default.conf` et du résultat vers `/usr/share/nginx/html`.', 'Dockerfile', 'dockerfile', `
FROM node:22-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:1.27-alpine
COPY nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist /usr/share/nginx/html
`, [[/COPY\s+package\*?\S*\s[\s\S]*npm\s+ci[\s\S]*COPY\s+\.\s+\.[\s\S]*npm\s+run\s+build/, 'dépendances en cache, puis construction'], [/^FROM\s+nginx:1\.27-alpine/, 'image finale nginx'], [/COPY\s+nginx\.conf\s+\/etc\/nginx\/conf\.d\/default\.conf/, 'configuration copiée'], [/COPY\s+--from=build\s+\/app\/dist\s+\/usr\/share\/nginx\/html/, 'site copié']], 'Le fichier `nginx.conf` doit contenir `try_files $uri /index.html;` : sinon, recharger `/clients/4` donne une erreur 404.'),
    file('arg-env', 2, 'ARG ou ENV', 'Déclarez un argument de construction `VERSION` valant `dev` par défaut, conservez-le dans la variable d\'environnement `APP_VERSION`, et ajoutez l\'étiquette `org.opencontainers.image.version` avec la même valeur. Base : `alpine:3.21`.', 'Dockerfile', 'dockerfile', `
FROM alpine:3.21
ARG VERSION=dev
ENV APP_VERSION=${D}VERSION
LABEL org.opencontainers.image.version=${D}VERSION
`, [[/^FROM[^\n]*\n[\s\S]*^ARG\s+VERSION=dev/, 'ARG après FROM, avec une valeur par défaut'], [/^ENV\s+APP_VERSION[= ]"?\$\{?VERSION/, 'valeur gardée à l\'exécution'], [/^LABEL\s+"?org\.opencontainers\.image\.version"?="?\$\{?VERSION/, 'étiquette']], '`ARG` n\'existe que pendant la construction, `ENV` reste dans l\'image. Un `ARG` placé avant `FROM` n\'est pas visible après. Aucun des deux n\'est secret : `docker history` les montre.'),
    file('ignore-python', 1, 'Ce que l\'image ne doit pas contenir', 'Écrivez le `.dockerignore` d\'un projet Python : dossiers `.git`, `.venv` et `__pycache__`, fichiers `.env`, et tous les `*.pyc`.', '.dockerignore', 'text', `
.git
.venv
**/__pycache__
*.pyc
.env
`, [[/^\.git\/?$/, '.git'], [/^\.venv\/?$/, '.venv'], [/__pycache__/, '__pycache__'], [/\*\.pyc/, '*.pyc'], [/^\.env/, '.env']], 'Sans ce fichier, `COPY . .` emporte vos mots de passe et l\'environnement virtuel de **votre** système, inutilisable dans le conteneur. L\'envoi du contexte devient aussi beaucoup plus rapide.'),
    file('test-etape', 3, 'Une étape de tests', 'Base commune `node:22-alpine` nommée `base` (dossier `/app`, `package*.json`, `npm ci`, code). Étape `test` : lance `npm test`. Étape finale `prod` : part de `base`, lance `node server.js`.', 'Dockerfile', 'dockerfile', `
FROM node:22-alpine AS base
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .

FROM base AS test
RUN npm test

FROM base AS prod
USER node
CMD ["node", "server.js"]
`, [[/^FROM\s+node:22-alpine\s+AS\s+base/, 'étape base'], [/^FROM\s+base\s+AS\s+test[\s\S]*?RUN\s+npm\s+(run\s+)?test/, 'étape test'], [/^FROM\s+base\s+AS\s+prod[\s\S]*CMD\s+\[\s*"node"/, 'étape prod']], '`docker build --target test .` exécute les tests dans l\'intégration continue. BuildKit **saute** une étape dont l\'image finale n\'a pas besoin : sans `--target test`, les tests ne sont pas lancés.'),
    cmd('sans-cache', 1, 'Reconstruire de zéro', 'Construisez l\'image `api:dev` depuis le dossier courant sans utiliser le cache.', ['docker build --no-cache -t api:dev .'], 'Ajoutez `--pull` pour reprendre aussi la dernière version de l\'image de base.'),
    cmd('cible', 2, 'S\'arrêter à une étape', 'Construisez seulement l\'étape `test` du Dockerfile, sous le nom `api:test`.', ['docker build --target test -t api:test .'], 'Pratique pour déboguer : on obtient une image arrêtée juste avant l\'instruction qui échoue.'),
    cmd('build-arg', 2, 'Passer un argument', 'Construisez `api:1.4` en donnant la valeur `1.4` à l\'argument de construction `VERSION`.', ['docker build --build-arg VERSION=1.4 -t api:1.4 .'], 'Jamais un mot de passe : il resterait lisible dans l\'historique de l\'image. Utilisez `--secret`.'),
    cmd('scanner', 2, 'Chercher les failles', 'Analysez l\'image `api:1.4` avec Trivy, en ne montrant que les gravités HIGH et CRITICAL.', ['trivy image --severity HIGH,CRITICAL api:1.4', 'trivy image --severity CRITICAL,HIGH api:1.4'], 'Ajoutez `--exit-code 1` dans l\'intégration continue pour bloquer. La plupart des failles viennent de l\'image de base : la mettre à jour suffit souvent.'),
    cmd('taille', 1, 'Comparer les tailles', 'Listez les images du dépôt `api` seulement.', ['docker images api', 'docker image ls api', 'docker image ls --filter reference=api', 'docker images --filter reference=api'], '`docker history api:1.4` montre ensuite quelle couche pèse le plus.'),
    q('pid1', 3, 'Dix secondes pour s\'arrêter', '`docker stop` met toujours dix secondes, et l\'application ne ferme pas proprement sa base. Cause probable ?', ['`CMD npm start` lance un shell qui ne transmet pas le signal', 'Le conteneur manque de mémoire pour s\'arrêter plus vite', 'Le port est encore utilisé par un autre conteneur', 'L\'image de base est trop ancienne'], 'Utilisez la forme `CMD ["node", "server.js"]` : votre programme devient le processus n° 1 et reçoit `SIGTERM`. L\'option `--init` aide aussi. Après dix secondes, Docker envoie `SIGKILL`.'),
    q('alpine-musl', 3, 'Alpine et les paquets compilés', '`pip install` dure 20 minutes sur `python:3.13-alpine`, et 20 secondes sur `-slim`. Pourquoi ?', ['Alpine utilise musl : certains paquets doivent être compilés sur place', 'Alpine limite volontairement la vitesse du réseau', 'La version de pip fournie avec Alpine est toujours très ancienne', 'Il manque l\'instruction EXPOSE'], 'Pour Python, `-slim` est presque toujours le meilleur choix. Alpine convient très bien à Go, Node ou nginx.'),
    q('latest', 1, 'Le danger de latest', 'Pourquoi éviter `FROM node:latest` ?', ['La construction peut changer du jour au lendemain', 'L\'image `latest` est toujours beaucoup plus lente', 'Docker refuse de la télécharger deux fois', 'Elle ne contient pas npm'], 'Fixez au moins la version majeure (`node:22-alpine`). Pour une reproductibilité totale : l\'empreinte `@sha256:…`, mise à jour par Renovate ou Dependabot.'),
    t('couche-secret', 2, 'Le fichier effacé qui reste', '`COPY cle.pem .` puis, plus loin, `RUN rm cle.pem`. La clé est-elle encore récupérable dans l\'image ? (oui ou non)', ['oui', 'Oui'], 'Chaque instruction ajoute une couche ; effacer ne fait que masquer. Montez le secret pendant la construction, ou utilisez une étape intermédiaire.'),
  ]);

  // ===================================================================== Compose
  RD.extend('compose', [
    file('limites', 2, 'Limiter un service', 'Service `api` (image `api:1.4`) : redémarrage `unless-stopped`, 512 Mo de mémoire et 1 processeur au plus, journaux `json-file` limités à 3 fichiers de 10 Mo.', 'compose.yaml', 'yaml', `
services:
  api:
    image: api:1.4
    restart: unless-stopped
    mem_limit: 512m
    cpus: 1
    logging:
      driver: json-file
      options:
        max-size: 10m
        max-file: "3"
`, [[/restart:\s*unless-stopped/, 'redémarrage'], [/(mem_limit:|memory:)\s*"?512m/, 'mémoire limitée'], [/cpus:\s*"?1(\.0)?"?/, 'processeur limité'], [/max-size:\s*"?10m/, 'taille des journaux'], [/max-file:\s*"?3"?/, 'nombre de fichiers']], 'Sans limite de journaux, un conteneur bavard remplit le disque du serveur en quelques semaines : c\'est l\'une des pannes les plus fréquentes.'),
    file('reseaux', 3, 'Cacher la base derrière l\'API', 'Trois services : `web` (nginx:1.27-alpine, port 80), `api` (api:1.4), `db` (postgres:16). Deux réseaux : `facade` (web et api) et `donnees` (api et db), ce dernier **interne**.', 'compose.yaml', 'yaml', `
services:
  web:
    image: nginx:1.27-alpine
    ports: ["80:80"]
    networks: [facade]
  api:
    image: api:1.4
    networks: [facade, donnees]
  db:
    image: postgres:16
    networks: [donnees]

networks:
  facade:
  donnees:
    internal: true
`, [[/web:[\s\S]*?networks:\s*(\[\s*facade\s*\]|\n\s*-\s*facade)/, 'web sur le réseau facade'], [/api:[\s\S]*?networks:\s*(\[\s*(facade\s*,\s*donnees|donnees\s*,\s*facade)\s*\]|\n\s*-\s*(facade|donnees)\s*\n\s*-\s*(facade|donnees))/, 'api sur les deux réseaux'], [/db:[\s\S]*?networks:\s*(\[\s*donnees\s*\]|\n\s*-\s*donnees)/, 'db sur le réseau donnees'], [/donnees:\s*\n\s*internal:\s*true/, 'réseau donnees interne'], [/5432:5432/, 'base non publiée', { not: true }]], 'Si `web` est piraté, il ne peut même pas joindre la base. `internal: true` retire aussi l\'accès à Internet.'),
    file('ancres', 3, 'Ne pas se répéter', 'Deux services, `api` et `travailleur`, partagent l\'image `app:1.0`, `restart: unless-stopped` et le fichier `.env`. Placez ces réglages dans un bloc `x-commun` avec une ancre, réutilisée par `<<`. `travailleur` lance `python taches.py`.', 'compose.yaml', 'yaml', `
x-commun: &commun
  image: app:1.0
  restart: unless-stopped
  env_file: .env

services:
  api:
    <<: *commun
    ports: ["8000:8000"]
  travailleur:
    <<: *commun
    command: python taches.py
`, [[/^x-commun:\s*&\w+/, 'bloc x- avec une ancre'], [/env_file:/, 'fichier d\'environnement'], [/api:\s*\n\s*<<:\s*\*\w+/, 'réutilisé par api'], [/travailleur:\s*\n\s*<<:\s*\*\w+/, 'réutilisé par travailleur'], [/command:\s*(python\s+taches\.py|\[\s*"?python"?\s*,\s*"?taches\.py)/, 'commande du travailleur']], 'Compose ignore toute clé qui commence par `x-`. Vérifiez le résultat final avec `docker compose config`.'),
    file('migrations', 3, 'Migrer avant de démarrer', 'Services : `db` (postgres:16, contrôle `pg_isready -U postgres`), `migration` (api:1.4, commande `npm run migrate`, attend une base **saine**), `api` (api:1.4, attend que la migration soit **terminée avec succès**).', 'compose.yaml', 'yaml', `
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: ${D}{DB_PASSWORD}
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
      retries: 10
  migration:
    image: api:1.4
    command: npm run migrate
    depends_on:
      db:
        condition: service_healthy
  api:
    image: api:1.4
    depends_on:
      migration:
        condition: service_completed_successfully
`, [[/healthcheck:[\s\S]*pg_isready/, 'contrôle de santé'], [/command:\s*\[?.*npm.*migrate/, 'commande de migration'], [/db:\s*\n\s*condition:\s*service_healthy/, 'migration après une base saine'], [/migration:\s*\n\s*condition:\s*service_completed_successfully/, 'API après la migration']], 'Un simple `depends_on: [db]` attend le **démarrage** du conteneur, pas que la base réponde.'),
    file('secrets', 3, 'Un mot de passe dans un fichier', 'Service `db` (postgres:16) : le mot de passe vient du secret `db_mdp`, lu depuis `./secrets/db_mdp.txt`. Utilisez `POSTGRES_PASSWORD_FILE`.', 'compose.yaml', 'yaml', `
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD_FILE: /run/secrets/db_mdp
    secrets:
      - db_mdp

secrets:
  db_mdp:
    file: ./secrets/db_mdp.txt
`, [[/POSTGRES_PASSWORD_FILE[:=]\s*"?\/run\/secrets\/db_mdp/, 'variable _FILE'], [/services:[\s\S]*secrets:\s*(\n\s*-\s*db_mdp|\[\s*db_mdp\s*\])/, 'secret donné au service'], [/^secrets:\s*\n\s+db_mdp:\s*\n\s+file:\s*"?\.\/secrets\/db_mdp\.txt/, 'secret déclaré'], [/POSTGRES_PASSWORD:/, 'pas de mot de passe en clair', { not: true }]], 'Une variable d\'environnement se voit avec `docker inspect`. Le secret n\'est qu\'un fichier en mémoire dans le conteneur. Ajoutez `secrets/` au `.gitignore`.'),
    file('traefik', 3, 'Le HTTPS automatique avec Caddy', 'Service `caddy` (caddy:2) : ports 80 et 443, fichier `./Caddyfile` monté en lecture seule dans `/etc/caddy/Caddyfile`, volume `certificats` monté dans `/data`. Service `api` (api:1.4) **sans** port publié.', 'compose.yaml', 'yaml', `
services:
  caddy:
    image: caddy:2
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./Caddyfile:/etc/caddy/Caddyfile:ro
      - certificats:/data
  api:
    image: api:1.4

volumes:
  certificats:
`, [[/"?80:80"?/, 'port 80'], [/"?443:443"?/, 'port 443'], [/\.\/Caddyfile:\/etc\/caddy\/Caddyfile:ro/, 'configuration en lecture seule'], [/certificats:\/data/, 'certificats conservés'], [/^volumes:\s*\n\s+certificats:/, 'volume déclaré'], [/api:\s*\n(\s{4,}.*\n?)*?\s{4,}ports:/, 'api non publiée', { not: true }]], 'Le `Caddyfile` tient en une ligne : `exemple.fr { reverse_proxy api:8000 }`. Sans le volume, les certificats seraient redemandés à chaque redémarrage, jusqu\'au blocage par Let\'s Encrypt.'),
    file('override', 2, 'Des réglages pour le développement', 'Écrivez `compose.override.yaml` : pour le service `api`, construire depuis le dossier courant, monter `./src` dans `/app/src`, et publier le port 9229 pour le débogueur.', 'compose.override.yaml', 'yaml', `
services:
  api:
    build: .
    volumes:
      - ./src:/app/src
    ports:
      - "9229:9229"
`, [[/api:\s*\n\s*build:\s*(\.|\n\s*context:\s*\.)/, 'construction locale'], [/\.\/src:\/app\/src/, 'code monté'], [/9229:9229/, 'port du débogueur']], 'Ce fichier est ajouté **tout seul** par `docker compose up`. En production, on l\'évite : `docker compose -f compose.yaml -f compose.prod.yaml up -d`.'),
    file('redis', 2, 'Un cache qui oublie bien', 'Service `cache` : `redis:7-alpine`, lancé avec 100 Mo au maximum et la politique `allkeys-lru`, sans port publié, avec un contrôle de santé `redis-cli ping`.', 'compose.yaml', 'yaml', `
services:
  cache:
    image: redis:7-alpine
    command: redis-server --maxmemory 100mb --maxmemory-policy allkeys-lru
    healthcheck:
      test: ["CMD", "redis-cli", "ping"]
      interval: 10s
`, [[/image:\s*redis:7-alpine/, 'image'], [/--maxmemory["',\s]+100mb/, 'mémoire limitée'], [/--maxmemory-policy["',\s]+allkeys-lru/, 'politique d\'oubli'], [/healthcheck:[\s\S]*redis-cli["',\s]+ping/, 'contrôle de santé'], [/ports:/, 'aucun port publié', { not: true }]], 'Sans limite, Redis grossit jusqu\'à faire tomber le serveur. Un Redis exposé sur Internet sans mot de passe est piraté en quelques minutes.'),
    cmd('un-seul-service', 1, 'Lancer une commande ponctuelle', 'Dans un **nouveau** conteneur du service `api`, supprimé ensuite, lancez `npm test`.', ['docker compose run --rm api npm test'], '`run` crée un conteneur ; `exec` entre dans celui qui tourne déjà.'),
    cmd('config', 1, 'Voir le fichier final', 'Affichez la configuration après remplacement des variables et fusion des fichiers.', ['docker compose config', 'docker compose convert'], 'Premier réflexe quand une variable semble vide.'),
    cmd('fichiers', 2, 'Deux fichiers', 'Démarrez en arrière-plan avec `compose.yaml` puis `compose.prod.yaml`.', ['docker compose -f compose.yaml -f compose.prod.yaml up -d'], 'Le second fichier complète le premier. L\'ordre compte.'),
    cmd('journaux-suivis', 1, 'Suivre deux services', 'Suivez en direct les 50 dernières lignes de `api` et `db`.', ['docker compose logs -f --tail 50 api db', 'docker compose logs -f --tail=50 api db', 'docker compose logs -f -n 50 api db'], 'Ajoutez `--since 10m` pour ne garder que les dix dernières minutes.'),
    cmd('profil', 2, 'Activer un profil', 'Démarrez en arrière-plan les services ordinaires **et** ceux du profil `outils`.', ['docker compose --profile outils up -d'], 'La variable `COMPOSE_PROFILES=outils` a le même effet.'),
    cmd('recreer', 2, 'Forcer la recréation', 'Recréez le service `api` en arrière-plan, même si rien n\'a changé, sans toucher à ses dépendances.', ['docker compose up -d --force-recreate --no-deps api'], '`docker compose restart` ne relit **pas** le fichier : une variable modifiée n\'est prise en compte qu\'avec `up -d`.'),
    cmd('attendre', 2, 'Attendre que tout soit prêt', 'Démarrez en arrière-plan et attendez que tous les contrôles de santé soient bons, dans la limite de 60 secondes.', ['docker compose up -d --wait --wait-timeout 60', 'docker compose up --wait --wait-timeout 60'], 'Parfait dans l\'intégration continue, avant de lancer les tests.'),
    q('nom-service', 1, 'L\'adresse de la base', 'Dans Compose, `api` se connecte à `localhost:5432` et reçoit « connection refused ». Que faut-il écrire ?', ['`db:5432`, le nom du service', '`127.0.0.1:5432`, plus précis', '`host.docker.internal:5432`', '`postgres://localhost`'], 'Dans un conteneur, `localhost` désigne ce conteneur. Compose crée un réseau où chaque service a son nom.'),
    q('port-interne', 2, 'Quel port utiliser ?', 'La base a `ports: ["5433:5432"]`. Quel port utilise un autre service du même fichier ?', ['5432', '5433', 'les deux fonctionnent', 'aucun sans `links`'], 'Le premier nombre ne sert que depuis votre PC. Entre conteneurs, on utilise le port réel du programme.'),
    q('down-v', 1, 'Une option dangereuse', 'Que fait `docker compose down -v` de plus que `docker compose down` ?', ['Il supprime aussi les volumes, donc les données', 'Il affiche beaucoup plus de détails pendant l\'arrêt', 'Il vérifie que les images sont à jour', 'Il conserve les réseaux'], 'Ailleurs, `-v` signifie souvent « bavard ». Ici, il efface la base. Sauvegardez avant.'),
    q('version-obsolete', 1, 'La ligne version', 'Compose affiche « the attribute `version` is obsolete ». Que faire ?', ['Supprimer cette ligne du fichier', 'La remplacer par `version: "4.0"`', 'Revenir à l\'ancienne commande `docker-compose`', 'Ajouter un guillemet autour du numéro'], 'Le format est unique depuis Compose V2. La commande s\'écrit aussi sans tiret : `docker compose`.'),
    t('env-priorite', 2, 'Qui gagne ?', '`.env` contient `PORT=3000`, et le terminal a `PORT=4000`. Quelle valeur prend `${PORT}` dans `compose.yaml` ?', ['4000'], 'La variable du terminal l\'emporte sur le fichier `.env`. En cas de doute : `docker compose config`.'),
    t('yaml-port', 3, 'Le port étrange', 'En YAML ancien, `ports: - 22:22` sans guillemets était lu comme un nombre en base 60. Quel caractère faut-il mettre autour des ports pour être tranquille ?', ['"', 'des guillemets', 'guillemets', '""', "'", 'guillemet'], 'Écrivez toujours `"22:22"`. Même prudence avec `no`, `on` et `1.10`, que YAML transforme.'),
  ]);

  // ===================================================================== SQL dans Docker
  RD.extend('docker-sql', [
    cmd('mariadb', 1, 'Démarrer MariaDB', 'Lancez `mariadb:11` en arrière-plan, conteneur `maria`, mot de passe root `secret`, base `boutique`, port 3306, données dans le volume `maria-donnees` (`/var/lib/mysql`).', ['docker run -d --name maria -e MARIADB_ROOT_PASSWORD=secret -e MARIADB_DATABASE=boutique -p 3306:3306 -v maria-donnees:/var/lib/mysql mariadb:11', 'docker run -d --name maria -e MYSQL_ROOT_PASSWORD=secret -e MYSQL_DATABASE=boutique -p 3306:3306 -v maria-donnees:/var/lib/mysql mariadb:11'], 'Les variables `MARIADB_…` et `MYSQL_…` sont acceptées toutes les deux.'),
    cmd('local-seulement', 2, 'Ne pas s\'exposer', 'Lancez `postgres:16` en arrière-plan (conteneur `pg`, mot de passe `secret`) sur le port 5432, accessible **seulement depuis votre PC**.', ['docker run -d --name pg -e POSTGRES_PASSWORD=secret -p 127.0.0.1:5432:5432 postgres:16'], 'Sans adresse, Docker écoute sur toutes les interfaces, et contourne même le pare-feu `ufw`.'),
    cmd('mysql-dump', 2, 'Sauvegarder MySQL', 'Sauvegardez la base `boutique` du conteneur `mysql` (root / `secret`) dans `boutique.sql`, sans bloquer les tables InnoDB.', ['docker exec mysql mysqldump -uroot -psecret --single-transaction boutique > boutique.sql', 'docker exec mysql mysqldump --single-transaction -uroot -psecret boutique > boutique.sql', 'docker exec mysql mysqldump -u root -psecret --single-transaction boutique > boutique.sql', 'docker exec mysql mysqldump --single-transaction -u root -psecret boutique > boutique.sql'], 'Pas de `-t` : il ajouterait des caractères parasites au fichier. `--single-transaction` prend une image cohérente pendant que l\'application travaille.'),
    cmd('mysql-restaurer', 2, 'Restaurer MySQL', 'Rechargez `boutique.sql` dans la base `boutique` du conteneur `mysql` (root / `secret`).', ['docker exec -i mysql mysql -uroot -psecret boutique < boutique.sql', 'docker exec -i mysql mysql -u root -psecret boutique < boutique.sql'], '`-i` garde l\'entrée ouverte : sans lui, le fichier n\'est jamais lu, et aucune erreur ne s\'affiche. Dans PowerShell, `<` n\'existe pas : `Get-Content boutique.sql | docker exec -i …`.'),
    cmd('taille-base', 2, 'La taille de la base', 'Affichez, sans ouvrir la console, la taille lisible de la base `boutique` (conteneur `pg`, utilisateur `postgres`) avec `pg_size_pretty(pg_database_size(\'boutique\'))`.', ['docker exec pg psql -U postgres -c "SELECT pg_size_pretty(pg_database_size(\'boutique\'));"', 'docker exec pg psql -U postgres -c "SELECT pg_size_pretty(pg_database_size(\'boutique\'))"', 'docker exec -it pg psql -U postgres -c "SELECT pg_size_pretty(pg_database_size(\'boutique\'));"', 'docker exec pg psql -U postgres -c "select pg_size_pretty(pg_database_size(\'boutique\'));"'], 'Pour les tables : `\\dt+`.'),
    cmd('csv-export', 3, 'Exporter en CSV', 'Dans la base `boutique` du conteneur `pg`, exportez la table `clients` en CSV avec en-tête vers `clients.csv` sur votre PC, grâce à `COPY … TO STDOUT`.', ['docker exec pg psql -U postgres -d boutique -c "COPY clients TO STDOUT WITH (FORMAT csv, HEADER)" > clients.csv', 'docker exec pg psql -U postgres -d boutique -c "COPY clients TO STDOUT WITH CSV HEADER" > clients.csv', 'docker exec pg psql -U postgres -d boutique -c "COPY clients TO STDOUT CSV HEADER" > clients.csv', 'docker exec pg psql -U postgres -d boutique -c "COPY clients TO STDOUT (FORMAT csv, HEADER)" > clients.csv'], '`STDOUT` envoie les lignes vers votre terminal, donc vers votre fichier. `COPY … TO \'/tmp/x.csv\'` écrirait **dans** le conteneur.'),
    cmd('volume-sauver', 3, 'Archiver un volume', 'Le conteneur est arrêté. Archivez le volume `pg-donnees` dans `pg.tgz` du dossier courant (`${PWD}`), avec un conteneur `alpine` temporaire qui monte le volume dans `/d` et le dossier dans `/s`.', ['docker run --rm -v pg-donnees:/d -v ${PWD}:/s alpine tar czf /s/pg.tgz -C /d .', 'docker run --rm -v pg-donnees:/d:ro -v ${PWD}:/s alpine tar czf /s/pg.tgz -C /d .', 'docker run --rm -v ${PWD}:/s -v pg-donnees:/d alpine tar czf /s/pg.tgz -C /d .'], 'Copier les fichiers d\'une base **en marche** donne une sauvegarde corrompue. Arrêtez-la, ou préférez `pg_dump`.'),
    cmd('connexions', 3, 'Qui est connecté ?', 'Affichez `pid`, `state` et `query` de `pg_stat_activity` dans le conteneur `pg` (utilisateur `postgres`).', ['docker exec pg psql -U postgres -c "SELECT pid, state, query FROM pg_stat_activity;"', 'docker exec pg psql -U postgres -c "SELECT pid, state, query FROM pg_stat_activity"', 'docker exec -it pg psql -U postgres -c "SELECT pid, state, query FROM pg_stat_activity;"', 'docker exec pg psql -U postgres -c "select pid, state, query from pg_stat_activity;"'], 'Une ligne `idle in transaction` ancienne bloque souvent les autres. `SELECT pg_terminate_backend(pid);` la ferme.'),
    file('init', 2, 'Créer un utilisateur limité', 'Écrivez `init.sql`, exécuté au premier démarrage : rôle `appli` avec le mot de passe `motdepasse` et le droit de se connecter, base `boutique` dont il est propriétaire.', 'init.sql', 'sql', `
CREATE ROLE appli LOGIN PASSWORD 'motdepasse';
CREATE DATABASE boutique OWNER appli;
`, [[/CREATE\s+(ROLE\s+appli\s+(WITH\s+)?(LOGIN\s+PASSWORD|PASSWORD\s+'motdepasse'\s+LOGIN)|USER\s+appli\s+(WITH\s+)?(ENCRYPTED\s+)?PASSWORD)/, 'rôle qui peut se connecter'], [/CREATE\s+DATABASE\s+boutique\s+(WITH\s+)?OWNER\s*=?\s*appli/, 'base et propriétaire'], [/SUPERUSER/, 'pas de super-utilisateur', { not: true }]], 'Placez-le dans `/docker-entrypoint-initdb.d/`. Il n\'est lu que si le volume est **vide**. Une application ne doit jamais se connecter en `postgres`.'),
    file('compose-mysql', 2, 'MySQL et phpMyAdmin', 'Service `db` : `mysql:8.4`, mot de passe root `${MDP}`, volume `donnees` sur `/var/lib/mysql`. Service `phpmyadmin` : image `phpmyadmin:5`, `PMA_HOST` valant `db`, port 8080 vers 80.', 'compose.yaml', 'yaml', `
services:
  db:
    image: mysql:8.4
    environment:
      MYSQL_ROOT_PASSWORD: ${D}{MDP}
    volumes:
      - donnees:/var/lib/mysql
  phpmyadmin:
    image: phpmyadmin:5
    environment:
      PMA_HOST: db
    ports:
      - "8080:80"

volumes:
  donnees:
`, [[/image:\s*mysql:8\.4/, 'MySQL'], [/MYSQL_ROOT_PASSWORD[:=]\s*"?\$\{?MDP/, 'mot de passe dans une variable'], [/donnees:\/var\/lib\/mysql/, 'données conservées'], [/PMA_HOST[:=]\s*"?db/, 'phpMyAdmin relié à db'], [/8080:80/, 'port publié'], [/^volumes:\s*\n\s+donnees:/, 'volume déclaré']], 'phpMyAdmin joint `db` par le nom du service. Ne l\'exposez jamais sur Internet.'),
    file('postgres-18', 3, 'Le volume change avec PostgreSQL 18', 'Service `db` : `postgres:18`, mot de passe `${MDP}`, volume `donnees` monté à l\'endroit prévu par cette version.', 'compose.yaml', 'yaml', `
services:
  db:
    image: postgres:18
    environment:
      POSTGRES_PASSWORD: ${D}{MDP}
    volumes:
      - donnees:/var/lib/postgresql

volumes:
  donnees:
`, [[/image:\s*postgres:18/, 'version 18'], [/donnees:\/var\/lib\/postgresql"?\s*$/, 'volume sur /var/lib/postgresql'], [/donnees:\/var\/lib\/postgresql\/data/, 'pas l\'ancien chemin', { not: true }], [/POSTGRES_PASSWORD[:=]\s*"?\$\{?MDP/, 'mot de passe']], 'Jusqu\'à la version 17, c\'était `/var/lib/postgresql/data`. Depuis la 18, un sous-dossier par version facilite les mises à niveau. Avec l\'ancien chemin, l\'image refuse de démarrer.'),
    file('sauvegarde-auto', 3, 'Une sauvegarde chaque nuit', 'Écrivez le script `sauver.sh` : arrêt à la première erreur, y compris dans un tube ; `pg_dump` de la base `boutique` du conteneur `pg` compressé par `gzip` vers `/sauvegardes/boutique-AAAA-MM-JJ.sql.gz` ; suppression des fichiers de plus de 14 jours.', 'sauver.sh', 'shell', `
#!/usr/bin/env bash
set -euo pipefail
docker exec pg pg_dump -U postgres boutique | gzip > "/sauvegardes/boutique-${D}(date +%F).sql.gz"
find /sauvegardes -name 'boutique-*.sql.gz' -mtime +14 -delete
`, [[/set\s+-\w*e\w*|set\s+-o\s+errexit/, 'arrêt à la première erreur'], [/pipefail/, 'erreurs vues dans un tube'], [/docker\s+exec\s+pg\s+pg_dump\b[^|]*boutique[^|]*\|\s*gzip/, 'sauvegarde compressée'], [/date\s+\+"?'?(%F|%Y-%m-%d)/, 'date dans le nom'], [/find\s+\/sauvegardes[^\n]*-mtime\s+\+14[^\n]*-delete/, 'nettoyage après 14 jours'], [/exec\s+-\w*t/, 'pas de -t', { not: true }]], 'Sans `pipefail`, un `pg_dump` en échec donne un fichier vide et un script « réussi ». Copiez ensuite la sauvegarde sur une **autre** machine, et testez une restauration chaque mois.'),
    q('oom-base', 3, 'La base s\'arrête toute seule', '`docker inspect pg` montre `OOMKilled: true`. Que s\'est-il passé ?', ['Le conteneur a dépassé sa limite de mémoire', 'Le disque qui contient le volume est plein', 'Le mot de passe a expiré', 'Le port 5432 était déjà pris'], 'Augmentez la limite, ou baissez `shared_buffers` et `work_mem` (multiplié par le nombre de connexions).'),
    q('macos-lent', 2, 'Une base très lente sur Windows', 'PostgreSQL est dix fois plus lent avec `-v C:\\donnees:/var/lib/postgresql/data` qu\'avec un volume nommé. Pourquoi ?', ['Chaque accès traverse la frontière entre Windows et Linux', 'Windows compresse automatiquement tous les fichiers', 'Un dossier Windows n\'accepte pas les accents', 'Le volume nommé garde tout en mémoire vive'], 'Et les droits de fichiers Linux n\'y sont pas respectés : la base peut refuser de démarrer. Volume nommé pour les données, dossier monté pour le code.'),
    q('sqlcmd-certificat', 3, 'SQL Server et le certificat', '`sqlcmd` répond « certificate verify failed: self-signed certificate » dans le conteneur de développement. Quelle option ajouter ?', ['`-C`, pour faire confiance au certificat', '`-N`, pour désactiver le mot de passe', '`-Q`, pour quitter après la requête', '`-E`, pour utiliser le compte Windows'], 'Depuis `mssql-tools18`, la connexion est chiffrée par défaut. En production, installez plutôt un vrai certificat.'),
    q('auth-mysql', 3, 'caching_sha2_password', 'Un vieux client répond « Authentication plugin \'caching_sha2_password\' cannot be loaded » avec MySQL 8.4. Bonne solution ?', ['Mettre à jour le client ou le pilote', 'Supprimer le mot de passe du compte root', 'Ouvrir le port 3306 à tout Internet', 'Changer le nom du conteneur'], 'L\'ancien mode `mysql_native_password` est désactivé dans la 8.4 et retiré de la 9.'),
    t('sqlite-conteneur', 2, 'SQLite en conteneur', 'Une application SQLite perd ses données à chaque nouvelle version de l\'image. Que faut-il ajouter au conteneur pour le dossier du fichier `.db` ?', ['un volume', 'volume', 'un volume nommé', '-v'], 'Montez le **dossier**, pas seulement le fichier : SQLite crée à côté des fichiers `-wal` et `-shm`.'),
  ]);
})();
