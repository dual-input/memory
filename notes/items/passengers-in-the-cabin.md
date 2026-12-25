---
title: Passengers in the cabin
about: [session, figures]
date: 2026-12-25
type: feature
status: later
needs: [sim]
code: [src/engines/messages/src/session.rs, src/engines/messages/src/backend.rs, src/platform/session/src/joining.rs, src/platform/session/src/control.rs, src/platform/session/src/preflight.rs, src/platform/session/src/members.rs]
---

A friend could ride along without being part of the crew: they'd join as a passenger, pick a seat, and watch, so in a group of four, two could fly and two sit in the cabin. Today everyone who joins is crew. A friend who only wants to watch can still take control and move switches, and the flight waits for them to press Ready.

It could be one friend, or an event that [fills an A320 with more than 150 people](../decisions/who-is-dual-input-designed-for.md#four-ways-of-flying-together). Later, a pilot could invite someone to a certain seat, with an invite that looks like a boarding pass.

Until then, a group can join as crew, [up to 25 of them](../decisions/how-many-pilots-can-a-crew-have.md), and agree who keeps their hands off. [Nobody has flown with three or more](fly-with-a-crew-of-three-or-more.md) in the real sim yet.

## Two sizes of it

- **A few passengers, in a group of up to 25,** need only the changes to the session below. Today's connections carry that many.
- **A full cabin** also needs another kind of network, and [far more figures than eight](show-more-than-eight-figures.md), the bodies that stand in for the people aboard.

## What's there already

- **A mark for each member.** The session and the server that looks up invite codes both record whether someone is crew or a passenger (`Kind` in `src/engines/messages/src/backend.rs`). Every pilot is entered as crew, and nothing acts on the mark yet.
- **Seats.** A pilot moves their own camera, and Dual Input [works out which seat they took](../how-it-works/where-does-a-pilots-figure-sit-or-stand.md) from the seats in the aircraft's profile, the file that says what syncs in it. Cabin seats would have to be added there. The sim [lists them for some aircraft](../findings/which-seats-does-the-sim-list-for-an-aircraft.md) and not for others, and [the seat tool](../projects/seat-tool.md) is meant to make placing them easier.

## What the session would do differently

- **Control never goes to a passenger,** by a press or when the pilot flying leaves. [Neither place in the code checks](../how-it-works/who-flies-and-when-does-control-pass.md#who-can-take-it) what kind of member someone is.
- **The flight doesn't wait for passengers.** Today [everyone in the session has to be ready](../how-it-works/how-does-preflight-work.md#who-has-to-be-ready).
- **What a passenger moves in their cockpit stays there.** Today a switch that any crew member may move goes to everyone.
- **A session with only passengers left aboard ends.** Today one person in the flight, of either kind, keeps it going.

## The network for a full cabin

[Every PC connects to every other](../how-it-works/how-do-the-pilots-pcs-connect.md). That's 300 connections for 25 people, and 11,175 for 150 (150 × 149 / 2).

The idea is that only the crew stay connected to each other, and passengers receive. Their feed would come from one crew member's PC, or be passed along, each passenger's PC handing it on to a few others.

- **It rests on passengers being able to take more delay than a crew,** and sending almost nothing. Both are unverified. For the delay, have someone sit in the cabin while their PC gets everything a second or more late.
- **Passengers would stay out of the crew's bookkeeping.** Each PC [keeps track of which cockpit changes every other has](../decisions/why-is-the-vector-clock-the-only-record.md), and someone who changes nothing needn't be in it.
- **Our relay needs a limit for each session.** The relay is our server that passes data on between PCs that can't connect directly, and one large event shouldn't use it up.
- **More than 32 people** don't fit in a session at all today. Each PC [keeps at most 32 members' values](../decisions/how-many-pilots-can-a-crew-have.md#what-limits-a-crew-past-25), such as their names.

## What to find out first

1. **Does a passenger need the aircraft installed?** Probably, since their own sim has to show the cabin around them (unverified). Then only groups who all own the aircraft could use it. Have someone without it try to get aboard a friend's flight.
2. **How does a passenger get to their seat?** A program can move the camera to a seat [only where the aircraft has a view for it](../findings/can-a-program-move-the-pilots-camera-to-another-seat.md), so they may have to move there themselves. Try it in an airliner's cabin, with the sim's own camera.

## What to decide

- What a passenger's PC gets: the whole cockpit, or only what can be seen and heard from the cabin.
- Whether a passenger can become crew during a flight, and the other way around.
