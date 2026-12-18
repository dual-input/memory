---
title: Does a following aircraft move smoothly between two real PCs?
about: [flight-model]
date: 2026-11-12
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, bksq-aircraft-baronpro 0.1.1]
---

Yes. In the first flight with friends, the following pilot saw the Baron 58P move smoothly for half an hour, straight and in turns, and neither pilot saw a stop or a jump at any of 13 handovers, over a link that ran through a relay the whole time. The aircraft did drift after a handover with the autopilot engaged, which turned out to be state sync's doing, not the flight model's.

Until then, the flight model had only been tried against a stand-in pilot on our own PC ([how closely a following 58P keeps to the path](how-closely-does-a-following-58p-keep-to-the-flying-aircraft.md)). This flight, from 2026-11-11 23:18 to 2026-11-12 00:06 local time, put two pilots on two PCs, each flying the [Baron 58P](../../parts/aircraft/baron-58p.md) and each taking control in turn. The host is the pilot on our development machine, who started the session, and the joiner the pilot on the other PC.

## How it was set up

- **Both PCs** ran MSFS 2024 SunRise 12.2.282174.999 and Dual Input 0.1.0, packed from the tree of the day and installed from its Setup.exe.
- **The servers** were the bench's: its backend, one relay, and the profiles' site, all on our development machine, each reached through a Cloudflare quick tunnel that `tools/sim/friends.ts` starts.
- **The tunnels carry only HTTP**, so the two PCs never had a direct path and the link stayed on the relay. The flight shows a relayed link, not a direct one.
- What the pilots saw is by eye. The rest is read from the two cores' logs.

Earlier that day, two cores on our development machine ran through the same servers and tunnels. The session was hosted in 215ms, both members were in after 1.7 seconds, the round trip through the relay was 90ms, and the following aircraft kept within 0.01m of the flying one's path 400ms before, over 401 frames.

## What the pilots saw

- **The aircraft stood on its wheels.** After preflight, the following pilot saw the 58P on the ground at its stand, neither above it nor sunk into it. Both PCs had the same scenery at that airport, so their sims agreed on the ground's height there. Two PCs with different scenery weren't tried.
- **Flight was smooth on the following PC**, from inside the cockpit and outside, straight and in turns, through the 30 minutes from preflight's end to the joiner's leaving.
- **Control passed 13 times, each way, in level flight and in turns**, and both pilots saw no stop or jump at any of them. Each time, the PC that gave up control carried its aircraft on and [eased it back over 3 seconds](../decisions/why-does-a-following-aircraft-trail-by-400ms-and-ease-over-3s.md) onto the new pilot flying's path.
- **The autopilot stayed engaged through a handover, each way.** So the axis events `Follow` sends to move the yoke and pedals don't switch it off.
- **After a handover with the autopilot engaged, the aircraft drifted, mainly sideways**, the pilot watching said.

The drift wasn't the flight model's. A heading bug that Dual Input had jammed on one PC turned the aircraft once that PC's pilot took control, as [what made the 58P drift after a handover](what-made-the-58p-drift-after-a-handover.md) explains. The engaged autopilot on the PC taking control also [moved the trim and could roll the aircraft](what-happens-to-the-58ps-autopilot-while-it-follows.md), and that may have added to it.

## What the logs show

- **Each handover started the right routines.** Every pass of control shows, on both PCs, `Follow` starting on the one that gave it up and `Lead` on the one that took it ([when a PC leads and when it follows](../how-it-works/when-does-a-pc-lead-and-when-does-it-follow.md)).
- **No line at error, and one warning.** Near the end, the joiner quit Dual Input from its tray icon, started it again, and rejoined. The host then left the flight, so control passed to the joiner. As the joiner's sim closed, with `Lead` running, the core logged that the module had stopped with a routine live and raised its trouble notification, 1 second before the sim's quit message. Whether a closing sim should raise that is a question for the part that watches the module.
- **The cores' loops were busy 0.89% of a minute at most** on the joiner's PC and 1.67% on the host's.

## What has changed since

The flight ran Dual Input 0.1.0. Since then, the heading bug that caused the drift was fixed on 2026-11-18. And since 2026-12-06, a pilot who enters the flight has their aircraft written at the pilot flying's place at once, where 0.1.0 eased it there over 3 seconds when it was within 1km.

A later flight with friends, in a Cessna 172 on 2026-12-05, found its first six takeovers smooth too, before quick handovers with the autopilot engaged rolled the aircraft into the water, which [the C172's autopilot note](what-happens-to-the-c172s-autopilot-through-quick-handovers.md) covers.

## Where to check

The two cores' logs, with the pilots' session names replaced by `pilot-a` for the joiner and `pilot-b` for the host, in `experiments/areas/flight-model/results/`:

- `2026-11-11-flight-with-friends-pilot-b-core-log.txt`, the host's.
- `2026-11-11-flight-with-friends-pilot-a-core-log.txt`, the joiner's, up to the tray's Quit.
- `2026-11-11-flight-with-friends-pilot-a-core-log-after-the-quit.txt`, the joiner's after it started Dual Input again.

The three recordings of the flight, 28.0 MB, 15.5 MB, and 39.1 MB, stay off the public tree.
