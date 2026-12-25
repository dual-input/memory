---
title: Play a flight back as a timeline
about: [architecture/recording]
date: 2026-12-25
type: feature
status: later
code: [src/engines/recording-format, src/apps/core/src/recording, src/platform/recording, tools/replay.ts]
---

After a flight, a crew could look back at what happened in the cockpit and when: which switch was moved, by whom, and when control passed. Dual Input already records everything this needs on each pilot's PC, but in a form that only we can use, to find bugs. Turning that into something a pilot can read is the work.

It's for friends who want to look back at a flight, and not for scoring one ([what Dual Input won't do](../decisions/what-wont-dual-input-do.md)). It would help us too, to see where two cockpits stopped matching.

We agreed to give it no format of its own in the first version, and to build it only if it fits without bending the rest of the design (user, 2026-10-16).

## What it can stand on

- **Every flight is recorded whole.** The core, Dual Input's main program on each PC, keeps [everything that reaches it](../how-it-works/what-does-a-recording-hold.md), with its time: what the sim reported and what the other pilots' PCs sent.
- **A recording can be run again.** [A replay](../how-it-works/how-is-a-recording-replayed.md) feeds it to the same version of the core, which then decides everything as it did in the flight. A flight of 47 minutes took 67 seconds.
- **Each run also has a log in plain text.** [It has a line](../how-it-works/what-does-the-cores-log-hold.md) for what a pilot would notice, such as control passing, a control that couldn't be set, or a lost connection. A switch that synced as it should gets no line. It stops at 16 MB.
- **The Sync log knows more.** It shows people who write profiles [each step of a synced change](../how-it-works/what-does-a-row-in-the-sync-log-show.md). A replay could make one for a whole flight, though [nothing builds that yet](../how-it-works/how-does-a-sync-decision-reach-the-sync-log.md#the-log-of-a-recording).
- **Changes can be played into a cockpit.** [The recorder](../how-it-works/how-does-the-recorder-play-a-recording-back.md) in the profile extension does it with a short recording of its own, for one person trying a profile. It would matter if a timeline should move the switches in the sim as well as list them.

## What a recording can't give a timeline yet

- **A list of what happened.** It holds raw messages. What they mean comes out only as the core works through them again, and a replay throws away what the core puts out, except for its log.
- **Flights from an older version.** Only the exact version that made a recording can replay it. For bug reports, our tool downloads that release first.
- **Where a flight begins and ends.** A recording runs from the core's start to its exit, so it can hold several sessions or none, and nothing lists them. [The index planned for uploading bug reports](pilots-upload-their-part-of-a-bug-report.md#the-index) would.
- **The whole crew.** Each PC records its own side, by its own clock. To put two side by side, their times have to be matched. Each core does [estimate the others' clocks](../how-it-works/how-does-a-core-estimate-another-pcs-clock.md) during a flight, so a replay should get the same estimates again (inference).
- **Something safe to share.** A recording can hold [the path of the pilot's home folder](../how-it-works/what-stays-out-of-a-log-and-a-recording.md), which often has their name in it. So it can't simply be passed to a friend.
- **Old flights.** Past 1 GB in all, [the oldest go](../how-it-works/what-does-each-pc-keep-of-its-recordings.md).

## What to decide

- **What the timeline reads.** It could replay the recording, which works for flights already flown but needs each one's own version of the core. Or the core could write a small file of its own as it flies, with only what a timeline shows. A later version could read that and a friend could have it, but it would cover only flights made from then on.
- **What it shows.** Every change, or only what a pilot would call an event. A knob turned in a busy approach can send up to 20 values a second.
- **Whether it only lists, or also plays back in the sim.**
- **Where it opens:** in the app in the sim, in the tray app, or on a web page.

Checked against the code on 2026-12-25.
