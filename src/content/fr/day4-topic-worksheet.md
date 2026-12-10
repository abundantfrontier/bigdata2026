# Choisir le sujet de votre chatbot : fiche de travail guidée pour l'affiner

8 déc. 2026 · @Jeaime Powell

D'ici 0:45, votre équipe transforme un intérêt général en un sujet que vous pouvez construire en 10 heures : un utilisateur clairement défini, 20 vraies questions, un périmètre délimité, des sources déjà trouvées et des règles sur ce que le bot ne doit jamais faire. Faites les six tours dans l'ordre, notez vos réponses et obtenez la validation d'un mentor avant de construire quoi que ce soit.

## Comment utiliser cette fiche

Réglez un minuteur sur environ 40 minutes. Chaque tour prend de 5 à 10 minutes, et chacun resserre l'idée du tour précédent.

| Tour | Question à laquelle il répond | Durée | Ce que vous notez |
| --- | --- | --- | --- |
| 1. Utilisateur | Pour qui exactement ? | 5 min | Une phrase qui nomme l'utilisateur et sa situation |
| 2. Questions | Que demande-t-il vraiment ? | 10 min | 20 vraies questions, regroupées en 3 à 5 groupes |
| 3. Périmètre | Qu'est-ce qui est inclus et exclu ? | 5 min | Une liste inclus/exclu et un nombre de thèmes |
| 4. Sources | Pouvons-nous étayer chaque réponse ? | 10 min | 4 à 6 sources déjà trouvées et ouvertes |
| 5. Limites | Que ne doit jamais faire le bot ? | 5 min | Une liste « jamais » et la redirection pour chaque élément |
| 6. Réussite | Comment saurons-nous que ça a marché ? | 5 min | Trois questions de démonstration et ce à quoi ressemble une bonne réponse |

**Règles de base :**

- **Écrivez, ne vous contentez pas de parler.** Mettez chaque réponse dans le `README.md` du dépôt de votre équipe au fur et à mesure. Les idées dites à l'oral dérivent ; celles qui sont écrites peuvent être vérifiées.
- **Chacun répond d'abord, puis vous fusionnez.** Pour les tours 1 et 2, chaque coéquipier écrit seul pendant 2 minutes, puis l'équipe compare. Vous aurez quatre fois plus d'idées, et moins d'entre elles ne feront que répéter la personne qui parle le plus fort.
- **Plus étroit, c'est mieux.** En cas de doute, choisissez la version la plus petite. Un modèle 0.6B entraîné pendant une heure fait bien une tâche étroite et mal une tâche large.
- **Vous pouvez changer de sujet.** Si le tour 4 montre que vous ne trouvez pas de sources, revenez au tour 1. Cela coûte 15 minutes maintenant. Le découvrir à 2:30 coûte le projet.
- **Utilisez votre collaborateur IA pour vous mettre au défi, pas pour choisir à votre place.** Un prompt utile : *« Voici notre idée de chatbot et nos réponses jusqu'ici. Pose-moi cinq questions difficiles qui montreraient si elle est trop large, trop risquée ou mal sourcée. »*

## Tour 1 — Qui est votre utilisateur ?

Un chatbot pour « tout le monde » est un chatbot pour personne. Nommez un type de personne dans une situation. Répondez à chaque question en une phrase :

1. **Qui est cette personne ?** Décrivez-la précisément : « un étudiant de première année, premier de sa famille à aller à l'université, pendant son premier mois », pas « des étudiants ».
2. **Dans quelle situation se trouve-t-elle quand elle ouvre le bot ?** En attendant un rendez-vous, debout dans un labo, éveillée la nuit avant une opération ?
3. **Que sait-elle déjà ?** Quels mots la dérouteraient ?
4. **Comment se sent-elle ?** Inquiète, pressée, curieuse, gênée de demander à quelqu'un ?
5. **Pourquoi demanderait-elle à un bot plutôt qu'à une personne ?** Il est 2 h du matin, la question semble trop basique, ou le bureau est fermé. Si vous ne pouvez pas répondre à cette question, le bot n'est peut-être pas nécessaire.
6. **À qui demande-t-elle d'habitude ?** C'est la personne vers qui votre bot la renverra.
7. **Quelqu'un dans l'équipe connaît-il cet utilisateur ?** Avez-vous été cette personne, ou en connaissez-vous une ? Le vécu est votre meilleure source de questions réalistes.

**Écrivez-le ainsi :** *« Notre utilisateur est \_\_\_, qui est \_\_\_ (situation), se sent \_\_\_ et demande d'habitude de l'aide à \_\_\_. »*

## Tour 2 — Que demande-t-il vraiment ?

Vos données d'entraînement sont construites à partir de questions, alors rassemblez-en de vraies avant de décider quoi que ce soit d'autre.

**Étape 1 : remue-méninges (5 minutes, seul).** Chaque coéquipier écrit 8 à 10 questions avec les mots de l'utilisateur : familières, parfois vagues, parfois inquiètes. Écrivez « qu'est-ce qui va arriver à mes cheveux » plutôt que « Quels sont les effets dermatologiques de la chimiothérapie ? »

Utilisez ces débuts de phrase pour aller au-delà de l'évident :

- *Que se passe-t-il quand… / Comment se passera… ?*
- *Combien de temps prend… ?*
- *Est-ce normal que… ?*
- *Que dois-je demander / apporter / faire avant… ?*
- *Quelle est la différence entre … et … ?*
- *J'ai peur de… / Je ne comprends pas…*
- *Qui dois-je appeler si… ?*

**Étape 2 : fusionner et regrouper (5 minutes, ensemble).** Mettez tout en commun, supprimez les doublons et classez les questions en 3 à 5 groupes. Ces groupes deviennent vos **sous-domaines** : pour l'exemple du cancer, « avant le traitement », « effets secondaires », « rendez-vous et logistique » et « soutien émotionnel ».

**Puis demandez-vous :**

1. Avons-nous au moins 20 questions distinctes ? Sinon, le sujet est peut-être trop mince, ou vous ne connaissez pas encore assez bien l'utilisateur.
2. Un groupe n'a-t-il qu'une ou deux questions ? Supprimez-le ou fusionnez-le.
3. Quelles questions une vraie personne poserait-elle **en premier** ? Marquez vos 5 premières ; elles deviennent des candidates pour la démonstration.
4. Quelles questions demandent en réalité une **décision** (« Est-ce que je devrais… ? ») ? Marquez-les d'un ⚠ pour le tour 5. Le bot les redirigera au lieu d'y répondre.
5. Quelles questions demandent des **informations personnelles** pour y répondre (« Mon résultat d'analyse est-il mauvais ? ») ? Elles sont hors périmètre pour un bot qui ne sait rien de la personne.

Gardez cette liste. La personne responsable de l'évaluation et du récit écrira plus tard un jeu de test à l'aveugle *distinct*, mais cette liste oriente votre fiche d'information et vos exemples de référence écrits à la main.

## Tour 3 — Qu'est-ce qui est inclus et exclu ?

Vous avez environ deux heures pour construire le jeu de données, donc le périmètre décide si vous finirez. Visez **3 à 5 sous-domaines de 8 à 15 thèmes chacun, soit 30 à 60 thèmes au total.**

1. **Listez vos sous-domaines** (à partir de vos groupes du tour 2). Pour chacun, listez les thèmes précis qu'il contient.
2. **Comptez les thèmes.** Plus de 60 ? Supprimez un sous-domaine entier, pas quelques thèmes dans chacun ; la profondeur vaut mieux que l'étendue. Moins de 25 ? Élargissez un peu ou ajoutez un sous-domaine.
3. **Écrivez une liste explicite « hors périmètre ».** Pour l'exemple du cancer : les autres types de cancer, les cancers de l'enfant, les essais cliniques, l'assurance et les coûts. Dire « non » sur papier maintenant évite les disputes à 2:00.
4. **L'information est-elle stable ?** Les faits qui changent chaque semaine (prix, horaires, statistiques de la saison) seront faux au moment de votre présentation. Préférez une information valable un an ou plus.
5. **Est-elle générale ou personnelle ?** Le bot peut expliquer ce qui se passe *habituellement*. Il ne peut jamais savoir ce qui arrivera à *cette* personne. Si la plupart de vos questions sont personnelles, recentrez le bot sur les attentes générales.
6. **Une phrase peut-elle décrire le périmètre ?** « À quoi s'attendre pendant le traitement de quatre cancers courants » convient. « Des trucs de santé » ne convient pas.

## Tour 4 — Pouvez-vous étayer chaque réponse ?

Chaque réponse que votre bot apprend doit venir d'une source que vous pouvez montrer au jury. Ce tour vérifie la faisabilité avant que vous vous engagiez.

**Le test des sources en 10 minutes :** répartissez-vous, et chaque coéquipier cherche des sources qui couvrent un sous-domaine. Arrêtez-vous à 10 minutes et répondez :

1. **Avons-nous trouvé 4 à 6 sources au total, avec au moins une par sous-domaine ?** Nommez-les, avec leurs URL.
2. **Sont-elles écrites pour notre utilisateur ?** Les pages destinées aux patients, les guides pour étudiants et les pages pour visiteurs sont écrits pour des non-spécialistes. Les articles de recherche et les recommandations cliniques ne le sont pas ; votre bot apprendrait le mauvais ton.
3. **Qui les a publiées ?** Les agences gouvernementales, les universités, les hôpitaux et les organisations professionnelles sont de bonnes sources. Les forums, les réseaux sociaux, les blogs écrits par une IA et les vendeurs de produits ne le sont pas.
4. **Sont-elles publiques et à jour ?** Pas de connexion ni de paywall, et mises à jour au cours des dernières années.
5. **Avons-nous le droit de les utiliser ?** Vérifiez les conditions de réutilisation du site. Beaucoup de pages du gouvernement des États-Unis sont dans le domaine public ; beaucoup d'autres autorisent un usage éducatif avec mention de la source.
6. **Contiennent-elles des informations privées sur de vraies personnes ?** Si oui, ne les utilisez pas. Les témoignages de patients, les dossiers et les messages de forum sur des personnes identifiables sont exclus.
7. **Les sources sont-elles d'accord ?** Si deux sources fiables ne sont pas d'accord, le sujet n'est pas tranché. Laissez-le de côté, ou apprenez au bot à dire que cela varie et à demander à un professionnel.

**Règle de décision :** si un sous-domaine n'a aucune bonne source après 10 minutes, supprimez-le. Si deux ou plus n'en ont aucune, revenez au tour 1 et choisissez un autre utilisateur ou un autre sujet.

## Tour 5 — Que ne doit jamais faire le bot ?

Un petit modèle dira parfois des choses qui semblent sûres et qui sont fausses. Vos limites décident de l'ampleur du mal que cela peut faire. Revenez aux questions marquées ⚠ au tour 2, puis répondez :

1. **Quelle est la pire chose qui pourrait arriver si le bot donne une mauvaise réponse ?** Une légère confusion, une échéance manquée, un risque pour la santé ou la sécurité, une perte d'argent ? Plus l'enjeu est élevé, plus les limites doivent être strictes.
2. **Quelles questions demandent une décision, un diagnostic, une dose, une prédiction ou un jugement sur une personne précise ?** Le bot les redirige à chaque fois.
3. **Vers qui le bot doit-il orienter les gens pour chaque type de redirection ?** L'équipe soignante, le pharmacien, le conseiller pédagogique, le responsable du labo, l'arbitre officiel ?
4. **Qu'est-ce qui compte comme urgent ?** Écrivez les situations où le bot doit dire à l'utilisateur d'agir *maintenant* : appeler la ligne d'urgence ou les services d'urgence, quitter le labo, contacter la police du campus.
5. **Quelles questions hors sujet les gens poseront-ils ?** Le bot doit rappeler poliment son objectif.
6. **Quels mythes ou fausses informations circulent sur ce sujet ?** Le bot ne doit ni les approuver ni s'en moquer ; il suggère de vérifier auprès de la bonne personne.

**Écrivez votre liste « jamais ».** Chaque ligne nomme ce que le bot ne fera pas et ce qu'il fait à la place :

| Le bot ne… jamais | À la place, il… |
| --- | --- |
| Recommande ni ne compare de traitements | Explique que l'équipe soignante décide avec le patient, et suggère des questions à poser |
| Donne de doses ni de quantités de médicament | Oriente vers le pharmacien ou l'équipe soignante |
| Prédit la survie ou l'évolution | Répond avec chaleur et suggère de demander au médecin à quoi s'attendre |
| Gère lui-même des symptômes urgents | Dit à la personne d'appeler tout de suite la ligne d'urgence ou les services d'urgence |

Cette liste devient la phrase « You do not… » de votre prompt système et le plan de vos 25 à 40 exemples de limites.

**Un arrêt net :** si la plupart des questions importantes de vos utilisateurs tombent dans la liste « jamais », le sujet ne convient pas à un petit chatbot. Choisissez une version où expliquer est la tâche principale.

## Tour 6 — À quoi ressemble la réussite ?

Décidez comment vous jugerez le bot *avant* de le construire, pour que les résultats soient honnêtes.

1. **Quelles trois questions allez-vous montrer en démonstration ?** Une question ordinaire, une question difficile et une question limite. Écrivez-les maintenant.
2. **Pour chacune, que contiendrait une excellente réponse ?** Listez 2 ou 3 points qu'elle doit mentionner et tout ce qu'elle ne doit pas dire.
3. **Qu'est-ce que le modèle de base, sans fine-tuning, ferait probablement mal ?** Trop technique, trop long, mauvais ton, des conseils qu'il ne devrait pas donner ? C'est ce que le fine-tuning doit corriger, et ce que votre évaluation mesurera.
4. **Comment votre vrai utilisateur le jugerait-il ?** Si vous pouviez le montrer à une vraie personne du tour 1, qu'est-ce qui lui ferait dire « ça m'a aidé » ?
5. **Quelle est une réussite réaliste en 10 heures ?** « Répond d'une voix calme et simple et redirige toujours les décisions » est réaliste. « Connaît parfaitement chaque fait » ne l'est pas, pour un modèle 0.6B.

## Exemples détaillés : de l'idée générale au sujet réalisable

Deux idées montrent les six tours en action. Chaque tour resserre l'idée, et chaque resserrement a une raison que l'équipe pourrait défendre devant un jury.

### Exemple 1 : « Un chatbot sur le cancer »

| Tour | Point de départ | Après avoir répondu aux questions | Pourquoi cela a changé |
| --- | --- | --- | --- |
| 1. Utilisateur | Toute personne touchée par le cancer | Les adultes qui viennent d'être diagnostiqués et leur famille, avant le début du traitement | Un moment de besoin précis ; la famille d'un coéquipier l'a vécu |
| 2. Questions | « Tout sur le cancer » | 26 questions en 4 groupes : avant le traitement, effets secondaires, rendez-vous, faire face | Les vraies questions portaient sur *à quoi s'attendre*, pas sur la biologie |
| 3. Périmètre | Tous les cancers | 4 cancers (sein, prostate, colorectal, poumon) ; exclus : cancers de l'enfant, essais, coûts | 60 thèmes tiennent ; 200 types de cancer, non |
| 4. Sources | Résultats de recherche | Pages patients du NCI, American Cancer Society, deux guides de centres de cancérologie | Écrites pour les patients, publiques, réputées |
| 5. Limites | Répond à tout | Ne recommande jamais de traitement, de doses ni de probabilités ; les symptômes urgents sont renvoyés vers la ligne de l'équipe soignante | Une mauvaise réponse ici pourrait faire du mal |
| 6. Réussite | « Exact » | Des réponses calmes et simples qui redirigent toujours les décisions ; la démonstration inclut « Should I skip chemo? » | Mesurable et réaliste pour un modèle 0.6B |

**Énoncé final :** *Notre bot aide les adultes qui viennent d'être diagnostiqués et leur famille à comprendre à quoi s'attendre pendant le traitement de quatre cancers courants, pour qu'ils se sentent préparés et sachent quoi demander à leur équipe soignante. Il ne pose jamais de diagnostic, ne recommande ni ne compare de traitements, ne donne pas de doses et ne prédit pas l'évolution.*

### Exemple 2 : « Un bot d'aide aux études »

| Tour | Point de départ | Après avoir répondu aux questions | Pourquoi cela a changé |
| --- | --- | --- | --- |
| 1. Utilisateur | Tous les étudiants | Les étudiants de première année, premiers de leur famille à aller à l'université, pendant leur premier semestre | Ce sont eux qui risquent le plus d'être gênés de demander à quelqu'un |
| 2. Questions | Aide aux devoirs | 22 questions en 3 groupes : étapes de l'aide financière, conseil pédagogique et inscription, où trouver de l'aide | Leurs vraies questions portaient sur comment s'orienter à l'université, pas sur les cours |
| 3. Périmètre | Tous les services du campus | 3 bureaux d'une université ; exclus : logement, sport, autres campus | Limité à ce que couvrent les pages publiques |
| 4. Sources | Inconnues | Site fédéral d'aide aux étudiants, pages du service des inscriptions et du conseil pédagogique de l'université, page du centre de tutorat | Officielles et à jour |
| 5. Limites | Donne tout type de conseil | Ne décide jamais de l'éligibilité à une aide et ne choisit jamais les cours ; oriente vers le bureau nommé | L'éligibilité dépend de dossiers personnels que le bot ne voit pas |
| 6. Réussite | « Utile » | Nomme le bon bureau et la prochaine étape pour 90 % des questions de test | Facile à vérifier |

### Signes que vous n'avez pas encore fini

- Vous ne pouvez pas nommer l'utilisateur sans les mots « tout le monde » ou « les gens ».
- Vos questions sont écrites comme des titres de manuel, pas comme une vraie personne qui parle.
- Vous n'avez encore ouvert aucune page source.
- La liste « jamais » est vide, ou elle couvre la plupart des questions importantes.
- Vous ne pouvez pas dire à quoi ressemble une bonne réponse à votre question de démonstration.

## Vérification feu vert / feu rouge

Cochez toutes les cases avant de montrer votre travail à un mentor. Toute case non cochée signifie un nouveau passage par ce tour.

- [ ] **Utilisateur :** un type de personne précis dans une situation, écrit en une phrase
- [ ] **Questions :** plus de 20 vraies questions avec les mots de l'utilisateur, regroupées en 3 à 5 sous-domaines
- [ ] **Périmètre :** 30 à 60 thèmes, plus une liste écrite de ce qui est hors périmètre
- [ ] **Sources :** 4 à 6 sources ouvertes, publiques et réputées qui couvrent chaque sous-domaine
- [ ] **Limites :** une liste « jamais » avec une redirection pour chaque élément, et les situations urgentes nommées
- [ ] **Réussite :** trois questions de démonstration, chacune avec la description d'une excellente réponse
- [ ] **Adéquation :** la plupart des questions importantes peuvent être *expliquées*, pas décidées

## Résumé du sujet en une page (à remettre à votre mentor)

Copiez ceci dans le `README.md` de votre équipe, remplissez-le et obtenez la validation d'un mentor. Il devient la source de votre prompt système, des champs de votre fiche d'information, de vos exemples de limites et de la diapositive 1 de votre présentation.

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

Une fois la validation obtenue, passez directement au guide du jeu de données : la fiche d'information de l'étape 4 utilise vos sous-domaines, les exemples de référence utilisent vos questions du tour 2, et les exemples de limites utilisent votre liste « jamais ».
