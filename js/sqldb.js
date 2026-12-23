/* RévisionDev — bases de données d'exemple pour SQLite (exercices SQL, bibliothèque, bac à sable).
 * Chaque base : schema (CREATE + INSERT), extra (lignes ajoutées pour les tests cachés), tables (description).
 */
(function () {
  const BOUTIQUE = `
CREATE TABLE categories (
  id    INTEGER PRIMARY KEY,
  nom   TEXT NOT NULL UNIQUE
);
CREATE TABLE produits (
  id            INTEGER PRIMARY KEY,
  nom           TEXT NOT NULL,
  categorie_id  INTEGER NOT NULL REFERENCES categories(id),
  prix          REAL NOT NULL CHECK (prix >= 0),
  stock         INTEGER NOT NULL DEFAULT 0
);
CREATE TABLE clients (
  id                INTEGER PRIMARY KEY,
  nom               TEXT NOT NULL,
  prenom            TEXT NOT NULL,
  email             TEXT UNIQUE,
  ville             TEXT,
  date_inscription  TEXT NOT NULL
);
CREATE TABLE commandes (
  id             INTEGER PRIMARY KEY,
  client_id      INTEGER NOT NULL REFERENCES clients(id),
  date_commande  TEXT NOT NULL,
  statut         TEXT NOT NULL CHECK (statut IN ('en cours', 'livrée', 'annulée'))
);
CREATE TABLE lignes_commande (
  commande_id    INTEGER NOT NULL REFERENCES commandes(id),
  produit_id     INTEGER NOT NULL REFERENCES produits(id),
  quantite       INTEGER NOT NULL CHECK (quantite > 0),
  prix_unitaire  REAL NOT NULL,
  PRIMARY KEY (commande_id, produit_id)
);
INSERT INTO categories VALUES (1, 'Informatique'), (2, 'Livres'), (3, 'Maison'), (4, 'Sport');
INSERT INTO produits VALUES
  (1, 'Clavier', 1, 49.90, 15), (2, 'Souris', 1, 19.90, 40), (3, 'Écran 24 pouces', 1, 159.00, 5), (4, 'Casque audio', 1, 89.00, 0),
  (5, 'Roman policier', 2, 12.50, 30), (6, 'Guide SQL', 2, 34.00, 8), (7, 'BD aventure', 2, 15.00, 0),
  (8, 'Lampe de bureau', 3, 29.90, 12), (9, 'Cafetière', 3, 64.00, 7),
  (10, 'Tapis de yoga', 4, 25.00, 20), (11, 'Haltères 5 kg', 4, 39.90, 6), (12, 'Gourde', 4, 9.90, 50);
INSERT INTO clients VALUES
  (1, 'Martin', 'Alice', 'alice.martin@mail.fr', 'Paris', '2023-01-15'),
  (2, 'Diallo', 'Moussa', 'moussa.diallo@mail.fr', 'Lyon', '2023-02-03'),
  (3, 'Nguyen', 'Linh', 'linh.nguyen@mail.fr', 'Paris', '2023-03-22'),
  (4, 'Bernard', 'Paul', NULL, 'Marseille', '2023-05-10'),
  (5, 'Koné', 'Awa', 'awa.kone@mail.fr', 'Lyon', '2023-06-01'),
  (6, 'Petit', 'Hugo', 'hugo.petit@mail.fr', 'Toulouse', '2023-09-14'),
  (7, 'Garcia', 'Sofia', 'sofia.garcia@mail.fr', NULL, '2024-01-08'),
  (8, 'Rossi', 'Marco', 'marco.rossi@mail.fr', 'Paris', '2024-02-20');
INSERT INTO commandes VALUES
  (1, 1, '2024-01-10', 'livrée'), (2, 1, '2024-02-15', 'livrée'), (3, 2, '2024-02-20', 'livrée'), (4, 3, '2024-03-05', 'annulée'),
  (5, 3, '2024-03-18', 'livrée'), (6, 4, '2024-04-02', 'livrée'), (7, 5, '2024-04-11', 'en cours'), (8, 2, '2024-05-06', 'livrée'),
  (9, 6, '2024-05-21', 'en cours'), (10, 1, '2024-06-02', 'livrée'), (11, 7, '2024-06-15', 'livrée'), (12, 5, '2024-06-28', 'annulée');
INSERT INTO lignes_commande VALUES
  (1, 1, 1, 49.90), (1, 2, 2, 19.90), (2, 6, 1, 34.00), (3, 3, 1, 159.00), (3, 2, 1, 19.90), (4, 9, 1, 64.00),
  (5, 5, 3, 12.50), (5, 7, 1, 15.00), (6, 10, 2, 25.00), (6, 11, 1, 39.90), (7, 8, 1, 29.90), (8, 1, 1, 49.90),
  (8, 4, 1, 89.00), (9, 6, 2, 34.00), (10, 3, 1, 159.00), (11, 5, 1, 12.50), (11, 8, 2, 29.90), (12, 4, 1, 89.00);
`;
  const BOUTIQUE_EXTRA = `
INSERT INTO clients VALUES (9, 'Lefebvre', 'Nina', 'nina.lefebvre@mail.fr', 'Lyon', '2024-03-01');
INSERT INTO produits VALUES (13, 'Webcam', 1, 59.00, 9);
INSERT INTO commandes VALUES (13, 9, '2024-07-01', 'livrée'), (14, 8, '2024-07-03', 'en cours');
INSERT INTO lignes_commande VALUES (13, 13, 2, 59.00), (13, 2, 1, 19.90), (14, 12, 3, 9.90);
`;

  const RH = `
CREATE TABLE services (
  id     INTEGER PRIMARY KEY,
  nom    TEXT NOT NULL,
  ville  TEXT NOT NULL
);
CREATE TABLE employes (
  id             INTEGER PRIMARY KEY,
  nom            TEXT NOT NULL,
  poste          TEXT NOT NULL,
  salaire        INTEGER NOT NULL,
  date_embauche  TEXT NOT NULL,
  service_id     INTEGER REFERENCES services(id),
  manager_id     INTEGER REFERENCES employes(id)
);
INSERT INTO services VALUES (1, 'Direction', 'Paris'), (2, 'Informatique', 'Lyon'), (3, 'Ventes', 'Paris'), (4, 'RH', 'Paris'), (5, 'Juridique', 'Lyon');
INSERT INTO employes VALUES
  (1, 'Claire Dubois', 'Directrice', 6500, '2015-03-01', 1, NULL),
  (2, 'Karim Benali', 'Responsable informatique', 4800, '2017-06-12', 2, 1),
  (3, 'Julie Moreau', 'Développeuse', 3600, '2019-09-02', 2, 2),
  (4, 'Thomas Leroy', 'Développeur', 3400, '2021-01-18', 2, 2),
  (5, 'Fatou Sow', 'Développeuse', 3900, '2018-04-23', 2, 2),
  (6, 'Nicolas Faure', 'Responsable ventes', 4500, '2016-11-07', 3, 1),
  (7, 'Emma Girard', 'Commerciale', 2900, '2022-02-14', 3, 6),
  (8, 'Lucas Roux', 'Commercial', 3100, '2020-07-01', 3, 6),
  (9, 'Inès Haddad', 'Chargée RH', 3200, '2019-05-20', 4, 1),
  (10, 'Paul Mercier', 'Stagiaire', 1200, '2024-03-04', 2, 3);
`;
  const RH_EXTRA = `
INSERT INTO employes VALUES (11, 'Omar Chaib', 'Développeur', 3500, '2023-10-02', 2, 2), (12, 'Léa Martin', 'Juriste', 3800, '2024-01-15', 5, 1);
`;

  window.SQLDB = {
    boutique: {
      titre: 'Boutique en ligne',
      schema: BOUTIQUE, extra: BOUTIQUE_EXTRA,
      tables: [
        ['categories', 'id, nom'],
        ['produits', 'id, nom, categorie_id → categories, prix, stock'],
        ['clients', 'id, nom, prenom, email (peut être NULL), ville (peut être NULL), date_inscription'],
        ['commandes', 'id, client_id → clients, date_commande, statut (en cours | livrée | annulée)'],
        ['lignes_commande', 'commande_id → commandes, produit_id → produits, quantite, prix_unitaire'],
      ],
    },
    rh: {
      titre: 'Ressources humaines',
      schema: RH, extra: RH_EXTRA,
      tables: [
        ['services', 'id, nom, ville'],
        ['employes', 'id, nom, poste, salaire, date_embauche, service_id → services, manager_id → employes (le chef)'],
      ],
    },
    vide: { titre: 'Base vide', schema: '', extra: '', tables: [] },
  };
})();
