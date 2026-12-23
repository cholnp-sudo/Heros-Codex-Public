# Plan

What is live, what may come next, and what was decided. Kept here so any session, on any computer, can pick up from it. Update it when a feature goes live or the owner decides something. No personal details: this file is public.

**What the owner wants:** an incremental game blended with streaks, flashy and ambitious, in the spirit of the original. Visible changes often, in small steps. Every feature brings something new to look at. Only real habits are rewarded, and a missed day never costs anything or causes guilt.

## Live (as of 2026-12-23)
First-week egg, automatic XP, streak shields, growing camp, quests on chosen days, companion expeditions, weekly boss with trophies, companion skills, morning vow, star map, stories with two endings, the road back, boss relics and gear.

Look and layout, round one: richer campfire scene, camp dock, one-row skills, quest ideas to pick from by skill. First 16-bit companions, moving by the fire: cat, dog, parrot, phoenix, red dragon. Then the 13 other companions found at level 5, and the 20 others in the first tier, so every companion an egg can hold. Then the level 10 tier, in two batches, and the 13 legendary beasts of the level 15 tier. All 46 line icons redrawn as pixel icons.

Owner's choices: every boss win leaves a relic, first wins included. The quest ideas list is approved as it stands: ask before changing it, and leave quests people already have alone. Companions are redrawn in 16-bit style.

## Under way
- **16-bit companions.** The first tier and the level 10 tier are done. 24 companions are left, all in the level 15 tier (`TIER_POOLS` in 18-companions.js): 12 giants and monsters (titan, colossus, elderdragon, hydra, cerberus, cyclops, yeti, sauropod, lochness, kaiju, oni, emperorslime), then 12 magic folk and spirits (vampire, wingedeye, djinn, mindflayer, mermaid, centaur, fairy, dwarf, gnome, leprechaun, baku, tengu). So far they move only at the camp, not on the companion screens. Check `git log` and the open branches for the latest batch.

## Next (the owner picks; one feature at a time)
1. **The trail.** Suggested, not approved yet. Each silver or gold week moves the camp one stop to a new view. Camp, level and companions are always kept. It replaces the older idea of big seasons every few months, which the owner found too slow.
2. **Monthly recap.** The month on one page.
3. **Apple Health.** Web apps can't read it directly. Idea: run an iPhone Shortcut, then tap "Paste from Health" in the app. A Shortcut's links tend to open the website instead of the installed app, so it probably can't tick quests by itself. Try something tiny on a real phone first.

4. **Look and layout, round two.** More companion movement (they only move at the camp so far) and the pop-up screens. Pixel icons are done.

## Later: feats of strength (the owner wants this; not started)
One-of-a-kind items for doing something truly impressive, once. Each is a small 16-bit drawing in the same style as the companions, inspired by a game the owner loves. Together they fill a trophy haul you can look through. These sit above achievements (many, some easy) and boss relics (earned again and again).

**Feats.** The owner's example: every goal met for 10 weeks straight. Ideas to choose from, not approved: a gold week ten weeks in a row, a quest every day for a year, ten boss wins in a row, every skill at level 10, coming back after a long time away and keeping a 30-day streak.

**Running list of items.** Add to it whenever the owner names something. "Asked for" is the owner's own pick; the rest are suggestions.

| Game | Item | Status |
|---|---|---|
| Hollow Knight: Silksong | Hornet's needle, with its thread | Asked for |
| Baldur's Gate 3 | The Artifact (the Astral Prism) | Asked for |
| Hollow Knight | The old nail | Suggested |
| Outer Wilds | A marshmallow on a stick, a warp core or a banjo | Game named, item suggested |
| Hades II | The Witch's Staff or the Moonstone Axe | Game named, item suggested |
| Monster Hunter: World | A lantern of scoutflies or a well-done steak | Game named, item suggested |
| Monster Hunter Wilds | The Hook Slinger | Game named, item suggested |

**To settle before building**
- Which feat earns which item, and the final list.
- Whether feats already done in the past count. Suggested: yes, worked out from the log.
- Whether unearned items show as dark shapes or stay a surprise. Avoid a countdown that makes one missed day feel like losing ten weeks: that goes against "a missed day never causes guilt".
- Whether shields and rest days keep a run going. Suggested: yes.
- The app is public and these belong to other studios. Draw everything from scratch as a tribute, never copy game art or logos, and decide whether to use the real names or a nod to them.
- An item, once earned, is kept for good.

## Decided against
- Losing health for missed days.
- A coin shop. Embers are fine because they only build the camp and gear.
- Reminders, for now: they need a server.
