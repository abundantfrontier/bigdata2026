# Apps Script backend: deploy steps

The backend is one file, `Code.gs`. It runs as **jeaime@omnibond.com** and does three jobs:

1. Saves survey answers to a Google Sheet (`POST`).
2. Lists the slide decks in the shared Drive folder (`?action=materials`).
3. Returns **combined** survey results for the presenter page (`?action=results&key=…`). It never returns single rows or code words.

It can also **create the Google Form** for the start-of-week survey (`createPreSurveyForm`).

Plan on about 15 minutes.

---

## 1. Create the Sheet and the script

1. Sign in to Google as **jeaime@omnibond.com**.
2. Create a new Google Sheet in **My Drive**. Name it `CRBDS 2026 Survey Responses`. Do not share it.
3. In the Sheet, open **Extensions → Apps Script**.
4. Delete the sample code. Paste all of `Code.gs` from this folder.
5. Name the project `CRBDS 2026 backend` (top left). Click **Save** (disk icon).

## 2. Add the settings (Script Properties)

1. In the Apps Script editor, click **Project Settings** (gear icon, left side).
2. Scroll to **Script Properties** → **Add script property**. Add these:

| Property | Value |
|---|---|
| `RESULTS_KEY` | A long random string, for example from a password generator. Keep it private. |
| `FOLDER_ID` | `1WlQJhMg-AAdW2HFim64l_T97ecB3dejd` |
| `SESSION_TAG` | Optional. A short word, for example `cr26`. If you set it, survey links and QR codes must include `&session=cr26`. |
| `PDF_FOLDER_ID` | Optional. Only for the PDF fallback (section 7). |

3. Click **Save script properties**.

## 3. Authorize and test

1. Go back to the **Editor** (`<>` icon).
2. In the function menu at the top, choose **`testSetup`** and click **Run**.
3. Google asks for permission. Click **Review permissions** and choose the Omnibond account. If you see "Google hasn't verified this app", click **Advanced → Go to CRBDS 2026 backend**. Then click **Allow**.
4. Read the **Execution log**. It should list the survey forms and the number of decks found.
   - If it says `Decks found: 0` or shows an error about the folder, the account cannot see the shared drive folder.

## 4. (Optional) Create the Google Form for the start-of-week survey

1. Choose **`createPreSurveyForm`** in the function menu and click **Run**. Allow the new Forms permission if asked.
2. The log shows two links:
   - **Respond link.** Send it to Claude, or put it in `src/data/survey.json` → `forms.pre.googleFormUrl`. The site's `#/survey?form=pre` link and its QR code then open this form.
   - **Edit link.** Use it to check the form.
3. Open the edit link → **Settings → Responses**. Make sure **"Restrict to users in Omnibond and its trusted organizations"** is **off**. Otherwise students cannot answer.
4. Answers go to a new tab in this Sheet.
5. Each run makes a **new** form. When the questions change, update `survey.json`, push, wait for the site to deploy, and run it again.

## 4b. Create the Google Form for hackathon deliverables

1. Paste the latest `Code.gs` into the editor and click **Save**.
2. Choose **`createDeliverablesForm`** in the function menu and click **Run**.
3. Send the **Respond link** to Claude, or put it in `src/data/survey.json` → `forms.deliverables.googleFormUrl`. The Survey page and Friday's materials show the form once that link is set.
4. As in section 4, open the edit link → **Settings → Responses** and make sure **"Restrict to users in Omnibond and its trusted organizations"** is **off**.
5. Answers go to a new tab in this Sheet. They include names and emails, so don't share the Sheet.

## 5. Deploy the web app

1. Click **Deploy → New deployment**.
2. Click the gear next to "Select type" → **Web app**.
3. Fill in:
   - Description: `v1`
   - **Execute as: Me (jeaime@omnibond.com)**
   - **Who has access: Anyone**
4. Click **Deploy**. Allow permissions again if asked.
5. Copy the **Web app URL**. It ends in `/exec`.
6. Send the URL to Claude, or put it in `src/data/event.json` → `appsScriptUrl` and push to `main`.

**If "Anyone" is not in the list** (only "Anyone within Omnibond"), the Workspace admin blocks public web apps. Stop and tell Claude. The survey cannot be saved from student phones with that setting.

**Later code changes:** use **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy**. The URL stays the same. "New deployment" would make a new URL.

## 6. Two-minute smoke test

Use a **private/incognito window**, so you are not signed in.

1. Open `<WEB_APP_URL>?action=materials`. You should see `{"ok":true,...}` and your decks.
   - If you see a Google sign-in page, "Who has access" is not "Anyone".
2. Send a test answer from a terminal. Replace the URL, and the session tag if you set one:

   ```sh
   curl -L -H 'Content-Type: text/plain' \
     -d '{"form":"pulse","session":"cr26","day":1,"deviceId":"smoke-test-1","answers":{"pace":"Just right"}}' \
     '<WEB_APP_URL>'
   ```

   You should get `{"ok":true}`, and a row appears in the `responses_pulse` tab. Sending it again returns `{"ok":false,"error":"duplicate"}`. That means the throttle works.
3. Check results: `<WEB_APP_URL>?action=results&key=<RESULTS_KEY>&form=pulse&day=1`
4. Delete the test row from the Sheet.

## 7. Fallback: PDF copies for students

Students might not be able to open files in the shared drive. On Dec 6, 2026 the folder link asked for sign-in. If so:

1. Create a normal folder in **My Drive**, for example `CRBDS 2026 slides (PDF)`.
2. Share it: **General access → Anyone with the link → Viewer**. If your Workspace does not allow this, tell Claude.
3. Put its ID (the last part of the folder URL) in the `PDF_FOLDER_ID` script property.
4. Run **`exportDecksToPdf`** once.
5. To keep it updated, open **Triggers** (clock icon) → **Add Trigger** → function `exportDecksToPdf`, event source **Time-driven**, **Minutes timer**, **Every 15 minutes**.

The Materials page then links each deck's PDF copy.

## File names for decks

Name decks `D<day>-S<session> - Title`, for example `D1-S3 - How machines read`. Session numbers match the ids in `src/data/schedule.json`; breaks are not counted:

| Day | S1 | S2 | S3 | S4 | S5 |
|---|---|---|---|---|---|
| D1 Mon | Opening | Mapping knowledge by hand | Building a tokenizer | Hands-on: knowledge graph | Hands-on: tokenizer |
| D2 Tue | Embeddings | How a neural network learns | Hands-on: semantic search | Hands-on: training a small model | |
| D3 Wed | Attention as a graph | How a model generates text | Hands-on: information extraction | Hands-on: enriching the graph | |
| D4 Thu | RAG | Choosing the final project | Hands-on: full system | Final project work | |
| D5 Fri | Final build and evaluation | Why generative AI fails | Preparing presentations | Team presentations | Presentations and closing |

Files with other names are listed under "Other materials".
