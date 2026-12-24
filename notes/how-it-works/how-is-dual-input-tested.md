---
title: How is Dual Input tested?
about: [architecture/testing]
date: 2026-11-21
code: [tools/check.ts, tools/bench.ts, tools/bench/order.ts, tools/bench/budgets.ts, tools/sim/]
---

At four levels: each piece of code alone, whole copies of Dual Input on one PC with a stand-in for the sim, the real sim, and flights between friends on two PCs. The first two need no sim. They run on GitHub for every pull request that changes code, and it can't merge until they pass ([what runs there](what-does-ci-run.md)). The other two need people, so they come when there's something only they can show.

| Level | What runs | What it's good for | What it can't show |
| --- | --- | --- | --- |
| Unit tests | One piece of the code, with no sim | Every rule and its odd cases, in seconds | Whether the pieces work together |
| The bench | Two or three real cores on one PC, each on a stand-in sim | The pieces together: joining, a change crossing to the other cockpit, a crash, a lost connection | How a real aircraft, the real sim, or two homes' networks behave |
| In the sim | Dual Input built from the new code, in Microsoft Flight Simulator (MSFS) 2024 on our development PC, with someone at the sim | What the real sim and real aircraft do | Two real sims flying together |
| With friends | Dual Input as installed, on two PCs in two homes | What only a real crew runs into | Why something went wrong. The [recordings](how-is-a-recording-replayed.md) of the flight show that |

The core is the Dual Input program that runs on each pilot's PC. It holds the session and does nearly all the work, so it's what most tests are about.

## What to run after a change

**Before every push,** `node tools/check.ts`. It runs the checks that GitHub runs beside the bench: the formatting, the linters, the types, every unit test, that our module for the sim builds, that our pages use [nothing the sim's browser lacks](what-does-the-coherent-gt-check-catch.md), and more. It stops at the first that fails. A few of them write generated files again, and fail if that changed any, so commit those files and run it once more.

**While you work,** one piece's own tests:

| For | Run |
| --- | --- |
| A Rust crate, one package of our code | `cargo test -p sync-engine`, with the crate's name |
| The tray app or the MCP server | `cargo test`, in `src/apps/desktop` or `src/apps/mcp-server`, since neither is in the main workspace |
| TypeScript | `node --test src/engines/page-client/test/page-client.test.ts`, with the test's path |

**Then the bench,** which `check.ts` leaves out because it takes minutes. Name the scenarios, its files of tests, that cover what you touched:

| You changed | Run `node tools/bench.ts` with |
| --- | --- |
| [Syncing the cockpits](how-is-sync-tested.md) | `state-sync cockpit`, and `sync-log` for the Sync log |
| How a following aircraft moves | `flight-model` |
| Hosting, joining, preflight, or who has control | `session take-control` |
| [The network](how-is-the-network-tested.md) | `network network-outages network-loss network-relays` |
| Presses on cockpit displays | `pointer-sync` |
| The figures and their hands | `avatars` |
| Shared AI traffic, or shared ATC | `traffic`, or `atc-audio` |
| Setting up a joiner's flight, or pause and the simulation rate | `go-to`, or `rate-and-pause` |
| Fetching and loading profiles, or reloading one in flight | `profiles`, or `test-sessions` |
| What the profile extension or the MCP server asks of the core | `authoring`, and `tape` for the recorder |
| How the core reaches the sim | `sim-connections sim-load sim-runs` |
| Our module in the sim | `sim-module`, and the scenario of the feature it works for |
| How apps and pages talk to the core | `clients-protocol clients-panels clients-apps clients-outages` |
| Keys, buttons, the mouse, or sound | `core-helper` |
| The tray app | `desktop-app`, with the sim closed |
| Recordings | `recording killed-core` |

With no names, it runs every scenario one after another, about an hour on our development PC. A pull request runs them all anyway, side by side, so nobody has to. [How does the bench work?](how-does-the-bench-work.md) says what to look at when one fails.

The sandbox that runs the scripts in profiles has no scenario: `cargo test -p sandbox` covers its limits on time, memory, and depth.

## What runs only by hand

- **Timing.** The bench measures many of our time limits, but on GitHub a miss is only printed, since the machines there share their CPU with other work (user, 2026-10-18). On your own PC a miss fails the scenario, and our development PC is where timing is judged.
- **The core under a busy flight's load,** with `node tools/bench.ts load` ([what it measures](../findings/does-the-cores-loop-keep-up-with-a-busy-flight.md)).
- **Tests marked `#[ignore]`.** Most time something in a release build, a few write a file or need something of the PC, and one reads the Baron 58P installed on it, since we can't put another developer's aircraft on GitHub. Nearly all have their command in a comment, by the test or at the top of its file, such as `cargo test -p aircraft-model --release --test installed -- --ignored --nocapture`.
- **A direct connection that loses packets,** between two of our servers, whenever we change the version of the network library ([how](how-is-the-network-tested.md#by-hand-on-our-droplets)).
- **Installing, updating, and uninstalling,** on a real PC. No test runs Setup.exe or applies an update. [What's still to try](../items/try-the-rest-of-installing-and-updating.md) is an item.

## What only the real sim can answer

- **What an aircraft does** when a value is written or an event is sent.
- **Whether the sim takes our calls as we expect.** The stand-in answers as we've seen the sim answer, so it repeats our mistakes about the sim ([what a pass on it proves](what-does-the-stand-in-sim-do.md)).
- **Whether our pages load, look right, and find the core** in the sim's own browser ([a case the bench missed](how-does-a-page-in-the-sim-find-and-join-the-core.md)).
- **Our module as the sim runs it,** and the time it adds to a frame.

Each area's cases are a script in `tools/sim/`, and someone sits at the sim while it runs. The top of the script says what to run first and which keys it listens to. It's usually these, with the sim closed:

```sh
node tools/build.ts install                 # puts this code's package into the sim
node tools/bench.ts state-sync              # once, so there's a second pilot built from this code
cargo build --release -p dualinput-core
node tools/sim/state-sync.ts --core target/release/dualinput-core.exe
```

Most scripts then say each step aloud, since the terminal is behind the sim. Where a case needs a crew, a core on a stand-in sim plays the second pilot on the same PC. The report is `report.txt`, in the run's folder in `target/sim/runs/`. `core-helper.ts` is the exception: its runs are in `target/bench/runs/`, and its `desk` mode tries the real keys and sound with no sim at all.

A second core on the PC doesn't confuse the real sim. On 2026-10-22 one ran beside the real sim's core through two starts of MSFS 2024 1.9.18.0, with the Baron 58P's 20 cockpit panels up, and no page joined it (`experiments/areas/core/results/2026-10-22-stage-5-session.txt`).

Time at the sim is scarce, so one session, at the end of a piece of work, runs all the cases it has. `node memory.ts items --needs sim`, in this memory's own repository, lists what waits for one.

## What only a second PC can answer

- **Two clocks.** Cores on one PC read the same one, so a mistake in lining up two PCs' clocks can't show there.
- **Two homes' networks,** with routers between them. The bench sends nearly everything through a relay on the same PC.
- **Two real sims at once,** such as whether [a following aircraft moves smoothly](../findings/does-a-following-aircraft-move-smoothly-between-two-real-pcs.md).
- **Other hardware,** such as whether [a recording replays on another CPU](../findings/does-a-recording-replay-on-a-pc-with-another-cpu.md).

We fly with friends when a piece of work has a case like these, and one flight's checklist gathers all that are waiting (user, 2026-10-14). Each pilot then sends the run's folder by hand, with its log and its recording, so nobody has to watch over a video call (user, 2026-10-21).

To fly code that isn't released yet, `node tools/sim/friends.ts` runs the servers on our own PC, where a friend's installed Dual Input can reach them, and prints the settings both pilots need.

## Before a release

Nothing by hand. A release is made by merging its pull request ([how](how-is-a-release-made.md)), once the checks and the bench have passed on its code. No session in the sim comes first (user, 2026-11-21). So a release can break something that only the sim shows, and the fix is then a release of its own. That's why each piece of work runs its own cases in the sim, at its end.
