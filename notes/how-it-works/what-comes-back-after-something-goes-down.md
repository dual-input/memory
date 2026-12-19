---
title: What comes back after something goes down?
about: [sync/catch-up]
date: 2026-12-19
code: [src/platform/cockpit-stream/src/lib.rs]
---

If only the connection between two pilots was cut, every change they missed comes back. If a pilot's sim, PC, or core went down, they come back as a late joiner, with only the switches, knobs, and other values that Dual Input can read or count. The core is the Dual Input program that runs on each pilot's PC.

| What went down | What the pilot gets back |
| --- | --- |
| The link, for under 30 minutes | [A replay](how-does-a-replay-after-a-cut-link-work.md) of the changes they missed, in order |
| The core, with the sim still running | [A catch-up](how-does-a-catch-up-run.md) from the pilot flying |
| The sim, closed or crashed | A catch-up, once they've loaded the session's aircraft again |
| The PC | A catch-up, once they've loaded the session's aircraft again |

Once a member has been out of reach for 30 minutes, the others count them out. A core that can reach nobody by then leaves the session, so for a crew of two the session is over.

## What doesn't come back

- **After a sim or PC goes down:** display pages, the route in the flight computer, and anything else the profile can't read stay as the aircraft loaded them. When the catch-up ends, the banner warns that pages and FMS entries may still differ.
- **After a core crash:** the cockpit keeps its pages, since the sim kept running. Presses either pilot made while the core was down are lost.
- **After a cut link during which someone took control:** what the old pilot flying changed without the new one seeing it is [dropped](what-does-a-change-of-control-drop.md), and the old pilot's cockpit catches up from the new one.

## Who flies

- **A cut link** doesn't pass control. The pilot flying flies on, and the other pilot may take control.
- **A sim that closes** passes control at once, if its pilot was flying and another pilot is in the flight. Of several, it goes to one whose cockpit is [caught up](how-does-a-catch-up-run.md), and of those, to the first who joined. If nobody is left in the flight after preflight, the session ends.
- **A core that restarts** passes control on as soon as it hears of another pilot in the flight, if its own pilot was flying. Before preflight ends, it passes to another pilot even if none is in the flight. This covers a PC crash too. After a core crash, that pilot's aircraft then follows the new pilot flying, so it jumps.
- **A core that restarts alone in its session** takes control itself, since there's nobody to pass it to.
- **Several cores that restarted** decide nothing from each other alone. Each waits until it has heard from everyone who was in the session, or 10 seconds from the first, since one of them may still know who flies. If nobody does, each claims control, and the lowest pilot ID wins.

## How a core comes back

The core keeps a session file on disk for as long as its pilot is in a session. The desktop app starts a crashed core again after about 2 seconds. The core finds the file and rejoins under the same pilot ID, with no code to type.

It has lost everything it held in memory. If the sim kept running, two things differ from an ordinary late join:

- The aircraft [counts as settled](when-does-an-aircraft-count-as-settled.md) at once, because it didn't reload.
- Each [shadow value](how-does-a-shadow-value-work.md), Dual Input's own count of a control the aircraft won't let it read, is copied from the pilot flying without turning the control. It's wrong if either pilot turned that control while the core was down, since the turn reached only one of the two aircraft.

A core that makes control itself has nobody to copy from, so its shadow values start at the profile's defaults.

[Why does a crashed core come back as a late joiner?](../decisions/why-does-a-crashed-core-come-back-as-a-late-joiner.md), [Why is a cut link replayed?](../decisions/why-is-a-cut-link-replayed.md), and [Why not replay the session for a late joiner?](../decisions/why-not-replay-the-session-for-a-late-joiner.md) have the reasons.

## History

- 2026-12-19: A core that restarted took the first pilot it reached for the whole crew. If that one had just restarted too, it claimed control, or ended the session because nobody seemed to be flying, while a third pilot flew on.
