# Crypto Dashboard

A small static project that displays live prices for Bitcoin, Ethereum and Solana using the CoinGecko public API.

Files:
- `index.html` — UI
- `style.css` — dark theme styles
- `script.js` — fetches data and updates UI every 60s

Run locally:

```bash
# from the project root
python -m http.server 8000
# then open http://localhost:8000
```

Notes:
- Uses CoinGecko free public API (no key required). Respect their rate limits.
- This is a vanilla JS project — no build step required.
