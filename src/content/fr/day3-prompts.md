# Prompts des défis du mercredi

Costa Rica Big Data School · From Tokens to Inference

Gardez un notebook Python ouvert pour les défis de programmation. Exécutez chaque cellule de départ avant de coller son prompt. Si l'assistant ne peut pas voir votre notebook, joignez la cellule de départ ou la fonction précédente utile et demandez une seule cellule exécutable. Prédisez la sortie, exécutez le code et apportez un choix d'implémentation à la discussion.

Utilisez l'**assistant de programmation** pour les défis 1, 2 et 4. Utilisez le **modèle de langage local de l'atelier** pour la comparaison de prompts et le défi 3.

## Attention

Reprenez la carte papier de lundi. Sur papier, calculez l'attention pour la requête à **soil** avec `q = 1` et une dimension de clé égale à 1.

| Position | Clé | Valeur | Autorisée |
| --- | ---: | --- | --- |
| ash | 2 | [1, 0] | Oui |
| feeds | 1 | [0, 1] | Oui |
| soil | 0 | [1, 1] | Oui |
| today | 4 | [9, 9] | Non |

Calculez le score des clés, masquez la position future, normalisez les scores autorisés avec softmax, puis faites une somme pondérée des valeurs. Utilisez `exp(2) ≈ 7.39` et `exp(1) ≈ 2.72`. Comparez le sens d'une flèche sur la carte de lundi avec le sens d'un poids d'attention.

Exécutez cette cellule de départ avant le défi 1 pour mettre les données du calcul à la main dans votre notebook.

```python
import numpy as np

q = 1
keys = [2, 1, 0, 4]
values = [[1, 0], [0, 1], [1, 1], [9, 9]]
allowed = [True, True, True, False]
```

### Défi 1 · Reconstruire la ligne d'attention

Collez dans votre assistant de programmation. Gardez `attention_row` pour la suite.

```text
Write attention_row(q, keys, values, allowed) in NumPy. Here q is scalar and each key is scalar, so key dimension = 1. Mask disallowed scores before stable softmax. Return weights and weights @ values.
Test q=1, keys=[2,1,0,4], values=[[1,0],[0,1],[1,1],[9,9]], allowed=[True,True,True,False]. Save the function.
```

**Vérification** poids ≈ [0.665, 0.245, 0.090, 0.000]   ·   sortie ≈ [0.755, 0.335]

**Discussion** Qu'est-ce qui change si le masque est appliqué après softmax, sans renormalisation ?

**Pour aller plus loin** Ajoutez quatre positions éligibles avec un score de 1, en gardant la position future masquée. Utilisez `[0, 0]` comme valeur pour chaque nouvelle position. Relancez `attention_row` et comparez le poids de **ash**. Son score reste à 2 et son poids passe d'environ 0.665 à 0.336. Qu'est-ce qui a changé dans le dénominateur ?

## Génération autorégressive

Exécutez cette cellule de départ avant le défi 2. Chaque ligne donne une distribution du token suivant pour un préfixe complet.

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

### Défi 2 · Écrire la boucle préfixe-et-ajout

Collez dans votre assistant de programmation. Affichez les deux traces pour pouvoir comparer les préfixes avant le second tirage.

```text
Use the starter next_probs dictionary and start tuple. Write generate(start, next_probs, draws) in NumPy. Look up the whole current prefix. Choose a token by its cumulative probability interval for each supplied draw. Append it, record (prefix before the draw, token), and stop at "." or when the draws end.
Return the final prefix and trace. Run it with [0.70, 0.40] and [0.20, 0.40].
```

**Vérification** volcanoes make lava .   ·   volcanoes make ash .

**Discussion** Quelle entrée modifie la deuxième consultation ?

### Comparer deux prompts sur le modèle local

Exécutez les deux prompts comme deux nouvelles requêtes séparées, avec le même modèle et les mêmes paramètres de décodage. Enregistrez les réponses brutes.

**Direct**

```text
A group has 19 trays with 6 samples each. How many samples are there? Return the total.
```

**Avec étapes**

```text
A group has 19 trays with 6 samples each. Compute 20 × 6, then subtract 6. Show both steps and give the total.
```

Recommencez pour 29 plateaux de 4 échantillons chacun et 49 plateaux de 7 échantillons chacun. Dans la version avec étapes, utilisez respectivement `30 × 4 − 4` et `50 × 7 − 7`. Utilisez la même règle pour évaluer le total final dans les deux conditions.

| Exemple | Total attendu | Direct correct ? | Avec étapes correct ? |
| --- | ---: | --- | --- |
| 19 × 6 | 114 | | |
| 29 × 4 | 116 | | |
| 49 × 7 | 343 | | |

**Discussion** Comparez le nombre de réponses correctes sur trois. Un résultat intermédiaire vous a-t-il aidés à repérer une erreur ou à vérifier une bonne réponse ?

## Construction de l'après-midi · Extraction structurée

### Défi 3 · Demander des arêtes candidates en JSON

Collez dans le modèle de langage local de l'atelier. Enregistrez la réponse brute dans `p01_response.txt` dans le dossier de votre notebook.

```text
Extract supported graph edges from passage P01. Return only a JSON array with fields subject, relation, object, source_id, and quote. Use only releases or settles_on. Copy quote exactly from P01. Return [] if no edge is supported.
P01: Volcanoes release ash. Ash settles on soil.
```

**Vérification** Cherchez Volcanoes → releases → ash et ash → settles_on → soil. Vérifiez chaque citation.

**Discussion** Montrez un candidat et le texte qui l'appuie ou le contredit.

**Exemple d'une ligne appuyée par le texte**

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

L'exemple montre une seule ligne. Vérifiez la réponse complète du modèle par rapport aux deux arêtes attendues.

### Préparer le validateur

Exécutez les deux jeux de test avant d'essayer la réponse du modèle.

```python
sources = {"P01": "Volcanoes release ash. Ash settles on soil."}
allowed = {"releases", "settles_on"}

good = dict(subject="ash", relation="settles_on", object="soil",
            source_id="P01", quote="Ash settles on soil.")
bad = dict(good, quote="Ash settles on plants.")
```

### Défi 4 · Vérifier si un candidat peut être examiné

Collez dans votre assistant de programmation. Exécutez d'abord les vérifications sur `good` et `bad`.

```text
Write validate(row, sources, allowed). Return the first failure reason, or None for a pass. Require a dictionary with five nonempty string fields: subject, relation, object, source_id, quote. Reject an unknown relation or source. Reject a quote absent from the source.
Use good and bad from the starter. Then test the parsed rows from Challenge 3.
```

**Vérification** good → None   ·   bad → quote absent

**Discussion** Qu'est-ce que cette vérification manquerait si la citation existe mais décrit une autre arête ?

Pour tester la réponse du modèle local, chargez le JSON depuis le fichier que vous avez enregistré. Si l'analyse échoue, gardez la réponse brute et notez l'échec d'analyse à part. Si la valeur de premier niveau est un tableau, passez ses lignes dans `validate`, puis examinez chaque ligne acceptée par rapport au passage.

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

### Appliquer aux données de votre équipe

1. Choisissez trois courts passages et donnez à chacun un identifiant de source stable. Choisissez les relations autorisées dans votre graphe et adaptez le prompt d'extraction.
2. Vérifiez les lignes générées et lisez chaque citation acceptée. Confirmez qu'elle appuie les entités, la relation et le sens. Étiquetez un passage à la main pour repérer les arêtes manquées.
3. Fusionnez les arêtes examinées dans une copie de votre graphe. Gardez les identifiants de source et les citations, un journal des rejets et les étiquettes de relation contradictoires.

**Mise en commun** Apportez votre graphe, une arête rejetée ou manquée, et le nombre de candidats appuyés par le texte sur le nombre examiné avant la fusion. Si vous n'avez examiné aucun candidat, indiquez ce nombre et laissez le taux vide. Gardez pour jeudi une question à laquelle vous pouvez répondre à partir des preuves.
