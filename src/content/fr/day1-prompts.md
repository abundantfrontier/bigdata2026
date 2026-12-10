# Lundi · Ce qui se passe quand vous appuyez sur Entrée

Costa Rica Big Data School · From Tokens to Inference

Gardez un seul notebook Python pendant toute l'heure. Exécutez chaque cellule de départ avant son défi. Collez le prompt dans votre assistant de programmation, avec la cellule de départ ou les fonctions précédentes utiles si l'assistant ne peut pas voir le notebook. Demandez une seule cellule exécutable. Prédisez la sortie, exécutez le code et soyez prêts à montrer la ligne qui fait avancer le pipeline.

La question d'exemple est **What do volcanoes make?** Le modèle jouet utilise des lignes de token à deux dimensions, une seule tête d'attention et quatre candidats en sortie. Ses poids sont fournis pour que la classe puisse suivre chaque étape. NumPy est le seul paquet externe nécessaire.

| Temps écoulé | Activité |
| --- | --- |
| 00–05 min | Esquisser le pipeline |
| 05–11 min | Envelopper la conversation |
| 11–25 min | Faire deux fusions BPE à la main, puis tokeniser le prompt |
| 25–32 min | Chercher les embeddings |
| 32–41 min | Calculer l'attention pour la dernière position |
| 41–49 min | Attribuer un score aux candidats et normaliser |
| 49–57 min | Décoder un token à la fois |
| 57–60 min | Remonter de la réponse jusqu'au prompt |

## Défi 1 · Envelopper le message de l'utilisateur

Utilisez l'instruction, les tours précédents et la question fournis.

Exécutez cette cellule de départ.

```python
system = "Answer briefly."
history = [("USER", "Topic?"),
           ("ASSISTANT", "Volcanoes make ash.")]
user = "What do volcanoes make?"
```

Collez dans votre assistant de programmation.

```text
Write build_prompt(system, history, user). Put [SYSTEM] and its text on the first line. Add each (role, text) from history as [ROLE] text on a new line. Add one [USER] line for the new question. End with [ASSISTANT] on its own line. Use the starter variables, save the string as prompt, and print it.
```

**Vérification** La première ligne est [SYSTEM] Answer briefly. La dernière ligne est [ASSISTANT].

**Discussion** Quelles parties du prompt viennent de l'application ?

## Défi 2 · Appliquer les fusions BPE et attribuer les ID

Avant d'utiliser la cellule de départ, comptez les paires adjacentes dans `ash ash ash ash lava soil`. En cas d'égalité, prenez la première apparue. Les deux premières règles sont `a + s → as` et `as + h → ash`. Le tokeniseur découpe le prompt enveloppé en morceaux, conserve les marqueurs de rôle et ignore les espaces et les retours à la ligne dans cet exemple jouet.

Exécutez cette cellule de départ.

```python
import re
from string import ascii_letters

pattern = r"\[(?:SYSTEM|USER|ASSISTANT)\]|[A-Za-z]+|[^A-Za-z\s]"
merges = [("a", "s"), ("as", "h")]
special = ["[SYSTEM]", "[USER]", "[ASSISTANT]", "[END]"]
vocab = {p: i for i, p in enumerate(special + list(ascii_letters)
                                    + [".", "?", "as", "ash"])}
```

Collez dans votre assistant de programmation.

```text
Write tokenize(prompt, merges, vocab). Use re.findall(pattern, prompt) to split text and preserve role markers. For each other chunk, start from its characters and replay the merges left to right, one merge rule at a time. Map the resulting pieces to IDs. Return pieces and ids, and save both for Challenge 3.
```

**Vérification** 60 ID. L'historique contient un token ash (ID 59). Le dernier token est [ASSISTANT] (ID 2).

**Discussion** Qu'est-ce qui reste identique si un token connu apparaît deux fois ?

## Défi 3 · Chercher une ligne pour chaque ID

Gardez `pieces` et `ids` du défi 2. La cellule de départ attribue des lignes non nulles à deux morceaux pour que vous puissiez suivre visiblement les calculs de l'attention.

Exécutez cette cellule de départ.

```python
import numpy as np

E = np.zeros((len(vocab), 2))
E[vocab["ash"]] = [1.0, 1.0]
E[vocab["[ASSISTANT]"]] = [1.0, 0.0]
```

Collez dans votre assistant de programmation.

```text
Write embed(ids, E). Use every ID to select its row from the starter NumPy table E, in the original order. Return a 2D array. Save it as X and print X.shape, the row for the piece ash, and the final row.
```

**Vérification** X.shape = (60, 2). La ligne de ash est [1, 1]. La dernière ligne est [1, 0].

**Discussion** Comment des lignes identiques issues de la table peuvent-elles prendre des sens différents selon le contexte ?

## Défi 4 · Mélanger les valeurs avec une ligne d'attention

Gardez `X` du défi 3. La dernière position peut porter son attention sur elle-même et sur toutes les positions précédentes du préfixe.

Collez dans votre assistant de programmation.

```text
Write attend(X) for the last position. Use its first coordinate as q and all second coordinates as both keys and values. Apply stable softmax to q times the keys. Return the weights and their dot product with the values. Save that dot product as context. Print the highest-weight piece and its weight.
```

**Vérification** Le morceau en tête est ash. Son poids et le contexte valent tous deux environ 0.044.

**Discussion** Pourquoi ash a-t-il le poids le plus élevé dans cet exemple ?

## Défi 5 · Transformer les scores en probabilités

Gardez `X` et le scalaire `context`. Exécutez la cellule de départ ci-dessous. Chaque colonne de la matrice correspond à un candidat. Ici, `l` et `s` sont des morceaux concurrents et `[END]` est le token d'arrêt.

Exécutez cette cellule de départ.

```python
candidates = ["ash", "l", "s", "[END]"]
W_out = np.array([[10.0, 5.0, 0.0, -5.0],
                  [0.0, 0.0, 0.0, 4.0]])
```

Collez dans votre assistant de programmation.

```text
Write score_next(X, context, W_out). Multiply [context, X[-1, 1]] by W_out to get one logit per candidate in order. Apply stable softmax and return logits and probabilities. Print both and keep the function for the generation loop.
```

**Vérification** Probabilités dans l'ordre des candidats : [0.338, 0.271, 0.217, 0.174].

**Discussion** Quel candidat le décodage glouton choisirait-il ?

## Défi 6 · Ajouter un token et recommencer

Gardez `ids`, les matrices et listes de départ, et les trois fonctions du modèle. La boucle utilise les mêmes poids sur le préfixe allongé.

Collez dans votre assistant de programmation.

```text
Write generate(ids, E, W_out, candidates, vocab, max_new=4). Copy ids. Each step, call embed, attend, and score_next with the current prefix, then choose the highest-probability candidate. Append its ID and record the token. Stop when you append [END] or reach the limit. Return the new tokens.
```

**Vérification** Nouveaux tokens : ['ash', '[END]']. La réponse affichée est ash.

**Discussion** À quel endroit le premier ID généré devient-il l'entrée de l'étape suivante ?

## Vérification de sortie

Suivez une entrée à travers les artefacts, dans l'ordre : texte enveloppé → morceaux et ID → lignes d'embedding → contexte d'attention → logits et probabilités → ID générés. Montrez la ligne où le premier ID généré devient une partie de l'entrée suivante.
