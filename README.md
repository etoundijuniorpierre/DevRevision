# RévisionDev

Plateforme locale pour apprendre et réviser la programmation, du tout premier programme jusqu'au déploiement, à la sécurité et à l'IA. Elle s'adresse aussi aux personnes qui n'ont jamais codé.

Elle contient :
- **5 107 exercices** : code corrigé automatiquement, SQL exécuté dans le navigateur, pages HTML/CSS avec aperçu, QCM, questions ouvertes, terminal simulé (Docker, Git, Linux, Kubernetes, outils de sécurité), fichiers de configuration vérifiés (Dockerfile, compose, CI, manifestes k8s) et laboratoires d'injection (SQL, XSS, commande, chemin) ;
- **500 leçons** progressives, avec encadrés « À retenir », « Piège fréquent », « Pour bien comprendre », « Bonne pratique » et « À vous » ;
- une **bibliothèque de référence** de 769 entrées, cherchable par besoin ou par message d'erreur : Git, Docker, SQL dans Docker, SQL, réseau et audit, Linux, Web/HTTP, sécurité, IA & data, glossaire, équivalences entre langages.

**Chacun des 12 parcours et chacune des 29 technologies compte au moins 100 exercices.** Chaque langage a environ 190 problèmes de logique communs (conditions, boucles, chaînes, tableaux, dictionnaires, récursivité, tri, objets…), chacun avec un corrigé écrit dans ce langage, plus un module propre au langage.

## Lancer
Double-cliquez sur `Lancer.bat`, ou lancez `py -3 server.py`. Le navigateur s'ouvre sur http://127.0.0.1:8765.

Si Python est absent, `Lancer.bat` l'installe avec winget. Au premier lancement, une connexion Internet sert à copier dans `vendor/` l'éditeur, les moteurs JS/TS et SQLite (12 Mo, empreintes vérifiées). **Ensuite, tout fonctionne sans connexion**, sauf l'installation d'un nouvel outil et Pyodide (utilisé seulement si Python n'est pas installé).

Options : `py -3 server.py --help`.

Pour bien démarrer, ouvrez **Commencer** dans le menu.

## Se repérer
- **Technologies** : tout ce qui concerne un langage ou un outil (cours, exercices, fiches), dans l'ordre, avec les parcours où il sert.
- **Métiers** : la suite d'étapes qui mène à un rôle (backend, frontend, DevOps, cybersécurité, IA…).
- **Révision** : un exercice réussi revient après 1, 3, 7, 16, 35 puis 90 jours.
- **Ctrl+K** cherche partout. **Alt+N** et **Alt+P** passent d'un exercice à l'autre.

## Moteurs d'exécution et installation des outils
Quand on ouvre une technologie, la plateforme installe **automatiquement** ce qui manque pour l'apprendre (winget sous Windows, pip pour Python ; apt ou brew à lancer soi-même ailleurs). Les outils facultatifs ou lourds (Docker, PyTorch, kubectl) demandent toujours un clic. L'automatisme se désactive sur la page **Outils**. Un outil déjà installé n'est jamais remplacé, sauf Java s'il est antérieur à la version 17 et que vous acceptez. L'installation est refusée si le disque est trop plein.

| Langage | Exécution |
|---|---|
| Python | Python installé sur la machine (sinon Pyodide dans le navigateur) |
| Java | JDK installé (`javac` + `java`), JDK 17 ou 21 recommandé |
| HTML/CSS, JavaScript, TypeScript, React, Angular | dans le navigateur (aucune installation) |
| SQL | SQLite (WebAssembly) dans le navigateur, avec deux bases d'exemple : Boutique et RH |
| Dart | SDK Dart 3 |
| Kotlin, C#, Go, Rust, C, C++ | compilateur correspondant, installable depuis la page Outils |
| Bash | Git Bash (Windows) ou bash du système |
| Docker, Git, Linux, Kubernetes, outils de sécurité | terminal simulé dans le navigateur (aucune installation) |

Un programme lancé par un exercice est arrêté s'il boucle sans fin, affiche sans s'arrêter ou dépasse 3 Go de mémoire. Ce n'est pas un bac à sable : le code s'exécute avec vos droits, n'y collez que du code que vous comprenez.

## Parcours
| Parcours | Modules | Leçons | Exercices |
|---|---|---|---|
| Débuter de zéro (Python, pour les non-développeurs) | 3 | 16 | 120 |
| Backend — Python, Java, C#, Go, API | 10 | 123 | 1042 |
| Bases de données & SQL | 1 | 15 | 105 |
| Frontend — HTML/CSS, JS, TS, React, Angular | 8 | 74 | 785 |
| Mobile — Dart, Flutter, Kotlin | 5 | 58 | 562 |
| Systèmes & bas niveau — C, C++, Rust, architecture, OS, mémoire, embarqué | 10 | 87 | 845 |
| Fondamentaux — structures de données, algorithmes, complexité | 5 | 23 | 245 |
| Architecture, réseaux, déploiement | 5 | 18 | 195 |
| DevOps — Docker, Dockerfile, Compose, Docker + SQL, Git, Linux, Bash, CI/CD, Kubernetes, Cloud | 10 | 35 | 581 |
| Cybersécurité & hacking éthique — bases, attaques web, cryptographie, code sûr, réseau, pentest, journaux d'attaque | 7 | 21 | 281 |
| IA & Machine Learning — maths, ML, deep learning, LLM, outils, créer et entraîner un modèle | 6 | 20 | 243 |
| Relier les technologies — carte, communication, bout en bout, piles, technologies d'avenir | 5 | 10 | 103 |

## Règles
- **Tester** exécute les exemples visibles. Cela ne compte pas comme un échec.
- **Soumettre** exécute tous les tests, y compris les tests cachés.
- La solution se débloque après **10 soumissions ratées** sur un exercice. Une soumission identique à la précédente ne compte pas.
- Les indices sont gratuits.
- XP, niveaux, série de jours et objectif quotidien récompensent la régularité.

## Données
Tout est enregistré dans une base **SQLite** : `progression.db`, à côté de `server.py` (réussites, code, historique des soumissions, révisions, notes, favoris, activité). Une copie est gardée dans le navigateur au cas où le serveur serait arrêté.

Une sauvegarde est faite chaque jour, et avant toute remise à zéro ou restauration, dans `sauvegardes/`. On les restaure depuis le tableau de bord, où l'on peut aussi exporter et importer. Ces fichiers restent sur la machine : ils sont exclus de Git.

Le serveur n'écoute que sur la machine (127.0.0.1) et refuse les requêtes venant d'un autre site.

## Organisation des fichiers
| Dossier | Contenu |
|---|---|
| `data/*.js`, `data/plus/*.js` | exercices, un fichier par thème |
| `data/corriges/*.js` | corrigés des problèmes de logique, un fichier par langage (`RD.corriges('go', ...)`) |
| `cours/*.js`, `cours/plus/*.js` | leçons (`RD.lessons(module, [...])`) |
| `biblio/*.js`, `biblio/plus/*.js` | fiches de la bibliothèque (`RD.addBiblio({...})`, `RD.completeBiblio(...)`) |
| `js/techs.js` | technologies et métiers : ce qui relie les langages aux parcours |
| `js/sqldb.js` | schéma et données des bases SQL d'exemple |
| `js/sim.js` | terminal simulé et laboratoires d'injection |

## Pour les formateurs
`#/selftest` vérifie toutes les solutions de référence contre leurs tests, langage par langage. Les exercices SQL sont aussi vérifiés sur une base enrichie (test caché).

Dernier passage complet :

- problèmes de logique : tous les corrigés passent en Python, Java, JavaScript, TypeScript, C#, Kotlin, Go, Dart, C++, Rust et C ;
- exercices propres aux langages, au web, aux structures, à la sécurité, aux systèmes et à l'IA : tous les corrigés passent (NumPy, pandas et scikit-learn compris) ;
- fichiers Docker : validés par `docker build --check` et `docker compose config` ;
- 637 pages ouvertes sans texte qui déborde ni erreur.

**Non exécutés** : les commandes MySQL et SQL Server de la bibliothèque, et les manifestes Kubernetes (seule leur syntaxe est vérifiée). Certains exercices récents n'ont un corrigé qu'en Python, ou en Python et JavaScript.
