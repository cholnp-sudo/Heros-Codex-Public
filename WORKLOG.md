# Work log

For whoever carries on, also after running out of tokens. Times are UTC. Delete this file and `prototypes/` before a pull request to `main`.

## Where things stand
- **Live since 26 December 2026, 12:33:** your hero, the character creator, firelight, pulling and swiping, safe edits ([pull request 42](https://github.com/cholnp-sudo/Heros-Codex-Public/pull/42)). The owner had approved putting that version online.
- **On this branch, not live: towns.** The owner said "work on the next thing after you finish" and hasn't seen the towns yet. They need a yes in the chat before they go online.

## Towns: what is done
- Rules, drawings, screen, map, titles, achievements, sample save and nine tests. Lines in `CLAUDE.md` and `PLAN.md`.
- Your hero walks ahead of the wagon when the camp travels, stands in the month and year recaps, and is not at the fire during planned time away.

## Towns: what is left
1. Two reviewers look at the joined version (code, screens). Join what they mend from `t-code` and `t-eyes`.
2. The whole test suite and `tests/updates.py` once more on the final version.
3. Pictures for the owner, then ask whether it may go online.

## After that
The other three ideas, in this order: sit by the fire, your month as a short film, companions on your table (order chosen by the owner). Drafts are in `prototypes/table-film-and-fire.patch`.

## Log
- 12:33 Version `2026.12.26-1227` merged: 371 of 371 tests, 16 of 16 update cases.
- 12:36 Branch started anew from `main`, towns brought in as one commit.
- 12:45 Work so far saved:
  - t-looks: 1 saves, last "Towns: every house has a dark line around it like the camp, and the gate is built like the town it belongs to", 25 lines new
- 12:55 Work so far saved:
  - t-looks: 6 saves, last "Recaps show a town as it stood at the end of that month or year", 98 lines new
  - t-rules: 2 saves, last "Towns: the sign beside the embers and the map know about them too", 26 lines new
  - t-use: 1 saves, last "Towns: a sign until you have looked, embers that say Build, another town from its top, and the way to the map ", 36 lines new
- 13:05 Work so far saved:
  - t-looks: 9 saves, last "The sign with the waiting embers hangs lower, so the first house of a town can be seen", 106 lines new
  - t-use: 4 saves, last "Leave out code nobody uses", 39 lines new
- 13:09 Usage limit. Looks, rules and use were checked by then, all mends saved.
- 18:25 Carried on: the three copies joined (`8f90760`), 24 of 24 town tests pass, whole suite and two fresh reviewers running.
- 18:36 Last check joined: snow on trees is dark at night, two small mends. The first suite run gave no result (computer too busy), so it runs again in smaller parts on the final version.
- 18:39 Final version `2026.12.26-1832`: 398 of 398 tests, 16 of 16 update cases. Waiting for the owner's yes.
- 18:41 The owner said yes to the towns, with one change: Smeltwick is now Ironkettle.
