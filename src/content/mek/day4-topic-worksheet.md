# Pick Yu Chatbot Topic: A Worksheet fi Narrow It Down Step by Step

Dec 8, 2026 · @Jeaime Powell

By 0:45, yu team turn a broad interest inna a topic yu can build inna 10 hour: wan clear user, 20 real question, a scope wid limit, source dem weh yu find aready, an rule fi wat di bot must never do. Work tru di six round dem inna order, write down yu answer dem, an get a mentor fi sign off before yu build anyting.

## How fi use dis worksheet

Set a timer fi bout 40 minute. Every round tek 5 to 10 minute, an every wan mek di idea from di round before narrower.

| Round | Di question it answer | Time | Wat yu write down |
| --- | --- | --- | --- |
| 1. User | Who exactly dis fah? | 5 min | Wan sentence weh name di user an dem situation |
| 2. Question | Wat dem really aks? | 10 min | 20 real question, group inna 3–5 cluster |
| 3. Scope | Wat in an wat out? | 5 min | A in/out list an a topic count |
| 4. Source | Wi can back up every answer? | 10 min | 4–6 source weh yu find an open aready |
| 5. Boundary | Wat di bot must never do? | 5 min | A "never" list an di redirect fi every item |
| 6. Success | How wi wi know it work? | 5 min | Tree demo question an wat a good answer look like |

**Ground rule dem:**

- **Write, no jus talk.** Put every answer inna yu team repo `README.md` as yu go. Idea weh yu only talk drift; idea weh yu write down, yu can check.
- **Everybody answer first, den unu merge.** Fi Round 1 an 2, every teammate write alone fi 2 minute, den di team compare. Yu wi get four time di idea dem, an less a dem wi jus repeat di loudest person.
- **Narrower a better.** Wen yu no sure, pick di smaller version. A 0.6B model weh train fi wan hour do good pon a narrow job an bad pon a broad wan.
- **It fine fi change topic.** If Round 4 show seh yu cyaan find source, go back to Round 1. Dat cost 15 minute now. If yu find out at 2:30, it cost di project.
- **Use yu AI collaborator fi challenge yu, no fi choose fi yu.** A useful prompt: *"Yah so a wi chatbot idea an wi answer dem so far. Aks mi five hard question weh woulda show if dis too broad, too risky, or if it no have good source."*

## Round 1 — Who a yu user?

A chatbot fi "everybody" a a chatbot fi nobody. Name wan kind a person inna wan situation. Answer every question inna a sentence:

1. **Who di person a?** Describe dem exact: "a first-generation freshman inna dem first month," no "student."
2. **Wat situation dem deh inna wen dem open di bot?** A wait fi a appointment, a stand up inna a lab, a lie down awake di night before surgery?
3. **Wat dem know aready?** Wat word dem woulda confuse dem?
4. **How dem a feel?** Worried, inna a rush, curious, shame fi aks a person?
5. **Why dem woulda aks a bot instead a a person?** A 2 a.m., di question feel too basic, or di office close. If yu cyaan answer dis, maybe nobody need di bot.
6. **Who dem normally aks?** Dis turn inna di person yu bot point dem back to.
7. **Anybody pon di team know dis user?** Yu ever been dis person, or yu know wan? Lived experience a yu best source fi realistic question.

**Write it so:** *"Wi user a \_\_\_, weh \_\_\_ (situation), feel \_\_\_, an usually aks \_\_\_ fi help."*

## Round 2 — Wat dem really aks?

Yu build yu training data from question, so collect real wan dem before yu decide anyting else.

**Step 1: Brainstorm (5 minute, alone).** Every teammate write 8–10 question inna di user own word: informal, sometime vague, sometime worried. Write "wat a go happen to mi hair" instead a "What are the dermatological effects of chemotherapy?"

Use dese starter fi get past di obvious:

- *Wat happen wen… / How … wi be?*
- *How long … tek?*
- *It normal dat…?*
- *Wat mi fi aks / bring / do before…?*
- *Wat a di difference between … an …?*
- *Mi fraid / confuse bout…*
- *Who mi call if…?*

**Step 2: Merge an cluster (5 minute, togedda).** Put everyting togedda, tek out di duplicate dem, an sort di question dem inna 3–5 group. Dem group turn inna yu **sub-area**: fi di cancer example, "before treatment," "side effect," "appointment an logistics," an "emotional support."

**Den aks unuself:**

1. Wi have at least 20 different question? If no, di topic might too thin, or unu no know di user good enough yet.
2. Any cluster have only wan or two question? Drop it or merge it.
3. Wich question a real person woulda aks **first**? Mark yu top 5; dem turn inna demo candidate.
4. Wich question really a aks fi a **decision** ("Mi fi…?")? Mark dem wid a ⚠ fi Round 5. Di bot wi redirect dese, no answer dem.
5. Wich question need **personal information** fi answer ("Mi test result bad?")? Dem out a scope fi a bot weh no know notn bout di person.

Keep dis list. Di Evaluation & Story Lead wi write a *separate* blind test set later, but dis list shape yu fact sheet an yu gold example dem weh yu write by hand.

## Round 3 — Wat in an wat out?

Yu have bout two hour fi build di dataset, so scope decide if yu finish. Aim fi **3–5 sub-area wid 8–15 topic each, 30–60 topic inna total.**

1. **List yu sub-area dem** (from yu Round 2 cluster dem). Fi every wan, list di specific topic dem inside it.
2. **Count di topic dem.** Over 60? Cut a whole sub-area, no a few topic from every wan; depth beat breadth. Under 25? Widen it a likkle or add a sub-area.
3. **Write a clear "out of scope" list.** Fi di cancer example: odda cancer type, pickney cancer, clinical trial, insurance an cost. If yu seh "no" pon paper now, it stop argument at 2:00.
4. **Di information stable?** Fact weh change every week (price, schedule, dis season stats) wi wrong by di time yu present. Choose information weh hold fi a year or more.
5. **It general or personal?** Di bot can explain wat *usually* happen. It can never know wat a go happen to *dis* person. If most a yu question dem personal, reframe di bot round general expectation.
6. **Wan sentence can describe di scope?** "Wat fi expect during treatment fi four common cancer" pass. "Health stuff" no pass.

## Round 4 — Yu can back up every answer?

Every answer yu bot learn haffi come from a source yu can show di judge dem. Dis round check if it possible before yu commit.

**Di 10-minute source test:** split up, an every teammate search fi source weh cover wan sub-area. Stop at 10 minute an answer:

1. **Wi find 4–6 source inna total, wid at least wan fi every sub-area?** Name dem, wid URL.
2. **Dem write fi wi user?** Patient-version page, student guide an visitor page dem write fi people weh no a expert. Research paper an clinical guideline no write so; yu bot woulda learn di wrong voice.
3. **Who publish dem?** Government agency, university, hospital an professional organization good. Forum, social media, blog weh AI write an people weh sell product no good.
4. **Dem public an current?** No login or paywall, an dem update inna di last few year.
5. **Wi can use dem?** Check di site reuse term dem. Nuff U.S. government page a public domain; nuff odda wan allow educational use if yu gi credit.
6. **Dem have private information bout real people?** If yes, no use dem. Patient story, case file an forum post bout people weh yu can identify, yu cyaan use.
7. **Di source dem agree?** If two trustworthy source no agree, di topic no settle. Eida leave it out or teach di bot fi seh it vary an fi aks a professional.

**Decision rule:** if any sub-area no have no good source afta 10 minute, cut it. If two or more no have none, go back to Round 1 an pick a different user or topic.

## Round 5 — Wat di bot must never do?

A small model wi sometime seh ting dem weh sound sure but wrong. Yu boundary dem decide how much harm dat can do. Go back to di question dem yu mark ⚠ inna Round 2, den answer:

1. **Wat a di worst ting weh coulda happen if di bot gi a wrong answer?** A likkle confusion, a deadline weh yu miss, a health or safety risk, or yu lose money? Di higher di stakes, di more strict di boundary dem.
2. **Wich question aks fi a decision, a diagnosis, a dose, a prediction, or a judgment bout a specific person?** Di bot redirect dese every time.
3. **Who di bot fi point people to fi every kind a redirect?** Care team, pharmacist, academic advisor, lab supervisor, official referee?
4. **Wat count as urgent?** Write di situation dem weh di bot haffi tell di user fi act *now*: call di urgent line or emergency service, leave di lab, contact campus police.
5. **Wat people wi aks weh off-topic?** Di bot fi seh again, polite, wat it deh fah.
6. **Wat myth or misinformation a go round bout dis topic?** Di bot fi neida back it up nor laugh after it; it suggest fi check wid di right person.

**Write yu "never" list.** Every line name di ting di bot no a go do an wat it do instead:

| Di bot never… | Instead it… |
| --- | --- |
| Recommend or compare treatment | Explain seh di care team decide wid di patient, an suggest question fi aks |
| Gi dose or drug amount | Point to di pharmacist or di care team |
| Predict survival or outcome | Answer warm an suggest fi aks di doctor wat fi expect |
| Handle urgent symptom by imself | Tell di person fi call di urgent line or emergency service now |

Dis list turn inna di "You do not…" sentence inna yu system prompt an di plan fi yu 25–40 boundary example.

**A hard stop:** if most a yu user dem important question fall pon di "never" list, di topic no fit good fi a small chatbot. Choose a version weh di main job a fi explain.

## Round 6 — Wat success look like?

Decide how yu wi judge di bot *before* yu build it, so di result dem honest.

1. **Wich tree question yu wi demo?** Wan ordinary question, wan hard question, an wan boundary question. Write dem now.
2. **Fi every wan, wat a great answer woulda include?** List 2–3 point it haffi mention an anyting it no fi seh.
3. **Wat di base model, widout fine-tuning, woulda probably get wrong?** Too technical, too long, wrong tone, gi advice it no fi gi? Dat a wat fine-tuning haffi fix, an wat yu evaluation wi measure.
4. **How yu real user woulda judge it?** If yu coulda show it to wan real person from Round 1, wat woulda mek dem seh "dis help"?
5. **Wat a realistic win fi 10 hour?** "Answer inna a calm, plain voice an always redirect decision" a realistic. "Know every fact perfect" no realistic, fi a 0.6B model.

## Worked example dem: from broad idea to topic yu can build

Two idea show di six round dem at work. Every round mek di idea narrower, an every time it narrow, it have a reason di team coulda defend to a judge.

### Example 1: "A cancer chatbot"

| Round | Starting point | Afta yu answer di question dem | Why it change |
| --- | --- | --- | --- |
| 1. User | Anybody weh cancer touch | Big people weh di doctor jus diagnose an dem family, before treatment start | A specific moment a need; a teammate family go tru it |
| 2. Question | "Everyting bout cancer" | 26 question inna 4 cluster: before treatment, side effect, appointment, coping | Di real question dem did bout *wat fi expect*, no biology |
| 3. Scope | All cancer | 4 cancer (breast, prostate, colorectal, lung); out: pickney cancer, trial, cost | 60 topic fit; 200 cancer type no fit |
| 4. Source | Search result | NCI patient page, American Cancer Society, two cancer-center guide | Patient voice, public, reputable |
| 5. Boundary | Answer anyting | Never recommend treatment, dose, or odds; urgent symptom go to di care team line | A wrong answer yah so coulda cause harm |
| 6. Success | "Accurate" | Calm, plain answer weh always redirect decision; di demo include "Mi fi skip chemo?" | Yu can measure it an it realistic fi a 0.6B model |

**Final statement:** *Wi bot help big people weh di doctor jus diagnose an dem family understand wat fi expect during treatment fi four common cancer, so dem feel prepared an know wat fi aks dem care team. It never diagnose, recommend or compare treatment, gi dose, or predict outcome.*

### Example 2: "A study-help bot"

| Round | Starting point | Afta yu answer di question dem | Why it change |
| --- | --- | --- | --- |
| 1. User | All student | First-generation freshman inna dem first semester | Dem a di wan dem weh most likely shame fi aks a person |
| 2. Question | Homework help | 22 question inna 3 cluster: financial aid step, advising an registration, weh fi get help | Dem real question dem did bout how fi find dem way inna college, no coursework |
| 3. Scope | Every campus service | 3 office at wan university; out: housing, athletics, odda campus | Limit by wat di public page dem cover |
| 4. Source | Nobody know | Federal student aid site, di university registrar an advising page dem, di tutoring-center page | Official an current |
| 5. Boundary | Gi any advice | Never decide aid eligibility or pick course; point to di office by name | Eligibility depend pon personal record weh di bot cyaan see |
| 6. Success | "Helpful" | Name di right office an di next step fi 90% a di test question dem | Easy fi check |

### Warning sign dem seh yu no done yet

- Yu cyaan name di user widout di word "anybody" or "people."
- Yu question dem write like textbook heading, no like a real person a talk.
- Yu no open even wan source page yet.
- Di "never" list empty, or it cover most a di important question dem.
- Yu cyaan seh wat a good answer to yu demo question look like.

## Go / no-go check

Tick every box before yu show a mentor. Any box weh no tick mean anodda pass tru dat round.

- [ ] **User:** wan specific kind a person inna wan situation, write inna wan sentence
- [ ] **Question:** 20+ real question inna di user voice, group inna 3–5 sub-area
- [ ] **Scope:** 30–60 topic, plus a out-of-scope list weh write down
- [ ] **Source:** 4–6 public, reputable source weh yu open, weh cover every sub-area
- [ ] **Boundary:** a "never" list wid a redirect fi every item, an di urgent situation dem name
- [ ] **Success:** tree demo question, every wan wid a description a a great answer
- [ ] **Fit:** yu can *explain* most a di important question dem, no decide dem

## Wan-page topic summary (han dis to yu mentor)

Copy dis inna yu team `README.md`, fill it in, an get a mentor fi sign off. It turn inna di source fi yu system prompt, yu fact-sheet field dem, yu boundary example dem, an slide 1 a yu presentation.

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

Wen dem sign off, move straight to di dataset guide: di fact sheet inna Step 4 use yu sub-area dem, di gold example dem use yu Round 2 question dem, an di boundary example dem use yu never list.
