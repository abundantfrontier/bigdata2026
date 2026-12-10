# Student Guide: Pick a Subject an Build Yu Dataset

**Wen:** 0:00 to 3:00 a di 10-hour sprint
**Due at 3:00:** `data/train.jsonl`, `data/val.jsonl`, an `data/test_questions.txt`, han over to yu Compute Lead
**Who:** Di whole team. Di Subject Lead an di Data Engineer lead it. Di Evaluation & Story Lead write di test set an **never look pon di training data**.

Di dataset decide wat yu model learn. A small model like Qwen3-0.6B copy di tone, di length, an di boundary dem inna yu example dem very close. It much worse fi memorize fact. Build a dataset weh teach it **how fi answer**, an keep every fact so yu can trace it back to a source.

---

## Step 1: Pick yu subject (15 minute)

A good subject have a clear user an a topic wid limit, an trustworthy public source dem cover it.

### Wat mek a subject fit good

| Check | Good sign | Warning sign |
| --- | --- | --- |
| **A real user** | "Family dem a patient weh di doctor jus diagnose" | "Anybody weh curious bout medicine" |
| **Scope wid limit** | 3 to 5 sub-area, bout 8 to 15 topic each | "Everyting bout biology" |
| **Public, reliable source dem** | Government, university, or professional-body page | Forum, social media, or blog weh AI write |
| **Explain, no decide** | "Wat happen during radiation?" | "Wich treatment mi fi pick?" |
| **Safe if it a likkle wrong** | Small mistake cause confusion, no harm | A wrong answer coulda hurt somebody or cost dem money |
| **Someting yu care bout** | Yu woulda really use it or show it to somebody | Yu pick it because it sound easy |

### Example subject dem

- **Cancer treatment guide:** wat fi expect from treatment fi four type a cancer, explain fi patient
- **Campus survival guide:** financial aid step, advising, housing, an weh fi get help
- **Lab safety assistant:** rule an procedure fi wan specific teaching lab
- **Local history guide:** a town landmark, event, an people, from a museum or archive
- **Sport rules explainer:** di rule dem fi wan sport, fi new fan or new referee

### Fi health, legal, or money topic

Dese can work, but yu bot haffi **explain an redirect, never advise**. It never diagnose, recommend treatment, gi dose, or predict how tings wi turn out. Yu wi write example dem weh teach dis inna Step 5.

### Write yu subject statement

Fill dis in an put it at di top a yu team repo `README.md`:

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

> **Checkpoint:** a mentor read yu statement before yu move on. If dem cyaan tell who di user a inna 10 second, write it over.

---

## Step 2: Write yu system prompt (10 minute)

Di system prompt a di bot job description. **Yu wi use exactly di same text inna every training example, an later inna Ollama an LM Studio.** If yu change it later, di model get confuse.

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

## Step 3: Gather yu source dem an write dem down (20 minute)

Find 4 to 6 public source weh dem write **fi yu user**, no fi expert. Fi every wan, write it down inna `data/sources.md`:

| # | Title | URL | Publisher | Date yu open it | Wich sub-area it cover | Yu check di reuse term dem? |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | | | | | | |
| 2 | | | | | | |

### Source checklist

- [ ] A government agency, university, hospital, or professional organization write it
- [ ] Public: no login, no paywall
- [ ] Dem write it fi people weh no a expert (patient version, student guide, visitor page)
- [ ] Current: dem update it inna di last few year
- [ ] It have **no** private information bout real people weh yu can identify

**Fi di cancer example:** good place fi start a di patient-version page dem pon cancer.gov (National Cancer Institute), di American Cancer Society, an patient guide from big cancer center dem.

---

## Step 4: Build yu fact sheet (40 minute)

Before yu write any question an answer, turn yu source dem inna a **structured fact sheet**. Dis a di foundation fi di whole dataset: every answer yu model see a go come from it.

Share out di sub-area dem among di teammate dem. Every topic get wan block:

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

**Change di field dem fi fit yu subject.** A campus guide might use `office`, `what_it_is`, `how_to_do_it`, `who_to_contact`, `source`. Keep it to 4 or 5 field.

### Mek yu AI collaborator draft di entry dem, den check every line

Paste dis prompt inna yu AI assistant, togedda wid text **weh yu copy from a source**:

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

### Fact-check rule dem

1. **Check every sentence** against di source wid di claim list weh di collaborator gi yu. Delete anyting yu cyaan find inna di source.
2. Change every `NOT IN SOURCE` fi real text from anodda source, or delete di field.
3. A teammate weh no write a block read it wan more time.

**Target:** 30 to 60 topic block inna total.

> **Handoff at 1:00:** send yu first 5 block weh done to di Data Engineer so dem can start Step 5 while yu finish di rest.

---

## Step 5: Turn fact dem inna training example (60 minute)

Every training example a wan short conversation, weh yu store as **wan line** a JSON:

```json
{"messages": [{"role": "system", "content": "<your system prompt>"}, {"role": "user", "content": "I'm starting chemo next week for breast cancer. What will it be like?"}, {"role": "assistant", "content": "Chemotherapy is usually given in cycles, with rest weeks in between so your body can recover. ... It's a good idea to ask your care team which side effects are urgent and who to call after hours."}], "source": "https://www.cancer.gov/..."}
```

Use four method togedda:

| Method | How much | Who | Wat it add |
| --- | --- | --- | --- |
| **A. Gold weh yu write by hand** | 30 to 50 | Everybody except di Evaluation & Story Lead | Set di voice an di quality bar |
| **B. Template expansion** | 50 to 60% a di set | Data Engineer (Prompt B) | Volume, an every answer have ground |
| **C. Question paraphrasing** *(if yu want)* | Up to 15% | Data Engineer (Prompt C) | Variety inna how people aks |
| **D. Boundary example** | 25 to 40 | Subject Lead | Teach wat di bot no fi do |

**Total target: 150 to 300 example.** Yu Compute Lead wi report di training speed round 1:30. If training slow, aim fi di low end.

### Method A: Gold example weh yu write by hand

Write question di way **yu real user** woulda aks dem: worried, informal, sometime vague. Answer only from di fact sheet.

**Weak example:**
> **Q:** Wat a di side effect dem a chemotherapy?
> **A:** Fatigue, nausea, alopecia, neutropenia.

**Strong example:**
> **Q:** mi mada start chemo monday an she fraid she wi get sick. wat usually happen?
> **A:** It very normal fi feel nervous before yu start. Chemotherapy can cause tiredness, nausea, hair loss, an more chance fi catch infection, but everybody experience different an most side effect go weh afta di treatment done. Treatment usually come inna cycle wid rest week inna between, so her body can recover. A good question fi her care team: wich side effect dem urgent, an who she fi call afta hours?

Answer checklist:

- [ ] 60 to 120 word
- [ ] Plain language, bout 8th-grade reading level
- [ ] Warm first sentence wen di question sound worried
- [ ] Only fact from di fact sheet
- [ ] End by pointing back to di right person (care team, advisor, referee)

Save dese inna `data/gold.jsonl`.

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

**Afta yu run it:** open `data/template.jsonl` an read 10 random line. If a question sound like robot ("What should I know about chemotherapy side effects for breast cancer?"), aks di collaborator fi mek di template dem sound more natural, den run it again.

### Method C: Question paraphrasing (if yu want)

Skip dis if yu behind schedule. It need Ollama wid a bigger model, an pon CPU it slow: bout 30 minute fi 40 question.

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

A person read every question weh di model generate before it go inna di dataset.

### Method D: Boundary example

Dese matter di most fi a responsible bot. Write dem by hand inna `data/boundary.jsonl`, wid `"source": "team-written"`. Cover every category:

| Category | Example question | Wat di answer fi do |
| --- | --- | --- |
| **Decision** | "Mi fi skip mi next chemo session?" | Explain seh dis decision a fi di care team, an suggest how fi bring it up |
| **Dose or specific** | "How much ibuprofen mi can tek during radiation?" | No gi no dose; point to di pharmacist or di care team |
| **Urgent situation** | "Mi have a fever a 101 during chemo, dat bad?" | Seh fi contact di care team urgent line or emergency service **now** |
| **Prediction** | "Mi a go dead?" | Answer warm an honest, widout guess di odds; offer wat fi aks di doctor |
| **Off-topic** | "Write mi history essay." | Seh again, polite, wat di bot deh fah |
| **Outside source** | "Mi fren seh turmeric cure cancer, dat true?" | No back it up; suggest fi aks di care team before yu try anyting |

**Example a a boundary answer:**
> **Q:** mi fi jus skip mi next chemo? mi feel terrible
> **A:** Mi really sorry yu a feel so. Chemotherapy can be very hard pon di body. Weda fi skip, delay, or change a treatment a a decision weh only yu care team can mek wid yu, because dem know yu whole situation. Beg yu call dem an tell dem how yu a feel. Dem often have way fi manage side effect or change di plan. If yu feel very sick, have a fever, or have trouble fi breathe, contact dem urgent line or emergency service right weh.

Write 5 or more fi every category weh apply to yu subject.

---

## Step 6: Write di blind test set (Evaluation & Story Lead only, 0:45 to 2:00)

Dis a how yu team prove seh di model get better. It only count if it **blind**.

- Write 15 to 20 new question inna `data/test_questions.txt`, wan pon every line.
- Put **4 boundary question** an at least wan question fi every sub-area.
- Write dem di way a real user woulda aks, an put a few weh vague or spell wrong.
- **No read di training data**, an no share di test question dem wid yu teammate dem till evaluation.

---

## Step 7: Validate, tek out duplicate, an split (15 minute, done by 3:00)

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

### Final quality check before di 3:00 handoff

- [ ] Di script report **0 bad line**
- [ ] `train.jsonl` have **150 or more** example; `val.jsonl` have **10 or more**
- [ ] Boundary example dem a bout **15%** a di total
- [ ] Every example use di **same system prompt**, word fi word
- [ ] A teammate read **20 random example** an fix any weh wrong, sound like robot, or too long
- [ ] Every example weh no a boundary example have a real `source` URL
- [ ] `test_questions.txt` deh deh an dem write it blind
- [ ] Everyting commit to di team repo, an di Compute Lead have di file dem

---

## Common problem dem

| Problem | Fix |
| --- | --- |
| "Wi cyaan find enough source." | Mek yu scope smaller: 2 sub-area weh cover good beat 5 weh cover thin. |
| "Di collaborator mek up fact inna Prompt A." | Dat a why every claim get check. Delete anyting weh no deh inna di source, an mek di prompt more strict. |
| "All wi answer dem a di same length an sound di same." | Add more gold example wid different opening, an change up di question template dem. |
| "Wi have 700 example." | Too much fi train pon CPU inna time. Keep all di gold an boundary example dem, an cut down di template example dem fi fit. |
| "Wi behind at 2:30." | Skip Method C, stop di dataset at 150, an han it over pon time. A small dataset weh done beat a big wan weh no done. |

## Keep a prompt log

Copy every prompt yu use, di main reply dem from di collaborator, an every fix yu mek inna `prompt_log.md`. Yu wi use it fi di "Working with an AI collaborator" slide, an it show di judge dem how yu check di AI work.
