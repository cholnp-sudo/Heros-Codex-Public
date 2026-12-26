# Prototypes

Rough versions of possible changes, kept here so they are not lost. Nothing in this folder is part of the app: `build.sh` only reads `src/`. Delete the folder before a pull request to `main`.

Each patch fits the version of 26 December 2026 (commit cad44cb). To try one: `git apply prototypes/hero.patch && ./build.sh`.

| Patch | What it does | Still to do |
|---|---|---|
| `progress-fixes` | Turning a daily quest into a weekly one no longer rewrites past days; a quest made in the evening counts from the next day; the companion's hit and the feat chest show in the camp again. Also a way to run the tests without a browser (`tests/quick`) | Bringing back a retired quest, moving a quest to another skill, reset with an old journal note, a level lost overnight. Tests |
| `hero` | The hero, drawn: in the camp, on the Hero tab, in the fight, wearing the forged gear | The helm next to its icon, a place for hero and three companions in the fight, egg and feat chest side by side, a choice for existing players, photo and frames, tests |
| `light` | Firelight and hits that light the creatures, from the shapes they are made of | Never darker than today, one steady flash, windmill and chests, speed on an older phone |
| `touch` | Pull a pop-up down to close it, swipe through days, ticks that answer at once | Leave out the page change (`50-flow.js`): it swallows quick taps |
| `hero-light-touch` | The three above in one, with the light falling on the hero. 294 of 299 tests pass; the other five are about the egg and the chest in the camp and the list of movements | As above |
| `towns` | Embers build a town in each of the nine places | Prices, the towns on the map, tests |
| `table-film-and-fire` | A companion as a figure for the iPhone's own 3D viewer, the month as a short film, sitting by the fire during a quest that takes time | The way into each from the app, a test on a real iPhone |
| `comet-and-hours` | A comet that comes closer through the year, and the hours at which quests are ticked | An idea more than a prototype |

`tools/progress-bugs.js` shows five ways an edit can cost progress, through the app's own buttons: `node prototypes/tools/progress-bugs.js` for this version, or with the folder of another copy behind it. `tools/make-try.py` turns a built `preview.html` into one file that opens anywhere, offline; `tools/98-try.js` is the bar at its top.
