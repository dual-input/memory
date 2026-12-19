---
title: Does a session work with more than two pilots?
about: [sync/cockpit-stream, sync/state-sync, flight-model, architecture/network]
date: 2026-12-19
evidence: measured
seen_on: [Dual Input 0.6.0 on the bench, with no real sim]
code: [src/platform/cockpit-stream/src/lib.rs, src/platform/session/src/control.rs]
---

Yes, up to six on the test bench, as long as nobody's Dual Input crashes. Nothing in Dual Input limits how many pilots join. No more than two pilots have ever flown together in the real sim, so [that's still to try](../items/fly-with-a-crew-of-three-or-more.md).

The bench runs each pilot's Dual Input on one PC, with a stand-in for the sim, and sends everything through a relay of its own. So this shows what Dual Input does, and nothing about five real sims or five home networks.

## What worked with five pilots

- **Starting.** All five joined, loaded, got through preflight, and caught up.
- **Changes.** Each pilot's change reached the other four within 54ms. When all five moved the same control at the same moment, every cockpit ended on the same value, 15 times out of 15, and the pilot flying's change won each time. It also came out the same when only the four who follow did it.
- **Control.** It went to each of the five in turn, and all five PCs agreed within 59ms.
- **Flying.** Every following aircraft stayed within 1cm of where it should be, through each change of control. It was 2cm with eight.
- **Joining late.** A fifth pilot who joined four in flight got the cockpit as it was, and a change made while they caught up.
- **Leaving.** When the pilot flying left, the rest agreed on who flies next, down to the last two.
- **One pilot's internet dropping.** Another pilot changed a control and left before the first was back. The pilot still got the change, because every PC keeps the others' changes and sends them on when a connection comes back.

## What didn't

- **The pilot flying's Dual Input crashes and comes back.** From then on, the pilots it didn't reconnect to first get no more changes from that pilot or from the new pilot flying. It took only three pilots, and happened every time. [The bug](../items/a-third-pilot-stops-getting-changes-after-a-crash.md) has the cause.
- **Dual Input crashes on two PCs at once.** One run in two with three pilots ended the session for one of them, while the third was still flying. [Sync for crews of three and more](../items/sync-for-more-than-two-pilots.md) has why.

## How many the relay carries

The pilot sending the most, who flies and shares AI traffic and ATC audio, sends a copy of everything to each other pilot. [The relay's cap](../how-it-works/how-does-a-core-send-what-matters-first.md) is 256 KiB a second for each pilot. With every pilot on the relay:

| Pilots | The busiest sender, of the cap | Its upload | Cockpit changes arrive |
| --- | --- | --- | --- |
| 2 | 13% | 0.28 Mbit/s | at once |
| 5 | 54% | 1.13 Mbit/s | at once |
| 6 | 67% | 1.41 Mbit/s | at once |
| 7 | 80% | 1.65 Mbit/s | 9 to 13 seconds late |
| 8 | 84% | 1.72 Mbit/s | over 30 seconds late |

Flight samples, traffic, and audio always go out first, and cockpit changes wait for what's left under the cap. With seven pilots, too little is left. The rest of a crew, who send far less, stay well under it, and pilots who connect directly have no cap. The measured share stays below 100% because Dual Input counts 150 bytes of headers for each packet, an estimate, so the real limit may be a little higher.

## Evidence

`experiments/areas/sync/p53-bigger-crews/`, with its results in `experiments/areas/sync/results/2026-12-19-p53-bigger-crews.txt`. Both are in Dual Input's repository.
