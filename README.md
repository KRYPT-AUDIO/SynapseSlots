# Synapse Slots — redesigned multi-file build

## Structure

- `index.html` — semantic page structure and metadata
- `assets/css/main.css` — all visual styling, responsive layouts and motion
- `assets/js/data.js` — the 24-game catalogue and demo launch URLs
- `assets/js/slots.js` — Synapse Reels demo engine, local credits and paytable
- `assets/js/app.js` — lobby rendering, categories, search, providers and game player

## Deploy

Upload the contents of this folder into the existing `/Slots/` directory so that `index.html` remains at:

`https://synapselabs.uk/Slots/index.html`

No build step, Composer, npm, database or server-side runtime is required.

## Important demo notes

- The slot machine uses browser-local demo credits only.
- Demo balance is stored in `localStorage` and can be reset at any time.
- The provider game launch URLs are carried over from the supplied source. They are third-party demo endpoints and may change, expire, or reject embedding independently of this site.
- The catalogue and provider names are retained from the supplied source. Verify all third-party launch permissions and terms before public deployment.
- This is a demo-only interface. It does not implement accounts, deposits, cash prizes or real-money gambling.
