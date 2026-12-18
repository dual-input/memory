---
title: A crew member on foot can walk and sees the controls move
about: [flight-model, sim/simconnect]
for: [pilots]
date: 2026-12-17
commits: [8ddcea6e]
code: [src/sim-package/wasm-module/src/aircraft.rs, src/sim-package/wasm-module/src/connection.rs]
---

A pilot who joins a parked aircraft and starts outside it can now walk around. While they're outside, they also see the yoke, ailerons, elevator, and rudder move when the pilot flying checks the controls. Before, they were stuck in place and saw nothing move.

While another pilot flies, Dual Input freezes your own aircraft and moves it to match theirs. The sim was giving that freeze to the pilot instead of the aircraft: [with a pilot on foot, it gives them what we'd addressed to the aircraft](../findings/what-gets-an-event-sent-to-object-0.md). So the pilot froze, the aircraft didn't, and the control movements were lost.

Dual Input's module, the part that runs inside the sim, now asks the sim for the aircraft's own ID and sends both there. That also fixes an aircraft that stayed frozen when preflight ended with its pilot on foot, if the freeze had begun while they sat inside.

We checked it in the sim in the Baron 58P, joining on foot with a stand-in for the pilot flying.

**Watch for:**

- Controls that stop following as a pilot sits down or gets out. Seated pilots still get the control movements the old way, and we haven't seen the switch between the two.
- [An aircraft that stays frozen after our module stops](../items/a-stopped-module-leaves-the-aircraft-frozen-on-foot.md), if its pilot is on foot. This didn't fix that.
