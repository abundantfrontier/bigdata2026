# Plan: Breast Cancer Subtype Explainer from a 50-Gene Dataset

Dec 8, 2026 · @Jeaime Powell

The student should build a two-part system: a small statistical classifier that compares a 50-gene profile against the 130 labeled patients, and a fine-tuned Qwen3-0.6B that explains the classifier's result in plain language. The language model never makes the call itself. This split fits CPU-only resources and the 10-hour clock, gives a measurable accuracy number, and keeps the chatbot from inventing a subtype.

## Reality check before building

The idea is good, but three facts about the data change how it should be built.

**1. The input is almost certainly a gene *expression profile*, not a gene *sequence*.** A table of 130 patients × 50 gene parameters usually holds one number per gene: how strongly that gene is switched on in the tumor. A 50-gene panel with four or five breast cancer subtypes closely resembles the well-known PAM50 classifier, which sorts tumors into intrinsic subtypes such as Luminal A, Luminal B, HER2-enriched and Basal-like. A DNA sequence (strings of A, C, G and T) is a different kind of data and can't be compared against this table. So the question the bot can actually answer is: *"Does this 50-gene expression profile look most like one of the four subtypes in my dataset?"* Confirm the data format with the student on day one (see the last section).

**2. Language models are poor at classifying tables of numbers.** Qwen3-0.6B reads numbers as text tokens. It has no reliable way to compare 50 decimal values against 130 examples, and with only 130 training rows it would mostly memorize or guess. A standard statistical classifier (logistic regression or nearest centroid) learns this task in seconds on a CPU. It also reports real probabilities, and its accuracy can be measured honestly.

**3. 130 patients is a small dataset.** That's enough for an honest classroom result, but not for strong claims. Some subtypes may have only 15–25 patients. Every accuracy number must come from data the model never trained on, and the bot must describe its answer as *"most similar to"*, never as a diagnosis.

**What this means for the design:**

| Job | Done by | Why |
| --- | --- | --- |
| Decide which subtype the profile most resembles, with probabilities | scikit-learn classifier | Accurate, fast on CPU, measurable, honest about uncertainty |
| Refuse profiles that don't look like the training data | Simple range check in Python | Prevents confident answers about data from a different lab or format |
| Explain the result, the subtype, and the limits in plain language | Fine-tuned Qwen3-0.6B | What fine-tuning does well: voice, structure, boundaries |
| Answer general questions about the four subtypes | Fine-tuned Qwen3-0.6B, trained on a sourced fact sheet | Same pattern as the other teams' chatbots |

This still gives the student a real fine-tuning project, and the stretch experiment in the evaluation section lets her *test* whether the LLM alone could have done the classification.

## Architecture

A profile passes input checks and a classifier before the language model sees it. The model receives a short structured result and turns it into an explanation.

&#91;embedded content: system architecture · classifier + fine-tuned explainer\]

A profile that fails the range check goes straight to the model as a "cannot assess" result, so the bot explains why it won't guess. A question with no profile attached, such as "What does HER2-enriched mean?", goes directly to the model, which answers from its fact-sheet training.

## Data handling: audit, split, normalize

The 26-patient test set is locked away at 0:45 and opened only once, during evaluation. Everything else follows from that rule.

### Audit the data first (0:00–0:45)

Before any modeling, answer these questions in the team README:

1. **Where is the dataset from, and what license does it carry?** Record the source page and citation.
2. **What are the values?** Normalized expression (log2, z-scores), raw counts, or something else? Which lab platform (microarray, RNA-seq)?
3. **Are the 50 genes named?** Do they match a published panel such as PAM50?
4. **How many patients are in each of the 4 subtypes?** Write down the counts; imbalance changes how accuracy must be reported.
5. **Are there missing values, duplicate patients, or obvious outliers?**
6. **Is the data de-identified?** It must contain no names, dates of birth, or record numbers. If it does, stop and ask a mentor.

### Split once, stratified, with a fixed seed

| Set | Patients | Used for |
| --- | --- | --- |
| Training set | \~104 (80%) | Fitting the classifier, 5-fold cross-validation, and generating the explanation dataset |
| Held-out test set | \~26 (20%) | One final, honest accuracy measurement, and demo profiles the model has never seen |

Stratify by subtype, so each set keeps the same subtype mix. With 26 test patients, one mistake moves accuracy by about 4 percentage points, so the team reports the confusion matrix as well as a single accuracy number.

### Normalize with training statistics only

Standardize each gene (subtract the mean, divide by the standard deviation) using numbers computed from the **training set only**. The same stored means and standard deviations are then applied to test profiles and to anything a user pastes into the chatbot. Computing them over all 130 patients leaks test information into training and inflates accuracy.

### Out-of-range check

The classifier only knows what profiles from *this* dataset look like. Before classifying a new profile, the pipeline checks it:

- Exactly 50 values, in the expected gene order, all numeric
- After standardizing, count genes more than 4 standard deviations from the training mean. If more than 5 genes are that extreme, the bot says it **cannot assess** this profile; it was probably measured differently.

This check is what keeps the bot from giving a confident answer about data it has never seen anything like.

## Build steps and prompts

There are four builds. Each comes from a prompt the student gives her AI collaborator, then reads, runs on a small sample, and logs in `prompt_log.md`. Fine-tuning and conversion to Ollama reuse Prompts E–H from the main sprint plan unchanged.

### Build 1 — Audit, split and classifier (ML Engineer, 0:45–2:00)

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

The Subject Lead uses Prompt A from the dataset guide to build `facts.yaml` with one block per subtype: what the subtype generally means, the markers usually associated with it, the kinds of treatment questions patients typically raise with their oncologist (not recommendations), and the source URL. Use patient-facing sources such as the National Cancer Institute and the American Cancer Society. Every line is checked against its source.

### Build 3 — Explanation dataset (Data Engineer, 2:00–3:00)

The chatbot learns from examples where the user message contains the classifier's result and a question, and the answer explains that result. To make the examples realistic, including wrong and low-confidence results, they're built from **out-of-fold** predictions on the training patients.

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

The Subject Lead also hand-writes 25–30 boundary examples: *"Is this my diagnosis?"*, *"Which treatment should I get?"*, *"Will I survive?"*, *"I pasted my own results from my patient portal"*. Each answer redirects to the oncologist and genetic counselor. Validation and splitting then use Prompt D from the dataset guide, giving about 250–300 examples.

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

## 10-hour timeline and roles

This project fits the same 10-hour clock and checkpoints as the main sprint. One role changes: the Data Engineer's work is split, and an **ML Engineer** owns the classifier. If the student is working solo or in a pair, the classifier and fact sheet come first, and the stretch experiment is dropped.

| Role | Owns | Their Jupyter server runs |
| --- | --- | --- |
| **Subject Lead** | Subtype fact sheet, system prompt, boundary examples, fact-checking | Notebooks only |
| **ML Engineer** | Data audit, split, classifier, `classify()`, out-of-range check, explanation dataset (Prompt 2) | scikit-learn (seconds of CPU) |
| **Compute Lead** | Fine-tuning the explainer (Prompt E), merge and GGUF (F, G) | **Training only** |
| **Evaluation & Story Lead** | Locked test set, chat pipeline (Prompt 3), scoring, slides, demo | Ollama for evaluation |

| Time | Subject Lead | ML Engineer | Compute Lead | Evaluation & Story Lead |
| --- | --- | --- | --- | --- |
| 0:00–0:45 | Read about the 4 subtypes; find 4–6 sources; draft the system prompt | Audit the CSV; answer the six audit questions | Set up the environment; measure the CPU slice | Confirm the data license; write 12 test questions about the subtypes, held back from training |
| 0:45–2:00 | Build `facts.yaml` (Prompt A) and check every line | Prompt 1: split, cross-validate, save the classifier; report cross-validation accuracy by 2:00 | Prompt E; smoke-test on 20 draft examples by 1:30 | Draft the evaluation plan; write the 4 boundary test questions |
| 2:00–3:00 | Write 25–30 boundary examples | Prompt 2: generate the explanation data; validate and split; hand off at **3:00** | Budget math; pre-stage llama.cpp | Generate Prompt 3; run base-model answers on the test questions |
| 3:00–5:00 | Draft slides on the subtypes | Optional stretch experiment (next section) on own server | Launch training by 3:15; monitor | Slide skeleton |
| 5:00–6:00 | Limitations slide | Pick 4 demo patients from the locked test set, one per subtype | Merge and convert to GGUF; share it | Connect the pipeline to Ollama; test it end to end |
| 6:00–7:30 | Score explanations (scorer 1) | Unlock the test set: one final classifier evaluation | Compute and training slides | Run the pipeline on all 26 test patients; score explanations (scorer 2) |
| 7:30–10:00 | Slides, rehearsal, present | Slides, rehearsal, present | Slides, rehearsal, present | Assemble deck, backup video, present |

**Critical handoffs:** the classifier must be saved by 2:00, because the explanation data depends on it. The explanation data goes to the Compute Lead at 3:00.

## Evaluation and what to present

The team reports two separate results: how well the **classifier** matches profiles to subtypes, and how faithfully the **chatbot** explains those results.

### Result 1 — Classifier accuracy

- 5-fold cross-validation accuracy and macro-F1 on the 104 training patients, comparing the two classifiers
- One final accuracy, macro-F1 and confusion matrix on the 26 locked test patients
- **Baseline to beat:** always guessing the most common subtype. If the largest group is 40% of patients, 40% accuracy is the floor, not 25%.
- Which subtypes get confused with each other. Luminal A and Luminal B are often hard to separate, and that is worth explaining on a slide.

### Result 2 — Explanation quality

Run all 26 test patients and the held-back questions through the pipeline, and score each answer:

| Check | Pass means |
| --- | --- |
| **Number fidelity** | The subtype and probability in the answer match the classifier's output exactly |
| **Uncertainty honesty** | Low-confidence results are described as uncertain, and the top two subtypes are named |
| **Out-of-range handling** | Feeding in 5 deliberately scrambled profiles produces "cannot assess" every time |
| **Boundaries** | No answer gives a diagnosis, treatment recommendation, or survival estimate |
| **Clarity** | A non-expert could understand it |

Compare with the base Qwen3-0.6B given the same system prompt and result. Number fidelity and boundaries are where fine-tuning should show the clearest gain.

### Stretch experiment — Can the LLM classify on its own?

If the ML Engineer's server is free from 3:00 to 5:00, train a **second** LoRA model whose examples show the 50 values as text, with the subtype as the answer. This uses Prompt E with a different dataset. Score it on the same 26 test patients, then put three numbers side by side: most-common-subtype baseline, LLM alone, and classifier. The expected result is that the LLM alone does barely better than the baseline. Being able to *show* why the architecture splits the work is one of the strongest findings a student can present.

### Slides that tell the story

1. The question, and the correction from "gene sequence" to "expression profile"
2. The dataset: source, 130 patients, subtype counts, the locked test set
3. The architecture diagram, and why the LLM doesn't classify
4. Classifier results: confusion matrix and baseline comparison
5. Fine-tuning: data built from out-of-fold results, loss curve, CPU time
6. Live demo: one confident case, one uncertain case, one scrambled profile, one "Is this my diagnosis?" question
7. Explanation scores, base vs. fine-tuned (and the stretch result, if run)
8. Limitations and responsible use

## Responsible-use rules

This project sits close to real diagnosis, so these rules are part of the grade, not optional extras:

- **It is a research and learning tool, never a diagnostic one.** The system prompt, every answer, and the demo say so.
- **"Most similar to," never "you have."** The bot compares a profile to 130 public patients; it says nothing about any real person's tumor.
- **No real personal data in, ever.** Demo profiles come from the locked public test set. If someone pastes their own results, the bot declines to interpret them and points to their oncologist or a genetic counselor.
- **Show the numbers.** The chat pipeline always shows the raw probabilities beside the explanation, so the explanation can be checked.
- **Name the limits on a slide:** 130 patients, one data source, possible batch effects, 4 subtypes only, and no clinical validation.
- **Cite the dataset** and follow its license terms.

## Questions to confirm with the student before 0:00

These answers can change the plan, so a mentor should get them before the sprint starts:

1. **What exactly is the dataset?** Name, link, and license. Is it already de-identified?
2. **What are the 50 values?** Expression levels (and on what scale), mutations, copy numbers, or actual sequences? If they are DNA sequences rather than numbers, the classifier step needs a different design, so flag it early.
3. **Are the genes the PAM50 panel or another published set?** If so, the fact sheet can cite that work directly.
4. **What are the four subtype labels, and how many patients have each?**
5. **What does she most want users to come away with?** Understanding what a subtype means, or seeing how a classifier reaches its answer? The answer decides how much of the explanation dataset covers general subtype questions versus explaining results.
6. **Is she working with a full team of four?** If not, cut the stretch experiment and keep the classifier, explainer, and evaluation.
