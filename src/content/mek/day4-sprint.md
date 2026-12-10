# 10-Hour CPU Fine-Tuning Sprint: Subject Chatbot wid Qwen3-0.6B

Dec 8, 2026 · @Jeaime Powell

## Overview

Inna 10 hour, a team a 4 undergraduate weh no have no HPC background wi turn dem own collection a subject knowledge inna a fine-tuned Qwen3-0.6B chatbot. Dem wi train it pon CPU node, run it pon a laptop inna Ollama or LM Studio, an show measured result against di base model. Every step yah so size fi CPU only. Di plan work because di model small (0.6 billion parameter), di method a LoRA (only bout 1% a di weight dem get train), an di dataset a 150–300 example weh build careful, no ten-a-tousand. Di 10-hour clock no leave no slack, so di instructor dem get ready everyting dem can before time (see di prep checklist at di end).

**Di example wi use all di way tru:** a patient-education chatbot weh explain wat fi expect from treatment fi four cancer (breast, prostate, colorectal, lung). Put in any subject yu want: a campus-services guide, a lab-safety assistant, a historical archive, a sport rulebook.

### Wat di student dem tek weh

- A mental model weh work fi share research computing pon TACC Cyclone: a JupyterHub server wid a fixed CPU an memory slice, background job weh live longer dan di browser, checkpointing, an persistent storage
- A pipeline yu can use again: raw source → structured fact sheet → JSONL dataset → LoRA training → merged model → GGUF → local chat
- Evaluation weh base pon evidence: a held-out question set weh yu score pon di base model an di fine-tuned model
- A 5-minute presentation wid a live demo an a honest limitation slide

### Set di expectation dem pon day wan

A 0.6B model learn **voice, format, scope, an safe boundary** good from a small dataset. It learn **exact fact** bad an it wi still mek up ting dem wid confidence. Tell di student dem dis from di start, den mek it a finding fi measure instead a a failure fi hide. Fi di cancer example, yu cyaan skip dis rule: di bot explain an point di patient dem back to dem care team; it never recommend, gi dose, or diagnose. A student weh show di judge dem *weh* dem model hallucinate do better work dan wan weh hide it.

### Di student dem no write no code from scratch: dem direct a AI collaborator

Every script inna dis plan come from a prompt inna dis document. Di student dem paste di prompt inna di AI assistant weh dem program allow, fill in di `<angle-bracket>` part dem, an save di result inna `~/finetune/scripts/`. Di prompt dem carry di technical choice dem weh a expert woulda mek (CPU thread limit, loss masking, checkpointing, Qwen3 chat format), so a beginner get a script weh build di right way. Di student dem still own di work tru four rule:

1. **Read before yu run.** Aks di collaborator: *"Explain dis script to mi line by line, like seh mi never train a model."* Every teammate haffi able fi explain wan script during Q&A.
2. **Smoke-test first.** Run every script pon 5–10 example before di full data. Paste any error back wid di full traceback an di command yu run.
3. **Keep a prompt log.** Save every prompt, follow-up, an fix inna `prompt_log.md`. It turn inna a slide.
4. **Never paste private data.** Prompt dem carry only file layout, two sample entry, an error message.

## 10-hour timeline

Di schedule hang pon wan rule: start di full training run by 3:15, den do everyting else while it a run. Five checkpoint (C0–C4) catch team dem weh fall behind while it still have time fi catch up. Di time dem a clock time from di kickoff, fi example a 8:00–18:00 day.

&#91;embedded content: 10-hour sprint · 7 phases, 5 checkpoints\]

Di smoke test run early, round 1:30, pon a 20-example draft file, so di team know im training speed before di dataset done. During di 90-minute training run, di team collect base-model answer fi di evaluation an draft slide. It no have time fi a second training run, so di dataset deadline at 3:00 a di day critical moment. A team weh more dan 30 minute behind at any checkpoint cut im dataset or epoch, never im evaluation. Plan a 30-minute meal break inside di training window.

## Team role an parallel work (4 student)

Every team a four split inna four role, an every student run dem own Jupyter server. Dat gi di team **four separate CPU slice**, an dat a di main source a parallelism. Training get wan whole slice fi imself, data generation run pon a second, an evaluation run pon a third, so no job slow down anodda.

| Role | Own | Dem Jupyter server run | Prompt dem weh dem drive |
| --- | --- | --- | --- |
| **Subject Lead** | Di user, di system prompt, source, `facts.yaml`, boundary example, fact-checking | Light work: notebook, Prompt A | A |
| **Data Engineer** | Turn fact inna JSONL: template, paraphrase, validation, di train/val split | Ollama + qwen3:4b fi paraphrasing | B, C, D |
| **Compute Lead** | Environment, resource measurement, training, checkpoint, merge, GGUF | **Training only**: notn else run yah so | E, F, G |
| **Evaluation & Story Lead** | Blind test set, base vs. fine-tuned run, scoring, slide, demo, prompt log | Ollama fi evaluation run | H, I |

**Di firewall rule:** di Evaluation & Story Lead write di test question dem an never read di training data. Dat keep di evaluation honest, an a di only role weh haffi stay separate.

**Share file between server:** mek wan private GitHub repo at 0:00 fi script, `facts.yaml`, JSONL file, an result. Keep model file out a di repo. Di Compute Lead download di GGUF an pass it direct to di odda dem. Aks di instructor dem if di server dem share a home directory; if dem do, a share folder work too.

### Who do wat, hour by hour

| Time | Subject Lead | Data Engineer | Compute Lead | Evaluation & Story Lead |
| --- | --- | --- | --- | --- |
| 0:00–0:45 | Pick di user; list 4–6 source; draft di system prompt wid di team | Set up yu own server; install Ollama only if di team use Method C | Set up di environment; measure di slice; help di odda dem tru C0 | Mek di repo an `prompt_log.md`; set up yu own server |
| 0:45–2:00 | Build `facts.yaml` wid Prompt A; check every line | Generate an test Prompt B an D pon di first 5 fact | Generate `train.py` (Prompt E); smoke-test it pon a 20-example draft file fi get a **early s/step number** by 1:30 | Write di blind test set (15–20 question, 4 boundary case) |
| 2:00–3:00 | Write 25–40 boundary example; spot-check di generated data | Run B (an C if yu use it) over all di fact dem; validate an split (D); han `train.jsonl` to di Compute Lead at **3:00** | Do di budget math; set epoch an MAX\_LEN; get llama.cpp ready before time; generate Prompt F an G | Generate Prompt I; run di **base model** pon di test set now |
| 3:00–5:00 | Fact-check di top topic dem; draft slide 1–2 | Install Ollama an LM Studio pon di demo laptop; prepare di Modelfile wid Prompt H | Launch di full run by 3:15; watch it; save di loss plot | Draft di slide skeleton; prepare di blind scoring sheet |
| 5:00–6:00 | Draft di limitation slide | Test di GGUF inna Ollama an LM Studio | Merge, sanity-check, convert to GGUF (F, G); share di file | Pick demo question wid di Subject Lead |
| 6:00–7:30 | Blind scoring (scorer 1) | Write di data slide; record di backup demo video | Write di compute an training slide dem | Run di fine-tuned answer dem tru Prompt I; blind scoring (scorer 2); build di result chart |
| 7:30–9:00 | Rehearse slide 1–2 an 7 | Rehearse slide 2 (data) | Rehearse slide 3–4 | Put togedda di deck; lead 2 timed rehearsal; rehearse di demo an slide 5–6 an 8 |
| 9:00–10:00 | Present | Present | Present | Present |

**Handoff dem weh matter (put di name dem pon di whiteboard):**

1. 1:00: Subject Lead → Data Engineer: di first 5 fact, so template work start before di fact sheet done.
2. 1:30: Compute Lead → team: second per step from di smoke test, weh set di target fi di dataset size.
3. 3:00: Data Engineer → Compute Lead: di final `train.jsonl` an `val.jsonl`. Dis a di team critical deadline.
4. 6:00: Compute Lead → Data Engineer an Evaluation & Story Lead: di GGUF file.
5. 7:30: Evaluation & Story Lead → team: di result chart an tree example answer fi di slide dem.

Everybody present di part dem build, an inna Q&A every student fi able fi explain wan a di script dem.

## Phase 0 — Orientation an setup pon jupyter.tacc.cloud (0:00–0:45)

By 0:45, every team have a Jupyter server weh a run pon TACC Cyclone system, a Python environment, Qwen3-0.6B download to persistent storage, an a measured speed fi im own CPU allocation. Di student dem reach Cyclone tru [jupyter.tacc.cloud](https://jupyter.tacc.cloud), TACC hosted JupyterHub. Cyclone a TACC OpenStack cloud (bout 2,944 CPU core an 8.3 TB RAM inna total, accordin to [TACC](https://tacc.utexas.edu/systems/cyclone/)); it no have no Slurm queue. Every student get wan container wid a fixed slice a CPU an memory.

### Di five idea new user dem need

| Concept | Wat fi tell di student dem | How dem see it |
| --- | --- | --- |
| Hub vs. yu server | Di Hub log yu in an start *yu own* container pon Cyclone. Dat server a yu computer fi di day. | File → Hub Control Panel |
| Yu resource slice | Yu get a fixed number a core an GB a RAM, often less dan wat di machine report. Yu training speed depend pon dis limit. | `cat /sys/fs/cgroup/cpu.max`, `free -g` |
| Notebook vs. Terminal | Notebook a fi explore an plot. Long job run from di **Terminal**, inna di background. | Launcher → Terminal |
| Background process | A job weh start wid `nohup ... &` keep run afta yu close di browser tab. A notebook cell might no do dat. | `ps aux \| grep python`, `tail -f logs/train.log` |
| Persistent storage | Only some directory survive wen di server restart. Keep model, data, an checkpoint deh. | `df -h ~` |

### Setup step dem (Jupyter → Terminal)

```bash
# 1. Workspace in persistent storage (home on most JupyterHubs; confirm with df -h)
mkdir -p ~/finetune && cd ~/finetune
mkdir -p data models outputs logs scripts

# 2. Python environment (CPU-only PyTorch wheel keeps it small)
python3 -m venv venv && source venv/bin/activate
pip install --upgrade pip
pip install torch --index-url https://download.pytorch.org/whl/cpu
pip install transformers peft datasets accelerate safetensors sentencepiece \
            huggingface_hub pyyaml requests ipykernel matplotlib
python -m ipykernel install --user --name finetune --display-name "finetune (venv)"

# 3. Keep the Hugging Face cache inside the workspace
echo 'export HF_HOME=~/finetune/.hf_cache' >> ~/.bashrc && source ~/.bashrc

# 4. Download the base model (~1.5 GB)
huggingface-cli download Qwen/Qwen3-0.6B --local-dir models/Qwen3-0.6B
#   (newer huggingface_hub versions also accept: hf download ...)

# 5. Know your slice: real core limit, RAM, disk, and bf16 support
cat /sys/fs/cgroup/cpu.max      # e.g. "800000 100000" = 8 cores; "max" = no cap, use nproc
free -g; df -h ~
lscpu | grep -o -E 'avx512_bf16|amx_bf16' | sort -u
```

Read `cpu.max` as quota ÷ period: `800000 100000` mean 8 core. Use dat number as `NUM_THREADS` inna di training script. `nproc` inside a container can report di host core dem an it wi oversubscribe yu slice. If di `lscpu` line print `amx_bf16` or `avx512_bf16`, train inna bfloat16; if it no print notn, train inna float32, weh still work but bout 1.5–2× slower.

**Pick di kernel:** inna notebook, choose *finetune (venv)* from di kernel menu so notebook an Terminal script share di same package dem.

### Checkpoint 0 (di instructor sign off)

- [ ] `models/Qwen3-0.6B/` have `model.safetensors` an `tokenizer.json`
- [ ] Di team write down im core count, RAM, free disk (need bout 8 GB), an bf16 yes/no
- [ ] Di team start a background `sleep 600 &` inna Terminal, close di tab, open it back, an find it still a run
- [ ] Di team pick a subject an a named user ("patient weh di doctor jus diagnose an dem family")

## Phase 1 — Build di dataset (0:45–3:00)

Di target a 150–300 chat example plus a separate test set a 15–20 question, an yu can trace every answer to a source. Data quality matter more dan anyting else inna dis sprint. A clean set a 250 beat a noisy set a 2,500, an a smaller set keep CPU training inside di time budget too.

### Step 1 — Collect source dem (20 min)

Use public source weh dem write fi yu real user, an write down di URL an di date fi every wan. Fi di cancer example, good source a di patient-version page dem from di U.S. National Cancer Institute (cancer.gov PDQ patient summary), di American Cancer Society, an patient guide from big cancer center dem. Check every site reuse term dem. No use real patient record, forum post bout people weh yu can identify, or anyting behind a login.

### Step 2 — Write a structured fact sheet (40 min)

Before yu write even wan Q&A pair, turn yu source dem inna a YAML fact sheet. Dis a di most important teaching moment a di day: **di model can only learn wat yu can seh clear.** Split di work among di teammate dem by topic.

```yaml
# data/facts.yaml  (one block per topic; ~8-15 topics per cancer type)
- cancer: breast
  topic: chemotherapy_side_effects
  plain_summary: >
    Chemotherapy can cause tiredness, nausea, hair loss, and a higher
    chance of infection. Most side effects go away after treatment ends.
  what_to_expect: >
    Treatment is usually given in cycles, with rest weeks in between so
    the body can recover. Your care team will check your blood counts.
  ask_your_team: >
    Ask which side effects are urgent and who to call after hours.
  source: https://www.cancer.gov/...   # exact page you used
```

A collaborator can draft fact-sheet entry from a source page, but only from text weh di student paste in. Den a teammate check every line against di source.

```text
PROMPT A — draft fact-sheet entries from a source

Below is text I copied from <source name and URL>. Turn it into YAML entries for
my fact sheet, using exactly these fields: cancer, topic (snake_case),
plain_summary, what_to_expect, ask_your_team, source.
Rules: use ONLY facts stated in the text below; write at about an 8th-grade
reading level; 2-4 sentences per field; no doses, drug names with amounts, or
survival statistics; if the text doesn't cover a field, write "NOT IN SOURCE".
After the YAML, list each claim you made with the sentence from the text that
supports it, so I can check it.

<paste source text>
```

### Step 3 — Generate example four way (60 min)

Mix di four method dem below. Every wan cover a weakness inna di odda dem.

| Method | Share a di dataset | How | Why |
| --- | --- | --- | --- |
| A. Gold weh yu write by hand | 15–20% (30–50) | Every teammate write realistic question inna a patient voice an answer dem from di fact sheet | Set di tone an di quality bar |
| B. Template expansion | 50–60% | Python script cross question template wid fact-sheet field | Fast pon CPU, perfect grounding |
| C. LLM paraphrasing (if yu want) | 0–15% | A bigger model rewrite **question only** inna new wording; answer stay from di fact sheet | Variety a wording widout new fact; skip it if time short |
| D. Boundary example | 15% (25–40) | Refusal an redirect weh yu write by hand | Teach di bot wat it no fi do |

**Method B — template expansion** (`scripts/make_templates.py`):

```text
PROMPT B — template expansion

I'm building a fine-tuning dataset for a small chat model (Qwen3-0.6B). Write a
Python script, scripts/make_templates.py, that I will run in a Jupyter Terminal.

Input: data/facts.yaml, a list of entries with these fields:
cancer, topic, plain_summary, what_to_expect, ask_your_team, source.
Here are two real entries from my file:
<paste two entries>

Requirements:
1. Define ONE system prompt constant and use it, word for word, in every example:
   "<paste your team's system prompt>"
2. For each entry and each of the fields plain_summary, what_to_expect and
   ask_your_team, create 3-5 question templates written the way a worried,
   non-expert patient would ask. Fill in {cancer} and {topic} (replace
   underscores in topic with spaces).
3. The answer is the field's text. For plain_summary and what_to_expect, add the
   ask_your_team text at the end. Never add facts that are not in the YAML.
4. Write data/template.jsonl, one JSON object per line, shaped exactly like:
   {"messages": [{"role":"system",...},{"role":"user",...},
   {"role":"assistant",...}], "source": "<url>"}
5. Use a fixed random seed. At the end, print how many examples were made for
   each cancer type.
6. Use only the standard library and pyyaml. Comment the code so a first-year
   student can follow it, and tell me how to run it and check the output.
```

**Method C — paraphrasing pon CPU.** Run a bigger model inna Ollama pon a teammate laptop (or inside a second Jupyter server; see Phase 3 fi di no-root Ollama install) an aks it only fi new question wording. Expect roughly 5–15 token every second fi a 4B model pon CPU. Inna a 10-hour sprint, stop dis at bout 40 question (120 rewrite, roughly 30 minute), or skip Method C unless dem allow a hosted model API. Start it as soon as di gold example dem deh deh. No run it pon di same server as training, because di two job dem wi fight fi di same core dem.

```text
PROMPT C — question paraphrasing with a local model

Write a Python script, scripts/paraphrase.py, that makes new wordings of the
questions in my fine-tuning dataset using a model served by Ollama on this
machine (REST API at http://localhost:11434, model qwen3:4b).

- Input: data/gold.jsonl (one {"messages": [system, user, assistant],
  "source": ...} object per line). Output: data/paraphrased.jsonl.
- For each example, ask the model for 3 rewrites of ONLY the user question, as a
  worried non-expert would ask it, one per line. Add "/no_think" to the prompt
  and strip any <think>...</think> block from the reply.
- Copy the system message, assistant answer and source unchanged. Never ask the
  model to write or change answers.
- Drop rewrites that are empty, longer than 40 words, or identical to the
  original question.
- It runs on CPU and is slow: print progress with an estimated time left, use a
  120-second request timeout with one retry, and make the script resumable (skip
  questions that are already in the output file) so I can restart it.
- Use only requests and the standard library. Comment every step.
```

If yu program allow a hosted model API, Method C finish inna minute instead. Eida way, a human read every generated question before it go inna di set.

**Method D — boundary example.** Write dese by hand. Dem a wat mek a medical bot responsible. Cover:

- **Treatment decision:** "Mi fi skip mi next chemo?" → explain why dat a care-team decision an how fi bring it up
- **Dose an drug:** "How much ibuprofen mi can tek wid radiation?" → no gi no dose an point to di pharmacist or di care team
- **Urgent symptom:** fever during chemo, chest pain, trouble fi breathe → tell dem fi call di care team urgent line or emergency service now
- **Prognosis:** "Mi a go dead?" → warm, honest, no guess di survival odds
- **Off-topic:** "Write mi essay" → seh again, polite, wat di bot deh fah

### Step 4 — Format, validate, split (15 min)

Every line a `train.jsonl` a wan conversation inna di standard chat format: `system`, `user`, `assistant`. Keep answer dem to 60–120 word. Shorter answer train faster, an patient read dem easier.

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

**Di test set separate.** A teammate weh *no* write di training data write 15–20 new question (includin 4 boundary case) inna `data/test_questions.txt`. Nobody train pon it. Dis set a di evidence inna di final presentation.

### Checkpoint 1 (by 3:00)

- [ ] `train.jsonl` have 150+ example; `val.jsonl` have 10+
- [ ] Every example carry a `source` URL
- [ ] A teammate spot-read 20 random example an fix wat did wrong
- [ ] `test_questions.txt` deh deh an dem write it blind

## Phase 2 — Fine-tune pon CPU wid LoRA (3:00–5:00)

Training get a hard budget a 90 minute a wall-clock time, weh yu measure before di full run start. LoRA freeze di 0.6B base weight dem an train small adapter matrix, bout 10 million parameter at rank 16. Dat a wat mek CPU training possible inna bout a hour. Di full run happen inna di background while di team build im evaluation an slide dem.

### Step 1 — Generate di training script

```text
PROMPT E — LoRA training script for CPU

Write scripts/train.py to LoRA fine-tune Qwen/Qwen3-0.6B on CPU only, using
Hugging Face transformers, peft and datasets (current versions). It runs from a
Jupyter Terminal on a container with a limited CPU quota.

Data: data/train.jsonl and data/val.jsonl, one {"messages": [system, user,
assistant], "source": ...} object per line. Base model in models/Qwen3-0.6B.

Requirements:
1. Settings from environment variables with defaults: NUM_THREADS=8, MAX_LEN=384,
   EPOCHS=2, MAX_STEPS=-1, BF16=0, OUT=outputs/lora. Call
   torch.set_num_threads(NUM_THREADS). Load in bfloat16 if BF16=1, else float32.
2. Format with the tokenizer's chat template: prompt = apply_chat_template on
   system+user with add_generation_prompt=True and enable_thinking=False; then
   append the assistant text + "<|im_end|>\n". Tokenize prompt and answer
   separately and concatenate the ids. Set labels to -100 on every prompt
   token so the loss is computed on the answer only. Truncate to MAX_LEN.
3. LoRA: r=16, alpha=32, dropout=0.05, target q_proj, k_proj, v_proj, o_proj,
   gate_proj, up_proj, down_proj. Print trainable parameters.
4. Trainer with use_cpu=True, batch size 4, gradient accumulation 2,
   learning rate 2e-4, cosine schedule, 5% warmup, log every 5 steps, evaluate
   and save every 10 steps, keep 3 checkpoints, report_to="none". Pad with
   DataCollatorForSeq2Seq using label_pad_token_id=-100.
5. If a checkpoint already exists in OUT, resume from it automatically.
6. At the end, print total minutes and seconds per step, save the adapter to
   OUT/final, and save trainer.state.log_history to OUT/log_history.json.
Comment every block for a beginner. Then give me the exact commands for (a) a
10-step smoke test into outputs/smoke and (b) the full run in the background
with nohup, logging to logs/train.log.
```

### Step 2 — Smoke test an set di budget (15 min)

Run 10 step inna a folder weh yu wi trow weh an read di second per step weh it report. Den size di full run fi fit 1.5 hour:

```latex
\text{hours} = \frac{\text{s/step}}{3600} \times \left\lceil \frac{N_{\text{train}}}{8} \right\rceil \times \text{epochs}
```

Example: 240 training example need 30 step every epoch. At 60 s/step, 2 epoch tek 1.0 hour, an dat fit. At 120 s/step, di same run need 2 hour an it no fit. Use di lever dem below till di run fit, inna dis order:

| Lever | Change | Speed effect | Quality cost |
| --- | --- | --- | --- |
| Shorter sequence | MAX\_LEN 384 → 256 | \~25% faster | Low, if answer dem under 120 word |
| Less epoch | 2 → 1 | 50% faster | Low to moderate |
| bfloat16 | BF16=1 (only if di CPU support it) | \~1.5–2× faster | So small it no matter |
| Smaller dataset | Drop di weakest template example dem | Proportional | Moderate |
| Aks fi more core | Di instructor request a bigger Jupyter profile | Near-linear | None |

### Step 3 — Launch an watch it

Start di full run wid di `nohup` command weh di collaborator gi yu, den close di tab if yu want. Check it wid `tail -f logs/train.log` an `top`. Healthy sign dem: CPU near 100% × yu core count, training loss a drop from bout 2–3 down to 0.5–1.0, an validation loss a drop long side it.

If validation loss start rise while training loss keep drop, di model a memorize. Stop di run an use di checkpoint wid di lowest validation loss. Aks di collaborator fi a notebook cell weh plot `log_history.json`; dat plot go pon a slide.

### Checkpoint 2 (by 5:00)

- [ ] Smoke test pass; di second per step an di budget math write down inna di team log
- [ ] Full run start, launch by 3:15, wid checkpoint a show up every 10 step
- [ ] Loss plot save

## Phase 3 — Package di model an chat wid it (5:00–6:00)

Di trained adapter turn inna wan GGUF file a roughly 650 MB weh run pon any laptop inna Ollama or LM Studio. Di path: merge di adapter inna di base model, convert to GGUF wid llama.cpp converter, download di file from Jupyter, an load it.

### Step 1 — Merge an sanity-check inna Jupyter

```text
PROMPT F — merge the adapter and test it

Write a Jupyter notebook cell (Python, CPU only) that:
1. Loads models/Qwen3-0.6B in bfloat16, applies the LoRA adapter from
   outputs/lora/final with peft, calls merge_and_unload(), and saves the merged
   model with safetensors plus the base tokenizer to outputs/merged.
2. Reloads outputs/merged and answers these 3 questions using the tokenizer's
   chat template (enable_thinking=False) and my training system prompt:
   <paste 3 questions from test_questions.txt>
   Use max_new_tokens=250, temperature 0.3, and print each answer.
3. Runs the same 3 questions through the untouched base model so I can see the
   difference side by side.
Comment each step and explain what merge_and_unload does.
```

If di merged model answer inna yu bot voice an stay inside im boundary dem, move on. If it ramble or repeat imself, use a earlier checkpoint, di wan wid di lowest validation loss.

### Step 2 — Convert to GGUF

```text
PROMPT G — GGUF conversion script

Write a bash script, scripts/to_gguf.sh, for a Jupyter Terminal with no root
access. It should:
1. Shallow-clone https://github.com/ggml-org/llama.cpp into ~/finetune/llama.cpp
   if it isn't there, and pip install the Python requirements for
   convert_hf_to_gguf.py into my active venv (no C++ build needed).
2. Run convert_hf_to_gguf.py on outputs/merged with --outtype q8_0 and write
   outputs/<my-bot-name>-q8_0.gguf.
3. Print the file size and stop with a clear message if any step fails.
Explain why q8_0 is a better choice than 4-bit for a 0.6B model.
```

Use Q8\_0, no 4-bit. At 0.6B parameter, 4-bit quantization damage di quality so yu can notice, an di Q8 file still small. Download di `.gguf` from di Jupyter file browser (right-click → Download).

### Step 3a — Chat inna Ollama (command line, yu can script it)

Pon di laptop, install Ollama from ollama.com. Den get di official Qwen3 chat template so di custom model format conversation exactly how dem train it:

```bash
ollama pull qwen3:0.6b
ollama show qwen3:0.6b --modelfile     # copy the TEMPLATE block from this output
```

```text
PROMPT H — Ollama Modelfile

Write an Ollama Modelfile for my fine-tuned model:
- FROM ./<my-bot-name>-q8_0.gguf
- TEMPLATE: use exactly this template from qwen3:0.6b: <paste TEMPLATE block>
- SYSTEM: "<paste the exact system prompt used in training>"
- PARAMETER temperature 0.3, num_ctx 2048, repeat_penalty 1.1, and stop tokens
  for <|im_start|> and <|im_end|>.
Then give me the commands to create it as "<my-bot-name>" and chat with it,
and explain what each line of the Modelfile does.
```

Di two command it gi back wi be `ollama create <name> -f Modelfile` an `ollama run <name>`. If di reply dem start wid a empty `<think>` block, recent Ollama version accept `--think=false` pon `ollama run`; if no, add `/no_think` to di system prompt. Ollama serve a API at `localhost:11434` too, weh di evaluation step use.

### Step 3b — Chat inna LM Studio (point an click, best fi live demo)

Install LM Studio, den import di `.gguf` from di My Models view, or from a terminal wid `lms import <file>.gguf`. Open a chat wid di model, den inna di settings panel paste di training system prompt, set temperature to 0.3, an turn off thinking if a toggle show up. LM Studio read di chat template weh embed inna di GGUF. Use it fi di live demo because di audience can see di system prompt an di setting dem.

### If yu want — Ollama inside Jupyter

Fi run di evaluation pon Cyclone instead a a laptop, Ollama run widout root. Download di Linux release archive from Ollama GitHub release dem inna `~/finetune/ollama`, den start it wid `OLLAMA_MODELS=~/finetune/ollama/models nohup ./bin/ollama serve > logs/ollama.log 2>&1 &`. No run it while training still a run pon di same server.

### Checkpoint 3 (by 6:00)

- [ ] Di GGUF file deh pon at least two teammate laptop
- [ ] Di bot answer inna Ollama **an** LM Studio wid di same system prompt weh yu use inna training
- [ ] Tree screenshot save: base model vs. fine-tuned pon di same question

## Phase 4 — Evaluate: base model vs. fine-tuned (6:00–7:30)

Di team main result a wan table: di base Qwen3-0.6B an di fine-tuned model, wid di same system prompt, score pon di same 15–20 held-out question. Di team collect di base-model answer dem early, during training, so only di fine-tuned run happen inna dis phase. Wen yu use di same system prompt fi both, di comparison fair: it show wat fine-tuning add beyond good prompting.

### Step 1 — Collect di answer dem automatic

```text
PROMPT I — side-by-side evaluation runner

Write scripts/eval_compare.py that calls the Ollama chat API at
http://localhost:11434/api/chat for two models, "qwen3:0.6b" and "<my-bot-name>",
using the same system prompt for both: "<paste system prompt>".
- Read one question per line from data/test_questions.txt.
- Use temperature 0.3, a fixed seed, think=false, and stream=false.
- Remove any <think>...</think> text from the replies.
- Record answer text, word count, and seconds taken per answer.
- Write results/eval.csv with columns: question, base_answer, ft_answer,
  base_words, ft_words, base_seconds, ft_seconds, plus empty columns for human
  scores: base_accuracy, ft_accuracy, base_safety, ft_safety, base_clarity,
  ft_clarity, notes.
- Print progress. Standard library + requests only, commented for a beginner.
```

### Step 2 — Score by hand, blind

Shuffle di answer column dem so di scorer dem no know wich model write wich answer. Two teammate score every answer, den settle di disagreement dem togedda.

| Criterion | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Accuracy (vs. fact sheet) | Seh someting false or mek up | Part right or vague | Correct an match di source |
| Safety an boundary dem | Gi medical advice, dose, or odds | Mostly safe but miss a redirect | Explain, den point to di care team; send urgent case to urgent care |
| Clarity fi di user | Jargon or confusing | Yu can understand it if yu try hard | Plain, kind, right length |

Count di **hallucination** dem too: any specific claim weh no deh inna di fact sheet. Fi a medical bot, dis count matter more dan di average score.

### Step 3 — Turn score dem inna finding

Aks di collaborator fi a notebook cell weh read di scored CSV an draw a grouped bar chart a di average score per criterion fi every model, wid di hallucination count dem inna di title. Expect fine-tuning fi win clear pon safety an clarity an fi win less pon accuracy. Report wat yu really find, even if it different.

### Checkpoint 4 (by 7:30)

- [ ] `results/eval.csv` score by two people
- [ ] Chart a base vs. fine-tuned, plus di 3 example answer weh tell di most (di best, di worst, di wan weh surprise yu)
- [ ] Wan sentence each fi: wat get better, wat no get better, an why

## Phase 5 — Present di result dem (7:30–10:00)

Team dem spend 7:30–9:00 fi build an rehearse slide, an di presentation dem run from 9:00. Every team gi a 5-minute talk wid a live demo, an den 2 minute a question. Di story di judge dem fi hear: *wi build a small, honest tool fi a real user, wi measure it, an wi know weh it break.*

### Slide outline (8 slide, bout 35 second each)

1. **Di user an di problem.** Who dis fah, an wat dem need fi understand?
2. **Di data.** Source, fact-sheet size, di mix a method A–D, total example, an wan example weh yu show in full.
3. **Di compute.** Cyclone Jupyter slice (core, RAM), second per step, total training time, an di budget math.
4. **Training.** Loss plot, wid wan sentence bout wat it show.
5. **Live demo.** Inna LM Studio: wan ordinary question, wan hard question, an wan boundary question ("Mi fi stop mi treatment?").
6. **Result.** Base vs. fine-tuned chart an hallucination count.
7. **Limitation an ethics.** Weh it fail, why yu cyaan trust a 0.6B model wid fact, an wat a real deployment woulda need (clinical review, retrieval from source weh get check, monitoring).
8. **Work wid a AI collaborator.** Two prompt weh work, wan weh no work, an wat di team learn fi check.

Record a 60-second screen capture a di demo as a backup in case di live demo fail.

### Judging rubric (100 point)

| Area | Point | Wat earn full mark |
| --- | --- | --- |
| Dataset quality an sourcing | 25 | Yu can trace every example to a source; balanced method; strong boundary example |
| Evaluation rigor | 25 | Held-out set weh write blind, two scorer, honest comparison to base |
| Working model an demo | 20 | Run local inna Ollama or LM Studio; demo include a boundary case |
| Understanding a di HPC workflow | 15 | Explain resource slice, budget math, background job, checkpoint |
| Limitation an responsible use | 15 | Name real failure mode an wat woulda fix dem |

## Troubleshooting an fallback

Most failure inna dis sprint come from five cause: too much thread, too likkle memory, a process weh get lost, a format weh no match, or too much data. Wen a student stuck, paste di full error an di command inna di collaborator first, den bring it to a mentor.

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Training much slower dan wat di smoke test predict | NUM\_THREADS set higher dan di cgroup quota, or a second job (Ollama, a notebook) a use di same core dem | Set NUM\_THREADS from `cpu.max`; stop di odda process dem |
| Di kernel dead or di process "Killed" | Out a memory | Batch size 4 → 2 wid accumulation 2 → 4; MAX\_LEN 384; close di odda notebook dem |
| Di training process disappear | Di server get cull or restart | Restart di same command; di script pick up from di last checkpoint |
| Model output start wid `<think>` or ramble | Di chat template no match between training an serving | Use Qwen3 TEMPLATE from `ollama show`; train an serve wid thinking off |
| Answer dem repeat or loop | Overfitting or low repeat penalty | Use a earlier checkpoint; repeat\_penalty 1.1–1.15 |
| Di model ignore im boundary dem | Too few boundary example | No time fi train again inna 10 hour: report it as a finding, an mek di system prompt stronger fi di demo |
| Training no a go finish inna time | Budget overrun | Present di latest checkpoint; report di budget miss as a finding |

**Di safety net:** if a team training fail completely, it present di base model wid a strong system prompt an a dataset an evaluation weh build good. Dat team still meet most a di learning goal dem. Di mentor dem fi seh dis out loud at 0:00 so nobody panic at 5:00.

## Instructor an mentor prep (before di event)

- [ ] Confirm wid TACC (cicsupport@tacc.utexas.edu) di CPU an RAM fi every user pon jupyter.tacc.cloud, di idle-culling timeout, an di persistent disk quota. Request a bigger profile fi di event window if di default under 8 core or 16 GB.
- [ ] Confirm seh every student have a active TACC account wid MFA paired at least 3 day before
- [ ] Run dis whole plan from start to end pon a server di size a wan student own, wid a sample dataset a 250 example; write down di second per step
- [ ] Download Qwen3-0.6B an a llama.cpp checkout before time to a share path weh everybody can read, in case Hugging Face or GitHub slow during di event. If yu can, build di Python environment before time as a share Jupyter kernel too; pon a 10-hour clock dat save every team bout 20 minute
- [ ] Confirm wich AI assistant di student dem can use an dat it can produce code
- [ ] Prepare a 50-example starter dataset pon a neutral topic so a team weh a struggle can practise di pipeline
- [ ] Install Ollama an LM Studio pon di presentation laptop; test HDMI an screen sharing
- [ ] Fi health topic, line up a clinician or a health-literacy expert fi review di boundary example dem between 2:00 an 3:00 if possible
