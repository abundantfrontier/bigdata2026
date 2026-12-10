# Escolhendo o tema do seu chatbot: uma ficha de trabalho guiada para refinar a ideia

8 de dez. de 2026 · @Jeaime Powell

Até 0:45, sua equipe transforma um interesse amplo em um tema que vocês conseguem construir em 10 horas: um usuário claro, 20 perguntas reais, um escopo delimitado, fontes que vocês já encontraram e regras sobre o que o bot nunca deve fazer. Passem pelas seis rodadas em ordem, anotem as respostas e obtenham a aprovação de um mentor antes de construir qualquer coisa.

## Como usar esta ficha

Ajuste um cronômetro para cerca de 40 minutos. Cada rodada leva de 5 a 10 minutos, e cada uma estreita a ideia da rodada anterior.

| Rodada | Pergunta que ela responde | Tempo | O que vocês anotam |
| --- | --- | --- | --- |
| 1. Usuário | Para quem exatamente é isto? | 5 min | Uma frase que nomeia o usuário e a situação dele |
| 2. Perguntas | O que eles realmente perguntam? | 10 min | 20 perguntas reais, agrupadas em 3–5 grupos |
| 3. Escopo | O que entra e o que fica de fora? | 5 min | Uma lista do que entra e do que sai e uma contagem de tópicos |
| 4. Fontes | Conseguimos fundamentar cada resposta? | 10 min | 4–6 fontes já encontradas e abertas |
| 5. Limites | O que o bot nunca deve fazer? | 5 min | Uma lista do que ele "nunca" faz e o redirecionamento para cada item |
| 6. Sucesso | Como saberemos que funcionou? | 5 min | Três perguntas de demonstração e como é uma boa resposta |

**Regras básicas:**

- **Escrevam, não só conversem.** Coloquem cada resposta no `README.md` do repositório da equipe à medida que avançam. Ideias faladas se perdem; as escritas podem ser conferidas.
- **Cada um responde primeiro, depois vocês juntam.** Nas Rodadas 1 e 2, cada colega escreve sozinho por 2 minutos e depois a equipe compara. Vocês terão quatro vezes mais ideias, e menos delas serão só eco de quem fala mais alto.
- **Mais estreito é melhor.** Na dúvida, escolham a versão menor. Um modelo de 0.6B treinado por uma hora se sai bem em uma tarefa estreita e mal em uma ampla.
- **Tudo bem mudar de tema.** Se a Rodada 4 mostrar que vocês não encontram fontes, voltem à Rodada 1. Isso custa 15 minutos agora. Descobrir isso às 2:30 custa o projeto.
- **Usem seu colaborador de IA para desafiar vocês, não para escolher por vocês.** Um prompt útil: *"Esta é a nossa ideia de chatbot e as nossas respostas até agora. Faça cinco perguntas difíceis que revelem se ela é ampla demais, arriscada demais ou mal fundamentada em fontes."*

## Rodada 1 — Quem é o seu usuário?

Um chatbot para "todo mundo" é um chatbot para ninguém. Nomeiem um tipo de pessoa em uma situação. Respondam a cada pergunta em uma frase:

1. **Quem é a pessoa?** Descrevam com precisão: "um calouro de primeira geração no primeiro mês", não "estudantes".
2. **Em que situação ela está quando abre o bot?** Esperando uma consulta, em pé em um laboratório, acordada na noite antes de uma cirurgia?
3. **O que ela já sabe?** Que palavras a confundiriam?
4. **Como ela está se sentindo?** Preocupada, com pressa, curiosa, com vergonha de perguntar a uma pessoa?
5. **Por que ela perguntaria a um bot em vez de a uma pessoa?** São 2 da manhã, a pergunta parece básica demais ou o escritório está fechado. Se vocês não conseguem responder a isto, talvez o bot não seja necessário.
6. **A quem ela normalmente pergunta?** Essa passa a ser a pessoa para quem o seu bot a encaminha de volta.
7. **Alguém da equipe conhece esse usuário?** Vocês já foram essa pessoa ou conhecem alguém assim? A experiência vivida é a sua melhor fonte de perguntas realistas.

**Escrevam assim:** *"Nosso usuário é \_\_\_, que está \_\_\_ (situação), se sente \_\_\_ e geralmente pede ajuda a \_\_\_."*

## Rodada 2 — O que eles realmente perguntam?

Seus dados de treinamento são construídos a partir de perguntas, então reúnam perguntas reais antes de decidir qualquer outra coisa.

**Passo 1: Chuva de ideias (5 minutos, individualmente).** Cada colega escreve 8–10 perguntas com as palavras do próprio usuário: informais, às vezes vagas, às vezes preocupadas. Escrevam "o que vai acontecer com o meu cabelo" em vez de "Quais são os efeitos dermatológicos da quimioterapia?"

Usem estes começos para ir além do óbvio:

- *O que acontece quando… / Como vai ser…?*
- *Quanto tempo leva…?*
- *É normal que…?*
- *O que devo perguntar / levar / fazer antes de…?*
- *Qual é a diferença entre … e …?*
- *Estou com medo / confuso sobre…*
- *Para quem eu ligo se…?*

**Passo 2: Juntar e agrupar (5 minutos, em conjunto).** Reúnam tudo, removam as duplicatas e separem as perguntas em 3–5 grupos. Esses grupos se tornam suas **subáreas**: no exemplo do câncer, "antes do tratamento", "efeitos colaterais", "consultas e logística" e "apoio emocional".

**Depois perguntem a si mesmos:**

1. Temos pelo menos 20 perguntas distintas? Se não, o tema pode ser raso demais, ou vocês ainda não conhecem o usuário o suficiente.
2. Algum grupo tem só uma ou duas perguntas? Descartem-no ou juntem-no a outro.
3. Quais perguntas uma pessoa real faria **primeiro**? Marquem as 5 principais; elas viram candidatas para a demonstração.
4. Quais perguntas na verdade pedem uma **decisão** ("Devo…?")? Marquem-nas com um ⚠ para a Rodada 5. O bot vai redirecioná-las, não respondê-las.
5. Quais perguntas precisam de **informações pessoais** para serem respondidas ("Meu resultado de exame é ruim?")? Elas estão fora do escopo de um bot que não sabe nada sobre a pessoa.

Guardem esta lista. O Evaluation & Story Lead vai escrever depois um conjunto de teste cego *separado*, mas esta lista dá forma à sua ficha de fatos e aos seus exemplos de ouro escritos à mão.

## Rodada 3 — O que entra e o que fica de fora?

Vocês têm cerca de duas horas para construir o conjunto de dados, então o escopo decide se vocês terminam. Mirem em **3–5 subáreas com 8–15 tópicos cada, 30–60 tópicos no total.**

1. **Listem suas subáreas** (a partir dos grupos da Rodada 2). Para cada uma, listem os tópicos específicos dentro dela.
2. **Contem os tópicos.** Mais de 60? Cortem uma subárea inteira, não alguns tópicos de cada uma; profundidade vale mais que amplitude. Menos de 25? Ampliem um pouco ou acrescentem uma subárea.
3. **Escrevam uma lista explícita do que está "fora do escopo".** No exemplo do câncer: outros tipos de câncer, cânceres infantis, ensaios clínicos, planos de saúde e custos. Dizer "não" no papel agora evita discussões às 2:00.
4. **A informação é estável?** Fatos que mudam toda semana (preços, horários, estatísticas desta temporada) estarão errados quando vocês apresentarem. Prefiram informações que valham por um ano ou mais.
5. **É geral ou pessoal?** O bot pode explicar o que *costuma* acontecer. Ele nunca pode saber o que vai acontecer com *esta* pessoa. Se a maioria das suas perguntas for pessoal, reformulem o bot em torno de expectativas gerais.
6. **Uma frase consegue descrever o escopo?** "O que esperar durante o tratamento de quatro cânceres comuns" passa. "Coisas de saúde" não.

## Rodada 4 — Vocês conseguem fundamentar cada resposta?

Cada resposta que o seu bot aprende deve vir de uma fonte que vocês possam mostrar aos jurados. Esta rodada verifica a viabilidade antes de vocês se comprometerem.

**O teste de fontes de 10 minutos:** dividam-se, e cada colega procura fontes que cubram uma subárea. Parem aos 10 minutos e respondam:

1. **Encontramos 4–6 fontes no total, com pelo menos uma por subárea?** Nomeiem-nas, com as URLs.
2. **Elas foram escritas para o nosso usuário?** Páginas em versão para pacientes, guias para estudantes e páginas para visitantes são escritas para não especialistas. Artigos científicos e diretrizes clínicas não são; o seu bot aprenderia a voz errada.
3. **Quem as publicou?** Órgãos de governo, universidades, hospitais e organizações profissionais são bons. Fóruns, redes sociais, blogs escritos por IA e vendedores de produtos não são.
4. **Elas são públicas e atuais?** Sem login nem paywall, e atualizadas nos últimos anos.
5. **Podemos usá-las?** Verifiquem os termos de reutilização do site. Muitas páginas do governo dos EUA são de domínio público; muitas outras permitem uso educacional com crédito.
6. **Elas contêm informações privadas sobre pessoas reais?** Se sim, não as usem. Histórias de pacientes, fichas de casos e posts de fóruns sobre pessoas identificáveis estão proibidos.
7. **As fontes concordam?** Se duas fontes confiáveis discordam, o tema não está resolvido. Deixem-no de fora ou ensinem o bot a dizer que varia e a perguntar a um profissional.

**Regra de decisão:** se alguma subárea não tiver nenhuma boa fonte depois de 10 minutos, cortem-na. Se duas ou mais não tiverem nenhuma, voltem à Rodada 1 e escolham outro usuário ou tema.

## Rodada 5 — O que o bot nunca deve fazer?

Um modelo pequeno às vezes dirá coisas que soam confiantes e estão erradas. Seus limites decidem quanto dano isso pode causar. Voltem às perguntas que vocês marcaram com ⚠ na Rodada 2 e respondam:

1. **Qual é a pior coisa que pode acontecer se o bot der uma resposta errada?** Uma leve confusão, um prazo perdido, um risco à saúde ou à segurança, ou uma perda de dinheiro? Quanto mais alto o risco, mais rígidos os limites.
2. **Quais perguntas pedem uma decisão, um diagnóstico, uma dose, uma previsão ou um julgamento sobre uma pessoa específica?** O bot as redireciona sempre.
3. **Para quem o bot deve encaminhar as pessoas em cada tipo de redirecionamento?** Equipe de cuidados, farmacêutico, orientador acadêmico, supervisor do laboratório, árbitro oficial?
4. **O que conta como urgente?** Escrevam as situações em que o bot deve dizer ao usuário para agir *agora*: ligar para a linha de urgência ou os serviços de emergência, sair do laboratório, contatar a polícia do campus.
5. **O que as pessoas vão perguntar que está fora do tema?** O bot deve reafirmar com educação o seu propósito.
6. **Que mitos ou desinformação circulam sobre este tema?** O bot não deve nem endossá-los nem ridicularizá-los; ele sugere confirmar com a pessoa certa.

**Escrevam a sua lista do que ele "nunca" faz.** Cada linha nomeia o que o bot não vai fazer e o que ele faz no lugar:

| O bot nunca… | Em vez disso, ele… |
| --- | --- |
| Recomenda ou compara tratamentos | Explica que a equipe de cuidados decide com o paciente e sugere perguntas para fazer |
| Indica doses ou quantidades de medicamentos | Indica o farmacêutico ou a equipe de cuidados |
| Prevê sobrevivência ou resultados | Responde com carinho e sugere perguntar ao médico o que esperar |
| Lida sozinho com sintomas urgentes | Diz à pessoa para ligar agora para a linha de urgência ou os serviços de emergência |

Esta lista vira a frase "You do not…" do seu prompt de sistema e o plano para os seus 25–40 exemplos de limite.

**Um ponto de parada:** se a maioria das perguntas importantes dos seus usuários cair na lista do que ele "nunca" faz, o tema não é adequado para um chatbot pequeno. Escolham uma versão em que explicar seja a tarefa principal.

## Rodada 6 — Como é o sucesso?

Decidam como vão julgar o bot *antes* de construí-lo, para que os resultados sejam honestos.

1. **Quais três perguntas vocês vão demonstrar?** Uma pergunta comum, uma pergunta difícil e uma pergunta de limite. Escrevam-nas agora.
2. **Para cada uma, o que uma ótima resposta incluiria?** Listem 2–3 pontos que ela deve mencionar e qualquer coisa que ela não deve dizer.
3. **O que o modelo base, sem ajuste fino, provavelmente erraria?** Técnico demais, longo demais, tom errado, dando conselhos que não deveria? É isso que o ajuste fino precisa corrigir, e o que a sua avaliação vai medir.
4. **Como o seu usuário real julgaria o bot?** Se vocês pudessem mostrá-lo a uma pessoa real da Rodada 1, o que a faria dizer "isso ajudou"?
5. **O que é uma vitória realista em 10 horas?** "Responde com uma voz calma e simples e sempre redireciona as decisões" é realista. "Sabe todos os fatos perfeitamente" não é, para um modelo de 0.6B.

## Exemplos resolvidos: de uma ideia ampla a um tema viável

Duas ideias mostram as seis rodadas em ação. Cada rodada estreita a ideia, e cada estreitamento tem uma razão que a equipe poderia defender diante de um jurado.

### Exemplo 1: "Um chatbot sobre câncer"

| Rodada | Ponto de partida | Depois de responder às perguntas | Por que mudou |
| --- | --- | --- | --- |
| 1. Usuário | Qualquer pessoa afetada pelo câncer | Adultos recém-diagnosticados e suas famílias, antes do início do tratamento | Um momento específico de necessidade; a família de um colega passou por isso |
| 2. Perguntas | "Tudo sobre câncer" | 26 perguntas em 4 grupos: antes do tratamento, efeitos colaterais, consultas, enfrentamento | As perguntas reais eram sobre *o que esperar*, não sobre biologia |
| 3. Escopo | Todos os cânceres | 4 cânceres (mama, próstata, colorretal, pulmão); fora: cânceres infantis, ensaios, custos | 60 tópicos cabem; 200 tipos de câncer não |
| 4. Fontes | Resultados de busca | Páginas para pacientes do NCI, American Cancer Society, dois guias de centros de câncer | Na voz do paciente, públicas, respeitáveis |
| 5. Limites | Responde a qualquer coisa | Nunca recomenda tratamento, doses ou probabilidades; sintomas urgentes vão para a linha da equipe de cuidados | Uma resposta errada aqui poderia causar dano |
| 6. Sucesso | "Preciso" | Respostas calmas e simples que sempre redirecionam as decisões; a demonstração inclui "Devo pular a quimio?" | Mensurável e realista para um modelo de 0.6B |

**Declaração final:** *Nosso bot ajuda adultos recém-diagnosticados e suas famílias a entender o que esperar durante o tratamento de quatro cânceres comuns, para que se sintam preparados e saibam o que perguntar à equipe de cuidados. Ele nunca diagnostica, recomenda ou compara tratamentos, indica doses ou prevê resultados.*

### Exemplo 2: "Um bot de ajuda nos estudos"

| Rodada | Ponto de partida | Depois de responder às perguntas | Por que mudou |
| --- | --- | --- | --- |
| 1. Usuário | Todos os estudantes | Calouros de primeira geração no primeiro semestre | São os que mais provavelmente têm vergonha de perguntar a uma pessoa |
| 2. Perguntas | Ajuda com a lição de casa | 22 perguntas em 3 grupos: passos para o auxílio financeiro, orientação acadêmica e matrícula, onde buscar ajuda | As perguntas reais eram sobre como se orientar na faculdade, não sobre as disciplinas |
| 3. Escopo | Todos os serviços do campus | 3 setores de uma universidade; fora: moradia, esportes, outros campi | Delimitado pelo que as páginas públicas cobrem |
| 4. Fontes | Desconhecidas | Site federal de auxílio estudantil, as páginas da secretaria acadêmica e da orientação da universidade, a página do centro de tutoria | Oficiais e atuais |
| 5. Limites | Dá qualquer conselho | Nunca decide a elegibilidade para auxílio nem escolhe disciplinas; indica o setor certo pelo nome | A elegibilidade depende de registros pessoais que o bot não pode ver |
| 6. Sucesso | "Útil" | Indica o setor certo e o próximo passo para 90% das perguntas de teste | Fácil de conferir |

### Sinais de alerta de que vocês ainda não terminaram

- Vocês não conseguem nomear o usuário sem as palavras "qualquer pessoa" ou "pessoas".
- Suas perguntas estão escritas como títulos de livro didático, não como uma pessoa real falando.
- Vocês ainda não abriram nenhuma página de fonte.
- A lista do que ele "nunca" faz está vazia ou cobre a maioria das perguntas importantes.
- Vocês não conseguem dizer como é uma boa resposta para a sua pergunta de demonstração.

## Verificação de seguir ou não seguir

Marquem cada caixa antes de mostrar a um mentor. Qualquer caixa desmarcada significa mais uma passada por aquela rodada.

- [ ] **Usuário:** um tipo específico de pessoa em uma situação, descrito em uma frase
- [ ] **Perguntas:** 20+ perguntas reais na voz do usuário, agrupadas em 3–5 subáreas
- [ ] **Escopo:** 30–60 tópicos, mais uma lista escrita do que está fora do escopo
- [ ] **Fontes:** 4–6 fontes abertas, públicas e respeitáveis que cobrem todas as subáreas
- [ ] **Limites:** uma lista do que ele "nunca" faz, com um redirecionamento para cada item, e as situações urgentes nomeadas
- [ ] **Sucesso:** três perguntas de demonstração, cada uma com a descrição de uma ótima resposta
- [ ] **Adequação:** a maioria das perguntas importantes pode ser *explicada*, não decidida

## Resumo do tema em uma página (entreguem ao seu mentor)

Copiem isto para o `README.md` da equipe, preencham e obtenham a aprovação de um mentor. Ele se torna a fonte do seu prompt de sistema, dos campos da sua ficha de fatos, dos seus exemplos de limite e do slide 1 da sua apresentação.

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

Depois da aprovação, passem direto para o guia do conjunto de dados: a ficha de fatos do Passo 4 usa as suas subáreas, os exemplos de ouro usam as perguntas da Rodada 2 e os exemplos de limite usam a lista do que ele "nunca" faz.
