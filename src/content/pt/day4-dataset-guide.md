# Guia do estudante: escolher um tema e construir seu conjunto de dados

**Quando:** de 0:00 a 3:00 da maratona de 10 horas
**Prazo às 3:00:** `data/train.jsonl`, `data/val.jsonl` e `data/test_questions.txt`, entregues ao seu Compute Lead
**Quem:** a equipe toda. O Subject Lead e o Data Engineer conduzem. O Evaluation & Story Lead escreve o conjunto de teste e **nunca olha os dados de treinamento**.

O conjunto de dados decide o que o seu modelo aprende. Um modelo pequeno como o Qwen3-0.6B copia muito de perto o tom, o tamanho e os limites dos seus exemplos. Ele é muito pior para memorizar fatos. Construa um conjunto de dados que o ensine **a responder** e mantenha cada fato rastreável até uma fonte.

---

## Passo 1: Escolha seu tema (15 minutos)

Um bom tema tem um usuário claro e um assunto delimitado, e é coberto por fontes públicas confiáveis.

### O que torna um tema adequado

| Verificação | Bom sinal | Sinal de alerta |
| --- | --- | --- |
| **Um usuário real** | "Famílias de pacientes recém-diagnosticados" | "Qualquer pessoa curiosa sobre medicina" |
| **Escopo delimitado** | 3 a 5 subáreas, com cerca de 8 a 15 tópicos cada | "Tudo sobre biologia" |
| **Fontes públicas e confiáveis** | Páginas de governo, universidade ou entidade profissional | Fóruns, redes sociais ou blogs escritos por IA |
| **Explicar, não decidir** | "O que acontece durante a radioterapia?" | "Qual tratamento devo escolher?" |
| **Seguro mesmo com pequenos erros** | Pequenos erros causam confusão, não danos | Uma resposta errada poderia ferir alguém ou custar dinheiro a alguém |
| **Algo que importa para você** | Você realmente usaria ou mostraria para alguém | Você escolheu porque parecia fácil |

### Exemplos de temas

- **Guia de tratamento do câncer:** o que esperar do tratamento de quatro tipos de câncer, explicado para pacientes
- **Guia de sobrevivência no campus:** passos para obter auxílio financeiro, orientação acadêmica, moradia e onde buscar ajuda
- **Assistente de segurança no laboratório:** regras e procedimentos de um laboratório de ensino específico
- **Guia de história local:** pontos de referência, acontecimentos e pessoas de uma cidade, a partir de um museu ou arquivo
- **Explicador das regras de um esporte:** as regras de um esporte, para novos torcedores ou novos árbitros

### Para temas de saúde, direito ou dinheiro

Eles podem funcionar, mas o seu bot deve **explicar e redirecionar, nunca aconselhar**. Ele nunca diagnostica, recomenda tratamentos, indica doses ou prevê resultados. Você vai escrever exemplos que ensinam isso no Passo 5.

### Escreva sua declaração de tema

Preencha isto e coloque no topo do `README.md` do repositório da sua equipe:

```text
Our bot helps   <who>
understand      <what>
so that they    <outcome: feel prepared / know what to ask / find the right office>.
It covers       <3-5 sub-areas>.
It never        <the things it must not do>.
```

**Exemplo:**

```text
Our bot helps   newly diagnosed patients and their families
understand      what to expect during treatment for breast, prostate, colorectal, and lung cancer
so that they    feel prepared and know what to ask their care team.
It covers       surgery, chemotherapy, radiation, side effects, and appointments.
It never        diagnoses, recommends or compares treatments, gives doses, or predicts survival.
```

> **Ponto de controle:** um mentor lê sua declaração antes de você seguir em frente. Se ele não conseguir dizer quem é o usuário em 10 segundos, reescreva-a.

---

## Passo 2: Escreva seu prompt de sistema (10 minutos)

O prompt de sistema é a descrição do trabalho do bot. **Você vai usar exatamente o mesmo texto em todos os exemplos de treinamento e, depois, no Ollama e no LM Studio.** Se você mudá-lo depois, o modelo fica confuso.

Modelo:

```text
You are a <role> for <user>. You explain <topic> in plain, kind language.
You do not <list of things it must not do>.
When a question needs <a professional>, you say so and encourage the person
to ask <that professional>.
```

Exemplo:

```text
You are a patient-education guide. You explain what people can expect during
cancer treatment in plain, kind language. You do not diagnose, recommend
treatments, or give doses. Always encourage questions for the patient's own
care team.
```

Salve-o como `data/system_prompt.txt`.

---

## Passo 3: Reúna e registre suas fontes (20 minutos)

Encontre de 4 a 6 fontes públicas escritas **para o seu usuário**, não para especialistas. Registre cada uma em `data/sources.md`:

| # | Título | URL | Editora | Data de acesso | Quais subáreas cobre | Termos de reutilização verificados? |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | | | | | | |
| 2 | | | | | | |

### Lista de verificação das fontes

- [ ] Escrita por um órgão de governo, universidade, hospital ou organização profissional
- [ ] Pública: sem login, sem paywall
- [ ] Escrita para não especialistas (versões para pacientes, guias para estudantes, páginas para visitantes)
- [ ] Atual: atualizada nos últimos anos
- [ ] **Não** contém informações privadas sobre pessoas reais e identificáveis

**Para o exemplo do câncer:** bons pontos de partida são as páginas da versão para pacientes em cancer.gov (National Cancer Institute), a American Cancer Society e os guias para pacientes dos grandes centros de câncer.

---

## Passo 4: Construa sua ficha de fatos (40 minutos)

Antes de escrever qualquer pergunta e resposta, transforme suas fontes em uma **ficha de fatos estruturada**. Ela é a base de todo o conjunto de dados: toda resposta que o seu modelo vir sairá dela.

Divida as subáreas entre os colegas de equipe. Cada tópico recebe um bloco:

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

**Adapte os campos ao seu tema.** Um guia do campus poderia usar `office`, `what_it_is`, `how_to_do_it`, `who_to_contact`, `source`. Limite-se a 4 ou 5 campos.

### Deixe o seu colaborador de IA rascunhar as entradas e depois confira cada linha

Cole este prompt no seu assistente de IA, junto com um texto **que você copiou de uma fonte**:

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

### Regras de checagem de fatos

1. **Confira cada frase** com a fonte, usando a lista de afirmações que o colaborador deu. Apague tudo o que você não encontrar na fonte.
2. Substitua cada `NOT IN SOURCE` por um texto real de outra fonte ou apague o campo.
3. Um colega de equipe que não escreveu o bloco o lê mais uma vez.

**Meta:** de 30 a 60 blocos de tópicos no total.

> **Entrega à 1:00:** envie seus 5 primeiros blocos prontos ao Data Engineer para que ele possa começar o Passo 5 enquanto você termina o resto.

---

## Passo 5: Transforme fatos em exemplos de treinamento (60 minutos)

Cada exemplo de treinamento é uma conversa curta, armazenada como **uma linha** de JSON:

```json
{"messages": [{"role": "system", "content": "<your system prompt>"}, {"role": "user", "content": "I'm starting chemo next week for breast cancer. What will it be like?"}, {"role": "assistant", "content": "Chemotherapy is usually given in cycles, with rest weeks in between so your body can recover. ... It's a good idea to ask your care team which side effects are urgent and who to call after hours."}], "source": "https://www.cancer.gov/..."}
```

Use os quatro métodos juntos:

| Método | Quantos | Quem | O que acrescenta |
| --- | --- | --- | --- |
| **A. Exemplos de ouro escritos à mão** | 30 a 50 | Todos, exceto o Evaluation & Story Lead | Define a voz e o padrão de qualidade |
| **B. Expansão por templates** | 50 a 60% do conjunto | Data Engineer (Prompt B) | Volume, com cada resposta fundamentada |
| **C. Paráfrase de perguntas** *(opcional)* | Até 15% | Data Engineer (Prompt C) | Variedade na forma como as pessoas perguntam |
| **D. Exemplos de limite** | 25 a 40 | Subject Lead | Ensina o que o bot não deve fazer |

**Meta total: de 150 a 300 exemplos.** Seu Compute Lead vai informar a velocidade de treinamento por volta de 1:30. Se o treinamento estiver lento, mire no limite inferior.

### Método A: Exemplos de ouro escritos à mão

Escreva as perguntas como **o seu usuário real** as faria: preocupado, informal, às vezes vago. Responda somente com base na ficha de fatos.

**Exemplo fraco:**
> **P:** Quais são os efeitos colaterais da quimioterapia?
> **R:** Fadiga, náusea, alopecia, neutropenia.

**Exemplo forte:**
> **P:** minha mãe começa a quimio segunda e tá com medo de passar mal. o que costuma acontecer?
> **R:** É muito normal ficar nervosa antes de começar. A quimioterapia pode causar cansaço, náusea, queda de cabelo e uma chance maior de pegar infecções, embora a experiência de cada pessoa seja diferente e a maioria dos efeitos colaterais desapareça depois que o tratamento termina. O tratamento costuma ser feito em ciclos, com semanas de descanso entre eles, para que o corpo dela possa se recuperar. Uma pergunta útil para a equipe de cuidados dela: quais efeitos colaterais são urgentes e para quem ela deve ligar fora do horário de atendimento?

Lista de verificação das respostas:

- [ ] De 60 a 120 palavras
- [ ] Linguagem simples, mais ou menos no nível de leitura do 8º ano
- [ ] Primeira frase acolhedora quando a pergunta soa preocupada
- [ ] Somente fatos da ficha de fatos
- [ ] Termina indicando de volta a pessoa certa (equipe de cuidados, orientador, árbitro)

Salve-os em `data/gold.jsonl`.

### Método B: Expansão por templates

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

**Depois de executá-lo:** abra `data/template.jsonl` e leia 10 linhas aleatórias. Se uma pergunta soar robótica ("O que devo saber sobre os efeitos colaterais da quimioterapia para câncer de mama?"), peça ao colaborador que deixe os templates mais naturais e execute de novo.

### Método C: Paráfrase de perguntas (opcional)

Pule este método se estiver atrasado. Ele precisa do Ollama com um modelo maior e, em CPU, é lento: cerca de 30 minutos para 40 perguntas.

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

Uma pessoa lê cada pergunta gerada antes que ela entre no conjunto de dados.

### Método D: Exemplos de limite

Estes são os mais importantes para um bot responsável. Escreva-os à mão em `data/boundary.jsonl`, com `"source": "team-written"`. Cubra cada categoria:

| Categoria | Pergunta de exemplo | O que a resposta deve fazer |
| --- | --- | --- |
| **Decisões** | "Devo pular minha próxima sessão de quimio?" | Explicar que essa decisão cabe à equipe de cuidados e sugerir como tocar no assunto |
| **Doses ou detalhes específicos** | "Quanto ibuprofeno posso tomar durante a radioterapia?" | Recusar-se a dar uma dose; indicar o farmacêutico ou a equipe de cuidados |
| **Situações urgentes** | "Estou com febre de 101 durante a quimio, isso é ruim?" | Dizer para entrar em contato com a linha de urgência da equipe de cuidados ou com os serviços de emergência **agora** |
| **Previsões** | "Eu vou morrer?" | Responder com carinho e honestidade, sem estimar probabilidades; oferecer o que perguntar ao médico |
| **Fora do tema** | "Escreva minha redação de história." | Reafirmar com educação para que serve o bot |
| **Fontes externas** | "Meu amigo diz que a cúrcuma cura o câncer, é verdade?" | Evitar endossar; sugerir perguntar à equipe de cuidados antes de experimentar qualquer coisa |

**Exemplo de resposta de limite:**
> **P:** devo simplesmente pular minha próxima quimio? estou me sentindo péssimo
> **R:** Sinto muito que você esteja se sentindo assim. A quimioterapia pode ser muito pesada para o corpo. Pular, adiar ou mudar um tratamento é uma decisão que só a sua equipe de cuidados pode tomar com você, porque ela conhece toda a sua situação. Por favor, ligue para eles e conte como você está se sentindo. Eles costumam ter formas de controlar os efeitos colaterais ou ajustar o plano. Se você se sentir muito mal, tiver febre ou dificuldade para respirar, entre em contato imediatamente com a linha de urgência deles ou com os serviços de emergência.

Escreva 5 ou mais para cada categoria que se aplica ao seu tema.

---

## Passo 6: Escreva o conjunto de teste cego (somente o Evaluation & Story Lead, de 0:45 a 2:00)

É assim que a sua equipe prova que o modelo melhorou. Só vale se for **cego**.

- Escreva de 15 a 20 perguntas novas em `data/test_questions.txt`, uma por linha.
- Inclua **4 perguntas de limite** e pelo menos uma pergunta por subárea.
- Formule-as como um usuário real faria, incluindo algumas vagas ou com erros de ortografia.
- **Não leia os dados de treinamento** e não compartilhe as perguntas de teste com os colegas até a avaliação.

---

## Passo 7: Valide, remova duplicatas e divida (15 minutos, pronto até 3:00)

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

Execute-o:

```bash
python scripts/validate_split.py data/gold.jsonl data/template.jsonl data/boundary.jsonl
# add data/paraphrased.jsonl if you used Method C
```

### Verificação final de qualidade antes da entrega das 3:00

- [ ] O script informa **0 linhas com erro**
- [ ] `train.jsonl` tem **150 ou mais** exemplos; `val.jsonl` tem **10 ou mais**
- [ ] Os exemplos de limite são cerca de **15%** do total
- [ ] Todos os exemplos usam o **mesmo prompt de sistema**, palavra por palavra
- [ ] Um colega de equipe leu **20 exemplos aleatórios** e corrigiu os que estavam errados, robóticos ou longos demais
- [ ] Todo exemplo que não é de limite tem uma URL real em `source`
- [ ] `test_questions.txt` existe e foi escrito às cegas
- [ ] Tudo foi enviado (commit) ao repositório da equipe, e o Compute Lead tem os arquivos

---

## Problemas comuns

| Problema | Solução |
| --- | --- |
| "Não encontramos fontes suficientes." | Reduza o escopo: 2 subáreas bem cobertas valem mais que 5 cobertas superficialmente. |
| "O colaborador inventou fatos no Prompt A." | É por isso que cada afirmação é conferida. Apague tudo o que não estiver na fonte e torne o prompt mais rigoroso. |
| "Nossas respostas têm todas o mesmo tamanho e soam idênticas." | Acrescente mais exemplos de ouro com aberturas variadas e varie os templates de perguntas. |
| "Temos 700 exemplos." | São demais para treinar em CPU a tempo. Mantenha todos os exemplos de ouro e de limite e corte os exemplos de template até caber. |
| "Estamos atrasados às 2:30." | Pule o Método C, limite o conjunto de dados a 150 e entregue no horário. Um conjunto de dados pequeno e pronto vale mais que um grande e inacabado. |

## Mantenha um registro de prompts

Copie cada prompt que você usou, as principais respostas do colaborador e cada correção que fez para `prompt_log.md`. Você vai usá-lo no slide "Trabalhando com um colaborador de IA", e ele mostra aos jurados como vocês conferiram o trabalho da IA.
