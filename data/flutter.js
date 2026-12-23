(function () {
  const R = String.raw;
  RD.module({
    id: 'flutter', track: 'mobile', title: 'Flutter — Widgets, état, navigation, déploiement',
    intro: 'Les concepts Flutter à connaître pour concevoir une application mobile : widgets, état, mise en page, navigation, asynchrone, gestion d\'état, architecture et publication. Le module Dart contient les exercices de code ; ici, des questions pour vérifier la compréhension. Pour pratiquer l\'interface, créez un projet avec `flutter create mon_app`.',
    cours: R`
## Tout est widget
Une application Flutter est un **arbre de widgets** immuables. À chaque changement, Flutter reconstruit les widgets concernés (méthode ´build´) puis met à jour efficacement le rendu (arbres *Element* et *RenderObject*).
´´´dart
void main() => runApp(const MonApp());

class MonApp extends StatelessWidget {
  const MonApp({super.key});
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Démo',
      home: Scaffold(
        appBar: AppBar(title: const Text('Accueil')),
        body: const Center(child: Text('Bonjour')),
      ),
    );
  }
}
´´´

## Stateless ou Stateful
- ´StatelessWidget´ : n'affiche que ses paramètres (immuables).
- ´StatefulWidget´ + ´State<T>´ : garde un état qui peut changer. On le modifie **dans** ´setState(() { … })´ pour demander une reconstruction.
´´´dart
class Compteur extends StatefulWidget {
  const Compteur({super.key});
  @override
  State<Compteur> createState() => _CompteurState();
}
class _CompteurState extends State<Compteur> {
  int n = 0;
  @override
  Widget build(BuildContext context) =>
      ElevatedButton(onPressed: () => setState(() => n++), child: Text('Clics : $n'));
}
´´´
Cycle de vie de ´State´ : ´initState´ (une fois : abonnements, contrôleurs) → ´didChangeDependencies´ → ´build´ (souvent) → ´didUpdateWidget´ → ´dispose´ (libérer contrôleurs, abonnements, timers).

## Mise en page
| Widget | Rôle |
|---|---|
| ´Row´ / ´Column´ | aligner horizontalement / verticalement (´mainAxisAlignment´, ´crossAxisAlignment´) |
| ´Expanded´ / ´Flexible´ | partager l'espace restant dans un Row/Column |
| ´Stack´ + ´Positioned´ | superposer |
| ´Container´, ´Padding´, ´SizedBox´, ´Center´, ´Align´ | taille, marges, alignement |
| ´ListView.builder´ | liste défilante **paresseuse** (seuls les éléments visibles sont construits) |
| ´GridView´, ´Wrap´ | grilles, retour à la ligne |
Règle d'or : « les contraintes descendent, les tailles remontent, le parent place l'enfant ».

## Navigation
´´´dart
Navigator.push(context, MaterialPageRoute(builder: (_) => DetailPage(id: 3)));
Navigator.pop(context, resultat);
´´´
Pour une navigation déclarative (URL, deep links) : **go_router** (´context.go('/produits/3')´).

## Asynchrone
´FutureBuilder´ (une requête) et ´StreamBuilder´ (flux) reconstruisent selon ´snapshot.connectionState´, ´hasData´, ´hasError´. Ne créez pas le ´Future´ dans ´build´ (il serait relancé à chaque reconstruction) : créez-le dans ´initState´.

## Gestion d'état
´setState´ (local) → ´InheritedWidget´ (base) → **Provider**, **Riverpod**, **BLoC/Cubit** (flux d'événements → états), GetX… Principe : séparer l'**état** et la **logique** de l'interface, et ne reconstruire que ce qui dépend de l'état modifié.

## Architecture type
´presentation´ (widgets, contrôleurs) → ´domain´ (entités, cas d'usage) → ´data´ (dépôts, API avec ´http´/´dio´, stockage local avec ´shared_preferences´, ´sqflite´, ´hive´). Sérialisation JSON : ´fromJson´/´toJson´ (souvent générés avec ´json_serializable´).

## Outils et publication
´flutter doctor´ (diagnostic), ´flutter run´ (hot reload ´r´, hot restart ´R´), ´flutter test´, ´flutter analyze´, ´flutter pub add paquet´.
Build : ´flutter build apk´ / ´appbundle´ (Play Store, AAB), ´flutter build ipa´ (App Store, nécessite macOS + Xcode), ´flutter build web´. Signature, numéro de version ´version: 1.2.0+5´ dans ´pubspec.yaml´ (nom + numéro de build), flavors pour dev/prod.
`,
    exercises: [
      { title: 'Stateless ou Stateful', lvl: 1, q: 'Un widget affiche une case à cocher dont l\'état change quand on la touche, sans gestionnaire d\'état externe. Quel type de widget ?', opts: ['StatelessWidget', 'StatefulWidget', 'InheritedWidget', 'RenderObject'], ans: 1,
        explain: 'L\'état local (cochée ou non) vit dans l\'objet ´State´ et se modifie avec ´setState´.' },
      { title: 'setState', lvl: 1, q: 'Que se passe-t-il si on modifie une variable d\'état **sans** appeler ´setState´ ?', opts: ['L\'application plante', 'La valeur change mais l\'écran n\'est pas reconstruit', 'Flutter appelle setState automatiquement', 'La variable est remise à zéro'], ans: 1,
        explain: '´setState´ marque le widget comme « sale » pour qu\'il soit reconstruit à la prochaine frame.' },
      { title: 'Où initialiser', lvl: 2, q: 'Où créer un ´TextEditingController´ ou un abonnement à un Stream dans un StatefulWidget ?', opts: ['Dans ´build´', 'Dans ´initState´, et les libérer dans ´dispose´', 'Dans le constructeur du widget', 'Dans ´main´'], ans: 1,
        explain: '´build´ peut être appelé des dizaines de fois par seconde ; ´initState´ une seule fois. Oublier ´dispose´ provoque des fuites mémoire.' },
      { title: 'Le mot-clé const', lvl: 2, q: 'Pourquoi écrire ´const Text(\'Titre\')´ quand c\'est possible ?', opts: ['Pour que le texte soit en gras', 'L\'instance est créée à la compilation et réutilisée : Flutter peut éviter de la reconstruire', 'C\'est obligatoire', 'Pour la traduction'], ans: 1,
        explain: 'Un petit gain de performance gratuit ; l\'analyseur le suggère (´prefer_const_constructors´).' },
      { title: 'Row et Column', lvl: 1, q: 'Dans une ´Column´, quelle propriété centre les enfants **verticalement** ?', opts: ['´crossAxisAlignment: CrossAxisAlignment.center´', '´mainAxisAlignment: MainAxisAlignment.center´', '´alignment: Alignment.center´', '´verticalDirection´'], ans: 1,
        explain: 'L\'axe principal d\'une Column est vertical ; celui d\'une Row est horizontal.' },
      { title: 'Débordement', lvl: 2, q: 'Une ´Row´ contient un long ´Text´ et affiche des rayures jaunes et noires (*overflow*). Correction la plus courante ?', opts: ['Mettre le Text dans ´Expanded´ (ou ´Flexible´)', 'Augmenter la taille de police', 'Utiliser ´Stack´', 'Ajouter ´const´'], ans: 0,
        explain: '´Expanded´ contraint le texte à l\'espace restant ; on peut ajouter ´overflow: TextOverflow.ellipsis´.' },
      { title: 'Listes longues', lvl: 2, q: 'Pour afficher 10 000 éléments, quel widget choisir ?', opts: ['´Column´ dans un ´SingleChildScrollView´', '´ListView.builder´', '´Stack´', '´Wrap´'], ans: 1,
        explain: '´ListView.builder´ ne construit que les éléments visibles (paresseux), comme un RecyclerView.' },
      { title: 'Superposer', lvl: 1, q: 'Quel widget permet de placer un badge par-dessus une image ?', opts: ['Row', 'Column', 'Stack (avec Positioned)', 'Expanded'], ans: 2, explain: 'Les enfants d\'un ´Stack´ sont empilés dans l\'ordre de la liste.' },
      { title: 'Contraintes', lvl: 3, q: 'Quelle est la règle de mise en page de Flutter ?', opts: ['Les enfants choisissent librement leur taille et leur position', 'Les contraintes descendent, les tailles remontent, le parent positionne l\'enfant', 'Tout est en pixels absolus', 'Le CSS de la plateforme s\'applique'], ans: 1,
        explain: 'Un enfant ne peut pas être plus grand que les contraintes reçues ; c\'est pourquoi ´width: 500´ peut être ignoré dans un parent étroit.' },
      { title: 'Navigation', lvl: 1, q: 'Comment revenir à l\'écran précédent en renvoyant une valeur ?', opts: ['´Navigator.push(context, valeur)´', '´Navigator.pop(context, valeur)´', '´runApp(valeur)´', '´setState(valeur)´'], ans: 1,
        explain: 'L\'écran appelant récupère la valeur avec ´final r = await Navigator.push(...)´.' },
      { title: 'Routage déclaratif', lvl: 2, q: 'Quel paquet est recommandé pour un routage par URL, avec deep links et paramètres de chemin ?', opts: ['go_router', 'http', 'provider', 'shared_preferences'], ans: 0,
        explain: 'Exemple : ´GoRoute(path: \'/produits/:id\', builder: ...)´ et ´context.go(\'/produits/3\')´.' },
      { title: 'FutureBuilder', lvl: 2, q: 'Pourquoi ne faut-il pas écrire ´FutureBuilder(future: api.charger(), ...)´ directement dans ´build´ ?', opts: ['C\'est une erreur de syntaxe', 'La requête serait relancée à chaque reconstruction du widget', 'FutureBuilder n\'accepte pas de méthode', 'Ça bloque le thread UI'], ans: 1,
        explain: 'Stockez le Future dans un champ initialisé dans ´initState´.' },
      { title: 'États d\'un snapshot', lvl: 2, q: 'Dans un ´FutureBuilder´, que tester pour afficher un indicateur de chargement ?', opts: ['´snapshot.hasData´', '´snapshot.connectionState == ConnectionState.waiting´', '´snapshot.data == 0´', '´context.mounted´'], ans: 1,
        explain: 'Puis ´snapshot.hasError´ → message d\'erreur, sinon ´snapshot.data!´.' },
      { title: 'BuildContext', lvl: 2, q: 'Que représente ´BuildContext´ ?', opts: ['Le thread de rendu', 'La position du widget dans l\'arbre : il permet de remonter vers les ancêtres (Theme.of, Navigator.of, providers…)', 'Les variables globales', 'La configuration du projet'], ans: 1,
        explain: 'Après un ´await´, vérifiez ´if (!context.mounted) return;´ avant d\'utiliser le contexte.' },
      { title: 'Keys', lvl: 3, q: 'Quand une ´Key´ (ex. ´ValueKey(item.id)´) est-elle nécessaire ?', opts: ['Toujours', 'Quand des widgets **avec état** du même type sont réordonnés, ajoutés ou supprimés dans une liste', 'Jamais avec Material', 'Uniquement pour les tests'], ans: 1,
        explain: 'Sans clé, Flutter associe les états par position : l\'état d\'un élément peut se retrouver sur un autre (même principe que ´key´ en React).' },
      { title: 'Provider', lvl: 2, q: 'Avec Provider, quelle différence entre ´context.watch<T>()´ et ´context.read<T>()´ ?', opts: ['Aucune', '´watch´ abonne le widget (reconstruit à chaque ´notifyListeners´) ; ´read´ lit une fois sans s\'abonner (dans un callback)', '´read´ est asynchrone', '´watch´ ne marche qu\'en dehors de build'], ans: 1,
        explain: 'Utilisez ´read´ dans ´onPressed´ (ex. ´context.read<Panier>().ajouter(p)´) et ´watch´ dans ´build´.' },
      { title: 'BLoC', lvl: 3, q: 'Quel est le principe du pattern BLoC ?', opts: ['Le widget modifie directement la base de données', 'L\'interface envoie des **événements**, le bloc les traite et émet des **états** que l\'interface affiche', 'Tout l\'état est global et mutable', 'C\'est un framework de tests'], ans: 1,
        explain: 'Un ´Cubit´ est une version simplifiée : des méthodes appellent ´emit(nouvelEtat)´.' },
      { title: 'Riverpod', lvl: 3, q: 'Quel avantage Riverpod apporte-t-il par rapport à Provider ?', opts: ['Il ne dépend pas de BuildContext, détecte plus d\'erreurs à la compilation et facilite les tests et l\'override des dépendances', 'Il remplace Dart', 'Il est réservé au web', 'Il n\'a pas de notion de dépendances'], ans: 0,
        explain: 'Les providers sont déclarés globalement mais l\'état vit dans un ´ProviderScope´.' },
      { title: 'Hot reload', lvl: 1, q: 'Quelle différence entre *hot reload* et *hot restart* ?', opts: ['Aucune', 'Hot reload injecte le nouveau code en **gardant l\'état** ; hot restart relance l\'application (état perdu)', 'Hot restart est plus rapide', 'Hot reload recompile en natif'], ans: 1,
        explain: 'Un changement dans ´main´ ou ´initState´ nécessite souvent un hot restart.' },
      { title: 'Thread UI', lvl: 3, q: 'Un calcul lourd (analyse d\'un gros JSON) fait saccader l\'interface. Solution ?', opts: ['Le mettre dans ´build´', 'L\'exécuter dans un **isolate** (´Isolate.run´ ou ´compute´)', 'Ajouter ´async´ à la fonction suffit', 'Augmenter les FPS'], ans: 1,
        explain: '´async´ n\'est pas du parallélisme : le code tourne sur le même thread. Un isolate a sa propre mémoire et son propre thread.' },
      { title: 'Appels HTTP', lvl: 2, q: 'Où placer le code qui appelle l\'API REST ?', opts: ['Dans la méthode ´build´ du widget', 'Dans une classe **dépôt** (repository) / service, appelée par la couche d\'état', 'Dans ´main.dart´', 'Dans ´pubspec.yaml´'], ans: 1,
        explain: 'L\'interface ne connaît pas la source des données : on peut remplacer l\'API par un faux dépôt dans les tests.' },
      { title: 'Stockage local', lvl: 1, q: 'Pour mémoriser une préférence simple (thème sombre activé), le plus adapté est :', opts: ['sqflite', 'shared_preferences', 'un fichier JSON sur un serveur', 'une variable globale'], ans: 1,
        explain: 'Pour des données structurées volumineuses : sqflite/drift (SQL) ou hive/isar (NoSQL). Pour des secrets : flutter_secure_storage.' },
      { title: 'pubspec.yaml', lvl: 1, q: 'Quel est le rôle de ´pubspec.yaml´ ?', opts: ['Le code principal', 'Déclarer le nom, la version, les dépendances et les ressources (assets, polices) du projet', 'Configurer Android uniquement', 'Les tests'], ans: 1,
        explain: '´flutter pub get´ installe les dépendances ; ´pubspec.lock´ fige les versions exactes.' },
      { title: 'Version de l\'application', lvl: 2, kind: 'text', q: 'Dans ´pubspec.yaml´, on lit ´version: 2.3.1+17´. Quel est le **numéro de build** (versionCode Android) ?', code: 'version: 2.3.1+17', codeLang: 'yaml',
        ans: ['17'], explain: '´2.3.1´ est le nom de version affiché ; ´17´ est le numéro de build, qui doit augmenter à chaque publication sur les stores.' },
      { title: 'Publier sur le Play Store', lvl: 2, q: 'Quel format faut-il envoyer sur le Google Play Store ?', opts: ['´flutter build apk --debug´', '´flutter build appbundle´ (fichier .aab signé)', '´flutter build web´', '´flutter run --release´'], ans: 1,
        explain: 'Le Play Store génère ensuite des APK optimisés par appareil. La clé de signature (keystore) doit être conservée précieusement.' },
      { title: 'Publier sur l\'App Store', lvl: 2, q: 'Que faut-il pour publier une application iOS ?', opts: ['Uniquement Windows', 'Un Mac avec Xcode et un compte Apple Developer (payant)', 'Rien de plus qu\'Android', 'Un serveur Linux'], ans: 1,
        explain: '´flutter build ipa´ puis envoi via Xcode ou Transporter, puis TestFlight pour les tests.' },
      { title: 'Tests Flutter', lvl: 2, q: 'Associez le bon type de test : vérifier qu\'un appui sur « + » affiche « 1 » à l\'écran, sans appareil réel.', opts: ['Test unitaire', 'Test de widget (´testWidgets´, ´tester.tap´, ´find.text´)', 'Test d\'intégration sur appareil', 'Test de charge'], ans: 1,
        explain: 'Pyramide : nombreux tests unitaires (logique), tests de widgets (interface isolée), quelques tests d\'intégration (parcours complet).' },
      { title: 'Plateformes', lvl: 1, q: 'Depuis une même base de code, Flutter peut cibler :', opts: ['Android', 'iOS', 'Web', 'Windows, macOS, Linux'], ans: [0, 1, 2, 3],
        explain: 'Le rendu est assuré par le moteur de Flutter (Impeller/Skia), pas par les composants natifs de la plateforme.' },
      { title: 'Thème', lvl: 1, q: 'Comment lire la couleur principale du thème dans un widget ?', opts: ['´Colors.primary´', '´Theme.of(context).colorScheme.primary´', '´MaterialApp.color´', '´context.color´'], ans: 1,
        explain: 'Définissez ´theme´ et ´darkTheme´ dans ´MaterialApp´ (Material 3 : ´ColorScheme.fromSeed´).' },
      { title: 'Formulaires', lvl: 2, q: 'Comment valider tous les champs d\'un ´Form´ avant l\'envoi ?', opts: ['Lire chaque TextField à la main', 'Donner une ´GlobalKey<FormState>´ au Form et appeler ´_formKey.currentState!.validate()´', 'Utiliser setState', 'Le faire côté serveur seulement'], ans: 1,
        explain: 'Chaque ´TextFormField´ reçoit un ´validator: (v) => v!.isEmpty ? \'Obligatoire\' : null´.' },
      { title: 'Ordre du cycle de vie', lvl: 3, kind: 'text', q: 'Dans quel ordre ces méthodes de ´State´ sont-elles appelées pour un widget qui apparaît puis disparaît ? (lettres sans espace)', code: 'A. build\nB. dispose\nC. initState\nD. didChangeDependencies', codeLang: 'text',
        ans: ['CDAB', 'C D A B', 'C, D, A, B'], explain: '´initState´ → ´didChangeDependencies´ → ´build´ (puis éventuellement de nombreux ´build´) → ´dispose´.' },
    ],
  });
})();
