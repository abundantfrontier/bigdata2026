# Tuesday workshop handout

**Costa Rica Big Data School · From Tokens to Inference**

Start with a **blank Python notebook**. Use the same kernel for all four challenges. Copy each Python starter block into its own notebook cell and run it. Paste the plain-text challenge prompts into your **coding assistant**, then run the code it gives you in a new notebook cell. If the assistant cannot see the notebook, include the relevant starter cell or earlier function with your prompt. Keep the variable and function names in the prompts so later cells can reuse them.

If an import fails, run this once in a notebook code cell, then retry the import. If your workshop kernel already has these packages, start with Cell A.

```python
%pip install numpy networkx scikit-learn
```

## Catch up on Monday in five minutes

The toy model began with **“Volcanoes release ash.”** The wrapper marked the user and assistant turns. The tokenizer applied two merge rules to make `ash` from `a`, `s`, and `h`, then assigned it ID `15`. The ID selected embedding row `[1, 1]`. Attention mixed information from the token rows, the output layer scored candidate tokens, and greedy decoding appended `ash` followed by the stop marker `[END]`.

- **Token ID.** An integer that selects a row. The gap between IDs does not measure similarity.
- **Token embedding.** A vector in a model's lookup table. With `V` tokens and `D` coordinates per row, the table has `V × D` entries.
- **Text embedding.** A vector computed for a piece of text, such as a graph node description or a question. In today's graph lab, you use supplied vectors so every team can check the same ranking.
- **Training and inference.** Training compares predictions with targets and uses gradients to update weights. Inference uses the resulting weights to compute an output. For next-token prediction, the loss for one position is `−ln P(observed token)`. Tuesday's classifier uses mean squared error instead.

You can start the Tuesday exercises from the code below.

## Cell A · Build the directed graph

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

Each tuple gives a subject, an edge label, and an object. For example, `("ash", "feeds", "soil")` is a directed edge from ash to soil with the label `feeds`. The graph's simplified relations are workshop examples.

## Cell B · Set up the node and query vectors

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

**Setup check** — `7 (7, 3) 7` means seven names, a matrix with seven rows and three coordinates per row, and seven directed edges. `names[i]` identifies the node in `vecs[i]`. The query vectors represent “What does a volcano make?”, “What do plants grow in?”, and “Which living things eat plants?”, respectively.

## Challenge 1 · Rank the graph nodes

Paste into your coding assistant after running Cells A and B.

```text
Continue in the same notebook after running starter Cells A and B. Use the existing names and vecs. Write search_nodes(query_vec, names, vecs, k=3). Compute cosine similarity between the query and every row of vecs as the dot product divided by the product of the two vector norms. Return the k node names in descending score order. Run the function for q_volcano, q_grow, and q_eat. Keep search_nodes for Challenge 2.
```

| Query | Expected top three, in order |
| --- | --- |
| `q_volcano` | `lava`, `Volcanoes`, `ash` |
| `q_grow` | `soil`, `rock`, `plants` |
| `q_eat` | `animals`, `plants`, `soil` |

**Discuss** — Why does dividing by both vector lengths matter? By hand, compare `[3, 4]` to `[4, 3]` and then to `[-4, 3]`. The expected cosines are `0.96` and `0.0`.

## Challenge 2 · Read the facts around a hit

```text
Reuse G, names, vecs, and search_nodes. Write evidence_for(G, query_vec, names, vecs). Get the top hit with k=1. Form a set containing that hit and its immediate predecessors and successors. Read the directed edges in the induced subgraph. Return the hit and sorted fact strings made from each edge’s subject, label, and object. Run it on q_grow.
```

**Check** — The hit for `q_grow` is `soil`. The sorted facts are `ash feeds soil.`, `rock becomes soil.`, and `soil feeds plants.` Keep `evidence_for` for team rehearsal.

**Check retrieval and evidence separately.** For the three queries, count whether an expected node appeared in the top three: `lava` or `ash`, then `soil`, then `animals`. The starter gives **3/3**. Then read the returned facts and decide whether they each support the answer you would give. For example, does “soil feeds plants” support the exact wording “What do plants grow in?”

## Cell C · Load the labeled texts

Run this in the same notebook. Label `1` means **volcano** and label `0` means **coffee**.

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

## Challenge 3 · Freeze the split and baseline

```text
Use texts and labels from Cell C. Shuffle paired indices with np.random.default_rng(0).permutation(len(texts)). Use the first 10 indices for test and the rest for train. Save X_train, y_train, X_test, and y_test. Fit TfidfVectorizer(stop_words="english") on X_train only. Transform both splits into dense arrays F_train and F_test. Set baseline to the training-majority label's accuracy on y_test. Print the split sizes, feature matrix shapes, and baseline. Keep all variables for Challenge 4.
```

**Check** — 30 training texts, 10 test texts, and no overlap. `F_train.shape` is `(30, 80)`, `F_test.shape` is `(10, 80)`, and `baseline` is **0.40** (4 out of 10). Fitting the vectorizer on training texts fixes the vocabulary and weights before the test.

## Cell D · Load the NumPy training helper

Run this cell before Challenge 4. Find the forward pass, the gradient, and the weight updates.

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

## Challenge 4 · Fit a network and inspect an error

```text
Use train_net from Cell D and reuse F_train, y_train, F_test, y_test, X_test, and baseline from Challenge 3. Train only on F_train and y_train with hidden=4, lr=2.0, steps=1000, seed=0. Use the returned predict function to save test probabilities as probs. Save pred using class 1 only when p > 0.5 and class 0 otherwise. Save test accuracy as accuracy. Report correct out of 10 for the model and the baseline, and print one misclassified text with its true label and predicted label.
```

**Reference check** — The model scores **9/10** against **4/10** for the baseline. It classifies “Volcanoes make new soil from ash.” as coffee (predicted `0`, true `1`). What additional labeled examples would help you test your explanation for that error?

## Bring this to Wednesday

Save your notebook and keep a graph you can reopen. You can use the volcano graph from Cell A as the shared map if you missed Monday.

1. Choose one question and record one weak or missing hit from your retrieval run.
2. Choose a short passage. Give it a stable source ID and mark one directed fact with a quote copied exactly from the passage.
3. Record these together in a Markdown cell. Use the example below if your team does not have a passage yet.

```text
Source ID: P01
Passage: Volcanoes release ash. Ash settles on soil.
Question: What does ash settle on?
Expected directed fact: ash → settles_on → soil
Exact quote: Ash settles on soil.
Possible retrieval gap: Tuesday's graph has "ash feeds soil",
which does not establish what ash settles on.
```

On Wednesday you will compute a masked attention row, sample the next token, and use a local model to propose graph edges from passages. You will review each proposed edge against its source before adding it to your graph.

[Tuesday workshop slides](materials/day2/d2-tuesday-workshop.pdf)
