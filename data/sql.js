(function () {
  const R = String.raw;
  RD.module({
    id: 'sql', track: 'data', title: 'SQL — Interroger et gérer une base de données', lang: 'sql',
    intro: 'Le langage universel des bases de données, pratiqué sur une **vraie base SQLite qui tourne dans votre navigateur**. Les exercices utilisent la base « Boutique » (clients, produits, commandes) et la base « RH » (employés, services). Vous ne pouvez rien casser : la base est recréée à chaque exécution.',
    exercises: [
      // ---------- SELECT ----------
      { title: 'Afficher toute une table', lvl: 1, group: '1. Lire des données (SELECT)',
        desc: 'Affichez **toutes les colonnes** de **tous les clients**.',
        hint: ['La forme la plus simple : `SELECT * FROM nom_de_la_table;` — l\'étoile signifie « toutes les colonnes ».'],
        sol: R`SELECT * FROM clients;` },
      { title: 'Choisir ses colonnes', lvl: 1, group: '1. Lire des données (SELECT)',
        desc: 'Affichez le **nom** et le **prix** de tous les produits (dans cet ordre).',
        hint: ['Listez les colonnes après `SELECT`, séparées par des virgules.'],
        sol: R`SELECT nom, prix FROM produits;` },
      { title: 'Colonne calculée et alias', lvl: 1, group: '1. Lire des données (SELECT)',
        desc: 'Pour chaque produit, affichez `nom`, `prix` et le prix TTC (prix × 1,2) **arrondi à 2 décimales**, dans une colonne nommée `prix_ttc`.',
        hint: ['On peut calculer dans le SELECT : `prix * 1.2`.', '`ROUND(valeur, 2)` arrondit ; `AS prix_ttc` nomme la colonne.'],
        sol: R`SELECT nom, prix, ROUND(prix * 1.2, 2) AS prix_ttc FROM produits;` },
      { title: 'Valeurs distinctes', lvl: 1, group: '1. Lire des données (SELECT)',
        desc: 'Affichez la liste des **villes** des clients, **chacune une seule fois**, sans les clients dont la ville est inconnue (NULL).',
        hint: ['`SELECT DISTINCT colonne` supprime les doublons.', 'Pour exclure les valeurs inconnues : `WHERE ville IS NOT NULL`.'],
        sol: R`SELECT DISTINCT ville FROM clients WHERE ville IS NOT NULL;` },

      // ---------- WHERE ----------
      { title: 'Filtrer par une valeur', lvl: 1, group: '2. Filtrer (WHERE)',
        desc: 'Affichez le `prenom` et le `nom` des clients qui habitent à **Paris**.',
        hint: ['`WHERE ville = \'Paris\'` — les textes s\'écrivent entre apostrophes simples.'],
        sol: R`SELECT prenom, nom FROM clients WHERE ville = 'Paris';` },
      { title: 'Comparer des nombres', lvl: 1, group: '2. Filtrer (WHERE)',
        desc: 'Affichez le `nom` et le `prix` des produits qui coûtent **strictement moins de 30 €**.',
        sol: R`SELECT nom, prix FROM produits WHERE prix < 30;` },
      { title: 'Produits en rupture', lvl: 1, group: '2. Filtrer (WHERE)',
        desc: 'Affichez le `nom` des produits dont le **stock est à zéro**.',
        sol: R`SELECT nom FROM produits WHERE stock = 0;` },
      { title: 'Plusieurs conditions (AND, BETWEEN)', lvl: 1, group: '2. Filtrer (WHERE)',
        desc: 'Affichez `nom` et `prix` des produits de la catégorie **1** (Informatique) dont le prix est **compris entre 20 et 100 €** (bornes incluses).',
        hint: ['Combinez deux conditions avec `AND`.', '`prix BETWEEN 20 AND 100` équivaut à `prix >= 20 AND prix <= 100`.'],
        sol: R`SELECT nom, prix FROM produits WHERE categorie_id = 1 AND prix BETWEEN 20 AND 100;` },
      { title: 'Valeurs manquantes (IS NULL)', lvl: 1, group: '2. Filtrer (WHERE)',
        desc: 'Affichez `prenom` et `nom` des clients **sans adresse e-mail**.',
        hint: ['`email = NULL` ne fonctionne jamais : NULL n\'est égal à rien, pas même à lui-même. Utilisez `IS NULL`.'],
        sol: R`SELECT prenom, nom FROM clients WHERE email IS NULL;` },
      { title: 'Liste de valeurs (IN)', lvl: 1, group: '2. Filtrer (WHERE)',
        desc: 'Affichez `id` et `statut` des commandes dont le statut est **« en cours » ou « annulée »**.',
        hint: ['`statut IN (\'en cours\', \'annulée\')` évite d\'enchaîner les OR.'],
        sol: R`SELECT id, statut FROM commandes WHERE statut IN ('en cours', 'annulée');` },
      { title: 'Motif de texte (LIKE)', lvl: 1, group: '2. Filtrer (WHERE)',
        desc: 'Affichez `id` et `date_commande` des commandes passées en **juin 2024**. Les dates sont stockées sous forme de texte `AAAA-MM-JJ`.',
        hint: ['`LIKE \'2024-06-%\'` : `%` remplace n\'importe quelle suite de caractères.'],
        sol: R`SELECT id, date_commande FROM commandes WHERE date_commande LIKE '2024-06-%';` },
      { title: 'OR et parenthèses', lvl: 2, group: '2. Filtrer (WHERE)',
        desc: 'Affichez le `nom` des produits de la catégorie **2 ou 4** qui ont **plus de 10 unités en stock**.',
        hint: ['Attention : `AND` est prioritaire sur `OR`. Mettez des parenthèses : `(a OR b) AND c`.'],
        sol: R`SELECT nom FROM produits WHERE (categorie_id = 2 OR categorie_id = 4) AND stock > 10;` },

      // ---------- ORDER BY ----------
      { title: 'Trier', lvl: 1, group: '3. Trier et limiter', ordered: true,
        desc: 'Affichez `nom` et `prix` des produits, **du plus cher au moins cher**.',
        hint: ['`ORDER BY prix DESC` (DESC = décroissant, ASC = croissant, par défaut).'],
        sol: R`SELECT nom, prix FROM produits ORDER BY prix DESC;` },
      { title: 'Trier sur plusieurs colonnes', lvl: 1, group: '3. Trier et limiter', ordered: true,
        desc: 'Affichez `ville`, `nom` et `prenom` des clients **ayant une ville**, triés par **ville**, puis par **nom** pour une même ville.',
        sol: R`SELECT ville, nom, prenom FROM clients WHERE ville IS NOT NULL ORDER BY ville, nom;` },
      { title: 'Top 3', lvl: 1, group: '3. Trier et limiter', ordered: true,
        desc: 'Affichez `nom` et `prix` des **3 produits les plus chers**.',
        hint: ['Triez, puis gardez les premières lignes avec `LIMIT 3`.'],
        sol: R`SELECT nom, prix FROM produits ORDER BY prix DESC LIMIT 3;` },
      { title: 'Pagination', lvl: 2, group: '3. Trier et limiter', ordered: true,
        desc: 'Un site affiche les produits par pages de 4, triés par `id`. Affichez `id` et `nom` des produits de la **page 2**.',
        hint: ['`LIMIT 4 OFFSET 4` : saute les 4 premiers, puis en prend 4.'],
        sol: R`SELECT id, nom FROM produits ORDER BY id LIMIT 4 OFFSET 4;` },

      // ---------- fonctions ----------
      { title: 'Concaténer du texte', lvl: 1, group: '4. Fonctions et CASE',
        desc: 'Affichez une seule colonne `nom_complet` : le prénom, une espace, puis le nom **en majuscules** (ex. `Alice MARTIN`), pour tous les clients.',
        hint: ['En SQLite (et PostgreSQL), `||` colle deux textes.', '`UPPER(nom)` met en majuscules.'],
        sol: R`SELECT prenom || ' ' || UPPER(nom) AS nom_complet FROM clients;` },
      { title: 'Valeur par défaut (COALESCE)', lvl: 1, group: '4. Fonctions et CASE',
        desc: 'Affichez `prenom` et la ville de chaque client, ou le texte `Inconnue` si la ville est NULL (colonne `ville`).',
        hint: ['`COALESCE(a, b)` renvoie `a` s\'il n\'est pas NULL, sinon `b`.'],
        sol: R`SELECT prenom, COALESCE(ville, 'Inconnue') AS ville FROM clients;` },
      { title: 'Conditions dans le résultat (CASE)', lvl: 2, group: '4. Fonctions et CASE',
        desc: 'Affichez `nom` et une colonne `disponibilite` qui vaut `rupture` si le stock est 0, `faible` si le stock est inférieur à 10, sinon `ok`.',
        hint: ['`CASE WHEN condition THEN valeur WHEN ... ELSE valeur END`', 'Les conditions sont testées dans l\'ordre : la première vraie gagne.'],
        sol: R`SELECT nom,
       CASE WHEN stock = 0 THEN 'rupture'
            WHEN stock < 10 THEN 'faible'
            ELSE 'ok' END AS disponibilite
FROM produits;` },
      { title: 'Travailler avec les dates', lvl: 2, group: '4. Fonctions et CASE',
        desc: 'Affichez `prenom` et `nom` des clients **inscrits en 2023**.',
        hint: ['`strftime(\'%Y\', date_inscription)` extrait l\'année (texte) en SQLite.', 'Autre solution : `date_inscription BETWEEN \'2023-01-01\' AND \'2023-12-31\'`.'],
        sol: R`SELECT prenom, nom FROM clients WHERE strftime('%Y', date_inscription) = '2023';` },

      // ---------- agrégats ----------
      { title: 'Compter', lvl: 1, group: '5. Agréger (COUNT, SUM, GROUP BY)',
        desc: 'Combien y a-t-il de clients ? Une seule colonne `nb_clients`.',
        sol: R`SELECT COUNT(*) AS nb_clients FROM clients;` },
      { title: 'Moyenne', lvl: 1, group: '5. Agréger (COUNT, SUM, GROUP BY)',
        desc: 'Affichez le **prix moyen** des produits, arrondi à 2 décimales (colonne `prix_moyen`).',
        sol: R`SELECT ROUND(AVG(prix), 2) AS prix_moyen FROM produits;` },
      { title: 'COUNT(*) ou COUNT(colonne)', lvl: 2, group: '5. Agréger (COUNT, SUM, GROUP BY)',
        desc: 'En une seule requête, affichez le nombre total de clients (`total`) et le nombre de clients **ayant un e-mail** (`avec_email`).',
        hint: ['`COUNT(*)` compte les lignes ; `COUNT(email)` ne compte que les valeurs **non NULL**.'],
        sol: R`SELECT COUNT(*) AS total, COUNT(email) AS avec_email FROM clients;` },
      { title: 'Grouper (GROUP BY)', lvl: 1, group: '5. Agréger (COUNT, SUM, GROUP BY)',
        desc: 'Affichez, pour chaque `categorie_id`, le **nombre de produits** (colonne `nb_produits`).',
        hint: ['`GROUP BY categorie_id` forme un groupe par catégorie ; `COUNT(*)` compte dans chaque groupe.'],
        sol: R`SELECT categorie_id, COUNT(*) AS nb_produits FROM produits GROUP BY categorie_id;` },
      { title: 'Somme par groupe', lvl: 2, group: '5. Agréger (COUNT, SUM, GROUP BY)',
        desc: 'Affichez pour chaque `categorie_id` la **valeur du stock** (somme de prix × stock), arrondie à 2 décimales, colonne `valeur_stock`.',
        sol: R`SELECT categorie_id, ROUND(SUM(prix * stock), 2) AS valeur_stock FROM produits GROUP BY categorie_id;` },
      { title: 'Filtrer des groupes (HAVING)', lvl: 2, group: '5. Agréger (COUNT, SUM, GROUP BY)',
        desc: 'Affichez le `client_id` et le nombre de commandes (`nb_commandes`) des clients ayant passé **au moins 2 commandes**.',
        hint: ['`WHERE` filtre les lignes **avant** le regroupement ; `HAVING` filtre les groupes **après**.', '`HAVING COUNT(*) >= 2`'],
        sol: R`SELECT client_id, COUNT(*) AS nb_commandes FROM commandes GROUP BY client_id HAVING COUNT(*) >= 2;` },
      { title: 'Répartition par statut', lvl: 1, group: '5. Agréger (COUNT, SUM, GROUP BY)', ordered: true,
        desc: 'Affichez chaque `statut` de commande et le nombre de commandes (`nb`), du statut le plus fréquent au moins fréquent (à égalité, par ordre alphabétique du statut).',
        sol: R`SELECT statut, COUNT(*) AS nb FROM commandes GROUP BY statut ORDER BY nb DESC, statut;` },

      // ---------- jointures ----------
      { title: 'Première jointure', lvl: 1, group: '6. Jointures (JOIN)',
        desc: 'Affichez le nom de chaque produit (`produit`) avec le **nom de sa catégorie** (`categorie`).',
        hint: ['`FROM produits p JOIN categories c ON c.id = p.categorie_id`', 'Les alias `p` et `c` évitent de répéter les noms de tables ; préfixez les colonnes : `p.nom`, `c.nom`.'],
        sol: R`SELECT p.nom AS produit, c.nom AS categorie
FROM produits p
JOIN categories c ON c.id = p.categorie_id;` },
      { title: 'Commandes et clients', lvl: 1, group: '6. Jointures (JOIN)',
        desc: 'Affichez l\'`id` de chaque commande, sa `date_commande` et le `prenom` du client qui l\'a passée.',
        sol: R`SELECT co.id, co.date_commande, cl.prenom
FROM commandes co
JOIN clients cl ON cl.id = co.client_id;` },
      { title: 'Détail d\'une commande', lvl: 1, group: '6. Jointures (JOIN)',
        desc: 'Pour la commande **n° 8**, affichez le `nom` de chaque produit commandé et la `quantite`.',
        sol: R`SELECT p.nom, l.quantite
FROM lignes_commande l
JOIN produits p ON p.id = l.produit_id
WHERE l.commande_id = 8;` },
      { title: 'Trouver les absents (LEFT JOIN)', lvl: 2, group: '6. Jointures (JOIN)',
        desc: 'Affichez `prenom` et `nom` des clients qui n\'ont **jamais passé de commande**.',
        hint: ['Un `JOIN` classique élimine les clients sans commande. `LEFT JOIN` les garde, avec des NULL côté commandes.', 'Gardez ensuite les lignes où la commande est NULL : `WHERE co.id IS NULL`.'],
        sol: R`SELECT cl.prenom, cl.nom
FROM clients cl
LEFT JOIN commandes co ON co.client_id = cl.id
WHERE co.id IS NULL;` },
      { title: 'Produits jamais commandés', lvl: 2, group: '6. Jointures (JOIN)',
        desc: 'Affichez le `nom` des produits qui n\'apparaissent dans **aucune** ligne de commande.',
        sol: R`SELECT p.nom
FROM produits p
LEFT JOIN lignes_commande l ON l.produit_id = p.id
WHERE l.produit_id IS NULL;` },
      { title: 'Montant de chaque commande', lvl: 2, group: '6. Jointures (JOIN)',
        desc: 'Affichez pour chaque commande son `commande_id` et son `total` (somme de quantité × prix unitaire), arrondi à 2 décimales.',
        sol: R`SELECT commande_id, ROUND(SUM(quantite * prix_unitaire), 2) AS total
FROM lignes_commande
GROUP BY commande_id;` },
      { title: 'Chiffre d\'affaires par client', lvl: 2, group: '6. Jointures (JOIN)', ordered: true,
        desc: 'En ne comptant que les commandes **livrées**, affichez `prenom`, `nom` et le chiffre d\'affaires `ca` de chaque client (arrondi à 2 décimales), du plus grand au plus petit.',
        hint: ['Il faut trois tables : clients → commandes → lignes_commande.', 'Filtrez `statut = \'livrée\'` dans le WHERE, puis groupez par client.'],
        sol: R`SELECT cl.prenom, cl.nom, ROUND(SUM(l.quantite * l.prix_unitaire), 2) AS ca
FROM clients cl
JOIN commandes co ON co.client_id = cl.id
JOIN lignes_commande l ON l.commande_id = co.id
WHERE co.statut = 'livrée'
GROUP BY cl.id, cl.prenom, cl.nom
ORDER BY ca DESC;` },
      { title: 'Ventes par catégorie', lvl: 3, group: '6. Jointures (JOIN)',
        desc: 'Commandes **livrées** uniquement : affichez le nom de chaque catégorie (`categorie`), le nombre d\'articles vendus (`articles`, somme des quantités) et le chiffre d\'affaires (`ca`, arrondi à 2 décimales). Les catégories sans vente n\'apparaissent pas.',
        sol: R`SELECT c.nom AS categorie, SUM(l.quantite) AS articles, ROUND(SUM(l.quantite * l.prix_unitaire), 2) AS ca
FROM lignes_commande l
JOIN commandes co ON co.id = l.commande_id
JOIN produits p ON p.id = l.produit_id
JOIN categories c ON c.id = p.categorie_id
WHERE co.statut = 'livrée'
GROUP BY c.id, c.nom;` },
      { title: 'Auto-jointure : employé et manager', lvl: 2, group: '6. Jointures (JOIN)', db: 'rh',
        desc: 'Base **RH**. Affichez le nom de chaque employé (`employe`) et le nom de son manager (`manager`). La directrice n\'a pas de manager : elle doit apparaître avec `NULL`.',
        hint: ['On joint la table `employes` **à elle-même** avec deux alias : `e` (l\'employé) et `m` (son manager).', '`LEFT JOIN employes m ON m.id = e.manager_id` pour garder la directrice.'],
        sol: R`SELECT e.nom AS employe, m.nom AS manager
FROM employes e
LEFT JOIN employes m ON m.id = e.manager_id;` },
      { title: 'Services vides', lvl: 2, group: '6. Jointures (JOIN)', db: 'rh',
        desc: 'Base **RH**. Affichez le `nom` des services qui n\'ont **aucun employé**.',
        sol: R`SELECT s.nom
FROM services s
LEFT JOIN employes e ON e.service_id = s.id
WHERE e.id IS NULL;` },
      { title: 'Effectif et masse salariale', lvl: 2, group: '6. Jointures (JOIN)', db: 'rh',
        desc: 'Base **RH**. Pour **chaque service** (y compris ceux sans employé), affichez son `nom`, le nombre d\'employés (`effectif`) et la somme des salaires (`masse`, 0 s\'il n\'y a personne).',
        hint: ['`LEFT JOIN` + `COUNT(e.id)` (et non `COUNT(*)`, qui compterait 1 pour un service vide).', '`COALESCE(SUM(e.salaire), 0)`'],
        sol: R`SELECT s.nom, COUNT(e.id) AS effectif, COALESCE(SUM(e.salaire), 0) AS masse
FROM services s
LEFT JOIN employes e ON e.service_id = s.id
GROUP BY s.id, s.nom;` },

      // ---------- sous-requêtes ----------
      { title: 'Plus cher que la moyenne', lvl: 2, group: '7. Sous-requêtes et CTE',
        desc: 'Affichez `nom` et `prix` des produits **plus chers que le prix moyen** de tous les produits.',
        hint: ['Une sous-requête peut renvoyer une seule valeur : `WHERE prix > (SELECT AVG(prix) FROM produits)`.'],
        sol: R`SELECT nom, prix FROM produits WHERE prix > (SELECT AVG(prix) FROM produits);` },
      { title: 'Sous-requête avec IN', lvl: 2, group: '7. Sous-requêtes et CTE',
        desc: 'Affichez `prenom` et `nom` des clients ayant **au moins une commande annulée**.',
        hint: ['`WHERE id IN (SELECT client_id FROM commandes WHERE statut = \'annulée\')`', 'Variante : `WHERE EXISTS (SELECT 1 FROM commandes ... )`.'],
        sol: R`SELECT prenom, nom FROM clients
WHERE id IN (SELECT client_id FROM commandes WHERE statut = 'annulée');` },
      { title: 'Le plus cher de chaque catégorie', lvl: 3, group: '7. Sous-requêtes et CTE',
        desc: 'Affichez pour chaque catégorie (`categorie_id`) le `nom` et le `prix` de son produit **le plus cher**.',
        hint: ['Sous-requête corrélée : pour chaque produit `p`, comparez son prix au maximum de **sa** catégorie : `p.prix = (SELECT MAX(prix) FROM produits WHERE categorie_id = p.categorie_id)`.'],
        sol: R`SELECT p.categorie_id, p.nom, p.prix
FROM produits p
WHERE p.prix = (SELECT MAX(prix) FROM produits WHERE categorie_id = p.categorie_id);` },
      { title: 'CTE : panier moyen', lvl: 3, group: '7. Sous-requêtes et CTE',
        desc: 'Calculez le **panier moyen** des commandes livrées : la moyenne des totaux de commande, arrondie à 2 décimales (colonne `panier_moyen`). Utilisez une CTE (`WITH`).',
        hint: ['`WITH totaux AS (SELECT commande_id, SUM(...) AS total FROM ... GROUP BY commande_id) SELECT ROUND(AVG(total), 2) FROM totaux;`'],
        sol: R`WITH totaux AS (
  SELECT l.commande_id, SUM(l.quantite * l.prix_unitaire) AS total
  FROM lignes_commande l
  JOIN commandes c ON c.id = l.commande_id
  WHERE c.statut = 'livrée'
  GROUP BY l.commande_id
)
SELECT ROUND(AVG(total), 2) AS panier_moyen FROM totaux;` },
      { title: 'CTE récursive : la hiérarchie', lvl: 3, group: '7. Sous-requêtes et CTE', db: 'rh',
        desc: 'Base **RH**. Affichez le `nom` de **tous** les employés qui dépendent (directement ou indirectement) de **Karim Benali** (id 2), sans Karim lui-même.',
        hint: ['Une CTE récursive part d\'un point de départ (les subordonnés directs de 2), puis ajoute à chaque tour les subordonnés des lignes déjà trouvées.', '`WITH RECURSIVE equipe(id, nom) AS (SELECT id, nom FROM employes WHERE manager_id = 2 UNION ALL SELECT e.id, e.nom FROM employes e JOIN equipe q ON e.manager_id = q.id) SELECT nom FROM equipe;`'],
        sol: R`WITH RECURSIVE equipe(id, nom) AS (
  SELECT id, nom FROM employes WHERE manager_id = 2
  UNION ALL
  SELECT e.id, e.nom FROM employes e JOIN equipe q ON e.manager_id = q.id
)
SELECT nom FROM equipe;` },

      // ---------- fenêtres ----------
      { title: 'Classement dans chaque groupe', lvl: 3, group: '8. Fonctions de fenêtre', db: 'rh',
        desc: 'Base **RH**. Affichez `nom`, `service_id`, `salaire` et le `rang` du salaire **à l\'intérieur de son service** (1 = le mieux payé du service).',
        hint: ['`RANK() OVER (PARTITION BY service_id ORDER BY salaire DESC)`', 'Contrairement à GROUP BY, une fonction de fenêtre **garde toutes les lignes**.'],
        sol: R`SELECT nom, service_id, salaire,
       RANK() OVER (PARTITION BY service_id ORDER BY salaire DESC) AS rang
FROM employes;` },
      { title: 'Écart à la moyenne du service', lvl: 3, group: '8. Fonctions de fenêtre', db: 'rh',
        desc: 'Base **RH**. Affichez `nom`, `salaire` et `ecart` : la différence entre le salaire et la moyenne des salaires **de son service**, arrondie à 2 décimales.',
        sol: R`SELECT nom, salaire, ROUND(salaire - AVG(salaire) OVER (PARTITION BY service_id), 2) AS ecart FROM employes;` },
      { title: 'Cumul du chiffre d\'affaires', lvl: 3, group: '8. Fonctions de fenêtre', ordered: true,
        desc: 'Commandes **livrées** : affichez `date_commande`, le `total` de la commande (arrondi à 2) et le `cumul` du chiffre d\'affaires depuis le début (arrondi à 2), par date croissante.',
        hint: ['Calculez d\'abord le total par commande (CTE), puis `SUM(total) OVER (ORDER BY date_commande)`.'],
        sol: R`WITH t AS (
  SELECT c.id, c.date_commande, SUM(l.quantite * l.prix_unitaire) AS total
  FROM commandes c JOIN lignes_commande l ON l.commande_id = c.id
  WHERE c.statut = 'livrée'
  GROUP BY c.id, c.date_commande
)
SELECT date_commande, ROUND(total, 2) AS total, ROUND(SUM(total) OVER (ORDER BY date_commande), 2) AS cumul
FROM t ORDER BY date_commande;` },
      { title: 'Top 2 par service', lvl: 3, group: '8. Fonctions de fenêtre', db: 'rh',
        desc: 'Base **RH**. Affichez `service_id` et `nom` des **2 employés les mieux payés de chaque service** (moins de 2 si le service est petit).',
        hint: ['Numérotez avec `ROW_NUMBER() OVER (PARTITION BY ... ORDER BY ...)` dans une sous-requête ou une CTE, puis filtrez `WHERE rn <= 2`.', 'On ne peut pas filtrer directement sur une fonction de fenêtre dans le WHERE de la même requête.'],
        sol: R`SELECT service_id, nom FROM (
  SELECT service_id, nom, ROW_NUMBER() OVER (PARTITION BY service_id ORDER BY salaire DESC) AS rn
  FROM employes
) WHERE rn <= 2;` },

      // ---------- ensembles ----------
      { title: 'UNION', lvl: 2, group: '9. Opérations ensemblistes',
        desc: 'Liste des produits « à surveiller » : le `nom` des produits **en rupture de stock** ou présents dans une **commande annulée**, sans doublon.',
        sol: R`SELECT nom FROM produits WHERE stock = 0
UNION
SELECT p.nom FROM produits p
JOIN lignes_commande l ON l.produit_id = p.id
JOIN commandes c ON c.id = l.commande_id
WHERE c.statut = 'annulée';` },
      { title: 'EXCEPT', lvl: 2, group: '9. Opérations ensemblistes',
        desc: 'Affichez le `client_id` des clients qui ont passé des commandes mais **aucune n\'a été livrée**.',
        hint: ['Les clients ayant commandé `EXCEPT` les clients ayant au moins une commande livrée.'],
        sol: R`SELECT client_id FROM commandes
EXCEPT
SELECT client_id FROM commandes WHERE statut = 'livrée';` },

      // ---------- modifications ----------
      { title: 'Insérer une ligne', lvl: 1, group: '10. Modifier les données', ordered: true,
        desc: 'Ajoutez la catégorie **Jardin** avec l\'`id` 5. (La vérification affiche ensuite toute la table `categories`.)',
        hint: ['`INSERT INTO table (col1, col2) VALUES (v1, v2);`'],
        sol: R`INSERT INTO categories (id, nom) VALUES (5, 'Jardin');`, check: 'SELECT * FROM categories ORDER BY id' },
      { title: 'Insérer en nommant les colonnes', lvl: 1, group: '10. Modifier les données',
        desc: 'Ajoutez le client n° **100** : Léo **Durand**, e-mail `leo.durand@mail.fr`, ville **Nantes**, inscrit le `2024-09-01`.',
        sol: R`INSERT INTO clients (id, nom, prenom, email, ville, date_inscription)
VALUES (100, 'Durand', 'Léo', 'leo.durand@mail.fr', 'Nantes', '2024-09-01');`, check: 'SELECT * FROM clients WHERE id = 100' },
      { title: 'Mettre à jour (UPDATE)', lvl: 1, group: '10. Modifier les données', ordered: true,
        desc: 'Augmentez de **10 %** le prix de tous les produits de la catégorie **Livres** (`categorie_id` = 2), et **seulement** ceux-là.',
        hint: ['`UPDATE produits SET prix = prix * 1.1 WHERE ...;`', 'Sans WHERE, **toutes** les lignes seraient modifiées !'],
        sol: R`UPDATE produits SET prix = prix * 1.1 WHERE categorie_id = 2;`, check: 'SELECT id, ROUND(prix, 2) FROM produits ORDER BY id' },
      { title: 'UPDATE avec plusieurs conditions', lvl: 2, group: '10. Modifier les données', ordered: true,
        desc: 'Les commandes **« en cours »** passées **avant le 1er mai 2024** sont abandonnées : passez leur statut à `annulée`.',
        sol: R`UPDATE commandes SET statut = 'annulée' WHERE statut = 'en cours' AND date_commande < '2024-05-01';`, check: 'SELECT id, statut FROM commandes ORDER BY id' },
      { title: 'Supprimer (DELETE)', lvl: 2, group: '10. Modifier les données', ordered: true,
        desc: 'Supprimez les produits qui n\'ont **jamais été commandés**.',
        hint: ['`DELETE FROM produits WHERE id NOT IN (SELECT produit_id FROM lignes_commande);`'],
        sol: R`DELETE FROM produits WHERE id NOT IN (SELECT produit_id FROM lignes_commande);`, check: 'SELECT id FROM produits ORDER BY id' },
      { title: 'Insérer ou mettre à jour (UPSERT)', lvl: 3, group: '10. Modifier les données', ordered: true,
        desc: 'Réception de marchandise : le produit **13** (`Webcam`, catégorie 1, 59.00 €) arrive en **5** exemplaires. S\'il n\'existe pas, créez-le avec un stock de 5 ; s\'il existe déjà, **ajoutez 5** à son stock. Faites-le en **une seule** instruction.',
        hint: ['`INSERT INTO ... VALUES (...) ON CONFLICT(id) DO UPDATE SET stock = stock + excluded.stock;`', '`excluded` désigne la ligne qu\'on a tenté d\'insérer.'],
        sol: R`INSERT INTO produits (id, nom, categorie_id, prix, stock) VALUES (13, 'Webcam', 1, 59.00, 5)
ON CONFLICT(id) DO UPDATE SET stock = stock + excluded.stock;`, check: 'SELECT id, nom, stock FROM produits WHERE id >= 12 ORDER BY id' },

      // ---------- structure ----------
      { title: 'Créer une table', lvl: 2, group: '11. Créer et structurer',
        desc: 'Créez la table `avis` : `id` (entier, clé primaire), `produit_id` (entier, obligatoire, clé étrangère vers `produits(id)`), `note` (entier obligatoire, entre 1 et 5) et `commentaire` (texte facultatif). La vérification lit la structure de la table.',
        hint: ['`CREATE TABLE avis (id INTEGER PRIMARY KEY, produit_id INTEGER NOT NULL REFERENCES produits(id), note INTEGER NOT NULL CHECK (note BETWEEN 1 AND 5), commentaire TEXT);`'],
        sol: R`CREATE TABLE avis (
  id           INTEGER PRIMARY KEY,
  produit_id   INTEGER NOT NULL REFERENCES produits(id),
  note         INTEGER NOT NULL CHECK (note BETWEEN 1 AND 5),
  commentaire  TEXT
);`, check: `SELECT name, pk FROM pragma_table_info('avis') UNION ALL SELECT 'clé étrangère : ' || "from" || ' -> ' || "table", 0 FROM pragma_foreign_key_list('avis')` },
      { title: 'Créer une vue', lvl: 2, group: '11. Créer et structurer', ordered: true,
        desc: 'Créez la vue `v_commandes_livrees` avec les colonnes `id` (de la commande), `date_commande`, `prenom` (du client) et `total` (arrondi à 2 décimales), pour les commandes **livrées** uniquement.',
        hint: ['`CREATE VIEW nom AS SELECT ...;` — une vue est une requête enregistrée qu\'on interroge comme une table.'],
        sol: R`CREATE VIEW v_commandes_livrees AS
SELECT c.id, c.date_commande, cl.prenom, ROUND(SUM(l.quantite * l.prix_unitaire), 2) AS total
FROM commandes c
JOIN clients cl ON cl.id = c.client_id
JOIN lignes_commande l ON l.commande_id = c.id
WHERE c.statut = 'livrée'
GROUP BY c.id, c.date_commande, cl.prenom;`, check: 'SELECT * FROM v_commandes_livrees ORDER BY id' },
      { title: 'Ajouter une colonne', lvl: 1, group: '11. Créer et structurer', ordered: true,
        desc: 'Ajoutez à la table `clients` une colonne `telephone` (texte), puis renseignez `06 12 34 56 78` pour le client n° 1.',
        sol: R`ALTER TABLE clients ADD COLUMN telephone TEXT;
UPDATE clients SET telephone = '06 12 34 56 78' WHERE id = 1;`, check: 'SELECT id, telephone FROM clients ORDER BY id' },

      // ---------- QCM ----------
      { title: 'Clé primaire', lvl: 1, q: 'À quoi sert une **clé primaire** ?', opts: ['À trier la table', 'À identifier chaque ligne de façon unique (jamais deux fois la même valeur, jamais NULL)', 'À chiffrer les données', 'À relier deux bases différentes'], ans: 1,
        explain: 'Exemple : `clients.id`. Une **clé étrangère** (`commandes.client_id`) fait référence à la clé primaire d\'une autre table.' },
      { title: 'WHERE ou HAVING', lvl: 2, q: 'Quelle requête trouve les villes ayant **plus de 2 clients** ?', opts: ['´SELECT ville FROM clients WHERE COUNT(*) > 2 GROUP BY ville´', '´SELECT ville FROM clients GROUP BY ville HAVING COUNT(*) > 2´', '´SELECT ville FROM clients HAVING ville > 2´', '´SELECT COUNT(ville) > 2 FROM clients´'], ans: 1,
        explain: 'Un agrégat (COUNT, SUM…) ne peut pas être dans un WHERE : le WHERE est évalué **avant** le regroupement.' },
      { title: 'Ordre d\'exécution', lvl: 3, kind: 'text', q: 'Dans quel ordre la base **évalue**-t-elle ces clauses ? (lettres sans espace)', code: 'A. SELECT\nB. FROM / JOIN\nC. ORDER BY\nD. WHERE\nE. GROUP BY\nF. HAVING', codeLang: 'text',
        ans: ['BDEFAC'], explain: 'FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY (→ LIMIT). C\'est pourquoi un alias défini dans le SELECT n\'est pas utilisable dans le WHERE, mais l\'est dans l\'ORDER BY.' },
      { title: 'NULL', lvl: 2, q: 'Que renvoie ´SELECT COUNT(*) FROM clients WHERE ville <> \'Paris\'´ pour un client dont la ville est NULL ?', opts: ['Il est compté', 'Il n\'est pas compté : ´NULL <> \'Paris\'´ vaut « inconnu », pas « vrai »', 'Erreur', 'Il est compté deux fois'], ans: 1,
        explain: 'Logique à trois valeurs : toute comparaison avec NULL donne « inconnu ». Ajoutez `OR ville IS NULL` si nécessaire.' },
      { title: 'Relation plusieurs-à-plusieurs', lvl: 2, q: 'Une commande contient plusieurs produits, et un produit peut être dans plusieurs commandes. Comment le modéliser ?', opts: ['Une colonne ´produits´ contenant une liste « 1,2,5 » dans ´commandes´', 'Une table d\'association (´lignes_commande´) avec ´commande_id´ et ´produit_id´', 'Dupliquer la commande pour chaque produit', 'Une colonne par produit'], ans: 1,
        explain: 'La table d\'association peut aussi porter des informations sur le lien (quantité, prix unitaire au moment de l\'achat).' },
      { title: 'Index', lvl: 2, q: 'Quel est l\'effet d\'un index sur ´clients(email)´ ?', opts: ['Les recherches par e-mail deviennent beaucoup plus rapides ; les insertions un peu plus lentes', 'Il trie physiquement la table', 'Il empêche les doublons dans tous les cas', 'Il accélère toutes les requêtes de la base'], ans: 0,
        explain: 'Un index est comme l\'index d\'un livre. Un index UNIQUE empêche en plus les doublons.' },
      { title: 'Injection SQL', lvl: 2, q: 'Pourquoi ne faut-il jamais construire une requête ainsi : ´"SELECT * FROM users WHERE nom = \'" + saisie + "\'"´ ?', opts: ['C\'est trop lent', 'Un utilisateur malveillant peut injecter du SQL (ex. ´\' OR \'1\'=\'1´) et lire ou détruire des données', 'Les apostrophes sont interdites', 'Ça ne marche qu\'en SQLite'], ans: 1,
        explain: 'Utilisez des **requêtes paramétrées** : `cursor.execute("... WHERE nom = ?", (saisie,))`. La valeur n\'est alors jamais interprétée comme du code SQL.' },
      { title: 'Transaction', lvl: 2, q: 'Un virement fait ´UPDATE comptes SET solde = solde - 100 WHERE id = 1´ puis ´... + 100 WHERE id = 2´. Le serveur plante entre les deux. Comment l\'éviter ?', opts: ['Faire les deux UPDATE dans le sens inverse', 'Les placer dans une transaction (´BEGIN´ … ´COMMIT´) : soit les deux sont appliqués, soit aucun', 'Ajouter un index', 'Utiliser SELECT FOR UPDATE seulement'], ans: 1,
        explain: 'C\'est le « A » d\'ACID : atomicité. En cas d\'erreur, `ROLLBACK` annule tout.' },
    ],
  });
})();
