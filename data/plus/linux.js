/* Linux et Bash : dépannage, texte, réseau, utilisateurs, scripts exécutés pour de vrai. */
(function () {
  const R = String.raw;
  const { q, t, cmd, file } = RD.dsl;
  RD.extend('linux', [
    cmd('man', 1, 'L\'aide intégrée', 'Ouvrez le manuel de la commande `tar`.', 'man tar', '`/mot` cherche, `n` passe au suivant, `q` quitte. `commande --help` donne un résumé.'),
    cmd('ls-taille', 1, 'Trier par taille', 'Listez les fichiers en détail, tailles **lisibles**, les plus gros en premier.', ['ls -lhS', 'ls -l -h -S', 'ls -lSh'], '`-S` trie par taille, `-t` par date, `-r` inverse l\'ordre.'),
    cmd('less', 1, 'Lire un gros fichier', 'Ouvrez `/var/log/syslog` page par page sans le charger dans un éditeur.', 'less /var/log/syslog', '`G` va à la fin, `/erreur` cherche, `F` suit le fichier en direct. `cat` sur un fichier de 2 Go saturerait le terminal.'),
    cmd('head', 1, 'Les premières lignes', 'Affichez les **20** premières lignes de `clients.csv`.', ['head -n 20 clients.csv', 'head -20 clients.csv'], 'Pratique pour voir les colonnes d\'un fichier CSV.'),
    cmd('lien', 2, 'Un raccourci vers un dossier', 'Créez un lien symbolique `actuel` qui pointe vers `/srv/app/v12`.', ['ln -s /srv/app/v12 actuel'], 'Ordre : la **cible** d\'abord, le nom du lien ensuite. C\'est ainsi que beaucoup de déploiements basculent d\'une version à l\'autre.'),
    cmd('which', 1, 'Quel programme est lancé ?', 'Affichez le chemin du programme `python3` qui sera exécuté.', ['which python3', 'command -v python3'], 'Le shell parcourt les dossiers de `$PATH` dans l\'ordre et prend le premier trouvé.', { out: '/usr/bin/python3' }),
    cmd('find-vieux', 2, 'Les journaux de plus de 30 jours', 'Trouvez dans `/var/log/app` les **fichiers** `*.log` modifiés il y a **plus de 30 jours**.', ['find /var/log/app -type f -name "*.log" -mtime +30'], '`-mtime +30` = plus de 30 jours, `-mtime -1` = moins d\'un jour. Vérifiez la liste, puis ajoutez `-delete` à la fin.'),
    cmd('find-gros', 2, 'Qu\'est-ce qui remplit le disque ?', 'Trouvez dans `/var` les **fichiers** de plus de **500 Mo**.', ['find /var -type f -size +500M'], '`k`, `M`, `G` précisent l\'unité. Les coupables habituels : journaux, sauvegardes, images Docker.'),
    cmd('grep-contexte', 2, 'L\'erreur et ce qui l\'entoure', 'Affichez les lignes contenant `ERROR` dans `app.log`, avec **3 lignes de contexte** avant et après.', ['grep -C 3 ERROR app.log'], '`-A` après, `-B` avant, `-C` les deux. La cause est souvent juste au-dessus du message.'),
    cmd('grep-inverse', 2, 'Tout sauf le bruit', 'Affichez les lignes de `acces.log` qui ne contiennent **pas** `healthcheck`.', ['grep -v healthcheck acces.log'], '`-v` inverse la sélection.'),
    cmd('grep-r-n', 1, 'Dans quel fichier est-ce écrit ?', 'Cherchez `API_KEY` dans tout le dossier courant, récursivement, avec les numéros de ligne.', ['grep -rn API_KEY .', 'grep -r -n API_KEY .', 'grep -rn "API_KEY" .'], '`-l` n\'affiche que les noms de fichiers. `--exclude-dir=node_modules` évite le bruit.'),
    cmd('sed-remplace', 2, 'Remplacer dans un fichier', 'Remplacez **toutes** les occurrences de `localhost` par `db` dans `config.ini`, directement dans le fichier.', ['sed -i "s/localhost/db/g" config.ini', "sed -i 's/localhost/db/g' config.ini"], '`s/ancien/nouveau/g` : sans `g`, seule la première occurrence de chaque ligne change. `-i.bak` garde une copie.'),
    cmd('sort-uniq', 2, 'Compter les répétitions', 'Triez `ips.txt`, comptez les lignes identiques, puis affichez les plus fréquentes en premier (deux tubes).', ['sort ips.txt | uniq -c | sort -rn', 'sort ips.txt | uniq -c | sort -nr'], '`uniq` ne regroupe que les lignes **voisines** : le premier `sort` est indispensable. Ce trio sert à presque toutes les analyses de journaux.'),
    cmd('cut', 2, 'Une colonne d\'un CSV', 'Affichez la **2e** colonne de `clients.csv` (séparateur `;`).', ['cut -d ";" -f 2 clients.csv', "cut -d ';' -f 2 clients.csv"], '`-d` = séparateur, `-f` = numéro de colonne. Si les champs peuvent contenir le séparateur entre guillemets, utilisez un vrai lecteur CSV.'),
    cmd('awk', 3, 'La 1re et la 9e colonne', 'Avec `awk`, affichez les colonnes 1 et 9 de `acces.log` (IP et code HTTP).', ["awk '{print $1, $9}' acces.log", "awk '{print $1,$9}' acces.log"], 'awk découpe chaque ligne sur les espaces : `$1` est le premier champ, `$NF` le dernier. Entre apostrophes, sinon le shell remplace `$1`.'),
    cmd('redirige', 2, 'Tout garder dans un fichier', 'Lancez `./import.sh` en envoyant la sortie **et les erreurs** dans `import.log`.', ['./import.sh > import.log 2>&1', './import.sh &> import.log'], '`1` est la sortie normale, `2` les erreurs. L\'ordre compte : `2>&1` signifie « envoie 2 au même endroit que 1 **maintenant** ».'),
    cmd('tee', 2, 'Voir et enregistrer', 'Affichez la sortie de `./build.sh` à l\'écran **tout en** l\'enregistrant dans `build.log`.', ['./build.sh | tee build.log'], '`tee -a` ajoute à la fin au lieu d\'écraser.'),
    cmd('nohup', 2, 'Survivre à la déconnexion', 'Lancez `./calcul.sh` en arrière-plan pour qu\'il continue après la fermeture de la session SSH.', ['nohup ./calcul.sh &'], 'La sortie va dans `nohup.out`. Pour garder un terminal complet, `tmux` est plus confortable ; pour un service permanent, écrivez une unité systemd.'),
    cmd('kill-9', 2, 'En dernier recours', 'Le processus `4321` ignore l\'arrêt normal. Forcez-le.', ['kill -9 4321', 'kill -KILL 4321', 'kill -s KILL 4321'], '`kill` seul envoie TERM : le programme peut fermer ses fichiers. KILL l\'interrompt net, au risque de données incomplètes.'),
    cmd('port-qui', 2, 'Qui occupe le port 8080 ?', 'Affichez le processus qui utilise le port TCP 8080, avec `lsof` et les droits administrateur.', ['sudo lsof -i :8080', 'sudo lsof -i:8080'], 'Réponse directe au message « address already in use ». `ss -ltnp` donne la même information pour tous les ports.'),
    cmd('useradd', 2, 'Créer un compte', 'Créez l\'utilisateur `deploy` avec un **dossier personnel** et le shell `/bin/bash`.', ['sudo useradd -m -s /bin/bash deploy', 'useradd -m -s /bin/bash deploy'], 'Sous Debian et Ubuntu, `adduser deploy` pose les questions et fait tout. Ensuite : `passwd deploy` ou, mieux, une clé SSH.'),
    cmd('usermod', 2, 'Ajouter à un groupe sans tout casser', 'Ajoutez `deploy` au groupe `docker` **en gardant** ses autres groupes.', ['sudo usermod -aG docker deploy', 'sudo usermod -a -G docker deploy'], 'Oublier `-a` **remplace** tous les groupes secondaires : perte de `sudo` garantie. L\'effet n\'est visible qu\'à la prochaine connexion.'),
    cmd('chown-r', 2, 'Donner un dossier à un service', 'Donnez `/srv/app` et tout son contenu à l\'utilisateur `www-data` et au groupe `www-data`.', ['sudo chown -R www-data:www-data /srv/app', 'chown -R www-data:www-data /srv/app'], 'Première piste devant un « permission denied » écrit par un serveur web.'),
    cmd('crontab', 1, 'Mes tâches planifiées', 'Ouvrez votre table de tâches planifiées pour la modifier.', 'crontab -e', '`crontab -l` l\'affiche. `crontab -r` la **supprime** : la touche est juste à côté de `-e`.'),
    cmd('dns', 2, 'Le nom pointe-t-il au bon endroit ?', 'Affichez uniquement l\'adresse IP de `exemple.com`.', ['dig +short exemple.com', 'dig exemple.com +short'], 'Sans `+short`, dig détaille la question, la réponse, sa durée de vie et le serveur interrogé.', { out: '93.184.215.14' }),
    file('systemd', 3, 'Transformer une application en service', 'Écrivez l\'unité systemd d\'une API : description, démarrage **après le réseau**, exécutée par `deploy` dans `/srv/api` avec `/srv/api/venv/bin/gunicorn app:app`, **relancée** si elle plante, activée au démarrage normal du système.', 'api.service', 'ini', '[Unit]\nDescription=API boutique\nAfter=network.target\n\n[Service]\nUser=deploy\nWorkingDirectory=/srv/api\nExecStart=/srv/api/venv/bin/gunicorn app:app\nRestart=on-failure\n\n[Install]\nWantedBy=multi-user.target\n',
      [['^\\[Unit\\][\\s\\S]*Description=', 'section `[Unit]` avec une description'], ['^After=.*network', 'après le réseau'], ['^User=deploy', 'utilisateur `deploy`, pas root'], ['^WorkingDirectory=/srv/api', 'dossier de travail'], ['^ExecStart=/srv/api/venv/bin/gunicorn app:app', 'commande avec un chemin **absolu**'], ['^Restart=(on-failure|always)', 'relance automatique'], ['^WantedBy=multi-user\\.target', 'activation au démarrage']], 'Après création dans `/etc/systemd/system/` : `systemctl daemon-reload`, puis `systemctl enable --now api`. Les journaux se lisent avec `journalctl -u api -f`.'),
    file('cron', 2, 'Une sauvegarde chaque nuit', 'Écrivez la ligne cron qui lance `/opt/sauvegarde.sh` **tous les jours à 2 h 30**, et ajoute sortie et erreurs à `/var/log/sauvegarde.log`.', 'crontab', 'text', '30 2 * * * /opt/sauvegarde.sh >> /var/log/sauvegarde.log 2>&1\n',
      [['^30\\s+2\\s+\\*\\s+\\*\\s+\\*\\s', 'tous les jours à 2 h 30 : minute, puis heure'], ['/opt/sauvegarde\\.sh', 'le script, avec son chemin absolu'], ['>>\\s*/var/log/sauvegarde\\.log', '**ajout** au journal (`>>`)'], ['2>&1', 'erreurs incluses']], 'Les cinq champs : minute, heure, jour du mois, mois, jour de la semaine. Cron a un `PATH` minimal : d\'où les chemins absolus.'),
    q('disque-plein', 2, 'Disque plein, mais où ?', '`df -h` indique 100 %, alors que `du` ne trouve que la moitié. Quelle est l\'explication la plus probable ?', ['Un gros fichier supprimé est encore ouvert par un processus', 'Le système a réservé la moitié du disque pour la mémoire virtuelle', '`du` compte en bits et `df` en octets, d\'où un écart apparent', 'Les liens symboliques sont comptés deux fois par la commande `df`'], 'L\'espace n\'est rendu qu\'à la fermeture du fichier. `lsof +L1` montre ces fichiers fantômes ; relancer le service concerné libère la place.'),
    q('load', 2, 'Charge moyenne', '`uptime` affiche `load average: 8.05, 4.10, 2.02` sur une machine à **4 cœurs**. Que se passe-t-il ?', ['La machine est surchargée et la situation empire', 'La machine est surchargée mais la situation s\'améliore', 'La machine utilise 8 % de son processeur', 'La machine a redémarré il y a 8 minutes'], 'Les trois valeurs sont les moyennes sur 1, 5 et 15 minutes. Au-delà du nombre de cœurs, des tâches attendent ; ici la charge monte.'),
    q('oom', 3, 'Processus tué sans raison', 'Un service s\'arrête seul et `dmesg` indique « Out of memory: Killed process ». Qui l\'a tué ?', ['Le noyau, faute de mémoire disponible', 'Un administrateur, avec `kill -9`', 'Le pare-feu, après trop de connexions', 'Le programme lui-même, sur une exception'], 'L\'OOM killer sacrifie un processus gourmand pour sauver le système. Cherchez une fuite de mémoire, ou limitez le service.'),
    q('chmod-777', 1, 'chmod 777', 'Pourquoi `chmod -R 777` n\'est-il pas une bonne réponse à « permission denied » ?', ['Tout compte de la machine peut alors modifier ces fichiers', 'La commande est refusée par les noyaux Linux récents', 'Les fichiers deviennent invisibles pour leur propriétaire', 'Les droits sont remis à zéro à chaque redémarrage'], 'Le bon réflexe : `ls -l` pour voir le propriétaire, puis `chown` ou un droit précis (`g+w`).'),
    t('octal', 2, 'Traduire des droits', 'Quelle valeur octale correspond à `rw-r-----` ?', ['640', '0640'], 'r = 4, w = 2, x = 1. Propriétaire 4+2 = 6, groupe 4, autres 0.'),
    t('code-retour', 1, 'Tout s\'est bien passé ?', 'Quelle est la valeur de `$?` après une commande **réussie** ?', '0', 'Zéro = succès, tout autre nombre = une erreur. C\'est ce que testent `if`, `&&` et `||`.'),
  ]);

  const io = (id, lvl, title, desc, tests, sol, explain) => ({ id, kind: 'io', lang: 'bash', lvl, title, desc, t: tests, sol: '#!/bin/bash\n' + sol, explain });
  RD.extend('bash', [
    io('max', 1, 'Le plus grand', 'Lisez deux entiers sur une ligne et affichez le plus grand.', [['3 7\n', '7'], ['12 5\n', '12'], ['-4 -9\n', '-4'], ['6 6\n', '6']], R`read -r a b
if (( a > b )); then
  echo "$a"
else
  echo "$b"
fi`, '`(( … ))` compare des nombres avec les symboles habituels ; entre `[ … ]`, il faudrait `-gt`.'),
    io('factorielle', 2, 'Factorielle', 'Lisez un entier n (0 à 20) et affichez n!.', [['5\n', '120'], ['0\n', '1'], ['10\n', '3628800'], ['20\n', '2432902008176640000']], R`read -r n
r=1
for (( i = 2; i <= n; i++ )); do
  r=$(( r * i ))
done
echo "$r"`, 'Bash calcule sur 64 bits signés : 21! dépasserait la capacité et donnerait un résultat faux, sans erreur.'),
    io('case', 1, 'Selon l\'extension', 'Lisez un nom de fichier. Affichez `image` pour .png ou .jpg, `texte` pour .txt ou .md, sinon `inconnu`.', [['photo.png\n', 'image'], ['notes.md\n', 'texte'], ['a.jpg\n', 'image'], ['archive.zip\n', 'inconnu']], R`read -r f
case "$f" in
  *.png|*.jpg) echo image ;;
  *.txt|*.md) echo texte ;;
  *) echo inconnu ;;
esac`, '`case` compare à des **motifs**, pas à des expressions régulières. `*)` attrape le reste.'),
    io('tableau', 2, 'Inverser des mots', 'Lisez une ligne de mots et affichez-les dans l\'ordre inverse, séparés par une espace.', [['un deux trois\n', 'trois deux un'], ['seul\n', 'seul'], ['a b c d\n', 'd c b a']], R`read -r -a mots
sortie=()
for (( i = ${'$'}{#mots[@]} - 1; i >= 0; i-- )); do
  sortie+=("${'$'}{mots[i]}")
done
echo "${'$'}{sortie[*]}"`, '`read -a` découpe la ligne dans un tableau, `${#t[@]}` donne sa taille, `t+=(x)` ajoute un élément.'),
    io('assoc', 3, 'Compter avec un tableau associatif', 'Lisez un mot par ligne. Affichez chaque mot distinct suivi de `=` et de son nombre d\'apparitions, trié par ordre alphabétique.', [['chat\nchien\nchat\n', 'chat=2\nchien=1'], ['b\na\nb\nb\n', 'a=1\nb=3']], R`declare -A n
while read -r m; do
  [ -n "$m" ] && n["$m"]=$(( ${'$'}{n["$m"]:-0} + 1 ))
done
for m in "${'$'}{!n[@]}"; do
  echo "$m=${'$'}{n[$m]}"
done | sort`, '`declare -A` crée un dictionnaire ; `${!n[@]}` donne ses clés, dans un ordre quelconque, d\'où le `sort`.'),
    io('defaut', 2, 'Une valeur par défaut', 'Lisez un port. S\'il est vide, utilisez `8080`. Affichez `Port : <valeur>`.', [['3000\n', 'Port : 3000'], ['\n', 'Port : 8080']], R`read -r port
port=${'$'}{port:-8080}
echo "Port : $port"`, '`${var:-defaut}` ne modifie pas la variable, `${var:=defaut}` l\'affecte, `${var:?message}` arrête le script si elle est vide.'),
    io('extension', 2, 'Découper un chemin', 'Lisez un chemin comme `/srv/data/rapport.pdf`. Affichez le nom **sans** dossier ni extension, puis l\'extension, sur deux lignes, sans appeler de programme externe.', [['/srv/data/rapport.pdf\n', 'rapport\npdf'], ['/a/b.txt\n', 'b\ntxt'], ['/x/y/archive.tar.gz\n', 'archive.tar\ngz']], R`read -r chemin
nom=${'$'}{chemin##*/}
echo "${'$'}{nom%.*}"
echo "${'$'}{nom##*.}"`, '`##motif` retire le plus long début qui correspond, `%motif` la plus courte fin. Bien plus rapide que `basename` dans une boucle.'),
    io('majuscule', 1, 'Première lettre en majuscule', 'Lisez un prénom et affichez-le avec une majuscule initiale et le reste en minuscules.', [['awa\n', 'Awa'], ['CHEN\n', 'Chen'], ['bILAL\n', 'Bilal']], R`read -r p
p=${'$'}{p,,}
echo "${'$'}{p^}"`, '`${p,,}` met tout en minuscules, `${p^^}` tout en majuscules, `${p^}` seulement la première lettre (Bash 4 et plus).'),
    io('remplacer', 1, 'Remplacer dans une variable', 'Lisez une phrase et remplacez **toutes** les espaces par des tirets bas.', [['mon fichier final\n', 'mon_fichier_final'], ['abc\n', 'abc']], R`IFS= read -r s
echo "${'$'}{s// /_}"`, '`${s/a/b}` remplace la première occurrence, `${s//a/b}` toutes.'),
    io('codes-http', 2, 'Répartition des codes HTTP', 'Chaque ligne d\'un journal est `IP CHEMIN CODE`. Affichez le nombre de lignes par code, format `CODE NOMBRE`, trié par code.', [['1.1.1.1 / 200\n1.1.1.2 /a 404\n1.1.1.1 /b 200\n', '200 2\n404 1'], ['9.9.9.9 / 500\n', '500 1']], R`awk '{ n[$3]++ } END { for (c in n) print c, n[c] }' | sort`, 'Un tableau awk indexé par le code fait le comptage en une passe ; `END` s\'exécute après la dernière ligne.'),
    io('somme-condition', 2, 'Le chiffre d\'affaires d\'un pays', 'Entrée : un pays sur la première ligne, puis des lignes `client;pays;montant`. Affichez la somme des montants (entiers) de ce pays.', [['FR\nAwa;FR;100\nBob;BE;50\nChen;FR;25\n', '125'], ['CM\nAwa;FR;100\n', '0']], R`read -r pays
awk -F ';' -v p="$pays" '$2 == p { s += $3 } END { print s + 0 }'`, '`-v` transmet une variable du shell à awk ; `s + 0` affiche 0 plutôt qu\'une ligne vide quand rien ne correspond.'),
    io('entete', 1, 'Sauter l\'en-tête', 'Un CSV `nom,age` arrive avec une ligne d\'en-tête. Affichez les noms seulement, sans l\'en-tête.', [['nom,age\nAwa,30\nBob,25\n', 'Awa\nBob']], R`tail -n +2 | cut -d ',' -f 1`, '`tail -n +2` commence à la **deuxième** ligne.'),
    io('plus-longue', 2, 'La ligne la plus longue', 'Affichez la longueur de la ligne la plus longue de l\'entrée.', [['abc\nabcdef\nab\n', '6'], ['x\n', '1']], R`max=0
while IFS= read -r ligne; do
  (( ${'$'}{#ligne} > max )) && max=${'$'}{#ligne}
done
echo "$max"`, '`IFS=` empêche `read` de retirer les espaces du début et de la fin, `-r` empêche l\'interprétation des antislashs.'),
    io('valider-ip', 3, 'Une adresse IPv4 valide ?', 'Lisez une adresse et affichez `valide` ou `invalide` : quatre nombres de 0 à 255 séparés par des points.', [['192.168.1.10\n', 'valide'], ['256.1.1.1\n', 'invalide'], ['1.2.3\n', 'invalide'], ['a.b.c.d\n', 'invalide'], ['10.0.0.255\n', 'valide']], R`read -r ip
if [[ $ip =~ ^([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})\.([0-9]{1,3})$ ]]; then
  for i in 1 2 3 4; do
    if (( 10#${'$'}{BASH_REMATCH[i]} > 255 )); then
      echo invalide
      exit 0
    fi
  done
  echo valide
else
  echo invalide
fi`, '`=~` remplit `BASH_REMATCH`. `10#` force la base 10 : sinon `08` serait lu comme de l\'octal et provoquerait une erreur.'),
    io('mot-de-passe', 2, 'Contrôler un mot de passe', 'Affichez `ok` si le mot lu contient au moins 8 caractères, une majuscule et un chiffre ; sinon `faible`.', [['Azerty12\n', 'ok'], ['azerty12\n', 'faible'], ['Aa1\n', 'faible'], ['MOTDEPASSE\n', 'faible']], R`read -r p
if [[ ${'$'}{#p} -ge 8 && $p == *[A-Z]* && $p == *[0-9]* ]]; then
  echo ok
else
  echo faible
fi`, 'Entre `[[ ]]`, la partie droite de `==` est un motif si elle n\'est pas entre guillemets.'),
    io('pgcd', 2, 'PGCD', 'Lisez deux entiers positifs et affichez leur plus grand diviseur commun.', [['12 18\n', '6'], ['7 13\n', '1'], ['100 75\n', '25']], R`read -r a b
while (( b != 0 )); do
  r=$(( a % b ))
  a=$b
  b=$r
done
echo "$a"`, 'L\'algorithme d\'Euclide : remplacer (a, b) par (b, a mod b) jusqu\'à ce que b vaille 0.'),
    io('fibonacci', 1, 'Suite de Fibonacci', 'Lisez n (au moins 1) et affichez les n premiers termes sur une ligne : `0 1 1 2 3…`.', [['5\n', '0 1 1 2 3'], ['1\n', '0'], ['8\n', '0 1 1 2 3 5 8 13']], R`read -r n
a=0
b=1
s=()
for (( i = 0; i < n; i++ )); do
  s+=("$a")
  c=$(( a + b ))
  a=$b
  b=$c
done
echo "${'$'}{s[*]}"`, 'On ne garde que deux valeurs : inutile de stocker toute la suite pour la calculer.'),
    io('taille-humaine', 3, 'Taille lisible', 'Lisez un nombre d\'octets. Affichez `N o` sous 1024, sinon `N Ko`, `N Mo` ou `N Go` (division entière par 1024).', [['500\n', '500 o'], ['2048\n', '2 Ko'], ['5242880\n', '5 Mo'], ['3221225472\n', '3 Go']], R`read -r n
unites=(o Ko Mo Go)
i=0
while (( n >= 1024 && i < 3 )); do
  n=$(( n / 1024 ))
  i=$(( i + 1 ))
done
echo "$n ${'$'}{unites[i]}"`, 'Un tableau d\'unités évite une longue suite de `if`. Attention à `(( i++ ))` avec `set -e` : si le résultat vaut 0, le script s\'arrête.'),
    io('transposer', 3, 'Transposer un tableau', 'Chaque ligne contient le même nombre de valeurs séparées par des espaces. Affichez le tableau transposé (lignes et colonnes échangées).', [['1 2 3\n4 5 6\n', '1 4\n2 5\n3 6'], ['a b\n', 'a\nb']], R`awk '{
  for (i = 1; i <= NF; i++) l[i] = (NR == 1 ? $i : l[i] " " $i)
}
END { for (i = 1; i <= NF; i++) print l[i] }'`, '`NF` = nombre de champs de la ligne, `NR` = numéro de ligne. On construit chaque future ligne au fur et à mesure.'),
    io('menu', 2, 'Des commandes en entrée', 'Chaque ligne est une commande : `ajouter X` augmente un total de X, `retirer X` le diminue, `total` l\'affiche, `fin` arrête tout.', [['ajouter 5\nretirer 2\ntotal\nfin\ntotal\n', '3'], ['total\najouter 10\ntotal\n', '0\n10']], R`total=0
while read -r c x; do
  case "$c" in
    ajouter) total=$(( total + x )) ;;
    retirer) total=$(( total - x )) ;;
    total) echo "$total" ;;
    fin) break ;;
  esac
done
exit 0`, '`read -r c x` met le premier mot dans `c` et tout le reste dans `x`.'),
    io('duree', 1, 'Secondes en heures', 'Lisez un nombre de secondes et affichez `HH:MM:SS`.', [['3661\n', '01:01:01'], ['59\n', '00:00:59'], ['86399\n', '23:59:59']], R`read -r s
printf '%02d:%02d:%02d\n' $(( s / 3600 )) $(( s % 3600 / 60 )) $(( s % 60 ))`, '`printf` fonctionne comme en C ; `%02d` complète avec un zéro.'),
    q('trap', 3, 'Nettoyer quoi qu\'il arrive', 'Que fait `trap \'rm -rf "$tmp"\' EXIT` au début d\'un script ?', ['Supprime le dossier temporaire dès que le script se termine, même sur une erreur', 'Interdit à l\'utilisateur de quitter le script avec Ctrl+C', 'Supprime immédiatement le dossier temporaire puis quitte le script', 'Capture les erreurs de `rm` et les écrit dans un journal nommé EXIT'], 'À associer à `tmp=$(mktemp -d)`. Le signal KILL reste impossible à intercepter.'),
    q('crochets', 2, '[ ] ou [[ ]] ?', 'Quel avantage a `[[ … ]]` sur `[ … ]` dans un script **Bash** ?', ['Une variable vide ou contenant des espaces ne casse pas le test', 'Il fonctionne aussi dans tous les shells POSIX comme `dash`', 'Il compare automatiquement les nombres avec `<` et `>`', 'Il s\'exécute dans un processus séparé, donc plus sûr'], '`[[ ]]` accepte aussi `&&`, `||`, `=~` et les motifs. Entre `[[ ]]`, `<` compare du **texte** : `10` vient avant `9`. Pour des nombres, utilisez `(( ))`.'),
    q('subshell', 3, 'La variable qui disparaît', '`cat f | while read l; do n=$((n+1)); done; echo $n` affiche une valeur vide. Pourquoi ?', ['La boucle tourne dans un sous-shell : sa variable est perdue à la fin', '`cat` ferme l\'entrée du script avant que la boucle ne commence', '`read` remet toutes les variables à zéro à chaque nouvelle ligne', 'L\'arithmétique `$(( ))` ne peut pas modifier une variable existante'], 'Chaque élément d\'un tube a son propre processus. Écrivez `while read -r l; do …; done < f` : la boucle reste dans le shell courant.'),
  ]);
})();
