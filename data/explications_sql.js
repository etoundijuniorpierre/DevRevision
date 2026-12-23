/* Explications des corrigés SQL (module « sql »). */
(function () {
  const R = String.raw;
  RD.explain({
    'sql:1': R`´SELECT *´ demande **toutes les colonnes**, et l'absence de ´WHERE´ donne **toutes les lignes**.

**Bonne pratique** : ´*´ est parfait pour explorer une table. Dans une application, nommez les colonnes : la requête reste juste si la table change, et elle transfère moins de données.`,
    'sql:2': R`On liste les colonnes voulues après ´SELECT´, séparées par des virgules. **L'ordre des colonnes du résultat est celui de la liste**, pas celui de la table.`,
    'sql:3': R`Une colonne peut être **calculée** (´prix * 1.2´). ´ROUND(x, 2)´ arrondit à 2 décimales, et ´AS prix_ttc´ donne un nom (alias) à la colonne du résultat.

**Piège** : sans alias, la colonne s'appellerait ´ROUND(prix * 1.2, 2)´, ce qui est illisible pour l'application qui lit le résultat.`,
    'sql:4': R`´DISTINCT´ supprime les lignes en double dans le résultat. ´WHERE ville IS NOT NULL´ écarte les villes inconnues.

**Piège** : on teste NULL avec ´IS NULL´ / ´IS NOT NULL´, jamais avec ´= NULL´, qui ne renvoie jamais vrai.`,
    'sql:5': R`´WHERE´ filtre les lignes : seules celles où la condition est vraie sont gardées. Les textes s'écrivent entre **apostrophes simples** : ´'Paris'´.

**Piège** : selon la base, la comparaison peut être sensible à la casse (´'paris'´ ≠ ´'Paris'´).`,
    'sql:6': R`Les opérateurs de comparaison : ´=´, ´<>´ (ou ´!=´), ´<´, ´<=´, ´>´, ´>=´. « Strictement moins de 30 » s'écrit ´< 30´ : un produit à 30 € exactement n'est pas retenu.`,
    'sql:7': R`Un filtre d'égalité sur un nombre : ´stock = 0´. En SQL, l'égalité s'écrit avec **un seul** ´=´, contrairement à la plupart des langages de programmation.`,
    'sql:8': R`´AND´ exige que **les deux** conditions soient vraies. ´BETWEEN 20 AND 100´ équivaut à ´prix >= 20 AND prix <= 100´ : **les bornes sont incluses**.`,
    'sql:9': R`NULL signifie « valeur inconnue ». On le détecte **uniquement** avec ´IS NULL´.

**Pourquoi pas ´= NULL´** : toute comparaison avec NULL donne « inconnu », jamais vrai. ´email = NULL´ ne renverrait donc aucune ligne.`,
    'sql:10': R`´IN (…)´ teste l'appartenance à une liste de valeurs. C'est plus court et plus lisible que ´statut = 'en cours' OR statut = 'annulée'´.`,
    'sql:11': R`´LIKE´ compare à un **motif** : ´%´ remplace n'importe quelle suite de caractères (même vide), ´_´ remplace exactement un caractère. ´'2024-06-%'´ garde donc toutes les dates qui commencent par ´2024-06-´.

**Variante** : ´date_commande BETWEEN '2024-06-01' AND '2024-06-30'´, qui peut utiliser un index.`,
    'sql:12': R`**Piège classique** : ´AND´ est prioritaire sur ´OR´. Sans parenthèses, ´categorie_id = 2 OR categorie_id = 4 AND stock > 10´ se lirait « catégorie 2 (quel que soit le stock) **ou** (catégorie 4 et stock > 10) ».

Les parenthèses imposent le sens voulu. ´categorie_id IN (2, 4)´ évite aussi le problème.`,
    'sql:13': R`´ORDER BY prix DESC´ trie par prix **décroissant**. Le tri par défaut, ´ASC´, est croissant.

**À retenir** : sans ´ORDER BY´, l'ordre des lignes n'est **pas garanti**. Ne comptez jamais sur l'ordre « naturel » d'une table.`,
    'sql:14': R`´ORDER BY ville, nom´ trie d'abord par ville, puis, **à ville égale**, par nom. On peut préciser ´ASC´ ou ´DESC´ pour chaque colonne.`,
    'sql:15': R`On trie du plus cher au moins cher, puis ´LIMIT 3´ garde les 3 premières lignes.

**Piège** : ´LIMIT´ sans ´ORDER BY´ donne 3 lignes **quelconques**.`,
    'sql:16': R`´LIMIT 4 OFFSET 4´ saute les 4 premières lignes et renvoie les 4 suivantes. Pour la page p (à partir de 1), ´OFFSET = (p - 1) × taille´.

**Piège** : sans ´ORDER BY´, les pages peuvent se chevaucher ou sauter des lignes d'un appel à l'autre.`,
    'sql:17': R`´||´ concatène du texte en SQLite et PostgreSQL (´CONCAT()´ en MySQL). ´UPPER()´ met en majuscules. On colle le prénom, une espace ´' '´ et le nom.

**Piège** : si un morceau vaut NULL, toute la concaténation vaut NULL. ´COALESCE´ permet de s'en protéger.`,
    'sql:18': R`´COALESCE(a, b, …)´ renvoie la **première valeur non NULL** de la liste. ´COALESCE(ville, 'Inconnue')´ affiche donc la ville si elle existe, sinon « Inconnue ».`,
    'sql:19': R`´CASE WHEN … THEN … ELSE … END´ est le « if » du SQL. Les conditions sont testées **dans l'ordre**, et la première vraie l'emporte : un stock de 0 donne « rupture » et n'atteint jamais le test ´< 10´.

**À retenir** : mettez le cas le plus particulier en premier, comme dans les conditions des langages de programmation.`,
    'sql:20': R`En SQLite, les dates sont stockées en texte ´AAAA-MM-JJ´. ´strftime('%Y', date)´ en extrait l'année, sous forme de **texte** : on compare donc à ´'2023'´.

**Variante plus efficace** : ´date_inscription >= '2023-01-01' AND date_inscription < '2024-01-01'´ peut utiliser un index, alors qu'une fonction appliquée à la colonne l'en empêche.`,
    'sql:21': R`´COUNT(*)´ compte les lignes. Sans ´GROUP BY´, une fonction d'agrégation réduit toute la table à **une seule ligne** de résultat.`,
    'sql:22': R`´AVG(prix)´ calcule la moyenne de la colonne, et ´ROUND(…, 2)´ l'arrondit.

**À savoir** : les fonctions d'agrégation (´AVG´, ´SUM´, ´MIN´, ´MAX´, ´COUNT(col)´) **ignorent les NULL**.`,
    'sql:23': R`La différence clé :
- ´COUNT(*)´ compte **toutes les lignes** ;
- ´COUNT(email)´ compte seulement les lignes où ´email´ **n'est pas NULL**.

On obtient les deux nombres en une seule requête, en une seule lecture de la table.`,
    'sql:24': R`´GROUP BY categorie_id´ crée **un groupe par valeur** de la colonne, et ´COUNT(*)´ compte les lignes de chaque groupe. Le résultat contient une ligne par catégorie.

**Règle** : toute colonne du ´SELECT´ qui n'est pas dans une fonction d'agrégation doit figurer dans le ´GROUP BY´.`,
    'sql:25': R`Dans chaque groupe, ´SUM(prix * stock)´ additionne la valeur de chaque produit. On peut agréger une **expression**, pas seulement une colonne.`,
    'sql:26': R`´WHERE´ filtre les **lignes avant** le regroupement ; ´HAVING´ filtre les **groupes après** le calcul des agrégats. « Au moins 2 commandes » porte sur ´COUNT(*)´, qui n'existe qu'après le ´GROUP BY´ : c'est donc un ´HAVING´.

**Ordre d'exécution logique** : FROM → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → LIMIT.`,
    'sql:27': R`On regroupe par statut, on compte, puis on trie par ce compte décroissant. En cas d'égalité, le second critère (´statut´) trie par ordre alphabétique.

On peut trier par l'alias ´nb´, car ´ORDER BY´ est évalué **après** le ´SELECT´.`,
    'sql:28': R`Une **jointure** associe chaque ligne de ´produits´ à la ligne de ´categories´ dont l'´id´ correspond à ´categorie_id´ (la clé étrangère).

**Alias de tables** : ´p´ et ´c´ raccourcissent l'écriture. Ils deviennent indispensables quand deux tables ont une colonne de même nom (ici ´nom´).

´JOIN´ (ou ´INNER JOIN´) ne garde que les lignes qui ont une correspondance des deux côtés.`,
    'sql:29': R`Même principe : la commande porte ´client_id´, qu'on relie à ´clients.id´. La condition ´ON´ décrit **comment** les deux tables se correspondent.

**Piège** : oublier la condition ´ON´ produit un produit cartésien (chaque commande associée à chaque client).`,
    'sql:30': R`´lignes_commande´ est une **table d'association** entre commandes et produits (relation plusieurs-à-plusieurs). On la joint à ´produits´ pour obtenir le nom, puis on filtre la commande 8.

Le ´WHERE´ s'applique après la jointure, sur les lignes combinées.`,
    'sql:31': R`**Le motif « anti-jointure »** :
1. ´LEFT JOIN´ garde **tous** les clients, même sans commande. Les colonnes de ´commandes´ valent alors NULL.
2. ´WHERE co.id IS NULL´ ne garde que ces clients sans correspondance.

**Variante** : ´WHERE NOT EXISTS (SELECT 1 FROM commandes WHERE client_id = cl.id)´.`,
    'sql:32': R`Même motif que pour les clients sans commande : ´LEFT JOIN´ vers ´lignes_commande´, puis on garde les produits sans ligne associée (´IS NULL´).

**Piège** : un ´JOIN´ simple supprimerait justement les produits qu'on cherche.`,
    'sql:33': R`Le total d'une commande est la somme des ´quantite × prix_unitaire´ de ses lignes. On regroupe par ´commande_id´ et on fait ´SUM´ de l'expression.

**Pourquoi un ´prix_unitaire´ dans la ligne** : le prix du produit peut changer plus tard, mais la commande doit garder le prix payé.`,
    'sql:34': R`Trois tables enchaînées : clients → commandes → lignes. On filtre les commandes livrées (´WHERE´), on regroupe par client et on additionne.

**Bonne pratique** : regrouper par ´cl.id´ (et pas seulement par le nom) évite de fusionner deux clients homonymes. Puis ´ORDER BY ca DESC´ classe les meilleurs clients en premier.`,
    'sql:35': R`Quatre tables : lignes → commandes (pour le statut) → produits → catégories (pour le nom). Après le filtre « livrée », on regroupe par catégorie et on calcule deux agrégats : ´SUM(quantite)´ et le chiffre d'affaires.

**Méthode** : dessinez le chemin entre les tables avant d'écrire les jointures.`,
    'sql:36': R`**Auto-jointure** : la table ´employes´ est jointe **à elle-même**. L'alias ´e´ représente l'employé, l'alias ´m´ son manager (´m.id = e.manager_id´).

´LEFT JOIN´ garde la directrice, qui n'a pas de manager : sa colonne ´manager´ vaut NULL. Un ´JOIN´ simple la ferait disparaître.`,
    'sql:37': R`Anti-jointure : ´LEFT JOIN´ des services vers les employés, puis ´WHERE e.id IS NULL´ pour garder les services sans aucun employé.`,
    'sql:38': R`´LEFT JOIN´ pour garder **tous** les services, puis des agrégats par service.

**Deux pièges** :
- ´COUNT(e.id)´ et non ´COUNT(*)´ : pour un service vide, la ligne NULL issue du LEFT JOIN serait comptée 1 avec ´COUNT(*)´ ;
- ´SUM´ d'un groupe sans valeur donne NULL. ´COALESCE(…, 0)´ le transforme en 0.`,
    'sql:39': R`Une **sous-requête scalaire** (qui renvoie une seule valeur) calcule la moyenne, puis la requête principale compare chaque prix à cette valeur.

**Pourquoi pas ´WHERE prix > AVG(prix)´** : une fonction d'agrégation n'est pas autorisée dans ´WHERE´, car celui-ci est évalué avant tout regroupement.`,
    'sql:40': R`La sous-requête renvoie la **liste** des ´client_id´ ayant une commande annulée ; ´IN´ garde les clients dont l'id figure dans cette liste.

**Avantage sur une jointure** : un client avec deux commandes annulées n'apparaît qu'une fois, sans avoir besoin de ´DISTINCT´.`,
    'sql:41': R`**Sous-requête corrélée** : la sous-requête fait référence à ´p.categorie_id´ de la requête principale. Elle est donc (conceptuellement) recalculée **pour chaque produit**, et renvoie le prix maximal de **sa** catégorie.

En cas d'égalité sur le maximum, plusieurs produits d'une même catégorie sont renvoyés. **Variante moderne** : ´RANK() OVER (PARTITION BY categorie_id ORDER BY prix DESC)´.`,
    'sql:42': R`Une **CTE** (´WITH nom AS (…)´) est une requête nommée, comme une table temporaire lisible.
1. La CTE ´totaux´ calcule le total de chaque commande livrée.
2. La requête finale fait la moyenne de ces totaux.

**Pourquoi deux étapes** : on ne peut pas imbriquer directement ´AVG(SUM(…))´. Il faut d'abord un total par commande, puis la moyenne de ces totaux.`,
    'sql:43': R`Une **CTE récursive** a deux parties reliées par ´UNION ALL´ :
1. **l'ancre** : les subordonnés directs de Karim (´manager_id = 2´) ;
2. **la partie récursive** : les employés dont le manager est **déjà dans** ´equipe´.

SQL répète l'étape 2 jusqu'à ce qu'elle n'ajoute plus aucune ligne. C'est la méthode standard pour parcourir un arbre (organigramme, catégories imbriquées, commentaires en fil).`,
    'sql:44': R`Une **fonction de fenêtre** calcule une valeur **pour chaque ligne**, à partir d'un groupe de lignes, **sans les fusionner** comme le ferait ´GROUP BY´.
- ´PARTITION BY service_id´ : le classement repart de 1 pour chaque service ;
- ´ORDER BY salaire DESC´ : le mieux payé obtient le rang 1.

´RANK´ donne le même rang aux ex æquo (1, 1, 3) ; ´DENSE_RANK´ ne laisse pas de trou (1, 1, 2) ; ´ROW_NUMBER´ numérote sans ex æquo.`,
    'sql:45': R`´AVG(salaire) OVER (PARTITION BY service_id)´ calcule la moyenne du service **et la recopie sur chaque ligne**. On peut alors faire la différence avec le salaire de la ligne.

**Sans fenêtre**, il faudrait une sous-requête corrélée ou une jointure avec une table de moyennes.`,
    'sql:46': R`Deux étapes :
1. la CTE ´t´ calcule le total de chaque commande livrée ;
2. ´SUM(total) OVER (ORDER BY date_commande)´ calcule un **total cumulé** : pour chaque ligne, la somme de toutes les lignes jusqu'à celle-ci, dans l'ordre des dates.

**Usage** : courbes de chiffre d'affaires cumulé, soldes de compte.`,
    'sql:47': R`**Le motif « top N par groupe »** :
1. ´ROW_NUMBER() OVER (PARTITION BY service_id ORDER BY salaire DESC)´ numérote les employés de chaque service, du mieux au moins bien payé ;
2. dans une requête englobante, on garde les numéros ´<= 2´.

**Pourquoi une sous-requête** : une fonction de fenêtre est calculée **après** le ´WHERE´. On ne peut donc pas filtrer dessus au même niveau.`,
    'sql:48': R`´UNION´ empile les résultats de deux requêtes **et supprime les doublons**. ´UNION ALL´ garde les doublons, ce qui est plus rapide quand on sait qu'il n'y en a pas.

**Règle** : les deux requêtes doivent renvoyer le même nombre de colonnes, avec des types compatibles.`,
    'sql:49': R`´EXCEPT´ renvoie les lignes de la première requête **absentes** de la seconde : tous les clients ayant commandé, moins ceux qui ont au moins une commande livrée.

Les doublons sont supprimés, comme avec ´UNION´. **Variante** : ´NOT IN´ ou ´NOT EXISTS´.`,
    'sql:50': R`´INSERT INTO table (colonnes) VALUES (valeurs)´ ajoute une ligne. Les valeurs sont données **dans l'ordre des colonnes listées**.`,
    'sql:51': R`**Bonne pratique** : toujours nommer les colonnes dans un ´INSERT´. Si la table évolue (colonne ajoutée ou réordonnée), la requête reste correcte, et on voit immédiatement quelle valeur va dans quelle colonne.`,
    'sql:52': R`´UPDATE … SET … WHERE …´ modifie les lignes qui vérifient la condition. ´prix = prix * 1.1´ utilise l'**ancienne** valeur pour calculer la nouvelle.

**Piège majeur** : un ´UPDATE´ **sans ´WHERE´ modifie toute la table**. Réflexe : écrire d'abord le ´SELECT … WHERE …´ correspondant pour vérifier les lignes visées.`,
    'sql:53': R`Le ´WHERE´ combine deux conditions avec ´AND´ : le bon statut **et** une date antérieure au 1er mai. Les dates au format ´AAAA-MM-JJ´ se comparent correctement comme du texte, car l'ordre alphabétique est alors l'ordre chronologique.`,
    'sql:54': R`La sous-requête liste les produits présents dans au moins une ligne de commande ; ´NOT IN´ garde les autres, que l'on supprime.

**Piège** : si la sous-requête pouvait renvoyer un NULL, ´NOT IN´ ne renverrait **rien**. ´NOT EXISTS´ est plus sûr dans ce cas.

**Réflexe** : ´SELECT´ avec le même ´WHERE´ avant tout ´DELETE´, et une transaction en production.`,
    'sql:55': R`**UPSERT** : on tente l'insertion ; si l'id existe déjà (conflit sur la clé primaire), ´ON CONFLICT(id) DO UPDATE´ met à jour à la place. ´excluded´ désigne la ligne qu'on **essayait** d'insérer : ´stock + excluded.stock´ ajoute donc les 5 unités reçues au stock existant.

C'est atomique : pas de risque qu'un autre programme insère la ligne entre un ´SELECT´ et un ´INSERT´.`,
    'sql:56': R`Chaque colonne a un **type** et des **contraintes** qui protègent les données :
- ´PRIMARY KEY´ : identifiant unique de la ligne ;
- ´NOT NULL´ : valeur obligatoire ;
- ´REFERENCES produits(id)´ : clé étrangère, l'avis doit porter sur un produit existant ;
- ´CHECK (note BETWEEN 1 AND 5)´ : refuse toute note hors limites.

**À retenir** : une règle imposée par la base est vérifiée quel que soit le programme qui écrit.`,
    'sql:57': R`Une **vue** est une requête enregistrée sous un nom, qu'on interroge ensuite comme une table : ´SELECT * FROM v_commandes_livrees´. Elle ne stocke pas de données ; elle est recalculée à chaque lecture.

**Usage** : simplifier des requêtes complexes répétées, et n'exposer que certaines colonnes à certains utilisateurs.`,
    'sql:58': R`´ALTER TABLE … ADD COLUMN´ modifie la **structure** de la table. Les lignes existantes reçoivent NULL dans la nouvelle colonne. Un ´UPDATE´ ciblé (´WHERE id = 1´) renseigne ensuite la valeur.

**En production**, ces changements passent par des **migrations** versionnées (Flyway, Alembic, Prisma…) plutôt que par des commandes tapées à la main.`,
  });
})();
