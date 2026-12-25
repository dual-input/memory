---
title: Pick up the levers as control passes
about: [session/control]
date: 2026-12-25
type: feature
status: later
needs: [sim]
code: [src/platform/sim-service/src/awareness.rs, src/engines/sim-client/src/client.rs, experiments/areas/flight-controls/p01-mask.mjs]
---

When a pilot takes control, the throttle on their desk can sit far from the aircraft's, and the aircraft's jumps to it the first time they touch it. Dual Input would hold each lever back until the pilot has moved it to where the aircraft's is, show them where that is, and let it through from there. Music gear does the same with its sliders, and calls it pickup.

Today, as control passes, the aircraft's levers [stay where the last pilot left them](../how-it-works/what-happens-to-the-pilot-flyings-entries-when-control-passes.md) until the new pilot moves theirs. A lever that jitters [can jump with nobody touching it](../how-it-works/how-does-a-pilot-take-control.md#known-limits). Trim wheels have the same problem. So do flap and gear levers, and at any time, since either pilot's work whoever is flying.

## How a pilot's input could be held back

Other ideas need this too, so it's written down here for all of them.

SimConnect, the sim's interface for other programs, lets a program catch an input on its way to the aircraft and stop it there. That's called [masking](../../parts/sim/simconnect/masking.md). **Nothing in Dual Input does it yet.**

In our tests it [held the yoke and throttle still](../findings/can-a-program-keep-the-pilots-own-controls-out-of-the-sim.md) in the Baron 58P and the PMDG 777, and the Baron's mixture. The program doing it still hears each value the lever sends, so it could notice when the lever reaches the aircraft's.

One thing is ready. Whoever asks first gets the input first, so the core, Dual Input's main program, [starts with the sim](../decisions/why-does-the-core-start-with-every-sim-run.md) and takes the first place before the aircraft loads.

### What it can't hold

- **A lever that another tool drives.** SPAD.neXt [moved the Baron's mixture right past it](../findings/does-masking-hold-back-a-lever-spad-next-drives.md). Whether SPAD.neXt's yokes and throttles get past too, or FSUIPC, Axis and Ohs, and MobiFlight, is unknown.
- **An aircraft that was there first.** A2A's PA-24 [catches the pilot's input itself](../findings/how-does-a-program-get-its-mask-ahead-of-an-aircrafts.md). If our core crashes and restarts in the middle of a flight, it would likely end up behind such an aircraft (nobody has tried).
- **An input it doesn't know by name.** The same throttle [arrived under one name in the Baron and another in the 777](../findings/can-a-program-keep-the-pilots-own-controls-out-of-the-sim.md#the-event-depends-on-the-aircraft), so it has to know the right one for each aircraft.
- **Only the pilot's input.** If the aircraft sends the same input to itself, that's caught as well.

The rudder, trim, flaps, gear, buttons, and a lever dragged with the mouse are untested.

There's a trap in letting go, too. Lifting a mask can [cut off everything else on the same connection](../findings/does-clearing-a-notification-group-cut-off-another.md) that listens for that input. A connection of its own avoids it, but the core's first place belongs to the connection that took it.

### A lever that another tool drives

The pilot's own tool could hold it back for us (user, 2026-10-07). While Dual Input holds a lever, it would set a variable in the sim to 1, with a name such as `L:DUALINPUT_HOLD_THROTTLE_1`. In SPAD.neXt or MobiFlight, the pilot gives that lever's binding a condition that switches it off while the variable is 1.

Each lever needs a variable of its own. One for all of them would also switch off a yoke that's bound in the same tool.

Whether these tools, FSUIPC, and Axis and Ohs can do this is unverified. Their documentation, or trying one binding in each, settles it.

### It must fail open

Anything of ours that sits between a pilot and their controls must fail open: if Dual Input stops, crashes, or hangs, the controls work as if it weren't there.

- **A mask** goes when the program that set it ends, even when it's killed (measured). A program that hangs without ending would probably keep it, which nobody has tried, so a hold needs a time limit too.
- **A variable** likely keeps its value after the program that set it is gone (unverified). So our module, the part of Dual Input that runs inside the sim, has to set it back to 0 when the core goes quiet. The module already [lets the aircraft go](../decisions/why-does-our-module-write-the-following-aircraft.md) after 1 second of that.

The locks on cockpit displays already hold back a pilot's presses, and show how it can be done: for each thing that could go wrong, [something ends the lock](../how-it-works/when-does-a-display-lock.md#why-a-lock-cant-be-left-on).

## What to find out first

1. **Can masking hold the trim, the flaps, and the gear?** `p01-mask.mjs` is the test to start from.
2. **Can a lever's value be compared with the aircraft's?** The value comes with the dead zone the pilot set in the sim already applied. Whether their sensitivity curve is applied too is unmeasured.
3. **How close is close enough?** Asking for an exact match could make a lever hard to pick up. It takes a few real throttles to find a good distance.

## What to decide

- **Which controls wait.** The yoke and rudder may be better let through at once, since a yoke that waits could leave nobody flying.
- **Whether a lever has to be picked up again** each time the aircraft's moves away from it, as when the autothrottle moves it.
- **How a pilot sees which levers still wait,** and where to move them, in VR too.

Switches that disagree with the cockpit's, as on a home cockpit panel, are a separate problem that this doesn't solve.
