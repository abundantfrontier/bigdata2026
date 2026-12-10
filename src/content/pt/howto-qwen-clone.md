1. Abra o [jupyter.tacc.cloud](https://jupyter.tacc.cloud) e entre com sua conta do TACC.
2. No navegador de arquivos à esquerda, abra a pasta onde você guarda seu trabalho desta semana.
3. Abra um terminal: clique no botão azul **+** acima do navegador de arquivos e depois em **Terminal**, em **Other**. Você também pode usar **File → New → Terminal**. Uma nova aba se abre com um prompt de comando que termina em `$`.
4. Verifique em qual pasta o terminal está. O prompt mostra isso, por exemplo `~/work/bigdata$`. Para ir até sua pasta de trabalho, digite `cd` e o caminho da pasta e pressione Enter:

```bash
cd ~/work
```

5. Copie o comando abaixo, cole-o no terminal e pressione Enter:

```bash
git clone https://huggingface.co/Qwen/Qwen3-0.6B
```

6. Espere até o prompt voltar. Uma pasta **Qwen3-0.6B** aparece no navegador de arquivos. Clique no botão de atualizar acima do navegador de arquivos se não a vir. Selecione qualquer imagem abaixo para vê-la em tamanho real.

![O terminal do JupyterLab depois de git clone https://huggingface.co/Qwen/Qwen3-0.6B na pasta work/bigdata. A saída termina com Resolving deltas: 100%, done, e o navegador de arquivos mostra a nova pasta Qwen3-0.6B.](materials/day3/qwen-step-clone.png "Depois do `git clone`, o terminal termina com “Resolving deltas: 100%, done.” e a pasta **Qwen3-0.6B** aparece no navegador de arquivos à esquerda.")

A clonagem é rápida porque ainda não inclui os arquivos grandes. Neste servidor, o `git clone` salva pequenos marcadores no lugar de `model.safetensors` (os pesos do modelo) e de `tokenizer.json`. Os passos 7 a 9 baixam os arquivos reais.

7. Instale o módulo de download do Hugging Face. Um aviso de que o cache do pip "is not owned or is not writable" pode ser ignorado:

```bash
pip install huggingface_hub
```

![Um terminal do JupyterLab depois de pip install huggingface_hub. Um aviso amarelo diz que o diretório de cache do pip não tem permissão de escrita; depois o pip instala na pasta do usuário e termina com Successfully installed huggingface_hub-2.6.0.](materials/day3/qwen-step-pip.png "Depois do `pip install huggingface_hub`, o WARNING amarelo sobre o cache do pip é esperado. A última linha, “Successfully installed huggingface_hub-2.6.0”, significa que funcionou. Se ele já estava instalado, você verá “Requirement already satisfied”.")

8. Fique na pasta que **contém** a Qwen3-0.6B, não dentro dela. Se o seu prompt termina em `Qwen3-0.6B$`, execute `cd ..` primeiro. Depois copie a linha inteira abaixo, cole-a e pressione Enter. O download tem cerca de 1,5 GB e leva um ou dois minutos. Ele termina quando a barra de progresso chega a cerca de 1,52 GB e o prompt volta:

```bash
HF_HOME=~/work/.hf-cache python -c "from huggingface_hub import snapshot_download; snapshot_download('Qwen/Qwen3-0.6B', local_dir='Qwen3-0.6B')"
```

Mantenha a parte `HF_HOME=~/work/.hf-cache` no início: o cache de download padrão no seu diretório pessoal é somente leitura neste servidor e, sem ela, o download para com "Permission denied". Um aviso sobre "unauthenticated requests" ou HF_TOKEN pode ser ignorado.

![Um terminal do JupyterLab depois do comando de download com HF_HOME. Aparece um aviso sobre requisições não autenticadas e HF_TOKEN; depois, Fetching 10 files: 100%, Download complete e Reconstruction complete: 100%, 1.52GB / 1.52GB.](materials/day3/qwen-step-download.png "Depois do comando de download, ignore o aviso sobre HF_TOKEN. “Fetching 10 files: 100%” e “Reconstruction complete: 100%” em 1.52GB / 1.52GB significam que os arquivos reais do modelo estão no lugar.")

9. Verifique o download:

```bash
ls -lh Qwen3-0.6B
```

Você deve ver `config.json`, `generation_config.json`, `LICENSE`, `merges.txt`, `model.safetensors`, `README.md`, `tokenizer_config.json`, `tokenizer.json` e `vocab.json`. `model.safetensors` deve ter cerca de **1,5 GB** e `tokenizer.json` cerca de **11 MB**. Se eles ainda tiverem só algumas centenas de bytes, execute o passo 8 de novo e verifique se você copiou a linha inteira.

![Um terminal do JupyterLab depois de ls -lh Qwen3-0.6B. O total é 1.5G, model.safetensors tem 1.5G e tokenizer.json tem 11M, junto com config.json, generation_config.json, LICENSE, merges.txt, README.md, tokenizer_config.json e vocab.json.](materials/day3/qwen-step-check.png "Depois do `ls -lh Qwen3-0.6B`, o total é 1.5G. Verifique se `model.safetensors` tem 1.5G e `tokenizer.json` tem 11M. Se algum deles tiver só algumas centenas de bytes, execute o passo 8 de novo.")
