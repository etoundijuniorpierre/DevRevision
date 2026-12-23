/* Bibliothèque — SQL pour toutes les situations. Les blocs « sql » s'exécutent sur la base Boutique, « sql:rh » sur la base RH. */
(function () {
  const R = String.raw;
  const I = (t, quand, code, note, lang) => ({ t, quand, code, note, lang });
  RD.addBiblio({
    id: 'sql', titre: 'SQL — toutes les commandes', icone: '🗄️', lang: 'sql',
    resume: 'Lire, filtrer, joindre, agréger, modifier, créer : la bonne requête pour chaque situation, avec des exemples exécutables.',
    intro: R`Chaque entrée indique **quand** l'utiliser. Les exemples marqués **▶ Exécuter** tournent sur la base *Boutique* (ou *RH*) directement dans votre navigateur avec SQLite : modifiez-les librement, la base est recréée à chaque exécution. Les syntaxes propres à PostgreSQL ou MySQL sont signalées et ne s'exécutent pas ici.

Ordre d'écriture d'une requête : ´SELECT´ → ´FROM´ → ´JOIN´ → ´WHERE´ → ´GROUP BY´ → ´HAVING´ → ´ORDER BY´ → ´LIMIT´.`,
    groupes: [
      { titre: 'Lire et explorer', items: [
        I('Afficher toute une table', 'Découvrir le contenu d\'une table.', R`SELECT * FROM produits;`, R`En production, listez les colonnes plutôt que ´*´.`),
        I('Choisir et renommer des colonnes', 'N\'afficher que certaines informations, avec des titres lisibles.', R`SELECT nom AS produit, prix AS "prix (€)" FROM produits;`, R`Un alias avec espaces ou accents se met entre guillemets doubles.`),
        I('Colonne calculée', 'Afficher un calcul (TTC, total, marge…).', R`SELECT nom, prix, ROUND(prix * 1.2, 2) AS prix_ttc FROM produits;`),
        I('Valeurs distinctes', 'Lister les valeurs différentes d\'une colonne.', R`SELECT DISTINCT ville FROM clients ORDER BY ville;`),
        I('Compter les lignes', 'Savoir combien d\'éléments contient une table.', R`SELECT COUNT(*) AS nb_clients FROM clients;`),
        I('Les N premiers', 'Top 3, derniers inscrits, aperçu.', R`SELECT nom, prix FROM produits ORDER BY prix DESC LIMIT 3;`, R`SQL Server : ´SELECT TOP 3 ...´. Standard : ´FETCH FIRST 3 ROWS ONLY´.`),
        I('Pagination', 'Afficher les résultats page par page.', R`-- page 2, 5 éléments par page
SELECT id, nom FROM produits ORDER BY id LIMIT 5 OFFSET 5;`, R`´OFFSET = (page - 1) × taille´. Sur de très grosses tables, préférez la pagination « par curseur » : ´WHERE id > dernier_id_vu ORDER BY id LIMIT 5´.`),
        I('Lister les tables de la base', 'Découvrir une base inconnue.', R`SELECT name FROM sqlite_master WHERE type = 'table';`, R`PostgreSQL : ´\dt´ dans psql, ou ´SELECT table_name FROM information_schema.tables WHERE table_schema = 'public';´. MySQL : ´SHOW TABLES;´.`),
        I('Décrire les colonnes d\'une table', 'Connaître les colonnes et leurs types.', R`SELECT name, type, "notnull", pk FROM pragma_table_info('produits');`, R`PostgreSQL : ´\d produits´. MySQL : ´DESCRIBE produits;´.`),
      ] },
      { titre: 'Filtrer (WHERE)', items: [
        I('Égalité, comparaison', 'Garder les lignes qui vérifient une condition.', R`SELECT nom, prix FROM produits WHERE prix >= 30 AND categorie_id = 1;`, R`Différent : ´<>´ ou ´!=´.`),
        I('OU avec parenthèses', 'Mélanger ET et OU sans erreur de priorité.', R`SELECT nom, categorie_id, stock FROM produits
WHERE (categorie_id = 2 OR categorie_id = 4) AND stock > 0;`, R`´AND´ passe avant ´OR´ : sans parenthèses, le résultat change.`),
        I('Dans une liste', 'Comparer à plusieurs valeurs possibles.', R`SELECT id, statut FROM commandes WHERE statut IN ('en cours', 'annulée');`),
        I('Dans un intervalle', 'Prix entre deux bornes, dates d\'une période.', R`SELECT nom, prix FROM produits WHERE prix BETWEEN 20 AND 50;`, R`Bornes incluses.`),
        I('Période de dates', 'Commandes d\'un mois, d\'une année.', R`SELECT id, date_commande FROM commandes
WHERE date_commande >= '2024-03-01' AND date_commande < '2024-04-01';`, R`Préférez ´>= début AND < fin´ à une fonction sur la colonne : l'index reste utilisable.`),
        I('Commence par / contient', 'Recherche approximative dans un texte.', R`SELECT nom FROM produits WHERE nom LIKE '%e%' AND nom NOT LIKE 'C%';`, R`´%´ : n'importe quelle suite ; ´_´ : un caractère. Insensible à la casse en SQLite (lettres ASCII) ; PostgreSQL : ´ILIKE´.`),
        I('Valeur manquante (NULL)', 'Trouver les champs non renseignés.', R`SELECT prenom, nom FROM clients WHERE email IS NULL;`, R`Jamais ´= NULL´ : cela ne renvoie rien. Contraire : ´IS NOT NULL´.`),
        I('Inclure les NULL dans un « différent de »', 'Éviter de perdre les lignes NULL.', R`SELECT prenom, ville FROM clients WHERE ville <> 'Paris' OR ville IS NULL;`, R`PostgreSQL : ´ville IS DISTINCT FROM 'Paris'´.`),
        I('Recherche insensible à la casse et aux espaces', 'Comparer des saisies utilisateur.', R`SELECT * FROM clients WHERE LOWER(TRIM(prenom)) = 'alice';`),
      ] },
      { titre: 'Trier', items: [
        I('Trier sur une colonne', 'Ordre croissant ou décroissant.', R`SELECT nom, prix FROM produits ORDER BY prix DESC;`),
        I('Trier sur plusieurs colonnes', 'Départager les égalités.', R`SELECT ville, nom FROM clients ORDER BY ville, nom DESC;`),
        I('Placer les NULL à la fin', 'Contrôler la position des valeurs manquantes.', R`SELECT prenom, ville FROM clients ORDER BY ville NULLS LAST;`, R`SQLite 3.30+, PostgreSQL. MySQL : ´ORDER BY ville IS NULL, ville´.`),
        I('Ordre personnalisé', 'Trier selon une priorité métier.', R`SELECT id, statut FROM commandes
ORDER BY CASE statut WHEN 'en cours' THEN 1 WHEN 'livrée' THEN 2 ELSE 3 END, id;`),
      ] },
      { titre: 'Textes, nombres, dates', items: [
        I('Concaténer', 'Assembler prénom et nom.', R`SELECT prenom || ' ' || nom AS nom_complet FROM clients;`, R`MySQL : ´CONCAT(prenom, ' ', nom)´. PostgreSQL accepte les deux.`),
        I('Majuscules, longueur, extrait', 'Mettre en forme un texte.', R`SELECT UPPER(nom), LENGTH(nom), SUBSTR(nom, 1, 3), REPLACE(nom, ' ', '_') FROM produits;`),
        I('Arrondir, division décimale', 'Moyennes, pourcentages.', R`SELECT ROUND(100.0 * 3 / 7, 1) AS pourcentage, 7 / 2 AS division_entiere;`, R`Entier / entier = division entière. Multipliez par ´1.0´ pour un résultat décimal.`),
        I('Convertir un type', 'Transformer un texte en nombre et inversement.', R`SELECT CAST('42' AS INTEGER) + 1, CAST(3.99 AS INTEGER), CAST(12 AS TEXT) || ' €';`),
        I('Remplacer NULL', 'Afficher une valeur par défaut.', R`SELECT prenom, COALESCE(ville, 'Non renseignée') AS ville FROM clients;`, R`MySQL : ´IFNULL(a, b)´ ; SQL Server : ´ISNULL(a, b)´ ; ´COALESCE´ fonctionne partout.`),
        I('Éviter une division par zéro', 'Ratios où le dénominateur peut être nul.', R`SELECT nom, prix / NULLIF(stock, 0) AS prix_par_unite_en_stock FROM produits;`, R`´NULLIF(a, b)´ renvoie NULL si a = b : la division donne NULL au lieu d'une erreur.`),
        I('Si… alors… sinon', 'Catégoriser des valeurs.', R`SELECT nom, CASE WHEN prix < 20 THEN 'petit prix' WHEN prix < 60 THEN 'moyen' ELSE 'premium' END AS gamme FROM produits;`),
        I('Date et heure actuelles', 'Horodater, comparer à aujourd\'hui.', R`SELECT date('now'), datetime('now'), time('now');`, R`PostgreSQL : ´CURRENT_DATE´, ´NOW()´. MySQL : ´CURDATE()´, ´NOW()´.`),
        I('Extraire année, mois, jour', 'Regrouper par période.', R`SELECT strftime('%Y', date_commande) AS annee, strftime('%m', date_commande) AS mois, COUNT(*) FROM commandes GROUP BY annee, mois;`, R`PostgreSQL : ´EXTRACT(MONTH FROM d)´ ou ´date_trunc('month', d)´. MySQL : ´YEAR(d)´, ´MONTH(d)´, ´DATE_FORMAT(d, '%Y-%m')´.`),
        I('Ajouter ou retirer une durée', 'Échéances, délais.', R`SELECT date('2024-01-31', '+1 month'), date('2024-03-10', '-7 days'), date('2024-03-10', 'start of month');`, R`PostgreSQL : ´d + INTERVAL '7 days'´. MySQL : ´DATE_ADD(d, INTERVAL 7 DAY)´.`),
        I('Écart entre deux dates', 'Ancienneté, délai de livraison.', R`SELECT prenom, CAST(julianday('2025-01-01') - julianday(date_inscription) AS INTEGER) AS jours FROM clients;`, R`PostgreSQL : ´date_a - date_b´ (en jours), ´AGE(a, b)´. MySQL : ´DATEDIFF(a, b)´.`),
      ] },
      { titre: 'Agréger et grouper', items: [
        I('Statistiques globales', 'Total, moyenne, minimum, maximum.', R`SELECT COUNT(*), SUM(stock), ROUND(AVG(prix), 2), MIN(prix), MAX(prix) FROM produits;`),
        I('Compter les valeurs non NULL / distinctes', 'Taux de remplissage, nombre de valeurs différentes.', R`SELECT COUNT(*) AS lignes, COUNT(email) AS emails, COUNT(DISTINCT ville) AS villes FROM clients;`),
        I('Un résultat par groupe', 'Total par catégorie, par client, par mois.', R`SELECT categorie_id, COUNT(*) AS nb, SUM(stock) AS stock FROM produits GROUP BY categorie_id;`, R`Toute colonne du SELECT doit être dans le GROUP BY ou dans un agrégat.`),
        I('Filtrer les groupes (HAVING)', 'Garder les groupes qui dépassent un seuil.', R`SELECT client_id, COUNT(*) AS nb FROM commandes GROUP BY client_id HAVING COUNT(*) >= 2;`, R`´WHERE´ filtre les lignes avant le regroupement, ´HAVING´ filtre les groupes après.`),
        I('Compter sous condition', 'Plusieurs compteurs dans une seule requête (tableau croisé).', R`SELECT client_id,
  SUM(CASE WHEN statut = 'livrée' THEN 1 ELSE 0 END) AS livrees,
  SUM(CASE WHEN statut = 'annulée' THEN 1 ELSE 0 END) AS annulees
FROM commandes GROUP BY client_id;`, R`PostgreSQL : ´COUNT(*) FILTER (WHERE statut = 'livrée')´.`),
        I('Concaténer les valeurs d\'un groupe', 'Liste des produits d\'une catégorie sur une ligne.', R`SELECT categorie_id, GROUP_CONCAT(nom, ', ') AS produits FROM produits GROUP BY categorie_id;`, R`PostgreSQL : ´STRING_AGG(nom, ', ')´. MySQL : ´GROUP_CONCAT(nom SEPARATOR ', ')´.`),
        I('Pourcentage du total', 'Part de chaque groupe.', R`SELECT categorie_id, COUNT(*) AS nb,
  ROUND(100.0 * COUNT(*) / (SELECT COUNT(*) FROM produits), 1) AS pct
FROM produits GROUP BY categorie_id;`),
        I('Doublons', 'Trouver les valeurs présentes plusieurs fois.', R`SELECT ville, COUNT(*) AS n FROM clients WHERE ville IS NOT NULL GROUP BY ville HAVING COUNT(*) > 1;`),
      ] },
      { titre: 'Jointures', items: [
        I('Jointure interne', 'Afficher des informations de deux tables liées.', R`SELECT co.id, cl.prenom, co.statut
FROM commandes co JOIN clients cl ON cl.id = co.client_id;`, R`Ne garde que les lignes qui ont une correspondance des deux côtés.`),
        I('Plusieurs jointures', 'Suivre les liens du schéma sur 3 tables ou plus.', R`SELECT co.id, cl.prenom, p.nom, l.quantite
FROM lignes_commande l
JOIN commandes co ON co.id = l.commande_id
JOIN clients cl   ON cl.id = co.client_id
JOIN produits p   ON p.id = l.produit_id;`),
        I('Jointure externe gauche', 'Tout garder d\'un côté, même sans correspondance.', R`SELECT cl.prenom, COUNT(co.id) AS nb_commandes
FROM clients cl LEFT JOIN commandes co ON co.client_id = cl.id
GROUP BY cl.id, cl.prenom;`, R`´COUNT(co.id)´ (et non ´COUNT(*)´) pour obtenir 0 quand il n'y a aucune commande.`),
        I('Les éléments sans correspondance', '« Clients qui n\'ont jamais commandé », « produits jamais vendus ».', R`SELECT p.nom FROM produits p
LEFT JOIN lignes_commande l ON l.produit_id = p.id
WHERE l.produit_id IS NULL;`, R`Équivalent : ´WHERE NOT EXISTS (SELECT 1 FROM lignes_commande l WHERE l.produit_id = p.id)´.`),
        I('Condition dans le ON d\'un LEFT JOIN', 'Garder tous les clients, mais ne joindre que certaines commandes.', R`SELECT cl.prenom, co.id AS commande_livree
FROM clients cl
LEFT JOIN commandes co ON co.client_id = cl.id AND co.statut = 'livrée';`, R`Dans le WHERE, la même condition éliminerait les clients sans commande livrée.`),
        I('Auto-jointure', 'Relier une table à elle-même (employé → manager, catégorie → catégorie parente).', R`SELECT e.nom AS employe, m.nom AS manager
FROM employes e LEFT JOIN employes m ON m.id = e.manager_id;`, '', 'sql:rh'),
        I('Produit cartésien', 'Générer toutes les combinaisons.', R`SELECT c.nom, s.statut FROM categories c CROSS JOIN (SELECT 'actif' AS statut UNION ALL SELECT 'archivé') s;`),
        I('Jointure complète', 'Comparer deux listes et voir ce qui manque de chaque côté.', R`SELECT a.id AS gauche, b.id AS droite
FROM services a FULL OUTER JOIN employes b ON b.service_id = a.id
WHERE a.id IS NULL OR b.id IS NULL;`, R`SQLite 3.39+, PostgreSQL. MySQL n'a pas de FULL JOIN : ´LEFT JOIN ... UNION ... RIGHT JOIN´.`, 'sql:rh'),
      ] },
      { titre: 'Sous-requêtes et CTE', items: [
        I('Comparer à un agrégat', 'Produits plus chers que la moyenne.', R`SELECT nom, prix FROM produits WHERE prix > (SELECT AVG(prix) FROM produits);`),
        I('Appartenance à une sous-requête', 'Clients ayant au moins une commande annulée.', R`SELECT prenom FROM clients WHERE id IN (SELECT client_id FROM commandes WHERE statut = 'annulée');`),
        I('Existence', 'Tester qu\'au moins une ligne liée existe (ou n\'existe pas).', R`SELECT prenom FROM clients c
WHERE NOT EXISTS (SELECT 1 FROM commandes o WHERE o.client_id = c.id);`, R`Préférez ´NOT EXISTS´ à ´NOT IN´ quand la sous-requête peut contenir des NULL.`),
        I('Le maximum de chaque groupe', 'Le produit le plus cher de chaque catégorie.', R`SELECT categorie_id, nom, prix FROM produits p
WHERE prix = (SELECT MAX(prix) FROM produits WHERE categorie_id = p.categorie_id);`),
        I('CTE (WITH)', 'Découper une requête complexe en étapes nommées.', R`WITH totaux AS (
  SELECT commande_id, SUM(quantite * prix_unitaire) AS total
  FROM lignes_commande GROUP BY commande_id
)
SELECT ROUND(AVG(total), 2) AS panier_moyen, ROUND(MAX(total), 2) AS plus_gros FROM totaux;`),
        I('CTE récursive : hiérarchie', 'Organigramme, arborescence, fil de discussion.', R`WITH RECURSIVE arbre(id, nom, niveau) AS (
  SELECT id, nom, 0 FROM employes WHERE manager_id IS NULL
  UNION ALL
  SELECT e.id, e.nom, a.niveau + 1 FROM employes e JOIN arbre a ON e.manager_id = a.id
)
SELECT substr('            ', 1, niveau * 3) || nom AS organigramme FROM arbre;`, '', 'sql:rh'),
        I('CTE récursive : générer une suite', 'Calendrier, nombres de 1 à N, combler des trous.', R`WITH RECURSIVE jours(d) AS (
  SELECT '2024-06-01' UNION ALL SELECT date(d, '+1 day') FROM jours WHERE d < '2024-06-07'
)
SELECT d FROM jours;`, R`PostgreSQL : ´generate_series('2024-06-01'::date, '2024-06-07', '1 day')´.`),
      ] },
      { titre: 'Fonctions de fenêtre', items: [
        I('Numéroter les lignes', 'Classement, numéro d\'ordre.', R`SELECT nom, prix, ROW_NUMBER() OVER (ORDER BY prix DESC) AS rang FROM produits;`),
        I('Classement avec ex-aequo', 'Rang olympique (RANK) ou continu (DENSE_RANK).', R`SELECT nom, salaire, RANK() OVER (ORDER BY salaire DESC) AS rang, DENSE_RANK() OVER (ORDER BY salaire DESC) AS rang_dense FROM employes;`, '', 'sql:rh'),
        I('Top N par groupe', 'Les 2 meilleurs de chaque catégorie.', R`WITH r AS (
  SELECT categorie_id, nom, prix, ROW_NUMBER() OVER (PARTITION BY categorie_id ORDER BY prix DESC) AS rn
  FROM produits
)
SELECT categorie_id, nom, prix FROM r WHERE rn <= 2;`),
        I('Comparer à la moyenne du groupe', 'Écart de chaque ligne par rapport à son groupe.', R`SELECT nom, service_id, salaire, salaire - AVG(salaire) OVER (PARTITION BY service_id) AS ecart FROM employes;`, '', 'sql:rh'),
        I('Cumul', 'Total cumulé dans le temps.', R`SELECT id, date_commande, COUNT(*) OVER (ORDER BY date_commande) AS cumul_commandes FROM commandes;`),
        I('Ligne précédente / suivante', 'Évolution d\'une période à l\'autre.', R`SELECT id, date_commande, LAG(date_commande) OVER (ORDER BY date_commande) AS precedente FROM commandes;`),
        I('Moyenne glissante', 'Lisser une série.', R`SELECT id, salaire, AVG(salaire) OVER (ORDER BY id ROWS BETWEEN 2 PRECEDING AND CURRENT ROW) AS moy3 FROM employes;`, '', 'sql:rh'),
        I('Premier élément d\'un groupe', 'Première commande de chaque client.', R`SELECT DISTINCT client_id, FIRST_VALUE(date_commande) OVER (PARTITION BY client_id ORDER BY date_commande) AS premiere FROM commandes;`),
      ] },
      { titre: 'Combiner des résultats', items: [
        I('Union sans doublons', 'Fusionner deux listes.', R`SELECT ville FROM clients WHERE ville IS NOT NULL UNION SELECT 'Bordeaux';`),
        I('Union avec doublons', 'Empiler deux résultats (plus rapide).', R`SELECT 'client' AS type, prenom AS nom FROM clients UNION ALL SELECT 'produit', nom FROM produits;`),
        I('Intersection', 'Éléments présents dans les deux listes.', R`SELECT client_id FROM commandes WHERE statut = 'livrée' INTERSECT SELECT client_id FROM commandes WHERE statut = 'annulée';`),
        I('Différence', 'Éléments de A absents de B.', R`SELECT id FROM clients EXCEPT SELECT client_id FROM commandes;`, R`Oracle : ´MINUS´.`),
      ] },
      { titre: 'Ajouter, modifier, supprimer', items: [
        I('Insérer une ligne', 'Créer un enregistrement.', R`INSERT INTO clients (nom, prenom, email, ville, date_inscription)
VALUES ('Durand', 'Léo', 'leo.durand@mail.fr', 'Nantes', '2024-07-01');
SELECT * FROM clients WHERE nom = 'Durand';`, R`Nommez toujours les colonnes.`),
        I('Insérer plusieurs lignes', 'Import rapide.', R`INSERT INTO categories (nom) VALUES ('Jardin'), ('Jouets');
SELECT * FROM categories;`),
        I('Insérer à partir d\'une requête', 'Copier, archiver.', R`CREATE TABLE archive_commandes AS SELECT * FROM commandes WHERE 0;
INSERT INTO archive_commandes SELECT * FROM commandes WHERE statut = 'annulée';
SELECT * FROM archive_commandes;`),
        I('Récupérer l\'identifiant créé', 'Connaître l\'id auto-généré.', R`INSERT INTO categories (nom) VALUES ('Musique') RETURNING id, nom;`, R`SQLite 3.35+ et PostgreSQL : ´RETURNING´. MySQL : ´SELECT LAST_INSERT_ID();´.`),
        I('Modifier des lignes', 'Corriger, augmenter, changer un statut.', R`UPDATE produits SET prix = ROUND(prix * 0.9, 2) WHERE categorie_id = 3;
SELECT nom, prix FROM produits WHERE categorie_id = 3;`, R`**Toujours un WHERE.** Testez-le d'abord avec un SELECT.`),
        I('Modifier à partir d\'une autre table', 'Mettre à jour selon une jointure.', R`UPDATE produits SET stock = stock - (
  SELECT SUM(quantite) FROM lignes_commande l JOIN commandes c ON c.id = l.commande_id
  WHERE l.produit_id = produits.id AND c.statut = 'en cours')
WHERE id IN (SELECT produit_id FROM lignes_commande l JOIN commandes c ON c.id = l.commande_id WHERE c.statut = 'en cours');
SELECT id, nom, stock FROM produits;`, R`PostgreSQL et SQLite 3.33+ : ´UPDATE ... SET ... FROM autre_table WHERE ...´.`),
        I('Supprimer des lignes', 'Effacer des données.', R`DELETE FROM commandes WHERE statut = 'annulée' AND id NOT IN (SELECT commande_id FROM lignes_commande);
SELECT COUNT(*) FROM commandes;`, R`Une clé étrangère peut refuser la suppression : supprimez d'abord les lignes enfants ou utilisez ´ON DELETE CASCADE´.`),
        I('Vider une table', 'Repartir de zéro.', R`DELETE FROM lignes_commande;
SELECT COUNT(*) FROM lignes_commande;`, R`PostgreSQL et MySQL : ´TRUNCATE TABLE lignes_commande;´ (plus rapide).`),
        I('Insérer ou mettre à jour (UPSERT)', 'Synchroniser : créer si absent, sinon mettre à jour.', R`INSERT INTO produits (id, nom, categorie_id, prix, stock) VALUES (2, 'Souris', 1, 17.90, 10)
ON CONFLICT(id) DO UPDATE SET prix = excluded.prix, stock = produits.stock + excluded.stock;
SELECT * FROM produits WHERE id = 2;`, R`PostgreSQL : même syntaxe. MySQL : ´ON DUPLICATE KEY UPDATE prix = VALUES(prix)´.`),
        I('Insérer seulement si absent', 'Ignorer les doublons.', R`INSERT OR IGNORE INTO categories (id, nom) VALUES (1, 'Informatique'), (9, 'Bricolage');
SELECT * FROM categories;`, R`PostgreSQL : ´ON CONFLICT DO NOTHING´. MySQL : ´INSERT IGNORE´.`),
        I('Supprimer les doublons', 'Nettoyer une table en gardant une ligne par valeur.', R`CREATE TABLE contacts (id INTEGER PRIMARY KEY, email TEXT);
INSERT INTO contacts (email) VALUES ('a@x.fr'), ('b@x.fr'), ('a@x.fr'), ('a@x.fr');
DELETE FROM contacts WHERE id NOT IN (SELECT MIN(id) FROM contacts GROUP BY email);
SELECT * FROM contacts;`, '', 'sql:vide'),
      ] },
      { titre: 'Transactions', items: [
        I('Tout ou rien', 'Plusieurs modifications qui doivent réussir ensemble (virement, commande).', R`BEGIN;
UPDATE produits SET stock = stock - 2 WHERE id = 1;
INSERT INTO commandes (id, client_id, date_commande, statut) VALUES (20, 3, '2024-07-02', 'en cours');
INSERT INTO lignes_commande VALUES (20, 1, 2, 49.90);
COMMIT;
SELECT * FROM lignes_commande WHERE commande_id = 20;`),
        I('Annuler', 'Revenir en arrière après une erreur.', R`BEGIN;
DELETE FROM produits WHERE id = 12;
ROLLBACK;
SELECT COUNT(*) FROM produits;`),
        I('Point de sauvegarde', 'Annuler seulement une partie d\'une transaction.', R`BEGIN;
INSERT INTO categories (nom) VALUES ('A');
SAVEPOINT etape;
INSERT INTO categories (nom) VALUES ('B');
ROLLBACK TO etape;
COMMIT;
SELECT * FROM categories;`),
        I('Verrouiller des lignes à modifier', 'Éviter que deux utilisateurs modifient la même ligne en même temps.', R`BEGIN;
SELECT stock FROM produits WHERE id = 3 FOR UPDATE;   -- verrouille la ligne
UPDATE produits SET stock = stock - 1 WHERE id = 3;
COMMIT;`, R`PostgreSQL et MySQL. SQLite verrouille la base entière pendant l'écriture.`, 'pgsql'),
      ] },
      { titre: 'Créer et modifier la structure', items: [
        I('Créer une table complète', 'Nouvelle entité avec ses règles.', R`CREATE TABLE avis (
  id          INTEGER PRIMARY KEY,
  produit_id  INTEGER NOT NULL REFERENCES produits(id) ON DELETE CASCADE,
  client_id   INTEGER NOT NULL REFERENCES clients(id),
  note        INTEGER NOT NULL CHECK (note BETWEEN 1 AND 5),
  commentaire TEXT,
  cree_le     TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (produit_id, client_id)
);
INSERT INTO avis (produit_id, client_id, note) VALUES (1, 2, 5);
SELECT * FROM avis;`),
        I('Clé primaire auto-incrémentée', 'Identifiant généré par la base.', R`CREATE TABLE t (id INTEGER PRIMARY KEY, nom TEXT);           -- SQLite
-- PostgreSQL : id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY  (ou SERIAL)
-- MySQL      : id INT AUTO_INCREMENT PRIMARY KEY
INSERT INTO t (nom) VALUES ('a'), ('b');
SELECT * FROM t;`, '', 'sql:vide'),
        I('Table d\'association (n-n)', 'Relier deux entités en plusieurs-à-plusieurs.', R`CREATE TABLE etudiants (id INTEGER PRIMARY KEY, nom TEXT);
CREATE TABLE cours (id INTEGER PRIMARY KEY, titre TEXT);
CREATE TABLE inscriptions (
  etudiant_id INTEGER REFERENCES etudiants(id),
  cours_id    INTEGER REFERENCES cours(id),
  inscrit_le  TEXT,
  PRIMARY KEY (etudiant_id, cours_id)
);`, '', 'sql:vide'),
        I('Ajouter une colonne', 'Faire évoluer une table.', R`ALTER TABLE clients ADD COLUMN telephone TEXT;
SELECT id, prenom, telephone FROM clients LIMIT 2;`),
        I('Renommer une colonne ou une table', 'Corriger un nom.', R`ALTER TABLE clients RENAME COLUMN ville TO commune;
ALTER TABLE categories RENAME TO rayons;
SELECT * FROM rayons;`),
        I('Supprimer une colonne', 'Retirer une information devenue inutile.', R`ALTER TABLE produits DROP COLUMN stock;
SELECT * FROM produits LIMIT 2;`, R`SQLite 3.35+. Impossible si la colonne est indexée ou référencée.`),
        I('Modifier le type d\'une colonne', 'Changer un type ou une contrainte.', R`ALTER TABLE produits ALTER COLUMN prix TYPE NUMERIC(10,2);       -- PostgreSQL
ALTER TABLE produits MODIFY prix DECIMAL(10,2) NOT NULL;          -- MySQL`, R`SQLite ne le permet pas : on crée une nouvelle table, on copie les données, on renomme.`, 'pgsql'),
        I('Supprimer une table', 'Retirer une table et ses données.', R`DROP TABLE IF EXISTS lignes_commande;
SELECT name FROM sqlite_master WHERE type = 'table';`),
        I('Créer une vue', 'Enregistrer une requête fréquente.', R`CREATE VIEW v_clients_actifs AS
SELECT DISTINCT cl.* FROM clients cl JOIN commandes co ON co.client_id = cl.id WHERE co.statut <> 'annulée';
SELECT prenom, nom FROM v_clients_actifs;`),
        I('Créer un index', 'Accélérer une recherche fréquente.', R`CREATE INDEX idx_commandes_client ON commandes(client_id, date_commande);
EXPLAIN QUERY PLAN SELECT * FROM commandes WHERE client_id = 3 ORDER BY date_commande;`, R`Index unique : ´CREATE UNIQUE INDEX ...´. Supprimer : ´DROP INDEX idx_commandes_client;´.`),
        I('Analyser une requête', 'Comprendre pourquoi elle est lente.', R`EXPLAIN QUERY PLAN
SELECT cl.prenom FROM clients cl JOIN commandes co ON co.client_id = cl.id WHERE co.statut = 'livrée';`, R`PostgreSQL : ´EXPLAIN ANALYZE ...´ (exécute et mesure). MySQL : ´EXPLAIN ...´. Cherchez les « SCAN » sur de grosses tables.`),
        I('Trigger (déclencheur)', 'Action automatique après une écriture (historique, mise à jour d\'un compteur).', R`CREATE TABLE historique_prix (produit_id INTEGER, ancien REAL, nouveau REAL, le TEXT);
CREATE TRIGGER trg_prix AFTER UPDATE OF prix ON produits
BEGIN
  INSERT INTO historique_prix VALUES (OLD.id, OLD.prix, NEW.prix, datetime('now'));
END;
UPDATE produits SET prix = 45 WHERE id = 1;
SELECT * FROM historique_prix;`),
      ] },
      { titre: 'JSON', items: [
        I('Lire un champ JSON', 'Données semi-structurées stockées dans une colonne.', R`SELECT json_extract('{"taille": "M", "couleurs": ["rouge", "bleu"]}', '$.couleurs[1]') AS couleur;`, R`PostgreSQL (jsonb) : ´data->>'taille'´, ´data->'couleurs'->>1´. MySQL : ´data->>'$.taille'´.`),
        I('Produire du JSON', 'Renvoyer un objet à une API.', R`SELECT json_object('id', id, 'nom', nom, 'prix', prix) AS produit FROM produits LIMIT 3;`, R`PostgreSQL : ´json_build_object(...)´, ´json_agg(...)´.`),
        I('Agréger en tableau JSON', 'Une ligne par client avec la liste de ses commandes.', R`SELECT client_id, json_group_array(id) AS commandes FROM commandes GROUP BY client_id;`),
      ] },
      { titre: 'Utilisateurs et droits (serveur)', intro: R`SQLite n'a pas d'utilisateurs : ces commandes concernent PostgreSQL et MySQL.`, items: [
        I('Créer un utilisateur', 'Compte dédié à une application.', R`CREATE USER app_boutique WITH PASSWORD 'motdepasse';         -- PostgreSQL
CREATE USER 'app_boutique'@'%' IDENTIFIED BY 'motdepasse';     -- MySQL`, R`Une application ne doit jamais se connecter avec le compte administrateur.`, 'pgsql'),
        I('Donner des droits', 'Principe du moindre privilège.', R`GRANT SELECT, INSERT, UPDATE ON produits, commandes TO app_boutique;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO lecteur;      -- PostgreSQL`, '', 'pgsql'),
        I('Retirer des droits', 'Révoquer un accès.', R`REVOKE INSERT, UPDATE ON produits FROM app_boutique;`, '', 'pgsql'),
        I('Créer une base', 'Nouvelle base sur un serveur.', R`CREATE DATABASE boutique;                 -- PostgreSQL, MySQL
-- psql : \c boutique   (se connecter)   \l   (lister les bases)`, '', 'pgsql'),
        I('Sauvegarder et restaurer', 'Copie de sécurité, migration de serveur.', R`pg_dump -U postgres boutique > boutique.sql        # PostgreSQL : sauvegarde
psql -U postgres -d boutique < boutique.sql       # restauration
mysqldump -u root -p boutique > boutique.sql      # MySQL
sqlite3 boutique.db ".backup copie.db"            # SQLite`, '', 'bash'),
      ] },
      { titre: 'Sécurité et bonnes pratiques', items: [
        I('Requête paramétrée', 'Toute valeur venant d\'un utilisateur.', R`# Python
cur.execute("SELECT * FROM clients WHERE email = ?", (email,))
# Java : PreparedStatement ps = conn.prepareStatement("... WHERE email = ?"); ps.setString(1, email);
# Node : client.query('SELECT * FROM clients WHERE email = $1', [email])`, R`Ne jamais concaténer une saisie dans une requête : c'est la porte ouverte à l'**injection SQL**.`, 'python'),
        I('Vérifier avant de modifier', 'Avant tout UPDATE ou DELETE.', R`-- 1. je regarde ce qui sera touché
SELECT * FROM commandes WHERE statut = 'annulée';
-- 2. seulement ensuite : DELETE FROM commandes WHERE statut = 'annulée';`),
        I('Stocker de l\'argent', 'Prix, soldes, montants.', R`-- ✅ NUMERIC(10,2) / DECIMAL(10,2), ou un entier en centimes
-- ❌ REAL / FLOAT : 0.1 + 0.2 ≠ 0.3
SELECT 0.1 + 0.2 = 0.3 AS egal, 0.1 + 0.2 AS somme;`),
        I('Stocker des mots de passe', 'Authentification.', R`-- ❌ jamais en clair, ni chiffrés de façon réversible
-- ✅ un hachage lent et salé, calculé par l'application (bcrypt, argon2)
CREATE TABLE utilisateurs (id INTEGER PRIMARY KEY, email TEXT UNIQUE NOT NULL, hash_mdp TEXT NOT NULL);`, '', 'sql:vide'),
      ] },
    ],
  });
})();
