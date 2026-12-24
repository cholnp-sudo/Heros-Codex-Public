# Boss tab and fair progression: ideas to settle

Notes for the owner's request of 2026-12-23. Suggested steps 1 to 3 (the steady boss) and the Boss tab are approved and built; the rest is not approved yet. No personal details: this file is public.

**The request.** A tab of its own for the boss fight, with a bigger boss and companions fighting it, where you can see who does what. And a progression that rewards being consistent without always asking for more: "I want it to encourage me to do better, but I also don't want it to punish me to do better."

## What happened before the steady boss
- A boss's health is a share of the XP your quests could give that week. It starts at 60%, goes up 4 points after every win (to 80% at most) and down 5 after a loss (to 45% at least).
- So winning makes the next fight harder, and planning more quests does too.
- Companions, gear and stars push the other way, but the rising bar eats what they give.

Two simulated years, using the app's boss numbers and five daily quests (simplified: no streak bonus, no weekly quests):

| You finish | Help from gear and companions | Weeks won today | Weeks won with a steady bar |
|---|---|---|---|
| 55% of quests | none | 55% | 66% |
| 70% | none | **61%** | **98%** |
| 70% | 15% | 82% | 100% |
| 85% | 15% | 100%, on day 5.8 | 100%, on day 4.5 |

Going from 55% to 70% is a big real improvement, and today it barely shows. The same effort spread over 8 planned quests instead of 5 drops from 87% of weeks won to 55%.

## Five ideas
1. **The steady bar.** Health stays at 60% of a normal week and never rises because you won. It still eases after a loss.
   - For: keeping up a good habit always wins. Gear and loyalty show as earlier wins. Small change.
   - Against: a strong hero wins by Wednesday, and the rest of the week has no fight.
2. **Pick your fight.** The normal boss is always there. Once you have beaten it, you may choose a fierce one for a special trophy.
   - For: a challenge is an invitation, never a result of doing well.
   - Against: some people will feel they ought to take it. In the simulation, anyone finishing 85% or more also wins the fiercest one, so it must not pay in anything you need.
3. **One long hunt.** The boss stays until beaten and damage is never lost.
   - For: no lost weeks at all.
   - Against: no weekly rhythm, and a slow month means the same boss for a month.
4. **Hero power.** Bosses have fixed levels and your lifetime total makes you stronger.
   - For: the classic feeling of growing.
   - Against: sooner or later bosses are trivial or must rise again, which is the same treadmill. Someone with few quests falls behind someone with many.
5. **Keeper ranks.** A quest you keep for 4, 12, 26 and 52 weeks earns a rank. The count pauses when you do, and never goes back.
   - For: rewards holding steady, which is the point of a habit. Fits legendary items.
   - Against: slow, so it can't carry the week alone.

## Audit
**First pass: does it answer the request?** 1 and 5 do. 2 does if it stays optional. 3 removes losing but not the pressure. 4 brings the treadmill back. Dropped: 4.

**Second pass: how could it go wrong?**
- *Doing too much.* If extra damage keeps paying after a win, it rewards overdoing it. So what is left of the week earns a little, up to what you had planned and no further.
- *Ill or away.* A lost week costs nothing, as now. Ranks pause. No "in a row" for the best items unless shields and rest days count.
- *Planning more.* Today a new quest makes the boss tougher. A new quest should be a bonus for its first weeks, and health needs a ceiling, so past a full life extra quests only help. This is the "diminishing returns" point.
- *Planning less to win easily.* Possible, but it only fools yourself, and fewer quests earn less XP. Accept it.
- *Too easy.* Someone finishing a little over half their quests still loses about a third of weeks without help, so there is something to grow into.

**Third pass: does each part have one job?**
| Part | Its job | Rewards |
|---|---|---|
| Boss | This week | Showing up most days |
| Companions | Style: how you like to fight | Travelling together |
| Gear | Winning sooner | Bosses beaten over months |
| Keeper ranks | The long run | A habit kept, not raised |
| Legendary items | A story to tell | One truly special thing, once |

Idea 3 clashes with the weekly boss, so it is kept only for a rare guest boss that stays a whole month.

## Suggested
**Steady bar + Keeper ranks first, then Pick your fight.**
1. Health is about 60% of a normal week and never rises after a win. It can still drop after a loss.
2. A new quest is all bonus for its first two weeks. Past a ceiling, more quests never add health.
3. After an early win, the boss's hoard lies open: the rest of the week adds a few embers, up to your plan. Resting is fine.
4. Keeper ranks at 4, 12, 26 and 52 weeks. A week counts if you did the quest at least half as often as planned.
5. Later, a fierce boss by choice. Not beating it still counts as a normal win if you did enough for that. It pays in looks only.
6. Legendary items reward time and moments, never "more than last time".

Wins and gear already earned stay. A boss already here keeps its health; the change starts the next Monday.

## The Boss tab (built)
Decided with the owner: Boss takes the place of Trophies, the bar on Quests opens it, three companions of different kinds, all attacking, helpers at a third of their strength, no healer.

**How the skills compared.** 18 kinds of player were simulated: six quest lists, each finished 50, 75 or 95% of the time. Extra damage until the boss falls, for a bonded companion:

| Kind | Before | Now |
|---|---|---|
| Strength | 9 to 56% | 12 to 25% |
| Dexterity | 0 to 85% | 12 to 25% |
| Constitution | 7 to 23% | 13 to 23% |
| Intelligence | 9 to 18% | 17 to 20% |
| Wisdom | 6 to 20% | 13 to 21% |
| Charisma | 5 to 25% | 12 to 25% |
| Starters and hatched | 18% | 18% |

Three companions at full strength would beat most bosses before Thursday is over, which is why the helpers hit at a third.

## Weekly quests, tried out (December 2026)

Pretend years with only weekly quests (six of them, 25 times a week), and with other lists. Before the rule such a year brought no supplies, loyalty or stars.

The last rule in the table was built, in `29-weekly.js`.

| Rule | Keeps the plan: trips, loyalty | 12 tiny weekly quests: loyalty | Verdict |
|---|---|---|---|
| Before | 0, 0 | 0 | |
| 3 points for every goal met | 240, 831 | 1,749 | Many tiny quests pay far more than perfect daily ones (about 1,050) |
| 3 points when all goals are met | 51, 78 | 72 | Hardly anything |
| 1 point each time, up to the goal, 3 a day at most with the medal | 345, 999 | 534 | Like a gold day at most, so nobody gains by splitting quests |

The last three also let a week of weekly quests open the map (all nine places instead of four) and light a star. Near-perfect daily people get almost nothing extra. A streak in weeks: if one short week ends it, the longest is 7 to 32 weeks a year for someone who keeps about nine goals in ten; if a week that is at least half done makes it wait, 43 to 49.
