/* Bibliothèque — Terminal Linux / bash (et équivalents PowerShell). */
(function () {
  const R = String.raw;
  const I = (t, quand, code, note, lang) => ({ t, quand, code, note, lang });
  RD.addBiblio({
    id: 'linux', titre: 'Terminal Linux (bash)', icone: '🐧', lang: 'bash',
    resume: 'Se déplacer, manipuler des fichiers, chercher, gérer les droits, les processus, le réseau et les serveurs.',
    intro: R`Le **terminal** permet de piloter une machine en tapant des commandes. C'est indispensable sur un serveur (qui n'a généralement pas d'écran) et très pratique au quotidien. Les serveurs tournent presque tous sous **Linux**, avec le shell **bash**. Sous Windows, **WSL** donne un vrai Linux ; macOS a un terminal très proche.

Forme d'une commande : ´commande -options arguments´. Exemple : ´ls -la /var/log´.

>? Deux réflexes : ´commande --help´ (aide rapide) et ´man commande´ (manuel complet, ´q´ pour quitter). La touche **Tab** complète les noms ; **↑** rappelle les commandes précédentes ; **Ctrl+C** interrompt.`,
    groupes: [
      { titre: 'Se déplacer', items: [
        I('Où suis-je ? Que contient ce dossier ?', 'S\'orienter.', R`pwd                 # dossier courant
ls                  # contenu
ls -la              # détaillé, fichiers cachés compris
ls -lh --sort=size  # tailles lisibles, triées`, R`PowerShell : ´Get-Location´, ´Get-ChildItem´ (alias ´ls´, ´dir´).`),
        I('Changer de dossier', 'Naviguer.', R`cd /var/log         # chemin absolu (depuis la racine /)
cd projets/api      # chemin relatif
cd ..               # dossier parent
cd ~                # dossier personnel
cd -                # dossier précédent`),
        I('Arborescence', 'Voir la structure d\'un projet.', R`tree -L 2
find . -maxdepth 2 -type d`),
      ] },
      { titre: 'Fichiers et dossiers', items: [
        I('Créer', 'Nouveau fichier ou dossier.', R`touch notes.txt
mkdir -p projets/api/src      # -p : crée les dossiers parents si besoin`),
        I('Copier, déplacer, renommer', 'Organiser des fichiers.', R`cp a.txt b.txt
cp -r dossier/ copie/          # récursif
mv ancien.txt nouveau.txt      # renommer
mv fichier.txt ~/archives/`),
        I('Supprimer', 'Effacer (sans corbeille !).', R`rm fichier.txt
rm -r dossier/
rm -i *.log                    # demande confirmation`, R`Il n'y a **pas de corbeille** : ´rm -rf´ efface définitivement. Vérifiez deux fois le chemin.`),
        I('Lire un fichier', 'Afficher un contenu.', R`cat fichier.txt
less gros.log           # défilement (q pour quitter, / pour chercher)
head -n 20 fichier.csv
tail -n 50 app.log
tail -f app.log         # suivre en direct`),
        I('Éditer un fichier', 'Modifier une configuration sur un serveur.', R`nano /etc/hosts        # simple : Ctrl+O enregistrer, Ctrl+X quitter
vim fichier            # i insérer, Échap puis :wq enregistrer et quitter, :q! quitter sans enregistrer`),
        I('Taille et espace disque', 'Disque plein, dossier trop gros.', R`df -h                       # espace par disque
du -sh *                    # taille de chaque élément du dossier
du -sh /var/log | sort -h`),
        I('Archiver et compresser', 'Sauvegarder, transférer.', R`tar czf sauvegarde.tgz dossier/      # créer
tar xzf sauvegarde.tgz               # extraire
zip -r site.zip site/ && unzip site.zip`),
        I('Liens', 'Raccourci vers un fichier ou un dossier.', R`ln -s /chemin/vers/cible raccourci`),
      ] },
      { titre: 'Chercher', items: [
        I('Trouver des fichiers', 'Par nom, type, date, taille.', R`find . -name "*.py"
find /var/log -name "*.log" -mtime -1        # modifiés depuis moins d'un jour
find . -type f -size +100M`),
        I('Chercher du texte dans des fichiers', 'Retrouver une fonction, une erreur.', R`grep "ERROR" app.log
grep -rn "def calcul" src/          # récursif, avec numéros de ligne
grep -i -v "debug" app.log          # -i : sans casse, -v : lignes qui ne contiennent pas
grep -c "404" access.log            # compter`, R`Plus rapide : ´rg´ (ripgrep). PowerShell : ´Select-String´.`),
        I('Où est installé un programme ?', 'Vérifier une installation.', R`which python3
command -v docker
type ls`),
      ] },
      { titre: 'Combiner les commandes', items: [
        I('Tube (pipe)', 'Envoyer la sortie d\'une commande à une autre.', R`cat access.log | grep " 500 " | wc -l
ps aux | grep python
history | tail -20`),
        I('Rediriger vers un fichier', 'Sauvegarder une sortie.', R`ls -la > liste.txt          # écrase
echo "ligne" >> notes.txt   # ajoute
commande 2> erreurs.txt     # erreurs seulement
commande > tout.log 2>&1    # sortie et erreurs`),
        I('Enchaîner', 'Lancer des commandes à la suite.', R`mkdir build && cd build     # la 2e seulement si la 1re réussit
make || echo "échec"        # la 2e seulement si la 1re échoue
cmd1 ; cmd2                 # dans tous les cas`),
        I('Statistiques rapides sur un fichier', 'Analyser un log ou un CSV.', R`cut -d',' -f2 ventes.csv | sort | uniq -c | sort -rn | head
awk '{print $1}' access.log | sort | uniq -c | sort -rn | head    # IP les plus fréquentes
wc -l fichier.csv`),
        I('Remplacer du texte', 'Modifier en masse.', R`sed 's/ancien/nouveau/g' fichier.txt          # affiche le résultat
sed -i 's/localhost/db/g' config.yaml           # modifie le fichier`),
      ] },
      { titre: 'Droits et utilisateurs', intro: R`´ls -l´ affiche par exemple ´-rwxr-x---´ : propriétaire (rwx), groupe (r-x), autres (---). **r** = lire, **w** = écrire, **x** = exécuter (ou entrer, pour un dossier).`, items: [
        I('Changer les droits', 'Rendre un script exécutable, protéger un fichier.', R`chmod +x deploy.sh
chmod 600 ~/.ssh/id_ed25519      # lecture/écriture pour moi seul
chmod 755 script.sh              # rwx r-x r-x
chmod -R u+rw,go-w dossier/`, R`En chiffres : r = 4, w = 2, x = 1. 7 = rwx, 6 = rw-, 5 = r-x, 4 = r--.`),
        I('Changer le propriétaire', 'Fichiers créés par root, application qui ne peut pas écrire.', R`sudo chown -R www-data:www-data /var/www/site`),
        I('Agir en administrateur', 'Installer, modifier la configuration système.', R`sudo commande
sudo -i                 # shell root (prudence)
whoami
id`),
        I('Gérer les utilisateurs', 'Créer un compte de service.', R`sudo adduser deploy
sudo usermod -aG docker deploy     # ajouter au groupe docker
passwd`),
      ] },
      { titre: 'Processus et services', items: [
        I('Voir ce qui tourne', 'Machine lente, programme bloqué.', R`top          # ou htop (plus lisible)
ps aux --sort=-%mem | head
pgrep -a node`),
        I('Arrêter un processus', 'Programme bloqué.', R`kill 12345           # demande d'arrêt propre
kill -9 12345        # arrêt forcé
pkill -f "python app.py"`),
        I('Lancer en arrière-plan', 'Tâche longue qui doit continuer.', R`python long.py &
nohup python long.py > sortie.log 2>&1 &
jobs ; fg %1`),
        I('Services (systemd)', 'Démarrer, arrêter, activer au démarrage.', R`sudo systemctl status nginx
sudo systemctl restart nginx
sudo systemctl enable --now monapp
journalctl -u monapp -f --since "1 hour ago"`),
        I('Tâches planifiées (cron)', 'Sauvegarde tous les soirs, nettoyage hebdomadaire.', R`crontab -e
# min heure jour mois jour_semaine commande
0 2 * * * /home/deploy/backup.sh >> /var/log/backup.log 2>&1     # tous les jours à 2 h
*/15 * * * * curl -fsS https://monsite/health                    # toutes les 15 min`),
      ] },
      { titre: 'Réseau', items: [
        I('Tester une connexion', 'Le serveur répond-il ?', R`ping -c 4 exemple.fr
curl -I https://exemple.fr                     # en-têtes seulement
curl -v http://localhost:8000/api/health
nc -zv db.interne 5432                         # le port est-il ouvert ?`),
        I('Appeler une API', 'Tester un endpoint.', R`curl https://api.exemple.fr/produits
curl -X POST -H "Content-Type: application/json" -d '{"nom":"Souris"}' http://localhost:8000/produits
curl -H "Authorization: Bearer $TOKEN" https://api.exemple.fr/moi`),
        I('Quels ports sont ouverts ?', '« Address already in use ».', R`ss -tulpn
sudo lsof -i :8080`, R`Windows : ´netstat -ano | findstr :8080´.`),
        I('Résolution DNS', 'Un nom de domaine pointe-t-il au bon endroit ?', R`dig exemple.fr +short
nslookup exemple.fr
cat /etc/hosts`),
        I('Adresses IP', 'Connaître son IP.', R`ip a
hostname -I
curl ifconfig.me          # IP publique`),
        I('Télécharger un fichier', 'Récupérer une archive.', R`curl -LO https://exemple.fr/archive.tgz
wget https://exemple.fr/archive.tgz`),
      ] },
      { titre: 'Serveurs distants (SSH)', items: [
        I('Se connecter', 'Administrer un serveur.', R`ssh deploy@203.0.113.10
ssh -p 2222 deploy@serveur.fr`),
        I('Clés SSH', 'Se connecter sans mot de passe, de façon sûre.', R`ssh-keygen -t ed25519 -C "vous@exemple.fr"
ssh-copy-id deploy@serveur.fr
cat ~/.ssh/id_ed25519.pub        # clé publique à donner (jamais la privée)`),
        I('Copier des fichiers', 'Déployer, récupérer un log.', R`scp dist.tgz deploy@serveur.fr:/var/www/
scp deploy@serveur.fr:/var/log/app.log .
rsync -avz --delete dist/ deploy@serveur.fr:/var/www/site/`),
        I('Raccourcis de connexion', 'Ne plus retaper l\'adresse.', R`# ~/.ssh/config
Host prod
  HostName 203.0.113.10
  User deploy
  Port 22
# puis : ssh prod`, '', 'text'),
      ] },
      { titre: 'Variables et scripts', items: [
        I('Variables d\'environnement', 'Configurer un programme.', R`export DATABASE_URL="postgres://localhost/boutique"
echo $DATABASE_URL
env | grep DATABASE
DEBUG=1 python app.py          # pour une seule commande`, R`PowerShell : ´$env:DATABASE_URL = "..."´.`),
        I('Script bash minimal', 'Automatiser une suite de commandes.', R`#!/usr/bin/env bash
set -euo pipefail          # s'arrêter à la première erreur
NOM="$1"                   # premier argument
for f in *.log; do
  echo "Traitement de $f"
  gzip "$f"
done
if [ -d "dist" ]; then echo "build présent"; fi`, R`Rendez-le exécutable (´chmod +x script.sh´) puis ´./script.sh argument´. Mettez toujours les variables entre guillemets.`),
        I('Installer des logiciels', 'Gestionnaires de paquets.', R`sudo apt update && sudo apt install -y nginx     # Debian, Ubuntu
sudo dnf install nginx                           # Fedora, RHEL
brew install node                                # macOS
winget install Git.Git                           # Windows`),
      ] },
    ],
  });
})();
