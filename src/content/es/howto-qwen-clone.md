1. Abre [jupyter.tacc.cloud](https://jupyter.tacc.cloud) e inicia sesión con tu cuenta de TACC.
2. En el explorador de archivos de la izquierda, abre la carpeta donde guardas tu trabajo de esta semana.
3. Abre una terminal: haz clic en el botón azul **+** que está arriba del explorador de archivos y luego haz clic en **Terminal**, debajo de **Other**. También puedes usar **File → New → Terminal**. Se abre una pestaña nueva con una línea de comandos que termina en `$`.
4. Revisa en qué carpeta está la terminal. La línea de comandos lo muestra, por ejemplo `~/work/bigdata$`. Para moverte a tu carpeta de trabajo, escribe `cd` y la ruta de la carpeta, y luego presiona Enter:

```bash
cd ~/work
```

5. Copia el comando de abajo, pégalo en la terminal y presiona Enter:

```bash
git clone https://huggingface.co/Qwen/Qwen3-0.6B
```

6. Espera hasta que vuelva a aparecer la línea de comandos. En el explorador de archivos aparece una carpeta **Qwen3-0.6B**. Si no la ves, haz clic en el botón de actualizar que está arriba del explorador de archivos. Selecciona cualquier imagen de abajo para verla en tamaño completo.

![La terminal de JupyterLab después de git clone https://huggingface.co/Qwen/Qwen3-0.6B en la carpeta work/bigdata. La salida termina con Resolving deltas: 100%, done, y el explorador de archivos muestra la nueva carpeta Qwen3-0.6B.](materials/day3/qwen-step-clone.png "Después de `git clone`, la terminal termina con “Resolving deltas: 100%, done.” y la carpeta **Qwen3-0.6B** aparece en el explorador de archivos de la izquierda.")

La clonación es rápida porque todavía no incluye los archivos grandes. En este servidor, `git clone` guarda pequeños marcadores de posición para `model.safetensors` (los pesos del modelo) y `tokenizer.json`. Los pasos 7 a 9 descargan los archivos reales.

7. Instala el módulo de descargas de Hugging Face. Puedes ignorar una advertencia que dice que la caché de pip "is not owned or is not writable":

```bash
pip install huggingface_hub
```

![Una terminal de JupyterLab después de pip install huggingface_hub. Una advertencia amarilla dice que no se puede escribir en el directorio de caché de pip; luego pip instala en la carpeta del usuario y termina con Successfully installed huggingface_hub-2.6.0.](materials/day3/qwen-step-pip.png "Después de `pip install huggingface_hub`, la advertencia amarilla (WARNING) sobre la caché de pip es normal. La última línea, “Successfully installed huggingface_hub-2.6.0”, significa que funcionó. Si ya estaba instalado, verás “Requirement already satisfied” en su lugar.")

8. Quédate en la carpeta que **contiene** Qwen3-0.6B, no dentro de ella. Si tu línea de comandos termina en `Qwen3-0.6B$`, ejecuta primero `cd ..`. Luego copia la línea completa de abajo, pégala y presiona Enter. La descarga pesa unos 1.5 GB y tarda uno o dos minutos. Termina cuando la barra de progreso llega a unos 1.52 GB y vuelve a aparecer la línea de comandos:

```bash
HF_HOME=~/work/.hf-cache python -c "from huggingface_hub import snapshot_download; snapshot_download('Qwen/Qwen3-0.6B', local_dir='Qwen3-0.6B')"
```

Deja la parte `HF_HOME=~/work/.hf-cache` al inicio: en este servidor, la caché de descargas predeterminada de tu directorio personal es de solo lectura, y sin esa parte la descarga se detiene con "Permission denied". Puedes ignorar una advertencia sobre "unauthenticated requests" o HF_TOKEN.

![Una terminal de JupyterLab después del comando de descarga con HF_HOME. Aparece una advertencia sobre solicitudes no autenticadas y HF_TOKEN; luego Fetching 10 files: 100%, Download complete y Reconstruction complete: 100%, 1.52GB / 1.52GB.](materials/day3/qwen-step-download.png "Después del comando de descarga, ignora la advertencia sobre HF_TOKEN. “Fetching 10 files: 100%” y “Reconstruction complete: 100%” en 1.52GB / 1.52GB significan que los archivos reales del modelo ya están en su lugar.")

9. Revisa la descarga:

```bash
ls -lh Qwen3-0.6B
```

Deberías ver `config.json`, `generation_config.json`, `LICENSE`, `merges.txt`, `model.safetensors`, `README.md`, `tokenizer_config.json`, `tokenizer.json` y `vocab.json`. `model.safetensors` debería pesar unos **1.5 GB** y `tokenizer.json` unos **11 MB**. Si todavía pesan solo unos cientos de bytes, ejecuta de nuevo el paso 8 y revisa que copiaste la línea completa.

![Una terminal de JupyterLab después de ls -lh Qwen3-0.6B. El total es 1.5G, model.safetensors pesa 1.5G y tokenizer.json pesa 11M, junto con config.json, generation_config.json, LICENSE, merges.txt, README.md, tokenizer_config.json y vocab.json.](materials/day3/qwen-step-check.png "Después de `ls -lh Qwen3-0.6B`, el total es 1.5G. Revisa que `model.safetensors` pese 1.5G y `tokenizer.json` pese 11M. Si alguno pesa solo unos cientos de bytes, ejecuta de nuevo el paso 8.")
