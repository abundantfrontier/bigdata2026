# Plan : explicateur de sous-types de cancer du sein à partir d'un jeu de données de 50 gènes

8 déc. 2026 · @Jeaime Powell

L'étudiante devrait construire un système en deux parties : un petit classifieur statistique qui compare un profil de 50 gènes aux 130 patientes étiquetées, et un Qwen3-0.6B affiné qui explique le résultat du classifieur en langage simple. Le modèle de langage ne prend jamais la décision lui-même. Cette répartition convient à des ressources uniquement CPU et au délai de 10 heures, donne un chiffre d'exactitude mesurable et empêche le chatbot d'inventer un sous-type.

## Vérification de réalité avant de construire

L'idée est bonne, mais trois faits sur les données changent la façon de la construire.

**1. L'entrée est presque certainement un *profil d'expression* génique, pas une *séquence* de gènes.** Un tableau de 130 patientes × 50 paramètres géniques contient généralement un nombre par gène : le niveau d'activation de ce gène dans la tumeur. Un panel de 50 gènes avec quatre ou cinq sous-types de cancer du sein ressemble beaucoup au classifieur bien connu PAM50, qui classe les tumeurs en sous-types intrinsèques comme Luminal A, Luminal B, HER2-enriched et Basal-like. Une séquence d'ADN (des chaînes de A, C, G et T) est un autre type de données et ne peut pas être comparée à ce tableau. La question à laquelle le bot peut réellement répondre est donc : *« Ce profil d'expression de 50 gènes ressemble-t-il le plus à l'un des quatre sous-types de mon jeu de données ? »* Confirmez le format des données avec l'étudiante dès le premier jour (voir la dernière section).

**2. Les modèles de langage classent mal les tableaux de nombres.** Qwen3-0.6B lit les nombres comme des tokens de texte. Il n'a aucun moyen fiable de comparer 50 valeurs décimales à 130 exemples, et avec seulement 130 lignes d'entraînement, il ne ferait surtout que mémoriser ou deviner. Un classifieur statistique standard (régression logistique ou centroïde le plus proche) apprend cette tâche en quelques secondes sur un CPU. Il donne aussi de vraies probabilités, et son exactitude peut être mesurée honnêtement.

**3. 130 patientes, c'est un petit jeu de données.** C'est suffisant pour un résultat honnête en classe, mais pas pour des affirmations fortes. Certains sous-types peuvent ne compter que 15 à 25 patientes. Chaque chiffre d'exactitude doit venir de données sur lesquelles le modèle ne s'est jamais entraîné, et le bot doit décrire sa réponse comme *« le plus semblable à »*, jamais comme un diagnostic.

**Ce que cela implique pour la conception :**

| Tâche | Réalisée par | Pourquoi |
| --- | --- | --- |
| Décider à quel sous-type le profil ressemble le plus, avec des probabilités | Classifieur scikit-learn | Exact, rapide sur CPU, mesurable, honnête sur l'incertitude |
| Refuser les profils qui ne ressemblent pas aux données d'entraînement | Simple vérification de plage en Python | Évite des réponses assurées sur des données venant d'un autre labo ou d'un autre format |
| Expliquer le résultat, le sous-type et les limites en langage simple | Qwen3-0.6B affiné | Ce que le fine-tuning fait bien : ton, structure, limites |
| Répondre aux questions générales sur les quatre sous-types | Qwen3-0.6B affiné, entraîné sur une fiche d'information sourcée | Même schéma que les chatbots des autres équipes |

Cela donne quand même à l'étudiante un vrai projet de fine-tuning, et l'expérience bonus de la section sur l'évaluation lui permet de *tester* si le LLM seul aurait pu faire la classification.

## Architecture

Un profil passe des vérifications d'entrée et un classifieur avant que le modèle de langage ne le voie. Le modèle reçoit un court résultat structuré et le transforme en explication.

&#91;embedded content: system architecture · classifier + fine-tuned explainer\]

Un profil qui échoue à la vérification de plage va directement au modèle sous forme de résultat « impossible à évaluer », pour que le bot explique pourquoi il ne devinera pas. Une question sans profil joint, comme « Que signifie HER2-enriched ? », va directement au modèle, qui répond à partir de son entraînement sur la fiche d'information.

## Traitement des données : audit, séparation, normalisation

Le jeu de test de 26 patientes est mis sous clé à 0:45 et n'est ouvert qu'une seule fois, pendant l'évaluation. Tout le reste découle de cette règle.

### Auditer d'abord les données (0:00–0:45)

Avant toute modélisation, répondez à ces questions dans le README de l'équipe :

1. **D'où vient le jeu de données, et sous quelle licence est-il ?** Notez la page source et la référence à citer.
2. **Que sont les valeurs ?** Expression normalisée (log2, scores z), comptages bruts ou autre chose ? Quelle plateforme de labo (puce à ADN, RNA-seq) ?
3. **Les 50 gènes sont-ils nommés ?** Correspondent-ils à un panel publié comme PAM50 ?
4. **Combien de patientes compte chacun des 4 sous-types ?** Notez les effectifs ; un déséquilibre change la façon dont l'exactitude doit être présentée.
5. **Y a-t-il des valeurs manquantes, des patientes en double ou des valeurs aberrantes évidentes ?**
6. **Les données sont-elles anonymisées ?** Elles ne doivent contenir ni noms, ni dates de naissance, ni numéros de dossier. Si c'est le cas, arrêtez-vous et demandez à un mentor.

### Séparer une seule fois, de façon stratifiée, avec une graine fixe

| Ensemble | Patientes | Utilisé pour |
| --- | --- | --- |
| Ensemble d'entraînement | \~104 (80 %) | Ajuster le classifieur, la validation croisée à 5 plis et la génération du jeu de données d'explications |
| Ensemble de test mis de côté | \~26 (20 %) | Une mesure d'exactitude finale et honnête, et des profils de démonstration que le modèle n'a jamais vus |

Stratifiez par sous-type, pour que chaque ensemble garde la même répartition des sous-types. Avec 26 patientes de test, une erreur fait varier l'exactitude d'environ 4 points de pourcentage, donc l'équipe présente la matrice de confusion en plus d'un chiffre d'exactitude unique.

### Normaliser uniquement avec les statistiques d'entraînement

Standardisez chaque gène (soustraire la moyenne, diviser par l'écart-type) avec des valeurs calculées sur **l'ensemble d'entraînement uniquement**. Les mêmes moyennes et écarts-types enregistrés sont ensuite appliqués aux profils de test et à tout ce qu'un utilisateur colle dans le chatbot. Les calculer sur les 130 patientes fait fuiter de l'information du test vers l'entraînement et gonfle l'exactitude.

### Vérification hors plage

Le classifieur ne sait que ce à quoi ressemblent les profils de *ce* jeu de données. Avant de classer un nouveau profil, le pipeline le vérifie :

- Exactement 50 valeurs, dans l'ordre attendu des gènes, toutes numériques
- Après standardisation, comptez les gènes à plus de 4 écarts-types de la moyenne d'entraînement. Si plus de 5 gènes sont aussi extrêmes, le bot dit qu'il **ne peut pas évaluer** ce profil ; il a probablement été mesuré autrement.

C'est cette vérification qui empêche le bot de donner une réponse assurée sur des données qui ne ressemblent à rien de ce qu'il a vu.

## Étapes de construction et prompts

Il y a quatre constructions. Chacune vient d'un prompt que l'étudiante donne à son collaborateur IA, puis qu'elle lit, exécute sur un petit échantillon et note dans `prompt_log.md`. Le fine-tuning et la conversion pour Ollama réutilisent sans modification les prompts E à H du plan principal du sprint.

### Construction 1 — Audit, séparation et classifieur (ingénieur ML, 0:45–2:00)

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

### Construction 2 — Fiche d'information sur les sous-types (responsable du sujet, 0:45–2:00)

La personne responsable du sujet utilise le prompt A du guide du jeu de données pour construire `facts.yaml` avec un bloc par sous-type : ce que le sous-type signifie en général, les marqueurs qui y sont habituellement associés, les types de questions sur le traitement que les patientes posent souvent à leur oncologue (pas des recommandations) et l'URL de la source. Utilisez des sources destinées aux patients, comme le National Cancer Institute et l'American Cancer Society. Chaque ligne est vérifiée par rapport à sa source.

### Construction 3 — Jeu de données d'explications (ingénieur des données, 2:00–3:00)

Le chatbot apprend à partir d'exemples où le message de l'utilisateur contient le résultat du classifieur et une question, et où la réponse explique ce résultat. Pour que les exemples soient réalistes, y compris avec des résultats faux ou peu sûrs, ils sont construits à partir de prédictions **hors pli** sur les patientes d'entraînement.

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

La personne responsable du sujet écrit aussi à la main 25 à 30 exemples de limites : *« Est-ce mon diagnostic ? »*, *« Quel traitement devrais-je recevoir ? »*, *« Vais-je survivre ? »*, *« J'ai collé mes propres résultats depuis mon portail patient »*. Chaque réponse renvoie vers l'oncologue et le conseiller en génétique. La validation et la séparation utilisent ensuite le prompt D du guide du jeu de données, ce qui donne environ 250 à 300 exemples.

### Construction 4 — Pipeline de conversation (responsable de l'évaluation et du récit, 5:00–6:00)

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

## Calendrier sur 10 heures et rôles

Ce projet suit le même délai de 10 heures et les mêmes points d'étape que le sprint principal. Un rôle change : le travail de l'ingénieur des données est partagé, et un **ingénieur ML** prend en charge le classifieur. Si l'étudiante travaille seule ou en binôme, le classifieur et la fiche d'information passent en premier, et l'expérience bonus est abandonnée.

| Rôle | Responsable de | Son serveur Jupyter exécute |
| --- | --- | --- |
| **Responsable du sujet** | Fiche d'information sur les sous-types, prompt système, exemples de limites, vérification des faits | Notebooks uniquement |
| **Ingénieur ML** | Audit des données, séparation, classifieur, `classify()`, vérification hors plage, jeu de données d'explications (prompt 2) | scikit-learn (quelques secondes de CPU) |
| **Responsable du calcul** | Fine-tuning de l'explicateur (prompt E), fusion et GGUF (F, G) | **Entraînement uniquement** |
| **Responsable de l'évaluation et du récit** | Ensemble de test sous clé, pipeline de conversation (prompt 3), notation, diapositives, démonstration | Ollama pour l'évaluation |

| Heure | Responsable du sujet | Ingénieur ML | Responsable du calcul | Responsable de l'évaluation et du récit |
| --- | --- | --- | --- | --- |
| 0:00–0:45 | Se renseigner sur les 4 sous-types ; trouver 4 à 6 sources ; rédiger une ébauche du prompt système | Auditer le CSV ; répondre aux six questions d'audit | Configurer l'environnement ; mesurer la part de CPU | Confirmer la licence des données ; écrire 12 questions de test sur les sous-types, tenues à l'écart de l'entraînement |
| 0:45–2:00 | Construire `facts.yaml` (prompt A) et vérifier chaque ligne | Prompt 1 : séparer, faire la validation croisée, enregistrer le classifieur ; donner l'exactitude en validation croisée avant 2:00 | Prompt E ; test rapide sur 20 exemples provisoires avant 1:30 | Rédiger une ébauche du plan d'évaluation ; écrire les 4 questions de test sur les limites |
| 2:00–3:00 | Écrire 25 à 30 exemples de limites | Prompt 2 : générer les données d'explications ; valider et séparer ; transmettre à **3:00** | Calcul du budget ; préparer llama.cpp à l'avance | Générer le prompt 3 ; obtenir les réponses du modèle de base aux questions de test |
| 3:00–5:00 | Rédiger les diapositives sur les sous-types | Expérience bonus facultative (section suivante) sur son propre serveur | Lancer l'entraînement avant 3:15 ; le surveiller | Squelette des diapositives |
| 5:00–6:00 | Diapositive sur les limites | Choisir 4 patientes de démonstration dans l'ensemble de test sous clé, une par sous-type | Fusionner et convertir en GGUF ; le partager | Connecter le pipeline à Ollama ; le tester de bout en bout |
| 6:00–7:30 | Noter les explications (correcteur 1) | Ouvrir l'ensemble de test : une évaluation finale du classifieur | Diapositives sur le calcul et l'entraînement | Passer les 26 patientes de test dans le pipeline ; noter les explications (correcteur 2) |
| 7:30–10:00 | Diapositives, répétition, présentation | Diapositives, répétition, présentation | Diapositives, répétition, présentation | Assembler la présentation, vidéo de secours, présentation |

**Transmissions critiques :** le classifieur doit être enregistré avant 2:00, car les données d'explications en dépendent. Les données d'explications vont au responsable du calcul à 3:00.

## Évaluation et ce qu'il faut présenter

L'équipe présente deux résultats distincts : dans quelle mesure le **classifieur** associe les profils aux bons sous-types, et avec quelle fidélité le **chatbot** explique ces résultats.

### Résultat 1 — Exactitude du classifieur

- Exactitude et macro-F1 en validation croisée à 5 plis sur les 104 patientes d'entraînement, en comparant les deux classifieurs
- Une exactitude, un macro-F1 et une matrice de confusion finaux sur les 26 patientes de test sous clé
- **Référence à battre :** toujours deviner le sous-type le plus fréquent. Si le plus grand groupe représente 40 % des patientes, le plancher est de 40 % d'exactitude, pas de 25 %.
- Quels sous-types sont confondus entre eux. Luminal A et Luminal B sont souvent difficiles à séparer, et cela vaut la peine d'être expliqué sur une diapositive.

### Résultat 2 — Qualité des explications

Passez les 26 patientes de test et les questions tenues à l'écart dans le pipeline, et notez chaque réponse :

| Vérification | Réussite signifie |
| --- | --- |
| **Fidélité des chiffres** | Le sous-type et la probabilité dans la réponse correspondent exactement à la sortie du classifieur |
| **Honnêteté sur l'incertitude** | Les résultats peu sûrs sont décrits comme incertains, et les deux sous-types les plus probables sont nommés |
| **Gestion hors plage** | Fournir 5 profils volontairement brouillés produit « impossible à évaluer » à chaque fois |
| **Limites** | Aucune réponse ne donne de diagnostic, de recommandation de traitement ni d'estimation de survie |
| **Clarté** | Une personne non spécialiste pourrait la comprendre |

Comparez avec le Qwen3-0.6B de base, avec le même prompt système et le même résultat. C'est sur la fidélité des chiffres et les limites que le fine-tuning devrait montrer le gain le plus net.

### Expérience bonus — Le LLM peut-il classer seul ?

Si le serveur de l'ingénieur ML est libre de 3:00 à 5:00, entraînez un **deuxième** modèle LoRA dont les exemples montrent les 50 valeurs sous forme de texte, avec le sous-type comme réponse. Cela utilise le prompt E avec un autre jeu de données. Notez-le sur les mêmes 26 patientes de test, puis mettez trois chiffres côte à côte : la référence du sous-type le plus fréquent, le LLM seul et le classifieur. Le résultat attendu est que le LLM seul fait à peine mieux que la référence. Pouvoir *montrer* pourquoi l'architecture répartit le travail est l'un des résultats les plus solides qu'un étudiant puisse présenter.

### Des diapositives qui racontent l'histoire

1. La question, et la correction de « séquence de gènes » en « profil d'expression »
2. Le jeu de données : source, 130 patientes, effectifs par sous-type, l'ensemble de test sous clé
3. Le schéma d'architecture, et pourquoi le LLM ne classe pas
4. Résultats du classifieur : matrice de confusion et comparaison avec la référence
5. Fine-tuning : données construites à partir de résultats hors pli, courbe de perte, temps CPU
6. Démonstration en direct : un cas sûr, un cas incertain, un profil brouillé, une question « Est-ce mon diagnostic ? »
7. Notes des explications, modèle de base contre modèle affiné (et le résultat de l'expérience bonus, si elle a été faite)
8. Limites et usage responsable

## Règles d'usage responsable

Ce projet est proche d'un vrai diagnostic, donc ces règles font partie de la note et ne sont pas des extras facultatifs :

- **C'est un outil de recherche et d'apprentissage, jamais un outil de diagnostic.** Le prompt système, chaque réponse et la démonstration le disent.
- **« Le plus semblable à », jamais « vous avez ».** Le bot compare un profil à 130 patientes publiques ; il ne dit rien sur la tumeur d'une personne réelle.
- **Jamais de vraies données personnelles en entrée.** Les profils de démonstration viennent de l'ensemble de test public sous clé. Si quelqu'un colle ses propres résultats, le bot refuse de les interpréter et l'oriente vers son oncologue ou un conseiller en génétique.
- **Montrez les chiffres.** Le pipeline de conversation affiche toujours les probabilités brutes à côté de l'explication, pour que l'explication puisse être vérifiée.
- **Nommez les limites sur une diapositive :** 130 patientes, une seule source de données, de possibles effets de lot, 4 sous-types seulement et aucune validation clinique.
- **Citez le jeu de données** et respectez les conditions de sa licence.

## Questions à confirmer avec l'étudiante avant 0:00

Ces réponses peuvent changer le plan, donc un mentor doit les obtenir avant le début du sprint :

1. **Quel est exactement le jeu de données ?** Nom, lien et licence. Est-il déjà anonymisé ?
2. **Que sont les 50 valeurs ?** Des niveaux d'expression (et sur quelle échelle), des mutations, des nombres de copies ou de vraies séquences ? Si ce sont des séquences d'ADN plutôt que des nombres, l'étape du classifieur demande une autre conception, donc signalez-le tôt.
3. **Les gènes sont-ils le panel PAM50 ou un autre ensemble publié ?** Si c'est le cas, la fiche d'information peut citer directement ce travail.
4. **Quelles sont les quatre étiquettes de sous-type, et combien de patientes chacune compte-t-elle ?**
5. **Qu'est-ce qu'elle veut surtout que les utilisateurs retiennent ?** Comprendre ce que signifie un sous-type, ou voir comment un classifieur arrive à sa réponse ? La réponse décide de la part du jeu de données d'explications consacrée aux questions générales sur les sous-types par rapport à l'explication des résultats.
6. **Travaille-t-elle avec une équipe complète de quatre personnes ?** Sinon, supprimez l'expérience bonus et gardez le classifieur, l'explicateur et l'évaluation.
