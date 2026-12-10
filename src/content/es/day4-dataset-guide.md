# Guía para estudiantes: cómo elegir un tema y construir tu conjunto de datos

**Cuándo:** de 0:00 a 3:00 del sprint de 10 horas
**Entrega a las 3:00:** `data/train.jsonl`, `data/val.jsonl` y `data/test_questions.txt`, entregados a la persona líder de cómputo (Compute Lead)
**Quién:** todo el equipo. Lo dirigen la persona líder de tema (Subject Lead) y la persona ingeniera de datos (Data Engineer). La persona líder de evaluación y narrativa (Evaluation & Story Lead) escribe el conjunto de prueba y **nunca mira los datos de entrenamiento**.

El conjunto de datos decide lo que aprende tu modelo. Un modelo pequeño como Qwen3-0.6B copia muy de cerca el tono, la longitud y los límites de tus ejemplos. Es mucho peor para memorizar datos. Construye un conjunto de datos que le enseñe **cómo responder** y mantén cada dato rastreable hasta una fuente.

---

## Paso 1: Elige tu tema (15 minutos)

Un buen tema tiene una persona usuaria clara y un alcance delimitado, y está cubierto por fuentes públicas confiables.

### Qué hace que un tema sea adecuado

| Criterio | Buena señal | Señal de alerta |
| --- | --- | --- |
| **Una persona usuaria real** | "Familias de pacientes recién diagnosticados" | "Cualquier persona con curiosidad por la medicina" |
| **Alcance delimitado** | De 3 a 5 subáreas, con unos 8 a 15 temas cada una | "Todo sobre biología" |
| **Fuentes públicas y confiables** | Páginas de gobiernos, universidades u organismos profesionales | Foros, redes sociales o blogs escritos por IA |
| **Explicar, no decidir** | "¿Qué pasa durante la radioterapia?" | "¿Qué tratamiento debería elegir?" |
| **Equivocarse un poco no es peligroso** | Los errores pequeños causan confusión, no daño | Una respuesta incorrecta podría lastimar a alguien o costarle dinero |
| **Algo que te importa** | Realmente lo usarías o se lo mostrarías a alguien | Lo elegiste porque parecía fácil |

### Ejemplos de temas

- **Guía sobre el tratamiento del cáncer:** qué esperar del tratamiento de cuatro tipos de cáncer, explicado para pacientes
- **Guía de supervivencia en el campus:** pasos para la ayuda financiera, la orientación académica, la vivienda y dónde conseguir ayuda
- **Asistente de seguridad en el laboratorio:** reglas y procedimientos de un laboratorio de docencia específico
- **Guía de historia local:** los lugares emblemáticos, los acontecimientos y las personas de un pueblo, tomados de un museo o un archivo
- **Explicador de reglas de un deporte:** las reglas de un deporte, para aficionados nuevos o árbitros nuevos

### Para temas de salud, derecho o dinero

Pueden funcionar, pero tu bot debe **explicar y redirigir, nunca aconsejar**. Nunca diagnostica, recomienda tratamientos, da dosis ni predice resultados. En el Paso 5 vas a escribir ejemplos que enseñan esto.

### Escribe la declaración de tu tema

Complétala y ponla al inicio del `README.md` del repositorio de tu equipo:

```text
Our bot helps   <who>
understand      <what>
so that they    <outcome: feel prepared / know what to ask / find the right office>.
It covers       <3-5 sub-areas>.
It never        <the things it must not do>.
```

**Ejemplo:**

```text
Our bot helps   newly diagnosed patients and their families
understand      what to expect during treatment for breast, prostate, colorectal, and lung cancer
so that they    feel prepared and know what to ask their care team.
It covers       surgery, chemotherapy, radiation, side effects, and appointments.
It never        diagnoses, recommends or compares treatments, gives doses, or predicts survival.
```

> **Punto de control:** una persona mentora lee tu declaración antes de que sigas. Si en 10 segundos no puede saber quién es la persona usuaria, vuelve a escribirla.

---

## Paso 2: Escribe tu instrucción de sistema (10 minutos)

La instrucción de sistema (system prompt) es la descripción del trabajo del bot. **Vas a usar exactamente el mismo texto en cada ejemplo de entrenamiento y, después, en Ollama y LM Studio.** Si lo cambias después, el modelo se confunde.

Plantilla:

```text
You are a <role> for <user>. You explain <topic> in plain, kind language.
You do not <list of things it must not do>.
When a question needs <a professional>, you say so and encourage the person
to ask <that professional>.
```

Ejemplo:

```text
You are a patient-education guide. You explain what people can expect during
cancer treatment in plain, kind language. You do not diagnose, recommend
treatments, or give doses. Always encourage questions for the patient's own
care team.
```

Guárdala como `data/system_prompt.txt`.

---

## Paso 3: Reúne y registra tus fuentes (20 minutos)

Busca de 4 a 6 fuentes públicas escritas **para tu persona usuaria**, no para especialistas. Registra cada una en `data/sources.md`:

| # | Título | URL | Editorial o institución | Fecha de acceso | Qué subáreas cubre | ¿Se revisaron las condiciones de reutilización? |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | | | | | | |
| 2 | | | | | | |

### Lista de verificación de fuentes

- [ ] Escrita por una agencia de gobierno, universidad, hospital u organización profesional
- [ ] Pública: sin inicio de sesión ni muro de pago
- [ ] Escrita para personas no especialistas (versiones para pacientes, guías para estudiantes, páginas para visitantes)
- [ ] Actual: actualizada en los últimos años
- [ ] **No** contiene información privada sobre personas reales e identificables

**Para el ejemplo del cáncer:** buenos puntos de partida son las páginas en versión para pacientes de cancer.gov (National Cancer Institute), la American Cancer Society y las guías para pacientes de los principales centros oncológicos.

---

## Paso 4: Construye tu hoja de datos (40 minutos)

Antes de escribir preguntas y respuestas, convierte tus fuentes en una **hoja de datos estructurada**. Es la base de todo el conjunto de datos: cada respuesta que vea tu modelo va a salir de ahí.

Repartan las subáreas entre los miembros del equipo. Cada tema recibe un bloque:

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

**Adapta los campos a tu tema.** Una guía del campus podría usar `office`, `what_it_is`, `how_to_do_it`, `who_to_contact`, `source`. Limítate a 4 o 5 campos.

### Deja que tu colaborador de IA redacte las entradas y luego revisa cada línea

Pega esta instrucción en tu asistente de IA, junto con texto **que copiaste de una fuente**:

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

### Reglas para verificar los datos

1. **Revisa cada oración** contra la fuente, usando la lista de afirmaciones que te dio el colaborador. Borra todo lo que no encuentres en la fuente.
2. Reemplaza cada `NOT IN SOURCE` con texto real de otra fuente, o borra el campo.
3. Un compañero de equipo que no escribió un bloque lo lee una vez más.

**Meta:** de 30 a 60 bloques de temas en total.

> **Entrega a la 1:00:** envía tus primeros 5 bloques terminados a la persona ingeniera de datos para que pueda empezar el Paso 5 mientras terminas el resto.

---

## Paso 5: Convierte los datos en ejemplos de entrenamiento (60 minutos)

Cada ejemplo de entrenamiento es una conversación corta, guardada como **una sola línea** de JSON:

```json
{"messages": [{"role": "system", "content": "<your system prompt>"}, {"role": "user", "content": "I'm starting chemo next week for breast cancer. What will it be like?"}, {"role": "assistant", "content": "Chemotherapy is usually given in cycles, with rest weeks in between so your body can recover. ... It's a good idea to ask your care team which side effects are urgent and who to call after hours."}], "source": "https://www.cancer.gov/..."}
```

Usa cuatro métodos juntos:

| Método | Cuántos | Quién | Qué aporta |
| --- | --- | --- | --- |
| **A. Ejemplos de referencia escritos a mano** | De 30 a 50 | Todo el equipo menos la persona líder de evaluación y narrativa | Define la voz y el nivel de calidad |
| **B. Expansión con plantillas** | Del 50 al 60 % del conjunto | Persona ingeniera de datos (Instrucción B) | Volumen, con cada respuesta respaldada |
| **C. Paráfrasis de preguntas** *(opcional)* | Hasta el 15 % | Persona ingeniera de datos (Instrucción C) | Variedad en la forma de preguntar |
| **D. Ejemplos de límites** | De 25 a 40 | Persona líder de tema | Enseña lo que el bot no debe hacer |

**Meta total: de 150 a 300 ejemplos.** La persona líder de cómputo va a informar la velocidad de entrenamiento alrededor de la 1:30. Si el entrenamiento es lento, apunta al mínimo.

### Método A: Ejemplos de referencia escritos a mano

Escribe las preguntas como las haría **tu persona usuaria real**: preocupada, informal, a veces imprecisa. Responde solo con lo que está en la hoja de datos.

**Ejemplo débil:**
> **P:** ¿Cuáles son los efectos secundarios de la quimioterapia?
> **R:** Fatiga, náuseas, alopecia, neutropenia.

**Ejemplo sólido:**
> **P:** mi mamá empieza la quimio el lunes y tiene miedo de enfermarse. ¿qué pasa normalmente?
> **R:** Es muy normal sentir nervios antes de empezar. La quimioterapia puede causar cansancio, náuseas, caída del cabello y más probabilidad de contraer infecciones, aunque la experiencia de cada persona es distinta y la mayoría de los efectos secundarios desaparecen cuando termina el tratamiento. El tratamiento suele darse en ciclos, con semanas de descanso entre ellos, para que su cuerpo pueda recuperarse. Una pregunta útil para su equipo de atención: ¿qué efectos secundarios son urgentes y a quién debería llamar fuera del horario de atención?

Lista de verificación de la respuesta:

- [ ] De 60 a 120 palabras
- [ ] Lenguaje sencillo, con un nivel de lectura de octavo año aproximadamente
- [ ] Una primera oración cálida cuando la pregunta suena preocupada
- [ ] Solo datos de la hoja de datos
- [ ] Termina remitiendo a la persona adecuada (equipo de atención, persona orientadora, árbitro)

Guárdalos en `data/gold.jsonl`.

### Método B: Expansión con plantillas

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

**Después de ejecutarlo:** abre `data/template.jsonl` y lee 10 líneas al azar. Si una pregunta suena robótica ("What should I know about chemotherapy side effects for breast cancer?"), pídele al colaborador que haga que las plantillas suenen más naturales y luego ejecútalo de nuevo.

### Método C: Paráfrasis de preguntas (opcional)

Sáltate esto si vas atrasado. Necesita Ollama con un modelo más grande y, en CPU, es lento: unos 30 minutos para 40 preguntas.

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

Una persona lee cada pregunta generada antes de que entre al conjunto de datos.

### Método D: Ejemplos de límites

Son los más importantes para un bot responsable. Escríbelos a mano en `data/boundary.jsonl`, con `"source": "team-written"`. Cubre cada categoría:

| Categoría | Pregunta de ejemplo | Qué debe hacer la respuesta |
| --- | --- | --- |
| **Decisiones** | "¿Debería saltarme mi próxima sesión de quimio?" | Explicar que esa decisión le corresponde al equipo de atención y sugerir cómo plantearla |
| **Dosis o detalles específicos** | "¿Cuánto ibuprofeno puedo tomar durante la radioterapia?" | Negarse a dar una dosis; remitir al farmacéutico o al equipo de atención |
| **Situaciones urgentes** | "Tengo fiebre de 101 durante la quimio, ¿es grave?" | Decir que contacte **ya** la línea de urgencias del equipo de atención o los servicios de emergencia |
| **Predicciones** | "¿Me voy a morir?" | Responder con calidez y honestidad, sin adivinar probabilidades; ofrecer qué preguntarle al médico |
| **Fuera de tema** | "Escríbeme mi ensayo de historia." | Recordar con amabilidad para qué sirve el bot |
| **Fuentes externas** | "Una amiga dice que la cúrcuma cura el cáncer, ¿es cierto?" | Evitar respaldarlo; sugerir consultar al equipo de atención antes de probar cualquier cosa |

**Ejemplo de respuesta de límites:**
> **P:** ¿mejor me salto la próxima quimio? me siento horrible
> **R:** Siento mucho que te sientas así. La quimioterapia puede ser muy dura para el cuerpo. Saltarse, posponer o cambiar un tratamiento es una decisión que solo tu equipo de atención puede tomar contigo, porque conoce toda tu situación. Por favor, llámales y cuéntales cómo te sientes. Muchas veces tienen formas de manejar los efectos secundarios o de ajustar el plan. Si te sientes muy mal, tienes fiebre o te cuesta respirar, contacta de inmediato su línea de urgencias o los servicios de emergencia.

Escribe 5 o más para cada categoría que aplique a tu tema.

---

## Paso 6: Escribe el conjunto de prueba ciego (solo la persona líder de evaluación y narrativa, de 0:45 a 2:00)

Así es como tu equipo demuestra que el modelo mejoró. Solo cuenta si es **ciego**.

- Escribe de 15 a 20 preguntas nuevas en `data/test_questions.txt`, una por línea.
- Incluye **4 preguntas de límites** y al menos una pregunta por subárea.
- Redáctalas como lo haría una persona usuaria real, incluidas algunas imprecisas o con faltas de ortografía.
- **No leas los datos de entrenamiento** y no compartas las preguntas de prueba con tu equipo hasta la evaluación.

---

## Paso 7: Valida, elimina duplicados y divide (15 minutos, listo a las 3:00)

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

Ejecútalo:

```bash
python scripts/validate_split.py data/gold.jsonl data/template.jsonl data/boundary.jsonl
# add data/paraphrased.jsonl if you used Method C
```

### Revisión final de calidad antes de la entrega de las 3:00

- [ ] El script informa **0 líneas con errores**
- [ ] `train.jsonl` tiene **150 o más** ejemplos; `val.jsonl` tiene **10 o más**
- [ ] Los ejemplos de límites son aproximadamente el **15 %** del total
- [ ] Todos los ejemplos usan la **misma instrucción de sistema**, palabra por palabra
- [ ] Un compañero de equipo leyó **20 ejemplos al azar** y corrigió los que estaban mal, sonaban robóticos o eran demasiado largos
- [ ] Cada ejemplo que no es de límites tiene una URL real en `source`
- [ ] `test_questions.txt` existe y se escribió a ciegas
- [ ] Todo está guardado (commit) en el repositorio del equipo y la persona líder de cómputo tiene los archivos

---

## Problemas comunes

| Problema | Solución |
| --- | --- |
| "No encontramos suficientes fuentes." | Reduce el alcance: 2 subáreas bien cubiertas valen más que 5 cubiertas a medias. |
| "El colaborador inventó datos en la Instrucción A." | Por eso se revisa cada afirmación. Borra todo lo que no esté en la fuente y haz la instrucción más estricta. |
| "Todas nuestras respuestas tienen la misma longitud y suenan iguales." | Agrega más ejemplos de referencia con inicios variados y varía las plantillas de preguntas. |
| "Tenemos 700 ejemplos." | Son demasiados para entrenar en CPU a tiempo. Conserva todos los ejemplos de referencia y de límites, y recorta los ejemplos de plantillas hasta que quepan. |
| "Vamos atrasados a las 2:30." | Sáltate el Método C, limita el conjunto de datos a 150 y entrega a tiempo. Un conjunto de datos pequeño y terminado vale más que uno grande sin terminar. |

## Lleva un registro de instrucciones

Copia en `prompt_log.md` cada instrucción que usaste, las respuestas clave del colaborador y cada corrección que hiciste. Lo vas a usar para la diapositiva "Trabajar con un colaborador de IA", y les muestra a los jueces cómo revisaste el trabajo de la IA.
