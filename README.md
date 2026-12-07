# CRBDS 2026 participant site

Companion site for the **Costa Rica Big Data School 2026: From Tokens to Inference** (December 7–11, 2026, CeNAT, San José).

Live site: https://abundantfrontier.github.io/bigdata2026/

React + Vite, deployed to GitHub Pages by GitHub Actions on every push to `main`. The site has no server of its own. Surveys and the slide list use a Google Apps Script web app (see [`apps-script/README.md`](apps-script/README.md)).

## Edit content

All content lives in `src/data/`. Edit a file on GitHub (pencil icon) and commit to `main`. The site updates in about 1 minute (see the **Actions** tab).

| File | What it holds |
|---|---|
| `event.json` | Name, dates, venue, contact, links. **`appsScriptUrl`**: paste the Apps Script web app URL here. |
| `schedule.json` | The five days: phase, steps, sessions (`id`, `start`, `end`, `title`, `titleEs`, `type`, `presenter`). Times are Costa Rica time. Types: `lecture`, `handson`, `team`, `presentation`, `general`, `break`. |
| `getready.json` | Setup steps, checklist, prerequisites, on-site info (Wi-Fi, room). |
| `survey.json` | Survey forms and questions. Types: `single`, `multi`, `scale`, `text`. `"draft": true` marks questions that are not final. Set `googleFormUrl` to send a form to a Google Form instead. |
| `people.json` | Instructors, organizers, mentors. |
| `partners.json` | Host and partner organizations for the footer logo strip and About page. |
| `materials.json` | Slide decks hosted on the site. Put PDFs in `public/materials/day<N>/` and add one entry per deck. |
| `challenges.json` | Hands-on challenges (phase 2). |
| `teams.json` | Teams and final projects (phase 3). |

Anything not confirmed yet is written as `"TBD"`. The site shows it as a dashed orange **TBD** label.

**Logos:** add PNG or SVG files to `public/logos/` with the file names in `partners.json`. Until a file exists, the footer shows the name as text.

## Useful links

| Link | Use |
|---|---|
| `#/survey?form=pre` | Start-of-week survey |
| `#/survey?form=pulse` | End-of-day survey (day is filled in from the date) |
| `#/qr?form=pre&session=TAG` | Big QR code for the projector |
| `#/qr?to=get-ready` | QR code for any page |
| `#/schedule?now=2026-12-07T10:15` | Test the "Today" card and schedule as if it were that time (Costa Rica time) |

Add `&session=TAG` to survey links only if `SESSION_TAG` is set in the Apps Script settings.

## Run locally

```sh
npm install
npm run dev      # http://localhost:5173/bigdata2026/
npm run build    # output in dist/
```

The build also publishes `data/survey.json`. The Apps Script backend reads it to check answers.
