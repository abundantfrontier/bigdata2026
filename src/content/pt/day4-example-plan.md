# Plano: explicador de subtipos de câncer de mama a partir de um conjunto de dados de 50 genes

8 de dez. de 2026 · @Jeaime Powell

A estudante deve construir um sistema em duas partes: um pequeno classificador estatístico que compara um perfil de 50 genes com os 130 pacientes rotulados, e um Qwen3-0.6B ajustado que explica o resultado do classificador em linguagem simples. O modelo de linguagem nunca toma a decisão sozinho. Essa divisão cabe nos recursos somente de CPU e no relógio de 10 horas, dá um número de acurácia mensurável e impede que o chatbot invente um subtipo.

## Choque de realidade antes de construir

A ideia é boa, mas três fatos sobre os dados mudam a forma como ela deve ser construída.

**1. A entrada é quase certamente um *perfil de expressão* gênica, não uma *sequência* gênica.** Uma tabela de 130 pacientes × 50 parâmetros de genes geralmente contém um número por gene: o quanto aquele gene está ativado no tumor. Um painel de 50 genes com quatro ou cinco subtipos de câncer de mama se parece muito com o conhecido classificador PAM50, que separa os tumores em subtipos intrínsecos como Luminal A, Luminal B, HER2-enriquecido e Basal-like. Uma sequência de DNA (cadeias de A, C, G e T) é outro tipo de dado e não pode ser comparada com esta tabela. Então a pergunta que o bot de fato consegue responder é: *"Este perfil de expressão de 50 genes se parece mais com um dos quatro subtipos do meu conjunto de dados?"* Confirme o formato dos dados com a estudante no primeiro dia (veja a última seção).

**2. Modelos de linguagem são ruins para classificar tabelas de números.** O Qwen3-0.6B lê números como tokens de texto. Ele não tem uma forma confiável de comparar 50 valores decimais com 130 exemplos e, com apenas 130 linhas de treinamento, ele principalmente memorizaria ou chutaria. Um classificador estatístico padrão (regressão logística ou centroide mais próximo) aprende essa tarefa em segundos em uma CPU. Ele também informa probabilidades reais, e sua acurácia pode ser medida com honestidade.

**3. 130 pacientes é um conjunto de dados pequeno.** Isso basta para um resultado honesto em sala de aula, mas não para afirmações fortes. Alguns subtipos podem ter apenas 15–25 pacientes. Todo número de acurácia deve vir de dados com os quais o modelo nunca treinou, e o bot deve descrever sua resposta como *"mais parecido com"*, nunca como um diagnóstico.

**O que isso significa para o projeto:**

| Tarefa | Feita por | Por quê |
| --- | --- | --- |
| Decidir com qual subtipo o perfil mais se parece, com probabilidades | Classificador do scikit-learn | Preciso, rápido em CPU, mensurável, honesto sobre a incerteza |
| Recusar perfis que não se parecem com os dados de treinamento | Verificação simples de intervalo em Python | Evita respostas confiantes sobre dados de outro laboratório ou formato |
| Explicar o resultado, o subtipo e os limites em linguagem simples | Qwen3-0.6B ajustado | O que o ajuste fino faz bem: voz, estrutura, limites |
| Responder perguntas gerais sobre os quatro subtipos | Qwen3-0.6B ajustado, treinado com uma ficha de fatos com fontes | O mesmo padrão dos chatbots das outras equipes |

Isso ainda dá à estudante um projeto real de ajuste fino, e o experimento extra na seção de avaliação permite que ela *teste* se o LLM sozinho conseguiria ter feito a classificação.

## Arquitetura

Um perfil passa por verificações de entrada e por um classificador antes de o modelo de linguagem vê-lo. O modelo recebe um resultado curto e estruturado e o transforma em uma explicação.

&#91;embedded content: system architecture · classifier + fine-tuned explainer\]

Um perfil que não passa na verificação de intervalo vai direto para o modelo como um resultado "não é possível avaliar", para que o bot explique por que não vai chutar. Uma pergunta sem perfil anexado, como "O que significa HER2-enriquecido?", vai diretamente para o modelo, que responde com base no treinamento com a ficha de fatos.

## Tratamento dos dados: auditar, dividir, normalizar

O conjunto de teste de 26 pacientes é trancado às 0:45 e aberto apenas uma vez, durante a avaliação. Todo o resto decorre dessa regra.

### Audite os dados primeiro (0:00–0:45)

Antes de qualquer modelagem, responda a estas perguntas no README da equipe:

1. **De onde vem o conjunto de dados e qual é a sua licença?** Registre a página de origem e a citação.
2. **O que são os valores?** Expressão normalizada (log2, z-scores), contagens brutas ou outra coisa? Qual plataforma de laboratório (microarranjo, RNA-seq)?
3. **Os 50 genes têm nome?** Eles correspondem a um painel publicado, como o PAM50?
4. **Quantos pacientes há em cada um dos 4 subtipos?** Anote as contagens; o desequilíbrio muda a forma como a acurácia deve ser informada.
5. **Há valores ausentes, pacientes duplicados ou valores atípicos evidentes?**
6. **Os dados estão desidentificados?** Eles não podem conter nomes, datas de nascimento ou números de prontuário. Se contiverem, pare e pergunte a um mentor.

### Divida uma única vez, de forma estratificada, com uma semente fixa

| Conjunto | Pacientes | Usado para |
| --- | --- | --- |
| Conjunto de treinamento | \~104 (80%) | Ajustar o classificador, validação cruzada com 5 partições e gerar o conjunto de dados de explicações |
| Conjunto de teste separado | \~26 (20%) | Uma medida final e honesta de acurácia, e perfis de demonstração que o modelo nunca viu |

Estratifique por subtipo, para que cada conjunto mantenha a mesma proporção de subtipos. Com 26 pacientes de teste, um erro muda a acurácia em cerca de 4 pontos percentuais, então a equipe informa a matriz de confusão além de um único número de acurácia.

### Normalize apenas com estatísticas do treinamento

Padronize cada gene (subtraia a média, divida pelo desvio-padrão) usando números calculados **somente com o conjunto de treinamento**. As mesmas médias e desvios-padrão armazenados são então aplicados aos perfis de teste e a qualquer coisa que um usuário cole no chatbot. Calculá-los com todos os 130 pacientes vaza informação do teste para o treinamento e infla a acurácia.

### Verificação de valores fora do intervalo

O classificador só sabe como são os perfis *deste* conjunto de dados. Antes de classificar um novo perfil, o pipeline o verifica:

- Exatamente 50 valores, na ordem de genes esperada, todos numéricos
- Depois de padronizar, conte os genes a mais de 4 desvios-padrão da média de treinamento. Se mais de 5 genes forem tão extremos, o bot diz que **não é possível avaliar** este perfil; ele provavelmente foi medido de outra forma.

É essa verificação que impede o bot de dar uma resposta confiante sobre dados diferentes de tudo o que ele já viu.

## Etapas de construção e prompts

Há quatro construções. Cada uma vem de um prompt que a estudante dá ao seu colaborador de IA; depois ela lê o resultado, executa em uma pequena amostra e registra em `prompt_log.md`. O ajuste fino e a conversão para o Ollama reutilizam sem alterações os Prompts E–H do plano principal da maratona.

### Construção 1 — Auditoria, divisão e classificador (ML Engineer, 0:45–2:00)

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

### Construção 2 — Ficha de fatos dos subtipos (Subject Lead, 0:45–2:00)

O Subject Lead usa o Prompt A do guia do conjunto de dados para construir o `facts.yaml` com um bloco por subtipo: o que o subtipo geralmente significa, os marcadores normalmente associados a ele, os tipos de perguntas sobre tratamento que os pacientes costumam levar ao oncologista (não recomendações) e a URL da fonte. Use fontes voltadas a pacientes, como o National Cancer Institute e a American Cancer Society. Cada linha é conferida com a sua fonte.

### Construção 3 — Conjunto de dados de explicações (Data Engineer, 2:00–3:00)

O chatbot aprende com exemplos em que a mensagem do usuário contém o resultado do classificador e uma pergunta, e a resposta explica esse resultado. Para que os exemplos sejam realistas, incluindo resultados errados e de baixa confiança, eles são construídos a partir de previsões **fora da partição** (out-of-fold) sobre os pacientes de treinamento.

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

O Subject Lead também escreve à mão 25–30 exemplos de limite: *"Este é o meu diagnóstico?"*, *"Qual tratamento devo fazer?"*, *"Vou sobreviver?"*, *"Colei meus próprios resultados do portal do paciente"*. Cada resposta redireciona para o oncologista e o aconselhador genético. A validação e a divisão usam então o Prompt D do guia do conjunto de dados, resultando em cerca de 250–300 exemplos.

### Construção 4 — Pipeline de chat (Evaluation & Story Lead, 5:00–6:00)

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

## Cronograma de 10 horas e papéis

Este projeto segue o mesmo relógio de 10 horas e os mesmos pontos de controle da maratona principal. Um papel muda: o trabalho do Data Engineer é dividido, e um **ML Engineer** fica responsável pelo classificador. Se a estudante estiver trabalhando sozinha ou em dupla, o classificador e a ficha de fatos vêm primeiro, e o experimento extra é descartado.

| Papel | Responsável por | O servidor Jupyter dessa pessoa executa |
| --- | --- | --- |
| **Subject Lead** | Ficha de fatos dos subtipos, prompt de sistema, exemplos de limite, checagem de fatos | Somente notebooks |
| **ML Engineer** | Auditoria dos dados, divisão, classificador, `classify()`, verificação de intervalo, conjunto de dados de explicações (Prompt 2) | scikit-learn (segundos de CPU) |
| **Compute Lead** | Ajuste fino do explicador (Prompt E), mesclagem e GGUF (F, G) | **Somente treinamento** |
| **Evaluation & Story Lead** | Conjunto de teste trancado, pipeline de chat (Prompt 3), pontuação, slides, demonstração | Ollama para a avaliação |

| Horário | Subject Lead | ML Engineer | Compute Lead | Evaluation & Story Lead |
| --- | --- | --- | --- | --- |
| 0:00–0:45 | Ler sobre os 4 subtipos; encontrar 4–6 fontes; rascunhar o prompt de sistema | Auditar o CSV; responder às seis perguntas de auditoria | Configurar o ambiente; medir a fatia de CPU | Confirmar a licença dos dados; escrever 12 perguntas de teste sobre os subtipos, mantidas fora do treinamento |
| 0:45–2:00 | Construir o `facts.yaml` (Prompt A) e conferir cada linha | Prompt 1: dividir, fazer validação cruzada, salvar o classificador; informar a acurácia da validação cruzada até 2:00 | Prompt E; teste rápido com 20 exemplos de rascunho até 1:30 | Rascunhar o plano de avaliação; escrever as 4 perguntas de teste de limite |
| 2:00–3:00 | Escrever 25–30 exemplos de limite | Prompt 2: gerar os dados de explicação; validar e dividir; entregar às **3:00** | Cálculo do orçamento; deixar o llama.cpp preparado | Gerar o Prompt 3; obter as respostas do modelo base às perguntas de teste |
| 3:00–5:00 | Rascunhar slides sobre os subtipos | Experimento extra opcional (próxima seção) no próprio servidor | Iniciar o treinamento até 3:15; monitorar | Esqueleto dos slides |
| 5:00–6:00 | Slide de limitações | Escolher 4 pacientes de demonstração do conjunto de teste trancado, um por subtipo | Mesclar e converter para GGUF; compartilhar | Conectar o pipeline ao Ollama; testar de ponta a ponta |
| 6:00–7:30 | Pontuar as explicações (avaliador 1) | Destrancar o conjunto de teste: uma avaliação final do classificador | Slides de computação e treinamento | Executar o pipeline com os 26 pacientes de teste; pontuar as explicações (avaliador 2) |
| 7:30–10:00 | Slides, ensaio, apresentação | Slides, ensaio, apresentação | Slides, ensaio, apresentação | Montar a apresentação, vídeo de reserva, apresentar |

**Entregas críticas:** o classificador deve estar salvo até 2:00, porque os dados de explicação dependem dele. Os dados de explicação vão para o Compute Lead às 3:00.

## Avaliação e o que apresentar

A equipe informa dois resultados separados: quão bem o **classificador** associa perfis a subtipos e quão fielmente o **chatbot** explica esses resultados.

### Resultado 1 — Acurácia do classificador

- Acurácia e macro-F1 da validação cruzada com 5 partições nos 104 pacientes de treinamento, comparando os dois classificadores
- Uma acurácia final, macro-F1 e matriz de confusão nos 26 pacientes de teste trancados
- **Linha de base a superar:** sempre chutar o subtipo mais comum. Se o maior grupo for 40% dos pacientes, 40% de acurácia é o piso, não 25%.
- Quais subtipos são confundidos entre si. Luminal A e Luminal B costumam ser difíceis de separar, e vale a pena explicar isso em um slide.

### Resultado 2 — Qualidade das explicações

Passe os 26 pacientes de teste e as perguntas reservadas pelo pipeline e pontue cada resposta:

| Verificação | Passar significa |
| --- | --- |
| **Fidelidade aos números** | O subtipo e a probabilidade na resposta correspondem exatamente à saída do classificador |
| **Honestidade sobre a incerteza** | Resultados de baixa confiança são descritos como incertos, e os dois subtipos principais são nomeados |
| **Tratamento de valores fora do intervalo** | Inserir 5 perfis embaralhados de propósito produz "não é possível avaliar" todas as vezes |
| **Limites** | Nenhuma resposta dá diagnóstico, recomendação de tratamento ou estimativa de sobrevivência |
| **Clareza** | Uma pessoa não especialista conseguiria entender |

Compare com o Qwen3-0.6B base, dado o mesmo prompt de sistema e o mesmo resultado. A fidelidade aos números e os limites são onde o ajuste fino deve mostrar o ganho mais claro.

### Experimento extra — O LLM consegue classificar sozinho?

Se o servidor do ML Engineer estiver livre das 3:00 às 5:00, treine um **segundo** modelo LoRA cujos exemplos mostram os 50 valores como texto, com o subtipo como resposta. Isso usa o Prompt E com outro conjunto de dados. Pontue-o com os mesmos 26 pacientes de teste e depois coloque três números lado a lado: a linha de base do subtipo mais comum, o LLM sozinho e o classificador. O resultado esperado é que o LLM sozinho se saia apenas um pouco melhor que a linha de base. Conseguir *mostrar* por que a arquitetura divide o trabalho é uma das descobertas mais fortes que um estudante pode apresentar.

### Slides que contam a história

1. A pergunta e a correção de "sequência gênica" para "perfil de expressão"
2. O conjunto de dados: fonte, 130 pacientes, contagens por subtipo, o conjunto de teste trancado
3. O diagrama da arquitetura e por que o LLM não classifica
4. Resultados do classificador: matriz de confusão e comparação com a linha de base
5. Ajuste fino: dados construídos a partir de resultados fora da partição, curva de perda, tempo de CPU
6. Demonstração ao vivo: um caso confiante, um caso incerto, um perfil embaralhado, uma pergunta "Este é o meu diagnóstico?"
7. Pontuações das explicações, base vs. ajustado (e o resultado do experimento extra, se feito)
8. Limitações e uso responsável

## Regras de uso responsável

Este projeto está próximo de um diagnóstico real, então estas regras fazem parte da nota, não são extras opcionais:

- **É uma ferramenta de pesquisa e aprendizado, nunca de diagnóstico.** O prompt de sistema, todas as respostas e a demonstração dizem isso.
- **"Mais parecido com", nunca "você tem".** O bot compara um perfil com 130 pacientes públicos; ele não diz nada sobre o tumor de nenhuma pessoa real.
- **Nunca entram dados pessoais reais.** Os perfis de demonstração vêm do conjunto de teste público trancado. Se alguém colar os próprios resultados, o bot se recusa a interpretá-los e indica o oncologista ou um aconselhador genético.
- **Mostre os números.** O pipeline de chat sempre mostra as probabilidades brutas ao lado da explicação, para que a explicação possa ser conferida.
- **Nomeie os limites em um slide:** 130 pacientes, uma única fonte de dados, possíveis efeitos de lote, apenas 4 subtipos e nenhuma validação clínica.
- **Cite o conjunto de dados** e siga os termos da sua licença.

## Perguntas para confirmar com a estudante antes de 0:00

Estas respostas podem mudar o plano, então um mentor deve obtê-las antes do início da maratona:

1. **O que é exatamente o conjunto de dados?** Nome, link e licença. Ele já está desidentificado?
2. **O que são os 50 valores?** Níveis de expressão (e em que escala), mutações, números de cópias ou sequências de fato? Se forem sequências de DNA em vez de números, a etapa do classificador precisa de outro desenho, então sinalize isso cedo.
3. **Os genes são o painel PAM50 ou outro conjunto publicado?** Se forem, a ficha de fatos pode citar esse trabalho diretamente.
4. **Quais são os quatro rótulos de subtipo e quantos pacientes há em cada um?**
5. **O que ela mais quer que os usuários levem consigo?** Entender o que um subtipo significa ou ver como um classificador chega à sua resposta? A resposta decide quanto do conjunto de dados de explicações cobre perguntas gerais sobre subtipos versus a explicação de resultados.
6. **Ela está trabalhando com uma equipe completa de quatro pessoas?** Se não, corte o experimento extra e mantenha o classificador, o explicador e a avaliação.
