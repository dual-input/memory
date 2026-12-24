---
title: Why does the core's input and audio work run in a helper?
about: [architecture/core/helper]
date: 2026-11-01
rests_on: []
code: [src/apps/core-helper/src/main.rs, src/platform/core-helper-service/src/lib.rs]
---

So that a crash in that work's native code costs the pilot only those features, and only for a few seconds, rather than their place in the session. The core, the Dual Input program on each pilot's PC, reads the pilot's keyboard, flight hardware, and mouse, and plays and captures Dual Input's sound. All of that runs in the core helper, `dualinput-core-helper.exe`, a program of its own that the core starts. When the helper crashes, the core starts it again ([how](../how-it-works/when-does-the-core-helper-run.md)). If the same code ran in the core's own process, a crash would take the core down, and the pilot out of the session until the core came back.

We decided this on 2026-10-08 (decision 019).

## Why the core does this work at all

Each of these has to work with every Dual Input app closed, for a pilot in VR who can't see a window:

- **The figure's hand** (decision 004): the core works out where the pilot clicked in the cockpit, so the other pilot's view can show the pilot's figure reaching there, and for that it reads the mouse.
- **The take-control key** ([why the core catches it](why-does-the-core-catch-the-take-control-key.md)): the core catches the key or flight-hardware button the pilot bound to take control, each press and release, through Windows' own input, rather than mapping it through the sim.
- **The audio** (decision 007): the core captures the ATC app's sound on one PC, plays it on the others, and plays Dual Input's own sounds, such as the cue when control passes.

For the audio, the other choice was the desktop app, Dual Input's tray program. Our fork of FS Copilot, another developer's shared-cockpit app, did it that way: its desktop program captured the ATC app and played it back. But a pilot can close our desktop app and go on flying, and ATC and the cues would stop with it. The core runs [whenever the sim does](why-does-the-core-start-with-every-sim-run.md), whether the desktop app is open or not.

## What we turned down

**Running it in the core's own process.** One process fewer, and no messages between two. But that code calls Windows' native code: its Raw Input, and its audio through WASAPI. A crash in any of it would end the core, and with it the pilot's session, until the core started again and they rejoined.

## What a Rust helper showed

We tried one before we decided:

- **2026-10-08, on our development machine:** a probe written in Rust played a tone on an output device it found by name, a second copy captured that tone through process loopback, which records one program's sound alone, at the level it played, and the probe received keys through Raw Input in sink mode, which reads input without its own window ever having the focus.
- **2026-10-09, in a flight on MSFS 2024:** a later build of that helper, with the sim in front, got all 3 Page Down presses a person made, and 22 changes of a flight-hardware button's state in 10s.

## What it costs

The work's messages cross between two processes, over the helper's standard input and output ([what crosses](../how-it-works/what-crosses-the-core-helpers-pipe.md)). Only what a feature asked for crosses at all ([why](why-does-only-what-a-feature-asked-for-cross-the-helpers-pipe.md)).

## What isn't built

The voice phrases, an idea for handing over control by voice, would add the microphone and a speech recognizer to the helper. v1 builds neither.

## History

- 2026-11-01: The desktop app, the tray program, was where a pilot bound their key and listed the output devices, so the helper ran with no session while the desktop app did either. Decision 052 made the EFB app, our app on the sim's tablet, Dual Input's one full window, where a pilot binds a key, picks a device, and changes a setting, so the helper now runs for those while the EFB app does them.
- 2026-10-18: A helper that sent nothing for 8s was to be started again, as it was to send a message every 2s. Decision 055 has the core start it again only when it exits ([why](why-is-the-core-helper-started-again-only-when-it-exits.md)).
- 2026-10-17: The helper was also to capture the microphone and run the speech recognizer for the voice phrases, which then left v1 for a later pick.
