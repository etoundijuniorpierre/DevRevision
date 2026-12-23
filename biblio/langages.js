/* Bibliothèque — aide-mémoire des langages (Python, Java, JavaScript/TypeScript, Dart) et de leurs outils. */
(function () {
  const R = String.raw;
  const I = (t, quand, code, note, lang) => ({ t, quand, code, note, lang });
  RD.addBiblio({
    id: 'langages', titre: 'Langages — équivalences et outils', icone: '🧰', lang: 'text',
    resume: 'La même opération en Python, Java, JavaScript/TypeScript et Dart, plus les commandes pip, Maven/Gradle, npm et Flutter.',
    intro: R`Les langages se ressemblent plus qu'on ne le croit : une variable, une boucle, une liste, un dictionnaire existent partout, seule l'écriture change. Cette fiche met les écritures **côte à côte** pour passer d'un langage à l'autre.`,
    groupes: [
      { titre: 'Bases', items: [
        I('Afficher', 'Écrire dans la console.', R`Python : print("Bonjour", nom)
Java   : System.out.println("Bonjour " + nom);
JS/TS  : console.log("Bonjour", nom);
Dart   : print('Bonjour $nom');`),
        I('Variables et constantes', 'Stocker une valeur.', R`Python : age = 30                      (pas de constante : convention MAJUSCULES)
Java   : int age = 30;   var nom = "Ana";   final int MAX = 10;
JS     : let age = 30;   const MAX = 10;   (jamais var)
TS     : let age: number = 30;
Dart   : var age = 30;   final nom = 'Ana';   const max = 10;`),
        I('Texte avec variables (interpolation)', 'Construire un message.', R`Python : f"{nom} a {age} ans"
Java   : nom + " a " + age + " ans"     ou  String.format("%s a %d ans", nom, age)
JS/TS  : ${'`'}${'$'}{nom} a ${'$'}{age} ans${'`'}      (gabarit entre accents graves)
Dart   : '$nom a ${'$'}{age + 1} ans'`, R`En JavaScript, le gabarit s'écrit entre accents graves avec ´$´ suivi de ´{expression}´.`),
        I('Conditions', 'Choisir selon une valeur.', R`Python : if x > 0: ... elif x == 0: ... else: ...
Java   : if (x > 0) { } else if (x == 0) { } else { }
JS/TS  : if (x > 0) { } else if (x === 0) { } else { }      (=== : égalité stricte)
Dart   : if (x > 0) { } else if (x == 0) { } else { }
Ternaire : Python  a if cond else b   |  autres  cond ? a : b`),
        I('Boucles', 'Répéter.', R`Python : for i in range(5):   for x in liste:   while cond:
Java   : for (int i = 0; i < 5; i++)   for (String x : liste)   while (cond)
JS/TS  : for (let i = 0; i < 5; i++)   for (const x of liste)   while (cond)
Dart   : for (var i = 0; i < 5; i++)   for (final x in liste)   while (cond)`, R`JS : ´for...of´ parcourt les **valeurs** ; ´for...in´ parcourt les **clés** (à éviter sur les tableaux).`),
        I('Fonctions', 'Regrouper du code réutilisable.', R`Python : def somme(a, b=0): return a + b
Java   : static int somme(int a, int b) { return a + b; }
JS     : function somme(a, b = 0) { return a + b; }     const somme = (a, b) => a + b;
TS     : function somme(a: number, b = 0): number { return a + b; }
Dart   : int somme(int a, [int b = 0]) => a + b;`),
        I('Absence de valeur', 'Gérer « pas de valeur ».', R`Python : None            if x is None:
Java   : null            Optional<String> o = Optional.ofNullable(x); o.orElse("défaut")
JS/TS  : null, undefined x ?? "défaut"    x?.nom
Dart   : null            String? x;   x ?? 'défaut'   x?.length   x!  (affirme non null)`),
        I('Erreurs (exceptions)', 'Réagir à un problème.', R`Python : try: ... except ValueError as e: ... finally: ...     raise ValueError("msg")
Java   : try { } catch (IOException e) { } finally { }             throw new IllegalArgumentException("msg");
JS/TS  : try { } catch (e) { } finally { }                         throw new Error("msg");
Dart   : try { } on FormatException catch (e) { } finally { }      throw ArgumentError('msg');`),
      ] },
      { titre: 'Listes (tableaux)', items: [
        I('Créer, ajouter, longueur', 'Gérer une collection ordonnée.', R`Python : l = [1, 2]; l.append(3); len(l); l[-1]
Java   : List<Integer> l = new ArrayList<>(List.of(1, 2)); l.add(3); l.size(); l.get(l.size()-1)
JS/TS  : const l = [1, 2]; l.push(3); l.length; l.at(-1)
Dart   : final l = [1, 2]; l.add(3); l.length; l.last`),
        I('Transformer, filtrer, réduire', 'Traiter tous les éléments.', R`Python : [x * 2 for x in l if x > 1]      sum(l)
Java   : l.stream().filter(x -> x > 1).map(x -> x * 2).toList()     l.stream().mapToInt(x -> x).sum()
JS/TS  : l.filter(x => x > 1).map(x => x * 2)                 l.reduce((a, x) => a + x, 0)
Dart   : l.where((x) => x > 1).map((x) => x * 2).toList()     l.fold(0, (a, x) => a + x)`),
        I('Trier', 'Ordonner une liste.', R`Python : sorted(l)   sorted(personnes, key=lambda p: p.age, reverse=True)
Java   : l.sort(null);   personnes.sort(Comparator.comparing(Personne::age).reversed());
JS/TS  : [...l].sort((a, b) => a - b)     (sans comparateur, tri alphabétique : [10, 9].sort() → [10, 9] !)
Dart   : l.sort();   personnes.sort((a, b) => b.age.compareTo(a.age));`),
        I('Chercher', 'Trouver un élément.', R`Python : x in l    l.index(x)    next((p for p in l if p.age > 18), None)
Java   : l.contains(x)  l.indexOf(x)  l.stream().filter(p -> p.age() > 18).findFirst()
JS/TS  : l.includes(x)  l.indexOf(x)  l.find(p => p.age > 18)    l.some(...) / l.every(...)
Dart   : l.contains(x)  l.indexOf(x)  l.firstWhere((p) => p.age > 18, orElse: () => null)`),
        I('Découper, copier', 'Sous-liste, copie indépendante.', R`Python : l[1:3]    l.copy()    l[::-1] (inversée)
Java   : l.subList(1, 3)    new ArrayList<>(l)
JS/TS  : l.slice(1, 3)      [...l]      [...l].reverse()
Dart   : l.sublist(1, 3)    [...l]      l.reversed.toList()`),
      ] },
      { titre: 'Dictionnaires (tables associatives) et ensembles', items: [
        I('Dictionnaire', 'Associer une clé à une valeur.', R`Python : d = {"a": 1}; d["b"] = 2; d.get("z", 0); "a" in d; for k, v in d.items():
Java   : Map<String, Integer> d = new HashMap<>(); d.put("b", 2); d.getOrDefault("z", 0); d.containsKey("a");
         for (var e : d.entrySet()) e.getKey(), e.getValue()
JS/TS  : const d = new Map(); d.set("b", 2); d.get("z") ?? 0; d.has("a"); for (const [k, v] of d)
         (ou objet : const o = { a: 1 }; Object.entries(o))
Dart   : final d = {'a': 1}; d['b'] = 2; d['z'] ?? 0; d.containsKey('a'); d.forEach((k, v) {});`),
        I('Compter des occurrences', 'Fréquence des mots, des lettres.', R`Python : from collections import Counter; Counter(mots).most_common(3)
Java   : d.merge(mot, 1, Integer::sum);
JS/TS  : d.set(mot, (d.get(mot) ?? 0) + 1);
Dart   : d.update(mot, (n) => n + 1, ifAbsent: () => 1);`),
        I('Ensemble (sans doublons)', 'Éléments uniques, test d\'appartenance rapide.', R`Python : s = set(l); s.add(x); a & b (inter), a | b (union), a - b
Java   : Set<Integer> s = new HashSet<>(l); s.retainAll(autre);
JS/TS  : const s = new Set(l); s.has(x); [...new Set(l)] (dédoublonner)
Dart   : final s = l.toSet(); s.intersection(b); s.union(b);`),
      ] },
      { titre: 'Objets et classes', items: [
        I('Classe simple', 'Modéliser une entité.', R`Python : @dataclass
         class Point: x: int; y: int = 0
Java   : record Point(int x, int y) {}            (Java 16+, immuable)
TS     : class Point { constructor(public x: number, public y = 0) {} }
Dart   : class Point { final int x, y; const Point(this.x, [this.y = 0]); }`),
        I('Héritage et interface', 'Partager un comportement.', R`Python : class Chien(Animal): def crier(self): return "Wouf"
Java   : interface Animal { String crier(); }   class Chien implements Animal { public String crier() { return "Wouf"; } }
TS     : interface Animal { crier(): string }   class Chien implements Animal { crier() { return "Wouf"; } }
Dart   : abstract class Animal { String crier(); }   class Chien implements Animal { @override String crier() => 'Wouf'; }`),
        I('Égalité de deux objets', 'Comparer par contenu, pas par adresse.', R`Python : == appelle __eq__ (automatique avec @dataclass)          is : même objet
Java   : equals() + hashCode() (automatiques avec record)          == : même référence
JS/TS  : === compare les références : {a:1} === {a:1} → false ; comparer les champs
Dart   : redéfinir operator == et hashCode (ou package equatable)`),
      ] },
      { titre: 'Asynchrone', items: [
        I('Attendre un résultat (réseau, fichier)', 'Ne pas bloquer le programme.', R`Python : async def charger(): r = await client.get(url)        asyncio.run(charger())
Java   : CompletableFuture.supplyAsync(() -> appel()).thenApply(r -> ...).join();
JS/TS  : async function charger() { const r = await fetch(url); return r.json(); }
Dart   : Future<String> charger() async { final r = await http.get(uri); return r.body; }`),
        I('En parallèle', 'Lancer plusieurs appels en même temps.', R`Python : await asyncio.gather(a(), b())
Java   : CompletableFuture.allOf(fa, fb).join();
JS/TS  : await Promise.all([a(), b()])
Dart   : await Future.wait([a(), b()])`),
      ] },
      { titre: 'Outils et gestionnaires de paquets', items: [
        I('Python : environnement et paquets', 'Isoler les dépendances d\'un projet.', R`python -m venv .venv
source .venv/bin/activate          # Windows : .venv\Scripts\activate
pip install requests
pip install -r requirements.txt
pip freeze > requirements.txt
python -m pytest`, R`Un **environnement virtuel** par projet : sinon les versions des projets entrent en conflit.`, 'bash'),
        I('Java : Maven et Gradle', 'Compiler, tester, empaqueter.', R`mvn clean package         # compile, teste, produit target/*.jar
mvn test
mvn spring-boot:run
./gradlew build
./gradlew test
java -jar target/app.jar`, '', 'bash'),
        I('JavaScript / TypeScript : npm', 'Dépendances et scripts d\'un projet Node.', R`npm init -y
npm install express            # dépendance
npm install -D typescript      # dépendance de développement
npm ci                         # installation exacte depuis package-lock.json (CI)
npm run build                  # script défini dans package.json
npx tsc --init
npm outdated ; npm audit`, R`Versionnez ´package-lock.json´, jamais ´node_modules´.`, 'bash'),
        I('Angular et React : démarrer un projet', 'Créer une application front.', R`npm create vite@latest mon-app -- --template react-ts
npm install ; npm run dev
npm install -g @angular/cli
ng new mon-app ; ng serve
ng generate component produits/liste`, '', 'bash'),
        I('Flutter / Dart', 'Projet mobile.', R`flutter doctor                 # vérifier l'installation
flutter create mon_app
flutter pub add http
flutter run                    # lancer sur l'émulateur / l'appareil
flutter test
flutter build apk --release
dart format . ; dart analyze`, '', 'bash'),
      ] },
    ],
  });
})();
