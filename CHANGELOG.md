# Changelog

## v1.3.0 — 2026-12-18

### Added
- **Artwork for every Synapse Original** (`games/assets/<game>/`, 48 SVG files, about 300 KB in total): a drawn symbol set for each game (crowns, pyramids, lanterns, jellyfish, rockets and so on), a full-screen background scene, and a cover for the lobby card. The lobby cards for the Originals now show their cover instead of a single glyph. If a drawing fails to load, the reel falls back to the old text symbol.
- **Sound** for every game, made live in the browser with the Web Audio API (no audio files): spin whoosh, reel stops, win jingles in three sizes, a big-win fanfare, an expanding-wild sweep, a free-spins fanfare and a free-spins end tune. Each game has its own key, scale and tone. Sound starts only after the visitor presses a button, a 🔊 button mutes it (kept in `synapse-slots-originals-sound`), it pauses when the tab is hidden, and a play-time reminder silences it.
- **Big win** banner over the reels for wins of 10× the bet or more, and a gentle pulse on winning symbols (off when the device asks for reduced motion).
- Paytable rows show the drawn symbols.

### Changed
- Reels now use a dark tinted tile in each game's colours so the artwork stands out. The symbols were renamed to match the drawings (for example Eye of Ra, Gold Ingot, UFO).
- The cookies and storage page lists the sound setting.

## v1.2.0 — 2026-12-18

### Added
- **Synapse Originals**, a new game provider with five games made in-house: **Neon Nights** (expanding wilds), **Cyber Pharaoh** (free spins pay ×3), **Lucky Lanterns** (classic three reels, wins with a wild double), **Deep Synapse** (free spins pay ×3) and **Stardust Express** (expanding wilds). They sit in the catalogue like every other game: tap a card and the game opens in the same Synapse player, with the same age check, favourites, recently played and OPEN ↗ button.
- Each game has a paytable and rules panel, bet and max bet, auto play ×10, and free-spins bonus rounds (except Lucky Lanterns). Demo credits are shared across the Originals and have no cash value.
- The games' logic is in `games/core.js` and was simulated over a million spins per game: return to player is between 92% and 95%.
- A game opened directly (not through the lobby) asks for the 18+ confirmation first.
- A play-time reminder now also stops automatic play inside an Originals game.

### Changed
- Provider count, game count and the provider grid update automatically. The Originals are listed first and tagged NEW.
- Cookies and storage page lists the new `synapse-slots-originals-wallet` key (Clear all my data removes it). Terms, About and footers say the Originals are made by Synapse Labs UK Ltd.

### Fixed
- The spin animation in Synapse Reels slid the whole reel out of view instead of scrolling its symbols. The symbols now scroll inside each reel.

### Noted, not changed
- Synapse Reels on the lobby page returns about 50% in simulation; the Originals were tuned higher.

## v1.1.1 — 2026-12-18

### Added
- **Share image** (`assets/og-image.png`, 1200×630) for link previews, with `og:image` and `twitter:card` set to large image. It uses the site's design tokens, Inter and the hexagon logo, and says play credits only, no deposits, 18+.

## v1.1.0 — 2026-12-18

### Added
- **Free-spins bonus round** in Synapse Reels. A new ❋ Bonus symbol pays nothing on lines; 3 or more anywhere on the reels start free spins (3 give 8, 4 give 12, 5 or more give 20). Free spins cost no credits, pay ×2 and play automatically, with a banner showing spins left and bonus winnings. 3 or more Bonus symbols during the round add 5 spins.
- The paytable dialog explains the bonus.

### Notes
- Bet changes and AUTO are locked during free spins. A play-time reminder pauses the round and the next press of FREE SPIN resumes it. An unfinished round is not saved across a page reload. Reset credits cancels it.
- Bonus symbols appear on about 1 in 25 spins, and the other symbols were re-weighted to match.

## v1.0.4 — 2026-12-18

### Added
- **Full paytable** for Synapse Reels: a PAYTABLE button opens a dialog listing all seven symbols with their ×3, ×4 and ×5 pays and the wild rule.
- **Visit stats** under the reels: spins, best win and net credits for this visit (kept in memory only, cleared on reload or reset).
- Favicon (the hexagon mark) and Open Graph / Twitter card metadata for link previews.

### Changed
- Asset `?v=` strings bumped to 1.0.4.

## v1.0.3 — 2026-12-18

### Changed
- **New visual design** based on the 1win design system from getdesign.md (`DESIGN.md`): a near-black canvas with flat dark-grey cards, Inter at heavy weights, green for primary actions (Spin, Play, confirm) and blue for links, active tabs, badges and toggles. Synapse Slots keeps its own name, logo, copy, layout and legal content.
- The stylesheet was rewritten around design tokens (`assets/css/design-tokens.css`, used as `var(--ds-…)`), replacing about 200 hard-coded colours.
- The hero is now a rounded banner card with a colourful artwork panel; stats, Synapse Reels, providers and the responsible-play strip are flat cards.
- Category tabs are outlined pills, with the active tab in blue. Game badges are blue pills.
- Fonts: Inter (self-hosted) replaces DM Sans and Space Grotesk.

### Added
- `DESIGN.md` and `AGENTS.md`, so future changes follow the same design rules.

## v1.0.2 — 2026-12-18

### Added
- **Legal pages** in `legal/`: Terms of use, Privacy notice, Cookies and storage, Responsible play, Accessibility statement, and About and contact.
- **Full legal footer:** company disclosure line, links to every legal page, National Gambling Helpline, GAMSTOP, GamCare and BeGambleAware, a "not a gambling operator" statement and a provider trademark notice.
- **Company details in one place:** `assets/js/config.js`. Any detail left empty shows as a highlighted "[to be added]" placeholder.
- **18+ age check** before the lobby or any game opens, with an under-18 screen.
- **Storage choices:** a first-visit banner asks whether to keep recently played history. It's off unless the visitor allows it.
- **Play settings panel** (⚙ in the header, the footer link, or `#settings`): time on site this visit, play-time reminders (off / 15 / 30 / 60 minutes, default 30), a history on/off switch, and "Clear all my data".
- **Play-time reminders:** a pop-up showing time played, with Keep playing or Take a break (closes the game). It also stops Synapse Reels autoplay.
- **Sort** (Featured, A to Z, Z to A, Provider) and **Surprise me** (opens a random game from the current filter).
- Skip link for keyboard users, and keyboard focus kept inside open dialogs.

### Changed
- Fonts are now hosted with the site instead of loaded from Google Fonts, so no visitor data goes to a font provider. The OFL licence files are in `assets/fonts/`.
- The responsible-play strip now gives the helpline number.
- The 18+ badge no longer splits onto two lines.

## v1.0.1 — 2026-12-18

### Added
- **Favourites:** a heart on every game card saves it to a new Favourites filter in the category bar. Saved in the browser.
- **Recently played:** a lobby row showing the last 8 games opened, with a Clear history button. It stays hidden until a game has been played.
- **Hero slides:** the banner now rotates between three slides (Synapse Reels, the newest game, the Christmas collection). The dots switch slides, and rotation pauses on hover or keyboard focus and stays off when the device asks for reduced motion.
- Version number in the footer.

### Changed
- Game and provider counts in the hero and stats bar are now worked out from the game catalogue instead of being fixed numbers.
- Provider cards are built from the catalogue, so a new provider appears automatically.
- Asset links carry `?v=1.0.1` so returning visitors get the new files.
- On phones, the floating hero badges no longer cover the slot machine reels.
- README updated for the GitHub Pages deployment.

## v1.0.0 — 2026-12-18

- Initial modular multi-file redesign.
