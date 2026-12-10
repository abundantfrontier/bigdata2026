1. Ouvrez [jupyter.tacc.cloud](https://jupyter.tacc.cloud) et connectez-vous avec votre compte TACC.
2. Dans le navigateur de fichiers à gauche, ouvrez le dossier où vous gardez votre travail de la semaine.
3. Ouvrez un terminal : cliquez sur le bouton bleu **+** au-dessus du navigateur de fichiers, puis cliquez sur **Terminal** sous **Other**. Vous pouvez aussi utiliser **File → New → Terminal**. Un nouvel onglet s'ouvre avec une invite de commande qui se termine par `$`.
4. Vérifiez dans quel dossier se trouve le terminal. L'invite l'indique, par exemple `~/work/bigdata$`. Pour aller dans votre dossier de travail, tapez `cd` suivi du chemin du dossier, puis appuyez sur Entrée :

```bash
cd ~/work
```

5. Copiez la commande ci-dessous, collez-la dans le terminal et appuyez sur Entrée :

```bash
git clone https://huggingface.co/Qwen/Qwen3-0.6B
```

6. Attendez que l'invite réapparaisse. Un dossier **Qwen3-0.6B** apparaît dans le navigateur de fichiers. Cliquez sur le bouton d'actualisation au-dessus du navigateur de fichiers si vous ne le voyez pas. Sélectionnez une image ci-dessous pour l'afficher en taille réelle.

![Le terminal JupyterLab après git clone https://huggingface.co/Qwen/Qwen3-0.6B dans le dossier work/bigdata. La sortie se termine par Resolving deltas: 100%, done, et le navigateur de fichiers affiche le nouveau dossier Qwen3-0.6B.](materials/day3/qwen-step-clone.png "Après `git clone`, le terminal se termine par « Resolving deltas: 100%, done. » et le dossier **Qwen3-0.6B** apparaît dans le navigateur de fichiers à gauche.")

Le clonage est rapide parce qu'il n'inclut pas encore les gros fichiers. Sur ce serveur, `git clone` enregistre de petits fichiers provisoires pour `model.safetensors` (les poids du modèle) et `tokenizer.json`. Les étapes 7 à 9 téléchargent les vrais fichiers.

7. Installez le module de téléchargement de Hugging Face. Vous pouvez ignorer un avertissement indiquant que le cache de pip « is not owned or is not writable » :

```bash
pip install huggingface_hub
```

![Un terminal JupyterLab après pip install huggingface_hub. Un avertissement jaune indique que le dossier de cache de pip n'est pas accessible en écriture, puis pip installe dans le dossier de l'utilisateur et se termine par Successfully installed huggingface_hub-2.6.0.](materials/day3/qwen-step-pip.png "Après `pip install huggingface_hub`, le WARNING jaune sur le cache de pip est normal. La dernière ligne, « Successfully installed huggingface_hub-2.6.0 », signifie que l'installation a réussi. Si le module était déjà installé, vous verrez plutôt « Requirement already satisfied ».")

8. Restez dans le dossier qui **contient** Qwen3-0.6B, pas à l'intérieur. Si votre invite se termine par `Qwen3-0.6B$`, exécutez d'abord `cd ..`. Copiez ensuite toute la ligne ci-dessous, collez-la et appuyez sur Entrée. Le téléchargement fait environ 1,5 Go et prend une minute ou deux. Il est terminé quand la barre de progression atteint environ 1,52 Go et que l'invite réapparaît :

```bash
HF_HOME=~/work/.hf-cache python -c "from huggingface_hub import snapshot_download; snapshot_download('Qwen/Qwen3-0.6B', local_dir='Qwen3-0.6B')"
```

Gardez la partie `HF_HOME=~/work/.hf-cache` au début : le cache de téléchargement par défaut de votre dossier personnel est en lecture seule sur ce serveur, et sans elle le téléchargement s'arrête avec « Permission denied ». Vous pouvez ignorer un avertissement sur les « unauthenticated requests » ou sur HF_TOKEN.

![Un terminal JupyterLab après la commande de téléchargement avec HF_HOME. Un avertissement sur les requêtes non authentifiées et HF_TOKEN apparaît, puis Fetching 10 files: 100%, Download complete et Reconstruction complete: 100%, 1.52GB / 1.52GB.](materials/day3/qwen-step-download.png "Après la commande de téléchargement, ignorez l'avertissement sur HF_TOKEN. « Fetching 10 files: 100% » et « Reconstruction complete: 100% » à 1.52GB / 1.52GB signifient que les vrais fichiers du modèle sont en place.")

9. Vérifiez le téléchargement :

```bash
ls -lh Qwen3-0.6B
```

Vous devriez voir `config.json`, `generation_config.json`, `LICENSE`, `merges.txt`, `model.safetensors`, `README.md`, `tokenizer_config.json`, `tokenizer.json` et `vocab.json`. `model.safetensors` doit faire environ **1,5 Go** et `tokenizer.json` environ **11 Mo**. S'ils ne font encore que quelques centaines d'octets, refaites l'étape 8 et vérifiez que vous avez bien copié toute la ligne.

![Un terminal JupyterLab après ls -lh Qwen3-0.6B. Le total est de 1.5G, model.safetensors fait 1.5G et tokenizer.json fait 11M, avec config.json, generation_config.json, LICENSE, merges.txt, README.md, tokenizer_config.json et vocab.json.](materials/day3/qwen-step-check.png "Après `ls -lh Qwen3-0.6B`, le total est de 1.5G. Vérifiez que `model.safetensors` fait 1.5G et `tokenizer.json` 11M. Si l'un des deux ne fait que quelques centaines d'octets, refaites l'étape 8.")
