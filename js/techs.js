/* RévisionDev — relations entre technologies, parcours et métiers.
 * Un module appartient à UN parcours (thème), mais une technologie traverse plusieurs parcours : Python sert au backend, à l'IA et à la cybersécurité.
 *   RD.techs    : { id, nom, sigle, couleur, famille, modules (dans l'ordre d'apprentissage), prerequis, ensuite, outils, fiches, bac, quoi, pour }
 *   RD.metiers  : suites de modules pour viser un poste
 *   RD.complements : modules d'autres parcours à suivre en parallèle
 */
(function () {
  RD.familles = [
    ['langage', 'Langages', 'Écrire des programmes'],
    ['interface', 'Interfaces web et mobiles', 'Ce que l\'utilisateur voit'],
    ['donnees', 'Données et serveurs', 'Stocker, exposer, échanger'],
    ['ops', 'Déploiement et exploitation', 'Mettre en ligne et maintenir'],
    ['socle', 'Fondamentaux', 'Ce qui ne se démode pas'],
    ['special', 'Spécialités', 'Sécurité et intelligence artificielle'],
  ];
  const T = (id, nom, sigle, couleur, famille, modules, o) => Object.assign({ id, nom, sigle, couleur, famille, modules, prerequis: [], ensuite: [], outils: [], fiches: [] }, o);
  RD.techs = [
    T('python', 'Python', 'Py', '#3672a4', 'langage', ['debuter', 'debuter-lire', 'debuter-defis', 'py-logic', 'py-lang'], { ensuite: ['sql', 'api', 'algo', 'ia'], fiches: ['langages', 'glossaire'], bac: 'python',
      quoi: 'Un langage lisible, idéal pour commencer, présent partout : scripts, API, données, IA, sécurité.', pour: 'API avec Django ou FastAPI, automatisation, analyse de données, apprentissage automatique.' }),
    T('java', 'Java', 'Ja', '#b4532a', 'langage', ['java-logic', 'java-lang'], { ensuite: ['api', 'sql', 'kotlin'], outils: ['java'], fiches: ['langages'], bac: 'java',
      quoi: 'Un langage typé et orienté objet, pilier de l\'informatique d\'entreprise.', pour: 'Applications bancaires, services Spring Boot, gros systèmes.' }),
    T('csharp', 'C#', 'C#', '#7a3b94', 'langage', ['csharp-logic', 'csharp-lang'], { ensuite: ['api', 'sql'], outils: ['dotnet'], fiches: ['langages'], bac: 'csharp',
      quoi: 'Le langage de la plateforme .NET, proche de Java, très complet.', pour: 'API ASP.NET Core, applications Windows, jeux Unity.' }),
    T('go', 'Go', 'Go', '#0e8aa8', 'langage', ['go-logic', 'go-lang'], { ensuite: ['docker', 'kubernetes', 'api'], outils: ['go'], fiches: ['langages'], bac: 'go',
      quoi: 'Un langage simple et rapide, conçu pour les serveurs et la concurrence.', pour: 'Outils cloud : Docker, Kubernetes et Terraform sont écrits en Go.' }),
    T('javascript', 'JavaScript', 'JS', '#a88a00', 'langage', ['js-logic', 'js-lang'], { ensuite: ['typescript', 'react', 'html'], fiches: ['web', 'langages'], bac: 'javascript',
      quoi: 'Le seul langage que tous les navigateurs exécutent.', pour: 'Pages interactives, serveurs Node.js, applications React ou Vue.' }),
    T('typescript', 'TypeScript', 'TS', '#2f6bb3', 'langage', ['ts-logic', 'ts'], { prerequis: ['javascript'], ensuite: ['react', 'angular'], fiches: ['langages', 'web'], bac: 'typescript',
      quoi: 'JavaScript avec des types : les erreurs apparaissent avant l\'exécution.', pour: 'Tout projet front ou Node.js de taille sérieuse. Obligatoire avec Angular.' }),
    T('kotlin', 'Kotlin', 'Kt', '#8a4fd3', 'langage', ['kotlin-logic', 'kotlin-lang'], { prerequis: ['java'], ensuite: ['api', 'sql'], outils: ['java', 'kotlin'], fiches: ['langages'], bac: 'kotlin',
      quoi: 'Un langage moderne et concis, compatible avec Java.', pour: 'Applications Android natives, services backend.' }),
    T('dart', 'Dart', 'Da', '#0a7c86', 'langage', ['dart-logic', 'dart-lang'], { ensuite: ['flutter'], outils: ['dart'], fiches: ['langages'], bac: 'dart',
      quoi: 'Le langage de Flutter : typé, avec une gestion stricte des valeurs nulles.', pour: 'Applications mobiles, web et bureau avec Flutter.' }),
    T('c', 'C', 'C', '#4a6378', 'langage', ['c-logic', 'c-lang', 'memoire-c'], { ensuite: ['cpp', 'machine', 'rust'], outils: ['gcc'], fiches: ['langages'], bac: 'c',
      quoi: 'Le langage au plus près de la machine : vous gérez vous-même la mémoire.', pour: 'Noyaux, pilotes, microcontrôleurs, bases de tous les autres langages.' }),
    T('cpp', 'C++', 'C+', '#35588c', 'langage', ['cpp-logic', 'cpp-lang'], { prerequis: ['c'], ensuite: ['rust', 'machine'], outils: ['gcc'], fiches: ['langages'], bac: 'cpp',
      quoi: 'C enrichi d\'objets, de modèles et d\'une grande bibliothèque standard.', pour: 'Moteurs de jeu, finance, calcul intensif, logiciels embarqués.' }),
    T('rust', 'Rust', 'Rs', '#9a4a1c', 'langage', ['rust-logic', 'rust-lang'], { prerequis: ['c'], ensuite: ['machine'], outils: ['rust'], fiches: ['langages'], bac: 'rust',
      quoi: 'La vitesse du C avec une mémoire vérifiée par le compilateur.', pour: 'Systèmes, outils en ligne de commande, services exigeants, WebAssembly.' }),

    T('html', 'HTML & CSS', 'H5', '#c4481c', 'interface', ['html-css', 'web-concepts'], { ensuite: ['javascript', 'react'], fiches: ['web'],
      quoi: 'La structure et l\'apparence de toute page web. Vos pages s\'affichent en direct.', pour: 'Sites, e-mails, interfaces d\'applications web.' }),
    T('react', 'React', 'Re', '#0b7f9e', 'interface', ['react'], { prerequis: ['javascript', 'html'], ensuite: ['typescript', 'api'], fiches: ['web'], bac: 'react',
      quoi: 'Une bibliothèque pour bâtir des interfaces à partir de composants.', pour: 'Applications web, et mobiles avec React Native.' }),
    T('angular', 'Angular', 'Ng', '#b3183a', 'interface', ['angular'], { prerequis: ['typescript', 'html'], ensuite: ['api'], fiches: ['web'], bac: 'angular',
      quoi: 'Un cadre complet : composants, services, formulaires, routage, RxJS.', pour: 'Grandes applications d\'entreprise.' }),
    T('flutter', 'Flutter', 'Fl', '#1667b7', 'interface', ['flutter'], { prerequis: ['dart'], ensuite: ['api'], outils: ['dart'], fiches: ['langages'], bac: 'dart',
      quoi: 'Un seul code pour Android, iOS, le web et le bureau.', pour: 'Applications mobiles multiplateformes.' }),

    T('sql', 'SQL', 'SQ', '#0b6e6a', 'donnees', ['sql'], { ensuite: ['api', 'docker'], fiches: ['sql', 'docker-sql'],
      quoi: 'Le langage des bases de données relationnelles, inchangé depuis quarante ans.', pour: 'Toute application qui garde des données, toute analyse.' }),
    T('api', 'API & backend', 'AP', '#27618f', 'donnees', ['backend-concepts', 'api-pratique'], { prerequis: ['python'], ensuite: ['docker', 'cyber'], fiches: ['web', 'securite'], bac: 'python',
      quoi: 'Recevoir une requête, vérifier, traiter, répondre : HTTP, REST, authentification, cache.', pour: 'Le serveur derrière chaque site et chaque application mobile.' }),

    T('git', 'Git', 'Gt', '#bb4425', 'ops', ['git'], { ensuite: ['cicd'], fiches: ['git'],
      quoi: 'L\'historique de votre code, et le travail à plusieurs.', pour: 'Tous les projets, dès le premier jour.' }),
    T('linux', 'Linux & Bash', 'Sh', '#3f4c56', 'ops', ['linux', 'bash'], { ensuite: ['docker', 'reseau'], outils: ['bash'], fiches: ['linux'], bac: 'bash',
      quoi: 'Le terminal et les scripts : la langue des serveurs.', pour: 'Administrer un serveur, automatiser, déployer.' }),
    T('docker', 'Docker', 'Dk', '#1a72c2', 'ops', ['docker-cli', 'dockerfile', 'compose', 'docker-sql'], { prerequis: ['linux'], ensuite: ['kubernetes', 'cicd'], outils: ['docker'], fiches: ['docker', 'docker-sql'],
      quoi: 'Emballer une application avec tout ce qu\'il lui faut pour tourner n\'importe où.', pour: 'Développement local, déploiement, bases de données jetables.' }),
    T('kubernetes', 'Kubernetes', 'K8', '#3358c4', 'ops', ['k8s'], { prerequis: ['docker', 'reseau'], ensuite: ['cicd'], outils: ['kubectl'], fiches: ['docker'],
      quoi: 'Faire tourner des centaines de conteneurs, les réparer et les mettre à jour sans coupure.', pour: 'Applications en production à grande échelle.' }),
    T('cicd', 'CI/CD & Cloud', 'CI', '#5a5fb0', 'ops', ['cicd', 'cloud'], { prerequis: ['git', 'docker'], ensuite: ['kubernetes'], fiches: ['docker', 'git'],
      quoi: 'Tester et livrer automatiquement, sur une infrastructure décrite par du code.', pour: 'GitHub Actions, Nginx, Terraform, services cloud.' }),
    T('reseau', 'Réseaux', 'Rx', '#0c6a99', 'ops', ['reseaux', 'reseau-pratique', 'cyber-reseau'], { ensuite: ['cyber', 'kubernetes'], fiches: ['reseau', 'linux', 'securite'],
      quoi: 'Adresses, sous-réseaux, DNS, TCP, HTTP, pare-feu : comment les machines se parlent.', pour: 'Diagnostiquer une panne, sécuriser un serveur, concevoir une architecture.' }),

    T('algo', 'Structures de données', 'Sd', '#7a3fb0', 'socle', ['ds', 'ds-code', 'ds-avance'], { prerequis: ['python'], ensuite: ['complexite', 'machine'], fiches: ['algo', 'glossaire'], bac: 'python',
      quoi: 'Tableaux, piles, files, dictionnaires, tas, arbres, graphes : comment ranger des données pour les retrouver vite.', pour: 'Code rapide, bases de données, entretiens techniques.' }),
    T('complexite', 'Complexité & performance', 'O(n)', '#5d4bb8', 'socle', ['complexite', 'complexite-code'], { prerequis: ['algo'], ensuite: ['machine', 'sql'], fiches: ['algo'], bac: 'python',
      quoi: 'Prévoir si un programme tiendra avec un million de lignes, et l\'accélérer quand il est trop lent.', pour: 'Passage à l\'échelle, factures cloud, entretiens techniques.' }),
    T('machine', 'Machine & systèmes', 'Ma', '#5b6470', 'socle', ['archi', 'os', 'memoire-c', 'embarque'], { ensuite: ['c', 'rust', 'cyber'], fiches: ['glossaire'], bac: 'python',
      quoi: 'Bits, processeur, mémoire, processus : ce qui se passe sous le capot.', pour: 'Comprendre les performances, l\'embarqué, la sécurité bas niveau.' }),
    T('architecture', 'Architecture & intégration', 'Ar', '#8a6a10', 'socle', ['architecture', 'deploiement', 'technos', 'carte', 'communication', 'bout-en-bout', 'piles', 'avenir'], { prerequis: ['api', 'sql'], ensuite: ['cicd'], fiches: ['web', 'glossaire'],
      quoi: 'Découper une application et relier ses morceaux : front, API, base, files, conteneurs.', pour: 'Concevoir un projet complet et justifier ses choix.' }),

    T('cyber', 'Cybersécurité', 'Se', '#a4262c', 'special', ['cyber-bases', 'cyber-web', 'cyber-crypto', 'cyber-defense', 'cyber-journaux', 'cyber-reseau', 'cyber-pentest'], { prerequis: ['reseau', 'api', 'linux'], fiches: ['reseau', 'securite', 'linux'], bac: 'python',
      quoi: 'Attaquer pour apprendre à défendre, dans des laboratoires simulés.', pour: 'Développer sans failles, tester une application avec autorisation, réagir à un incident.' }),
    T('ia', 'IA & modèles', 'IA', '#b0307a', 'special', ['ia-maths', 'ia-ml', 'ia-dl', 'ia-entrainement', 'ia-llm', 'ia-outils'], { prerequis: ['python'], ensuite: ['api', 'docker'], outils: ['ml'], fiches: ['ia'], bac: 'python',
      quoi: 'Des maths de base jusqu\'à l\'entraînement et la mise en service d\'un modèle.', pour: 'Prédiction, classification, assistants, recherche documentaire.' }),
  ];
  RD.techById = Object.fromEntries(RD.techs.map((t) => [t.id, t]));

  // Modules d'autres parcours, utiles en parallèle de celui-ci.
  RD.complements = {
    debut: ['web-concepts', 'git', 'sql'],
    backend: ['sql', 'api-pratique', 'git', 'docker-sql', 'cyber-defense'],
    data: ['docker-sql', 'py-lang', 'ia-maths', 'backend-concepts'],
    frontend: ['backend-concepts', 'git', 'cyber-web', 'communication'],
    mobile: ['backend-concepts', 'git', 'communication'],
    systemes: ['linux', 'complexite-code', 'ds-code'],
    fonda: ['py-logic', 'archi', 'sql'],
    infra: ['linux', 'cyber-reseau', 'cloud'],
    devops: ['reseaux', 'deploiement', 'cyber-reseau', 'communication'],
    cyber: ['linux', 'reseaux', 'os', 'sql'],
    ia: ['py-lang', 'sql', 'complexite-code', 'docker-cli'],
    liens: ['architecture', 'compose', 'cicd'],
  };

  RD.metiers = [
    { id: 'backend', nom: 'Développement backend', resume: 'Construire les API et les données derrière les applications.', variantes: 'Remplacez Python par Java, C# ou Go : la suite du chemin ne change pas.',
      etapes: ['debuter', 'py-logic', 'py-lang', 'sql', 'git', 'backend-concepts', 'api-pratique', 'ds-code', 'docker-cli', 'compose', 'docker-sql', 'cyber-defense', 'architecture', 'cicd'] },
    { id: 'frontend', nom: 'Développement frontend', resume: 'Créer des interfaces web rapides, accessibles et agréables.', variantes: 'Angular à la place de React si vous visez les grandes entreprises.',
      etapes: ['web-concepts', 'html-css', 'js-logic', 'js-lang', 'git', 'ts', 'react', 'backend-concepts', 'cyber-web', 'communication', 'cicd'] },
    { id: 'fullstack', nom: 'Développement full-stack', resume: 'Mener une application de la maquette à la mise en ligne.',
      etapes: ['html-css', 'js-logic', 'js-lang', 'ts', 'react', 'sql', 'backend-concepts', 'api-pratique', 'git', 'bout-en-bout', 'docker-cli', 'compose', 'cyber-web', 'cicd', 'cloud'] },
    { id: 'mobile', nom: 'Développement mobile', resume: 'Publier des applications Android et iOS.',
      etapes: ['debuter', 'dart-logic', 'dart-lang', 'flutter', 'git', 'backend-concepts', 'sql', 'communication', 'kotlin-logic', 'kotlin-lang'] },
    { id: 'devops', nom: 'DevOps & cloud', resume: 'Automatiser la livraison et faire tourner la production.',
      etapes: ['linux', 'bash', 'git', 'reseaux', 'reseau-pratique', 'docker-cli', 'dockerfile', 'compose', 'docker-sql', 'cicd', 'cloud', 'k8s', 'cyber-reseau', 'go-lang'] },
    { id: 'cyber', nom: 'Cybersécurité', resume: 'Comprendre les attaques, protéger les systèmes, réagir aux incidents.',
      etapes: ['linux', 'reseaux', 'reseau-pratique', 'py-logic', 'web-concepts', 'cyber-bases', 'cyber-web', 'cyber-crypto', 'cyber-defense', 'cyber-journaux', 'cyber-reseau', 'cyber-pentest', 'os', 'memoire-c'] },
    { id: 'ia', nom: 'Données & IA', resume: 'Préparer les données, entraîner des modèles et les mettre en service.',
      etapes: ['debuter', 'py-logic', 'py-lang', 'sql', 'ia-maths', 'ia-ml', 'ia-dl', 'ia-entrainement', 'ia-llm', 'ia-outils', 'git', 'api-pratique', 'docker-cli'] },
    { id: 'systemes', nom: 'Systèmes & embarqué', resume: 'Programmer au plus près du matériel.',
      etapes: ['archi', 'c-logic', 'c-lang', 'memoire-c', 'os', 'cpp-logic', 'cpp-lang', 'embarque', 'rust-logic', 'rust-lang', 'complexite'] },
  ];

  // ---------- relations calculées ----------
  RD.liens = {
    /** Technologies auxquelles un module contribue. */
    techsDuModule: (id) => RD.techs.filter((t) => t.modules.includes(id)),
    /** Technologies présentes dans un parcours, par ordre d'apparition. */
    techsDuParcours(trackId) {
      const out = [];
      RD.modules.filter((m) => m.track === trackId).forEach((m) => this.techsDuModule(m.id).forEach((t) => { if (!out.includes(t)) out.push(t); }));
      return out;
    },
    modulesDe: (t) => t.modules.map((id) => RD.byId[id]).filter(Boolean),
    exercicesDe(t) { return this.modulesDe(t).flatMap((m) => m.exercises); },
    /** Autres modules, hors de la technologie, dont les exercices se font dans son langage. */
    aussiUtilise(t) {
      const langs = { typescript: ['typescript', 'react', 'angular'], sql: ['sql'], linux: ['bash'], html: ['html'] }[t.id] || (t.famille === 'langage' ? [t.id] : []);
      return RD.modules.filter((m) => !t.modules.includes(m.id) && m.exercises.some((e) => langs.includes(e.lang)));
    },
    parcoursDe(t) { return RD.tracks.filter((k) => this.modulesDe(t).some((m) => m.track === k.id) || this.aussiUtilise(t).some((m) => m.track === k.id)); },
    metiersDe(t) { return RD.metiers.filter((j) => j.etapes.some((id) => t.modules.includes(id))); },
  };
})();
