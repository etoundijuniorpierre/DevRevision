/* Leçons du parcours DevOps : Docker, Compose, bases SQL sous Docker, Git, Linux, Bash, CI/CD, Kubernetes, cloud. */
(function () {
  const R = String.raw;

  RD.lessons('docker-cli', [
    { t: 'Pourquoi Docker ?', md: R`
### Le problème : « chez moi, ça marche »
Votre application fonctionne sur votre portable avec Python 3.12, PostgreSQL 16 et une bibliothèque système précise. Sur le serveur, il y a Python 3.9, PostgreSQL 13… et plus rien ne marche. Docker résout ce problème en **emballant l'application avec tout ce dont elle a besoin**.

### Image et conteneur
| Notion | Analogie | Exemple |
|---|---|---|
| **Image** | une recette figée, ou une classe | ´postgres:16´, ´python:3.12-slim´ |
| **Conteneur** | un plat préparé à partir de la recette, ou un objet | le conteneur ´db´ qui tourne en ce moment |
| **Registre** | le livre de recettes partagé | Docker Hub, GitHub Container Registry |

Une même image peut lancer dix conteneurs. Chaque conteneur a son propre système de fichiers modifiable, son réseau, ses processus.

>? Un conteneur n'est **pas** une machine virtuelle : il partage le noyau du système hôte. C'est un processus isolé, d'où un démarrage en une seconde et quelques Mo de surcoût.

### Le cycle de vie
´´´bash
docker pull nginx                          # télécharger l'image
docker run -d -p 8080:80 --name web nginx  # créer et démarrer un conteneur
docker ps                                  # voir ce qui tourne
docker logs -f web                         # lire les journaux
docker exec -it web bash                   # entrer dedans
docker stop web && docker rm web           # arrêter puis supprimer
´´´

### Les options de ´docker run´ à connaître
| Option | Rôle | Exemple |
|---|---|---|
| ´-d´ | en arrière-plan (détaché) | |
| ´-p hôte:conteneur´ | publier un port | ´-p 8080:80´ → http://localhost:8080 |
| ´--name´ | donner un nom | ´--name db´ |
| ´-e NOM=valeur´ | variable d'environnement | ´-e POSTGRES_PASSWORD=secret´ |
| ´-v volume:/chemin´ | persister des données | ´-v pgdata:/var/lib/postgresql/data´ |
| ´--rm´ | supprimer à l'arrêt | conteneurs jetables |
| ´-it´ | interactif avec terminal | ´docker run -it python:3.12 python´ |
| ´--network´ | brancher sur un réseau | ´--network reseau-app´ |

>! Sans volume, **les données disparaissent avec le conteneur**. Pour une base de données, un volume est obligatoire.

>+ Image = modèle figé ; conteneur = instance qui tourne. On publie des ports avec ´-p hôte:conteneur´, on persiste avec ´-v´, on configure avec ´-e´.
` },
    { t: 'Réseaux, volumes et ménage', md: R`
### Les volumes
Un **volume nommé** (´-v pgdata:/var/lib/postgresql/data´) est géré par Docker et survit à la suppression du conteneur. Un **montage de dossier** (´-v ./site:/usr/share/nginx/html:ro´) relie un dossier de votre machine : idéal en développement pour voir ses modifications en direct.

´´´bash
docker volume ls
docker volume inspect pgdata
docker volume rm pgdata        # supprime les données !
´´´

### Les réseaux
Les conteneurs d'un même **réseau** se joignent **par leur nom** :
´´´bash
docker network create reseau-app
docker run -d --name db  --network reseau-app -e POSTGRES_PASSWORD=secret postgres:16
docker run -d --name api --network reseau-app -e DATABASE_URL=postgresql://postgres:secret@db:5432/postgres monapi
´´´
>! Dans le conteneur ´api´, ´localhost´ désigne ´api´ lui-même, pas votre machine ni la base. On utilise le nom ´db´.

### Observer
´´´bash
docker inspect db     # tout : IP, volumes, variables
docker stats          # CPU / mémoire en direct
docker top db         # processus du conteneur
´´´

### Faire le ménage
´´´bash
docker container prune   # conteneurs arrêtés
docker image prune       # images orphelines
docker system df         # place occupée
docker system prune      # un peu de tout (demande confirmation)
´´´

>* Fixez toujours la version des images (´postgres:16.4´ plutôt que ´latest´), limitez les ressources en production (´--memory´, ´--cpus´) et utilisez ´--restart unless-stopped´ pour les services.
` },
  ]);

  RD.lessons('dockerfile', [
    { t: 'Écrire un bon Dockerfile', md: R`
### La recette d'une image
´´´dockerfile
FROM python:3.12-slim          # 1. image de base
WORKDIR /app                   # 2. dossier de travail
COPY requirements.txt .        # 3. d'abord les dépendances…
RUN pip install --no-cache-dir -r requirements.txt
COPY . .                       # 4. …puis le code
EXPOSE 8000                    # 5. documentation du port
CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
´´´

| Instruction | Quand s'exécute-t-elle ? | Rôle |
|---|---|---|
| ´FROM´ | construction | point de départ |
| ´RUN´ | construction | installer, compiler (crée une couche) |
| ´COPY´ | construction | copier des fichiers dans l'image |
| ´ENV´ | construction et exécution | variable d'environnement |
| ´USER´ | construction et exécution | utilisateur courant |
| ´CMD´ / ´ENTRYPOINT´ | **démarrage du conteneur** | commande principale |

### Le cache des couches
Chaque instruction produit une **couche** mise en cache. Dès qu'une couche change, toutes les suivantes sont reconstruites. D'où la règle : **ce qui change rarement en haut, ce qui change souvent en bas**. Copier ´requirements.txt´ seul avant le code évite de réinstaller toutes les dépendances à chaque modification d'une ligne.

### La construction multi-étapes
Compiler demande des outils lourds (JDK, Maven, Node, compilateur Go) qui n'ont rien à faire en production :
´´´dockerfile
FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /src
COPY . .
RUN mvn -q package -DskipTests

FROM eclipse-temurin:21-jre
COPY --from=build /src/target/app.jar /app.jar
USER 1000
ENTRYPOINT ["java", "-jar", "/app.jar"]
´´´
L'image finale ne contient que le JRE et le ´.jar´.

### Sécurité et propreté
- un fichier **.dockerignore** (´node_modules´, ´.git´, ´.env´) ;
- **jamais de secret** dans l'image (´ENV PASSWORD=…´ se lit avec ´docker history´) ;
- un utilisateur **non root** (´USER app´) ;
- des images de base minimales (´-slim´, ´-alpine´, ´distroless´, ´scratch´ pour Go) ;
- un ´HEALTHCHECK´ pour que l'orchestrateur sache si l'application répond.

>+ ´RUN´ à la construction, ´CMD´ au démarrage. Dépendances avant le code. Multi-étapes pour les langages compilés. Pas de secrets, pas de root.
` },
  ]);

  RD.lessons('compose', [
    { t: 'Docker Compose : toute l\'application en un fichier', md: R`
### Pourquoi Compose ?
Une application réelle = API + base + cache + parfois un front et un proxy. Les lancer avec cinq ´docker run´ est pénible et source d'erreurs. **Compose** décrit tout dans ´compose.yaml´ :

´´´yaml
services:
  db:
    image: postgres:16
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: ${'$'}{DB_PASSWORD}
      POSTGRES_DB: boutique
    volumes:
      - pgdata:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app"]
      interval: 5s

  api:
    build: .
    ports:
      - "8000:8000"
    environment:
      DATABASE_URL: postgresql://app:${'$'}{DB_PASSWORD}@db:5432/boutique
    depends_on:
      db:
        condition: service_healthy

volumes:
  pgdata:
´´´

### Ce que Compose fait pour vous
- crée un **réseau** commun : les services se joignent par leur nom (´db´, ´api´) ;
- crée les **volumes** déclarés ;
- lit le fichier **.env** pour remplacer ´${'$'}{DB_PASSWORD}´ ;
- démarre dans l'ordre des dépendances.

### Les commandes
´´´bash
docker compose up -d            # tout démarrer
docker compose up -d --build    # reconstruire après une modification
docker compose ps               # état
docker compose logs -f api      # journaux d'un service
docker compose exec api bash    # entrer dans un service
docker compose down             # tout arrêter (volumes conservés)
docker compose down -v          # … et supprimer les volumes
´´´

>! ´depends_on´ seul attend que le conteneur **démarre**, pas que la base soit **prête**. Ajoutez un ´healthcheck´ et ´condition: service_healthy´.

>* Ne publiez (´ports´) que ce qui doit être accessible de l'extérieur. La base et le cache n'ont besoin d'aucun port publié : l'API les joint par le réseau interne.
` },
  ]);

  RD.lessons('docker-sql', [
    { t: 'PostgreSQL et MySQL en conteneur', md: R`
### Lancer une base en une commande
´´´bash
# PostgreSQL
docker run -d --name pg -e POSTGRES_PASSWORD=secret -p 5432:5432 \
  -v pgdata:/var/lib/postgresql/data postgres:16

# MySQL
docker run -d --name mysql -e MYSQL_ROOT_PASSWORD=root -e MYSQL_DATABASE=ecole \
  -p 3306:3306 -v mysqldata:/var/lib/mysql mysql:8.4
´´´

### Se connecter
| Depuis… | Adresse |
|---|---|
| votre machine (application, DBeaver, pgAdmin) | ´localhost:5432´ (port publié) |
| un autre conteneur du même réseau | ´pg:5432´ (nom du conteneur) |
| l'intérieur du conteneur | ´docker exec -it pg psql -U postgres´ |

### Les méta-commandes de psql
| Commande | Rôle |
|---|---|
| ´\l´ | lister les bases |
| ´\c boutique´ | se connecter à une base |
| ´\dt´ | lister les tables |
| ´\d clients´ | structure d'une table |
| ´\q´ | quitter |

### Initialiser, sauvegarder, restaurer
´´´bash
# scripts .sql exécutés automatiquement à la première création
docker run -d -v ./init:/docker-entrypoint-initdb.d … postgres:16

# sauvegarde logique cohérente
docker exec pg pg_dump -U postgres -d boutique -f /tmp/boutique.sql
docker cp pg:/tmp/boutique.sql .

# restauration
docker cp boutique.sql pg:/tmp/
docker exec pg psql -U postgres -d boutique -f /tmp/boutique.sql
´´´

>? Les scripts de ´/docker-entrypoint-initdb.d´ ne s'exécutent que si le volume de données est **vide**. Pour rejouer l'initialisation : ´docker compose down -v´.

>+ Volume nommé pour les données, ´localhost´ depuis l'hôte, nom du conteneur entre conteneurs, ´pg_dump´ pour sauvegarder. Le SQL que vous apprenez dans le parcours SQL s'exécute tel quel dans ces bases.
` },
  ]);

  RD.lessons('git', [
    { t: 'Git : comprendre les trois zones', md: R`
### Ce que fait Git
Git enregistre des **instantanés** (commits) de votre projet. Vous pouvez revenir en arrière, comparer, travailler sur plusieurs idées en parallèle (branches) et fusionner le travail de plusieurs personnes.

### Les zones
´´´
dossier de travail  --git add-->  zone de préparation  --git commit-->  historique local  --git push-->  dépôt distant
´´´

### Le quotidien
´´´bash
git status                        # où en suis-je ?
git diff                          # qu'ai-je modifié ?
git add app.py                    # préparer
git commit -m "Ajoute le panier"  # enregistrer
git log --oneline                 # historique
git pull                          # récupérer le travail des autres
git push                          # envoyer le mien
´´´

### Les branches
´´´bash
git switch -c feature/panier   # créer une branche et y aller
# … commits …
git switch main
git merge feature/panier       # fusionner
git branch -d feature/panier
´´´
En équipe, on ne fusionne pas soi-même dans ´main´ : on ouvre une **pull request**, un collègue relit, la CI lance les tests, puis on fusionne.

### Réparer ses erreurs
| Situation | Commande |
|---|---|
| retirer un fichier préparé par erreur | ´git restore --staged fichier´ |
| annuler ses modifications locales d'un fichier | ´git restore fichier´ |
| corriger le dernier message (non poussé) | ´git commit --amend -m "…"´ |
| annuler un commit déjà publié | ´git revert <id>´ (nouveau commit inverse) |
| mettre de côté pour changer de branche | ´git stash´ puis ´git stash pop´ |

>! N'utilisez jamais ´git push --force´ sur une branche partagée. Et un secret commité doit être **changé**, même si on le supprime ensuite : il reste dans l'historique.

>* Petits commits, messages clairs (« Corrige l'arrondi du total TTC »), un ´.gitignore´ dès le début (´.env´, ´node_modules´, ´.venv´).
` },
  ]);

  RD.lessons('linux', [
    { t: 'Survivre et travailler dans un terminal Linux', md: R`
### Se repérer
´´´bash
pwd             # où suis-je ?
ls -la          # contenu détaillé, fichiers cachés compris
cd /var/log     # chemin absolu (commence par /)
cd ..           # dossier parent
cd ~            # dossier personnel
´´´

### Fichiers
´´´bash
mkdir -p projet/src     touch notes.txt     cat config.ini
cp -r site sauvegarde   mv ancien.txt nouveau.txt   rm -r tmp
less gros.log           tail -f app.log     head -n 20 data.csv
´´´

### Chercher
´´´bash
grep -rn "TODO" src            # dans le contenu
find /var/log -name "*.log"    # par nom
´´´

### Les droits
´-rwxr-x---´ : propriétaire (rwx), groupe (r-x), autres (---). En octal : r=4, w=2, x=1 → ´750´.
´´´bash
chmod +x deploy.sh      chmod 600 cle.pem
sudo chown -R www-data:www-data /var/www/site
´´´

### Processus et services
´´´bash
ps aux | grep nginx      kill 1234         top / htop
systemctl status nginx   sudo systemctl restart nginx   sudo systemctl enable nginx
journalctl -u nginx -f
´´´

### Réseau et serveurs distants
´´´bash
ss -tlnp                              # ports en écoute
curl http://localhost:8000/api        # tester une API
ssh -i cle.pem ubuntu@203.0.113.10    # se connecter
scp -i cle.pem site.zip ubuntu@203.0.113.10:/tmp
´´´

### La philosophie Unix : combiner
´´´bash
cut -d' ' -f1 access.log | sort | uniq -c | sort -rn | head -5
´´´
Chaque outil fait une chose ; le tube ´|´ envoie la sortie de l'un à l'entrée du suivant.

>+ Lire avant d'agir (´ls´, ´cat´, ´status´), ´sudo´ seulement quand c'est nécessaire, et attention à ´rm -rf´ : il n'y a pas de corbeille.
` },
  ]);

  RD.lessons('bash', [
    { t: 'Écrire des scripts Bash fiables', md: R`
### Squelette
´´´bash
#!/bin/bash
set -euo pipefail          # s'arrêter à la première erreur

nom="${'$'}{1:-monde}"           # 1er argument, ou "monde" par défaut
echo "Bonjour ${'$'}nom"
´´´

### Variables, calculs, lecture
´´´bash
total=0
read -r a b                 # lire deux valeurs sur une ligne
total=$(( a + b ))          # arithmétique entière
fichiers=$(ls | wc -l)      # résultat d'une commande
´´´
>! Pas d'espace autour du ´=´ : ´x=5´ et non ´x = 5´. Et mettez **toujours** les variables entre guillemets : ´"${'$'}fichier"´.

### Conditions
´´´bash
if (( n % 2 == 0 )); then echo pair; else echo impair; fi    # nombres
if [ -z "${'$'}nom" ]; then echo vide; fi                          # chaîne vide
if [ -f config.ini ]; then echo "le fichier existe"; fi         # fichier
´´´

### Boucles
´´´bash
for (( i = 1; i <= 5; i++ )); do echo ${'$'}i; done
for f in *.log; do gzip "${'$'}f"; done
while read -r ligne; do echo "> ${'$'}ligne"; done < fichier.txt
´´´

### Fonctions
´´´bash
sauvegarder() {
  local source="${'$'}1"
  tar -czf "${'$'}source-$(date +%F).tar.gz" "${'$'}source"
}
sauvegarder site
´´´

### Les outils de texte
| Outil | Usage typique |
|---|---|
| ´grep´ | filtrer des lignes |
| ´cut´ | extraire des colonnes |
| ´sort´, ´uniq -c´ | trier, compter |
| ´tr´ | remplacer des caractères |
| ´sed´ | rechercher/remplacer |
| ´awk´ | traiter des colonnes, calculer |

>* Au-delà de 50 lignes ou dès qu'il y a des structures de données, passez à Python : plus lisible, plus testable.
` },
  ]);

  RD.lessons('cicd', [
    { t: 'CI/CD : automatiser tests et déploiements', md: R`
### Le principe
À chaque ´git push´, un robot :
1. récupère le code ;
2. installe les dépendances ;
3. lance l'analyse statique et les **tests** ;
4. construit l'artefact (image Docker) ;
5. le **déploie** (en préproduction, puis en production).

Si une étape échoue, tout s'arrête et l'équipe est prévenue. On détecte les problèmes en minutes, pas en semaines.

### Un workflow GitHub Actions
´´´yaml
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
      - run: pytest
  image:
    needs: tests
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - uses: docker/login-action@v3
        with:
          registry: ghcr.io
          username: ${'$'}{{ github.actor }}
          password: ${'$'}{{ secrets.REGISTRY_TOKEN }}
      - uses: docker/build-push-action@v6
        with:
          push: true
          tags: ghcr.io/awa/boutique:${'$'}{{ github.sha }}
´´´

| Notion | Rôle |
|---|---|
| ´on´ | déclencheurs (push, pull request, horaire, manuel) |
| ´jobs´ | tâches, en parallèle par défaut |
| ´needs´ | ordre entre tâches |
| ´steps´ | étapes : une action réutilisable (´uses´) ou une commande (´run´) |
| ´secrets´ | valeurs sensibles stockées chiffrées dans GitHub |
| ´matrix´ | répéter sur plusieurs versions |

### Stratégies de déploiement
- **rolling update** : remplacer les instances une par une ;
- **blue/green** : deux environnements, bascule instantanée, retour arrière facile ;
- **canary** : 5 % du trafic sur la nouvelle version, puis on élargit.

>+ Tests à chaque push, déploiement automatique de ce qui est vert, secrets dans le coffre de la plateforme, image étiquetée par commit pour pouvoir revenir en arrière.
` },
  ]);

  RD.lessons('k8s', [
    { t: 'Kubernetes en 10 minutes', md: R`
### Pourquoi un orchestrateur ?
Avec 30 conteneurs sur 10 serveurs, qui redémarre ceux qui plantent, répartit la charge, met à jour sans coupure ? **Kubernetes**. On lui décrit l'**état voulu** (« 3 copies de l'API version 1.2 ») et il fait converger la réalité.

### Les objets essentiels
| Objet | Rôle |
|---|---|
| **Pod** | un ou plusieurs conteneurs qui tournent ensemble (éphémère) |
| **Deployment** | maintient N pods identiques, gère les mises à jour |
| **Service** | adresse stable et répartition de charge vers les pods |
| **Ingress** | entrée HTTP(S) depuis l'extérieur (domaines, chemins) |
| **ConfigMap / Secret** | configuration et secrets injectés |
| **Namespace** | séparation logique (dev, prod, équipes) |

### kubectl au quotidien
´´´bash
kubectl apply -f deployment.yaml
kubectl get pods -n production
kubectl describe pod api-7d9f8
kubectl logs api-7d9f8 --previous
kubectl scale deployment api --replicas=5
kubectl set image deployment/api api=ghcr.io/awa/api:1.3.0
kubectl rollout status deployment/api
kubectl rollout undo deployment/api
´´´

### Diagnostiquer
| État | Cause probable |
|---|---|
| ´ImagePullBackOff´ | image ou étiquette introuvable, registre privé sans accès |
| ´CrashLoopBackOff´ | l'application plante au démarrage → ´kubectl logs --previous´ |
| ´Pending´ | pas assez de ressources dans le cluster |
| pod ´Running´ mais pas de trafic | sonde de disponibilité en échec, sélecteur du Service incorrect |

>? Kubernetes est puissant mais complexe. Pour une petite application, un PaaS (Cloud Run, Render, Fly.io) ou Compose sur un serveur suffit souvent.
` },
  ]);

  RD.lessons('cloud', [
    { t: 'Mettre une application en ligne', md: R`
### Le chemin d'une requête
´´´
navigateur → DNS → répartiteur / nginx (HTTPS) → API (conteneurs) → base de données
´´´

### Nginx en reverse proxy
´´´nginx
server {
    listen 443 ssl;
    server_name boutique.exemple.fr;
    root /var/www/front;                       # le site React/Angular compilé

    location / { try_files $uri /index.html; }
    location /api/ {
        proxy_pass http://127.0.0.1:8000;
        proxy_set_header Host $host;
    }
}
´´´
Un certificat gratuit : ´sudo certbot --nginx -d boutique.exemple.fr´.

### Les modèles du cloud
| Modèle | Vous gérez | Exemples |
|---|---|---|
| **IaaS** | système, logiciels, application | machines virtuelles EC2, Azure VM, Compute Engine |
| **PaaS / conteneurs managés** | application (et image) | Cloud Run, App Service, Render, Heroku |
| **Serverless** | des fonctions | Lambda, Azure Functions |
| **SaaS** | rien, on l'utilise | Gmail, Slack |

Les catégories à connaître : calcul, stockage objet (S3), bases managées (RDS, Cloud SQL), réseau (VPC, répartiteurs), identité (IAM), surveillance.

### Infrastructure as code
´´´hcl
provider "aws" { region = "eu-west-3" }
resource "aws_s3_bucket" "site" { bucket = "boutique-site-statique" }
´´´
´terraform plan´ montre ce qui va changer, ´terraform apply´ l'applique. L'infrastructure est versionnée, relue, reproductible.

### Exploiter
- **journaux**, **métriques**, **traces** (observabilité) ;
- alertes sur ce qui compte pour l'utilisateur (erreurs, latence) ;
- sauvegardes testées ;
- plusieurs zones de disponibilité pour la tolérance aux pannes.

>+ Choisissez le niveau de service le plus simple qui convient. Configuration par variables d'environnement, infrastructure en code, HTTPS partout, et mesurez avant d'optimiser.
` },
  ]);
})();
