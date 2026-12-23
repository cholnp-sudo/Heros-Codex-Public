# Plan

What is live, what may come next, and what was decided. Kept here so any session, on any computer, can pick up from it. Update it when a feature goes live or the owner decides something. No personal details: this file is public.

**What the owner wants:** an incremental game blended with streaks, flashy and ambitious, in the spirit of the original. Visible changes often, in small steps. Every feature brings something new to look at. Only real habits are rewarded, and a missed day never costs anything or causes guilt.

## Live (as of 2026-12-23)
First-week egg, automatic XP, streak shields, growing camp, quests on chosen days, companion expeditions, weekly boss with trophies, companion skills, morning vow, star map, stories with two endings, the road back, boss relics and gear.

Look and layout, round one: richer campfire scene, camp dock, one-row skills, quest ideas to pick from by skill. First 16-bit companions, moving by the fire: cat, dog, parrot, phoenix, red dragon. Then the 13 other companions found at level 5, and the 20 others in the first tier, so every companion an egg can hold. Then the level 10 tier in two batches, and the level 15 tier in three: beasts, giants, and magic folk with the lich. All 111 companions are redrawn. All 46 line icons redrawn as pixel icons.

Owner's choices: every boss win leaves a relic, first wins included. The quest ideas list is approved as it stands: ask before changing it, and leave quests people already have alone. Companions are redrawn in 16-bit style: 48x48 pixels, six tones per colour.

## Live since December 2026
- **The steady boss.** Health is 60% of a normal week and never rises because of a win; each loss eases it by 5 points for good, down to 45%. A new quest is all bonus for two weeks. Past 160 XP a day (about eight medium quests) more quests never add health. After an early win, a chest of embers fills up until Sunday: 1 for every 10 damage, up to the plan. A boss already here keeps its health.
- **The six bosses in 16-bit**, moving in the camp and on the boss screen.
- **The bounty board.** Three posters a week, all with the same health. You can swap until your first hit, and the top poster comes by itself if you don't choose. Next week's posters go up as soon as this week's boss is beaten. The one that got away comes back on a poster, and beaten bosses can be called back from the book of bosses. A boss already here stays.
- **Four new bosses** with it: the Lord of the Lidless Tower, the Whispering Lich, the Queen of Five Storms and the Old King of the Deep. Each leaves a relic of one of the first six, and a trophy that stands on a pole beside the tent.
- **Livelier bosses:** on the boss screen they blink, flinch when tapped and have something drifting around them. Beaten ones sleep.
- The Trophy Hall achievement now asks for six different bosses, so nobody loses it as more are added.

## Under way
- **The camp makeover**, on branch `claude/dazzling-pasteur-jf46gp`: a check of everything in the camp, redrawn to match the 16-bit companions and bosses, in batches with before and after pictures.
  1. **Buildings: live since 2026-12-23.** Tent, fire pit, forge, garden and watchtower at every level, with flags and lamp light.
  2. **Small things: live since 2026-12-23.** The 9 decorations, 6 keepsakes, gear stand, 4 boss trophies, hoard chest, bounty board, egg (now in a nest, with light through the cracks) and streak shields. The same drawings show in the camp and on their screens.
  3. **The land: built, waiting for the owner to look.** Sky with a real sunset, sun and moon, ribbed mountains with snow, trees that change with the season, flowers, leaves and stones on the ground, clouds, and the three boss scenes (mushroom forest, volcano, northern lights).

## Next (the owner picks; one feature at a time)
1. **The trail.** Suggested, not approved yet. Each silver or gold week moves the camp one stop to a new view. Camp, level and companions are always kept. It replaces the older idea of big seasons every few months, which the owner found too slow.
   - New places start from the standard set by the camp makeover (under way).
2. **Boss tab.** Asked for by the owner. A tab with a big boss and companions fighting it, where you can see what each one does (healing, extra damage and so on). Ideas and what to settle are in `PROGRESSION.md`, with keeper ranks and a fierce boss by choice as later steps.
3. **More new bosses**, in batches, for the bounty board. Always our own version with its own name and look. The list is in `BOSSES.md`; the owner picks which come next.
4. **Recaps, monthly and yearly.** Asked for by the owner. The month on one page. And a yearly one in the style of Spotify Wrapped: a run of full-screen pages to swipe through, with your year's big numbers and best moments.
5. **Apple Health.** Web apps can't read it directly. Idea: run an iPhone Shortcut, then tap "Paste from Health" in the app. A Shortcut's links tend to open the website instead of the installed app, so it probably can't tick quests by itself. Try something tiny on a real phone first.
6. **Look and layout, round two.** More companion movement (they only move at the camp so far) and the pop-up screens. Pixel icons are done.

## Later: feats of strength (the owner wants this; not started)
One-of-a-kind items for doing something truly impressive, once. Each is a small 16-bit drawing in the same style as the companions, inspired by a game, book or film the owner loves. Together they fill a trophy haul you can look through. These sit above achievements (many, some easy) and boss relics (earned again and again).

**Getting the item should feel like a moment** (asked for by the owner). It never just appears in the trophy room:
- Completing a feat drops a chest into the camp. It lands with a thump and waits there, glowing, until you tap it.
- Tapping plays a treasure opening: the chest shakes, bursts open in light, and the item rises out with its name, its story and the feat you did.
- Only then does it go to the trophy haul, with **the date the feat was completed**. That is the day of the last quest it needed, not the day the chest was opened.
- Suggested: several feats at once wait as several chests, opened one by one. An unopened chest is never lost. Feats already done in the past come as chests too, with their real dates from the log. People who turn off movement on their phone get the same reveal without the shaking.
- The boss hoard chest (`hoardChest()` in 25-boss.js) is a start for the drawing, but this one should look different and richer, so the two are never mixed up.

**The running list is in `FEATS.md`:** items, titles and draft feats for each game, film and book the owner loves. Bosses from the same worlds are in `BOSSES.md`. Add to it whenever the owner names something. The owner wants the work under way finished first.

**To settle before building**
- Which feat earns which item, and the final list.
- Whether feats already done in the past count. Suggested: yes, worked out from the log.
- Whether unearned items show as dark shapes or stay a surprise. Avoid a countdown that makes one missed day feel like losing ten weeks: that goes against "a missed day never causes guilt".
- Whether shields and rest days keep a run going. Suggested: yes.
- The app is public and these belong to other studios. Draw everything from scratch and never copy game art or logos. The owner is fine with our own versions that keep the spirit; suggested as the rule for the public app, names included.
- An item, once earned, is kept for good.

## Decided against
- Losing health for missed days.
- A coin shop. Embers are fine because they only build the camp and gear.
- Reminders, for now: they need a server.
