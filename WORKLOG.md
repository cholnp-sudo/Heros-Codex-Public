# Work log

For whoever carries on, also after running out of tokens. Times are UTC. Delete this file and `prototypes/` before a pull request to `main`.

## Where things stand
- **Live since 26 December 2026:** your hero, the creator, firelight ([pull request 42](https://github.com/cholnp-sudo/Heros-Codex-Public/pull/42)) and the towns ([pull request 43](https://github.com/cholnp-sudo/Heros-Codex-Public/pull/43)). Each was approved by the owner in the chat.
- **Live since 19:39 UTC, 26 December: sit by the fire** (pull request 44, 411 tests and 16 update cases passed).
- **Live since 20:19 UTC: travel anywhere, faster roads with a gate, the Guide** (pull request 45).
- **Live since 20:30 UTC: quests open with a tap and can be removed, the campfire icon, Meditate by the fire** (pull request 46, 447 tests).
- **Live since 20:44 UTC: your month as a short film** (pull request 47, 466 tests, version 2026.12.26-2035).
- **Live since 23:31 UTC: companions as 3D figures, and the film no longer sticks on its title** (pull request 48, 475 tests, 16 update cases, version 2026.12.26-2320). All seven ideas are live.
- **Nothing is in work.** The owner picks what comes next from `PLAN.md`.

## Order of what comes next (owner's choice)
The owner picks from `PLAN.md`.

## Log
- Version `2026.12.26-1841` merged with the towns: 398 of 398 tests, 16 of 16 update cases.
- 19:01 Work so far saved:
  - s-main: 1 saves, last "Sit by the fire: the camp fills the screen while you do a quest that takes time", 224 lines new
  - s-hero: 1 saves, last "Your hero can sit on a log by the fire", 54 lines new
- 19:07 Building: free travel (copy `go`), sit by the fire (`s-main`), the hero sitting (`s-hero`).
- 19:11 Sit by the fire is built and joined with the sitting hero (`s-main`), a reviewer is at work. Free travel is being built; then the gate, then its check (`mine/free-travel2.js` resumes `wf_3c59071a-b45`).
- 19:11 Work so far saved:
  - s-main: 6 saves, last "The hero sits by the fire on a log", 280 lines new
- 19:14 The guide is being written. Sit by the fire is approved.
- 19:15 The guide is approved too.
- 19:21 Work so far saved:
  - s-main: 9 saves, last "Sitting: a rocky edge in the cave, readable buttons sideways, the path ends in a point, the pop-up says where ", 312 lines new
  - go: 3 saves, last "Notes and tests for travelling to any place", 134 lines new
  - guide: 9 saves, last "Guide: the screen, its row in Settings and links under How it works", 716 lines new
- 19:25 The month as a short film is planned (`mine/film.js`) and starts as soon as one of the three builders is done. It needs its own yes before it goes online.
- 19:38 Sit by the fire is live. Travel: 23-hour roads built, 12-hour roads with a gate in work, then one reviewer (`mine/free-travel2.js`). Guide: written and every sentence checked; join it after travel, link `GUIDE_ROADS` to the real constants, then test and release. Film: being built (`mine/film.js`).
- 19:39 Work so far saved:
  - go: 6 saves, last "Roads to and from a town with a gate take 12 hours", 157 lines new
  - guide: 16 saves, last "Guide: every sentence checked against the app, missing rules added, a better search", 777 lines new
  - film: 10 saves, last "The month as a short film: picture, tune, player and saving (in progress)", 658 lines new
- 19:43 New from the owner:
  - The film goes online once its tests pass.
  - "Make sure a daily quest can be removed": it can (Hero, Daily quests, Edit, at the bottom), but nobody finds it. Being built in the copy `rows` (made from `guide`): a tap on a quest in the lists opens its page, with a clear way to remove it.
  - Meditate had no flame for sitting by the fire, because it is a checkbox. Same copy: quests whose name says you sit still for them get the flame, and a switch in the form of a quest turns it on or off.
  - The owner said yes to both: online once their tests pass.
- 19:49 Work so far saved:
  - go: 7 saves, last "Arriving after quests are done: the day counts once, and the boss comes tomorrow with its posters", 168 lines new
  - film: 13 saves, last "Film: quicker to start, three lights a day, an even pace", 670 lines new
  - rows: 16 saves, last "Guide: every sentence checked against the app, missing rules added, a better search", 873 lines new
- 19:59 Work so far saved:
  - film: 14 saves, last "Film: tests, painting goes on while it is held", 706 lines new
  - rows: 18 saves, last "Quest page: the year keeps its size, retired quests, tests and the notes", 875 lines new
- 20:19 Live: travel anywhere, 12-hour roads with a gate, the Guide (pull request 45, 433 tests, version 2026.12.26-2007). In the last tests: quests open with a tap and can be removed, the campfire icon for sitting by the fire. Next: the film (reviewer at work).
- 20:43 Everything the owner approved today is live. Not tried on a real iPhone: the film's sound, saving and sharing; sitting by the fire with the phone locked.
- 20:44 The 3D viewer is begun.
- 20:54 Work so far saved:
  - table: 4 saves, last "3D figures: the file for the iPhone's own viewer", 239 lines new
- 21:04 Work so far saved:
  - table: 9 saves, last "3D figures: guide, readme, plan and map", 335 lines new
- 22:38 The owner approved the 3D figures for going online once all tests pass.
- 22:45 Work so far saved:
  - table: 10 saves, last "3D figures: crowns sit on the head, manes and hair go round to the back, chests and houses are deep", 370 lines new
- 22:55 Work so far saved:
  - table: 10 saves, last "3D figures: crowns sit on the head, manes and hair go round to the back, chests and houses are deep", 381 lines new
- 23:31 To try on a real iPhone: On your table, the film's sound, saving and sharing, sitting by the fire with the screen on.
