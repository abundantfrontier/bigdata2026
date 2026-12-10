# Document de l'atelier du mardi

**Costa Rica Big Data School · From Tokens to Inference**

Commencez avec un **notebook Python vierge**. Utilisez le même noyau pour les quatre défis. Copiez chaque bloc Python de départ dans sa propre cellule du notebook et exécutez-le. Collez les prompts des défis, en texte brut, dans votre **assistant de programmation**, puis exécutez le code qu'il vous donne dans une nouvelle cellule du notebook. Si l'assistant ne peut pas voir le notebook, joignez à votre prompt la cellule de départ ou la fonction précédente utile. Gardez les noms de variables et de fonctions des prompts pour que les cellules suivantes puissent les réutiliser.

Si un import échoue, exécutez ceci une fois dans une cellule de code du notebook, puis relancez l'import. Si le noyau de votre atelier a déjà ces paquets, commencez par la cellule A.

```python
%pip install numpy networkx scikit-learn
```

## Rattraper lundi en cinq minutes

Le modèle jouet est parti de **« Volcanoes release ash. »** L'enveloppe a marqué les tours de l'utilisateur et de l'assistant. Le tokeniseur a appliqué deux règles de fusion pour former `ash` à partir de `a`, `s` et `h`, puis lui a attribué l'ID `15`. L'ID a sélectionné la ligne d'embedding `[1, 1]`. L'attention a mélangé l'information des lignes de token, la couche de sortie a attribué un score aux tokens candidats, et le décodage glouton a ajouté `ash` suivi du marqueur d'arrêt `[END]`.

- **ID de token.** Un entier qui sélectionne une ligne. L'écart entre deux ID ne mesure pas la similarité.
- **Embedding de token.** Un vecteur dans la table de correspondance d'un modèle. Avec `V` tokens et `D` coordonnées par ligne, la table compte `V × D` entrées.
- **Embedding de texte.** Un vecteur calculé pour un morceau de texte, comme la description d'un nœud du graphe ou une question. Dans l'atelier sur les graphes d'aujourd'hui, vous utilisez des vecteurs fournis pour que chaque équipe puisse vérifier le même classement.
- **Entraînement et inférence.** L'entraînement compare les prédictions aux cibles et utilise les gradients pour mettre à jour les poids. L'inférence utilise les poids obtenus pour calculer une sortie. Pour la prédiction du token suivant, la perte pour une position est `−ln P(observed token)`. Le classifieur de mardi utilise plutôt l'erreur quadratique moyenne.

Vous pouvez commencer les exercices de mardi à partir du code ci-dessous.

## Cellule A · Construire le graphe orienté

```python
import numpy as np
import networkx as nx

facts = [
    ("Volcanoes", "make", "ash"),
    ("Volcanoes", "make", "lava"),
    ("ash", "feeds", "soil"),
    ("lava", "cools into", "rock"),
    ("rock", "becomes", "soil"),
    ("soil", "feeds", "plants"),
    ("plants", "feed", "animals"),
]
G = nx.DiGraph()
for subject, relation, obj in facts:
    G.add_edge(subject, obj, label=relation)
```

Chaque tuple donne un sujet, une étiquette d'arête et un objet. Par exemple, `("ash", "feeds", "soil")` est une arête orientée de ash vers soil avec l'étiquette `feeds`. Les relations simplifiées du graphe sont des exemples pour l'atelier.

## Cellule B · Préparer les vecteurs des nœuds et des requêtes

```python
node_vectors = {
    "Volcanoes": [0.9, 0.1, 0.0],
    "ash":       [0.7, 0.5, 0.0],
    "lava":      [0.8, 0.2, 0.0],
    "soil":      [0.1, 0.9, 0.2],
    "rock":      [0.3, 0.7, 0.0],
    "plants":    [0.0, 0.4, 0.9],
    "animals":   [0.0, 0.1, 1.0],
}
names = list(node_vectors)
vecs = np.array(list(node_vectors.values()))
q_volcano = [0.85, 0.25, 0.0]
q_grow = [0.0, 0.8, 0.4]
q_eat = [0.0, 0.2, 0.95]
print(len(names), vecs.shape, len(G.edges))
```

**Vérification de la préparation** — `7 (7, 3) 7` signifie sept noms, une matrice de sept lignes avec trois coordonnées par ligne, et sept arêtes orientées. `names[i]` identifie le nœud de `vecs[i]`. Les vecteurs de requête représentent respectivement « What does a volcano make? », « What do plants grow in? » et « Which living things eat plants? ».

## Défi 1 · Classer les nœuds du graphe

Collez dans votre assistant de programmation après avoir exécuté les cellules A et B.

```text
Continue in the same notebook after running starter Cells A and B. Use the existing names and vecs. Write search_nodes(query_vec, names, vecs, k=3). Compute cosine similarity between the query and every row of vecs as the dot product divided by the product of the two vector norms. Return the k node names in descending score order. Run the function for q_volcano, q_grow, and q_eat. Keep search_nodes for Challenge 2.
```

| Requête | Trois premiers attendus, dans l'ordre |
| --- | --- |
| `q_volcano` | `lava`, `Volcanoes`, `ash` |
| `q_grow` | `soil`, `rock`, `plants` |
| `q_eat` | `animals`, `plants`, `soil` |

**Discussion** — Pourquoi est-il important de diviser par la longueur des deux vecteurs ? À la main, comparez `[3, 4]` à `[4, 3]`, puis à `[-4, 3]`. Les cosinus attendus sont `0.96` et `0.0`.

## Défi 2 · Lire les faits autour d'un résultat

```text
Reuse G, names, vecs, and search_nodes. Write evidence_for(G, query_vec, names, vecs). Get the top hit with k=1. Form a set containing that hit and its immediate predecessors and successors. Read the directed edges in the induced subgraph. Return the hit and sorted fact strings made from each edge’s subject, label, and object. Run it on q_grow.
```

**Vérification** — Le résultat pour `q_grow` est `soil`. Les faits triés sont `ash feeds soil.`, `rock becomes soil.` et `soil feeds plants.` Gardez `evidence_for` pour la répétition en équipe.

**Vérifiez séparément la recherche et les preuves.** Pour les trois requêtes, comptez si un nœud attendu est apparu parmi les trois premiers : `lava` ou `ash`, puis `soil`, puis `animals`. La cellule de départ donne **3/3**. Lisez ensuite les faits renvoyés et décidez si chacun appuie la réponse que vous donneriez. Par exemple, « soil feeds plants » appuie-t-il la formulation exacte « What do plants grow in? » ?

## Cellule C · Charger les textes étiquetés

Exécutez ceci dans le même notebook. L'étiquette `1` signifie **volcan** et l'étiquette `0` signifie **café**.

```python
from sklearn.feature_extraction.text import TfidfVectorizer

volcano = ["The volcano is tall and green.", "Hot lava runs down the mountain.",
           "Ash from the volcano covers the town.", "The ground shakes before an eruption.",
           "Volcanoes make new soil from ash.", "Scientists measure the heat of the crater.",
           "The crater has steam and smoke.", "Lava cools into black rock.",
           "The last eruption was many years ago.", "A volcano can sleep for a long time.",
           "Smoke rises from the top of the mountain.", "The eruption sent ash into the sky.",
           "Rock and lava come out of the crater.", "People watch the volcano from far away.",
           "The volcano makes the ground rich.", "Tourists hike near the old lava flow.",
           "The mountain is an active volcano.", "Earthquakes can warn us about a volcano.",
           "Farmers use the rich soil near the volcano.", "The farm is on volcanic soil."]

coffee = ["The farm grows coffee on the hills.", "Farmers pick red coffee beans by hand.",
          "Coffee plants need rain and shade.", "The beans dry in the sun.",
          "A cup of coffee is hot and strong.", "The market sells fresh coffee.",
          "Workers roast the beans in big machines.", "Coffee farms export beans to many countries.",
          "The harvest starts when the beans turn red.", "Many families work on the coffee harvest.",
          "Good coffee needs the right soil and rain.", "The coffee is sold at the village market.",
          "Farmers drink coffee before work.", "Shade trees protect the coffee plants.",
          "The beans are washed and dried.", "A small farm can make good coffee.",
          "Coffee prices change every year.", "The farmer sells the beans to a buyer.",
          "Coffee grows well near the volcano.", "Rich soil helps the coffee plants."]
texts = volcano + coffee
labels = [1] * len(volcano) + [0] * len(coffee)
```

## Défi 3 · Figer la séparation et la référence

```text
Use texts and labels from Cell C. Shuffle paired indices with np.random.default_rng(0).permutation(len(texts)). Use the first 10 indices for test and the rest for train. Save X_train, y_train, X_test, and y_test. Fit TfidfVectorizer(stop_words="english") on X_train only. Transform both splits into dense arrays F_train and F_test. Set baseline to the training-majority label's accuracy on y_test. Print the split sizes, feature matrix shapes, and baseline. Keep all variables for Challenge 4.
```

**Vérification** — 30 textes d'entraînement, 10 textes de test et aucun chevauchement. `F_train.shape` vaut `(30, 80)`, `F_test.shape` vaut `(10, 80)` et `baseline` vaut **0.40** (4 sur 10). Ajuster le vectoriseur sur les textes d'entraînement fixe le vocabulaire et les poids avant le test.

## Cellule D · Charger la fonction d'entraînement NumPy

Exécutez cette cellule avant le défi 4. Repérez la passe avant, le gradient et les mises à jour des poids.

```python
def train_net(X, y, hidden, lr, steps, seed):
    rng = np.random.default_rng(seed)
    y = np.asarray(y, dtype=float).reshape(-1, 1)
    W1 = rng.normal(0, 1, (X.shape[1], hidden))
    b1 = np.zeros((1, hidden))
    W2 = rng.normal(0, 1, (hidden, 1))
    b2 = np.zeros((1, 1))

    def sigmoid(z):
        return 1 / (1 + np.exp(-z))

    for _ in range(steps):
        h = sigmoid(X @ W1 + b1)
        p = sigmoid(h @ W2 + b2)

        # Backpropagate the mean squared error gradient.
        dz2 = 2 * (p - y) / len(X) * p * (1 - p)
        dz1 = (dz2 @ W2.T) * h * (1 - h)

        W2 -= lr * (h.T @ dz2)
        b2 -= lr * dz2.sum(axis=0, keepdims=True)
        W1 -= lr * (X.T @ dz1)
        b1 -= lr * dz1.sum(axis=0, keepdims=True)

    def predict(X_new):
        h = sigmoid(X_new @ W1 + b1)
        return sigmoid(h @ W2 + b2).ravel()

    return predict
```

## Défi 4 · Ajuster un réseau et examiner une erreur

```text
Use train_net from Cell D and reuse F_train, y_train, F_test, y_test, X_test, and baseline from Challenge 3. Train only on F_train and y_train with hidden=4, lr=2.0, steps=1000, seed=0. Use the returned predict function to save test probabilities as probs. Save pred using class 1 only when p > 0.5 and class 0 otherwise. Save test accuracy as accuracy. Report correct out of 10 for the model and the baseline, and print one misclassified text with its true label and predicted label.
```

**Vérification de référence** — Le modèle obtient **9/10** contre **4/10** pour la référence. Il classe « Volcanoes make new soil from ash. » comme café (prédit `0`, vrai `1`). Quels exemples étiquetés supplémentaires vous aideraient à tester votre explication de cette erreur ?

## À apporter mercredi

Enregistrez votre notebook et gardez un graphe que vous pouvez rouvrir. Vous pouvez utiliser le graphe des volcans de la cellule A comme carte commune si vous avez manqué lundi.

1. Choisissez une question et notez un résultat faible ou manquant de votre recherche.
2. Choisissez un court passage. Donnez-lui un identifiant de source stable et marquez un fait orienté avec une citation copiée exactement du passage.
3. Notez tout cela ensemble dans une cellule Markdown. Utilisez l'exemple ci-dessous si votre équipe n'a pas encore de passage.

```text
Source ID: P01
Passage: Volcanoes release ash. Ash settles on soil.
Question: What does ash settle on?
Expected directed fact: ash → settles_on → soil
Exact quote: Ash settles on soil.
Possible retrieval gap: Tuesday's graph has "ash feeds soil",
which does not establish what ash settles on.
```

Mercredi, vous calculerez une ligne d'attention masquée, échantillonnerez le token suivant et utiliserez un modèle local pour proposer des arêtes du graphe à partir de passages. Vous vérifierez chaque arête proposée par rapport à sa source avant de l'ajouter à votre graphe.

[Diapositives de l'atelier du mardi](materials/day2/d2-tuesday-workshop.pdf)
