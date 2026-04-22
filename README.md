# TPM Operations Dashboard

Local project management interface for:

- project parameterization with adjustable duration
- daily tasks and follow-ups with recurring reminder frequency
- open/close/reopen task lifecycle
- risk, dependency, and escalation tracking
- meeting minutes entry saved into the repo as Markdown files

## Run

```bash
npm start
```

Then open `http://localhost:3000`.

## Data Storage

- App state: `data/state.json`
- Meeting minutes files: `meetings/*.md`
