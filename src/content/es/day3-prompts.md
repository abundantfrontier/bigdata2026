# Instrucciones de los desafíos del miércoles

Costa Rica Big Data School · From Tokens to Inference

Mantén abierto un solo cuaderno de Python para los desafíos de programación. Ejecuta cada celda inicial antes de pegar su instrucción. Si el asistente no puede ver tu cuaderno, incluye la celda inicial correspondiente o la función anterior y pide una sola celda ejecutable. Predice la salida, ejecuta el código y trae una decisión de implementación para la discusión.

Usa el **asistente de programación** para los Desafíos 1, 2 y 4. Usa el **modelo de lenguaje local del taller** para la comparación de instrucciones y el Desafío 3.

## Atención

Trae de nuevo el mapa en papel del lunes. En papel, calcula la atención para la consulta en **soil** con `q = 1` y dimensión de clave 1.

| Posición | Clave | Valor | Permitida |
| --- | ---: | --- | --- |
| ash | 2 | [1, 0] | Sí |
| feeds | 1 | [0, 1] | Sí |
| soil | 0 | [1, 1] | Sí |
| today | 4 | [9, 9] | No |

Puntúa las claves, enmascara la posición futura, normaliza las puntuaciones permitidas con softmax y luego toma una suma ponderada de los valores. Usa `exp(2) ≈ 7.39` y `exp(1) ≈ 2.72`. Compara el significado de una flecha en el mapa del lunes con el significado de un peso de atención.

Ejecuta esta celda inicial antes del Desafío 1 para poner en tu cuaderno los datos del cálculo a mano.

```python
import numpy as np

q = 1
keys = [2, 1, 0, 4]
values = [[1, 0], [0, 1], [1, 1], [9, 9]]
allowed = [True, True, True, False]
```

### Desafío 1 · Reconstruye la fila de atención

Pega esto en tu asistente de programación. Conserva `attention_row` para la actividad de seguimiento.

```text
Write attention_row(q, keys, values, allowed) in NumPy. Here q is scalar and each key is scalar, so key dimension = 1. Mask disallowed scores before stable softmax. Return weights and weights @ values.
Test q=1, keys=[2,1,0,4], values=[[1,0],[0,1],[1,1],[9,9]], allowed=[True,True,True,False]. Save the function.
```

**Comprueba** pesos ≈ [0.665, 0.245, 0.090, 0.000]   ·   salida ≈ [0.755, 0.335]

**Comenta** ¿Qué cambia si la máscara se aplica después de softmax sin volver a normalizar?

**Seguimiento** Agrega cuatro posiciones elegibles con puntuación 1 y mantén enmascarada la posición futura. Usa `[0, 0]` como valor de cada posición nueva. Ejecuta de nuevo `attention_row` y compara el peso de **ash**. Su puntuación se mantiene en 2 y su peso baja de unos 0.665 a 0.336. ¿Qué cambió en el denominador?

## Generación autorregresiva

Ejecuta esta celda inicial antes del Desafío 2. Cada fila da una distribución del siguiente token para un prefijo completo.

```python
import numpy as np

start = ("volcanoes", "make")
next_probs = {
    start: {"ash": 0.66, "lava": 0.24, "soil": 0.10},
    start + ("ash",): {".": 1.0},
    start + ("lava",): {".": 1.0},
    start + ("soil",): {".": 1.0},
}
```

### Desafío 2 · Escribe el ciclo de prefijo y agregado

Pega esto en tu asistente de programación. Imprime ambas trazas para que puedas comparar los prefijos antes del segundo sorteo.

```text
Use the starter next_probs dictionary and start tuple. Write generate(start, next_probs, draws) in NumPy. Look up the whole current prefix. Choose a token by its cumulative probability interval for each supplied draw. Append it, record (prefix before the draw, token), and stop at "." or when the draws end.
Return the final prefix and trace. Run it with [0.70, 0.40] and [0.20, 0.40].
```

**Comprueba** volcanoes make lava .   ·   volcanoes make ash .

**Comenta** ¿Qué entrada cambia la segunda búsqueda?

### Compara dos instrucciones en el modelo local

Ejecuta las dos instrucciones como solicitudes nuevas y separadas, con el mismo modelo y la misma configuración de decodificación. Guarda las respuestas sin procesar.

**Directa**

```text
A group has 19 trays with 6 samples each. How many samples are there? Return the total.
```

**Con pasos**

```text
A group has 19 trays with 6 samples each. Compute 20 × 6, then subtract 6. Show both steps and give the total.
```

Repite con 29 bandejas de 4 muestras cada una y con 49 bandejas de 7 muestras cada una. En la versión con pasos, usa `30 × 4 − 4` y `50 × 7 − 7`, respectivamente. Usa la misma regla para calificar el total final en ambas condiciones.

| Ejemplo | Total esperado | ¿Directa correcta? | ¿Con pasos correcta? |
| --- | ---: | --- | --- |
| 19 × 6 | 114 | | |
| 29 × 4 | 116 | | |
| 49 × 7 | 343 | | |

**Comenta** Compara cuántas respuestas correctas hubo de tres. ¿Un resultado intermedio te ayudó a detectar un error o a verificar una respuesta correcta?

## Trabajo de la tarde · Extracción estructurada

### Desafío 3 · Pide aristas candidatas en JSON

Pega esto en el modelo de lenguaje local del taller. Guarda la respuesta sin procesar en `p01_response.txt` en el directorio de tu cuaderno.

```text
Extract supported graph edges from passage P01. Return only a JSON array with fields subject, relation, object, source_id, and quote. Use only releases or settles_on. Copy quote exactly from P01. Return [] if no edge is supported.
P01: Volcanoes release ash. Ash settles on soil.
```

**Comprueba** Busca Volcanoes → releases → ash y ash → settles_on → soil. Verifica cada cita.

**Comenta** Muestra una candidata y el texto que la respalda o la contradice.

**Ejemplo de una fila respaldada**

```json
[
  {
    "subject": "ash",
    "relation": "settles_on",
    "object": "soil",
    "source_id": "P01",
    "quote": "Ash settles on soil."
  }
]
```

El ejemplo muestra una fila. Revisa la respuesta completa del modelo contra las dos aristas esperadas.

### Prepara el validador

Ejecuta los dos casos de prueba antes de probar la respuesta del modelo.

```python
sources = {"P01": "Volcanoes release ash. Ash settles on soil."}
allowed = {"releases", "settles_on"}

good = dict(subject="ash", relation="settles_on", object="soil",
            source_id="P01", quote="Ash settles on soil.")
bad = dict(good, quote="Ash settles on plants.")
```

### Desafío 4 · Comprueba si una candidata se puede revisar

Pega esto en tu asistente de programación. Ejecuta primero las comprobaciones con `good` y `bad`.

```text
Write validate(row, sources, allowed). Return the first failure reason, or None for a pass. Require a dictionary with five nonempty string fields: subject, relation, object, source_id, quote. Reject an unknown relation or source. Reject a quote absent from the source.
Use good and bad from the starter. Then test the parsed rows from Challenge 3.
```

**Comprueba** good → None   ·   bad → quote absent

**Comenta** ¿Qué pasaría por alto esta comprobación si la cita existe pero describe una arista distinta?

Para probar la respuesta del modelo local, carga el JSON desde el archivo que guardaste. Si el análisis falla, conserva la respuesta sin procesar y anota aparte el fallo de análisis. Si el valor de nivel superior es un arreglo, pasa sus filas por `validate` y luego revisa cada fila que pase contra el pasaje.

```python
import json
from pathlib import Path

raw_response = Path("p01_response.txt").read_text(encoding="utf-8")
try:
    rows = json.loads(raw_response)
except json.JSONDecodeError as error:
    print("Parse failure", error)
else:
    if isinstance(rows, list):
        for row in rows:
            print(validate(row, sources, allowed), row)
    else:
        print("Expected a JSON array")
```

### Aplícalo a los datos de tu equipo

1. Elige tres pasajes cortos y asigna a cada uno un ID de fuente estable. Elige las relaciones permitidas a partir de tu grafo y adapta la instrucción de extracción.
2. Revisa las filas generadas y lee cada cita que pase. Confirma que respalda las entidades, la relación y la dirección. Etiqueta un pasaje a mano para detectar aristas que faltaron.
3. Combina las aristas revisadas en una copia de tu grafo. Conserva los IDs de fuente y las citas, un registro de rechazos y cualquier etiqueta de relación en conflicto.

**Puesta en común** Trae tu grafo, una arista rechazada o que faltó, y el número de candidatas respaldadas sobre el número de revisadas antes de combinarlas. Si revisaste cero candidatas, informa el conteo y deja la tasa en blanco. Guarda para el jueves una pregunta que puedas responder con la evidencia.
