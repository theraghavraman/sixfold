# Sixfold

A daily brain training app. It has 61 short games across seven skills: memory, focus, problem solving, mental agility, language, emotion and coordination. Each day it picks six games, leaning on the skills you choose. Your scores build into ranks, streaks and a brain score out of 1,000.

## Play

Open `Sixfold.html` in a browser. Everything is in that one file, so there is nothing to install.

Without internet it still works, but the text uses a standard font, because Lexend loads from Google Fonts.

## Android app

Download `sixfold-<version>.apk` from this repo's Releases page and open it on a phone with Android 8 or later. Android asks once for permission to install apps from outside the Play Store.

Everything is inside the app. It asks for no permissions and never goes online. Your scores stay on the phone, apart from Android's own backup if you have that turned on.

To build a new version:

1. Raise `version` in `package.json` and `versionCode` in `android/app/build.gradle`.
2. Run `npm run apk`. It runs the tests, then makes the signed `sixfold-<version>.apk`. You need JDK 17 and the Android SDK.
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
| `engine.js` | The clock, scoring, sound, pausing and the frame every game plays in |
| `store.js` | Saved scores, ranks, streaks, the daily six and the extra workouts |
| `games-a.js` to `games-e.js` | The games |
| `art.js`, `scenes.js` | Skill colours, drawings, and one card picture per game |
| `gates.js` | Boards for Gatehouse, made by `tests/mkgates.js` |
| `words.js` | The dictionary, made by `tests/mkwords.js` |

The Android app is in `android/`. It shows `Sixfold.html` and adds the Back button and matching system bars.

### Add a game

1. Add a `G.push({id, name, skill, secs, target, how, run})` block to a games file. `run(c)` draws on a board 360 wide and 440 tall. Call `c.good()` for a right answer and `c.bad()` for a miss.
2. Add a picture with the same `id` to `scenes.js`.
3. Teach the bot to play it in `tests/bot.js`.
4. Run `npm run build`, then `npm test`.

## Tests

`npm test` runs these side by side:

| Check | What it covers |
|---|---|
| build | `Sixfold.html` matches `source/` |
| flow | First visit, the daily workout, extra workouts, ranks, saving, two devices, reset and damaged data |
| drag | Real finger movements in the games you drag, steer or tap to time |
| words | The spelling games always deal letters that make plenty of words |
| scenes | Every game has a picture, a unique name and three how-to lines, and every skill has at least eight games |
| edge | A new day, leaving during the countdown, damaged or blocked saving, a very long history, and every game turning up in the daily workout |
| answers | Works out the right answers from what is on screen and checks the games agree |
| play | A bot plays every game to the end at two ranks |

Other tools:

- `npm run boards` draws every game board to `tests/out/shots/`.
- `npm run pages` saves each screen as a web page in `tests/out/pages/`. `tests/draw.py` turns those into images, and needs `weasyprint` and `pdftoppm`.
- `node tests/play.js boat,tower 5 0,3` plays chosen games five times at two ranks. It helps when setting a score target.

## Where scores are kept

Scores are saved in the browser you play in. If the app runs as a Claude artifact with a database, they also save to your account there and follow you between devices.

## Credits

The dictionary comes from the npm package [word-list](https://github.com/sindresorhus/word-list) (MIT). The typeface is [Lexend](https://fonts.google.com/specimen/Lexend) (SIL Open Font License), and the Android app carries its own copy. Both licences are in `licenses/`.
