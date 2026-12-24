---
title: Make a figure in no seat look good
about: [figures]
date: 2026-11-22
type: feature
status: later
project: better-figures
needs: [sim]
code: [src/features/avatars/routines/src/lib.rs, src/features/avatars/efb/part.tsx]
---

A figure whose pilot's camera is in no seat, in the cabin or in an aircraft whose profile has no seats, doesn't look good yet. The routine draws its head at the camera and its two hands where an invisible standing body's would be: at rest they hang at that body's hip height in mid-air, and they reach out from there for what the pilot selects (`root_of` and the `BODY_HEAD` mask in `src/features/avatars/routines/src/lib.rs`). On stage 16's first flight with friends, a pilot saw the other as "a head and a hand floating in the rear of the cabin" ([the old figures' log](https://github.com/dual-input/dualinput/blob/c951b9399852500567c4f0ed37d398c568bbe72b/record/areas/avatars/log.md), 2026-11-12), though [a camera bug](../findings/where-does-the-camera-read-on-a-following-pc.md) put them there.

Two places say something else. [Where does a pilot's figure sit or stand?](../how-it-works/where-does-a-pilots-figure-sit-or-stand.md) has a pilot in no seat show as a head at the camera, and the Figures tab says that in an aircraft whose profile has no seats, "figures show as floating heads only" (`src/features/avatars/efb/part.tsx`).

It's done when:

- We've looked at the options in the sim, such as a head alone, a head and hands, or a torso for the hands to hang from, and picked the one that looks good.
- The routine draws it, and the note above, the Figures tab's note, and the pilots' docs (`docs/pilots/figures.mdx`) describe it.
