/* Bibliothèque — Docker et Compose, complément. */
(function () {
  const R = String.raw;
  const D = '$';
  const I = (t, quand, code, o) => Object.assign({ t, quand, code }, o);
  const E = (err, quand, code, o) => Object.assign({ t: 'Message : ' + err.split('\n')[0].slice(0, 70), err, quand, code }, o);
  RD.completeBiblio('docker', {
    valeurs: [['conteneur', 'Conteneur', 'web'], ['image', 'Image', 'nginx:1.27'], ['port', 'Port sur votre PC', '8080'], ['portint', 'Port dans le conteneur', '80'], ['service', 'Service Compose', 'api'], ['reseau', 'Réseau', 'reseau-app']],
    groupes: [
      { titre: 'Démarrer', items: [
        I('Lancer un site en local, tout de suite', '', R`docker run -d --name {{conteneur}} -p {{port}}:{{portint}} {{image}}
# puis http://localhost:{{port}}`),
        I('N\'exposer que sur votre PC', 'Base de données, interface d\'administration.', R`docker run -d -p 127.0.0.1:{{port}}:{{portint}} {{image}}`, { note: 'Sans ´127.0.0.1´, le port est ouvert à tout le réseau, **même** si ´ufw´ le bloque.' }),
        I('Utiliser un outil sans l\'installer', 'Node, Python, psql… dans le dossier courant.', R`docker run --rm -it -v "$PWD":/app -w /app node:22 npm test
docker run --rm -it -v "$PWD":/app -w /app python:3.12 python script.py`, { ps: 'docker run --rm -it -v "${PWD}:/app" -w /app node:22 npm test' }),
        I('Un conteneur durci', 'Exécuter en production, ou lancer du code peu sûr.', R`docker run -d --name {{conteneur}} --user 1000 --read-only --tmpfs /tmp \
  --cap-drop ALL --security-opt no-new-privileges \
  --memory 512m --cpus 1 --pids-limit 200 {{image}}`),
        I('Lire les variables dans un fichier', 'Ne pas laisser de mots de passe dans l\'historique du terminal.', R`docker run -d --env-file .env {{image}}`, { note: 'Une ligne ´CLE=valeur´ par variable, **sans** guillemets : ils feraient partie de la valeur.' }),
        I('Passer une carte graphique', 'Entraîner ou faire tourner un modèle.', R`docker run --rm --gpus all nvidia/cuda:12.4.1-base-ubuntu22.04 nvidia-smi`),
        I('Ouvrir un labo de sécurité, chez soi', 'Site volontairement vulnérable, pour s\'entraîner légalement.', R`docker run --rm -p 127.0.0.1:3000:3000 bkimminich/juice-shop`, { mots: 'owasp juice shop hacking' }),
      ] },
      { titre: 'Gérer les conteneurs', items: [
        I('Des listes lisibles', '', R`docker ps --format 'table {{.Names}}\t{{.Status}}\t{{.Ports}}'
docker ps -a --filter status=exited
docker ps --filter ancestor={{image}} -q`),
        I('Logs : retrouver le bon moment', '', R`docker logs --since 10m {{conteneur}}
docker logs --tail 100 -f -t {{conteneur}}
docker logs {{conteneur}} 2>&1 | grep -i erreur`, { ps: 'docker logs {{conteneur}} 2>&1 | Select-String erreur' }),
        I('Entrer quand il n\'y a pas de bash', '', R`docker exec -it {{conteneur}} sh
docker exec -it -u root {{conteneur}} sh       # en administrateur
docker debug {{conteneur}}                     # image sans aucun shell (Docker Desktop)`),
        I('Modifier un conteneur sans le recréer', '', R`docker update --memory 1g --restart unless-stopped {{conteneur}}
docker rename {{conteneur}} nouveau-nom`, { note: 'Les **ports** et les **variables** ne se modifient pas : il faut supprimer puis recréer le conteneur.' }),
        I('Extraire une information précise', '', R`docker inspect -f '{{.State.Health.Status}}' {{conteneur}}
docker inspect -f '{{range .NetworkSettings.Networks}}{{.IPAddress}}{{end}}' {{conteneur}}
docker inspect -f '{{json .Mounts}}' {{conteneur}}
docker port {{conteneur}}`),
        I('Voir ce qui a changé dans le conteneur', '', R`docker diff {{conteneur}}`),
        I('Suivre les évènements', 'Un conteneur redémarre sans cesse.', R`docker events --since 30m
docker inspect -f '{{.RestartCount}}' {{conteneur}}`),
        I('Attendre qu\'un service soit prêt', 'Dans un script.', R`until [ "$(docker inspect -f '{{.State.Health.Status}}' {{conteneur}})" = healthy ]; do sleep 1; done`, { ps: R`while ((docker inspect -f '{{.State.Health.Status}}' {{conteneur}}) -ne 'healthy') { Start-Sleep 1 }` }),
      ] },
      { titre: 'Images', items: [
        I('Construire pour une autre machine', 'PC classique et Mac ou Raspberry Pi (ARM).', R`docker buildx build --platform linux/amd64,linux/arm64 -t moi/app:1.0 --push .`),
        I('Reconstruire de zéro', 'Le cache garde une ancienne version.', R`docker build --no-cache --pull -t app .`),
        I('Lire toute la sortie de construction', '', R`docker build --progress=plain -t app .`),
        I('S\'arrêter à une étape', '', R`docker build --target build -t app:build .
docker run --rm -it app:build sh`),
        I('Chercher les failles d\'une image', '', R`docker scout cves {{image}}
docker run --rm -v /var/run/docker.sock:/var/run/docker.sock aquasec/trivy image {{image}}`),
        I('Copier un fichier d\'une image', 'Sans lancer le programme.', R`docker create --name tmp {{image}}
docker cp tmp:/etc/nginx/nginx.conf .
docker rm tmp`),
        I('Travailler sans Internet', 'Préparer les images d\'avance, ou les passer à un collègue.', R`docker save -o images.tar {{image}} postgres:16
docker load -i images.tar`, { mots: 'offline hors ligne exporter' }),
        I('Créer un registre local', '', R`docker run -d -p 5000:5000 --name registre registry:2
docker tag app localhost:5000/app
docker push localhost:5000/app`),
      ] },
      { titre: 'Volumes et données', items: [
        I('Sauvegarder et restaurer un volume', '', R`docker run --rm -v donnees:/d -v "$PWD":/s alpine tar czf /s/donnees.tgz -C /d .
docker run --rm -v donnees:/d -v "$PWD":/s alpine tar xzf /s/donnees.tgz -C /d`, { ps: R`docker run --rm -v donnees:/d -v "${D}{PWD}:/s" alpine tar czf /s/donnees.tgz -C /d .
docker run --rm -v donnees:/d -v "${D}{PWD}:/s" alpine tar xzf /s/donnees.tgz -C /d`, note: 'Arrêtez d\'abord le conteneur qui écrit dans le volume. Pour une base, préférez ´pg_dump´ ou ´mysqldump´.' }),
        I('Renommer ou copier un volume', 'Docker ne sait pas renommer.', R`docker volume create nouveau
docker run --rm -v ancien:/de:ro -v nouveau:/vers alpine cp -a /de/. /vers/`),
        I('Quel conteneur utilise ce volume ?', '', R`docker ps -a --filter volume=donnees`),
        I('Des fichiers créés par root', 'Impossible de les modifier depuis Linux.', R`docker run --rm -u "$(id -u):$(id -g)" -v "$PWD":/app -w /app node:22 npm ci
sudo chown -R "$(id -u):$(id -g)" .`),
      ] },
      { titre: 'Réseaux', items: [
        I('Relier deux projets Compose', '', R`docker network create commun
# dans chaque compose.yaml :
networks:
  default:
    name: commun
    external: true`, { lang: 'yaml' }),
        I('Tester la connexion entre conteneurs', '', R`docker run --rm -it --network {{reseau}} nicolaka/netshoot
# dedans : dig db, nc -zv db 5432, curl http://api:8000/sante`),
        I('Brancher un conteneur déjà lancé', '', R`docker network connect {{reseau}} {{conteneur}}
docker network disconnect {{reseau}} {{conteneur}}`),
        I('Utiliser un proxy d\'entreprise', '´docker pull´ échoue derrière un proxy.', R`# Docker Desktop : Settings, Resources, Proxies
docker build --build-arg HTTPS_PROXY=http://proxy:3128 -t app .`),
      ] },
      { titre: 'Docker Compose', items: [
        I('Ne redémarrer qu\'un service', '', R`docker compose up -d --build --no-deps {{service}}
docker compose restart {{service}}`, { note: '´restart´ ne relit **pas** ´compose.yaml´ ni ´.env´ : pour cela, ´up -d´.' }),
        I('Voir la configuration finale', 'Une variable n\'a pas la bonne valeur.', R`docker compose config
docker compose config --services`),
        I('Attendre que tout soit prêt', 'Avant de lancer les tests.', R`docker compose up -d --wait
docker compose run --rm {{service}} pytest`),
        I('Lancer plusieurs copies', '', R`docker compose up -d --scale {{service}}=3`, { note: 'Le service ne doit avoir ni ´container_name´, ni port fixe sur l\'hôte.' }),
        I('Deux exemplaires du même projet', '', R`docker compose -p test up -d
docker compose -p test down -v`),
        I('Tout arrêter, en gardant ou non les données', '', R`docker compose stop          # arrêter
docker compose down          # supprimer conteneurs et réseau, garder les volumes
docker compose down --rmi local --remove-orphans`),
        I('Repartir de zéro', '', R`docker compose down -v
docker compose up -d --build`, { danger: '´-v´ supprime les volumes : la base de données est perdue. Sauvegardez avant.' }),
        I('Recharger à chaque modification', '', R`docker compose watch`, { note: 'Avec une section ´develop: watch:´ dans le service.' }),
      ] },
      { titre: 'Nettoyage', items: [
        I('Libérer de la place, du plus doux au plus fort', '', R`docker container prune               # conteneurs arrêtés
docker image prune                   # images sans nom
docker builder prune                 # cache de construction (souvent le plus gros)
docker image prune -a --filter until=720h   # images inutilisées depuis 30 jours`),
        I('Le disque virtuel de Windows ne rétrécit pas', '´docker_data.vhdx´ reste énorme après le ménage.', R`wsl --shutdown
# Docker Desktop fermé, PowerShell administrateur :
Optimize-VHD -Path "$env:LOCALAPPDATA\Docker\wsl\disk\docker_data.vhdx" -Mode Full`, { note: '´Optimize-VHD´ demande Hyper-V (Windows Pro). Sur Windows Famille : ´diskpart´, puis ´select vdisk file=…´, ´compact vdisk´.', mots: 'wsl espace disque vhdx' }),
        I('Limiter la taille des journaux', 'Un conteneur bavard remplit le disque.', R`docker run -d --log-opt max-size=10m --log-opt max-file=3 {{image}}`),
      ] },
      { titre: 'Messages d\'erreur', items: [
        E('Cannot connect to the Docker daemon at unix:///var/run/docker.sock. Is the docker daemon running?', 'Docker n\'est pas démarré.', R`sudo systemctl start docker       # Linux
# Windows, macOS : ouvrez Docker Desktop et attendez « Engine running »`, { mots: 'error during connect dockerDesktopLinuxEngine pipe' }),
        E('permission denied while trying to connect to the Docker daemon socket', 'Votre compte Linux n\'est pas dans le groupe ´docker´.', R`sudo usermod -aG docker $USER
newgrp docker       # ou se reconnecter`, { note: 'Ce groupe donne l\'équivalent des droits root.' }),
        E('Bind for 0.0.0.0:8080 failed: port is already allocated', 'Un autre programme occupe le port.', R`docker ps --filter publish={{port}}
sudo ss -ltnp | grep :{{port}}
docker run -p 8081:{{portint}} {{image}}       # ou changer le port de gauche`, { ps: 'Get-Process -Id (Get-NetTCPConnection -LocalPort {{port}}).OwningProcess', mots: 'address already in use' }),
        E('Conflict. The container name "/web" is already in use by container', 'Un ancien conteneur porte ce nom.', R`docker rm -f {{conteneur}}
# ou relancer l'ancien :
docker start {{conteneur}}`),
        E('pull access denied for x, repository does not exist or may require \'docker login\'', 'Nom mal écrit, ou image privée.', R`docker search nginx
docker login ghcr.io`, { mots: 'manifest unknown not found' }),
        E('toomanyrequests: You have reached your pull rate limit', 'Limite de téléchargements anonymes de Docker Hub.', R`docker login`),
        E('exec format error', 'Image d\'une autre architecture, ou script sans première ligne ´#!´.', R`docker run --platform linux/amd64 {{image}}
docker image inspect -f '{{.Architecture}}' {{image}}`),
        E('exec /entrypoint.sh: no such file or directory', 'Le fichier existe, mais ses fins de ligne sont celles de Windows (CRLF).', R`sed -i 's/\r$//' entrypoint.sh
echo "*.sh text eol=lf" >> .gitattributes`, { mots: 'bad interpreter ^M' }),
        E('no space left on device', 'Disque plein, ou plein de couches inutiles.', R`docker system df
docker builder prune
docker system prune`),
        E('COPY failed: file not found in build context', 'Le fichier est hors du dossier de construction, ou exclu par ´.dockerignore´.', R`cat .dockerignore
docker build -f docker/Dockerfile .      # le « . » est le contexte : partir de la racine`, { mots: 'failed to compute cache key not found' }),
        E('Mounts denied: The path is not shared from the host', 'Dossier non autorisé dans Docker Desktop.', R`# Docker Desktop : Settings, Resources, File sharing`),
        E('invalid reference format', 'Majuscule, espace ou chemin sans guillemets.', R`docker run -v "$PWD":/app {{image}}      # guillemets autour du chemin`, { ps: 'docker run -v "${PWD}:/app" {{image}}' }),
        E('OCI runtime exec failed: exec: "bash": executable file not found in $PATH', 'L\'image n\'a pas ce programme (alpine, slim…).', R`docker exec -it {{conteneur}} sh`),
        E('Exited (137)', 'Arrêté de force : mémoire dépassée, ou ´docker kill´.', R`docker inspect -f '{{.State.OOMKilled}}' {{conteneur}}
docker run --memory 1g {{image}}`),
        E('the input device is not a TTY', '´-t´ utilisé dans un script ou avec un tube.', R`docker exec -i {{conteneur}} sh < script.sh      # -i sans -t`),
        E('WSL 2 installation is incomplete / virtualization is not enabled', 'Windows n\'est pas prêt pour Docker.', R`wsl --install
wsl --update
# puis activer la virtualisation (VT-x, AMD-V) dans le BIOS`),
      ] },
    ],
  });
})();
