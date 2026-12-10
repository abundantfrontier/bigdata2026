# Tuesday workshop handout

**Costa Rica Big Data School · From Tokens to Inference**

Start wid a **blank Python notebook**. Use di same kernel fi all four challenge. Copy every Python starter block inna im own notebook cell an run it. Paste di plain-text challenge prompt dem inna yu **coding assistant**, den run di code it gi yu inna a new notebook cell. If di assistant cyaan see di notebook, put di starter cell or di earlier function weh it need wid yu prompt. Keep di variable an function name dem weh deh inna di prompt dem so later cell can use dem again.

If a import fail, run dis wan time inna a notebook code cell, den try di import again. If yu workshop kernel have dese package dem aready, start wid Cell A.

```python
%pip install numpy networkx scikit-learn
```

## Catch up pon Monday inna five minute

Di toy model start wid **“Volcanoes release ash.”** Di wrapper mark di user an di assistant turn dem. Di tokenizer apply two merge rule fi mek `ash` from `a`, `s`, an `h`, den gi it ID `15`. Di ID pick embedding row `[1, 1]`. Attention mix information from di token row dem, di output layer score di candidate token dem, an greedy decoding add `ash` an den di stop marker `[END]`.

- **Token ID.** A whole number weh pick a row. Di gap between ID dem no measure how dem similar.
- **Token embedding.** A vector inna a model lookup table. Wid `V` token an `D` coordinate fi every row, di table have `V × D` entry.
- **Text embedding.** A vector weh wi work out fi a piece a text, like a graph node description or a question. Inna tideh graph lab, yu use vector weh wi gi yu so every team can check di same ranking.
- **Training an inference.** Training compare prediction wid target an use gradient fi update di weight dem. Inference use di weight dem weh come out fi work out a output. Fi next-token prediction, di loss fi wan position a `−ln P(observed token)`. Tuesday classifier use mean squared error instead.

Yu can start di Tuesday exercise dem from di code below.

## Cell A · Build di directed graph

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

Every tuple gi a subject, a edge label, an a object. Fi example, `("ash", "feeds", "soil")` a a directed edge from ash to soil wid di label `feeds`. Di graph simple relation dem a workshop example.

## Cell B · Set up di node an query vector dem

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

**Setup check** — `7 (7, 3) 7` mean seven name, a matrix wid seven row an tree coordinate fi every row, an seven directed edge. `names[i]` tell yu wich node deh inna `vecs[i]`. Di query vector dem stand fi “What does a volcano make?”, “What do plants grow in?”, an “Which living things eat plants?”, inna dat order.

## Challenge 1 · Rank di graph node dem

Paste inna yu coding assistant afta yu run Cell A an B.

```text
Continue in the same notebook after running starter Cells A and B. Use the existing names and vecs. Write search_nodes(query_vec, names, vecs, k=3). Compute cosine similarity between the query and every row of vecs as the dot product divided by the product of the two vector norms. Return the k node names in descending score order. Run the function for q_volcano, q_grow, and q_eat. Keep search_nodes for Challenge 2.
```

| Query | Di top tree yu shoulda get, inna order |
| --- | --- |
| `q_volcano` | `lava`, `Volcanoes`, `ash` |
| `q_grow` | `soil`, `rock`, `plants` |
| `q_eat` | `animals`, `plants`, `soil` |

**Talk bout it** — Why it matter fi divide by both vector length? By hand, compare `[3, 4]` to `[4, 3]` an den to `[-4, 3]`. Di cosine dem yu shoulda get a `0.96` an `0.0`.

## Challenge 2 · Read di fact dem round a hit

```text
Reuse G, names, vecs, and search_nodes. Write evidence_for(G, query_vec, names, vecs). Get the top hit with k=1. Form a set containing that hit and its immediate predecessors and successors. Read the directed edges in the induced subgraph. Return the hit and sorted fact strings made from each edge’s subject, label, and object. Run it on q_grow.
```

**Check** — Di hit fi `q_grow` a `soil`. Di sorted fact dem a `ash feeds soil.`, `rock becomes soil.`, an `soil feeds plants.` Keep `evidence_for` fi di team rehearsal.

**Check retrieval an evidence separate.** Fi di tree query, count if a node weh yu expect show up inna di top tree: `lava` or `ash`, den `soil`, den `animals`. Di starter gi **3/3**. Den read di fact dem weh come back an decide if every wan a dem support di answer yu woulda gi. Fi example, “soil feeds plants” support di exact wording “What do plants grow in?”

## Cell C · Load di labeled text dem

Run dis inna di same notebook. Label `1` mean **volcano** an label `0` mean **coffee**.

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

## Challenge 3 · Freeze di split an di baseline

```text
Use texts and labels from Cell C. Shuffle paired indices with np.random.default_rng(0).permutation(len(texts)). Use the first 10 indices for test and the rest for train. Save X_train, y_train, X_test, and y_test. Fit TfidfVectorizer(stop_words="english") on X_train only. Transform both splits into dense arrays F_train and F_test. Set baseline to the training-majority label's accuracy on y_test. Print the split sizes, feature matrix shapes, and baseline. Keep all variables for Challenge 4.
```

**Check** — 30 training text, 10 test text, an none a dem deh inna both. `F_train.shape` a `(30, 80)`, `F_test.shape` a `(10, 80)`, an `baseline` a **0.40** (4 outa 10). Wen yu fit di vectorizer pon di training text dem, it fix di vocabulary an di weight dem before di test.

## Cell D · Load di NumPy training helper

Run dis cell before Challenge 4. Find di forward pass, di gradient, an di weight update dem.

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

## Challenge 4 · Fit a network an look pon a error

```text
Use train_net from Cell D and reuse F_train, y_train, F_test, y_test, X_test, and baseline from Challenge 3. Train only on F_train and y_train with hidden=4, lr=2.0, steps=1000, seed=0. Use the returned predict function to save test probabilities as probs. Save pred using class 1 only when p > 0.5 and class 0 otherwise. Save test accuracy as accuracy. Report correct out of 10 for the model and the baseline, and print one misclassified text with its true label and predicted label.
```

**Reference check** — Di model score **9/10** against **4/10** fi di baseline. It put “Volcanoes make new soil from ash.” as coffee (predicted `0`, true `1`). Wat more labeled example woulda help yu test yu explanation fi dat error?

## Bring dis to Wednesday

Save yu notebook an keep a graph weh yu can open again. Yu can use di volcano graph from Cell A as di share map if yu miss Monday.

1. Pick wan question an write down wan weak or missing hit from yu retrieval run.
2. Pick a short passage. Gi it a source ID weh no change an mark wan directed fact wid a quote weh yu copy exact from di passage.
3. Write dem down togedda inna a Markdown cell. Use di example below if yu team no have a passage yet.

```text
Source ID: P01
Passage: Volcanoes release ash. Ash settles on soil.
Question: What does ash settle on?
Expected directed fact: ash → settles_on → soil
Exact quote: Ash settles on soil.
Possible retrieval gap: Tuesday's graph has "ash feeds soil",
which does not establish what ash settles on.
```

Pon Wednesday yu wi work out a masked attention row, sample di next token, an use a local model fi propose graph edge from passage dem. Yu wi check every edge weh it propose against im source before yu add it to yu graph.

[Tuesday workshop slide dem](materials/day2/d2-tuesday-workshop.pdf)
