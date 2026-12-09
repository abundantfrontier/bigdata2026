1. Open [jupyter.tacc.cloud](https://jupyter.tacc.cloud) and sign in with your TACC account.
2. In the file browser on the left, open the folder where you keep your work for this week.
3. Open a terminal: click the blue **+** button above the file browser, then click **Terminal** under **Other**. You can also use **File → New → Terminal**. A new tab opens with a command prompt that ends in `$`.
4. Check which folder the terminal is in. The prompt shows it, for example `~/work/bigdata$`. To move into your work folder, type `cd` and the folder path, then press Enter:

```bash
cd ~/work
```

5. Copy the command below, paste it into the terminal, and press Enter:

```bash
git clone https://huggingface.co/Qwen/Qwen3-0.6B
```

6. Wait until the prompt comes back. A **Qwen3-0.6B** folder appears in the file browser. Click the refresh button above the file browser if you don't see it. Select any picture below to see it full size.

![The JupyterLab terminal after git clone https://huggingface.co/Qwen/Qwen3-0.6B in the work/bigdata folder. The output ends with Resolving deltas: 100%, done, and the file browser shows the new Qwen3-0.6B folder.](materials/day3/qwen-step-clone.png "After `git clone`, the terminal ends with “Resolving deltas: 100%, done.” and the **Qwen3-0.6B** folder appears in the file browser on the left.")

The clone is quick because it doesn't include the large files yet. On this server, `git clone` saves small placeholders for `model.safetensors` (the model's weights) and `tokenizer.json`. Steps 7 to 9 download the real files.

7. Install the Hugging Face download module. A warning that the pip cache "is not owned or is not writable" is fine to ignore:

```bash
pip install huggingface_hub
```

![A JupyterLab terminal after pip install huggingface_hub. A yellow warning says the pip cache directory is not writable, then pip installs to the user folder and ends with Successfully installed huggingface_hub-2.6.0.](materials/day3/qwen-step-pip.png "After `pip install huggingface_hub`, the yellow WARNING about the pip cache is expected. The last line, “Successfully installed huggingface_hub-2.6.0”, means it worked. If it was already installed, you'll see “Requirement already satisfied” instead.")

8. Stay in the folder that **holds** Qwen3-0.6B, not inside it. If your prompt ends in `Qwen3-0.6B$`, run `cd ..` first. Then copy the whole line below, paste it, and press Enter. The download is about 1.5 GB and takes a minute or two. It's done when the progress bar reaches about 1.52 GB and the prompt comes back:

```bash
HF_HOME=~/work/.hf-cache python -c "from huggingface_hub import snapshot_download; snapshot_download('Qwen/Qwen3-0.6B', local_dir='Qwen3-0.6B')"
```

Keep the `HF_HOME=~/work/.hf-cache` part at the start: the default download cache in your home directory is read-only on this server, and without it the download stops with "Permission denied". A warning about "unauthenticated requests" or HF_TOKEN is fine to ignore.

![A JupyterLab terminal after the HF_HOME download command. A warning about unauthenticated requests and HF_TOKEN appears, then Fetching 10 files: 100%, Download complete, and Reconstruction complete: 100%, 1.52GB / 1.52GB.](materials/day3/qwen-step-download.png "After the download command, ignore the warning about HF_TOKEN. “Fetching 10 files: 100%” and “Reconstruction complete: 100%” at 1.52GB / 1.52GB mean the real model files are in place.")

9. Check the download:

```bash
ls -lh Qwen3-0.6B
```

You should see `config.json`, `generation_config.json`, `LICENSE`, `merges.txt`, `model.safetensors`, `README.md`, `tokenizer_config.json`, `tokenizer.json` and `vocab.json`. `model.safetensors` should be about **1.5 GB** and `tokenizer.json` about **11 MB**. If they're still only a few hundred bytes, run step 8 again and check that you copied the whole line.

![A JupyterLab terminal after ls -lh Qwen3-0.6B. The total is 1.5G, model.safetensors is 1.5G and tokenizer.json is 11M, along with config.json, generation_config.json, LICENSE, merges.txt, README.md, tokenizer_config.json and vocab.json.](materials/day3/qwen-step-check.png "After `ls -lh Qwen3-0.6B`, the total is 1.5G. Check that `model.safetensors` is 1.5G and `tokenizer.json` is 11M. If either is only a few hundred bytes, run step 8 again.")
