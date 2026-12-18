---
title: The 58P banks by itself after a handover
about: [aircraft/baron-58p, sync/engine/who-sends]
date: 2026-12-17
type: bug
status: later
code: [src/engines/sync-engine/src/state.rs]
---

When control passes with the autopilot engaged, the [Baron 58P](../../parts/aircraft/baron-58p.md) rolls and its elevator trim runs away for a few seconds, though nobody has touched the controls. It banked 7° to 24° in our four test runs. In the two gentler ones, which banked 7° to 8°, the autopilot had it level and back on heading within about 9 seconds.

The cause is the autopilot of the pilot taking control. While their PC follows, Dual Input freezes their aircraft and places it where the flying one is, but [its autopilot goes on steering](../findings/what-happens-to-the-58ps-autopilot-while-it-follows.md), and its effort builds up until the handover releases it. As control passes, Dual Input also [sets the trim to the old pilot's value](../how-it-works/what-happens-to-the-pilot-flyings-entries-when-control-passes.md), but the autopilot moves it away again within a second.

We accepted this as a known limit on 2026-11-19. On 2026-12-05, quick handovers in a [Cessna 172](../../parts/aircraft/c172.md) made the same effect grow until the aircraft rolled into the water. We're waiting to see whether ordinary handovers cause trouble too.

## Ways to fix it

None of these has been tested:

- **Keep the effort from building up.** While a PC follows, set the bank and pitch its autopilot aims for to what the aircraft is doing, in every frame. The sim may overwrite those values, and the 58P's modes set targets of their own.
- **Reset only the autopilot's bank and pitch holds.** Turn them off for 10 frames as control passes, with the autopilot itself left on. On the 58P, its controllers should then start from the aircraft as it is. An aircraft whose avionics are built on Working Title's framework, such as the [C172](../findings/what-happens-to-the-c172s-autopilot-through-quick-handovers.md) G1000, turns the holds back on in the next frame, so this needs a way to keep them off for all 10 frames (read in Microsoft's msfs-avionics-mirror, `src/sdk/autopilot/AutopilotDriver.ts`). The C172's reset mode is unread, so a reset there may keep the effort anyway.
- **Turn the autopilot off for more than 10 frames as control passes, and on again in the same modes.** This resets the controllers too. On the 58P, turning it off also clears the flight director and the modes, so they'd have to be set again. It's our last resort, because the disengage tone would alarm a pilot who doesn't know why it sounds.

We ruled out keeping a following PC's autopilot off, because its pilot would see that.

The script that would try the last one is `experiments/areas/flight-model/p40-handover-autopilot/session.ts`. In its two runs on 2026-11-19, the autopilot wouldn't engage again after the first handover, so the fix was never tried. The script has been changed since, and hasn't been run in that form.

## History

- 2026-12-17: This said the 58P banks up to 8°, which came only from the runs of 2026-11-19. The two runs of the day before had reached 16° and 24°.
