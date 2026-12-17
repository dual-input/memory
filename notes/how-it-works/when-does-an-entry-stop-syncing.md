---
title: When does an entry stop syncing?
about: [sync/engine/readings, sync/engine/writes]
date: 2026-11-26
code: [src/engines/sync-engine/src/events.rs, src/engines/sync-engine/src/state.rs]
---

An entry, one control or event that an aircraft's profile lists to sync, stops syncing when Dual Input finds that carrying on would do harm or can't work. It stays stopped on that PC until the profile next loads, as when the aircraft is loaded again.

There are three reasons:

| Reason | What happened |
| --- | --- |
| The aircraft drives it | For at least 30 seconds, this PC's own sim changed or fired it at least once in every 3 seconds, and another PC's change to it arrived in that time. [Why that stops it](../decisions/why-does-an-entry-the-aircraft-drives-stop-syncing.md) |
| Its write function hit a limit | The script that sets the control did more work than a script may, or the profile's scripts together reached 64 MB of memory. A script that never ends gets there in about 100ms on our development PC. [Why that stops it](../decisions/why-does-a-write-function-at-its-limit-stop-its-entry.md) |
| Its write function doesn't compile | This shows the first time the function runs. The tool that builds profiles refuses such a function, so it should never reach a pilot |

The first reason never applies to an entry only the pilot flying may change, such as an engine lever. It also counts nothing until preflight has ended. The 3-second windows run back to back from the first change, and the stop comes with a change in the 11th, 30 to 33 seconds after the first, or later if the other PC's change comes later.

## What stopping means

- **This PC sends no changes to the entry,** and drops one that was about to go out.
- **It skips changes that arrive for it,** and any write still under way ends, so the crew's later changes don't wait for it.
- **[Catch-ups](../../parts/sync/catch-up.md) leave it out,** both when this PC gives its values and when it takes another's.
- **The pilot is told once,** with a card such as "Couldn't sync Beacon", unless a card has already named that control since the profile loaded. The core's log gets a line with the reason either way.

The control still works in the pilot's own cockpit. Dual Input also keeps reading it, so other entries' write functions still see its value.

Each PC decides for itself. An entry that stopped on one PC can still be syncing between the others.

## What doesn't stop an entry

- **A write that never lands.** The pilot usually sees the same "Couldn't sync" card, but the next change is [written as usual](how-is-a-write-checked.md).
- **A write function that throws an error.** Only that write fails. If the entry is for an event, there's no card, only a line in the log.
- **A value over 4 KB.** It isn't sent, and the next one is tried.

The card looks the same whatever caused it, so the log is the place to tell them apart: a stopped entry has the line "an entry stopped syncing", with its reason.

In the code, `stop` in `src/engines/sync-engine/src/state.rs` does the stopping, and `Why` in `lib.rs` beside it lists the reasons.

## History

- 2026-11-26: Functions compiled as the profile loaded, so one that didn't compile stopped its entry at the load. Compiling moved to the first run because [a load took 1,500µs](../findings/how-long-does-loading-a-profile-take.md).
