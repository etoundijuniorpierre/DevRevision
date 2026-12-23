/* Explications des corrigés : langages compilés (QCM et « que affiche »), systèmes, IA, relier les technologies. */
(function () {
  const R = String.raw;
  const D = '$';
  RD.explain({
    // ---------------- C#, Go, Kotlin ----------------
    'csharp-lang:12': R`L'**injection de dépendances** : au lieu de créer lui-même ses dépendances (´new ProduitService()´), le contrôleur les **reçoit** dans son constructeur. Le conteneur d'ASP.NET Core sait quoi fournir grâce à l'enregistrement.

- ´AddScoped´ : une instance par requête HTTP (´AddSingleton´ : une seule pour toute l'application ; ´AddTransient´ : une nouvelle à chaque injection) ;
- **intérêt** : dans un test, on injecte une fausse implémentation de ´IProduitService´.`,
    'csharp-lang:13': R`Les **Minimal APIs** déclarent une route en une ligne : méthode HTTP (´MapGet´), chemin et fonction qui produit la réponse. L'objet renvoyé est **sérialisé en JSON** automatiquement. Idéal pour de petits services ou des microservices.`,
    'csharp-lang:14': R`Un **ORM** (Object-Relational Mapper) fait le lien entre les classes C# et les tables. Avec EF Core, une requête LINQ (´db.Produits.Where(p => p.Prix > 10)´) est **traduite en SQL**, et les **migrations** font évoluer le schéma à partir des classes.

**Attention** : savoir ce que l'ORM génère (et le SQL en général) reste indispensable pour éviter les requêtes lentes (le problème « N+1 »).`,
    'go-lang:2': R`Une fonction Go peut **renvoyer plusieurs valeurs** : ici le quotient (17 / 5 = 3, division entière entre ´int´) et le reste (17 % 5 = 2). ´q, r := …´ les reçoit d'un coup.

C'est aussi le mécanisme des erreurs en Go : ´valeur, err := f()´.`,
    'go-lang:10': R`Le mot-clé ´go´ lance la fonction dans une **goroutine**, une tâche concurrente gérée par le runtime Go (quelques Ko de mémoire, contre environ 1 Mo pour un thread système). L'appelant continue sans attendre.

Pour récupérer des résultats ou synchroniser : les **canaux** (´chan´) et ´sync.WaitGroup´.`,
    'go-lang:13': R`En Go, la visibilité dépend de la **première lettre** du nom : majuscule = exportée (visible hors du paquet), minuscule = privée au paquet. Pas de mot-clé ´public´ ou ´private´ : la règle se voit à la lecture.`,
    'go-lang:14': R`´go build´ produit un **binaire unique**, avec toutes ses dépendances, sans machine virtuelle ni interpréteur. On peut le placer dans une image Docker minimale (´scratch´ ou ´distroless´), de quelques Mo, qui démarre en millisecondes. Docker, Kubernetes et Terraform sont d'ailleurs écrits en Go.`,
    'kotlin-lang:4': R`Dans un gabarit Kotlin, ´$a´ insère une variable et ´${D}{…}´ une **expression**. ´${D}{a + b}´ calcule donc 7, et le texte devient « 3 + 4 = 7 ».

**Piège** : ´$a + $b´ dans le texte affiche bien « 3 + 4 », car le ´+´ est du texte, pas une addition.`,
    'kotlin-lang:9': R`´groupBy { it.first() }´ regroupe les mots par première lettre : ´{c=[chat, chien, cerf], o=[ours]}´. ´mapValues { it.value.size }´ remplace chaque liste par sa taille. La ´Map´ garde l'ordre d'insertion : ´c´ d'abord, car « chat » vient en premier.`,
    'kotlin-lang:16': R`Kotlin Multiplatform compile le même code Kotlin pour la JVM (Android, serveur), en natif (iOS) et en JavaScript ou WebAssembly. On partage la logique (règles métier, accès réseau, données) et on garde des interfaces natives, ou on partage aussi l'interface avec Compose Multiplatform.`,

    // ---------------- Architecture des ordinateurs ----------------
    'archi:1': R`Divisions successives par 2 : le **reste** donne le bit de poids faible, qu'on place **devant** les bits déjà obtenus. 13 → restes 1, 0, 1, 1 → ´"1101"´. Le cas 0 est traité à part, sinon on renverrait une chaîne vide.`,
    'archi:2': R`On lit de gauche à droite : chaque nouveau bit **décale** la valeur d'un rang (× 2) puis s'ajoute. ´"1101"´ → 1 → 3 → 6 → 13. C'est le schéma de Horner, valable dans toutes les bases.`,
    'archi:3': R`Même algorithme en base 16 : le reste (0 à 15) est cherché dans ´"0123456789ABCDEF"´. 255 → F, F.

**Pourquoi l'hexadécimal** : un chiffre hexa = exactement 4 bits. ´FF´ = ´1111 1111´ est un octet, bien plus lisible en mémoire, dans les couleurs CSS ou les adresses MAC.`,
    'archi:6': R`´(n >> (8 * i)) & 0xFF´ isole l'octet numéro i : on décale de 8 × i bits vers la droite, puis le masque ´0xFF´ garde les 8 bits de droite. En **little-endian** (x86, ARM), l'octet de **poids faible** est rangé en premier en mémoire.

**Pourquoi c'est important** : lire un fichier binaire ou un paquet réseau (le réseau utilise le big-endian) avec le mauvais ordre donne des valeurs absurdes.`,
    'archi:8': R`On compte les bits à 1 ; le bit de parité vaut 1 si ce nombre est impair. L'émetteur l'ajoute, le récepteur recalcule : si la parité ne correspond plus, **un** bit a changé en route.

**Limite** : deux bits inversés s'annulent et passent inaperçus. D'où les CRC et les codes correcteurs.`,
    'archi:9': R`On additionne tous les octets et on garde le résultat sur un octet (´% 256´). Le récepteur refait le calcul : une différence révèle une altération.

**Limite** : intervertir deux octets ne change pas la somme. Les protocoles réels utilisent des CRC, et la sécurité des fonctions de hachage cryptographiques.`,
    'archi:17': R`La taille des **registres** et des **adresses** fixe ce que le processeur manipule en une instruction et la mémoire qu'il peut adresser : 2³² octets = 4 Go en 32 bits, contre 16 Eo (exaoctets) en théorie en 64 bits. C'est pourquoi tous les ordinateurs et téléphones actuels sont en 64 bits.`,
    'archi:19': R`Deux philosophies :
- le **CPU** a peu de cœurs puissants, avec de gros caches et de la prédiction de branchement. Il est rapide sur des tâches variées et pleines de décisions ;
- le **GPU** a des milliers de cœurs simples qui appliquent le **même calcul** à beaucoup de données à la fois.

D'où son usage pour l'affichage 3D et l'IA : des produits de matrices massifs.`,

    // ---------------- C, C++, Rust ----------------
    'c-lang:8': R`´p´ contient l'adresse de ´x´, et ´pp´ celle de ´p´. ´*pp´ donne ´p´ ; ´**pp´ donne ce que désigne ´p´, c'est-à-dire ´x´. ´**pp = 8´ modifie donc ´x´.

**Usage** : une fonction qui doit modifier un pointeur de l'appelant (allouer un tableau pour lui) reçoit un pointeur de pointeur.`,
    'c-lang:9': R`´s + 2´ pointe sur ´'c'´ (indice 2). ´*(p + 3)´ avance de 3 caractères : indice 5, soit ´'f'´. Ajouter n à un pointeur avance de **n éléments** du type pointé (ici des ´char´ d'un octet ; pour des ´int´, de 4 octets à chaque fois).

´*(p + 3)´ s'écrit aussi ´p[3]´.`,
    'c-lang:11': R`Une ´enum´ numérote ses constantes à partir de 0, en ajoutant 1 à chaque fois. Une valeur explicite (´VERT = 5´) **relance** la numérotation : ´BLEU´ vaut 6. ´ROUGE´ vaut 0.`,
    'c-lang:13': R`Un ´Makefile´ décrit les **cibles**, leurs **dépendances** et les commandes pour les produire. ´make´ compare les dates des fichiers et ne recompile que ce qui a changé : indispensable dès que le projet a plusieurs fichiers. CMake génère ces fichiers de construction pour chaque plateforme.`,
    'c-lang:14': R`´const char *s´ : un pointeur vers des caractères **constants**. La fonction peut lire la chaîne mais pas la modifier, et le compilateur refuse ´s[0] = 'x'´.

C'est une **promesse documentée et vérifiée**, et elle permet de passer une chaîne littérale sans avertissement. À utiliser pour tout paramètre en lecture seule.`,
    'memoire-c:6': R`En C, les arguments sont passés **par valeur** (copiés). Pour qu'une fonction modifie les variables de l'appelant, on lui passe leurs **adresses** (´&x´, ´&y´), et elle écrit à ces adresses avec ´*a´, ´*b´. L'échange a donc bien lieu : x = 2, y = 1.

Une version ´echanger(int a, int b)´ n'échangerait que ses copies locales.`,
    'memoire-c:20': R`- **statique** (´.a´, ´.lib´) : le code est **copié dans l'exécutable**. Le programme est autonome, mais plus gros, et une correction de sécurité de la bibliothèque impose de tout recompiler ;
- **dynamique** (´.so´, ´.dll´) : chargée **au lancement**, partagée en mémoire entre les programmes et mise à jour séparément. En contrepartie, elle doit être présente et dans une version compatible (« DLL introuvable »).`,
    'cpp-lang:2': R`´+=´ concatène : « Bonjour le monde » fait 16 caractères (´size()´). ´substr(0, 3)´ extrait 3 caractères à partir de l'indice 0 : « Bon ».

´std::string´ gère sa mémoire tout seul, contrairement aux ´char*´ du C.`,
    'cpp-lang:5': R`´std::count_if´ compte les éléments pour lesquels la **lambda** renvoie vrai : 2, 4 et 6 sont pairs, donc 3. ´[](int x) { … }´ est une fonction anonyme (´[]´ : elle ne capture aucune variable), et ´auto´ laisse le compilateur déduire le type du résultat.`,
    'cpp-lang:10': R`Gérer la mémoire à la main est une source majeure de bugs : **fuite** (oubli de ´delete´), **double libération** (plantage), **pointeur pendant** (utilisation après ´delete´), sans compter les exceptions qui sautent le ´delete´.

Le **RAII** confie la ressource à un objet qui la libère dans son destructeur, automatiquement en fin de portée. ´vector´, ´string´ et ´unique_ptr´ appliquent ce principe.`,
    'cpp-lang:11': R`Une file d'attente est **FIFO** (premier entré, premier sorti). ´std::queue´ offre exactement ´push´ (à la fin), ´front´ et ´pop´ (au début). Elle s'appuie sur ´std::deque´, efficace aux deux bouts.

**Piège** : ´std::vector´ serait lent pour retirer au début, car tout est décalé (O(n)).`,
    'cpp-lang:13': R`Le C++ domine là où la **performance** et le contrôle du matériel comptent : moteurs de jeux (Unreal), navigateurs (Chrome, Firefox), bases de données, logiciels de calcul, finance haute fréquence, systèmes embarqués.`,
    'rust-lang:10': R`´impl Compte´ ajoute des méthodes à la structure. ´&mut self´ signifie que ´deposer´ **emprunte le compte en écriture**, d'où ´let mut c´ obligatoire. Le solde passe de 10 à 15.

**À retenir** : en Rust, toute variable est immuable par défaut. Il faut annoncer ´mut´ pour pouvoir la modifier.`,
    'rust-lang:11': R`Un **trait** déclare des méthodes que des types peuvent implémenter, comme une interface. ´impl Display for Point´ rend un ´Point´ affichable avec ´println!("{}", p)´.

Les traits servent aussi de **contraintes génériques** : ´fn afficher<T: Display>(x: T)´ accepte tout type affichable.`,
    'rust-lang:12': R`Les **durées de vie** indiquent au compilateur combien de temps une référence reste valide. Il **refuse de compiler** un code où une référence survivrait à sa donnée (le pointeur « pendant » du C). Ces bugs mémoire sont éliminés à la compilation, sans ramasse-miettes.

La plupart du temps, elles sont **déduites** : on n'écrit ´'a´ que dans les cas ambigus.`,
    'rust-lang:13': R`´cargo´ est l'outil unique de l'écosystème Rust :
- ´cargo new´ crée un projet ;
- ´cargo build´ / ´cargo run´ compilent et exécutent ;
- ´cargo add´ ajoute une dépendance depuis crates.io ;
- ´cargo test´ lance les tests ; ´cargo doc´ génère la documentation.

Un outillage uniforme, dans tous les projets Rust.`,
    'rust-lang:14': R`´unsafe´ ne désactive pas le contrôle du compilateur. Il autorise quelques opérations supplémentaires qu'il ne peut pas vérifier : déréférencer un pointeur brut, appeler du C, accéder à une variable globale modifiable.

**Bonne pratique** : isoler ces blocs dans une petite fonction bien documentée, derrière une interface **sûre**. Tout le reste du code garde les garanties de Rust.`,

    // ---------------- Systèmes d'exploitation et embarqué ----------------
    'os:2': R`On trie les durées par ordre croissant. Chaque processus attend la somme des durées de ceux qui passent avant lui ; ´t´ cumule ce temps écoulé.

**Plus court d'abord (SJF)** minimise le temps d'attente moyen : les processus courts n'attendent pas derrière un long. **Risque** : un long processus peut attendre indéfiniment (famine) si les courts continuent d'arriver.`,
    'os:4': R`Avec des pages de taille fixe (souvent 4 Ko), une adresse virtuelle se découpe en **numéro de page** (division entière) et **décalage** dans la page (reste). La table des pages traduit le numéro de page en cadre physique, et le décalage reste identique.

Avec une taille en puissance de 2, ce sont simplement les bits de poids fort et de poids faible de l'adresse.`,
    'os:6': R`On simule la mémoire comme une **file** : une page absente provoque un défaut ; si la mémoire est pleine, on retire la page **chargée la première** (´pop(0)´), puis on ajoute la nouvelle. Une page déjà présente ne change rien.

FIFO est simple, mais peut retirer une page très utilisée simplement parce qu'elle est ancienne.`,
    'os:7': R`**LRU** retire la page **la moins récemment utilisée**. La liste est rangée de la moins récente (début) à la plus récente (fin). À chaque accès, la page est **remise à la fin** (retirée puis ajoutée). En cas de défaut avec une mémoire pleine, on retire la première.

LRU suit mieux la réalité des programmes (une page utilisée récemment le sera probablement encore), d'où, en général, moins de défauts que FIFO.`,
    'os:13': R`- un **processus** a son propre espace mémoire, **isolé** : le plantage de l'un n'affecte pas les autres, mais ils communiquent difficilement (tubes, sockets) ;
- les **threads** d'un processus **partagent** la mémoire : ils sont légers et communiquent facilement, mais il faut synchroniser leurs accès (verrous), sinon on a des **conditions de course**.

Un navigateur isole chaque onglet dans un processus, pour la sécurité et la stabilité.`,
    'os:14': R`Chaque processus croit disposer d'un grand espace d'adresses rien qu'à lui. Le processeur (MMU) et le système traduisent ces adresses vers la mémoire physique. Résultat :
- **isolation** : un processus ne peut pas lire la mémoire d'un autre ;
- **simplicité** : chaque programme est compilé comme s'il était seul ;
- **swap** : les pages peu utilisées peuvent aller sur le disque.`,
    'os:16': R`Un **pilote** traduit les opérations standard du système (lire, écrire, configurer) en commandes propres à un matériel précis (registres, interruptions). Le reste du système et les applications utilisent ainsi n'importe quelle carte réseau ou imprimante de la même façon.

S'exécutant souvent dans le noyau, un pilote bogué peut faire planter toute la machine.`,
    'os:17': R`1. le **firmware** (UEFI/BIOS) teste le matériel et trouve le disque de démarrage ;
2. le **chargeur de démarrage** (GRUB, Windows Boot Manager) charge le noyau ;
3. le **noyau** initialise la mémoire, les pilotes et les systèmes de fichiers ;
4. le **premier processus** (systemd, PID 1) lance les services, puis la session utilisateur.

Comprendre cette chaîne aide à diagnostiquer une machine qui ne démarre plus.`,
    'embarque:2': R`Un microcontrôleur a très peu de mémoire (quelques Ko à quelques Mo) et pas de système d'exploitation complet. Le **C** domine (contrôle total, aucun surcoût), le **C++** apporte l'abstraction (Arduino), **Rust** apporte la sûreté mémoire sans surcoût, et **MicroPython** permet de prototyper rapidement sur des cartes plus puissantes (ESP32, RP2040).`,
    'embarque:4': R`Le **CAN** (convertisseur analogique-numérique, ADC) échantillonne la tension et la convertit en entier. Sur 12 bits, 0 V donne 0 et 3,3 V donne 4095. On retrouve la tension par ´valeur × 3,3 / 4095´, puis la température grâce à la formule du capteur.

La **résolution** (nombre de bits) fixe la précision : 3,3 V / 4096 ≈ 0,8 mV par pas.`,

    // ---------------- IA : mathématiques ----------------
    'ia-maths:2': R`La **médiane** est la valeur du milieu des données triées. Avec un nombre pair de valeurs, c'est la moyenne des deux du milieu.

**Pourquoi elle compte** : elle résiste aux valeurs extrêmes. Avec des salaires de 2 000, 2 100 et 50 000 €, la moyenne (18 033) ne décrit personne, la médiane (2 100) si.`,
    'ia-maths:3': R`La **variance** mesure la dispersion autour de la moyenne : on calcule la moyenne, puis la moyenne des **carrés des écarts**. Les carrés empêchent les écarts positifs et négatifs de s'annuler, et pèsent davantage les grands écarts.

**Remarque** : divisé par n (population). La variance d'échantillon divise par n - 1.`,
    'ia-maths:4': R`L'**écart-type** est la racine de la variance : il s'exprime dans la **même unité** que les données (des euros, pas des euros²), ce qui le rend interprétable. Pour une loi normale, environ 68 % des valeurs sont à moins d'un écart-type de la moyenne, et 95 % à moins de deux.`,
    'ia-maths:7': R`Le **score z** ´(v - moyenne) / écart-type´ dit à combien d'écarts-types une valeur se trouve de la moyenne. Au-delà de 2 (en valeur absolue), elle est inhabituelle.

La garde ´et and …´ évite une division par zéro quand toutes les valeurs sont égales (écart-type nul). Repérer les valeurs aberrantes est une étape clé du **nettoyage** des données avant l'entraînement.`,
    'ia-maths:11': R`Le **produit scalaire** multiplie les composantes deux à deux et additionne. ´zip(a, b)´ parcourt les deux vecteurs en parallèle.

C'est le cœur de l'IA : un neurone calcule un produit scalaire (poids · entrées), un produit de matrices en est une grande collection, et l'attention des Transformers compare des vecteurs par produit scalaire.`,
    'ia-maths:12': R`La **norme** (longueur) d'un vecteur est la racine de la somme des carrés de ses composantes : Pythagore en n dimensions. ´** 0.5´ calcule la racine carrée. (3, 4) a pour norme 5.`,
    'ia-maths:13': R`La **distance euclidienne** est la norme de la différence des deux vecteurs. Elle sert aux k plus proches voisins, aux k-moyennes et à la recherche de documents similaires.

**Piège** : les variables doivent être à la **même échelle**, sinon une variable en euros écrase une variable en années (d'où la normalisation).`,
    'ia-maths:14': R`La **distance de Manhattan** additionne les écarts absolus sur chaque axe, comme un trajet dans un quadrillage de rues. Elle est moins sensible qu'Euclide à un seul grand écart, et souvent utilisée en grande dimension.`,
    'ia-maths:15': R`La **similarité cosinus** = produit scalaire divisé par le produit des normes. Elle mesure l'**angle** entre deux vecteurs, indépendamment de leur longueur : deux textes sur le même sujet, l'un long et l'autre court, restent similaires.

C'est la mesure standard pour comparer des **embeddings**, à la base de la recherche sémantique et du RAG.`,
    'ia-maths:16': R`Chaque élément du résultat est le **produit scalaire** d'une ligne de la matrice avec le vecteur. Une matrice de m lignes transforme un vecteur de n composantes en un vecteur de m composantes.

C'est exactement ce que fait une **couche dense** d'un réseau de neurones : chaque ligne contient les poids d'un neurone.`,
    'ia-maths:17': R`´zip(*m)´ regroupe les éléments de même position de chaque ligne : les colonnes deviennent des lignes. La transposée intervient partout en algèbre linéaire, par exemple ´Xᵀ X´ en régression ou ´Q Kᵀ´ dans l'attention.`,

    // ---------------- IA : machine learning ----------------
    'ia-ml:4': R`Un modèle linéaire prédit ´a·x + b´ : ´a´ (pente) et ´b´ (ordonnée à l'origine) sont les **paramètres** appris pendant l'entraînement. Prédire, c'est simplement appliquer la formule à chaque nouvelle entrée.`,
    'ia-ml:5': R`L'**erreur quadratique moyenne** élève chaque erreur au carré avant d'en faire la moyenne : une erreur de 10 compte 100 fois plus qu'une erreur de 1. Elle pénalise fortement les grosses erreurs et sert de **fonction de perte** pour entraîner les régressions (elle est dérivable).

Son défaut : elle s'exprime en unité au carré. Sa racine, la RMSE, revient à l'unité d'origine.`,
    'ia-ml:6': R`La **MAE** fait la moyenne des écarts absolus. Elle s'interprète directement (« en moyenne, on se trompe de 12 000 € ») et est moins sensible aux valeurs aberrantes que la MSE.`,
    'ia-ml:7': R`Le **R²** compare l'erreur du modèle (´ss_res´) à celle d'un modèle naïf qui prédirait toujours la moyenne (´ss_tot´) :
- 1 : prédictions parfaites ;
- 0 : pas mieux que la moyenne ;
- négatif : pire que la moyenne.

C'est la « part de la variance expliquée » par le modèle.`,
    'ia-ml:9': R`L'**exactitude** est la proportion de bonnes réponses. Simple et parlante, mais **trompeuse** quand les classes sont déséquilibrées (voir l'exercice sur la fraude).`,
    'ia-ml:10': R`La **matrice de confusion** croise la réalité et la prédiction :
- **VP** : malade prédit malade ; **VN** : sain prédit sain ;
- **FP** (fausse alerte) : sain prédit malade ;
- **FN** (cas manqué) : malade prédit sain.

Toutes les métriques de classification (précision, rappel, F1) se calculent à partir de ces quatre nombres. Selon le domaine, un FN (maladie manquée) peut coûter bien plus qu'un FP.`,
    'ia-ml:12': R`- **précision** = VP / (VP + FP) : parmi les alertes, combien sont justes ;
- **rappel** = VP / (VP + FN) : parmi les vrais cas, combien sont trouvés ;
- **F1** = leur moyenne **harmonique**, qui est faible dès que l'une des deux l'est.

Les gardes ´if … else 0´ évitent les divisions par zéro quand le modèle ne prédit jamais « positif ».`,
    'ia-ml:13': R`La **perte logistique** mesure la qualité des **probabilités** prédites. Si la vraie classe est 1, la perte est ´-ln(p)´ : faible quand p est proche de 1, **très grande** quand le modèle était sûr de lui et s'est trompé (p proche de 0). On en fait la moyenne.

C'est la perte minimisée par la régression logistique et la plupart des réseaux de classification (entropie croisée).`,
    'ia-ml:15': R`L'étape d'**affectation** des k-moyennes : pour chaque point, on calcule la distance (au carré, suffisant pour comparer) à chaque centre, et on garde l'indice du plus proche. ´d.index(min(d))´ renvoie le premier en cas d'égalité.

L'algorithme alterne ensuite : recalculer chaque centre comme la moyenne de ses points, réaffecter, et ainsi de suite jusqu'à stabilité.`,
    'ia-ml:19': R`L'**impureté de Gini** vaut ´1 - Σ pᵢ²´ :
- un groupe d'une seule classe donne 1 - 1 = 0 (pur) ;
- 50/50 entre deux classes donne 1 - 0,5 = 0,5.

Un **arbre de décision** choisit, à chaque nœud, la question qui fait le plus baisser l'impureté des groupes obtenus.`,
    'ia-ml:20': R`L'**entropie** ´-Σ pᵢ log₂ pᵢ´ mesure l'incertitude en bits : 0 pour un groupe pur, 1 bit pour deux classes à 50/50. Comme Gini, elle sert à choisir les questions d'un arbre (gain d'information).

Le ´+ 0.0´ transforme un éventuel ´-0.0´ en ´0.0´ pour l'affichage.`,
    'ia-ml:21': R`Le **vote majoritaire** combine plusieurs modèles : la prédiction la plus fréquente l'emporte, l'égalité étant départagée par la plus petite valeur (clé ´(-compte, valeur)´).

Des modèles qui se trompent **différemment** se corrigent mutuellement. C'est le principe des forêts aléatoires.`,
    'ia-ml:26': R`Avec 99 % de transactions normales, répondre toujours « normal » donne 99 % d'exactitude… et ne détecte **aucune** fraude (rappel = 0). Il faut regarder le **rappel** (fraudes trouvées), la **précision** (alertes justes) et le F1, et rééquilibrer l'apprentissage (pondérer la classe rare, sur-échantillonner, ajuster le seuil de décision).`,

    // ---------------- IA : deep learning ----------------
    'ia-dl:1': R`La **sigmoïde** ´1 / (1 + e⁻ˣ)´ transforme n'importe quel réel en un nombre entre 0 et 1 : 0 donne 0,5, un grand positif tend vers 1, un grand négatif vers 0. On l'utilise en sortie d'un classifieur binaire pour obtenir une probabilité.

**Limite** : pour des valeurs extrêmes, sa pente devient quasi nulle, ce qui ralentit l'apprentissage des réseaux profonds (d'où ReLU dans les couches cachées).`,
    'ia-dl:3': R`**ReLU** garde les valeurs positives et met les négatives à 0. Très simple à calculer, sa pente vaut 1 pour x > 0, ce qui évite l'affaiblissement des gradients dans les réseaux profonds. C'est l'activation par défaut des couches cachées.`,
    'ia-dl:5': R`Un **neurone artificiel** :
1. fait une somme pondérée de ses entrées (produit scalaire poids · entrées) ;
2. ajoute un **biais** (qui décale le seuil de décision) ;
3. applique une **activation** (ici la sigmoïde).

Un réseau n'est qu'un grand nombre de ces neurones organisés en couches. L'entraînement ajuste les poids et les biais.`,
    'ia-dl:8': R`Le noyau **glisse** sur le signal : à chaque position i, on fait le produit scalaire du noyau avec le morceau de signal qu'il recouvre. Il y a ´len(signal) - k + 1´ positions complètes.

Un noyau ´[-1, 1]´ détecte les **variations**. Dans un CNN, les noyaux ne sont pas fixés à la main : ils sont **appris**, et détectent bords, textures puis formes.`,
    'ia-dl:9': R`Le **max pooling** résume chaque fenêtre par sa valeur maximale : les données sont réduites (moins de calculs) en gardant les signaux les plus forts, et le réseau devient tolérant à de petits décalages. ´range(0, n, taille)´ donne le début de chaque fenêtre ; la dernière peut être plus courte.`,
    'ia-dl:13': R`La composition de fonctions linéaires est **encore linéaire** : sans activation, 100 couches équivalent à une seule, incapable de séparer des données non linéaires (le XOR, des images). La non-linéarité entre les couches permet au réseau d'approcher des fonctions arbitrairement complexes.`,
    'ia-dl:14': R`Les **CNN** appliquent de petits filtres **partagés** sur toute l'image : un même détecteur de bord fonctionne partout dans l'image. Il y a beaucoup moins de paramètres qu'une couche dense sur des millions de pixels, et la structure spatiale (pixels voisins liés) est respectée.`,
    'ia-dl:17': R`Entraîner un réseau, c'est surtout faire des **produits de matrices** énormes, faits de millions d'opérations identiques et indépendantes. Le GPU les exécute en parallèle sur des milliers de cœurs, des dizaines de fois plus vite qu'un CPU. Les TPU et NPU sont des puces spécialisées dans le même but.`,
    'ia-dl:18': R`À chaque étape d'entraînement, le **dropout** désactive au hasard une partie des neurones (par exemple 20 %). Le réseau ne peut pas compter sur un neurone particulier et apprend des représentations **redondantes et robustes**. C'est une régularisation contre le **surapprentissage**.

Il est désactivé lors de l'utilisation réelle (´model.eval()´).`,

    // ---------------- IA : LLM ----------------
    'ia-llm:2': R`Le **sac de mots** représente un texte par le compte de chaque mot, en oubliant l'ordre. Simple, mais efficace pour classer des textes (spam, sentiment) avec un modèle classique.

**Limite** : « le chien mord l'homme » et « l'homme mord le chien » ont la même représentation.`,
    'ia-llm:3': R`Un **n-gramme** est une suite de n mots consécutifs. On glisse une fenêtre de n mots sur le texte : il y a ´len(mots) - n + 1´ positions.

Les premiers modèles de langage prédisaient le mot suivant à partir des n - 1 précédents, en comptant les n-grammes d'un grand corpus. Les Transformers ont remplacé cette fenêtre fixe par l'attention sur tout le contexte.`,
    'ia-llm:4': R`**BPE** (Byte Pair Encoding) construit le vocabulaire des LLM : on part des caractères et on **fusionne** à chaque étape la paire de symboles la plus fréquente. Cette étape compte toutes les paires adjacentes de chaque mot, puis choisit la plus fréquente (la plus petite alphabétiquement en cas d'égalité).

Résultat : les mots courants deviennent un seul **jeton**, les mots rares sont découpés en morceaux. Aucun mot n'est jamais « inconnu ».`,
    'ia-llm:5': R`La **fréquence d'un terme** (TF) est le nombre d'occurrences du mot divisé par le nombre de mots du document, ce qui normalise par la longueur. Combinée à l'IDF (rareté du mot dans l'ensemble des documents), elle forme **TF-IDF** : un mot fréquent dans ce document mais rare ailleurs le caractérise bien. C'était la base des moteurs de recherche avant les embeddings.`,
    'ia-llm:8': R`On trie les **indices** selon leur score décroissant (clé ´(-score, indice)´) et on garde les k premiers. En génération, le modèle tire ensuite le prochain jeton **seulement parmi ces k candidats**, ce qui évite les mots absurdes tout en gardant de la variété. Avec k = 1, c'est la génération « gloutonne », déterministe.`,
    'ia-llm:21': R`Les données de santé sont des données **sensibles** au sens du RGPD. Les envoyer à un service externe exige :
- une base légale ;
- un contrat de sous-traitance précisant que les données ne servent pas à l'entraînement ;
- un hébergement certifié pour les données de santé ;
- la **minimisation** (n'envoyer que le nécessaire) et la **pseudonymisation** (retirer noms et identifiants).

Sinon, on utilise un modèle hébergé en interne.`,
    'ia-llm:22': R`L'AI Act classe les systèmes d'IA par **niveau de risque** :
- **interdits** : notation sociale, manipulation… ;
- **haut risque** (recrutement, crédit, santé, éducation) : gestion des risques, qualité des données, documentation, supervision humaine ;
- **risque limité** : obligation de transparence (dire qu'on parle à une IA, signaler les contenus générés) ;
- **risque minimal** : libre.

Un développeur doit savoir dans quelle catégorie tombe son produit.`,
    'ia-llm:25': R`C'est un compromis :
- **local** : confidentialité totale (rien ne sort), fonctionnement hors ligne, coût prévisible à gros volume, mais matériel à fournir, maintenance, et qualité souvent inférieure aux meilleurs modèles ;
- **API** : les modèles les plus performants, sans infrastructure, mais un coût par jeton et des données qui sortent (sous contrat).

On choisit selon la sensibilité des données, le volume et la qualité requise.`,
    'ia-llm:26': R`Un modèle **multimodal** relie plusieurs types de données dans un même espace de représentation : décrire une image, répondre à une question sur un graphique, transcrire et résumer un audio, générer une image à partir d'un texte. Les grands modèles actuels acceptent généralement texte et images en entrée.`,

    // ---------------- IA : outils ----------------
    'ia-outils:5': R`´df["pays"] == "FR"´ produit une **série de booléens** (un par ligne), et ´df[masque]´ garde les lignes où le masque est vrai. On combine plusieurs conditions avec ´&´ et ´|´, chacune entre parenthèses : ´df[(df.pays == "FR") & (df.montant > 100)]´. C'est l'équivalent du ´WHERE´ en SQL.`,
    'ia-outils:9': R`Une **fuite de données** se produit quand une information du jeu de test influence l'entraînement. Normaliser **avant** de découper utilise la moyenne de toutes les données, test compris, et rend les scores trop optimistes.

Le ´Pipeline´ garantit que ´fit´ n'apprend la normalisation que sur les données d'entraînement, à chaque pli de validation croisée, puis l'applique telle quelle au test.`,
    'ia-outils:14': R`Le découpage train/test, l'initialisation des poids et le mélange des données sont **aléatoires**. Fixer la graine rend les résultats **reproductibles** : on peut comparer deux versions d'un modèle en sachant que la différence vient du changement, et non du hasard. (Pour mesurer la variabilité réelle, on fait ensuite plusieurs graines.)`,
    'ia-outils:15': R`Les métiers de la donnée se répartissent ainsi :
- **data analyst** : répond aux questions métier (SQL, tableaux de bord) ;
- **data scientist** : construit des modèles ;
- **ML engineer** : met ces modèles en production (API, surveillance, réentraînement) ;
- **data engineer** : construit les pipelines qui alimentent tout le monde ;
- **AI engineer** : intègre les LLM dans des produits (RAG, agents, évaluation).`,

    // ---------------- Relier les technologies ----------------
    'carte:2': R`La différence clé est l'**inversion de contrôle** :
- avec une **bibliothèque**, c'est votre code qui l'appelle quand il en a besoin ;
- un **framework** fournit le squelette de l'application et appelle **votre** code aux bons moments (un contrôleur Spring, un composant Angular).

Le **langage** est l'outil d'écriture des deux.`,
    'carte:5': R`- **natif** (Swift, Kotlin) : la meilleure intégration et les meilleures performances, mais deux applications à écrire et maintenir ;
- **multiplateforme** (Flutter, React Native, Kotlin Multiplatform) : un code partagé, moins cher, généralement suffisant.

Le choix dépend du budget, des compétences de l'équipe et des fonctions natives nécessaires.`,
    'carte:7': R`Redis garde ses données **en mémoire** : des lectures en microsecondes. Il **complète** la base principale pour ce qui doit être très rapide ou temporaire : cache, sessions, compteurs de limitation de débit, classements, files de tâches simples.

La base relationnelle reste la **source de vérité** durable.`,
    'carte:8': R`nginx est le point d'entrée unique :
- il sert les fichiers du front (rapide, sans solliciter l'API) ;
- il termine HTTPS (l'API reçoit du HTTP simple en interne) ;
- il relaie ´/api´ vers le backend et peut **répartir** la charge entre plusieurs instances.

L'API n'est jamais exposée directement.`,
    'communication:4': R`Le frontend envoie exactement ce genre de requête : méthode ´POST´, en-tête ´Content-Type: application/json´ et corps JSON. Tester l'API avec ´curl´ permet de vérifier le backend **indépendamment** de l'interface, et de savoir de quel côté se trouve un bug.`,
    'communication:8': R`Une **migration** est un script versionné qui fait évoluer le schéma (ajouter une colonne, un index), avec un numéro d'ordre. L'outil sait lesquelles ont déjà été appliquées sur chaque base et applique les manquantes au déploiement. Toutes les bases (développement, test, production) restent ainsi alignées sur le code, sans modification manuelle risquée.`,
    'communication:10': R`Avec REST, chaque ressource a sa route, et un écran peut demander plusieurs appels, ou recevoir trop de données. Avec **GraphQL**, le client décrit **exactement** les champs voulus, même sur plusieurs objets liés, en une seule requête. C'est utile quand le web et le mobile ont des besoins différents.

En contrepartie, la mise en cache et le contrôle du coût des requêtes sont plus complexes côté serveur.`,
    'communication:11': R`gRPC échange des messages **binaires** compacts (Protocol Buffers) sur HTTP/2, plus rapides que du JSON. Un fichier ´.proto´ définit le **contrat**, et le code client et serveur est **généré** pour chaque langage : un service Go et un service Java se parlent sans erreur de format. C'est idéal entre microservices internes, moins adapté au navigateur.`,
    'communication:15': R`Le code ne contient **aucune** adresse ni mot de passe. Il lit sa configuration dans l'environnement (´DATABASE_URL´). Le même code (et la même image Docker) tourne en développement, en test et en production, seules les variables changent : c'est le principe des applications « 12 facteurs ». Les secrets ne sont ainsi jamais dans Git.`,
    'bout-en-bout:3': R`Le **reverse proxy** (ou le répartiteur de charge du cloud) est le premier composant à recevoir la requête : il termine HTTPS, applique les limites de débit, puis choisit une instance de l'API disponible. L'API, elle, n'est jamais exposée directement.`,
    'bout-en-bout:7': R`Envoyer un e-mail est lent et peut échouer : on ne le fait pas pendant la requête de l'utilisateur. L'API publie un **événement** (« commande créée ») dans une **file de messages** (RabbitMQ, Kafka, Redis, SQS) et répond tout de suite. Un service séparé consomme l'événement et envoie l'e-mail, en réessayant si besoin.

**Bénéfices** : réponse rapide, découplage, et aucune perte si le service d'e-mails est momentanément indisponible.`,
    'piles:3': R`Avec un petit budget, il faut un **code partagé** :
- **Flutter** : un seul code Dart pour iOS, Android et le web ;
- ou **React** (web) et **React Native** (mobile) : on partage la logique TypeScript.

Dans les deux cas, une API commune (REST ou GraphQL) fournit les données.`,
    'piles:4': R`2 Go par mois tient sur un ordinateur portable : pas besoin d'infrastructure « big data ». Python avec pandas (ou DuckDB, qui interroge des fichiers en SQL très rapidement) dans des notebooks pour l'analyse, ou un outil de **BI** si les utilisateurs veulent construire leurs graphiques eux-mêmes.

**Leçon** : choisir l'outil proportionné au volume réel.`,
    'piles:7': R`Un **moteur de jeu** fournit le rendu 3D, la physique, le son, les entrées, l'éditeur de scènes et l'export multiplateforme. On ne réécrit pas cela soi-même. Unity (C#) est très répandu, Unreal (C++) vise le haut de gamme graphique, Godot est libre et léger.`,
    'piles:8': R`À 50 000 événements par seconde, il faut une architecture de **flux** :
- **Kafka** encaisse et conserve les événements de façon durable et distribuée ;
- des traitements de flux (Flink, Spark Streaming, ou des services Go/Java) les agrègent en continu ;
- un **entrepôt analytique en colonnes** (ClickHouse, BigQuery) permet de les interroger rapidement.

Une base relationnelle classique saturerait.`,
    'avenir:1': R`Les frameworks changent tous les quelques années, les fondamentaux restent : logique, structures de données, complexité, SQL, réseau, sécurité, tests, et surtout la **capacité d'apprendre** une nouvelle technologie en s'appuyant sur ces bases. C'est l'objectif de tout ce parcours.`,
    'avenir:3': R`TypeScript ajoute des **types** à JavaScript : l'éditeur et le compilateur détectent les erreurs (propriété mal nommée, mauvais argument) **avant** l'exécution, et l'autocomplétion devient fiable. Sur un grand projet en équipe, c'est un gain énorme de maintenabilité. Il se compile en JavaScript standard et tourne donc partout.`,
    'avenir:4': R`**Cloud native** désigne des applications conçues pour l'infrastructure élastique du cloud :
- conteneurisées, avec une configuration externe ;
- **sans état** (n'importe quelle instance peut répondre, donc on peut en ajouter ou en retirer) ;
- observables (journaux, métriques, traces) ;
- déployées en continu, avec une infrastructure décrite en code.`,
    'avenir:7': R`SQL a plus de 50 ans et reste incontournable : toutes les applications ont des données relationnelles, et l'analyse moderne (entrepôts de données, DuckDB, BigQuery) se fait aussi en SQL. C'est une langue commune aux développeurs, analystes et data scientists. Même les ORM et les LLM génèrent du SQL qu'il faut savoir lire.`,
    'avenir:8': R`Le code est un travail d'équipe au service d'un besoin. Comprendre le **métier**, expliquer clairement un choix technique, écrire une bonne description de pull request, demander de l'aide au bon moment et relire avec bienveillance : ces compétences font la différence entre un bon codeur et un développeur sur qui l'équipe compte.`,
    'avenir:10': R`Rester à jour ne veut pas dire tout suivre :
- un **socle** solide ;
- **quelques sources** fiables (documentation officielle, notes de version) ;
- de la **pratique** sur de petits projets ;
- **expliquer** ou contribuer, ce qui consolide ce qu'on sait.

Apprendre régulièrement, par petites doses, est plus durable que des sprints épuisants.`,
  });
})();
