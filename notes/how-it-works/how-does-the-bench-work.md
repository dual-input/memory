---
title: How does the bench work?
about: [architecture/testing]
date: 2026-11-25
code: [tools/bench.ts, tools/bench/, src/engines/messages/src/bench.rs, src/apps/core/src/bench.rs, Cargo.toml]
---

It starts two or three real copies of Dual Input's core on one PC, puts a stand-in where each one's flight simulator would be, and plays out what happens to pilots: they join each other, move a switch, lose the connection, or crash. The core is the Dual Input program that runs on each pilot's PC. A test on the bench checks what the pilots would have seen, so it needs no sim and nobody at the controls.

The tests are in files called scenarios, one for each area, in `tools/bench/scenarios/`. This note is for running one, writing one, and finding out why one failed. [How is Dual Input tested?](how-is-dual-input-tested.md) says which one covers what, and [why the bench reaches a core only from outside](../decisions/why-does-the-bench-reach-a-core-only-from-outside.md) has the reasons.

## Running it

It needs the MSFS SDK, Microsoft's development kit for the sim, since the core is built with it. The sim itself isn't needed.

| Command | What it does |
| --- | --- |
| `node tools/bench.ts state-sync cockpit` | Runs the scenarios named, all of each file |
| `node tools/bench.ts` | Runs all 33, one after another: about an hour on our development PC |
| `node tools/bench.ts load` | Plays an hour of a busy flight into one core and measures it. `load 1` plays 10 minutes ([what it found](../findings/does-the-cores-loop-keep-up-with-a-busy-flight.md)) |

Scenarios run one at a time so that none takes CPU from another's timing. The sim may run beside them, though it takes CPU too, so a timing check can miss. Only `desktop-app` needs it closed, since it starts a stand-in process named `FlightSimulator2024.exe`.

GitHub uses two more forms, `build <folder>` and `--programs <folder>`, to build once and run the scenarios side by side ([what runs there](what-does-ci-run.md)).

## What surrounds a core

Each core has a data folder of its own, so its settings, port, log, and recordings are its own. Everything a pilot's PC would have around it is replaced:

| Around a pilot's core | On the bench | In `tools/bench/` |
| --- | --- | --- |
| The sim, its aircraft, and our module inside it | [The stand-in sim](what-does-the-stand-in-sim-do.md), built into the bench's core | `flights.ts` loads a flight on it |
| The sim's process | A `ping` that runs for 10 minutes. The test kills it to crash the sim | `Stub` in `cores.ts` |
| Our pages in the sim: the EFB (tablet) app, the banner, the menu's script, and the cockpit's displays | Fake pages, which run our own page code in Node | `pages.ts`, `panel.ts` |
| The tray app, the VS Code extension's language server, and an AI tool | Small clients that connect as each would. The AI tool's goes through our real MCP server, the program that connects AI tools to Dual Input | `pages.ts`, `serve.ts`, `mcp.ts` |
| The core helper, the small program that reads keys and the mouse and plays sound | A stand-in program the core starts in its place | `core-helper/`, `helper.ts` |
| The relay, which passes the crew's traffic on, and the backend, which finds a session by its code | Both run on this PC, each relay behind a proxy that can lose, delay, or cut its traffic ([how](how-is-the-network-tested.md)) | `relay/`, `network.ts` |
| The site that profiles come from, the files that say how to sync each aircraft | A local site with our test profiles | `profiles.ts` |
| Another developer's aircraft, installed on the PC | A made-up one, since we can't put theirs in our repository | `aircraft.ts` |

A core gets the addresses of the local servers through its settings file, so the code that reaches them is the same as in a release. A core that a test gives no servers gets a closed port instead. So no bench core reaches our real servers, this PC's aircraft, its keyboard, or its speakers (`benchSettings` in `cores.ts`).

One default isn't a pilot's: `state-sync.settle-ms` is 0, so a loaded flight counts as settled at once instead of [after 30 seconds](../decisions/why-does-settling-take-30-seconds.md).

**The fake pages** hear the core's announcement from the stand-in and join over the core's real WebSocket. They show what a page would be told. They can't show whether the page loads in the sim's browser, or [finds the core there](how-does-a-page-in-the-sim-find-and-join-the-core.md).

**The stand-in core helper** speaks to the core over the real pipe. The test scripts it over a second connection of its own: press a key, click, move the mouse, send captured sound, or exit as a crash would. It reports what the core asked of it, such as each sound to play.

**The tray app** is the real one, in `desktop-app` alone. The test lays out a folder like an install, with a bench core in it. No scenario runs Setup.exe or applies an update.

**Outages** come in two kinds. A killed core closes its connections. A suspended one (`suspend.ts`) holds them open and stops answering, as a frozen PC does.

## Writing a test

This one starts a single core with no sim, asks for something of the sim, and waits to hear that it failed:

```ts
test("a call with no sim fails at once", { timeout: 30_000 }, async (t) => {
  const run = new BenchRun("sim-no-sim", t)
  const core = await run.core("a")
  core.call({ call: "key", event: "K:FREEZE_ALTITUDE_SET", value: 1 })
  await core.hear("a call failed")
})
```

Two pilots in a session start like this:

```ts
const net = await BenchNetwork.start()
t.after(() => net.stop())
const run = new BenchRun("my-case", t)
const a = await run.core("a", net.core())
const b = await run.core("b", net.core())
const code = await host(a, "Host")
await join(b, code, "Joiner")
```

Give `BenchRun` the test's `t`. Then the run ends its cores and checks their recordings even when the test fails halfway.

The bench speaks to a core over a socket that only a bench build opens, one line of JSON at a time. The types are in `src/engines/messages/src/bench.rs`. The methods of `Core` in `cores.ts` come in three sorts:

- **Something happens to the sim:** `core.act(...)` goes to the stand-in, such as a variable changing or a flight loading. `core.report()` gives back every call the core made of the sim, and what the aircraft holds now.
- **A feature asks for something:** `core.call`, `core.net`, `core.cockpit`, `core.helper`, and `core.clients` each speak to a test unit, a small part of the bench's core that asks the platform for things as a feature would. `core.hear(...)` waits for a line that one of them says.
- **The core said something:** `core.logged(...)` waits for a line in its log.

What a pilot does, such as hosting or taking control, goes through a fake page or a fake app instead, as it would from the real one.

A new scenario file also needs a title and a time in `tools/bench/order.ts`. A unit test fails until it has them.

## What it checks

- **What each test asserts:** what the fake pages were told, what the stand-in's aircraft holds and was asked, and each core's log and exit code.
- **That every run replays.** At the end of each test, every core's recording is [replayed](how-is-a-recording-replayed.md), and the test fails if one doesn't match its run. So every test also checks that [the core gives the same outputs for the same inputs](../decisions/why-does-the-core-run-everything-on-one-loop.md).
- **How long things take.** A check goes through `budget()` in `budgets.ts`. On your PC a miss fails the test. On GitHub it's only printed, because the machines there share their CPU (user, 2026-10-18). `checkHandlers` checks that the core spent under 1ms on each input, and allows [one pause of Windows](../findings/why-does-the-bench-build-our-programs-optimized.md).

## How its programs are built

On your PC, the bench never runs a program it didn't just build. Each run first builds the core, the stand-in helper, the relay, the profile builder, and the MCP server from your working tree, then starts each by the path Cargo, Rust's build tool, reported. The core's first line on the socket names its version and a hash of its messages, and the bench refuses one that doesn't match the tree. With nothing changed, nothing is built again.

- **They go into `target/bench/`,** because a bench core built into `target/` would replace the plain `dualinput-core.exe` there, and your next build would replace the bench's (user, 2026-10-20). The MCP server and the tray app aren't in the main workspace, so they go into `target/mcp-server/` and `target/desktop/`.
- **They use the profile `release-with-checks`** in `Cargo.toml`: optimized as a release is, with a development build's checks for overflows and broken assumptions ([why](../findings/why-does-the-bench-build-our-programs-optimized.md)). A panic unwinds instead of ending the program, so the stand-in can stop our module as the sim would. Link-time optimization is off and builds are incremental, so a small change builds in seconds.
- **The core in `load`, the tray app, and the MCP server** use the release profile, since the bench measures what they cost.

The bench's core has three things a release's doesn't, all behind the Cargo feature `stand-in`: the stand-in sim, the test units, and the socket. The `builds` scenario fails if a release's core would contain the stand-in.

## When one fails

1. **Read the error.** Most say what the test waited for and what it heard instead. `target/bench/results.tap` keeps the last run's results.
2. **Open the test's folder,** `target/bench/runs/<date>_<time>-<name>/`, with the time in UTC. The name is the one given to `BenchRun`. For a core named `a`:

   | File | What's in it |
   | --- | --- |
   | `a/recordings/<run>/log.txt` | The core's log |
   | `a/recordings/<run>/inputs.zst` | Its recording |
   | `a/recordings/<run>/replay/log.txt` | The log of the replay |
   | `a-output.txt` | What it printed, for a core that died before it could log |

3. **Replay it with more detail.** This runs the same inputs through the same core, with no stand-in, and writes a debug log into `replay/log.txt`:

   ```sh
   target/bench/release-with-checks/dualinput-core.exe replay <path to inputs.zst> --log debug
   ```

Some failures have a usual cause:

- **"the replay ... didn't match its run"** means something in the core didn't depend on its inputs alone, such as reading a clock.
- **A write that seems to fail,** or a catch-up that crawls: the stand-in moves nothing for most events unless the test gives it a rule ([which ones](what-does-the-stand-in-sim-do.md#what-its-aircraft-does)).
- **A missed time,** with the sim or a build running beside it: run the scenario alone.

Old run folders are never deleted, so clear `target/bench/runs/` when it grows.
