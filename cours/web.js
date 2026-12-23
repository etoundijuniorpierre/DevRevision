/* Leçons « Concepts web » (HTML, CSS, navigateur). */
(function () {
  const R = String.raw;
  RD.lessons('web-concepts', [
    { t: 'Du lien cliqué à la page affichée', md: R`
### Ce qui se passe quand vous tapez une adresse
1. **Analyse de l'URL** : ´https://boutique.fr/produits?page=2´ = protocole + domaine + chemin + paramètres.
2. **DNS** : le navigateur demande l'adresse IP de ´boutique.fr´ (cache local, box, résolveur du fournisseur d'accès…).
3. **Connexion** : TCP (ou QUIC pour HTTP/3) vers le port 443, puis **négociation TLS** (chiffrement, vérification du certificat).
4. **Requête HTTP** ´GET /produits?page=2´ ; le serveur (souvent via un CDN et un reverse proxy) renvoie du **HTML**.
5. **Analyse du HTML** → construction du **DOM** (l'arbre des éléments). À chaque ´<link>´, ´<script>´, ´<img>´, de nouvelles requêtes partent.
6. **Analyse du CSS** → **CSSOM** (les règles de style).
7. DOM + CSSOM → **arbre de rendu** → **mise en page** (layout : position et taille de chaque boîte) → **peinture** (pixels) → **composition** (couches).
8. **JavaScript** s'exécute, peut modifier le DOM et déclencher de nouvelles mises en page.

>? Comprendre ce chemin explique la plupart des règles de performance : moins d'allers-retours réseau, moins d'octets, ne pas bloquer l'analyse du HTML, éviter de forcer des recalculs de mise en page.

### Le JavaScript qui bloque
Un ´<script src="app.js">´ classique **interrompt** l'analyse du HTML le temps d'être téléchargé et exécuté.
´´´html
<script src="app.js" defer></script>    <!-- téléchargé en parallèle, exécuté après l'analyse du HTML, dans l'ordre -->
<script src="stats.js" async></script>  <!-- exécuté dès qu'il arrive, sans ordre garanti (scripts indépendants) -->
<script type="module" src="main.js"></script>   <!-- les modules sont "defer" par défaut -->
´´´
Le CSS, lui, bloque l'**affichage** (le navigateur évite d'afficher une page sans styles) : gardez le CSS critique léger.

### Les outils de développement
F12 ouvre les **DevTools** : onglet *Éléments* (DOM et styles appliqués), *Console* (erreurs JavaScript), *Réseau* (chaque requête, sa durée, ses en-têtes, son code de statut), *Performance* et *Lighthouse* (audit). C'est l'outil n°1 du développeur front.

>+ URL → DNS → TCP/TLS → HTTP → HTML → DOM + CSSOM → mise en page → peinture → JavaScript. ´defer´ pour les scripts. Les DevTools (Réseau, Console, Éléments) pour comprendre ce qui se passe.
` },

    { t: 'HTML : structure, sens et accessibilité', md: R`
### HTML décrit le sens, pas l'apparence
´´´html
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>Boutique — Accueil</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <header><nav><a href="/">Accueil</a> <a href="/panier">Panier</a></nav></header>
  <main>
    <h1>Nos produits</h1>
    <article>
      <h2>Clavier mécanique</h2>
      <img src="clavier.jpg" alt="Clavier mécanique noir à touches rétroéclairées" width="400" height="300">
      <p>Un clavier robuste pour taper toute la journée.</p>
      <button type="button">Ajouter au panier</button>
    </article>
  </main>
  <footer>© 2024 Boutique</footer>
</body>
</html>
´´´
La ligne ´viewport´ est indispensable pour un affichage correct sur mobile.

### Pourquoi des balises sémantiques ?
´<header>´, ´<nav>´, ´<main>´, ´<article>´, ´<section>´, ´<aside>´, ´<footer>´, des titres ´<h1>´ à ´<h6>´ dans l'ordre : le navigateur, les moteurs de recherche et les **lecteurs d'écran** comprennent la structure de la page. Une ´<div>´ n'a aucun sens particulier.

>! Un ´<div onclick="...">´ n'est **pas** un bouton : il n'est pas atteignable au clavier, pas annoncé comme bouton par un lecteur d'écran, et ne réagit pas à Entrée. Utilisez ´<button>´ pour une action et ´<a href>´ pour une navigation.

### Les formulaires
´´´html
<form action="/inscription" method="post">
  <label for="email">Adresse e-mail</label>
  <input id="email" name="email" type="email" required autocomplete="email">

  <label for="age">Âge</label>
  <input id="age" name="age" type="number" min="16" max="120">

  <fieldset>
    <legend>Livraison</legend>
    <label><input type="radio" name="livraison" value="domicile" checked> Domicile</label>
    <label><input type="radio" name="livraison" value="relais"> Point relais</label>
  </fieldset>
  <button type="submit">Créer mon compte</button>
</form>
´´´
- Chaque champ a un ´<label>´ associé (cliquer sur le texte active le champ, le lecteur d'écran l'annonce).
- Les bons ´type´ (´email´, ´number´, ´date´, ´tel´) affichent le bon clavier sur mobile et donnent une validation de base.
- La validation du navigateur (´required´, ´min´, ´pattern´) aide l'utilisateur ; elle ne remplace **jamais** la validation côté serveur.

### Accessibilité (a11y)
Environ une personne sur six vit avec un handicap. Les bases :
- textes alternatifs (´alt´) sur les images informatives, ´alt=""´ sur les images décoratives ;
- contrastes suffisants (au moins 4,5:1 pour le texte) ;
- tout utilisable **au clavier** (Tab, Entrée, Échap), focus visible ;
- ne pas transmettre une information **uniquement** par la couleur ;
- attributs ARIA (´aria-label´, ´aria-expanded´, ´role´) seulement quand aucune balise native ne convient.

En France et en Europe, l'accessibilité est une **obligation légale** pour de nombreux sites (RGAA, European Accessibility Act).

>+ HTML = sens. Balises sémantiques, titres hiérarchisés, ´<button>´ pour agir, ´<a>´ pour naviguer, ´<label>´ pour chaque champ, ´alt´ sur les images, ´lang´ et ´viewport´. Tout doit marcher au clavier.
` },

    { t: 'CSS : cascade, boîtes et mise en page', md: R`
### La cascade et la spécificité
Plusieurs règles peuvent viser le même élément. Le navigateur choisit selon :
1. l'**importance** (´!important´, à éviter) ;
2. la **spécificité** du sélecteur : style en ligne > ´#id´ > ´.classe´, ´[attribut]´, ´:hover´ > ´balise´ ;
3. à égalité, la règle écrite **en dernier**.
´´´css
p { color: black; }              /* spécificité 0-0-1 */
.prix { color: green; }          /* 0-1-0 : gagne sur p */
#promo .prix { color: red; }     /* 1-1-0 : gagne sur .prix */
´´´
Certaines propriétés (couleur, police) sont **héritées** par les enfants ; d'autres (marges, bordures) non.

>? Pour garder un CSS maintenable : stylez surtout avec des **classes**, évitez les ´#id´ et ´!important´, et gardez des sélecteurs courts. Les approches comme BEM, les CSS Modules, les styles isolés d'Angular ou Tailwind visent toutes à maîtriser la cascade.

### Le modèle de boîte
Chaque élément est une boîte : **contenu** + ´padding´ (marge intérieure) + ´border´ + ´margin´ (marge extérieure).
´´´css
*, *::before, *::after { box-sizing: border-box; }   /* width inclut padding et bordure : beaucoup plus intuitif */
.carte { width: 300px; padding: 16px; border: 1px solid #ddd; margin: 8px; }
´´´
Éléments ´block´ (prennent toute la largeur : ´div´, ´p´, ´h1´) et ´inline´ (dans le texte : ´span´, ´a´, ´strong´).

### Flexbox : aligner sur un axe
´´´css
.barre { display: flex; justify-content: space-between; align-items: center; gap: 12px; }
.barre .recherche { flex: 1; }     /* prend la place restante */
.liste { display: flex; flex-wrap: wrap; gap: 16px; }
´´´
´justify-content´ : alignement sur l'axe principal (horizontal par défaut) ; ´align-items´ : sur l'axe secondaire.

### Grid : mise en page en deux dimensions
´´´css
.catalogue { display: grid; grid-template-columns: repeat(auto-fill, minmax(220px, 1fr)); gap: 16px; }
.page { display: grid; grid-template-columns: 240px 1fr; grid-template-areas: "menu contenu"; }
´´´
La première ligne crée une grille de cartes qui s'adapte seule à la largeur, sans aucune media query.

### Positionnement
´position: relative´ (décalage par rapport à sa place), ´absolute´ (par rapport au parent positionné le plus proche), ´fixed´ (par rapport à la fenêtre), ´sticky´ (colle en haut lors du défilement). ´z-index´ règle la superposition.

### Responsive design
´´´css
.conteneur { max-width: 1100px; margin: 0 auto; padding: 0 16px; }
img { max-width: 100%; height: auto; }
@media (max-width: 700px) {
  .page { grid-template-columns: 1fr; }
}
h1 { font-size: clamp(1.5rem, 4vw, 2.5rem); }
´´´
Approche **mobile first** : styles de base pour petit écran, puis ´@media (min-width: ...)´ pour élargir. Unités relatives : ´rem´ (taille de police racine), ´%´, ´vw/vh´, ´fr´.

### Variables CSS
´´´css
:root { --couleur-primaire: #0057b8; --espace: 16px; }
.bouton { background: var(--couleur-primaire); padding: var(--espace); }
@media (prefers-color-scheme: dark) { :root { --couleur-fond: #111; } }
´´´

>+ Cascade : importance, spécificité (id > classe > balise), ordre. ´box-sizing: border-box´. Flexbox pour un axe, Grid pour deux. Responsive : mobile first, unités relatives, ´minmax´/´auto-fill´, media queries. Variables CSS pour les thèmes.
` },

    { t: 'Sécurité et stockage dans le navigateur', md: R`
### La politique de même origine
Une **origine** = protocole + domaine + port (´https://boutique.fr:443´). Le navigateur empêche un script d'une origine de **lire** les réponses d'une autre origine. Sans cette règle, n'importe quel site pourrait lire vos e-mails ouverts dans un autre onglet.

### CORS : autoriser explicitement
Si votre front (´https://app.boutique.fr´) appelle votre API (´https://api.boutique.fr´), ce sont deux origines différentes : l'**API** doit répondre avec ´Access-Control-Allow-Origin: https://app.boutique.fr´. Pour les requêtes « non simples » (JSON, en-tête ´Authorization´, PUT/DELETE), le navigateur envoie d'abord une requête de **pré-vérification** ´OPTIONS´.

>! CORS se configure **sur le serveur**. Une erreur CORS dans la console ne se corrige pas dans le code du front. Et ´Access-Control-Allow-Origin: *´ est incompatible avec l'envoi de cookies.

### XSS (Cross-Site Scripting)
Un attaquant parvient à faire exécuter **son** JavaScript dans **votre** page (un commentaire contenant ´<script>´, un nom d'utilisateur piégé) : il peut alors agir au nom de l'utilisateur.
- Échapper toute donnée affichée : React, Angular et Vue le font automatiquement… sauf avec ´dangerouslySetInnerHTML´, ´[innerHTML]´, ´v-html´ ou ´element.innerHTML´.
- Ajouter une **Content-Security-Policy** qui interdit les scripts non autorisés.

### CSRF (Cross-Site Request Forgery)
Un site malveillant fait envoyer par votre navigateur une requête vers un site où vous êtes connecté (le cookie part automatiquement). Protections : cookies ´SameSite=Lax´ ou ´Strict´, jeton anti-CSRF, vérification de l'en-tête ´Origin´.

### Où stocker quoi ?
| Stockage | Capacité | Durée | Envoyé au serveur | Usage |
|---|---|---|---|---|
| Cookie | ~4 Ko | configurable | **oui**, à chaque requête | session (´HttpOnly; Secure; SameSite´) |
| ´localStorage´ | ~5 Mo | permanente | non | préférences, brouillons |
| ´sessionStorage´ | ~5 Mo | l'onglet | non | état temporaire |
| IndexedDB | grande | permanente | non | données hors ligne volumineuses |
| Cache Storage | grande | permanente | non | fichiers pour le mode hors ligne (service worker) |

>! Tout ce qui est stocké côté navigateur est lisible et modifiable par l'utilisateur, et ´localStorage´ est lisible par n'importe quel script de la page (donc par une attaque XSS). Pas de secret, pas de donnée sensible non chiffrée.

>+ Même origine = protocole + domaine + port. CORS se règle côté serveur. XSS : échapper, CSP, jamais d'´innerHTML´ avec des données. CSRF : SameSite + jeton. Session dans un cookie ´HttpOnly´, rien de secret dans ´localStorage´.
` },

    { t: 'Performance et stratégies de rendu', md: R`
### Mesurer d'abord
Les **Core Web Vitals** de Google mesurent l'expérience réelle :
| Indicateur | Mesure | Bon |
|---|---|---|
| **LCP** (Largest Contentful Paint) | temps d'affichage du plus grand élément visible | < 2,5 s |
| **INP** (Interaction to Next Paint) | réactivité après un clic ou une frappe | < 200 ms |
| **CLS** (Cumulative Layout Shift) | sauts de mise en page pendant le chargement | < 0,1 |

Outils : Lighthouse (DevTools), PageSpeed Insights, onglet Performance.

### Les leviers principaux
- **Moins d'octets** : images compressées et au bon format (WebP, AVIF), taille adaptée (´srcset´), JavaScript minifié et découpé (**code splitting** : charger le code d'une page seulement quand on y va), compression gzip/brotli.
- **Moins d'attente** : CDN proche des utilisateurs, **cache HTTP** (fichiers versionnés ´app.3f9a.js´ avec ´Cache-Control: max-age=31536000, immutable´), HTTP/2-3, ´preconnect´ vers les domaines tiers.
- **Chargement intelligent** : ´loading="lazy"´ sur les images hors écran, ´defer´ sur les scripts, polices avec ´font-display: swap´.
- **Stabilité** : ´width´/´height´ sur les images et emplacements réservés pour éviter les sauts (CLS).
- **Réactivité** : pas de longues tâches JavaScript sur le fil principal ; débouncer les événements fréquents (´input´, ´scroll´) ; Web Workers pour les calculs lourds.

### Où construire le HTML ? Les stratégies de rendu
| Stratégie | Principe | Points forts | Points faibles |
|---|---|---|---|
| **CSR** (rendu côté client, SPA) | le serveur envoie une page vide + du JavaScript qui construit tout | applications très interactives, serveur simple | premier affichage plus lent, SEO plus délicat |
| **SSR** (rendu côté serveur) | le serveur génère le HTML à chaque requête, puis le JS « hydrate » la page | premier affichage rapide, SEO | serveur plus sollicité |
| **SSG** (génération statique) | HTML généré une fois au moment du build | ultra rapide, hébergement simple (CDN) | contenu qui change peu |
| **ISR / hybride** | pages statiques régénérées périodiquement ou à la demande | compromis | complexité |

L'**hydratation** consiste à attacher les gestionnaires d'événements au HTML déjà rendu par le serveur. Next.js, Nuxt, Angular SSR, SvelteKit, Astro proposent ces stratégies, souvent mélangées page par page.

### PWA (Progressive Web App)
Un site peut devenir installable et fonctionner hors ligne grâce à un **manifeste** (nom, icônes) et à un **service worker** (un script qui intercepte les requêtes réseau et sert des réponses depuis un cache).

>+ Mesurer (LCP, INP, CLS) avant d'optimiser. Moins d'octets, moins d'allers-retours, cache longue durée sur les fichiers versionnés, lazy loading, dimensions réservées. CSR pour l'interactivité, SSR/SSG pour le premier affichage et le SEO.
` },
  ]);
})();
