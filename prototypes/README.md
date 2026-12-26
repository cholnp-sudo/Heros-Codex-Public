# Prototypes

Rough versions of possible changes, kept here so they are not lost. Nothing in this folder is part of the app: `build.sh` only reads `src/`. Delete the folder before a pull request to `main`.

Both patches fit the version of 24 December 2026 (commit cad44cb), so take them as a drawing to work from, not as something to apply.

| Patch | What it does | Still to do |
|---|---|---|
| `table-film-and-fire` | A companion as a figure for the iPhone's own 3D viewer, the month as a short film, sitting by the fire during a quest that takes time | The way into each from the app, a test on a real iPhone |
| `comet-and-hours` | A comet that comes closer through the year, and the hours at which quests are ticked | An idea more than a prototype |

`tools/app.js` opens a built copy in Chrome for pictures. `tools/make-try.py` turns a built `preview.html` into one file that opens anywhere, offline; `tools/98-try.js` is the bar at its top.
