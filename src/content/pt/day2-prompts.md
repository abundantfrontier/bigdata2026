# Material da oficina de terça-feira

**Costa Rica Big Data School · From Tokens to Inference**

Comece com um **notebook Python em branco**. Use o mesmo kernel para os quatro desafios. Copie cada bloco Python inicial para uma célula própria do notebook e execute-o. Cole os prompts de desafio em texto simples no seu **assistente de programação** e depois execute o código que ele der em uma nova célula do notebook. Se o assistente não conseguir ver o notebook, inclua a célula inicial relevante ou a função anterior junto com o seu prompt. Mantenha os nomes de variáveis e funções dos prompts para que as células seguintes possam reutilizá-los.

Se uma importação falhar, execute isto uma vez em uma célula de código do notebook e depois tente a importação de novo. Se o kernel da oficina já tiver esses pacotes, comece pela Célula A.

```python
%pip install numpy networkx scikit-learn
```

## Revise a segunda-feira em cinco minutos

O modelo de brinquedo começou com **“Volcanoes release ash.”** O envoltório marcou os turnos do usuário e do assistente. O tokenizador aplicou duas regras de fusão para formar `ash` a partir de `a`, `s` e `h` e depois atribuiu a ele o ID `15`. O ID selecionou a linha de embedding `[1, 1]`. A atenção misturou informações das linhas de tokens, a camada de saída pontuou os tokens candidatos e a decodificação gulosa acrescentou `ash` seguido do marcador de parada `[END]`.

- **ID de token.** Um número inteiro que seleciona uma linha. A distância entre IDs não mede similaridade.
- **Embedding de token.** Um vetor na tabela de consulta de um modelo. Com `V` tokens e `D` coordenadas por linha, a tabela tem `V × D` entradas.
- **Embedding de texto.** Um vetor calculado para um trecho de texto, como a descrição de um nó do grafo ou uma pergunta. No laboratório de grafos de hoje, você usa vetores fornecidos para que todas as equipes possam conferir a mesma classificação.
- **Treinamento e inferência.** O treinamento compara previsões com alvos e usa gradientes para atualizar os pesos. A inferência usa os pesos resultantes para calcular uma saída. Na previsão do próximo token, a perda para uma posição é `−ln P(observed token)`. O classificador de terça-feira usa, em vez disso, o erro quadrático médio.

Você pode começar os exercícios de terça-feira a partir do código abaixo.

## Célula A · Construir o grafo direcionado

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

Cada tupla dá um sujeito, um rótulo de aresta e um objeto. Por exemplo, `("ash", "feeds", "soil")` é uma aresta direcionada de ash para soil com o rótulo `feeds`. As relações simplificadas do grafo são exemplos da oficina.

## Célula B · Preparar os vetores dos nós e das consultas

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

**Verificação da preparação** — `7 (7, 3) 7` significa sete nomes, uma matriz com sete linhas e três coordenadas por linha, e sete arestas direcionadas. `names[i]` identifica o nó em `vecs[i]`. Os vetores de consulta representam “What does a volcano make?”, “What do plants grow in?” e “Which living things eat plants?”, respectivamente.

## Desafio 1 · Classificar os nós do grafo

Cole no seu assistente de programação depois de executar as Células A e B.

```text
Continue in the same notebook after running starter Cells A and B. Use the existing names and vecs. Write search_nodes(query_vec, names, vecs, k=3). Compute cosine similarity between the query and every row of vecs as the dot product divided by the product of the two vector norms. Return the k node names in descending score order. Run the function for q_volcano, q_grow, and q_eat. Keep search_nodes for Challenge 2.
```

| Consulta | Três primeiros esperados, em ordem |
| --- | --- |
| `q_volcano` | `lava`, `Volcanoes`, `ash` |
| `q_grow` | `soil`, `rock`, `plants` |
| `q_eat` | `animals`, `plants`, `soil` |

**Discussão** — Por que dividir pelos comprimentos dos dois vetores é importante? À mão, compare `[3, 4]` com `[4, 3]` e depois com `[-4, 3]`. Os cossenos esperados são `0.96` e `0.0`.

## Desafio 2 · Ler os fatos ao redor de um resultado

```text
Reuse G, names, vecs, and search_nodes. Write evidence_for(G, query_vec, names, vecs). Get the top hit with k=1. Form a set containing that hit and its immediate predecessors and successors. Read the directed edges in the induced subgraph. Return the hit and sorted fact strings made from each edge’s subject, label, and object. Run it on q_grow.
```

**Verificação** — O resultado para `q_grow` é `soil`. Os fatos ordenados são `ash feeds soil.`, `rock becomes soil.` e `soil feeds plants.` Guarde `evidence_for` para o ensaio da equipe.

**Verifique a recuperação e a evidência separadamente.** Para as três consultas, conte se um nó esperado apareceu entre os três primeiros: `lava` ou `ash`, depois `soil`, depois `animals`. A célula inicial dá **3/3**. Depois leia os fatos retornados e decida se cada um deles sustenta a resposta que você daria. Por exemplo, “soil feeds plants” sustenta a formulação exata “What do plants grow in?”

## Célula C · Carregar os textos rotulados

Execute isto no mesmo notebook. O rótulo `1` significa **vulcão** e o rótulo `0` significa **café**.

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

## Desafio 3 · Fixar a divisão e a linha de base

```text
Use texts and labels from Cell C. Shuffle paired indices with np.random.default_rng(0).permutation(len(texts)). Use the first 10 indices for test and the rest for train. Save X_train, y_train, X_test, and y_test. Fit TfidfVectorizer(stop_words="english") on X_train only. Transform both splits into dense arrays F_train and F_test. Set baseline to the training-majority label's accuracy on y_test. Print the split sizes, feature matrix shapes, and baseline. Keep all variables for Challenge 4.
```

**Verificação** — 30 textos de treino, 10 textos de teste e nenhuma sobreposição. `F_train.shape` é `(30, 80)`, `F_test.shape` é `(10, 80)` e `baseline` é **0.40** (4 de 10). Ajustar o vetorizador nos textos de treino fixa o vocabulário e os pesos antes do teste.

## Célula D · Carregar a função auxiliar de treinamento em NumPy

Execute esta célula antes do Desafio 4. Encontre a passagem direta, o gradiente e as atualizações dos pesos.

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

## Desafio 4 · Ajustar uma rede e examinar um erro

```text
Use train_net from Cell D and reuse F_train, y_train, F_test, y_test, X_test, and baseline from Challenge 3. Train only on F_train and y_train with hidden=4, lr=2.0, steps=1000, seed=0. Use the returned predict function to save test probabilities as probs. Save pred using class 1 only when p > 0.5 and class 0 otherwise. Save test accuracy as accuracy. Report correct out of 10 for the model and the baseline, and print one misclassified text with its true label and predicted label.
```

**Verificação de referência** — O modelo acerta **9/10**, contra **4/10** da linha de base. Ele classifica “Volcanoes make new soil from ash.” como café (previsto `0`, verdadeiro `1`). Que exemplos rotulados adicionais ajudariam você a testar sua explicação para esse erro?

## Traga isto para quarta-feira

Salve seu notebook e guarde um grafo que você possa abrir de novo. Você pode usar o grafo do vulcão da Célula A como mapa compartilhado se tiver perdido a segunda-feira.

1. Escolha uma pergunta e registre um resultado fraco ou ausente da sua execução de recuperação.
2. Escolha uma passagem curta. Dê a ela um ID de fonte estável e marque um fato direcionado com uma citação copiada exatamente da passagem.
3. Registre tudo isso junto em uma célula Markdown. Use o exemplo abaixo se a sua equipe ainda não tiver uma passagem.

```text
Source ID: P01
Passage: Volcanoes release ash. Ash settles on soil.
Question: What does ash settle on?
Expected directed fact: ash → settles_on → soil
Exact quote: Ash settles on soil.
Possible retrieval gap: Tuesday's graph has "ash feeds soil",
which does not establish what ash settles on.
```

Na quarta-feira, você vai calcular uma linha de atenção mascarada, amostrar o próximo token e usar um modelo local para propor arestas do grafo a partir de passagens. Você vai revisar cada aresta proposta em relação à sua fonte antes de adicioná-la ao seu grafo.

[Slides da oficina de terça-feira](materials/day2/d2-tuesday-workshop.pdf)
