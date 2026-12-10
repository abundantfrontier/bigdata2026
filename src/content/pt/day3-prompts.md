# Prompts dos desafios de quarta-feira

Costa Rica Big Data School · From Tokens to Inference

Mantenha um notebook Python aberto para os desafios de programação. Execute cada célula inicial antes de colar o prompt correspondente. Se o assistente não conseguir ver o seu notebook, inclua a célula inicial relevante ou a função anterior e peça uma única célula executável. Preveja a saída, execute o código e traga uma escolha de implementação para a discussão.

Use o **assistente de programação** nos Desafios 1, 2 e 4. Use o **modelo de linguagem local da oficina** na comparação de prompts e no Desafio 3.

## Atenção

Traga de volta o mapa em papel de segunda-feira. No papel, calcule a atenção para a consulta em **soil** com `q = 1` e dimensão da chave 1.

| Posição | Chave | Valor | Permitida |
| --- | ---: | --- | --- |
| ash | 2 | [1, 0] | Sim |
| feeds | 1 | [0, 1] | Sim |
| soil | 0 | [1, 1] | Sim |
| today | 4 | [9, 9] | Não |

Pontue as chaves, mascare a posição futura, normalize as pontuações permitidas com softmax e depois faça uma soma ponderada dos valores. Use `exp(2) ≈ 7.39` e `exp(1) ≈ 2.72`. Compare o significado de uma seta no mapa de segunda-feira com o significado de um peso de atenção.

Execute esta célula inicial antes do Desafio 1 para colocar no seu notebook os dados do cálculo à mão.

```python
import numpy as np

q = 1
keys = [2, 1, 0, 4]
values = [[1, 0], [0, 1], [1, 1], [9, 9]]
allowed = [True, True, True, False]
```

### Desafio 1 · Reconstruir a linha de atenção

Cole no seu assistente de programação. Guarde `attention_row` para a continuação.

```text
Write attention_row(q, keys, values, allowed) in NumPy. Here q is scalar and each key is scalar, so key dimension = 1. Mask disallowed scores before stable softmax. Return weights and weights @ values.
Test q=1, keys=[2,1,0,4], values=[[1,0],[0,1],[1,1],[9,9]], allowed=[True,True,True,False]. Save the function.
```

**Verificação** pesos ≈ [0.665, 0.245, 0.090, 0.000]   ·   saída ≈ [0.755, 0.335]

**Discussão** O que muda se a máscara for aplicada depois do softmax, sem renormalização?

**Continuação** Adicione quatro posições elegíveis com pontuação 1, mantendo a posição futura mascarada. Use `[0, 0]` como valor de cada nova posição. Execute `attention_row` de novo e compare o peso de **ash**. Sua pontuação continua em 2 e seu peso cai de cerca de 0,665 para 0,336. O que mudou no denominador?

## Geração autorregressiva

Execute esta célula inicial antes do Desafio 2. Cada linha dá uma distribuição do próximo token para um prefixo completo.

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

### Desafio 2 · Escrever o laço de prefixo e acréscimo

Cole no seu assistente de programação. Imprima os dois rastros para poder comparar os prefixos antes do segundo sorteio.

```text
Use the starter next_probs dictionary and start tuple. Write generate(start, next_probs, draws) in NumPy. Look up the whole current prefix. Choose a token by its cumulative probability interval for each supplied draw. Append it, record (prefix before the draw, token), and stop at "." or when the draws end.
Return the final prefix and trace. Run it with [0.70, 0.40] and [0.20, 0.40].
```

**Verificação** volcanoes make lava .   ·   volcanoes make ash .

**Discussão** Qual entrada muda a segunda consulta?

### Comparar dois prompts no modelo local

Execute os dois prompts como requisições novas e separadas, usando o mesmo modelo e as mesmas configurações de decodificação. Salve as respostas brutas.

**Direto**

```text
A group has 19 trays with 6 samples each. How many samples are there? Return the total.
```

**Com passos**

```text
A group has 19 trays with 6 samples each. Compute 20 × 6, then subtract 6. Show both steps and give the total.
```

Repita para 29 bandejas com 4 amostras cada e 49 bandejas com 7 amostras cada. Na versão com passos, use `30 × 4 − 4` e `50 × 7 − 7`, respectivamente. Use a mesma regra para corrigir o total final nas duas condições.

| Exemplo | Total esperado | Direto correto? | Com passos correto? |
| --- | ---: | --- | --- |
| 19 × 6 | 114 | | |
| 29 × 4 | 116 | | |
| 49 × 7 | 343 | | |

**Discussão** Compare o número de acertos em três. Um resultado intermediário ajudou você a identificar um erro ou a confirmar uma resposta correta?

## Construção da tarde · Extração estruturada

### Desafio 3 · Pedir arestas candidatas em JSON

Cole no modelo de linguagem local da oficina. Salve a resposta bruta em `p01_response.txt` no diretório do seu notebook.

```text
Extract supported graph edges from passage P01. Return only a JSON array with fields subject, relation, object, source_id, and quote. Use only releases or settles_on. Copy quote exactly from P01. Return [] if no edge is supported.
P01: Volcanoes release ash. Ash settles on soil.
```

**Verificação** Procure Volcanoes → releases → ash e ash → settles_on → soil. Confira cada citação.

**Discussão** Mostre uma candidata e o texto que a sustenta ou a contradiz.

**Exemplo de uma linha sustentada**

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

O exemplo mostra uma linha. Confira a resposta completa do modelo com as duas arestas esperadas.

### Preparar o validador

Execute os dois casos de teste antes de testar a resposta do modelo.

```python
sources = {"P01": "Volcanoes release ash. Ash settles on soil."}
allowed = {"releases", "settles_on"}

good = dict(subject="ash", relation="settles_on", object="soil",
            source_id="P01", quote="Ash settles on soil.")
bad = dict(good, quote="Ash settles on plants.")
```

### Desafio 4 · Verificar se uma candidata pode ser revisada

Cole no seu assistente de programação. Execute primeiro as verificações em `good` e `bad`.

```text
Write validate(row, sources, allowed). Return the first failure reason, or None for a pass. Require a dictionary with five nonempty string fields: subject, relation, object, source_id, quote. Reject an unknown relation or source. Reject a quote absent from the source.
Use good and bad from the starter. Then test the parsed rows from Challenge 3.
```

**Verificação** good → None   ·   bad → citação ausente

**Discussão** O que essa verificação deixaria passar se a citação existir mas descrever outra aresta?

Para testar a resposta do modelo local, carregue o JSON do arquivo que você salvou. Se a análise falhar, guarde a resposta bruta e registre a falha de análise separadamente. Se o valor de nível superior for um array, passe suas linhas por `validate` e depois revise cada linha aprovada em relação à passagem.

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

### Aplicar aos dados da sua equipe

1. Escolha três passagens curtas e atribua a cada uma um ID de fonte estável. Escolha as relações permitidas a partir do seu grafo e adapte o prompt de extração.
2. Verifique as linhas geradas e leia cada citação aprovada. Confirme que ela sustenta as entidades, a relação e a direção. Rotule uma passagem à mão para identificar arestas que faltaram.
3. Mescle as arestas revisadas em uma cópia do seu grafo. Guarde os IDs de fonte e as citações, um registro de rejeições e quaisquer rótulos de relação conflitantes.

**Apresentação** Traga seu grafo, uma aresta rejeitada ou que faltou, e o número de candidatas sustentadas em relação ao número revisado antes da mesclagem. Se você revisou zero candidatas, informe a contagem e deixe a taxa em branco. Guarde uma pergunta que você possa responder com base na evidência para quinta-feira.
