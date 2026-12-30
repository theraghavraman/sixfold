# Sixfold

Fun daily brain games. There are 61 short ones across seven skills: memory, focus, problem solving, mental agility, language, emotion and coordination. Each day it picks six: the skills you chose, more of whatever your scores say is weakest, and the ones you have not played for longest. It is in English and Hindi.

Sixfold is a set of games. Its scores are about the games, not about anyone's brain or health. Keep it that way in store listings and on the website: claims that a game makes people sharper need clinical evidence.

## Play

Open `Sixfold.html` in a browser. Everything is in that one file, so there is nothing to install.

It needs no internet, and it never contacts any other site: the typeface is inside the file too.

The browser's Back button and the Escape key go back a screen, and pause a game before leaving it. You can choose a light or dark look under You.

## Android app

Download `sixfold-<version>.apk` from this repo's Releases page and open it on a phone with Android 8 or later. Android asks once for permission to install apps from outside the Play Store.

Everything is inside the app, and it never goes online. It asks for one permission, to send notifications, and only when you switch on the daily reminder. There is a home screen widget with your streak.

## How scoring works

- **Target:** the score a practised player gets in a game. It is the Expert mark. Targets are in `source/targets.js`.
- **Ranks:** seven per game. Beat the next mark twice in a row to go up. A rank is never taken away. Scores from before version 1.2.0 are still read against the targets of their time.
- **Sixfold score:** a skill is its three best games, and the score out of 1,000 is the average of the seven skills. Trying a new game can add to it but never lowers it.
- **Streak:** seven days of play earn a shield, two at most. A shield covers one missed day.

The targets come from a practice bot, which only imitates people. Replace them with real scores as soon as you can:

1. Ask testers to press You, Save a copy, and send you the file.
2. Put the files in a folder and run `npm run targets -- scores/*.json --write`.
3. Games with eight or more testers get a target from their scores. The rest keep the bot's. Run `npm run build`.

Changing targets again after a release moves people's ranks, so do it before the first store release.

## Your scores

There is no server. Scores are saved on the phone, in a file only Sixfold can open. The file is written in full before it replaces the old one, so a crash or an empty battery cannot leave half a file, and there are two more copies to fall back on. If a save is damaged, the scores in every readable copy are put together.

Scores are kept out of Google's cloud backup. Moving straight from an old phone to a new one is allowed. Uninstalling the app deletes them, unless "Keep app data" is ticked. You, Save a copy writes them to a file you can load on another phone.

To build a new version:

1. Raise `version` in `package.json` and `versionCode` in `android/app/build.gradle`.
2. Run `npm run apk`. It runs the tests, then makes the signed `sixfold-<version>.apk`. You need JDK 17 and the Android SDK with Android 16 (API 36).
3. Publish it: `gh release create v<version> sixfold-<version>.apk`. GitHub then plays the APK on an emulator (the Check APK workflow) and keeps the screenshots.

The signing key is kept outside this repo, in `~/Downloads/sixfold-signing`. Back it up. Without the same key, a new version can't install over the old one.

## Change something

Edit the files in `source/`, then rebuild `Sixfold.html`. You need Node.js for this, and for the tests.

```bash
npm install
npm run build
npm test
```

| File in `source/` | What it holds |
|---|---|
| `app.js` | The screens: today, games, progress, you, and the pages around a game |
| `engine.js` | The clock, scoring, sound, vibration, practice, pausing and the frame every game plays in |
| `store.js` | Saved scores, ranks, streaks and shields, the daily six, friend codes and copies |
| `targets.js` | Each game's target, made by `tests/targets.js` |
| `lang.js` | Hindi for every screen and game |
| `pairs.js`, `clash.js` | The word pairs, and which ones must not meet, worked out by `tests/mkpairs.js` |
| `games-a.js` to `games-e.js` | The games |
| `art.js`, `scenes.js` | Skill colours, drawings, and one card picture per game |
| `gates.js` | Boards for Gatehouse, made by `tests/mkgates.js` |
| `words.js` | The dictionary, made by `tests/mkwords.js` |

The Android app is in `android/`. It shows `Sixfold.html` and adds the Back button, matching system bars, the reminder, the widget, vibration, sharing and saving a copy.

### Add a game

1. Add a `G.push({id, name, skill, secs, how, run})` block to a games file. `run(c)` draws on a board 360 wide and 440 tall. Call `c.good()` for a right answer and `c.bad()` for a miss, then `c.deal(right, next)` for the next question: it waits longer after a miss, so guessing at speed does not pay. Use `c.drag` for one finger, `c.hold` for keys held down, and `c.listen` for anything else on the page, which stops when the game does.
2. Add a picture with the same `id` to `scenes.js`.
3. Teach the bot to play it in `tests/bot.js`.
4. Add its Hindi name and three lines to `GAME` in `lang.js`.
5. Run `npm run targets` and add its target to `targets.js`.
6. Run `npm run build`, then `npm test`.

### Add words

Add pairs to `source/pairs.js`, run `npm run pairs`, then `npm test`. WordNet checks that twins and opposites really are.

## Tests

`npm test` runs these side by side:

| Check | What it covers |
|---|---|
| build | `Sixfold.html` matches `source/` |
| save | Restarts, damaged saves, full storage, updating from 1.1.0, clearing everything, and no outside addresses |
| flow | First visit, the daily workout, extra modes, ranks, saving, two devices, reset and damaged data |
| drag | Real finger movements in the games you drag, steer or tap to time |
| hands | Two thumbs at once, keys held down, mashing one answer, lifting a finger while paused, and score bubbles at the edge |
| screens | Finding a game, light and dark, the browser's Back button, focus, pasted friend codes, and going back to skipped games |
| words | The spelling games always deal letters that make plenty of words |
| scenes | Every game has a picture, a unique name and three how-to lines, and every skill has at least eight games |
| edge | A new day, leaving during the countdown, damaged or blocked saving, a very long history, and every game turning up in the daily workout |
| pairs | Twins mean the same, opposites are opposite, joins are words, and a full board can always be dealt |
| new | Fair scores, the adapting workout, shields, relay, practice, friend codes, copies, and that Hindi covers everything |
| answers | Works out the right answers from what is on screen and checks the games agree |
| play | A bot plays every game to the end at two ranks |

Other tools:

- `npm run boards` draws every game board to `tests/out/shots/`.
- `npm run pages` saves each screen as a web page in `tests/out/pages/`. `tests/draw.py` turns those into images, and needs `weasyprint` and `pdftoppm`.
- `node tests/play.js boat,tower 5 0,3` plays chosen games five times at two ranks. It helps when setting a score target.

## Where scores are kept

Scores are saved in the browser you play in. If the app runs as a Claude artifact with a database, they also save to your account there and follow you between devices.

## Credits

The dictionary comes from the npm package [word-list](https://github.com/sindresorhus/word-list) (MIT). Word pairs are checked with [WordNet 3.1](https://wordnet.princeton.edu/), which is only used by the tests. The typeface is [Lexend](https://fonts.google.com/specimen/Lexend) (SIL Open Font License), and a copy is built into the app. Both licences are in `licenses/`.
