---
name: Session
also: [host, join, leave, quit, crew, crew member, member, member list, in the flight, invite code, session key, session file, role, traffic host, ATC host, pilot ID, restart count, session crate]
date: 2026-12-24
code: [src/platform/session]
replaces: [record/areas/session/01-roles-and-members.md, record/areas/session/02-units.md, record/areas/session/log.md, record/decisions/022-random-uuids-as-text.md, record/decisions/023-pilot-id-and-restart-count.md, record/decisions/044-table-of-roles.md, record/decisions/060-restarted-core-rejoins-without-asking.md]
---

A session is what a crew flies in: two or more pilots, each in their own sim, sharing one aircraft. One pilot hosts it, and the others join with its invite code.

No server runs it. Each pilot's PC runs the core, the Dual Input program that works beside the sim, and the cores keep the session going between them. The docs show pilots how to use it, in [Start a flight together](https://docs.dualinput.app/pilots/start-a-flight-together).

It has two parts of its own:

- [Control](session/control.md): who flies, and how that passes from one pilot to another.
- [Preflight](session/preflight.md): how the crew gets ready before the flight starts.

## Coming and going

- [How does a session start and end?](../notes/how-it-works/how-does-a-session-start-and-end.md) What Host, Join, Leave, and Quit do.
- [How does a pilot join a session?](../notes/how-it-works/how-does-a-pilot-join-a-session.md) How an invite code leads to the crew's PCs.
- [What does a connection's first message check?](../notes/how-it-works/what-does-a-connections-first-message-check.md)
- [How does Join set up a joiner's flight?](../notes/how-it-works/how-does-join-set-up-a-joiners-flight.md) The Join on the pilot flying's row, which loads the same flight.
- [How does a core tell a pilot who left from a lost link?](../notes/how-it-works/how-does-a-core-tell-a-pilot-who-left-from-a-lost-link.md)
- [How does a restarted core rejoin its session?](../notes/how-it-works/how-does-a-restarted-core-rejoin-its-session.md)

## Who's in it

- [When is a pilot in the flight?](../notes/how-it-works/when-is-a-pilot-in-the-flight.md) It takes more than being in the session.
- [How many pilots can a crew have?](../notes/decisions/how-many-pilots-can-a-crew-have.md)
- [How does a pilot become the traffic or ATC host?](../notes/how-it-works/how-does-a-pilot-become-the-traffic-or-atc-host.md)
- [Why are traffic and ATC audio two roles?](../notes/decisions/why-are-traffic-and-atc-audio-two-roles.md)
- [Why are sessions and pilots named by random IDs?](../notes/decisions/why-are-sessions-and-pilots-named-by-random-ids.md)

## What the crew shares

- [How do the cores agree on the session's state?](../notes/how-it-works/how-do-the-cores-agree-on-the-sessions-state.md) The short list of values every PC holds a copy of.
- [How do pause and the simulation rate stay the same?](../notes/how-it-works/how-do-pause-and-the-simulation-rate-stay-the-same.md)

## Parts it works with

- [Network](architecture/network.md): how the crew's PCs reach each other.
- [Catch-up](sync/catch-up.md): how a cockpit that missed changes is brought into line.
- [Traffic](traffic.md) and [ATC audio](atc-audio.md): what one pilot can share with everyone in the session.
- [Session tab](efb-app/session-tab.md): where pilots see and use the session in the EFB app, Dual Input's app on the sim's tablet.
