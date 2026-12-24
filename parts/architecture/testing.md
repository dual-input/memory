---
name: Testing
also: [test, tests, unit test, bench, test bench, scenario, stand-in, stand-in sim, stand-in core helper, fake page, stub, bench core, check.ts, bench.ts, tools/bench, tools/sim, target/bench, node --test, cargo test, in the sim, with friends, timing budget, loop under load, release-with-checks]
date: 2026-12-24
code: [tools/check.ts, tools/bench.ts, tools/bench/, tools/sim/, src/engines/stand-in-sim/]
replaces: [record/areas/build/02-testing.md]
---

Testing is how we find out whether a change to Dual Input works before a pilot gets it. Nearly all of it needs no flight simulator: it runs on any developer's PC and on GitHub, with stand-ins for the sim and for the servers.

There are four levels, and each shows something the one before can't:

- **Unit tests** try one piece of the code alone, in seconds.
- **The bench** runs two or three real cores on one PC, each on a stand-in for the sim. The [core](core.md) is the Dual Input program that runs on each pilot's PC.
- **In the sim,** someone flies the real one with the new code, and a script checks what happens.
- **With friends,** two pilots fly together from their own homes.

The first two run by themselves on every pull request that changes code, and have to pass before it merges. The other two need people, so they come when a piece of work has something only they can show.

## You changed something

1. Before every push, run `node tools/check.ts`. It holds the unit tests and every other quick check.
2. Run the bench's scenario for what you touched, such as `node tools/bench.ts state-sync`. A scenario is one file of tests, and [How is Dual Input tested?](../../notes/how-it-works/how-is-dual-input-tested.md) has a table of which one covers what.
3. If one fails, or you're writing one: [How does the bench work?](../../notes/how-it-works/how-does-the-bench-work.md)
4. If your code asks the sim for something new, the stand-in needs an answer to it: [What does the stand-in sim do?](../../notes/how-it-works/what-does-the-stand-in-sim-do.md)

## Testing one area

- [How is sync tested?](../../notes/how-it-works/how-is-sync-tested.md) Sync keeps the pilots' cockpits the same.
- [How is the network tested?](../../notes/how-it-works/how-is-the-network-tested.md)
- [What does the Coherent GT check catch?](../../notes/how-it-works/what-does-the-coherent-gt-check-catch.md) Coherent GT is the browser the sim draws our pages with.
- [How is a recording replayed?](../../notes/how-it-works/how-is-a-recording-replayed.md) A pilot's own flight, run again through the same code to find a bug.
- [What is a test note?](../../notes/how-it-works/what-is-a-test-note.md) How the author of an aircraft's profile keeps a list of what to try in flight.

## On GitHub

- [What does CI run?](../../notes/how-it-works/what-does-ci-run.md)
- [How long does CI take?](../../notes/findings/how-long-does-ci-take.md)

## Speed, and why it's this way

- [Why does the bench reach a core only from outside?](../../notes/decisions/why-does-the-bench-reach-a-core-only-from-outside.md)
- [Why does the bench build our programs optimized?](../../notes/findings/why-does-the-bench-build-our-programs-optimized.md)
- [Does the core's loop keep up with a busy flight?](../../notes/findings/does-the-cores-loop-keep-up-with-a-busy-flight.md)
