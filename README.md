# QStreak Demo (static)

This is a **thumb-friendly, big-typography** demo for the QStreak idea:

- **Profit streaks**
- **Recent flips**
- **Watchlist**
- Simple detail page + "AI upsell" placeholder

> This repo is **UI-only** — the numbers are demo data.

## Run locally

### Option A: open in a browser
Just open `index.html`.

### Option B: run a tiny local server (recommended)
Some browsers restrict modules when opened as a file.

```bash
cd qstreak-demo
python -m http.server 8080
# then open http://localhost:8080
```

## Next steps (when you wire real data)

Suggested backend plan (US markets first):

1. Ticker → CIK mapping
2. Pull GAAP Net Income per quarter from SEC XBRL APIs
3. Compute:
   - last 20 profitable vs loss quarters
   - current profit streak
   - flip detection
4. Cache computed results for fast UI

## Files

- `index.html` — UI layout
- `styles.css` — mobile-first styling
- `app.js` — demo state + rendering

## License
MIT (edit/replace as you prefer).
