# Gully Rush Minis

[Play the arcade](https://rajarshichakraborti.github.io/gully-rush-minis/) on a phone or laptop. Each round lasts 30 seconds. No account or installation required.

| Game | What to do | Scoring |
| --- | --- | --- |
| [Auto Hop](https://rajarshichakraborti.github.io/gully-rush-minis/?play=auto) | Jump your auto over cones and barriers in Bengaluru. | 10 per obstacle and 3 per coin |
| [Tiffin Tower](https://rajarshichakraborti.github.io/gully-rush-minis/?play=tiffin) | Drop each Mumbai tiffin onto the stack. | 10 for a landing or 15 for a perfect one |
| [Kite Dash](https://rajarshichakraborti.github.io/gully-rush-minis/?play=kite) | Fly through the gaps over Kolkata. | 10 per gate or 15 through the centre |

Tap, click or press Space to jump or drop. In Kite Dash, hold to climb and release to glide. Use the left and right arrows to select a game. Press Escape to pause or resume.

## Daily challenge

One shared course per India calendar day, rotating between Auto Hop, Tiffin Tower and Kite Dash. Play the Daily button anytime, improve your local daily best and share the same course through the existing challenge link. No account or server clock is required.

## Beat a friend's score

[Try to beat 100 in Auto Hop](https://rajarshichakraborti.github.io/gully-rush-minis/?play=M1A0123-2S). At the end of a round, choose **Copy challenge link** to give a friend the same course and target. You can also paste the result code or link into **Challenge** on the menu.

Codes contain the game, course seed and score. Scores are calculated locally and unverified. Your best scores and sound preference stay in this browser. There is no analytics service or server leaderboard.

## Run locally

Use Node.js 18 or newer for tests. Serve the files in `docs/` with any static web server. For example, run the following from the project root and open [localhost](http://127.0.0.1:8678/).

```sh
python3 -m http.server 8678 --bind 127.0.0.1 --directory docs
```

```sh
node tests.cjs
node pack.cjs ../Gully-Rush-Minis.html
```

The tests simulate active and idle rounds, check timing and verify challenge links. The optional second command creates a single offline HTML file. The web version needs no build step. GitHub Pages serves the `docs/` folder on `main`. If you move the game, update the share destination in `docs/bridge.js` and the preview image address in `docs/index.html`.

## Credits

Gully Rush supplied the original logo. The arcade uses original pixel sprites, drawn lettering, game rules and synthesized Web Audio effects. The skyline was generated for the arcade with OpenAI image generation. Built with Astra using AI-assisted vibe coding.

The optional [Telegram Web Apps script](https://core.telegram.org/bots/webapps) loads only in a Telegram launch context. The public release runs in the browser and has no Telegram bot configured.
