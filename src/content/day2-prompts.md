# Tuesday coding assistant challenges

Costa Rica Big Data School · From Tokens to Inference

Keep one notebook per session. Run the indicated starter cell, predict what should happen, and paste the prompt into your coding assistant. If the assistant cannot see the notebook, paste the relevant starter data or earlier function too. Ask for one runnable cell. Check the output and bring one line to the group discussion.

## Lecture 1 · From Symbols to Meaning

Before Challenge 1, import NumPy.

```python
import numpy as np
```

### Challenge 1 · Measure cosine similarity

```text
Write cosine(a, b) in NumPy for two nonzero vectors. Return their dot product divided by the product of their lengths. Test [3, 4] against [4, 3], [-4, 3], and [-3, -4]. Keep cosine for the next exercises.
```

**Check** 0.96, then 0.0, then -1.0

**Discuss** Why does dividing by both lengths matter?

Run the toy vector cell before Challenges 2 and 3.

```python
# dimensions: animal, vehicle, royal, male, person
W = {"cat": [0.9, 0, 0, 0.1, 0], "kitten": [0.8, 0, 0, 0, 0],
     "dog": [0.9, 0, 0, 0.3, 0], "puppy": [0.8, 0, 0, 0.2, 0],
     "car": [0, 0.9, 0, 0, 0], "truck": [0, 0.8, 0, 0.2, 0], "bus": [0, 0.8, 0, 0, 0],
     "man": [0, 0, 0, 1, 1], "woman": [0, 0, 0, -1, 1],
     "king": [0, 0, 1, 1, 1], "queen": [0, 0, 1, -1, 1]}
```

### Challenge 2 · Find the nearest word

```text
Use cosine from Challenge 1 and the starter dictionary W. Write nearest(word, k=2) to rank all other words by cosine similarity and return the best k names. Break ties in dictionary order. Test nearest("cat", 2), nearest("car", 2), and nearest("king", 1).
```

**Check** ['kitten', 'puppy'], then ['bus', 'truck'], then ['man']

**Discuss** Why exclude the query word before ranking?

### Challenge 3 · Solve a word analogy

```text
Reuse W and cosine. Write analogy(a, b, c). Build the target as W[b] − W[a] + W[c] with NumPy arrays. Rank the remaining words by cosine similarity, excluding a, b, and c. Test ("man", "king", "woman") and ("king", "man", "queen").
```

**Check** queen, then woman

**Discuss** What changes when the order of a and b is reversed?

Before Challenge 4, reuse the workshop sentence model from class. The workshop notebook supplies EMBED_MODEL.

```python
from sentence_transformers import SentenceTransformer

sentences = [
    "I bought a car.", "I purchased an automobile.",
    "The cat sat on the mat.", "A kitten rested on the rug.",
    "The car is parked outside.",
]
model = SentenceTransformer(EMBED_MODEL)
```

Use your own ten domain sentences and three questions. Write what you expect to find before running the search.

### Challenge 4 · Find a failure in sentence search

```text
Use model and sentences from the embedding demo. Add 10 domain sentences and re-encode the full list. Define ask(question, k=3) to embed a question with the same model and return the top sentences and scores. Run three queries and label each set of hits as useful, partial, or misleading.
```

**Check** The embedding matrix has one row per extended sentence. Read and label the three sets of hits.

**Discuss** Can you find a high-scoring result that fails to answer the question?

Before Challenge 5, use the synthetic aliases in this fixture.

```python
names = ["Arenal", "Arenal Volcano", "the volcano", "eruption", "eruptions", "ash"]
vecs = np.array([[0.90, 0.10, 0.00], [0.95, 0.15, 0.00], [0.85, 0.20, 0.10],
                 [0.10, 0.90, 0.20], [0.12, 0.88, 0.20], [0.00, 0.20, 0.95]])
```

### Challenge 5 · Group candidate aliases

```text
Use the alias names and vectors from the handout and cosine from Challenge 1. Write group_names(names, vecs, threshold=0.95). In input order, put each name in the first group whose first member meets the threshold, or start a new group. Return groups of names.
```

**Check** [['Arenal', 'Arenal Volcano', 'the volcano'], ['eruption', 'eruptions'], ['ash']]

**Discuss** Which of the suggested aliases need context before you merge anything?

## Lecture 2 · How a Network Learns

Before Challenge 1, import NumPy.

```python
import numpy as np
```

### Challenge 1 · Model one neuron

```text
Write neuron(x, w, b) using NumPy. Take the dot product, add b, then apply sigmoid. Run it with ([2, 3], [0.5, -1], 1) and ([0, 0], [1, 1], 0). Print both outputs and identify where the bias is added.
```

**Check** 0.2689, then 0.5

**Discuss** How does a bias change the output when both inputs are zero?

### Challenge 2 · Count the parameters

```text
Write count_params(sizes) for a fully connected network. Each adjacent pair of layer sizes gives one weight per connection and one bias per output unit. Return the total. Test [2, 3, 1], [4, 8, 8, 1], and [784, 128, 10].
```

**Check** 13, then 121, then 101770

**Discuss** Which layer contributes most to the count in the largest example?

### Challenge 3 · Measure two losses

```text
Write mse(pred, target), the mean squared difference, and next_token_loss(p_correct), the negative natural log of the correct token probability. Print mse([0.9, 0.5, 0.1], [1, 1, 1]) and the next-token losses at 0.9 and 0.1.
```

**Check** 0.3567, then 0.1054, then 2.3026

**Discuss** How does each loss respond when the model gives the right answer a higher probability?

### Challenge 4 · Try different learning rates

```text
Write descend(lr, steps, w=0.0). At each step, update w by subtracting lr times 2 * (w - 3), the slope of (w - 3) ** 2. Return the final w. Test (0.1, 5), (0.1, 50), (1.1, 5), and (0.5, 1), in that order.
```

**Check** 2.017, then 3.0, then 10.46, then 3.0

**Discuss** Why does a learning rate of 1.1 overshoot and move farther away?

For Challenge 5, keep the live-coding cells for the seeded data, forward pass, gradients, and updates. Copy them below if needed.

```python
import numpy as np
rng = np.random.default_rng(0)



# Hours studied and hours slept, scaled 0 to 1. Pass if the total is high.
X = rng.random((300, 2))
y = ((X[:, 0] + X[:, 1]) > 1.0).astype(float).reshape(-1, 1)
X_train, y_train = X[:240], y[:240]
X_test, y_test = X[240:], y[240:]



# Weights: 2 inputs -> 3 hidden neurons -> 1 output
W1 = rng.normal(0, 1, (2, 3)); b1 = np.zeros((1, 3))
W2 = rng.normal(0, 1, (3, 1)); b2 = np.zeros((1, 1))

def sigmoid(z):
    return 1 / (1 + np.exp(-z))



def forward(X):
    h = sigmoid(X @ W1 + b1)      # hidden layer
    p = sigmoid(h @ W2 + b2)      # output: the guess
    return h, p


h, p = forward(X_train)
loss = np.mean((p - y_train) ** 2)
print(loss)

def backward(h, p, X, y):
    dz2 = 2 * (p - y) / len(X) * p * (1 - p)
    dW2 = h.T @ dz2
    db2 = dz2.sum(axis=0, keepdims=True)
    dz1 = (dz2 @ W2.T) * h * (1 - h)
    dW1 = X.T @ dz1
    db1 = dz1.sum(axis=0, keepdims=True)
    return dW1, db1, dW2, db2

lr = 2.0



for step in range(3001):
    h, p = forward(X_train)
    loss = np.mean((p - y_train) ** 2)
    dW1, db1, dW2, db2 = backward(h, p, X_train, y_train)


    W1 -= lr * dW1; b1 -= lr * db1       # move each weight downhill
    W2 -= lr * dW2; b2 -= lr * db2


    if step % 500 == 0:
        print(step, round(float(loss), 4))
```

### Challenge 5 · Vary one training setting

```text
Wrap the live-coding helpers in train(hidden, lr, steps). Recreate the seed-0 data, split, and initial weights on each run. Return final train loss and held-out accuracy. Start with (3, 2.0, 3001), then vary one setting at a time using the grids in the check.
```

**Check** Report final train loss and held-out accuracy. Try hidden 1, 3, 8 · lr 0.1, 2.0, 200 · steps 100, 500, 3001.

**Discuss** How does restarting each run make the comparison fair?

Use these arrays for Challenge 6. Keep your forward and backward functions from live coding.

```python
X = np.array([[0, 0], [0, 1], [1, 0], [1, 1]], dtype=float)
y = np.array([[0], [1], [1], [0]], dtype=float)
```

### Challenge 6 · Train the network on XOR

```text
Reuse the forward pass and gradients. Train on [[0,0],[0,1],[1,0],[1,1]] with labels [0,1,1,0]. Reinitialize each run with seed 0. Use 10,001 updates at learning rate 2.0. Compare one, two, and four hidden neurons and print the probabilities and classes.
```

**Check** Target classes are [0, 1, 1, 0]. Compare the three widths with seed 0.

**Discuss** Why is a single decision boundary insufficient for XOR?

## Build block 1 · Semantic Search for Your Graph

Run the toy graph before Challenge 1.

```python
import numpy as np
import networkx as nx

facts = [("Volcanoes", "make", "ash"), ("Volcanoes", "make", "lava"),
         ("ash", "feeds", "soil"), ("lava", "cools into", "rock"),
         ("rock", "becomes", "soil"), ("soil", "feeds", "plants"),
         ("plants", "feed", "animals")]



def build_graph(facts):
    G = nx.DiGraph()
    for subject, relation, obj in facts:
        G.add_edge(subject, obj, label=relation)
    return G


G = build_graph(facts)
```

### Challenge 1 · Turn a node into text

```text
Use the directed starter graph G. Write node_text(G, node). Start with the node name and a period. Add one sentence per incoming or outgoing edge, in G.edges(data=True) order. Preserve subject, edge label, and object. Print the results for soil and animals.
```

**Check** soil. ash feeds soil. soil feeds plants. rock becomes soil.  
animals. plants feed animals.

**Discuss** What information does the full node text add to an embedding?

Use these checked toy vectors for Challenges 2–4. The node order matches the rows.

```python
names = list(G.nodes)
vecs = np.array([[0.9, 0.1, 0.0],    # Volcanoes
                 [0.7, 0.5, 0.0],    # ash
                 [0.8, 0.2, 0.0],    # lava
                 [0.1, 0.9, 0.2],    # soil
                 [0.3, 0.7, 0.0],    # rock
                 [0.0, 0.4, 0.9],    # plants
                 [0.0, 0.1, 1.0]])   # animals


q_volcano = [0.85, 0.25, 0.0]       # What does a volcano make?
q_grow = [0.0, 0.8, 0.4]            # What do plants grow in?
q_eat = [0.0, 0.2, 0.95]            # Which living things eat plants?
```

### Challenge 2 · Search the node vectors

```text
Use the toy names and vecs, with rows in the same order. Write search_nodes(query_vec, names, vecs, k=3). Score the query against every node with cosine similarity and return the k highest-scoring names. Test q_volcano, q_grow, and q_eat.
```

**Check** ['lava', 'Volcanoes', 'ash'], then ['soil', 'rock', 'plants'], then ['animals', 'plants', 'soil']

**Discuss** What goes wrong if you sort the names without sorting their vectors?

### Challenge 3 · Expand to neighboring nodes

```text
Write expand(G, node, hops=1). Traverse incoming and outgoing edges and include the starting node. Return all names within hops steps in sorted order. Test soil at one and two hops. Keep the original graph directed for reporting facts.
```

**Check** ['ash', 'plants', 'rock', 'soil'], then ['Volcanoes', 'animals', 'ash', 'lava', 'plants', 'rock', 'soil']

**Discuss** Why explore both directions while keeping the original direction of each fact?

### Challenge 4 · Return supporting graph facts

```text
Write answer(G, query_vec, names, vecs) using search_nodes and expand. Find the top node and its one-hop neighborhood. Return the top name and sorted fact sentences for edges whose two endpoints are in that neighborhood. Test the three starter queries.
```

**Check** lava ['Volcanoes make lava.', 'lava cools into rock.']  
soil ['ash feeds soil.', 'rock becomes soil.', 'soil feeds plants.']  
animals ['plants feed animals.']

**Discuss** Which facts disappear if you only look at the top node’s outgoing edges?

For your own graph, run this after loading the graph and workshop sentence model. Embed each question with the same model and pass its vector, node_names, and node_vecs to your functions.

```python
node_names = list(G.nodes)
texts = [node_text(G, node) for node in node_names]
node_vecs = model.encode(texts, normalize_embeddings=True)

print(node_vecs.shape)    # one row for every node name
```

## Build block 2 · Train a Small Model on Your Data

Run the 40-sentence dataset before Challenge 1. Label 1 means volcano and label 0 means coffee.

```python
import numpy as np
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

### Challenge 1 · Split the labeled examples

```text
Use texts and labels from the starter. Write train_test_split(texts, labels, test_fraction=0.25, seed=0). Use np.random.default_rng(seed).permutation to shuffle row indices. Use the first quarter for test and the rest for train. Return X_train, y_train, X_test, y_test in that order.
```

**Check** 30 10, then 0

**Discuss** Why must a text and its label move together when you shuffle?

### Challenge 2 · Score the majority baseline

```text
Write baseline_accuracy(y_train, y_test). Choose the majority label from training, breaking ties with the smaller label. Score the fraction of test labels that match it. Check the toy inputs [1,1,1,0] and [1,0,0,1,1], then use the split from Challenge 1.
```

**Check** 0.6

**Discuss** Why choose the majority label from the training split?

Use this fixture first in Challenge 3.

```python
toy_train = ["the volcano makes ash", "coffee needs rain"]
toy_test = ["rain feeds coffee plants"]
```

### Challenge 3 · Turn text into TF-IDF features

```text
Write featurize(train_texts, test_texts) using TfidfVectorizer(stop_words="english"). Fit on training only, transform both lists, and return two dense arrays. Test the fixture from the handout, then save F_train and F_test for the data split.
```

**Check** (2, 6) (1, 6), then 2

**Discuss** What information would leak if you fit the vectorizer on the test texts?

Keep the expected labels and predictions separate when you check Challenge 4.

```python
toy_probs = [0.9, 0.2, 0.7, 0.4]
toy_labels = [1, 0, 0, 0]
confusion_truth = [1, 1, 1, 1, 0, 0, 0]
confusion_pred = [1, 1, 1, 0, 1, 0, 0]
```

### Challenge 4 · Score predictions

```text
Write accuracy(probs, y) using a strictly greater-than-0.5 threshold. Write confusion(y_true, y_pred) for binary labels. Return TP, FP, TN, FN counts with 1 as positive. Run both fixtures in the handout and keep the functions for the model run.
```

**Check** 0.75, then {'TP': 3, 'FP': 1, 'TN': 2, 'FN': 1}

**Discuss** Where does a probability of exactly 0.5 go?

### Challenge 5 · Train and evaluate the network

```text
Reuse the morning NumPy network. Write train_net(X, y, hidden, lr, steps, seed) with one sigmoid hidden layer, one sigmoid output, and squared-error gradients. Return predict(X_new) with a 1D array of probabilities. Fit F_train and y_train using (4, 2.0, 1000, 0). Compare train, test, and baseline scores.
```

**Check** Reference run   Train 1.00 · test 0.90 · baseline 0.40 on the supplied split.

**Discuss** Where does the code prevent test rows from influencing the weights?

Use this fixture first in Challenge 6.

```python
toy_texts = ["a", "b", "c", "d"]
toy_labels = [1, 0, 1, 0]
toy_probs = [0.9, 0.8, 0.3, 0.1]
```

### Challenge 6 · Inspect the misclassified texts

```text
Write mistakes(texts, y_true, probs). Keep the original order and return the texts whose predicted labels disagree with y_true. Use the same strictly greater-than-0.5 threshold as accuracy. Run the handout fixture, then apply it to X_test, y_test, and predict(F_test).
```

**Check** ['b', 'c']

**Discuss** What pattern in the mistakes would you investigate next?

### Apply to your team’s data

Record the majority baseline, training accuracy, held-out accuracy, and one mistake. Keep the split fixed while comparing models. If you plan to tune against observed results, set aside a separate final test split first.
