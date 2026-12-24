---
title: How does a session start and end?
about: [session]
date: 2026-11-02
code: [src/platform/session/src/joining.rs, src/platform/session/src/file.rs, src/platform/session/src/slice.rs]
---

It starts when one pilot presses Host, which gets an invite code, and the others join with that code. It ends for one pilot when they leave or quit Dual Input, and for everyone once the flight has started and [nobody is in it any more](when-is-a-pilot-in-the-flight.md).

The core, the Dual Input program that runs on each pilot's PC, does all of this. This note is about what happens on the PC where the button was pressed. How the code leads to the crew is in [how a pilot joins a session](how-does-a-pilot-join-a-session.md), and what the app shows meanwhile is in [what the Session tab shows before a session](../decisions/what-does-the-session-tab-show-before-a-session.md).

## Host and Join

| Step | Host | Join |
| --- | --- | --- |
| 1. Check | The pilot has set a name, and no session is held or starting | The same, and there's a code |
| 2. Draw random IDs | One for the session, one for the pilot | One for the pilot |
| 3. Ask our server, the backend | For an invite code | Who holds the code |
| 4. Start the session on this PC | With this pilot flying | With the crew the backend named |
| 5. Write the session file | Yes | Yes |
| 6. Open the connection | And wait for the others | And dial each crew member |
| 7. Show it as a session | Once the connection has opened | Once the first crew member has answered |

Until step 7, the apps show an attempt, not a session. Clicking the empty code box is a Join too: the core reads the clipboard, and joins only if it holds an invite code.

The session file comes before the connection because of what happens if the core crashes: it has to find on disk what the others already know of it ([below](#the-session-file)). If the first write fails, the connection never opens and the attempt stops.

**Cancel** stops an attempt at any step. Nobody else hears of it, since the backend lists a joiner only once they've reached a crew member. A host's unused code lapses after 30 minutes.

## Why a Host or Join is refused

| Refused by | When | In the code |
| --- | --- | --- |
| This PC, at once | The pilot is in a session already, or one is starting. No name is set. The code is empty | The command's own words |
| Nobody: the backend didn't answer | This PC seems offline | `Offline` |
| | Or something of ours answers, so the backend is at fault | `Servers` |
| The backend | No session has the code | `NoCode` |
| | The joiner's Dual Input is older than the host's, or newer | `YouOlder`, `HostOlder` |
| | Too many wrong codes came from this address this hour | `TooMany` |
| This PC or a crew member's, as they connect | [The first message](what-does-a-connections-first-message-check.md) shows another code or version. It reads as the backend's refusal would, or as `Servers` if only the other PC saw which version differs | The same as above |
| This PC's own connection | It couldn't open, or the session file couldn't be written | `NoConnection` |

Anything a pilot can do nothing about, such as two development builds of one version, reads as `Servers`, with the cause in the log. A refusal shows until the next attempt starts, and typing in the code box clears a Join's.

A Join whose code was found, but whose crew doesn't answer, keeps dialing until the pilot cancels. After 10 seconds it looks the code up once more, and stops with `NoCode` if no other member holds the session by then. After 30 minutes without an answer it stops by itself.

## Leave

1. During [preflight](../../parts/session/preflight.md), the pilot stops being ready.
2. If they were flying, control passes to another pilot, and the core waits 1 second for that to arrive ([who gets it](who-flies-and-when-does-control-pass.md)).
3. The core closes each connection in a way that [says the pilot left](how-does-a-core-tell-a-pilot-who-left-from-a-lost-link.md), and tells the backend.
4. The session ends on this PC: an aircraft held for preflight is let go, the session's notifications are cleared, and the session file is deleted.

The others take the pilot off the crew list and go on. Even one pilot left in the flight keeps the session and its code, so the pilot who left can join again. They come back [under a new ID](../decisions/why-are-sessions-and-pilots-named-by-random-ids.md), as a new member.

## Quit

Quitting Dual Input leaves the session in the same way, then tells the apps goodbye, so they can tell a quit from a crash, and the core exits. A Quit during a Leave's 1 second turns the Leave into a Quit.

## When a session ends without anyone pressing Leave

The core leaves by itself when:

- preflight has ended and nobody is in the flight;
- every other member has been out of reach for 30 minutes;
- it just joined or restarted, nobody has answered for 10 seconds, and the backend says no other member holds the session ([a core back alone](how-does-a-restarted-core-rejoin-its-session.md#back-alone) counts itself);
- the connection can't open.

## When the core exits

After a Quit, or once the sim has closed and no session is held or starting. An open window of the desktop app doesn't keep it running. A core started before the sim waits for it, since only a sim that ran and then closed counts.

A pilot whose sim closes while others fly on is still in the session, so their core stays, and they can start the sim again and come back. If they were the last one in the flight, the session ends, and then their core exits. [How does the core start and exit?](how-does-the-core-start-and-exit.md) has the exit itself.

## The session file

While a pilot is in a session, their core keeps `session.json` in [its data folder](where-does-the-core-keep-its-files.md). It's what a core that crashes needs [to come back](how-does-a-restarted-core-rejoin-its-session.md):

- the session's ID and invite code;
- the pilot's ID, name, and color, and how many times the core has restarted;
- the key the connections are made with, in plain text ([what that allows](what-keeps-strangers-out-of-a-session.md));
- the session's relays, the servers that carry a connection when two PCs can't connect directly;
- each other member's pilot ID, and their endpoint ID, which their PC is dialed by;
- which run of the sim the pilot was last in, which nothing uses yet.

It's written as the session starts, and again when the crew, the name, the color, or the run of the sim changes. It holds nothing of the flight: not who flies, who's ready, or who shares traffic.

It's deleted as the session ends. If a write is still running, the delete waits for it, since a write finishes by renaming its file into place and would bring the file back.

While the file exists, the desktop app installs no update of Dual Input, because a crew flies on one version, and a core that restarted on a newer one couldn't rejoin.

## In the code

In `src/platform/session/src/joining.rs`: `host`, `join`, and `cancel` are the commands, `answered` takes the backend's answer, `start_with` starts the session, `write_file` and `file_written` keep the file and open the connection, `leave`, `quit`, and `end` end it, and `check_exit` decides the exit. The file's fields are in `file.rs`, and what the apps see is built in `slice.rs`. `session_held` in `src/apps/desktop/src/places.rs` is how the desktop app looks for the file.

`node tools/bench.ts session` tries these cases with several cores on one PC.

## History

- 2026-11-02: A Host showed as a session before its connection had opened, so one that couldn't reach anyone looked like a session.
- 2026-11-01: A refusal came as a notification. It now shows where the pilot pressed Host or Join.
- 2026-10-25: An open window of the desktop app kept the core running after the sim closed.
