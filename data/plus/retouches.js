/* Retouches des QCM où la bonne réponse se devinait à sa longueur.
   Une ligne : identifiant ¦ fausse réponse crédible (remplace la plus courte) ¦ bonne réponse abrégée (facultatif : le texte complet rejoint alors l'explication). */
RD.retoucher(String.raw`
debuter:1 ¦ Une machine qui réfléchit et devine ce que l'on veut obtenir d'après l'écran
debuter:4 ¦ ¦ ´print´ affiche, ´return´ rend la valeur à l'appelant
debuter:8 ¦ Chercher sur la dernière ligne du programme ¦ Regarder la ligne 3 et corriger le nom
kotlin-lang:1 ¦ ¦ ´val´ ne peut pas être réassignée
kotlin-lang:2 ¦ ¦ Une chaîne qui **peut** valoir ´null´
kotlin-lang:12 ¦ ¦ À définir une hiérarchie **fermée**
kotlin-lang:13 ¦ De répartir automatiquement un calcul sur tous les cœurs du processeur ¦ D'écrire du code asynchrone de façon lisible, sans bloquer de fil
kotlin-lang:14 ¦ ¦ Un **singleton**
kotlin-lang:15 ¦ Un éditeur où l'on dépose des boutons à la souris pour produire du XML ¦ Le framework d'interface **déclaratif** moderne d'Android
kotlin-lang:16 ¦ De convertir une application Java existante en application iPhone sans rien réécrire ¦ De partager la logique métier entre Android, iOS, web et serveur
csharp-lang:10 ¦ Il bloque le thread jusqu'à la réponse, puis en crée un nouveau pour la suite de la méthode
csharp-lang:11 ¦ À importer l'espace de noms ´File´ pour toute la durée d'exécution du programme ¦ À fermer le fichier à la fin du bloc, même en cas d'erreur
csharp-lang:12 ¦ Pour créer aussitôt un objet unique, partagé par toutes les requêtes jusqu'à l'arrêt ¦ Pour que les contrôleurs reçoivent le service par **injection**
csharp-lang:13 ¦ Il envoie une requête GET à l'adresse ´/produits´ d'un autre serveur
csharp-lang:14 ¦ ¦ L'ORM de .NET
go-lang:10 ¦ Il démarre un nouveau processus du système, avec sa propre mémoire ¦ Il lance ´traiter´ dans une **goroutine**, très légère
go-lang:11 ¦ À ouvrir une connexion réseau chiffrée entre deux programmes Go distants ¦ À faire communiquer et synchroniser des goroutines
go-lang:12 ¦ ¦ Implicitement
go-lang:13 ¦ En ajoutant le mot-clé ´public´ devant ´func´, comme en Java ou en C# ¦ En commençant son nom par une **majuscule**
go-lang:14 ¦ Il est interprété directement par Docker, sans aucune étape de compilation ¦ Il produit un **binaire unique**, qui démarre instantanément
rust-lang:11 ¦ Une classe mère dont héritent les autres types, avec ses champs et ses méthodes ¦ Un ensemble de méthodes qu'un type peut implémenter
rust-lang:12 ¦ Que le programme s'arrête de lui-même après la durée indiquée, en libérant sa mémoire
rust-lang:13 ¦ Convertir du code C++ en code Rust sûr ¦ Compiler, tester et gérer les dépendances
rust-lang:14 ¦ Le compilateur désactive toutes ses vérifications, y compris celle des types ¦ Le programmeur se porte garant de certaines règles mémoire
c-lang:12 ¦ À contenir le code compilé, prêt à être relié aux autres fichiers du projet ¦ À déclarer les fonctions et types utilisables par d'autres fichiers
c-lang:13 ¦ À vérifier que le programme n'a ni fuite de mémoire ni variable inutilisée avant l'envoi
c-lang:14 ¦ Le pointeur ´s´ ne pourra plus jamais désigner une autre chaîne dans la fonction
cpp-lang:10 ¦ Ces deux mots-clés ont été retirés du langage depuis C++17, avec les pointeurs bruts ¦ Un oubli fait une fuite, un double ´delete´ un crash
cpp-lang:11 ¦ ¦ ´std::queue´
cpp-lang:12 ¦ ´g++ --version=20 --warnings=all main.cpp --out main´
cpp-lang:13 ¦ Le site de Wikipédia et la plupart des boutiques en ligne actuelles
backend-concepts:7 ¦ ¦ Chaque requête est indépendante
backend-concepts:12 ¦ Réduire la place occupée par la table, au prix de recherches un peu plus lentes ensuite
backend-concepts:16 ¦ ¦ Problème N+1
backend-concepts:17 ¦ Une base de documents sans schéma, plus souple et plus rapide
backend-concepts:18 ¦ Côté navigateur, en ajoutant l'en-tête Access-Control-Allow-Origin à la requête fetch
backend-concepts:19 ¦ Lire directement les tables de la base en modifiant une requête SQL du serveur
backend-concepts:20 ¦ Accept-Language (avec Content-Type côté serveur)
backend-concepts:21 ¦ Pour garantir que l'e-mail parte avant même que la commande soit enregistrée ¦ Pour envoyer plus tard, même si le service d'e-mail est en panne
backend-concepts:23 ¦ Dans un fichier ´config.json´ du dépôt, réservé aux développeurs de l'équipe
backend-concepts:24 ¦ Il vérifie tout le parcours, du navigateur jusqu'à la vraie base de données
backend-concepts:25 ¦ ¦ Paginer et limiter la taille maximale
backend-concepts:26 ¦ Le serveur n'a plus besoin de base de données, car le client garde tout en mémoire
ts:30 ¦ ´any´ oblige à vérifier le type avant utilisation ; ´unknown´ désactive toute vérification du code
ts:32 ¦ Oui : une interface devient une classe vide à la compilation, donc ´instanceof´ la reconnaît
ts:33 ¦ Convertit l'objet en Utilisateur à l'exécution, et lève une erreur si un champ obligatoire est absent
react:26 ¦ À trier la liste avant l'affichage et à retirer les éléments présents en double dans le tableau ¦ À identifier chaque élément entre deux rendus
react:27 ¦ La méthode ´push´ est asynchrone : le tableau n'est pas encore rempli quand ´setListe´ est appelé
react:28 ¦ Avant chaque rendu, dès qu'une prop du composant change
react:30 ¦ L'état est en lecture seule, les props se modifient librement ¦ Les props viennent du parent, l'état appartient au composant
react:31 ¦ Il recharge la page entière, puis restaure la position de défilement et les champs ¦ Il compare deux arbres virtuels et ne modifie que les différences
angular:31 ¦ Le service n'existe que dans le composant racine, et chaque enfant doit le déclarer de nouveau ¦ Une instance unique du service, partagée dans toute l'application
angular:32 ¦ Il relance la requête à chaque frappe de l'utilisateur, afin que les données restent toujours fraîches
angular:34 ¦ À chaque événement de l'application, mais seulement si le composant possède au moins un ´@Input´ déclaré ¦ Quand un ´@Input´ change de **référence**, ou un signal lu
angular:35 ¦ À trier les produits par identifiant avant de les afficher dans la page, du plus petit au plus grand
angular:36 ¦ Il exécute le calcul une seule fois, puis garde ce résultat même si ´prix´ change ensuite ¦ Il crée un signal recalculé quand ´prix´ ou ´qte´ change
web-concepts:6 ¦ la fenêtre du navigateur, même quand un de ses parents est positionné
web-concepts:9 ¦ Un écouteur par ´<li>´, à recréer après chaque changement de la liste
web-concepts:10 ¦ ¦ Empêche le rechargement de la page
web-concepts:11 ¦ ´defer´ exécute dès le téléchargement ; ´async´ attend la fin du HTML et respecte l'ordre des scripts ¦ ´defer´ attend la fin du HTML ; ´async´ s'exécute dès qu'il est prêt
web-concepts:12 ¦ Paint → Layout → DOM + CSSOM → arbre de rendu → Composite → JS
web-concepts:15 ¦ Côté **client**, en ajoutant l'option ´mode: "no-cors"´ à l'appel ´fetch´
web-concepts:22 ¦ ´Cache-Control: no-store, must-revalidate, max-age=31536000´
flutter:2 ¦ L'écran se met à jour, mais avec une seconde de retard environ
flutter:3 ¦ Dans ´build´, et les recréer à chaque reconstruction du widget
flutter:4 ¦ Le texte ne pourra plus être traduit ni agrandi par l'utilisateur, ce qui accélère l'affichage
flutter:6 ¦ ¦ Mettre le Text dans ´Expanded´
flutter:8 ¦ ¦ Stack
flutter:9 ¦ Les tailles descendent, les contraintes remontent, et chaque enfant choisit sa position
flutter:12 ¦ ´FutureBuilder´ n'accepte pas les appels réseau, seulement les fichiers
flutter:13 ¦ ´snapshot.hasError == false && snapshot.requireData == null´
flutter:14 ¦ Le thème et la langue de l'application, sous la forme d'une variable globale unique ¦ La position du widget dans l'arbre
flutter:15 ¦ Pour chaque widget sans état affiché à l'écran, sinon Flutter refuse de compiler le projet entier
flutter:16 ¦ ¦ ´watch´ abonne le widget, ´read´ non
flutter:17 ¦ Chaque widget modifie directement la base de données, puis demande aux autres widgets de se recharger
flutter:18 ¦ Il fonctionne sans aucun paquet à installer, et il remplace aussi la navigation et le thème ¦ Il ne dépend pas de ´BuildContext´ et se teste mieux
flutter:19 ¦ Hot reload relance toute l'application ; hot restart injecte seulement le nouveau code en **gardant l'état**
flutter:20 ¦ ¦ L'exécuter dans un **isolate**
flutter:21 ¦ Dans la méthode ´build´ du widget qui affiche les données, pour rester au plus près
flutter:23 ¦ Décrire les autorisations demandées au téléphone, comme la caméra, le micro ou la position exacte
flutter:25 ¦ ¦ ´flutter build appbundle´
flutter:26 ¦ Un PC sous Windows avec Android Studio et un compte Google gratuit
flutter:27 ¦ ¦ Test de widget
flutter:29 ¦ ´MaterialApp.theme.primaryColor.value´
flutter:30 ¦ Placer un ´if´ dans le ´onChanged´ de chaque champ et compter soi-même le nombre d'erreurs restantes
archi:14 ¦ Il **copie** tout le programme dans l'écran, puis attend que l'utilisateur appuie sur une touche
archi:15 ¦ RAM, registres, SSD, cache (L1, L2, L3), disque dur
archi:16 ¦ Les processeurs arrondissent volontairement les additions pour économiser de l'énergie ¦ 0,1 n'a pas d'écriture exacte en binaire
archi:17 ¦ Il exécute toujours deux fois plus d'instructions par seconde qu'un modèle 32 bits ¦ Il peut adresser bien plus que 4 Go de mémoire
archi:18 ¦ Ces machines n'ont pas assez de mémoire vive pour charger un programme prévu pour un PC ¦ Elles utilisent un autre **jeu d'instructions** (ARM)
archi:19 ¦ Le CPU ne sait calculer que des entiers, le GPU que des nombres à virgule ¦ Le CPU a peu de cœurs puissants, le GPU des milliers de simples
archi:20 ¦ Le programme qui relie plusieurs fichiers compilés pour en faire un exécutable ¦ Une écriture lisible des instructions machine
os:11 ¦ Traduire les programmes en langage machine et corriger leurs erreurs avant l'exécution ¦ Gérer le matériel et le partager entre les programmes
os:12 ¦ ¦ Il s'exécute en **mode utilisateur**
os:13 ¦ ¦ Un processus a son propre espace mémoire isolé
os:14 ¦ Elle double la quantité de mémoire physique en compressant toutes les données inutilisées ¦ Chaque processus voit son propre espace d'adresses
os:15 ¦ Il protège chaque fichier par un mot de passe et le sauvegarde sur Internet ¦ Il organise le disque en fichiers et dossiers
os:16 ¦ Un petit composant électronique soudé sur la carte mère à côté du processeur ¦ Du code qui sait dialoguer avec un matériel précis
os:17 ¦ Noyau → firmware (UEFI/BIOS) → services → chargeur de démarrage → connexion ¦ Firmware → chargeur de démarrage → noyau → premier processus
os:18 ¦ Le terminal supprime le fichier du programme et libère le port qu'il utilisait ¦ Le noyau envoie le signal **SIGINT** au processus
os:19 ¦ Un second noyau complet, démarré pour chaque conteneur dans une machine virtuelle ¦ Les **espaces de noms** et les **cgroups**
os:20 ¦ Sur un noyau Windows allégé, avec une machine virtuelle JavaScript par application ¦ Sur un **noyau Linux** et un environnement d'exécution (ART)
os:21 ¦ Un navigateur web, une base de données et un langage interprété comme Python ou PHP ¦ Un chargeur de démarrage et un noyau en langage bas niveau
memoire-c:1 ¦ Édition de liens → préprocesseur → assemblage en code machine → compilation ¦ Préprocesseur → compilation → assemblage → édition de liens
memoire-c:2 ¦ ¦ ´javac´ produit du **bytecode**
memoire-c:3 ¦ ¦ Sur la **pile** (stack)
memoire-c:16 ¦ La fonction ajoute toujours un espace à la fin, ce qui fausse les comparaisons de texte ¦ Un texte trop long **déborde** sur la mémoire voisine
memoire-c:17 ¦ Une erreur ´IndexOutOfBounds´, affichée avec le numéro de la ligne fautive ¦ Rien : c'est un **comportement indéfini**
memoire-c:18 ¦ Un ramasse-miettes plus rapide que celui de Java, activé seulement si la mémoire manque ¦ La sûreté mémoire, vérifiée à la compilation
memoire-c:19 ¦ Un outil qui supprime du disque les fichiers temporaires créés pendant la compilation ¦ Un mécanisme qui libère seul les objets inaccessibles
memoire-c:20 ¦ Statique : chargée au lancement ; dynamique : recopiée dedans ¦ Statique : copiée dans l'exécutable ; dynamique : à part
embarque:1 ¦ Le microcontrôleur est simplement un processeur de PC vendu sans son ventilateur ¦ Le microcontrôleur réunit processeur, mémoire et entrées/sorties
embarque:2 ¦ Java et PHP, car ils fonctionnent sans système d'exploitation, et SQL pour les capteurs
embarque:3 ¦ Des prises réservées à l'alimentation électrique de la carte et de son processeur ¦ Des broches d'entrée/sortie à usage général
embarque:4 ¦ Avec une broche numérique ordinaire, qui lit la valeur exacte de la tension ¦ Avec un **convertisseur analogique-numérique**
embarque:5 ¦ ¦ Avec la **PWM**
embarque:6 ¦ À alimenter les composants en 3,3 V, en 5 V et en 12 V depuis une seule prise de courant de la carte
embarque:7 ¦ Le programme redémarre depuis le début à chaque appui, ce qui évite tout état incohérent ¦ Le processeur réagit aussitôt, sans vérifier sans cesse
embarque:8 ¦ Que le programme sera toujours plus rapide que sur un ordinateur de bureau classique ¦ Que les tâches critiques respectent un **délai garanti**
embarque:9 ¦ Le boîtier métallique qui protège les composants électroniques de la chaleur ¦ Le logiciel embarqué dans un appareil
embarque:10 ¦ Plusieurs gigaoctets de mémoire, mais aucun moyen de lire l'heure ou de compter ¦ Très peu de mémoire et une énergie limitée
embarque:11 ¦ **FTP** : envoi d'un fichier complet à chaque mesure, avec un mot de passe en clair
embarque:12 ¦ Leur processeur est trop lent pour que l'on puisse y installer un mot de passe ¦ Mots de passe par défaut et mises à jour absentes
embarque:13 ¦ Des pages web destinées aux écrans tactiles des petits appareils, et non des serveurs
embarque:14 ¦ Des éditeurs de texte et des tableurs, à condition de connaître le mot de passe de l'auteur du code
ds:3 ¦ Le tableau est trié, donc on trouve la case par dichotomie en quelques pas
ds:5 ¦ Chaque ajout prend toujours exactement le même temps, même quand le tableau doit être agrandi et recopié
ds:6 ¦ Comparer chaque élément à tous les autres, avec deux boucles : O(n²)
ds:7 ¦ Deux programmes différents qui lisent la table en même temps
ds:8 ¦ ¦ Elle est mutable
ds:9 ¦ Le code ne compile plus : Java exige toujours les deux méthodes dans la même classe ¦ ´HashSet´ peut contenir deux points égaux
ds:14 ¦ Un tableau trié de millions de cases
ds:16 ¦ File de priorité (tas min)
ds:20 ¦ Un parcours en largeur sur un graphe non orienté pondéré
ds:22 ¦ ¦ Union-Find
ds:23 ¦ Un arbre binaire de recherche et une file de priorité
complexite:11 ¦ O(n log n) (quasi linéaire)
complexite:17 ¦ Parce que l'ordinateur exécute en réalité trois opérations à la fois et ignore les cinquante dernières ¦ Parce que les constantes ne changent pas la **croissance**
complexite:19 ¦ ¦ Précalculer les sommes préfixes une fois (O(n))
complexite:20 ¦ O(1) puisqu'elle ne crée aucun tableau
complexite:22 ¦ O(n) (chaque mot est copié une seule fois)
complexite:24 ¦ Trier le tableau de nouveau à chaque élément, puis le parcourir en entier
architecture:1 ¦ Substitution de Liskov (L)
architecture:2 ¦ Un ´switch´ plus grand, avec un cas par défaut qui journalise les types inconnus
architecture:6 ¦ Dans la page HTML, juste avant l'envoi du formulaire
architecture:7 ¦ ¦ Le domaine ne dépend de rien
architecture:8 ¦ Une quinzaine de microservices, pour être prêts à grandir très vite
architecture:10 ¦ Qu'un seul utilisateur à la fois peut appeler les méthodes de la classe
architecture:15 ¦ Garder une copie de sauvegarde du code source sur un serveur distant, avec toutes ses versions antérieures
architecture:16 ¦ Placer la session dans un cache Redis partagé par les cinq instances
architecture:17 ¦ ¦ L'invalidation
architecture:18 ¦ Augmenter le délai maximal de la requête et afficher une animation d'attente plus jolie
architecture:19 ¦ Latence et consommation d'énergie
architecture:20 ¦ Un paiement identique doit toujours renvoyer une erreur, même au tout premier appel
architecture:21 ¦ Il coupe l'alimentation du serveur dès que la température dépasse la limite autorisée par le constructeur ¦ Il cesse un temps d'appeler un service en panne
architecture:22 ¦ Utiliser la même classe pour lire et pour écrire, afin de réduire le nombre de fichiers
reseaux:7 ¦ Les anciens visiteurs doivent réinstaller leur navigateur pour lire la nouvelle adresse
reseaux:8 ¦ ¦ UDP 53
reseaux:11 ¦ Oui : les deux adresses commencent par 192.168, elles se parlent donc directement sans aucun routeur
reseaux:13 ¦ Tous les ordinateurs du même Wi-Fi
reseaux:14 ¦ Chiffrer tout le trafic de la maison pour que le fournisseur d'accès ne puisse pas le lire
reseaux:18 ¦ Parce que le site l'a acheté au navigateur, qui garde la liste de tous les sites du monde ¦ Il est signé par une autorité connue du système
reseaux:19 ¦ Pour chiffrer deux fois chaque octet, ce qui rend la clé deux fois plus difficile à trouver ¦ L'asymétrique échange une clé, le symétrique chiffre vite
reseaux:20 ¦ ¦ Le multiplexage
reseaux:21 ¦ ¦ Proxy inverse
reseaux:22 ¦ Le DNS est en panne, donc le nom ne peut plus être traduit en adresse
reseaux:24 ¦ Traduire les noms de domaine en adresses IP et vérifier les certificats des sites web
deploiement:3 ¦ ´ping localhost:3000´ (ou ´netstat --kill 3000´)
deploiement:5 ¦ ´rebase´ garde les deux historiques, ´merge´ efface le vôtre ¦ ´merge´ crée un commit de fusion, ´rebase´ rejoue les vôtres
deploiement:6 ¦ ¦ **Révoquer la clé** immédiatement
deploiement:7 ¦ Le conteneur est le modèle, l'image son exécution ¦ L'image est le modèle, le conteneur son exécution
deploiement:8 ¦ Il est toujours chargé en entier dans la mémoire vive au démarrage de l'ordinateur hôte, et jamais arrêté
deploiement:9 ¦ Parce que ´pip´ refuse de fonctionner quand le code source est déjà présent dans l'image à construire ¦ Pour garder l'installation en cache quand seul le code change
deploiement:10 ¦ Le port 3000 de l'hôte est redirigé vers le port 8080 du conteneur ´monapp´
deploiement:12 ¦ Réunir plusieurs images en une seule, plus légère, avant de l'envoyer sur un registre public ¦ Décrire et lancer ensemble plusieurs conteneurs
deploiement:13 ¦ Mettre en production chaque modification sans aucune vérification, afin de livrer plus souvent ¦ Vérifier automatiquement chaque modification
deploiement:15 ¦ En dur dans le code, sur la branche ´prod´
deploiement:17 ¦ Il faut acheter et installer soi-même le serveur, puis payer même sans aucun appel
deploiement:18 ¦ Surveiller les serveurs en production et redémarrer automatiquement les programmes tombés en panne la nuit
deploiement:20 ¦ Afficher aux visiteurs le nombre de personnes connectées et la charge du processeur en direct ¦ Dire à l'orchestrateur si l'instance peut recevoir du trafic
deploiement:22 ¦ Une copie sur le même disque que la base suffit si elle est faite chaque heure
technos:2 ¦ ¦ Atomicité
technos:3 ¦ Archivage de longue durée de documents comptables (sur disque, avec des jointures SQL)
technos:4 ¦ Ajouter ´LIMIT 1´ et doubler la mémoire
technos:5 ¦ Interblocage de transactions
technos:8 ¦ ¦ Les appels internes entre microservices
technos:9 ¦ ¦ Un **webhook**
technos:10 ¦ Chiffrés avec AES, la clé étant rangée dans la même base de données
technos:11 ¦ ¦ Son contenu est lisible mais signé
technos:12 ¦ ¦ OAuth 2.0 délègue une **autorisation**
technos:17 ¦ À mesurer la vitesse d'une dépendance (API, base) quand mille utilisateurs l'appellent
docker-cli:32 ¦ ¦ L'image est un modèle figé, le conteneur une exécution
docker-cli:33 ¦ Parce que Docker garde toutes les images ouvertes en mémoire vive et ne les éteint jamais vraiment
docker-cli:35 ¦ ¦ La connexion échoue
docker-cli:37 ¦ Elle interdit de lancer plus d'un conteneur à la fois : il devient alors impossible de monter en charge
dockerfile:14 ¦ ´RUN´ définit la commande lancée au démarrage ; ´CMD´ s'exécute pendant la **construction** de l'image Docker ¦ ´RUN´ : à la construction ; ´CMD´ : au démarrage
dockerfile:15 ¦ ¦ ´COPY´ fait simplement une copie
dockerfile:16 ¦ ¦ Le mot de passe est gravé dans l'image
dockerfile:17 ¦ ¦ Le cache est invalidé dès ´COPY . /app´
compose:14 ¦ ´docker compose --env prod --override compose.yaml start --all´
compose:15 ¦ Oui, toujours : il répartit lui-même les conteneurs sur autant de serveurs que nécessaire ¦ Oui pour un seul serveur ; au-delà, il faut un orchestrateur
docker-sql:16 ¦ Oui : PostgreSQL verrouille le dossier dès qu'un autre programme commence à le lire ¦ Non : les fichiers peuvent être incohérents
git:29 ¦ Supprimer le dossier ´.git´, puis cloner de nouveau le dépôt pour repartir de la version distante ¦ Choisir le bon contenu entre les marqueurs, puis valider
git:30 ¦ Il envoie aussi vos fichiers ignorés et vos mots de passe : le dépôt devient alors public
git:31 ¦ ´Diverses corrections et améliorations importantes du projet, v2 finale´
git:32 ¦ À télécharger la dernière version du dépôt sur son poste et à fusionner automatiquement les conflits ¦ À proposer une fusion, avec relecture et tests
git:33 ¦ zone de préparation (´git commit´) → dossier de travail → dépôt distant (´git add´) → historique (´git push´) ¦ dossier de travail → zone de préparation → historique → distant
git:head ¦ ¦ L'endroit où vous êtes
git:detache ¦ ¦ Les commits faits ici n'appartiennent à aucune branche
git:reset-ou-revert ¦ ¦ ´git revert´
git:gitflow ¦ ¦ Des branches courtes, fusionnées vite dans ´main´
linux:37 ¦ Propriétaire : lecture seule ; groupe : lecture et écriture ; autres : tous les droits sur le fichier
linux:38 ¦ À ouvrir un second terminal sur le même ordinateur, avec un historique de commandes séparé et vide
bash:13 ¦ Pour afficher chaque commande avant de l'exécuter et mesurer le temps passé dans chacune ¦ Pour s'arrêter à la première erreur au lieu de continuer
bash:14 ¦ Sans guillemets, Bash cherche un fichier de ce nom sur Internet avant de regarder le disque ¦ Sans guillemets, une valeur avec des espaces est découpée
cicd:6 ¦ ¦ Intégration et livraison continues
cicd:7 ¦ Oui : supprimer la ligne et pousser un nouveau commit efface la valeur partout ¦ Non : il reste dans l'historique, il faut le **changer**
cicd:8 ¦ Une version pour la nuit, une autre pour le jour ¦ Deux environnements identiques, et une bascule
k8s:15 ¦ Pod : une machine du cluster ; Deployment : une adresse stable ; Service : un fichier de réglages ¦ Pod : conteneurs ; Deployment : N copies ; Service : adresse stable
k8s:16 ¦ ¦ Le conteneur démarre puis plante en boucle
k8s:17 ¦ Oui : sans Kubernetes, une application ne peut pas avoir de base de données ni de sauvegarde ¦ Non : un PaaS ou Docker Compose suffit largement
cloud:8 ¦ ¦ IaaS, PaaS, SaaS
cloud:10 ¦ Pour que chaque visiteur soit servi par une machine de son propre pays, comme l'exige le règlement européen
cloud:11 ¦ ¦ Journaux, métriques, traces
cloud:12 ¦ Dans un fichier du dépôt Git par environnement, mots de passe compris, relu en équipe
cyber-bases:2 ¦ ¦ L'une prouve **qui** on est, l'autre donne des **droits**
cyber-bases:3 ¦ ¦ Hachés avec un algorithme **lent et salé**
cyber-bases:4 ¦ À chiffrer le mot de passe afin que l'administrateur puisse le retrouver en cas d'oubli ¦ À donner des empreintes différentes à deux mots de passe identiques
cyber-bases:5 ¦ ¦ Le symétrique (AES) utilise **une seule clé partagée**
cyber-bases:6 ¦ ¦ Notre clé **privée**
cyber-bases:7 ¦ le site est honnête, sans virus, et son propriétaire a été contrôlé par le navigateur
cyber-bases:8 ¦ ¦ Ne pas cliquer
cyber-bases:9 ¦ Parce que deux mots de passe courts valent toujours mieux qu'un seul mot de passe long et unique ¦ Parce qu'un mot de passe volé ne suffit plus
cyber-bases:10 ¦ ¦ Un gestionnaire de mots de passe
cyber-bases:11 ¦ Un antivirus **gratuit** installé sur chaque poste, avec une analyse par mois
cyber-bases:12 ¦ Chaque nouvel employé reçoit tous les droits, puis on retire ceux qu'il n'a **jamais utilisés** en un an
cyber-bases:13 ¦ Placer le serveur dans un sous-sol fermé à clé, avec un seul pare-feu très puissant devant ¦ Empiler plusieurs protections indépendantes
cyber-bases:14 ¦ ¦ Non : une adresse cachée finit par être trouvée
cyber-bases:15 ¦ Attendre qu'une attaque soit constatée sur votre site, car une mise à jour peut tout casser ¦ Mettre à jour vite, selon la gravité et l'exposition
cyber-bases:16 ¦ Le donner, mais seulement s'il connaît déjà votre nom, votre poste et celui de votre responsable ¦ Refuser, puis rappeler le service par le numéro officiel
cyber-bases:17 ¦ Faire confiance à tout ce qui vient du réseau interne, et bloquer tout ce qui vient de l'extérieur ¦ Vérifier chaque requête, même venue du réseau interne
cyber-bases:18 ¦ Pour garder les mots de passe saisis, au cas où un utilisateur oublierait le sien plus tard ¦ Pour détecter une attaque et comprendre après coup
cyber-bases:19 ¦ Tout collecter dès maintenant, car on ne sait jamais ce qui sera utile, puis publier la liste ¦ Collecter le minimum, informer, sécuriser, supprimer
cyber-bases:20 ¦ est autorisé si l'on ne copie aucun fichier et que l'on prévient ensuite le propriétaire
cyber-bases:21 ¦ ¦ La signaler discrètement à l'entreprise
cyber-bases:22 ¦ Le classement annuel des dix pirates les plus recherchés, publié par les services de police ¦ Les dix risques les plus critiques des applications web
cyber-bases:23 ¦ **Injection SQL** : le numéro de la facture est ajouté à la requête sans aucune vérification du type ¦ **IDOR** : le serveur ne vérifie pas à qui est la facture
cyber-bases:24 ¦ Oui : le code JavaScript est exécuté avant l'envoi, donc rien d'invalide ne peut partir ¦ Non : on peut envoyer la requête sans passer par la page
cyber-bases:26 ¦ Installer chaque nuit la toute dernière version de tous les paquets, sans les relire ¦ Verrouiller les versions et relire les mises à jour
cyber-bases:27 ¦ Dans le code du frontend, à condition de la couper en deux variables aux noms peu évidents ¦ Dans un gestionnaire de secrets, hors du dépôt
cyber-web:22 ¦ **XSS** (script injecté dans la page) ; il faut échapper le HTML affiché par la banque ¦ **CSRF** ; jeton dans le formulaire et cookie ´SameSite´
cyber-web:23 ¦ ´Public´ (lisible par JavaScript), ´Path=/admin´, et ´Expires´ placé très loin dans le futur
cyber-web:24 ¦ Il chiffre les scripts du site pendant leur transfert, afin que personne ne puisse les copier ¦ Il n'autorise que les scripts venant du même site
cyber-web:25 ¦ Rien de grave : le navigateur transforme toujours cette valeur en une liste de sites connus ¦ C'est trop ouvert : il faut une liste d'origines précises
cyber-web:26 ¦ **CSRF** : le navigateur de la victime envoie une image à sa place, sans qu'elle le sache ¦ **SSRF** : le serveur appelle des adresses internes
cyber-web:27 ¦ Vérifier que le nom du fichier se termine bien par ´.jpg´, dans le formulaire du navigateur ¦ Vérifier le **contenu** réel et renommer le fichier
cyber-web:28 ¦ Le signer avec une clé trop longue, ce qui oblige le serveur à le recalculer à chaque requête ¦ Accepter l'algorithme ´none´ ou un secret faible
cyber-web:29 ¦ Avec l'attribut ´target="_blank"´ sur tous les liens et un script qui recharge la page chaque minute
cyber-web:30 ¦ ¦ Fuite d'informations
cyber-web:31 ¦ Rien : un message précis aide l'utilisateur et ne donne aucune information à un attaquant ¦ On peut deviner quels e-mails ont un compte
cyber-web:32 ¦ Interdire le copier-coller dans le champ du mot de passe et masquer le bouton pendant une seconde ¦ Limiter les essais par IP et par compte, et la MFA
cyber-crypto:13 ¦ L'opérateur du service, qui conserve une copie des clés pour la restauration des messages
cyber-crypto:15 ¦ Sa clé est toujours publique : n'importe qui peut donc déchiffrer le message sans rien connaître de plus ¦ Deux blocs identiques donnent le même résultat
cyber-crypto:16 ¦ Les fonctions de hachage comme SHA-256, car il essaie toutes les entrées en même temps ¦ Les algorithmes asymétriques actuels (RSA, courbes)
cyber-crypto:17 ¦ La clé privée du serveur, le mot de passe de l'administrateur et la liste des visiteurs ¦ La clé publique, le nom de domaine et une signature
cyber-defense:11 ¦ Le numéro de commande est un entier : il faudrait un texte pour empêcher l'injection SQL
cyber-defense:12 ¦ ¦ **Mass assignment**
cyber-defense:13 ¦ **Fuite de mémoire** : le fichier reste ouvert et bloque les autres programmes du serveur
cyber-defense:14 ¦ ¦ Injection SQL
cyber-defense:15 ¦ Le code est envoyé par e-mail alors qu'il devrait s'afficher à l'écran, ce qui serait bien plus sûr pour tous ¦ Jeton prévisible et trop court
cyber-defense:16 ¦ Injection SQL : le paramètre ´nom´ de l'URL est ajouté à une requête du serveur
cyber-defense:17 ¦ ¦ **Liste blanche**
cyber-reseau:25 ¦ Rien : PostgreSQL demande un mot de passe, l'exposer sur Internet n'a donc aucune conséquence pratique
cyber-reseau:26 ¦ Le navigateur refuse d'envoyer le formulaire, si bien que l'utilisateur doit recommencer plusieurs fois de suite
cyber-reseau:27 ¦ Il rend totalement anonyme, bloque les virus et empêche les sites de reconnaître votre compte ¦ Il chiffre le trafic jusqu'au serveur VPN
cyber-reseau:28 ¦ Pour que la base réponde plus vite, car un réseau privé a toujours un meilleur débit ¦ Pour qu'un serveur web piraté n'ouvre pas tout le reste
cyber-reseau:29 ¦ MX, CNAME et AAAA (enregistrements de base)
cyber-pentest:1 ¦ Exploitation → effacement des traces → rapport → demande d'autorisation au client ¦ Cadrage → reconnaissance → scan → exploitation → **rapport**
cyber-pentest:2 ¦ Un test réalisé sans prévenir personne, pour vérifier la réaction des équipes de surveillance la nuit
cyber-pentest:3 ¦ ¦ Elle défend
cyber-pentest:21 ¦ Une connexion sortante est toujours chiffrée, tandis qu'une connexion entrante circule obligatoirement en clair
cyber-pentest:22 ¦ Un concours ouvert où l'on peut attaquer n'importe quel site, à condition de publier ses résultats ¦ Un cadre qui autorise à tester un **périmètre défini**
cyber-pentest:23 ¦ Sur de petits sites peu connus, à condition de ne rien modifier et d'agir en dehors des heures de bureau ¦ Sur des plateformes dédiées ou un laboratoire chez soi
cyber-pentest:24 ¦ À cacher son adresse IP derrière plusieurs pays pendant que l'on visite un site protégé ¦ À lire et modifier les requêtes entre navigateur et serveur
cyber-pentest:25 ¦ Éteindre la machine, effacer le disque et tout réinstaller aussitôt, sans perdre de temps ¦ Isoler la machine et préserver les preuves
cyber-pentest:26 ¦ Un logiciel qui attaque automatiquement un réseau et corrige ensuite les failles trouvées ¦ Un catalogue des techniques réelles d'attaque
cyber-pentest:27 ¦ Changer les numéros de port pour que le scan ne reconnaisse plus les services exposés ¦ Retirer ou mettre à jour ces services, fermer MySQL
ia-maths:19 ¦ Il utilise automatiquement la carte graphique de l'ordinateur, sans aucun réglage à faire ¦ Ses calculs sont écrits en C sur des tableaux compacts
ia-maths:20 ¦ ¦ « Garbage in, garbage out »
ia-ml:1 ¦ ¦ De l'apprentissage **supervisé** (régression)
ia-ml:2 ¦ ¦ **classification**
ia-ml:24 ¦ ¦ **Surapprentissage** (overfitting)
ia-ml:25 ¦ ¦ **Fuite de données**
ia-ml:26 ¦ ¦ L'exactitude est trompeuse ici
ia-ml:27 ¦ ¦ **fort biais**
ia-ml:28 ¦ ¦ **hyperparamètres**
ia-ml:29 ¦ Pour entraîner le modèle une seconde fois à la fin, avec des exemples qu'il n'a pas encore mémorisés ¦ Pour mesurer la performance sur des données nouvelles
ia-ml:30 ¦ Elle n'utilise qu'un seul arbre, mais beaucoup plus profond, qui retient chaque exemple ¦ Elle fait voter de nombreux arbres différents
ia-ml:31 ¦ ´model.predict(X_train)´, ´model.fit(X_test, y_test)´, puis ´model.score(y_train)´ et une moyenne
ia-dl:11 ¦ L'étape où le réseau supprime les neurones inutiles, en partant de l'entrée vers la sortie ¦ Le calcul du gradient de chaque poids, depuis la sortie
ia-dl:12 ¦ Le traitement d'un seul lot d'exemples, suivi d'une mise à jour des poids du réseau (un pas)
ia-dl:13 ¦ Elle réduit la mémoire nécessaire, car les valeurs négatives ne sont alors plus calculées ¦ Sans elle, tout le réseau équivaut à une seule couche
ia-dl:14 ¦ Les tableaux de clients et de ventes, grâce à des filtres qui trient les colonnes par importance ¦ Les images, et les données en grille
ia-dl:15 ¦ Ils n'ont besoin d'aucune donnée d'entraînement, car l'attention contient déjà les règles ¦ L'attention relie tous les mots, et se calcule en parallèle
ia-dl:16 ¦ Entraîner un très grand réseau à partir de zéro pendant un mois, car 500 photos **suffisent** largement
ia-dl:17 ¦ Ils ont plus de mémoire que les processeurs et exécutent mieux les programmes pleins de ´if´ et de ´else´
ia-dl:18 ¦ À supprimer définitivement les exemples mal étiquetés avant de commencer l'entraînement ¦ À éteindre au hasard des neurones contre le surapprentissage
ia-dl:19 ¦ ¦ Des bibliothèques de deep learning
ia-llm:13 ¦ Il cherche la phrase la plus proche dans ses textes d'entraînement, puis en recopie la suite mot pour mot
ia-llm:14 ¦ ¦ Une **hallucination**
ia-llm:15 ¦ Entraîner de nouveau le modèle, chaque nuit, sur les documents de l'entreprise pour qu'il les retienne ¦ Rechercher des documents et les donner au modèle avec la question
ia-llm:16 ¦ ¦ Le RAG
ia-llm:17 ¦ Une version compressée d'un texte, que l'on peut décompresser pour retrouver chaque mot d'origine ¦ Un vecteur de nombres qui représente un sens
ia-llm:18 ¦ « Résume ce contrat le mieux possible, c'est très important pour moi, merci beaucoup d'avance ! »
ia-llm:19 ¦ Un modèle plus petit que les autres, spécialisé dans une seule langue et qui ne peut pas agir ¦ Un programme où le LLM choisit des **outils** à appeler
ia-llm:20 ¦ ¦ **Injection de prompt**
ia-llm:21 ¦ Oui, sans condition : une API professionnelle ne conserve jamais rien, quel que soit le contrat ¦ Seulement dans un cadre conforme, après anonymisation
ia-llm:22 ¦ L'interdiction complète de tous les modèles génératifs, sauf pour la recherche universitaire ¦ Des obligations proportionnées au **niveau de risque**
ia-llm:23 ¦ Il est **neutre**, puisqu'un calcul mathématique ne peut pas être injuste
ia-llm:24 ¦ ¦ Avec un jeu d'**évaluation**
ia-llm:25 ¦ Quand on veut le modèle le plus puissant du moment sans acheter ni louer aucun matériel ¦ Quand les données ne doivent pas sortir, ou hors ligne
ia-llm:26 ¦ Un modèle qui répond dans plusieurs langues et qui peut servir plusieurs utilisateurs en même temps
ia-llm:27 ¦ ¦ Comme un collègue rapide mais faillible
ia-outils:3 ¦ ¦ ´(3, 4)´
ia-outils:5 ¦ ´df.where(pays, "=", "FR")´
ia-outils:8 ¦ ¦ Matplotlib
ia-outils:9 ¦ Pour entraîner deux modèles en parallèle, puis garder automatiquement le meilleur des deux ¦ Pour que la normalisation soit apprise sur l'entraînement **seul**
ia-outils:10 ¦ À mettre un modèle en production avec une adresse web, un certificat et une surveillance ¦ À explorer des données : code, graphiques et texte mêlés
ia-outils:11 ¦ Un langage de programmation créé pour les cartes graphiques, dérivé de Python et de C++ ¦ Une plateforme de modèles et de jeux de données ouverts
ia-outils:12 ¦ La partie mathématique qui consiste à inventer de nouvelles fonctions de perte ¦ Les pratiques pour maintenir des modèles en production
ia-outils:13 ¦ Recopier à la main les coefficients du modèle dans le code JavaScript de la page web ¦ Le sauvegarder, puis le charger dans une petite API
ia-outils:14 ¦ Pour que le modèle atteigne toujours la meilleure précision possible, quelles que soient les données ¦ Pour obtenir les mêmes tirages d'une exécution à l'autre
ia-outils:15 ¦ Data analyst : installe les serveurs ; data engineer : dessine les graphiques ; data scientist : gère le réseau
carte:1 ¦ Base de données, interface web (frontend), empaquetage/déploiement, API (backend) d'une application
carte:2 ¦ Une **bibliothèque** (React) remplace le langage, et un **langage** (TypeScript) s'installe dans une base ¦ On écrit avec un **langage**, on réutilise une **bibliothèque**
carte:3 ¦ Java, Python et C#, à condition que le visiteur ait installé le bon compilateur sur son poste ¦ HTML, CSS et JavaScript (ou TypeScript compilé)
carte:5 ¦ ¦ Natif, ou multiplateforme avec un seul code
carte:6 ¦ ¦ Une base **relationnelle**
carte:7 ¦ À remplacer les sauvegardes, puisqu'il garde pour toujours une copie de chaque table ¦ À mettre en **cache** ce qui est lu souvent
carte:8 ¦ Il compile le code de l'API à chaque requête et corrige les erreurs de syntaxe au passage ¦ Il termine le HTTPS et transmet les requêtes à l'API
carte:9 ¦ Python : pilotes de matériel ; Go : pages web dans le navigateur ; Rust : tableurs ; JavaScript : noyau du système
carte:10 ¦ Kotlin est l'ancienne version de Java, et l'on ne peut pas utiliser les deux dans un projet ¦ Tous deux tournent sur la **JVM** et se mélangent
carte:11 ¦ Un nouveau langage qui remplace HTML et CSS pour dessiner des pages plus rapidement ¦ Un format binaire exécuté presque à vitesse native
carte:12 ¦ Android Studio, Xcode, Excel et Photoshop, que tout développeur ouvre chaque matin au travail
communication:1 ¦ **PDF** : un format fidèle, lisible par tous, que l'API découpe ensuite en colonnes
communication:2 ¦ ´GET /creerProduit?nom=…&prix=…´ avec le produit dans l'adresse
communication:3 ¦ Refusé ; OK ; interdit ; introuvable ; créé ; erreur du serveur ; non connecté, dans cet ordre précis
communication:5 ¦ ´sql.query("INSERT INTO produits VALUES (…)")´, lancé dans la page par le navigateur
communication:6 ¦ ¦ Politique de **même origine**
communication:7 ¦ Un serveur placé entre le navigateur et l'API, qui garde en mémoire les pages déjà demandées ¦ Une bibliothèque qui relie des classes à des tables
communication:8 ¦ Chacun modifie la base de production à la main, puis prévient les autres par message ¦ Avec des **migrations** versionnées dans Git
communication:9 ¦ Elle reconnaît l'adresse IP du visiteur, qui est unique et ne change jamais pour une personne ¦ Le client envoie un **cookie de session** ou un jeton
communication:10 ¦ Quand on veut supprimer la base de données : GraphQL enregistre lui-même toutes les données ¦ Quand des clients variés veulent des données différentes
communication:11 ¦ Parce qu'il s'affiche directement dans un navigateur et se lit facilement à l'œil nu ¦ Pour des échanges binaires rapides avec un contrat typé
communication:12 ¦ ¦ **WebSocket** ou Server-Sent Events
communication:13 ¦ Appeler les trois services l'un après l'autre, et annuler la commande si l'e-mail échoue ¦ Publier un événement dans une **file de messages**
communication:14 ¦ ¦ Avec une spécification **OpenAPI**
communication:15 ¦ ¦ Par la **configuration** externe
bout-en-bout:3 ¦ La **base de données**, qui vérifie d'abord les droits, puis réveille l'API si la commande est valable
bout-en-bout:4 ¦ Base de données → **contrôleur** → filtres de sécurité → service → page HTML ¦ Sécurité → **contrôleur** → **service** → dépôt → base
bout-en-bout:5 ¦ Une **boucle** qui recommence chaque opération jusqu'à ce qu'elle réussisse, sans jamais rien annuler ¦ Une **transaction** de base de données
bout-en-bout:6 ¦ Un statut **404 Not Found** et le nombre total de commandes
bout-en-bout:7 ¦ Le navigateur du client a envoyé l'e-mail lui-même, grâce au serveur **SMTP** intégré à la page web
bout-en-bout:8 ¦ Le navigateur du client est trop ancien : il ne comprend pas la réponse envoyée par l'API ¦ Le reverse proxy ne joint plus l'API
bout-en-bout:9 ¦ Réécrire tout de suite l'API dans un langage plus rapide, puis comparer avec l'ancienne ¦ Mesurer d'abord chaque couche, puis corriger la plus lente
bout-en-bout:10 ¦ Copie du fichier sur le serveur → tests par les clients → commit → relecture ¦ Branche → relecture → tests automatiques → image → déploiement
piles:1 ¦ Une architecture en microservices sur Kubernetes, avec une application mobile native par plateforme
piles:2 ¦ ¦ Un **monolithe** bien structuré
piles:3 ¦ Trois équipes séparées, une par plateforme, chacune avec son langage et sa propre base ¦ Un code partagé : Flutter, ou React et React Native
piles:4 ¦ Une application mobile en Kotlin, avec un serveur en C et des graphiques dessinés à la main par l'équipe
piles:5 ¦ ¦ Un pipeline **RAG**
piles:6 ¦ Une page HTML dans le thermostat, et une base Oracle installée dans chaque maison ¦ C/C++ sur ESP32, MQTT, API, application mobile
piles:7 ¦ ¦ Un moteur de jeu
piles:8 ¦ Une seule table MySQL sans index, relue en entier chaque seconde par un script PHP ¦ Kafka, un traitement de flux et une base analytique
piles:9 ¦ Le langage le plus récent possible, même si personne dans l'équipe ne l'a déjà utilisé ¦ Les compétences de l'équipe et la maturité de l'outil
piles:10 ¦ ¦ La complexité opérationnelle
piles:11 ¦ Le montant que l'entreprise doit encore payer pour ses licences et pour ses serveurs loués ¦ Les raccourcis du code qui ralentissent la suite
avenir:1 ¦ ¦ Les fondamentaux
avenir:2 ¦ ¦ Les tâches répétitives s'accélèrent
avenir:3 ¦ Il s'exécute beaucoup plus vite que JavaScript, car le navigateur le comprend directement ¦ Le typage trouve les erreurs avant l'exécution
avenir:4 ¦ Écrire une application qui ne fonctionne que chez un seul hébergeur et jamais ailleurs ¦ Conteneurs, services sans état, déploiement automatique
avenir:5 ¦ Parce qu'un antivirus ne protège plus les serveurs, et que les pare-feux ont disparu ¦ Parce que les attaques visent d'abord les applications
avenir:6 ¦ COBOL (banques) et Pascal (enseignement), aux côtés de Perl pour les scripts et de Visual Basic ¦ Rust et Go
avenir:7 ¦ Parce que c'est le seul langage capable de créer à la fois des pages web et des jeux ¦ Presque toutes les applications ont des données en tables
avenir:8 ¦ Taper très vite au clavier, connaître par cœur tous les raccourcis de son éditeur ¦ Communiquer clairement et comprendre le besoin
avenir:9 ¦ Une longue liste de technologies sur son CV, chacune avec une note de une à cinq étoiles ¦ Des projets concrets publiés, avec tests et README
avenir:10 ¦ Changer de framework tous les mois et suivre chaque nouveauté le jour même de sa sortie ¦ Approfondir un socle et pratiquer sur de petits projets
sql:59 ¦ À protéger la table par un mot de passe, que chaque utilisateur doit donner avant de lire une ligne
sql:62 ¦ ¦ Il n'est pas compté
sql:64 ¦ Les insertions deviennent beaucoup plus rapides ; les recherches par e-mail un peu plus lentes qu'avant
sql:65 ¦ La concaténation de texte est trop lente : au-delà de cent utilisateurs, le serveur refuse la connexion
sql:66 ¦ ¦ Les placer dans une transaction
git:fetch-pull ¦ ´pull´ télécharge sans toucher à vos fichiers, ´fetch´ télécharge **puis** fusionne dans la branche courante
git:lfs ¦ Git refuse tout fichier de plus de 10 Mo : la commande échoue, et la branche entière est alors perdue ¦ Chaque version reste pour toujours dans l'historique
sql:sargable ¦ ´strftime('%Y', date_commande) = '2024' AND date_commande IS NOT NULL´
flutter:drift ¦ ¦ Une base SQLite
api-pratique:webhook ¦ L'adresse e-mail du client, comparée à celle de votre propre base
api-pratique:cookie ¦ ´Secure; SameSite=None; Path=/´
react:key-index ¦ Tous les champs de la liste se vident aussitôt
react:ssr ¦ Le serveur a mis plus de dix secondes à répondre au client
react:vite ¦ ´npm install react --typescript --new-project boutique --yes´
react:evenement-type ¦ ´HTMLInputElement<React.ChangeEvent>´
angular:for-empty ¦ Avec un bloc ´@default { … }´
angular:input-required ¦ ´produit = input<Produit>({ obligatoire: true })´
flutter:no-material ¦ Un ´SizedBox´ ou un ´Center´
flutter:scaffold-of ¦ Le ´Navigator´ a été fermé par un appui sur « Retour »
flutter:cle-api-app ¦ Oui, la compilation en mode production chiffre les textes
memoire-c:fuite-boucle ¦ ´time --verbose ./prog && ls -l ./prog´
memoire-c:valgrind ¦ ´-O3 -march=native´
embarque:batterie ¦ Une boucle vide qui attend l'heure suivante
cyber-crypto:enveloppe ¦ Garder l'ancienne clé dans le code, et n'utiliser la nouvelle que pour les fichiers récents
cyber-bases:mfa-fatigue ¦ Le téléphone est en panne et répète la dernière demande de la journée
cyber-bases:passkey ¦ Il change tout seul chaque minute, comme un code reçu par SMS
cyber-web:second-ordre ¦ Jamais : une valeur enregistrée par une requête préparée reste sûre
cyber-web:cache-web ¦ Deux utilisateurs ont choisi exactement le même mot de passe
ia-entrainement:loss-nan ¦ Relancer avec une autre graine aléatoire
os:fork ¦ ¦ Presque rien
git:hooks ¦ ¦ Dans ´.git/hooks/pre-commit´
`);
