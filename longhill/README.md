# LongHill

**Small snowball. Very long hill.**

A phone-friendly game that teaches business, money and human nature in three stages, using lessons widely known from Warren Buffett's life and from classic business books. Players make real-life choices, play short mini-games, collect memorable "Pocket Rules", and then invent and test their own business idea.

## Play it

- **Quickest:** double-click `index.html`. The game runs in any browser.
- **In VS Code:** open this folder, install the recommended *Live Server* extension when prompted, then right-click `index.html` and choose **Open with Live Server**.
- **With Node.js:** run `npm start` and open http://localhost:5500.

## Install it on a phone

Installing and offline play need the game to be served over HTTPS. Upload this folder as-is to any static host (GitHub Pages, Netlify, Cloudflare Pages, Vercel). Then open the link on the phone and choose **Add to Home Screen** (iPhone, in Safari's share menu) or **Install app** (Android, in Chrome's menu).

## What is inside

| Stage | Level | You are | You learn |
|---|---|---|---|
| 1. Snowball ❄️ | Beginner | a kid, age 6 to 14 | earning, saving, compounding, reading, honesty, speaking up |
| 2. Moat 🏰 | Intermediate | an owner, age 21 to 45 | price versus value, market moods, margin of safety, moats, quality |
| 3. Scorecard 🧭 | Advanced | a leader, age 45 to 77 | inner scorecard, debt, panics, float, mistakes, reputation, giving |

- **33 decision cards**, each with two choices, consequences, a Pocket Rule and the true story or book behind it. Every run deals 8 of the 11 cards in each stage's pool (stage 3 always ends on the legacy card), so no two plays are the same.
- **4 mini-games:** Snowball Roll (compounding), Mr. Moody's Market (price versus value), Moat or Not (competitive advantage), Storm Year (borrowing).
- **Teach-it-back quiz** at the end of each stage to lock the rules into memory.
- **Idea Forge:** combine a lasting human need, a coming change, a customer, a moat and a way to earn, then run the seven-question test and save ideas to a notebook.
- **Two reading levels:** Explorer (simple words, read-aloud button, a talk-about-it question on every rule) and Builder (adds the deeper explanation and a book to read on every rule).

Progress is saved on the device only. Nothing is sent anywhere.

## Project layout

```
index.html             page shell
css/style.css          all styling and animation
js/data.js             ALL content: rules, cards, stages, Idea Forge ingredients
js/games.js            the four mini-games
js/ideas.js            the Idea Forge
js/app.js              game engine, screens and saving
sw.js                  offline support (bump VERSION after any change)
manifest.webmanifest   makes it installable
icons/                 app icons
```

## Make it yours

Everything players read is in `js/data.js`.

- **Add a card:** copy any entry in `cards`, give it a new key, and add the key to a stage's `pool` (dealt at random) or as `["card", "yourKey"]` in its `steps` (always played).
- **Add a rule:** add an entry to `rules`, give it an entry in `books` and in `talk`, and point a card's `rule` at it.
- **Tune difficulty:** change each stage's `start` money and `years` per card. The growth formula is in `choose()` in `js/app.js`.
- **Add a mini-game:** add a function to `LH.games` in `js/games.js` that calls `done(stars)`, and list it in `LH.gameList`.

No build step and no dependencies.

## Ideas for growing it

Local-language packs, a classroom mode with a shared scoreboard, daily single-card challenges, a parent and child two-player mode, and country-specific card packs.

## Notes

LongHill is an independent educational project. It is not affiliated with or endorsed by Warren Buffett, Berkshire Hathaway, or the author or publisher of any biography. The stories are retold in original words from widely reported facts, and no book text is reproduced. It is for learning and is not financial advice.
