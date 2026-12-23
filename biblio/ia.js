/* Bibliothèque — IA & data : NumPy, pandas, scikit-learn, PyTorch, LLM. */
(function () {
  const R = String.raw;
  const I = (t, quand, code, note, lang) => ({ t, quand, code, note, lang: lang || 'python' });
  RD.addBiblio({
    id: 'ia', titre: 'IA & data — le code utile', icone: '🤖', lang: 'python',
    resume: 'Charger, nettoyer, visualiser, entraîner, évaluer, servir un modèle, appeler un LLM : les extraits à copier pour chaque étape.',
    intro: R`Les extraits utilisent les bibliothèques de référence (´pip install numpy pandas matplotlib scikit-learn´). Ils ne s'exécutent pas dans le navigateur : utilisez-les dans un notebook Jupyter ou un script local.`,
    groupes: [
      { titre: 'NumPy', items: [
        I('Créer des tableaux', 'Calcul numérique vectorisé.', R`import numpy as np
a = np.array([1, 2, 3])
z = np.zeros((3, 4))
r = np.arange(0, 10, 2)        # [0 2 4 6 8]
print(a.shape, a.mean(), a * 2)`),
        I('Filtrer avec un masque', 'Sélectionner des valeurs.', R`a = np.array([1, 5, 2, 8])
a[a > 2]                       # array([5, 8])`),
        I('Produit matriciel', 'Algèbre linéaire.', R`A @ B          # produit de matrices
A.T            # transposée`),
      ] },
      { titre: 'pandas', items: [
        I('Charger et explorer', 'Premier contact avec un jeu de données.', R`import pandas as pd
df = pd.read_csv("ventes.csv", parse_dates=["date"])
df.head(); df.info(); df.describe()`),
        I('Filtrer, trier, sélectionner', 'Questions sur les données.', R`df[(df["pays"] == "FR") & (df["montant"] > 100)].sort_values("montant", ascending=False)[["client", "montant"]]`),
        I('Grouper et agréger', 'Totaux par catégorie.', R`df.groupby("categorie").agg(total=("montant", "sum"), moyenne=("montant", "mean"), n=("montant", "size"))`),
        I('Valeurs manquantes', 'Nettoyage.', R`df.isna().sum()
df["age"] = df["age"].fillna(df["age"].median())
df = df.dropna(subset=["email"])`),
        I('Joindre deux tables', 'Comme un JOIN SQL.', R`pd.merge(commandes, clients, on="client_id", how="left")`),
        I('Graphique rapide', 'Visualiser une distribution ou une évolution.', R`import matplotlib.pyplot as plt
df["montant"].hist(bins=30)
df.groupby(df["date"].dt.month)["montant"].sum().plot(kind="bar")
plt.show()`),
      ] },
      { titre: 'scikit-learn', items: [
        I('Découper les données', 'Avant tout entraînement.', R`from sklearn.model_selection import train_test_split
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)`),
        I('Pipeline prétraitement + modèle', 'Éviter les fuites de données.', R`from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
modele = make_pipeline(StandardScaler(), LogisticRegression(max_iter=1000))
modele.fit(X_tr, y_tr)`),
        I('Évaluer un classifieur', 'Après entraînement.', R`from sklearn.metrics import classification_report, confusion_matrix
pred = modele.predict(X_te)
print(classification_report(y_te, pred))
print(confusion_matrix(y_te, pred))`),
        I('Validation croisée et réglage', 'Choisir les hyperparamètres.', R`from sklearn.model_selection import GridSearchCV
from sklearn.ensemble import RandomForestClassifier
grille = GridSearchCV(RandomForestClassifier(random_state=42), {"n_estimators": [100, 300], "max_depth": [None, 10]}, cv=5, scoring="f1")
grille.fit(X_tr, y_tr); print(grille.best_params_)`),
        I('Régression', 'Prédire une valeur.', R`from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error, r2_score
reg = LinearRegression().fit(X_tr, y_tr)
p = reg.predict(X_te)
print(mean_absolute_error(y_te, p), r2_score(y_te, p))`),
        I('Clustering', 'Segmenter sans étiquettes.', R`from sklearn.cluster import KMeans
km = KMeans(n_clusters=4, n_init="auto", random_state=42).fit(X)
groupes = km.labels_`),
        I('Sauvegarder un modèle', 'Pour le servir dans une API.', R`import joblib
joblib.dump(modele, "modele.joblib")
modele = joblib.load("modele.joblib")`),
      ] },
      { titre: 'Deep learning (PyTorch)', items: [
        I('Boucle d\'entraînement minimale', 'Comprendre la structure de tout entraînement.', R`import torch, torch.nn as nn
modele = nn.Sequential(nn.Linear(10, 32), nn.ReLU(), nn.Linear(32, 2))
optim = torch.optim.AdamW(modele.parameters(), lr=1e-3)
for epoque in range(10):
    for X, y in chargeur:
        perte = nn.functional.cross_entropy(modele(X), y)
        optim.zero_grad()
        perte.backward()
        optim.step()`),
        I('Modèle pré-entraîné (Hugging Face)', 'Résultat immédiat sans entraînement.', R`from transformers import pipeline
analyse = pipeline("sentiment-analysis")
analyse("Ce cours est vraiment clair !")`),
      ] },
      { titre: 'Servir et utiliser des LLM', items: [
        I('Servir un modèle avec FastAPI', 'Exposer des prédictions à une application.', R`from fastapi import FastAPI
from pydantic import BaseModel
import joblib
app = FastAPI()
modele = joblib.load("modele.joblib")
class Entree(BaseModel):
    valeurs: list[float]
@app.post("/predire")
def predire(e: Entree):
    return {"classe": int(modele.predict([e.valeurs])[0])}`),
        I('Appeler une API de LLM (principe)', 'Générer, résumer, extraire.', R`# Le schéma est le même chez tous les fournisseurs : une liste de messages, des paramètres, une réponse.
reponse = client.messages.create(
    model="<nom-du-modele>",
    max_tokens=500,
    system="Tu résumes des contrats pour des non-juristes, en 5 points maximum.",
    messages=[{"role": "user", "content": texte_du_contrat}],
)`, R`La clé d'API se lit depuis une variable d'environnement. Consultez la documentation du fournisseur choisi pour le nom exact des modèles.`),
        I('Recherche sémantique (RAG) avec pgvector', 'Trouver les passages pertinents.', R`-- PostgreSQL + extension pgvector
CREATE EXTENSION IF NOT EXISTS vector;
CREATE TABLE passages (id serial PRIMARY KEY, texte text, embedding vector(1024));
SELECT texte FROM passages ORDER BY embedding <=> :requete LIMIT 5;   -- <=> : distance cosinus`, '', 'pgsql'),
      ] },
    ],
  });
})();
