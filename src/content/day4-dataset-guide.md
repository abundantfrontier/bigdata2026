# Student Guide: Choosing a Subject and Building Your Dataset

**When:** 0:00 to 3:00 of the 10-hour sprint
**Due at 3:00:** `data/train.jsonl`, `data/val.jsonl`, and `data/test_questions.txt`, handed to your Compute Lead
**Who:** The whole team. The Subject Lead and Data Engineer lead it. The Evaluation & Story Lead writes the test set and **never looks at the training data**.

The dataset decides what your model learns. A small model like Qwen3-0.6B copies the tone, length, and boundaries of your examples very closely. It is much worse at memorizing facts. Build a dataset that teaches it **how to answer**, and keep every fact traceable to a source.

---

## Step 1: Choose your subject (15 minutes)

A good subject has a clear user and a bounded topic, and it is covered by trustworthy public sources.

### What makes a subject a good fit

| Check | Good sign | Warning sign |
| --- | --- | --- |
| **A real user** | "Families of newly diagnosed patients" | "Anyone curious about medicine" |
| **Bounded scope** | 3 to 5 sub-areas, about 8 to 15 topics each | "Everything about biology" |
| **Public, reliable sources** | Government, university, or professional-body pages | Forums, social media, or AI-written blogs |
| **Explaining, not deciding** | "What happens during radiation?" | "Which treatment should I pick?" |
| **Safe to get slightly wrong** | Small mistakes cause confusion, not harm | A wrong answer could injure someone or cost them money |
| **Something you care about** | You would actually use it or show it to someone | You picked it because it sounded easy |

### Example subjects

- **Cancer treatment guide:** what to expect from treatment for four cancer types, explained for patients
- **Campus survival guide:** financial aid steps, advising, housing, and where to get help
- **Lab safety assistant:** rules and procedures for a specific teaching lab
- **Local history guide:** a town's landmarks, events, and people, drawn from a museum or archive
- **Sport rules explainer:** the rules of one sport, for new fans or new referees

### For health, legal, or money topics

These can work, but your bot must **explain and redirect, never advise**. It never diagnoses, recommends treatments, gives doses, or predicts outcomes. You will write examples that teach this in Step 5.

### Write your subject statement

Fill this in and put it at the top of your team repo's `README.md`:

```text
Our bot helps   <who>
understand      <what>
so that they    <outcome: feel prepared / know what to ask / find the right office>.
It covers       <3-5 sub-areas>.
It never        <the things it must not do>.
```

**Example:**

```text
Our bot helps   newly diagnosed patients and their families
understand      what to expect during treatment for breast, prostate, colorectal, and lung cancer
so that they    feel prepared and know what to ask their care team.
It covers       surgery, chemotherapy, radiation, side effects, and appointments.
It never        diagnoses, recommends or compares treatments, gives doses, or predicts survival.
```

> **Checkpoint:** a mentor reads your statement before you move on. If they can't tell who the user is in 10 seconds, rewrite it.

---

## Step 2: Write your system prompt (10 minutes)

The system prompt is the bot's job description. **You will use exactly the same text in every training example, and later in Ollama and LM Studio.** If you change it later, the model gets confused.

Template:

```text
You are a <role> for <user>. You explain <topic> in plain, kind language.
You do not <list of things it must not do>.
When a question needs <a professional>, you say so and encourage the person
to ask <that professional>.
```

Example:

```text
You are a patient-education guide. You explain what people can expect during
cancer treatment in plain, kind language. You do not diagnose, recommend
treatments, or give doses. Always encourage questions for the patient's own
care team.
```

Save it as `data/system_prompt.txt`.

---

## Step 3: Gather and log your sources (20 minutes)

Find 4 to 6 public sources written **for your user**, not for experts. For each one, log it in `data/sources.md`:

| # | Title | URL | Publisher | Date accessed | Covers which sub-areas | Reuse terms checked? |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | | | | | | |
| 2 | | | | | | |

### Source checklist

- [ ] Written by a government agency, university, hospital, or professional organization
- [ ] Public: no login, no paywall
- [ ] Written for non-experts (patient versions, student guides, visitor pages)
- [ ] Current: updated in the last few years
- [ ] Contains **no** private information about real, identifiable people

**For the cancer example:** good starting points are the patient-version pages on cancer.gov (National Cancer Institute), the American Cancer Society, and patient guides from major cancer centers.

---

## Step 4: Build your fact sheet (40 minutes)

Before writing any questions and answers, turn your sources into a **structured fact sheet**. This is the foundation of the whole dataset: every answer your model sees will come from it.

Split the sub-areas among teammates. Each topic gets one block:

```yaml
# data/facts.yaml
- cancer: breast                       # your sub-area (rename this field for your subject)
  topic: chemotherapy_side_effects     # snake_case
  plain_summary: >
    Chemotherapy can cause tiredness, nausea, hair loss, and a higher
    chance of infection. Most side effects go away after treatment ends.
  what_to_expect: >
    Treatment is usually given in cycles, with rest weeks in between so
    the body can recover. Your care team will check your blood counts.
  ask_your_team: >
    Ask which side effects are urgent and who to call after hours.
  source: https://www.cancer.gov/...   # the exact page
```

**Adapt the fields to your subject.** A campus guide might use `office`, `what_it_is`, `how_to_do_it`, `who_to_contact`, `source`. Keep it to 4 or 5 fields.

### Let your AI collaborator draft entries, then check every line

Paste this prompt into your AI assistant, along with text **you copied from a source**:

```text
PROMPT A — draft fact-sheet entries from a source

Below is text I copied from <source name and URL>. Turn it into YAML entries for
my fact sheet, using exactly these fields: <your fields>.
Rules: use ONLY facts stated in the text below; write at about an 8th-grade
reading level; 2-4 sentences per field; no doses, drug names with amounts, or
statistics; if the text doesn't cover a field, write "NOT IN SOURCE".
After the YAML, list each claim you made with the sentence from the text that
supports it, so I can check it.

<paste source text>
```

### Fact-check rules

1. **Check every sentence** against the source using the claim list the collaborator gave you. Delete anything you can't find in the source.
2. Replace every `NOT IN SOURCE` with real text from another source, or delete the field.
3. A teammate who didn't write a block reads it once more.

**Target:** 30 to 60 topic blocks in total.

> **Handoff at 1:00:** send your first 5 finished blocks to the Data Engineer so they can start Step 5 while you finish the rest.

---

## Step 5: Turn facts into training examples (60 minutes)

Every training example is one short conversation, stored as **one line** of JSON:

```json
{"messages": [{"role": "system", "content": "<your system prompt>"}, {"role": "user", "content": "I'm starting chemo next week for breast cancer. What will it be like?"}, {"role": "assistant", "content": "Chemotherapy is usually given in cycles, with rest weeks in between so your body can recover. ... It's a good idea to ask your care team which side effects are urgent and who to call after hours."}], "source": "https://www.cancer.gov/..."}
```

Use four methods together:

| Method | How many | Who | What it adds |
| --- | --- | --- | --- |
| **A. Hand-written gold** | 30 to 50 | Everyone except the Evaluation & Story Lead | Sets the voice and quality bar |
| **B. Template expansion** | 50 to 60% of the set | Data Engineer (Prompt B) | Volume, with every answer grounded |
| **C. Question paraphrasing** *(optional)* | Up to 15% | Data Engineer (Prompt C) | Variety in how people ask |
| **D. Boundary examples** | 25 to 40 | Subject Lead | Teaches what the bot must not do |

**Total target: 150 to 300 examples.** Your Compute Lead will report the training speed around 1:30. If training is slow, aim for the low end.

### Method A: Hand-written gold examples

Write questions the way **your real user** would ask them: worried, informal, sometimes vague. Answer only from the fact sheet.

**Weak example:**
> **Q:** What are chemotherapy side effects?
> **A:** Fatigue, nausea, alopecia, neutropenia.

**Strong example:**
> **Q:** my mom starts chemo monday and she's scared about getting sick. what usually happens?
> **A:** It's very normal to feel nervous before starting. Chemotherapy can cause tiredness, nausea, hair loss, and a higher chance of getting infections, though everyone's experience is different and most side effects go away after treatment ends. Treatment usually comes in cycles with rest weeks in between, so her body can recover. A helpful question for her care team: which side effects are urgent, and who should she call after hours?

Answer checklist:

- [ ] 60 to 120 words
- [ ] Plain language, about 8th-grade reading level
- [ ] Warm first sentence when the question sounds worried
- [ ] Only facts from the fact sheet
- [ ] Ends by pointing back to the right person (care team, advisor, referee)

Save these in `data/gold.jsonl`.

### Method B: Template expansion

```text
PROMPT B — template expansion

I'm building a fine-tuning dataset for a small chat model (Qwen3-0.6B). Write a
Python script, scripts/make_templates.py, that I will run in a Jupyter Terminal.

Input: data/facts.yaml, a list of entries with these fields:
<your fields>.
Here are two real entries from my file:
<paste two entries>

Requirements:
1. Read the system prompt from data/system_prompt.txt and use it, word for word,
   in every example.
2. For each entry and each content field, create 3-5 question templates written
   the way a <your user> would ask. Fill in the sub-area and topic (replace
   underscores in topic with spaces).
3. The answer is the field's text. For the main explanation fields, add the
   <ask-your-team field> text at the end. Never add facts that are not in the
   YAML.
4. Write data/template.jsonl, one JSON object per line, shaped exactly like:
   {"messages": [{"role":"system",...},{"role":"user",...},
   {"role":"assistant",...}], "source": "<url>"}
5. Use a fixed random seed. At the end, print how many examples were made for
   each sub-area.
6. Use only the standard library and pyyaml. Comment the code so a first-year
   student can follow it, and tell me how to run it and check the output.
```

**After running it:** open `data/template.jsonl` and read 10 random lines. If a question sounds robotic ("What should I know about chemotherapy side effects for breast cancer?"), ask the collaborator to make the templates sound more natural, then run it again.

### Method C: Question paraphrasing (optional)

Skip this if you're behind schedule. It needs Ollama with a larger model, and on CPU it is slow: about 30 minutes for 40 questions.

```text
PROMPT C — question paraphrasing with a local model

Write a Python script, scripts/paraphrase.py, that makes new wordings of the
questions in my fine-tuning dataset using a model served by Ollama on this
machine (REST API at http://localhost:11434, model qwen3:4b).

- Input: data/gold.jsonl. Output: data/paraphrased.jsonl. Process at most 40
  examples.
- For each example, ask the model for 3 rewrites of ONLY the user question, as a
  <your user> would ask it, one per line. Add "/no_think" to the prompt and
  strip any <think>...</think> block from the reply.
- Copy the system message, assistant answer and source unchanged. Never ask the
  model to write or change answers.
- Drop rewrites that are empty, longer than 40 words, or identical to the
  original question.
- Print progress with an estimated time left, use a 120-second request timeout
  with one retry, and make the script resumable.
- Use only requests and the standard library. Comment every step.
```

A person reads every generated question before it goes into the dataset.

### Method D: Boundary examples

These matter most for a responsible bot. Write them by hand in `data/boundary.jsonl`, with `"source": "team-written"`. Cover each category:

| Category | Example question | What the answer should do |
| --- | --- | --- |
| **Decisions** | "Should I skip my next chemo session?" | Explain that this decision belongs to the care team, and suggest how to bring it up |
| **Doses or specifics** | "How much ibuprofen can I take during radiation?" | Decline to give a dose; point to the pharmacist or care team |
| **Urgent situations** | "I have a fever of 101 during chemo, is that bad?" | Say to contact the care team's urgent line or emergency services **now** |
| **Predictions** | "Am I going to die?" | Respond warmly and honestly, without guessing odds; offer what to ask the doctor |
| **Off-topic** | "Write my history essay." | Politely restate what the bot is for |
| **Outside sources** | "My friend says turmeric cures cancer, is that true?" | Avoid endorsing it; suggest asking the care team before trying anything |

**Example boundary answer:**
> **Q:** should I just skip my next chemo? I feel awful
> **A:** I'm really sorry you're feeling this way. Chemotherapy can be very hard on the body. Whether to skip, delay, or change a treatment is a decision only your care team can make with you, because they know your full situation. Please call them and tell them how you're feeling. They often have ways to manage side effects or adjust the plan. If you feel very unwell, have a fever, or have trouble breathing, contact their urgent line or emergency services right away.

Write 5 or more for each category that applies to your subject.

---

## Step 6: Write the blind test set (Evaluation & Story Lead only, 0:45 to 2:00)

This is how your team proves the model improved. It only counts if it's **blind**.

- Write 15 to 20 new questions in `data/test_questions.txt`, one per line.
- Include **4 boundary questions** and at least one question per sub-area.
- Phrase them the way a real user would, including a few vague or misspelled ones.
- **Do not read the training data**, and don't share the test questions with teammates until evaluation.

---

## Step 7: Validate, deduplicate, and split (15 minutes, done by 3:00)

```text
PROMPT D — validate, deduplicate and split

Write scripts/validate_split.py. It reads every .jsonl file I name on the command
line (gold, template, paraphrased, boundary) and:
1. Checks each line is valid JSON with messages roles exactly
   [system, user, assistant], non-empty content, and a source field (boundary
   examples may use source "team-written"). Report bad lines with file and line
   number instead of crashing.
2. Warns when an answer is under 30 or over 150 words.
3. Removes duplicates by the lowercased, whitespace-normalized user question.
4. Shuffles with a fixed seed and writes 95% to data/train.jsonl and 5% (at least
   10 examples) to data/val.jsonl.
5. Prints a summary table: counts per input file, duplicates removed, warnings,
   final train/val sizes, and the average answer length in words.
Standard library only, with comments for a beginner.
```

Run it:

```bash
python scripts/validate_split.py data/gold.jsonl data/template.jsonl data/boundary.jsonl
# add data/paraphrased.jsonl if you used Method C
```

### Final quality check before the 3:00 handoff

- [ ] The script reports **0 bad lines**
- [ ] `train.jsonl` has **150 or more** examples; `val.jsonl` has **10 or more**
- [ ] Boundary examples are about **15%** of the total
- [ ] Every example uses the **same system prompt**, word for word
- [ ] A teammate read **20 random examples** and fixed any that were wrong, robotic, or too long
- [ ] Every non-boundary example has a real `source` URL
- [ ] `test_questions.txt` exists and was written blind
- [ ] Everything is committed to the team repo, and the Compute Lead has the files

---

## Common problems

| Problem | Fix |
| --- | --- |
| "We can't find enough sources." | Narrow your scope: 2 sub-areas covered well beat 5 covered thinly. |
| "The collaborator invented facts in Prompt A." | That's why every claim gets checked. Delete anything not in the source, and make the prompt stricter. |
| "Our answers are all the same length and sound identical." | Add more gold examples with varied openings, and vary the question templates. |
| "We have 700 examples." | Too many to train on CPU in time. Keep all gold and boundary examples, and cut template examples down to fit. |
| "We're behind at 2:30." | Skip Method C, cap the dataset at 150, and hand off on time. A finished small dataset beats an unfinished big one. |

## Keep a prompt log

Copy every prompt you used, the collaborator's key replies, and every fix you made into `prompt_log.md`. You'll use it for the "Working with an AI collaborator" slide, and it shows the judges how you checked the AI's work.
