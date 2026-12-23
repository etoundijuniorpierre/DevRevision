/* Compléments de cours DevOps : Linux, Bash, Git, Docker, Compose, SQL sous Docker, CI/CD, Kubernetes, cloud. */
(function () {
  const R = String.raw;
  const D = '$';

  RD.moreLessons('linux', [
    { t: 'Droits, utilisateurs et processus', md: R`
### Lire une ligne de ´ls -l´
´´´text
-rwxr-x---  1 awa  equipe  4096  23 déc.  deploy.sh
│└┬┘└┬┘└┬┘     │     └ groupe propriétaire
│ │  │  └ les autres : rien
│ │  └ le groupe : lire, exécuter
│ └ le propriétaire : lire, écrire, exécuter
└ - fichier, d dossier, l lien
´´´
Chaque droit vaut un nombre : **r = 4, w = 2, x = 1**. ´rwxr-x---´ = 750.

| Mode | Usage |
|---|---|
| ´600´ | clé SSH, fichier ´.env´ |
| ´644´ | fichier ordinaire |
| ´755´ | programme, dossier |
| ´777´ | **jamais** : tout le monde peut modifier |

>? Sur un **dossier**, ´x´ signifie « entrer dedans ». Un dossier sans ´x´ bloque l'accès à tout son contenu, même si les fichiers sont lisibles.

´´´bash
chmod 750 deploy.sh        # ou : chmod u=rwx,g=rx,o= deploy.sh
sudo chown -R awa:equipe /srv/app
id                         # qui suis-je, dans quels groupes ?
sudo usermod -aG docker awa   # -a est vital : sans lui, les autres groupes sont perdus
´´´

### Les processus
´´´bash
ps aux | grep nginx        # le trouver
top                        # suivre en direct (M : mémoire, P : processeur, q : quitter)
kill 4211                  # demander l'arrêt (SIGTERM)
kill -9 4211               # forcer (SIGKILL) : rien n'est sauvegardé
nohup ./long.sh > sortie.log 2>&1 &   # survit à la déconnexion
´´´

### Les services (systemd)
´´´bash
sudo systemctl enable --now nginx    # démarrer maintenant et à chaque redémarrage
systemctl status nginx
journalctl -u nginx -f               # ses journaux en direct
´´´

>+ ´chmod´ change les droits, ´chown´ le propriétaire. ´kill´ avant ´kill -9´. ´systemctl´ pilote, ´journalctl´ explique.
` },
    { t: 'Chercher, filtrer, enchaîner', md: R`
### L'idée d'Unix
De petits programmes qui font **une** chose, reliés par des tubes (´|´). La sortie de l'un devient l'entrée du suivant.
´´´bash
grep " 500 " acces.log | awk '{print $1}' | sort | uniq -c | sort -rn | head
#  erreurs 500           adresse           compter par adresse     les plus actives
´´´

### Les redirections
| Écriture | Effet |
|---|---|
| ´cmd > f´ | sortie dans ´f´ (**écrase**) |
| ´cmd >> f´ | à la suite |
| ´cmd 2> f´ | seulement les erreurs |
| ´cmd > f 2>&1´ | tout dans ´f´ (l'ordre compte) |
| ´cmd < f´ | lit ´f´ |
| ´cmd \| tee f´ | affiche **et** enregistre |

### Les outils de tous les jours
| Besoin | Commande |
|---|---|
| texte dans un dossier | ´grep -rn "TODO" src/´ |
| fichiers par nom | ´find . -name "*.log"´ |
| fichiers de plus de 100 Mo | ´find / -size +100M 2>/dev/null´ |
| agir sur chacun | ´find . -name "*.tmp" -delete´ (vérifiez d'abord **sans** ´-delete´) |
| remplacer | ´sed -i 's/ancien/nouveau/g' f.conf´ |
| colonne | ´cut -d: -f1 /etc/passwd´ |
| JSON | ´curl -s url \| jq '.items[].nom'´ |
| place occupée | ´du -sh * \| sort -h´, ´df -h´ |

### Disque plein : la démarche
1. ´df -h´ : quelle partition ?
2. ´sudo du -xh / --max-depth=2 | sort -h | tail´ : quel dossier ?
3. souvent : journaux (´journalctl --vacuum-size=200M´), images Docker (´docker system prune´), fichiers supprimés mais encore ouverts (´lsof +L1´).

>+ Un tube par étape, vérifiée une à une. Affichez toujours la liste avant de supprimer.
` },
    { t: 'SSH et l\'administration à distance', md: R`
### Se connecter avec une clé
´´´bash
ssh-keygen -t ed25519 -C "portable awa"      # crée la paire de clés
ssh-copy-id awa@serveur.fr                   # dépose la clé PUBLIQUE
ssh awa@serveur.fr
´´´
La clé privée ne quitte **jamais** votre machine, et se protège par une phrase secrète.

### Un fichier de configuration
´´´text
# ~/.ssh/config
Host prod
    HostName 203.0.113.10
    User awa
    IdentityFile ~/.ssh/id_ed25519
´´´
Ensuite : ´ssh prod´, ´scp f.txt prod:/tmp/´, ´rsync -avz site/ prod:/srv/site/´.

### Quand ça refuse
| Message | Cause | Que faire |
|---|---|---|
| ´Permission denied (publickey)´ | clé absente, ou droits trop larges | ´ssh -v prod´, ´chmod 700 ~/.ssh´, ´chmod 600 ~/.ssh/*´ |
| ´Connection refused´ | service arrêté ou mauvais port | console de l'hébergeur, ´systemctl status ssh´ |
| ´Connection timed out´ | pare-feu, mauvaise adresse | règles du cloud |
| ´REMOTE HOST IDENTIFICATION HAS CHANGED´ | serveur réinstallé… ou interception | vérifiez **avant** ´ssh-keygen -R serveur.fr´ |

### Un nouveau serveur en cinq gestes
1. un compte personnel avec ´sudo´, plus de connexion ´root´ ;
2. clés SSH seulement (´PasswordAuthentication no´) ;
3. pare-feu : 22, 80, 443 ;
4. mises à jour de sécurité automatiques ;
5. sauvegardes, **restaurées une fois** pour vérifier.

>! Avant de fermer la session, ouvrez-en une seconde pour vérifier que vous pouvez encore entrer.
` },
  ]);

  RD.moreLessons('bash', [
    { t: 'Un script qui ne casse rien', md: R`
### L'en-tête à toujours écrire
´´´bash
#!/usr/bin/env bash
set -euo pipefail
´´´
| Option | Effet |
|---|---|
| ´-e´ | s'arrête à la première erreur |
| ´-u´ | refuse une variable non définie |
| ´-o pipefail´ | une erreur au milieu d'un tube compte |

>! Sans ´-u´, ´rm -rf "${'$'}DOSSIER/"*´ avec ´DOSSIER´ vide efface la racine. Écrivez ´${'$'}{DOSSIER:?non défini}´.

### Les guillemets
´´´bash
f="mon rapport.txt"
printf 'données\n' > "$f"
wc -l < "$f"            # avec guillemets : un seul fichier
for x in un "deux trois"; do echo "[$x]"; done
rm -- "$f"
´´´
Règle simple : **toute** variable entre guillemets doubles. Les guillemets simples n'interprètent rien.

### Arguments et valeurs par défaut
´´´bash
nom=${D}{1:-monde}            # 1er argument, ou « monde »
echo "Bonjour $nom, $# argument(s)"
for a in "$@"; do echo "- $a"; done
fichier="photo.tar.gz"
echo "${D}{fichier%%.*} ${D}{fichier#*.}"   # photo tar.gz
´´´

### Nettoyer quoi qu'il arrive
´´´bash
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"; echo "nettoyé"' EXIT
echo "travail dans un dossier temporaire"
´´´

>+ ´set -euo pipefail´, des guillemets partout, ´trap´ pour nettoyer, et ´shellcheck script.sh´ pour relire.
` },
    { t: 'Conditions, boucles et fonctions', md: R`
### Tester
´´´bash
n=7
if [[ $n -gt 5 && $n -lt 10 ]]; then echo "entre 5 et 10"; fi
[[ -f /etc/hosts ]] && echo "le fichier existe"
[[ "rapport.csv" == *.csv ]] && echo "un CSV"
if ! grep -q zzz /etc/hosts; then echo "absent"; fi
´´´
| Test | Vrai si |
|---|---|
| ´-f´, ´-d´, ´-e´ | fichier, dossier, existe |
| ´-z "$x"´, ´-n "$x"´ | vide, non vide |
| ´-eq -ne -lt -gt´ | comparaisons de **nombres** |
| ´==´, ´!=´, ´=~´ | comparaisons de **textes**, expression régulière |

´if´ teste le **code de retour** d'une commande : 0 = succès.

### Boucler proprement
´´´bash
printf 'a;1\nb;2\n' | while IFS=';' read -r nom val; do
  echo "$nom vaut $val"
done
for i in {1..3}; do printf '%s ' "$i"; done; echo
´´´
>! ´for f in $(ls)´ casse sur les espaces. Écrivez ´for f in *.txt´.

>! Une variable modifiée dans un ´| while´ est perdue après la boucle (elle tourne à part). Utilisez ´done < <(commande)´.

### Fonctions
´´´bash
journal() { echo "$(date +%H:%M) $*" >&2; }      # sur la sortie d'erreur
double() { local x=$1; echo $(( x * 2 )); }        # « renvoie » en affichant
r=$(double 21)
echo "$r"
reessayer() { local i; for i in 1 2 3; do "$@" && return 0; echo "essai $i raté"; done; return 1; }
reessayer false || echo "abandon"
´´´

>+ ´[[ ]]´ pour tester, ´read -r´ pour lire, ´local´ dans les fonctions, les messages sur la sortie d'erreur.
` },
  ]);

  RD.moreLessons('git', [
    { t: 'Les trois zones, et comment tout annuler', md: R`
### Où sont mes modifications ?
´´´text
dossier de travail ──git add──▶ index ──git commit──▶ historique ──git push──▶ GitHub
´´´
Presque toutes les questions sur Git se résolvent en se demandant : **dans quelle zone est la modification ?**

| Je veux… | Commande | Risque |
|---|---|---|
| annuler mes changements d'un fichier | ´git restore f´ | perdus définitivement |
| retirer un fichier de l'index | ´git restore --staged f´ | aucun |
| corriger le message du dernier commit | ´git commit --amend´ | seulement avant ´push´ |
| défaire le dernier commit, garder le travail | ´git reset --soft HEAD~1´ | seulement avant ´push´ |
| tout jeter depuis le dernier commit | ´git reset --hard´ | perdu |
| annuler un commit **déjà publié** | ´git revert <id>´ | aucun : crée un commit inverse |
| retrouver un commit « perdu » | ´git reflog´ puis ´git branch sauve <id>´ | aucun |

>? Un commit n'est presque jamais perdu : ´git reflog´ garde environ 90 jours de déplacements. Ce qui n'a **jamais** été validé, lui, ne se récupère pas. Donc : validez souvent.

### Mettre de côté
´´´bash
git stash push -u -m "en cours : panier"   # -u : aussi les nouveaux fichiers
git switch main                            # corriger l'urgence, puis revenir
git stash pop
´´´

### Un secret a été publié
1. **Révoquez-le tout de suite** : supprimer le fichier ne suffit pas, il reste dans l'historique et des robots l'ont déjà lu.
2. Nettoyez l'historique (´git filter-repo´), prévenez l'équipe.
3. Ajoutez ´.env´ au ´.gitignore´.

>+ ´restore´ pour un fichier, ´reset´ avant le push, ´revert´ après, ´reflog´ en dernier secours.
` },
    { t: 'Branches, fusion, rebase et conflits', md: R`
### Fusionner ou rebaser ?
| | ´git merge main´ | ´git rebase main´ |
|---|---|---|
| Historique | garde la vraie chronologie | une ligne droite |
| Identifiants | inchangés | **réécrits** |
| À utiliser | branche partagée | branche personnelle, avant la revue |

>! Règle d'or : ne rebasez **jamais** une branche sur laquelle d'autres travaillent.

### Résoudre un conflit
´´´text
<<<<<<< HEAD
prix = 12
=======
prix = 15
>>>>>>> remise-hiver
´´´
1. ´git status´ liste les fichiers en conflit ;
2. ouvrez-les, écrivez la version **voulue** (parfois un mélange des deux), retirez les marques ;
3. lancez les tests ;
4. ´git add f´, puis ´git commit´ (fusion) ou ´git rebase --continue´.

Pour renoncer : ´git merge --abort´ ou ´git rebase --abort´.

>? Pendant un **rebase**, « ours » et « theirs » sont inversés : « ours » est la branche sur laquelle vous rejouez vos commits.

### Le travail en équipe
´´´bash
git switch -c correctif-tva             # une branche par sujet
git push -u origin correctif-tva        # puis ouvrir une pull request
git fetch --prune && git rebase origin/main   # se mettre à jour
git push --force-with-lease             # après un rebase : refuse d'écraser un collègue
´´´

### Une bonne pull request
Un seul sujet, moins de 400 lignes, un titre qui dit **pourquoi**, des tests. Les petites demandes sont relues le jour même, les grandes jamais.

>+ ´merge´ pour le partagé, ´rebase´ pour le personnel, ´--force-with-lease´ plutôt que ´--force´.
` },
    { t: 'Enquêter dans l\'historique', md: R`
### Retrouver qui, quand, pourquoi
| Question | Commande |
|---|---|
| résumé graphique | ´git log --oneline --graph --all´ |
| histoire d'un fichier | ´git log -p --follow -- src/prix.py´ |
| quand ce texte est-il apparu ? | ´git log -S "remise_max"´ |
| qui a écrit cette ligne ? | ´git blame -L 40,60 src/prix.py´ |
| différences entre branches | ´git diff main...ma-branche´ |

### Trouver le commit fautif en 7 essais
Avec 100 commits, ´bisect´ n'en teste que 7 (recherche dichotomique).
´´´bash
git bisect start
git bisect bad                 # maintenant, c'est cassé
git bisect good v1.4.0         # là, ça marchait
git bisect run pytest -q tests/test_prix.py    # Git teste tout seul
git bisect reset
´´´

### Des messages utiles
´´´text
Corrige l'arrondi de la TVA sur les remises

Le calcul arrondissait chaque ligne avant la somme : écart d'un centime
sur les paniers de plus de dix articles. Voir le ticket 1042.
´´´
Première ligne courte, puis le **pourquoi** : le comment est déjà dans le code.

>+ ´log -S´ pour un texte, ´blame´ pour une ligne, ´bisect´ pour un bug : l'historique est une documentation.
` },
  ]);

  RD.moreLessons('docker-cli', [
    { t: 'Dépanner un conteneur, étape par étape', md: R`
### Il s'arrête aussitôt
´´´bash
docker ps -a                                       # code de sortie
docker logs --tail 50 api
docker inspect -f '{{.State.ExitCode}} {{.State.OOMKilled}}' api
docker run --rm -it --entrypoint sh monimage       # entrer à la place du programme
´´´
| Code | Signification |
|---|---|
| ´0´ | terminé normalement (la commande principale est finie) |
| ´1´ | erreur de l'application : lisez les journaux |
| ´126´ / ´127´ | commande non exécutable / introuvable |
| ´137´ | tué : mémoire dépassée, ou ´docker kill´ |
| ´143´ | arrêt demandé |

>? Un conteneur vit exactement aussi longtemps que son **processus principal**. ´docker run ubuntu´ s'arrête donc aussitôt : il n'a rien à faire.

### Il tourne, mais je n'y accède pas
1. ´docker ps´ : le port est-il publié (´0.0.0.0:8080->80/tcp´) ?
2. l'application écoute-t-elle sur ´0.0.0.0´, et pas sur ´127.0.0.1´ ? (cause la plus fréquente)
3. le port **interne** est-il le bon ?
4. ´docker exec api wget -qO- localhost:80´ : répond-elle de l'intérieur ?

### Deux conteneurs ne se voient pas
Ils doivent partager un réseau **créé par vous** : le réseau par défaut n'offre pas la résolution des noms.
´´´bash
docker network inspect reseau-app
docker run --rm --network reseau-app busybox nslookup db
´´´

### Les messages les plus fréquents
| Message | Solution |
|---|---|
| ´port is already allocated´ | changer le port de gauche, ou arrêter l'autre conteneur |
| ´Cannot connect to the Docker daemon´ | démarrer Docker Desktop |
| ´name is already in use´ | ´docker rm ancien´, ou utiliser ´--rm´ |
| ´no space left on device´ | ´docker system df´, puis ´prune´ |
| ´exec format error´ | image d'une autre architecture : ´--platform linux/amd64´ |

>+ ´ps -a´, ´logs´, ´inspect´, puis ´sh´ dans l'image. Écouter sur ´0.0.0.0´. Un réseau nommé.
` },
  ]);

  RD.moreLessons('dockerfile', [
    { t: 'Images légères, rapides et sûres', md: R`
### Pourquoi mon image pèse-t-elle 1,2 Go ?
´docker history monimage´ montre la taille de chaque couche. Trois causes : une image de base complète, des outils de compilation, des fichiers inutiles.

>! Supprimer un fichier dans un ´RUN´ **suivant** n'allège rien : il existe toujours dans la couche précédente. Installez et nettoyez dans le **même** ´RUN´.
´´´dockerfile
RUN apt-get update \
 && apt-get install -y --no-install-recommends libpq5 \
 && rm -rf /var/lib/apt/lists/*
´´´

| Base | Taille approximative | Remarque |
|---|---|---|
| ´python:3.12´ | 1 Go | pratique, lourde |
| ´python:3.12-slim´ | 130 Mo | **le bon choix par défaut** |
| ´python:3.12-alpine´ | 50 Mo | bibliothèque C différente : certains paquets se recompilent |
| ´scratch´, ´distroless´ | quelques Mo | Go, Rust, binaire seul |

### CMD et ENTRYPOINT
| Dockerfile | ´docker run img --aide´ exécute |
|---|---|
| ´CMD ["app"]´ | ´--aide´ (remplace tout) |
| ´ENTRYPOINT ["app"]´ | ´app --aide´ |
| ´ENTRYPOINT ["app"]´ + ´CMD ["--port","80"]´ | ´app --aide´ (CMD = valeurs par défaut) |

Préférez la forme **entre crochets** : sans elle, un shell s'intercale et votre programme ne reçoit pas le signal d'arrêt (10 secondes d'attente, puis arrêt brutal).

### Un secret pendant la construction
´´´dockerfile
RUN --mount=type=secret,id=npm NPM_TOKEN=$(cat /run/secrets/npm) npm ci
´´´
´docker build --secret id=npm,src=.npm_token .´ : le secret n'est jamais enregistré dans une couche.

### Un cache qui survit
´RUN --mount=type=cache,target=/root/.cache/pip pip install -r requirements.txt´ : même quand la couche est refaite, les téléchargements sont gardés.

>+ Base ´-slim´, plusieurs étapes, un seul ´RUN´ pour installer et nettoyer, crochets pour ´CMD´, utilisateur non root, analyse avec ´docker scout´ ou ´trivy´.
` },
  ]);

  RD.moreLessons('compose', [
    { t: 'Développement, production et profils', md: R`
### Un fichier de base, des variantes
´´´yaml
# compose.yaml : commun
services:
  api:
    build: .
    environment:
      LOG_LEVEL: ${D}{LOG_LEVEL:-info}
´´´
´´´yaml
# compose.override.yaml : lu automatiquement en développement
services:
  api:
    volumes: ["./src:/app/src"]
    command: uvicorn main:app --reload --host 0.0.0.0
´´´
En production : ´docker compose -f compose.yaml -f compose.prod.yaml up -d´. Et ´docker compose config´ affiche le résultat **final**, variables remplacées.

### Les services optionnels
´´´yaml
  adminer:
    image: adminer
    ports: ["8081:8080"]
    profiles: [outils]
´´´
Il ne démarre que sur demande : ´docker compose --profile outils up -d´.

### Recharger pendant que l'on code
´´´yaml
    develop:
      watch:
        - { action: sync, path: ./src, target: /app/src }
        - { action: rebuild, path: requirements.txt }
´´´
´docker compose watch´ copie les fichiers modifiés, et reconstruit si les dépendances changent.

### Pièges classiques
| Symptôme | Cause |
|---|---|
| ma modification est ignorée | image non reconstruite : ´up -d --build´ |
| ´node_modules´ vide | le montage du dossier le **cache** : ajoutez un volume ´/app/node_modules´ |
| le mot de passe de la base ne change pas | les variables ne servent qu'à la **création** du volume |
| ´variable is not set´ | ´.env´ absent, ou pas à côté de ´compose.yaml´ |
| la base est vide après ´down -v´ | ´-v´ supprime les volumes |

>+ ´override´ pour développer, ´profiles´ pour l'optionnel, ´config´ pour vérifier, et jamais ´down -v´ sans y penser.
` },
  ]);

  RD.moreLessons('docker-sql', [
    { t: 'Importer, sauvegarder, restaurer, migrer', md: R`
### Initialiser une base
Les fichiers ´.sql´ et ´.sh´ placés dans ´/docker-entrypoint-initdb.d´ s'exécutent, par ordre alphabétique, **au premier démarrage seulement** (volume vide).
´´´yaml
volumes:
  - pgdata:/var/lib/postgresql/data
  - ./init:/docker-entrypoint-initdb.d:ro
´´´

### Sauvegarder et restaurer
| Base | Sauvegarde | Restauration |
|---|---|---|
| PostgreSQL | ´docker exec pg pg_dump -U postgres -Fc boutique > b.dump´ | ´docker exec -i pg pg_restore -U postgres -d boutique --clean < b.dump´ |
| MySQL | ´docker exec mysql sh -c 'mysqldump -uroot -p"$MYSQL_ROOT_PASSWORD" ecole' > e.sql´ | ´docker exec -i mysql sh -c 'mysql -uroot -p"$MYSQL_ROOT_PASSWORD" ecole' < e.sql´ |

>! **Windows PowerShell 5** : ´>´ écrit en UTF-16 et abîme une sauvegarde, et ´<´ n'existe pas. Écrivez le fichier **dans** le conteneur, puis copiez-le :
´´´powershell
docker exec pg pg_dump -U postgres -Fc -f /tmp/b.dump boutique
docker cp pg:/tmp/b.dump .
docker cp b.dump pg:/tmp/b.dump
docker exec pg pg_restore -U postgres -d boutique --clean /tmp/b.dump
´´´

´-i´ garde l'entrée ouverte : indispensable pour restaurer. ´-t´ ajoute un terminal et **corrompt** un flux : jamais avec une sauvegarde.

### Changer de version majeure
PostgreSQL 16 ne lit pas les fichiers de la version 15 (´database files are incompatible with server´). La méthode sûre :
1. ´pg_dump´ avec l'ancienne version ;
2. un **nouveau** volume avec la nouvelle version ;
3. restaurer, vérifier, et garder l'ancien volume quelques jours.

### Regarder une requête lente
´´´bash
docker exec -it pg psql -U postgres -d boutique -c "EXPLAIN ANALYZE SELECT * FROM commandes WHERE client_id = 4"
´´´
´Seq Scan´ sur une grande table : il manque sans doute un index.

>+ Initialisation une seule fois, sauvegarde avec ´pg_dump -Fc´, ´-i´ sans ´-t´ pour un flux, copie par ´docker cp´ sous Windows.
` },
  ]);

  RD.moreLessons('cicd', [
    { t: 'Un pipeline GitHub Actions complet', md: R`
### Du plus rapide au plus lent
Vérifier le style (secondes) → tests → construction → déploiement. Une erreur de style doit arrêter tout avant dix minutes de tests.
´´´yaml
name: CI
on:
  push: { branches: [main] }
  pull_request:
permissions:
  contents: read                 # moindre privilège
concurrency:                     # un nouveau push annule l'exécution précédente
  group: ${D}{{ github.workflow }}-${D}{{ github.ref }}
  cancel-in-progress: true
jobs:
  test:
    runs-on: ubuntu-latest
    services:
      db:
        image: postgres:16
        env: { POSTGRES_PASSWORD: test }
        ports: ["5432:5432"]
        options: --health-cmd pg_isready --health-interval 5s --health-retries 10
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-python@v5
        with: { python-version: "3.12", cache: pip }
      - run: pip install -r requirements.txt
      - run: ruff check .
      - run: pytest -q
        env:
          DATABASE_URL: postgresql://postgres:test@localhost:5432/postgres
  deployer:
    needs: test
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    environment: production      # peut exiger une approbation humaine
    steps:
      - run: echo "déploiement"
´´´

### Les secrets
Rangés dans **Settings → Secrets**, lus par ´${D}{{ secrets.NOM }}´, masqués dans les journaux.
>! Ils ne sont **pas** transmis aux demandes venant d'un fork, et c'est voulu : n'importe qui pourrait les lire. Méfiez-vous de ´pull_request_target´, et n'insérez jamais un titre de demande directement dans un ´run:´ (injection).

### Quand ça échoue
| Symptôme | Piste |
|---|---|
| marche en local, pas en CI | version, variable manquante, casse des noms de fichiers |
| échoue une fois sur cinq | test instable : ordre, heure, réseau. À corriger, pas à relancer |
| trop lent | cache, tests en parallèle (´matrix´), moins d'étapes |

>+ Rapide d'abord, droits minimaux, secrets jamais affichés, une version précise pour chaque action.
` },
    { t: 'Déployer sans coupure, revenir en arrière', md: R`
### Les stratégies
| Stratégie | Principe | Pour | Contre |
|---|---|---|---|
| progressive | une copie à la fois | simple, sans coupure | deux versions cohabitent |
| bleu-vert | deux environnements, on bascule | retour immédiat | double coût |
| canari | 5 % des utilisateurs, puis plus | limite les dégâts | demande de bonnes mesures |
| drapeau de fonctionnalité | code livré mais éteint | activer sans déployer | à nettoyer ensuite |

### Le vrai problème : la base de données
Pendant quelques minutes, l'ancienne et la nouvelle version tournent **ensemble** sur la même base. On modifie donc en deux temps (*expand / contract*) :
1. ajouter la nouvelle colonne, facultative ;
2. déployer le code qui écrit dans les deux ;
3. recopier les anciennes données ;
4. déployer le code qui lit la nouvelle ;
5. plus tard, supprimer l'ancienne.

>! Renommer une colonne en une seule étape casse tout pendant le déploiement, et rend le retour en arrière impossible.

### Mesurer son efficacité
Les quatre indicateurs DORA : fréquence de déploiement, délai entre commit et production, taux d'échec, temps de rétablissement. Les meilleures équipes déploient **souvent** et **petit** : c'est ce qui rend chaque déploiement peu risqué.

>+ Petites livraisons, migrations compatibles, retour en arrière testé **avant** d'en avoir besoin.
` },
  ]);

  RD.moreLessons('k8s', [
    { t: 'Les objets essentiels et le réseau', md: R`
### Qui fait quoi ?
´´´text
Ingress (nom de domaine, TLS)
   └▶ Service (adresse stable)
         └▶ Pods ◀── ReplicaSet ◀── Deployment (version, nombre de copies)
                └ ConfigMap, Secret, PersistentVolumeClaim
´´´
| Objet | Question à laquelle il répond |
|---|---|
| **Deployment** | combien de copies, de quelle image ? |
| **StatefulSet** | et si chaque copie a ses propres données (base) ? |
| **Service** | comment joindre des pods qui changent d'adresse ? |
| **Ingress** | comment entrer depuis Internet ? |
| **ConfigMap / Secret** | quelle configuration ? |
| **Job / CronJob** | une tâche qui se termine ? planifiée ? |

### Les étiquettes relient tout
Un Service trouve ses pods par leurs **étiquettes**, pas par leur nom. Une étiquette différente d'une lettre, et le Service n'a aucune cible :
´´´bash
kubectl get endpoints api        # vide ? les étiquettes ne correspondent pas
kubectl get pods --show-labels
´´´

### Trois sondes, trois effets
| Sonde | Si elle échoue |
|---|---|
| ´startupProbe´ | on attend encore (démarrage lent) |
| ´readinessProbe´ | plus de trafic vers ce pod |
| ´livenessProbe´ | le pod est **redémarré** |

>! Ne testez jamais la base de données dans la ´livenessProbe´ : une panne de la base redémarrerait en boucle toutes vos API.

### Ressources
´requests´ sert à **placer** le pod, ´limits´ à le **borner**. Mémoire dépassée : ´OOMKilled´. Processeur dépassé : simple ralentissement.

>+ Deployment + Service + Ingress couvrent 80 % des besoins. Les étiquettes relient, les sondes surveillent.
` },
    { t: 'Dépanner un cluster', md: R`
### Toujours dans cet ordre
´´´bash
kubectl get pods -o wide
kubectl describe pod api-7d9f       # la section Events, en bas, donne souvent la réponse
kubectl logs api-7d9f --previous    # journaux du conteneur AVANT son redémarrage
kubectl exec -it api-7d9f -- sh
´´´
| État | Cause probable | Vérifier |
|---|---|---|
| ´ImagePullBackOff´ | nom, version ou droit d'accès à l'image | ´describe´, ´imagePullSecrets´ |
| ´CrashLoopBackOff´ | l'application s'arrête au démarrage | ´logs --previous´ |
| ´Pending´ | pas assez de ressources, volume introuvable | ´describe´, ´kubectl top nodes´ |
| ´OOMKilled´ | limite de mémoire trop basse, ou fuite | augmenter, puis mesurer |
| ´Running´ mais ´0/1´ | ´readinessProbe´ en échec | chemin, port, délai |
| ´CreateContainerConfigError´ | ConfigMap ou Secret absent | ´kubectl get cm,secret´ |

### Accéder sans exposer
´kubectl port-forward svc/api 8080:80´ ouvre un accès temporaire depuis votre PC.

### Mettre à jour et revenir
´´´bash
kubectl set image deploy/api api=registre/api:1.4.2
kubectl rollout status deploy/api
kubectl rollout undo deploy/api
´´´

### S'entraîner chez soi
´kind create cluster´, ´minikube start´, ou l'option Kubernetes de Docker Desktop. Avant toute commande, vérifiez **où** vous êtes : ´kubectl config current-context´.

>+ ´describe´ pour le placement, ´logs --previous´ pour l'application, ´endpoints´ pour le réseau.
` },
  ]);

  RD.moreLessons('cloud', [
    { t: 'Terraform et l\'infrastructure décrite', md: R`
### Pourquoi décrire ?
Cliquer dans une console ne laisse ni trace, ni relecture, ni moyen de recommencer. Avec **Terraform** (ou OpenTofu), l'infrastructure est un fichier, relu comme du code.
´´´hcl
resource "aws_s3_bucket" "photos" {
  bucket = "boutique-photos-prod"
  tags   = { projet = "boutique", env = "prod" }
}
output "nom" { value = aws_s3_bucket.photos.id }
´´´
| Commande | Effet |
|---|---|
| ´terraform init´ | télécharge les extensions |
| ´terraform plan´ | montre ce qui **va** changer |
| ´terraform apply´ | applique, après confirmation |
| ´terraform destroy´ | supprime tout |

>! Lisez le ´plan´ jusqu'au bout. ´-/+ must be replaced´ sur une base de données signifie **suppression puis création** : vos données partent avec.

### L'état
´terraform.tfstate´ retient ce qui existe. Il contient des secrets en clair : stockez-le dans un espace partagé, chiffré et verrouillé, **jamais** dans Git.

### Ce que l'on paie
| Poste | Piège | Remède |
|---|---|---|
| machines | allumées la nuit | extinction programmée |
| sortie de données | oubliée dans le devis | CDN, même région |
| disques et adresses orphelins | restent après la machine | étiquettes, ménage mensuel |
| journaux | gardés pour toujours | durée de conservation |

**Premier réflexe** sur un compte neuf : une alerte de budget, et l'authentification à deux facteurs sur le compte principal.

### La responsabilité partagée
Le fournisseur protège le centre de données. **Vous** protégez vos comptes, vos droits, vos données et votre configuration. La plupart des fuites viennent d'un stockage laissé public ou d'une clé publiée sur GitHub.

>+ ´plan´ avant ´apply´, état protégé, alerte de budget dès le premier jour, droits minimaux.
` },
  ]);
})();
