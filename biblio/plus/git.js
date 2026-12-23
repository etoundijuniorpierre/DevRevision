/* Bibliothèque — Git, complément : chaque situation, chaque message d'erreur. */
(function () {
  const R = String.raw;
  const I = (t, quand, code, o) => Object.assign({ t, quand, code }, o);
  const E = (err, quand, code, o) => Object.assign({ t: 'Message : ' + err.split('\n')[0].slice(0, 70), err, quand, code }, o);
  RD.completeBiblio('git', {
    valeurs: [['branche', 'Votre branche', 'ma-branche'], ['principale', 'Branche principale', 'main'], ['distant', 'Dépôt distant', 'origin'], ['commit', 'Un commit', 'a1b2c3d'], ['fichier', 'Un fichier', 'src/app.py']],
    groupes: [
      { titre: 'Configurer et démarrer', items: [
        I('Relier un dossier existant à GitHub', 'Le projet est sur votre PC, le dépôt GitHub vient d\'être créé, vide.', R`git init -b {{principale}}
git add .
git commit -m "Première version"
git remote add {{distant}} https://github.com/vous/projet.git
git push -u {{distant}} {{principale}}`, { note: 'Si GitHub a déjà créé un README : ´git pull --rebase {{distant}} {{principale}}´ avant le ´push´.', mots: 'lier créer publier repo' }),
        I('Une identité différente par projet', 'Adresse professionnelle au travail, personnelle ailleurs.', R`git config user.email "moi@entreprise.fr"     # ce dépôt seulement
git config --show-origin user.email           # d'où vient la valeur ?`),
        I('Une identité par dossier, automatique', 'Tous les projets de ´~/travail/´ doivent utiliser la même adresse.', R`git config --global includeIf."gitdir:~/travail/".path ~/.gitconfig-travail
git config --file ~/.gitconfig-travail user.email "moi@entreprise.fr"`),
        I('Fins de ligne entre Windows et Linux', 'Tout le fichier apparaît modifié, ou ´^M´ en fin de ligne.', R`# .gitattributes, à la racine du dépôt
* text=auto
*.sh text eol=lf
*.bat text eol=crlf`, { lang: 'text', note: 'Puis une seule fois : ´git add --renormalize .´ et un commit.', mots: 'crlf lf warning' }),
        I('Cloner vite un énorme dépôt', 'Seul l\'état actuel vous intéresse.', R`git clone --depth 1 https://github.com/org/projet.git
git fetch --unshallow          # plus tard, si l'historique devient utile`),
        I('Cloner une seule branche', '', R`git clone -b {{branche}} --single-branch https://github.com/org/projet.git`),
        I('Des raccourcis qui font gagner du temps', '', R`git config --global alias.st "status -sb"
git config --global alias.graphe "log --oneline --graph --all --decorate"
git config --global pull.rebase true
git config --global fetch.prune true
git config --global rerere.enabled true      # se souvient des conflits déjà résolus`, { mots: 'alias' }),
        I('Une clé SSH pour GitHub', 'Ne plus taper de mot de passe.', R`ssh-keygen -t ed25519 -C "vous@exemple.fr"
cat ~/.ssh/id_ed25519.pub       # à coller dans GitHub, Settings, SSH keys
ssh -T git@github.com           # vérifier`, { ps: R`ssh-keygen -t ed25519 -C "vous@exemple.fr"
Get-Content ~/.ssh/id_ed25519.pub | Set-Clipboard
ssh -T git@github.com` }),
        I('Vérifier ce qui est ignoré', 'Un fichier refuse d\'être ajouté, ou apparaît alors qu\'il est ignoré.', R`git check-ignore -v {{fichier}}     # quelle règle l'ignore ?
git status --ignored
git add -f {{fichier}}              # l'ajouter malgré tout`),
        I('Garder un dossier vide', 'Git ne suit que des fichiers.', R`touch journaux/.gitkeep
git add journaux/.gitkeep`, { ps: R`New-Item -ItemType File journaux/.gitkeep
git add journaux/.gitkeep` }),
      ] },
      { titre: 'Le cycle quotidien', items: [
        I('N\'enregistrer qu\'une partie d\'un fichier', 'Deux sujets mélangés dans le même fichier.', R`git add -p {{fichier}}
# y : prendre   n : laisser   s : découper plus fin   e : choisir ligne par ligne   q : arrêter`),
        I('Renommer ou déplacer un fichier', '', R`git mv ancien.py nouveau.py`, { note: 'Pour changer seulement la **casse** sous Windows : passez par un nom intermédiaire (´git mv A.py tmp.py´, puis ´git mv tmp.py a.py´).' }),
        I('Supprimer un fichier', '', R`git rm {{fichier}}               # du dépôt et du disque
git rm --cached {{fichier}}      # du dépôt seulement, le fichier reste chez vous
git rm -r --cached node_modules  # un dossier entier ajouté par erreur`),
        I('Voir les différences utilement', '', R`git diff --word-diff                       # mot par mot
git diff --stat {{principale}}...{{branche}}   # résumé de ce que la branche apporte
git diff -w                                # ignorer les espaces
git diff --name-only {{principale}}`, { note: '**Trois** points : depuis le moment où les branches se sont séparées. **Deux** points : différence directe entre les deux états.' }),
        I('Supprimer les fichiers non suivis', 'Repartir d\'un dossier propre.', R`git clean -nd      # d'abord : montrer ce qui serait supprimé
git clean -fd      # supprimer
git clean -fdx     # aussi les fichiers ignorés (.env compris !)`, { danger: 'Ces fichiers n\'ont jamais été enregistrés : ils sont perdus. Lancez toujours ´-n´ d\'abord.' }),
        I('Créer un commit vide', 'Relancer une intégration continue sans rien changer.', R`git commit --allow-empty -m "Relance la CI"`),
        I('Utiliser plusieurs branches en même temps', 'Corriger une urgence sans ranger le travail en cours.', R`git worktree add ../projet-urgence {{principale}}
git worktree list
git worktree remove ../projet-urgence`, { note: 'Un deuxième dossier, le même dépôt : plus simple que ´stash´ pour une tâche longue.' }),
      ] },
      { titre: 'Historique', items: [
        I('Suivre un fichier renommé', '', R`git log --follow --oneline -- {{fichier}}
git log -L 10,25:{{fichier}}       # l'histoire des lignes 10 à 25`),
        I('Voir un ancien fichier, sans rien changer', '', R`git show {{commit}}:{{fichier}}
git show {{principale}}:{{fichier}} > ancienne-version.txt`, { ps: R`git show {{commit}}:{{fichier}} | Out-File -Encoding utf8 ancienne-version.txt` }),
        I('Retrouver un fichier supprimé', '', R`git log --diff-filter=D --oneline -- "*nom*"
git restore --source={{commit}}~1 -- {{fichier}}     # l'état juste avant la suppression`, { mots: 'récupérer effacé' }),
        I('Quelle version contient ce commit ?', '', R`git tag --contains {{commit}}
git branch -a --contains {{commit}}`),
        I('Chercher dans les messages ou le code', '', R`git log --oneline --grep="TVA"
git log -G"def total\(" --oneline
git grep -n "TODO"`),
        I('Bilan par auteur', '', R`git shortlog -sn --since="1 month ago"`),
      ] },
      { titre: 'Branches', items: [
        I('Lister les branches utilement', '', R`git branch -vv                       # avec la branche distante suivie
git branch --sort=-committerdate     # les plus récentes d'abord
git branch --merged {{principale}}   # déjà fusionnées : supprimables`),
        I('Travailler sur la branche d\'un collègue', '', R`git fetch {{distant}}
git switch {{branche}}      # crée la branche locale qui suit la distante`),
        I('Renommer une branche', '', R`git branch -m nouveau-nom                       # la branche courante
git push {{distant}} -u nouveau-nom
git push {{distant}} --delete ancien-nom`),
        I('J\'ai travaillé sur la mauvaise branche (pas encore validé)', '', R`git switch -c {{branche}}      # vos modifications vous suivent`),
        I('J\'ai validé sur la branche principale par erreur', 'Rien n\'est encore publié.', R`git branch {{branche}}                              # garde vos commits
git reset --hard {{distant}}/{{principale}}          # remet la principale en ordre
git switch {{branche}}`, { danger: '´reset --hard´ jette aussi les modifications **non validées** : vérifiez que ´git status´ est propre.', mots: 'commit main mauvaise branche déplacer' }),
        I('Créer une branche à partir d\'un ancien commit', '', R`git switch -c {{branche}} {{commit}}`),
        I('Nettoyer les branches distantes disparues', '', R`git fetch --prune
git branch -vv | grep ': gone]' | awk '{print $1}' | xargs -r git branch -d`, { ps: R`git fetch --prune
git branch -vv | Select-String ': gone\]' | ForEach-Object { git branch -d $_.ToString().Trim().Split(' ')[0] }` }),
      ] },
      { titre: 'Annuler', items: [
        I('Où en est mon erreur ? Le guide', 'Choisissez la ligne qui correspond.', R`git restore {{fichier}}              # pas encore ajouté : revenir au dernier commit
git restore --staged {{fichier}}     # ajouté, pas validé : retirer de l'index
git commit --amend                   # validé, pas publié : corriger le dernier commit
git reset --soft HEAD~1              # validé, pas publié : défaire, garder le travail
git revert {{commit}}                # déjà publié : annuler proprement`, { mots: 'undo erreur défaire' }),
        I('Oublié un fichier dans le dernier commit', '', R`git add {{fichier}}
git commit --amend --no-edit`, { note: 'Seulement si le commit n\'est pas publié. Sinon, faites un nouveau commit.' }),
        I('Changer l\'auteur du dernier commit', '', R`git commit --amend --reset-author --no-edit
git commit --amend --author="Prénom Nom <vous@exemple.fr>" --no-edit`),
        I('Regrouper ou corriger plusieurs commits', 'Rendre une branche lisible avant la relecture.', R`git rebase -i HEAD~4
# pick : garder   reword : changer le message   squash : fondre dans le précédent
# fixup : fondre sans garder le message   edit : s'arrêter   drop : supprimer`, { danger: 'Réécrit l\'historique : jamais sur une branche partagée.' }),
        I('Corriger un commit plus ancien, automatiquement', '', R`git commit --fixup {{commit}}
git rebase -i --autosquash {{commit}}~1`),
        I('Annuler une fusion déjà publiée', '', R`git revert -m 1 {{commit}}      # -m 1 : garder la branche qui a reçu la fusion`, { note: 'Pour refusionner la même branche plus tard, il faudra d\'abord annuler ce ´revert´ (´git revert <le revert>´).' }),
        I('Annuler un rebase ou un reset raté', '', R`git reflog                       # trouver la ligne d'avant, par ex. HEAD@{4}
git reset --hard HEAD@{4}
git reset --hard ORIG_HEAD       # juste après un rebase, une fusion ou un reset`, { ps: R`git reflog
git reset --hard "HEAD@{4}"` , danger: 'Les modifications non validées sont perdues.' }),
        I('Récupérer un ´stash´ supprimé', '', R`git fsck --no-reflog --lost-found | grep commit
git show {{commit}}              # est-ce le bon ?
git stash apply {{commit}}`),
        I('Gérer plusieurs mises de côté', '', R`git stash push -m "panier" -- {{fichier}}   # seulement ce fichier
git stash list
git stash show -p stash@{1}
git stash apply stash@{1}      # applique et garde
git stash pop                  # applique et supprime
git stash branch {{branche}}     # dans une nouvelle branche, sans conflit`, { note: 'Sous PowerShell, mettez les accolades entre guillemets : ´"stash@{1}"´.' }),
      ] },
      { titre: 'Conflits', items: [
        I('Tout prendre d\'un côté', 'Vous savez déjà quelle version garder.', R`git checkout --ours {{fichier}}      # ma version (fusion)
git checkout --theirs {{fichier}}    # leur version (fusion)
git add {{fichier}}`, { note: 'Pendant un **rebase**, les deux sont inversés : ´--theirs´ désigne **vos** commits.' }),
        I('Voir le conflit en trois versions', 'Comprendre ce que chacun voulait faire.', R`git config --global merge.conflictStyle zdiff3
git log --merge -p {{fichier}}       # les commits en cause`),
        I('Conflit dans un fichier de verrouillage', '´package-lock.json´, ´poetry.lock´… ne se corrigent pas à la main.', R`git checkout --theirs package-lock.json
npm install
git add package-lock.json`),
        I('Renoncer et revenir avant', '', R`git merge --abort
git rebase --abort
git cherry-pick --abort`),
        I('Savoir si une fusion va poser problème', 'Sans rien modifier.', R`git merge-tree --write-tree {{principale}} {{branche}}`),
      ] },
      { titre: 'Dépôts distants et collaboration', items: [
        I('Changer l\'adresse du dépôt', 'Passage de HTTPS à SSH, dépôt déplacé.', R`git remote -v
git remote set-url {{distant}} git@github.com:vous/projet.git`),
        I('Contribuer au projet de quelqu\'un d\'autre', 'Vous avez fait un « fork ».', R`git remote add amont https://github.com/original/projet.git
git fetch amont
git switch {{principale}}
git merge --ff-only amont/{{principale}}
git push {{distant}} {{principale}}`, { mots: 'fork upstream synchroniser' }),
        I('Essayer une pull request chez soi', '', R`git fetch {{distant}} pull/42/head:pr-42
git switch pr-42
gh pr checkout 42        # avec l'outil GitHub`),
        I('Supprimer une étiquette', '', R`git tag -d v1.2.0
git push {{distant}} --delete v1.2.0`),
        I('Publier une version', '', R`git tag -a v1.3.0 -m "Version 1.3.0"
git push {{distant}} v1.3.0
gh release create v1.3.0 --generate-notes`),
        I('Envoyer vers deux dépôts à la fois', 'GitHub et un miroir.', R`git remote set-url --add --push {{distant}} git@github.com:vous/projet.git
git remote set-url --add --push {{distant}} git@gitlab.com:vous/projet.git`),
        I('Travailler avec un sous-module', '', R`git clone --recurse-submodules https://github.com/org/projet.git
git submodule update --init --recursive     # dossier vide après un clone normal`),
        I('Emporter un dépôt sans réseau', 'Clé USB, machine isolée.', R`git bundle create projet.bundle --all
git clone projet.bundle projet`, { mots: 'hors ligne offline' }),
      ] },
      { titre: 'Fichiers lourds et secrets', items: [
        I('Quels sont les plus gros fichiers de l\'historique ?', '', R`git rev-list --objects --all | git cat-file --batch-check='%(objecttype) %(objectname) %(objectsize) %(rest)' | sort -k3 -n | tail -10`),
        I('Retirer un fichier de tout l\'historique', 'Secret publié, vidéo de 300 Mo.', R`pip install git-filter-repo
git filter-repo --invert-paths --path {{fichier}}
git remote add {{distant}} https://github.com/vous/projet.git
git push --force --all`, { danger: 'Réécrit **tous** les commits : prévenez l\'équipe, chacun devra recloner. Et un secret publié doit être **révoqué**, même après nettoyage.', mots: 'mot de passe clé env supprimer' }),
        I('Suivre de gros fichiers avec LFS', 'Images, modèles, vidéos.', R`git lfs install
git lfs track "*.psd"
git add .gitattributes`),
        I('Trouver un secret oublié', '', R`gitleaks git .
git log -p -S "BEGIN PRIVATE KEY" --all`),
      ] },
      { titre: 'Messages d\'erreur', items: [
        E('fatal: not a git repository (or any of the parent directories): .git', 'Vous n\'êtes pas dans le bon dossier.', R`cd chemin/du/projet
git init          # seulement s'il s'agit d'un nouveau projet`),
        E(`! [rejected] main -> main (fetch first)
error: failed to push some refs`, 'Quelqu\'un a publié avant vous.', R`git pull --rebase {{distant}} {{principale}}
git push`, { note: 'N\'utilisez pas ´--force´ : vous effaceriez son travail.', mots: 'non-fast-forward tip of your current branch is behind' }),
        E('fatal: refusing to merge unrelated histories', 'Le dépôt distant a été créé avec un README, et le vôtre à part.', R`git pull {{distant}} {{principale}} --allow-unrelated-histories --no-rebase`),
        E('error: Your local changes to the following files would be overwritten by merge', 'Des modifications non validées gênent.', R`git stash
git pull
git stash pop`, { mots: 'overwritten by checkout' }),
        E('You are in \'detached HEAD\' state', 'Vous regardez un ancien commit, hors de toute branche.', R`git switch -                     # revenir où vous étiez
git switch -c {{branche}}          # ou garder ce que vous avez fait ici`),
        E('fatal: The current branch has no upstream branch', 'Première publication de cette branche.', R`git push -u {{distant}} HEAD
git config --global push.autoSetupRemote true    # ne plus jamais voir ce message`),
        E('git@github.com: Permission denied (publickey)', 'GitHub ne reconnaît pas votre clé SSH.', R`ssh -T git@github.com
ssh-add ~/.ssh/id_ed25519
git remote set-url {{distant}} https://github.com/vous/projet.git    # ou passer en HTTPS`),
        E('remote: Support for password authentication was removed', 'GitHub refuse le mot de passe du compte.', R`gh auth login        # le plus simple
# ou : créer un jeton (Settings, Developer settings) et l'utiliser comme mot de passe`, { mots: 'Authentication failed' }),
        E('remote: error: File big.zip is 143.21 MB; this exceeds GitHub\'s file size limit of 100.00 MB', 'Le fichier est dans un commit pas encore publié.', R`git reset --soft {{distant}}/{{principale}}
git restore --staged big.zip
echo "big.zip" >> .gitignore
git add .gitignore && git commit -m "Reprend le travail sans le fichier lourd"`, { note: 'Plusieurs commits à garder séparés : ´git filter-repo´, dans *Fichiers lourds et secrets*.' }),
        E('fatal: Unable to create \'.git/index.lock\': File exists', 'Une autre commande Git tourne, ou s\'est arrêtée brutalement.', R`# 1. fermez l'éditeur et les autres terminaux, réessayez
rm -f .git/index.lock`, { ps: 'Remove-Item .git/index.lock' }),
        E('fatal: detected dubious ownership in repository', 'Le dossier appartient à un autre utilisateur (WSL, disque externe, conteneur).', R`git config --global --add safe.directory "$(pwd)"`, { ps: 'git config --global --add safe.directory ($PWD.Path -replace "\\\\","/")' }),
        E('error: The branch \'x\' is not fully merged', 'Ses commits n\'existent nulle part ailleurs.', R`git log {{principale}}..{{branche}} --oneline     # que perdrait-on ?
git branch -D {{branche}}                        # supprimer quand même`, { note: 'Normal après une fusion « squash » sur GitHub : les commits ont changé d\'identifiant.' }),
        E('error: pathspec \'x\' did not match any file(s) known to git', 'Nom de branche ou de fichier inexact.', R`git fetch --all
git branch -a`),
        E('fatal: need to specify how to reconcile divergent branches', 'Les deux côtés ont avancé.', R`git config --global pull.rebase true
git pull`),
        E('Filename too long', 'Limite de chemin de Windows.', R`git config --global core.longpaths true`),
        E('Please tell me who you are', 'L\'identité n\'est pas réglée.', R`git config --global user.name "Prénom Nom"
git config --global user.email "vous@exemple.fr"`),
        E('error: cannot lock ref … unable to update local ref', 'Une référence distante a été renommée ou est abîmée.', R`git remote prune {{distant}}
git gc --prune=now
git fetch`),
        E('fatal: bad object HEAD / error: object file is empty', 'Dépôt abîmé (coupure de courant, synchronisation OneDrive).', R`git fsck --full
git clone https://github.com/vous/projet.git projet-neuf    # le plus sûr, puis recopier vos fichiers`, { note: 'Évitez de placer un dépôt Git dans OneDrive ou Dropbox.' }),
        E('CONFLICT (modify/delete)', 'Un côté a modifié le fichier, l\'autre l\'a supprimé.', R`git add {{fichier}}     # le garder
git rm {{fichier}}      # ou accepter la suppression
git commit`),
      ] },
    ],
  });
})();
