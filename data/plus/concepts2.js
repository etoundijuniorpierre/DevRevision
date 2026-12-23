/* Web, backend, architecture et mise en service : appliquer les idées, pas seulement les reconnaître. */
(function () {
  const R = String.raw;
  const { q, t, fn, file, out, cmd } = RD.dsl;

  // ===================================================================== Web
  RD.extend('web-concepts', [
    fn('specificite-calcul', 3, 'Calculer une spécificité', 'Renvoyez `[identifiants, classes, balises]` pour un sélecteur simple (balises, `.classe`, `#id`, séparés ou non par des espaces ; `*` ne compte pas).', 'specificite', 's:str -> int[]',
      [[['#menu .lien a'], [1, 1, 1]], [['ul li'], [0, 0, 2]], [['a.actif.grand'], [0, 2, 1]], [['*'], [0, 0, 0]]],
      R`
import re
return [len(re.findall(r"#[\w-]+", s)), len(re.findall(r"\.[\w-]+", s)), len(re.findall(r"(?:^|\s)[a-zA-Z][\w-]*", s))]`, 'On compare d\'abord les identifiants, puis les classes, puis les balises. Restez aux classes : tout reste facile à remplacer.'),
    fn('contraste', 3, 'Un texte est-il lisible ?', 'Luminance d\'un gris `g` (0 à 255) : v = g/255, puis v/12,92 si v ≤ 0,04045, sinon ((v + 0,055)/1,055)^2,4. Contraste = (clair + 0,05)/(foncé + 0,05). Renvoyez-le à 2 décimales pour deux gris.', 'contraste', 'a:int, b:int -> float',
      [[[0, 255], 21.0], [[255, 255], 1.0], [[119, 255], 4.48], [[255, 118], 4.54]],
      R`
def l(g):
    v = g / 255
    return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
x, y = l(a), l(b)
return round((max(x, y) + 0.05) / (min(x, y) + 0.05), 2)`, 'Il faut au moins **4,5** pour un texte normal. Le gris `#777` sur blanc, très courant, échoue de peu ; `#767676` passe.'),
    fn('debounce', 2, 'N\'envoyer qu\'une requête', 'Un champ de recherche attend `delai` ms sans frappe avant d\'envoyer. À partir des instants de frappe (croissants), renvoyez les instants d\'envoi.', 'envois', 'frappes:int[], delai:int -> int[]',
      [[[[0, 100, 200, 900], 300], [500, 1200]], [[[], 300], []], [[[0, 300], 300], [300, 600]]],
      R`
r = []
for i, f in enumerate(frappes):
    if i + 1 == len(frappes) or frappes[i + 1] - f >= delai:
        r.append(f + delai)
return r`, 'Le *debounce* attend la fin ; le *throttle* laisse passer un événement toutes les n ms (utile pour le défilement).'),
    fn('cache-control', 3, 'Le navigateur redemande-t-il ?', 'À partir de `Cache-Control` et de l\'âge en secondes, renvoyez `cache` (utilise sa copie), `valide` (demande si elle est à jour) ou `reseau` (ne garde rien). `no-store` → reseau ; `no-cache` → valide ; `max-age=n` : cache si âge < n, sinon valide ; rien → valide.', 'decider', 'entete:str, age:int -> str',
      [[['public, max-age=600', 10], 'cache'], [['max-age=600', 600], 'valide'], [['no-store', 0], 'reseau'], [['no-cache, max-age=600', 5], 'valide'], [['', 1], 'valide']],
      R`
d = [x.strip() for x in entete.split(",")]
if "no-store" in d:
    return "reseau"
if "no-cache" in d:
    return "valide"
for x in d:
    if x.startswith("max-age=") and age < int(x[8:]):
        return "cache"
return "valide"`, '`no-cache` ne veut **pas** dire « ne pas garder » : c\'est `no-store`. Pour `app.4f3a.js`, dont le nom change à chaque version : `max-age=31536000, immutable`.'),
    fn('origine', 2, 'Même origine ?', 'Deux adresses ont la même origine si le protocole, le nom et le port sont identiques (80 pour http, 443 pour https par défaut).', 'meme_origine', 'a:str, b:str -> bool',
      [[['https://a.fr/x', 'https://a.fr:443/y?z=1'], true], [['http://a.fr', 'https://a.fr'], false], [['http://localhost:3000', 'http://localhost:8080'], false], [['https://a.fr', 'https://www.a.fr'], false]],
      R`
from urllib.parse import urlsplit
def o(u):
    p = urlsplit(u)
    return p.scheme, p.hostname, p.port or {"http": 80, "https": 443}[p.scheme]
return o(a) == o(b)`, 'Le front sur le port 3000 et l\'API sur le port 8080 sont deux origines : d\'où les erreurs CORS en développement. Un proxy de développement les évite.'),
    fn('query', 2, 'Lire les paramètres d\'une adresse', 'Transformez `?q=caf%C3%A9+noir&page=2` en liste `clé=valeur` décodée, dans l\'ordre. `+` vaut un espace.', 'parametres', 's:str -> str[]',
      [[['?q=caf%C3%A9+noir&page=2'], ['q=café noir', 'page=2']], [['?a='], ['a=']], [['?'], []]],
      R`
from urllib.parse import unquote_plus
r = []
for p in s[1:].split("&"):
    if p:
        k, _, v = p.partition("=")
        r.append(unquote_plus(k) + "=" + unquote_plus(v))
return r`, 'En JavaScript : `new URLSearchParams(location.search)`. N\'assemblez jamais une adresse à la main : un `&` dans une valeur la casserait.'),
    fn('grille', 2, 'Combien de colonnes ?', 'CSS `repeat(auto-fill, minmax(mini, 1fr))` avec un espace `gap`. Renvoyez le nombre de colonnes pour une largeur donnée (au moins une).', 'colonnes', 'largeur:int, mini:int, gap:int -> int',
      [[[1000, 200, 20], 4], [[1079, 200, 20], 4], [[1080, 200, 20], 5], [[150, 200, 20], 1]],
      R`return max(1, (largeur + gap) // (mini + gap))`, 'Une grille qui s\'adapte sans une seule media query. Sur petit écran, écrivez `minmax(min(200px, 100%), 1fr)` pour ne pas dépasser.'),
    fn('image-srcset', 2, 'Quelle image télécharger ?', 'Images disponibles en largeurs croissantes. L\'affichage fait `css` pixels de large sur un écran de densité `densite`. Renvoyez la plus petite image suffisante, sinon la plus grande.', 'choisir', 'largeurs:int[], css:int, densite:int -> int',
      [[[[400, 800, 1600], 400, 2], 800], [[[400, 800, 1600], 390, 1], 400], [[[400, 800], 1000, 3], 800]],
      R`return next((l for l in largeurs if l >= css * densite), largeurs[-1])`, '`<img srcset="p.jpg 400w, m.jpg 800w" sizes="100vw">` : le navigateur fait ce calcul. Les images représentent souvent plus de la moitié du poids d\'une page.'),
    out('micro-macro', 3, 'Dans quel ordre ?', 'javascript', R`
console.log("1");
setTimeout(() => console.log("2"), 0);
Promise.resolve().then(() => console.log("3")).then(() => console.log("4"));
queueMicrotask(() => console.log("5"));
console.log("6");`, '1\n6\n3\n5\n4\n2', 'D\'abord le code courant, puis **toutes** les microtâches (promesses), et seulement ensuite les minuteries, même à 0 ms.'),
    out('json-perte', 2, 'Un aller-retour par JSON', 'javascript', R`
const o = { a: undefined, b: NaN, c: new Date(0), d: [undefined] };
console.log(JSON.stringify(o));`, '{"b":null,"c":"1970-01-01T00:00:00.000Z","d":[null]}', '`undefined` disparaît, `NaN` devient `null`, une date devient du texte. Pour copier un objet : `structuredClone(o)`.'),
    q('ssr', 2, 'Rendu serveur ou navigateur', 'Une boutique doit apparaître vite et bien dans les moteurs de recherche. Que choisir ?', ['Un rendu côté serveur ou des pages générées à l\'avance', 'Une page vide remplie ensuite par JavaScript', 'Un seul fichier PDF par produit', 'Une application mobile uniquement'], 'Pour un outil interne derrière une connexion, le rendu dans le navigateur convient très bien.'),
    q('hydratation', 3, 'Erreur d\'hydratation', 'React signale que le HTML du serveur diffère de celui du navigateur. Cause fréquente ?', ['Afficher `new Date()` ou `Math.random()` au premier rendu', 'Avoir oublié de compresser les images de la page', 'Utiliser trop de classes CSS différentes', 'Avoir un certificat TLS expiré'], 'Le serveur et le navigateur n\'ont ni la même heure ni le même fuseau. Affichez ces valeurs après le montage (`useEffect`).'),
    q('cookie-localstorage', 3, 'Où garder un jeton de session ?', 'Quel endroit protège le mieux un jeton de session contre un script injecté ?', ['Un cookie `HttpOnly`, `Secure`, `SameSite`', '`localStorage`, car il reste sur l\'ordinateur', 'Une variable globale nommée `window.token`', 'Un champ caché dans le formulaire'], 'JavaScript ne peut pas lire un cookie `HttpOnly`. `SameSite` limite les requêtes parties d\'un autre site (CSRF).'),
    q('cls', 2, 'La page qui saute', 'Au chargement, le texte descend d\'un coup quand une image arrive. Correction ?', ['Donner `width` et `height` à l\'image', 'Charger l\'image en dernier avec un script', 'Augmenter la taille du texte', 'Mettre la page entière en `position: fixed`'], 'Le navigateur réserve alors la bonne place. C\'est la mesure **CLS** des Core Web Vitals.'),
    q('focus', 2, 'Naviguer au clavier', 'Un développeur écrit `* { outline: none }` car « le contour est laid ». Quel est le problème ?', ['Au clavier, on ne voit plus où l\'on est', 'Le site devient plus lent à s\'afficher', 'Les liens cessent de fonctionner', 'Les images ne se chargent plus'], 'Stylisez plutôt `:focus-visible`, qui n\'apparaît qu\'au clavier. Testez votre site sans souris : c\'est le meilleur audit d\'accessibilité en cinq minutes.'),
    q('div-bouton', 1, 'Un bouton ou une div ?', 'Pourquoi préférer `<button>` à `<div onclick>` ?', ['Il fonctionne au clavier et avec un lecteur d\'écran', 'Il s\'affiche plus vite dans tous les navigateurs', 'Il est toujours plus joli sans aucun CSS', 'Une `div` ne peut pas recevoir de clic'], 'Et une action qui change de page est un **lien** (`<a href>`), pas un bouton.'),
    t('unite-rem', 1, 'rem ou em ?', 'Quelle unité CSS dépend de la taille du texte de la racine (`<html>`) ?', ['rem', 'le rem'], '`em` dépend de l\'élément lui-même et se multiplie dans les listes imbriquées. Avec `rem`, l\'utilisateur qui agrandit le texte agrandit toute la page.'),
    t('viewport', 1, 'Une page minuscule sur téléphone', 'Quel nom porte la balise `<meta name="…">` qui adapte la largeur au téléphone ?', ['viewport'], '`<meta name="viewport" content="width=device-width, initial-scale=1">`. Sans elle, le téléphone fait semblant d\'avoir un écran de 980 pixels.'),
  ]);

  // ===================================================================== Backend
  RD.extend('backend-concepts', [
    fn('jeton-seau', 3, 'Le seau à jetons', 'Un seau contient au plus `capacite` jetons (plein au départ) et en regagne un par seconde. Chaque requête en prend un. Renvoyez, pour chaque instant (croissant, en secondes), si la requête passe.', 'seau', 'instants:int[], capacite:int -> bool[]',
      [[[[0, 0, 0, 1, 5], 2], [true, true, false, true, true]], [[[], 3], []], [[[0, 0], 1], [true, false]]],
      R`
jetons, avant, r = capacite, 0, []
for t in instants:
    jetons = min(capacite, jetons + t - avant)
    avant = t
    r.append(jetons > 0)
    if jetons > 0:
        jetons -= 1
return r`, 'Il accepte une petite rafale, mais limite la moyenne. Refus : code **429** avec l\'en-tête `Retry-After`.'),
    fn('curseur', 3, 'Paginer par curseur', 'Des identifiants triés. Renvoyez les `n` suivants **après** `curseur` (0 = début).', 'page', 'ids:int[], curseur:int, n:int -> int[]',
      [[[[3, 5, 8, 9], 0, 2], [3, 5]], [[[3, 5, 8, 9], 5, 2], [8, 9]], [[[3, 5, 8, 9], 6, 1], [8]], [[[3], 9, 5], []]],
      R`return [i for i in ids if i > curseur][:n]`, 'En SQL : `WHERE id > ? ORDER BY id LIMIT ?`. Rapide même à la millionième page, contrairement à `OFFSET`, et sans doublon si l\'on ajoute une ligne entre deux pages.'),
    fn('nouvel-essai', 2, 'Réessayer sans insister', 'Renvoyez les attentes avant chaque nouvel essai : 1, 2, 4… secondes (doublées), sans dépasser `maxi`, pour `n` essais.', 'attentes', 'n:int, maxi:int -> int[]',
      [[[5, 10], [1, 2, 4, 8, 10]], [[0, 10], []], [[3, 100], [1, 2, 4]]],
      R`return [min(2 ** i, maxi) for i in range(n)]`, 'Ajoutez une part de hasard, sinon tous les clients reviennent à la même seconde. Ne réessayez que ce qui est sans danger, ou avec une clé d\'idempotence.'),
    fn('idempotent', 2, 'Le double clic sur « Payer »', 'Des requêtes `clé montant`. Ne traitez chaque clé qu\'une fois. Renvoyez le total débité.', 'debiter', 'requetes:str[] -> int',
      [[[['k1 50', 'k1 50', 'k2 20']], 70], [[[]], 0], [[['a 5', 'b 5', 'a 9']], 10]],
      R`
vues = {}
for r in requetes:
    cle, montant = r.split()
    vues.setdefault(cle, int(montant))
return sum(vues.values())`, 'Le client crée la clé et l\'envoie dans `Idempotency-Key`. Une contrainte UNIQUE en base protège même si deux requêtes arrivent à la même milliseconde.'),
    fn('code-http', 2, 'Le bon code de réponse', 'Renvoyez le code selon la situation : `cree` 201, `vide` 204, `invalide` 400, `non connecte` 401, `interdit` 403, `absent` 404, `conflit` 409, `trop` 429, sinon 500.', 'code', 'situation:str -> int',
      [[['cree'], 201], [['conflit'], 409], [['non connecte'], 401], [['autre'], 500], [['trop'], 429]],
      R`return {"cree": 201, "vide": 204, "invalide": 400, "non connecte": 401, "interdit": 403, "absent": 404, "conflit": 409, "trop": 429}.get(situation, 500)`, '4xx : le client doit changer sa demande. 5xx : le serveur a échoué, réessayer peut marcher. Une erreur renvoyée avec un code 200 trompe tous les outils de surveillance.'),
    fn('valider', 2, 'Toutes les erreurs d\'un coup', 'Validez une inscription : `email` doit contenir `@`, `mdp` avoir au moins 12 caractères, `age` être ≥ 18. Renvoyez la liste des champs fautifs, dans cet ordre.', 'erreurs', 'email:str, mdp:str, age:int -> str[]',
      [[['a@b.fr', 'phrase-longue-ici', 20], []], [['ab', 'court', 12], ['email', 'mdp', 'age']], [['a@b.fr', '12345678901', 18], ['mdp']]],
      R`
r = []
if "@" not in email:
    r.append("email")
if len(mdp) < 12:
    r.append("mdp")
if age < 18:
    r.append("age")
return r`, 'Renvoyer une seule erreur à la fois oblige l\'utilisateur à recommencer trois fois. La validation du navigateur est un confort ; celle du serveur est **obligatoire**.'),
    fn('n-plus-un', 2, 'Compter les requêtes', 'Une page affiche `n` commandes, chacune avec son client et ses lignes. Renvoyez `[requêtes avec une boucle, requêtes en chargeant par lots]` : une boucle fait 1 + 2n requêtes ; par lots, 3.', 'requetes', 'n:int -> int[]',
      [[[50], [101, 3]], [[0], [1, 1]], [[1], [3, 3]]],
      R`return [1 + 2 * n, 3 if n else 1]`, 'À 2 ms par requête, 101 requêtes prennent 200 ms, contre 6. Chaque ORM a sa solution : `joinedload`, `JOIN FETCH`, `Include`, `prefetch_related`.'),
    fn('solde', 3, 'Une transaction complète, ou rien', 'Des virements `de vers montant`, appliqués dans l\'ordre aux soldes. Un virement qui rendrait un solde négatif est entièrement refusé. Renvoyez les soldes finaux.', 'virements', 'soldes:int[], ordres:int[][] -> int[]',
      [[[[100, 0], [[0, 1, 60], [0, 1, 60], [1, 0, 10]]], [50, 50]], [[[5], []], [5]]],
      R`
for de, vers, m in ordres:
    if soldes[de] >= m:
        soldes[de] -= m
        soldes[vers] += m
return soldes`, 'En base, deux virements simultanés pourraient lire le même solde : utilisez une transaction avec `SELECT … FOR UPDATE`, ou `UPDATE … WHERE solde >= ?`.'),
    q('outbox', 3, 'Une commande sans e-mail', 'La commande est enregistrée, puis le serveur tombe avant d\'envoyer le message. Comment l\'éviter ?', ['Écrire le message en base, dans la même transaction', 'Envoyer le message avant d\'enregistrer la commande', 'Redémarrer le serveur plus souvent', 'Doubler la mémoire du serveur'], 'C\'est le motif **outbox** : un autre programme lit la table et envoie, en réessayant. Le message peut partir deux fois : le destinataire doit être idempotent.'),
    q('pool', 2, 'Un groupe de connexions', 'Pourquoi garder des connexions à la base déjà ouvertes ?', ['Ouvrir une connexion coûte plusieurs allers-retours', 'La base refuse plus d\'une connexion par jour', 'Les données sont plus fraîches ainsi', 'Cela évite d\'écrire des index'], 'Un groupe trop **grand** ralentit la base : 10 à 20 connexions par instance suffisent souvent. Si elles s\'épuisent, cherchez une connexion jamais rendue.'),
    q('async-worker', 2, 'Un export de deux minutes', 'Un export PDF dure deux minutes et la requête expire. Bonne conception ?', ['Répondre 202, travailler en arrière-plan, puis prévenir', 'Augmenter le délai du navigateur à dix minutes', 'Demander à l\'utilisateur de recharger la page', 'Découper le PDF en deux cents requêtes'], 'La réponse contient l\'adresse où suivre l\'avancement. Le travail passe par une file et survit à un redémarrage.'),
    q('versionner', 2, 'Changer une API utilisée', 'Vous devez renommer un champ JSON, mais des applications mobiles l\'utilisent. Que faire ?', ['Ajouter le nouveau champ et garder l\'ancien un temps', 'Le renommer tout de suite et prévenir ensuite par e-mail', 'Renvoyer une erreur 500 aux anciennes versions', 'Supprimer l\'API et en écrire une autre'], 'Ajouter ne casse rien ; renommer ou supprimer, si. Une application mobile n\'est pas mise à jour par tous avant des mois.'),
    q('fuseau', 2, 'Enregistrer une date', 'Comment enregistrer l\'instant d\'une commande ?', ['En UTC, converti seulement à l\'affichage', 'Dans l\'heure locale du serveur, sans autre précision', 'En texte, au format du pays de l\'utilisateur', 'En nombre de jours depuis la commande'], 'Exception : un rendez-vous **futur** se garde en heure locale avec son fuseau (`Africa/Douala`), car les règles d\'heure d\'été changent.'),
    t('verbe-partiel', 1, 'Modifier un seul champ', 'Quelle méthode HTTP modifie une partie d\'une ressource ?', ['PATCH', 'patch'], '`PUT` remplace toute la ressource : un champ oublié est effacé.'),
  ]);

  // ===================================================================== Architecture
  RD.extend('architecture', [
    fn('observer-code', 2, 'Écrire un émetteur d\'événements', 'Actions : `abonner nom`, `quitter nom`, `publier`. Renvoyez les noms prévenus, à la suite, dans l\'ordre d\'abonnement. Un même nom n\'est abonné qu\'une fois.', 'emetteur', 'actions:str[] -> str[]',
      [[[['abonner a', 'abonner b', 'publier', 'quitter a', 'publier']], ['a', 'b', 'b']], [[['publier']], []], [[['abonner a', 'abonner a', 'publier']], ['a']]],
      R`
abonnes, r = [], []
for x in actions:
    op, _, nom = x.partition(" ")
    if op == "abonner" and nom not in abonnes:
        abonnes.append(nom)
    elif op == "quitter" and nom in abonnes:
        abonnes.remove(nom)
    elif op == "publier":
        r += abonnes
return r`, 'L\'émetteur ne connaît pas ses abonnés. Oublier de quitter est une fuite de mémoire classique dans les interfaces.'),
    fn('disjoncteur', 3, 'Écrire un disjoncteur', 'Des résultats d\'appels (vrai = réussi). Après `n` échecs **de suite**, le circuit s\'ouvre : les 2 appels suivants sont refusés sans être tentés (peu importe leur valeur), puis on réessaie un appel ; s\'il échoue, le circuit se rouvre aussitôt. Renvoyez pour chacun `ok`, `echec` ou `refuse`.', 'disjoncteur', 'appels:bool[], n:int -> str[]',
      [[[[false, false, true, true, true], 2], ['echec', 'echec', 'refuse', 'refuse', 'ok']], [[[false, true, false], 2], ['echec', 'ok', 'echec']], [[[false, true, true, false, true], 1], ['echec', 'refuse', 'refuse', 'echec', 'refuse']]],
      R`
suite, repos, r = 0, 0, []
for ok in appels:
    if repos:
        repos -= 1
        r.append("refuse")
    elif ok:
        suite = 0
        r.append("ok")
    else:
        suite += 1
        r.append("echec")
        if suite >= n:
            repos = 2
return r`, 'Sans lui, un service lent bloque tous ceux qui l\'appellent. Pendant l\'ouverture, on renvoie une valeur de secours.'),
    fn('strategie', 2, 'Remplacer des if par une table', 'Prix final selon le client : `normal` (inchangé), `membre` (−10 %), `etudiant` (−20 %), `gratuit` (0). Type inconnu : normal. Renvoyez un entier (division entière).', 'prix', 'client:str, montant:int -> int',
      [[['membre', 200], 180], [['etudiant', 99], 79], [['gratuit', 50], 0], [['autre', 50], 50]],
      R`
regles = {"membre": lambda m: m * 90 // 100, "etudiant": lambda m: m * 80 // 100, "gratuit": lambda m: 0}
return regles.get(client, lambda m: m)(montant)`, 'C\'est le motif **Stratégie** : ajouter un type de client n\'oblige plus à modifier le code qui calcule.'),
    fn('decorateur-code', 3, 'Empiler des comportements', 'Appliquez au texte les couches demandées, dans l\'ordre : `majuscules`, `cadre` (entoure de `[` et `]`), `double` (répète).', 'appliquer', 'texte:str, couches:str[] -> str',
      [[['a', ['majuscules', 'cadre']], '[A]'], [['a', ['cadre', 'double']], '[a][a]'], [['a', ['double', 'cadre']], '[aa]'], [['x', []], 'x']],
      R`
for c in couches:
    texte = {"majuscules": texte.upper(), "cadre": f"[{texte}]", "double": texte * 2}[c]
return texte`, 'L\'ordre compte. Les intergiciels (middlewares) d\'Express, Django ou ASP.NET sont exactement cela : journal, sécurité, compression… autour de votre code.'),
    fn('evenements', 3, 'Reconstruire l\'état', 'Un compte est une suite d\'événements : `depot n`, `retrait n`, `annule i` (annule l\'événement n° i, à partir de 0). Renvoyez le solde.', 'solde', 'evenements:str[] -> int',
      [[[['depot 100', 'retrait 30', 'annule 1']], 100], [[['depot 5', 'depot 5']], 10], [[[]], 0]],
      R`
annules = {int(e.split()[1]) for e in evenements if e.startswith("annule")}
s = 0
for i, e in enumerate(evenements):
    op, n = e.split()
    if i not in annules and op != "annule":
        s += int(n) if op == "depot" else -int(n)
return s`, '*Event sourcing* : on n\'efface rien, on ajoute. L\'historique est complet, mais tout est plus complexe : réservez-le aux domaines qui l\'exigent (banque, audit).'),
    fn('hachage-coherent', 3, 'Répartir sans tout déplacer', 'Des serveurs sont placés sur un anneau aux positions `serveurs` (triées). Une clé va au premier serveur dont la position est ≥ à la sienne, sinon au premier de l\'anneau. Renvoyez la position du serveur de chaque clé.', 'repartir', 'serveurs:int[], cles:int[] -> int[]',
      [[[[10, 50, 90], [5, 10, 60, 95]], [10, 10, 90, 10]], [[[30], [1, 99]], [30, 30]]],
      R`return [next((s for s in serveurs if s >= c), serveurs[0]) for c in cles]`, 'Avec `clé % n`, ajouter un serveur déplace presque toutes les clés. Ici, seules celles d\'un arc bougent. Utilisé par Cassandra et les CDN.'),
    fn('quorum', 3, 'Lire ce qui vient d\'être écrit', '`n` copies, écriture confirmée par `w`, lecture sur `r`. Une lecture voit-elle à coup sûr la dernière écriture ? (w + r > n)', 'coherent', 'n:int, w:int, r:int -> bool',
      [[[3, 2, 2], true], [[3, 1, 1], false], [[5, 3, 2], false], [[3, 3, 1], true]],
      R`return w + r > n`, 'Les deux groupes ont alors au moins une copie en commun. Plus w et r sont grands, plus c\'est sûr, et plus c\'est lent.'),
    fn('disponibilite', 2, 'Deux services à la suite', 'Une page appelle plusieurs services, tous indispensables. Renvoyez la disponibilité totale en %, à 2 décimales.', 'total', 'pourcentages:float[] -> float',
      [[[[99.9, 99.9]], 99.8], [[[99.0, 99.0, 99.0]], 97.03], [[[]], 100.0]],
      R`
p = 1.0
for x in pourcentages:
    p *= x / 100
return round(p * 100, 2)`, 'Trois services à 99 % donnent 97 % : onze jours de panne par an au lieu de trois et demi. Découper en microservices a ce prix.'),
    q('dry', 2, 'Ne pas se répéter, jusqu\'où ?', 'Deux fonctions ont par hasard les mêmes cinq lignes, mais suivent des règles métier différentes. Que faire ?', ['Les laisser séparées', 'Les réunir avec un paramètre booléen `mode`', 'Créer une classe mère abstraite', 'Copier ces lignes dans un troisième fichier'], 'Elles évolueront séparément. Une mauvaise abstraction coûte plus cher que quelques lignes répétées : attendez la troisième fois.'),
    q('composition', 2, 'Hériter ou composer ?', 'Un `Rapport` doit pouvoir être exporté en PDF, en CSV et par e-mail. Meilleure conception ?', ['Un rapport qui reçoit un objet « exporteur »', 'Trois classes filles, puis six pour les combinaisons', 'Un grand `switch` recopié dans chaque méthode', 'Une variable globale qui contient le format'], 'L\'héritage fixe tout à l\'écriture ; la composition choisit à l\'exécution, et se teste avec un faux exporteur.'),
    q('ddd-contexte', 3, 'Le mot « client »', 'Pour les ventes, un client a un panier ; pour le support, il a des tickets. Que recommande la conception pilotée par le domaine ?', ['Deux modèles, un par contexte', 'Une seule classe Client de deux cents champs', 'Deux bases avec exactement les mêmes tables', 'Interdire le mot « client »'], 'On les relie par l\'identifiant. Ces frontières sont souvent les bons endroits où découper un gros programme.'),
    q('monolithe-modulaire', 2, 'Une équipe de quatre personnes', 'Vous commencez un produit à quatre. Quelle architecture ?', ['Un monolithe bien découpé en modules', 'Quinze microservices et leur maillage réseau', 'Un serveur différent par développeur', 'Un seul fichier, plus simple à lire'], 'On sépare plus tard ce qui le mérite. Les microservices résolvent d\'abord un problème d\'**organisation** : beaucoup d\'équipes qui se gênent.'),
    q('adr', 2, 'Pourquoi ce choix ?', 'Dans un an, quelqu\'un demandera pourquoi vous avez choisi PostgreSQL. Quel outil simple répond ?', ['Une courte note de décision dans le dépôt', 'Un commentaire dans chaque fichier du projet', 'La mémoire de la personne la plus ancienne', 'Un diagramme de toutes les classes'], 'Un ADR tient en une page : contexte, décision, conséquences, options écartées. Il évite de refaire le même débat.'),
    q('demeter', 2, 'Trop de points', 'Que reproche-t-on à `commande.client().adresse().ville().codePostal()` ?', ['Ce code dépend de la structure de quatre objets', 'Il est interdit d\'enchaîner plus de deux appels', 'Il est toujours plus lent qu\'une variable', 'Les parenthèses sont inutiles'], 'Demandez plutôt `commande.codePostalLivraison()`. C\'est la loi de Déméter : « ne parlez qu\'à vos amis proches ».'),
    q('hexagonale', 3, 'Ports et adaptateurs', 'Dans une architecture hexagonale, où se trouve l\'interface `DepotCommandes` ?', ['Dans le domaine, qui en a besoin', 'Dans le module qui utilise PostgreSQL', 'Dans le contrôleur HTTP', 'Dans le fichier de configuration'], 'Le domaine déclare ce qu\'il lui faut (le port), et l\'extérieur s\'y branche (l\'adaptateur). On teste alors toutes les règles sans base de données.'),
    q('sync-async', 2, 'Appel direct ou message ?', 'Après une commande, il faut : débiter la carte, puis envoyer une enquête de satisfaction. Que rendre asynchrone ?', ['L\'enquête seulement', 'Le paiement seulement', 'Les deux, pour aller plus vite', 'Aucun des deux'], 'L\'utilisateur doit connaître tout de suite le résultat du paiement. L\'enquête peut attendre, et une panne de ce service ne doit pas bloquer la vente.'),
    t('saga', 3, 'Annuler sur plusieurs services', 'Sans transaction commune, chaque étape a une action qui l\'annule (rembourser, remettre en stock). Comment s\'appelle ce motif ?', ['saga', 'Saga', 'une saga', 'le motif saga'], 'Exemple : réserver, payer, expédier. Si l\'expédition échoue, on rembourse puis on libère le stock.'),
    t('cohesion', 1, 'Le bon module', 'Un bon module a un faible couplage et une forte… ?', ['cohésion', 'cohesion', 'Cohésion'], 'Ce qui change ensemble doit être rangé ensemble. Si une petite évolution touche huit dossiers, le découpage est à revoir.'),
  ]);

  // ===================================================================== Mise en service
  RD.extend('deploiement', [
    fn('semver', 2, 'La version suivante', 'Renvoyez la version suivante selon le changement : `majeur`, `mineur` ou `correctif`.', 'suivante', 'version:str, changement:str -> str',
      [[['1.4.9', 'correctif'], '1.4.10'], [['1.4.9', 'mineur'], '1.5.0'], [['1.4.9', 'majeur'], '2.0.0']],
      R`
a, b, c = map(int, version.split("."))
return {"majeur": f"{a + 1}.0.0", "mineur": f"{a}.{b + 1}.0", "correctif": f"{a}.{b}.{c + 1}"}[changement]`, 'Majeur : quelque chose casse. Mineur : un ajout. Correctif : une réparation. `^1.4.0` accepte 1.x, `~1.4.0` accepte 1.4.x.'),
    fn('canari', 3, 'Un déploiement canari', 'La nouvelle version va aux utilisateurs dont `identifiant % 100` est inférieur à `pourcentage`. Renvoyez `nouvelle` ou `ancienne` pour chacun.', 'version', 'ids:int[], pourcentage:int -> str[]',
      [[[[5, 150, 299], 10], ['nouvelle', 'ancienne', 'ancienne']], [[[5, 150], 0], ['ancienne', 'ancienne']], [[[99], 100], ['nouvelle']]],
      R`return ["nouvelle" if i % 100 < pourcentage else "ancienne" for i in ids]`, 'Un utilisateur garde toujours la même version, contrairement à un tirage au hasard. On surveille les erreurs, puis on passe de 1 % à 10 %, 50 %, 100 %.'),
    fn('budget-erreur', 2, 'Le budget d\'erreurs', 'Objectif de disponibilité en %. Renvoyez les minutes de panne permises sur 30 jours, à une décimale.', 'minutes', 'objectif:float -> float',
      [[[99.9], 43.2], [[99.0], 432.0], [[99.99], 4.3], [[100.0], 0.0]],
      R`return round((100 - objectif) / 100 * 30 * 24 * 60, 1)`, 'Tant qu\'il reste du budget, on livre ; quand il est épuisé, on stabilise. Chaque « 9 » de plus coûte à peu près dix fois plus cher.'),
    fn('percentile-alerte', 2, 'Faut-il réveiller quelqu\'un ?', 'Alertez si **au moins** 3 mesures **de suite** dépassent le seuil.', 'alerter', 'mesures:int[], seuil:int -> bool',
      [[[[90, 95, 99, 10], 80], true], [[[90, 10, 90, 90], 80], false], [[[], 80], false], [[[80, 80, 80], 80], false]],
      R`
suite = 0
for m in mesures:
    suite = suite + 1 if m > seuil else 0
    if suite == 3:
        return True
return False`, 'Une alerte sur un seul pic réveille pour rien, et l\'on finit par les ignorer toutes. Alertez sur ce que ressent l\'utilisateur (erreurs, lenteur), pas sur le processeur.'),
    fn('configuration', 2, 'Vérifier sa configuration au démarrage', 'À partir des variables présentes (`NOM=valeur`) et des noms obligatoires, renvoyez les noms absents ou vides, triés.', 'manquantes', 'variables:str[], obligatoires:str[] -> str[]',
      [[[['PORT=80', 'CLE='], ['PORT', 'CLE', 'URL']], ['CLE', 'URL']], [[['A=1'], ['A']], []]],
      R`
v = dict(x.split("=", 1) for x in variables)
return sorted(n for n in obligatoires if not v.get(n))`, 'Refuser de démarrer avec un message clair vaut mieux qu\'une erreur obscure trois heures plus tard.'),
    fn('retour-arriere', 2, 'Revenir en arrière', 'Historique des déploiements `version ok` ou `version echec`, du plus ancien au plus récent. Renvoyez la dernière version réussie **différente** de la version en cours (la dernière ligne), ou `aucune`.', 'retour', 'historique:str[] -> str',
      [[[['v1 ok', 'v2 ok', 'v3 echec']], 'v2'], [[['v1 ok', 'v2 echec', 'v2 echec']], 'v1'], [[['v1 echec']], 'aucune']],
      R`
actuelle = historique[-1].split()[0]
for l in reversed(historique):
    v, etat = l.split()
    if etat == "ok" and v != actuelle:
        return v
return "aucune"`, 'On revient d\'abord, on comprend ensuite. Cela suppose que la base accepte l\'ancien code : ne supprimez une colonne qu\'au déploiement suivant.'),
    file('systemd', 3, 'Un service Linux', 'Écrivez l\'unité systemd d\'une API : description, démarrage après le réseau, utilisateur `api`, dossier `/opt/api`, commande `/usr/bin/node server.js`, variables lues dans `/etc/api.env`, redémarrage en cas d\'échec, activation au démarrage (`multi-user.target`).', 'api.service', 'ini', `
[Unit]
Description=API de la boutique
After=network-online.target

[Service]
User=api
WorkingDirectory=/opt/api
EnvironmentFile=/etc/api.env
ExecStart=/usr/bin/node server.js
Restart=on-failure

[Install]
WantedBy=multi-user.target
`, [[/^After=network(-online)?\.target/, 'après le réseau'], [/^User=api/, 'utilisateur dédié'], [/^WorkingDirectory=\/opt\/api/, 'dossier de travail'], [/^EnvironmentFile=-?\/etc\/api\.env/, 'variables dans un fichier'], [/^ExecStart=\/usr\/bin\/node\s+(\/opt\/api\/)?server\.js/, 'commande avec un chemin complet'], [/^Restart=(on-failure|always)/, 'redémarrage'], [/^WantedBy=multi-user\.target/, 'activation au démarrage']], 'Puis `systemctl daemon-reload`, `systemctl enable --now api` et `journalctl -u api -f`.'),
    file('nginx-proxy', 3, 'nginx devant une API', 'Serveur `api.exemple.fr` sur le port 443 en TLS, qui transmet à `http://127.0.0.1:3000` avec les en-têtes `Host`, `X-Forwarded-For` et `X-Forwarded-Proto`.', 'api.conf', 'nginx', `
server {
    listen 443 ssl;
    server_name api.exemple.fr;
    ssl_certificate     /etc/letsencrypt/live/api.exemple.fr/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.exemple.fr/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_set_header Host $host;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
`, [[/listen\s+443\s+ssl/, 'port 443 en TLS'], [/server_name\s+api\.exemple\.fr;/, 'nom du serveur'], [/ssl_certificate\s+/, 'certificat'], [/ssl_certificate_key\s+/, 'clé'], [/proxy_pass\s+http:\/\/(127\.0\.0\.1|localhost):3000/, 'transmission'], [/proxy_set_header\s+Host\s+\$(host|http_host)/, 'Host'], [/X-Forwarded-For\s+\$/, 'adresse du client'], [/X-Forwarded-Proto\s+\$scheme/, 'protocole']], 'Sans `X-Forwarded-For`, votre application croit que tous les visiteurs viennent de 127.0.0.1. Testez avec `nginx -t` avant de recharger.'),
    cmd('service-journal', 1, 'Lire les journaux d\'un service', 'Suivez en direct les journaux du service systemd `api`.', ['journalctl -u api -f', 'journalctl -fu api', 'journalctl -f -u api', 'journalctl -u api --follow'], 'Ajoutez `--since "10 min ago"` ou `-p err` pour ne garder que les erreurs.'),
    cmd('copier-serveur', 2, 'Envoyer un dossier', 'Synchronisez `dist/` vers `/var/www/site/` sur `deploy@serveur`, en mode archive et compressé, en supprimant là-bas ce qui n\'existe plus ici.', ['rsync -az --delete dist/ deploy@serveur:/var/www/site/', 'rsync -avz --delete dist/ deploy@serveur:/var/www/site/'], 'La barre finale de `dist/` compte : sans elle, on obtient `/var/www/site/dist`. Essayez d\'abord avec `--dry-run`.'),
    q('bleu-vert', 2, 'Bleu-vert', 'Quel est l\'avantage principal d\'un déploiement bleu-vert ?', ['Revenir en arrière en quelques secondes', 'Utiliser moitié moins de serveurs', 'Ne plus avoir besoin de tests', 'Supprimer les migrations de base'], 'Les deux versions tournent, et l\'on bascule le trafic. Il faut le double de serveurs pendant ce temps, et une base compatible avec les deux.'),
    q('migration-colonne', 3, 'Renommer une colonne sans coupure', 'Quel ordre est sûr ?', ['Ajouter la nouvelle, écrire dans les deux, copier, lire la nouvelle, supprimer l\'ancienne', 'Renommer la colonne, puis déployer le nouveau code aussitôt après, en quelques secondes seulement', 'Supprimer l\'ancienne, puis ajouter la nouvelle', 'Déployer le code, puis renommer pendant la nuit'], 'Pendant un déploiement, l\'ancien et le nouveau code tournent **ensemble**. Chaque étape doit convenir aux deux : c\'est « étendre puis réduire ».'),
    q('vivant-pret', 3, 'Vivant ou prêt ?', 'La base est en panne. Que doit répondre la sonde « vivant » (liveness) de l\'API ?', ['Tout va bien : redémarrer l\'API ne réparera pas la base', 'Une erreur, afin que l\'API soit redémarrée sans cesse', 'Rien du tout pendant toute la durée de la panne', 'Le nombre de lignes de la base'], 'C\'est la sonde « prêt » (readiness) qui échoue, pour ne plus recevoir de trafic. Sinon, toutes les instances redémarrent en boucle.'),
    q('trois-piliers', 2, 'Où est passé le temps ?', 'Une requête traverse cinq services et prend trois secondes. Quel outil montre où ?', ['Les traces distribuées', 'Les journaux du premier service', 'Le graphique de la mémoire', 'Le nombre de visiteurs'], 'Métriques : **combien**. Journaux : **quoi**. Traces : **où**. OpenTelemetry est le standard commun aux trois.'),
    q('post-mortem', 1, 'Après la panne', 'Quel est le but d\'un compte rendu d\'incident ?', ['Comprendre et éviter que cela recommence', 'Trouver la personne qui doit être sanctionnée', 'Prouver que l\'hébergeur est responsable', 'Remplir un document obligatoire'], 'S\'il faut un coupable, plus personne ne raconte ce qui s\'est vraiment passé. Demandez : « qu\'est-ce qui a rendu cette erreur possible ? ».'),
    t('regle-321', 2, 'La règle 3-2-1', 'Pour les sauvegardes : 3 copies, 2 supports différents, et combien hors du site ?', ['1', 'une', 'une seule', 'un'], 'Et une vérification : une sauvegarde jamais restaurée n\'est qu\'un espoir. Gardez-en une hors ligne, contre les rançongiciels.'),
    t('crontab', 2, 'Tous les jours à 3 h 30', 'Écrivez les cinq champs cron pour « chaque jour à 3 h 30 ».', ['30 3 * * *'], 'Minute, heure, jour du mois, mois, jour de la semaine. L\'heure est celle du serveur, souvent en UTC : vérifiez avec `date`.'),
  ]);
})();
