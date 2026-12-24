---
title: What does the kernel give a unit's handler?
about: [architecture/core]
date: 2026-10-15
code: [src/platform/kernel/src/lib.rs, src/platform/kernel/src/registry.rs, src/platform/kernel/src/run.rs, src/platform/kernel/tests/interface.rs]
---

Its own unit's state, to change, and `Cx`, through which it reads every other unit's state, raises moments, calls another unit's handler, asks for requests, and puts out outputs. The kernel is the crate that runs the core's loop, the one thread of Dual Input's core that handles inputs ([why one loop](../decisions/why-does-the-core-run-everything-on-one-loop.md)). A unit is one crate's state and the handlers that change it: each crate of the platform, the services features run on, has one, and so does each feature. A handler reaches nothing outside the core, and anything it waits for comes back later as an input of its own ([timers, jobs, and IDs](how-does-a-handler-wait-do-slow-work-or-draw-an-id.md)).

`tests/interface.rs` tests most of the kernel's own rules below, such as a handler holding its own state, moments' order and their cycle, guards, timers, jobs, IDs, and outputs' order, and drives the kernel as the core's edge does: units register, inputs go in, outputs come out.

```rust
// a sketch
pub fn register(r: &mut Registry) {
    r.unit::<PointerSync>("pointer-sync")              // its state starts as PointerSync::default()
        .on::<LinkLost>(PointerSync::lock_displays);   // a moment, whose type the network crate holds
}

fn lock_displays(me: &mut PointerSync, _: &LinkLost, cx: &mut Cx) {
    let session = cx.read::<Session>();                // another unit's state, read-only
    cx.out(Lock { display: me.display });              // an output, which the edge routes by its type
    me.unlock = Some(cx.timer(Duration::from_secs(5), PointerSync::unlock)); // a handle now, an input when it fires
}
```

## A unit and its state

- **`r.unit::<S>(name)`** adds a unit whose state, of type `S`, starts as `S::default()`, in the next slot of a `Vec`, in the order the units register. No two units share a type of state, since a unit's type is how the others read it, and each name registers once.
- **The store never iterates a `HashMap`.** The registry finds an entry by its type through `HashMap`s, and keeps in `Vec`s everything the kernel walks in order, since a `HashMap`'s order is seeded at random in each run.
- **A handler holds the only `&mut` to its own state.** While it runs, the kernel takes its unit's state out of its slot and hands it over, and `cx.read::<T>()` reads any other unit's through `&`, with no `RefCell`. A handler that reads its own unit's state through `cx` panics, since its slot is empty.
- **Which state a handler can name is the crate graph's.** To read `T`, a crate depends on `T`'s crate, and the map check, `tools/map-check.ts`, holds those dependencies to [our code's tiers](what-may-each-part-of-our-code-use.md): a feature may depend on the platform, and on no other feature.
- **Files at the start.** `start_file(name, f)` hands the unit a file of the core's data folder, such as the settings, which the edge reads into the core's first input. Once the first input has handed out every start file, the kernel raises `Started` ([how the core starts](how-does-the-core-start-and-exit.md)).

## Hooks: one unit calling another

The kernel names no service. A crate of the platform's adds its own hooks as an extension trait on `Unit`, such as the clients crate's commands or the cockpit stream's kinds, and keeps the table of what each unit registered in its own state, through `registry().state_mut()`. What a unit registers there is a `Handler`, from `unit.handler(f)`.

When an input reaches such a crate, it asks the kernel to call the registered handler, with `cx.call_handler(&handler, arg)`, or calls a function of a unit it depends on with `cx.call::<T>(f, arg)`. The kernel runs the call once the asking handler has returned and its state is back in its slot, so the called handler can read the asking crate's state, such as the settings. An answer the asking crate needs comes back the same way, as a call to one of its own handlers. The kernel always knows which unit is running, and names it in each log line and in a panic.

## Moments

A moment is news a crate of the platform's gives every unit that registered for it with `on::<M>`, such as a link lost. `cx.raise(m)` queues it behind the moments and calls already waiting, and the kernel runs them all, in the order they were queued, before the next input. A moment's handlers run in the order their units registered.

More than 1,000 moments, calls, and requests queued for one input is a cycle, such as two units each raising the moment the other handles, which is a bug, so the kernel panics. A moment's type lives in the crate that raises it, and no feature raises one: the map check fails a feature that implements `Moment`.

## Requests and guards

- **A crate of the platform's declares a request** it decides with `request::<R>(decide, build)`: `decide` carries it out, and `build` gives the request this pilot would make if they asked now, or none if they couldn't ask at all. Taking control is one, which the session crate decides.
- **A unit adds a guard** with `guard::<R>(f)`, a quick check on the unit's own state and the read-only view of every other unit's, which allows the request or refuses it with a reason. The crate that declares a request registers before any unit that guards it.
- **`cx.ask(r)` asks.** Once the asking handler returns, the kernel runs the request's guards, and any denial refuses it. Otherwise the declaring crate decides it, before the next input.
- **After every input,** the kernel builds each declared request as this pilot would make it now and runs its guards on it. Each verdict, allowed or every guard's reason in the order the guards registered, is what the apps show, so a button says why not before the pilot presses it. A handler reads one with `cx.verdict::<R>()`.

## Outputs

- **`cx.out(o)` puts out `o`,** of a type the crate whose edge carries it out defines, such as the sim service's calls or the network's sends. Every output type is `Serialize + Send + 'static`.
- **Each output goes to its type's sink, in order.** Once the input and every moment and call it set off are done, the core's edge hands each output to the sink it registered for that type, in the order the handlers put them out. An output of a type no sink takes is a bug, and the core panics.
- **Nothing is promised between two edges.** Each edge carries out its own outputs in order, but a sim call and a network send of one input can go out in either order. So a unit that needs one thing done first waits for the input that says it is: the session crate writes the session file as a job, and opens the session's links only once the job's result says it's written.
- **Each output names its unit, and goes into the outputs' hash.** The kernel folds the unit's place, the output's length, and its postcard encoding into a running SHA-256, whose first 8 bytes the recording's checkpoints hold ([what a recording holds](what-does-a-recording-hold.md)). So an output type holds a `BTreeMap`, a `BTreeSet`, or a `Vec`, never a `HashMap`, whose order would part a replay from its run with no bug to find.
- **The exit is an output too.** The loop takes it itself rather than handing it to a sink ([how the core exits](how-does-the-core-start-and-exit.md)).
