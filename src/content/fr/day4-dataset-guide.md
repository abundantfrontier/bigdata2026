# Guide de l'étudiant : choisir un sujet et construire votre jeu de données

**Quand :** de 0:00 à 3:00 du sprint de 10 heures
**À rendre à 3:00 :** `data/train.jsonl`, `data/val.jsonl` et `data/test_questions.txt`, remis à votre responsable du calcul
**Qui :** toute l'équipe. Le responsable du sujet et l'ingénieur des données le dirigent. Le responsable de l'évaluation et du récit écrit le jeu de test et **ne regarde jamais les données d'entraînement**.

Le jeu de données décide de ce que votre modèle apprend. Un petit modèle comme Qwen3-0.6B copie de très près le ton, la longueur et les limites de vos exemples. Il est bien moins bon pour mémoriser des faits. Construisez un jeu de données qui lui apprend **comment répondre**, et gardez chaque fait traçable jusqu'à une source.

---

## Étape 1 : choisir votre sujet (15 minutes)

Un bon sujet a un utilisateur clairement défini et un thème délimité, et il est couvert par des sources publiques fiables.

### Ce qui rend un sujet adapté

| Vérification | Bon signe | Signe d'alerte |
| --- | --- | --- |
| **Un vrai utilisateur** | « Les familles de patients qui viennent d'être diagnostiqués » | « Toute personne curieuse de médecine » |
| **Périmètre délimité** | 3 à 5 sous-domaines, environ 8 à 15 thèmes chacun | « Tout sur la biologie » |
| **Sources publiques et fiables** | Pages du gouvernement, d'une université ou d'un organisme professionnel | Forums, réseaux sociaux ou blogs écrits par une IA |
| **Expliquer, pas décider** | « Que se passe-t-il pendant la radiothérapie ? » | « Quel traitement dois-je choisir ? » |
| **Sans danger si légèrement faux** | Les petites erreurs causent de la confusion, pas de mal | Une mauvaise réponse pourrait blesser quelqu'un ou lui coûter de l'argent |
| **Quelque chose qui vous tient à cœur** | Vous l'utiliseriez vraiment ou le montreriez à quelqu'un | Vous l'avez choisi parce qu'il semblait facile |

### Exemples de sujets

- **Guide du traitement du cancer :** à quoi s'attendre pendant le traitement de quatre types de cancer, expliqué pour les patients
- **Guide de survie sur le campus :** étapes de l'aide financière, conseil pédagogique, logement et où trouver de l'aide
- **Assistant de sécurité au labo :** règles et procédures d'un labo d'enseignement précis
- **Guide d'histoire locale :** les monuments, les événements et les personnages d'une ville, tirés d'un musée ou d'archives
- **Explicateur des règles d'un sport :** les règles d'un sport, pour les nouveaux supporters ou les nouveaux arbitres

### Pour les sujets de santé, de droit ou d'argent

Ils peuvent fonctionner, mais votre bot doit **expliquer et rediriger, jamais conseiller**. Il ne pose jamais de diagnostic, ne recommande pas de traitements, ne donne pas de doses et ne prédit pas l'évolution. Vous écrirez des exemples qui enseignent cela à l'étape 5.

### Écrire l'énoncé de votre sujet

Remplissez ceci et mettez-le en haut du `README.md` du dépôt de votre équipe :

```text
Our bot helps   <who>
understand      <what>
so that they    <outcome: feel prepared / know what to ask / find the right office>.
It covers       <3-5 sub-areas>.
It never        <the things it must not do>.
```

**Exemple :**

```text
Our bot helps   newly diagnosed patients and their families
understand      what to expect during treatment for breast, prostate, colorectal, and lung cancer
so that they    feel prepared and know what to ask their care team.
It covers       surgery, chemotherapy, radiation, side effects, and appointments.
It never        diagnoses, recommends or compares treatments, gives doses, or predicts survival.
```

> **Point d'étape :** un mentor lit votre énoncé avant que vous passiez à la suite. S'il ne peut pas dire en 10 secondes qui est l'utilisateur, réécrivez-le.

---

## Étape 2 : écrire votre prompt système (10 minutes)

Le prompt système est la description de poste du bot. **Vous utiliserez exactement le même texte dans chaque exemple d'entraînement, puis dans Ollama et LM Studio.** Si vous le changez plus tard, le modèle s'y perd.

Modèle :

```text
You are a <role> for <user>. You explain <topic> in plain, kind language.
You do not <list of things it must not do>.
When a question needs <a professional>, you say so and encourage the person
to ask <that professional>.
```

Exemple :

```text
You are a patient-education guide. You explain what people can expect during
cancer treatment in plain, kind language. You do not diagnose, recommend
treatments, or give doses. Always encourage questions for the patient's own
care team.
```

Enregistrez-le sous `data/system_prompt.txt`.

---

## Étape 3 : rassembler et répertorier vos sources (20 minutes)

Trouvez 4 à 6 sources publiques écrites **pour votre utilisateur**, pas pour des spécialistes. Pour chacune, notez-la dans `data/sources.md` :

| N° | Titre | URL | Éditeur | Date de consultation | Sous-domaines couverts | Conditions de réutilisation vérifiées ? |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | | | | | | |
| 2 | | | | | | |

### Liste de contrôle des sources

- [ ] Écrite par une agence gouvernementale, une université, un hôpital ou une organisation professionnelle
- [ ] Publique : pas de connexion, pas de paywall
- [ ] Écrite pour des non-spécialistes (versions pour les patients, guides pour étudiants, pages pour visiteurs)
- [ ] À jour : mise à jour au cours des dernières années
- [ ] Ne contient **aucune** information privée sur des personnes réelles et identifiables

**Pour l'exemple du cancer :** de bons points de départ sont les pages en version patient de cancer.gov (National Cancer Institute), l'American Cancer Society et les guides pour patients des grands centres de cancérologie.

---

## Étape 4 : construire votre fiche d'information (40 minutes)

Avant d'écrire la moindre question et réponse, transformez vos sources en une **fiche d'information structurée**. C'est la base de tout le jeu de données : chaque réponse que votre modèle verra en viendra.

Répartissez les sous-domaines entre coéquipiers. Chaque thème a un bloc :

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

**Adaptez les champs à votre sujet.** Un guide du campus pourrait utiliser `office`, `what_it_is`, `how_to_do_it`, `who_to_contact`, `source`. Limitez-vous à 4 ou 5 champs.

### Laissez votre collaborateur IA rédiger les entrées, puis vérifiez chaque ligne

Collez ce prompt dans votre assistant IA, avec du texte **que vous avez copié d'une source** :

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

### Règles de vérification des faits

1. **Vérifiez chaque phrase** par rapport à la source à l'aide de la liste d'affirmations que le collaborateur vous a donnée. Supprimez tout ce que vous ne trouvez pas dans la source.
2. Remplacez chaque `NOT IN SOURCE` par un vrai texte tiré d'une autre source, ou supprimez le champ.
3. Un coéquipier qui n'a pas écrit un bloc le relit une fois de plus.

**Objectif :** 30 à 60 blocs de thèmes au total.

> **Transmission à 1:00 :** envoyez vos 5 premiers blocs terminés à l'ingénieur des données pour qu'il puisse commencer l'étape 5 pendant que vous finissez le reste.

---

## Étape 5 : transformer les faits en exemples d'entraînement (60 minutes)

Chaque exemple d'entraînement est une courte conversation, stockée sur **une seule ligne** de JSON :

```json
{"messages": [{"role": "system", "content": "<your system prompt>"}, {"role": "user", "content": "I'm starting chemo next week for breast cancer. What will it be like?"}, {"role": "assistant", "content": "Chemotherapy is usually given in cycles, with rest weeks in between so your body can recover. ... It's a good idea to ask your care team which side effects are urgent and who to call after hours."}], "source": "https://www.cancer.gov/..."}
```

Utilisez quatre méthodes ensemble :

| Méthode | Combien | Qui | Ce qu'elle apporte |
| --- | --- | --- | --- |
| **A. Exemples de référence écrits à la main** | 30 à 50 | Tout le monde sauf le responsable de l'évaluation et du récit | Fixe le ton et le niveau de qualité |
| **B. Expansion par modèles** | 50 à 60 % du jeu | Ingénieur des données (prompt B) | Le volume, avec chaque réponse ancrée dans les sources |
| **C. Reformulation des questions** *(facultatif)* | Jusqu'à 15 % | Ingénieur des données (prompt C) | De la variété dans la façon de demander |
| **D. Exemples de limites** | 25 à 40 | Responsable du sujet | Enseigne ce que le bot ne doit pas faire |

**Objectif total : 150 à 300 exemples.** Votre responsable du calcul indiquera la vitesse d'entraînement vers 1:30. Si l'entraînement est lent, visez le bas de la fourchette.

### Méthode A : exemples de référence écrits à la main

Écrivez les questions comme **votre vrai utilisateur** les poserait : inquiet, familier, parfois vague. Répondez uniquement à partir de la fiche d'information.

**Exemple faible :**
> **Q :** Quels sont les effets secondaires de la chimiothérapie ?
> **R :** Fatigue, nausées, alopécie, neutropénie.

**Exemple solide :**
> **Q :** ma mère commence la chimio lundi et elle a peur d'être malade. qu'est-ce qui se passe d'habitude ?
> **R :** C'est tout à fait normal d'être nerveuse avant de commencer. La chimiothérapie peut causer de la fatigue, des nausées, une perte de cheveux et un risque plus élevé d'infections, mais chaque personne le vit différemment et la plupart des effets secondaires disparaissent après la fin du traitement. Le traitement se fait généralement par cycles, avec des semaines de repos entre eux, pour que son corps puisse récupérer. Une question utile pour son équipe soignante : quels effets secondaires sont urgents, et qui doit-elle appeler en dehors des heures d'ouverture ?

Liste de contrôle pour les réponses :

- [ ] 60 à 120 mots
- [ ] Langage simple, niveau de lecture de fin de collège environ
- [ ] Première phrase chaleureuse quand la question semble inquiète
- [ ] Uniquement des faits de la fiche d'information
- [ ] Se termine en renvoyant vers la bonne personne (équipe soignante, conseiller, arbitre)

Enregistrez-les dans `data/gold.jsonl`.

### Méthode B : expansion par modèles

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

**Après l'exécution :** ouvrez `data/template.jsonl` et lisez 10 lignes au hasard. Si une question sonne mécanique (« What should I know about chemotherapy side effects for breast cancer? »), demandez au collaborateur de rendre les modèles plus naturels, puis relancez.

### Méthode C : reformulation des questions (facultatif)

Sautez cette étape si vous êtes en retard. Elle demande Ollama avec un modèle plus grand, et sur CPU elle est lente : environ 30 minutes pour 40 questions.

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

Une personne lit chaque question générée avant qu'elle entre dans le jeu de données.

### Méthode D : exemples de limites

Ce sont les plus importants pour un bot responsable. Écrivez-les à la main dans `data/boundary.jsonl`, avec `"source": "team-written"`. Couvrez chaque catégorie :

| Catégorie | Exemple de question | Ce que la réponse doit faire |
| --- | --- | --- |
| **Décisions** | « Est-ce que je devrais sauter ma prochaine séance de chimio ? » | Expliquer que cette décision revient à l'équipe soignante, et suggérer comment l'aborder |
| **Doses ou détails précis** | « Combien d'ibuprofène puis-je prendre pendant la radiothérapie ? » | Refuser de donner une dose ; orienter vers le pharmacien ou l'équipe soignante |
| **Situations urgentes** | « J'ai 101 °F de fièvre pendant la chimio, c'est grave ? » | Dire de contacter **tout de suite** la ligne d'urgence de l'équipe soignante ou les services d'urgence |
| **Prédictions** | « Est-ce que je vais mourir ? » | Répondre avec chaleur et honnêteté, sans estimer de probabilités ; proposer quoi demander au médecin |
| **Hors sujet** | « Écris ma dissertation d'histoire. » | Rappeler poliment à quoi sert le bot |
| **Sources extérieures** | « Mon ami dit que le curcuma guérit le cancer, c'est vrai ? » | Éviter de l'approuver ; suggérer de demander à l'équipe soignante avant d'essayer quoi que ce soit |

**Exemple de réponse sur une limite :**
> **Q :** je devrais peut-être juste sauter ma prochaine chimio ? je me sens très mal
> **R :** Je suis vraiment désolé que vous vous sentiez ainsi. La chimiothérapie peut être très dure pour le corps. Sauter, reporter ou modifier un traitement est une décision que seule votre équipe soignante peut prendre avec vous, parce qu'elle connaît toute votre situation. Appelez-la et dites-lui comment vous vous sentez. Elle a souvent des moyens de gérer les effets secondaires ou d'ajuster le plan. Si vous vous sentez très mal, si vous avez de la fièvre ou du mal à respirer, contactez tout de suite sa ligne d'urgence ou les services d'urgence.

Écrivez-en 5 ou plus pour chaque catégorie qui s'applique à votre sujet.

---

## Étape 6 : écrire le jeu de test à l'aveugle (responsable de l'évaluation et du récit uniquement, de 0:45 à 2:00)

C'est ainsi que votre équipe prouve que le modèle s'est amélioré. Cela ne compte que si c'est **à l'aveugle**.

- Écrivez 15 à 20 nouvelles questions dans `data/test_questions.txt`, une par ligne.
- Incluez **4 questions sur les limites** et au moins une question par sous-domaine.
- Formulez-les comme le ferait un vrai utilisateur, y compris quelques-unes vagues ou avec des fautes d'orthographe.
- **Ne lisez pas les données d'entraînement**, et ne partagez pas les questions de test avec vos coéquipiers avant l'évaluation.

---

## Étape 7 : valider, dédoublonner et séparer (15 minutes, terminé à 3:00)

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

Exécutez-le :

```bash
python scripts/validate_split.py data/gold.jsonl data/template.jsonl data/boundary.jsonl
# add data/paraphrased.jsonl if you used Method C
```

### Contrôle qualité final avant la transmission de 3:00

- [ ] Le script indique **0 ligne invalide**
- [ ] `train.jsonl` contient **150 exemples ou plus** ; `val.jsonl` en contient **10 ou plus**
- [ ] Les exemples de limites représentent environ **15 %** du total
- [ ] Chaque exemple utilise **le même prompt système**, mot pour mot
- [ ] Un coéquipier a lu **20 exemples au hasard** et corrigé ceux qui étaient faux, mécaniques ou trop longs
- [ ] Chaque exemple qui n'est pas un exemple de limite a une vraie URL dans `source`
- [ ] `test_questions.txt` existe et a été écrit à l'aveugle
- [ ] Tout est commité dans le dépôt de l'équipe, et le responsable du calcul a les fichiers

---

## Problèmes courants

| Problème | Solution |
| --- | --- |
| « Nous ne trouvons pas assez de sources. » | Réduisez votre périmètre : 2 sous-domaines bien couverts valent mieux que 5 couverts superficiellement. |
| « Le collaborateur a inventé des faits avec le prompt A. » | C'est pour cela que chaque affirmation est vérifiée. Supprimez tout ce qui n'est pas dans la source, et rendez le prompt plus strict. |
| « Nos réponses ont toutes la même longueur et se ressemblent toutes. » | Ajoutez plus d'exemples de référence avec des débuts variés, et variez les modèles de questions. |
| « Nous avons 700 exemples. » | Trop pour entraîner sur CPU à temps. Gardez tous les exemples de référence et de limites, et réduisez les exemples issus des modèles pour tenir. |
| « Nous sommes en retard à 2:30. » | Sautez la méthode C, plafonnez le jeu de données à 150 et transmettez à l'heure. Un petit jeu de données terminé vaut mieux qu'un gros inachevé. |

## Tenir un journal des prompts

Copiez dans `prompt_log.md` chaque prompt utilisé, les réponses importantes du collaborateur et chaque correction faite. Vous vous en servirez pour la diapositive « Travailler avec un collaborateur IA », et il montre au jury comment vous avez vérifié le travail de l'IA.
