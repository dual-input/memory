---
title: How does a restarted core rejoin its session?
about: [session, sync/catch-up]
date: 2026-12-19
code: [src/platform/session/src/joining.rs, src/platform/session/src/control.rs, src/platform/session/src/file.rs]
---

It finds the session file it left on disk, connects to the crew listed there, and comes back as the same pilot, with no code to type. If its pilot was flying, it hands control to someone else. If nobody else is there, or nobody knows who flies, it takes control itself.

The core is the Dual Input program on each pilot's PC. It restarts mid-session after a crash of its own, or after the whole PC went down, and the desktop app starts it again. What the cockpit gets back is in [what comes back after something goes down](what-comes-back-after-something-goes-down.md). This note is about the session.

## The first steps are always the same

1. The core reads [the session file](how-does-a-session-start-and-end.md#the-session-file), which exists only while its pilot is in a session.
2. It adds 1 to its restart count and writes the file again before it connects to anyone, so that [no count is ever used twice](../decisions/why-are-sessions-and-pilots-named-by-random-ids.md#the-restart-count).
3. It starts the session again under the same pilot ID, name, and key.

The file says who the crew was. It doesn't say who was flying or how far the flight was, and it holds no time. So what comes next depends on who's still there.

## Back with its crew

The core dials every member in the file, without asking our server, the backend. The first to answer sends everything [the session shares](how-do-the-cores-agree-on-the-sessions-state.md), who flies included.

- **If its own pilot still has control,** it passes it to a pilot in the flight, as soon as it knows of one. Before preflight has ended, once it has heard from everyone, it passes it to another member even if none is in the flight. If nobody can take it, it keeps it.
- **If someone else flies,** it changes nothing.

Once its sim is in the session's aircraft, its pilot is [in the flight](when-is-a-pilot-in-the-flight.md) again and catches up like [a late joiner](../decisions/why-does-a-crashed-core-come-back-as-a-late-joiner.md).

If nobody answers for 10 seconds, it asks the backend whether another member still holds the session, and ends it here if not. Otherwise, or with no answer from the backend, it goes on dialing, for up to 30 minutes.

## Back alone

If the file lists no crew, the pilot was the only one in the session, because a member is taken out of the file only once they've left or been counted out. So nobody else can be flying, and the core does what a host does: it takes control and starts preflight over. In the air, preflight ends at once. On the ground, it runs again.

It also lists itself with the backend again, so that the invite code goes on working for someone who hasn't joined yet, and looks the code up 10 seconds later. If the backend no longer has the session, it ends. When someone does join, this core keeps control.

## When several cores restarted

A crew member who restarted too can't say who flies, so the core doesn't decide from the first answer. It waits until it has heard from everyone in the file, or for 10 seconds after the first.

If anyone knows who flies, that stands. If nobody does, each core claims control for its own pilot, and the claim with the lowest pilot ID wins on all of them. The winner's core sets the session's aircraft again and starts preflight over, as above.

If its own pilot takes control during the wait, that settles it, and the core doesn't pass it on.

## What we measured

Both on the bench, which runs the cores on one PC without the sim, with every aircraft in the air (2026-11-24):

- **Back alone,** the core took control at once. The session's aircraft was set and preflight over 2.0 seconds later, as its sim reached the flight (`experiments/areas/session/results/2026-11-24-restart-alone-bench.txt`).
- **Two cores that both restarted** agreed on who flies 0.8ms after they'd each claimed control, and preflight was over 1.8 seconds later (`experiments/areas/session/results/2026-11-24-restart-both-bench.txt`).

Neither has been measured in the sim as it works now.

## Known limits

We accepted these on 2026-11-24, since a crash is a bug to fix rather than a state to recover from:

- **The winner has no aircraft.** If several cores restarted and the pilot with the lowest ID lost their whole PC, their sim is in no flight. Nobody sets the session's aircraft until they load one. If they load it on the ground, preflight runs and holds the other pilots' aircraft still, even in the air.
- **Nothing announces who flies** after a claim. No cue plays and no notification shows, so only the EFB app says it.
- **On the ground, preflight runs again** for a core back alone and for cores that all restarted, even if it had ended before the crash.
- **Shadow values start over.** These are Dual Input's own counts of controls it can't read. A core that claims control has nobody to copy them from ([the open item](../items/a-restarted-core-can-have-wrong-shadow-values.md)).

Two more come from reading the code, and we haven't seen either:

- **The 10 seconds can run out** while the pilot who's really flying can't be reached. The restarted core then claims control. Once they're back, every PC keeps the claim or the older value by [the usual rule](../decisions/why-is-control-one-value.md).
- **In a crew of three or more, a core that comes back after more than 30 minutes** connects, but the others have counted its pilot out and don't list them again. Leaving and joining with the code gives them a new ID.

## Why it doesn't ask whether it's still in

The first design had the core ask the crew whether its pilot had been gone for more than 30 minutes, since the file holds no time. In a crew of two, though, the one who would say so has been cut off just as long, and has left too. Since every restarted core comes back as a late joiner, how long it was gone makes no difference, so we dropped the question on 2026-10-18.

For a core back alone, the other choice was to end the session. We kept it, because ending it would also end the invite code.

## In the code

- `session_file` and `start_with` in `src/platform/session/src/joining.rs` start from the file, and `alone` there is the core with no crew. `answered` handles the backend's `Check`.
- `after_restart` in `control.rs` passes control on or claims it.
- `heard` and `stop_waiting` in `members.rs` are the wait for everyone.
- `node tools/bench.ts session` has a case for each: back with a crew, back alone, back alone after the code lapsed, two that both restarted, and two of three.

## History

- 2026-12-19: A restarted core decided from the first member it reached. In a crew of three where two had restarted, [it could claim control or end the session](../changes/2026-12-19-a-crash-no-longer-cuts-off-the-rest-of-the-crew.md) while the third flew on.
- 2026-11-24: A core only ever passed control on. Back alone, or with every core restarted, nobody was flying and the session's aircraft was never set: in the sim, a core back alone went on like that for more than 3 minutes (MSFS 2024, Baron 58P, 2026-11-24), until its pilot hosted a new session. It also didn't list itself with the backend again, so its invite code would have stopped working within 30 minutes.
- 2026-10-18: The core asked the crew whether its pilot was still in the session.
