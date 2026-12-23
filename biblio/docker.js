/* Bibliothèque — Docker et Docker Compose. */
(function () {
  const R = String.raw;
  const I = (t, quand, code, note, lang) => ({ t, quand, code, note, lang });
  RD.addBiblio({
    id: 'docker', titre: 'Docker & Compose', icone: '🐳', lang: 'bash',
    resume: 'Images, conteneurs, volumes, réseaux, Dockerfile, Compose, nettoyage et dépannage.',
    intro: R`**Docker** emballe une application avec tout ce dont elle a besoin (système de base, bibliothèques, configuration) dans une **image**. Une image lancée devient un **conteneur** : un processus isolé, qui démarre en une seconde et se comporte pareil sur votre PC, sur celui d'un collègue et sur le serveur.

| Mot | Analogie |
|---|---|
| **Image** | une recette, ou un moule (en lecture seule) |
| **Conteneur** | le gâteau cuit à partir du moule (on peut en faire plusieurs) |
| **Dockerfile** | le texte de la recette |
| **Registre** (Docker Hub, GHCR…) | la bibliothèque de recettes partagées |
| **Volume** | un disque externe branché au conteneur : les données survivent à sa suppression |
| **Compose** | un chef d'orchestre qui lance plusieurs conteneurs ensemble (app + base + cache) |

Les commandes s'écrivent dans un terminal. Remplacez les noms (´monapp´, ´web´…) par les vôtres.`,
    groupes: [
      { titre: 'Démarrer', items: [
        I('Vérifier l\'installation', 'Après l\'installation de Docker Desktop ou Docker Engine.', R`docker version
docker info
docker run hello-world`),
        I('Lancer un conteneur', 'Démarrer un service à partir d\'une image.', R`docker run -d --name web -p 8080:80 nginx`, R`´-d´ : en arrière-plan. ´--name´ : un nom lisible. ´-p 8080:80´ : le port 8080 **de votre machine** redirige vers le port 80 **du conteneur**. Ouvrez http://localhost:8080.`),
        I('Lancer un conteneur interactif', 'Tester une image, avoir un shell jetable.', R`docker run -it --rm python:3.12 python
docker run -it --rm ubuntu bash`, R`´-it´ : interactif avec terminal. ´--rm´ : supprimé automatiquement à la sortie.`),
        I('Variables d\'environnement', 'Configurer un conteneur (mots de passe, URL…).', R`docker run -d --name db -e POSTGRES_PASSWORD=secret -e POSTGRES_DB=boutique -p 5432:5432 postgres:16
docker run --env-file .env monapp`),
        I('Redémarrage automatique', 'Service qui doit survivre aux redémarrages de la machine.', R`docker run -d --restart unless-stopped --name web nginx`, R`Valeurs : ´no´, ´on-failure´, ´always´, ´unless-stopped´.`),
        I('Limiter les ressources', 'Empêcher un conteneur de saturer la machine.', R`docker run -d --memory 512m --cpus 1.5 monapp`),
      ] },
      { titre: 'Gérer les conteneurs', items: [
        I('Lister', 'Voir ce qui tourne.', R`docker ps          # conteneurs en cours
docker ps -a       # tous, y compris arrêtés`),
        I('Arrêter, démarrer, redémarrer', 'Contrôler un conteneur existant.', R`docker stop web
docker start web
docker restart web`),
        I('Supprimer', 'Retirer un conteneur.', R`docker rm web          # doit être arrêté
docker rm -f web       # force (arrête puis supprime)`),
        I('Voir les logs', 'Comprendre une erreur, suivre l\'activité.', R`docker logs web
docker logs -f --tail 100 web      # suivre en direct les 100 dernières lignes
docker logs --since 10m web`),
        I('Entrer dans un conteneur', 'Inspecter les fichiers, lancer une commande à l\'intérieur.', R`docker exec -it web sh          # ou bash si disponible
docker exec web ls /usr/share/nginx/html
docker exec -it db psql -U postgres`),
        I('Copier des fichiers', 'Récupérer un fichier de log, injecter une config.', R`docker cp web:/etc/nginx/nginx.conf ./nginx.conf
docker cp ./index.html web:/usr/share/nginx/html/`),
        I('Inspecter', 'Adresse IP, variables, montages, état de santé.', R`docker inspect web
docker inspect -f '{{.NetworkSettings.IPAddress}}' web
docker port web`),
        I('Consommation de ressources', 'Diagnostiquer un conteneur gourmand.', R`docker stats
docker top web`),
      ] },
      { titre: 'Images', items: [
        I('Lister et télécharger', 'Gérer les images locales.', R`docker images
docker pull postgres:16-alpine`, R`Le **tag** (´:16-alpine´) désigne la version. Évitez ´latest´ en production : il change sans prévenir.`),
        I('Construire une image', 'À partir d\'un Dockerfile dans le dossier courant.', R`docker build -t monapp:1.0 .
docker build -t monapp:1.0 -f docker/Dockerfile .
docker build --no-cache -t monapp:1.0 .`, R`Le ´.´ final est le **contexte** : le dossier envoyé à Docker. Excluez le superflu avec un fichier ´.dockerignore´.`),
        I('Publier une image', 'Partager sur un registre.', R`docker login
docker tag monapp:1.0 monutilisateur/monapp:1.0
docker push monutilisateur/monapp:1.0`),
        I('Historique et taille des couches', 'Comprendre pourquoi une image est lourde.', R`docker history monapp:1.0`),
        I('Supprimer une image', 'Libérer de la place.', R`docker rmi monapp:1.0
docker image prune         # images orphelines (<none>)
docker image prune -a      # toutes les images non utilisées`),
        I('Sauvegarder une image dans un fichier', 'Transférer sans registre (machine hors ligne).', R`docker save -o monapp.tar monapp:1.0
docker load -i monapp.tar`),
      ] },
      { titre: 'Dockerfile', intro: R`Chaque instruction crée une **couche**. Docker réutilise les couches inchangées (cache) : mettez ce qui change le moins **en haut**.`, items: [
        I('Dockerfile Python', 'Conteneuriser une API Python.', R`FROM python:3.12-slim
WORKDIR /app
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
EXPOSE 8000
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]`, R`On copie ´requirements.txt´ **avant** le code : tant que les dépendances ne changent pas, ´pip install´ n'est pas relancé.`, 'dockerfile'),
        I('Dockerfile Node (multi-étapes)', 'Construire un front ou une API Node avec une image finale légère.', R`FROM node:20-alpine AS build
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
EXPOSE 80`, R`Le **multi-étapes** compile dans une première image puis ne garde que le résultat : l'image finale ne contient ni Node ni les sources.`, 'dockerfile'),
        I('Dockerfile Java (Spring Boot)', 'Conteneuriser une application Java.', R`FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn -q dependency:go-offline
COPY src ./src
RUN mvn -q package -DskipTests

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app/target/*.jar app.jar
EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]`, '', 'dockerfile'),
        I('Les instructions', 'Mémo des mots-clés.', R`FROM image:tag            # image de départ
WORKDIR /app              # dossier de travail
COPY src dest             # copier des fichiers
RUN commande              # exécuter pendant la construction
ENV CLE=valeur            # variable d'environnement
ARG VERSION=1             # variable de construction (--build-arg)
EXPOSE 8080               # documente le port (ne le publie pas)
USER appuser              # ne pas tourner en root
HEALTHCHECK CMD curl -f http://localhost:8080/health || exit 1
CMD ["prog", "arg"]       # commande par défaut (remplaçable)
ENTRYPOINT ["prog"]       # programme principal (CMD devient ses arguments)`, '', 'dockerfile'),
        I('.dockerignore', 'Éviter d\'envoyer node_modules, .git, secrets…', R`node_modules
.git
.env
dist
__pycache__
*.log`, '', 'text'),
      ] },
      { titre: 'Volumes et données', items: [
        I('Volume nommé', 'Données qui doivent survivre au conteneur (bases de données).', R`docker volume create pgdata
docker run -d --name db -v pgdata:/var/lib/postgresql/data -e POSTGRES_PASSWORD=secret postgres:16`, R`Sans volume, **supprimer le conteneur supprime les données**.`),
        I('Monter un dossier local (bind mount)', 'Développement : modifier le code sans reconstruire l\'image.', R`docker run -d -p 8080:80 -v "$(pwd)/site:/usr/share/nginx/html:ro" nginx
# PowerShell : -v "$` + `{PWD}/site:/usr/share/nginx/html:ro"`, R`´:ro´ = lecture seule.`),
        I('Lister, inspecter, supprimer', 'Gérer les volumes.', R`docker volume ls
docker volume inspect pgdata
docker volume rm pgdata
docker volume prune        # volumes non utilisés (attention : données perdues)`),
        I('Sauvegarder un volume', 'Copie de sécurité des données.', R`docker run --rm -v pgdata:/data -v "$(pwd):/backup" alpine tar czf /backup/pgdata.tgz -C /data .`),
      ] },
      { titre: 'Réseaux', items: [
        I('Faire communiquer deux conteneurs', 'Une application qui parle à sa base.', R`docker network create monreseau
docker run -d --name db  --network monreseau -e POSTGRES_PASSWORD=secret postgres:16
docker run -d --name api --network monreseau -e DATABASE_URL=postgres://postgres:secret@db:5432/postgres monapi`, R`Sur un même réseau, un conteneur en joint un autre **par son nom** (´db´), pas par ´localhost´ : dans un conteneur, ´localhost´ désigne le conteneur lui-même.`),
        I('Lister et inspecter', 'Diagnostiquer la connectivité.', R`docker network ls
docker network inspect monreseau
docker network connect monreseau web`),
        I('Joindre la machine hôte depuis un conteneur', 'Un conteneur qui appelle un service lancé sur votre PC.', R`# Docker Desktop (Windows, macOS)
curl http://host.docker.internal:3000
# Linux : docker run --add-host=host.docker.internal:host-gateway ...`),
      ] },
      { titre: 'Docker Compose', intro: R`Compose décrit toute une application (plusieurs conteneurs, réseaux, volumes) dans un fichier ´compose.yaml´ et la lance d'une seule commande.`, items: [
        I('Fichier compose type', 'Application + base de données + cache.', R`services:
  api:
    build: .
    ports:
      - "8000:8000"
    environment:
      DATABASE_URL: postgres://postgres:secret@db:5432/boutique
    depends_on:
      db:
        condition: service_healthy
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: secret
      POSTGRES_DB: boutique
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres"]
      interval: 5s
  cache:
    image: redis:7-alpine
volumes:
  pgdata:`, R`Compose crée un réseau commun : ´api´ joint la base avec l'hôte ´db´.`, 'yaml'),
        I('Lancer et arrêter', 'Cycle de vie de l\'application.', R`docker compose up -d              # démarrer (en arrière-plan)
docker compose up -d --build      # reconstruire les images avant
docker compose down               # arrêter et supprimer les conteneurs
docker compose down -v            # … et les volumes (données perdues)`),
        I('Suivre et déboguer', 'Logs, état, shell.', R`docker compose ps
docker compose logs -f api
docker compose exec db psql -U postgres boutique
docker compose restart api`),
        I('Lancer une commande ponctuelle', 'Migrations, tests, scripts.', R`docker compose run --rm api python manage.py migrate`),
        I('Plusieurs environnements', 'Surcharger la configuration (dev, prod).', R`docker compose -f compose.yaml -f compose.prod.yaml up -d
docker compose --env-file .env.prod up -d
docker compose config          # affiche la configuration finale fusionnée`),
      ] },
      { titre: 'Nettoyage', items: [
        I('Espace utilisé', 'Savoir ce qui prend de la place.', R`docker system df`),
        I('Tout nettoyer', 'Récupérer de l\'espace disque.', R`docker system prune          # conteneurs arrêtés, réseaux inutilisés, images orphelines, cache
docker system prune -a       # + toutes les images non utilisées
docker system prune -a --volumes   # + volumes : supprime des données !`),
        I('Supprimer tous les conteneurs arrêtés', 'Ménage ciblé.', R`docker container prune
docker builder prune         # cache de construction`),
      ] },
      { titre: 'Dépannage', items: [
        I('Le conteneur s\'arrête aussitôt', 'docker ps ne le montre pas.', R`docker ps -a                  # voir le code de sortie (Exited (1))
docker logs monconteneur      # lire l'erreur`, R`Un conteneur vit tant que son processus principal tourne. Si la commande se termine (script fini, erreur de config), le conteneur s'arrête.`),
        I('Port déjà utilisé', 'Erreur « port is already allocated ».', R`docker ps --format "table {{.Names}}\t{{.Ports}}"
# changer le port côté machine : -p 8081:80`),
        I('« Connection refused » vers la base', 'L\'application ne joint pas la base.', R`# 1. même réseau ? utiliser le nom du service (db), pas localhost
# 2. la base est-elle prête ? docker compose logs db, healthcheck + depends_on
# 3. l'application écoute-t-elle sur 0.0.0.0 et pas 127.0.0.1 ?`),
        I('Les modifications ne sont pas prises en compte', 'Code modifié, comportement inchangé.', R`docker compose up -d --build
docker build --no-cache -t monapp .`),
      ] },
    ],
  });
})();
