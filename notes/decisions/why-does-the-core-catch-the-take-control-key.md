---
title: Why does the core catch the take-control key?
about: [session/control, architecture/core/helper]
date: 2026-10-08
rests_on: []
code: [src/platform/core-helper-service/src/lib.rs, src/features/take-control/core/src/lib.rs]
---

Because the core runs whenever the sim does, with no window of ours open, and Windows can tell it both when a key goes down and when it's let go. The core is Dual Input's main program on each pilot's PC. The take-control key is a key or flight-hardware button that a pilot binds in Dual Input, not in the sim, to [take over flying](../how-it-works/how-does-a-pilot-take-control.md).

Dual Input needs the release as well as the press, because the pilot can choose to hold the key rather than press it.

We decided this on 2026-10-07 (decision 006). The next day we put the code that listens in a small program beside the core, the core helper, so that a crash there doesn't take the core down ([why](why-does-the-cores-input-and-audio-work-run-in-a-helper.md)).

## What we turned down

- **A shortcut registered by the desktop app**, as with Electron's `globalShortcut`. It doesn't report when the key is let go, so it can't time a hold. It would also have stopped working when the pilot closed the desktop app, which was to be optional.
- **Having the sim report the key**, through SimConnect, its interface for other programs. `SimConnect_MapInputEventToClientEvent_EX1` can send one event for the press and another for the release (read in the MSFS 2024 SDK 1.7.3, `SimConnect.h`), so it might have worked, but we ruled it out as a hack.

In a flight on 2026-10-09, a test program written in Rust, before the helper was built, read Windows' own input with the sim in front, and got both a person's key presses and a flight-hardware button's. [The helper's note](why-does-the-cores-input-and-audio-work-run-in-a-helper.md#what-a-rust-helper-showed) has the figures.

## What it means

- **The key works with the EFB closed**, and for a pilot in VR who can't see a window of ours.
- **The sim doesn't know about the binding.** A key that's bound in the sim too does both things, so the EFB app asks the pilot to keep it unbound there.
- **The core sees only the key the pilot bound**, and nothing else they type ([why](why-does-only-what-a-feature-asked-for-cross-the-helpers-pipe.md)).
- **A crash in the helper costs the key for a few seconds**, until the core starts it again, and the session goes on. The button in the EFB app still works meanwhile, without its cue.
