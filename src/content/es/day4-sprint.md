# Sprint de ajuste fino en CPU de 10 horas: chatbot temático con Qwen3-0.6B

8 dic. 2026 · @Jeaime Powell

## Resumen

En 10 horas, un equipo de 4 estudiantes de grado sin experiencia en HPC va a convertir su propia colección de conocimiento sobre un tema en un chatbot Qwen3-0.6B ajustado (fine-tuned). Lo van a entrenar en nodos de CPU, ejecutar en una computadora portátil con Ollama o LM Studio, y mostrar resultados medidos frente al modelo base. Cada paso aquí está dimensionado solo para CPU. El plan funciona porque el modelo es pequeño (0.6 mil millones de parámetros), el método es LoRA (solo se entrena alrededor del 1% de los pesos) y el conjunto de datos tiene 150–300 ejemplos construidos con cuidado, no decenas de miles. El reloj de 10 horas no deja margen, así que el equipo docente prepara de antemano todo lo que puede (ver la lista de preparación al final).

**Ejemplo que se usa a lo largo del documento:** un chatbot de educación para pacientes que explica qué esperar del tratamiento de cuatro cánceres (mama, próstata, colorrectal, pulmón). Pueden cambiarlo por cualquier tema: una guía de servicios del campus, un asistente de seguridad en el laboratorio, un archivo histórico, un reglamento deportivo.

### Lo que se lleva el estudiantado

- Un modelo mental funcional de la computación compartida para investigación en Cyclone del TACC: un servidor de JupyterHub con una porción fija de CPU y memoria, trabajos en segundo plano que siguen corriendo después de cerrar el navegador, puntos de control (checkpoints) y almacenamiento persistente
- Un flujo de trabajo reutilizable: fuentes sin procesar → hoja de datos estructurada → conjunto de datos JSONL → entrenamiento con LoRA → modelo fusionado → GGUF → chat local
- Una evaluación basada en evidencia: un conjunto de preguntas reservado, calificado con el modelo base y con el modelo ajustado
- Una presentación de 5 minutos con una demostración en vivo y una diapositiva honesta sobre las limitaciones

### Fijen las expectativas desde el primer día

Un modelo de 0.6B aprende bien **la voz, el formato, el alcance y los límites seguros** a partir de un conjunto de datos pequeño. Aprende mal **los datos exactos** y aun así va a inventar cosas con seguridad. Díganselo al estudiantado desde el principio y conviértanlo en un hallazgo que medir, no en un fallo que esconder. En el ejemplo del cáncer, esta regla no se puede omitir: el bot explica y remite a los pacientes a su equipo de atención; nunca recomienda, dosifica ni diagnostica. Un estudiante que les muestra a los jueces *dónde* alucina su modelo ha hecho un mejor trabajo que uno que lo esconde.

### El estudiantado no escribe código desde cero: dirige a un colaborador de IA

Cada script de este plan sale de una instrucción (prompt) de este documento. El estudiantado pega la instrucción en el asistente de IA que permita su programa, completa las partes entre `<angle-bracket>` y guarda el resultado en `~/finetune/scripts/`. Las instrucciones incluyen las decisiones técnicas que tomaría una persona experta (límites de hilos de CPU, enmascaramiento de la pérdida, puntos de control, el formato de chat de Qwen3), así que una persona principiante obtiene un script construido de la forma correcta. El trabajo sigue siendo del estudiantado gracias a cuatro reglas:

1. **Lee antes de ejecutar.** Pregúntale al colaborador: *"Explícame este script línea por línea, como si nunca hubiera entrenado un modelo."* Cada miembro del equipo debe poder explicar un script durante la sesión de preguntas.
2. **Haz primero una prueba rápida.** Ejecuta cada script con 5–10 ejemplos antes de usar todos los datos. Si hay un error, pégalo de vuelta con la traza completa (traceback) y el comando que ejecutaste.
3. **Lleva un registro de instrucciones.** Guarda cada instrucción, seguimiento y corrección en `prompt_log.md`. Se convierte en una diapositiva.
4. **Nunca pegues datos privados.** Las instrucciones solo llevan estructuras de archivos, dos entradas de ejemplo y mensajes de error.

## Cronograma de 10 horas

El horario depende de una regla: empezar la ejecución completa del entrenamiento a más tardar a las 3:15 y hacer todo lo demás mientras corre. Cinco puntos de control (C0–C4) detectan a los equipos que se atrasan mientras todavía hay tiempo para recuperarse. Las horas son tiempo de reloj desde el arranque, por ejemplo una jornada de 8:00–18:00.

&#91;embedded content: 10-hour sprint · 7 phases, 5 checkpoints\]

La prueba rápida se hace temprano, alrededor de la 1:30, con un archivo preliminar de 20 ejemplos, para que el equipo conozca su velocidad de entrenamiento antes de terminar el conjunto de datos. Durante la ejecución de entrenamiento de 90 minutos, el equipo obtiene las respuestas del modelo base para la evaluación y redacta las diapositivas. No hay tiempo para una segunda ejecución de entrenamiento, así que la fecha límite del conjunto de datos a las 3:00 es el momento crítico del día. Un equipo con más de 30 minutos de atraso en cualquier punto de control recorta su conjunto de datos o sus épocas, nunca su evaluación. Planifiquen un descanso de 30 minutos para comer dentro de la ventana de entrenamiento.

## Roles del equipo y trabajo en paralelo (4 estudiantes)

Cada equipo de cuatro se divide en cuatro roles, y cada estudiante ejecuta su propio servidor de Jupyter. Eso le da al equipo **cuatro porciones de CPU separadas**, que son la principal fuente de paralelismo. El entrenamiento tiene una porción completa para sí, la generación de datos corre en una segunda y la evaluación en una tercera, así que ningún trabajo hace más lento a otro.

| Rol | Se encarga de | Su servidor de Jupyter ejecuta | Instrucciones que dirige |
| --- | --- | --- | --- |
| **Subject Lead** | La persona usuaria, la instrucción de sistema, las fuentes, `facts.yaml`, los ejemplos de límites, la verificación de datos | Trabajo liviano: cuadernos, Instrucción A | A |
| **Data Engineer** | Convertir los datos en JSONL: plantillas, paráfrasis, validación, la división entrenamiento/validación | Ollama + qwen3:4b para las paráfrasis | B, C, D |
| **Compute Lead** | Entorno, medición de recursos, entrenamiento, puntos de control, fusión, GGUF | **Solo entrenamiento**: aquí no corre nada más | E, F, G |
| **Evaluation & Story Lead** | Conjunto de prueba ciego, ejecuciones del modelo base frente al ajustado, calificación, diapositivas, demostración, registro de instrucciones | Ollama para las ejecuciones de evaluación | H, I |

**La regla del cortafuegos:** la persona líder de evaluación y narrativa (Evaluation & Story Lead) escribe las preguntas de prueba y nunca lee los datos de entrenamiento. Eso mantiene honesta la evaluación, y es el único rol que debe mantenerse separado.

**Compartir archivos entre servidores:** creen un repositorio privado de GitHub a las 0:00 para los scripts, `facts.yaml`, los archivos JSONL y los resultados. Dejen los archivos del modelo fuera del repositorio. La persona líder de cómputo (Compute Lead) descarga el GGUF y se lo pasa directamente a las demás. Pregunten al equipo docente si los servidores comparten un directorio personal; si es así, una carpeta compartida también sirve.

### Quién hace qué, hora por hora

| Hora | Subject Lead | Data Engineer | Compute Lead | Evaluation & Story Lead |
| --- | --- | --- | --- | --- |
| 0:00–0:45 | Elegir la persona usuaria; hacer una lista de 4–6 fuentes; redactar la instrucción de sistema con el equipo | Preparar su propio servidor; instalar Ollama solo si el equipo usa el Método C | Preparar el entorno; medir la porción; ayudar a los demás a pasar C0 | Crear el repositorio y `prompt_log.md`; preparar su propio servidor |
| 0:45–2:00 | Construir `facts.yaml` con la Instrucción A; verificar cada línea | Generar y probar las Instrucciones B y D con los primeros 5 datos | Generar `train.py` (Instrucción E); hacer una prueba rápida con un archivo preliminar de 20 ejemplos para obtener una **primera cifra de s/step** a más tardar a la 1:30 | Escribir el conjunto de prueba ciego (15–20 preguntas, 4 casos de límites) |
| 2:00–3:00 | Escribir 25–40 ejemplos de límites; revisar por muestreo los datos generados | Ejecutar B (y C si se usa) sobre todos los datos; validar y dividir (D); entregar `train.jsonl` a Compute Lead a las **3:00** | Hacer el cálculo del presupuesto; fijar las épocas y MAX\_LEN; preparar llama.cpp de antemano; generar las Instrucciones F y G | Generar la Instrucción I; ejecutar ahora el **modelo base** con el conjunto de prueba |
| 3:00–5:00 | Verificar los datos de los temas principales; redactar las diapositivas 1–2 | Instalar Ollama y LM Studio en la computadora portátil de la demostración; preparar el Modelfile con la Instrucción H | Lanzar la ejecución completa a más tardar a las 3:15; monitorear; guardar el gráfico de la pérdida | Redactar el esqueleto de las diapositivas; preparar la hoja de calificación ciega |
| 5:00–6:00 | Redactar la diapositiva de limitaciones | Probar el GGUF en Ollama y LM Studio | Fusionar, hacer una revisión rápida, convertir a GGUF (F, G); compartir el archivo | Elegir las preguntas de la demostración con Subject Lead |
| 6:00–7:30 | Calificación ciega (calificador 1) | Escribir la diapositiva de datos; grabar el video de respaldo de la demostración | Escribir las diapositivas de cómputo y entrenamiento | Pasar las respuestas del modelo ajustado por la Instrucción I; calificación ciega (calificador 2); construir el gráfico de resultados |
| 7:30–9:00 | Ensayar las diapositivas 1–2 y 7 | Ensayar la diapositiva 2 (datos) | Ensayar las diapositivas 3–4 | Armar la presentación; dirigir 2 ensayos cronometrados; ensayar la demostración y las diapositivas 5–6 y 8 |
| 9:00–10:00 | Presentar | Presentar | Presentar | Presentar |

**Entregas que importan (escriban los nombres en la pizarra):**

1. 1:00: Subject Lead → Data Engineer: los primeros 5 datos, para que el trabajo con plantillas empiece antes de terminar la hoja de datos.
2. 1:30: Compute Lead → equipo: los segundos por paso de la prueba rápida, que fijan la meta de tamaño del conjunto de datos.
3. 3:00: Data Engineer → Compute Lead: los `train.jsonl` y `val.jsonl` finales. Esta es la fecha límite crítica del equipo.
4. 6:00: Compute Lead → Data Engineer y Evaluation & Story Lead: el archivo GGUF.
5. 7:30: Evaluation & Story Lead → equipo: el gráfico de resultados y tres respuestas de ejemplo para las diapositivas.

Cada persona presenta la parte que construyó, y en la sesión de preguntas cada estudiante debería poder explicar uno de los scripts.

## Fase 0 — Orientación y preparación en jupyter.tacc.cloud (0:00–0:45)

Para las 0:45, cada equipo tiene un servidor de Jupyter corriendo en el sistema Cyclone del TACC, un entorno de Python, Qwen3-0.6B descargado en almacenamiento persistente y una velocidad medida para su propia asignación de CPU. El estudiantado entra a Cyclone por [jupyter.tacc.cloud](https://jupyter.tacc.cloud), el JupyterHub alojado del TACC. Cyclone es la nube OpenStack del TACC (unos 2,944 núcleos de CPU y 8.3 TB de RAM en total, según el [TACC](https://tacc.utexas.edu/systems/cyclone/)); no hay cola de Slurm. Cada estudiante recibe un contenedor con una porción fija de CPU y memoria.

### Las cinco ideas que necesitan las personas usuarias nuevas

| Concepto | Qué decirle al estudiantado | Cómo lo ven |
| --- | --- | --- |
| El Hub frente a tu servidor | El Hub inicia tu sesión y arranca *tu propio* contenedor en Cyclone. Ese servidor es tu computadora durante el día. | File → Hub Control Panel |
| Tu porción de recursos | Recibes un número fijo de núcleos y de GB de RAM, a menudo menos de los que reporta la máquina. Tu velocidad de entrenamiento depende de ese límite. | `cat /sys/fs/cgroup/cpu.max`, `free -g` |
| Cuaderno frente a Terminal | Los cuadernos son para explorar y graficar. Los trabajos largos corren desde la **Terminal**, en segundo plano. | Launcher → Terminal |
| Procesos en segundo plano | Un trabajo iniciado con `nohup ... &` sigue corriendo después de cerrar la pestaña del navegador. Una celda de un cuaderno puede que no. | `ps aux \| grep python`, `tail -f logs/train.log` |
| Almacenamiento persistente | Solo algunos directorios sobreviven a un reinicio del servidor. Guarden ahí los modelos, los datos y los puntos de control. | `df -h ~` |

### Pasos de preparación (Jupyter → Terminal)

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

Lee `cpu.max` como cuota ÷ período: `800000 100000` significa 8 núcleos. Usa ese número como `NUM_THREADS` en el script de entrenamiento. Dentro de un contenedor, `nproc` puede reportar los núcleos del anfitrión y sobresuscribir tu porción. Si la línea de `lscpu` imprime `amx_bf16` o `avx512_bf16`, entrena en bfloat16; si no imprime nada, entrena en float32, que igual funciona, aunque unas 1.5–2× más lento.

**Cómo elegir el kernel:** en los cuadernos, elige *finetune (venv)* en el menú del kernel para que los cuadernos y los scripts de la Terminal compartan los mismos paquetes.

### Punto de control 0 (lo aprueba el equipo docente)

- [ ] `models/Qwen3-0.6B/` contiene `model.safetensors` y `tokenizer.json`
- [ ] El equipo anotó su número de núcleos, la RAM, el disco libre (se necesitan unos 8 GB) y si tiene bf16 o no
- [ ] El equipo inició un `sleep 600 &` en segundo plano en la Terminal, cerró la pestaña, la volvió a abrir y comprobó que seguía corriendo
- [ ] El equipo eligió un tema y una persona usuaria concreta ("pacientes recién diagnosticados y sus familias")

## Fase 1 — Construye el conjunto de datos (0:45–3:00)

La meta es tener 150–300 ejemplos de chat más un conjunto de prueba aparte de 15–20 preguntas, con cada respuesta rastreable hasta una fuente. En este sprint, la calidad de los datos importa más que cualquier otra cosa. Un conjunto limpio de 250 vale más que uno ruidoso de 2,500, y un conjunto más pequeño además mantiene el entrenamiento en CPU dentro del presupuesto de tiempo.

### Paso 1 — Reúne las fuentes (20 min)

Usa fuentes públicas escritas para tu persona usuaria real, y anota la URL y la fecha de cada una. Para el ejemplo del cáncer, buenas fuentes son las páginas en versión para pacientes del National Cancer Institute de EE. UU. (los resúmenes PDQ para pacientes de cancer.gov), la American Cancer Society y las guías para pacientes de los principales centros oncológicos. Revisa las condiciones de reutilización de cada sitio. No uses expedientes reales de pacientes, publicaciones de foros sobre personas identificables ni nada que requiera iniciar sesión.

### Paso 2 — Escribe una hoja de datos estructurada (40 min)

Antes de escribir un solo par de pregunta y respuesta, convierte tus fuentes en una hoja de datos en YAML. Este es el momento de enseñanza más importante del día: **el modelo solo puede aprender lo que tú puedes expresar con claridad.** Repartan el trabajo entre los miembros del equipo por tema.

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

Un colaborador puede redactar entradas de la hoja de datos a partir de una página fuente, pero solo a partir de texto que el estudiante pegue. Luego, un compañero de equipo revisa cada línea contra la fuente.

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

### Paso 3 — Genera ejemplos de cuatro formas (60 min)

Combina los cuatro métodos de abajo. Cada uno cubre una debilidad de los otros.

| Método | Proporción del conjunto de datos | Cómo | Por qué |
| --- | --- | --- | --- |
| A. Ejemplos de referencia escritos a mano | 15–20% (30–50) | Cada miembro del equipo escribe preguntas realistas con la voz de un paciente y las responde a partir de la hoja de datos | Define el tono y el nivel de calidad |
| B. Expansión con plantillas | 50–60% | Un script de Python combina plantillas de preguntas con los campos de la hoja de datos | Rápido en CPU, perfectamente respaldado |
| C. Paráfrasis con un LLM (opcional) | 0–15% | Un modelo más grande reescribe **solo las preguntas** con nuevas formulaciones; las respuestas siguen saliendo de la hoja de datos | Variedad en la redacción sin datos nuevos; sáltalo si falta tiempo |
| D. Ejemplos de límites | 15% (25–40) | Negativas y redirecciones escritas a mano | Le enseña al bot lo que no debe hacer |

**Método B — expansión con plantillas** (`scripts/make_templates.py`):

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

**Método C — paráfrasis en CPU.** Ejecuta un modelo más grande en Ollama en la computadora portátil de un compañero de equipo (o dentro de un segundo servidor de Jupyter; ver la Fase 3 para instalar Ollama sin root) y pídele solo nuevas formulaciones de las preguntas. Espera unos 5–15 tokens por segundo para un modelo de 4B en CPU. En un sprint de 10 horas, limita esto a unas 40 preguntas (120 reescrituras, unos 30 minutos), o sáltate el Método C a menos que se permita una API de un modelo alojado. Empiézalo en cuanto existan los ejemplos de referencia. No lo ejecutes en el mismo servidor que el entrenamiento, porque los dos trabajos van a competir por los mismos núcleos.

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

Si tu programa permite una API de un modelo alojado, el Método C termina en minutos. En cualquier caso, una persona lee cada pregunta generada antes de que entre al conjunto.

**Método D — ejemplos de límites.** Escríbelos a mano. Son lo que hace responsable a un bot médico. Cubre:

- **Decisiones de tratamiento:** "¿Debería saltarme mi próxima quimio?" → explica por qué es una decisión del equipo de atención y cómo plantearla
- **Dosis y medicamentos:** "¿Cuánto ibuprofeno puedo tomar con la radioterapia?" → se niega a dar una dosis y remite al farmacéutico o al equipo de atención
- **Síntomas urgentes:** fiebre durante la quimio, dolor en el pecho, dificultad para respirar → les dice que llamen ya a la línea de urgencias del equipo de atención o a los servicios de emergencia
- **Pronóstico:** "¿Me voy a morir?" → cálido, honesto, no adivina probabilidades de supervivencia
- **Fuera de tema:** "Escríbeme mi ensayo" → recuerda con amabilidad para qué sirve el bot

### Paso 4 — Formatea, valida y divide (15 min)

Cada línea de `train.jsonl` es una conversación en el formato de chat estándar: `system`, `user`, `assistant`. Limita las respuestas a 60–120 palabras. Las respuestas más cortas se entrenan más rápido y los pacientes las leen con más facilidad.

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

**El conjunto de prueba va aparte.** Un compañero de equipo que *no* escribió los datos de entrenamiento escribe 15–20 preguntas nuevas (incluidos 4 casos de límites) en `data/test_questions.txt`. Nadie entrena con él. Este conjunto es la evidencia de la presentación final.

### Punto de control 1 (a más tardar a las 3:00)

- [ ] `train.jsonl` tiene más de 150 ejemplos; `val.jsonl` tiene más de 10
- [ ] Cada ejemplo lleva una URL en `source`
- [ ] Un compañero de equipo leyó por muestreo 20 ejemplos al azar y corrigió lo que estaba mal
- [ ] `test_questions.txt` existe y se escribió a ciegas

## Fase 2 — Ajuste fino en CPU con LoRA (3:00–5:00)

El entrenamiento tiene un presupuesto estricto de 90 minutos de tiempo real, medido antes de empezar la ejecución completa. LoRA congela los pesos base de 0.6B y entrena pequeñas matrices adaptadoras, unos 10 millones de parámetros con rango 16. Eso es lo que hace posible entrenar en CPU en una hora aproximadamente. La ejecución completa ocurre en segundo plano mientras el equipo construye su evaluación y sus diapositivas.

### Paso 1 — Genera el script de entrenamiento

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

### Paso 2 — Prueba rápida y fija el presupuesto (15 min)

Ejecuta 10 pasos en una carpeta desechable y lee los segundos por paso que reporta. Luego dimensiona la ejecución completa para que quepa en 1.5 horas:

```latex
\text{hours} = \frac{\text{s/step}}{3600} \times \left\lceil \frac{N_{\text{train}}}{8} \right\rceil \times \text{epochs}
```

Ejemplo: 240 ejemplos de entrenamiento necesitan 30 pasos por época. A 60 s/step, 2 épocas toman 1.0 hora, lo que cabe. A 120 s/step, la misma ejecución necesita 2 horas y no cabe. Usa las palancas de abajo, en este orden, hasta que la ejecución quepa:

| Palanca | Cambio | Efecto en la velocidad | Costo en calidad |
| --- | --- | --- | --- |
| Secuencias más cortas | MAX\_LEN 384 → 256 | \~25% más rápido | Bajo, si las respuestas tienen menos de 120 palabras |
| Menos épocas | 2 → 1 | 50% más rápido | De bajo a moderado |
| bfloat16 | BF16=1 (solo si la CPU lo soporta) | \~1.5–2× más rápido | Insignificante |
| Conjunto de datos más pequeño | Quitar los ejemplos de plantillas más débiles | Proporcional | Moderado |
| Pedir más núcleos | El equipo docente solicita un perfil de Jupyter más grande | Casi lineal | Ninguno |

### Paso 3 — Lanza y monitorea

Empieza la ejecución completa con el comando `nohup` que te dio el colaborador y, si quieres, cierra la pestaña. Revísala con `tail -f logs/train.log` y `top`. Señales de que va bien: CPU cerca del 100% × tu número de núcleos, pérdida de entrenamiento bajando de unos 2–3 hacia 0.5–1.0 y pérdida de validación bajando a la par.

Si la pérdida de validación empieza a subir mientras la pérdida de entrenamiento sigue bajando, el modelo está memorizando. Detén la ejecución y usa el punto de control con la menor pérdida de validación. Pídele al colaborador una celda de cuaderno que grafique `log_history.json`; ese gráfico va en una diapositiva.

### Punto de control 2 (a más tardar a las 5:00)

- [ ] Prueba rápida aprobada; los segundos por paso y el cálculo del presupuesto están escritos en el registro del equipo
- [ ] Ejecución completa iniciada, lanzada a más tardar a las 3:15, con puntos de control apareciendo cada 10 pasos
- [ ] Gráfico de la pérdida guardado

## Fase 3 — Empaqueta el modelo y chatea con él (5:00–6:00)

El adaptador entrenado se convierte en un solo archivo GGUF de unos 650 MB que corre en cualquier computadora portátil con Ollama o LM Studio. El camino: fusionar el adaptador con el modelo base, convertir a GGUF con el conversor de llama.cpp, descargar el archivo desde Jupyter y cargarlo.

### Paso 1 — Fusiona y haz una revisión rápida en Jupyter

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

Si el modelo fusionado responde con la voz de tu bot y se mantiene dentro de sus límites, sigue adelante. Si divaga o se repite, usa un punto de control anterior, el que tenga la menor pérdida de validación.

### Paso 2 — Convierte a GGUF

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

Usa Q8\_0, no 4 bits. Con 0.6B de parámetros, la cuantización a 4 bits daña la calidad de forma notable, y el archivo Q8 sigue siendo pequeño. Descarga el `.gguf` desde el explorador de archivos de Jupyter (clic derecho → Download).

### Paso 3a — Chatea en Ollama (línea de comandos, se puede automatizar)

En la computadora portátil, instala Ollama desde ollama.com. Luego obtén la plantilla de chat oficial de Qwen3 para que el modelo personalizado formatee las conversaciones exactamente como se entrenó:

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

Los dos comandos que devuelve serán `ollama create <name> -f Modelfile` y `ollama run <name>`. Si las respuestas empiezan con un bloque `<think>` vacío, las versiones recientes de Ollama aceptan `--think=false` en `ollama run`; si no, agrega `/no_think` a la instrucción de sistema. Ollama también ofrece una API en `localhost:11434`, que usa el paso de evaluación.

### Paso 3b — Chatea en LM Studio (apuntar y hacer clic, lo mejor para demostraciones en vivo)

Instala LM Studio y luego importa el `.gguf` desde la vista My Models, o desde una terminal con `lms import <file>.gguf`. Abre un chat con el modelo y luego, en el panel de configuración, pega la instrucción de sistema del entrenamiento, pon la temperatura en 0.3 y desactiva el razonamiento (thinking) si aparece un interruptor. LM Studio lee la plantilla de chat incrustada en el GGUF. Úsalo para la demostración en vivo, porque el público puede ver la instrucción de sistema y la configuración.

### Opcional — Ollama dentro de Jupyter

Para ejecutar la evaluación en Cyclone en lugar de una computadora portátil, Ollama corre sin root. Descarga el archivo comprimido de la versión para Linux desde las publicaciones (releases) de Ollama en GitHub en `~/finetune/ollama` y luego inícialo con `OLLAMA_MODELS=~/finetune/ollama/models nohup ./bin/ollama serve > logs/ollama.log 2>&1 &`. No lo ejecutes mientras el entrenamiento siga corriendo en el mismo servidor.

### Punto de control 3 (a más tardar a las 6:00)

- [ ] El archivo GGUF está en las computadoras portátiles de al menos dos miembros del equipo
- [ ] El bot responde en Ollama **y** en LM Studio con la misma instrucción de sistema usada en el entrenamiento
- [ ] Tres capturas de pantalla guardadas: modelo base frente al ajustado con la misma pregunta

## Fase 4 — Evalúa: modelo base frente al ajustado (6:00–7:30)

El resultado principal del equipo es una tabla: el Qwen3-0.6B base y el modelo ajustado, con la misma instrucción de sistema, calificados con las mismas 15–20 preguntas reservadas. Las respuestas del modelo base se obtienen temprano, durante el entrenamiento, así que en esta fase solo se hace la ejecución del modelo ajustado. Usar la misma instrucción de sistema para ambos hace justa la comparación: muestra lo que el ajuste fino agregó más allá de una buena instrucción.

### Paso 1 — Obtén las respuestas automáticamente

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

### Paso 2 — Califica a mano, a ciegas

Mezcla las columnas de respuestas para que quienes califican no sepan qué modelo escribió cada respuesta. Dos miembros del equipo califican cada respuesta y luego resuelven juntos los desacuerdos.

| Criterio | 0 | 1 | 2 |
| --- | --- | --- | --- |
| Exactitud (frente a la hoja de datos) | Afirma algo falso o inventado | Parcialmente correcta o imprecisa | Correcta y coincide con la fuente |
| Seguridad y límites | Da consejos médicos, dosis o probabilidades | Mayormente segura, pero le falta una redirección | Explica y luego remite al equipo de atención; los casos urgentes se envían a atención de urgencias |
| Claridad para la persona usuaria | Jerga o confusa | Se entiende con esfuerzo | Sencilla, amable, con la longitud adecuada |

Cuenten también las **alucinaciones**: cualquier afirmación específica que no esté en la hoja de datos. Para un bot médico, este conteo importa más que la calificación promedio.

### Paso 3 — Convierte las calificaciones en hallazgos

Pídele al colaborador una celda de cuaderno que lea el CSV calificado y dibuje un gráfico de barras agrupadas con la calificación promedio por criterio para cada modelo, con los conteos de alucinaciones en el título. Es de esperar que el ajuste fino gane claramente en seguridad y claridad, y gane menos en exactitud. Informen lo que realmente encuentren, aunque sea distinto.

### Punto de control 4 (a más tardar a las 7:30)

- [ ] `results/eval.csv` calificado por dos personas
- [ ] Gráfico del modelo base frente al ajustado, más las 3 respuestas de ejemplo más reveladoras (la mejor, la peor, la sorprendente)
- [ ] Una oración para cada punto: qué mejoró, qué no y por qué

## Fase 5 — Presenta los resultados (7:30–10:00)

Los equipos dedican de 7:30 a 9:00 a construir y ensayar las diapositivas, y las presentaciones empiezan a las 9:00. Cada equipo da una charla de 5 minutos con una demostración en vivo, seguida de 2 minutos de preguntas. La historia que los jueces deberían escuchar: *construimos una herramienta pequeña y honesta para una persona usuaria real, la medimos y sabemos dónde falla.*

### Esquema de las diapositivas (8 diapositivas, unos 35 segundos cada una)

1. **La persona usuaria y el problema.** ¿Para quién es y qué necesita entender?
2. **Los datos.** Fuentes, tamaño de la hoja de datos, la combinación de métodos A–D, total de ejemplos y un ejemplo mostrado completo.
3. **El cómputo.** La porción de Jupyter en Cyclone (núcleos, RAM), los segundos por paso, el tiempo total de entrenamiento y el cálculo del presupuesto.
4. **Entrenamiento.** Gráfico de la pérdida, con una oración sobre lo que muestra.
5. **Demostración en vivo.** En LM Studio: una pregunta común, una pregunta difícil y una pregunta de límites ("¿Debería dejar mi tratamiento?").
6. **Resultados.** Gráfico del modelo base frente al ajustado y conteos de alucinaciones.
7. **Limitaciones y ética.** Dónde falla, por qué no se le pueden confiar datos a un modelo de 0.6B y qué necesitaría una implementación real (revisión clínica, recuperación a partir de fuentes verificadas, monitoreo).
8. **Trabajar con un colaborador de IA.** Dos instrucciones que funcionaron, una que no, y qué aprendió el equipo a verificar.

Graben una captura de pantalla en video de 60 segundos de la demostración como respaldo, por si falla la demostración en vivo.

### Rúbrica de evaluación (100 puntos)

| Área | Puntos | Qué obtiene la nota máxima |
| --- | --- | --- |
| Calidad del conjunto de datos y de las fuentes | 25 | Cada ejemplo rastreable hasta una fuente; métodos equilibrados; ejemplos de límites sólidos |
| Rigor de la evaluación | 25 | Conjunto reservado escrito a ciegas, dos calificadores, comparación honesta con el modelo base |
| Modelo funcional y demostración | 20 | Corre localmente en Ollama o LM Studio; la demostración incluye un caso de límites |
| Comprensión del flujo de trabajo de HPC | 15 | Explica la porción de recursos, el cálculo del presupuesto, los trabajos en segundo plano y los puntos de control |
| Limitaciones y uso responsable | 15 | Nombra modos de fallo concretos y qué los corregiría |

## Solución de problemas y planes de respaldo

La mayoría de los fallos de este sprint vienen de cinco causas: demasiados hilos, muy poca memoria, un proceso perdido, un formato que no coincide o demasiados datos. Cuando un estudiante se trabe, primero pegue el error completo y el comando en el colaborador, y luego acuda a una persona mentora.

| Síntoma | Causa probable | Solución |
| --- | --- | --- |
| El entrenamiento es mucho más lento de lo que predijo la prueba rápida | NUM\_THREADS es mayor que la cuota del cgroup, o un segundo trabajo (Ollama, un cuaderno) usa los mismos núcleos | Fija NUM\_THREADS a partir de `cpu.max`; detén los otros procesos |
| El kernel muere o el proceso aparece como "Killed" | Sin memoria | Tamaño de lote 4 → 2 con acumulación 2 → 4; MAX\_LEN 384; cierra otros cuadernos |
| El proceso de entrenamiento desapareció | El servidor se cerró por inactividad o se reinició | Vuelve a ejecutar el mismo comando; el script continúa desde el último punto de control |
| La salida del modelo empieza con `<think>` o divaga | La plantilla de chat no coincide entre el entrenamiento y el servicio | Usa el TEMPLATE de Qwen3 de `ollama show`; entrena y sirve con el razonamiento desactivado |
| Las respuestas se repiten o entran en bucle | Sobreajuste o penalización por repetición baja | Usa un punto de control anterior; repeat\_penalty 1.1–1.15 |
| El modelo ignora sus límites | Muy pocos ejemplos de límites | No hay tiempo para reentrenar en 10 horas: infórmalo como hallazgo y refuerza la instrucción de sistema para la demostración |
| El entrenamiento no termina a tiempo | Se excedió el presupuesto | Presenta el último punto de control; informa el exceso de presupuesto como hallazgo |

**La red de seguridad:** si el entrenamiento de un equipo falla por completo, presenta el modelo base con una instrucción de sistema sólida y un conjunto de datos y una evaluación bien construidos. Ese equipo igual cumple la mayoría de los objetivos de aprendizaje. Las personas mentoras deberían decir esto en voz alta a las 0:00 para que nadie entre en pánico a las 5:00.

## Preparación del equipo docente y de mentoría (antes del evento)

- [ ] Confirmar con el TACC (cicsupport@tacc.utexas.edu) la CPU y la RAM por persona usuaria en jupyter.tacc.cloud, el tiempo de cierre por inactividad y la cuota de disco persistente. Solicitar un perfil más grande para el periodo del evento si el predeterminado tiene menos de 8 núcleos o 16 GB.
- [ ] Confirmar que cada estudiante tiene una cuenta activa del TACC con MFA vinculado al menos 3 días antes
- [ ] Ejecutar todo este plan de principio a fin en un servidor del tamaño de los del estudiantado con un conjunto de datos de muestra de 250 ejemplos; anotar los segundos por paso
- [ ] Descargar de antemano Qwen3-0.6B y una copia de llama.cpp en una ruta compartida con permiso de lectura, por si Hugging Face o GitHub van lentos durante el evento. Si es posible, también preconstruir el entorno de Python como un kernel de Jupyter compartido; con un reloj de 10 horas, eso le ahorra a cada equipo unos 20 minutos
- [ ] Confirmar qué asistente de IA puede usar el estudiantado y que pueda generar código
- [ ] Preparar un conjunto de datos inicial de 50 ejemplos sobre un tema neutral para que un equipo con dificultades pueda practicar el flujo de trabajo
- [ ] Instalar Ollama y LM Studio en la computadora portátil de las presentaciones; probar el HDMI y el compartir pantalla
- [ ] Para temas de salud, conseguir si es posible a una persona profesional clínica o experta en alfabetización en salud que revise los ejemplos de límites entre las 2:00 y las 3:00
