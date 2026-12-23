/* Bibliothèque — SQL, complément : cas avancés, PostgreSQL et MySQL, performance, messages d'erreur. */
(function () {
  const R = String.raw;
  const I = (t, quand, code, o) => Object.assign({ t, quand, code }, o);
  const E = (err, quand, code, o) => Object.assign({ t: 'Message : ' + err.split('\n')[0].slice(0, 70), err, quand, code }, o);
  RD.completeBiblio('sql', {
    groupes: [
      { titre: 'Situations concrètes', items: [
        I('La dernière commande de chaque client', '', R`SELECT * FROM (
  SELECT c.*, ROW_NUMBER() OVER (PARTITION BY client_id ORDER BY date_commande DESC, id DESC) AS rang
  FROM commandes c
) x WHERE rang = 1;`, { note: 'PostgreSQL, plus court : ´SELECT DISTINCT ON (client_id) * FROM commandes ORDER BY client_id, date_commande DESC;´' }),
        I('Transformer des lignes en colonnes', 'Une colonne par statut.', R`SELECT client_id,
  SUM(CASE WHEN statut = 'livrée'   THEN 1 ELSE 0 END) AS livrees,
  SUM(CASE WHEN statut = 'en cours' THEN 1 ELSE 0 END) AS en_cours,
  SUM(CASE WHEN statut = 'annulée'  THEN 1 ELSE 0 END) AS annulees
FROM commandes GROUP BY client_id;`, { mots: 'pivot tableau croisé' }),
        I('Trouver les trous dans une numérotation', '', R`SELECT id + 1 AS debut_trou, suivant - 1 AS fin_trou
FROM (SELECT id, LEAD(id) OVER (ORDER BY id) AS suivant FROM commandes) t
WHERE suivant > id + 1;`),
        I('Chiffre d\'affaires par mois', '', R`SELECT strftime('%Y-%m', c.date_commande) AS mois, ROUND(SUM(l.quantite * l.prix_unitaire), 2) AS total
FROM commandes c JOIN lignes_commande l ON l.commande_id = c.id
WHERE c.statut <> 'annulée'
GROUP BY mois ORDER BY mois;`, { note: 'PostgreSQL : ´date_trunc(\'month\', d)´. MySQL : ´DATE_FORMAT(d, \'%Y-%m\')´. SQL Server : ´FORMAT(d, \'yyyy-MM\')´.' }),
        I('Évolution par rapport au mois précédent', '', R`WITH m AS (
  SELECT strftime('%Y-%m', date_commande) AS mois, COUNT(*) AS n FROM commandes GROUP BY 1
)
SELECT mois, n, n - LAG(n) OVER (ORDER BY mois) AS ecart FROM m;`),
        I('Des périodes sans donnée doivent apparaître à zéro', '', R`WITH RECURSIVE jours(j) AS (
  SELECT date('2026-01-01') UNION ALL SELECT date(j, '+1 day') FROM jours WHERE j < '2026-01-07'
)
SELECT j, COUNT(c.id) AS commandes FROM jours LEFT JOIN commandes c ON date(c.date_commande) = j GROUP BY j;`, { note: 'PostgreSQL : ´generate_series(\'2026-01-01\'::date, \'2026-01-07\', \'1 day\')´.' }),
        I('Comparer deux tables', 'Ce qui est dans l\'une et pas dans l\'autre.', R`SELECT id, nom FROM produits
EXCEPT
SELECT p.id, p.nom FROM produits p WHERE p.stock > 0;`),
        I('Tirer des lignes au hasard', '', R`SELECT * FROM clients ORDER BY RANDOM() LIMIT 3;`, { note: 'Lent sur une grande table. PostgreSQL : ´TABLESAMPLE SYSTEM (1)´. MySQL : ´ORDER BY RAND()´.' }),
        I('Médiane', '', R`SELECT AVG(prix) AS mediane FROM (
  SELECT prix, ROW_NUMBER() OVER (ORDER BY prix) AS r, COUNT(*) OVER () AS n FROM produits
) WHERE r IN ((n + 1) / 2, (n + 2) / 2);`, { note: 'PostgreSQL : ´percentile_cont(0.5) WITHIN GROUP (ORDER BY prix)´.' }),
        I('Séries de jours consécutifs', 'Jours d\'affilée, présence, abonnements.', R`WITH d AS (SELECT DISTINCT date(date_commande) AS j FROM commandes),
g AS (SELECT j, julianday(j) - ROW_NUMBER() OVER (ORDER BY j) AS groupe FROM d)
SELECT MIN(j) AS debut, MAX(j) AS fin, COUNT(*) AS jours FROM g GROUP BY groupe ORDER BY jours DESC LIMIT 5;`, { mots: 'gaps islands streak' }),
      ] },
      { titre: 'PostgreSQL au quotidien', items: [
        I('Insérer ou mettre à jour, et savoir ce qui s\'est passé', '', R`INSERT INTO stock (produit_id, qte) VALUES (7, 5)
ON CONFLICT (produit_id) DO UPDATE SET qte = stock.qte + EXCLUDED.qte
RETURNING produit_id, qte;`, { lang: 'text' }),
        I('Interroger du JSONB', '', R`SELECT data->>'nom', data#>>'{adresse,ville}' FROM clients
WHERE data @> '{"actif": true}';
CREATE INDEX ON clients USING gin (data);`, { lang: 'text' }),
        I('Recherche tolérante aux fautes et aux accents', '', R`CREATE EXTENSION IF NOT EXISTS pg_trgm;
CREATE EXTENSION IF NOT EXISTS unaccent;
CREATE INDEX ON produits USING gin (nom gin_trgm_ops);
SELECT nom FROM produits WHERE nom % 'telefone' ORDER BY similarity(nom, 'telefone') DESC;`, { lang: 'text' }),
        I('Recherche plein texte en français', '', R`SELECT titre FROM articles
WHERE to_tsvector('french', titre || ' ' || corps) @@ websearch_to_tsquery('french', 'vélo "roue avant" -enfant');`, { lang: 'text' }),
        I('Recherche par le sens', 'Avec l\'extension ´pgvector´ (IA, RAG).', R`CREATE EXTENSION vector;
ALTER TABLE passages ADD COLUMN v vector(768);
CREATE INDEX ON passages USING hnsw (v vector_cosine_ops);
SELECT texte FROM passages ORDER BY v <=> $1 LIMIT 5;`, { lang: 'text' }),
        I('Une file de tâches sans autre outil', 'Plusieurs ouvriers, jamais deux fois la même tâche.', R`UPDATE taches SET statut = 'en cours'
WHERE id = (SELECT id FROM taches WHERE statut = 'à faire' ORDER BY id
            FOR UPDATE SKIP LOCKED LIMIT 1)
RETURNING *;`, { lang: 'text' }),
        I('Limiter ce que chaque utilisateur voit', 'Plusieurs clients dans la même table.', R`ALTER TABLE factures ENABLE ROW LEVEL SECURITY;
CREATE POLICY par_client ON factures USING (client_id = current_setting('app.client_id')::int);`, { lang: 'text' }),
        I('Une vue calculée d\'avance', 'Tableau de bord lent.', R`CREATE MATERIALIZED VIEW ventes_mois AS SELECT date_trunc('month', d) AS mois, sum(total) AS total FROM ventes GROUP BY 1;
CREATE UNIQUE INDEX ON ventes_mois (mois);
REFRESH MATERIALIZED VIEW CONCURRENTLY ventes_mois;`, { lang: 'text' }),
      ] },
      { titre: 'Rapidité', items: [
        I('Comprendre pourquoi c\'est lent', '', R`EXPLAIN QUERY PLAN SELECT * FROM commandes WHERE client_id = 3;`, { note: 'PostgreSQL : ´EXPLAIN (ANALYZE, BUFFERS) …´. ´Seq Scan´ sur une grande table avec un filtre sélectif = index manquant. Écart énorme entre lignes estimées et réelles = lancez ´ANALYZE´.' }),
        I('Le bon index composé', 'Égalités d\'abord, intervalle ou tri ensuite.', R`CREATE INDEX idx_cmd_client_date ON commandes (client_id, date_commande DESC);
EXPLAIN QUERY PLAN SELECT * FROM commandes WHERE client_id = 3 ORDER BY date_commande DESC LIMIT 5;`, { note: 'Il sert aussi pour ´client_id´ seul, mais **pas** pour ´date_commande´ seule.' }),
        I('Un index que la requête n\'utilise pas', 'Fonction ou calcul sur la colonne.', R`-- lent : WHERE lower(email) = 'awa@ex.fr'      WHERE date(d) = '2026-01-05'
-- rapide :
CREATE INDEX idx_email ON clients (lower(email));
SELECT * FROM commandes WHERE date_commande >= '2026-01-05' AND date_commande < '2026-01-06';`, { note: 'De même, ´LIKE \'%mot\'´ ne peut pas utiliser un index classique : il faut un index trigramme.' }),
        I('Ajouter un index sans bloquer la production', '', R`CREATE INDEX CONCURRENTLY idx_x ON grande_table (colonne);   -- PostgreSQL, hors transaction
ALTER TABLE grande_table ADD INDEX idx_x (colonne), ALGORITHM=INPLACE, LOCK=NONE;   -- MySQL`, { lang: 'text' }),
        I('Quelles requêtes coûtent le plus ?', 'PostgreSQL.', R`CREATE EXTENSION IF NOT EXISTS pg_stat_statements;
SELECT calls, round(mean_exec_time) AS ms, left(query, 80) FROM pg_stat_statements ORDER BY total_exec_time DESC LIMIT 10;`, { lang: 'text' }),
        I('Supprimer des millions de lignes', 'Par lots, pour ne pas tout bloquer.', R`DELETE FROM journaux WHERE id IN (SELECT id FROM journaux WHERE d < '2025-01-01' LIMIT 10000);
-- à répéter jusqu'à 0 ligne`, { lang: 'text', danger: 'Vérifiez la condition avec un ´SELECT count(*)´ avant, et sauvegardez.' }),
      ] },
      { titre: 'Changer la structure sans coupure', items: [
        I('Ajouter une colonne obligatoire', 'Sur une table déjà remplie.', R`ALTER TABLE clients ADD COLUMN pays TEXT;              -- 1. facultative
UPDATE clients SET pays = 'FR' WHERE pays IS NULL;     -- 2. remplir (par lots si c'est grand)
ALTER TABLE clients ALTER COLUMN pays SET NOT NULL;    -- 3. rendre obligatoire (PostgreSQL)`, { lang: 'text' }),
        I('Ajouter une clé étrangère sur une grande table', 'PostgreSQL.', R`ALTER TABLE commandes ADD CONSTRAINT fk_client FOREIGN KEY (client_id) REFERENCES clients(id) NOT VALID;
ALTER TABLE commandes VALIDATE CONSTRAINT fk_client;`, { lang: 'text' }),
        I('Trouver les lignes orphelines', 'Avant d\'ajouter la contrainte.', R`SELECT c.id FROM commandes c LEFT JOIN clients cl ON cl.id = c.client_id WHERE cl.id IS NULL;`),
        I('Ne jamais attendre un verrou trop longtemps', '', R`SET lock_timeout = '2s';
SET statement_timeout = '30s';`, { lang: 'text' }),
      ] },
      { titre: 'D\'une base à l\'autre', items: [
        I('Les différences de syntaxe', 'Traduire une requête trouvée en ligne.', '', { note: R`
| Besoin | PostgreSQL | MySQL | SQL Server | SQLite |
|---|---|---|---|---|
| limiter | ´LIMIT 5´ | ´LIMIT 5´ | ´TOP 5´ | ´LIMIT 5´ |
| identifiant automatique | ´GENERATED ALWAYS AS IDENTITY´ | ´AUTO_INCREMENT´ | ´IDENTITY(1,1)´ | ´INTEGER PRIMARY KEY´ |
| concaténer | ´a \|\| b´ | ´CONCAT(a, b)´ | ´a + b´ | ´a \|\| b´ |
| maintenant | ´now()´ | ´NOW()´ | ´GETDATE()´ | ´datetime('now')´ |
| plus 7 jours | ´d + interval '7 days'´ | ´DATE_ADD(d, INTERVAL 7 DAY)´ | ´DATEADD(day, 7, d)´ | ´date(d, '+7 days')´ |
| ajouter ou modifier | ´ON CONFLICT´ | ´ON DUPLICATE KEY UPDATE´ | ´MERGE´ | ´ON CONFLICT´ |
| si null | ´COALESCE´ | ´COALESCE´, ´IFNULL´ | ´COALESCE´, ´ISNULL´ | ´COALESCE´, ´IFNULL´ |
| nom réservé | ´"order"´ | ´order´ entre accents graves | ´[order]´ | ´"order"´ |
| relier un groupe | ´string_agg(x, ',')´ | ´GROUP_CONCAT(x)´ | ´STRING_AGG(x, ',')´ | ´group_concat(x)´ |` }),
      ] },
      { titre: 'Messages d\'erreur', items: [
        E('column "x" must appear in the GROUP BY clause or be used in an aggregate function', 'Une colonne affichée n\'est ni regroupée, ni agrégée.', R`SELECT ville, COUNT(*) AS n, MIN(nom) AS premier FROM clients GROUP BY ville;`, { mots: 'only_full_group_by Expression of SELECT list is not in GROUP BY clause invalid in the select list' }),
        E('ERROR: duplicate key value violates unique constraint', 'La valeur existe déjà.', R`INSERT INTO categories (id, nom) VALUES (1, 'Doublon') ON CONFLICT (id) DO NOTHING;
SELECT * FROM categories WHERE id = 1;`, { note: 'Après un import avec identifiants fixes, le compteur PostgreSQL est en retard : ´SELECT setval(pg_get_serial_sequence(\'t\', \'id\'), max(id)) FROM t;´', mots: 'Duplicate entry for key UNIQUE constraint failed' }),
        E('violates foreign key constraint', 'La ligne référencée n\'existe pas, ou vous supprimez une ligne encore utilisée.', R`SELECT COUNT(*) FROM commandes WHERE client_id = 3;     -- qui l'utilise ?`, { note: 'Insérez d\'abord le parent, supprimez d\'abord les enfants. ´ON DELETE CASCADE´ le fait tout seul… y compris quand vous ne le vouliez pas.', mots: 'Cannot delete or update a parent row FOREIGN KEY constraint failed' }),
        E('column reference "id" is ambiguous', 'La colonne existe dans plusieurs tables jointes.', R`SELECT c.id, cl.nom FROM commandes c JOIN clients cl ON cl.id = c.client_id LIMIT 3;`, { mots: 'Column in field list is ambiguous' }),
        E('column "Awa" does not exist', 'Guillemets **doubles** autour d\'un texte : PostgreSQL y voit un nom de colonne.', R`SELECT * FROM clients WHERE prenom = 'Awa';`, { mots: 'no such column Unknown column in where clause' }),
        E('relation "clients" does not exist', 'Mauvaise base, mauvais schéma, ou nom créé avec des majuscules.', R`\dt *.*                      -- où est-elle ?
SELECT * FROM "Clients";     -- nom créé entre guillemets
SET search_path TO boutique, public;`, { lang: 'text', mots: 'no such table Table doesn\'t exist Invalid object name' }),
        E('operator does not exist: integer = text', 'Types différents : PostgreSQL ne convertit pas seul.', R`SELECT * FROM t WHERE id = '42'::int;`, { lang: 'text', mots: 'cast invalid input syntax for type integer' }),
        E('current transaction is aborted, commands ignored until end of transaction block', 'Une commande précédente a échoué.', R`ROLLBACK;`, { lang: 'text' }),
        E('deadlock detected', 'Deux transactions s\'attendent mutuellement.', R`-- toujours modifier les lignes dans le même ordre
SELECT * FROM comptes WHERE id IN (3, 7) ORDER BY id FOR UPDATE;`, { lang: 'text', note: 'La base a annulé l\'une des deux : votre code doit la **relancer**.', mots: 'Deadlock found when trying to get lock' }),
        E('permission denied for table clients', 'Votre rôle n\'a pas le droit.', R`GRANT USAGE ON SCHEMA public TO app;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO app;
GRANT USAGE ON ALL SEQUENCES IN SCHEMA public TO app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app;`, { lang: 'text', mots: 'permission denied for schema public sequence' }),
        E('subquery must return only one column / more than one row returned by a subquery', 'La sous-requête renvoie plusieurs valeurs.', R`SELECT nom FROM produits WHERE categorie_id IN (SELECT id FROM categories);     -- IN au lieu de =`),
        E('division by zero', '', R`SELECT nom, prix / NULLIF(stock, 0) AS ratio FROM produits;`),
        E('syntax error at or near', 'L\'erreur est à cet endroit, ou **juste avant** : virgule en trop, parenthèse, mot réservé.', R`-- virgule avant FROM, texte sans apostrophe doublée ('l''eau'), colonne nommée order ou user`, { lang: 'text', mots: 'You have an error in your SQL syntax near' }),
        E('NOT IN ne renvoie aucune ligne', 'La sous-requête contient un ´NULL´ : la comparaison devient inconnue.', R`SELECT nom FROM clients c WHERE NOT EXISTS (SELECT 1 FROM commandes o WHERE o.client_id = c.id);`),
        E('database is locked', 'SQLite : un autre programme écrit.', R`PRAGMA journal_mode = WAL;
PRAGMA busy_timeout = 5000;`, { lang: 'text' }),
      ] },
    ],
  });
})();
