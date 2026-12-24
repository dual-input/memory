---
title: Who flies, and when does control pass?
about: [session/control]
date: 2026-12-19
code: [src/platform/session/src/control.rs, src/platform/session/src/members.rs, src/platform/session/src/joining.rs]
---

One pilot at a time flies: the host when a session starts, and after that whoever took control last. Control passes by itself only when the pilot flying leaves, their sim closes, or their Dual Input crashes and comes back. A lost connection doesn't pass it.

The pilot who has control is the pilot flying. Their aircraft is the one everyone else's follows.

## Who can take it

Any other pilot who is [in the flight](when-is-a-pilot-in-the-flight.md), which means their sim has the session's aircraft loaded and ready to fly. It passes at once, and the pilot flying isn't asked. The PC of the pilot who takes it decides alone whether they may, and refuses in two cases:

- **Before preflight has ended.** [Preflight](../../parts/session/preflight.md) is the stretch before the flight, when every aircraft is held still while the crew gets ready. So nobody takes control at the main menu, or at the gate before the countdown.
- **While their own cockpit is catching up** with another pilot's over a working connection, since everyone would then follow a cockpit that's behind.

[How does a pilot take control?](how-does-a-pilot-take-control.md) covers the button and the key.

The pilot flying can't give control away. They tell the crew, and another pilot takes it.

Everyone in a session today is a crew member, so anyone may fly. If passengers or a flight engineer are ever added, control is never to go to them, and `next_pilot_flying` and `own_guard` will each need a check for it, since neither looks at what kind of member someone is.

## When it passes by itself

| What happens to the pilot flying | Where control goes |
| --- | --- |
| They leave the flight, for the main menu or another aircraft, or their sim closes or crashes | To another pilot in the flight, at once |
| They leave the session, or quit Dual Input | To another pilot in the flight, 1 second before their connections close |
| Their core, the Dual Input program on their PC, crashes and starts again | To another pilot in the flight, as soon as it reaches one ([how a restarted core rejoins](how-does-a-restarted-core-rejoin-its-session.md)) |
| Their connection drops, or Windows shuts down or logs them off | Nowhere. They still have control, and [the others can take it](what-happens-while-the-link-to-the-pilot-flying-is-lost.md) |

**A closed sim passes control, though a dropped connection doesn't,** because a sim that closed has lost its display pages, its FMS entries, and what its avionics held, and nothing brings those back. So a pilot whose cockpit is still whole flies on. With a dropped connection, the pilot flying's cockpit is as it was.

If the pilot flying leaves with nobody else in the flight, it depends on preflight:

- **Before preflight ends**, a pilot flying who leaves the session passes control to another member anyway, so that someone is left to finish preflight. One who only leaves the flight keeps control, and can load the aircraft again.
- **After preflight**, the session ends, so control never stays with a pilot who has no aircraft.

### Which pilot gets it

The PC that hands control over picks. Everyone will follow the cockpit it goes to, so of several pilots it prefers, in this order:

1. one in the flight,
2. one its connection to is up,
3. one whose cockpit is up to date,
4. the one who joined first.

If the pilot who gets control was still [catching up](how-does-a-catch-up-run.md), their catch-up stops, since theirs is now the cockpit the others follow.

## What passes with it

The pilot flying's PC also runs what belongs to the whole session: it sets the session's aircraft, runs preflight, and sets the simulation rate. The new pilot flying's PC takes that over. It writes the session's shared values again as its own, so that nothing the old one set while cut off can replace them ([how the cores agree on the session's state](how-do-the-cores-agree-on-the-sessions-state.md)).

In the cockpit, [the aircraft](what-does-the-aircraft-do-as-control-passes.md), [the levers and the trim](what-happens-to-the-pilot-flyings-entries-when-control-passes.md), and [changes still on their way](what-does-a-change-of-control-drop.md) each have a note.

## Known limits

- **The goodbye can arrive before the handover.** A pilot flying who leaves passes control first, but if their connection's close reaches another PC sooner, that PC goes on naming a pilot who has gone.
  - In flight, its aircraft holds still and its shared displays lock until its pilot takes control. No warning shows, since the close says the other pilot left.
  - During preflight, nobody can take control, and only the pilot flying's PC can end preflight, so it never ends. In a crew of two, the pilot who stayed is alone and the flight hasn't begun, so they leave and host again. We accepted this on 2026-11-24. We found it by reading the code, and haven't seen it happen.
- **A pilot flying who's gone for 30 minutes, in a crew of three or more.** The others [count them out of the session](../items/counting-a-pilot-out-can-reach-too-far.md), but nothing passes control on, so it stays with the missing pilot until someone takes it. Before preflight ends, nobody can. This too was read in the code, not seen. In a crew of two, being counted out ends the session.

## Where to check

- In `src/platform/session/src/`: `next_pilot_flying`, `pass_on`, and `own_guard` in `control.rs`, `flight_changes` and `end_if_nobody_flies` in `members.rs`, and `leave` in `joining.rs`. The refusal while catching up is `guard` in `src/platform/cockpit-stream/src/lib.rs`.
- The test `control_passes_to_a_member_in_the_flight_who_is_linked_and_caught_up` in `src/platform/session/src/lib.rs`.
- `node tools/bench.ts session`, which runs several cores on one PC. It has a case for a pilot flying who leaves the flight, one who leaves the session during preflight, one who leaves it in flight, where control has to reach the other pilot within 1 second, and one who quits in flight.
- [Does a session work with more than two pilots?](../findings/does-a-session-work-with-more-than-two-pilots.md) As the pilot flying left 23 times in a row, everyone always agreed on who flies next.

## History

- 2026-12-19: Of several pilots in the flight, control went to the one who joined first, even while their cockpit was still catching up.
- 2026-10-17: The pilot flying could also have offered control by voice. The voice phrases then left version 1.
- 2026-10-11: Control was to pass to the other pilot when the pilot flying's connection dropped.
