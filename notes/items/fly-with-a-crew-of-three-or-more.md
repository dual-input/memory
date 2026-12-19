---
title: Fly with a crew of three or more
about: [sync/state-sync, flight-model, architecture/network]
date: 2026-12-19
type: test
status: new
needs: [sim]
---

No more than two pilots have flown together in the real sim. [On the test bench](../findings/does-a-session-work-with-more-than-two-pilots.md), 25 work, but the bench has no real aircraft, no home networks, and no people.

It takes three or more PCs with MSFS 2024, the same aircraft, and the same Dual Input, a release after 0.6.0, which has the fixes a crew of three needs. Pick an aircraft that already works for two, such as the C172 or the Baron 58P. Start with three, then five.

1. Join, go through preflight together, and take off.
2. Have each pilot move a few controls, and check that they move for everyone.
3. Pass control to each pilot in turn, in level flight, and watch for a jump in the others' aircraft.
4. Have one pilot leave and join again in flight, and check that their cockpit matches.
5. Turn on AI traffic sharing and ATC audio, and look at each pilot's connection on the **Session** tab: direct or relay, and the delay.

Keep every PC's log. The things only this can show are how often a pair of pilots has to use the relay when there are ten pairs, how each sim's frame rate holds up, and what the crew list and the banner look like with five names.
