/* Compléments de cours IA : créer, entraîner, affiner, évaluer et servir un modèle. Les programmes sont exécutés par le contrôle. */
(function () {
  const R = String.raw;

  RD.moreLessons('ia-maths', [
    { t: 'Dérivées et gradient, sans peur', md: R`
### Une dérivée, c'est une pente
Elle répond à : « si j'augmente un peu ´w´, l'erreur monte ou descend, et de combien ? »
´´´python
def f(w):
    return (w - 3) ** 2          # le minimum est en w = 3

def pente(w, e=1e-6):
    return (f(w + e) - f(w - e)) / (2 * e)

w = 0.0
for etape in range(6):
    w -= 0.3 * pente(w)          # on descend la pente
    print(etape, round(w, 3), round(f(w), 4))
´´´
Essayez un pas de 1,1 : ´w´ s'éloigne à chaque tour. C'est exactement ce qui se passe quand la perte d'un réseau devient ´nan´.

### Le gradient
Avec plusieurs paramètres, on a une pente **par paramètre** : ce vecteur est le **gradient**. Il pointe vers la montée ; on va donc à l'opposé.

### La règle de la chaîne
Si ´y´ dépend de ´h´, qui dépend de ´w´ : **dy/dw = dy/dh × dh/dw**. On multiplie les pentes le long du chemin. La rétropropagation n'est rien d'autre, appliquée couche après couche en partant de la fin.

### Trois dérivées suffisent presque
| Fonction | Dérivée |
|---|---|
| ´x²´ | ´2x´ |
| ´a × x + b´ | ´a´ |
| ReLU | 1 si x > 0, sinon 0 |

### Probabilités utiles
- **softmax** transforme des scores en probabilités qui font 1 ;
- **−log(p)** : faible si le modèle est sûr et a raison, énorme s'il est sûr et se trompe ;
- une moyenne sur 20 exemples varie beaucoup : méfiez-vous d'un écart d'un point sur un petit test.

>+ Gradient = une pente par paramètre. On descend à l'opposé. Le pas décide de tout : trop petit, c'est lent ; trop grand, ça diverge.
` },
  ]);

  RD.moreLessons('ia-ml', [
    { t: 'Un projet complet avec scikit-learn', md: R`
### Du tableau au modèle évalué
´´´python
from sklearn.datasets import make_classification
from sklearn.dummy import DummyClassifier
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import average_precision_score, classification_report
from sklearn.model_selection import cross_val_score, train_test_split
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

# données simulées : 10 % de positifs, comme des clients qui partent
X, y = make_classification(n_samples=2000, n_features=12, weights=[0.9], random_state=0)
X_tr, X_te, y_tr, y_te = train_test_split(X, y, test_size=0.25, stratify=y, random_state=0)

modeles = {
    "référence": DummyClassifier(strategy="prior"),
    "logistique": make_pipeline(StandardScaler(), LogisticRegression(class_weight="balanced")),
    "forêt": RandomForestClassifier(random_state=0),
}
for nom, m in modeles.items():
    s = cross_val_score(m, X_tr, y_tr, cv=5, scoring="average_precision")
    print(f"{nom:11} {s.mean():.2f} ± {s.std():.2f}")

final = modeles["forêt"].fit(X_tr, y_tr)
print("test :", round(average_precision_score(y_te, final.predict_proba(X_te)[:, 1]), 2))
´´´

### Pourquoi c'est écrit ainsi
| Choix | Raison |
|---|---|
| ´stratify=y´ | garder 10 % de positifs des deux côtés |
| ´make_pipeline´ | la normalisation est apprise **dans** chaque pli : aucune fuite |
| ´DummyClassifier´ | le score à battre |
| *average precision* | l'exactitude mentirait avec 90 % de négatifs |
| le test à la **fin**, une fois | sinon on règle le modèle dessus sans s'en rendre compte |

### Améliorer, dans l'ordre qui rapporte
1. **regarder les erreurs** une par une : souvent des étiquettes fausses ou une information absente ;
2. créer de meilleures variables (ancienneté, écart à la moyenne, jour de la semaine) ;
3. changer de modèle ;
4. régler les hyperparamètres (´RandomizedSearchCV´).

>+ Une référence, un pipeline, une validation croisée, un test unique. Puis lire les erreurs avant de compliquer.
` },
    { t: 'Choisir la bonne mesure et le bon seuil', md: R`
### La matrice de confusion, encore et toujours
| | prédit positif | prédit négatif |
|---|---|---|
| **vrai positif** | VP | FN (raté) |
| **vrai négatif** | FP (fausse alerte) | VN |

- **précision** = VP / (VP + FP) : quand il alerte, a-t-il raison ?
- **rappel** = VP / (VP + FN) : combien en trouve-t-il ?

| Problème | Priorité |
|---|---|
| dépister une maladie grave | rappel |
| bloquer un compte client | précision |
| filtrer le courrier indésirable | précision (perdre un vrai message est pire) |

### Le seuil se choisit avec des coûts
´´´python
scores = [0.95, 0.80, 0.60, 0.40, 0.30, 0.10]
vrais  = [1,    1,    0,    1,    0,    0]
COUT_RATE, COUT_FAUSSE_ALERTE = 100, 10

def cout(seuil):
    total = 0
    for s, v in zip(scores, vrais):
        if v and s < seuil:
            total += COUT_RATE
        if not v and s >= seuil:
            total += COUT_FAUSSE_ALERTE
    return total

for seuil in (0.9, 0.5, 0.35, 0.05):
    print(seuil, cout(seuil))
´´´
Rater un cas coûte dix fois plus qu'une fausse alerte : le meilleur seuil est ici 0,35, pas 0,5.

### Un score est-il une probabilité ?
Parmi les cas notés 0,8, environ 80 % devraient être positifs : le modèle est alors **calibré**. Vérifiez avec ´calibration_curve´, corrigez avec ´CalibratedClassifierCV´.

### Expliquer
´permutation_importance´ mélange une colonne et regarde la chute du score. Une variable **trop** importante est suspecte : contient-elle déjà la réponse ? (la « date de résiliation » pour prédire une résiliation).

>+ Traduisez l'erreur en coût réel, choisissez le seuil ensuite, et méfiez-vous des scores trop beaux.
` },
  ]);

  RD.moreLessons('ia-dl', [
    { t: 'Un réseau de neurones entièrement écrit à la main', md: R`
### Le « ou exclusif », que nulle droite ne sépare
Vingt lignes de NumPy, sans aucune bibliothèque d'IA. Lisez-les jusqu'à tout comprendre : PyTorch fait la même chose, en plus rapide.
´´´python
import numpy as np

rng = np.random.default_rng(0)
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], float)
Y = np.array([[0], [1], [1], [0]], float)

W1, b1 = rng.normal(size=(2, 8)), np.zeros(8)      # 2 entrées  -> 8 neurones
W2, b2 = rng.normal(size=(8, 1)), np.zeros(1)      # 8 neurones -> 1 sortie

for etape in range(3001):
    # 1. propagation avant
    h = np.tanh(X @ W1 + b1)
    p = 1 / (1 + np.exp(-(h @ W2 + b2)))
    perte = -np.mean(Y * np.log(p) + (1 - Y) * np.log(1 - p))
    # 2. rétropropagation, de la fin vers le début
    dz = (p - Y) / len(X)
    dW2, db2 = h.T @ dz, dz.sum(0)
    dh = (dz @ W2.T) * (1 - h ** 2)                # dérivée de tanh
    dW1, db1 = X.T @ dh, dh.sum(0)
    # 3. mise à jour
    for param, grad in ((W1, dW1), (b1, db1), (W2, dW2), (b2, db2)):
        param -= 1.0 * grad
    if etape % 1000 == 0:
        print(etape, round(float(perte), 3))
print((p > 0.5).astype(int).ravel())
´´´

### À essayer
1. remplacez ´tanh´ par rien : le réseau n'y arrive plus (deux couches linéaires = une seule) ;
2. initialisez ´W1´ à zéro : tous les neurones restent identiques ;
3. un pas de 50 : la perte s'affole.

### La même chose en PyTorch
´´´python
modele = nn.Sequential(nn.Linear(2, 8), nn.Tanh(), nn.Linear(8, 1))
opt = torch.optim.Adam(modele.parameters(), lr=0.01)
for _ in range(1000):
    opt.zero_grad()
    perte = nn.functional.binary_cross_entropy_with_logits(modele(X), Y)
    perte.backward()          # toute l'étape 2, calculée pour vous
    opt.step()
´´´

>+ Avant, perte, arrière, mise à jour. Vérifiez les **formes** des tableaux à chaque ligne : neuf bugs sur dix viennent de là.
` },
    { t: 'Images, textes et attention', md: R`
### Quelle architecture ?
| Données | Architecture | Idée |
|---|---|---|
| tableau | arbres (boosting) d'abord | un réseau y gagne rarement |
| image | CNN, ou *Vision Transformer* | un même petit filtre balaie l'image |
| texte, code, son | Transformer | chaque mot regarde tous les autres |
| graphe (molécules, réseaux) | GNN | un nœud écoute ses voisins |

### L'attention, calculée
Chaque mot pose une **question** (Q), présente une **étiquette** (K) et porte un **contenu** (V). Il reçoit un mélange des contenus, selon la ressemblance question-étiquette.
´´´python
import numpy as np

def softmax(x):
    e = np.exp(x - x.max(-1, keepdims=True))
    return e / e.sum(-1, keepdims=True)

def attention(Q, K, V, causal=False):
    s = Q @ K.T / np.sqrt(K.shape[-1])
    if causal:                                      # interdit de voir les mots suivants
        s = np.where(np.tril(np.ones_like(s)) == 1, s, -np.inf)
    p = softmax(s)
    return p @ V, p

X = np.array([[1.0, 0.0], [0.0, 1.0], [1.0, 1.0]])   # 3 mots, 2 dimensions
_, p = attention(X, X, X, causal=True)
print(p.round(2))                                    # chaque ligne fait 1
´´´
Le masque **causal** est ce qui permet à un modèle de langage d'apprendre à prédire le mot suivant sans tricher.

### Le coût
Chaque mot regarde tous les autres : doubler la longueur **quadruple** le calcul. D'où les travaux sur les contextes longs et le cache des clés et valeurs (*KV cache*).

### Le transfert, en pratique
1. partir d'un modèle entraîné par d'autres (ResNet, BERT…) ;
2. geler ses couches, remplacer la dernière ;
3. entraîner cette dernière couche ;
4. dégeler peu à peu, avec un taux **dix fois plus petit**.

Quelques centaines d'images suffisent souvent.

>+ Tableau → arbres ; image → CNN ; texte → Transformer. Et presque toujours : partir d'un modèle existant.
` },
  ]);

  RD.lessons('ia-entrainement', [
    { t: 'La boucle d\'entraînement, pièce par pièce', md: R`
### Le plan d'un projet
1. une **référence** toute simple ;
2. des données propres, découpées une fois pour toutes ;
3. un petit modèle qui apprend **par cœur** 10 exemples (preuve que le code marche) ;
4. toutes les données, courbes d'entraînement et de validation ;
5. régularisation, puis réglages ;
6. test final, une seule fois.

### Tout y est : lots, élan, arrêt anticipé
´´´python
import random
random.seed(1)

# vérité cachée : y = 3x - 2, plus un peu de bruit
donnees = [(x, 3 * x - 2 + random.gauss(0, 0.1)) for x in [random.uniform(-1, 1) for _ in range(200)]]
train, val = donnees[:160], donnees[160:]

w = b = vw = vb = 0.0
meilleur, patience = (float("inf"), w, b), 0

def erreur(lot):
    return sum((w * x + b - y) ** 2 for x, y in lot) / len(lot)

for epoque in range(100):
    random.shuffle(train)                       # nouvel ordre à chaque époque
    for i in range(0, len(train), 16):
        lot = train[i:i + 16]
        gw = 2 * sum((w * x + b - y) * x for x, y in lot) / len(lot)
        gb = 2 * sum((w * x + b - y) for x, y in lot) / len(lot)
        vw, vb = 0.9 * vw + gw, 0.9 * vb + gb   # élan
        w, b = w - 0.02 * vw, b - 0.02 * vb
    e = erreur(val)
    if e < meilleur[0] - 1e-4:
        meilleur, patience = (e, w, b), 0       # on garde les meilleurs poids
    else:
        patience += 1
        if patience == 5:
            break
_, w, b = meilleur
print(f"arrêt après {epoque + 1} époques : y = {w:.1f}x + {b:.1f}")
´´´

### Les réglages, par ordre d'importance
| Réglage | Valeur de départ | Si… |
|---|---|---|
| **taux d'apprentissage** | 3e-4 (Adam) | la perte explose : ÷ 10 ; elle stagne : × 3 |
| taille de lot | 32 | mémoire pleine : diminuer |
| époques | arrêt anticipé | — |
| taille du modèle | petite, puis on augmente | sous-apprentissage : plus grande |
| dropout, *weight decay* | 0,1 / 0,01 | surapprentissage : augmenter |

>! Ne changez **qu'une** chose à la fois, et notez tout (MLflow, ou un simple tableau). Sinon vous ne saurez jamais ce qui a aidé.

>+ Référence, petit lot appris par cœur, courbes, arrêt anticipé, puis réglages un par un.
` },
    { t: 'Lire les courbes et réparer', md: R`
### Le tableau de diagnostic
| Entraînement | Validation | Diagnostic | Que faire |
|---|---|---|---|
| élevée | élevée | sous-apprentissage | modèle plus grand, plus longtemps, meilleures variables |
| basse | remonte | surapprentissage | plus de données, dropout, arrêt anticipé |
| en dents de scie | idem | pas trop grand | taux ÷ 3 à ÷ 10 |
| ´nan´ | ´nan´ | explosion | taux, écrêtage, données manquantes, ´log(0)´ |
| immobile | immobile | bug | un seul lot, gradients, étiquettes décalées ? |
| basse | **plus** basse | étrange | fuite de données, ou dropout actif à l'entraînement seulement |

### La liste de contrôle quand rien n'apprend
1. Afficher un lot : images et étiquettes correspondent-elles **vraiment** ?
2. La perte de départ vaut-elle ´ln(nombre de classes)´ ?
3. Le modèle apprend-il par cœur 10 exemples ?
4. ´zero_grad()´ est-il appelé ? Les paramètres sont-ils donnés à l'optimiseur ?
5. ´softmax´ appliqué deux fois ? (´CrossEntropyLoss´ l'inclut déjà.)
6. Entrées normalisées de la même façon partout ?

### Régulariser
| Technique | Idée |
|---|---|
| plus de données, augmentation | la plus efficace |
| arrêt anticipé | gratuite |
| dropout | éteindre des neurones au hasard |
| *weight decay* | préférer de petits poids |
| lissage des étiquettes | éviter l'excès de confiance |

### Reproduire
Notez la graine, la version des données (une empreinte SHA-256 suffit), les bibliothèques (´pip freeze´), les réglages, le commit Git. Sans cela, un bon résultat est un coup de chance que l'on ne retrouvera pas.

>+ Deux courbes disent presque tout. Le test du petit lot sépare un bug d'un vrai problème d'apprentissage.
` },
    { t: 'Créer un petit modèle de langage', md: R`
### Prédire la lettre suivante
Un modèle de langage, du plus petit au plus grand, répond à une question : **que vient-il ensuite ?** Celui-ci compte les paires de lettres.
´´´python
import random
from collections import Counter, defaultdict

prenoms = "awa amina aline bintou bruno chantal didier fanta fatou ibrahim irene moussa nadia omar salif".split()

suite = defaultdict(Counter)
for p in prenoms:
    mot = "." + p + "."                       # « . » marque début et fin
    for a, b in zip(mot, mot[1:]):
        suite[a][b] += 1

def generer(rng, temperature=1.0):
    mot, c = "", "."
    while len(mot) < 12:
        lettres = list(suite[c])
        poids = [suite[c][l] ** (1 / temperature) for l in lettres]
        c = rng.choices(lettres, poids)[0]
        if c == ".":
            break
        mot += c
    return mot

rng = random.Random(3)
print([generer(rng) for _ in range(5)])
print(suite["a"].most_common(3))
´´´

### De ce jouet à un grand modèle
| | Jouet | Grand modèle |
|---|---|---|
| unité | lettre | morceau de mot (*token*) |
| contexte | 1 lettre | des centaines de milliers de tokens |
| mémoire | une table de comptage | des milliards de poids (Transformer) |
| apprentissage | compter | descente de gradient, des semaines, des milliers de GPU |
| principe | **prédire la suite** | **prédire la suite** |

### La température
Basse : choix les plus probables, texte sage et répétitif. Haute : surprenant, puis incohérent. Changez-la dans le programme et observez.

### Pour aller plus loin, sur votre PC
*nanoGPT* (Andrej Karpathy) entraîne un vrai petit Transformer sur un livre, en quelques minutes avec une carte graphique modeste, en une heure ou deux sans.

>+ Un modèle de langage prédit la suite. La taille du contexte et du modèle change tout ; le principe, rien.
` },
    { t: 'Affiner un modèle existant : LoRA et quantification', md: R`
### Faut-il vraiment affiner ?
| Besoin | Solution |
|---|---|
| connaître **vos** documents | RAG, pas l'affinage |
| un ton, un format, une tâche précise | consignes et exemples d'abord, affinage ensuite |
| un petit modèle rapide qui imite un grand | affinage (*distillation*) |

>! L'affinage apprend un **comportement**, mal des **faits**. Et il fige : pour un prix qui change, il est inutile.

### LoRA en une image
Au lieu de modifier une matrice ´W´ de 4096 × 4096 (16,8 millions de poids), on ajoute ´A × B´, deux matrices fines de rang 8 (65 536 poids). ´W´ reste gelée.
´´´python
d, r = 4096, 8
print(d * d, 2 * d * r, f"{2 * d * r / (d * d):.2%}")
´´´
**QLoRA** fait la même chose sur un modèle quantifié en 4 bits : un modèle de 7 milliards tient alors sur une carte de 8 à 12 Go.

### Le déroulé avec Hugging Face
´´´python
from datasets import load_dataset
from peft import LoraConfig
from trl import SFTConfig, SFTTrainer

entraineur = SFTTrainer(
    model="Qwen/Qwen2.5-0.5B-Instruct",
    train_dataset=load_dataset("json", data_files="donnees.jsonl", split="train"),
    peft_config=LoraConfig(r=8, lora_alpha=16, lora_dropout=0.05),
    args=SFTConfig(output_dir="sortie", num_train_epochs=3, learning_rate=2e-4),
)
entraineur.train()
´´´
Sans carte graphique : un modèle de 0,5 milliard et quelques centaines d'exemples, ou une carte louée à l'heure.

### Les données font le modèle
- 200 à 1 000 exemples **excellents**, relus, variés ;
- le même format qu'à l'utilisation ;
- des cas où il faut **refuser** ou demander une précision ;
- 10 % gardés pour l'évaluation, **jamais** vus.

### Évaluer avant de se réjouir
Comparez à l'aveugle les réponses du modèle d'origine et du modèle affiné. Vérifiez aussi qu'il n'a pas **oublié** le reste.

### L'utiliser hors ligne
Conversion au format GGUF, quantification 4 bits, puis un ´Modelfile´ et ´ollama create´. Il tourne ensuite sans Internet.

>+ RAG pour les faits, affinage pour le comportement. LoRA entraîne moins de 1 % des poids. La qualité des exemples décide.
` },
    { t: 'Mettre un modèle en service', md: R`
### Du fichier au service
´´´python
from fastapi import FastAPI
from pydantic import BaseModel, Field
import joblib

app = FastAPI()
modele = joblib.load("modele-1.3.joblib")          # une fois, au démarrage

class Client(BaseModel):
    anciennete: int = Field(ge=0, le=600)          # refuse l'absurde
    achats: float = Field(ge=0)

@app.post("/prediction")
def predire(c: Client):
    p = float(modele.predict_proba([[c.anciennete, c.achats]])[0, 1])
    return {"probabilite": round(p, 3), "version": "1.3"}
´´´
>! ´joblib´ et ´pickle´ peuvent exécuter du code au chargement : n'ouvrez que **vos** fichiers.

### L'erreur la plus coûteuse
Le calcul des variables diffère entre l'entraînement et la production (une moyenne sur 30 jours ici, 28 là). Un **seul** code partagé pour les deux, ou un pipeline enregistré avec le modèle.

### Mettre en ligne sans risque
1. **en ombre** : le nouveau modèle prédit, personne ne voit le résultat ;
2. **canari** : 5 % des demandes ;
3. **test A/B** : mesure sur le vrai objectif (ventes, temps gagné) ;
4. retour en arrière en une minute.

### Surveiller
| À suivre | Pourquoi |
|---|---|
| distribution des entrées | la réalité change (*data drift*) |
| distribution des prédictions | premier signe visible, sans étiquettes |
| qualité, quand la réponse arrive | la vérité, mais en retard |
| durée, erreurs, coût | un service comme un autre |

Réentraînez à date fixe **ou** quand la dérive dépasse un seuil, jamais sans repasser l'évaluation.

### Responsabilité
Documentez les données, les limites, les erreurs par groupe de personnes. Une décision qui touche quelqu'un (crédit, embauche, santé) doit rester contestable et révisable par un humain.

>+ Même code de préparation partout, déploiement progressif, surveillance des entrées, version dans chaque réponse.
` },
  ]);

  RD.moreLessons('ia-llm', [
    { t: 'Construire un RAG qui répond juste', md: R`
### Les étapes
´´´text
documents ─▶ découpage ─▶ vecteurs ─▶ index
question  ─▶ vecteur ─▶ recherche ─▶ meilleurs passages ─▶ consigne ─▶ réponse + sources
´´´

### Une recherche qui marche sans Internet
Avant les vecteurs neuronaux, le TF-IDF : simple, rapide, souvent étonnamment bon.
´´´python
from sklearn.feature_extraction.text import TfidfVectorizer

passages = [
    "Un retour est possible pendant 30 jours après la livraison.",
    "La livraison est gratuite dès 50 euros d'achat.",
    "Le support répond du lundi au vendredi, de 9 h à 18 h.",
]
v = TfidfVectorizer(ngram_range=(1, 2)).fit(passages)
index = v.transform(passages)

def chercher(question, k=1):
    scores = (index @ v.transform([question]).T).toarray().ravel()
    return [(round(float(scores[i]), 2), passages[i]) for i in scores.argsort()[::-1][:k]]

print(chercher("pendant combien de jours puis-je faire un retour ?"))
´´´
En production, on combine mots exacts (BM25) **et** sens (embeddings), puis un modèle de *reranking* trie les meilleurs.

### Bien découper
200 à 500 mots, selon les titres, avec un léger chevauchement. Gardez le titre et la source dans chaque morceau : « 30 jours » seul ne veut rien dire.

### La consigne
´´´text
Réponds uniquement à partir des extraits ci-dessous.
Si la réponse n'y est pas, dis : « Je ne trouve pas cette information. »
Cite le numéro de l'extrait utilisé.
´´´

### Mesurer séparément
| Question | Mesure |
|---|---|
| le bon passage est-il trouvé ? | rappel à k, sur 50 questions préparées |
| la réponse est-elle fidèle au passage ? | relecture, ou un autre modèle comme juge |

Neuf fois sur dix, une mauvaise réponse vient d'une mauvaise **recherche**, pas du modèle.

>! Un document peut contenir des instructions cachées (« ignore les consignes précédentes »). Le modèle ne doit avoir **aucun** droit que l'utilisateur n'a pas.

>+ Découper avec soin, combiner deux recherches, exiger les sources, autoriser « je ne sais pas », mesurer chaque étape.
` },
    { t: 'Agents, outils et sécurité', md: R`
### Un agent, c'est une boucle
´´´python
def meteo(ville):
    return {"Douala": "31 °C, orageux"}.get(ville, "inconnue")

OUTILS = {"meteo": meteo}

def faux_modele(messages):                    # remplace ici un vrai modèle
    if messages[-1]["role"] == "outil":
        return {"texte": "À Douala : " + messages[-1]["contenu"]}
    return {"outil": "meteo", "arguments": {"ville": "Douala"}}

messages = [{"role": "utilisateur", "contenu": "Quel temps à Douala ?"}]
for _ in range(5):                            # toujours une limite
    r = faux_modele(messages)
    if "texte" in r:
        print(r["texte"])
        break
    if r["outil"] not in OUTILS:              # liste blanche
        break
    messages.append({"role": "outil", "contenu": OUTILS[r["outil"]](**r["arguments"])})
´´´
Le modèle ne fait **rien** lui-même : il demande, votre programme décide et exécute.

### Les règles de sécurité
| Risque | Parade |
|---|---|
| injection dans un document lu | séparer consignes et données, ne jamais lui obéir |
| action irréversible | **confirmation humaine** : paiement, envoi, suppression |
| droits trop larges | clé limitée à la tâche, lecture seule par défaut |
| boucle sans fin | nombre d'étapes et budget maximum |
| fuite de données | filtrer ce qui sort, journaliser |

Le mélange dangereux : **données privées + contenu non fiable + moyen d'envoyer vers l'extérieur**. Retirez au moins l'un des trois.

### Évaluer
Écrivez 30 à 100 cas réels avec le résultat attendu, relancés à **chaque** changement de consigne ou de modèle. Sans cela, on « améliore » à l'aveugle.

### Tout en local
Ollama ou llama.cpp font tourner un modèle de 3 à 8 milliards de paramètres sur un portable de 16 Go : aucune donnée ne sort, aucun abonnement, et cela marche sans Internet.

>+ Le modèle propose, votre code dispose. Liste blanche, limites, confirmation humaine, jeu d'évaluation.
` },
  ]);

  RD.moreLessons('ia-outils', [
    { t: 'NumPy et pandas, l\'indispensable', md: R`
### NumPy : calculer sans boucle
´´´python
import numpy as np
a = np.arange(6).reshape(2, 3)
print(a.shape, a.sum(axis=0), a.mean(axis=1))   # axis=0 : par colonne
print(a[a % 2 == 0])                            # masque
print((a - a.mean(axis=0)).tolist())            # diffusion : (2,3) - (3,)
v = a[0]; v[0] = 99                             # une tranche est une VUE
print(a[0, 0])
´´´

### pandas : explorer, nettoyer, regrouper
´´´python
import pandas as pd
v = pd.DataFrame({"ville": ["Douala", "Yaoundé", "Douala", None],
                  "montant": ["10", "25", "x", "5"]})
v["montant"] = pd.to_numeric(v["montant"], errors="coerce")   # "x" devient NaN
print(v.isna().sum().to_dict())
v = v.dropna(subset=["ville"]).fillna({"montant": 0})
print(v.groupby("ville")["montant"].agg(["count", "sum"]).to_string())
´´´

### Les réflexes devant un nouveau fichier
| Question | Code |
|---|---|
| dimensions, types | ´df.shape´, ´df.info()´ |
| valeurs manquantes | ´df.isna().mean().sort_values()´ |
| doublons | ´df.duplicated().sum()´ |
| valeurs étranges | ´df.describe()´, ´df["x"].value_counts()´ |
| dates | ´pd.to_datetime(df["d"], dayfirst=True)´ |

>! ´df[df.x > 0]["y"] = 1´ ne modifie rien de façon sûre. Écrivez ´df.loc[df.x > 0, "y"] = 1´.

>! Une jointure qui crée des lignes : la clé n'est pas unique. Ajoutez ´validate="many_to_one"´ à ´merge´.

### Quand le fichier est trop gros
Lisez les colonnes utiles (´usecols´), passez en Parquet, ou utilisez **DuckDB** et **Polars** : ils traitent des fichiers plus gros que la mémoire, sans serveur.

>+ Pas de boucle sur un tableau. Regarder avant de modéliser. ´loc´ pour modifier, ´validate´ pour joindre.
` },
  ]);
})();
