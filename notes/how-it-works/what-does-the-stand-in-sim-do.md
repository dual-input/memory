---
title: What does the stand-in sim do?
about: [architecture/testing]
date: 2026-11-27
code: [src/engines/stand-in-sim/, src/apps/core/src/bench.rs, src/apps/core/src/bench/module.rs, src/engines/messages/src/bench.rs]
---

It answers Dual Input's core the way Microsoft Flight Simulator (MSFS) 2024 would, so our tests can run without the sim. The core is the Dual Input program that runs on each pilot's PC, and the tests are [the bench](how-does-the-bench-work.md), which runs two or three cores on one PC and gives each a stand-in of its own.

It isn't a small flight simulator. It has no scenery, weather, or aircraft systems: its aircraft is a list of named values, and does only what a test tells it to. So a pass shows that our code is right if the sim behaves as the stand-in does. Only the real sim shows whether it does.

## Where it takes over

The core talks to the sim through SimConnect, the sim's own interface for other programs. One small part of the core, the sim edge, makes the calls and hands back what comes in ([how the core connects](how-does-the-core-connect-to-the-sim.md)). In a core built for the bench, the stand-in takes that part's place, and everything above it is the code of a release.

It follows the edge's rules. It runs on a thread of its own, and what it hands up is recorded as the sim's messages would be. So a bench core's recording [replays](how-is-a-recording-replayed.md) with no stand-in, as a pilot's replays with no sim.

## What it answers

| The core | The stand-in |
| --- | --- |
| Looks for the sim | Finds the process the test named, and reports its exit |
| Connects | Refuses until it has found that process, then opens as MSFS 2024 does. After the test has the sim quit, it accepts a connection and never answers |
| Reads or watches a variable | Gives its value. One that nothing has set reads 0, or empty text. A watch sends a value again when it changes |
| Writes a variable | Changes it at once, on any variable |
| Sends one of the sim's events (`K:`) | Passes it to everyone listening. Only a few move anything ([below](#what-its-aircraft-does)) |
| Lists, reads, or watches the aircraft's input events (`B:`) | Uses those the test gave the aircraft |
| Asks which aircraft are near | Gives every one it holds, at any distance |
| Creates or removes an object, such as a pilot's figure | Does so, unless the test said the sim lacks it |
| Reads the camera | Gives where the test put it |
| Calls our pages, or writes to our module | Passes the call to the bench's fake pages, or hands the write to [the module](#our-module) |

It runs 89 frames a second unless a test sets another rate. That's how often our module updated with the PA-24 parked, measured on 2026-10-09. In each frame it moves the aircraft, runs our module, and sends the values that changed.

## What its aircraft does

- **It moves by its speeds.** It flies straight on at the speed it was given and turns at the rate it was given, faster at a raised simulation rate, and not at all while paused. Nothing but a write changes a speed. A freeze holds the position, the altitude, or the attitude, and leaves the speeds, as the sim's freezes do.
- **A few events move something:** the three freezes, the axes for the ailerons, elevator, rudder, and brakes, and an input event's own presets, those ending in `_Set`, `_Toggle`, `_On`, `_Off`, `_Inc`, or `_Dec`.
- **Every other event moves nothing.** `K:TOGGLE_BEACON_LIGHTS` reaches whoever listens, and the light's variable stays as it was. To the core that looks like a write that failed, unless the test adds a rule.
- **A rule gives it behavior.** This one lights a lamp two seconds after its event:

  ```ts
  core.act({ act: "rule", when: { when: "sent", name: "TOGGLE_LAMP" }, after_ms: 2_000, then: { then: "set", name: "L:LAMP", value: 1 } })
  ```

  A rule can wait for a variable to be written, an event to be sent, an `H:` event to be fired, or a time to pass. It can then set, add to, or flip a variable, move an input event, or send an event.

## Our module

Our module is the part of Dual Input that runs inside the sim, as WebAssembly. The stand-in runs the same routines, the module's pieces of work, built as ordinary Windows code, since a module built for the sim can't be linked into a program ([how it runs them](how-does-our-module-run-a-features-routine.md)). If a routine panics, the stand-in stops the module and flies on, as the sim does ([what happens then](what-happens-when-our-module-stops.md)).

There's one routine more, `PROBE`, only for tests. A test can have it ask for a freeze, or panic.

## What a pass doesn't show

- **What a real aircraft does with a write.** In the first flight with friends, an aircraft's heading bug ignored 39 of sync's writes, which nothing on the stand-in could have shown ([what happened](how-is-sync-tested.md#what-the-bench-cant-show)).
- **How long the sim takes.** A write here lands at once. In the sim it can take a moment ([how long](../findings/how-soon-does-the-sim-show-an-autopilot-events-effect.md)). A rule with a delay plays that.
- **That a name is right.** The sim refuses a variable it doesn't know. The stand-in takes any spelling, unless the test rejects it.
- **That an event is held back.** In the sim, a program with a higher priority can keep an event from the others. The stand-in passes it to everyone.
- **The sim edge itself:** the calls to SimConnect, and working out which call an error belongs to. That code runs only with the real sim.
- **The module as the sim runs it:** as WebAssembly, on the sim's own variables, within a frame's time.
- **How our pages look and load,** or whether they find the core.

Most of its answers copy something we measured on MSFS 2024, and the comment beside each says when. These are guesses:

- which error the sim gives for an object it lacks, and which part of the call it blames for an unknown variable
- which numbers it gives new objects
- that a sim that's quitting still accepts a connection

The brakes are simpler than the real ones. Theirs follows a curve on the Baron 58P, measured on 2026-11-11, and the stand-in's is a straight line.

## Steering it from a test

`core.act(...)` sends it one of these. `StandInAct` in `src/engines/messages/src/bench.rs` has them all:

| To have | Send |
| --- | --- |
| The sim start | `watch`, with the ID of a `run.stub()`. `announcing(run, "a")` in `tools/bench/cores.ts` starts a core and does this |
| The sim crash, or close | `kill()` on the stub, or `quit` and then `kill()` |
| A flight load, end, or pause | `play`, with the sim's signals and the time between them. `load(core, BARON)` in `tools/bench/flights.ts` plays a whole load |
| Values on the aircraft | `set` for variables, `inputs` and `set-input` for input events |
| The pilot do something | `send-event` for a press, `camera` to look around, `set-avatar` to walk |
| Other traffic | `ai`, and `ai-gone` |
| The sim's connection go wrong | `lose` one, `stale` for a message on one that's gone, `open-reply` for a slow start |
| A call go wrong | `reject` a variable, `lack` an object, `hold-polls` for an answer that never completes |
| Our module go wrong | `stop-module`, `module-from` for another build's, `late-report` |
| Frames stop or bunch up | `frames` with 0, `frame-burst` |
| A look at it | `report` for every call the core made and every value set, `track` for chosen variables each frame |

## Adding to it

When the core's code makes a new call of the sim, the stand-in needs an answer to it, or no test on the bench can reach that code. Add it to `on` in `src/engines/stand-in-sim/src/sim.rs`, as the sim was seen to answer, with where that was measured in the comment. Its own tests run with `cargo test -p stand-in-sim`.

Beside `sim.rs`, `world.rs` holds the aircraft, the objects, and the camera, and `motion.rs` moves them.
