/* Explications des corrigés DevOps : Linux, Git, Bash, Docker, Compose, CI/CD, Kubernetes, Cloud. */
(function () {
  const R = String.raw;
  RD.explain({
    // ---------------- Linux ----------------
    'linux:1': R`´pwd´ (*print working directory*) affiche le chemin complet du dossier où vous êtes. Premier réflexe quand on est perdu dans un terminal.`,
    'linux:2': R`´ls´ liste le contenu du dossier :
- ´-l´ : format **long** (droits, propriétaire, taille, date) ;
- ´-a´ : **tous** les fichiers, y compris les cachés (ceux dont le nom commence par un point, comme ´.env´ ou ´.git´).

Les options courtes se combinent : ´-la´ = ´-l -a´.`,
    'linux:3': R`´cd´ (*change directory*) change le dossier courant. Un chemin qui commence par ´/´ est **absolu** (depuis la racine) et fonctionne d'où que l'on soit. Sans ´/´, il est relatif au dossier courant.`,
    'linux:4': R`´cd´ **sans argument** ramène au dossier personnel (´/home/utilisateur´), comme ´cd ~´.

**Autres raccourcis** : ´cd ..´ (dossier parent), ´cd -´ (dossier précédent).`,
    'linux:5': R`´mkdir -p´ crée **aussi les dossiers parents** manquants (´projet´, puis ´projet/src´, puis ´api´), et ne signale pas d'erreur si le dossier existe déjà. Sans ´-p´, la commande échoue si ´projet´ n'existe pas.`,
    'linux:6': R`´touch´ crée un fichier vide s'il n'existe pas (et sinon met seulement à jour sa date de modification, sans toucher au contenu).`,
    'linux:7': R`´cat´ affiche tout le contenu d'un fichier. Pour un long fichier, ´less´ permet de défiler (´q´ pour quitter).`,
    'linux:8': R`´tail´ affiche la **fin** d'un fichier, et ´-n 20´ précise le nombre de lignes (10 par défaut). C'est là que se trouvent les événements les plus récents d'un journal. Son pendant est ´head´ (le début).`,
    'linux:9': R`´tail -f´ (*follow*) reste ouvert et affiche les nouvelles lignes **au fur et à mesure** qu'elles sont écrites. Indispensable pour observer un serveur en direct. ´Ctrl+C´ pour arrêter.`,
    'linux:10': R`´cp -r´ (*récursif*) copie un dossier **avec tout son contenu**. Sans ´-r´, ´cp´ refuse de copier un dossier.

**Bonne pratique** : une sauvegarde avant une modification risquée.`,
    'linux:11': R`´mv´ sert à la fois à **déplacer** et à **renommer** (renommer = déplacer vers un nouveau nom dans le même dossier).

**Attention** : si ´final.txt´ existe déjà, il est **écrasé sans confirmation** (´mv -i´ demande).`,
    'linux:12': R`´rm -r´ supprime un dossier et son contenu, **récursivement**. Il n'y a **pas de corbeille** : c'est définitif.

**Prudence** : ´rm -rf´ ne demande jamais confirmation. Relisez toujours le chemin, surtout avec des variables (´rm -rf "$DOSSIER/"´ avec une variable vide peut viser ´/´).`,
    'linux:13': R`´grep´ cherche un texte dans des fichiers :
- ´-r´ : récursif (tous les fichiers des sous-dossiers) ;
- ´-n´ : affiche les numéros de ligne.

**Options utiles** : ´-i´ (ignorer la casse), ´-l´ (seulement les noms de fichiers), ´-v´ (lignes qui ne contiennent pas le motif).`,
    'linux:14': R`´find chemin -name motif´ parcourt l'arborescence. Les **guillemets** autour de ´"*.log"´ sont importants : sans eux, le shell remplacerait ´*.log´ par les fichiers du dossier **courant** avant même de lancer ´find´.

**Autres filtres** : ´-type f´ (fichiers), ´-mtime -1´ (modifiés depuis 24 h), ´-size +100M´.`,
    'linux:15': R`´chmod +x´ ajoute le droit d'**exécution**. On peut ensuite lancer ´./deploy.sh´. Sans ce droit, on obtient « Permission denied ».`,
    'linux:16': R`Les droits en **octal** : chaque chiffre représente propriétaire, groupe, autres. On additionne lecture = 4, écriture = 2, exécution = 1.
- ´600´ = ´rw-------´ : lecture et écriture pour le propriétaire seul.

**Pourquoi** : ´ssh´ **refuse** une clé privée lisible par d'autres utilisateurs.`,
    'linux:17': R`´chown utilisateur:groupe´ change le propriétaire, et ´-R´ l'applique à tout le contenu. ´sudo´ est nécessaire, car seul l'administrateur peut donner un fichier à quelqu'un d'autre.

**Cas typique** : le serveur web tourne sous l'utilisateur ´www-data´ et doit pouvoir lire (voire écrire) les fichiers du site.`,
    'linux:18': R`´ps aux´ liste **tous** les processus (a : de tous les utilisateurs, u : avec l'utilisateur, x : y compris ceux sans terminal). Combiné avec ´grep´ : ´ps aux | grep python´.

´top´ ou ´htop´ donnent une vue en direct.`,
    'linux:19': R`´kill PID´ envoie le signal **TERM** : il demande poliment au processus de s'arrêter (il peut fermer ses fichiers et connexions proprement). En dernier recours seulement, ´kill -9´ (KILL) le tue sans lui laisser le choix.`,
    'linux:20': R`´df´ (*disk free*) affiche l'espace de chaque partition, et ´-h´ (*human readable*) l'exprime en Go et Mo. Un disque plein est une cause fréquente de pannes (journaux qui grossissent, images Docker).`,
    'linux:21': R`´du´ (*disk usage*) mesure la taille d'un dossier :
- ´-s´ : seulement le total (sans détailler chaque sous-dossier) ;
- ´-h´ : unités lisibles.

Pour trouver ce qui prend de la place : ´du -sh /var/* | sort -h´.`,
    'linux:22': R`´free -h´ affiche la mémoire vive et le swap. La colonne **available** (disponible) est la plus utile : Linux utilise la mémoire libre comme cache, la colonne « free » paraît donc souvent faible sans que ce soit un problème.`,
    'linux:23': R`´apt´ est le gestionnaire de paquets de Debian et Ubuntu. ´sudo´ est nécessaire pour installer des logiciels sur le système.

**Bonne pratique** : ´sudo apt update´ d'abord, pour rafraîchir la liste des paquets disponibles.`,
    'linux:24': R`´systemctl status´ affiche l'état du service (actif ou non, depuis quand, PID) et ses **dernières lignes de journal**. C'est le premier diagnostic quand un service ne répond pas.`,
    'linux:25': R`´systemctl restart´ arrête puis redémarre le service, en administrateur.

**Alternative** : ´reload´ recharge la configuration sans couper les connexions en cours, si le service le permet (nginx le permet). Vérifiez d'abord la configuration avec ´nginx -t´.`,
    'linux:26': R`´systemctl enable´ inscrit le service au **démarrage** de la machine. Il ne le démarre pas maintenant : ´enable --now´ fait les deux.

**Piège** : un service démarré sans ´enable´ ne redémarre pas après un reboot du serveur.`,
    'linux:27': R`´journalctl -u nginx´ affiche les journaux du service collectés par systemd. **Options utiles** : ´-f´ (suivre en direct), ´-n 50´ (50 dernières lignes), ´--since "1 hour ago"´.`,
    'linux:28': R`´ss´ affiche les connexions réseau :
- ´-t´ : TCP ;
- ´-l´ : seulement les ports en **écoute** ;
- ´-n´ : numéros de ports (sans les traduire en noms) ;
- ´-p´ : le programme associé (avec ´sudo´ pour tout voir).

Pour savoir « qui utilise le port 8080 » ou vérifier ce qui est exposé.`,
    'linux:29': R`´curl URL´ envoie une requête GET et affiche la réponse. C'est l'outil de base pour tester une API sans navigateur.

**Options utiles** : ´-i´ (voir les en-têtes de réponse), ´-v´ (tout le détail), ´-s´ (silencieux).`,
    'linux:30': R`- ´-X POST´ : la méthode HTTP ;
- ´-H "Content-Type: application/json"´ : indique au serveur que le corps est du JSON ;
- ´-d '…'´ : le corps de la requête.

Les **apostrophes** autour du JSON empêchent le shell d'interpréter les guillemets qu'il contient.`,
    'linux:31': R`´ssh utilisateur@hôte´ ouvre un terminal sur la machine distante, et ´-i´ indique la **clé privée** à utiliser (fréquent avec les serveurs cloud).

**Bonne pratique** : authentification par clé plutôt que par mot de passe, et connexion directe en ´root´ désactivée.`,
    'linux:32': R`´scp´ copie des fichiers par SSH (mêmes options, comme ´-i´). La destination ´hôte:/chemin´ désigne un dossier **sur le serveur distant**. Pour de gros transferts ou des synchronisations, ´rsync´ est plus efficace.`,
    'linux:33': R`´tar´ regroupe des fichiers en une archive :
- ´-c´ : créer ;
- ´-z´ : compresser avec gzip ;
- ´-f nom´ : nom du fichier d'archive (toujours en dernier dans le groupe d'options).

Pour extraire : ´tar -xzf site.tar.gz´.`,
    'linux:34': R`´ufw´ (*uncomplicated firewall*) simplifie le pare-feu. ´allow 443/tcp´ ouvre le port HTTPS.

**Piège classique** : autoriser SSH (´ufw allow 22/tcp´) **avant** d'activer le pare-feu (´ufw enable´), sinon on se coupe l'accès au serveur.`,
    'linux:35': R`´wc´ (*word count*) compte lignes, mots et octets, et ´-l´ ne garde que les lignes. Souvent en fin de chaîne : ´grep ERROR app.log | wc -l´ compte les lignes d'erreur.`,

    // ---------------- Git ----------------
    'git:1': R`Chaque commit enregistre un **auteur**. ´git config --global´ le définit une fois pour tous vos dépôts (fichier ´~/.gitconfig´). Les guillemets sont nécessaires, car le nom contient une espace.`,
    'git:2': R`L'e-mail identifie aussi l'auteur des commits. Sur GitHub ou GitLab, il relie les commits à votre compte : utilisez la même adresse.`,
    'git:3': R`´git init´ crée le dossier caché ´.git´, qui contiendra tout l'historique. Le dossier devient un dépôt, mais rien n'est encore suivi : il faut ´git add´ puis ´git commit´.`,
    'git:4': R`´git status´ montre trois zones : fichiers **modifiés** non préparés, fichiers **préparés** (qui partiront au prochain commit) et fichiers **non suivis**. À lancer avant chaque ´add´ et chaque ´commit´ pour savoir ce qu'on enregistre.`,
    'git:5': R`´git add´ place le fichier dans la **zone de préparation** (staging) : on choisit précisément ce que contiendra le prochain commit. Cela permet de faire des commits ciblés, même si plusieurs fichiers ont été modifiés.`,
    'git:6': R`´git add .´ prépare **tous** les changements du dossier courant et de ses sous-dossiers.

**Prudence** : vérifiez avec ´git status´ que rien d'indésirable n'est inclus (secrets, fichiers générés). Un bon ´.gitignore´ les exclut.`,
    'git:7': R`´git commit -m´ enregistre un **instantané** des fichiers préparés, avec un message.

**Bon message** : à l'impératif, il dit **ce que fait** le commit (« Ajoute la page de connexion », et non « modifs »). Un commit = un changement cohérent.`,
    'git:8': R`´git log´ affiche l'historique, et ´--oneline´ le condense : identifiant court + message. ´--graph´ ajoute un dessin des branches.`,
    'git:9': R`´git diff´ (sans argument) montre les modifications **pas encore préparées**. ´git diff --staged´ montre ce qui est préparé, c'est-à-dire ce qui partira au commit. Relire son diff avant de committer évite bien des erreurs.`,
    'git:10': R`´git switch -c´ **crée** une branche et bascule dessus (équivalent moderne de ´git checkout -b´). Le nom ´feature/…´ est une convention qui classe les branches par type.

**Pourquoi une branche** : travailler sans toucher à ´main´, puis intégrer quand c'est prêt et relu.`,
    'git:11': R`´git switch main´ change de branche : les fichiers du dossier prennent l'état de ´main´. Les modifications non validées suivent si elles n'entrent pas en conflit ; sinon Git refuse (voir ´git stash´).`,
    'git:12': R`´git branch´ liste les branches locales, et l'astérisque marque la branche courante. ´-a´ affiche aussi les branches distantes.`,
    'git:13': R`´git merge´ intègre les commits de la branche indiquée **dans la branche courante** : il faut donc être sur ´main´. Si les deux branches ont modifié les mêmes lignes, Git signale un **conflit** à résoudre à la main, puis ´git add´ et ´git commit´.`,
    'git:14': R`´git branch -d´ supprime une branche **déjà fusionnée**. Git refuse si ce n'est pas le cas, ce qui protège le travail. ´-D´ force la suppression.`,
    'git:15': R`´git remote add origin URL´ associe un nom court (´origin´, par convention) à l'adresse du dépôt distant. ´git remote -v´ liste les dépôts distants.`,
    'git:16': R`´git push´ envoie les commits locaux vers le dépôt distant. ´-u´ (*upstream*) mémorise le lien entre ´main´ local et ´origin/main´. Ensuite, un simple ´git push´ ou ´git pull´ suffit.`,
    'git:17': R`´git pull´ = ´git fetch´ (télécharger les nouveaux commits) + intégration dans la branche courante (merge, ou rebase selon la configuration).

**Réflexe** : un ´pull´ avant de commencer à travailler, pour partir de la dernière version.`,
    'git:18': R`´git clone´ télécharge **tout le dépôt** (fichiers et historique complet) dans un nouveau dossier, et configure automatiquement le distant ´origin´.`,
    'git:19': R`´git stash´ met de côté les modifications non validées et remet le dossier propre. On peut alors changer de branche (pour corriger une urgence), puis revenir.`,
    'git:20': R`´git stash pop´ réapplique les modifications mises de côté **et** les retire de la réserve. ´git stash apply´ les réapplique en les gardant en réserve. ´git stash list´ affiche la réserve.`,
    'git:21': R`´git restore --staged´ retire le fichier de la zone de préparation, sans toucher à son contenu sur le disque.

**Pour un secret** : ajoutez-le aussi au ´.gitignore´. S'il a déjà été **commité et poussé**, il faut le considérer comme compromis et le **changer** (le retirer de l'historique ne suffit pas).`,
    'git:22': R`´git restore fichier´ remet le fichier dans l'état du dernier commit.

**Attention** : les modifications non validées sont **perdues définitivement**, car Git ne les avait jamais enregistrées.`,
    'git:23': R`´git commit --amend´ remplace le dernier commit (message et contenu préparé).

**Règle** : seulement si le commit n'a **pas encore été poussé**. Réécrire un commit partagé oblige les collègues à réconcilier leur historique.`,
    'git:24': R`´git revert´ crée un **nouveau commit** qui applique l'inverse du commit visé. L'historique reste intact et partageable : c'est la bonne façon d'annuler quelque chose de déjà publié (contrairement à ´reset´, qui réécrit l'historique).`,
    'git:25': R`Une **étiquette annotée** (´-a´) marque une version précise, avec un message, un auteur et une date. Elle sert aux versions publiées (versionnage sémantique MAJEUR.MINEUR.CORRECTIF).

**Attention** : ´git push´ n'envoie pas les tags. Il faut ´git push origin v1.0.0´ ou ´--tags´.`,
    'git:26': R`´git blame´ indique pour chaque ligne le dernier commit qui l'a modifiée (identifiant, auteur, date). Le but n'est pas de blâmer : on retrouve le **contexte** d'un changement en lisant ensuite ce commit (´git show <id>´).`,
    'git:27': R`´git rebase main´ « détache » vos commits, met votre branche au niveau de ´main´, puis **rejoue** vos commits par-dessus. L'historique devient linéaire, sans commit de fusion.

**Règle d'or** : ne rebasez que des commits **non partagés**. Le rebase réécrit leurs identifiants.`,
    'git:28': R`Chaque ligne du ´.gitignore´ est un motif ignoré par Git :
- ´.venv/´ et ´__pycache__/´ : dossiers générés, recréables, inutiles dans le dépôt ;
- ´.env´ : **secrets** (mots de passe, clés d'API), à ne jamais versionner ;
- ´*.log´ : tous les fichiers de journal.

**Piège** : ´.gitignore´ n'affecte pas un fichier **déjà suivi**. Il faut d'abord le retirer avec ´git rm --cached fichier´.`,

    // ---------------- Bash ----------------
    'bash:1': R`´read prenom´ lit une ligne de l'entrée standard dans la variable ´prenom´, et ´$prenom´ en lit la valeur.

**Guillemets doubles** : ´"Bonjour $prenom !"´ remplace la variable **et** garde le texte en un seul morceau, même si le prénom contient une espace. Entre apostrophes simples, ´$prenom´ resterait tel quel.`,
    'bash:2': R`´read a b´ découpe la ligne sur les espaces : le premier mot va dans ´a´, le reste dans ´b´. ´$(( a + b ))´ est l'**expansion arithmétique** : Bash calcule sur des entiers. Sans elle, ´echo $a + $b´ afficherait « 3 + 4 ».`,
    'bash:3': R`´(( … ))´ évalue une condition **arithmétique** (vraie si le résultat est non nul). La structure ´if …; then … else … fi´ : ´fi´ (« if » à l'envers) ferme le bloc.

Les espaces comptent en Bash. Dans ´(( ))´ on peut écrire ´n % 2 == 0´ librement, mais ´[ ]´ exige des espaces autour des crochets.`,
    'bash:4': R`La boucle ´for (( init; condition; incrément ))´ ressemble à celle du C. ´do … done´ délimite le corps.

**Variante** : ´for i in $(seq 1 "$n")´. La syntaxe ´{1..10}´ ne fonctionne pas avec une variable.`,
    'bash:5': R`´while read -r x; do … done´ lit l'entrée **ligne par ligne** jusqu'à la fin. ´-r´ empêche l'interprétation des antislashs. On accumule dans ´total´ avec l'arithmétique, puis on affiche **après** la boucle.

**À retenir** : c'est le modèle de tout script qui traite un fichier ligne par ligne.`,
    'bash:6': R`´grep -c motif´ compte les lignes qui contiennent le motif.

**Pourquoi ´|| true´** : quand il ne trouve rien, ´grep´ affiche 0 **mais renvoie le code de sortie 1**, ce qui ferait échouer un script lancé avec ´set -e´ ou une étape de CI. ´|| true´ neutralise ce code tout en gardant l'affichage.`,
    'bash:7': R`´tr´ (*translate*) remplace des caractères un par un : chaque lettre de l'ensemble ´a-z´ devient la lettre correspondante de ´A-Z´. Il lit l'entrée standard et écrit sur la sortie standard.

**Limite** : les lettres accentuées ne sont pas concernées.`,
    'bash:8': R`´sort -u´ trie **et** supprime les doublons (*unique*), équivalent à ´sort | uniq´.

**Piège** : ´uniq´ seul ne supprime que les doublons **consécutifs**. Il faut toujours trier avant.`,
    'bash:9': R`Le grand classique de l'analyse de journaux, étape par étape :
1. ´cut -d' ' -f1´ : garder le 1er champ (l'IP) ;
2. ´sort´ : regrouper les IP identiques ;
3. ´uniq -c´ : compter chaque groupe (« 42 1.2.3.4 ») ;
4. ´sort -rn´ : trier par nombre décroissant ;
5. ´head -1´ : garder la première ligne ;
6. ´awk '{print $2}'´ : garder seulement l'IP.

**Philosophie Unix** : de petits outils, chacun fait une chose, enchaînés par des tubes ´|´.`,
    'bash:10': R`´awk´ traite un texte ligne par ligne, découpé en champs :
- ´-F,´ : le séparateur de champs est la virgule ;
- ´NR > 1´ : ignorer la ligne 1 (l'en-tête), NR étant le numéro de ligne ;
- ´{ s += $2; n++ }´ : additionner la 2e colonne et compter ;
- ´END { … }´ : après la dernière ligne, afficher la moyenne avec ´printf "%.2f"´.`,
    'bash:11': R`´[ -z "$nom" ]´ est vrai si la chaîne est **vide** (´-n´ pour « non vide »).

**Les guillemets autour de "$nom" sont indispensables** : si la variable est vide ou contient des espaces, ´[ -z $nom ]´ devient ´[ -z ]´ ou une liste de mots, ce qui donne un résultat faux ou une erreur. Réflexe : toujours mettre les variables entre guillemets.`,
    'bash:12': R`Une fonction Bash se déclare avec ´nom() { … }´. Ses arguments ne sont pas nommés : ´$1´, ´$2´… ´$#´ en donne le nombre. Elle « renvoie » une valeur en l'**affichant** (´echo´) ; ´return´ ne sert qu'aux codes de sortie (0 à 255).

La boucle ´while read´ appelle la fonction pour chaque ligne lue.`,

    // ---------------- Docker : la ligne de commande ----------------
    'docker-cli:1': R`´docker --version´ vérifie que le client Docker est installé et indique sa version. ´docker info´ va plus loin : il vérifie que le **démon** (le moteur) tourne.`,
    'docker-cli:2': R`´docker run´ fait tout d'un coup : télécharge l'image si elle est absente, crée un conteneur et le démarre. ´hello-world´ affiche un message puis s'arrête : l'installation fonctionne.`,
    'docker-cli:3': R`´docker pull´ télécharge une image depuis un registre (Docker Hub par défaut) sans lancer de conteneur. Sans étiquette, Docker prend ´:latest´.`,
    'docker-cli:4': R`Le nom ´image:étiquette´ fixe la version. ´latest´ change au gré des publications : une mise à jour imprévue pourrait casser l'application. En production, on **fixe toujours** la version (´postgres:16´), pour que chaque déploiement soit reproductible.`,
    'docker-cli:5': R`´docker images´ (ou ´docker image ls´) liste les images locales avec leur étiquette, leur identifiant et leur taille.`,
    'docker-cli:6': R`- ´-d´ (*detached*) : en arrière-plan, le terminal reste libre ;
- ´-p 8080:80´ : **port de l'hôte : port du conteneur**. On ouvre http://localhost:8080, et le trafic arrive sur le port 80 de nginx ;
- ´--name web´ : un nom lisible pour les commandes suivantes.

**Piège** : inverser l'ordre des ports.`,
    'docker-cli:7': R`´docker ps´ liste les conteneurs **en cours d'exécution** : identifiant, image, ports, état, nom.`,
    'docker-cli:8': R`´-a´ (*all*) ajoute les conteneurs **arrêtés**. Un conteneur arrêté existe toujours (avec ses modifications internes) jusqu'à son ´docker rm´.

Utile pour comprendre pourquoi un conteneur s'est arrêté (colonne STATUS, puis ´docker logs´).`,
    'docker-cli:9': R`´docker logs´ affiche ce que le programme du conteneur a écrit sur sa sortie standard et sa sortie d'erreur. C'est pour cela qu'une application conteneurisée doit **journaliser sur la sortie standard**, pas dans un fichier.`,
    'docker-cli:10': R`´-f´ (*follow*) suit les journaux en continu, comme ´tail -f´. ´Ctrl+C´ arrête l'affichage, pas le conteneur.`,
    'docker-cli:11': R`´--tail 50´ limite aux 50 dernières lignes. On peut combiner : ´docker logs --tail 50 -f web´ (les 50 dernières, puis la suite en direct). ´--since 10m´ filtre par durée.`,
    'docker-cli:12': R`´docker exec´ lance une commande **dans un conteneur qui tourne déjà** :
- ´-i´ : garde l'entrée ouverte (interactif) ;
- ´-t´ : alloue un terminal.

Avec les deux, on obtient un vrai shell. Sur les images ´alpine´, il n'y a pas de ´bash´ : utilisez ´sh´.`,
    'docker-cli:13': R`Sans ´-it´, ´docker exec´ exécute une commande ponctuelle et affiche son résultat. Pratique dans des scripts, ou pour vérifier rapidement un fichier de configuration.`,
    'docker-cli:14': R`´docker stop´ envoie le signal **SIGTERM** : le programme peut terminer proprement (fermer ses connexions, écrire ses données). Après 10 secondes sans réaction, Docker envoie SIGKILL. Le conteneur arrêté n'est pas supprimé.`,
    'docker-cli:15': R`´docker restart´ = ´stop´ puis ´start´. Utile après une modification de configuration montée depuis l'hôte.`,
    'docker-cli:16': R`´docker rm´ supprime un conteneur **arrêté** et ses modifications internes. Les **volumes** nommés, eux, sont conservés. C'est pour cela que les données importantes doivent toujours être dans un volume.`,
    'docker-cli:17': R`´-f´ (*force*) arrête **puis** supprime, même si le conteneur tourne. Pratique en développement, mais l'arrêt est brutal (SIGKILL).`,
    'docker-cli:18': R`´docker rmi´ supprime une image locale. Docker refuse si un conteneur (même arrêté) l'utilise encore : supprimez d'abord le conteneur.`,
    'docker-cli:19': R`- ´--rm´ : le conteneur est **supprimé automatiquement** à sa sortie, ce qui évite d'accumuler des conteneurs arrêtés ;
- ´-it´ : session interactive (ici, la console Python) ;
- la commande après l'image (´python´) remplace la commande par défaut.

Idéal pour tester une version d'un langage **sans l'installer**.`,
    'docker-cli:20': R`´-e NOM=valeur´ définit une **variable d'environnement** dans le conteneur. C'est ainsi qu'on configure les images officielles : l'image ´postgres´ refuse de démarrer sans ´POSTGRES_PASSWORD´.

**En production** : les secrets viennent d'un fichier ´.env´ non versionné ou d'un gestionnaire de secrets, pas de la ligne de commande (qui reste dans l'historique du shell).`,
    'docker-cli:21': R`´-v pgdata:/var/lib/postgresql/data´ : un **volume nommé** ´pgdata´ (géré par Docker) monté là où PostgreSQL écrit ses fichiers.

**Sans volume**, supprimer le conteneur supprime la base. Avec, on peut supprimer, mettre à jour puis recréer le conteneur, et les données sont toujours là.`,
    'docker-cli:22': R`Un **montage de dossier** (*bind mount*) ´chemin_hôte:chemin_conteneur´ rend un dossier local visible dans le conteneur. Une modification d'un fichier HTML est visible immédiatement, sans reconstruire.

´:ro´ (*read-only*) : le conteneur ne peut pas modifier vos fichiers, ce qui est plus sûr.`,
    'docker-cli:23': R`´docker volume ls´ liste les volumes. ´docker volume inspect´ montre où ils sont stockés sur l'hôte. ´docker volume rm´ les supprime, et avec eux les données.`,
    'docker-cli:24': R`Sur un **réseau créé par l'utilisateur**, Docker fournit un DNS interne : un conteneur joint l'autre **par son nom** (´http://api:8000´, ´postgres://db:5432´). Les adresses IP internes changent à chaque redémarrage, les noms non.`,
    'docker-cli:25': R`´--network reseau-app´ branche le conteneur sur ce réseau. Les autres conteneurs du réseau joignent Redis à l'adresse ´cache:6379´.

Aucun ´-p´ n'est nécessaire si seuls les autres conteneurs doivent l'atteindre : c'est plus sûr, car le service n'est pas exposé à l'extérieur.`,
    'docker-cli:26': R`´docker inspect´ renvoie toute la configuration en JSON : réseau, IP, volumes, variables, état. Pour extraire un champ : ´docker inspect -f '{{.State.Status}}' db´.`,
    'docker-cli:27': R`´docker stats´ affiche en direct le CPU, la mémoire, le réseau et les disques de chaque conteneur, comme un ´top´ pour conteneurs. Utile pour repérer un conteneur qui consomme trop.`,
    'docker-cli:28': R`´docker system prune´ libère de la place : conteneurs arrêtés, réseaux inutilisés, images sans étiquette, cache de construction. Docker demande une confirmation.

**Attention** : ´-a´ supprime aussi toutes les images non utilisées, et ´--volumes´ les volumes, c'est-à-dire des **données**.`,
    'docker-cli:29': R`Sans limite, un conteneur peut consommer toute la mémoire de la machine. ´--memory 512m´ fixe un plafond : au-delà, le processus est arrêté par le noyau (*OOM kill*) au lieu de faire tomber le serveur. ´--cpus 1´ limite à l'équivalent d'un cœur.`,
    'docker-cli:30': R`Les **politiques de redémarrage** :
- ´no´ (défaut) ;
- ´on-failure´ : seulement en cas de plantage ;
- ´always´ ;
- ´unless-stopped´ : toujours, **sauf** si on l'a arrêté volontairement, y compris après un redémarrage du serveur.

C'est le choix habituel pour un service sur un serveur unique.`,
    'docker-cli:31': R`´docker cp conteneur:chemin destination´ copie un fichier du conteneur vers l'hôte (et inversement en échangeant les deux arguments). Le ´.´ désigne le dossier courant.`,

    // ---------------- Dockerfile ----------------
    'dockerfile:2': R`L'**ordre des instructions optimise le cache** :
1. ´COPY package*.json ./´ puis ´RUN npm ci´ : cette couche n'est reconstruite que si les **dépendances** changent ;
2. ´COPY . .´ ensuite : modifier le code ne relance pas l'installation.

´npm ci´ installe exactement les versions du ´package-lock.json´ (reproductible), et ´--omit=dev´ exclut les outils de développement. ´node:20-alpine´ donne une image légère. Le format JSON de ´CMD´ (forme *exec*) transmet correctement les signaux d'arrêt.`,
    'dockerfile:5': R`Un **build multi-étapes** :
1. l'étape ´build´ (Node) installe les dépendances et compile l'application en fichiers statiques ;
2. l'image finale part de ´nginx:alpine´ et ne récupère **que** le dossier compilé (´COPY --from=build´).

**Résultat** : quelques dizaines de Mo au lieu de plusieurs centaines. Ni Node ni ´node_modules´ en production : moins de poids, moins de failles possibles.`,
    'dockerfile:8': R`´HEALTHCHECK´ fait vérifier par Docker que l'application **répond vraiment**, et pas seulement que le processus existe. Toutes les 30 s, ´curl -f´ appelle ´/health´ : ´-f´ fait échouer curl sur une erreur HTTP, et ´|| exit 1´ signale l'échec.

L'état ´healthy´ / ´unhealthy´ est visible dans ´docker ps´ et utilisé par Compose (´condition: service_healthy´) et les orchestrateurs.

**Piège** : l'image doit contenir ´curl´.`,
    'dockerfile:9': R`´docker build´ construit l'image à partir du Dockerfile :
- ´-t monapp:1.0´ : nom et étiquette ;
- ´.´ : le **contexte**, c'est-à-dire le dossier envoyé à Docker (accessible aux ´COPY´).

Un fichier ´.dockerignore´ exclut ´node_modules´, ´.git´ et ´.env´ du contexte : construction plus rapide, et pas de secrets dans l'image.`,
    'dockerfile:10': R`´-f´ choisit un autre fichier que ´Dockerfile´ (par exemple une version de développement avec rechargement automatique). Le contexte reste le dernier argument (´.´).`,
    'dockerfile:11': R`´docker tag´ ajoute un **second nom** à la même image, sans la copier. Pour publier sur un registre, le nom doit commencer par l'adresse du registre et le compte : ´ghcr.io/compte/image:version´.`,
    'dockerfile:12': R`´docker push´ envoie l'image au registre (après ´docker login ghcr.io´). Seules les couches absentes du registre sont transférées. Le serveur de production fera ensuite un ´docker pull´ de cette version précise.`,
    'dockerfile:13': R`´docker history´ liste les couches de l'image, avec l'instruction qui a créé chacune et sa taille. C'est l'outil pour trouver ce qui alourdit une image (un cache de paquets oublié, un fichier copié par erreur).`,

    // ---------------- Docker Compose ----------------
    'compose:1': R`Un fichier ´compose.yaml´ décrit **toute l'application** :
- ´db´ : l'image officielle de PostgreSQL configurée par variables d'environnement, avec un **volume nommé** ´pgdata´ pour que les données survivent ;
- ´api´ : construite depuis le Dockerfile du dossier (´build: .´), avec le port publié. Elle joint la base à l'adresse ´db:5432´ : **le nom du service sert de nom d'hôte** ;
- ´depends_on´ : ´db´ démarre avant ´api´.

**Piège** : ´depends_on´ n'attend pas que la base soit **prête**. Il faut un ´healthcheck´ et ´condition: service_healthy´.`,
    'compose:4': R`Une architecture complète en un fichier :
- ´web´ (nginx) est le **seul** service exposé (port 80), et relaie vers l'API ;
- ´api´ joint ´db´ et ´cache´ par leur nom de service ;
- ´db´ et ´cache´ n'ont **pas** de ´ports´ : invisibles depuis l'extérieur, joignables seulement par le réseau interne de Compose ;
- les volumes gardent les données.

C'est le principe du moindre privilège appliqué au réseau.`,
    'compose:6': R`´docker compose up´ crée le réseau, les volumes et les conteneurs, puis démarre tout dans l'ordre des dépendances. ´-d´ libère le terminal.`,
    'compose:7': R`Sans ´--build´, Compose réutilise l'image déjà construite : une modification du code ne serait pas prise en compte. ´--build´ reconstruit (en profitant du cache) puis recrée les conteneurs concernés.`,
    'compose:8': R`´docker compose ps´ liste les conteneurs **du projet** (et non de toute la machine), avec leur état et leur état de santé.`,
    'compose:9': R`´docker compose logs -f api´ suit les journaux d'un seul service. Sans nom de service, les journaux de tous les services sont mélangés, chacun préfixé par son nom.`,
    'compose:10': R`´docker compose exec service commande´ exécute une commande dans le conteneur d'un service **en cours d'exécution** : migrations, création d'un administrateur, shell de débogage. On désigne le **service**, pas le nom du conteneur.`,
    'compose:11': R`´docker compose down´ arrête et supprime conteneurs et réseau. Les **volumes nommés sont conservés** : au prochain ´up´, la base retrouve ses données.`,
    'compose:12': R`´-v´ supprime **aussi les volumes** : la base repart vide. Pratique pour réinitialiser un environnement de développement, **dangereux** en production.`,
    'compose:13': R`´--scale worker=3´ lance trois conteneurs du même service, par exemple pour traiter une file de tâches en parallèle.

**Contrainte** : le service ne doit pas publier un port fixe (trois conteneurs ne peuvent pas tous occuper le port 8000 de l'hôte).`,

    // ---------------- Docker et bases de données ----------------
    'docker-sql:1': R`La commande type pour une base de développement :
- ´-e POSTGRES_PASSWORD´ : obligatoire pour cette image ;
- ´-p 5432:5432´ : accessible depuis vos outils locaux (DBeaver, votre application) ;
- ´-v pgdata:…´ : les données survivent au conteneur.

Une base PostgreSQL complète en quelques secondes, sans rien installer d'autre.`,
    'docker-sql:2': R`´psql´ est le client en ligne de commande de PostgreSQL, et il est déjà présent dans l'image. ´-it´ pour une session interactive, ´-U postgres´ pour l'utilisateur administrateur créé par défaut. ´\q´ pour quitter.`,
    'docker-sql:3': R`´psql -c "requête"´ exécute une seule requête et rend la main : idéal dans un script. Sans ´-it´, car aucune interaction n'est nécessaire.`,
    'docker-sql:4': R`´-d boutique´ choisit la base de connexion (par défaut, celle qui porte le nom de l'utilisateur). Dans ´psql´, ´\c boutique´ change de base en cours de session.`,
    'docker-sql:5': R`Les commandes commençant par ´\´ sont des **méta-commandes** de ´psql´ (pas du SQL). ´\dt´ (*describe tables*) liste les tables. ´\?´ affiche toutes les méta-commandes.`,
    'docker-sql:6': R`´\d nom_table´ décrit une table : colonnes, types, contraintes, index, clés étrangères. C'est l'équivalent de ´DESCRIBE´ en MySQL.`,
    'docker-sql:7': R`´\l´ (*list*) liste toutes les bases du serveur, avec leur propriétaire et leur encodage.`,
    'docker-sql:8': R`´pg_dump´ exporte une base sous forme de **script SQL** (CREATE TABLE + INSERT) qui permet de la recréer à l'identique. ´-f´ indique le fichier de sortie, ici **dans le conteneur**.

**Bonne pratique** : des sauvegardes **automatiques** et régulières, stockées **ailleurs** que sur le serveur, et testées par une vraie restauration.`,
    'docker-sql:9': R`Le fichier créé par ´pg_dump´ est dans le conteneur. ´docker cp´ le rapatrie sur l'hôte.

**Alternative** en une commande : ´docker exec pg pg_dump -U postgres boutique > boutique.sql´, où la redirection est faite par le shell de l'hôte.`,
    'docker-sql:10': R`´psql -f fichier.sql´ exécute toutes les requêtes du fichier. On l'utilise pour créer un schéma, charger des données de test ou restaurer une sauvegarde.

L'image officielle exécute aussi automatiquement les scripts placés dans ´/docker-entrypoint-initdb.d/´ à la **première** initialisation.`,
    'docker-sql:11': R`Même principe avec MySQL : ´MYSQL_ROOT_PASSWORD´ (obligatoire) et ´MYSQL_DATABASE´ (base créée au démarrage), port 3306. Ajoutez un volume sur ´/var/lib/mysql´ pour garder les données.`,
    'docker-sql:12': R`Le client ´mysql´ : ´-u´ (utilisateur), ´-D´ (base), ´-e´ (exécuter une requête puis quitter). L'équivalent de ´psql -c´.

**Sécurité** : passer le mot de passe avec ´-p´ en ligne de commande le laisse dans l'historique ; préférez un fichier de configuration.`,
    'docker-sql:13': R`Adminer est une interface web d'administration de bases (PostgreSQL, MySQL, SQLite…). Placé sur le **même réseau** que la base, il la joint par son nom de conteneur. On l'ouvre ensuite sur http://localhost:8081.

**Sécurité** : à réserver au développement, ou derrière une authentification en production.`,
  });
})();
