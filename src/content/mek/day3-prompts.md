# Wednesday challenge prompt dem

Costa Rica Big Data School · From Tokens to Inference

Keep wan Python notebook open fi di coding challenge dem. Run every starter cell before yu paste im prompt. If di assistant cyaan see yu notebook, put di starter cell or di earlier function weh it need an aks fi wan cell weh can run. Guess di output, run di code, an bring wan implementation choice to di discussion.

Use di **coding assistant** fi Challenge 1, 2, an 4. Use di **workshop local language model** fi di prompt comparison an Challenge 3.

## Attention

Bring back Monday paper map. Pon paper, work out attention fi di query at **soil** wid `q = 1` an key dimension 1.

| Position | Key | Value | Allow? |
| --- | ---: | --- | --- |
| ash | 2 | [1, 0] | Yes |
| feeds | 1 | [0, 1] | Yes |
| soil | 0 | [1, 1] | Yes |
| today | 4 | [9, 9] | No |

Score di key dem, mask di future position, normalize di score dem weh allow wid softmax, den tek a weighted sum a di value dem. Use `exp(2) ≈ 7.39` an `exp(1) ≈ 2.72`. Compare wat a arrow mean pon Monday map wid wat a attention weight mean.

Run dis starter cell before Challenge 1 fi put di input dem from di hand calculation inna yu notebook.

```python
import numpy as np

q = 1
keys = [2, 1, 0, 4]
values = [[1, 0], [0, 1], [1, 1], [9, 9]]
allowed = [True, True, True, False]
```

### Challenge 1 · Build back di attention row

Paste inna yu coding assistant. Keep `attention_row` fi di follow-up.

```text
Write attention_row(q, keys, values, allowed) in NumPy. Here q is scalar and each key is scalar, so key dimension = 1. Mask disallowed scores before stable softmax. Return weights and weights @ values.
Test q=1, keys=[2,1,0,4], values=[[1,0],[0,1],[1,1],[9,9]], allowed=[True,True,True,False]. Save the function.
```

**Check** weights ≈ [0.665, 0.245, 0.090, 0.000]   ·   output ≈ [0.755, 0.335]

**Talk bout it** Wat change if di mask go afta softmax an yu no normalize again?

**Follow-up** Add four position weh allow wid score 1, an keep di future position masked. Use `[0, 0]` as di value fi every new position. Run `attention_row` again an compare di weight pon **ash**. Im score stay at 2 an im weight drop from bout 0.665 to 0.336. Wat change inna di denominator?

## Autoregressive generation

Run dis starter cell before Challenge 2. Every row gi a next-token distribution fi wan complete prefix.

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

### Challenge 2 · Write di prefix-an-append loop

Paste inna yu coding assistant. Print both trace so yu can compare di prefix dem before di second draw.

```text
Use the starter next_probs dictionary and start tuple. Write generate(start, next_probs, draws) in NumPy. Look up the whole current prefix. Choose a token by its cumulative probability interval for each supplied draw. Append it, record (prefix before the draw, token), and stop at "." or when the draws end.
Return the final prefix and trace. Run it with [0.70, 0.40] and [0.20, 0.40].
```

**Check** volcanoes make lava .   ·   volcanoes make ash .

**Talk bout it** Wich input change di second lookup?

### Compare two prompt pon di local model

Run di two prompt dem as separate fresh request wid di same model an decoding setting dem. Save di raw response dem.

**Direct**

```text
A group has 19 trays with 6 samples each. How many samples are there? Return the total.
```

**Wid step dem**

```text
A group has 19 trays with 6 samples each. Compute 20 × 6, then subtract 6. Show both steps and give the total.
```

Do it again fi 29 tray wid 4 sample each an 49 tray wid 7 sample each. Inna di step version, use `30 × 4 − 4` an `50 × 7 − 7`, inna dat order. Use di same rule fi grade di final total inna both condition.

| Example | Total yu shoulda get | Direct correct? | Wid step dem correct? |
| --- | ---: | --- | --- |
| 19 × 6 | 114 | | |
| 29 × 4 | 116 | | |
| 49 × 7 | 343 | | |

**Talk bout it** Compare how much correct outa tree. A result inna di middle help yu spot a error or check a correct answer?

## Evenin build · Structured extraction

### Challenge 3 · Aks fi candidate edge dem as JSON

Paste inna di workshop local language model. Save di raw response to `p01_response.txt` inna yu notebook directory.

```text
Extract supported graph edges from passage P01. Return only a JSON array with fields subject, relation, object, source_id, and quote. Use only releases or settles_on. Copy quote exactly from P01. Return [] if no edge is supported.
P01: Volcanoes release ash. Ash settles on soil.
```

**Check** Look fi Volcanoes → releases → ash an ash → settles_on → soil. Check every quote.

**Talk bout it** Show a candidate an di text weh support it or go against it.

**Example a wan row weh have support**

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

Di example show wan row. Check di model whole response against both edge yu expect.

### Set up di validator

Run di two fixture dem before yu try di model response.

```python
sources = {"P01": "Volcanoes release ash. Ash settles on soil."}
allowed = {"releases", "settles_on"}

good = dict(subject="ash", relation="settles_on", object="soil",
            source_id="P01", quote="Ash settles on soil.")
bad = dict(good, quote="Ash settles on plants.")
```

### Challenge 4 · Check if a candidate can get review

Paste inna yu coding assistant. Run di check dem pon `good` an `bad` first.

```text
Write validate(row, sources, allowed). Return the first failure reason, or None for a pass. Require a dictionary with five nonempty string fields: subject, relation, object, source_id, quote. Reject an unknown relation or source. Reject a quote absent from the source.
Use good and bad from the starter. Then test the parsed rows from Challenge 3.
```

**Check** good → None   ·   bad → quote absent

**Talk bout it** Wat dis check woulda miss if di quote deh deh but it describe a different edge?

Fi test di local model response, load di JSON from di file yu save. If di parsing fail, keep di raw response an write down di parse failure separate. If di top-level value a a array, pass im row dem tru `validate` an den check every row weh pass against di passage.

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

### Use it pon yu team data

1. Pick tree short passage an gi every wan a source ID weh no change. Pick di relation dem weh allow from yu graph an change di extraction prompt fi fit.
2. Check di row dem weh di model generate an read every quote weh pass. Mek sure it support di entity dem, di relation, an di direction. Label wan passage by hand fi spot edge weh di model miss.
3. Merge di edge dem weh yu review inna a copy a yu graph. Keep di source ID an quote dem, a log a wat yu reject, an any relation label weh clash.

**Share-out** Bring yu graph, wan edge weh yu reject or weh di model miss, an di number a candidate weh have support outa di number yu review before di merge. If yu review zero candidate, report di count an leave di rate blank. Save wan question weh yu can answer from di evidence fi Tursday.
