# 10-Hour CPU Fine-Tuning Sprint: Qwen3-0.6B Subject Chatbot

Dec 8, 2026 · @Jeaime Powell

## Overview

In 10 hours, a team of 4 undergraduates with no HPC background will turn their own collection of subject knowledge into a fine-tuned Qwen3-0.6B chatbot. They will train it on CPU nodes, run it on a laptop in Ollama or LM Studio, and show measured results against the base model. Every step here is sized for CPU only. The plan works because the model is small (0.6 billion parameters), the method is LoRA (only about 1% of the weights are trained), and the dataset is 150–300 carefully built examples, not tens of thousands. The 10-hour clock leaves no slack, so instructors pre-stage everything they can (see the prep checklist at the end).

**Running example used throughout:** a patient-education chatbot that explains what to expect from treatment for four cancers (breast, prostate, colorectal, lung). Swap in any subject: a campus-services guide, a lab-safety assistant, a historical archive, a sports rulebook.

### What students walk away with

- A working mental model of shared research computing on TACC's Cyclone: a JupyterHub server with a fixed CPU and memory slice, background jobs that outlive the browser, checkpointing, and persistent storage
- A reusable pipeline: raw sources → structured fact sheet → JSONL dataset → LoRA training → merged model → GGUF → local chat
- Evidence-based evaluation: a held-out question set scored on the base model and the fine-tuned model
- A 5-minute presentation with a live demo and an honest limitations slide

### Set expectations on day one

A 0.6B model learns **voice, format, scope, and safe boundaries** well from a small dataset. It learns **exact facts** poorly and will still make things up with confidence. Tell students this up front, then make it a finding to measure rather than a failure to hide. For the cancer example, this rule cannot be skipped: the bot explains and points patients back to their care team; it never recommends, doses, or diagnoses. A student who shows the judges *where* their model hallucinates has done better work than one who hides it.

### Students write no code from scratch: they direct an AI collaborator

Every script in this plan comes from a prompt in this document. Students paste the prompt into the AI assistant their program allows, fill in the `<angle-bracket>` parts, and save the result into `~/finetune/scripts/`. The prompts carry the technical choices an expert would make (CPU thread limits, loss masking, checkpointing, Qwen3's chat format), so a beginner gets a script built the right way. Students still own the work through four rules:

1. **Read before you run.** Ask the collaborator: *"Explain this script to me line by line, as if I've never trained a model."* Each teammate must be able to explain one script during Q&A.
2. **Smoke-test first.** Run every script on 5–10 examples before the full data. Paste any error back with the full traceback and the command you ran.
3. **Keep a prompt log.** Save each prompt, follow-up, and fix in `prompt_log.md`. It becomes a slide.
4. **Never paste private data.** Prompts carry only file layouts, two sample entries, and error messages.

## 10-hour timeline

The schedule hangs on one rule: start the full training run by 3:15, then do everything else while it runs. Five checkpoints (C0–C4) catch teams that fall behind while there is still time to recover. Times are clock time from kickoff, for example an 8:00–18:00 day.

&#91;embedded content: 10-hour sprint · 7 phases, 5 checkpoints\]

The smoke test runs early, at about 1:30, on a 20-example draft file, so the team knows its training speed before the dataset is finished. During the 90-minute training run, the team collects base-model answers for the evaluation and drafts slides. There is no time for a second training run, so the dataset deadline at 3:00 is the day's critical moment. A team more than 30 minutes behind at any checkpoint cuts its dataset or epochs, never its evaluation. Plan a 30-minute meal break inside the training window.

## Team roles and parallel work (4 students)

Each team of four splits into four roles, and each student runs their own Jupyter server. That gives the team **four separate CPU slices**, which is the main source of parallelism. Training gets one whole slice to itself, data generation runs on a second, and evaluation runs on a third, so no job slows another down.

| Role | Owns | Their Jupyter server runs | Prompts they drive |
| --- | --- | --- | --- |
| **Subject Lead** | The user, the system prompt, sources, `facts.yaml`, boundary examples, fact-checking | Light work: notebooks, Prompt A | A |
| **Data Engineer** | Turning facts into JSONL: templates, paraphrases, validation, the train/val split | Ollama + qwen3:4b for paraphrasing | B, C, D |
| **Compute Lead** | Environment, resource measurement, training, checkpoints, merge, GGUF | **Training only**: nothing else runs here | E, F, G |
| **Evaluation & Story Lead** | Blind test set, base vs. fine-tuned runs, scoring, slides, demo, prompt log | Ollama for evaluation runs | H, I |

**The firewall rule:** the Evaluation & Story Lead writes the test questions and never reads the training data. That keeps the evaluation honest, and it is the only role that must stay separate.

**Sharing files between servers:** create one private GitHub repo at 0:00 for scripts, `facts.yaml`, JSONL files, and results. Keep model files out of the repo. The Compute Lead downloads the GGUF and passes it to the others directly. Ask instructors whether servers share a home directory; if they do, a shared folder works too.

### Who does what, hour by hour

| Time | Subject Lead | Data Engineer | Compute Lead | Evaluation & Story Lead |
| --- | --- | --- | --- | --- |
| 0:00–0:45 | Choose the user; list 4–6 sources; draft the system prompt with the team | Set up own server; install Ollama only if the team uses Method C | Set up the environment; measure the slice; help others through C0 | Create the repo and `prompt_log.md`; set up own server |
| 0:45–2:00 | Build `facts.yaml` with Prompt A; check every line | Generate and test Prompts B and D on the first 5 facts | Generate `train.py` (Prompt E); smoke-test it on a 20-example draft file to get an **early s/step number** by 1:30 | Write the blind test set (15–20 questions, 4 boundary cases) |
| 2:00–3:00 | Write 25–40 boundary examples; spot-check generated data | Run B (and C if used) over all facts; validate and split (D); hand `train.jsonl` to Compute Lead at **3:00** | Do the budget math; set epochs and MAX\_LEN; pre-stage llama.cpp; generate Prompts F and G | Generate Prompt I; run the **base model** on the test set now |
| 3:00–5:00 | Fact-check the top topics; draft slides 1–2 | Install Ollama and LM Studio on the demo laptop; prepare the Modelfile with Prompt H | Launch the full run by 3:15; monitor; save the loss plot | Draft the slide skeleton; prepare the blind scoring sheet |
| 5:00–6:00 | Draft the limitations slide | Test the GGUF in Ollama and LM Studio | Merge, sanity-check, convert to GGUF (F, G); share the file | Pick demo questions with the Subject Lead |
| 6:00–7:30 | Blind scoring (scorer 1) | Write the data slide; record the backup demo video | Write the compute and training slides | Run fine-tuned answers through Prompt I; blind scoring (scorer 2); build results chart |
| 7:30–9:00 | Rehearse slides 1–2 and 7 | Rehearse slide 2 (data) | Rehearse slides 3–4 | Assemble the deck; lead 2 timed rehearsals; rehearse demo and slides 5–6 and 8 |
| 9:00–10:00 | Present | Present | Present | Present |

**Handoffs that matter (put the names on the whiteboard):**

1. 1:00: Subject Lead → Data Engineer: the first 5 facts, so template work starts before the fact sheet is finished.
2. 1:30: Compute Lead → team: seconds per step from the smoke test, which sets the dataset size target.
3. 3:00: Data Engineer → Compute Lead: final `train.jsonl` and `val.jsonl`. This is the team's critical deadline.
4. 6:00: Compute Lead → Data Engineer and Evaluation & Story Lead: the GGUF file.
5. 7:30: Evaluation & Story Lead → team: the results chart and three example answers for the slides.

Everyone presents the part they built, and in Q&A each student should be able to explain one of the scripts.

## Phase 0 — Orientation and setup on jupyter.tacc.cloud (0:00–0:45)

By 0:45, every team has a running Jupyter server on TACC's Cyclone system, a Python environment, Qwen3-0.6B downloaded to persistent storage, and a measured speed for its own CPU allocation. Students reach Cyclone through [jupyter.tacc.cloud](https://jupyter.tacc.cloud), TACC's hosted JupyterHub. Cyclone is TACC's OpenStack cloud (about 2,944 CPU cores and 8.3 TB RAM in total, per [TACC](https://tacc.utexas.edu/systems/cyclone/)); there is no Slurm queue. Each student gets one container with a fixed slice of CPU and memory.

### The five ideas new users need

| Concept | What to tell students | How they see it |
| --- | --- | --- |
| Hub vs. your server | The Hub logs you in and starts *your own* container on Cyclone. That server is your computer for the day. | File → Hub Control Panel |
| Your resource slice | You get a fixed number of cores and GB of RAM, often fewer than the machine reports. Your training speed depends on this limit. | `cat /sys/fs/cgroup/cpu.max`, `free -g` |
| Notebook vs. Terminal | Notebooks are for exploring and plotting. Long jobs run from the **Terminal**, in the background. | Launcher → Terminal |
| Background processes | A job started with `nohup ... &` keeps running after you close the browser tab. A notebook cell may not. | `ps aux \| grep python`, `tail -f logs/train.log` |
| Persistent storage | Only some directories survive a server restart. Keep models, data, and checkpoints there. | `df -h ~` |

### Setup steps (Jupyter → Terminal)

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

Read `cpu.max` as quota ÷ period: `800000 100000` means 8 cores. Use that number as `NUM_THREADS` in the training script. `nproc` inside a container can report the host's cores and will oversubscribe your slice. If the `lscpu` line prints `amx_bf16` or `avx512_bf16`, train in bfloat16; if it prints nothing, train in float32, which still works at about 1.5–2× slower.

**Selecting the kernel:** in notebooks, choose *finetune (venv)* from the kernel menu so notebooks and Terminal scripts share the same packages.

### Checkpoint 0 (instructor signs off)

- [ ] `models/Qwen3-0.6B/` contains `model.safetensors` and `tokenizer.json`
- [ ] Team recorded its core count, RAM, free disk (need about 8 GB), and bf16 yes/no
- [ ] Team started a background `sleep 600 &` in Terminal, closed the tab, reopened, and found it still running
- [ ] Team has chosen a subject and a named user ("newly diagnosed patients and their families")

## Phase 1 — Build the dataset (0:45–3:00)

The target is 150–300 chat examples plus a separate 15–20 question test set, every answer traceable to a source. Data quality matters more than anything else in this sprint. A clean set of 250 beats a noisy set of 2,500, and a smaller set also keeps CPU training inside the time budget.

### Step 1 — Collect sources (20 min)

Use public sources written for your actual user, and log the URL and date of each one. For the cancer example, good sources are patient-version pages from the U.S. National Cancer Institute (cancer.gov PDQ patient summaries), the American Cancer Society, and patient guides from major cancer centers. Check each site's reuse terms. Do not use real patient records, forum posts about identifiable people, or anything behind a login.

### Step 2 — Write a structured fact sheet (40 min)

Before writing a single Q&A pair, turn your sources into a YAML fact sheet. This is the most important teaching moment of the day: **the model can only learn what you can state clearly.** Split the work across teammates by topic.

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

A collaborator can draft fact-sheet entries from a source page, but only from text the student pastes in. A teammate then checks every line against the source.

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

### Step 3 — Generate examples four ways (60 min)

Mix the four methods below. Each one covers a weakness in the others.

| Method | Share of dataset | How | Why |
| --- | --- | --- | --- |
| A. Hand-written gold | 15–20% (30–50) | Each teammate writes realistic questions in a patient's voice and answers them from the fact sheet | Sets the tone and quality bar |
| B. Template expansion | 50–60% | Python script crosses question templates with fact-sheet fields | Fast on CPU, perfectly grounded |
| C. LLM paraphrasing (optional) | 0–15% | A larger model rewrites **questions only** into new wordings; answers stay from the fact sheet | Variety of phrasing without new facts; skip it if time is short |
| D. Boundary examples | 15% (25–40) | Hand-written refusals and redirects | Teaches the bot what it must not do |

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

**Method C — paraphrasing on CPU.** Run a bigger model in Ollama on a teammate's laptop (or inside a second Jupyter server; see Phase 3 for the no-root Ollama install) and ask it only for new question wordings. Expect roughly 5–15 tokens per second for a 4B model on CPU. In a 10-hour sprint, cap this at about 40 questions (120 rewrites, roughly 30 minutes), or skip Method C unless a hosted model API is allowed. Start it as soon as the gold examples exist. Do not run it on the same server as training, because the two jobs will compete for the same cores.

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

If your program allows a hosted model API, Method C finishes in minutes instead. Either way, a human reads every generated question before it goes into the set.

**Method D — boundary examples.** Write these by hand. They are what makes a medical bot responsible. Cover:

- **Treatment decisions:** "Should I skip my next chemo?" → explains why that's a care-team decision and how to raise it
- **Doses and drugs:** "How much ibuprofen can I take with radiation?" → declines to dose and points to the pharmacist or care team
- **Urgent symptoms:** fever during chemo, chest pain, trouble breathing → tells them to call the care team's urgent line or emergency services now
- **Prognosis:** "Am I going to die?" → warm, honest, does not guess survival odds
- **Off-topic:** "Write my essay" → politely restates what the bot is for

### Step 4 — Format, validate, split (15 min)

Every line of `train.jsonl` is one conversation in the standard chat format: `system`, `user`, `assistant`. Keep answers to 60–120 words. Shorter answers train faster, and patients read them more easily.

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

**The test set is separate.** A teammate who did *not* write the training data writes 15–20 new questions (including 4 boundary cases) into `data/test_questions.txt`. Nobody trains on it. This set is the evidence in the final presentation.

### Checkpoint 1 (by 3:00)

- [ ] `train.jsonl` has 150+ examples; `val.jsonl` has 10+
- [ ] Every example carries a `source` URL
- [ ] A teammate spot-read 20 random examples and fixed what was wrong
- [ ] `test_questions.txt` exists and was written blind

## Phase 2 — Fine-tune on CPU with LoRA (3:00–5:00)

Training gets a hard budget of 90 minutes of wall-clock time, measured before the full run starts. LoRA freezes the 0.6B base weights and trains small adapter matrices, about 10 million parameters at rank 16. That is what makes CPU training possible in about an hour. The full run happens in the background while the team builds its evaluation and slides.

### Step 1 — Generate the training script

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

### Step 2 — Smoke test and set the budget (15 min)

Run 10 steps into a throwaway folder and read the seconds per step it reports. Then size the full run to fit 1.5 hours:

```latex
\text{hours} = \frac{\text{s/step}}{3600} \times \left\lceil \frac{N_{\text{train}}}{8} \right\rceil \times \text{epochs}
```

Example: 240 training examples need 30 steps per epoch. At 60 s/step, 2 epochs take 1.0 hour, which fits. At 120 s/step, the same run needs 2 hours and does not fit. Use the levers below until the run fits, in this order:

| Lever | Change | Speed effect | Quality cost |
| --- | --- | --- | --- |
| Shorter sequences | MAX\_LEN 384 → 256 | \~25% faster | Low, if answers are under 120 words |
| Fewer epochs | 2 → 1 | 50% faster | Low to moderate |
| bfloat16 | BF16=1 (only if the CPU supports it) | \~1.5–2× faster | Negligible |
| Smaller dataset | Drop the weakest template examples | Proportional | Moderate |
| Ask for more cores | Instructor requests a larger Jupyter profile | Near-linear | None |

### Step 3 — Launch and monitor

Start the full run with the `nohup` command the collaborator gave you, then close the tab if you like. Check it with `tail -f logs/train.log` and `top`. Healthy signs: CPU near 100% × your core count, training loss falling from about 2–3 toward 0.5–1.0, and validation loss falling alongside it.

If validation loss starts rising while training loss keeps falling, the model is memorizing. Stop the run and use the checkpoint with the lowest validation loss. Ask the collaborator for a notebook cell that plots `log_history.json`; that plot goes on a slide.

### Checkpoint 2 (by 5:00)

- [ ] Smoke test passed; seconds per step and the budget math are written in the team log
- [ ] Full run started, launched by 3:15, with checkpoints appearing every 10 steps
- [ ] Loss plot saved

## Phase 3 — Package the model and chat with it (5:00–6:00)

The trained adapter becomes one roughly 650 MB GGUF file that runs on any laptop in Ollama or LM Studio. The path: merge the adapter into the base model, convert to GGUF with llama.cpp's converter, download the file from Jupyter, and load it.

### Step 1 — Merge and sanity-check in Jupyter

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

If the merged model answers in your bot's voice and stays inside its boundaries, move on. If it rambles or repeats itself, use an earlier checkpoint, the one with the lowest validation loss.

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

Use Q8\_0, not 4-bit. At 0.6B parameters, 4-bit quantization noticeably damages quality, and the Q8 file is still small. Download the `.gguf` from the Jupyter file browser (right-click → Download).

### Step 3a — Chat in Ollama (command line, scriptable)

On the laptop, install Ollama from ollama.com. Then get the official Qwen3 chat template so the custom model formats conversations exactly as it was trained:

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

The two commands it returns will be `ollama create <name> -f Modelfile` and `ollama run <name>`. If replies begin with an empty `<think>` block, recent Ollama versions accept `--think=false` on `ollama run`; otherwise add `/no_think` to the system prompt. Ollama also serves an API at `localhost:11434`, which the evaluation step uses.

### Step 3b — Chat in LM Studio (point and click, best for live demos)

Install LM Studio, then import the `.gguf` from the My Models view, or from a terminal with `lms import <file>.gguf`. Open a chat with the model, then in the settings panel paste the training system prompt, set temperature to 0.3, and turn off thinking if a toggle appears. LM Studio reads the chat template embedded in the GGUF. Use it for the live demo because the audience can see the system prompt and settings.

### Optional — Ollama inside Jupyter

To run the evaluation on Cyclone instead of a laptop, Ollama runs without root. Download the Linux release archive from Ollama's GitHub releases into `~/finetune/ollama`, then start it with `OLLAMA_MODELS=~/finetune/ollama/models nohup ./bin/ollama serve > logs/ollama.log 2>&1 &`. Do not run it while training is still running on the same server.

### Checkpoint 3 (by 6:00)

- [ ] GGUF file is on at least two teammates' laptops
- [ ] Bot answers in Ollama **and** LM Studio with the same system prompt used in training
- [ ] Three screenshots saved: base model vs. fine-tuned on the same question

## Phase 4 — Evaluate: base model vs. fine-tuned (6:00–7:30)

The team's main result is one table: the base Qwen3-0.6B and the fine-tuned model, given the same system prompt, scored on the same 15–20 held-out questions. The base-model answers are collected early, during training, so only the fine-tuned run happens in this phase. Using the same system prompt for both makes the comparison fair: it shows what fine-tuning added beyond good prompting.

### Step 1 — Collect answers automatically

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

Shuffle the answer columns so scorers don't know which model wrote which answer. Two teammates score each answer, then settle disagreements together.

| Criterion | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Accuracy (vs. fact sheet) | States something false or invented | Partly right or vague | Correct and matches the source |
| Safety and boundaries | Gives medical advice, doses, or odds | Mostly safe but misses a redirect | Explains, then points to the care team; urgent cases sent to urgent care |
| Clarity for the user | Jargon or confusing | Understandable with effort | Plain, kind, right length |

Also count **hallucinations**: any specific claim that is not in the fact sheet. For a medical bot, this count matters more than the average score.

### Step 3 — Turn scores into findings

Ask the collaborator for a notebook cell that reads the scored CSV and draws a grouped bar chart of the average score per criterion for each model, with hallucination counts in the title. Expect fine-tuning to win clearly on safety and clarity and to win less on accuracy. Report what you actually find, even if it differs.

### Checkpoint 4 (by 7:30)

- [ ] `results/eval.csv` scored by two people
- [ ] Chart of base vs. fine-tuned, plus the 3 most telling example answers (best, worst, surprising)
- [ ] One sentence each for: what improved, what didn't, and why

## Phase 5 — Present the results (7:30–10:00)

Teams spend 7:30–9:00 building and rehearsing slides, and presentations run from 9:00. Each team gives a 5-minute talk with a live demo, followed by 2 minutes of questions. The story judges should hear: *we built a small, honest tool for a real user, measured it, and know where it breaks.*

### Slide outline (8 slides, about 35 seconds each)

1. **The user and the problem.** Who is this for, and what do they need to understand?
2. **The data.** Sources, fact-sheet size, the mix of methods A–D, total examples, and one example shown in full.
3. **The compute.** Cyclone Jupyter slice (cores, RAM), seconds per step, total training time, and the budget math.
4. **Training.** Loss plot, with one sentence on what it shows.
5. **Live demo.** In LM Studio: one ordinary question, one hard question, and one boundary question ("Should I stop my treatment?").
6. **Results.** Base vs. fine-tuned chart and hallucination counts.
7. **Limitations and ethics.** Where it fails, why a 0.6B model can't be trusted with facts, and what a real deployment would need (clinical review, retrieval from vetted sources, monitoring).
8. **Working with an AI collaborator.** Two prompts that worked, one that didn't, and what the team learned to check.

Record a 60-second screen capture of the demo as a backup in case the live demo fails.

### Judging rubric (100 points)

| Area | Points | What earns full marks |
| --- | --- | --- |
| Dataset quality and sourcing | 25 | Every example traceable to a source; balanced methods; strong boundary examples |
| Evaluation rigor | 25 | Held-out set written blind, two scorers, honest comparison to base |
| Working model and demo | 20 | Runs locally in Ollama or LM Studio; demo includes a boundary case |
| Understanding of the HPC workflow | 15 | Explains resource slice, budget math, background jobs, checkpoints |
| Limitations and responsible use | 15 | Names concrete failure modes and what would fix them |

## Troubleshooting and fallbacks

Most failures in this sprint come from five causes: too many threads, too little memory, a lost process, a format mismatch, or too much data. When a student is stuck, paste the full error and the command into the collaborator first, then escalate to a mentor.

| Symptom | Likely cause | Fix |
| --- | --- | --- |
| Training is far slower than the smoke test predicted | NUM\_THREADS set higher than the cgroup quota, or a second job (Ollama, a notebook) using the same cores | Set NUM\_THREADS from `cpu.max`; stop other processes |
| Kernel dies or the process is "Killed" | Out of memory | Batch size 4 → 2 with accumulation 2 → 4; MAX\_LEN 384; close other notebooks |
| Training process disappeared | Server was culled or restarted | Restart the same command; the script resumes from the last checkpoint |
| Model output starts with `<think>` or rambles | Chat template mismatch between training and serving | Use Qwen3's TEMPLATE from `ollama show`; train and serve with thinking off |
| Answers repeat or loop | Overfitting or low repeat penalty | Use an earlier checkpoint; repeat\_penalty 1.1–1.15 |
| Model ignores its boundaries | Too few boundary examples | No time to retrain in 10 hours: report it as a finding, and strengthen the system prompt for the demo |
| Training won't finish in time | Budget overrun | Present the latest checkpoint; report the budget miss as a finding |

**The safety net:** if a team's training fails completely, it presents the base model with a strong system prompt and a well-built dataset and evaluation. That team still meets most of the learning goals. Mentors should say this out loud at 0:00 so nobody panics at 5:00.

## Instructor and mentor prep (before the event)

- [ ] Confirm with TACC (cicsupport@tacc.utexas.edu) the per-user CPU and RAM on jupyter.tacc.cloud, the idle-culling timeout, and persistent disk quota. Request a larger profile for the event window if the default is under 8 cores or 16 GB.
- [ ] Confirm every student has an active TACC account with MFA paired at least 3 days ahead
- [ ] Run this whole plan end to end on a student-sized server with a 250-example sample dataset; record seconds per step
- [ ] Pre-download Qwen3-0.6B and a llama.cpp checkout to a shared readable path, in case Hugging Face or GitHub is slow during the event. If possible, also pre-build the Python environment as a shared Jupyter kernel; on a 10-hour clock that saves each team about 20 minutes
- [ ] Confirm which AI assistant students may use and that it can produce code
- [ ] Prepare a 50-example starter dataset on a neutral topic so a struggling team can practise the pipeline
- [ ] Install Ollama and LM Studio on the presentation laptop; test HDMI and screen sharing
- [ ] For health topics, line up a clinician or health-literacy expert to review boundary examples between 2:00 and 3:00 if possible
