---
title: Try the rest of traffic and ATC in the sim
about: [traffic, atc-audio]
date: 2026-12-24
type: test
status: new
needs: [sim]
code: [experiments/areas/traffic-atc/p03-sim-session/second-pilot.ts, experiments/areas/traffic-atc/p03-sim-session/reads.mjs, src/features/traffic/core/src/receive.rs]
---

Shared traffic and shared ATC both worked in the sim on 2026-11-15, and a few questions were left. One session with the probe from that day, `experiments/areas/traffic-atc/p03-sim-session`, whose second pilot runs on the same PC, settles these:

1. **Do FSLTL's copies put their flaps out?** Look at the copy of an FSLTL airliner that's lined up with its landing lights on, and at one about to land. [The model decides by itself](../findings/what-do-an-ai-aircrafts-lights-and-flaps-read.md#flaps), so they should be out in both.
2. **Do parked aircraft with their nav switch on show nav lights?** Read one's switches, and look at that same one.
3. **Is SayIntentions' speech captured?** Share ATC with it running and the app on Automatic, and listen for a call on the second pilot's side ([why it might not be](../decisions/which-atc-apps-does-dual-input-find-by-itself.md#what-isnt-confirmed-about-sayintentions)).
4. **How far behind does Dual Input's own ATC play?** Record what the output device plays, and compare it with the times the pieces carry ([what's been timed](../findings/how-far-behind-does-shared-atc-play.md)).
5. **What does a pushback bring?** Push an airliner back with the sim's own pushback, with GSX closed, and see which tug shows up, whether it's shared, and whether a real sim makes a copy of it.
6. **Do copies survive a flight load?** Load another flight with copies in the sim, and list the aircraft afterward.
7. **Do other players count as traffic that isn't the sharing pilot's?** Turn the sim's multiplayer on at a busy airport, and watch the Traffic tab's second count.
8. **What do copies cost, near and far?** Compare the same view with and without them, at the next gate and miles away, with the frame rate not limited. In the same run, time how long 150 copies take to appear.

How evenly copies move between two PCs over the internet needs a second pilot. Run `reads.mjs` on their PC in a shared flight.
