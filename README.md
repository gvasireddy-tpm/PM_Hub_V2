# PM Hub V2

Project management dashboard for D2D activities: projects, tasks, checklists, reminders, kanban board, risks, and meeting minutes.

## Run locally

```bash
npm install
npm start
```

Open [http://localhost:3000](http://localhost:3000).

## Deploy on Render

1. Push this repo to GitHub (e.g. `gvasireddy-tpm/PM_Hub_V2`).
2. In [Render](https://dashboard.render.com/) → **New** → **Web Service** → connect the repo.
3. Use these settings:

| Setting | Value |
|--------|--------|
| **Runtime** | Node |
| **Build Command** | `npm install` |
| **Start Command** | `npm start` |
| **Health Check Path** | `/api/health` |

Render sets `PORT` automatically; the app listens on `0.0.0.0`.

**Optional:** Import `render.yaml` via **New** → **Blueprint** for the same defaults.

### AI features (MOM + standup digest)

Set your Anthropic API key on Render:

1. Render → your service → **Environment**
2. Add variable: `ANTHROPIC_API_KEY` = your key from [console.anthropic.com](https://console.anthropic.com/)
3. Optional: `AI_MODEL` (default `claude-sonnet-4-20250514`)
4. **Save** and wait for redeploy

**In the app:**

- **Dashboard** → **✦ Generate standup** — AI digest from tasks, reminders, and risks
- **Meetings & MOM** → paste **Raw notes** → **✦ Generate MOM with AI** — fills Agenda, Discussion, Action items; then **Save Minutes**

The API key stays on the server only (never in the browser).

### Import a backup after deploy

1. Open your live app (e.g. `https://your-service.onrender.com`).
2. Click **Import JSON** in the top bar (next to Export).
3. Choose the `.json` file you exported earlier with **Export JSON** (CSV cannot be used for full restore).
4. Confirm the prompt — data is saved to the server automatically.

### Data on Render (important)

- **Free tier:** `data/state.json` and `meetings/*.md` live on ephemeral disk — data can be **lost** when the service redeploys or restarts.
- **Paid + persistent disk:** Add a disk in Render, mount e.g. `/var/pm-hub-data`, set env `PERSIST_DIR=/var/pm-hub-data`, and uncomment the disk section in `render.yaml`.

## Data storage

- App state: `data/state.json` (auto-saved every 5 seconds)
- Meeting minutes: `meetings/*.md`

## Recent UI updates

- **Projects**: Edit and delete from project tiles; project name dropdown auto-fills the form
- **Colors**: Each new project gets a unique color (blue, green, orange, purple, teal blue, sea green)
- **Kanban**: Dedicated **Kanban Task board** sidebar tab
- **Reminders**: Orange highlight 1 day before due; red on due date
- **Auto-save**: Enabled — manual "Save All Data" removed; status shown in the header
