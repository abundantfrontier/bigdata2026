# Monday · What Happens When You Hit Enter

Costa Rica Big Data School · From Tokens to Inference

Keep one Python notebook for the full hour. Run each starter cell before its challenge. Paste the prompt into your coding assistant, along with the relevant starter or earlier functions if the assistant cannot see the notebook. Ask for one runnable cell. Predict the output, run the code, and be ready to point to the line that advances the pipeline.

The example question is **What do volcanoes make?** The toy model uses two-dimensional token rows, one attention head, and four output candidates. Its weights are supplied so the class can trace every step. NumPy is the only external package needed.

| Elapsed time | Activity |
| --- | --- |
| 00–05 min | Sketch the pipeline |
| 05–11 min | Wrap the conversation |
| 11–25 min | Work two BPE merges by hand, then tokenize the prompt |
| 25–32 min | Look up embeddings |
| 32–41 min | Compute attention for the last position |
| 41–49 min | Score candidates and normalize |
| 49–57 min | Decode one token at a time |
| 57–60 min | Trace the answer back to the prompt |

## Challenge 1 · Wrap the user’s message

Use the supplied instruction, earlier turns, and question.

Run this starter cell.

```python
system = "Answer briefly."
history = [("USER", "Topic?"),
           ("ASSISTANT", "Volcanoes make ash.")]
user = "What do volcanoes make?"
```

Paste into your coding assistant.

```text
Write build_prompt(system, history, user). Put [SYSTEM] and its text on the first line. Add each (role, text) from history as [ROLE] text on a new line. Add one [USER] line for the new question. End with [ASSISTANT] on its own line. Use the starter variables, save the string as prompt, and print it.
```

**Check** The first line is [SYSTEM] Answer briefly. The final line is [ASSISTANT].

**Discuss** Which parts of the prompt came from the application?

## Challenge 2 · Apply BPE merges and assign IDs

Before using the starter, count adjacent pairs in `ash ash ash ash lava soil`. Break ties by first appearance. The first two rules are `a + s → as` and `as + h → ash`. The tokenizer splits the wrapped prompt into chunks, preserves role markers, and ignores spaces and newlines in this toy example.

Run this starter cell.

```python
import re
from string import ascii_letters

pattern = r"\[(?:SYSTEM|USER|ASSISTANT)\]|[A-Za-z]+|[^A-Za-z\s]"
merges = [("a", "s"), ("as", "h")]
special = ["[SYSTEM]", "[USER]", "[ASSISTANT]", "[END]"]
vocab = {p: i for i, p in enumerate(special + list(ascii_letters)
                                    + [".", "?", "as", "ash"])}
```

Paste into your coding assistant.

```text
Write tokenize(prompt, merges, vocab). Use re.findall(pattern, prompt) to split text and preserve role markers. For each other chunk, start from its characters and replay the merges left to right, one merge rule at a time. Map the resulting pieces to IDs. Return pieces and ids, and save both for Challenge 3.
```

**Check** 60 IDs. History contains one ash token (ID 59). The final token is [ASSISTANT] (ID 2).

**Discuss** What stays the same if a known token appears twice?

## Challenge 3 · Look up a row for each ID

Keep `pieces` and `ids` from Challenge 2. The starter assigns nonzero rows to two pieces so you can follow the attention arithmetic visibly.

Run this starter cell.

```python
import numpy as np

E = np.zeros((len(vocab), 2))
E[vocab["ash"]] = [1.0, 1.0]
E[vocab["[ASSISTANT]"]] = [1.0, 0.0]
```

Paste into your coding assistant.

```text
Write embed(ids, E). Use every ID to select its row from the starter NumPy table E, in the original order. Return a 2D array. Save it as X and print X.shape, the row for the piece ash, and the final row.
```

**Check** X.shape = (60, 2). The ash row is [1, 1]. The last row is [1, 0].

**Discuss** How can identical lookup rows acquire different meanings in context?

## Challenge 4 · Mix values with one attention row

Keep `X` from Challenge 3. The last position can attend to itself and every earlier position in the prefix.

Paste into your coding assistant.

```text
Write attend(X) for the last position. Use its first coordinate as q and all second coordinates as both keys and values. Apply stable softmax to q times the keys. Return the weights and their dot product with the values. Save that dot product as context. Print the highest-weight piece and its weight.
```

**Check** Top piece is ash. Its weight and the context are both about 0.044.

**Discuss** Why does ash have the largest weight in this example?

## Challenge 5 · Turn scores into probabilities

Keep `X` and the scalar `context`. Run the starter below. Each matrix column corresponds to one candidate. Here `l` and `s` are competing pieces and `[END]` is the stop token.

Run this starter cell.

```python
candidates = ["ash", "l", "s", "[END]"]
W_out = np.array([[10.0, 5.0, 0.0, -5.0],
                  [0.0, 0.0, 0.0, 4.0]])
```

Paste into your coding assistant.

```text
Write score_next(X, context, W_out). Multiply [context, X[-1, 1]] by W_out to get one logit per candidate in order. Apply stable softmax and return logits and probabilities. Print both and keep the function for the generation loop.
```

**Check** Probabilities in candidate order: [0.338, 0.271, 0.217, 0.174].

**Discuss** Which candidate would greedy decoding choose?

## Challenge 6 · Append a token and run again

Keep `ids`, the starter matrices and lists, and the three model functions. The loop uses the same weights on the longer prefix.

Paste into your coding assistant.

```text
Write generate(ids, E, W_out, candidates, vocab, max_new=4). Copy ids. Each step, call embed, attend, and score_next with the current prefix, then choose the highest-probability candidate. Append its ID and record the token. Stop when you append [END] or reach the limit. Return the new tokens.
```

**Check** New tokens: ['ash', '[END]']. The displayed answer is ash.

**Discuss** Where does the first generated ID become input to the next step?

## Exit check

Trace one input through the artifacts in order: wrapped text → pieces and IDs → embedding rows → attention context → logits and probabilities → generated IDs. Point to the line where the first generated ID becomes part of the next input.
