# Daily Health Tracker

A small, private web app for a daily health check-in. It's built as a set of
**plug-and-play feature modules** — turn on only what you want to track (weight,
blood pressure, blood sugar, mood & stress, medications, seizures) and the
check-in form, timeline, insights, and exports all adapt to your choice.

- **Private by default.** All data is stored on the device (in the browser's
  `localStorage`). Nothing is sent anywhere unless you explicitly export it.
- **Phone-first.** Installable as a home-screen app (PWA) and works offline.
- **Doctor-ready exports.** One-tap printable PDF report, CSV spreadsheet, and an
  optional "export to Google Drive as a Sheet" that keeps one living spreadsheet
  up to date.

> ⚕️ This app is a self-reported log to support a conversation with a qualified
> medical professional. It is **not** a diagnosis or medical advice. Any
> reference categories it shows (e.g. blood-pressure ranges) are general
> guidance only.

## Features (modules)

Each feature is a self-contained module under `src/modules/<id>/`. Toggle any of
them any time in **Settings → Features** — turning one off never deletes its
data, so you can turn it back on later and the history is still there.

| Module | Tracks |
| --- | --- |
| **Weight** | A daily weight (lb or kg). |
| **Blood pressure** | Systolic / diastolic / pulse, with a reference-range label (Normal / Elevated / High). |
| **Blood sugar** | Glucose readings (mg/dL) tagged fasting / before-meal / after-meal / bedtime; multiple per day. |
| **Mood & stress** | A 1–5 mood rating, a 1–5 stress/anxiety rating, and a short daily note. |
| **Medications** | A regimen list, time-of-day "batches", and taken/skipped dose logging (with NLM name autocomplete). |
| **Seizures** | Detailed seizure episodes — duration, awareness, symptoms, triggers (ported from the seizure-tracker project). |

### Choosing what ships on by default

The set of modules enabled the *first* time the app is opened on a device is
listed in [`src/config.js`](src/config.js). To ship a differently-focused build —
say a blood-sugar tracker for a family member — change that one list:

```js
export const DEFAULT_ENABLED = ['bloodSugar', 'medications']
```

After first run, whatever the user picks in Settings is what counts.

### Adding a new module

Drop a folder in `src/modules/<id>/` whose `index.js` default-exports a module
descriptor (the contract is documented at the top of
[`src/modules/index.js`](src/modules/index.js)), then add it to the `MODULES`
array there. Simple "metric" modules (a few numeric/rating fields) only declare
their `fields` — the generic engine builds the inputs, timeline, insights, and
CSV/PDF columns for you. Richer modules can bring their own screens and logic.
No edits to the store, router, log, insights, or export code are needed.

## Run it locally

```bash
npm install
npm run dev      # open the printed http://localhost:5173 URL
```

```bash
npm run build    # production build into dist/
npm run preview  # preview the production build locally
```

Requires Node 18+ (developed on Node 24).

## Deploy to GitHub Pages

This repo includes a workflow at `.github/workflows/deploy.yml` that builds and
publishes to GitHub Pages on every push to `main`.

1. Push the repo to GitHub.
2. In the repo: **Settings → Pages → Build and deployment → Source = GitHub Actions**.
3. Push to `main`. The app will be live at
   `https://<your-username>.github.io/<repo-name>/`.

The Vite `base` is set to `./` (relative), so it works from a project subpath
without extra config.

## Optional: Export to Google Drive

CSV and the printable PDF work with no setup. The "Export to Google Drive" button
appears only once you provide a Google OAuth client ID.

1. Create a project at <https://console.cloud.google.com/>.
2. **APIs & Services → Enable APIs** → enable the **Google Drive API**.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**.
   - Application type: **Web application**.
   - **Authorized JavaScript origins**: add each URL the app runs on, e.g.
     `http://localhost:5173` and `https://<your-username>.github.io`.
4. Copy `.env.example` to `.env` and set `VITE_GOOGLE_CLIENT_ID`.
   - For the GitHub Pages build, add the same value as a repository
     **Variable** or **Secret** named `VITE_GOOGLE_CLIENT_ID` (the deploy workflow
     passes it through at build time).

The app requests only the `drive.file` scope, which lets it create and update the
**one** spreadsheet it makes — it cannot see anything else in the user's Drive.

## Privacy & data

- Data lives in this browser only. Clearing site data / uninstalling removes it.
- Use **Settings → Save backup file** to keep a JSON backup or move data to a new
  phone (**Restore from backup** merges it back in).
- No analytics and no accounts. The only outbound calls are ones you trigger: the
  Google Drive export, and medication-name autocomplete (the text typed into the
  name field is sent to the U.S. National Library of Medicine lookup — nothing else).

## Tech

[Svelte 5](https://svelte.dev/) + [Vite](https://vitejs.dev/). A deeply-reactive
`localStorage`-backed store (`store.svelte.js`) is the single source of truth; it
holds each module's own slice of state and knows nothing about specific features.
A module registry (`modules/index.js`) drives a small hash router in `App.svelte`,
the merged log timeline, insights, and exports. A service worker provides offline
use. Framework-agnostic logic lives in plain `.js` modules.

## License

MIT — see [LICENSE](LICENSE).
