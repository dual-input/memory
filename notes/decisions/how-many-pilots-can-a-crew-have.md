---
title: How many pilots can a crew have?
about: [architecture/network, sync]
date: 2026-12-19
rests_on: [does-a-session-work-with-more-than-two-pilots]
---

Twenty-five (user, 2026-12-19). Nothing in Dual Input stops a 26th from joining. It's the number we promise works, and the one our relay's limit for each pilot is sized for.

It was picked as a number no crew is likely to reach, and one we could test right away: the [bench](../findings/does-a-session-work-with-more-than-two-pilots.md) ran a session of 25 from start to end once the relay's limit went up. Supporting it took no rework, only fixes that a crew of three needed too.

## What it was chosen over

- **A warning when many of a crew are on our relay.** The thought was that a big crew all on our relay should host a relay of its own, and that the app would say so above five. But the relay server itself had room. What ran out was the limit we set on each pilot, which is one number, so we raised it instead.
- **A hard limit on joining.** A crew that's larger still might work, and nothing breaks for the others when it doesn't.

## What limits a crew past 25

- **Our relay's limit for each pilot,** 2 MiB a second, which a pilot flying who shares traffic and audio would reach at about 50 pilots, by arithmetic.
- **The pilot flying's upload,** about 7 Mbit/s at 25 when they share AI traffic and ATC audio. This one comes first for many homes.
- **The session's own values,** of which each PC keeps [at most 32 members'](../how-it-works/how-do-the-cores-agree-on-the-sessions-state.md#how-the-values-travel). A 33rd pilot's name and Ready would be dropped.
- **Figures,** of which each PC shows [at most eight](../how-it-works/what-are-the-figures-known-limits.md).
