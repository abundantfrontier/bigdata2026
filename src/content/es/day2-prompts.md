# Guía del taller del martes

**Costa Rica Big Data School · From Tokens to Inference**

Empieza con un **cuaderno de Python en blanco**. Usa el mismo kernel para los cuatro desafíos. Copia cada bloque inicial de Python en su propia celda del cuaderno y ejecútalo. Pega las instrucciones de los desafíos, en texto plano, en tu **asistente de programación** y luego ejecuta el código que te dé en una celda nueva del cuaderno. Si el asistente no puede ver el cuaderno, incluye con tu instrucción la celda inicial correspondiente o la función anterior. Conserva los nombres de variables y funciones de las instrucciones para que las celdas posteriores puedan reutilizarlos.

Si una importación falla, ejecuta esto una vez en una celda de código del cuaderno y luego intenta de nuevo la importación. Si el kernel del taller ya tiene estos paquetes, empieza con la Celda A.

```python
%pip install numpy networkx scikit-learn
```

## Repasa el lunes en cinco minutos

El modelo de juguete empezó con **“Volcanoes release ash.”** El envoltorio marcó los turnos del usuario y del asistente. El tokenizador aplicó dos reglas de fusión para formar `ash` a partir de `a`, `s` y `h`, y luego le asignó el ID `15`. El ID seleccionó la fila de embedding `[1, 1]`. La atención mezcló información de las filas de los tokens, la capa de salida puntuó los tokens candidatos y la decodificación voraz agregó `ash` seguido del marcador de parada `[END]`.

- **ID de token.** Un número entero que selecciona una fila. La distancia entre IDs no mide la similitud.
- **Embedding de token.** Un vector en la tabla de búsqueda de un modelo. Con `V` tokens y `D` coordenadas por fila, la tabla tiene `V × D` entradas.
- **Embedding de texto.** Un vector calculado para un fragmento de texto, como la descripción de un nodo del grafo o una pregunta. En el laboratorio de grafos de hoy usas vectores ya dados para que todos los equipos puedan comprobar el mismo ordenamiento.
- **Entrenamiento e inferencia.** El entrenamiento compara las predicciones con los valores objetivo y usa gradientes para actualizar los pesos. La inferencia usa los pesos resultantes para calcular una salida. En la predicción del siguiente token, la pérdida para una posición es `−ln P(observed token)`. El clasificador del martes usa en cambio el error cuadrático medio.

Puedes empezar los ejercicios del martes a partir del código de abajo.

## Celda A · Construye el grafo dirigido

```python
import numpy as np
import networkx as nx

facts = [
    ("Volcanoes", "make", "ash"),
    ("Volcanoes", "make", "lava"),
    ("ash", "feeds", "soil"),
    ("lava", "cools into", "rock"),
    ("rock", "becomes", "soil"),
    ("soil", "feeds", "plants"),
    ("plants", "feed", "animals"),
]
G = nx.DiGraph()
for subject, relation, obj in facts:
    G.add_edge(subject, obj, label=relation)
```

Cada tupla da un sujeto, una etiqueta de arista y un objeto. Por ejemplo, `("ash", "feeds", "soil")` es una arista dirigida de ash a soil con la etiqueta `feeds`. Las relaciones simplificadas del grafo son ejemplos del taller.

## Celda B · Prepara los vectores de los nodos y de las consultas

```python
node_vectors = {
    "Volcanoes": [0.9, 0.1, 0.0],
    "ash":       [0.7, 0.5, 0.0],
    "lava":      [0.8, 0.2, 0.0],
    "soil":      [0.1, 0.9, 0.2],
    "rock":      [0.3, 0.7, 0.0],
    "plants":    [0.0, 0.4, 0.9],
    "animals":   [0.0, 0.1, 1.0],
}
names = list(node_vectors)
vecs = np.array(list(node_vectors.values()))
q_volcano = [0.85, 0.25, 0.0]
q_grow = [0.0, 0.8, 0.4]
q_eat = [0.0, 0.2, 0.95]
print(len(names), vecs.shape, len(G.edges))
```

**Comprobación de la preparación** — `7 (7, 3) 7` significa siete nombres, una matriz con siete filas y tres coordenadas por fila, y siete aristas dirigidas. `names[i]` identifica el nodo de `vecs[i]`. Los vectores de consulta representan “What does a volcano make?”, “What do plants grow in?” y “Which living things eat plants?”, respectivamente.

## Desafío 1 · Ordena los nodos del grafo

Pega esto en tu asistente de programación después de ejecutar las Celdas A y B.

```text
Continue in the same notebook after running starter Cells A and B. Use the existing names and vecs. Write search_nodes(query_vec, names, vecs, k=3). Compute cosine similarity between the query and every row of vecs as the dot product divided by the product of the two vector norms. Return the k node names in descending score order. Run the function for q_volcano, q_grow, and q_eat. Keep search_nodes for Challenge 2.
```

| Consulta | Tres primeros esperados, en orden |
| --- | --- |
| `q_volcano` | `lava`, `Volcanoes`, `ash` |
| `q_grow` | `soil`, `rock`, `plants` |
| `q_eat` | `animals`, `plants`, `soil` |

**Comenta** — ¿Por qué importa dividir entre las longitudes de ambos vectores? A mano, compara `[3, 4]` con `[4, 3]` y luego con `[-4, 3]`. Los cosenos esperados son `0.96` y `0.0`.

## Desafío 2 · Lee los hechos alrededor de un resultado

```text
Reuse G, names, vecs, and search_nodes. Write evidence_for(G, query_vec, names, vecs). Get the top hit with k=1. Form a set containing that hit and its immediate predecessors and successors. Read the directed edges in the induced subgraph. Return the hit and sorted fact strings made from each edge’s subject, label, and object. Run it on q_grow.
```

**Comprueba** — El resultado para `q_grow` es `soil`. Los hechos ordenados son `ash feeds soil.`, `rock becomes soil.` y `soil feeds plants.` Conserva `evidence_for` para el ensayo en equipo.

**Comprueba la recuperación y la evidencia por separado.** Para las tres consultas, cuenta si un nodo esperado apareció entre los tres primeros: `lava` o `ash`, luego `soil` y luego `animals`. La celda inicial da **3/3**. Después lee los hechos devueltos y decide si cada uno respalda la respuesta que darías. Por ejemplo, ¿“soil feeds plants” respalda la formulación exacta “What do plants grow in?”?

## Celda C · Carga los textos etiquetados

Ejecuta esto en el mismo cuaderno. La etiqueta `1` significa **volcán** y la etiqueta `0` significa **café**.

```python
from sklearn.feature_extraction.text import TfidfVectorizer

volcano = ["The volcano is tall and green.", "Hot lava runs down the mountain.",
           "Ash from the volcano covers the town.", "The ground shakes before an eruption.",
           "Volcanoes make new soil from ash.", "Scientists measure the heat of the crater.",
           "The crater has steam and smoke.", "Lava cools into black rock.",
           "The last eruption was many years ago.", "A volcano can sleep for a long time.",
           "Smoke rises from the top of the mountain.", "The eruption sent ash into the sky.",
           "Rock and lava come out of the crater.", "People watch the volcano from far away.",
           "The volcano makes the ground rich.", "Tourists hike near the old lava flow.",
           "The mountain is an active volcano.", "Earthquakes can warn us about a volcano.",
           "Farmers use the rich soil near the volcano.", "The farm is on volcanic soil."]

coffee = ["The farm grows coffee on the hills.", "Farmers pick red coffee beans by hand.",
          "Coffee plants need rain and shade.", "The beans dry in the sun.",
          "A cup of coffee is hot and strong.", "The market sells fresh coffee.",
          "Workers roast the beans in big machines.", "Coffee farms export beans to many countries.",
          "The harvest starts when the beans turn red.", "Many families work on the coffee harvest.",
          "Good coffee needs the right soil and rain.", "The coffee is sold at the village market.",
          "Farmers drink coffee before work.", "Shade trees protect the coffee plants.",
          "The beans are washed and dried.", "A small farm can make good coffee.",
          "Coffee prices change every year.", "The farmer sells the beans to a buyer.",
          "Coffee grows well near the volcano.", "Rich soil helps the coffee plants."]
texts = volcano + coffee
labels = [1] * len(volcano) + [0] * len(coffee)
```

## Desafío 3 · Fija la división y la línea base

```text
Use texts and labels from Cell C. Shuffle paired indices with np.random.default_rng(0).permutation(len(texts)). Use the first 10 indices for test and the rest for train. Save X_train, y_train, X_test, and y_test. Fit TfidfVectorizer(stop_words="english") on X_train only. Transform both splits into dense arrays F_train and F_test. Set baseline to the training-majority label's accuracy on y_test. Print the split sizes, feature matrix shapes, and baseline. Keep all variables for Challenge 4.
```

**Comprueba** — 30 textos de entrenamiento, 10 textos de prueba y ninguna superposición. `F_train.shape` es `(30, 80)`, `F_test.shape` es `(10, 80)` y `baseline` es **0.40** (4 de 10). Ajustar el vectorizador solo con los textos de entrenamiento fija el vocabulario y los pesos antes de la prueba.

## Celda D · Carga la función auxiliar de entrenamiento con NumPy

Ejecuta esta celda antes del Desafío 4. Encuentra la pasada hacia adelante, el gradiente y las actualizaciones de los pesos.

```python
def train_net(X, y, hidden, lr, steps, seed):
    rng = np.random.default_rng(seed)
    y = np.asarray(y, dtype=float).reshape(-1, 1)
    W1 = rng.normal(0, 1, (X.shape[1], hidden))
    b1 = np.zeros((1, hidden))
    W2 = rng.normal(0, 1, (hidden, 1))
    b2 = np.zeros((1, 1))

    def sigmoid(z):
        return 1 / (1 + np.exp(-z))

    for _ in range(steps):
        h = sigmoid(X @ W1 + b1)
        p = sigmoid(h @ W2 + b2)

        # Backpropagate the mean squared error gradient.
        dz2 = 2 * (p - y) / len(X) * p * (1 - p)
        dz1 = (dz2 @ W2.T) * h * (1 - h)

        W2 -= lr * (h.T @ dz2)
        b2 -= lr * dz2.sum(axis=0, keepdims=True)
        W1 -= lr * (X.T @ dz1)
        b1 -= lr * dz1.sum(axis=0, keepdims=True)

    def predict(X_new):
        h = sigmoid(X_new @ W1 + b1)
        return sigmoid(h @ W2 + b2).ravel()

    return predict
```

## Desafío 4 · Entrena una red e inspecciona un error

```text
Use train_net from Cell D and reuse F_train, y_train, F_test, y_test, X_test, and baseline from Challenge 3. Train only on F_train and y_train with hidden=4, lr=2.0, steps=1000, seed=0. Use the returned predict function to save test probabilities as probs. Save pred using class 1 only when p > 0.5 and class 0 otherwise. Save test accuracy as accuracy. Report correct out of 10 for the model and the baseline, and print one misclassified text with its true label and predicted label.
```

**Comprobación de referencia** — El modelo obtiene **9/10** frente a **4/10** de la línea base. Clasifica “Volcanoes make new soil from ash.” como café (predicción `0`, valor real `1`). ¿Qué ejemplos etiquetados adicionales te ayudarían a poner a prueba tu explicación de ese error?

## Trae esto el miércoles

Guarda tu cuaderno y conserva un grafo que puedas volver a abrir. Si te perdiste el lunes, puedes usar el grafo de volcanes de la Celda A como mapa compartido.

1. Elige una pregunta y anota un resultado débil o faltante de tu ejecución de recuperación.
2. Elige un pasaje corto. Dale un ID de fuente estable y marca un hecho dirigido con una cita copiada exactamente del pasaje.
3. Anota todo esto junto en una celda de Markdown. Usa el ejemplo de abajo si tu equipo todavía no tiene un pasaje.

```text
Source ID: P01
Passage: Volcanoes release ash. Ash settles on soil.
Question: What does ash settle on?
Expected directed fact: ash → settles_on → soil
Exact quote: Ash settles on soil.
Possible retrieval gap: Tuesday's graph has "ash feeds soil",
which does not establish what ash settles on.
```

El miércoles vas a calcular una fila de atención con máscara, muestrear el siguiente token y usar un modelo local para proponer aristas del grafo a partir de pasajes. Vas a revisar cada arista propuesta contra su fuente antes de agregarla a tu grafo.

[Diapositivas del taller del martes](materials/day2/d2-tuesday-workshop.pdf)
