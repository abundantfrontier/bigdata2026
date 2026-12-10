# Prompt de contexto para o colaborador de IA: projeto de ajuste fino em CPU em 10 horas

8 de dez. de 2026 · @Jeaime Powell

Cole este prompt no início de qualquer novo chat com o seu assistente de IA antes de perguntar sobre o projeto. Ele dá ao assistente as restrições, a programação e as escolhas técnicas de que ele precisa para dar respostas adequadas a uma maratona de ajuste fino de 10 horas, somente em CPU, no Cyclone do TACC.

## Como usar

1. **Comece um chat novo** com o assistente de IA que o seu programa permite. Cole o prompt inteiro abaixo como sua primeira mensagem.
2. **Preencha as quatro linhas em "My project":** seu papel, a declaração de tema da sua equipe, o horário atual da maratona e aquilo em que você está trabalhando. Deixe o resto como está; ali estão as decisões técnicas compartilhadas por todas as equipes.
3. **Espere o assistente confirmar** e depois faça sua primeira pergunta.
4. **Atualize o horário e a tarefa conforme avança.** Quando passar para uma nova fase, envie uma linha: *"Agora são 3:10; estou iniciando o treinamento."*
5. **Comece um chat novo a cada fase se as respostas se desviarem.** Chats longos perdem o foco; colar o prompt de novo faz o assistente voltar às restrições.
6. **Registre o que você usa.** Copie perguntas, respostas e correções úteis para o `prompt_log.md` da sua equipe.

O prompt não contém dados privados, e nenhum deve ser adicionado. Compartilhe estruturas de arquivos, duas entradas de exemplo e mensagens de erro, nunca informações pessoais.

## O prompt de contexto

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

## Perguntas de acompanhamento para fazer, por fase

Use-as como ponto de partida; substitua as partes entre `<angle-bracket>` pelos seus dados.

| Fase | Perguntas que vale a pena fazer |
| --- | --- |
| **Escolha do tema (0:00–0:45)** | "Esta é a nossa declaração de tema: \<colar>. Faça cinco perguntas difíceis que mostrem se ela é ampla demais, arriscada demais ou mal fundamentada em fontes." · "Isto é mesmo uma tarefa de chatbot ou uma tarefa de previsão que precisa de um modelo clássico?" |
| **Configuração** | "`cpu.max` mostra \<valor> e `free -g` mostra \<valor>. Qual deve ser o NUM\_THREADS e que limites devo esperar?" · "O que `nohup ... &` faz e como verifico se o meu job ainda está rodando?" |
| **Conjunto de dados (0:45–3:00)** | "Aqui estão duas entradas da ficha de fatos: \<colar>. O que está faltando ou pouco claro para o treinamento?" · "Revise estes 5 exemplos de treinamento quanto ao tom, ao tamanho e à fundamentação: \<colar>." · "Sugira 10 perguntas de limite que um \<usuário> real poderia fazer e que o bot deve redirecionar." |
| **Treinamento (3:00–5:00)** | "Meu teste rápido mostra \<s/passo> com \<N> exemplos. Uma execução de 90 minutos cabe, e qual configuração devo mudar primeiro?" · "Minha perda de treinamento é \<valores> e a perda de validação é \<valores>. Ele está aprendendo, sobreajustando ou travado?" · "Explique linha por linha o que este script de treinamento faz: \<colar>." |
| **Empacotamento (5:00–6:00)** | "Meu modelo começa as respostas com `<think>` no Ollama. O que está errado e como corrijo o template?" · "Por que Q8\_0 em vez de 4 bits para um modelo de 0.6B?" |
| **Avaliação (6:00–7:30)** | "Aqui estão as respostas do modelo base e do ajustado para a mesma pergunta: \<colar>. Pontue-as com a nossa rubrica e explique seu raciocínio, para eu comparar com as minhas pontuações." · "Qual é a forma mais honesta de descrever estes resultados: \<colar resumo>?" |
| **Apresentação (7:30–10:00)** | "Transforme nossos resultados em uma história de 5 minutos para 8 slides." · "Que perguntas difíceis os jurados podem fazer sobre nossas limitações, e como devemos responder?" |

**Três hábitos que melhoram as respostas:**

- **Cole o erro exato e o comando que você executou,** não uma descrição deles.
- **Pergunte "por quê" depois de "como".** Se você não conseguir explicar uma correção a um colega de equipe, pergunte de novo até conseguir.
- **Confira tudo o que for factual com as suas fontes.** O assistente também pode errar sobre o seu tema. A autoridade é a sua ficha de fatos, não o chat.
