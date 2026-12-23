/* SQL : analyses, fenêtres, pièges des NULL, conception, optimisation. Tout s'exécute dans SQLite. */
(function () {
  const R = String.raw;
  const { q, t, sql } = RD.dsl;
  const A = { group: '12. Analyses' }, F = { group: '13. Fonctions de fenêtre avancées' }, P = { group: '14. Pièges et NULL' }, C = { group: '15. Conception et contraintes' }, O = { group: '16. Performances et sécurité' };
  const g = (grp, extra) => Object.assign({}, grp, extra || {});
  RD.extend('sql', [
    sql('ca-mois', 2, 'Chiffre d\'affaires par mois', 'Pour les commandes **livrées**, affichez `mois` (format `AAAA-MM`) et `ca` (arrondi à 2 décimales), du plus ancien au plus récent.', R`SELECT strftime('%Y-%m', c.date_commande) AS mois,
       ROUND(SUM(l.quantite * l.prix_unitaire), 2) AS ca
FROM commandes c
JOIN lignes_commande l ON l.commande_id = c.id
WHERE c.statut = 'livrée'
GROUP BY mois
ORDER BY mois;`, 'On extrait le mois de la date, puis on groupe dessus. PostgreSQL : `to_char(date, \'YYYY-MM\')` ou `date_trunc(\'month\', date)` ; MySQL : `DATE_FORMAT(date, \'%Y-%m\')`.', g(A, { ordered: true })),
    sql('pivot', 3, 'Une colonne par statut', 'Une ligne par client ayant commandé : `client_id`, puis le nombre de commandes `livrees`, `en_cours` et `annulees`. Triez par `client_id`.', R`SELECT client_id,
       COUNT(*) FILTER (WHERE statut = 'livrée')   AS livrees,
       COUNT(*) FILTER (WHERE statut = 'en cours') AS en_cours,
       COUNT(*) FILTER (WHERE statut = 'annulée')  AS annulees
FROM commandes
GROUP BY client_id
ORDER BY client_id;`, '`FILTER` limite un agrégat à certaines lignes (SQLite, PostgreSQL). Partout ailleurs : `SUM(CASE WHEN statut = \'livrée\' THEN 1 ELSE 0 END)`.', g(A, { ordered: true })),
    sql('part', 2, 'Part de chaque catégorie', 'Pour chaque catégorie, affichez `nom` et `part` : le pourcentage du **nombre de produits** qu\'elle représente, arrondi à 1 décimale. Triez par nom.', R`SELECT ca.nom, ROUND(100.0 * COUNT(p.id) / (SELECT COUNT(*) FROM produits), 1) AS part
FROM categories ca
LEFT JOIN produits p ON p.categorie_id = ca.id
GROUP BY ca.id
ORDER BY ca.nom;`, 'Avec `100` au lieu de `100.0`, la division entre entiers perdrait les décimales.', g(A, { ordered: true })),
    sql('plus-vendus', 2, 'Les produits les plus vendus', 'Affichez `nom` et `total` (quantité vendue, hors commandes annulées) des **3** produits les plus vendus. À égalité, ordre alphabétique.', R`SELECT p.nom, SUM(l.quantite) AS total
FROM lignes_commande l
JOIN commandes c ON c.id = l.commande_id
JOIN produits p ON p.id = l.produit_id
WHERE c.statut <> 'annulée'
GROUP BY p.id
ORDER BY total DESC, p.nom
LIMIT 3;`, 'Un second critère de tri rend le résultat stable : sans lui, deux exécutions peuvent donner un ordre différent.', g(A, { ordered: true })),
    sql('fideles', 2, 'Clients fidèles', 'Affichez le `nom` des clients ayant passé des commandes dans **au moins 2 mois différents**, par ordre alphabétique.', R`SELECT cl.nom
FROM clients cl
JOIN commandes c ON c.client_id = cl.id
GROUP BY cl.id
HAVING COUNT(DISTINCT strftime('%Y-%m', c.date_commande)) >= 2
ORDER BY cl.nom;`, '`COUNT(DISTINCT …)` ne compte chaque valeur qu\'une fois. Deux commandes le même mois ne suffisent pas.', g(A, { ordered: true })),
    sql('tout-achete', 3, 'Ont-ils acheté dans plusieurs rayons ?', 'Affichez le `nom` des clients qui ont acheté (commandes non annulées) dans **au moins 2 catégories** différentes, triés par nom.', R`SELECT cl.nom
FROM clients cl
JOIN commandes c ON c.client_id = cl.id AND c.statut <> 'annulée'
JOIN lignes_commande l ON l.commande_id = c.id
JOIN produits p ON p.id = l.produit_id
GROUP BY cl.id
HAVING COUNT(DISTINCT p.categorie_id) >= 2
ORDER BY cl.nom;`, 'Même méthode pour « dans **toutes** les catégories » : `= (SELECT COUNT(*) FROM categories)`. C\'est la division relationnelle.', g(A, { ordered: true })),
    sql('ensemble', 3, 'Achetés ensemble', 'Affichez les paires de produits présents dans une même commande : `a` et `b` (identifiants, `a < b`) et `fois`. Triez par `fois` décroissant, puis `a`, puis `b`.', R`SELECT x.produit_id AS a, y.produit_id AS b, COUNT(*) AS fois
FROM lignes_commande x
JOIN lignes_commande y ON y.commande_id = x.commande_id AND x.produit_id < y.produit_id
GROUP BY a, b
ORDER BY fois DESC, a, b;`, 'Une table jointe à elle-même. La condition `<` évite les doublons (1,2) / (2,1) et les paires (1,1). C\'est la base des recommandations.', g(A, { ordered: true })),
    sql('premiere', 2, 'Première et dernière commande', 'Pour chaque client ayant commandé : `client_id`, `premiere`, `derniere` et `jours` (nombre entier de jours entre les deux). Triez par `client_id`.', R`SELECT client_id, MIN(date_commande) AS premiere, MAX(date_commande) AS derniere,
       CAST(julianday(MAX(date_commande)) - julianday(MIN(date_commande)) AS INTEGER) AS jours
FROM commandes
GROUP BY client_id
ORDER BY client_id;`, 'SQLite n\'a pas de type date : `julianday` convertit en nombre de jours. Dans PostgreSQL, on soustrait directement deux dates.', g(A, { ordered: true })),
    sql('mois-vides', 3, 'Les mois sans vente aussi', 'Affichez chaque mois de `2024-01` à `2024-08` avec `n`, le nombre de commandes passées ce mois-là (**0** s\'il n\'y en a pas).', R`WITH RECURSIVE mois(m) AS (
  SELECT '2024-01-01'
  UNION ALL
  SELECT date(m, '+1 month') FROM mois WHERE m < '2024-08-01'
)
SELECT strftime('%Y-%m', m) AS mois, COUNT(c.id) AS n
FROM mois
LEFT JOIN commandes c ON strftime('%Y-%m', c.date_commande) = strftime('%Y-%m', m)
GROUP BY m
ORDER BY m;`, 'Un `GROUP BY` ne peut pas inventer un mois absent. On fabrique le calendrier avec une CTE récursive, puis `LEFT JOIN`. PostgreSQL a `generate_series`.', g(A, { ordered: true })),
    sql('mediane', 3, 'Le salaire médian', 'Calculez le salaire **médian** de l\'entreprise, colonne `mediane` (moyenne des deux valeurs centrales si le nombre est pair).', R`WITH r AS (
  SELECT salaire, ROW_NUMBER() OVER (ORDER BY salaire) AS rang, COUNT(*) OVER () AS n
  FROM employes
)
SELECT AVG(salaire) AS mediane FROM r WHERE rang IN ((n + 1) / 2, (n + 2) / 2);`, 'La médiane résiste aux valeurs extrêmes, contrairement à la moyenne. PostgreSQL : `percentile_cont(0.5) WITHIN GROUP (ORDER BY salaire)`.', g(A, { db: 'rh' })),
    sql('rayon-equipe', 2, 'Taille des équipes', 'Pour chaque responsable (quelqu\'un qui encadre au moins une personne) : `responsable` et `equipe`, le nombre de personnes encadrées **directement**. Triez par `equipe` décroissant, puis nom.', R`SELECT m.nom AS responsable, COUNT(*) AS equipe
FROM employes e
JOIN employes m ON m.id = e.manager_id
GROUP BY m.id
ORDER BY equipe DESC, m.nom;`, 'La jointure interne écarte d\'elle-même ceux qui n\'encadrent personne.', g(A, { db: 'rh', ordered: true })),

    sql('lag', 2, 'Combien de jours depuis la commande précédente ?', 'Pour chaque commande : `client_id`, `date_commande` et `precedente` (date de la commande précédente **du même client**, NULL pour la première). Triez par client puis date.', R`SELECT client_id, date_commande,
       LAG(date_commande) OVER (PARTITION BY client_id ORDER BY date_commande) AS precedente
FROM commandes
ORDER BY client_id, date_commande;`, '`LAG` regarde la ligne précédente de la fenêtre, `LEAD` la suivante. `PARTITION BY` recommence à zéro pour chaque client.', g(F, { ordered: true })),
    sql('derniere-ligne', 2, 'La dernière commande de chacun', 'Affichez `client_id`, `id` et `date_commande` de la commande **la plus récente** de chaque client, trié par `client_id`.', R`SELECT client_id, id, date_commande FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY client_id ORDER BY date_commande DESC, id DESC) AS rang
  FROM commandes
)
WHERE rang = 1
ORDER BY client_id;`, 'La recette à retenir : « la première ligne de chaque groupe ». PostgreSQL a aussi `DISTINCT ON`.', g(F, { ordered: true })),
    sql('rank-dense', 2, 'RANK ou DENSE_RANK', 'Classez les produits par `prix` décroissant : `nom`, `prix`, `rang` avec `RANK()` et `dense` avec `DENSE_RANK()`. Triez par prix décroissant, puis nom.', R`SELECT nom, prix, RANK() OVER (ORDER BY prix DESC) AS rang, DENSE_RANK() OVER (ORDER BY prix DESC) AS dense
FROM produits
ORDER BY prix DESC, nom;`, 'Après deux ex æquo au rang 2, `RANK` passe à 4 et `DENSE_RANK` à 3. `ROW_NUMBER` ne fait jamais d\'ex æquo.', g(F, { ordered: true })),
    sql('moyenne-mobile', 3, 'Moyenne mobile', 'Pour chaque commande **livrée**, triée par date puis id : `id`, `montant` (arrondi à 2) et `mobile`, la moyenne arrondie à 2 du montant de cette commande et des **2 précédentes**.', R`WITH m AS (
  SELECT c.id, c.date_commande, SUM(l.quantite * l.prix_unitaire) AS montant
  FROM commandes c JOIN lignes_commande l ON l.commande_id = c.id
  WHERE c.statut = 'livrée'
  GROUP BY c.id
)
SELECT id, ROUND(montant, 2) AS montant,
       ROUND(AVG(montant) OVER (ORDER BY date_commande, id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS mobile
FROM m
ORDER BY date_commande, id;`, 'La clause `ROWS BETWEEN` définit la fenêtre glissante. Sans elle, la fenêtre va du début jusqu\'à la ligne courante.', g(F, { ordered: true })),
    sql('part-service', 2, 'Part dans la masse salariale', 'Pour chaque employé rattaché à un service : `nom`, `service_id` et `part`, son salaire en % de celui de tout son service (1 décimale). Triez par service puis nom.', R`SELECT nom, service_id, ROUND(100.0 * salaire / SUM(salaire) OVER (PARTITION BY service_id), 1) AS part
FROM employes
WHERE service_id IS NOT NULL
ORDER BY service_id, nom;`, 'Contrairement à `GROUP BY`, une fenêtre calcule un total **sans** faire disparaître les lignes.', g(F, { db: 'rh', ordered: true })),
    sql('ntile', 3, 'Quatre tranches de prix', 'Répartissez les produits en **4** groupes de taille égale selon leur prix croissant (puis `id`) : `nom`, `tranche`. Triez par tranche, prix, id.', R`SELECT nom, NTILE(4) OVER (ORDER BY prix, id) AS tranche
FROM produits
ORDER BY tranche, prix, id;`, '`NTILE(4)` fabrique des quartiles, `NTILE(100)` des centiles.', g(F, { ordered: true })),
    sql('chemin', 3, 'Le chemin hiérarchique', 'Pour chaque employé, affichez `nom` et `chemin`, les noms depuis la direction séparés par ` > `. Triez par `chemin`.', R`WITH RECURSIVE h(id, nom, chemin) AS (
  SELECT id, nom, nom FROM employes WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.nom, h.chemin || ' > ' || e.nom FROM employes e JOIN h ON e.manager_id = h.id
)
SELECT nom, chemin FROM h ORDER BY chemin;`, 'La première partie donne les racines, la seconde descend d\'un niveau à chaque tour, jusqu\'à ne plus rien trouver.', g(F, { db: 'rh', ordered: true })),

    sql('not-in-null', 3, 'Le piège de NOT IN', 'Affichez le `nom` des employés qui n\'encadrent **personne**, par ordre alphabétique. (La colonne `manager_id` contient un NULL.)', R`SELECT nom FROM employes e
WHERE NOT EXISTS (SELECT 1 FROM employes x WHERE x.manager_id = e.id)
ORDER BY nom;`, '`id NOT IN (SELECT manager_id …)` ne renvoie **aucune ligne** dès que la liste contient un NULL : la comparaison devient inconnue. `NOT EXISTS` n\'a pas ce défaut.', g(P, { db: 'rh', ordered: true })),
    sql('null-egalite', 2, 'Tous ceux qui ne sont pas à Paris', 'Affichez `nom` et `ville` des clients qui n\'habitent **pas** Paris, **y compris** ceux dont la ville est inconnue. Triez par nom.', R`SELECT nom, ville FROM clients
WHERE ville <> 'Paris' OR ville IS NULL
ORDER BY nom;`, '`NULL <> \'Paris\'` ne vaut ni vrai ni faux : la ligne serait écartée. SQLite : `ville IS NOT \'Paris\'` ; PostgreSQL : `IS DISTINCT FROM`.', g(P, { ordered: true })),
    sql('avg-null', 3, 'Une moyenne sur les absents', 'Pour **chaque client** : `nom` et `panier`, le nombre moyen d\'articles par commande (2 décimales), avec **0** pour ceux qui n\'ont rien commandé. Triez par nom.', R`SELECT cl.nom, ROUND(COALESCE(AVG(q.n), 0), 2) AS panier
FROM clients cl
LEFT JOIN (
  SELECT c.client_id, SUM(l.quantite) AS n
  FROM commandes c JOIN lignes_commande l ON l.commande_id = c.id
  GROUP BY c.id
) q ON q.client_id = cl.id
GROUP BY cl.id
ORDER BY cl.nom;`, 'On additionne d\'abord par commande, puis on fait la moyenne par client. `COALESCE` transforme l\'absence de commande en 0.', g(P, { ordered: true })),
    sql('left-where', 2, 'La jointure externe annulée', 'Affichez **tous** les clients (`nom`) avec `n`, le nombre de leurs commandes `livrée`, 0 compris. Triez par nom.', R`SELECT cl.nom, COUNT(c.id) AS n
FROM clients cl
LEFT JOIN commandes c ON c.client_id = cl.id AND c.statut = 'livrée'
GROUP BY cl.id
ORDER BY cl.nom;`, 'Le filtre doit être dans le `ON`. Dans un `WHERE`, il élimine les lignes sans commande et transforme le `LEFT JOIN` en jointure ordinaire.', g(P, { ordered: true })),
    sql('double-comptage', 3, 'Un total gonflé', 'Affichez, pour chaque catégorie ayant des ventes, `nom`, `stock` (total en stock) et `vendus` (quantité totale vendue, toutes commandes). Triez par nom. Attention aux doublons créés par la jointure.', R`SELECT ca.nom,
       (SELECT SUM(p.stock) FROM produits p WHERE p.categorie_id = ca.id) AS stock,
       SUM(l.quantite) AS vendus
FROM categories ca
JOIN produits p ON p.categorie_id = ca.id
JOIN lignes_commande l ON l.produit_id = p.id
GROUP BY ca.id
ORDER BY ca.nom;`, 'Un produit vendu dans 3 commandes apparaît 3 fois après la jointure : `SUM(p.stock)` compterait son stock 3 fois. On calcule chaque total à part.', g(P, { ordered: true })),
    sql('like-echappe', 2, 'Chercher sans casse', 'Affichez le `nom` des produits dont le nom contient `de`, quelle que soit la casse, triés par nom.', R`SELECT nom FROM produits WHERE LOWER(nom) LIKE '%de%' ORDER BY nom;`, 'La casse de `LIKE` dépend du moteur : insensible par défaut dans SQLite et MySQL, sensible dans PostgreSQL (qui a `ILIKE`). `LOWER` donne le même résultat partout.', g(P, { ordered: true })),

    sql('table-contraintes', 2, 'Une table qui se défend', 'Créez la table `avis` : `id` clé primaire entière, `produit_id` entier **obligatoire**, `note` entière obligatoire **entre 1 et 5**, `commentaire` texte, `cree_le` texte obligatoire, valant par défaut la date courante (`CURRENT_DATE`).', R`CREATE TABLE avis (
  id INTEGER PRIMARY KEY,
  produit_id INTEGER NOT NULL,
  note INTEGER NOT NULL CHECK (note BETWEEN 1 AND 5),
  commentaire TEXT,
  cree_le TEXT NOT NULL DEFAULT CURRENT_DATE
);`, 'Une règle écrite dans la base s\'applique à **toutes** les applications qui l\'utilisent, même celle qui sera écrite dans cinq ans.', g(C, { db: 'vide', check: "INSERT OR IGNORE INTO avis (produit_id, note) VALUES (1, 5), (1, 6), (1, 0), (NULL, 3), (2, 1), (3, NULL); SELECT produit_id, note, commentaire, cree_le = CURRENT_DATE AS par_defaut FROM avis ORDER BY produit_id" })),
    sql('table-liaison', 2, 'Plusieurs à plusieurs', 'Des étudiants suivent plusieurs cours. Créez `etudiants(id, nom)`, `cours(id, titre)` et `inscriptions(etudiant_id, cours_id)` avec une **clé primaire composée** et deux clés étrangères. Textes obligatoires, identifiants entiers.', R`CREATE TABLE etudiants (id INTEGER PRIMARY KEY, nom TEXT NOT NULL);
CREATE TABLE cours (id INTEGER PRIMARY KEY, titre TEXT NOT NULL);
CREATE TABLE inscriptions (
  etudiant_id INTEGER NOT NULL REFERENCES etudiants(id),
  cours_id INTEGER NOT NULL REFERENCES cours(id),
  PRIMARY KEY (etudiant_id, cours_id)
);`, 'La clé composée empêche d\'inscrire deux fois la même personne au même cours. Une colonne `cours_1, cours_2, cours_3` serait une impasse.', g(C, { db: 'vide', check: "SELECT (SELECT group_concat(name || ':' || pk) FROM pragma_table_info('inscriptions')) AS cols, (SELECT COUNT(*) FROM pragma_foreign_key_list('inscriptions')) AS fk, (SELECT COUNT(*) FROM pragma_table_info('etudiants')) AS e, (SELECT COUNT(*) FROM pragma_table_info('cours')) AS c" })),
    sql('index-partiel', 3, 'Un index sur mesure', 'Créez l\'index `idx_en_cours` sur `commandes(client_id)`, limité aux commandes dont le statut est `en cours`.', R`CREATE INDEX idx_en_cours ON commandes(client_id) WHERE statut = 'en cours';`, 'Un index partiel est petit et rapide à entretenir. Idéal quand on ne cherche presque jamais que les lignes « actives ». (SQLite, PostgreSQL.)', g(C, { check: "SELECT name, tbl_name, sql LIKE '%WHERE%' AS partiel FROM sqlite_master WHERE type = 'index' AND name = 'idx_en_cours'" })),
    sql('unique-compose', 2, 'Pas deux fois le même', 'Empêchez deux produits de porter le même nom **dans la même catégorie** : créez l\'index unique `uq_produit` sur `produits(categorie_id, nom)`.', R`CREATE UNIQUE INDEX uq_produit ON produits(categorie_id, nom);`, 'L\'ordre des colonnes compte : cet index sert aussi aux recherches par `categorie_id` seul, mais pas par `nom` seul.', g(C, { check: "SELECT il.\"unique\", (SELECT group_concat(name) FROM pragma_index_info('uq_produit')) FROM pragma_index_list('produits') il WHERE il.name = 'uq_produit'" })),
    sql('trigger', 3, 'Mettre à jour le stock tout seul', 'Créez le déclencheur `maj_stock` : après l\'insertion d\'une ligne dans `lignes_commande`, il retire la quantité du stock du produit.', R`CREATE TRIGGER maj_stock AFTER INSERT ON lignes_commande
BEGIN
  UPDATE produits SET stock = stock - NEW.quantite WHERE id = NEW.produit_id;
END;`, '`NEW` désigne la ligne insérée. Puissant mais invisible depuis le code : à documenter, et à réserver aux règles qui doivent toujours s\'appliquer.', g(C, { check: "INSERT INTO lignes_commande VALUES (1, 12, 4, 9.90); SELECT stock FROM produits WHERE id = 12" })),
    sql('update-sous-requete', 3, 'Aligner les prix', 'Baissez de **10 %** le prix des produits **jamais commandés**.', R`UPDATE produits SET prix = prix * 0.9
WHERE NOT EXISTS (SELECT 1 FROM lignes_commande l WHERE l.produit_id = produits.id);`, 'Réflexe avant tout `UPDATE` : lancer le même filtre avec `SELECT` et compter les lignes.', g(C, { check: 'SELECT id, ROUND(prix, 2) FROM produits ORDER BY id' })),
    sql('dedoublonner', 3, 'Supprimer les doublons', 'La table `contacts` contient des doublons d\'`email`. Gardez pour chaque adresse la ligne de plus **petit** `id` et supprimez les autres. (La table est créée au début du code de départ.)', R`CREATE TABLE contacts (id INTEGER PRIMARY KEY, email TEXT);
INSERT INTO contacts (email) VALUES ('a@x.fr'), ('b@x.fr'), ('a@x.fr'), ('c@x.fr'), ('b@x.fr');

DELETE FROM contacts WHERE id NOT IN (SELECT MIN(id) FROM contacts GROUP BY email);`, 'Ensuite, créez un index `UNIQUE` sur `email` : sans lui, les doublons reviendront.', g(C, { db: 'vide', starter: "CREATE TABLE contacts (id INTEGER PRIMARY KEY, email TEXT);\nINSERT INTO contacts (email) VALUES ('a@x.fr'), ('b@x.fr'), ('a@x.fr'), ('c@x.fr'), ('b@x.fr');\n\n-- à vous\n", check: 'SELECT id, email FROM contacts ORDER BY id' })),
    sql('json', 3, 'Du JSON dans une colonne', 'Affichez une seule colonne `j` : un tableau JSON des villes distinctes des clients (sans NULL), triées par ordre alphabétique.', R`SELECT json_group_array(ville) AS j FROM (SELECT DISTINCT ville FROM clients WHERE ville IS NOT NULL ORDER BY ville);`, 'PostgreSQL : `json_agg`. On peut ainsi renvoyer à une API une structure imbriquée en une seule requête.', g(C)),

    q('sargable', 3, 'L\'index ignoré', 'Une table a un index sur `date_commande`. Quelle condition peut l\'**utiliser** ?', ['`date_commande >= \'2024-01-01\' AND date_commande < \'2025-01-01\'`', '`strftime(\'%Y\', date_commande) = \'2024\'`', '`date_commande LIKE \'%2024%\'`', '`date_commande || \'\' = \'2024-01-01\'`'], 'Appliquer une fonction à la colonne cache ses valeurs à l\'index. On transforme plutôt la condition en intervalle.', O),
    q('index-ordre', 3, 'Index composé', 'Avec un index sur `(ville, nom)`, quelle recherche n\'en profite **pas** ?', ['`WHERE nom = \'Diallo\'`', '`WHERE ville = \'Lyon\'`', '`WHERE ville = \'Lyon\' AND nom = \'Diallo\'`', '`WHERE ville = \'Lyon\' ORDER BY nom`'], 'Comme un annuaire trié par ville puis par nom : sans la ville, il faut le lire en entier.', O),
    q('keyset', 3, 'La page 10 000', '`LIMIT 20 OFFSET 200000` est très lent. Quelle solution ?', ['Repartir de la dernière ligne vue : `WHERE id > ? ORDER BY id LIMIT 20`', 'Ajouter un second `LIMIT` à la fin de la requête', 'Remplacer `OFFSET` par une sous-requête qui compte les lignes', 'Passer la colonne `id` en texte pour accélérer les comparaisons'], 'Avec `OFFSET`, la base lit puis jette 200 000 lignes. La pagination par curseur va directement au bon endroit.', O),
    q('explain', 2, 'Comprendre une lenteur', 'Que montre `EXPLAIN` (ou `EXPLAIN QUERY PLAN` dans SQLite) ?', ['Le chemin choisi : index utilisés, tables lues en entier', 'La signification de chaque mot-clé de la requête', 'La liste des erreurs de syntaxe et leur numéro de ligne', 'Une version corrigée et accélérée de la requête'], 'Cherchez `SCAN` (lecture complète) sur une grosse table. PostgreSQL : `EXPLAIN ANALYZE` exécute et mesure.', O),
    q('isolation', 3, 'Deux achats, un seul article', 'Deux clients achètent en même temps le dernier article. Quelle écriture évite un stock négatif ?', ['`UPDATE produits SET stock = stock - 1 WHERE id = 4 AND stock > 0`', 'Lire le stock, vérifier dans le code, puis écrire la nouvelle valeur', 'Lire le stock deux fois de suite et comparer les deux valeurs', 'Ajouter une pause aléatoire avant l\'écriture'], 'La vérification et l\'écriture se font en **une** instruction atomique : si 0 ligne est modifiée, l\'article est parti. Alternative : `SELECT … FOR UPDATE` dans une transaction.', O),
    q('normalisation', 2, 'Troisième forme normale', 'La table `commandes` contient `client_id`, `client_nom` et `client_ville`. Quel est le problème ?', ['Le nom est copié partout : s\'il change, des lignes se contredisent', 'La table a trop de colonnes pour être indexée correctement', 'Le nom et la ville devraient être réunis en une seule colonne', 'La clé étrangère devrait être de type texte plutôt qu\'entier'], 'On garde `client_id` et on lit le nom par jointure. Exception voulue : le prix **au moment de la commande** se recopie, car il ne doit plus changer.', C),
    q('soft-delete', 3, 'Suppression logique', 'On ajoute une colonne `supprime_le` au lieu de supprimer. Quel risque surveiller ?', ['Oublier `WHERE supprime_le IS NULL` dans une requête', 'Perdre la clé primaire des lignes ainsi marquées', 'Ne plus pouvoir utiliser de transactions sur cette table', 'Rendre la base incompatible avec les sauvegardes'], 'Une vue `clients_actifs` évite l\'oubli. Attention aussi au RGPD : un droit à l\'effacement demande une vraie suppression.', C),
  ]);
})();
