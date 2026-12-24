---
title: A stopped module leaves the aircraft frozen for a pilot on foot
about: [flight-model]
date: 2026-12-17
type: bug
status: new
code: [src/platform/sim-service/src/module.rs, src/engines/sim-client/src/client.rs]
---

If the part of Dual Input that runs inside the sim, its module, stops working while it holds a pilot's aircraft frozen, and that pilot is on foot when the freeze should end, the aircraft stays frozen.

The module freezes an aircraft during preflight and while another pilot flies. If it stops, it can't undo that, so Dual Input's main program, the core, does it instead: when preflight ends, or when the pilot takes control or leaves. The core sends the release to object 0, and [with the pilot on foot, that's the pilot and not the aircraft](../findings/what-gets-an-event-sent-to-object-0.md).

The module had the same fault, [fixed on 2026-12-17](../changes/2026-12-17-a-crew-member-on-foot-can-walk.md) by sending to the aircraft's own object ID. The core could do the same.

Nobody has run into this. It follows from the code and from what we measured about object 0. [A stopped module can leave the aircraft frozen](a-stopped-module-can-leave-the-aircraft-frozen.md) has two more ways, with the pilot in their seat, so fix them together.

In the code, `unfreeze` in `src/platform/sim-service/src/module.rs` sends the three events with `key` in `src/engines/sim-client/src/client.rs`, which always uses object 0. `key_on` beside it takes an object, but the core would first have to ask the sim for the aircraft's ID. It sends the release in the same step as the freeze's end on purpose, so that it still goes out when Dual Input quits, which leaves no time to ask then.
