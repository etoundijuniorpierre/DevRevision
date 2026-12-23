(function () {
  const R = String.raw;
  RD.module({
    id: 'web-concepts', track: 'frontend', title: 'Concepts web : HTML, CSS, DOM, navigateur',
    intro: 'Les bases que tout développeur frontend doit maîtriser, quel que soit le framework : sémantique HTML, CSS (cascade, boîte, flex, grid), DOM et événements, fonctionnement du navigateur, performance, accessibilité et sécurité côté client.',
    cours: R`
## HTML sémantique
Utilisez la balise qui a le **sens** voulu : ´<header>´, ´<nav>´, ´<main>´, ´<article>´, ´<section>´, ´<aside>´, ´<footer>´, ´<button>´ (et non un ´<div>´ cliquable), ´<label for="id">´ associé à chaque champ. Bénéfices : accessibilité (lecteurs d'écran), SEO, maintenance.

## CSS
- **Cascade** : à spécificité égale, la dernière règle gagne. **Spécificité** : style en ligne > ´#id´ > ´.classe´ / ´[attr]´ / ´:hover´ > ´balise´. ´!important´ passe devant (à éviter).
- **Modèle de boîte** : contenu + padding + border + margin. ´box-sizing: border-box´ inclut padding et bordure dans ´width´.
- **Positionnement** : ´static´ (défaut), ´relative´ (décalé, garde sa place), ´absolute´ (par rapport à l'ancêtre positionné), ´fixed´ (par rapport à la fenêtre), ´sticky´.
- **Flexbox** (1 dimension) : ´display: flex; justify-content´ (axe principal) ; ´align-items´ (axe secondaire) ; ´flex: 1´.
- **Grid** (2 dimensions) : ´grid-template-columns: repeat(3, 1fr); gap: 1rem;´.
- **Responsive** : ´@media (max-width: 600px) { … }´, unités ´rem´, ´%´, ´vw´, approche *mobile first*.

## DOM et événements
´´´js
const btn = document.querySelector('#envoyer');
btn.addEventListener('click', (e) => { e.preventDefault(); /* … */ });
´´´
Un événement **descend** (capture) puis **remonte** (bouillonnement / bubbling) vers les ancêtres. La **délégation** consiste à écouter un parent unique et à lire ´e.target´. ´e.stopPropagation()´ arrête la remontée ; ´e.preventDefault()´ annule l'action par défaut (soumission, lien…).

## Le navigateur
1. Analyse du HTML → **DOM** ; du CSS → **CSSOM** ; fusion → arbre de rendu.
2. **Layout** (calcul des positions) → **Paint** → **Composite**.
3. Un ´<script>´ classique **bloque** l'analyse du HTML : utilisez ´defer´ (exécuté après l'analyse, dans l'ordre) ou ´async´ (dès que téléchargé).
Stockage : cookies (envoyés au serveur à chaque requête), ´localStorage´ (persistant, ~5 Mo, même origine), ´sessionStorage´ (onglet).

## Performance (Core Web Vitals)
**LCP** (affichage du plus grand élément), **INP** (réactivité aux interactions), **CLS** (stabilité visuelle). Leviers : images compressées et dimensionnées (´width´/´height´, ´loading="lazy"´), découpage du JavaScript (lazy loading), cache HTTP, CDN, compression.

## Sécurité côté client
- **XSS** : injection de script via une donnée affichée. Ne jamais insérer de HTML non échappé (´innerHTML´ avec une saisie utilisateur). Les frameworks échappent par défaut.
- **CSRF** : requête forgée depuis un autre site avec les cookies de la victime → cookies ´SameSite´, jeton anti-CSRF.
- **CORS** : le navigateur bloque la lecture d'une réponse d'une **autre origine** sauf si le serveur l'autorise (´Access-Control-Allow-Origin´).
- Ne stockez pas de secrets dans le code frontend : il est lisible par tous.

## Accessibilité (a11y)
Textes alternatifs (´alt´), contrastes suffisants, navigation au clavier (´Tab´, focus visible), labels de formulaires, attributs ARIA **seulement** quand le HTML natif ne suffit pas.
`,
    exercises: [
      { title: 'Balise sémantique', lvl: 1, q: 'Quel élément utiliser pour une action déclenchée au clic (ex. « Ajouter au panier ») ?', opts: ['´<div onclick="…">´', '´<span>´ stylé', '´<button type="button">´', '´<a href="#">´'], ans: 2,
        explain: '´<button>´ est focusable, activable au clavier (Entrée/Espace) et annoncé comme bouton par les lecteurs d\'écran. ´<a>´ sert à **naviguer**.' },
      { title: 'Spécificité', lvl: 2, q: 'Le paragraphe ´<p id="intro" class="texte">´ est soumis à ´p { color: red }´, ´.texte { color: green }´ et ´#intro { color: blue }´. Quelle couleur ?', opts: ['red', 'green', 'blue', 'celle de la dernière règle écrite'], ans: 2,
        explain: 'Spécificité : id (1,0,0) > classe (0,1,0) > balise (0,0,1). L\'ordre ne compte qu\'à spécificité égale.' },
      { title: 'box-sizing', lvl: 2, kind: 'text', q: 'Quelle est la largeur totale affichée (en px) de cette boîte, marges exclues ?', code: '.boite {\n  box-sizing: content-box;\n  width: 200px;\n  padding: 10px;\n  border: 5px solid black;\n  margin: 20px;\n}', codeLang: 'css',
        ans: ['230', '230px'], explain: '200 + 2×10 (padding) + 2×5 (bordure) = 230 px. Avec ´border-box´, ce serait 200 px.' },
      { title: 'Flexbox', lvl: 1, q: 'Dans un conteneur ´display: flex´ (direction ligne), quelle propriété centre les enfants **horizontalement** ?', opts: ['´align-items: center´', '´justify-content: center´', '´text-align: center´', '´vertical-align: middle´'], ans: 1,
        explain: '´justify-content´ agit sur l\'axe principal (horizontal en ´row´), ´align-items´ sur l\'axe secondaire.' },
      { title: 'Flex ou Grid', lvl: 1, q: 'Pour une mise en page en **deux dimensions** (lignes et colonnes alignées), on choisit plutôt :', opts: ['Flexbox', 'CSS Grid', 'float', 'position: absolute'], ans: 1,
        explain: 'Flexbox est idéal pour aligner sur un seul axe (barre de navigation, liste de boutons).' },
      { title: 'position: absolute', lvl: 2, q: 'Un élément en ´position: absolute´ se positionne par rapport à…', opts: ['la fenêtre', 'son parent direct, toujours', 'son plus proche ancêtre **positionné** (non ´static´), sinon le bloc initial', 'sa position normale'], ans: 2,
        explain: 'D\'où le réflexe ´position: relative´ sur le conteneur.' },
      { title: 'Media query', lvl: 1, q: 'Dans une approche *mobile first*, quelle media query ajoute les styles pour les écrans larges ?', opts: ['´@media (max-width: 768px)´', '´@media (min-width: 768px)´', '´@media print´', '´@media (orientation: portrait)´'], ans: 1,
        explain: 'On écrit d\'abord le style mobile (par défaut), puis on **enrichit** à partir d\'une largeur minimale.' },
      { title: 'Propagation des événements', lvl: 2, kind: 'text', q: 'On clique sur le bouton. Qu\'affiche la console ? (lettres séparées par une espace)', code: "<div id=\"d\"><button id=\"b\">OK</button></div>\n\nd.addEventListener('click', () => console.log('D'));\nb.addEventListener('click', () => console.log('B'));\ndocument.addEventListener('click', () => console.log('X'));", codeLang: 'js',
        ans: ['B D X', 'BDX', 'B, D, X'], explain: 'Bouillonnement : la cible d\'abord, puis ses ancêtres jusqu\'à ´document´.' },
      { title: 'Délégation d\'événements', lvl: 2, q: 'Une liste de 1000 ´<li>´ change souvent. Quelle approche est la plus efficace pour gérer les clics ?', opts: ['Un écouteur sur chaque ´<li>´', 'Un seul écouteur sur le ´<ul>´ et lire ´e.target.closest(\'li\')´', 'Un ´setInterval´ qui vérifie les clics', 'Un attribut ´onclick´ par ´<li>´'], ans: 1,
        explain: 'La délégation fonctionne aussi pour les éléments ajoutés plus tard et économise la mémoire.' },
      { title: 'preventDefault', lvl: 1, q: 'Que fait ´e.preventDefault()´ dans le gestionnaire ´submit´ d\'un formulaire ?', opts: ['Arrête la remontée de l\'événement', 'Empêche le rechargement de la page (envoi natif du formulaire)', 'Vide le formulaire', 'Désactive le bouton'], ans: 1,
        explain: '´stopPropagation()´ est l\'autre méthode, qui arrête la propagation.' },
      { title: 'defer et async', lvl: 2, q: 'Quelle est la différence entre ´<script defer>´ et ´<script async>´ ?', opts: ['Aucune', '´defer´ exécute après l\'analyse du HTML, dans l\'ordre ; ´async´ exécute dès le téléchargement, dans un ordre quelconque', '´async´ bloque le rendu', '´defer´ ne marche qu\'en bas de page'], ans: 1,
        explain: '´defer´ convient aux scripts qui manipulent le DOM ou dépendent les uns des autres ; ´async´ aux scripts indépendants (statistiques).' },
      { title: 'Chemin de rendu', lvl: 2, q: 'Quel est l\'ordre des étapes de rendu du navigateur ?', opts: ['Paint → Layout → DOM', 'DOM + CSSOM → arbre de rendu → Layout → Paint → Composite', 'Layout → DOM → Paint', 'CSSOM → Composite → DOM'], ans: 1,
        explain: 'Modifier une dimension relance le **layout** (coûteux) ; modifier ´transform´ ou ´opacity´ ne touche que la composition.' },
      { title: 'Stockage navigateur', lvl: 1, q: 'Quelle donnée est envoyée automatiquement au serveur à chaque requête vers son domaine ?', opts: ['´localStorage´', '´sessionStorage´', 'Les cookies', 'IndexedDB'], ans: 2,
        explain: 'Un cookie de session sensible doit être ´HttpOnly´ (illisible en JS), ´Secure´ (HTTPS) et ´SameSite´.' },
      { title: 'XSS', lvl: 2, q: 'Quel code est vulnérable à une faille XSS si ´commentaire´ vient d\'un utilisateur ?', opts: ['´el.textContent = commentaire´', '´el.innerHTML = commentaire´', '´<p>{commentaire}</p>´ en React', '´{{ commentaire }}´ en Angular'], ans: 1,
        explain: '´innerHTML´ interprète le HTML (ex. ´<img src=x onerror=…>´). ´textContent´ et les frameworks échappent la valeur.' },
      { title: 'CORS', lvl: 2, q: 'Le site ´https://app.fr´ appelle ´https://api.fr´ et obtient une erreur CORS. Où se corrige-t-elle ?', opts: ['Dans le code frontend avec un en-tête spécial', 'Côté **serveur** de l\'API, en autorisant l\'origine ´https://app.fr´', 'En désactivant HTTPS', 'Dans le DNS'], ans: 1,
        explain: 'CORS est une protection du **navigateur** : c\'est le serveur qui déclare les origines autorisées (´Access-Control-Allow-Origin´).' },
      { title: 'Même origine', lvl: 2, q: 'Lesquelles de ces URL ont la **même origine** que ´https://site.fr/page´ ?', opts: ['´https://site.fr/autre/page´', '´http://site.fr/page´', '´https://api.site.fr´', '´https://site.fr:8443´'], ans: [0],
        explain: 'Origine = schéma + hôte + port. Changer l\'un des trois change l\'origine.' },
      { title: 'Core Web Vitals', lvl: 2, q: 'Une image sans dimensions qui fait « sauter » le texte au chargement dégrade quelle métrique ?', opts: ['LCP', 'INP', 'CLS', 'TTFB'], ans: 2,
        explain: 'CLS mesure les décalages de mise en page. Réservez la place avec ´width´/´height´ ou ´aspect-ratio´.' },
      { title: 'Optimiser les images', lvl: 1, q: 'Quelles pratiques améliorent le chargement des images ?', opts: ['´loading="lazy"´ pour les images sous la ligne de flottaison', 'Formats modernes (WebP, AVIF)', 'Servir une image adaptée à la taille d\'écran (´srcset´)', 'Toujours utiliser des PNG non compressés'], ans: [0, 1, 2],
        explain: 'Les images représentent souvent la majorité du poids d\'une page.' },
      { title: 'Accessibilité', lvl: 1, q: 'Quel attribut est indispensable sur une image informative ?', opts: ['´title´', '´alt´ décrivant l\'image', '´aria-hidden="true"´', '´role="img"´ seulement'], ans: 1,
        explain: 'Une image purement décorative prend ´alt=""´ pour être ignorée par les lecteurs d\'écran.' },
      { title: 'Labels de formulaire', lvl: 1, q: 'Comment associer correctement un libellé à un champ ?', opts: ['Mettre le texte dans ´placeholder´ seulement', '´<label for="email">E-mail</label><input id="email">´', 'Un ´<span>´ à côté du champ', 'Un ´title´ sur le champ'], ans: 1,
        explain: 'Le label agrandit aussi la zone cliquable et est lu par les lecteurs d\'écran. Un placeholder disparaît à la saisie.' },
      { title: 'Event loop', lvl: 3, kind: 'text', q: 'Qu\'affiche ce code ? (lettres séparées par une espace)', code: "console.log('1');\nsetTimeout(() => console.log('2'), 0);\nPromise.resolve().then(() => console.log('3'));\nconsole.log('4');", codeLang: 'js',
        ans: ['1 4 3 2', '1432', '1, 4, 3, 2'], explain: 'Code synchrone d\'abord (1, 4), puis les **microtâches** (promesses : 3), puis les **macrotâches** (setTimeout : 2).' },
      { title: 'HTTP et cache', lvl: 2, q: 'Quel en-tête permet au navigateur de garder un fichier ´app.3f9a1c.js´ un an sans le redemander ?', opts: ['´Content-Type: text/javascript´', '´Cache-Control: public, max-age=31536000, immutable´', '´Cache-Control: no-store´', '´Connection: keep-alive´'], ans: 1,
        explain: 'Le hash dans le nom de fichier change à chaque version : on peut donc le mettre en cache très longtemps (*cache busting*).' },
    ],
  });
})();
