# Geoly

Daily geology trivia. Five prompts, one map round, one mystery, and a descent through Earth's history.

Play at https://t0rinc.github.io/geoly/ once GitHub Pages is on for this repo.

## Files
- `index.html`: the game, built from the other files by `python3 build.py`.
- `bank.json`: the starting question bank (also written into the Sheet).
- `template.html`, `engine.js`: page and game logic. `maps-data.js`, `maps-draw.js`: map engine from Huez.
- `Code.gs.template` and `Code.gs`: the Apps Script that serves the bank and the leaderboard. Code.gs is built from the template.

## Set-up: question bank and leaderboard in a Google Sheet
1. Create a Google Sheet.
2. Extensions > Apps Script. Replace the default code with the contents of `Code.gs`.
3. Run `setupSheets` once and approve the permissions. It writes the Prompts, Answers, Maps, Riders and Scores tabs.
4. Deploy > New deployment > Web app. Execute as: Me. Who has access: Anyone. Copy the URL.
5. In `engine.js`, replace `PASTE_APPS_SCRIPT_WEB_APP_URL_HERE` with that URL, then run `python3 build.py`.

Notes:
- `setupSheets` clears the four bank tabs. Run it only to reset; afterwards edit the tabs directly.
- Row order is play order. Add new prompts at the end so stages already played stay the same.
- Every prompt needs at least 3 answers, and every rider 3 or more clues (5 is the norm, hardest first).
- Answers: `points` is rarity (a first guess; tune it from real answer shares). Aliases are separated by ` | `.
- Map rounds: a place needs lat and lon; a country round needs `countries` as `Name:points | Name:points`.
- Themes are comma-separated. A stage never repeats a theme, and its map round avoids the stage's themes.

## Publish to GitHub Pages
Create the public repo, push `main`, then Settings > Pages > Deploy from branch `main`, folder `/` root.
