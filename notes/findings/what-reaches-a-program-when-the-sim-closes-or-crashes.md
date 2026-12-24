---
title: What reaches a program when the sim closes or crashes?
about: [sim/simconnect]
date: 2026-11-15
evidence: measured
seen_on: [MSFS 2024 1.8.16.0, MSFS 2024 1.9.18.0]
code: [src/engines/sim-edge/src/lib.rs, src/engines/sim-awareness/src/lib.rs, src/apps/desktop/src/processes.rs, experiments/areas/aircraft/lib/sim.mjs]
---

When the sim closes, it sends connected programs a quit message, and its process ends about 9 or 10 seconds later. When it crashes or is killed, no quit message comes: the connection is lost, or the process simply ends. So a program that also watches the sim's process can tell the two apart. A quit message first means a close, and an end without one means a crash or a kill.

The quit message comes through [SimConnect](../../parts/sim/simconnect.md), the sim's interface for outside programs, which calls it `SIMCONNECT_RECV_ID_QUIT`.

| | Quit message | Connection | Process's exit code |
| --- | --- | --- | --- |
| **Closed** | Yes, first | Not known, since our own program closes it at the quit message | 0 |
| **Crashed** | None | Lost, in each crash with a program connected | `0xC0000005`, in the one we read |
| **Killed**, with `taskkill /F` | None | No sign of it before the process ended | 1 |

## A close

We've timed three, all on our development PC:

| When | From the quit message to the process's end |
| --- | --- |
| 2026-10-21, by the window's close button, in a flight | 8.8s |
| 2026-11-10, twice, one of them after our desktop app asked the sim to close | About 9s and 10s |

- **The sim's own pages go first.** On 2026-11-11, on two PCs, the WebSockets of our pages in the sim closed 0.6 to 1.3 seconds before the quit message. On one of them, our module inside the sim had also gone quiet, about 4 seconds before the message.
- **No `FLIGHT_END` came** when the pilot closed the sim from inside a flight, though it's the sim's signal for [the end of a flight](what-does-the-sim-send-through-a-flight-load.md). We've seen that once, on 2026-11-11.
- **The process outlives the message.** For those 9 seconds, a program that looks for the sim still finds it running.

## A crash

- **Five crashes on 2026-10-01,** each during or just after a flight load. Each time the connection closed, with no quit message before it.
- **One crash on 2026-11-15.** Dual Input's core lost its connections. It had already logged 22 and 11 seconds earlier that our module had stopped answering, so the sim was in trouble for a while before it went.
- **One crash while booting, on 2026-10-21,** 46.5 seconds after the process appeared. No connection was open yet, since [none can be that early](when-can-a-program-connect-as-the-sim-boots.md), so the process's end was the only sign.

`0xC0000005` is Windows' code for an access violation. Windows logged it for the five crashes of 2026-10-01 and the one on 2026-10-21, and in the last, the process's exit code was the same. Windows documents that a process ended by an exception exits with that exception's code.

A lost connection alone doesn't prove a crash, since a connection can also fail while the sim runs on. The process's end does.

## A kill

On 2026-10-21, we ended the sim with `taskkill /F`, 12 seconds after it had answered a new connection. The process ended with code 1, with no quit message and no failed call before it. The code comes from whatever does the killing, so another tool may leave another one.

## How soon a program knows

- **The process's end is heard at once** by a thread that waits on the process. But a thread that also opens connections can be held up inside `SimConnect_Open` for [up to 4.5 seconds](when-can-a-program-connect-as-the-sim-boots.md). In the crash while booting, the news came the moment the open under way failed.
- **Read the messages that are waiting before acting on the end of the process.** Otherwise a close whose quit message is still unread looks like a crash.
- **The rule needs a connection.** If the sim is closed before a program has connected, no quit message can reach it, and only the exit code hints that it was a close.

## The process's name

`FlightSimulator2024.exe`, in both stores' editions:

- **Steam:** seen on our PC, in `steamapps\common\Limitless\`.
- **Microsoft Store:** not seen by us. Windows' own crash entries, posted by pilots, name the same file in a folder of `C:\Program Files\WindowsApps\` that starts with `Microsoft.Limitless_`: [versions of November 2024](https://devsupport.flightsimulator.com/t/ctd-always-on-startup/10774) and [of April 2026](https://forums.flightsimulator.com/t/constant-ctd-cant-enter-flight/763986).

Dual Input's core tells a close from a crash by the rule above: [how it knows what the sim is doing](../how-it-works/how-does-the-core-know-what-the-sim-is-doing.md).

## What isn't known

- **How soon after a crash the connection is lost,** and whether that comes before the process's end. Our reports show that it was lost, not when. The core's log of a crash in flight has both lines with their times, so the next one settles it.
- **Whether quitting from the sim's own menu looks the same** as its close button. Quit that way with the core running, and read its log.
- **A sim that hangs without ending.** We haven't seen one. Suspending the sim's process for a minute with a program connected would show what stops arriving.
- **The Store edition's process, first hand.** A look at the running processes on a PC that has it is enough.

## Where to check

- **The close, the boot crash, and the kill of 2026-10-21:** `experiments/areas/core/results/2026-10-21-stage-4-session.txt`, with Windows' log entry for the crash at the end.
- **The closes of 2026-11-10:** `experiments/areas/install/results/2026-11-10-release-cases.txt`. The core exits on the quit message, so its exit there stands for the message. The times are to the second, and the sim was looked for every 2 seconds.
- **The closes of 2026-11-11:** the last lines of `2026-11-11-flight-with-friends-pilot-a-core-log-after-the-quit.txt` and `2026-11-11-flight-with-friends-pilot-b-core-log.txt` in `experiments/areas/flight-model/results/`.
- **The crashes of 2026-10-01:** `experiments/areas/aircraft/results/crashes.tsv`, which names each one's report. Its "noticed" time is written at least 3 seconds after the connection closed, so it doesn't say how soon that was.
- **The crash of 2026-11-15:** `experiments/areas/traffic-atc/results/p03-sim-session-2026-11-15.txt`.
- **Exit codes:** Microsoft's page on [GetExitCodeProcess](https://learn.microsoft.com/windows/win32/api/processthreadsapi/nf-processthreadsapi-getexitcodeprocess).
