---
title: How does a pilot become the traffic or ATC host?
about: [session, traffic, atc-audio]
date: 2026-10-31
code: [src/platform/session/src/slice.rs, src/platform/session/src/store.rs, src/platform/session/src/members.rs, src/features/traffic/core/src/lib.rs, src/features/traffic/core/src/host.rs, src/features/atc-audio/core/src/lib.rs]
---

By turning on "Share my traffic" or "Share my ATC" in the EFB app, Dual Input's app on the sim's tablet, or by pressing Take over there while another pilot is sharing. Any pilot in the session can do it at any time, and nobody is asked.

The traffic host is the pilot whose AI traffic everyone sees, and the ATC host is the one whose air traffic control app everyone hears. They're [two separate roles](../decisions/why-are-traffic-and-atc-audio-two-roles.md), each with a switch of its own, so one pilot can hold both, or two pilots one each. They have nothing to do with who hosted the session or who flies. What the app shows is in [what the Traffic and ATC audio tabs show](../decisions/what-do-the-traffic-and-atc-audio-tabs-show.md).

## A role is a shared value that names a pilot

Each role is one of [the values every PC in the session holds](how-do-the-cores-agree-on-the-sessions-state.md), called session keys: `traffic::HOST` and `atc_audio::HOST`. The value is the ID of the pilot who holds the role, or empty. Turning the switch on, or taking over, writes the pilot's own ID there. Turning it off empties the value, if it's still theirs.

Each PC follows the key:

- **The host's** starts sharing when the key names its pilot, and stops when it doesn't. So when someone takes the role over, the old host stops by itself.
- **The others** show or play what comes from the pilot the key names.

A PC keeps the traffic each pilot sends apart, whoever the key names. The key and the traffic travel separately and can arrive in either order, so a PC that took traffic only from the host it knew of could throw away a new host's first aircraft.

If two pilots turn the same switch on at the same moment, the one with the lower ID gets the role on every PC. The other's switch goes back off, and they see who's sharing instead.

## What a role outlives

| What happens | The role |
| --- | --- |
| The host's connection drops | Stays theirs |
| They leave the flight, or their sim closes or crashes | Stays theirs |
| Control passes to another pilot | Stays theirs |
| Their core, the Dual Input program on their PC, crashes and comes back | Stays theirs, since the crew's PCs still know it. If no PC in the session kept running, it's gone, because [the session file](how-does-a-session-start-and-end.md#the-session-file) holds no roles |
| They turn the switch off | Is free |
| They leave the session, or have been out of reach for 30 minutes | Is free |
| Someone else takes it over | Is that pilot's |

A host who comes back shares again with no switch to touch. Traffic is read only while the host is [in the flight](when-is-a-pilot-in-the-flight.md), and ATC audio is captured either way.

## Why it works this way

- **By hand** (2026-10-11). To choose the traffic host by itself, Dual Input would have to know which pilot runs a program that adds traffic, and it doesn't.
- **Anyone can take it over** (2026-10-13). In FS Copilot, another shared-cockpit program, the switch was disabled while someone else shared. That needs a rule for freeing the role from a host who went quiet and doesn't come back. The price is that a pilot can take it by mistake, or that two take it back and forth, which a crew settles by talking. When the ATC host changes, the conversation with ATC starts over too, since the new host's app begins its own.
- **It stays with a host who goes quiet** (2026-10-11). Taking it away wouldn't clear their traffic any sooner, and they'd have to turn the switch on again when they're back.

## Adding a role

A role needs no list and no code in the session itself. The feature it belongs to makes a role key and gives its switch a label, and gets the takeover, the tie, and the freeing with it ([how a feature adds a key](how-do-the-cores-agree-on-the-sessions-state.md#how-a-feature-adds-one)). If only some pilots may hold a role, the feature adds a guard that refuses the write. No role has one today.

Roles we've thought of, none of them built: a pilot whose weather everyone gets, one who runs the ground services, and a flight engineer, who would never get control. Two things that sound like roles aren't:

- **The pilot flying** is kept as [a value of its own](../decisions/why-is-control-one-value.md), with [its own rules](who-flies-and-when-does-control-pass.md).
- **A passenger** would be a kind of member, since nothing passes between passengers.

## In the code

- `share` in `src/platform/session/src/slice.rs` is the switch, the command `session.share`. It takes one role's key, and on or off.
- `gone` in `src/platform/session/src/members.rs` empties every role key that names a member who left.
- `take` in `src/platform/session/src/store.rs` settles two writes at once.
- `settle` in `src/features/traffic/core/src/lib.rs` starts and stops the traffic host, whose work is in `host.rs`. `settle` in `src/features/atc-audio/core/src/lib.rs` does the same for ATC.

## History

- 2026-10-31: One switch, "Share my traffic and ATC", took both roles together.
