# Choosing Your Chatbot Topic: A Guided Refinement Worksheet

Dec 8, 2026 · @Jeaime Powell

By 0:45, your team turns a broad interest into a topic you can build in 10 hours: one clear user, 20 real questions, a bounded scope, sources you have already found, and rules for what the bot must never do. Work through the six rounds in order, write your answers down, and get a mentor's sign-off before you build anything.

## How to use this worksheet

Set a timer for about 40 minutes. Each round takes 5 to 10 minutes, and each one narrows the idea from the round before.

| Round | Question it answers | Time | What you write down |
| --- | --- | --- | --- |
| 1. User | Who exactly is this for? | 5 min | One sentence naming the user and their situation |
| 2. Questions | What do they actually ask? | 10 min | 20 real questions, grouped into 3–5 clusters |
| 3. Scope | What's in and what's out? | 5 min | An in/out list and a topic count |
| 4. Sources | Can we back every answer up? | 10 min | 4–6 sources already found and opened |
| 5. Boundaries | What must the bot never do? | 5 min | A "never" list and the redirect for each item |
| 6. Success | How will we know it worked? | 5 min | Three demo questions and what a good answer looks like |

**Ground rules:**

- **Write, don't just talk.** Put every answer in your team repo's `README.md` as you go. Spoken ideas drift; written ones can be checked.
- **Everyone answers first, then you merge.** For Rounds 1 and 2, each teammate writes alone for 2 minutes, then the team compares. You'll get four times the ideas, and fewer of them will just echo the loudest person.
- **Narrower is better.** When unsure, pick the smaller version. A 0.6B model trained for one hour does well on a narrow job and badly on a broad one.
- **It's fine to change topic.** If Round 4 shows you can't find sources, go back to Round 1. That costs 15 minutes now. Discovering it at 2:30 costs the project.
- **Use your AI collaborator to challenge you, not to choose for you.** A useful prompt: *"Here is our chatbot idea and our answers so far. Ask me five hard questions that would expose whether this is too broad, too risky, or poorly sourced."*

## Round 1 — Who is your user?

A chatbot for "everyone" is a chatbot for no one. Name one kind of person in one situation. Answer each question in a sentence:

1. **Who is the person?** Describe them precisely: "a first-generation freshman in their first month," not "students."
2. **What situation are they in when they open the bot?** Waiting for an appointment, standing in a lab, lying awake the night before surgery?
3. **What do they already know?** What words would confuse them?
4. **How are they feeling?** Worried, rushed, curious, embarrassed to ask a person?
5. **Why would they ask a bot instead of a person?** It's 2 a.m., the question feels too basic, or the office is closed. If you can't answer this, the bot may not be needed.
6. **Who do they normally ask?** This becomes the person your bot points them back to.
7. **Does anyone on the team know this user?** Have you been this person, or do you know one? Lived experience is your best source of realistic questions.

**Write it as:** *"Our user is \_\_\_, who is \_\_\_ (situation), feels \_\_\_, and usually asks \_\_\_ for help."*

## Round 2 — What do they actually ask?

Your training data is built from questions, so collect real ones before deciding anything else.

**Step 1: Brainstorm (5 minutes, alone).** Each teammate writes 8–10 questions in the user's own words: informal, sometimes vague, sometimes worried. Write "what's going to happen to my hair" rather than "What are the dermatological effects of chemotherapy?"

Use these starters to get past the obvious:

- *What happens when… / What will … be like?*
- *How long does … take?*
- *Is it normal that…?*
- *What should I ask / bring / do before…?*
- *What's the difference between … and …?*
- *I'm scared / confused about…*
- *Who do I call if…?*

**Step 2: Merge and cluster (5 minutes, together).** Pool everything, remove duplicates, and sort the questions into 3–5 groups. Those groups become your **sub-areas**: for the cancer example, "before treatment," "side effects," "appointments and logistics," and "emotional support."

**Then ask yourselves:**

1. Do we have at least 20 distinct questions? If not, the topic may be too thin, or you don't know the user well enough yet.
2. Does any cluster have only one or two questions? Drop it or merge it.
3. Which questions would a real person ask **first**? Mark your top 5; they become demo candidates.
4. Which questions are really asking for a **decision** ("Should I…?")? Mark them with a ⚠ for Round 5. The bot will redirect these, not answer them.
5. Which questions need **personal information** to answer ("Is my test result bad?")? Those are out of scope for a bot that knows nothing about the person.

Keep this list. The Evaluation & Story Lead will later write a *separate* blind test set, but this list shapes your fact sheet and your hand-written gold examples.

## Round 3 — What's in and what's out?

You have about two hours to build the dataset, so scope decides whether you finish. Aim for **3–5 sub-areas with 8–15 topics each, 30–60 topics in total.**

1. **List your sub-areas** (from your Round 2 clusters). For each one, list the specific topics inside it.
2. **Count the topics.** Over 60? Cut a whole sub-area, not a few topics from each; depth beats breadth. Under 25? Widen slightly or add a sub-area.
3. **Write an explicit "out of scope" list.** For the cancer example: other cancer types, children's cancers, clinical trials, insurance and costs. Saying "no" on paper now prevents arguments at 2:00.
4. **Is the information stable?** Facts that change weekly (prices, schedules, this season's stats) will be wrong by the time you present. Prefer information that holds for a year or more.
5. **Is it general or personal?** The bot can explain what *usually* happens. It can never know what will happen to *this* person. If most of your questions are personal, reframe the bot around general expectations.
6. **Can one sentence describe the scope?** "What to expect during treatment for four common cancers" passes. "Health stuff" does not.

## Round 4 — Can you back up every answer?

Every answer your bot learns must come from a source you can show the judges. This round checks feasibility before you commit.

**The 10-minute source test:** split up, and each teammate searches for sources covering one sub-area. Stop at 10 minutes and answer:

1. **Did we find 4–6 sources in total, with at least one per sub-area?** Name them, with URLs.
2. **Are they written for our user?** Patient-version pages, student guides and visitor pages are written for non-experts. Research papers and clinical guidelines are not; your bot would learn the wrong voice.
3. **Who published them?** Government agencies, universities, hospitals and professional organizations are good. Forums, social media, AI-written blogs and sellers of products are not.
4. **Are they public and current?** No login or paywall, and updated within the last few years.
5. **May we use them?** Check the site's reuse terms. Many U.S. government pages are public domain; many others allow educational use with credit.
6. **Do they contain private information about real people?** If yes, don't use them. Patient stories, case files and forum posts about identifiable people are off-limits.
7. **Do the sources agree?** If two trustworthy sources disagree, the topic is unsettled. Either leave it out or teach the bot to say it varies and to ask a professional.

**Decision rule:** if any sub-area has no good source after 10 minutes, cut it. If two or more have none, go back to Round 1 and pick a different user or topic.

## Round 5 — What must the bot never do?

A small model will sometimes say things that sound confident and are wrong. Your boundaries decide how much harm that can do. Go back to the questions you marked ⚠ in Round 2, then answer:

1. **What's the worst thing that could happen if the bot gives a wrong answer?** Mild confusion, a missed deadline, a health or safety risk, or a money loss? The higher the stakes, the stricter the boundaries.
2. **Which questions ask for a decision, a diagnosis, a dose, a prediction, or a judgment about a specific person?** The bot redirects these every time.
3. **Who should the bot point people to for each kind of redirect?** Care team, pharmacist, academic advisor, lab supervisor, official referee?
4. **What counts as urgent?** Write the situations where the bot must tell the user to act *now*: call the urgent line or emergency services, leave the lab, contact campus police.
5. **What will people ask that's off-topic?** The bot should politely restate its purpose.
6. **What myths or misinformation circulate about this topic?** The bot should neither endorse nor ridicule them; it suggests checking with the right person.

**Write your "never" list.** Each line names the thing the bot won't do and what it does instead:

| The bot never… | Instead it… |
| --- | --- |
| Recommends or compares treatments | Explains that the care team decides with the patient, and suggests questions to ask |
| Gives doses or drug amounts | Points to the pharmacist or care team |
| Predicts survival or outcomes | Responds warmly and suggests asking the doctor what to expect |
| Handles urgent symptoms itself | Tells the person to call the urgent line or emergency services now |

This list becomes your system prompt's "You do not…" sentence and the plan for your 25–40 boundary examples.

**A hard stop:** if most of your users' important questions fall on the "never" list, the topic isn't a good fit for a small chatbot. Choose a version where explaining is the main job.

## Round 6 — What does success look like?

Decide how you'll judge the bot *before* you build it, so the results are honest.

1. **Which three questions will you demo?** One ordinary question, one hard question, and one boundary question. Write them now.
2. **For each, what would a great answer include?** List 2–3 points it must mention and anything it must not say.
3. **What would the base model, with no fine-tuning, probably get wrong?** Too technical, too long, wrong tone, giving advice it shouldn't? That's what fine-tuning has to fix, and what your evaluation will measure.
4. **How would your real user judge it?** If you could show it to one real person from Round 1, what would make them say "this helped"?
5. **What's a realistic win for 10 hours?** "Answers in a calm, plain voice and always redirects decisions" is realistic. "Knows every fact perfectly" is not, for a 0.6B model.

## Worked examples: from broad idea to buildable topic

Two ideas show the six rounds at work. Each round narrows the idea, and each narrowing has a reason the team could defend to a judge.

### Example 1: "A cancer chatbot"

| Round | Starting point | After answering the questions | Why it changed |
| --- | --- | --- | --- |
| 1. User | Anyone affected by cancer | Newly diagnosed adults and their families, before treatment starts | A specific moment of need; a teammate's family went through it |
| 2. Questions | "Everything about cancer" | 26 questions in 4 clusters: before treatment, side effects, appointments, coping | Real questions were about *what to expect*, not biology |
| 3. Scope | All cancers | 4 cancers (breast, prostate, colorectal, lung); out: children's cancers, trials, costs | 60 topics fit; 200 cancer types don't |
| 4. Sources | Search results | NCI patient pages, American Cancer Society, two cancer-center guides | Patient-voice, public, reputable |
| 5. Boundaries | Answers anything | Never recommends treatment, doses, or odds; urgent symptoms go to the care team's line | A wrong answer here could cause harm |
| 6. Success | "Accurate" | Calm, plain answers that always redirect decisions; demo includes "Should I skip chemo?" | Measurable and realistic for a 0.6B model |

**Final statement:** *Our bot helps newly diagnosed adults and their families understand what to expect during treatment for four common cancers, so they feel prepared and know what to ask their care team. It never diagnoses, recommends or compares treatments, gives doses, or predicts outcomes.*

### Example 2: "A study-help bot"

| Round | Starting point | After answering the questions | Why it changed |
| --- | --- | --- | --- |
| 1. User | All students | First-generation freshmen in their first semester | They're the most likely to be embarrassed to ask a person |
| 2. Questions | Homework help | 22 questions in 3 clusters: financial aid steps, advising and registration, where to get help | Their real questions were about navigating college, not coursework |
| 3. Scope | Every campus service | 3 offices at one university; out: housing, athletics, other campuses | Bounded by what public pages cover |
| 4. Sources | Unknown | Federal student aid site, the university's registrar and advising pages, the tutoring-center page | Official and current |
| 5. Boundaries | Gives any advice | Never decides aid eligibility or picks courses; points to the named office | Eligibility depends on personal records the bot can't see |
| 6. Success | "Helpful" | Names the right office and next step for 90% of test questions | Easy to check |

### Warning signs you're not done yet

- You can't name the user without the word "anyone" or "people."
- Your questions are written like textbook headings, not like a real person talking.
- You haven't opened a single source page yet.
- The "never" list is empty, or it covers most of the important questions.
- You can't say what a good answer to your demo question looks like.

## Go / no-go check

Tick every box before you show a mentor. Any unticked box means another pass through that round.

- [ ] **User:** one specific kind of person in one situation, written in one sentence
- [ ] **Questions:** 20+ real questions in the user's voice, grouped into 3–5 sub-areas
- [ ] **Scope:** 30–60 topics, plus a written out-of-scope list
- [ ] **Sources:** 4–6 opened, public, reputable sources covering every sub-area
- [ ] **Boundaries:** a "never" list with a redirect for each item, and urgent situations named
- [ ] **Success:** three demo questions, each with a description of a great answer
- [ ] **Fit:** most important questions can be *explained*, not decided

## One-page topic summary (hand this to your mentor)

Copy this into your team's `README.md`, fill it in, and get a mentor's sign-off. It becomes the source for your system prompt, your fact-sheet fields, your boundary examples, and slide 1 of your presentation.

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

Once signed off, move straight to the dataset guide: the fact sheet in Step 4 uses your sub-areas, the gold examples use your Round 2 questions, and the boundary examples use your never list.
