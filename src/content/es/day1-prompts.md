# Lunes · Qué pasa cuando presionas Enter

Costa Rica Big Data School · From Tokens to Inference

Usa un solo cuaderno de Python durante toda la hora. Ejecuta cada celda inicial antes de su desafío. Pega la instrucción en tu asistente de programación, junto con la celda inicial correspondiente o las funciones anteriores si el asistente no puede ver el cuaderno. Pide una sola celda ejecutable. Predice la salida, ejecuta el código y prepárate para señalar la línea que hace avanzar el proceso.

La pregunta de ejemplo es **What do volcanoes make?** El modelo de juguete usa filas de tokens de dos dimensiones, una cabeza de atención y cuatro candidatos de salida. Sus pesos ya vienen dados para que la clase pueda seguir cada paso. NumPy es el único paquete externo que se necesita.

| Tiempo transcurrido | Actividad |
| --- | --- |
| 00–05 min | Dibujar el proceso |
| 05–11 min | Envolver la conversación |
| 11–25 min | Hacer dos fusiones de BPE a mano y luego tokenizar la instrucción |
| 25–32 min | Buscar los embeddings |
| 32–41 min | Calcular la atención para la última posición |
| 41–49 min | Puntuar los candidatos y normalizar |
| 49–57 min | Decodificar un token a la vez |
| 57–60 min | Rastrear la respuesta hasta la instrucción |

## Desafío 1 · Envuelve el mensaje del usuario

Usa la instrucción, los turnos anteriores y la pregunta que se dan.

Ejecuta esta celda inicial.

```python
system = "Answer briefly."
history = [("USER", "Topic?"),
           ("ASSISTANT", "Volcanoes make ash.")]
user = "What do volcanoes make?"
```

Pega esto en tu asistente de programación.

```text
Write build_prompt(system, history, user). Put [SYSTEM] and its text on the first line. Add each (role, text) from history as [ROLE] text on a new line. Add one [USER] line for the new question. End with [ASSISTANT] on its own line. Use the starter variables, save the string as prompt, and print it.
```

**Comprueba** La primera línea es [SYSTEM] Answer briefly. La última línea es [ASSISTANT].

**Comenta** ¿Qué partes de la instrucción vinieron de la aplicación?

## Desafío 2 · Aplica fusiones de BPE y asigna IDs

Antes de usar la celda inicial, cuenta los pares adyacentes en `ash ash ash ash lava soil`. Desempata por orden de aparición. Las dos primeras reglas son `a + s → as` y `as + h → ash`. En este ejemplo de juguete, el tokenizador divide la instrucción envuelta en fragmentos, conserva los marcadores de rol e ignora los espacios y los saltos de línea.

Ejecuta esta celda inicial.

```python
import re
from string import ascii_letters

pattern = r"\[(?:SYSTEM|USER|ASSISTANT)\]|[A-Za-z]+|[^A-Za-z\s]"
merges = [("a", "s"), ("as", "h")]
special = ["[SYSTEM]", "[USER]", "[ASSISTANT]", "[END]"]
vocab = {p: i for i, p in enumerate(special + list(ascii_letters)
                                    + [".", "?", "as", "ash"])}
```

Pega esto en tu asistente de programación.

```text
Write tokenize(prompt, merges, vocab). Use re.findall(pattern, prompt) to split text and preserve role markers. For each other chunk, start from its characters and replay the merges left to right, one merge rule at a time. Map the resulting pieces to IDs. Return pieces and ids, and save both for Challenge 3.
```

**Comprueba** 60 IDs. El historial contiene un token ash (ID 59). El último token es [ASSISTANT] (ID 2).

**Comenta** ¿Qué se mantiene igual si un token conocido aparece dos veces?

## Desafío 3 · Busca una fila para cada ID

Conserva `pieces` e `ids` del Desafío 2. La celda inicial asigna filas distintas de cero a dos piezas para que puedas seguir a simple vista la aritmética de la atención.

Ejecuta esta celda inicial.

```python
import numpy as np

E = np.zeros((len(vocab), 2))
E[vocab["ash"]] = [1.0, 1.0]
E[vocab["[ASSISTANT]"]] = [1.0, 0.0]
```

Pega esto en tu asistente de programación.

```text
Write embed(ids, E). Use every ID to select its row from the starter NumPy table E, in the original order. Return a 2D array. Save it as X and print X.shape, the row for the piece ash, and the final row.
```

**Comprueba** X.shape = (60, 2). La fila de ash es [1, 1]. La última fila es [1, 0].

**Comenta** ¿Cómo pueden filas idénticas de la tabla adquirir significados distintos según el contexto?

## Desafío 4 · Mezcla valores con una fila de atención

Conserva `X` del Desafío 3. La última posición puede prestar atención a sí misma y a todas las posiciones anteriores del prefijo.

Pega esto en tu asistente de programación.

```text
Write attend(X) for the last position. Use its first coordinate as q and all second coordinates as both keys and values. Apply stable softmax to q times the keys. Return the weights and their dot product with the values. Save that dot product as context. Print the highest-weight piece and its weight.
```

**Comprueba** La pieza principal es ash. Su peso y el contexto valen ambos unos 0.044.

**Comenta** ¿Por qué ash tiene el mayor peso en este ejemplo?

## Desafío 5 · Convierte puntuaciones en probabilidades

Conserva `X` y el escalar `context`. Ejecuta la celda inicial de abajo. Cada columna de la matriz corresponde a un candidato. Aquí `l` y `s` son piezas que compiten y `[END]` es el token de parada.

Ejecuta esta celda inicial.

```python
candidates = ["ash", "l", "s", "[END]"]
W_out = np.array([[10.0, 5.0, 0.0, -5.0],
                  [0.0, 0.0, 0.0, 4.0]])
```

Pega esto en tu asistente de programación.

```text
Write score_next(X, context, W_out). Multiply [context, X[-1, 1]] by W_out to get one logit per candidate in order. Apply stable softmax and return logits and probabilities. Print both and keep the function for the generation loop.
```

**Comprueba** Probabilidades en el orden de los candidatos: [0.338, 0.271, 0.217, 0.174].

**Comenta** ¿Qué candidato elegiría la decodificación voraz (greedy)?

## Desafío 6 · Agrega un token y ejecuta de nuevo

Conserva `ids`, las matrices y listas de las celdas iniciales y las tres funciones del modelo. El ciclo usa los mismos pesos sobre el prefijo más largo.

Pega esto en tu asistente de programación.

```text
Write generate(ids, E, W_out, candidates, vocab, max_new=4). Copy ids. Each step, call embed, attend, and score_next with the current prefix, then choose the highest-probability candidate. Append its ID and record the token. Stop when you append [END] or reach the limit. Return the new tokens.
```

**Comprueba** Tokens nuevos: ['ash', '[END]']. La respuesta que se muestra es ash.

**Comenta** ¿Dónde se convierte el primer ID generado en entrada para el siguiente paso?

## Comprobación final

Sigue una entrada a través de los resultados, en orden: texto envuelto → piezas e IDs → filas de embeddings → contexto de atención → logits y probabilidades → IDs generados. Señala la línea donde el primer ID generado pasa a formar parte de la siguiente entrada.
