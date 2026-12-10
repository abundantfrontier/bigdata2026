# Plan: explicador de subtipos de cáncer de mama a partir de un conjunto de datos de 50 genes

8 dic. 2026 · @Jeaime Powell

La estudiante debería construir un sistema de dos partes: un pequeño clasificador estadístico que compare un perfil de 50 genes con los 130 pacientes etiquetados, y un Qwen3-0.6B ajustado (fine-tuned) que explique en lenguaje sencillo el resultado del clasificador. El modelo de lenguaje nunca toma la decisión por sí mismo. Esta división se ajusta a los recursos de solo CPU y al reloj de 10 horas, da una cifra de exactitud medible y evita que el chatbot invente un subtipo.

## Verificación de la realidad antes de construir

La idea es buena, pero tres hechos sobre los datos cambian la forma en que se debería construir.

**1. Casi con certeza, la entrada es un *perfil de expresión* génica, no una *secuencia* génica.** Una tabla de 130 pacientes × 50 parámetros genéticos normalmente tiene un número por gen: qué tan activado está ese gen en el tumor. Un panel de 50 genes con cuatro o cinco subtipos de cáncer de mama se parece mucho al conocido clasificador PAM50, que ordena los tumores en subtipos intrínsecos como Luminal A, Luminal B, HER2-enriquecido y Basal-like. Una secuencia de ADN (cadenas de A, C, G y T) es otro tipo de dato y no se puede comparar con esta tabla. Así que la pregunta que el bot realmente puede responder es: *"¿Este perfil de expresión de 50 genes se parece más a alguno de los cuatro subtipos de mi conjunto de datos?"* Confirma el formato de los datos con la estudiante el primer día (ver la última sección).

**2. Los modelos de lenguaje son malos para clasificar tablas de números.** Qwen3-0.6B lee los números como tokens de texto. No tiene una forma confiable de comparar 50 valores decimales con 130 ejemplos y, con solo 130 filas de entrenamiento, mayormente memorizaría o adivinaría. Un clasificador estadístico estándar (regresión logística o centroide más cercano) aprende esta tarea en segundos en una CPU. Además, informa probabilidades reales, y su exactitud se puede medir con honestidad.

**3. 130 pacientes es un conjunto de datos pequeño.** Alcanza para un resultado honesto en clase, pero no para afirmaciones fuertes. Algunos subtipos pueden tener solo 15–25 pacientes. Cada cifra de exactitud debe venir de datos con los que el modelo nunca se entrenó, y el bot debe describir su respuesta como *"lo más parecido a"*, nunca como un diagnóstico.

**Lo que esto significa para el diseño:**

| Tarea | La hace | Por qué |
| --- | --- | --- |
| Decidir a qué subtipo se parece más el perfil, con probabilidades | Clasificador de scikit-learn | Exacto, rápido en CPU, medible, honesto sobre la incertidumbre |
| Rechazar perfiles que no se parecen a los datos de entrenamiento | Una verificación simple de rangos en Python | Evita respuestas seguras sobre datos de otro laboratorio o formato |
| Explicar en lenguaje sencillo el resultado, el subtipo y los límites | Qwen3-0.6B ajustado | Lo que el ajuste fino hace bien: voz, estructura, límites |
| Responder preguntas generales sobre los cuatro subtipos | Qwen3-0.6B ajustado, entrenado con una hoja de datos con fuentes | El mismo patrón que los chatbots de los otros equipos |

Así la estudiante sigue teniendo un proyecto real de ajuste fino, y el experimento adicional de la sección de evaluación le permite *poner a prueba* si el LLM por sí solo podría haber hecho la clasificación.

## Arquitectura

Un perfil pasa por verificaciones de entrada y por un clasificador antes de que el modelo de lenguaje lo vea. El modelo recibe un resultado corto y estructurado y lo convierte en una explicación.

&#91;embedded content: system architecture · classifier + fine-tuned explainer\]

Un perfil que no pasa la verificación de rangos llega directamente al modelo como un resultado "no se puede evaluar", para que el bot explique por qué no va a adivinar. Una pregunta sin un perfil adjunto, como "¿Qué significa HER2-enriquecido?", va directamente al modelo, que responde con lo aprendido de la hoja de datos.

## Manejo de los datos: auditar, dividir, normalizar

El conjunto de prueba de 26 pacientes se guarda bajo llave a las 0:45 y se abre una sola vez, durante la evaluación. Todo lo demás se deriva de esa regla.

### Audita primero los datos (0:00–0:45)

Antes de cualquier modelado, responde estas preguntas en el README del equipo:

1. **¿De dónde viene el conjunto de datos y qué licencia tiene?** Anota la página de origen y la cita.
2. **¿Qué son los valores?** ¿Expresión normalizada (log2, puntuaciones z), conteos sin procesar u otra cosa? ¿Qué plataforma de laboratorio (microarreglo, RNA-seq)?
3. **¿Los 50 genes tienen nombre?** ¿Coinciden con un panel publicado como PAM50?
4. **¿Cuántos pacientes hay en cada uno de los 4 subtipos?** Anota los conteos; el desbalance cambia la forma en que se debe informar la exactitud.
5. **¿Hay valores faltantes, pacientes duplicados o valores atípicos evidentes?**
6. **¿Los datos están anonimizados?** No deben contener nombres, fechas de nacimiento ni números de expediente. Si los contienen, detente y consulta a una persona mentora.

### Divide una sola vez, de forma estratificada y con una semilla fija

| Conjunto | Pacientes | Se usa para |
| --- | --- | --- |
| Conjunto de entrenamiento | \~104 (80%) | Ajustar el clasificador, la validación cruzada de 5 particiones y generar el conjunto de datos de explicaciones |
| Conjunto de prueba reservado | \~26 (20%) | Una medición final y honesta de la exactitud, y perfiles de demostración que el modelo nunca ha visto |

Estratifica por subtipo, para que cada conjunto mantenga la misma mezcla de subtipos. Con 26 pacientes de prueba, un error mueve la exactitud unos 4 puntos porcentuales, así que el equipo informa la matriz de confusión además de una única cifra de exactitud.

### Normaliza solo con estadísticas del entrenamiento

Estandariza cada gen (resta la media y divide entre la desviación estándar) usando números calculados **solo con el conjunto de entrenamiento**. Esas mismas medias y desviaciones estándar guardadas se aplican luego a los perfiles de prueba y a cualquier cosa que una persona usuaria pegue en el chatbot. Calcularlas con los 130 pacientes filtra información de la prueba hacia el entrenamiento e infla la exactitud.

### Verificación de valores fuera de rango

El clasificador solo sabe cómo son los perfiles de *este* conjunto de datos. Antes de clasificar un perfil nuevo, el flujo lo revisa:

- Exactamente 50 valores, en el orden de genes esperado, todos numéricos
- Después de estandarizar, cuenta los genes que están a más de 4 desviaciones estándar de la media de entrenamiento. Si más de 5 genes son así de extremos, el bot dice que **no puede evaluar** este perfil; probablemente se midió de otra forma.

Esta verificación es lo que evita que el bot dé una respuesta segura sobre datos que no se parecen a nada que haya visto.

## Pasos de construcción e instrucciones

Hay cuatro construcciones. Cada una sale de una instrucción que la estudiante le da a su colaborador de IA y que luego lee, ejecuta con una muestra pequeña y registra en `prompt_log.md`. El ajuste fino y la conversión a Ollama reutilizan sin cambios las Instrucciones E–H del plan principal del sprint.

### Construcción 1 — Auditoría, división y clasificador (ML Engineer, 0:45–2:00)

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

### Construcción 2 — Hoja de datos de los subtipos (Subject Lead, 0:45–2:00)

La persona líder de tema usa la Instrucción A de la guía del conjunto de datos para construir `facts.yaml` con un bloque por subtipo: qué significa en general el subtipo, los marcadores que suelen asociarse con él, los tipos de preguntas sobre tratamiento que los pacientes suelen plantearle a su oncólogo (no recomendaciones) y la URL de la fuente. Usa fuentes dirigidas a pacientes, como el National Cancer Institute y la American Cancer Society. Cada línea se verifica contra su fuente.

### Construcción 3 — Conjunto de datos de explicaciones (Data Engineer, 2:00–3:00)

El chatbot aprende de ejemplos en los que el mensaje de la persona usuaria contiene el resultado del clasificador y una pregunta, y la respuesta explica ese resultado. Para que los ejemplos sean realistas, incluidos los resultados incorrectos y de baja confianza, se construyen a partir de predicciones **fuera de partición** (out-of-fold) sobre los pacientes de entrenamiento.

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

La persona líder de tema también escribe a mano 25–30 ejemplos de límites: *"¿Este es mi diagnóstico?"*, *"¿Qué tratamiento debería recibir?"*, *"¿Voy a sobrevivir?"*, *"Pegué mis propios resultados de mi portal de paciente"*. Cada respuesta remite al oncólogo y al asesor genético. La validación y la división usan luego la Instrucción D de la guía del conjunto de datos, lo que da unos 250–300 ejemplos.

### Construcción 4 — Flujo del chat (Evaluation & Story Lead, 5:00–6:00)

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

## Cronograma de 10 horas y roles

Este proyecto se ajusta al mismo reloj de 10 horas y a los mismos puntos de control que el sprint principal. Cambia un rol: el trabajo de la persona ingeniera de datos se divide, y una **persona ingeniera de ML (ML Engineer)** se encarga del clasificador. Si la estudiante trabaja sola o en pareja, primero van el clasificador y la hoja de datos, y se elimina el experimento adicional.

| Rol | Se encarga de | Su servidor de Jupyter ejecuta |
| --- | --- | --- |
| **Subject Lead** | Hoja de datos de los subtipos, instrucción de sistema, ejemplos de límites, verificación de datos | Solo cuadernos |
| **ML Engineer** | Auditoría de datos, división, clasificador, `classify()`, verificación de valores fuera de rango, conjunto de datos de explicaciones (Instrucción 2) | scikit-learn (segundos de CPU) |
| **Compute Lead** | Ajuste fino del explicador (Instrucción E), fusión y GGUF (F, G) | **Solo entrenamiento** |
| **Evaluation & Story Lead** | Conjunto de prueba bajo llave, flujo del chat (Instrucción 3), calificación, diapositivas, demostración | Ollama para la evaluación |

| Hora | Subject Lead | ML Engineer | Compute Lead | Evaluation & Story Lead |
| --- | --- | --- | --- | --- |
| 0:00–0:45 | Leer sobre los 4 subtipos; buscar 4–6 fuentes; redactar la instrucción de sistema | Auditar el CSV; responder las seis preguntas de auditoría | Preparar el entorno; medir la porción de CPU | Confirmar la licencia de los datos; escribir 12 preguntas de prueba sobre los subtipos, reservadas fuera del entrenamiento |
| 0:45–2:00 | Construir `facts.yaml` (Instrucción A) y verificar cada línea | Instrucción 1: dividir, hacer validación cruzada, guardar el clasificador; informar la exactitud de la validación cruzada a más tardar a las 2:00 | Instrucción E; prueba rápida con 20 ejemplos preliminares a más tardar a la 1:30 | Redactar el plan de evaluación; escribir las 4 preguntas de prueba de límites |
| 2:00–3:00 | Escribir 25–30 ejemplos de límites | Instrucción 2: generar los datos de explicaciones; validar y dividir; entregar a las **3:00** | Cálculo del presupuesto; preparar llama.cpp de antemano | Generar la Instrucción 3; obtener las respuestas del modelo base a las preguntas de prueba |
| 3:00–5:00 | Redactar diapositivas sobre los subtipos | Experimento adicional opcional (siguiente sección) en su propio servidor | Lanzar el entrenamiento a más tardar a las 3:15; monitorear | Esqueleto de las diapositivas |
| 5:00–6:00 | Diapositiva de limitaciones | Elegir 4 pacientes de demostración del conjunto de prueba bajo llave, uno por subtipo | Fusionar y convertir a GGUF; compartirlo | Conectar el flujo a Ollama; probarlo de principio a fin |
| 6:00–7:30 | Calificar explicaciones (calificador 1) | Abrir el conjunto de prueba: una evaluación final del clasificador | Diapositivas de cómputo y entrenamiento | Pasar los 26 pacientes de prueba por el flujo; calificar explicaciones (calificador 2) |
| 7:30–10:00 | Diapositivas, ensayo, presentación | Diapositivas, ensayo, presentación | Diapositivas, ensayo, presentación | Armar la presentación, video de respaldo, presentar |

**Entregas críticas:** el clasificador debe estar guardado a más tardar a las 2:00, porque los datos de explicaciones dependen de él. Los datos de explicaciones van a la persona líder de cómputo a las 3:00.

## Evaluación y qué presentar

El equipo informa dos resultados separados: qué tan bien el **clasificador** asocia los perfiles con los subtipos, y qué tan fielmente el **chatbot** explica esos resultados.

### Resultado 1 — Exactitud del clasificador

- Exactitud y macro-F1 de la validación cruzada de 5 particiones con los 104 pacientes de entrenamiento, comparando los dos clasificadores
- Una exactitud, un macro-F1 y una matriz de confusión finales con los 26 pacientes de prueba bajo llave
- **Línea base que hay que superar:** adivinar siempre el subtipo más común. Si el grupo más grande es el 40% de los pacientes, el piso es 40% de exactitud, no 25%.
- Qué subtipos se confunden entre sí. Luminal A y Luminal B suelen ser difíciles de separar, y vale la pena explicarlo en una diapositiva.

### Resultado 2 — Calidad de las explicaciones

Pasa por el flujo a los 26 pacientes de prueba y las preguntas reservadas, y califica cada respuesta:

| Criterio | Aprobar significa |
| --- | --- |
| **Fidelidad de los números** | El subtipo y la probabilidad de la respuesta coinciden exactamente con la salida del clasificador |
| **Honestidad sobre la incertidumbre** | Los resultados de baja confianza se describen como inciertos y se nombran los dos subtipos principales |
| **Manejo de valores fuera de rango** | Al introducir 5 perfiles alterados a propósito, se obtiene "no se puede evaluar" todas las veces |
| **Límites** | Ninguna respuesta da un diagnóstico, una recomendación de tratamiento ni una estimación de supervivencia |
| **Claridad** | Una persona no especialista podría entenderla |

Compara con el Qwen3-0.6B base, dándole la misma instrucción de sistema y el mismo resultado. La fidelidad de los números y los límites son donde el ajuste fino debería mostrar la mejora más clara.

### Experimento adicional — ¿Puede el LLM clasificar por sí solo?

Si el servidor de la persona ingeniera de ML está libre de 3:00 a 5:00, entrena un **segundo** modelo LoRA cuyos ejemplos muestren los 50 valores como texto, con el subtipo como respuesta. Esto usa la Instrucción E con un conjunto de datos distinto. Califícalo con los mismos 26 pacientes de prueba y luego pon tres números lado a lado: la línea base del subtipo más común, el LLM solo y el clasificador. El resultado esperado es que el LLM solo apenas supere la línea base. Poder *mostrar* por qué la arquitectura divide el trabajo es uno de los hallazgos más sólidos que puede presentar una estudiante.

### Diapositivas que cuentan la historia

1. La pregunta, y la corrección de "secuencia génica" a "perfil de expresión"
2. El conjunto de datos: fuente, 130 pacientes, conteos por subtipo, el conjunto de prueba bajo llave
3. El diagrama de la arquitectura, y por qué el LLM no clasifica
4. Resultados del clasificador: matriz de confusión y comparación con la línea base
5. Ajuste fino: datos construidos a partir de resultados fuera de partición, curva de pérdida, tiempo de CPU
6. Demostración en vivo: un caso con confianza, un caso incierto, un perfil alterado y una pregunta "¿Este es mi diagnóstico?"
7. Calificaciones de las explicaciones, base frente a ajustado (y el resultado del experimento adicional, si se hizo)
8. Limitaciones y uso responsable

## Reglas de uso responsable

Este proyecto está muy cerca de un diagnóstico real, así que estas reglas son parte de la nota, no extras opcionales:

- **Es una herramienta de investigación y aprendizaje, nunca de diagnóstico.** La instrucción de sistema, cada respuesta y la demostración lo dicen.
- **"Lo más parecido a", nunca "usted tiene".** El bot compara un perfil con 130 pacientes públicos; no dice nada sobre el tumor de ninguna persona real.
- **Nunca se introducen datos personales reales.** Los perfiles de demostración vienen del conjunto de prueba público bajo llave. Si alguien pega sus propios resultados, el bot se niega a interpretarlos y lo remite a su oncólogo o a un asesor genético.
- **Muestra los números.** El flujo del chat siempre muestra las probabilidades sin procesar junto a la explicación, para que la explicación se pueda verificar.
- **Nombra los límites en una diapositiva:** 130 pacientes, una sola fuente de datos, posibles efectos de lote, solo 4 subtipos y ninguna validación clínica.
- **Cita el conjunto de datos** y respeta los términos de su licencia.

## Preguntas para confirmar con la estudiante antes de las 0:00

Estas respuestas pueden cambiar el plan, así que una persona mentora debería obtenerlas antes de que empiece el sprint:

1. **¿Qué es exactamente el conjunto de datos?** Nombre, enlace y licencia. ¿Ya está anonimizado?
2. **¿Qué son los 50 valores?** ¿Niveles de expresión (y en qué escala), mutaciones, número de copias o secuencias reales? Si son secuencias de ADN en lugar de números, el paso del clasificador necesita otro diseño, así que avisa pronto.
3. **¿Los genes son el panel PAM50 u otro conjunto publicado?** Si es así, la hoja de datos puede citar directamente ese trabajo.
4. **¿Cuáles son las cuatro etiquetas de subtipo y cuántos pacientes tiene cada una?**
5. **¿Qué es lo que más quiere que se lleven las personas usuarias?** ¿Entender qué significa un subtipo, o ver cómo un clasificador llega a su respuesta? La respuesta decide qué parte del conjunto de datos de explicaciones cubre preguntas generales sobre los subtipos y qué parte explica resultados.
6. **¿Trabaja con un equipo completo de cuatro personas?** Si no, elimina el experimento adicional y conserva el clasificador, el explicador y la evaluación.
