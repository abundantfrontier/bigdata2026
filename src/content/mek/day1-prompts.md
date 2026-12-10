# Monday · Wat Happen Wen Yu Hit Enter

Costa Rica Big Data School · From Tokens to Inference

Keep wan Python notebook fi di whole hour. Run every starter cell before im challenge. Paste di prompt inna yu coding assistant, togedda wid di starter or di earlier function dem weh it need if di assistant cyaan see di notebook. Aks fi wan cell weh can run. Guess di output, run di code, an be ready fi point to di line weh move di pipeline forward.

Di example question a **What do volcanoes make?** Di toy model use token row wid two dimension, wan attention head, an four output candidate. Wi gi yu im weight dem so di class can follow every step. NumPy a di only outside package yu need.

| Time weh pass | Activity |
| --- | --- |
| 00–05 min | Sketch di pipeline |
| 05–11 min | Wrap di conversation |
| 11–25 min | Work two BPE merge by hand, den tokenize di prompt |
| 25–32 min | Look up di embedding dem |
| 32–41 min | Work out attention fi di last position |
| 41–49 min | Score di candidate dem an normalize |
| 49–57 min | Decode wan token at a time |
| 57–60 min | Trace di answer back to di prompt |

## Challenge 1 · Wrap di user message

Use di instruction, di earlier turn dem, an di question weh wi gi yu.

Run dis starter cell.

```python
system = "Answer briefly."
history = [("USER", "Topic?"),
           ("ASSISTANT", "Volcanoes make ash.")]
user = "What do volcanoes make?"
```

Paste inna yu coding assistant.

```text
Write build_prompt(system, history, user). Put [SYSTEM] and its text on the first line. Add each (role, text) from history as [ROLE] text on a new line. Add one [USER] line for the new question. End with [ASSISTANT] on its own line. Use the starter variables, save the string as prompt, and print it.
```

**Check** Di first line a [SYSTEM] Answer briefly. Di last line a [ASSISTANT].

**Talk bout it** Wich part a di prompt come from di application?

## Challenge 2 · Apply BPE merge dem an gi out ID

Before yu use di starter, count di pair dem weh deh side by side inna `ash ash ash ash lava soil`. If two tie, di wan weh show up first win. Di first two rule a `a + s → as` an `as + h → ash`. Di tokenizer split di wrapped prompt inna chunk, keep di role marker dem, an ignore space an newline inna dis toy example.

Run dis starter cell.

```python
import re
from string import ascii_letters

pattern = r"\[(?:SYSTEM|USER|ASSISTANT)\]|[A-Za-z]+|[^A-Za-z\s]"
merges = [("a", "s"), ("as", "h")]
special = ["[SYSTEM]", "[USER]", "[ASSISTANT]", "[END]"]
vocab = {p: i for i, p in enumerate(special + list(ascii_letters)
                                    + [".", "?", "as", "ash"])}
```

Paste inna yu coding assistant.

```text
Write tokenize(prompt, merges, vocab). Use re.findall(pattern, prompt) to split text and preserve role markers. For each other chunk, start from its characters and replay the merges left to right, one merge rule at a time. Map the resulting pieces to IDs. Return pieces and ids, and save both for Challenge 3.
```

**Check** 60 ID. Di history have wan ash token (ID 59). Di last token a [ASSISTANT] (ID 2).

**Talk bout it** Wat stay di same if a token weh di vocab know show up two time?

## Challenge 3 · Look up a row fi every ID

Keep `pieces` an `ids` from Challenge 2. Di starter gi row weh no a zero to two piece so yu can see di attention arithmetic clear.

Run dis starter cell.

```python
import numpy as np

E = np.zeros((len(vocab), 2))
E[vocab["ash"]] = [1.0, 1.0]
E[vocab["[ASSISTANT]"]] = [1.0, 0.0]
```

Paste inna yu coding assistant.

```text
Write embed(ids, E). Use every ID to select its row from the starter NumPy table E, in the original order. Return a 2D array. Save it as X and print X.shape, the row for the piece ash, and the final row.
```

**Check** X.shape = (60, 2). Di ash row a [1, 1]. Di last row a [1, 0].

**Talk bout it** How lookup row weh a di same can get different meaning inna context?

## Challenge 4 · Mix value dem wid wan attention row

Keep `X` from Challenge 3. Di last position can attend to imself an every earlier position inna di prefix.

Paste inna yu coding assistant.

```text
Write attend(X) for the last position. Use its first coordinate as q and all second coordinates as both keys and values. Apply stable softmax to q times the keys. Return the weights and their dot product with the values. Save that dot product as context. Print the highest-weight piece and its weight.
```

**Check** Di top piece a ash. Im weight an di context both a bout 0.044.

**Talk bout it** Why ash have di biggest weight inna dis example?

## Challenge 5 · Turn score dem inna probability

Keep `X` an di scalar `context`. Run di starter below. Every matrix column go wid wan candidate. Yah so `l` an `s` a piece weh a compete, an `[END]` a di stop token.

Run dis starter cell.

```python
candidates = ["ash", "l", "s", "[END]"]
W_out = np.array([[10.0, 5.0, 0.0, -5.0],
                  [0.0, 0.0, 0.0, 4.0]])
```

Paste inna yu coding assistant.

```text
Write score_next(X, context, W_out). Multiply [context, X[-1, 1]] by W_out to get one logit per candidate in order. Apply stable softmax and return logits and probabilities. Print both and keep the function for the generation loop.
```

**Check** Probability dem inna candidate order: [0.338, 0.271, 0.217, 0.174].

**Talk bout it** Wich candidate greedy decoding woulda pick?

## Challenge 6 · Add a token an run again

Keep `ids`, di starter matrix an list dem, an di tree model function dem. Di loop use di same weight dem pon di longer prefix.

Paste inna yu coding assistant.

```text
Write generate(ids, E, W_out, candidates, vocab, max_new=4). Copy ids. Each step, call embed, attend, and score_next with the current prefix, then choose the highest-probability candidate. Append its ID and record the token. Stop when you append [END] or reach the limit. Return the new tokens.
```

**Check** New token dem: ['ash', '[END]']. Di answer weh show a ash.

**Talk bout it** Weh di first ID weh di model generate turn inna input fi di next step?

## Exit check

Trace wan input tru di artifact dem inna order: wrapped text → piece an ID → embedding row → attention context → logit an probability → generated ID. Point to di line weh di first generated ID turn part a di next input.
