# Instrucción de contexto para tu colaborador de IA: proyecto de ajuste fino en CPU de 10 horas

8 dic. 2026 · @Jeaime Powell

Pega esta instrucción al inicio de cualquier chat nuevo con tu asistente de IA, antes de preguntar sobre el proyecto. Le da al asistente las restricciones, el horario y las decisiones técnicas que necesita para dar respuestas que se ajusten a un sprint de ajuste fino de 10 horas, solo con CPU, en Cyclone del TACC.

## Cómo usarla

1. **Empieza un chat nuevo** con el asistente de IA que permita tu programa. Pega toda la instrucción de abajo como tu primer mensaje.
2. **Completa las cuatro líneas de "My project":** tu rol, la declaración del tema de tu equipo, la hora actual del sprint y en qué estás trabajando. Deja el resto sin cambios; contiene las decisiones técnicas compartidas por todos los equipos.
3. **Espera a que el asistente confirme** y luego haz tu primera pregunta.
4. **Actualiza la hora y la tarea conforme avanzas.** Cuando pases a una fase nueva, envía una línea: *"Ahora son las 3:10; estoy lanzando el entrenamiento."*
5. **Empieza un chat nuevo en cada fase si las respuestas se desvían.** Los chats largos pierden el enfoque; volver a pegar la instrucción le recuerda al asistente las restricciones.
6. **Registra lo que uses.** Copia las preguntas, respuestas y soluciones útiles en el `prompt_log.md` de tu equipo.

La instrucción no tiene datos privados y no se le debe agregar ninguno. Comparte estructuras de archivos, dos entradas de ejemplo y mensajes de error, nunca información personal.

## La instrucción de contexto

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

## Preguntas de seguimiento para hacer, por fase

Úsalas como punto de partida; reemplaza las partes entre `<angle-bracket>` con tus datos.

| Fase | Preguntas que vale la pena hacer |
| --- | --- |
| **Elegir un tema (0:00–0:45)** | "Esta es la declaración de nuestro tema: \<pegar>. Hazme cinco preguntas difíciles que muestren si es demasiado amplio, demasiado riesgoso o tiene fuentes débiles." · "¿Esto es realmente una tarea de chatbot, o una tarea de predicción que necesita un modelo clásico?" |
| **Configuración** | "`cpu.max` muestra \<valor> y `free -g` muestra \<valor>. ¿Cuánto debería ser NUM\_THREADS y qué límites debo esperar?" · "¿Qué hace `nohup ... &` y cómo reviso que mi trabajo todavía está corriendo?" |
| **Conjunto de datos (0:45–3:00)** | "Estas son dos entradas de la hoja de datos: \<pegar>. ¿Qué falta o no está claro para el entrenamiento?" · "Revisa el tono, la longitud y el respaldo en las fuentes de estos 5 ejemplos de entrenamiento: \<pegar>." · "Sugiere 10 preguntas límite que un \<usuario> real podría hacer y que el bot debe redirigir." |
| **Entrenamiento (3:00–5:00)** | "Mi prueba rápida muestra \<s/step> con \<N> ejemplos. ¿Cabe una ejecución de 90 minutos y qué ajuste debería cambiar primero?" · "Mi pérdida de entrenamiento es \<valores> y la pérdida de validación es \<valores>. ¿Está aprendiendo, sobreajustando o estancado?" · "Explica línea por línea qué hace este script de entrenamiento: \<pegar>." |
| **Empaquetado (5:00–6:00)** | "Mi modelo empieza las respuestas con `<think>` en Ollama. ¿Qué está mal y cómo arreglo la plantilla?" · "¿Por qué Q8\_0 en lugar de 4 bits para un modelo de 0.6B?" |
| **Evaluación (6:00–7:30)** | "Estas son las respuestas del modelo base y del ajustado a la misma pregunta: \<pegar>. Califícalas con nuestra rúbrica y explica tu razonamiento, para que pueda compararlas con mis propias calificaciones." · "¿Cuál es la forma más honesta de describir estos resultados: \<pegar resumen>?" |
| **Presentación (7:30–10:00)** | "Convierte nuestros resultados en una historia de 5 minutos para 8 diapositivas." · "¿Qué preguntas difíciles podrían hacer los jueces sobre nuestras limitaciones y cómo deberíamos responder?" |

**Tres hábitos que mejoran las respuestas:**

- **Pega el error exacto y el comando que ejecutaste,** no una descripción de ellos.
- **Pregunta "por qué" después de "cómo".** Si no puedes explicarle una solución a un compañero de equipo, pregunta de nuevo hasta que puedas.
- **Verifica todo dato contra tus fuentes.** El asistente también puede equivocarse sobre tu tema. Tu hoja de datos es la autoridad, no el chat.
