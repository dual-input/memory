---
title: How does a press on a display reach the other pilots?
about: [pointer-sync]
date: 2026-10-25
code: [src/features/pointer-sync/panel/src/module.ts, src/features/pointer-sync/core/src/lib.rs, src/engines/messages/src/pointer_sync.rs]
---

In parts, as the pilot makes it: Dual Input sends the button going down, each movement, and the button coming up, and the other pilots' PCs play each part at the same spot on their own copy of the display. This covers the cockpit screens listed in the aircraft's profile, the file that says what to sync ([which displays](which-displays-does-a-profile-sync.md)).

The code calls everything from the button going down to it coming up a gesture. Here it's a press, whether it's a tap, a drag, or a long hold.

## Noticing the press

The sim draws each cockpit panel as a web page, which can hold one display or several. A piece of pointer sync, its panel module, runs in every panel that has a listed display ([how it gets there](how-does-a-cockpit-panel-get-its-panel-modules.md)). It listens to the mouse on the whole page and takes nothing away, so the press works on the pilot's own display as it always does.

- **It hears each event before the display does**, since a display's own code may stop an event from going any further.
- **A press starts when a button goes down on a listed display.** One that lands on a [lock](when-does-a-display-lock.md) sends nothing.
- **Only the pilot's own input counts.** Dual Input marks the events it plays for other pilots, and the browser marks any event made by a script, so a played press never goes back out.
- **Only presses count.** The mouse wheel, the pointer moving with no button down, and the keyboard aren't sent.

## What's sent, and when

| Part | When it's sent | What it says |
| --- | --- | --- |
| `Down` | At once | Which button, and where |
| `Move` | At most every 33ms, once the pointer is 2px from the last point sent | Where |
| `Held` | Each time 1 second passes with nothing else sent | That the button is still down |
| `Up` | When that button comes up, wherever in the panel | Where, and whether it was a click: the pointer never got 4px from where it went down |

The distances add the horizontal and the vertical.

A point is a fraction of the display's width and height, so it lands on the same spot when two PCs draw the display at different sizes. A drag that leaves the display goes on past 0 or 1.

A press can last as long as the pilot likes. But the panel may never hear the button come up, as when the pilot lets go off the panel, and `Held` would then keep the display locked for everyone else. So Dual Input also ends a press, with an `Up` that isn't a click:

- when the pilot presses again anywhere in the same panel;
- when the pilot has neither moved nor let go for 30 seconds.

A button coming up with no press under way sends nothing.

## Between the PCs

The panel module hands each part to the core, the Dual Input program on that PC. The core sends it on the [cockpit stream](../../parts/sync/cockpit-stream.md), the one ordered line for everything the pilots do in the cockpit, so a switch flipped during a long press arrives between its `Down` and its `Up`. The core also measures the pause before each part, so the panel sends no times, and a press [replayed later](how-does-a-display-play-another-pilots-press.md#after-a-cut-link) keeps its length.

The stream carries nothing before preflight, the shared setup before a flight, has ended, or while the pilot is out of the flight. A press then works on the pilot's own display alone.

## Finding the same display

Each part names its display by its key, the display's full name in the sim. On the other PCs, each panel module has told the core the keys of the displays it serves, and the core hands the part to every panel with that key. If there's none, the part is skipped.

The whole key has to match, even where the profile lists only the part before its `|`. The Synaptic A220 shows why: its four `FCP` displays, such as `FCP|type=vs` and `FCP|type=speed`, differ only after the `|`, so matching on `FCP` would play a press on all four.

**The known limit:** some keys carry the livery there, as the A220's screens do with `DisplayUnits|config=N324DU`. Two pilots on different liveries play none of each other's presses on those screens.

## What it costs

A drag sends about 30 messages a second, and a press held still sends one. Each move is [106 bytes](../findings/how-big-are-syncs-messages.md), so a drag costs about 3.2 KB a second before the network's own headers.

On the test bench, a 3-second drag sent 21.3 moves a second, and the other panel got 22 messages a second, under its budget of 30. The bench moves its pointer every 15.6ms, so only every third movement is past the 33ms. A sim running at 30 or 60 frames a second would send about 30 (by arithmetic). The numbers are in `experiments/areas/pointer-sync/results/2026-10-25-stage-19-bench.txt`.

## In the code

- `down`, `move`, `up`, and `heldTimer` in `src/features/pointer-sync/panel/src/module.ts`, with the times and distances at the top of the file.
- `from_panel` and `play` in `src/features/pointer-sync/core/src/lib.rs` send and hand on the parts. `Gesture` in `src/engines/messages/src/pointer_sync.rs` defines them.
- `node tools/bench.ts pointer-sync` runs whole cores with pretend panels, and `module.test.ts` in `panel/test/` tests the panel module alone.
