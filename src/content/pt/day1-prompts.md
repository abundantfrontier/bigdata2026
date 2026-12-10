# Segunda-feira · O que acontece quando você aperta Enter

Costa Rica Big Data School · From Tokens to Inference

Use um único notebook Python durante a hora inteira. Execute cada célula inicial antes do seu desafio. Cole o prompt no seu assistente de programação, junto com a célula inicial relevante ou as funções anteriores, se o assistente não conseguir ver o notebook. Peça uma única célula executável. Preveja a saída, execute o código e esteja pronto para apontar a linha que faz o pipeline avançar.

A pergunta de exemplo é **What do volcanoes make?** O modelo de brinquedo usa linhas de tokens bidimensionais, uma cabeça de atenção e quatro candidatos de saída. Os pesos são fornecidos para que a turma possa acompanhar cada passo. O NumPy é o único pacote externo necessário.

| Tempo decorrido | Atividade |
| --- | --- |
| 00–05 min | Esboçar o pipeline |
| 05–11 min | Envolver a conversa |
| 11–25 min | Fazer duas fusões BPE à mão e depois tokenizar o prompt |
| 25–32 min | Consultar os embeddings |
| 32–41 min | Calcular a atenção para a última posição |
| 41–49 min | Pontuar os candidatos e normalizar |
| 49–57 min | Decodificar um token de cada vez |
| 57–60 min | Rastrear a resposta de volta até o prompt |

## Desafio 1 · Envolver a mensagem do usuário

Use a instrução, os turnos anteriores e a pergunta fornecidos.

Execute esta célula inicial.

```python
system = "Answer briefly."
history = [("USER", "Topic?"),
           ("ASSISTANT", "Volcanoes make ash.")]
user = "What do volcanoes make?"
```

Cole no seu assistente de programação.

```text
Write build_prompt(system, history, user). Put [SYSTEM] and its text on the first line. Add each (role, text) from history as [ROLE] text on a new line. Add one [USER] line for the new question. End with [ASSISTANT] on its own line. Use the starter variables, save the string as prompt, and print it.
```

**Verificação** A primeira linha é [SYSTEM] Answer briefly. A última linha é [ASSISTANT].

**Discussão** Quais partes do prompt vieram da aplicação?

## Desafio 2 · Aplicar fusões BPE e atribuir IDs

Antes de usar a célula inicial, conte os pares adjacentes em `ash ash ash ash lava soil`. Desempate pela primeira ocorrência. As duas primeiras regras são `a + s → as` e `as + h → ash`. O tokenizador divide o prompt envolvido em pedaços, preserva os marcadores de papel e ignora espaços e quebras de linha neste exemplo de brinquedo.

Execute esta célula inicial.

```python
import re
from string import ascii_letters

pattern = r"\[(?:SYSTEM|USER|ASSISTANT)\]|[A-Za-z]+|[^A-Za-z\s]"
merges = [("a", "s"), ("as", "h")]
special = ["[SYSTEM]", "[USER]", "[ASSISTANT]", "[END]"]
vocab = {p: i for i, p in enumerate(special + list(ascii_letters)
                                    + [".", "?", "as", "ash"])}
```

Cole no seu assistente de programação.

```text
Write tokenize(prompt, merges, vocab). Use re.findall(pattern, prompt) to split text and preserve role markers. For each other chunk, start from its characters and replay the merges left to right, one merge rule at a time. Map the resulting pieces to IDs. Return pieces and ids, and save both for Challenge 3.
```

**Verificação** 60 IDs. O histórico contém um token ash (ID 59). O último token é [ASSISTANT] (ID 2).

**Discussão** O que permanece igual se um token conhecido aparece duas vezes?

## Desafio 3 · Consultar uma linha para cada ID

Mantenha `pieces` e `ids` do Desafio 2. A célula inicial atribui linhas não nulas a duas peças para que você possa acompanhar a aritmética da atenção de forma visível.

Execute esta célula inicial.

```python
import numpy as np

E = np.zeros((len(vocab), 2))
E[vocab["ash"]] = [1.0, 1.0]
E[vocab["[ASSISTANT]"]] = [1.0, 0.0]
```

Cole no seu assistente de programação.

```text
Write embed(ids, E). Use every ID to select its row from the starter NumPy table E, in the original order. Return a 2D array. Save it as X and print X.shape, the row for the piece ash, and the final row.
```

**Verificação** X.shape = (60, 2). A linha de ash é [1, 1]. A última linha é [1, 0].

**Discussão** Como linhas de consulta idênticas podem ganhar significados diferentes no contexto?

## Desafio 4 · Misturar valores com uma linha de atenção

Mantenha `X` do Desafio 3. A última posição pode prestar atenção a si mesma e a todas as posições anteriores do prefixo.

Cole no seu assistente de programação.

```text
Write attend(X) for the last position. Use its first coordinate as q and all second coordinates as both keys and values. Apply stable softmax to q times the keys. Return the weights and their dot product with the values. Save that dot product as context. Print the highest-weight piece and its weight.
```

**Verificação** A peça com maior peso é ash. Seu peso e o contexto valem ambos cerca de 0,044.

**Discussão** Por que ash tem o maior peso neste exemplo?

## Desafio 5 · Transformar pontuações em probabilidades

Mantenha `X` e o escalar `context`. Execute a célula inicial abaixo. Cada coluna da matriz corresponde a um candidato. Aqui, `l` e `s` são peças concorrentes e `[END]` é o token de parada.

Execute esta célula inicial.

```python
candidates = ["ash", "l", "s", "[END]"]
W_out = np.array([[10.0, 5.0, 0.0, -5.0],
                  [0.0, 0.0, 0.0, 4.0]])
```

Cole no seu assistente de programação.

```text
Write score_next(X, context, W_out). Multiply [context, X[-1, 1]] by W_out to get one logit per candidate in order. Apply stable softmax and return logits and probabilities. Print both and keep the function for the generation loop.
```

**Verificação** Probabilidades na ordem dos candidatos: [0.338, 0.271, 0.217, 0.174].

**Discussão** Qual candidato a decodificação gulosa escolheria?

## Desafio 6 · Acrescentar um token e executar de novo

Mantenha `ids`, as matrizes e listas iniciais e as três funções do modelo. O laço usa os mesmos pesos no prefixo mais longo.

Cole no seu assistente de programação.

```text
Write generate(ids, E, W_out, candidates, vocab, max_new=4). Copy ids. Each step, call embed, attend, and score_next with the current prefix, then choose the highest-probability candidate. Append its ID and record the token. Stop when you append [END] or reach the limit. Return the new tokens.
```

**Verificação** Novos tokens: ['ash', '[END]']. A resposta exibida é ash.

**Discussão** Onde o primeiro ID gerado se torna entrada para o passo seguinte?

## Verificação final

Acompanhe uma entrada pelos artefatos, em ordem: texto envolvido → peças e IDs → linhas de embedding → contexto de atenção → logits e probabilidades → IDs gerados. Aponte a linha em que o primeiro ID gerado passa a fazer parte da próxima entrada.
