# Synapse Slots — redesigned multi-file build

## Structure

- `index.html` — semantic page structure and metadata
- `DESIGN.md` — the visual design system (colours, type, spacing, components)
- `assets/css/design-tokens.css` — design tokens from DESIGN.md
- `assets/css/main.css` — all visual styling, built on the design tokens
- `assets/js/data.js` — the 24-game catalogue and demo launch URLs
- `assets/js/slots.js` — Synapse Reels demo engine, local credits and paytable
- `assets/js/app.js` — lobby rendering, hero slides, categories, search, favourites, recently played, providers and game player
- `assets/js/config.js` — version and company details shown in the footer and legal pages
- `assets/js/legal.js` — small shared script for the legal pages
- `assets/fonts/` — self-hosted Inter (SIL Open Font License)
- `games/` — Synapse Originals: shared logic (`core.js`), page (`engine.js`), sound (`sound.js`), styles (`game.css`), one HTML file per game and its artwork in `games/assets/<game>/` (`s0.svg`… symbols, `bg.svg`, `cover.svg`; `s0` is the wild, the last one the Bonus). Add a game by copying one, then add it to `assets/js/data.js` with `provider:"Synapse Originals"`
- `legal/` — terms, privacy, cookies and storage, responsible play, accessibility, about and contact
- `CHANGELOG.md` — release notes

## Company details

UK law requires a limited company's website to show its registered name, registered number, the part of the UK it is registered in and its registered office address. Fill these in once in `assets/js/config.js`. Empty values appear on the site as highlighted "[to be added]" placeholders.

## Live site

https://krypt-audio.github.io/SynapseSlots/

The site is served by GitHub Pages from the `main` branch. Every push to `main` redeploys it automatically, usually within a minute or two.

No build step, Composer, npm, database or server-side runtime is required.

## Versioning

The current version is shown in the footer and recorded in `CHANGELOG.md`. Asset links in `index.html` carry a `?v=` query string matching the version, so browsers fetch fresh CSS and JavaScript after each release. Bump it with the version.

## Important demo notes

- The slot machine uses browser-local demo credits only.
- Demo balance, favourites and recently played games are stored in the browser's `localStorage`; nothing is sent to a server.
- The provider game launch URLs are carried over from the supplied source. They are third-party demo endpoints and may change, expire, or reject embedding independently of this site.
- The catalogue and provider names are retained from the supplied source. Verify all third-party launch permissions and terms before public deployment.
- This is a demo-only interface. It does not implement accounts, deposits, cash prizes or real-money gambling.
