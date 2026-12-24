---
title: Which colors read in both of Discord's themes?
about: [profiles/submission-bot]
date: 2026-12-07
evidence: measured
seen_on: ["Discord's web client, 2026-12-07"]
code: [src/bot/dev/icons.ts, tools/bot.ts]
---

Mid-tones, which are neither light nor dark: ours have a contrast of about 3:1 or more against both the light theme's white and the dark theme's gray. An emoji or a picture keeps its colors in both themes, so one drawn for the dark theme can vanish in the light one. This came up with the icons and badges that the [submission bot](../../parts/profiles/submission-bot.md) shows on Dual Input's Discord server, on [its cards about aircraft profiles](../how-it-works/what-does-the-bot-post-on-discord.md).

## The icons' colors

| Color | Used for | On white | On the dark theme's `#393a41` |
| --- | --- | --- | --- |
| Gray `#8b8b93` | Waiting, running, ended, and icons that show no state | 3.38:1 | 3.35:1 |
| Green `#28a05a` | Live | 3.35:1 | 3.38:1 |
| Red `#e5534b` | Failed | 3.70:1 | 3.06:1 |
| Amber `#c98a12` | Outdated | 2.95:1 | 3.84:1 |

We computed these from the colors, and checked them by eye on a drawing of both cards. The cost is that in the dark theme, the icons are dimmer than the text beside them.

## What didn't work

We first drew the icons for the dark theme, then switched Discord to its light one, where a card is white. The icons in the dark theme's text color couldn't be seen at all, and the ⋯ button looked empty. None of the others reached 3:1 either:

| Color | On white |
| --- | --- |
| The dark theme's text color, `#dbdee1` | 1.35:1 |
| The amber of our apps' dark theme | 1.72:1 |
| Its green | 1.81:1 |
| Gray `#a1a1a1` | 2.58:1 |
| Its red | 2.80:1 |

## The badges need another answer

A badge is a small square tile with a profile's status, such as Complete. The first ones were see-through white, at 5% to 20%, over the dark theme. In the light theme, Complete and Module all but disappeared, Partial and Flawless were faint, and only Experimental's amber read.

Mid-tones didn't help there. Complete and Module came out looking like Partial, and Flawless looked purple.

So the tiles are opaque and dark, and in the light theme they show as dark chips:

| Badge | Fill |
| --- | --- |
| Partial, Module | Dark gray `#2e2f34` |
| Complete | A step lighter, `#3b3c42` |
| Flawless | A gray tinted from violet to sky, `#4e4d5c` to `#44515c` |
| Experimental | Dark amber `#3a301c` |
| A profile that isn't live | `#2a2b30`, with a faint icon and no word |

They have no edge. We tried a line of 1px on a tile drawn at twice its size, and once Discord had shrunk it to 85px, it looked thin and uneven at the corners on an ordinary screen. Without one, only the fill sets a tile apart from the post around it in the dark theme.

## Changing one

Check a new color against both backgrounds. For the ⋯, check a button's too: in the light theme that's about `#efeff0` rather than white, and our gray has about 2.9:1 on it.

The icons are in `src/bot/dev/icons.ts`, and `node tools/bot.ts preview <channel ID>` uploads them. It also deletes each one it replaces, at once, though the live bot goes on naming the old one until its next deploy, and so do the cards it no longer redraws. We haven't looked at what Discord shows for a deleted emoji.

The badges are in `chips` in `tools/bot.ts`, and `node tools/bot.ts chips` draws and deploys them.
