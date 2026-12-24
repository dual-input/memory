---
title: Try Join with the pilot flying in the air, and with engines running
about: [session, flight-model]
date: 2026-12-24
type: test
status: new
needs: [sim]
code: [tools/sim/go-to.ts, src/features/go-to/core/src/join.rs]
---

[Join](../how-it-works/how-does-join-set-up-a-joiners-flight.md) starts a joiner's flight at the pilot flying's coordinates since 2026-12-06. In the sim we've tried it only with the pilot flying parked and the engines off. In the air, the joiner's flight starts at 1,500ft, and with an engine running on the ground, ready for takeoff.

`node tools/sim/go-to.ts --core <program>` runs all three cases in one session, with a stand-in for the pilot flying, in the Baron 58P. It needs someone at the sim. Look for:

- the joiner's engines running, in both cases
- the joiner's aircraft at the pilot flying's as soon as the flight starts, height and heading included, with no visible jump or slide
- how long Join takes from the press, which the run prints and we've never written down
