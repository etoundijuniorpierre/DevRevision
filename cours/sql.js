(function () {
  const R = String.raw;
  RD.lessons('sql', [
    { t: 'Une base de données, c\'est quoi ?', md: R`
### Le problème de départ
Imaginez une boutique en ligne qui gère ses ventes dans un tableur : une feuille « clients », une feuille « produits », une feuille « commandes ». Tant qu'il y a 50 commandes, tout va bien. Avec 2 millions de commandes, 30 employés qui modifient le fichier en même temps et un site web qui doit répondre en un dixième de seconde, le tableur ne suit plus.

Une **base de données** est un logiciel spécialisé dans le stockage de données **structurées**. Il sait :
- retrouver une information parmi des millions en quelques millisecondes ;
- laisser des centaines de personnes lire et écrire **en même temps** sans rien abîmer ;
- garantir des règles (« une commande appartient toujours à un client qui existe ») ;
- ne rien perdre en cas de panne.

Le logiciel s'appelle un **SGBD** (système de gestion de base de données) : PostgreSQL, MySQL, SQL Server, Oracle, SQLite… Celui de cette plateforme est **SQLite** : il tourne directement dans votre navigateur.

### Tables, lignes, colonnes
Une base relationnelle range les données dans des **tables**, qui ressemblent à des feuilles de tableur :
- une **colonne** = une information (nom, prix, date…), avec un **type** (texte, nombre entier, nombre décimal, date) ;
- une **ligne** (ou enregistrement) = un élément (un client, un produit…).

Voici la table ´produits´ de notre boutique. Cliquez sur **▶ Exécuter** pour la voir :

´´´sql
SELECT * FROM produits;
´´´

>? Vous venez d'écrire votre première requête SQL. ´SELECT *´ veut dire « toutes les colonnes », ´FROM produits´ veut dire « dans la table produits ». Le point-virgule termine l'instruction.

### Les clés : comment les tables se parlent
Chaque produit a un ´id´ unique : c'est sa **clé primaire**. Deux produits peuvent avoir le même nom, jamais le même ´id´. C'est comme un numéro de sécurité sociale.

La colonne ´categorie_id´ contient l'identifiant d'une ligne de la table ´categories´ : c'est une **clé étrangère**. Plutôt que d'écrire « Informatique » sur chaque produit (et de devoir corriger 500 lignes si on renomme la catégorie), on écrit une seule fois le nom dans ´categories´ et on y **fait référence**.

´´´sql
SELECT * FROM categories;
´´´

Le schéma complet de la boutique :

| Table | Contenu | Liens |
|---|---|---|
| ´categories´ | id, nom | — |
| ´produits´ | id, nom, prix, stock | ´categorie_id´ → categories |
| ´clients´ | id, nom, prenom, email, ville, date_inscription | — |
| ´commandes´ | id, date_commande, statut | ´client_id´ → clients |
| ´lignes_commande´ | quantite, prix_unitaire | ´commande_id´ → commandes, ´produit_id´ → produits |

>+ Une base relationnelle = des **tables** reliées par des **clés**. Clé primaire : identifie une ligne. Clé étrangère : pointe vers la clé primaire d'une autre table.

### SQL : un langage pour poser des questions
**SQL** (Structured Query Language, prononcé « S-Q-L » ou « sequel ») est le langage commun à presque toutes les bases relationnelles. Il est **déclaratif** : vous décrivez **ce que vous voulez** (« les clients de Paris triés par nom »), pas **comment** le chercher. Le SGBD choisit lui-même la méthode la plus rapide.

SQL se divise en familles :
| Famille | Rôle | Instructions |
|---|---|---|
| Interroger | lire | ´SELECT´ |
| Manipuler (DML) | ajouter, modifier, supprimer des lignes | ´INSERT´, ´UPDATE´, ´DELETE´ |
| Définir (DDL) | créer la structure | ´CREATE´, ´ALTER´, ´DROP´ |
| Contrôler | droits, transactions | ´GRANT´, ´BEGIN´, ´COMMIT´, ´ROLLBACK´ |

>> Ouvrez le **bac à sable SQL** (menu « SQL » en haut) et tapez ´SELECT * FROM clients;´. Rien de ce que vous faites ne peut abîmer la base : elle est recréée à chaque exécution.
` },

    { t: 'Lire des données : SELECT', md: R`
### La forme de base
´´´sql
SELECT nom, prix
FROM produits;
´´´
- Après ´SELECT´ : les **colonnes** à afficher, séparées par des virgules, dans l'ordre voulu.
- Après ´FROM´ : la **table** où chercher.
- Les mots-clés SQL ne sont pas sensibles à la casse (´select´ = ´SELECT´) ; on les écrit souvent en majuscules par convention, pour les distinguer des noms de tables.
- Les retours à la ligne sont libres : écrivez lisiblement.

### Calculer dans le SELECT
On peut afficher des **expressions** : calculs, fonctions, textes.
´´´sql
SELECT nom, prix, prix * 1.2 AS prix_ttc, stock * prix AS valeur_stock
FROM produits;
´´´
´AS´ donne un nom (un **alias**) à la colonne calculée. Sans alias, la colonne s'appellerait « prix * 1.2 ».

>! Les nombres décimaux s'écrivent avec un **point** (´1.2´), pas une virgule : la virgule sépare les colonnes. ´SELECT prix * 1,2´ afficherait deux colonnes : ´prix * 1´ et ´2´.

### Supprimer les doublons : DISTINCT
´´´sql
SELECT DISTINCT ville FROM clients;
´´´
Chaque ville n'apparaît qu'une fois. Remarquez la ligne vide (NULL) : un client n'a pas renseigné sa ville. Nous verrons NULL en détail dans la leçon suivante.

´DISTINCT´ porte sur **toute la ligne** : ´SELECT DISTINCT ville, nom´ supprime les lignes dont le couple (ville, nom) est identique.

### Textes et apostrophes
Les textes s'écrivent entre **apostrophes simples** : ´'Paris'´. Pour mettre une apostrophe dans un texte, on la double : ´'L''Oréal'´. Les guillemets doubles ´"..."´ servent (en SQL standard) à nommer des colonnes ou tables aux noms spéciaux.

### SELECT * : pratique, mais…
´SELECT *´ est parfait pour explorer. Dans une application réelle, on liste les colonnes : la requête est plus rapide (moins de données transférées), plus lisible, et ne casse pas si quelqu'un ajoute une colonne.

>+ ´SELECT colonnes FROM table;´ — calculs possibles, alias avec ´AS´, doublons supprimés avec ´DISTINCT´, textes entre apostrophes, décimales avec un point.

>> Affichez le prénom et l'e-mail de tous les clients, puis essayez ´SELECT 2 + 3 * 4;´ (oui, SQL sait calculer sans table).
` },

    { t: 'Filtrer : WHERE et la logique', md: R`
### Garder certaines lignes
´WHERE´ garde uniquement les lignes pour lesquelles la condition est **vraie**.
´´´sql
SELECT nom, prix FROM produits
WHERE prix < 30;
´´´
Opérateurs de comparaison : ´=´ (égal, un seul signe), ´<>´ ou ´!=´ (différent), ´<´, ´<=´, ´>´, ´>=´.

### Combiner : AND, OR, NOT
´´´sql
SELECT nom, prix, stock FROM produits
WHERE prix < 50 AND stock > 10;
´´´
- ´A AND B´ : les deux doivent être vraies.
- ´A OR B´ : au moins une.
- ´NOT A´ : l'inverse.

>! **Priorité** : ´AND´ est évalué avant ´OR´, comme × avant + en maths. ´WHERE categorie_id = 2 OR categorie_id = 4 AND stock > 10´ signifie « catégorie 2 (quel que soit le stock) **ou** (catégorie 4 avec stock > 10) ». Mettez des parenthèses dès que vous mélangez AND et OR.

´´´sql
SELECT nom, categorie_id, stock FROM produits
WHERE (categorie_id = 2 OR categorie_id = 4) AND stock > 10;
´´´

### Raccourcis utiles
| Écriture | Équivaut à |
|---|---|
| ´prix BETWEEN 20 AND 100´ | ´prix >= 20 AND prix <= 100´ (bornes incluses) |
| ´statut IN ('en cours', 'annulée')´ | ´statut = 'en cours' OR statut = 'annulée'´ |
| ´statut NOT IN ('livrée')´ | ´statut <> 'livrée'´ |

### Chercher un motif : LIKE
´´´sql
SELECT nom FROM produits WHERE nom LIKE 'C%';
´´´
- ´%´ = n'importe quelle suite de caractères (même vide) ;
- ´_´ = exactement un caractère.
´'C%'´ : commence par C. ´'%souris%'´ : contient « souris ». ´'____'´ : exactement 4 caractères.
En SQLite, ´LIKE´ ignore la casse pour les lettres sans accent ; en PostgreSQL il faut ´ILIKE´ pour l'ignorer.

### NULL : l'absence de valeur
´NULL´ veut dire « inconnu » ou « non renseigné ». Ce n'est **ni zéro, ni un texte vide**. Et surtout : **toute comparaison avec NULL donne « inconnu »**, qui n'est pas « vrai ». Résultat :
´´´sql
SELECT prenom, email FROM clients WHERE email = NULL;     -- toujours vide !
´´´
´´´sql
SELECT prenom, email FROM clients WHERE email IS NULL;    -- la bonne façon
´´´

>? Pensez à NULL comme à une case « ? ». Est-ce que « ? » est égal à « alice@mail.fr » ? On ne sait pas. Est-ce que « ? » est différent de « Paris » ? On ne sait pas non plus. Donc ´WHERE ville <> 'Paris'´ **n'inclut pas** les clients sans ville.

´´´sql
SELECT prenom, ville FROM clients WHERE ville <> 'Paris';
´´´
Sofia (ville NULL) n'apparaît pas ! Pour l'inclure : ´WHERE ville <> 'Paris' OR ville IS NULL´.

>+ ´WHERE´ filtre les lignes. ´AND´ avant ´OR´ (mettez des parenthèses). ´IN´, ´BETWEEN´, ´LIKE´ avec ´%´ et ´_´. Pour NULL : uniquement ´IS NULL´ / ´IS NOT NULL´.
` },

    { t: 'Trier et limiter : ORDER BY, LIMIT', md: R`
### L'ordre n'est jamais garanti… sans ORDER BY
Sans ´ORDER BY´, la base renvoie les lignes **dans l'ordre qui l'arrange** (souvent l'ordre d'insertion, mais rien ne le garantit, surtout sur une grosse base). Si l'ordre compte, triez explicitement.

´´´sql
SELECT nom, prix FROM produits ORDER BY prix DESC;
´´´
´ASC´ (croissant, par défaut) ou ´DESC´ (décroissant). Les textes sont triés par ordre alphabétique, les dates au format ´AAAA-MM-JJ´ par ordre chronologique.

### Plusieurs critères
´´´sql
SELECT ville, nom, prenom FROM clients
ORDER BY ville ASC, nom ASC;
´´´
On trie d'abord par ville ; **en cas d'égalité**, par nom. Chaque colonne a son propre sens : ´ORDER BY categorie_id ASC, prix DESC´.

On peut trier par un alias ou une expression : ´ORDER BY prix * stock DESC´.

### Où vont les NULL ?
En SQLite et MySQL, les NULL sont considérés comme « plus petits » que tout : ils arrivent en premier en ordre croissant. PostgreSQL fait l'inverse. Pour décider : ´ORDER BY ville NULLS LAST´ (SQLite 3.30+, PostgreSQL).

### Garder les N premières lignes : LIMIT
´´´sql
SELECT nom, prix FROM produits ORDER BY prix DESC LIMIT 3;
´´´
Les 3 produits les plus chers. Avec ´OFFSET´, on saute des lignes : c'est la **pagination** d'un site.
´´´sql
-- page 2, 4 produits par page
SELECT id, nom FROM produits ORDER BY id LIMIT 4 OFFSET 4;
´´´
Formule : ´OFFSET (numéro_page - 1) * taille_page´.

>! ´LIMIT´ sans ´ORDER BY´ donne « 3 lignes au hasard », pas « les 3 premières ». Et selon les bases, la syntaxe change : ´LIMIT´ (SQLite, PostgreSQL, MySQL), ´TOP 3´ (SQL Server), ´FETCH FIRST 3 ROWS ONLY´ (standard, PostgreSQL, Oracle).

>+ ´ORDER BY col1 [ASC|DESC], col2 ...´ puis ´LIMIT n OFFSET m´. Toujours un ORDER BY si l'ordre a de l'importance.
` },

    { t: 'Fonctions, CASE et dates', md: R`
### Fonctions sur les textes
´´´sql
SELECT prenom || ' ' || UPPER(nom) AS nom_complet,
       LENGTH(email) AS longueur,
       LOWER(email) AS email_min,
       SUBSTR(prenom, 1, 1) AS initiale
FROM clients;
´´´
| Fonction | Rôle | Autres bases |
|---|---|---|
| ´a || b´ | concaténer | MySQL : ´CONCAT(a, b)´ |
| ´UPPER´, ´LOWER´ | majuscules / minuscules | identiques |
| ´LENGTH(s)´ | longueur | SQL Server : ´LEN´ |
| ´SUBSTR(s, début, n)´ | extraire (début à 1) | ´SUBSTRING´ |
| ´TRIM(s)´ | retirer les espaces autour | identique |
| ´REPLACE(s, a, b)´ | remplacer | identique |
| ´INSTR(s, x)´ | position de x | PostgreSQL : ´POSITION(x IN s)´ |

### Fonctions sur les nombres
´ROUND(x, 2)´ (arrondir), ´ABS(x)´, ´x % 3´ (reste), ´CAST(x AS INTEGER)´ (convertir), ´MAX(a, b)´ et ´MIN(a, b)´ à deux arguments en SQLite.

>! En SQLite comme en PostgreSQL, ´7 / 2´ vaut **3** : la division de deux entiers est entière. Écrivez ´7.0 / 2´ ou ´CAST(7 AS REAL) / 2´ pour obtenir 3.5.

´´´sql
SELECT 7 / 2 AS entiere, 7.0 / 2 AS decimale, 7 % 2 AS reste;
´´´

### Remplacer NULL : COALESCE
´COALESCE(a, b, c)´ renvoie le **premier argument non NULL**.
´´´sql
SELECT prenom, COALESCE(ville, 'Inconnue') AS ville, COALESCE(email, '(pas d''e-mail)') AS email
FROM clients;
´´´
Attention : ´prix + NULL´ vaut NULL. Toute opération avec NULL donne NULL, d'où l'intérêt de COALESCE.

### Des conditions dans le résultat : CASE
´CASE´ est le « si… alors… sinon » de SQL. Il produit une valeur.
´´´sql
SELECT nom, stock,
       CASE
         WHEN stock = 0 THEN 'rupture'
         WHEN stock < 10 THEN 'faible'
         ELSE 'ok'
       END AS disponibilite
FROM produits;
´´´
Les conditions sont testées **dans l'ordre** : la première vraie l'emporte. Sans ´ELSE´, le résultat est NULL si aucune ne correspond. CASE fonctionne partout : SELECT, WHERE, ORDER BY, et même à l'intérieur d'un SUM (voir la leçon sur les agrégats).

### Les dates
SQLite n'a pas de vrai type date : on stocke du texte au format **ISO** ´AAAA-MM-JJ´ (ou ´AAAA-MM-JJ HH:MM:SS´). Ce format a l'avantage de se trier correctement comme du texte.
´´´sql
SELECT date('now') AS aujourdhui,
       date('2024-01-31', '+1 month') AS un_mois_plus_tard,
       strftime('%Y', '2024-06-15') AS annee,
       julianday('2024-12-25') - julianday('2024-06-15') AS jours_ecart;
´´´
´´´sql
-- clients inscrits en 2023, avec leur ancienneté en jours au 1er janvier 2025
SELECT prenom, date_inscription,
       CAST(julianday('2025-01-01') - julianday(date_inscription) AS INTEGER) AS anciennete_jours
FROM clients
WHERE strftime('%Y', date_inscription) = '2023';
´´´
| Besoin | SQLite | PostgreSQL | MySQL |
|---|---|---|---|
| Date du jour | ´date('now')´ | ´CURRENT_DATE´ | ´CURDATE()´ |
| Extraire l'année | ´strftime('%Y', d)´ | ´EXTRACT(YEAR FROM d)´ | ´YEAR(d)´ |
| Ajouter 7 jours | ´date(d, '+7 days')´ | ´d + INTERVAL '7 days'´ | ´DATE_ADD(d, INTERVAL 7 DAY)´ |
| Écart en jours | ´julianday(a) - julianday(b)´ | ´a - b´ | ´DATEDIFF(a, b)´ |

>+ Textes : ´||´, ´UPPER´, ´SUBSTR´, ´TRIM´, ´REPLACE´. NULL : ´COALESCE´. Conditions : ´CASE WHEN ... THEN ... ELSE ... END´. Dates en texte ISO ´AAAA-MM-JJ´.
` },

    { t: 'Résumer : agrégats, GROUP BY, HAVING', md: R`
### Les fonctions d'agrégation
Elles transforment **plusieurs lignes en une seule valeur** :
´´´sql
SELECT COUNT(*) AS nb_produits,
       SUM(stock) AS stock_total,
       ROUND(AVG(prix), 2) AS prix_moyen,
       MIN(prix) AS moins_cher,
       MAX(prix) AS plus_cher
FROM produits;
´´´
- ´COUNT(*)´ compte les **lignes** ;
- ´COUNT(colonne)´ compte les valeurs **non NULL** de cette colonne ;
- ´COUNT(DISTINCT colonne)´ compte les valeurs **différentes**.

´´´sql
SELECT COUNT(*) AS clients, COUNT(email) AS avec_email, COUNT(DISTINCT ville) AS villes
FROM clients;
´´´
Les agrégats **ignorent les NULL** (sauf ´COUNT(*)´) : ´AVG´ fait la moyenne des seules valeurs connues.

### Un résultat par groupe : GROUP BY
« Combien de produits **par catégorie** ? » : on veut un agrégat **par groupe**.
´´´sql
SELECT categorie_id, COUNT(*) AS nb, ROUND(AVG(prix), 2) AS prix_moyen
FROM produits
GROUP BY categorie_id;
´´´
>? Imaginez que la base trie les produits en **paquets** selon ´categorie_id´, puis calcule COUNT et AVG **dans chaque paquet**. Le résultat contient une ligne par paquet.

>! **La règle d'or** : dans un SELECT avec GROUP BY, chaque colonne affichée doit être **soit dans le GROUP BY, soit dans un agrégat**. ´SELECT categorie_id, nom, COUNT(*) ... GROUP BY categorie_id´ n'a pas de sens : quel nom afficher pour un paquet de 4 produits ? PostgreSQL refuse cette requête ; SQLite et MySQL l'acceptent et prennent une valeur au hasard, ce qui cache un bug.

On peut grouper sur plusieurs colonnes (un groupe par combinaison) :
´´´sql
SELECT client_id, statut, COUNT(*) AS nb
FROM commandes
GROUP BY client_id, statut
ORDER BY client_id;
´´´

### Filtrer les groupes : HAVING
« Les clients ayant passé au moins 2 commandes » : la condition porte sur un **agrégat**, calculé **après** le regroupement. On utilise ´HAVING´ :
´´´sql
SELECT client_id, COUNT(*) AS nb_commandes
FROM commandes
GROUP BY client_id
HAVING COUNT(*) >= 2;
´´´
| | WHERE | HAVING |
|---|---|---|
| Quand ? | **avant** le regroupement | **après** le regroupement |
| Filtre quoi ? | des lignes | des groupes |
| Agrégats autorisés ? | non | oui |

On peut combiner les deux : « parmi les commandes **livrées** (WHERE), les clients qui en ont **au moins 2** (HAVING) ».
´´´sql
SELECT client_id, COUNT(*) AS livrees
FROM commandes
WHERE statut = 'livrée'
GROUP BY client_id
HAVING COUNT(*) >= 2;
´´´

### L'ordre d'exécution logique
On écrit SELECT en premier, mais la base l'évalue presque en dernier :

1. ´FROM´ / ´JOIN´ : réunir les tables
2. ´WHERE´ : filtrer les lignes
3. ´GROUP BY´ : former les groupes
4. ´HAVING´ : filtrer les groupes
5. ´SELECT´ : calculer les colonnes affichées
6. ´ORDER BY´ : trier
7. ´LIMIT´ : couper

C'est pourquoi un alias défini dans le SELECT ne peut pas servir dans le WHERE (il n'existe pas encore), mais peut servir dans l'ORDER BY.

### Astuce : compter sous condition
´´´sql
SELECT client_id,
       COUNT(*) AS total,
       SUM(CASE WHEN statut = 'livrée' THEN 1 ELSE 0 END) AS livrees,
       SUM(CASE WHEN statut = 'annulée' THEN 1 ELSE 0 END) AS annulees
FROM commandes
GROUP BY client_id;
´´´
C'est un « tableau croisé » en une seule requête.

>+ Agrégats : COUNT, SUM, AVG, MIN, MAX (ignorent NULL). ´GROUP BY´ = un résultat par groupe. Colonnes affichées = colonnes du GROUP BY ou agrégats. ´WHERE´ filtre les lignes, ´HAVING´ filtre les groupes.
` },

    { t: 'Relier les tables : les jointures', md: R`
### Pourquoi joindre ?
La table ´commandes´ contient ´client_id = 3´, pas le nom du client. Pour afficher « commande 5 — Linh Nguyen », il faut **combiner** les lignes de ´commandes´ avec celles de ´clients´ dont l'id correspond : c'est une **jointure**.

### INNER JOIN : les correspondances
´´´sql
SELECT co.id AS commande, co.date_commande, cl.prenom, cl.nom
FROM commandes co
JOIN clients cl ON cl.id = co.client_id;
´´´
- ´co´ et ´cl´ sont des **alias de tables** : plus court, et indispensable quand deux tables ont des colonnes de même nom (´id´, ´nom´).
- ´ON´ donne la condition qui relie les lignes : ici, l'id du client = le client_id de la commande.
- ´JOIN´ seul signifie ´INNER JOIN´ : on ne garde que les lignes qui ont une correspondance **des deux côtés**.

>? Pour chaque commande, la base cherche « le » client dont l'id vaut client_id, et colle les deux lignes côte à côte. Une commande dont le client n'existerait pas disparaîtrait du résultat ; un client sans commande aussi.

### Enchaîner plusieurs jointures
´´´sql
SELECT co.id AS commande, cl.prenom, p.nom AS produit, l.quantite, l.prix_unitaire
FROM lignes_commande l
JOIN commandes co ON co.id = l.commande_id
JOIN clients cl   ON cl.id = co.client_id
JOIN produits p   ON p.id = l.produit_id
WHERE co.id IN (1, 3)
ORDER BY co.id;
´´´
On suit les flèches du schéma : ligne → commande → client, ligne → produit.

### LEFT JOIN : garder tout le côté gauche
« Tous les clients, avec leurs commandes **s'ils en ont** » :
´´´sql
SELECT cl.prenom, co.id AS commande
FROM clients cl
LEFT JOIN commandes co ON co.client_id = cl.id
ORDER BY cl.id;
´´´
Marco n'a jamais commandé : il apparaît avec ´commande = NULL´. ´LEFT JOIN´ garde **toutes les lignes de la table de gauche** (celle du FROM), et complète avec NULL quand il n'y a pas de correspondance.

### Le motif « trouver les absents »
Combiné à ´IS NULL´, le LEFT JOIN répond à une question très fréquente : **qui n'a pas…** ?
´´´sql
-- clients sans aucune commande
SELECT cl.prenom, cl.nom
FROM clients cl
LEFT JOIN commandes co ON co.client_id = cl.id
WHERE co.id IS NULL;
´´´

>! Une condition sur la table de droite placée dans le **WHERE** annule l'effet du LEFT JOIN (les lignes NULL sont éliminées). Pour « tous les clients avec leurs commandes **livrées** s'ils en ont », mettez la condition dans le **ON** : ´LEFT JOIN commandes co ON co.client_id = cl.id AND co.statut = 'livrée'´.

### Les autres jointures
| Jointure | Garde |
|---|---|
| ´INNER JOIN´ | seulement les correspondances |
| ´LEFT JOIN´ | toute la table de gauche (+ correspondances ou NULL) |
| ´RIGHT JOIN´ | toute la table de droite (rarement utilisé : on inverse les tables et on fait un LEFT) |
| ´FULL OUTER JOIN´ | tout des deux côtés |
| ´CROSS JOIN´ | toutes les combinaisons (produit cartésien : 4 × 12 = 48 lignes) |

´´´sql
-- toutes les combinaisons taille × couleur, par exemple
SELECT c.nom AS categorie, p.nom AS produit FROM categories c CROSS JOIN produits p LIMIT 6;
´´´

### Joindre une table à elle-même
Dans la base RH, ´manager_id´ pointe vers un autre employé **de la même table**. On utilise deux alias :
´´´sql:rh
SELECT e.nom AS employe, m.nom AS manager
FROM employes e
LEFT JOIN employes m ON m.id = e.manager_id;
´´´

### Jointure + agrégat
Les jointures se combinent avec GROUP BY. Chiffre d'affaires par client (commandes livrées) :
´´´sql
SELECT cl.prenom, cl.nom, ROUND(SUM(l.quantite * l.prix_unitaire), 2) AS ca
FROM clients cl
JOIN commandes co ON co.client_id = cl.id
JOIN lignes_commande l ON l.commande_id = co.id
WHERE co.statut = 'livrée'
GROUP BY cl.id, cl.prenom, cl.nom
ORDER BY ca DESC;
´´´

>! Oublier la condition ´ON´ (ou se tromper de colonne) produit un **produit cartésien** : chaque ligne combinée avec chaque autre. Sur deux tables d'un million de lignes, cela fait mille milliards de lignes. Si un résultat semble démesuré, vérifiez vos ON.

>+ ´JOIN ... ON a.col = b.col´ relie les tables. INNER : correspondances seulement. LEFT : tout le côté gauche, NULL sinon. « Qui n'a pas… ? » = LEFT JOIN + ´WHERE droite.id IS NULL´. Utilisez des alias.
` },

    { t: 'Sous-requêtes et CTE (WITH)', md: R`
### Une requête dans une requête
Une **sous-requête** est un SELECT entre parenthèses, utilisé à l'intérieur d'un autre.

**Qui renvoie une seule valeur** (sous-requête scalaire) :
´´´sql
SELECT nom, prix FROM produits
WHERE prix > (SELECT AVG(prix) FROM produits);
´´´

**Qui renvoie une liste** (avec ´IN´) :
´´´sql
SELECT prenom, nom FROM clients
WHERE id IN (SELECT client_id FROM commandes WHERE statut = 'annulée');
´´´

**Qui teste l'existence** (´EXISTS´) : vrai dès qu'au moins une ligne existe.
´´´sql
SELECT prenom, nom FROM clients cl
WHERE NOT EXISTS (SELECT 1 FROM commandes co WHERE co.client_id = cl.id);
´´´

>! ´NOT IN´ et NULL font mauvais ménage : si la sous-requête renvoie **un seul NULL**, ´x NOT IN (...)´ ne renvoie plus rien (car « x différent de inconnu » est inconnu). Préférez ´NOT EXISTS´ ou le LEFT JOIN + IS NULL.

### Sous-requête corrélée
Elle fait référence à la ligne en cours de la requête principale : elle est (logiquement) réévaluée pour chaque ligne.
´´´sql
-- le produit le plus cher de chaque catégorie
SELECT p.categorie_id, p.nom, p.prix
FROM produits p
WHERE p.prix = (SELECT MAX(prix) FROM produits WHERE categorie_id = p.categorie_id);
´´´

### Sous-requête dans le FROM
Le résultat d'un SELECT est lui-même une table : on peut l'interroger.
´´´sql
SELECT ROUND(AVG(total), 2) AS panier_moyen
FROM (SELECT commande_id, SUM(quantite * prix_unitaire) AS total
      FROM lignes_commande GROUP BY commande_id);
´´´

### CTE : nommer ses étapes avec WITH
Une **CTE** (Common Table Expression) donne un nom à une sous-requête, déclarée **avant** la requête principale. C'est beaucoup plus lisible quand il y a plusieurs étapes :
´´´sql
WITH totaux AS (
  SELECT commande_id, SUM(quantite * prix_unitaire) AS total
  FROM lignes_commande
  GROUP BY commande_id
),
grosses AS (
  SELECT * FROM totaux WHERE total > 100
)
SELECT co.id, co.date_commande, ROUND(g.total, 2) AS total
FROM grosses g
JOIN commandes co ON co.id = g.commande_id;
´´´
>? Écrivez une requête complexe comme une recette : étape 1 (´totaux´), étape 2 (´grosses´), résultat final. Chaque étape peut être testée seule.

### CTE récursive : parcourir une hiérarchie
Pour un organigramme, une arborescence de catégories, un fil de discussion… on utilise ´WITH RECURSIVE´ :
´´´sql:rh
WITH RECURSIVE chaine(id, nom, niveau) AS (
  SELECT id, nom, 0 FROM employes WHERE manager_id IS NULL      -- point de départ : la directrice
  UNION ALL
  SELECT e.id, e.nom, c.niveau + 1                               -- à chaque tour : leurs subordonnés
  FROM employes e JOIN chaine c ON e.manager_id = c.id
)
SELECT niveau, nom FROM chaine ORDER BY niveau, nom;
´´´
Deux parties : le **point de départ**, puis la **règle** qui ajoute les lignes suivantes à partir des lignes déjà trouvées. La récursion s'arrête quand plus rien n'est ajouté.

>+ Sous-requête : scalaire (une valeur), liste (´IN´), existence (´EXISTS´), table (dans le FROM). CTE ´WITH nom AS (...)´ pour découper une requête en étapes lisibles. ´WITH RECURSIVE´ pour les arbres et hiérarchies.
` },

    { t: 'Fonctions de fenêtre', md: R`
### Le problème
´GROUP BY´ **écrase** les lignes : un groupe = une ligne. Mais comment afficher **chaque employé** avec la moyenne de son service, son rang, ou un cumul ? Les **fonctions de fenêtre** calculent sur un ensemble de lignes **sans les regrouper**.

´´´sql:rh
SELECT nom, service_id, salaire,
       ROUND(AVG(salaire) OVER (PARTITION BY service_id), 0) AS moyenne_service
FROM employes;
´´´
- ´OVER (...)´ transforme un agrégat en fonction de fenêtre ;
- ´PARTITION BY service_id´ : la « fenêtre » de chaque ligne = les lignes du même service ;
- sans PARTITION BY, la fenêtre est toute la table.

### Classer : ROW_NUMBER, RANK, DENSE_RANK
´´´sql:rh
SELECT nom, salaire,
       ROW_NUMBER() OVER (ORDER BY salaire DESC) AS num,
       RANK()       OVER (ORDER BY salaire DESC) AS rang,
       DENSE_RANK() OVER (ORDER BY salaire DESC) AS rang_dense
FROM employes;
´´´
| Fonction | Ex-aequo à 100, 90, 90, 80 |
|---|---|
| ´ROW_NUMBER´ | 1, 2, 3, 4 (toujours unique) |
| ´RANK´ | 1, 2, 2, 4 (saute après une égalité) |
| ´DENSE_RANK´ | 1, 2, 2, 3 (ne saute pas) |

### Le grand classique : top N par groupe
« Les 2 mieux payés de chaque service » : on numérote dans chaque service, puis on filtre. On ne peut pas mettre la fonction de fenêtre dans le WHERE (elle est calculée après), d'où la sous-requête :
´´´sql:rh
WITH classes AS (
  SELECT service_id, nom, salaire,
         ROW_NUMBER() OVER (PARTITION BY service_id ORDER BY salaire DESC) AS rn
  FROM employes
)
SELECT service_id, nom, salaire FROM classes WHERE rn <= 2;
´´´

### Cumuls et moyennes glissantes
Avec un ´ORDER BY´ dans le OVER, la fenêtre va du début jusqu'à la ligne courante : on obtient un **cumul**.
´´´sql
WITH t AS (
  SELECT c.date_commande, SUM(l.quantite * l.prix_unitaire) AS total
  FROM commandes c JOIN lignes_commande l ON l.commande_id = c.id
  WHERE c.statut = 'livrée'
  GROUP BY c.id, c.date_commande
)
SELECT date_commande, ROUND(total, 2) AS total,
       ROUND(SUM(total) OVER (ORDER BY date_commande), 2) AS cumul,
       ROUND(AVG(total) OVER (ORDER BY date_commande ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS moyenne_3
FROM t;
´´´

### Comparer avec la ligne d'avant : LAG et LEAD
´´´sql
SELECT id, date_commande,
       LAG(date_commande) OVER (ORDER BY date_commande) AS commande_precedente,
       julianday(date_commande) - julianday(LAG(date_commande) OVER (ORDER BY date_commande)) AS jours_ecart
FROM commandes;
´´´
´LAG(x)´ = valeur de x à la ligne précédente, ´LEAD(x)´ = à la suivante. Idéal pour calculer des évolutions (« +12 % par rapport au mois dernier »).

>+ ´fonction() OVER (PARTITION BY groupe ORDER BY tri)´ : calcule sans écraser les lignes. Classements : ROW_NUMBER / RANK / DENSE_RANK. Top N par groupe : ROW_NUMBER dans une CTE puis ´WHERE rn <= N´. Cumuls : SUM OVER (ORDER BY …). Évolutions : LAG / LEAD.
` },

    { t: 'Combiner des résultats : UNION, INTERSECT, EXCEPT', md: R`
Ces opérateurs combinent les **résultats de deux SELECT** qui ont le **même nombre de colonnes** (et des types compatibles).

| Opérateur | Résultat |
|---|---|
| ´A UNION B´ | lignes de A ou de B, **sans doublons** |
| ´A UNION ALL B´ | lignes de A puis de B, doublons compris (plus rapide) |
| ´A INTERSECT B´ | lignes présentes dans A **et** dans B |
| ´A EXCEPT B´ | lignes de A qui ne sont pas dans B (Oracle : ´MINUS´) |

´´´sql
-- produits « à surveiller » : en rupture OU présents dans une commande annulée
SELECT nom, 'rupture' AS raison FROM produits WHERE stock = 0
UNION
SELECT p.nom, 'commande annulée' FROM produits p
JOIN lignes_commande l ON l.produit_id = p.id
JOIN commandes c ON c.id = l.commande_id
WHERE c.statut = 'annulée'
ORDER BY nom;
´´´
Le Casque audio apparaît deux fois : les deux lignes ne sont pas identiques (la raison diffère). UNION ne supprime que les lignes **entièrement** identiques.

´´´sql
-- clients ayant commandé mais sans aucune commande livrée
SELECT client_id FROM commandes
EXCEPT
SELECT client_id FROM commandes WHERE statut = 'livrée';
´´´

>! Les noms de colonnes du résultat sont ceux du **premier** SELECT, et l'´ORDER BY´ se place une seule fois, tout à la fin.

>+ Même nombre de colonnes des deux côtés. UNION (sans doublons) / UNION ALL (avec, plus rapide). INTERSECT = « et », EXCEPT = « sauf ».
` },

    { t: 'Modifier les données : INSERT, UPDATE, DELETE', md: R`
Dans le bac à sable et ici, la base est recréée à chaque exécution : on ajoute donc un SELECT après chaque modification pour en voir l'effet.

### Ajouter : INSERT
´´´sql
INSERT INTO categories (id, nom) VALUES (5, 'Jardin');
INSERT INTO categories (nom) VALUES ('Jouets'), ('Musique');   -- plusieurs lignes ; id généré automatiquement
SELECT * FROM categories;
´´´
- Nommez **toujours** les colonnes : la requête reste juste si l'ordre des colonnes change.
- Une colonne omise prend sa valeur par défaut (´DEFAULT´) ou NULL.
- Un ´INTEGER PRIMARY KEY´ omis est généré automatiquement (PostgreSQL : ´SERIAL´ ou ´GENERATED ALWAYS AS IDENTITY´, MySQL : ´AUTO_INCREMENT´).

Copier le résultat d'une requête : ´INSERT INTO archive (id, total) SELECT id, total FROM ... WHERE ...;´

### Modifier : UPDATE
´´´sql
UPDATE produits SET prix = prix * 1.1 WHERE categorie_id = 2;
SELECT nom, prix FROM produits WHERE categorie_id = 2;
´´´
´´´sql
UPDATE produits SET stock = stock + 10, prix = 17.50 WHERE id = 7;   -- plusieurs colonnes à la fois
SELECT * FROM produits WHERE id = 7;
´´´

>! **UPDATE ou DELETE sans WHERE modifie TOUTE la table.** C'est l'une des erreurs les plus coûteuses du métier. Réflexe professionnel : écrivez d'abord le ´SELECT ... WHERE ...´ correspondant, vérifiez les lignes, puis remplacez SELECT par UPDATE/DELETE. Et travaillez dans une transaction.

### Supprimer : DELETE
´´´sql
DELETE FROM produits WHERE id NOT IN (SELECT produit_id FROM lignes_commande);
SELECT id, nom FROM produits;
´´´
Une clé étrangère protège la cohérence : supprimer un client qui a des commandes est **refusé** (sauf règle ´ON DELETE CASCADE´).
´´´sql
DELETE FROM clients WHERE id = 1;   -- refusé : des commandes y font référence
´´´
´TRUNCATE TABLE t´ (PostgreSQL, MySQL) vide une table très rapidement ; en SQLite on écrit ´DELETE FROM t;´.

### Insérer ou mettre à jour : UPSERT
« Crée la ligne si elle n'existe pas, sinon mets-la à jour » :
´´´sql
INSERT INTO produits (id, nom, categorie_id, prix, stock) VALUES (2, 'Souris', 1, 19.90, 5)
ON CONFLICT(id) DO UPDATE SET stock = stock + excluded.stock;
SELECT * FROM produits WHERE id = 2;
´´´
´excluded´ représente la ligne qu'on a tenté d'insérer. Même syntaxe en PostgreSQL ; MySQL utilise ´ON DUPLICATE KEY UPDATE´.

### Les transactions
Une **transaction** regroupe plusieurs instructions en un **tout indivisible** :
´´´sql
BEGIN;
UPDATE produits SET stock = stock - 1 WHERE id = 3;
INSERT INTO commandes (id, client_id, date_commande, statut) VALUES (50, 2, '2024-07-10', 'en cours');
INSERT INTO lignes_commande VALUES (50, 3, 1, 159.00);
COMMIT;
SELECT * FROM commandes WHERE id = 50;
´´´
- ´COMMIT´ valide définitivement ;
- ´ROLLBACK´ annule tout ce qui a été fait depuis ´BEGIN´.

´´´sql
BEGIN;
DELETE FROM lignes_commande;          -- oups !
ROLLBACK;                             -- ouf
SELECT COUNT(*) AS lignes_restantes FROM lignes_commande;
´´´

Les propriétés **ACID** d'une transaction :
| Lettre | Propriété | Sens |
|---|---|---|
| A | Atomicité | tout ou rien |
| C | Cohérence | les contraintes sont respectées avant et après |
| I | Isolation | les transactions simultanées ne se gênent pas |
| D | Durabilité | une fois validé, rien n'est perdu, même en cas de panne |

>+ INSERT (nommez les colonnes), UPDATE et DELETE (**toujours un WHERE**, testé d'abord avec un SELECT), UPSERT avec ´ON CONFLICT´. Les opérations liées vont dans une transaction ´BEGIN ... COMMIT´ (ou ´ROLLBACK´).
` },

    { t: 'Créer la structure : tables et contraintes', md: R`
### CREATE TABLE
´´´sql:vide
CREATE TABLE auteurs (
  id          INTEGER PRIMARY KEY,
  nom         TEXT NOT NULL,
  pays        TEXT DEFAULT 'France'
);
CREATE TABLE livres (
  id          INTEGER PRIMARY KEY,
  titre       TEXT NOT NULL,
  isbn        TEXT UNIQUE,
  annee       INTEGER CHECK (annee BETWEEN 1450 AND 2100),
  prix        REAL NOT NULL CHECK (prix >= 0),
  auteur_id   INTEGER NOT NULL REFERENCES auteurs(id) ON DELETE CASCADE
);
INSERT INTO auteurs (nom) VALUES ('Victor Hugo');
INSERT INTO livres (titre, annee, prix, auteur_id) VALUES ('Les Misérables', 1862, 9.90, 1);
SELECT * FROM livres JOIN auteurs ON auteurs.id = livres.auteur_id;
´´´

### Les types
| Besoin | SQLite | PostgreSQL | MySQL |
|---|---|---|---|
| Entier | ´INTEGER´ | ´INTEGER´, ´BIGINT´ | ´INT´, ´BIGINT´ |
| Décimal exact (argent) | ´NUMERIC´ (ou entier en centimes) | ´NUMERIC(10,2)´ | ´DECIMAL(10,2)´ |
| Décimal approché | ´REAL´ | ´DOUBLE PRECISION´ | ´DOUBLE´ |
| Texte | ´TEXT´ | ´TEXT´, ´VARCHAR(n)´ | ´VARCHAR(n)´, ´TEXT´ |
| Booléen | ´INTEGER´ 0/1 | ´BOOLEAN´ | ´BOOLEAN´ (= TINYINT) |
| Date, heure | ´TEXT´ ISO | ´DATE´, ´TIMESTAMP´ | ´DATE´, ´DATETIME´ |
| JSON | ´TEXT´ + fonctions json | ´JSONB´ | ´JSON´ |

>! Pour de l'**argent**, évitez les nombres à virgule flottante (´REAL´, ´FLOAT´) : ´0.1 + 0.2´ n'y vaut pas exactement ´0.3´. Utilisez ´NUMERIC/DECIMAL´ ou stockez des **centimes** en entier.

### Les contraintes : la base protège vos données
| Contrainte | Garantit |
|---|---|
| ´PRIMARY KEY´ | identifiant unique et non NULL |
| ´NOT NULL´ | valeur obligatoire |
| ´UNIQUE´ | pas deux fois la même valeur (ex. e-mail) |
| ´CHECK (condition)´ | règle métier (prix positif, note entre 1 et 5) |
| ´DEFAULT valeur´ | valeur si rien n'est fourni |
| ´REFERENCES table(col)´ | clé étrangère : la valeur doit exister dans l'autre table |

Que faire des lignes liées quand on supprime le parent ? ´ON DELETE CASCADE´ (les supprimer aussi), ´ON DELETE SET NULL´, ou par défaut **refuser** la suppression.

´´´sql:vide
CREATE TABLE notes (eleve TEXT NOT NULL, note INTEGER CHECK (note BETWEEN 0 AND 20));
INSERT INTO notes VALUES ('Ana', 25);   -- refusé par le CHECK
´´´

>? Une contrainte est une règle vérifiée par la base **à chaque écriture**, quel que soit le programme qui écrit. Même si votre application a un bug, la base refusera une donnée incohérente. C'est la dernière ligne de défense.

### Modifier ou supprimer une structure
´´´sql
ALTER TABLE clients ADD COLUMN telephone TEXT;
ALTER TABLE clients RENAME COLUMN telephone TO tel;
SELECT id, prenom, tel FROM clients LIMIT 3;
´´´
´DROP TABLE nom;´ supprime la table et toutes ses données (´DROP TABLE IF EXISTS´ pour éviter une erreur si elle n'existe pas).

### Les vues : des requêtes enregistrées
´´´sql
CREATE VIEW v_ventes AS
SELECT co.id, co.date_commande, cl.prenom, ROUND(SUM(l.quantite * l.prix_unitaire), 2) AS total
FROM commandes co
JOIN clients cl ON cl.id = co.client_id
JOIN lignes_commande l ON l.commande_id = co.id
WHERE co.statut = 'livrée'
GROUP BY co.id;
SELECT * FROM v_ventes WHERE total > 100;
´´´
Une vue ne stocke pas de données : c'est un raccourci. Utile pour simplifier les requêtes fréquentes ou ne montrer que certaines colonnes à certains utilisateurs.

>+ ´CREATE TABLE´ avec un type par colonne et des **contraintes** (PRIMARY KEY, NOT NULL, UNIQUE, CHECK, DEFAULT, REFERENCES). Argent : jamais de flottant. ´ALTER TABLE´ pour modifier, ´DROP TABLE´ pour supprimer, ´CREATE VIEW´ pour enregistrer une requête.
` },

    { t: 'Concevoir une base : modélisation et normalisation', md: R`
### Partir des phrases du métier
Avant d'écrire le moindre CREATE TABLE, on décrit le domaine en phrases simples :
- « Un client passe des commandes. »
- « Une commande contient plusieurs produits ; un produit peut être dans plusieurs commandes. »
- « Un produit appartient à une catégorie. »

Les **noms** deviennent des tables (entités), les **verbes** deviennent des relations.

### Les trois types de relations
| Relation | Exemple | Modélisation |
|---|---|---|
| un-à-plusieurs (1-n) | un client → plusieurs commandes | clé étrangère côté « plusieurs » : ´commandes.client_id´ |
| plusieurs-à-plusieurs (n-n) | commandes ↔ produits | **table d'association** : ´lignes_commande(commande_id, produit_id, quantite)´ |
| un-à-un (1-1) | un utilisateur → un profil détaillé | clé étrangère UNIQUE, ou même table |

>? La table d'association est souvent l'endroit idéal pour stocker l'information **sur le lien** : la quantité commandée, le prix au moment de l'achat (qui ne doit pas changer si le prix du produit change demain), la date d'inscription d'un élève à un cours…

### Les erreurs de conception classiques
>! **Mettre une liste dans une case** : ´commandes.produits = '1,4,7'´. Impossible à joindre, à indexer, à contrôler. Une valeur par case, et une table d'association.

>! **Dupliquer une information** : écrire le nom et la ville du client sur chaque commande. Le jour où il déménage, il faut modifier 200 lignes, et on en oublie une. Chaque information doit être stockée **à un seul endroit**.

>! **Des colonnes numérotées** : ´telephone1´, ´telephone2´, ´telephone3´. Il faut une table ´telephones(client_id, numero, type)´.

### La normalisation
Ce sont ces règles, formalisées :
- **1re forme normale (1NF)** : une seule valeur par case, pas de groupes répétés.
- **2e forme normale (2NF)** : chaque colonne dépend de **toute** la clé (dans ´lignes_commande(commande_id, produit_id, ...)´, le nom du produit dépend seulement de produit_id : il va dans ´produits´).
- **3e forme normale (3NF)** : une colonne ne dépend pas d'une autre colonne non clé (la ville dépend du code postal ? alors une table des codes postaux… ou on accepte la redondance, en connaissance de cause).

Résumé souvent cité : chaque attribut dépend « de la clé, de toute la clé, et de rien d'autre que la clé ».

### Et la dénormalisation ?
Parfois, pour la performance, on **duplique volontairement** une donnée (un total de commande précalculé, un compteur de commentaires). C'est un choix assumé, documenté, avec un mécanisme qui maintient la copie à jour. On normalise d'abord, on dénormalise ensuite si une mesure le justifie.

### Conventions de nommage
Noms en minuscules avec des tirets bas (´date_commande´), tables au pluriel ou au singulier mais **de façon cohérente**, clés étrangères nommées ´<table>_id´, pas d'espaces ni d'accents dans les noms.

>+ Un nom = une table, un verbe = une relation. 1-n : clé étrangère côté « plusieurs ». n-n : table d'association. Une valeur par case, chaque information à un seul endroit.
` },

    { t: 'Performance : index et plan d\'exécution', md: R`
### Comment la base cherche
Sans aide, pour trouver ´WHERE email = 'awa.kone@mail.fr'´, la base lit **toutes** les lignes une à une : c'est un **parcours complet** (full scan), en O(n). Sur 10 millions de clients, c'est lent.

Un **index** est une structure annexe (un arbre B, ou *B-tree*), triée sur une ou plusieurs colonnes, qui permet de trouver une valeur en O(log n), comme l'index à la fin d'un livre.
´´´sql
CREATE INDEX idx_clients_email ON clients(email);
EXPLAIN QUERY PLAN SELECT * FROM clients WHERE email = 'awa.kone@mail.fr';
´´´
´EXPLAIN QUERY PLAN´ (SQLite) ou ´EXPLAIN ANALYZE´ (PostgreSQL) montre **comment** la base va exécuter la requête : « SCAN » = parcours complet, « SEARCH ... USING INDEX » = utilisation d'un index.

´´´sql
EXPLAIN QUERY PLAN SELECT * FROM clients WHERE ville = 'Paris';
´´´

### Quand créer un index ?
- Sur les colonnes souvent utilisées dans ´WHERE´, ´JOIN ... ON´, ´ORDER BY´.
- Sur les **clés étrangères** (PostgreSQL ne les indexe pas automatiquement).
- Les clés primaires et les colonnes UNIQUE sont indexées automatiquement.
- Index composite ´(client_id, date_commande)´ : utile pour ´WHERE client_id = ? ORDER BY date_commande´. L'ordre des colonnes compte : il sert aussi pour ´WHERE client_id = ?´ seul, mais pas pour ´WHERE date_commande = ?´ seul.

### Le coût des index
Chaque index **ralentit les écritures** (INSERT, UPDATE, DELETE doivent le mettre à jour) et prend de la place. Un index sur une colonne qui n'a que 2 valeurs (´actif´ = 0 ou 1) sert rarement.

### Les requêtes qui empêchent l'index
>! ´WHERE UPPER(email) = 'X'´ ou ´WHERE strftime('%Y', date_commande) = '2024'´ : la colonne est transformée par une fonction, l'index ne peut pas être utilisé. Préférez ´WHERE date_commande >= '2024-01-01' AND date_commande < '2025-01-01'´. De même, ´LIKE '%texte'´ (joker au début) ne peut pas utiliser un index classique.

### Le problème N+1
Dans une application, afficher 100 commandes puis faire **une requête par commande** pour récupérer le client = 101 requêtes. Une seule requête avec un JOIN fait le même travail. C'est la cause n°1 de lenteur des applications utilisant un ORM.

### Autres bonnes pratiques
- Ne sélectionner que les colonnes utiles (pas de ´SELECT *´ en production).
- Paginer les gros résultats (´LIMIT´).
- Mesurer avant d'optimiser : ´EXPLAIN´, logs des requêtes lentes.

>+ Un index = un « index de livre » trié : recherche en O(log n) au lieu de O(n). Indexez les colonnes des WHERE, JOIN et ORDER BY fréquents, et les clés étrangères. Vérifiez avec ´EXPLAIN´. Pas de fonction sur une colonne indexée dans le WHERE.
` },

    { t: 'SQL dans une application', md: R`
### Les requêtes paramétrées (et l'injection SQL)
Une application construit des requêtes avec des valeurs saisies par l'utilisateur. Le **pire** réflexe est de coller le texte :
´´´python
# ❌ DANGEREUX
requete = "SELECT * FROM users WHERE nom = '" + saisie + "'"
´´´
Si l'utilisateur tape ´' OR '1'='1´, la requête devient ´... WHERE nom = '' OR '1'='1'´ : elle renvoie **tous** les utilisateurs. Avec ´'; DROP TABLE users; --´, pire encore. C'est l'**injection SQL**, l'une des failles les plus exploitées au monde.

La solution : les **requêtes paramétrées**. Les valeurs sont envoyées **à part**, jamais interprétées comme du SQL.
´´´python
# ✅ Python (sqlite3, psycopg)
cur.execute("SELECT * FROM users WHERE nom = ?", (saisie,))
´´´
´´´java
// ✅ Java (JDBC)
PreparedStatement ps = conn.prepareStatement("SELECT * FROM users WHERE nom = ?");
ps.setString(1, saisie);
´´´
´´´js
// ✅ Node (pg)
await client.query('SELECT * FROM users WHERE nom = $1', [saisie]);
´´´

### Les ORM
Un **ORM** (Object-Relational Mapping) fait correspondre des classes à des tables : on manipule des objets, l'ORM génère le SQL. Exemples : SQLAlchemy et l'ORM de Django (Python), JPA/Hibernate (Java), Prisma, TypeORM (TypeScript), Drift (Dart).
´´´python
# Django
clients = Client.objects.filter(ville="Paris").order_by("nom")
´´´
Avantages : productivité, sécurité (requêtes paramétrées par défaut), migrations. Inconvénient : on peut oublier ce qui se passe en dessous (problème N+1). **Connaître SQL reste indispensable** pour comprendre et optimiser.

### Les migrations
Le schéma évolue avec l'application (nouvelle colonne, nouvelle table). Une **migration** est un script versionné qui fait passer la base d'une version à la suivante (Flyway, Liquibase, Alembic, migrations Django/Prisma). Jamais de modification manuelle en production.

### SQL ou NoSQL ?
| | Relationnel (SQL) | NoSQL |
|---|---|---|
| Structure | tables, schéma défini | documents JSON, clé-valeur, graphes… |
| Forces | intégrité, jointures, transactions ACID, requêtes complexes | schéma flexible, montée en charge horizontale, cas spécialisés |
| Exemples | PostgreSQL, MySQL, SQL Server, SQLite | MongoDB, Redis, Cassandra, Neo4j |
Pour la grande majorité des applications, une base relationnelle (souvent **PostgreSQL**) est le bon choix par défaut.

### SQLite, PostgreSQL, MySQL : lequel ?
- **SQLite** : un simple fichier, aucun serveur. Parfait pour les applications mobiles (Android, iOS, Flutter), les applications de bureau, les prototypes et les tests.
- **PostgreSQL** : très complet et rigoureux (JSONB, fonctions de fenêtre, extensions comme PostGIS). Le choix par défaut pour un backend.
- **MySQL / MariaDB** : très répandu (WordPress, hébergements web).

>+ Toujours des **requêtes paramétrées** (jamais de concaténation de saisies). Un ORM fait gagner du temps mais ne dispense pas de connaître SQL. Le schéma évolue par **migrations** versionnées.

>> Consultez la fiche **SQL** de la Bibliothèque : elle rassemble toutes les commandes, classées par situation, avec des exemples exécutables.
` },
  ]);
})();
