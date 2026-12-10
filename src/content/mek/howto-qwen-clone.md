1. Open [jupyter.tacc.cloud](https://jupyter.tacc.cloud) an sign in wid yu TACC account.
2. Inna di file browser pon di lef, open di folder weh yu keep yu work fi dis week.
3. Open a terminal: click di blue **+** button over di file browser, den click **Terminal** under **Other**. Yu can use **File → New → Terminal** too. A new tab open wid a command prompt weh end inna `$`.
4. Check wich folder di terminal deh inna. Di prompt show it, fi example `~/work/bigdata$`. Fi move inna yu work folder, type `cd` an di folder path, den press Enter:

```bash
cd ~/work
```

5. Copy di command below, paste it inna di terminal, an press Enter:

```bash
git clone https://huggingface.co/Qwen/Qwen3-0.6B
```

6. Wait till di prompt come back. A **Qwen3-0.6B** folder show up inna di file browser. Click di refresh button over di file browser if yu no see it. Pick any picture below fi see it full size.

![Di JupyterLab terminal afta git clone https://huggingface.co/Qwen/Qwen3-0.6B inna di work/bigdata folder. Di output end wid Resolving deltas: 100%, done, an di file browser show di new Qwen3-0.6B folder.](materials/day3/qwen-step-clone.png "Afta `git clone`, di terminal end wid “Resolving deltas: 100%, done.” an di **Qwen3-0.6B** folder show up inna di file browser pon di lef.")

Di clone quick because it no have di big file dem yet. Pon dis server, `git clone` save likkle placeholder fi `model.safetensors` (di model weight dem) an `tokenizer.json`. Step 7 to 9 download di real file dem.

7. Install di Hugging Face download module. If yu see a warning seh di pip cache "is not owned or is not writable", yu can ignore it:

```bash
pip install huggingface_hub
```

![A JupyterLab terminal afta pip install huggingface_hub. A yellow warning seh di pip cache directory no writable, den pip install to di user folder an end wid Successfully installed huggingface_hub-2.6.0.](materials/day3/qwen-step-pip.png "Afta `pip install huggingface_hub`, di yellow WARNING bout di pip cache a normal. Di last line, “Successfully installed huggingface_hub-2.6.0”, mean seh it work. If it did install aready, yu wi see “Requirement already satisfied” instead.")

8. Stay inna di folder weh **hold** Qwen3-0.6B, no inside it. If yu prompt end inna `Qwen3-0.6B$`, run `cd ..` first. Den copy di whole line below, paste it, an press Enter. Di download a bout 1.5 GB an it tek a minute or two. It done wen di progress bar reach bout 1.52 GB an di prompt come back:

```bash
HF_HOME=~/work/.hf-cache python -c "from huggingface_hub import snapshot_download; snapshot_download('Qwen/Qwen3-0.6B', local_dir='Qwen3-0.6B')"
```

Keep di `HF_HOME=~/work/.hf-cache` part at di start: di default download cache inna yu home directory a read-only pon dis server, an widout it di download stop wid "Permission denied". If yu see a warning bout "unauthenticated requests" or HF_TOKEN, yu can ignore it.

![A JupyterLab terminal afta di HF_HOME download command. A warning bout unauthenticated requests an HF_TOKEN show up, den Fetching 10 files: 100%, Download complete, an Reconstruction complete: 100%, 1.52GB / 1.52GB.](materials/day3/qwen-step-download.png "Afta di download command, ignore di warning bout HF_TOKEN. “Fetching 10 files: 100%” an “Reconstruction complete: 100%” at 1.52GB / 1.52GB mean seh di real model file dem deh inna place.")

9. Check di download:

```bash
ls -lh Qwen3-0.6B
```

Yu shoulda see `config.json`, `generation_config.json`, `LICENSE`, `merges.txt`, `model.safetensors`, `README.md`, `tokenizer_config.json`, `tokenizer.json` an `vocab.json`. `model.safetensors` shoulda be bout **1.5 GB** an `tokenizer.json` bout **11 MB**. If dem still a only a few hundred byte, run step 8 again an check seh yu copy di whole line.

![A JupyterLab terminal afta ls -lh Qwen3-0.6B. Di total a 1.5G, model.safetensors a 1.5G an tokenizer.json a 11M, togedda wid config.json, generation_config.json, LICENSE, merges.txt, README.md, tokenizer_config.json an vocab.json.](materials/day3/qwen-step-check.png "Afta `ls -lh Qwen3-0.6B`, di total a 1.5G. Check seh `model.safetensors` a 1.5G an `tokenizer.json` a 11M. If any a dem a only a few hundred byte, run step 8 again.")
