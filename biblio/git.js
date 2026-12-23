/* Bibliothèque — Git. */
(function () {
  const R = String.raw;
  const I = (t, quand, code, note, lang) => ({ t, quand, code, note, lang });
  RD.addBiblio({
    id: 'git', titre: 'Git — versionner son code', icone: '🌿', lang: 'bash',
    resume: 'Enregistrer, annuler, brancher, fusionner, collaborer : les commandes Git par situation.',
    intro: R`**Git** garde l'historique de toutes les versions d'un projet. Chaque **commit** est une photo du projet, avec un message qui explique le changement. Les **branches** permettent de travailler sur plusieurs choses en parallèle sans se gêner.

Les trois zones à comprendre :
| Zone | Rôle |
|---|---|
| **Répertoire de travail** | vos fichiers, tels que vous les modifiez |
| **Index** (staging) | ce que vous avez choisi de mettre dans le prochain commit (´git add´) |
| **Dépôt** | l'historique des commits (´git commit´) |

>! Avant une commande qui réécrit l'historique (´reset --hard´, ´push --force´, ´rebase´), assurez-vous de comprendre ce qu'elle fait : certaines suppriment du travail non sauvegardé.`,
    groupes: [
      { titre: 'Configurer et démarrer', items: [
        I('Configuration initiale', 'Une fois par machine.', R`git config --global user.name "Prénom Nom"
git config --global user.email "vous@exemple.fr"
git config --global init.defaultBranch main
git config --list`),
        I('Créer un dépôt', 'Commencer à versionner un dossier.', R`git init`),
        I('Récupérer un dépôt existant', 'Travailler sur un projet hébergé (GitHub, GitLab…).', R`git clone https://github.com/organisation/projet.git
git clone git@github.com:organisation/projet.git    # via SSH`),
        I('Ignorer des fichiers', 'Ne jamais versionner les dépendances, les builds, les secrets.', R`# fichier .gitignore
node_modules/
dist/
.env
__pycache__/
*.log
.idea/`, R`Un fichier déjà suivi n'est pas ignoré : ´git rm --cached fichier´ pour arrêter de le suivre.`, 'text'),
      ] },
      { titre: 'Le cycle quotidien', items: [
        I('Voir l\'état', 'Savoir ce qui a changé.', R`git status
git status -s        # version courte`),
        I('Voir les différences', 'Relire avant de valider.', R`git diff                 # modifications non indexées
git diff --staged        # ce qui partira dans le commit
git diff main..ma-branche`),
        I('Préparer et valider', 'Enregistrer une étape.', R`git add fichier.py
git add .                       # tout le dossier courant
git add -p                      # choisir morceau par morceau
git commit -m "Ajoute la validation de l'email"`, R`Un bon message dit **pourquoi** et **quoi**, à l'impératif, en une ligne courte. Un commit = un changement cohérent.`),
        I('Envoyer et récupérer', 'Synchroniser avec le dépôt distant.', R`git push                        # envoyer
git push -u origin ma-branche   # première fois pour une nouvelle branche
git pull                        # récupérer et intégrer
git fetch                       # récupérer sans intégrer`),
      ] },
      { titre: 'Historique', items: [
        I('Afficher l\'historique', 'Comprendre l\'évolution du projet.', R`git log --oneline --graph --all
git log -p fichier.py             # avec les modifications
git log --author="Alice" --since="2 weeks ago"`),
        I('Qui a écrit cette ligne ?', 'Retrouver l\'origine d\'un changement.', R`git blame fichier.py
git log -S "nom_fonction"         # commits qui ajoutent/retirent ce texte`),
        I('Voir un commit', 'Détail d\'un changement.', R`git show a1b2c3d
git show HEAD~1:src/app.py        # le fichier tel qu'il était au commit précédent`),
        I('Trouver le commit qui a introduit un bug', 'Recherche dichotomique dans l\'historique.', R`git bisect start
git bisect bad                 # la version actuelle est boguée
git bisect good v1.2           # cette version marchait
# testez, puis : git bisect good / git bisect bad … jusqu'au coupable
git bisect reset`),
      ] },
      { titre: 'Branches', items: [
        I('Créer et changer de branche', 'Démarrer une fonctionnalité isolée.', R`git switch -c feature/panier     # créer et basculer
git switch main                  # revenir
git branch                       # lister
git branch -a                    # y compris distantes`, R`Anciennes commandes équivalentes : ´git checkout -b´ et ´git checkout´.`),
        I('Fusionner', 'Intégrer une branche terminée.', R`git switch main
git pull
git merge feature/panier`),
        I('Rebaser', 'Rejouer ses commits au-dessus de la dernière version de main (historique linéaire).', R`git switch feature/panier
git fetch
git rebase origin/main
# en cas de conflit : corriger, git add, git rebase --continue (ou --abort)`, R`Ne rebasez pas une branche déjà partagée avec d'autres : cela réécrit son historique.`),
        I('Supprimer une branche', 'Après fusion.', R`git branch -d feature/panier          # locale (refuse si non fusionnée)
git push origin --delete feature/panier`),
        I('Résoudre un conflit', 'Git ne sait pas fusionner deux modifications de la même ligne.', R`# Le fichier contient :
<<<<<<< HEAD
version de votre branche
=======
version de l'autre branche
>>>>>>> feature/panier
# 1. éditer pour garder la bonne version (et retirer les marqueurs)
# 2. git add fichier   3. git commit (ou git rebase --continue)`),
        I('Récupérer un seul commit', 'Appliquer un correctif d\'une autre branche.', R`git cherry-pick a1b2c3d`),
      ] },
      { titre: 'Annuler', items: [
        I('Annuler des modifications non validées', 'Revenir à la dernière version enregistrée d\'un fichier.', R`git restore fichier.py            # perd les modifications !
git restore --staged fichier.py   # retirer de l'index (garde les modifications)`),
        I('Corriger le dernier commit', 'Oubli d\'un fichier, faute dans le message.', R`git add oubli.py
git commit --amend -m "Nouveau message"`, R`Seulement si le commit n'a pas encore été poussé.`),
        I('Annuler un commit déjà partagé', 'Défaire proprement, sans réécrire l\'historique.', R`git revert a1b2c3d`, R`Crée un nouveau commit qui fait l'inverse. C'est la méthode sûre sur une branche partagée.`),
        I('Revenir en arrière localement', 'Défaire les derniers commits non poussés.', R`git reset --soft HEAD~1    # annule le commit, garde les modifications indexées
git reset HEAD~1           # annule le commit, garde les modifications non indexées
git reset --hard HEAD~1    # annule tout : modifications perdues`),
        I('Mettre de côté temporairement', 'Changer de branche sans valider un travail en cours.', R`git stash
git stash list
git stash pop              # réappliquer et retirer de la pile`),
        I('Retrouver un commit « perdu »', 'Après un reset ou une suppression de branche malheureux.', R`git reflog
git switch -c sauvetage a1b2c3d`, R`´reflog´ garde la trace de tous les déplacements de HEAD pendant environ 90 jours.`),
      ] },
      { titre: 'Dépôts distants et collaboration', items: [
        I('Gérer les distants', 'Voir ou changer l\'adresse du dépôt.', R`git remote -v
git remote add origin https://github.com/moi/projet.git
git remote set-url origin git@github.com:moi/projet.git`),
        I('Mettre à jour sa branche avec main', 'Avant d\'ouvrir une pull request.', R`git fetch origin
git merge origin/main        # ou : git rebase origin/main`),
        I('Pousser après un rebase', 'La branche distante a un historique différent.', R`git push --force-with-lease`, R`´--force-with-lease´ refuse d'écraser le travail qu'un collègue aurait poussé entre-temps (contrairement à ´--force´).`),
        I('Étiqueter une version', 'Marquer une release.', R`git tag -a v1.2.0 -m "Version 1.2.0"
git push origin v1.2.0`),
        I('Le flux de travail en équipe', 'Contribuer sans casser main.', R`git switch main && git pull
git switch -c fix/calcul-tva
# … commits …
git push -u origin fix/calcul-tva
# puis ouvrir une Pull Request (GitHub) / Merge Request (GitLab), relecture, CI, fusion`),
      ] },
    ],
  });
})();
