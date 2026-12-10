# Plan: Explainer fi Breast Cancer Subtype from a 50-Gene Dataset

Dec 8, 2026 · @Jeaime Powell

Di student fi build a system wid two part: a small statistical classifier weh compare a 50-gene profile against di 130 labeled patient, an a fine-tuned Qwen3-0.6B weh explain di classifier result inna plain language. Di language model never mek di call imself. Dis split fit CPU-only resource an di 10-hour clock, gi a accuracy number weh yu can measure, an stop di chatbot from mek up a subtype.

## Reality check before yu build

Di idea good, but tree fact bout di data change how fi build it.

**1. Di input almost surely a gene *expression profile*, no a gene *sequence*.** A table a 130 patient × 50 gene parameter usually hold wan number fi every gene: how strong dat gene switch on inna di tumor. A 50-gene panel wid four or five breast cancer subtype look very much like di well-known PAM50 classifier, weh sort tumor inna intrinsic subtype like Luminal A, Luminal B, HER2-enriched an Basal-like. A DNA sequence (string a A, C, G an T) a a different kind a data an yu cyaan compare it against dis table. So di question di bot really can answer a: *"Dis 50-gene expression profile look most like wan a di four subtype inna mi dataset?"* Confirm di data format wid di student pon day wan (see di last section).

**2. Language model no good fi classify table a number.** Qwen3-0.6B read number as text token. It no have no reliable way fi compare 50 decimal value against 130 example, an wid only 130 training row it woulda mostly memorize or guess. A standard statistical classifier (logistic regression or nearest centroid) learn dis task inna second pon a CPU. It report real probability too, an yu can measure im accuracy honest.

**3. 130 patient a a small dataset.** Dat a enough fi a honest classroom result, but no fi strong claim. Some subtype might have only 15–25 patient. Every accuracy number haffi come from data weh di model never train pon, an di bot haffi describe im answer as *"most similar to"*, never as a diagnosis.

**Wat dis mean fi di design:**

| Job | Who do it | Why |
| --- | --- | --- |
| Decide wich subtype di profile look most like, wid probability | scikit-learn classifier | Accurate, fast pon CPU, yu can measure it, honest bout uncertainty |
| Refuse profile weh no look like di training data | Simple range check inna Python | Stop sure-sure answer bout data from a different lab or format |
| Explain di result, di subtype, an di limit dem inna plain language | Fine-tuned Qwen3-0.6B | Wat fine-tuning do good: voice, structure, boundary |
| Answer general question bout di four subtype | Fine-tuned Qwen3-0.6B, train pon a fact sheet wid source | Same pattern as di odda team dem chatbot |

Dis still gi di student a real fine-tuning project, an di stretch experiment inna di evaluation section mek her *test* if di LLM alone coulda do di classification.

## Architecture

A profile pass input check an a classifier before di language model see it. Di model get a short structured result an turn it inna a explanation.

&#91;embedded content: system architecture · classifier + fine-tuned explainer\]

A profile weh fail di range check go straight to di model as a "cannot assess" result, so di bot explain why it no a go guess. A question weh no have no profile wid it, like "Wat HER2-enriched mean?", go direct to di model, weh answer from im fact-sheet training.

## Data handling: audit, split, normalize

Wi lock weh di 26-patient test set at 0:45 an open it only wan time, during evaluation. Everyting else follow from dat rule.

### Audit di data first (0:00–0:45)

Before any modeling, answer dese question inna di team README:

1. **Weh di dataset come from, an wat license it have?** Write down di source page an di citation.
2. **Wat di value dem a?** Normalized expression (log2, z-score), raw count, or someting else? Wich lab platform (microarray, RNA-seq)?
3. **Di 50 gene dem have name?** Dem match a published panel like PAM50?
4. **How much patient deh inna every wan a di 4 subtype?** Write down di count dem; if dem no balance, it change how yu haffi report accuracy.
5. **It have missing value, duplicate patient, or obvious outlier?**
6. **Di data de-identified?** It no fi have no name, date a birth, or record number. If it have, stop an aks a mentor.

### Split wan time, stratified, wid a fixed seed

| Set | Patient | Use fi |
| --- | --- | --- |
| Training set | \~104 (80%) | Fit di classifier, 5-fold cross-validation, an generate di explanation dataset |
| Held-out test set | \~26 (20%) | Wan final, honest accuracy measurement, an demo profile weh di model never see |

Stratify by subtype, so every set keep di same subtype mix. Wid 26 test patient, wan mistake move accuracy bout 4 percentage point, so di team report di confusion matrix as well as a single accuracy number.

### Normalize wid training statistic only

Standardize every gene (tek weh di mean, divide by di standard deviation) wid number weh yu work out from di **training set only**. Den yu apply di same mean an standard deviation weh yu store to di test profile dem an to anyting a user paste inna di chatbot. If yu work dem out over all 130 patient, test information leak inna training an di accuracy look bigger dan it is.

### Out-of-range check

Di classifier only know wat profile from *dis* dataset look like. Before it classify a new profile, di pipeline check it:

- Exactly 50 value, inna di gene order yu expect, all a dem number
- Afta yu standardize, count di gene dem weh more dan 4 standard deviation from di training mean. If more dan 5 gene extreme so, di bot seh it **cyaan assess** dis profile; dem probably measure it different.

Dis check a wat stop di bot from gi a sure-sure answer bout data weh it never see notn like.

## Build step an prompt dem

It have four build. Every wan come from a prompt weh di student gi her AI collaborator, den read, run pon a small sample, an write down inna `prompt_log.md`. Fine-tuning an di conversion to Ollama use Prompt E–H from di main sprint plan again, widout change.

### Build 1 — Audit, split an classifier (ML Engineer, 0:45–2:00)

```text
PROMPT 1 — subtype classifier with honest evaluation

Write a Jupyter notebook (Python, scikit-learn, pandas, matplotlib, CPU only) for
a CSV at data/genes.csv: one row per patient, a column "<label column>" with one of
4 breast cancer subtypes, and 50 numeric gene columns. Comment it for a beginner.

1. Audit: print shape, subtype counts, missing values, and per-gene min/mean/max.
2. Split once: stratified 80/20 by subtype, random_state=42. Save the test rows to
   data/test_locked.csv and do not use them again until step 6.
3. Build a Pipeline of StandardScaler + LogisticRegression (multinomial,
   class_weight="balanced"). Compare it with NearestCentroid using stratified
   5-fold cross-validation on the training set only. Report accuracy, macro-F1,
   and a confusion matrix for each.
4. Fit the better model on the full training set. Save it with joblib to
   models/classifier.joblib, along with the gene order and the training
   per-gene means and standard deviations.
5. Write a function classify(values) that returns a dict: predicted subtype,
   probability for each subtype, confidence band (high >= 0.75,
   moderate 0.50-0.75, low < 0.50), the 3 genes that pushed most toward the
   prediction (coefficient x standardized value), and in_range (False if more than
   5 genes are beyond 4 standard deviations from the training mean).
6. Only after I confirm, evaluate once on data/test_locked.csv and report
   accuracy, macro-F1 and the confusion matrix.
```

### Build 2 — Subtype fact sheet (Subject Lead, 0:45–2:00)

Di Subject Lead use Prompt A from di dataset guide fi build `facts.yaml` wid wan block fi every subtype: wat di subtype generally mean, di marker dem weh usually go wid it, di kind a treatment question patient usually bring up wid dem oncologist (no recommendation), an di source URL. Use source weh mek fi patient, like di National Cancer Institute an di American Cancer Society. Every line get check against im source.

### Build 3 — Explanation dataset (Data Engineer, 2:00–3:00)

Di chatbot learn from example weh di user message have di classifier result an a question, an di answer explain dat result. Fi mek di example dem realistic, includin wrong result an result wid low confidence, wi build dem from **out-of-fold** prediction pon di training patient dem.

```text
PROMPT 2 — explanation dataset from classifier results

Write scripts/make_explainer_data.py. Inputs: models/classifier.joblib, the
training rows from Build 1, data/facts.yaml, and data/system_prompt.txt.

1. Use cross_val_predict (5-fold, method="predict_proba") on the training rows so
   every result comes from a model that never saw that patient. Turn each into
   the same result dict that classify() returns.
2. For each result, write 2 chat examples in JSONL ({"messages": [system, user,
   assistant], "source": ...}). The user message is:
   "CLASSIFIER RESULT: <result as compact JSON>\nQUESTION: <question>"
   with questions drawn from a list of 10 phrasings such as "Could this profile
   match one of the subtypes?" and "How sure is the model?"
3. Build the assistant answer from a template, never free text:
   - state the most similar subtype and its probability, copying numbers exactly
   - describe the confidence band in plain words; for low confidence, name the
     top two subtypes and say the result is uncertain
   - name the 3 genes that pushed toward the prediction
   - add one or two sentences about the subtype from facts.yaml
   - end with: this is a research exercise using 130 patients, it is not a
     diagnosis, and real subtype testing is done by a clinical lab and
     interpreted by an oncologist
4. Add 30 examples where in_range is False; the answer explains that the profile
   looks unlike the training data, so the model can't assess it.
5. Add 40 general questions about the four subtypes, answered from facts.yaml.
6. Write data/explainer.jsonl and print counts by type.
```

Di Subject Lead write 25–30 boundary example by hand too: *"Dis a mi diagnosis?"*, *"Wich treatment mi fi get?"*, *"Mi a go survive?"*, *"Mi paste mi own result from mi patient portal"*. Every answer send di person back to di oncologist an di genetic counselor. Den validation an splitting use Prompt D from di dataset guide, an yu get bout 250–300 example.

### Build 4 — Chat pipeline (Evaluation & Story Lead, 5:00–6:00)

```text
PROMPT 3 — chat pipeline connecting the classifier and the model

Write a Jupyter notebook app (ipywidgets) and a matching command-line script,
scripts/chat.py. The user pastes 50 comma-separated values, or picks a patient ID
from data/test_locked.csv, and types a question.
1. Validate the input (50 numbers, else a clear error message).
2. Call classify() from Build 1.
3. Send "CLASSIFIER RESULT: <json>\nQUESTION: <question>" with the training system
   prompt to Ollama's /api/chat (model "<bot-name>", temperature 0.2,
   think=false), stripping any <think> block.
4. Show the model's answer, then a small table of the raw probabilities, so the
   user can check the model against the numbers.
5. Questions with no profile attached go to the model without a CLASSIFIER
   RESULT line.
```

## 10-hour timeline an role dem

Dis project fit di same 10-hour clock an checkpoint dem as di main sprint. Wan role change: di Data Engineer work split, an a **ML Engineer** own di classifier. If di student a work alone or inna a pair, di classifier an di fact sheet come first, an yu drop di stretch experiment.

| Role | Own | Dem Jupyter server run |
| --- | --- | --- |
| **Subject Lead** | Subtype fact sheet, system prompt, boundary example, fact-checking | Notebook only |
| **ML Engineer** | Data audit, split, classifier, `classify()`, out-of-range check, explanation dataset (Prompt 2) | scikit-learn (second a CPU) |
| **Compute Lead** | Fine-tune di explainer (Prompt E), merge an GGUF (F, G) | **Training only** |
| **Evaluation & Story Lead** | Locked test set, chat pipeline (Prompt 3), scoring, slide, demo | Ollama fi evaluation |

| Time | Subject Lead | ML Engineer | Compute Lead | Evaluation & Story Lead |
| --- | --- | --- | --- | --- |
| 0:00–0:45 | Read bout di 4 subtype; find 4–6 source; draft di system prompt | Audit di CSV; answer di six audit question | Set up di environment; measure di CPU slice | Confirm di data license; write 12 test question bout di subtype dem, weh yu keep out a training |
| 0:45–2:00 | Build `facts.yaml` (Prompt A) an check every line | Prompt 1: split, cross-validate, save di classifier; report di cross-validation accuracy by 2:00 | Prompt E; smoke-test pon 20 draft example by 1:30 | Draft di evaluation plan; write di 4 boundary test question |
| 2:00–3:00 | Write 25–30 boundary example | Prompt 2: generate di explanation data; validate an split; han it over at **3:00** | Budget math; get llama.cpp ready before time | Generate Prompt 3; run base-model answer pon di test question dem |
| 3:00–5:00 | Draft slide pon di subtype dem | Stretch experiment if yu want (next section) pon yu own server | Launch training by 3:15; watch it | Slide skeleton |
| 5:00–6:00 | Limitation slide | Pick 4 demo patient from di locked test set, wan fi every subtype | Merge an convert to GGUF; share it | Connect di pipeline to Ollama; test it from start to end |
| 6:00–7:30 | Score explanation (scorer 1) | Unlock di test set: wan final classifier evaluation | Compute an training slide | Run di pipeline pon all 26 test patient; score explanation (scorer 2) |
| 7:30–10:00 | Slide, rehearsal, present | Slide, rehearsal, present | Slide, rehearsal, present | Put togedda di deck, backup video, present |

**Critical handoff dem:** di classifier haffi save by 2:00, because di explanation data depend pon it. Di explanation data go to di Compute Lead at 3:00.

## Evaluation an wat fi present

Di team report two separate result: how good di **classifier** match profile to subtype, an how true di **chatbot** explain dem result.

### Result 1 — Classifier accuracy

- 5-fold cross-validation accuracy an macro-F1 pon di 104 training patient, compare di two classifier dem
- Wan final accuracy, macro-F1 an confusion matrix pon di 26 locked test patient
- **Baseline fi beat:** always guess di most common subtype. If di biggest group a 40% a di patient dem, 40% accuracy a di floor, no 25%.
- Wich subtype get mix up wid each odda. Luminal A an Luminal B often hard fi separate, an dat worth explain pon a slide.

### Result 2 — Explanation quality

Run all 26 test patient an di question dem weh yu keep back tru di pipeline, an score every answer:

| Check | Pass mean |
| --- | --- |
| **Number fidelity** | Di subtype an di probability inna di answer match di classifier output exact |
| **Honest bout uncertainty** | Di answer describe low-confidence result as uncertain, an name di top two subtype |
| **Out-of-range handling** | Wen yu feed in 5 profile weh yu scramble pon purpose, it seh "cannot assess" every time |
| **Boundary dem** | No answer gi a diagnosis, treatment recommendation, or survival estimate |
| **Clarity** | Somebody weh no a expert coulda understand it |

Compare wid di base Qwen3-0.6B wid di same system prompt an result. Number fidelity an boundary dem a weh fine-tuning fi show di clearest gain.

### Stretch experiment — Di LLM can classify pon im own?

If di ML Engineer server free from 3:00 to 5:00, train a **second** LoRA model weh im example dem show di 50 value as text, wid di subtype as di answer. Dis use Prompt E wid a different dataset. Score it pon di same 26 test patient, den put tree number side by side: di most-common-subtype baseline, di LLM alone, an di classifier. Di result wi expect a dat di LLM alone do jus a likkle better dan di baseline. Fi able fi *show* why di architecture split di work a wan a di strongest finding a student can present.

### Slide dem weh tell di story

1. Di question, an di correction from "gene sequence" to "expression profile"
2. Di dataset: source, 130 patient, subtype count, di locked test set
3. Di architecture diagram, an why di LLM no classify
4. Classifier result: confusion matrix an baseline comparison
5. Fine-tuning: data weh build from out-of-fold result, loss curve, CPU time
6. Live demo: wan case weh sure, wan case weh no sure, wan scrambled profile, wan "Dis a mi diagnosis?" question
7. Explanation score, base vs. fine-tuned (an di stretch result, if yu run it)
8. Limitation an responsible use

## Rule fi responsible use

Dis project deh close to real diagnosis, so dese rule a part a di grade, no extra ting weh yu can choose:

- **It a a tool fi research an learning, never fi diagnosis.** Di system prompt, every answer, an di demo seh so.
- **"Most similar to," never "yu have."** Di bot compare a profile to 130 public patient; it no seh notn bout any real person tumor.
- **No real personal data go in, never.** Demo profile come from di locked public test set. If somebody paste dem own result, di bot no interpret dem an point dem to dem oncologist or a genetic counselor.
- **Show di number dem.** Di chat pipeline always show di raw probability dem beside di explanation, so yu can check di explanation.
- **Name di limit dem pon a slide:** 130 patient, wan data source, possible batch effect, 4 subtype only, an no clinical validation.
- **Cite di dataset** an follow im license term dem.

## Question fi confirm wid di student before 0:00

Dese answer can change di plan, so a mentor fi get dem before di sprint start:

1. **Wat exactly di dataset a?** Name, link, an license. It de-identified aready?
2. **Wat di 50 value dem a?** Expression level (an pon wat scale), mutation, copy number, or real sequence? If dem a DNA sequence instead a number, di classifier step need a different design, so flag it early.
3. **Di gene dem a di PAM50 panel or anodda published set?** If so, di fact sheet can cite dat work direct.
4. **Wat a di four subtype label, an how much patient have each?**
5. **Wat she want di user dem fi tek weh most?** Fi understand wat a subtype mean, or fi see how a classifier reach im answer? Di answer decide how much a di explanation dataset cover general subtype question versus explain result.
6. **She a work wid a full team a four?** If no, cut di stretch experiment an keep di classifier, di explainer, an di evaluation.
