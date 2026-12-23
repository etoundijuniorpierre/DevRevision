/* Ateliers : une leçon de plus pour chaque cours qui était court, toujours autour d'un cas complet. Les programmes sont exécutés par le contrôle. */
(function () {
  const R = String.raw;
  const D = '$';

  RD.moreLessons('html-css', [{ t: 'Atelier : une carte produit, un formulaire et des animations', md: R`
### Une carte qui s'adapte seule
Aucune media query ici : la grille décide du nombre de colonnes, et la carte s'adapte à **sa** largeur grâce aux requêtes de conteneur.
´´´css
.grille { display: grid; gap: 1rem; grid-template-columns: repeat(auto-fill, minmax(min(16rem, 100%), 1fr)); }
.carte  { container-type: inline-size; border: 1px solid #ddd; border-radius: .75rem; overflow: hidden; }
.carte img { width: 100%; aspect-ratio: 4 / 3; object-fit: cover; }
@container (min-width: 28rem) { .carte article { display: flex; gap: 1rem; } }
´´´
- ´aspect-ratio´ réserve la place : la page ne saute pas pendant le chargement.
- ´object-fit: cover´ recadre au lieu de déformer.

### Un formulaire que tout le monde peut remplir
´´´html
<form>
  <label for="mail">Adresse e-mail</label>
  <input id="mail" name="mail" type="email" autocomplete="email" required aria-describedby="aide">
  <p id="aide">Nous ne la partageons jamais.</p>
  <button>S'inscrire</button>
</form>
´´´
Le bon ´type´ affiche le bon clavier sur téléphone, ´autocomplete´ évite de tout retaper, et ´label´ agrandit la zone cliquable. Un ´placeholder´ ne remplace pas un ´label´ : il disparaît dès qu'on écrit.

### Animer sans ralentir
N'animez que ´transform´ et ´opacity´ : le navigateur les confie à la carte graphique. Animer ´width´, ´top´ ou ´margin´ recalcule toute la page à chaque image.
´´´css
.bouton { transition: transform .15s ease; }
.bouton:hover { transform: translateY(-2px); }
@media (prefers-reduced-motion: reduce) { * { animation: none !important; transition: none !important; } }
´´´
La dernière règle respecte les personnes que le mouvement rend malades.

### Trouver un problème de mise en page
| Symptôme | Cause la plus fréquente |
|---|---|
| Une barre de défilement horizontale | un élément plus large que l'écran : ´* { outline: 1px solid red }´ le montre |
| ´height: 100%´ ne fait rien | le parent n'a pas de hauteur ; essayez ´min-height: 100dvh´ |
| ´z-index´ ignoré | l'élément n'est pas positionné, ou un parent crée son propre empilement |
| Un texte dépasse d'une boîte flex | ajoutez ´min-width: 0´ à l'enfant |
| Une règle ne s'applique pas | elle est barrée dans l'inspecteur : une autre a une spécificité plus forte |

>+ Ouvrez l'inspecteur (F12), modifiez la valeur en direct, puis recopiez ce qui marche. C'est bien plus rapide que de deviner.
` }]);

  RD.moreLessons('api-pratique', [{ t: 'Atelier : une API complète, sans aucune bibliothèque', md: R`
### Le serveur et son client dans un seul programme
Ce programme démarre une vraie API, l'appelle, puis s'arrête. Il ne demande aucune installation.
´´´python
import json, threading, urllib.error, urllib.request
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

LIVRES = {1: {"id": 1, "titre": "Le Petit Prince"}}

class Api(BaseHTTPRequestHandler):
    def repondre(self, code, corps=None):
        donnees = json.dumps(corps).encode() if corps is not None else b""
        self.send_response(code)
        self.send_header("Content-Type", "application/json")
        self.send_header("Content-Length", str(len(donnees)))
        self.end_headers()
        self.wfile.write(donnees)

    def do_GET(self):
        numero = self.path.rsplit("/", 1)[-1]
        livre = LIVRES.get(int(numero)) if numero.isdigit() else None
        self.repondre(200, livre) if livre else self.repondre(404, {"erreur": "livre introuvable"})

    def do_POST(self):
        try:
            corps = json.loads(self.rfile.read(int(self.headers.get("Content-Length", 0))))
            titre = corps["titre"].strip()
        except (ValueError, KeyError, AttributeError, TypeError):
            return self.repondre(400, {"erreur": "titre obligatoire"})
        nouveau = {"id": max(LIVRES) + 1, "titre": titre}
        LIVRES[nouveau["id"]] = nouveau
        self.repondre(201, nouveau)

    def log_message(self, *a):
        pass

serveur = ThreadingHTTPServer(("127.0.0.1", 0), Api)      # port 0 : le système en choisit un libre
threading.Thread(target=serveur.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{serveur.server_port}/livres"

def appeler(url, corps=None):
    donnees = json.dumps(corps).encode() if corps is not None else None
    try:
        with urllib.request.urlopen(urllib.request.Request(url, donnees), timeout=5) as r:
            return r.status, json.load(r)
    except urllib.error.HTTPError as e:
        return e.code, json.load(e)

print(appeler(base + "/1"))
print(appeler(base, {"titre": "Germinal"}))
print(appeler(base, {"autre": 1}))
print(appeler(base + "/99"))
serveur.shutdown()
´´´
Remarquez : une erreur a **un code** et un corps lisible ; l'entrée est vérifiée avant tout ; le client a un délai maximal.

### Ce qu'un vrai cadre ajoute
Express, FastAPI, Spring Boot ou ASP.NET font la même chose, avec en plus : le routage, la validation automatique, la documentation OpenAPI, l'authentification, et un serveur prévu pour la charge. Vous savez maintenant ce qu'il y a dessous.

### Essayer une API à la main
´´´bash
curl -i http://localhost:8000/livres/1
curl -s -X POST http://localhost:8000/livres -H 'Content-Type: application/json' -d '{"titre":"Germinal"}' | jq .
curl -o /dev/null -s -w '%{http_code} en %{time_total}s\n' http://localhost:8000/livres/1
´´´
>! ´-d´ sans l'en-tête ´Content-Type´ envoie un formulaire, pas du JSON : beaucoup d'API répondent alors 400 ou 415.

### Trois protections à ne jamais oublier
1. **Appartenance** : ´GET /factures/42´ doit vérifier que la facture 42 est bien celle de la personne connectée.
2. **Limites** : taille du corps, nombre de résultats par page, nombre d'appels par minute.
3. **Discrétion** : aucune trace technique dans la réponse ; elle va dans vos journaux, avec un identifiant que l'utilisateur peut vous donner.
` }]);

  RD.moreLessons('bash', [{ t: 'Atelier : un script de sauvegarde digne de confiance', md: R`
### Le script complet
Il traite les erreurs, se nettoie, garde un nombre limité de copies et s'utilise avec des options.
´´´bash
#!/usr/bin/env bash
set -euo pipefail

usage() { echo "Usage : ${D}0 [-n copies] source destination" >&2; exit 2; }

copies=3
while getopts "n:h" option; do
  case "${D}option" in
    n) copies="${D}OPTARG" ;;
    *) usage ;;
  esac
done
shift $((OPTIND - 1))
[[ ${D}# -eq 2 ]] || usage
source="${D}1"; destination="${D}2"
[[ -d "${D}source" ]] || { echo "Dossier absent : ${D}source" >&2; exit 1; }

mkdir -p "${D}destination"
temporaire="$(mktemp "${D}destination/.en-cours.XXXXXX")"
trap 'rm -f "${D}temporaire"' EXIT                     # nettoyage, même après une erreur

tar -czf "${D}temporaire" -C "${D}source" .
mv "${D}temporaire" "${D}destination/sauvegarde-$(date +%Y%m%d-%H%M%S).tgz"

# garder les plus récentes
ls -1t "${D}destination"/sauvegarde-*.tgz | tail -n +"$((copies + 1))" | xargs -r -d '\n' rm --
echo "OK : $(ls -1 "${D}destination"/sauvegarde-*.tgz | wc -l) copie(s)"
´´´

### Pourquoi ces précautions
- On écrit dans un fichier **temporaire**, puis on le renomme : personne ne verra jamais une sauvegarde à moitié faite.
- ´trap … EXIT´ s'exécute dans tous les cas : fin normale, erreur, Ctrl + C.
- ´xargs -d '\n'´ sépare aux fins de ligne : sans lui, un dossier « Mes sauvegardes » serait coupé en deux et l'effacement échouerait.
- Les messages d'erreur vont sur ´>&2´ : ils ne se mélangent pas au résultat.
- Le code de sortie (0, 1, 2) permet à cron ou à une autre commande de savoir ce qui s'est passé.

### Les erreurs que tout le monde fait
| Écrit | Problème | Correct |
|---|---|---|
| ´nom = "x"´ | cherche une commande ´nom´ | ´nom="x"´ |
| ´rm ${D}fichier´ | casse avec un espace | ´rm -- "${D}fichier"´ |
| ´for f in $(ls)´ | casse avec un espace | ´for f in *´ |
| ´cd dossier; rm -rf *´ | si ´cd´ échoue, efface ailleurs | ´cd dossier && rm -rf -- *´ |
| une boucle ´while read´ placée après un tube | la variable ´n´ est perdue (sous-shell) | ´while read -r l; do …; done < f´ |

>+ **ShellCheck** (´shellcheck script.sh´) trouve presque toutes ces erreurs. Pour suivre l'exécution : ´bash -x script.sh´.

### Quand s'arrêter
Au-delà d'une centaine de lignes, ou dès qu'il faut des tableaux imbriqués, du JSON ou des dates compliquées, passez à Python.
` }]);

  RD.moreLessons('git', [{ t: 'Atelier : neuf situations réelles, et comment en sortir', md: R`
### Le filet de sécurité
Presque rien n'est perdu dans Git : ´git reflog´ liste tout ce que vous avez fait depuis environ 90 jours, même les commits « effacés ».
´´´bash
git reflog                     # a1b2c3 HEAD@{2}: commit : ma fonctionnalité
git branch secours a1b2c3      # le commit est sauvé dans une branche
´´´
La seule vraie perte : des modifications **jamais** validées ni mises de côté.

### Les situations
| Ce qui m'arrive | Ce que je fais |
|---|---|
| J'ai travaillé sur ´main´ par erreur (pas encore poussé) | ´git switch -c ma-branche´, puis ´git branch -f main origin/main´ |
| J'ai oublié un fichier dans le dernier commit | ´git add oubli´ puis ´git commit --amend --no-edit´ |
| Je veux annuler un commit **déjà poussé** | ´git revert a1b2c3´ (crée un commit inverse, sans réécrire l'histoire) |
| ´push´ est refusé : « fetch first » | ´git pull --rebase´, puis ´git push´ |
| La fusion tourne mal | ´git merge --abort´ (ou ´git rebase --abort´) |
| J'ai supprimé un fichier il y a longtemps | ´git log --diff-filter=D --name-only -- chemin´, puis ´git restore --source=a1b2c3^ chemin´ |
| Il me faut un seul commit d'une autre branche | ´git cherry-pick a1b2c3´ |
| Une urgence arrive au milieu de mon travail | ´git stash -u´, ou mieux : ´git worktree add ../urgence main´ |
| Je suis en « detached HEAD » avec des commits | ´git switch -c sauvetage´ |

>! ´git push --force´ peut effacer le travail d'un collègue. Utilisez ´--force-with-lease´, qui refuse si quelqu'un a poussé entre-temps, et jamais sur ´main´.

### Nettoyer sa branche avant de la montrer
´´´bash
git commit --fixup a1b2c3                # une correction destinée à un commit précis
git rebase -i --autosquash origin/main   # Git la range toute seule au bon endroit
´´´

### Des réglages qui simplifient la vie
´´´bash
git config --global pull.rebase true
git config --global rerere.enabled true          # se souvient des conflits déjà résolus
git config --global push.autoSetupRemote true    # plus besoin de -u origin ma-branche
git config --global merge.conflictStyle zdiff3   # montre aussi la version d'origine
´´´
>+ La bibliothèque **Git** (menu Bibliothèque) contient ces cas et beaucoup d'autres, avec une recherche par message d'erreur.
` }]);

  RD.moreLessons('dockerfile', [{ t: 'Atelier : passer de 1,1 Go à 160 Mo', md: R`
### Le point de départ
´´´dockerfile
FROM node:22
COPY . /app
WORKDIR /app
RUN npm install
RUN npm run build
CMD npm start
´´´
Il fonctionne, mais : l'image dépasse le gigaoctet, chaque changement réinstalle tout, le programme tourne en root, et ´docker stop´ attend dix secondes.

### La version soignée
´´´dockerfile
# syntax=docker/dockerfile:1
FROM node:22-alpine AS dependances
WORKDIR /app
COPY package*.json ./
RUN --mount=type=cache,target=/root/.npm npm ci

FROM dependances AS construction
COPY . .
RUN npm run build && npm prune --omit=dev

FROM node:22-alpine
ENV NODE_ENV=production
WORKDIR /app
COPY --from=construction --chown=node:node /app/node_modules ./node_modules
COPY --from=construction --chown=node:node /app/dist ./dist
USER node
EXPOSE 3000
HEALTHCHECK CMD wget -qO- http://127.0.0.1:3000/sante || exit 1
CMD ["node", "dist/server.js"]
´´´

### Ce qui a changé, et pourquoi
| Décision | Effet |
|---|---|
| ´node:22-alpine´ | base de 160 Mo environ au lieu de 1,1 Go |
| ´package*.json´ copié d'abord | l'installation reste en cache tant que les dépendances ne changent pas |
| ´npm ci´ | exactement les versions du fichier de verrouillage |
| plusieurs étapes | ni outils de construction ni code source dans l'image finale |
| ´USER node´ | une faille de l'application ne donne pas root |
| ´CMD [ … ]´ | le programme reçoit ´SIGTERM´ et s'arrête proprement |

### Déboguer une construction
´´´bash
docker build --progress=plain .            # voir toutes les sorties
docker build --target construction -t essai . && docker run --rm -it essai sh   # entrer dans une étape
docker history --no-trunc api:1.4          # quelle ligne pèse le plus ?
docker build --check .                     # relit le Dockerfile sans construire
´´´
>! « exec format error » : l'image a été construite pour une autre architecture (Mac ARM vers serveur Intel). Ajoutez ´--platform linux/amd64´.
>! « /entrypoint.sh: not found » alors que le fichier existe : il a des fins de ligne Windows. Réglez votre éditeur sur **LF**.
` }]);

  RD.moreLessons('compose', [{ t: 'Atelier : une pile complète, prête pour l\'équipe', md: R`
### Le fichier
´´´yaml
name: boutique

services:
  db:
    image: postgres:16
    environment:
      POSTGRES_PASSWORD: ${D}{DB_PASSWORD:?à définir dans .env}
      POSTGRES_DB: boutique
    volumes:
      - donnees:/var/lib/postgresql/data
      - ./sql:/docker-entrypoint-initdb.d:ro
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U postgres -d boutique"]
      interval: 5s
      timeout: 3s
      retries: 10

  api:
    build: ./api
    environment:
      DATABASE_URL: postgres://postgres:${D}{DB_PASSWORD}@db:5432/boutique
    depends_on:
      db:
        condition: service_healthy
    ports:
      - "127.0.0.1:8000:8000"
    restart: unless-stopped

  courrier:
    image: axllent/mailpit
    profiles: ["outils"]
    ports:
      - "127.0.0.1:8025:8025"

volumes:
  donnees:
´´´

### Les détails qui comptent
- ´${D}{DB_PASSWORD:?…}´ : Compose **refuse** de démarrer si la variable manque, avec votre message. ´${D}{PORT:-8000}´ donne une valeur par défaut.
- ´db:5432´ : entre services, on utilise le **nom** et le port interne.
- ´127.0.0.1:´ devant le port : visible de votre PC seulement, pas de tout le réseau.
- La base n'a pas de ´ports´ : seule l'API en a besoin.
- Ajoutez ´.env´ au ´.gitignore´ et fournissez un ´.env.example´ sans secret.

### La journée type
´´´bash
docker compose up -d --build          # démarrer après un changement
docker compose logs -f api            # suivre un service
docker compose exec db psql -U postgres boutique
docker compose run --rm api npm test  # une commande dans un conteneur neuf
docker compose down                   # arrêter, sans perdre les données
´´´

### Quand cela ne marche pas
| Message | Cause et solution |
|---|---|
| ´port is already allocated´ | un autre programme utilise ce port : changez le nombre de **gauche** |
| ´variable is not set. Defaulting to a blank string´ | ´.env´ absent, ou pas dans le même dossier que ´compose.yaml´ |
| ´password authentication failed´ après un changement | le mot de passe n'est lu qu'au premier démarrage : ´ALTER USER´, ou volume à recréer |
| Le code ne change pas | l'image n'a pas été reconstruite : ´up -d --build´ |
| ´network … not found´ | ´docker compose down´ puis ´up -d´ |
` }]);

  RD.moreLessons('docker-sql', [{ t: 'Atelier : analyser et réparer une base en conteneur', md: R`
### « Je n'arrive pas à me connecter »
Suivez cet ordre ; chaque commande élimine une cause.
´´´bash
docker ps -a --filter name=pg            # tourne-t-elle ? (STATUS)
docker logs --tail 50 pg                 # que dit-elle ?
docker exec pg pg_isready -U postgres    # répond-elle de l'intérieur ?
docker port pg                           # quel port est publié ?
docker exec -it pg psql -U postgres -c '\l'   # la base existe-t-elle ?
´´´
| Message | Signification |
|---|---|
| ´Connection refused´ | port non publié, ou base encore en démarrage |
| ´password authentication failed´ | mauvais mot de passe, ou volume créé avec un **ancien** mot de passe |
| ´database "x" does not exist´ | ´POSTGRES_DB´ n'agit qu'au premier démarrage |
| ´the input device is not a TTY´ | retirez ´-t´ (script, redirection, intégration continue) |
| ´database files are incompatible with server´ | le volume vient d'une autre version **majeure** |

### Passer de PostgreSQL 16 à 17
Les fichiers d'une version majeure ne sont pas lisibles par la suivante. On passe donc par une sauvegarde :
´´´bash
docker exec pg16 pg_dumpall -U postgres > tout.sql
docker run -d --name pg17 -e POSTGRES_PASSWORD=secret -v pg17-donnees:/var/lib/postgresql/data postgres:17
docker exec -i pg17 psql -U postgres < tout.sql
´´´
Gardez l'ancien volume jusqu'à ce que tout soit vérifié.

### Pourquoi est-ce lent ?
´´´sql
-- les requêtes en cours depuis plus de 5 secondes
SELECT pid, now() - query_start AS duree, state, left(query, 80)
FROM pg_stat_activity
WHERE state <> 'idle' AND now() - query_start > interval '5 seconds'
ORDER BY duree DESC;

-- qui bloque qui ?
SELECT pid, pg_blocking_pids(pid) AS bloque_par, left(query, 60)
FROM pg_stat_activity WHERE cardinality(pg_blocking_pids(pid)) > 0;

-- les tables lues en entier trop souvent (index manquant ?)
SELECT relname, seq_scan, idx_scan, n_live_tup
FROM pg_stat_user_tables ORDER BY seq_scan DESC LIMIT 10;
´´´

### Sous Windows
- Dans PowerShell, ´>´ peut réécrire un fichier dans un autre encodage et abîmer un ´.dump´ : écrivez dans le conteneur, puis utilisez ´docker cp´.
- ´<´ n'existe pas dans PowerShell : ´Get-Content -Raw f.sql | docker exec -i pg psql -U postgres´.
- Dans Git Bash, ´/var/lib/…´ peut être transformé en chemin Windows : préfixez la commande par ´MSYS_NO_PATHCONV=1´.
>+ La bibliothèque **SQL dans Docker** classe ces commandes par base de données, avec PowerShell et Bash.
` }]);

  RD.moreLessons('k8s', [{ t: 'Atelier : déployer une API complète et la faire évoluer', md: R`
### Quatre objets suffisent
´´´yaml
apiVersion: v1
kind: ConfigMap
metadata: { name: api-config }
data: { NIVEAU_LOG: info }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: api }
spec:
  replicas: 2
  selector: { matchLabels: { app: api } }
  template:
    metadata: { labels: { app: api } }
    spec:
      containers:
        - name: api
          image: registre.exemple.fr/api:1.4.0
          ports: [{ containerPort: 8080 }]
          envFrom:
            - configMapRef: { name: api-config }
            - secretRef: { name: api-secrets }
          readinessProbe: { httpGet: { path: /pret, port: 8080 } }
          livenessProbe: { httpGet: { path: /vivant, port: 8080 }, periodSeconds: 20 }
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 256Mi }
          securityContext: { runAsNonRoot: true, allowPrivilegeEscalation: false }
---
apiVersion: v1
kind: Service
metadata: { name: api }
spec:
  selector: { app: api }
  ports: [{ port: 80, targetPort: 8080 }]
---
apiVersion: networking.k8s.io/v1
kind: Ingress
metadata: { name: api }
spec:
  rules:
    - host: api.exemple.fr
      http:
        paths:
          - { path: /, pathType: Prefix, backend: { service: { name: api, port: { number: 80 } } } }
´´´
Le chemin d'une requête : Ingress → Service → un pod **prêt**. Si un maillon échoue, testez-les dans cet ordre.

### Faire évoluer
´´´bash
kubectl diff -f api.yaml                       # ce qui va changer
kubectl apply -f api.yaml
kubectl rollout status deployment/api          # attendre la fin
kubectl rollout undo deployment/api            # revenir à la version précédente
kubectl autoscale deployment api --min=2 --max=10 --cpu-percent=70
´´´

### À savoir avant la production
- Un **Secret** n'est qu'encodé en base64 : limitez qui peut le lire (RBAC), et ne le mettez jamais dans Git en clair.
- Modifier un ConfigMap ne redémarre pas les pods : ´kubectl rollout restart deployment/api´.
- Sans ´requests´, l'ordonnanceur ne sait pas où placer le pod, et l'autoscaler ne fonctionne pas.
- Une limite de **mémoire** dépassée tue le conteneur (´OOMKilled´) ; une limite de **processeur** le ralentit seulement.
- Une base de données dans le cluster demande un ´StatefulSet´, des volumes, des sauvegardes : une base gérée est souvent plus sage.

### Ranger plusieurs environnements
Avec **Kustomize** (inclus dans kubectl) : un dossier ´base´, et par environnement un petit fichier de différences. Avec **Helm** : des modèles et un fichier de valeurs, pratique pour installer des logiciels tout faits.
` }]);

  RD.moreLessons('cloud', [{ t: 'Atelier : mettre un petit site en ligne, pour quelques euros', md: R`
### Quelle formule choisir ?
| Besoin | Solution | Vous gérez |
|---|---|---|
| Site statique, documentation | hébergement statique avec CDN | rien |
| API, petite équipe | plateforme (PaaS) | le code |
| Plusieurs services, budget serré | un serveur virtuel et Docker Compose | tout le système |
| Travail irrégulier (redimensionner des images) | fonctions sans serveur | une fonction |
| Dizaines de services, plusieurs équipes | Kubernetes géré | beaucoup |

### Un serveur virtuel en huit étapes
1. Créez le serveur (Debian ou Ubuntu) avec votre **clé SSH publique**.
2. Créez un utilisateur ordinaire avec ´sudo´, puis interdisez la connexion en root et par mot de passe.
3. Pare-feu : 22, 80 et 443 seulement. Activez les mises à jour de sécurité automatiques.
4. Installez Docker, copiez votre ´compose.yaml´ et votre ´.env´.
5. Dans le DNS, un enregistrement ´A´ : ´exemple.fr´ vers l'adresse du serveur.
6. Mettez **Caddy** devant l'application : HTTPS automatique.
7. Programmez une sauvegarde chaque nuit, copiée **ailleurs**. Restaurez-la une fois pour vérifier.
8. Surveillez de l'extérieur : un service qui appelle ´/sante´ chaque minute et vous prévient.

### Éviter une facture surprise
- Posez une **alerte de budget** avant de créer la première ressource.
- Les coûts oubliés : trafic sortant, disques non attachés, adresses IP réservées, journaux conservés sans limite, passerelle NAT.
- Mettez une étiquette ´projet´ et ´environnement´ à chaque ressource : sans elles, personne ne sait quoi supprimer.
- Éteignez les environnements de test la nuit et le week-end : deux tiers d'économie.

>! Une clé d'accès cloud publiée sur GitHub est trouvée par des robots en moins d'une minute, et sert à miner de la cryptomonnaie à vos frais. Désactivez-la **aussitôt** ; effacer le commit ne suffit pas.

### Le minimum de droits
Donnez à chaque programme un rôle qui n'autorise que ce qu'il fait : « lire dans ce dossier de ce stockage », et non « administrateur ». Préférez les rôles temporaires (OIDC depuis GitHub Actions) aux clés permanentes.
` }]);

  RD.moreLessons('reseau-pratique', [{ t: 'Atelier : suivre une page web, du nom au dernier octet', md: R`
### Les étapes, et la commande qui montre chacune
| Étape | Ce qui se passe | Pour la voir |
|---|---|---|
| 1. Nom | ´exemple.fr´ devient une adresse IP | ´nslookup exemple.fr´, ´dig +short exemple.fr´ |
| 2. Route | le paquet va à la passerelle, puis de routeur en routeur | ´tracert´ / ´traceroute´ |
| 3. TCP | SYN, SYN-ACK, ACK | ´Test-NetConnection exemple.fr -Port 443´, ´nc -vz exemple.fr 443´ |
| 4. TLS | certificat vérifié, clé partagée | ´openssl s_client -connect exemple.fr:443 -servername exemple.fr´ |
| 5. HTTP | requête, puis réponse | ´curl -v https://exemple.fr´ |

### Mesurer chaque étape
´´´bash
curl -s -o /dev/null -w 'dns %{time_namelookup}\ntcp %{time_connect}\ntls %{time_appconnect}\npremier octet %{time_starttransfer}\ntotal %{time_total}\n' https://exemple.fr
´´´
- **dns** long : résolveur lent. **tcp** long : serveur lointain. **premier octet** long : c'est votre application, ou sa base.

### Découper un réseau, à la main
Un réseau ´192.168.10.0/24´ doit accueillir trois services de 50 machines. Il faut des blocs de 64 (62 utilisables), donc **/26** :
| Réseau | Machines | Diffusion |
|---|---|---|
| 192.168.10.0/26 | .1 à .62 | .63 |
| 192.168.10.64/26 | .65 à .126 | .127 |
| 192.168.10.128/26 | .129 à .190 | .191 |
| 192.168.10.192/26 | libre | .255 |
´´´python
import ipaddress

reseau = ipaddress.ip_network("192.168.10.0/24")
for bloc in reseau.subnets(new_prefix=26):
    print(bloc, bloc.num_addresses - 2, "machines, diffusion", bloc.broadcast_address)
print(ipaddress.ip_address("192.168.10.77") in ipaddress.ip_network("192.168.10.64/26"))
´´´

### Le fichier hosts, votre allié
Une ligne ´127.0.0.1 boutique.test´ dans ´C:\Windows\System32\drivers\etc\hosts´ (ou ´/etc/hosts´) fait pointer ce nom vers votre PC. Idéal pour tester un nom de domaine avant de l'acheter, hors ligne. N'oubliez pas de l'enlever : c'est une source classique de « chez moi, ça marche ».

### Quand le DNS ment
Après un changement, l'ancienne adresse reste en cache pendant le **TTL**. Baissez-le à 300 secondes la veille. Vider son cache : ´ipconfig /flushdns´ sous Windows, ´resolvectl flush-caches´ sous Linux.
` }]);

  RD.moreLessons('cyber-reseau', [{ t: 'Atelier : surveiller son propre réseau', md: R`
>! Ne lancez un scan que sur **vos** machines, ou avec une autorisation écrite. Scanner le réseau d'autrui peut être une infraction.

### Savoir ce que l'on expose
On ne protège bien que ce que l'on connaît. Sur chaque machine :
´´´bash
ss -tulpn                            # Linux : qui écoute, sur quelle adresse ?
Get-NetTCPConnection -State Listen   # la même chose dans PowerShell
nmap -sV 192.168.1.0/24              # depuis une autre machine de votre réseau
´´´
Pour chaque port ouvert, trois questions : **quel** programme, **pourquoi**, **pour qui** ? ´0.0.0.0:6379´ signifie « Redis ouvert à tout le réseau » ; ´127.0.0.1:6379´, « à cette machine seulement ».

### Un détecteur de balayage de ports
Un même émetteur qui essaie beaucoup de ports différents en peu de temps cherche une porte ouverte.
´´´python
from collections import defaultdict

journal = """10 192.168.1.50 22
10 192.168.1.50 23
11 192.168.1.50 80
11 192.168.1.20 443
12 192.168.1.50 443
12 192.168.1.50 3306
40 192.168.1.20 443"""

def balayages(lignes, ports_max=4, fenetre=5):
    vus, alertes = defaultdict(list), []
    for ligne in lignes:
        instant, ip, port = ligne.split()
        instant = int(instant)
        vus[ip] = [(t, p) for t, p in vus[ip] if instant - t <= fenetre] + [(instant, port)]
        if len({p for _, p in vus[ip]}) > ports_max and ip not in alertes:
            alertes.append(ip)
    return alertes

print(balayages(journal.splitlines()))
´´´
Un attaquant patient essaie un port par heure : c'est pourquoi les vrais outils (Suricata, Zeek) regardent aussi sur de longues durées.

### Lire une capture avec Wireshark
| Filtre | Montre |
|---|---|
| ´http.request´ | les pages demandées **sans** chiffrement |
| ´dns´ | tous les noms demandés |
| ´tcp.flags.syn == 1 && tcp.flags.ack == 0´ | les tentatives de connexion |
| ´ip.addr == 192.168.1.50´ | une seule machine |

Faites l'expérience : connectez-vous à une page de test en ´http://´ et retrouvez votre mot de passe dans la capture. Vous ne sauterez plus jamais le HTTPS.

### Découper pour limiter les dégâts
- Les objets connectés et les invités sur un réseau **séparé** de vos ordinateurs.
- L'administration (SSH, bases) seulement par un VPN comme WireGuard.
- En sortie aussi : un serveur web n'a aucune raison d'ouvrir une connexion vers une adresse inconnue. C'est ainsi que l'on coupe la communication d'un logiciel malveillant.
` }]);

  RD.moreLessons('ds-code', [{ t: 'Atelier : résoudre un problème inconnu, étape par étape', md: R`
### L'énoncé
« On vous donne des réservations ´[début, fin]´. Combien de salles faut-il au minimum ? »

### 1. Des exemples à la main
´[9, 10], [9, 12], [11, 13]´ : à 9 h, deux réunions en même temps ; à 11 h, deux aussi. Réponse : 2. Et ´[9, 10], [10, 11]´ ? Si la salle se libère à 10 h, **une** suffit. On vient de trouver le cas piège.

### 2. Une solution simple, même lente
Pour chaque instant, compter les réunions en cours : O(n²). Elle est juste, et servira à **vérifier** la solution rapide.

### 3. Quelle information recalcule-t-on ?
Le compte ne change qu'aux débuts et aux fins. Il suffit de parcourir ces instants dans l'ordre : trier, puis un seul passage.

### 4. Comparer les deux automatiquement
´´´python
import random

def lente(r):
    return max((sum(d <= x < f for d, f in r) for x, _ in r), default=0)

def rapide(r):
    instants = sorted([(d, 1) for d, _ in r] + [(f, -1) for _, f in r])   # à égalité, -1 passe avant +1
    en_cours = maximum = 0
    for _, delta in instants:
        en_cours += delta
        maximum = max(maximum, en_cours)
    return maximum

for _ in range(2000):
    r = []
    for _ in range(random.randint(0, 6)):
        d = random.randint(0, 9)
        r.append((d, d + random.randint(1, 4)))
    assert lente(r) == rapide(r), r
print("2 000 cas identiques", rapide([(9, 10), (9, 12), (11, 13)]), rapide([(9, 10), (10, 11)]))
´´´
Ce test au hasard trouve en une seconde les cas que l'on n'avait pas imaginés. Si l'assertion échoue, elle affiche le plus souvent un exemple minuscule, facile à dérouler à la main.

### Quand on est bloqué
1. Le problème serait-il plus simple si les données étaient **triées** ?
2. Peut-on **retenir** quelque chose dans un dictionnaire pour ne pas le rechercher ?
3. La réponse pour ´n´ se déduit-elle de celle pour ´n − 1´ ? (programmation dynamique)
4. Peut-on **deviner** la réponse et vérifier facilement ? (dichotomie sur la réponse)
5. Peut-on voir le problème comme un **graphe** : des états et des passages ?

### En entretien
Dites tout haut ce que vous faites : exemples, solution simple, complexité, amélioration, tests. Une solution simple et juste vaut mieux qu'une solution brillante inachevée.
` }]);

  RD.moreLessons('archi', [{ t: 'Atelier : fabriquer un petit processeur', md: R`
### Des portes logiques au calcul
Tout processeur est fait de quelques portes. Avec la seule porte **NON-ET**, on construit toutes les autres, puis l'addition :
´´´python
def nand(a, b): return 1 - (a & b)
def non(a): return nand(a, a)
def et(a, b): return non(nand(a, b))
def ou(a, b): return nand(non(a), non(b))
def xor(a, b): return et(ou(a, b), nand(a, b))

def additionneur(a, b, r):
    s = xor(a, b)
    return xor(s, r), ou(et(a, b), et(s, r))

def additionner(x, y, bits=8):
    retenue, total = 0, 0
    for i in range(bits):
        s, retenue = additionneur((x >> i) & 1, (y >> i) & 1, retenue)
        total |= s << i
    return total, retenue

print(additionner(25, 17), additionner(200, 100))
´´´
200 + 100 donne 44 avec une retenue de 1 : c'est un **dépassement**, exactement comme un ´uint8´.

### Un processeur en vingt lignes
Un processeur répète trois gestes : **lire** l'instruction, la **décoder**, l'**exécuter**.
´´´python
def executer(programme, memoire):
    acc = pc = 0
    while True:
        op, arg = programme[pc]
        pc += 1
        if op == "CHARGER": acc = memoire[arg]
        elif op == "RANGER": memoire[arg] = acc
        elif op == "AJOUTER": acc += memoire[arg]
        elif op == "MOINS": acc -= arg
        elif op == "SI_NUL": pc = arg if acc == 0 else pc
        elif op == "ALLER": pc = arg
        elif op == "STOP": return memoire

# memoire : 0 = compteur, 1 = valeur, 2 = resultat -> 6 x 7
produit = [("CHARGER", 0), ("SI_NUL", 8), ("MOINS", 1), ("RANGER", 0),
           ("CHARGER", 2), ("AJOUTER", 1), ("RANGER", 2), ("ALLER", 0), ("STOP", None)]
print(executer(produit, {0: 6, 1: 7, 2: 0})[2])
´´´
Un ´while´ n'est donc qu'un saut en arrière, et un ´if´ un saut en avant.

### Pourquoi l'ordre des données change tout
Le processeur lit la mémoire par **lignes** de 64 octets. Parcourir un tableau dans l'ordre lui fournit 16 entiers par lecture ; sauter de colonne en colonne, un seul.
| Accès | Durée | À l'échelle humaine (1 cycle = 1 s) |
|---|---|---|
| Registre | 0,3 ns | 1 seconde |
| Cache L1 | 1 ns | 4 secondes |
| Mémoire vive | 100 ns | 6 minutes |
| SSD | 100 µs | 4 jours |
| Réseau (autre continent) | 150 ms | 15 ans |

>+ Avant d'optimiser des calculs, regardez combien de fois votre programme attend la mémoire, le disque ou le réseau.
` }]);

  RD.moreLessons('os', [{ t: 'Atelier : observer un programme de l\'extérieur', md: R`
### Ce qu'un processus possède
Un numéro (PID), un parent, un utilisateur, de la mémoire, des fichiers ouverts, un dossier courant, des variables d'environnement. Tout est visible :
| Question | Linux | Windows (PowerShell) |
|---|---|---|
| Quels programmes tournent ? | ´ps aux´, ´htop´ | ´Get-Process´ |
| Qui utilise le port 8000 ? | ´ss -tlnp 'sport = :8000'´ | ´Get-NetTCPConnection -LocalPort 8000´ |
| Quels fichiers sont ouverts ? | ´lsof -p 1234´ | Process Explorer |
| Que demande-t-il au noyau ? | ´strace -f -p 1234´ | Process Monitor |
| Combien de mémoire ? | ´/proc/1234/status´ | ´(Get-Process -Id 1234).WorkingSet64´ |

### Deux fils, un compteur
´´´python
import threading, time

compteur = 0
verrou = threading.Lock()

def sans_verrou():
    global compteur
    lu = compteur          # 1. lire
    time.sleep(0.001)      # un autre fil passe ici
    compteur = lu + 1      # 2. écrire : le travail des autres est écrasé

def avec_verrou():
    with verrou:
        sans_verrou()

for f in (sans_verrou, avec_verrou):
    compteur = 0
    fils = [threading.Thread(target=f) for _ in range(20)]
    for x in fils: x.start()
    for x in fils: x.join()
    print(f.__name__, compteur == 20)
´´´
« Lire, puis écrire » n'est pas une seule opération. Le même problème existe entre deux serveurs qui modifient la même ligne d'une base.

### Arrêter proprement
´´´python
import signal

demandes = []
signal.signal(signal.SIGTERM, lambda numero, cadre: demandes.append("fermer la base, finir les requêtes"))
signal.raise_signal(signal.SIGTERM)       # ce que ferait « docker stop » ou « systemctl stop »
print(demandes)
´´´
´SIGTERM´ est une demande polie ; ´SIGKILL´ (´kill -9´) ne laisse aucune chance de sauvegarder. Commencez toujours par la première.

### Fil, processus ou asynchrone ?
| Le programme passe son temps à… | Choix |
|---|---|
| attendre le réseau ou le disque, avec beaucoup de connexions | asynchrone (´async´) |
| attendre, avec quelques tâches seulement | des fils (threads) |
| calculer | plusieurs **processus**, un par cœur (en Python surtout) |

### Une machine lente : la méthode
1. Processeur à 100 % ? ´top´, trié par CPU.
2. Mémoire pleine et échange avec le disque (swap) ? ´free -h´, ´vmstat 1´.
3. Disque saturé ? ´iostat -x 1´, colonne ´%util´. Disque plein ? ´df -h´, et ´df -i´ pour les inodes.
4. Rien de tout cela ? Le programme **attend** : réseau, verrou, base. Regardez de ce côté.
` }]);

  RD.moreLessons('memoire-c', [{ t: 'Atelier : traquer les erreurs de mémoire', md: R`
### Les outils qui voient ce que vous ne voyez pas
Un programme C faux peut sembler marcher pendant des mois. Laissez l'ordinateur chercher :
´´´bash
gcc -std=c17 -Wall -Wextra -Wconversion -g -fsanitize=address,undefined prog.c -o prog && ./prog
valgrind --leak-check=full ./prog        # sans recompiler, mais plus lent
´´´
>! Sous Windows avec MinGW, ´-fsanitize´ n'est en général pas disponible : utilisez WSL, ou le compilateur de Visual Studio avec ´/fsanitize=address´.

### Lire un rapport d'AddressSanitizer
| Message | Erreur | Correction |
|---|---|---|
| ´heap-buffer-overflow´ | écriture après la fin d'un ´malloc´ | taille oubliée : ´+ 1´ pour le zéro final, ´<´ au lieu de ´<=´ |
| ´stack-buffer-overflow´ | tableau local trop petit | ´snprintf´, ´fgets´ avec la taille |
| ´heap-use-after-free´ | utilisation après ´free´ | mettre le pointeur à ´NULL´ |
| ´attempting double-free´ | libéré deux fois | un seul propriétaire par bloc |
| ´detected memory leaks´ | jamais libéré | un ´free´ sur **chaque** chemin, erreurs comprises |

### Un seul point de sortie
En C, ´goto´ est admis pour cet usage : libérer dans l'ordre inverse, sans rien oublier.
´´´c
#include <stdio.h>
#include <stdlib.h>
#include <string.h>

static int traiter(size_t n) {
    int resultat = -1;
    int *a = NULL;
    char *b = NULL;

    a = calloc(n, sizeof *a);
    if (!a) goto fin;
    b = malloc(16);
    if (!b) goto fin;

    snprintf(b, 16, "%zu cases", n);
    a[n - 1] = (int)strlen(b);
    printf("%s, dernier = %d\n", b, a[n - 1]);
    resultat = 0;

fin:
    free(b);          /* free(NULL) est permis */
    free(a);
    return resultat;
}

int main(void) {
    return traiter(5) == 0 ? EXIT_SUCCESS : EXIT_FAILURE;
}
´´´

### Qui doit libérer ?
Écrivez-le dans le nom ou le commentaire de chaque fonction : ´creer_x´ donne un bloc que l'appelant doit rendre avec ´detruire_x´. La plupart des fuites viennent d'un doute sur cette question, pas d'une étourderie.

### Comment les autres langages y répondent
- **C++** : l'objet libère sa mémoire en disparaissant (RAII, ´unique_ptr´).
- **Rust** : le compilateur vérifie qu'il y a toujours un seul propriétaire.
- **Java, C#, Go, JavaScript, Python** : un ramasse-miettes ; il reste possible de « fuir » en gardant une référence dans une liste oubliée.
` }]);

  RD.moreLessons('embarque', [{ t: 'Atelier : une station météo sur pile', md: R`
### Le cahier des charges
Mesurer la température toutes les 10 minutes, l'envoyer par Wi-Fi, et tenir un an sur deux piles. La contrainte n'est pas le calcul, mais **l'énergie**.

### Faire le budget d'abord
´´´python
def autonomie(mah, sommeil_ua, reveil_ma, duree_s, periode_s):
    part = duree_s / periode_s
    moyenne = reveil_ma * part + sommeil_ua / 1000 * (1 - part)
    return round(mah / moyenne / 24)

print(autonomie(2500, 10, 120, 4, 60), "jours en envoyant chaque minute")
print(autonomie(2500, 10, 120, 4, 600), "jours en envoyant toutes les 10 minutes")
print(autonomie(2500, 10, 120, 4, 3600), "jours en envoyant six mesures d'un coup")
´´´
Le Wi-Fi coûte 120 mA pendant 4 secondes. Grouper six mesures par envoi change tout, sans toucher au matériel.

### Le programme (ESP32, C++ Arduino)
´´´cpp
#include <esp_sleep.h>
RTC_DATA_ATTR float mesures[6];     // survit au sommeil profond
RTC_DATA_ATTR int n = 0;

void setup() {
  mesures[n++] = lireTemperature();
  if (n == 6 && connecterWifi(8000)) {   // toujours un délai maximal
    envoyer(mesures, n);
    n = 0;
  }
  if (n == 6) n = 5;                     // envoi raté : on garde les plus anciennes, sans déborder
  esp_sleep_enable_timer_wakeup(600ULL * 1000000);
  esp_deep_sleep_start();                // rien ne s'exécute après
}
void loop() {}
´´´
- Après un sommeil profond, le programme **recommence au début** : seules les variables ´RTC_DATA_ATTR´ restent.
- Sans délai maximal pour le Wi-Fi, une box éteinte viderait les piles en une journée.

### Tester sans matériel
Séparez la logique (moyenne, seuils, format du message) des accès au matériel. La première se teste sur votre PC en quelques millisecondes ; le simulateur **Wokwi** fait le reste.

### Quand rien ne marche
| Symptôme | Vérifier |
|---|---|
| La carte redémarre en boucle | alimentation trop faible au moment du Wi-Fi, ou chien de garde |
| Des caractères illisibles | vitesse du port série différente des deux côtés |
| Des valeurs absurdes de temps en temps | fils trop longs, masse commune, résistance de tirage |
| Cela marche sur USB, pas sur pile | un convertisseur qui consomme à lui seul plusieurs mA |

### Sécurité
Un mot de passe **différent** par appareil, des mises à jour signées, aucun service ouvert inutile. Un objet vendu à 10 000 exemplaires avec le même mot de passe, ce sont 10 000 portes ouvertes.
` }]);

  RD.moreLessons('ia-maths', [{ t: 'Atelier : une régression, trouvée par le gradient', md: R`
### Le problème
Trouver la droite ´y = a·x + b´ qui passe au plus près des points. On mesure l'erreur par la moyenne des carrés des écarts, puis on descend la pente de cette erreur.

### Les deux dérivées
Pour un point, l'écart vaut ´e = a·x + b − y´, et l'erreur ´e²´. La règle de la chaîne donne :
- par rapport à ´a´ : ´2 · e · x´
- par rapport à ´b´ : ´2 · e´

### Le programme entier
´´´python
xs = [0, 1, 2, 3, 4]
ys = [1.1, 2.9, 5.2, 6.8, 9.0]          # environ y = 2x + 1

a = b = 0.0
for tour in range(2000):
    da = db = 0.0
    for x, y in zip(xs, ys):
        e = a * x + b - y
        da += 2 * e * x / len(xs)
        db += 2 * e / len(xs)
    a -= 0.05 * da
    b -= 0.05 * db
print(round(a, 2), round(b, 2))

# vérifier une dérivée : la pente mesurée doit être égale à la pente calculée
def erreur(a, b):
    return sum((a * x + b - y) ** 2 for x, y in zip(xs, ys)) / len(xs)
h = 1e-6
mesuree = (erreur(1 + h, 0) - erreur(1 - h, 0)) / (2 * h)
calculee = sum(2 * (x - y) * x for x, y in zip(xs, ys)) / len(xs)
print(abs(mesuree - calculee) < 1e-4)
´´´
La seconde partie s'appelle la **vérification du gradient** : elle trouve presque toutes les erreurs de calcul à la main.

### Régler le pas
Changez ´0.05´ et observez :
| Pas | Résultat |
|---|---|
| 0,001 | juste, mais il faut beaucoup plus de tours |
| 0,05 | rapide et stable |
| 0,2 | l'erreur explose : ´inf´, puis ´nan´ |

### De deux paramètres à des milliards
Un réseau de neurones fait la même chose : une erreur, une dérivée par paramètre, un petit pas. Seules différences : la fonction est une longue composition (d'où la **rétropropagation**), et l'on n'utilise qu'un petit paquet d'exemples à chaque pas (d'où le mot *stochastique*).

### Le vocabulaire à retenir
| Mot | En une phrase |
|---|---|
| Norme | la longueur d'un vecteur |
| Produit scalaire | mesure à quel point deux vecteurs vont dans la même direction |
| Espérance | la moyenne attendue si l'on recommençait à l'infini |
| Écart-type | la distance typique à la moyenne, dans l'unité des données |
| Vraisemblance | à quel point le modèle trouve normales les données observées |
| Entropie | la surprise moyenne ; zéro si tout est certain |
` }]);

  RD.moreLessons('ia-outils', [{ t: 'Atelier : du fichier brut au modèle servi', md: R`
### Un projet entier, qui tient dans une page
Données sales, nettoyage, comparaison honnête avec un modèle naïf, puis enregistrement : c'est le squelette de presque tous les projets.
´´´python
import numpy as np
import pandas as pd
from sklearn.compose import make_column_transformer
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.impute import SimpleImputer
from sklearn.model_selection import cross_val_score
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import OneHotEncoder

rng = np.random.default_rng(0)
n = 400
df = pd.DataFrame({
    "anciennete": rng.integers(1, 60, n).astype(float),
    "appels": rng.poisson(2, n),
    "formule": rng.choice(["base", "plus", "pro"], n),
})
df["parti"] = ((df["appels"] > 3) | ((df["anciennete"] < 8) & (df["formule"] == "base"))).astype(int)
df.loc[rng.choice(n, 30, replace=False), "anciennete"] = np.nan     # des valeurs manquantes

X, y = df.drop(columns="parti"), df["parti"]
preparation = make_column_transformer(
    (SimpleImputer(strategy="median"), ["anciennete", "appels"]),
    (OneHotEncoder(handle_unknown="ignore"), ["formule"]),
)
modele = make_pipeline(preparation, RandomForestClassifier(n_estimators=50, random_state=0))
naif = cross_val_score(DummyClassifier(), X, y, cv=5, scoring="balanced_accuracy").mean()
foret = cross_val_score(modele, X, y, cv=5, scoring="balanced_accuracy").mean()
print("naïf", round(naif, 2), "| forêt meilleure que 0,85 :", foret > 0.85)
´´´
- La préparation est **dans** le pipeline : elle est apprise sur la partie entraînement seulement, et sera rejouée à l'identique en production.
- Sans le modèle naïf, on ne saurait pas si le score est bon.

### Le servir
´´´python
# api.py — lancer avec : uvicorn api:app
import joblib, pandas as pd
from fastapi import FastAPI
from pydantic import BaseModel

modele = joblib.load("modele-1.2.joblib")      # chargé une seule fois, au démarrage
app = FastAPI()

class Client(BaseModel):
    anciennete: float | None
    appels: int
    formule: str

@app.post("/prediction")
def prediction(c: Client):
    p = modele.predict_proba(pd.DataFrame([c.model_dump()]))[0, 1]
    return {"risque": round(float(p), 3), "version": "1.2"}
´´´

### Un dossier que l'on retrouve six mois plus tard
| Élément | Contenu |
|---|---|
| ´donnees/brutes´ | jamais modifiées ; hors de Git si elles sont grosses |
| ´src/´ | préparation, entraînement, service |
| ´notebooks/´ | explorations, rien d'indispensable |
| ´requirements.txt´ | versions exactes |
| ´rapports/´ | mesures, graine, commit Git de chaque essai |

### Après la mise en service
Le monde change, le modèle non. Surveillez la distribution des entrées et la proportion de réponses « oui » ; comparez aux vraies issues dès qu'elles sont connues ; réentraînez quand l'écart grandit.
>! Vérifiez aussi les erreurs **par groupe** (région, âge, langue) : une bonne moyenne peut cacher un modèle injuste.
` }]);

  RD.moreLessons('debuter-defis', [{ t: 'Atelier : l\'escargot, et les cinq schémas qui servent partout', md: R`
### Un exemple complet
« Combien de jours l'escargot met-il pour monter un mur de 10 m, s'il monte de 3 m le jour et glisse de 2 m la nuit ? »

À la main : jour 1 → 3 m, nuit → 1 m ; jour 2 → 4 m, nuit → 2 m… ; le jour 8, il touche 10 m et **sort**. Réponse : 8, et non 10.
´´´python
hauteur, jour, nuit = 10, 3, 2
position = 0
jours = 0
while True:
    jours += 1
    position += jour          # il monte
    if position >= hauteur:   # arrivé : on s'arrête AVANT la nuit
        break
    position -= nuit          # il glisse
print(jours)
´´´

### Les cinq schémas qui résolvent presque tout
| Besoin | Schéma |
|---|---|
| Compter | ´n = 0´, puis ´n += 1´ si la condition est vraie |
| Additionner | ´total = 0´, puis ´total += x´ |
| Trouver le plus grand | partir du **premier**, remplacer si l'on trouve mieux |
| Filtrer | une liste vide, ajouter ce qui convient |
| Chercher | renvoyer dès que c'est trouvé ; « pas trouvé » **après** la boucle |

### Quand cela ne marche pas
- Affichez les variables à chaque tour : ´print(jours, position)´. Neuf fois sur dix, l'erreur saute aux yeux.
- Lisez la **dernière** ligne du message d'erreur d'abord, puis le numéro de ligne.
- Expliquez votre programme à voix haute, ligne par ligne, à quelqu'un (ou à un canard en plastique : cela marche vraiment).
- Faites une pause. Puis regardez l'indice, et seulement ensuite la solution. Refaites l'exercice le lendemain **sans** regarder.
` }]);
})();
