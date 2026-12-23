/* Leçons du parcours IA & Machine Learning. */
(function () {
  const R = String.raw;

  RD.lessons('ia-maths', [
    { t: 'Les données et les vecteurs', md: R`
### Tout devient des nombres
Un modèle ne voit que des nombres. Une maison devient ´[surface, pièces, étage, distance_centre]´ ; une image, une grille de pixels ; un mot, un vecteur appelé **embedding**. Chaque exemple est un **vecteur**, un jeu de données est un **tableau** (une matrice).

### Décrire des données
| Mesure | Formule | Intérêt |
|---|---|---|
| moyenne | somme / n | valeur typique |
| médiane | valeur du milieu | résiste aux extrêmes |
| variance | moyenne des (v - m)² | dispersion |
| écart-type | √variance | dispersion dans l'unité des données |
| corrélation | cov / (σx σy) | lien linéaire entre deux variables (-1 à 1) |

### Préparer les données
- **valeurs manquantes** : supprimer ou remplacer (moyenne, médiane) ;
- **valeurs aberrantes** : détecter (score z > 2 ou 3) et décider ;
- **mise à l'échelle** : min-max (0 à 1) ou standardisation (moyenne 0, écart-type 1) ;
- **catégories** : encodage one-hot.

>! On calcule les paramètres de mise à l'échelle **sur les données d'entraînement uniquement**, sinon des informations du test « fuient » dans le modèle.

### Mesurer la ressemblance
´´´python
def cosinus(a, b):
    dot = sum(x * y for x, y in zip(a, b))
    return dot / (sum(x*x for x in a) ** 0.5 * sum(y*y for y in b) ** 0.5)
´´´
Distance euclidienne (à vol d'oiseau), Manhattan (en quadrillage), similarité cosinus (direction) : c'est ainsi qu'on trouve des clients, des produits ou des textes **proches**.

### Les matrices
Un produit matrice × vecteur = un produit scalaire par ligne. C'est **exactement** le calcul d'une couche de neurones, répété des milliards de fois sur GPU.

>+ Comprendre ces quelques outils suffit pour lire n'importe quel algorithme de machine learning. NumPy et pandas les font simplement plus vite.
` },
  ]);

  RD.lessons('ia-ml', [
    { t: 'Le machine learning : apprendre à partir d\'exemples', md: R`
### Trois familles
| Famille | Données | Exemples |
|---|---|---|
| **Supervisé** | exemples **avec** la réponse | prix d'un appartement (régression), spam ou non (classification) |
| **Non supervisé** | sans réponse | segmenter des clients (clustering), détecter des anomalies |
| **Par renforcement** | un agent, des récompenses | jeux, robotique, optimisation |

### La démarche
1. définir le problème et la **métrique** de succès ;
2. collecter, nettoyer, explorer les données ;
3. découper : **entraînement / validation / test** ;
4. entraîner plusieurs modèles, régler les hyperparamètres (validation croisée) ;
5. évaluer **une seule fois** sur le test ;
6. déployer, surveiller, réentraîner.

### Apprendre = minimiser une erreur
Le modèle a des **paramètres** (pour une droite : ´a´ et ´b´). On mesure l'erreur (MSE, log loss) et on ajuste les paramètres pour la faire baisser : c'est la **descente de gradient**.
´´´python
for _ in range(iterations):
    p = [a * x + b for x in X]
    da = 2 / n * sum((pi - yi) * xi for pi, yi, xi in zip(p, Y, X))
    db = 2 / n * sum(pi - yi for pi, yi in zip(p, Y))
    a, b = a - pas * da, b - pas * db
´´´

### Les métriques
| Tâche | Métriques |
|---|---|
| régression | MAE, MSE/RMSE, R² |
| classification | exactitude, précision, rappel, F1, matrice de confusion, AUC |

>! Avec des classes déséquilibrées (1 % de fraudes), l'exactitude ment : un modèle qui dit toujours « non » a 99 %.

### Les algorithmes classiques
| Algorithme | Idée |
|---|---|
| régression linéaire / logistique | une combinaison pondérée des variables |
| k plus proches voisins | « dis-moi qui sont tes voisins » |
| arbres de décision | une suite de questions qui réduisent l'impureté |
| forêts, gradient boosting | beaucoup d'arbres combinés (champions des données tabulaires) |
| k-moyennes | regrouper autour de k centres |

### Surapprentissage
Un modèle trop complexe **apprend par cœur** : excellent à l'entraînement, mauvais sur du nouveau. Remèdes : plus de données, modèle plus simple, régularisation, validation croisée.

´´´python
from sklearn.model_selection import train_test_split
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report

X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.2, random_state=42)
modele = RandomForestClassifier().fit(X_tr, y_tr)
print(classification_report(y_te, modele.predict(X_te)))
´´´
` },
  ]);

  RD.lessons('ia-dl', [
    { t: 'Des neurones aux Transformers', md: R`
### Un neurone
´sortie = activation(poids · entrées + biais)´. Seul, c'est un classifieur linéaire (le perceptron). Empilés en **couches** avec des fonctions d'activation non linéaires (ReLU), les neurones peuvent approximer des fonctions très complexes.

### L'entraînement
1. **propagation avant** : on calcule la sortie ;
2. **perte** : on mesure l'erreur ;
3. **rétropropagation** : on calcule le gradient de la perte pour chaque poids (dérivation en chaîne) ;
4. **mise à jour** : ´w ← w - pas × gradient´ (optimiseur SGD, Adam).

On répète sur des **lots** (batches) d'exemples, pendant plusieurs **époques**.

´´´python
import torch, torch.nn as nn
modele = nn.Sequential(nn.Linear(4, 16), nn.ReLU(), nn.Linear(16, 3))
optim = torch.optim.Adam(modele.parameters(), lr=1e-3)
for X, y in donnees:
    perte = nn.functional.cross_entropy(modele(X), y)
    optim.zero_grad(); perte.backward(); optim.step()
´´´

### Les grandes architectures
| Architecture | Données | Idée |
|---|---|---|
| perceptron multicouche | tableaux | couches denses |
| **CNN** (convolutifs) | images | filtres qui glissent et détectent des motifs locaux |
| **RNN / LSTM** | séquences | mémoire de l'élément précédent |
| **Transformers** | texte, images, son… | **attention** : chaque élément regarde tous les autres |

### L'attention
Pour chaque mot, on calcule un score avec tous les autres (produit scalaire requête · clé), on le transforme en poids (softmax), et on fait une moyenne pondérée des valeurs. Le mot « il » peut ainsi aller chercher l'information du nom qu'il remplace, même loin dans la phrase.

>? Les LLM sont des Transformers gigantesques (des milliards de poids) entraînés à prédire le token suivant sur une énorme quantité de texte.

>* On part presque toujours d'un modèle **pré-entraîné** qu'on adapte (transfer learning, fine-tuning), plutôt que de tout entraîner soi-même.
` },
  ]);

  RD.lessons('ia-llm', [
    { t: 'Construire avec les LLM', md: R`
### Comment un LLM produit du texte
1. le texte est découpé en **tokens** (morceaux de mots) ;
2. le modèle calcule une probabilité pour chaque token possible ;
3. on en choisit un (température, top-k, top-p), on l'ajoute, et on recommence.

Conséquences : la réponse est **plausible**, pas forcément **vraie** (hallucinations) ; la **fenêtre de contexte** est limitée ; on paie au token.

### Les briques d'une application
| Brique | Rôle |
|---|---|
| **prompt système** | rôle, règles, format de sortie |
| **RAG** | retrouver des passages pertinents (embeddings + base vectorielle) et les insérer dans le prompt |
| **outils** | le modèle demande d'appeler des fonctions (recherche, base, API) ; votre code les exécute |
| **agent** | une boucle : le modèle planifie, appelle des outils, lit les résultats, recommence |
| **évaluation** | un jeu de cas de test relancé à chaque changement |

### Le pipeline RAG
´´´
documents → découpage (morceaux qui se chevauchent) → embeddings → base vectorielle
question  → embedding → k passages les plus proches → prompt + passages → LLM → réponse avec sources
´´´

### Bonnes pratiques
- consignes précises, exemples, format de sortie structuré (JSON validé) ;
- température basse pour l'extraction, plus haute pour la créativité ;
- citer les sources, autoriser « je ne sais pas » ;
- surveiller coûts et latence (mise en cache des contextes répétés) ;
- **évaluer** avant de déployer.

### Sécurité et responsabilité
>! **Injection de prompt** : un document ou un e-mail lu par le modèle peut contenir des instructions. Séparez données et instructions, donnez aux outils le **minimum** de droits, demandez une confirmation humaine pour toute action sensible, et ne faites jamais exécuter directement la sortie du modèle.

- données personnelles : RGPD, minimisation, contrats avec les fournisseurs ;
- biais : auditer les résultats ;
- AI Act européen : obligations selon le niveau de risque.

>+ Un LLM est un composant puissant mais faillible : on l'encadre avec du code, des données vérifiées, des tests et des garde-fous.
` },
  ]);

  RD.lessons('ia-outils', [
    { t: 'La boîte à outils Python', md: R`
| Outil | Rôle | Exemple |
|---|---|---|
| **NumPy** | tableaux et calcul vectorisé | ´a = np.array([1, 2, 3]); a * 2´ |
| **pandas** | tableaux de données (DataFrame) | ´df.groupby("ville")["prix"].mean()´ |
| **Matplotlib / Seaborn** | graphiques | ´df["prix"].hist()´ |
| **scikit-learn** | machine learning classique | ´RandomForestClassifier().fit(X, y)´ |
| **PyTorch** | deep learning | ´nn.Linear(10, 1)´ |
| **Hugging Face** | modèles pré-entraînés | ´pipeline("sentiment-analysis")´ |
| **Jupyter** | exploration interactive | cellules de code + graphiques + texte |
| **FastAPI** | servir un modèle en API | ´@app.post("/predire")´ |

### Une analyse type avec pandas
´´´python
import pandas as pd
df = pd.read_csv("ventes.csv", parse_dates=["date"])
df.info()                       # types et valeurs manquantes
df.describe()                   # statistiques
df = df.dropna(subset=["montant"])
df["mois"] = df["date"].dt.to_period("M")
print(df.groupby("mois")["montant"].sum())
´´´

### Du notebook à la production
1. code transformé en modules testés ;
2. modèle sauvegardé (´joblib.dump´) et versionné ;
3. API (FastAPI) dans un conteneur Docker ;
4. CI/CD, surveillance de la qualité des prédictions (dérive des données), réentraînement.

C'est le **MLOps** : l'IA rejoint le développement backend et le DevOps.
` },
  ]);
})();
