---
title: Why does the core run everything on one loop?
about: [architecture/core]
date: 2026-10-14
rests_on: []
code: [src/platform/kernel/, src/apps/core/src/run.rs, src/apps/core/src/queue.rs, tools/map-check.ts]
---

So that a recording of everything that came into the core replays the whole run, and a pilot's bug report reproduces the bug on our PC. The core is the Dual Input program on each pilot's PC. One thread of it, the loop, owns every unit's state and handles one input at a time from one queue, and the code that handles an input never waits, reads no clock, and does no I/O. Fed the same inputs in the same order, the same build then makes every decision the same way again.

A unit is one crate's state and the handlers that change it. Each crate of the platform, the services every feature uses, such as the session or the network, is a unit, and so is each feature. The loop also owns the sandbox's QuickJS-ng runtimes, which run the JavaScript in aircraft profiles. Everything that waits, on the sim, the network, the disk, or a clock, runs in the core's edge, the threads around the loop ([what they are](../how-it-works/what-threads-does-the-core-run.md)).

## The loop's rules

Other notes link here for these. The code that keeps each of them is in the notes linked beside it.

- **One thread, one queue.** The loop takes every input in the order the queue numbered and stamped it ([how an input reaches the loop](../how-it-works/how-does-an-input-reach-the-cores-loop.md)).
- **A handler is synchronous.** It runs to its end and returns. It never waits, `.await`s, or starts a thread.
- **No clock.** A handler's only time is its input's stamp.
- **No random number of its own.** A random ID or key comes from the kernel's one generator, which the core's first input seeds ([how](../how-it-works/how-does-a-handler-wait-do-slow-work-or-draw-an-id.md)).
- **No I/O.** A handler reaches the world only through outputs, which the edge carries out. Whatever the loop reads from disk, the settings and the session file at the start and a profile's bundle when it loads, arrives as an input.
- **No `HashMap` order.** A handler never iterates a `HashMap` or a `HashSet`, whose order is seeded at random in each run.
- **Waiting leaves and comes back.** A timer is an output whose firing comes back as an input. Slow work leaves as a job, and its result comes back as an input, whose handler checks that what it was started for still holds, such as the aircraft a fetched profile was for.
- **A unit writes only its own state.** It reads every other unit's, read-only, and asks a crate of the platform's for any change to the platform's state with a request, which that crate decides before the next input ([what a handler gets](../how-it-works/what-does-the-kernel-give-a-units-handler.md)).
- **A feature blocks a request only through a guard.** The kernel asks every request's guards after every input and keeps the verdict, which the apps show before the pilot asks. Any denial refuses the request.
- **Features meet only through moments.** A moment is news a crate of the platform's gives every unit that asked for it, such as a link lost. Its type lives in the crate that raises it, and no feature raises one, so deleting a feature leaves every other one whole.
- **One registration, in one order.** Each crate has one `register`, which the core's `main` calls from one list, the platform's crates from the kernel up and then the features. That order numbers every unit and source, and a moment's handlers run in it, though no feature may rely on it.
- **Every handle and ID from one place.** The handles of every timer, job, and call that waits for an answer come from one counter on the loop, and every random ID from the one generator.

[The network deciding on the loop](why-does-the-network-decide-on-the-loop.md) and [the sync engine doing no I/O](why-does-the-sync-engine-do-no-io.md) are these rules applied to one part.

## What it gives us

A recording holds every input the core took ([what a recording holds](../how-it-works/what-does-a-recording-hold.md)). Replayed on the same build, it runs the same handlers on the same bytes, at the same stamps, drawing the same IDs, so a bug a pilot hit happens again on our PC, and the replay names the second where a run and its replay first differ ([how a replay runs](../how-it-works/how-is-a-recording-replayed.md)). That's why every input is kept, rather than the ones a feature thinks it needs ([why every input](why-does-a-recording-keep-every-input.md)).

A profile's script gets no clock either. Its QuickJS-ng context is built with only the `Eval`, `RegExp`, and `Promise` intrinsics, so it has no `Date` and no `performance`, and the sandbox deletes `Math.random`, which QuickJS-ng seeds from the wall clock (`src/engines/sandbox/src/lib.rs`). A script's time limit counts QuickJS-ng's interrupt checks, which it makes once every 10,000 of its own ticks, rather than milliseconds, so a replay stops a runaway call at the same check with nothing extra recorded.

## What it was weighed against

A research read on 2026-10-14, of each design's documentation and source, looked at how other software runs a core and its extensions (`experiments/areas/architecture/results/2026-10-14-host-research.txt`). We checked noq-proto's lines in its source ourselves. What it says of the other designs is as the research read it.

- **Designs that already run this way.** noq-proto, the QUIC core under iroh, "contains no networking code and does not get any relevant timestamps from the operating system" and takes the time as an argument, and str0m, a WebRTC library, "never calls `Instant::now()` itself". These are sans-IO cores: the I/O and the clock stay outside them. LMAX, a trading exchange, runs its logic on one thread, rebuilds its state by replaying its input events, and hands a slow external call out as an output event, since on one thread it would "halt the entire order processing machine" ([Fowler, 2011](https://martinfowler.com/articles/lmax.html)). TigerBeetle's core is single-threaded too.
- **Games that replayed matches from recorded inputs.** On Age of Empires, "a game recording gave us a great way of passing around repro cases for bugs" ([Bettner and Terrano, 2001](https://www.gamedeveloper.com/programming/1500-archers-on-a-28-8-network-programming-in-age-of-empires-and-beyond)). Riot replayed each frame's recorded packets into League of Legends' server, recorded above its low-level network code, once it had fixed five kinds of divergence: six clock APIs, several random number generators, uninitialized variables, containers ordered by pointer, and differences between operating systems ([Riot, 2017](https://www.riotgames.com/en/news/determinism-league-legends-implementation)). The rules above close the same doors in our stack, and our core likewise records the messages iroh delivers rather than iroh's own traffic.
- **Actors on tokio, one per feature.** Each feature would run as its own task, and the scheduler would pick the order between them, so two features answering one moment could write to the sim in either order, and a replay would need every delivery between them recorded too.
- **Simulation runtimes,** madsim, turmoil, and shuttle. They reproduce a run from a seed, with pretend I/O and a pretend clock. That repeats a simulated world, and nothing simulates a pilot's sim, crew, and cockpit panels, so none of them could replay a run from a pilot's PC.
- **Features that run side by side.** Bevy, a game engine, has each plugin add itself through one function, much as our `register` does, but then runs the plugins' code in parallel by default ([its guide](https://bevy.org/learn/quick-start/getting-started/ecs/)), so two pieces with no set order between them can race over a message ([its docs](https://docs.rs/bevy/latest/bevy/ecs/message/struct.Messages.html)). We kept the one function and gave the handlers a fixed order. Zed, a code editor, starts each of its own features with one plain call in `main` too.

## What it costs

- **A flow of several steps is written out as a state machine.** Catch-up, for example, keeps where it is in its unit's state and moves on at each input, where an `async` function would have waited in the middle.
- **A slow handler holds back every input behind it,** in order, none lost. At the 89 sim updates a second our module saw in a flight, one script call at its 100ms limit holds back about 9 of them. So a handler has 1ms, and a script call is bounded by its limit.
- **A replay needs the run's own build,** and the profile bundle it ran, since an input is replayed through the code that first handled it.
- **The loop's rules are rules a person could break, and the checks catch them only in part.** The loop's crates are every crate outside `src/apps/`, `src/sim-package/`, and `tools/`, other than the edge's engines and the engine only tools link, profile-language.
  - **Clippy,** Rust's linter, fails `cargo clippy` on a loop crate that calls a function the root's `clippy.toml` lists, such as `Instant::now`, `std::thread::spawn`, a file read or write, or `HashMap::keys`, through its `disallowed_methods` lint, and one with a `for` loop over a `HashMap`, through `iter_over_hash_type`. The programs in `src/apps/` and the edge's engines have a `clippy.toml` of their own without the list, since waiting is their job. Clippy reads only our own crates' code, not what a dependency calls inside itself, and no lint of its catches `.await`.
  - **The map check,** `tools/map-check.ts`, which CI runs, fails a loop crate that reaches, through any chain of dependencies, a crate on its list of crates that do I/O (`IO_CRATES`: tokio and the other runtimes, the networking crates, iroh among them, the Windows crates, `getrandom`, the file, logging, and audio crates, and the app frameworks tauri and wry), or one of the edge's engines (`EDGE_ENGINES`: the sim edge, the transport, and the stand-in sim). It also fails a feature that implements `Moment`, and a foreign function declared anywhere but the sim edge and our WASM module, apart from `src/apps/core`'s one, `_set_FMA3_enable`.
  - **What neither catches:** an outside crate that isn't on the list and calls std's file, socket, or clock functions itself. So we review each new dependency of a loop crate before it goes in, and add it to the list if it does I/O.

We decided this on 2026-10-14, while designing how the platform runs its features.
