/* Bibliothèque — Web : HTTP, API REST, sécurité, expressions régulières. */
(function () {
  const R = String.raw;
  const I = (t, quand, code, note, lang) => ({ t, quand, code, note, lang });
  RD.addBiblio({
    id: 'web', titre: 'Web, HTTP & API', icone: '🌐', lang: 'text',
    resume: 'Méthodes et codes HTTP, en-têtes, conception d\'API REST, authentification, CORS, sécurité, expressions régulières.',
    intro: R`Quand vous ouvrez une page ou qu'une application mobile charge des données, un **client** envoie une **requête HTTP** à un **serveur**, qui renvoie une **réponse**. Une requête = une méthode (´GET´…), une adresse (URL), des en-têtes, parfois un corps (JSON). Une réponse = un **code de statut** (´200´, ´404´…), des en-têtes et un corps.`,
    groupes: [
      { titre: 'Méthodes HTTP', items: [
        I('GET', 'Lire une ressource, sans rien modifier.', R`GET /produits?categorie=livres&page=2
GET /produits/42`, R`Sûre et **idempotente** (la répéter ne change rien). Pas de corps ; les filtres vont dans l'URL.`),
        I('POST', 'Créer une ressource, déclencher une action.', R`POST /produits
Content-Type: application/json

{ "nom": "Souris", "prix": 19.9 }`, R`Non idempotente : deux POST créent deux produits. Réponse habituelle : ´201 Created´ + en-tête ´Location: /produits/43´.`),
        I('PUT', 'Remplacer entièrement une ressource.', R`PUT /produits/42
{ "nom": "Souris sans fil", "prix": 24.9, "stock": 10 }`, R`Idempotente. Les champs absents sont effacés (remplacement complet).`),
        I('PATCH', 'Modifier une partie d\'une ressource.', R`PATCH /produits/42
{ "prix": 22.9 }`),
        I('DELETE', 'Supprimer une ressource.', R`DELETE /produits/42`, R`Idempotente. Réponse : ´204 No Content´.`),
        I('OPTIONS, HEAD', 'Pré-vérification CORS, vérifier l\'existence sans télécharger.', R`OPTIONS /produits     → Allow: GET, POST
HEAD /gros-fichier.zip → seulement les en-têtes (taille, date)`),
      ] },
      { titre: 'Codes de statut', intro: R`Le premier chiffre donne la famille : **2xx** succès, **3xx** redirection, **4xx** erreur du **client** (la requête est fautive), **5xx** erreur du **serveur** (bug, panne).`, items: [
        I('200 OK', 'Succès avec un contenu.', R`GET /produits/42 → 200 + JSON`),
        I('201 Created', 'Ressource créée (après un POST).', R`POST /produits → 201 + Location: /produits/43`),
        I('204 No Content', 'Succès sans contenu (DELETE, PUT).', R`DELETE /produits/42 → 204`),
        I('301 / 302 / 304', 'Redirections et cache.', R`301 Moved Permanently   → l'adresse a changé définitivement (SEO)
302 Found               → redirection temporaire (après un login)
304 Not Modified        → la version en cache est toujours bonne`),
        I('400 Bad Request', 'Requête mal formée ou données invalides.', R`{ "erreur": "Le champ 'prix' doit être positif" }`, R`Certaines API utilisent ´422 Unprocessable Entity´ pour les erreurs de validation.`),
        I('401 Unauthorized', 'Pas authentifié (pas de jeton, jeton expiré).', R`→ « Qui êtes-vous ? » Se connecter.`),
        I('403 Forbidden', 'Authentifié mais pas autorisé.', R`→ « Je sais qui vous êtes, mais vous n'avez pas le droit. »`, R`401 = identité inconnue ; 403 = droits insuffisants.`),
        I('404 Not Found', 'La ressource n\'existe pas.', R`GET /produits/9999 → 404`),
        I('405, 409, 429', 'Autres erreurs client fréquentes.', R`405 Method Not Allowed → méthode non prise en charge sur cette route
409 Conflict           → conflit (e-mail déjà utilisé, version modifiée entre-temps)
429 Too Many Requests  → limite de débit atteinte (rate limiting), réessayer plus tard`),
        I('500 / 502 / 503 / 504', 'Erreurs serveur.', R`500 Internal Server Error → exception non gérée (voir les logs du serveur)
502 Bad Gateway           → le proxy (nginx) n'arrive pas à joindre l'application
503 Service Unavailable   → surcharge ou maintenance
504 Gateway Timeout       → l'application a mis trop de temps à répondre`),
      ] },
      { titre: 'En-têtes utiles', items: [
        I('Format des données', 'Dire ce qu\'on envoie et ce qu\'on accepte.', R`Content-Type: application/json
Accept: application/json
Content-Type: multipart/form-data   (envoi de fichiers)`),
        I('Authentification', 'Prouver son identité.', R`Authorization: Bearer eyJhbGciOiJIUzI1NiIs...
Authorization: Basic dXNlcjpwYXNz          (identifiant:mot de passe en base64 — uniquement en HTTPS)
Cookie: session=abc123`),
        I('Cache', 'Éviter de retélécharger.', R`Cache-Control: public, max-age=31536000, immutable   (fichiers versionnés : app.3f9a.js)
Cache-Control: no-store                               (données sensibles)
ETag: "v42"  ↔  If-None-Match: "v42"  → 304`),
        I('Sécurité', 'En-têtes recommandés sur un site.', R`Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: default-src 'self'
X-Content-Type-Options: nosniff
Set-Cookie: session=...; HttpOnly; Secure; SameSite=Lax`),
      ] },
      { titre: 'Concevoir une API REST', items: [
        I('Nommer les routes', 'Une URL = une ressource (un nom), la méthode = l\'action.', R`GET    /clients              liste
POST   /clients              création
GET    /clients/7            détail
PATCH  /clients/7            modification
DELETE /clients/7            suppression
GET    /clients/7/commandes  sous-ressource
❌ /getClients, /createClient, /deleteClient?id=7`),
        I('Filtrer, trier, paginer', 'Listes volumineuses.', R`GET /produits?categorie=2&prix_max=50&tri=-prix&page=3&taille=20
→ { "donnees": [...], "page": 3, "total": 412 }`),
        I('Format d\'erreur cohérent', 'Que le client sache quoi afficher.', R`HTTP/1.1 400 Bad Request
{ "code": "VALIDATION", "message": "Données invalides",
  "details": [{ "champ": "email", "erreur": "format invalide" }] }`, '', 'json'),
        I('Versionner', 'Faire évoluer l\'API sans casser les clients existants.', R`/api/v1/produits  →  /api/v2/produits
(ou un en-tête : Accept: application/vnd.monapi.v2+json)`),
        I('REST, GraphQL, gRPC, WebSocket', 'Choisir un style d\'API.', R`REST       : ressources + HTTP, simple, cache facile — le choix par défaut
GraphQL    : le client demande exactement les champs voulus — front riches, mobiles
gRPC       : binaire, très rapide, contrat strict — communication entre microservices
WebSocket  : connexion permanente bidirectionnelle — chat, temps réel
SSE        : flux serveur → client — notifications, progression`),
      ] },
      { titre: 'Authentification et sécurité', items: [
        I('Session ou jeton (JWT)', 'Garder un utilisateur connecté.', R`Session : le serveur garde l'état ; le navigateur n'a qu'un cookie « session=abc ».
           + révocation immédiate  − état à partager entre serveurs
JWT     : le client garde un jeton signé contenant son identité (header.payload.signature).
           + sans état  − difficile à révoquer : durée de vie courte + jeton de rafraîchissement`, R`Un JWT est **signé, pas chiffré** : n'importe qui peut lire son contenu (décodage base64). N'y mettez jamais de secret.`),
        I('OAuth 2 / OpenID Connect', '« Se connecter avec Google », accès délégué.', R`1. L'app redirige vers le fournisseur (Google…)
2. L'utilisateur s'y connecte et accepte
3. Le fournisseur renvoie un code à l'app
4. L'app échange ce code contre un jeton d'accès (+ id_token avec OIDC)`),
        I('CORS', 'Erreur « blocked by CORS policy » dans le navigateur.', R`Le navigateur bloque un appel de https://monfront.fr vers https://api.fr
sauf si l'API répond :
Access-Control-Allow-Origin: https://monfront.fr
Access-Control-Allow-Methods: GET, POST, PATCH
Access-Control-Allow-Headers: Content-Type, Authorization`, R`CORS se règle **côté serveur (API)**, pas côté front. Ce n'est pas une protection de l'API : curl ou Postman ne sont pas concernés.`),
        I('Les attaques à connaître (OWASP)', 'Sécuriser une application web.', R`Injection SQL     → requêtes paramétrées
XSS               → échapper toute donnée affichée, CSP, pas d'innerHTML avec une saisie
CSRF              → cookies SameSite, jeton anti-CSRF
Mots de passe     → hachage bcrypt/argon2, jamais en clair
Contrôle d'accès  → vérifier les droits côté serveur à chaque requête (pas seulement masquer un bouton)
Secrets           → variables d'environnement / coffre-fort, jamais dans Git
Dépendances       → mises à jour, npm audit / pip-audit`),
      ] },
      { titre: 'Expressions régulières', intro: R`Une **expression régulière** (regex) décrit un motif de texte : valider un format, chercher, extraire, remplacer. Elles existent dans tous les langages et dans ´grep´, ´sed´, les éditeurs de code.`, items: [
        I('Caractères et classes', 'Les briques de base.', R`.        n'importe quel caractère
\d \w \s chiffre, lettre/chiffre/_, espace     (\D \W \S : le contraire)
[abc]    a, b ou c        [a-z0-9]  intervalle        [^0-9]  tout sauf un chiffre
^ $      début / fin de la chaîne
\b       limite de mot
\.       un vrai point (échappé)`),
        I('Quantificateurs', 'Répétitions.', R`a*      0 ou plus
a+      1 ou plus
a?      0 ou 1
a{3}    exactement 3      a{2,5}  de 2 à 5
.*?     version « paresseuse » (le moins possible)`),
        I('Groupes et alternatives', 'Extraire des morceaux.', R`(\d{4})-(\d{2})-(\d{2})     groupes capturants → $1, $2, $3
(?<annee>\d{4})             groupe nommé
chat|chien                  alternative
(?:abc)+                    groupe non capturant`),
        I('Motifs courants', 'Valider un format.', R`Code postal FR   ^\d{5}$
Date ISO         ^\d{4}-\d{2}-\d{2}$
Heure            ^([01]\d|2[0-3]):[0-5]\d$
Email (simple)   ^[^\s@]+@[^\s@]+\.[^\s@]+$
Téléphone FR     ^0[1-9](\s?\d{2}){4}$
Hexa couleur     ^#([0-9a-fA-F]{3}){1,2}$`, R`Pour les e-mails, une regex simple suffit : la seule vraie validation est l'envoi d'un e-mail de confirmation.`),
        I('Utiliser une regex dans un langage', 'Syntaxe par langage.', R`Python : re.fullmatch(r"\d{5}", cp)   re.findall(r"\d+", txt)   re.sub(r"\s+", " ", txt)
JS/TS  : /^\d{5}$/.test(cp)           txt.match(/\d+/g)          txt.replace(/\s+/g, " ")
Java   : cp.matches("\\d{5}")         Pattern.compile("\\d+").matcher(txt)
Dart   : RegExp(r'^\d{5}$').hasMatch(cp)`, R`En Java, chaque ´\´ s'écrit ´\\´ dans la chaîne. En Python et Dart, utilisez une chaîne brute ´r"..."´.`),
      ] },
    ],
  });
})();
