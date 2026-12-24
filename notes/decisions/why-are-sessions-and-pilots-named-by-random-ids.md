---
title: Why are sessions and pilots named by random IDs?
about: [session]
date: 2026-10-09
rests_on: []
code: [src/platform/session/src/joining.rs, src/platform/session/src/file.rs, src/engines/messages/src/net.rs]
---

Because a long random ID is, in practice, never drawn twice, so it always means the one session or the one pilot, even long after the session is over. An invite code can't promise that, since a later session can get the same six characters.

Each ID is a version 4 UUID, a standard kind of ID with 122 random bits. We decided this on 2026-10-09.

| ID | Who draws it | What it's for |
| --- | --- | --- |
| The session's | The host's core, the Dual Input program on their PC, as they press Host | Telling which pilots' recordings, and which [parts of a bug report](../items/pilots-upload-their-part-of-a-bug-report.md), belong to the same session |
| A pilot's | Their own core, as they press Host or Join | Saying whose each message is, who flies, and who holds a role. It also settles ties: when two pilots do something at the same moment, the lower ID wins on every PC |

The apps show a pilot by name, and a session by its invite code.

## What it was chosen over

- **64 random bits.** Among 10 million sessions, more than we ever expect, the chance that any two would share an ID is about 1 in 370,000. With 122 bits it's about 1 in 10^23. The price is 8 more bytes for each ID, and we took the margin.
- **The invite code, for the session.** Codes are short so that a pilot can type one, and they're used again.

## Why a pilot's ID is new in each session

An ID stands for one pilot's stay in one session. The core draws it at Host or Join, keeps it in [the session file](../how-it-works/how-does-a-session-start-and-end.md#the-session-file) through any crash, and forgets it as the session ends. The decision doesn't record a reason for this apart from the rest. This is what comes of it:

- **A pilot who leaves and joins again is a new member.** The others remember the ID of a pilot who left, and don't take that ID back into the session. A new one isn't affected.
- **No ID follows a pilot from one session to the next.** The key their connections are made with is [new each time too](../how-it-works/how-does-a-pilot-join-a-session.md#hosting), so that our servers can't link one pilot's sessions.

## The restart count

A core that crashes and comes back keeps its pilot's ID, and counts its restarts. The other cores need to know that it restarted. It numbers its messages from 1 again, and they drop any message whose number they've already had, so without the count they'd take its new messages for copies of old ones.

- **The same ID and the same count** is the same core, back after a cut connection. What the others knew of its messages still holds.
- **The same ID and a higher count** is a core that restarted. Its numbers start afresh.

So everything that keeps track of a pilot's messages does it by ID and count together, such as [the clock that keeps cockpit changes in order](../how-it-works/how-does-the-cockpit-stream-keep-order.md#after-a-core-restarts). The core writes the raised count to disk before it connects to anyone. If it sent something under a count it hadn't saved, a second crash would make it use that count again.

We chose this over three others:

- **A restarted core is a new pilot,** as in FS Copilot, another shared-cockpit program, whose fork we worked on before Dual Input. That came with three limits: a few events could apply twice, what the restarted PC had sent before was gone, and a third pilot could get a replay they didn't need (FS Copilot fork, `record/pointer-forwarding/docs/12-pre-pr-review.md`, R03).
- **The same ID with no count.** The others would drop its messages.
- **Saving the number of every message sent,** and going on from there. That's a write to disk before every send, where the count takes one at each start. The count's price is one more entry in every cockpit message's clock for each restart in the session.

[How does a restarted core rejoin its session?](../how-it-works/how-does-a-restarted-core-rejoin-its-session.md) has the rest of the way back.

## How an ID is written

Between two cores, a pilot's ID is 16 bytes. Wherever JSON or TypeScript reads one, it's text, because JavaScript's ordinary numbers are exact only up to 2^53, and `BigInt`, which holds larger ones, was missing from all five pages we checked in the sim, a cockpit panel and the EFB among them (MSFS 2024, 2026-10-09). A pilot's ID is then 32 lowercase hex digits, and a session's ID has the usual hyphens. Two IDs sort the same way as text and as bytes, so a tie comes out the same wherever it's settled.

## In the code

`host` and `me_now` in `src/platform/session/src/joining.rs` draw the IDs, with `cx.new_id()` ([how a handler draws one](../how-it-works/how-does-a-handler-wait-do-slow-work-or-draw-an-id.md)). `session_file` there raises the count. `PilotId`, and the header that carries the ID and the count in a connection's first message, are in `src/engines/messages/src/net.rs`.
