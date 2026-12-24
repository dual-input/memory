---
title: What can a script in QuickJS-ng do that a replay can't repeat?
about: [profiles/sandbox]
date: 2026-10-24
evidence: read in files
seen_on: [rquickjs 0.14.0 with QuickJS-ng 0.16.2]
code: [src/engines/sandbox/src/lib.rs, src/engines/sandbox/tests/sandbox.rs]
---

As QuickJS-ng comes, a script can read the clock, draw random numbers, and find out how much stack it was given, and all three change from run to run. In Dual Input's sandbox it can't do the first two, and the stack is the same in every run. We found only one thing left that a replay couldn't repeat: Windows itself running out of memory.

QuickJS-ng is the small JavaScript engine that runs the scripts in a profile, the file that tells Dual Input what to sync in an aircraft. The [sandbox](../../parts/profiles/sandbox.md) is our setup of it. Dual Input can replay a recorded flight to find a bug, which works only if each script does exactly what it did in the flight. So we read the engine's source for anything that could differ.

[Why does a profile's script get no clock or random numbers?](../decisions/why-does-a-profiles-script-get-no-clock-or-random-numbers.md) lists what the sandbox leaves out and why. This note has what we found behind it, and what turned out to be harmless.

## What differs from run to run

- **Random numbers.** Each time QuickJS-ng sets up a context, the world a script runs in, it takes one number from the PC's clock and draws everything random from it. Nothing in its interface lets a program choose that number. On Windows the clock it uses moves in steps of 1ms, so two contexts made within the same millisecond get the same "random" numbers.
- **How deep a function can call itself.** The engine sets its stack's limit from where the program was when it made the runtime. With the sandbox's fix taken out, in a debug build, the same recursion stopped after 30, 69, or 143 calls, depending on where the sandbox was made and called from. With the fix it was 68 every time.
- **The time,** through `Date` and `performance`. The sandbox has neither.

A script can also watch when unused objects are cleaned up, through `WeakRef` or `FinalizationRegistry`. That repeats only on the condition [below](#memory-and-the-time-limit-repeat-on-a-condition), and the sandbox leaves both out.

## The hash seed changes nothing

This was the one we expected trouble from. QuickJS-ng also draws a hash seed from the clock, and in some languages a seed like that changes the order a collection is read in.

Here it doesn't. The seed is used in one place, to pick which bucket a key of a `Map` or a `Set` goes in, and buckets only make lookups fast. Every way of going through a `Map` or a `Set` follows a separate list, kept in the order the items were added.

Keys that are objects are placed by their address in memory, which also changes from run to run. That too only picks the bucket. The seed can change how long a lookup takes, but a script with no clock can't tell.

The sandbox has no `Map` or `Set` today, so nothing reads the seed at all. This matters if we ever add them.

## What else we checked

Each of these comes out the same in every run:

| What | Why |
| --- | --- |
| The order of an object's keys, in `Object.keys`, `Reflect.ownKeys`, or `for in` | Whole-number keys come first, sorted, then the others in the order they were added. Deleting some doesn't reorder the rest |
| `sort` | A fixed method, which depends only on the comparisons |
| Error messages and stack traces | Made from names in the script and its line numbers |
| `Math.sin` and the like | They call the C runtime, whose last digits [can differ between PCs](does-the-c-runtimes-math-give-the-same-bits-on-every-pc.md). The core [brings its own copy](../decisions/why-does-the-core-link-its-own-c-runtime-with-fma3-off.md), set to calculate the same way everywhere |

And these aren't there for a script to reach: files, the PC's environment variables, `structuredClone`, and modules to import. `Atomics.wait`, which would pause a script, throws an error in QuickJS-ng as rquickjs sets it up, and the sandbox has no `Atomics` anyway.

## Memory and the time limit repeat, on a condition

A script can catch the error it gets at the sandbox's [memory limit](../how-it-works/what-limits-does-the-sandbox-hold-a-script-to.md), so the limit has to come at the same point in a replay. It does, because QuickJS-ng adds up the sizes of what it's asked for, and the same requests give the same sum. The same sum decides when it cleans up unused objects: first at 256 KB, then each time memory grows to one and a half times what the last cleanup left.

The [time limit](../decisions/why-does-the-sandboxs-time-limit-count-work-not-the-clock.md) counts the engine's own checks. Compiling, cleaning up, and long built-in functions don't add to that count, so they can make a call take longer, but they can't move where it stops.

**The condition is on our own code.** The core, Dual Input's main program, can make things in the engine's memory too, and they count toward the same sum. If it made something there only in a live flight, such as the text of an error for a log, the sums would no longer match. So anything in the core that touches the sandbox has to do the same in a replay.

**What's left is Windows refusing memory** while the script is still under its limit. The script would see an error that a replay on a PC with enough memory wouldn't give it. This too is from reading the source, not from a run.

## How we know

Most of this is from reading the source of QuickJS-ng and of rquickjs, the library that puts it inside our Rust program, on 2026-10-17. The notes from that are in `experiments/areas/plugins/results/2026-10-17-quickjs-sandbox.txt`.

Building the sandbox on 2026-10-24 measured two parts of it, in `experiments/areas/plugins/results/2026-10-24-stage-12-sandbox.txt` and in the tests in `src/engines/sandbox/tests/sandbox.rs`:

- **The recursion's depth,** with and without the fix, as above.
- **The count of checks.** One run and two replays of the same calls, one of them stopped at the limit, made the same checks in every call.

It also showed that QuickJS-ng's internal checks on itself stay on in our release builds. If a script's objects are still held when its sandbox closes, one of those checks ends the whole core. That's how we found that [the sandbox needs the engine's `Promise` part](../decisions/why-does-a-profiles-script-get-no-clock-or-random-numbers.md#why-the-promise-intrinsic-stays).

**Still only read, never run:** that a `Map` or a `Set` gives the same order in every replay. Before adding either to the sandbox, replay a script twice that fills one, deletes from it, and goes through it.

An update to rquickjs can change any of this, so look again at each part when we take one.
