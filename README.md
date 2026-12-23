# RévisionDev

Plateforme locale pour apprendre et réviser la programmation, du tout premier programme jusqu'au déploiement, à la sécurité et à l'IA. Elle s'adresse aussi aux personnes qui n'ont jamais codé.

Elle contient :
- **3 322 exercices** : code corrigé automatiquement, SQL exécuté dans le navigateur, QCM, questions ouvertes, terminal simulé (Docker, Git, Linux, Kubernetes, outils de sécurité), fichiers de configuration vérifiés (Dockerfile, compose, CI, manifestes k8s) et laboratoires d'injection (SQL, XSS, commande, chemin) ;
- **387 leçons** progressives, avec encadrés « À retenir », « Piège fréquent », « Pour bien comprendre », « Bonne pratique » et « À vous » ;
- une **bibliothèque de référence** de 446 entrées : glossaire, SQL, Docker, Git, Linux, Web/HTTP, sécurité, IA & data, équivalences entre langages.

Chaque langage compte **plus de 200 exercices** : environ 190 problèmes de logique communs (conditions, boucles, chaînes, tableaux, dictionnaires, récursivité, tri, objets…), plus un module propre au langage.

## Lancer
Double-cliquez sur `Lancer.bat`, ou lancez `py -3 server.py`. Le navigateur s'ouvre sur http://127.0.0.1:8765.

Une connexion Internet est nécessaire au premier lancement, pour charger depuis un CDN l'éditeur, les moteurs JS/TS et SQLite.

Pour bien démarrer, ouvrez **Commencer** dans le menu.

## Moteurs d'exécution et installation des outils
La page **Outils** indique ce qui est installé et propose un bouton **Installer** pour chaque outil absent (winget sous Windows, apt ou brew ailleurs). Rien n'est installé sans ce clic. Si un Java trop ancien (< 17) est détecté, la page propose de passer au JDK 21.

| Langage | Exécution |
|---|---|
| Python | Python installé sur la machine (sinon Pyodide dans le navigateur) |
| Java | JDK installé (`javac` + `java`), JDK 17 ou 21 recommandé |
| JavaScript, TypeScript, React, Angular | dans le navigateur (aucune installation) |
| SQL | SQLite (WebAssembly) dans le navigateur, avec deux bases d'exemple : Boutique et RH |
| Dart | SDK Dart 3 |
| Kotlin, C#, Go, Rust, C, C++ | compilateur correspondant, installable depuis la page Outils |
| Bash | Git Bash (Windows) ou bash du système |
| Docker, Git, Linux, Kubernetes, outils de sécurité | terminal simulé dans le navigateur (aucune installation) |

## Parcours
| Parcours | Modules | Leçons | Exercices |
|---|---|---|---|
| Débuter de zéro (Python, pour les non-développeurs) | 1 | 12 | 37 |
| Backend — Python, Java, C#, Go | 9 | 114 | 878 |
| Bases de données & SQL | 1 | 15 | 66 |
| Frontend — JS, TS, React, Angular | 7 | 71 | 538 |
| Mobile — Dart, Flutter, Kotlin | 5 | 55 | 445 |
| Systèmes & bas niveau — C, C++, Rust, architecture, OS, mémoire, embarqué | 10 | 70 | 687 |
| Fondamentaux — structures de données, complexité | 2 | 10 | 50 |
| Architecture, réseaux, déploiement | 4 | 13 | 91 |
| DevOps — Docker, Dockerfile, Compose, Docker + SQL, Git, Linux, Bash, CI/CD, Kubernetes, Cloud | 10 | 11 | 209 |
| Cybersécurité & hacking éthique — bases, attaques web, cryptographie, code sûr, réseau, pentest | 6 | 6 | 151 |
| IA & Machine Learning — maths, ML, deep learning, LLM, outils | 5 | 5 | 112 |
| Relier les technologies — carte, communication, bout en bout, piles, technologies d'avenir | 5 | 5 | 58 |

## Règles
- **Tester** exécute les exemples visibles. Cela ne compte pas comme un échec.
- **Soumettre** exécute tous les tests, y compris les tests cachés.
- La solution se débloque après **10 soumissions ratées** sur un exercice. Une soumission identique à la précédente ne compte pas.
- Les indices sont gratuits.
- XP, niveaux, série de jours et objectif quotidien récompensent la régularité.

## Données
La progression est enregistrée par le serveur dans une base **SQLite** : `progression.db`, à côté de `server.py`. Une copie est gardée dans le navigateur au cas où le serveur serait arrêté. On peut aussi exporter et importer la progression depuis le tableau de bord.

## Organisation des fichiers
| Dossier | Contenu |
|---|---|
| `data/*.js` | exercices, un fichier par thème |
| `cours/*.js` | leçons (`RD.lessons(module, [...])`) |
| `biblio/*.js` | fiches de la bibliothèque (`RD.addBiblio({...})`) |
| `js/sqldb.js` | schéma et données des bases SQL d'exemple |
| `js/sim.js` | terminal simulé et laboratoires d'injection |

## Pour les formateurs
`#/selftest` vérifie toutes les solutions de référence contre leurs tests, langage par langage. Les exercices SQL sont aussi vérifiés sur une base enrichie (test caché).

Dernier passage complet :

| Moteur | Résultat |
|---|---|
| Simulations (terminal, fichiers, laboratoires) | 217 / 217 |
| Bash | 12 / 12 |
| Python | 356 / 356 |
| JavaScript | 221 / 221 |
| TypeScript | 221 / 221 |
| Java | 219 / 219 |
| Dart | 146 / 146 (61 exercices sans solution Dart propre) |
| Kotlin, C#, Go, Rust, C, C++ | non vérifiés : compilateurs absents de la machine de test |
