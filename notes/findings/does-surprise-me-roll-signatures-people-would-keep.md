---
title: Does Surprise me roll signatures people would keep?
about: [efb-app]
date: 2026-12-16
evidence: measured
seen_on: [two agent reviewers new to the work, 90 rolls each, on 2026-12-16]
code: [src/packages/signature/src/hand.ts, src/bot/pages/src/signature.tsx, src/bot/src/link.ts]
---

More often than not, since 2026-12-16: a reviewer who judged 90 rolls of the new dice would keep 51 and called only 4 bad, where the same reviewer kept 23 of 90 rolls of the old dice and called 24 bad. We then changed the dice a little more, so the rolls as they are today have been judged only by our own eye.

A signature is how someone who wrote part of an aircraft's profile signs it: their name in a handwriting, a color of pen, a slant and other bends, and maybe a stroke under it. "Surprise me" is the button that rolls a new one on the page where they make it, which our bot links from Discord (`src/bot`). Until they save their own, everyone signs in the one their account's ID rolls, by the same dice (`handOf` in `src/packages/signature/src/hand.ts`). So a bad roll isn't only a bad suggestion: it's what pilots read under the profile's notes, on the [authors' notes slip](../decisions/why-are-the-authors-notes-a-handwritten-slip.md) on the EFB app's home, the one place pilots see signatures.

## How the rolls were judged

Two reviewers, each an agent new to the work, sorted rolls into keep, dull, and bad, on names as people pick them, such as "TOGA", "JetJockey88", and "xX_Viper_Xx", rather than the easy names and the one seed we had tuned the dice by eye on.

| Reviewer | Rolls | Keep | Dull | Bad |
| --- | --- | --- | --- | --- |
| The first, on the old dice | 90 | 39 | 33 | 18 |
| The second, on the old dice | 90 | 23 | 43 | 24 |
| The second, on the new dice, mixed with the old and not told there were two | 90 | 51 | 35 | 4 |

## What made the bad ones and the dull ones

- **Bad: a name the handwriting misreads.** The joined hands were never drawn for capitals side by side or for most digits, so TOGA's letters ran together, and a 1 read as a T.
- **Dull: a name that looks like a font.** Rolls that stood nearly upright at their font's own width looked typed, not signed.

## What a stroke under the name does

It helps a printed hand and hurts a joined one. Of the second reviewer's 90 rolls of the new dice:

| Hand | With a stroke | Without one |
| --- | --- | --- |
| Printed | 3 of 16 kept | 0 of 12 kept |
| Joined | 26 of 37 kept | 22 of 25 kept |

## What changed in the dice

`ROLLS` in `src/packages/signature/src/hand.ts` gives each handwriting its own rules:

- **Whether it's joined,** and a joined hand comes up twice as often as a printed one, since it looks most like a signature.
- **How far it leans each way.** Every roll leans one way or the other, never nearly upright. A quarter of the rolls lean left, among the handwritings that can, and the two printed ones drawn upright lean only right, since leaning left they look crooked.
- **The names it misreads,** which it's never rolled for: four of the five joined hands, and one printed one, skip any name with two capitals side by side, and most skip the letters and digits it draws as others, such as Homemade Apple's T and I, which read as a J. Two handwritings misread no name, so every name has some to roll.

A stroke comes under 35% of the joined rolls and 75% of the printed ones (`STROKES`). We set those shares, and made a few small fixes, after the second review, and judged 90 more rolls by our own eye, with no reviewer since.

"Surprise me" rolls afresh each press, in the pen color the author already picked and never in the handwriting they're looking at, so each press shows a change (`surprise` in `src/bot/pages/src/signature.tsx`).

## Watch for

A change to `ROLLS` changes the signature of everyone who never saved their own, on every profile they signed ([profiles credit everyone who wrote them](../changes/2026-12-16-profiles-credit-who-wrote-them.md)). That includes anyone who kept the roll their ID gave them, since the bot saves a signature only when it differs from that roll (`pickHand` in `src/bot/src/link.ts`).
