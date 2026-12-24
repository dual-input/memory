---
title: How does the core connect to the sim?
about: [architecture/core/sim-connection]
date: 2026-10-21
code: [src/engines/sim-edge/, src/engines/sim-client/src/client.rs, src/platform/sim-service/src/lib.rs, src/platform/sim-service/src/connections.rs, src/platform/sim-service/src/seam.rs, src/platform/sim-service/src/awareness.rs, src/apps/core/src/edges/sim.rs]
---

Through SimConnect, the sim's interface for outside programs, on one thread that holds every connection the core has to the sim. The core is the Dual Input program on each pilot's PC. It looks for the sim every 2 seconds, connects as soon as the sim takes connections, and connects again by itself when a connection is lost.

It holds several connections at once. One is the platform's, the core's shared services, and stays open as long as the sim runs. The others belong to the features that call the sim, one each ([why](../decisions/why-does-each-feature-have-its-own-connection-to-the-sim.md)).

## One thread holds them all

SimConnect's connections can't be used safely from several threads, so one thread, named `sim`, holds them all. Its crate is `sim-edge`, the *sim edge*. It makes the calls it's given and hands up what comes back, as [inputs to the core's loop](how-does-an-input-reach-the-cores-loop.md), the one thread where everything is decided:

| It hands up | With |
| --- | --- |
| A message from the sim | The connection it came on, and SimConnect's record, copied whole |
| The result of opening a connection | SimConnect's result code |
| A lost connection | Which one. It counts as lost when a call on it returns an error |
| The sim's process, found or ended | Its ID and the time it was created, or its exit code |

The thread sleeps until one of these wakes it:

- **A connection's event,** a Windows signal that SimConnect sets when it has a message.
- **The end of the sim's process.**
- **A call from the loop.**
- **A 2ms timer,** armed only while a connection is open. SimConnect's documentation doesn't say when it sets the event, so the timer makes sure no message waits long.

At each wake it makes the waiting calls in order, then takes every message from every connection. If the sim's process has ended, it says so last. So a message the sim sent before it closed is always heard first, which is how the core [tells a close from a crash](how-does-the-core-know-what-the-sim-is-doing.md#a-close-or-a-crash).

In a session in the sim on 2026-10-21, the events woke the thread for all but 3 of the messages in 22 minutes of menus and flights, and the timer found those 3. In every minute, half of the messages were handed up within 10µs of the wake (`experiments/areas/core/results/2026-10-21-stage-4-session.txt`).

## Why the thread makes sense of nothing

The one thing it reads in a message is which call an error is about. Everything else is worked out on the loop, by `sim-client` and `sim-service`. The code calls the line between the two the *sim seam*.

We put the line there on 2026-10-15 because the bugs our earlier sim code had, such as values misread once the sim refused one variable, or a watch never made again on a new connection, were all in code that would sit above it. There, a test runs that code with no sim, and [a replay of a recording](how-is-a-recording-replayed.md) runs it again on the messages the sim really sent. In the session of 2026-10-21, a replay of all 11,952 inputs matched the live run at each of its 1,924 checkpoints. On the bench, a stand-in for the sim takes the thread's place.

## Finding the sim and watching it

While the core knows of no sim, `sim-service` asks the thread every 2 seconds to look for one. The thread goes through Windows' list of processes for `FlightSimulator2024.exe`. We've seen that name on the Steam edition. For the Microsoft Store's, we have it only from crash reports pilots posted on forums.

Once found, the thread holds on to the process and waits on it, so the core hears the moment it ends, even if SimConnect says nothing. Only a try to connect can hold that up: if the sim crashes during one, the core hears of it once the try has failed.

## When a connection opens

| Connection | Opens | After it fails or is lost |
| --- | --- | --- |
| The platform's | As soon as the sim's process is found | A failed open is tried again at the next 2-second tick. A lost connection opens again at once |
| A feature's | At its first call to the sim | A failed open is tried again at its next call, or within 200ms if it feeds a routine in our module. A lost connection opens again at once |

- **As the sim starts, opening fails for minutes.** Each try can take about 4.5 seconds to fail, and the thread waits inside it. With the 2-second tick, that makes one try every 6 seconds ([what we measured](../findings/when-can-a-program-connect-as-the-sim-boots.md)).
- **The core doesn't wait for the sim's reply.** SimConnect says a connection is open well before the sim sends its open reply. Calls made in between take effect, so the platform makes its calls right away.
- **After the sim says it's quitting, nothing opens** until its process has ended and another is found. A sim that's shutting down may still accept a connection, and the core couldn't tell it from one to a sim starting up.
- **Each connection is numbered,** by its owner and how many it has opened. Anything still arriving for an old one is dropped.

## What's set up again on a new connection

SimConnect forgets everything with the connection. So `sim-client` keeps, for each connection, every call that set something up, in order, and `sim-service` makes them all again when the next one opens, with the same IDs.

- **Made again:** the lists of variables, the watches that report changes, the events mapped and listened to, the subscriptions, and the shared memory areas read from our module.
- **Not made again:** what happens once, such as a single read, a write, or an event sent. Objects the feature created in the sim, such as [AI aircraft](../../parts/traffic.md), are gone too.

A call made while a connection is still opening goes out after the setup.

When the sim's process ends, each feature's setup is forgotten, and its next call starts an empty connection. The platform's setup is kept for the sim's next run.

## How an error finds the call that caused it

SimConnect's calls return at once, and a refusal arrives later, as a message it calls an exception. It names the call only by a number, the packet ID.

1. `sim-service` tags every call before handing it to the thread, and remembers which feature made it.
2. After making the call, the thread asks SimConnect for its packet ID (`SimConnect_GetLastSentPacketID`), and keeps the ID with the tag.
3. When an exception names that ID, the thread hands it up with the tag, and `sim-service` passes it to the feature with the handle of its call.

Both sides remember the last 4,096 calls on each connection. An exception that matches none still reaches the feature whose connection it came on, without saying which call it was. SimConnect's documentation means this function for debugging. Whether the numbers hold up among writes made every frame was still unverified when we chose it.

## What the platform's connection does

It opens first and serves the whole core:

- **It holds a place in line for [masking](../../parts/sim/simconnect/masking.md),** which keeps a pilot's own input from the aircraft. Dual Input masks nothing yet, but whoever registers first [comes first](../findings/how-does-a-program-get-its-mask-ahead-of-an-aircrafts.md), so the core registers as the sim starts, before an aircraft's own code can.
- **It hears what the sim is doing:** aircraft and flights loading, pauses, and the steps of a load ([how the core reads them](how-does-the-core-know-what-the-sim-is-doing.md)).
- **It reads our module's status** ([what happens when our module stops](what-happens-when-our-module-stops.md)).
- **It announces the core** to the sim's own pages every 2 seconds ([how they find it](how-does-a-page-in-the-sim-find-and-join-the-core.md)).

## Budgets

Each is a starting value:

| What | Within |
| --- | --- |
| A message put on the core's queue | 1ms, for 99 of 100 |
| The core knowing the sim closed, after the quit message or the process's end | 100ms |
| The platform's connection open, once the sim takes connections | 6.5s: a failed try's 4.5s, then the 2s tick |
| What all connections and watches add to the sim's work for each frame | 0.2ms, which nobody has measured yet |

## In the code

- `run` in `src/engines/sim-edge/src/lib.rs` is the thread. `process.rs` finds the sim, and `sent.rs` keeps the packet IDs. The desktop app looks for the same process name in `src/apps/desktop/src/processes.rs`.
- `Client` in `src/engines/sim-client/src/client.rs` hands out the IDs and keeps the setup.
- `retry` in `src/platform/sim-service/src/lib.rs` is the 2-second tick. `connections.rs` opens, loses, and closes, `seam.rs` reads what the thread hands up, and `platform_opened` in `awareness.rs` makes the platform's calls.
- `src/apps/core/src/edges/sim.rs` starts the thread and joins it to the core's queue.
- On the bench, `node tools/bench.ts sim-connections` loses a connection and checks that its setup is made again.
