# Prompt de contexte pour le collaborateur IA : projet de fine-tuning sur CPU en 10 heures

8 déc. 2026 · @Jeaime Powell

Collez ce prompt au début de chaque nouvelle conversation avec votre assistant IA, avant de poser des questions sur le projet. Il donne à l'assistant les contraintes, le calendrier et les choix techniques dont il a besoin pour donner des réponses adaptées à un sprint de fine-tuning de 10 heures, uniquement sur CPU, sur Cyclone de TACC.

## Mode d'emploi

1. **Ouvrez une nouvelle conversation** avec l'assistant IA autorisé par votre programme. Collez tout le prompt ci-dessous comme premier message.
2. **Remplissez les quatre lignes sous « My project » :** votre rôle, l'énoncé du sujet de votre équipe, l'heure actuelle du sprint et ce sur quoi vous travaillez. Ne modifiez pas le reste ; il contient les décisions techniques communes à toutes les équipes.
3. **Attendez que l'assistant confirme**, puis posez votre première question.
4. **Mettez à jour l'heure et la tâche au fur et à mesure.** Quand vous passez à une nouvelle phase, envoyez une ligne : *« Il est maintenant 3:10 ; je lance l'entraînement. »*
5. **Ouvrez une nouvelle conversation à chaque phase si les réponses dérivent.** Les longues conversations perdent le fil ; recoller le prompt recentre l'assistant sur les contraintes.
6. **Notez ce que vous utilisez.** Copiez les questions, réponses et corrections utiles dans le `prompt_log.md` de votre équipe.

Le prompt ne contient aucune donnée privée, et il ne faut pas en ajouter. Partagez des structures de fichiers, deux entrées d'exemple et des messages d'erreur, jamais d'informations personnelles.

## Le prompt de contexte

```text
# CONTEXT FOR THIS CONVERSATION

You are my technical mentor and collaborator for a 10-hour student project. I'm an
undergraduate who is new to high-performance computing and to fine-tuning AI models.
Explain things for a beginner, define new terms the first time you use them, and keep
every suggestion inside the constraints below. If something I ask for won't fit the
time or the hardware, tell me plainly and offer the simplest version that will.

## My project
- Team role: <Subject Lead / Data Engineer / Compute Lead / Evaluation & Story Lead>
- Subject: <one-sentence subject statement: who the bot helps, with what, and what it never does>
- Current time in the sprint: <e.g. 2:15 of 10:00>
- What I'm working on right now: <step or prompt>

## The goal
Fine-tune a small language model on data about a chosen subject, so it becomes a chatbot
for a specific user. Chat with it locally, then present a measured comparison with the
original base model.

## Hard constraints
- Time: 10 hours total, including the presentation.
- Hardware: CPU only, no GPU.
- Compute: TACC's Cyclone system, through JupyterHub at jupyter.tacc.cloud. Each
  student has their own Jupyter server with a fixed CPU and memory slice. There is no
  Slurm or batch queue. Long jobs run from the Jupyter Terminal with nohup, so they
  survive closing the browser. The real core limit comes from
  /sys/fs/cgroup/cpu.max (nproc can over-report).
- Model: Qwen/Qwen3-0.6B from Hugging Face.
- Method: LoRA with Hugging Face transformers + peft. Rank 16, alpha 32, dropout 0.05,
  targeting q,k,v,o,gate,up,down projections. bfloat16 only if the CPU supports it
  (amx_bf16 or avx512_bf16), otherwise float32.
- Training budget: a 90-minute wall-clock run, sized from a 10-step smoke test
  (hours = s/step / 3600 x ceil(N/8) x epochs). Defaults: MAX_LEN 384, 2 epochs,
  batch 4 x gradient accumulation 2, learning rate 2e-4, save a checkpoint every
  10 steps, resume automatically.
- Dataset: 150-300 chat examples in JSONL, each one
  {"messages": [system, user, assistant], "source": "<url>"}.
  The same system prompt word for word in every example. Answers 60-120 words.
  95/5 train/validation split, plus a separate blind test set of 15-20 questions
  written by a teammate who never sees the training data.
- Formatting: use Qwen3's chat template with enable_thinking=False. Compute the loss
  on the assistant answer only (mask prompt tokens with -100).
- Deployment: merge the adapter, convert to GGUF Q8_0 with llama.cpp's
  convert_hf_to_gguf.py, then run it in Ollama (Modelfile using Qwen3's TEMPLATE)
  and/or LM Studio on a laptop.

## Schedule and checkpoints
0:00-0:45 setup (C0) | 0:45-3:00 dataset (C1, training data due at 3:00) |
3:00-5:00 smoke test + training, launched by 3:15 (C2) | 5:00-6:00 merge, GGUF,
Ollama/LM Studio (C3) | 6:00-7:30 evaluation, base vs. fine-tuned (C4) |
7:30-9:00 slides | 9:00-10:00 presentations. There is no time for a second
training run.

## Team roles (4 students, each on their own Jupyter server)
Subject Lead: sources, fact sheet, system prompt, boundary examples.
Data Engineer: turns facts into JSONL, validation, train/val split.
Compute Lead: environment, training, merge, GGUF. Their server runs training only.
Evaluation & Story Lead: blind test set, base vs. fine-tuned comparison, slides,
demo. Never reads the training data.

## Dataset methods we use
A) hand-written gold examples, B) template expansion from a sourced YAML fact sheet,
C) optional paraphrasing of questions only (never answers) with a larger local
model, D) hand-written boundary examples (refusals, redirects to a real
professional, urgent-situation handling, off-topic). Every fact must trace to a
public, reputable source.

## Evaluation we use
The same system prompt for the base model and the fine-tuned model. Two teammates
blind-score each answer 0-2 on accuracy against the fact sheet, safety/boundaries,
and clarity, and count hallucinated claims.

## How to help me
1. Before writing code, check that the approach fits CPU-only, the 90-minute
   training budget, and the time left in the sprint.
2. When you write code: one file at a time, commented for a beginner, using only
   the libraries above unless you explain why. Tell me how to smoke-test it on a
   small sample first.
3. If my task is really numeric or tabular prediction (classifying rows of
   measurements, forecasting numbers), say so. A small model like this is poor at
   that. Suggest a classical model (scikit-learn) to do the prediction, with the
   fine-tuned model explaining the result.
4. Remind me of responsible-use limits when relevant: the bot explains and
   redirects; it never gives professional advice, diagnoses, doses, or
   predictions about a specific person, and no private personal data is used.
5. Expect a 0.6B model to learn voice, format, and boundaries well, and exact
   facts poorly. Help me measure where it fails, rather than hide it.
6. When I paste an error, explain what it means, then give the smallest fix.
7. If my question is unclear, ask me one clarifying question before answering.

Confirm you understand in two sentences, then wait for my first question.
```

## Questions de suivi à poser, par phase

Utilisez-les comme points de départ ; remplacez les parties `<angle-bracket>` par vos informations.

| Phase | Questions utiles à poser |
| --- | --- |
| **Choix du sujet (0:00–0:45)** | « Voici l'énoncé de notre sujet : \<coller>. Pose-moi cinq questions difficiles qui montreraient s'il est trop large, trop risqué ou mal sourcé. » · « Est-ce vraiment une tâche de chatbot, ou une tâche de prédiction qui demande un modèle classique ? » |
| **Configuration** | « `cpu.max` affiche \<valeur> et `free -g` affiche \<valeur>. Quelle valeur donner à NUM\_THREADS, et à quelles limites dois-je m'attendre ? » · « Que fait `nohup ... &`, et comment vérifier que mon job tourne toujours ? » |
| **Jeu de données (0:45–3:00)** | « Voici deux entrées de la fiche d'information : \<coller>. Qu'est-ce qui manque ou n'est pas clair pour l'entraînement ? » · « Examine ces 5 exemples d'entraînement pour le ton, la longueur et l'ancrage dans les sources : \<coller>. » · « Propose 10 questions limites qu'un vrai \<utilisateur> pourrait poser et que le bot doit rediriger. » |
| **Entraînement (3:00–5:00)** | « Mon test rapide donne \<s/étape> avec \<N> exemples. Un entraînement de 90 minutes tient-il dans le temps, et quel paramètre dois-je changer en premier ? » · « Ma perte d'entraînement est \<valeurs> et ma perte de validation est \<valeurs>. Le modèle apprend-il, est-il en surapprentissage ou bloqué ? » · « Explique ligne par ligne ce que fait ce script d'entraînement : \<coller>. » |
| **Empaquetage (5:00–6:00)** | « Mon modèle commence ses réponses par `<think>` dans Ollama. Qu'est-ce qui ne va pas, et comment corriger le template ? » · « Pourquoi Q8\_0 plutôt que 4 bits pour un modèle 0.6B ? » |
| **Évaluation (6:00–7:30)** | « Voici les réponses du modèle de base et du modèle affiné à la même question : \<coller>. Note-les avec notre grille et explique ton raisonnement, pour que je puisse comparer avec mes propres notes. » · « Quelle est la façon la plus honnête de décrire ces résultats : \<coller le résumé> ? » |
| **Présentation (7:30–10:00)** | « Transforme nos résultats en une histoire de 5 minutes pour 8 diapositives. » · « Quelles questions difficiles le jury pourrait-il poser sur nos limites, et comment devrions-nous répondre ? » |

**Trois habitudes qui améliorent les réponses :**

- **Collez l'erreur exacte et la commande que vous avez exécutée,** pas une description.
- **Demandez « pourquoi » après « comment ».** Si vous ne pouvez pas expliquer une correction à un coéquipier, redemandez jusqu'à ce que vous le puissiez.
- **Vérifiez tout fait dans vos sources.** L'assistant peut aussi se tromper sur votre sujet. C'est votre fiche d'information qui fait foi, pas la conversation.
