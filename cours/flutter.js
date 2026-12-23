/* Leçons Flutter. ${D} insère un « $ » dans les R`...`. */
(function () {
  const R = String.raw;
  const D = '$';
  RD.lessons('flutter', [
    { t: 'Tout est widget', md: R`
### Le principe
Flutter dessine **lui-même** chaque pixel de l'interface (avec son moteur de rendu), à partir d'un seul code Dart, pour Android, iOS, le web et le bureau. L'interface est un **arbre de widgets** : un widget est une **description immuable** d'une partie de l'écran. Un texte, une marge, une colonne, un bouton, un écran entier : tout est widget.
´´´dart
import 'package:flutter/material.dart';

void main() => runApp(const MonApp());

class MonApp extends StatelessWidget {
  const MonApp({super.key});
  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      title: 'Boutique',
      theme: ThemeData(colorSchemeSeed: Colors.indigo, useMaterial3: true),
      home: Scaffold(
        appBar: AppBar(title: const Text('Nos produits')),
        body: const Center(child: Text('Bienvenue !')),
      ),
    );
  }
}
´´´
- ´build´ renvoie l'arbre de widgets ; Flutter l'appelle chaque fois qu'il faut redessiner.
- On **compose** des petits widgets plutôt que d'hériter de gros widgets.
- ´const´ devant un widget qui ne change jamais permet à Flutter de ne pas le reconstruire.

>? Comme React : **UI = f(état)**. On ne modifie pas un widget affiché ; on change l'état, Flutter rappelle ´build´ et compare le nouvel arbre à l'ancien pour ne mettre à jour que ce qui a changé.

### Les widgets de mise en page
| Widget | Rôle |
|---|---|
| ´Column´ / ´Row´ | empiler verticalement / horizontalement |
| ´Expanded´, ´Flexible´ | partager l'espace restant dans une Row/Column |
| ´Padding´, ´SizedBox´ | marges, espaces et tailles fixes |
| ´Container´ | décoration (couleur, bordure, coins arrondis), taille, marge |
| ´Center´, ´Align´ | positionner un enfant |
| ´Stack´ + ´Positioned´ | superposer |
| ´ListView´, ´GridView´ | listes et grilles défilantes |
| ´Card´, ´ListTile´ | blocs Material prêts à l'emploi |

´´´dart
Row(
  children: [
    const Icon(Icons.shopping_cart),
    const SizedBox(width: 8),
    Expanded(child: Text(produit.nom, overflow: TextOverflow.ellipsis)),
    Text('${D}{produit.prix} €', style: Theme.of(context).textTheme.titleMedium),
  ],
)
´´´

### La règle d'or de la mise en page
> « Les contraintes descendent, les tailles remontent, le parent place l'enfant. »

Chaque parent dit à ses enfants **dans quelles limites** ils peuvent se dimensionner ; chaque enfant choisit sa taille dans ces limites ; le parent le positionne.

>! L'erreur la plus fréquente du débutant : ´RenderFlex overflowed´ (bandes jaunes et noires) ou « unbounded height ». Un texte trop long dans une ´Row´ → l'entourer d'´Expanded´. Une ´ListView´ dans une ´Column´ → l'entourer d'´Expanded´ (une liste veut une hauteur infinie, une colonne lui en propose une infinie : impossible).

>+ Tout est widget, immuable ; ´build´ décrit l'écran pour l'état actuel. Composer de petits widgets, ´const´ dès que possible. ´Row/Column + Expanded´, ´Padding´, ´SizedBox´, ´ListView´. Contraintes vers le bas, tailles vers le haut.
` },

    { t: 'L\'état local : StatefulWidget', md: R`
### Stateless ou Stateful ?
- ´StatelessWidget´ : ne dépend que de ses paramètres (comme les props React).
- ´StatefulWidget´ : possède un **état** qui peut changer pendant que le widget est affiché (case cochée, compteur, onglet sélectionné).
´´´dart
class Compteur extends StatefulWidget {
  const Compteur({super.key, this.depart = 0});
  final int depart;
  @override
  State<Compteur> createState() => _CompteurState();
}

class _CompteurState extends State<Compteur> {
  late int _n;

  @override
  void initState() {
    super.initState();
    _n = widget.depart;            // accès aux paramètres du widget via "widget."
  }

  @override
  Widget build(BuildContext context) {
    return Row(children: [
      Text('$_n'),
      IconButton(
        icon: const Icon(Icons.add),
        onPressed: () => setState(() => _n++),   // modifie l'état ET demande un nouveau build
      ),
    ]);
  }
}
´´´
>! Modifier ´_n´ **sans** ´setState´ ne redessine rien. Et n'appelez jamais ´setState´ dans ´build´ (boucle infinie).

### Le cycle de vie de l'état
| Méthode | Moment | Usage |
|---|---|---|
| ´initState´ | une fois, à la création | initialiser, créer des contrôleurs, s'abonner |
| ´didChangeDependencies´ | après initState et quand un InheritedWidget change | lire le thème, la locale |
| ´build´ | à chaque reconstruction | décrire l'écran (rapide, sans effet de bord) |
| ´didUpdateWidget´ | le parent a fourni de nouveaux paramètres | réagir au changement |
| ´dispose´ | à la destruction | **libérer** : contrôleurs, abonnements, minuteurs |

´´´dart
final _controleur = TextEditingController();
@override
void dispose() {
  _controleur.dispose();     // sinon fuite mémoire
  super.dispose();
}
´´´

### Après un await : mounted
´´´dart
Future<void> _envoyer() async {
  await api.envoyer();
  if (!mounted) return;                 // l'écran a peut-être été fermé pendant l'attente
  ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Envoyé')));
}
´´´

### Les keys
Une ´Key´ aide Flutter à associer le bon état au bon widget quand une liste est réordonnée ou filtrée (exactement comme les ´key´ de React) : ´ValueKey(produit.id)´. Sans clé, l'état d'un élément peut se retrouver sur un autre.

>+ ´StatefulWidget´ + ´State´ ; ´setState´ pour modifier et reconstruire. ´initState´ pour initialiser, ´dispose´ pour libérer. Vérifier ´mounted´ après un ´await´. ´ValueKey(id)´ dans les listes dynamiques.
` },

    { t: 'Listes, formulaires et interactions', md: R`
### Afficher une liste efficace
´´´dart
ListView.builder(
  itemCount: produits.length,
  itemBuilder: (context, i) {
    final p = produits[i];
    return ListTile(
      key: ValueKey(p.id),
      leading: CircleAvatar(child: Text(p.nom[0])),
      title: Text(p.nom),
      subtitle: Text('${D}{p.prix.toStringAsFixed(2)} €'),
      trailing: p.enStock ? null : const Chip(label: Text('Rupture')),
      onTap: () => ouvrir(p),
    );
  },
)
´´´
´ListView.builder´ ne construit **que** les éléments visibles : indispensable pour des listes longues. ´ListView.separated´ ajoute des séparateurs, ´GridView.builder´ fait une grille.

### Formulaires
´´´dart
final _cle = GlobalKey<FormState>();

Form(
  key: _cle,
  child: Column(children: [
    TextFormField(
      decoration: const InputDecoration(labelText: 'E-mail'),
      keyboardType: TextInputType.emailAddress,
      validator: (v) => (v == null || !v.contains('@')) ? 'Adresse invalide' : null,
      onSaved: (v) => _email = v!,
    ),
    FilledButton(
      onPressed: () {
        if (_cle.currentState!.validate()) {   // appelle tous les validator
          _cle.currentState!.save();
          envoyer();
        }
      },
      child: const Text('Valider'),
    ),
  ]),
)
´´´
Un ´validator´ renvoie ´null´ si la valeur est correcte, ou le **message d'erreur** à afficher.

### Réagir aux gestes
Boutons (´ElevatedButton´, ´FilledButton´, ´TextButton´, ´IconButton´ : ´onPressed: null´ les désactive), ´InkWell´ (effet d'onde au toucher), ´GestureDetector´ (tap, double tap, appui long, glissement), ´Dismissible´ (glisser pour supprimer).

### Retours à l'utilisateur
´´´dart
ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Ajouté au panier')));
final ok = await showDialog<bool>(
  context: context,
  builder: (_) => AlertDialog(
    title: const Text('Supprimer ?'),
    actions: [
      TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('Annuler')),
      FilledButton(onPressed: () => Navigator.pop(context, true), child: const Text('Supprimer')),
    ],
  ),
);
´´´

### Adapter à la taille de l'écran
´MediaQuery.sizeOf(context).width´ ou ´LayoutBuilder´ pour choisir une mise en page (liste sur téléphone, grille sur tablette). ´SafeArea´ évite les encoches et barres système.

>+ ´ListView.builder´ pour les listes longues. ´Form´ + ´TextFormField´ + ´validator´ (null = valide) + ´validate()´. Boutons avec ´onPressed´ (null = désactivé). SnackBar et dialogues pour les retours. ´LayoutBuilder´ / ´MediaQuery´ pour s'adapter.
` },

    { t: 'Navigation entre écrans', md: R`
### Navigator : une pile d'écrans
´´´dart
// ouvrir un écran (l'empiler)
Navigator.push(context, MaterialPageRoute(builder: (_) => FicheProduit(produit: p)));
// revenir (dépiler), éventuellement avec un résultat
Navigator.pop(context, 'ajoute');
// attendre le résultat
final resultat = await Navigator.push<String>(context, MaterialPageRoute(builder: (_) => const Choix()));
// remplacer (après une connexion, on ne veut pas revenir à l'écran de login)
Navigator.pushReplacement(context, MaterialPageRoute(builder: (_) => const Accueil()));
´´´
Les données passent par le **constructeur** du nouvel écran.

### go_router : la navigation déclarative
Pour une vraie application (liens profonds, web, redirections selon la connexion), on décrit toutes les routes à un seul endroit :
´´´dart
final routeur = GoRouter(
  redirect: (context, state) => auth.estConnecte ? null : '/connexion',
  routes: [
    GoRoute(path: '/', builder: (_, __) => const Accueil()),
    GoRoute(
      path: '/produits/:id',
      builder: (_, state) => FicheProduit(id: state.pathParameters['id']!),
    ),
    GoRoute(path: '/connexion', builder: (_, __) => const Connexion()),
  ],
);
MaterialApp.router(routerConfig: routeur);
context.go('/produits/42');      // naviguer
context.push('/panier');         // empiler
´´´

### Navigation par onglets
´NavigationBar´ (ou ´BottomNavigationBar´) en bas de l'écran avec un index d'onglet dans l'état ; ´ShellRoute´ / ´StatefulShellRoute´ de go_router pour garder l'état de chaque onglet.

>+ ´Navigator.push / pop / pushReplacement´, données par le constructeur, résultat via ´pop(context, valeur)´. go_router pour les routes nommées, paramètres, liens profonds et redirections.
` },

    { t: 'Gérer l\'état de l\'application', md: R`
### Le problème
´setState´ suffit pour l'état **local** d'un widget. Mais le panier doit être visible dans la barre du haut, l'écran produit et l'écran de paiement. Faire remonter l'état jusqu'au parent commun puis le redescendre à travers dix niveaux devient vite ingérable.

### Les solutions
| Solution | Idée | Quand |
|---|---|---|
| Remonter l'état + callbacks | l'état vit dans le parent commun | petits cas |
| ´InheritedWidget´ | rendre une donnée accessible à tout le sous-arbre (c'est ainsi que fonctionnent ´Theme.of´ et ´MediaQuery.of´) | base des autres solutions |
| **Provider** | InheritedWidget simplifié + ´ChangeNotifier´ | applications simples à moyennes |
| **Riverpod** | fournisseurs déclarés globalement, testables, sans dépendre du ´BuildContext´ | très répandu aujourd'hui |
| **Bloc / Cubit** | événements → états, flux strict et prévisible | grandes équipes, logique complexe |

### Exemple avec Provider
´´´dart
class Panier extends ChangeNotifier {
  final List<Produit> _lignes = [];
  List<Produit> get lignes => List.unmodifiable(_lignes);
  double get total => _lignes.fold(0, (s, p) => s + p.prix);

  void ajouter(Produit p) {
    _lignes.add(p);
    notifyListeners();            // prévient les widgets qui écoutent
  }
}

void main() => runApp(ChangeNotifierProvider(create: (_) => Panier(), child: const MonApp()));

// lire et se reconstruire quand ça change :
final total = context.watch<Panier>().total;
// appeler une action sans s'abonner (dans un onPressed) :
context.read<Panier>().ajouter(p);
´´´

### Exemple avec Riverpod
´´´dart
final produitsProvider = FutureProvider<List<Produit>>((ref) => ref.read(apiProvider).chargerProduits());

class ListeProduits extends ConsumerWidget {
  const ListeProduits({super.key});
  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final asyncProduits = ref.watch(produitsProvider);
    return asyncProduits.when(
      loading: () => const CircularProgressIndicator(),
      error: (e, _) => Text('Erreur : $e'),
      data: (produits) => ListView(children: [for (final p in produits) Text(p.nom)]),
    );
  }
}
´´´

>? Quelle que soit la bibliothèque, les principes sont les mêmes : **séparer** la logique et les données (classes testables sans interface) de l'affichage (widgets) ; garder l'état **immuable** ou notifier explicitement ; gérer les trois états d'une donnée asynchrone (chargement, erreur, données).

>+ ´setState´ pour l'état local ; Provider, Riverpod ou Bloc pour l'état partagé. ´watch´ pour lire et se reconstruire, ´read´ pour déclencher une action. Logique hors des widgets ; chargement / erreur / données toujours gérés.
` },

    { t: 'Données : réseau, JSON et stockage local', md: R`
### Appeler une API
´´´dart
class ApiProduits {
  ApiProduits(this._client);
  final http.Client _client;
  static const _base = 'https://api.boutique.fr';

  Future<List<Produit>> liste() async {
    final rep = await _client
        .get(Uri.parse('$_base/produits'), headers: {'Accept': 'application/json'})
        .timeout(const Duration(seconds: 10));
    if (rep.statusCode != 200) throw ApiException(rep.statusCode);
    final json = jsonDecode(rep.body) as List<dynamic>;
    return json.map((e) => Produit.fromJson(e as Map<String, dynamic>)).toList();
  }
}
´´´
Le client HTTP est **injecté** : en test, on passe un faux client (´MockClient´). Pour des besoins avancés (intercepteurs, annulation), le paquet **dio** est courant.

### Afficher un résultat asynchrone sans bibliothèque
´´´dart
FutureBuilder<List<Produit>>(
  future: _futur,                         // créé dans initState, PAS dans build
  builder: (context, snap) {
    if (snap.connectionState != ConnectionState.done) return const CircularProgressIndicator();
    if (snap.hasError) return Text('Erreur : ${D}{snap.error}');
    return ListeProduits(produits: snap.data!);
  },
)
´´´
>! Créer le ´Future´ directement dans ´build´ (´future: api.liste()´) relance la requête à **chaque** reconstruction. Créez-le une fois dans ´initState´ (ou laissez une bibliothèque d'état gérer le cache).

´StreamBuilder´ fait de même pour un ´Stream´ (chat, base temps réel).

### Stocker sur l'appareil
| Besoin | Outil |
|---|---|
| petites préférences (thème, langue) | ´shared_preferences´ |
| données sensibles (jetons) | ´flutter_secure_storage´ (Keychain iOS, Keystore Android) |
| données structurées, requêtes, hors ligne | **SQLite** via ´sqflite´ ou **Drift** (typé) ; Isar, Hive (NoSQL) |
| fichiers | ´path_provider´ + ´dart:io´ |

Vous connaissez déjà SQL grâce au module Bases de données : c'est exactement le même SQLite qui tourne dans les téléphones.

### Le hors ligne
Une application mobile perd souvent le réseau (métro, avion). Stratégie courante : afficher les données du **cache local** immédiatement, rafraîchir en arrière-plan, mettre en file les modifications faites hors ligne et les synchroniser au retour du réseau.

>+ Client HTTP injecté, ´timeout´, vérifier le code de statut, ´fromJson´. ´FutureBuilder´ avec un Future créé une seule fois. ´shared_preferences´ pour les réglages, ´flutter_secure_storage´ pour les secrets, SQLite (sqflite/Drift) pour les données.
` },

    { t: 'Qualité, performance et publication', md: R`
### Tester
´´´dart
// test unitaire : la logique pure
test('le total du panier additionne les prix', () {
  final panier = Panier()..ajouter(souris)..ajouter(clavier);
  expect(panier.total, closeTo(69.8, 0.001));
});

// test de widget : afficher et interagir sans appareil
testWidgets('le compteur augmente', (tester) async {
  await tester.pumpWidget(const MaterialApp(home: Compteur()));
  await tester.tap(find.byIcon(Icons.add));
  await tester.pump();                           // reconstruire après setState
  expect(find.text('1'), findsOneWidget);
});
´´´
Les **tests d'intégration** (´integration_test´) pilotent l'application complète sur un émulateur.

### Performance
- ´const´ partout où c'est possible : les widgets constants ne sont pas reconstruits.
- Découper les gros ´build´ en petits widgets : seule la partie concernée se reconstruit.
- ´ListView.builder´ pour les longues listes, images redimensionnées (´cacheWidth´), ´cached_network_image´.
- Pas de calcul lourd dans ´build´ ; ´compute´ / ´Isolate.run´ pour les traitements longs.
- **DevTools** Flutter : inspecteur de widgets, onglet Performance (images par seconde, reconstructions).

### Accéder aux fonctions du téléphone
Caméra, géolocalisation, notifications, capteurs : des **plugins** (´camera´, ´geolocator´, ´firebase_messaging´…) qui appellent le code natif (Kotlin/Swift) par des **platform channels**. Les **permissions** se déclarent dans ´AndroidManifest.xml´ et ´Info.plist´ et se demandent à l'exécution.

### Publier
´´´bash
flutter build apk --release          # Android (APK)
flutter build appbundle --release    # Android : format exigé par Google Play
flutter build ipa --release          # iOS (nécessite un Mac et un compte Apple Developer)
flutter build web --release
´´´
Étapes : icône et écran de démarrage, identifiant unique (´com.entreprise.app´), numéro de version (´version: 1.2.0+12´ dans ´pubspec.yaml´ : version visible + numéro de build), **signature** de l'application (clé de signature à conserver précieusement), fiche du store (captures, description, politique de confidentialité), puis revue par Google ou Apple. Des outils comme **fastlane** ou Codemagic automatisent tout cela en CI.

>+ Tests unitaires, de widgets (´pumpWidget´, ´tap´, ´pump´, ´find´) et d'intégration. ´const´, petits widgets, listes ´builder´, DevTools. Plugins + permissions pour le matériel. ´flutter build appbundle / ipa´, signature, versionnement, fiche store.
` },
  ]);
})();
