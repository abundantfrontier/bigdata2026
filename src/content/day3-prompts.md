# Wednesday challenge prompts

Costa Rica Big Data School · From Tokens to Inference

Keep one Python notebook open for the coding challenges. Run each starter cell before you paste its prompt. If the assistant cannot see your notebook, include the relevant starter cell or earlier function and ask for one runnable cell. Predict the output, run the code, and bring one implementation choice to the discussion.

Use the **coding assistant** for Challenges 1, 2, and 4. Use the **workshop’s local language model** for the prompt comparison and Challenge 3.

## Attention

Bring back Monday’s paper map. On paper, compute attention for the query at **soil** with `q = 1` and key dimension 1.

| Position | Key | Value | Allowed |
| --- | ---: | --- | --- |
| ash | 2 | [1, 0] | Yes |
| feeds | 1 | [0, 1] | Yes |
| soil | 0 | [1, 1] | Yes |
| today | 4 | [9, 9] | No |

Score the keys, mask the future position, normalize the allowed scores with softmax, then take a weighted sum of the values. Use `exp(2) ≈ 7.39` and `exp(1) ≈ 2.72`. Compare the meaning of an arrow on Monday’s map with the meaning of an attention weight.

Run this starter cell before Challenge 1 to put the hand-calculation inputs in your notebook.

```python
import numpy as np

q = 1
keys = [2, 1, 0, 4]
values = [[1, 0], [0, 1], [1, 1], [9, 9]]
allowed = [True, True, True, False]
```

### Challenge 1 · Reconstruct the attention row

Paste into your coding assistant. Keep `attention_row` for the follow-up.

```text
Write attention_row(q, keys, values, allowed) in NumPy. Here q is scalar and each key is scalar, so key dimension = 1. Mask disallowed scores before stable softmax. Return weights and weights @ values.
Test q=1, keys=[2,1,0,4], values=[[1,0],[0,1],[1,1],[9,9]], allowed=[True,True,True,False]. Save the function.
```

**Check** weights ≈ [0.665, 0.245, 0.090, 0.000]   ·   output ≈ [0.755, 0.335]

**Discuss** What changes if the mask goes after softmax with no renormalization?

**Follow-up** Add four eligible positions with score 1, keeping the future position masked. Use `[0, 0]` as the value for each new position. Rerun `attention_row` and compare the weight on **ash**. Its score stays at 2 and its weight falls from about 0.665 to 0.336. What changed in the denominator?

## Autoregressive generation

Run this starter cell before Challenge 2. Each row gives a next-token distribution for one complete prefix.

```python
import numpy as np

start = ("volcanoes", "make")
next_probs = {
    start: {"ash": 0.66, "lava": 0.24, "soil": 0.10},
    start + ("ash",): {".": 1.0},
    start + ("lava",): {".": 1.0},
    start + ("soil",): {".": 1.0},
}
```

### Challenge 2 · Write the prefix-and-append loop

Paste into your coding assistant. Print both traces so you can compare the prefixes before the second draw.

```text
Use the starter next_probs dictionary and start tuple. Write generate(start, next_probs, draws) in NumPy. Look up the whole current prefix. Choose a token by its cumulative probability interval for each supplied draw. Append it, record (prefix before the draw, token), and stop at "." or when the draws end.
Return the final prefix and trace. Run it with [0.70, 0.40] and [0.20, 0.40].
```

**Check** volcanoes make lava .   ·   volcanoes make ash .

**Discuss** Which input changes the second lookup?

### Compare two prompts on the local model

Run the two prompts as separate fresh requests using the same model and decoding settings. Save the raw responses.

**Direct**

```text
A group has 19 trays with 6 samples each. How many samples are there? Return the total.
```

**With steps**

```text
A group has 19 trays with 6 samples each. Compute 20 × 6, then subtract 6. Show both steps and give the total.
```

Repeat for 29 trays with 4 samples each and 49 trays with 7 samples each. In the step version, use `30 × 4 − 4` and `50 × 7 − 7`, respectively. Use the same rule for grading the final total in both conditions.

| Example | Expected total | Direct correct? | With steps correct? |
| --- | ---: | --- | --- |
| 19 × 6 | 114 | | |
| 29 × 4 | 116 | | |
| 49 × 7 | 343 | | |

**Discuss** Compare the number correct out of three. Did an intermediate result help you spot an error or verify a correct answer?

## Afternoon build · Structured extraction

### Challenge 3 · Ask for candidate edges as JSON

Paste into the workshop’s local language model. Save the raw response to `p01_response.txt` in your notebook directory.

```text
Extract supported graph edges from passage P01. Return only a JSON array with fields subject, relation, object, source_id, and quote. Use only releases or settles_on. Copy quote exactly from P01. Return [] if no edge is supported.
P01: Volcanoes release ash. Ash settles on soil.
```

**Check** Look for Volcanoes → releases → ash and ash → settles_on → soil. Verify each quote.

**Discuss** Show a candidate and the text that supports or contradicts it.

**Example of one supported row**

```json
[
  {
    "subject": "ash",
    "relation": "settles_on",
    "object": "soil",
    "source_id": "P01",
    "quote": "Ash settles on soil."
  }
]
```

The example shows one row. Check the model’s full response against both expected edges.

### Set up the validator

Run the two fixtures before trying the model’s response.

```python
sources = {"P01": "Volcanoes release ash. Ash settles on soil."}
allowed = {"releases", "settles_on"}

good = dict(subject="ash", relation="settles_on", object="soil",
            source_id="P01", quote="Ash settles on soil.")
bad = dict(good, quote="Ash settles on plants.")
```

### Challenge 4 · Check whether a candidate can be reviewed

Paste into your coding assistant. Run the checks on `good` and `bad` first.

```text
Write validate(row, sources, allowed). Return the first failure reason, or None for a pass. Require a dictionary with five nonempty string fields: subject, relation, object, source_id, quote. Reject an unknown relation or source. Reject a quote absent from the source.
Use good and bad from the starter. Then test the parsed rows from Challenge 3.
```

**Check** good → None   ·   bad → quote absent

**Discuss** What would this check miss if the quote exists but describes a different edge?

To test the local model’s response, load the JSON from the file you saved. If parsing fails, keep the raw response and record the parse failure separately. If the top-level value is an array, pass its rows through `validate` and then review each passing row against the passage.

```python
import json
from pathlib import Path

raw_response = Path("p01_response.txt").read_text(encoding="utf-8")
try:
    rows = json.loads(raw_response)
except json.JSONDecodeError as error:
    print("Parse failure", error)
else:
    if isinstance(rows, list):
        for row in rows:
            print(validate(row, sources, allowed), row)
    else:
        print("Expected a JSON array")
```

### Apply to your team’s data

1. Choose three short passages and assign each a stable source ID. Pick allowed relations from your graph and adapt the extraction prompt.
2. Check the generated rows and read each passing quote. Confirm that it supports the entities, relation, and direction. Hand-label one passage to spot missed edges.
3. Merge reviewed edges into a copy of your graph. Keep the source IDs and quotes, a rejection log, and any conflicting relation labels.

**Share-out** Bring your graph, one rejected or missed edge, and the number of supported candidates out of the number reviewed before merging. If you reviewed zero candidates, report the count and leave the rate blank. Save one question you can answer from the evidence for Thursday.
