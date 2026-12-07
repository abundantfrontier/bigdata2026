# Monday coding assistant challenges

Costa Rica Big Data School · From Tokens to Inference

Keep one Python notebook open throughout Monday. Run the starter cell when it appears, then paste the next prompt into your coding assistant. If the assistant cannot see your notebook, paste the relevant starter cell and your previous function with the prompt. Ask for one runnable cell and a brief explanation.

Predict the output, run the generated code, and compare it with the check. Bring one line to the group discussion that you can explain or want to investigate. Keep the named outputs for the next challenge.

## Lecture 1 · What Happens When You Hit Enter

Run this starter cell before Challenge 1.

```python
system = "You are a helpful assistant."
history = [("USER", "Hi"), ("ASSISTANT", "Hello! How can I help?")]
question = "What do volcanoes make?"
```

### Challenge 1 · Wrap the prompt

```text
Write a Python function build_prompt(system, history, user) that returns one string. Put [SYSTEM] and the system text first. Add one line per (role, text) pair from history, then the new [USER] line. Separate each marker and its text with one space. End with [ASSISTANT] on its own line.

Use the starter variables. Save the result as prompt and print it. Walk through the line order.
```

**Check** [SYSTEM] You are a helpful assistant.  
[USER] Hi  
[ASSISTANT] Hello! How can I help?  
[USER] What do volcanoes make?  
[ASSISTANT]

**Discuss** What text reaches the model besides the question?

Run this starter cell before Challenge 2, after you have saved prompt.

```python
import numpy as np

vocab = {piece: i for i, piece in enumerate(dict.fromkeys(prompt.split()))}
table = np.arange(len(vocab) * 3, dtype=float).reshape(-1, 3)
table[vocab["[ASSISTANT]"]] = [1.0, 1.0, 1.0]
```

### Challenge 2 · Look up vectors

```text
Use prompt from Challenge 1 and the starter NumPy vocab and table. Write embed_prompt(prompt, vocab, table). Split on whitespace, map each piece to its ID, and use each ID to look up a row.

Save the array as vectors. Print its shape and last row. Explain how the row order follows the wrapped prompt.
```

**Check** (20, 3) [1. 1. 1.]

**Discuss** Why are there 20 rows? Where did the last row come from?

### Challenge 3 · Turn scores into probabilities

```text
Use vectors from Challenge 2. Set scores = vectors[-1] * [2.0, 1.0, 0.1]. Write softmax(scores, temperature=1.0). Divide by the temperature and subtract the maximum before exponentiating and normalizing.

Print probabilities to three decimal places at temperatures 1, 0.5, and 2. Save the unrounded temperature-1 result as probs.
```

**Check** [0.659 0.242 0.099]  ·  [0.864 0.117 0.019]  ·  [0.502 0.304 0.194]

**Discuss** What changes when the temperature drops from 1 to 0.5?

### Challenge 4 · Sample the first token

```text
Use probs from Challenge 3 for tokens = ["ash", "lava", "soil"], in that order. Write sample(tokens, probs, rng) to draw one token with the given probabilities using NumPy.

Set rng = np.random.default_rng(0). Save one draw as first. Then make 1,000 more draws and report the frequency of each token. Keep first and rng.
```

**Check** First draw with seed 0 is ash. Frequencies should be near 0.66, 0.24, and 0.10.

**Discuss** Why can lava appear even when ash has the highest probability?

Run this starter cell before Challenge 5.

```python
next_probs = {
    "ash": {"that": 1.0}, "that": {"feeds": 1.0},
    "feeds": {"soil": 1.0}, "soil": {".": 1.0}, "lava": {".": 1.0},
}
```

### Challenge 5 · Generate a continuation

```text
Use first and rng from Challenge 4, your sample function, and the starter next_probs table. Write generate(first, rng, max_tokens=6). Begin with first and sample from the row for the last token. Stop at a period or the token limit.

Save the token list as reply. Set trace = "volcanoes make " + " ".join(reply) and print it.
```

**Check** For ash as the first draw, the trace is volcanoes make ash that feeds soil .

**Discuss** Which line chooses the next token? Which line stops the loop?

## Lecture 2 · How Machines Read

Keep trace from Lecture 1. Run this starter cell before Challenge 1.

```python
from collections import Counter

words = {"low": 5, "lower": 2, "newest": 6, "widest": 3}
toy_merges = [
    ("e", "s"), ("es", "t"), ("l", "o"), ("lo", "w"),
    ("n", "e"), ("ne", "w"), ("new", "est"), ("w", "i"),
    ("wi", "d"), ("wid", "est"), ("low", "e"), ("lowe", "r"),
]
# Use your saved trace from Lecture 1. If you need a starting trace:
# trace = "volcanoes make ash that feeds soil ."
```

### Challenge 1 · Give pieces IDs

```text
Use trace from the generation session, and words and toy_merges from the starter. Write build_vocab(words, merges). Give each distinct character an ID in alphabetical order starting at zero. Then assign IDs to merged pieces in merge order.

Make trace_words with Counter(trace.lower().split()). Save the character-only map as trace_ids. Use the first four toy_merges to make toy_ids. Print len(toy_ids) and toy_ids["low"].
```

**Check** 14 13

**Discuss** Why does low get its own ID even though l, o, and w already have IDs?

Before Challenge 2, keep the three helpers from live coding. Use this cell if you need the checkpoint.

```python
def count_pairs(vocab):
    pairs = Counter()
    for word, freq in vocab.items():
        for a, b in zip(word, word[1:]):
            pairs[(a, b)] += freq
    return pairs

def merge_pair(pair, vocab):
    merged = {}
    for word, freq in vocab.items():
        out, i = [], 0
        while i < len(word):
            if i < len(word) - 1 and (word[i], word[i + 1]) == pair:
                out.append(word[i] + word[i + 1])
                i += 2
            else:
                out.append(word[i])
                i += 1
        merged[tuple(out)] = freq
    return merged

def encode(word, merges):
    pieces = list(word)
    for pair in merges:
        i = 0
        while i < len(pieces) - 1:
            if (pieces[i], pieces[i + 1]) == pair:
                pieces[i:i + 2] = [pieces[i] + pieces[i + 1]]
            else:
                i += 1
    return pieces
```

### Challenge 2 · Measure compression

```text
Use build_vocab from Challenge 1 and encode(word, merges) from live coding. Write word_ids(word, merges, piece_to_id) to map the encoded pieces to IDs. Write avg_pieces(words, merges, piece_to_id) to return the mean ID-list length weighted by word count.

Use toy_ids to encode lowest with four merges. Print the trace baseline and the toy averages at 0, 4, and 12 merges. Use a matching ID map at each merge count.
```

**Check** [13, 11]. The example trace averages 4.29. Toy averages are 4.94, 2.94, and 1.0.

**Discuss** How does the weighted average account for repeated words?

Run the text starter before Challenge 3. Keep both texts for Challenge 4.

```python
volcano = ("the volcano is tall the volcano makes ash the ash covers the soil "
           "the soil feeds the plants the volcano erupts and the volcano shakes the ground "
           "volcanoes make ash and ash feeds the soil")
coffee = ("the farm grows coffee the coffee needs rain the rain falls on the farm "
          "farmers pick the coffee and the coffee is sold at the market "
          "the farm sells coffee and the farmers drink coffee")
```

### Challenge 3 · Train and measure

```text
Write train_bpe(text, n_merges). Count lowercase whitespace-separated words. Start with tuples of characters. Reuse count_pairs and merge_pair from live coding. Merge the most frequent pair each round. Break ties by first occurrence. Stop when no pairs remain or you reach the limit.

Return word counts, merge list, and the build_vocab ID map. Train on volcano with 15 merges. Save volcano_words, volcano_merges, and volcano_ids. Print the merge count, then use avg_pieces to print the baseline and trained averages.
```

**Check** 15 4.34 2.14

**Discuss** Why does the code count adjacent pairs again after each merge?

### Challenge 4 · Compare two tokenizers

```text
Keep volcano_merges from Challenge 3. Train on the starter coffee text with train_bpe(coffee, 15) and save the merge list as coffee_merges.

For each word, volcano and coffee, use encode to print its pieces under both merge lists. Predict the splits before you run the code.
```

**Check** volcano ['volcano'] ['v', 'o', 'l', 'c', 'a', 'n', 'o']  
coffee ['c', 'o', 'f', 'f', 'e', 'e'] ['coffee']

**Discuss** What in the training text could account for the different splits?

## Afternoon · Mapping Knowledge by Hand

Start the coding challenges after the paper map and peer check. Run this starter cell and keep encode and volcano_merges from Lecture 2.

```python
import networkx as nx

facts = [("Volcanoes", "make", "ash"), ("Volcanoes", "make", "lava"),
         ("ash", "feeds", "soil"), ("lava", "cools into", "rock"),
         ("rock", "becomes", "soil"), ("soil", "feeds", "plants"),
         ("plants", "feed", "animals")]
```

### Challenge 1 · Build the graph

```text
Use the starter facts and the morning’s encode and volcano_merges. Write build_graph(facts, merges) using networkx as nx. Create a directed graph with each subject pointing to its object and store the relationship under the edge attribute label.

For each node, split its lowercase label on whitespace, encode each word, and store the combined list in the node attribute pieces. Keep the original node names. Save the graph as G. Print the counts and G.nodes["Volcanoes"]["pieces"].
```

**Check** 7 7, then ['volcano', 'e', 's']

**Discuss** What would happen if you used the pieces as node names?

### Challenge 2 · Find the busiest node

```text
Use G from Challenge 1. Write busiest_node(G) to return the node with the highest total degree, counting incoming and outgoing arrows. If there is a tie, keep the first node encountered.

Save the result as hub. Print hub, G.degree(hub), and G.nodes[hub]["pieces"].
```

**Check** soil 3 ['soil']

**Discuss** Which two arrows enter soil, and which one leaves it?

### Challenge 3 · Route through the hub

```text
Use G and hub from the previous challenges. Write route_via(G, start, hub, end). Use nx.shortest_path to get the shortest directed route from start to hub and then from hub to end. Join the two lists and include the hub once.

Print the routes from Volcanoes through hub to plants and from lava through hub to animals.
```

**Check** ['Volcanoes', 'ash', 'soil', 'plants']  
['lava', 'rock', 'soil', 'plants', 'animals']

**Discuss** Why does the code drop the first node from the second route?

### Stretch · Write the search yourself

```text
Rewrite the shortest-path step as breadth-first search with a queue. Use the directed graph, return a list of nodes, and plug the helper into route_via without changing the two checks.
```

### Apply to your own data

Use your checked paper map as the source of the triples. Train on your domain text and pass its learned merges into build_graph. Save the labeled graph for Tuesday, plus one route you checked and one example of how the tokenizer split a node label.
