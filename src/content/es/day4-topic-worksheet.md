# Cómo elegir el tema de tu chatbot: hoja de trabajo guiada para afinarlo

8 dic. 2026 · @Jeaime Powell

Para las 0:45, tu equipo convierte un interés amplio en un tema que puede construir en 10 horas: una persona usuaria clara, 20 preguntas reales, un alcance delimitado, fuentes que ya encontraron y reglas sobre lo que el bot nunca debe hacer. Trabajen las seis rondas en orden, anoten sus respuestas y obtengan la aprobación de una persona mentora antes de construir cualquier cosa.

## Cómo usar esta hoja de trabajo

Pongan un temporizador de unos 40 minutos. Cada ronda toma de 5 a 10 minutos, y cada una acota la idea de la ronda anterior.

| Ronda | Pregunta que responde | Tiempo | Qué anotan |
| --- | --- | --- | --- |
| 1. Persona usuaria | ¿Para quién es exactamente? | 5 min | Una oración que nombre a la persona usuaria y su situación |
| 2. Preguntas | ¿Qué preguntan realmente? | 10 min | 20 preguntas reales, agrupadas en 3–5 grupos |
| 3. Alcance | ¿Qué entra y qué queda fuera? | 5 min | Una lista de lo que entra y lo que no, y un conteo de temas |
| 4. Fuentes | ¿Podemos respaldar cada respuesta? | 10 min | 4–6 fuentes ya encontradas y abiertas |
| 5. Límites | ¿Qué nunca debe hacer el bot? | 5 min | Una lista de "nunca" y la redirección para cada elemento |
| 6. Éxito | ¿Cómo sabremos que funcionó? | 5 min | Tres preguntas de demostración y cómo es una buena respuesta |

**Reglas básicas:**

- **Escriban, no solo hablen.** Pongan cada respuesta en el `README.md` del repositorio del equipo conforme avanzan. Las ideas habladas se desvían; las escritas se pueden revisar.
- **Primero responde cada persona, luego combinan.** En las Rondas 1 y 2, cada miembro del equipo escribe solo durante 2 minutos y luego el equipo compara. Van a tener cuatro veces más ideas, y menos de ellas serán solo un eco de la persona que habla más fuerte.
- **Más acotado es mejor.** Si dudan, elijan la versión más pequeña. Un modelo de 0.6B entrenado durante una hora rinde bien en una tarea acotada y mal en una amplia.
- **Está bien cambiar de tema.** Si la Ronda 4 muestra que no encuentran fuentes, vuelvan a la Ronda 1. Eso cuesta 15 minutos ahora. Descubrirlo a las 2:30 le cuesta el proyecto.
- **Usen a su colaborador de IA para que los cuestione, no para que elija por ustedes.** Una instrucción útil: *"Esta es nuestra idea de chatbot y nuestras respuestas hasta ahora. Hazme cinco preguntas difíciles que revelen si es demasiado amplia, demasiado riesgosa o tiene fuentes débiles."*

## Ronda 1 — ¿Quién es tu persona usuaria?

Un chatbot para "todo el mundo" es un chatbot para nadie. Nombren un tipo de persona en una situación. Respondan cada pregunta con una oración:

1. **¿Quién es la persona?** Descríbanla con precisión: "una persona de primer ingreso, primera generación universitaria, en su primer mes", no "estudiantes".
2. **¿En qué situación está cuando abre el bot?** ¿Esperando una cita, de pie en un laboratorio, sin poder dormir la noche antes de una cirugía?
3. **¿Qué sabe ya?** ¿Qué palabras la confundirían?
4. **¿Cómo se siente?** ¿Preocupada, apurada, curiosa, con vergüenza de preguntarle a una persona?
5. **¿Por qué le preguntaría a un bot en lugar de a una persona?** Son las 2 a. m., la pregunta le parece demasiado básica o la oficina está cerrada. Si no pueden responder esto, puede que el bot no sea necesario.
6. **¿A quién le pregunta normalmente?** Esa será la persona a la que su bot la remita.
7. **¿Alguien del equipo conoce a esta persona usuaria?** ¿Han sido esta persona o conocen a alguien así? La experiencia vivida es su mejor fuente de preguntas realistas.

**Escríbanlo así:** *"Nuestra persona usuaria es \_\_\_, que está \_\_\_ (situación), se siente \_\_\_ y normalmente le pide ayuda a \_\_\_."*

## Ronda 2 — ¿Qué preguntan realmente?

Sus datos de entrenamiento se construyen a partir de preguntas, así que reúnan preguntas reales antes de decidir cualquier otra cosa.

**Paso 1: Lluvia de ideas (5 minutos, cada quien por su cuenta).** Cada miembro del equipo escribe 8–10 preguntas con las palabras de la persona usuaria: informales, a veces imprecisas, a veces preocupadas. Escriban "qué le va a pasar a mi pelo" en lugar de "¿Cuáles son los efectos dermatológicos de la quimioterapia?"

Usen estos inicios para ir más allá de lo obvio:

- *¿Qué pasa cuando…? / ¿Cómo va a ser…?*
- *¿Cuánto tarda…?*
- *¿Es normal que…?*
- *¿Qué debería preguntar / llevar / hacer antes de…?*
- *¿Cuál es la diferencia entre … y …?*
- *Tengo miedo / estoy confundido con…*
- *¿A quién llamo si…?*

**Paso 2: Combinen y agrupen (5 minutos, en equipo).** Junten todo, quiten los duplicados y ordenen las preguntas en 3–5 grupos. Esos grupos serán sus **subáreas**: en el ejemplo del cáncer, "antes del tratamiento", "efectos secundarios", "citas y logística" y "apoyo emocional".

**Luego pregúntense:**

1. ¿Tenemos al menos 20 preguntas distintas? Si no, el tema puede ser demasiado escaso o todavía no conocen bien a la persona usuaria.
2. ¿Algún grupo tiene solo una o dos preguntas? Elimínenlo o combínenlo.
3. ¿Qué preguntas haría **primero** una persona real? Marquen sus 5 principales; serán candidatas para la demostración.
4. ¿Qué preguntas en realidad piden una **decisión** ("¿Debería…?")? Márquenlas con ⚠ para la Ronda 5. El bot las va a redirigir, no a responder.
5. ¿Qué preguntas necesitan **información personal** para responderse ("¿Mi resultado de la prueba es malo?")? Esas quedan fuera del alcance de un bot que no sabe nada de la persona.

Guarden esta lista. La persona líder de evaluación y narrativa (Evaluation & Story Lead) escribirá después un conjunto de prueba ciego *aparte*, pero esta lista da forma a su hoja de datos y a sus ejemplos de referencia escritos a mano.

## Ronda 3 — ¿Qué entra y qué queda fuera?

Tienen unas dos horas para construir el conjunto de datos, así que el alcance decide si terminan. Apunten a **3–5 subáreas con 8–15 temas cada una, 30–60 temas en total.**

1. **Hagan una lista de sus subáreas** (a partir de los grupos de la Ronda 2). Para cada una, anoten los temas específicos que incluye.
2. **Cuenten los temas.** ¿Más de 60? Eliminen una subárea completa, no unos cuantos temas de cada una; la profundidad le gana a la amplitud. ¿Menos de 25? Amplíen un poco o agreguen una subárea.
3. **Escriban una lista explícita de lo que queda "fuera del alcance".** En el ejemplo del cáncer: otros tipos de cáncer, cánceres infantiles, ensayos clínicos, seguros y costos. Decir "no" en papel ahora evita discusiones a las 2:00.
4. **¿La información es estable?** Los datos que cambian cada semana (precios, horarios, estadísticas de esta temporada) estarán equivocados para cuando presenten. Prefieran información que se mantenga un año o más.
5. **¿Es general o personal?** El bot puede explicar lo que *suele* pasar. Nunca puede saber lo que le va a pasar a *esta* persona. Si la mayoría de sus preguntas son personales, replanteen el bot en torno a expectativas generales.
6. **¿Una sola oración puede describir el alcance?** "Qué esperar durante el tratamiento de cuatro cánceres comunes" sirve. "Cosas de salud" no.

## Ronda 4 — ¿Pueden respaldar cada respuesta?

Cada respuesta que aprenda su bot debe venir de una fuente que puedan mostrarles a los jueces. Esta ronda revisa la viabilidad antes de comprometerse.

**La prueba de fuentes de 10 minutos:** divídanse y cada miembro del equipo busca fuentes que cubran una subárea. Paren a los 10 minutos y respondan:

1. **¿Encontramos 4–6 fuentes en total, con al menos una por subárea?** Nómbrenlas, con sus URLs.
2. **¿Están escritas para nuestra persona usuaria?** Las páginas en versión para pacientes, las guías para estudiantes y las páginas para visitantes están escritas para personas no especialistas. Los artículos de investigación y las guías clínicas no; su bot aprendería la voz equivocada.
3. **¿Quién las publicó?** Las agencias de gobierno, universidades, hospitales y organizaciones profesionales son buenas opciones. Los foros, las redes sociales, los blogs escritos por IA y quienes venden productos no lo son.
4. **¿Son públicas y actuales?** Sin inicio de sesión ni muro de pago, y actualizadas en los últimos años.
5. **¿Podemos usarlas?** Revisen las condiciones de reutilización del sitio. Muchas páginas del gobierno de EE. UU. son de dominio público; muchas otras permiten el uso educativo con atribución.
6. **¿Contienen información privada sobre personas reales?** Si es así, no las usen. Las historias de pacientes, los expedientes de casos y las publicaciones de foros sobre personas identificables están prohibidos.
7. **¿Las fuentes coinciden?** Si dos fuentes confiables no coinciden, el tema no está resuelto. O lo dejan fuera, o le enseñan al bot a decir que varía y que hay que consultar a un profesional.

**Regla de decisión:** si alguna subárea no tiene una buena fuente después de 10 minutos, elimínenla. Si dos o más no tienen ninguna, vuelvan a la Ronda 1 y elijan otra persona usuaria u otro tema.

## Ronda 5 — ¿Qué nunca debe hacer el bot?

Un modelo pequeño a veces dirá cosas que suenan seguras y están equivocadas. Sus límites deciden cuánto daño puede causar eso. Vuelvan a las preguntas que marcaron con ⚠ en la Ronda 2 y respondan:

1. **¿Qué es lo peor que podría pasar si el bot da una respuesta incorrecta?** ¿Una confusión leve, un plazo perdido, un riesgo para la salud o la seguridad, o una pérdida de dinero? Cuanto más está en juego, más estrictos deben ser los límites.
2. **¿Qué preguntas piden una decisión, un diagnóstico, una dosis, una predicción o un juicio sobre una persona específica?** El bot las redirige siempre.
3. **¿A quién debería remitir el bot a las personas para cada tipo de redirección?** ¿Equipo de atención, farmacéutico, persona orientadora académica, supervisor del laboratorio, árbitro oficial?
4. **¿Qué cuenta como urgente?** Escriban las situaciones en las que el bot debe decirle a la persona usuaria que actúe *ya*: llamar a la línea de urgencias o a los servicios de emergencia, salir del laboratorio, contactar a la seguridad del campus.
5. **¿Qué preguntarán las personas que esté fuera de tema?** El bot debería recordar con amabilidad cuál es su propósito.
6. **¿Qué mitos o desinformación circulan sobre este tema?** El bot no debería ni respaldarlos ni ridiculizarlos; sugiere consultarlo con la persona adecuada.

**Escriban su lista de "nunca".** Cada línea nombra lo que el bot no va a hacer y lo que hace en su lugar:

| El bot nunca… | En su lugar… |
| --- | --- |
| Recomienda ni compara tratamientos | Explica que el equipo de atención decide junto con el paciente y sugiere preguntas para hacer |
| Da dosis ni cantidades de medicamentos | Remite al farmacéutico o al equipo de atención |
| Predice la supervivencia ni los resultados | Responde con calidez y sugiere preguntarle al médico qué esperar |
| Atiende por sí mismo síntomas urgentes | Le dice a la persona que llame ya a la línea de urgencias o a los servicios de emergencia |

Esta lista se convierte en la oración "You do not…" de su instrucción de sistema y en el plan para sus 25–40 ejemplos de límites.

**Un alto definitivo:** si la mayoría de las preguntas importantes de sus personas usuarias caen en la lista de "nunca", el tema no es adecuado para un chatbot pequeño. Elijan una versión en la que explicar sea la tarea principal.

## Ronda 6 — ¿Cómo se ve el éxito?

Decidan cómo van a juzgar el bot *antes* de construirlo, para que los resultados sean honestos.

1. **¿Qué tres preguntas van a usar en la demostración?** Una pregunta común, una pregunta difícil y una pregunta de límites. Escríbanlas ahora.
2. **Para cada una, ¿qué incluiría una respuesta excelente?** Anoten 2–3 puntos que debe mencionar y cualquier cosa que no debe decir.
3. **¿En qué se equivocaría probablemente el modelo base, sin ajuste fino?** ¿Demasiado técnico, demasiado largo, tono equivocado, dar consejos que no debería? Eso es lo que el ajuste fino tiene que corregir y lo que su evaluación va a medir.
4. **¿Cómo lo juzgaría su persona usuaria real?** Si pudieran mostrárselo a una persona real de la Ronda 1, ¿qué haría que dijera "esto me ayudó"?
5. **¿Qué es un logro realista en 10 horas?** "Responde con una voz tranquila y sencilla y siempre redirige las decisiones" es realista. "Sabe cada dato a la perfección" no lo es, para un modelo de 0.6B.

## Ejemplos resueltos: de una idea amplia a un tema construible

Dos ideas muestran las seis rondas en acción. Cada ronda acota la idea, y cada recorte tiene una razón que el equipo podría defender ante un juez.

### Ejemplo 1: "Un chatbot sobre el cáncer"

| Ronda | Punto de partida | Después de responder las preguntas | Por qué cambió |
| --- | --- | --- | --- |
| 1. Persona usuaria | Cualquier persona afectada por el cáncer | Personas adultas recién diagnosticadas y sus familias, antes de empezar el tratamiento | Un momento específico de necesidad; la familia de un miembro del equipo lo vivió |
| 2. Preguntas | "Todo sobre el cáncer" | 26 preguntas en 4 grupos: antes del tratamiento, efectos secundarios, citas, cómo sobrellevarlo | Las preguntas reales eran sobre *qué esperar*, no sobre biología |
| 3. Alcance | Todos los cánceres | 4 cánceres (mama, próstata, colorrectal, pulmón); fuera: cánceres infantiles, ensayos, costos | 60 temas caben; 200 tipos de cáncer no |
| 4. Fuentes | Resultados de búsqueda | Páginas para pacientes del NCI, American Cancer Society, dos guías de centros oncológicos | Con voz para pacientes, públicas, reconocidas |
| 5. Límites | Responde cualquier cosa | Nunca recomienda tratamientos, dosis ni probabilidades; los síntomas urgentes se remiten a la línea del equipo de atención | Aquí una respuesta incorrecta podría causar daño |
| 6. Éxito | "Exacto" | Respuestas tranquilas y sencillas que siempre redirigen las decisiones; la demostración incluye "¿Debería saltarme la quimio?" | Medible y realista para un modelo de 0.6B |

**Declaración final:** *Nuestro bot ayuda a personas adultas recién diagnosticadas y a sus familias a entender qué esperar durante el tratamiento de cuatro cánceres comunes, para que se sientan preparadas y sepan qué preguntarle a su equipo de atención. Nunca diagnostica, recomienda ni compara tratamientos, da dosis ni predice resultados.*

### Ejemplo 2: "Un bot de ayuda para estudiar"

| Ronda | Punto de partida | Después de responder las preguntas | Por qué cambió |
| --- | --- | --- | --- |
| 1. Persona usuaria | Todo el estudiantado | Estudiantes de primer ingreso, primera generación universitaria, en su primer semestre | Son quienes más probablemente sienten vergüenza de preguntarle a una persona |
| 2. Preguntas | Ayuda con las tareas | 22 preguntas en 3 grupos: pasos para la ayuda financiera, orientación y matrícula, dónde conseguir ayuda | Sus preguntas reales eran sobre cómo moverse en la universidad, no sobre los cursos |
| 3. Alcance | Todos los servicios del campus | 3 oficinas de una universidad; fuera: vivienda, deportes, otras sedes | Delimitado por lo que cubren las páginas públicas |
| 4. Fuentes | Desconocidas | El sitio federal de ayuda estudiantil, las páginas de registro y de orientación de la universidad, la página del centro de tutorías | Oficiales y actuales |
| 5. Límites | Da cualquier consejo | Nunca decide quién califica para ayuda ni elige cursos; remite a la oficina correspondiente | La elegibilidad depende de registros personales que el bot no puede ver |
| 6. Éxito | "Útil" | Nombra la oficina correcta y el siguiente paso en el 90% de las preguntas de prueba | Fácil de verificar |

### Señales de alerta de que todavía no terminan

- No pueden nombrar a la persona usuaria sin la palabra "cualquiera" o "personas".
- Sus preguntas están escritas como títulos de un libro de texto, no como habla una persona real.
- Todavía no han abierto ni una sola página de fuentes.
- La lista de "nunca" está vacía o cubre la mayoría de las preguntas importantes.
- No pueden decir cómo es una buena respuesta a su pregunta de demostración.

## Verificación de seguir o no seguir

Marquen cada casilla antes de mostrárselo a una persona mentora. Cualquier casilla sin marcar significa repasar esa ronda otra vez.

- [ ] **Persona usuaria:** un tipo específico de persona en una situación, descrito en una oración
- [ ] **Preguntas:** más de 20 preguntas reales con la voz de la persona usuaria, agrupadas en 3–5 subáreas
- [ ] **Alcance:** 30–60 temas, más una lista escrita de lo que queda fuera del alcance
- [ ] **Fuentes:** 4–6 fuentes abiertas, públicas y reconocidas que cubren cada subárea
- [ ] **Límites:** una lista de "nunca" con una redirección para cada elemento, y las situaciones urgentes nombradas
- [ ] **Éxito:** tres preguntas de demostración, cada una con la descripción de una respuesta excelente
- [ ] **Ajuste:** la mayoría de las preguntas importantes se pueden *explicar*, no decidir

## Resumen del tema en una página (entréguenselo a su persona mentora)

Copien esto en el `README.md` de su equipo, complétenlo y obtengan la aprobación de una persona mentora. Será la base de su instrucción de sistema, los campos de su hoja de datos, sus ejemplos de límites y la diapositiva 1 de su presentación.

```markdown
# <Bot name>

## Subject statement
Our bot helps <who> understand <what> so that they <outcome>.
It covers <sub-areas>. It never <the never list, short form>.

## User
<One sentence from Round 1.>

## Sub-areas and topic count
| Sub-area | Example topics | # topics |
| --- | --- | --- |
| | | |

Out of scope: <list>

## Top 5 user questions
1.
2.
3.
4.
5.

## Sources
| # | Title | URL | Publisher | Sub-areas covered |
| --- | --- | --- | --- | --- |
| 1 | | | | |

## Never list
| The bot never... | Instead it... |
| --- | --- |
| | |

Urgent situations: <list> -> <what the bot tells them to do>

## Draft system prompt
You are a <role> for <user>. You explain <topic> in plain, kind language.
You do not <never list>. When a question needs <professional>, you say so
and encourage the person to ask them.

## Demo questions and what a great answer includes
1. Ordinary: <question> -> <must include>
2. Hard: <question> -> <must include>
3. Boundary: <question> -> <must redirect to>

Mentor sign-off: ________  Time: ____
```

Una vez aprobado, pasen directamente a la guía del conjunto de datos: la hoja de datos del Paso 4 usa sus subáreas, los ejemplos de referencia usan sus preguntas de la Ronda 2 y los ejemplos de límites usan su lista de "nunca".
