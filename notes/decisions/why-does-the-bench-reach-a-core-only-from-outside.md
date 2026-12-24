---
title: Why does the bench reach a core only from outside?
about: [architecture/testing]
date: 2026-10-18
rests_on: []
code: [tools/bench.ts, tools/bench/cores.ts, src/engines/stand-in-sim/src/lib.rs, src/apps/core/src/bench.rs]
---

Because a test that goes around part of what a pilot uses says nothing about that part, and an earlier tool of ours shipped a bug that way. The bench is our tests that run two or three real cores on one PC, each on a stand-in for the flight simulator. The core is the Dual Input program that runs on each pilot's PC.

## What we decided

Two rules (user, 2026-10-18):

1. **No test mode skips the real path.** The bench acts on a core only where a pilot's PC would: through the sim below it, the pages connected to it, the helper program beside it, the network, its files, and its process. It checks what those are told, and what the core logs and records.
2. **The bench runs only what it has just built from the code under test.**

[How the bench works](../how-it-works/how-does-the-bench-work.md) says what that looks like today.

## What our earlier benches taught us

Before Dual Input, we worked on a fork of FS Copilot, another developer's shared-cockpit app, and on fsc-editor, our editor for its profiles.

- **A mode for testing left the hard parts untested.** FS Copilot's `--dev` mode built no session and no network. So the messages between the PCs, their acknowledgments, and what's sent again after an outage never ran in it (FS Copilot fork, `record/exerciser/docs/01-design.md`).
- **A second path hid a bug that shipped.** When fsc-editor replayed a recording, the values came in above the code that read them from the sim. A replay showed an aircraft's input events, and with the real sim they were recorded and never shown (fsc-editor, `src/main/sim/fixtures/README.md`).
- **An old build looks like a working one.** Our test tool for the fork ran whatever had been compiled last, which cost us two sessions (FS Copilot fork, `record/pointer-forwarding/docs/build/log.md`, 2026-09-19).
- **A fake page is enough to check with.** The fork's bench had a fake cockpit panel and checked what it was told, so the app needed no extra way out for tests (FS Copilot fork, `record/pointer-forwarding/docs/14-test-bench.md`).
- **That bench couldn't run beside the sim.** The sim's own panels connected to the copies under test. Keeping them apart would have meant test code inside the app pilots get (the same document).

## Why the stand-ins sit where they do

Each sits as far out as we could put it, so as much of the core as possible runs as in a release:

| Stand-in | Where | Why there |
| --- | --- | --- |
| [The sim](../how-it-works/what-does-the-stand-in-sim-do.md) | At the calls to SimConnect, the sim's interface for other programs | The failures we knew from fsc-editor and FS Copilot were all in code above those calls: a refused variable cut off the values after it, a watch set while the sim was closed was never made, and the sim's errors were never read. Here, the bench runs all of that code |
| The core helper, which reads keys and plays sound | A program of its own, behind the real pipe | Starting it, greeting it, and starting it again after a crash all run as shipped. Only its calls to Windows are left out |
| The relay, the backend, and the profiles' site | Servers on this PC, whose addresses the core reads from its settings | The code that reaches them is a release's |
| The sim's pages | At the real WebSocket | The core can't tell a fake page from a real one |

The core records the stand-in sim's messages as it would the sim's. So a bench recording replays with no stand-in running, and every test checks its replay too.

## What it costs

- **An answer for every call.** Each new call our code makes of the sim needs one in the stand-in.
- **What's below a stand-in goes untested on the bench:** the calls to SimConnect, tested in the sim, and the helper's calls to Windows, tested by its own tests and by `tools/sim/core-helper.ts`.
- **Not everything is outside.** Some tests need a feature that does one exact thing, so the bench's core has a few test units, which ask the platform for things as a feature would. No release has them. And a setting makes a flight count as settled at once, to save 30 seconds in each test.

## What we turned down

**A second copy of MSFS in a virtual machine,** with its own Dual Input, to play the other pilot. A bench core on a stand-in already plays that part, even beside the real sim, and friends bring two real sims (user, 2026-10-18).
