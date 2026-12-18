---
title: Why does only what a feature asked for cross the helper's pipe?
about: [architecture/core/helper]
date: 2026-10-16
rests_on: []
code: [src/apps/core-helper/src/input.rs, src/apps/core-helper/src/audio/capture.rs]
---

Because every input the core takes is recorded, and a recording leaves the PC in a bug report, so a keystroke the pilot typed into another program would go with it. The core helper is the program the core starts for the pilot's keys, buttons, and mouse, and for sound, and everything it sends the core is an input of the core's, kept in that run's recording ([what a recording holds](../how-it-works/what-does-a-recording-hold.md); [why every input](why-does-a-recording-keep-every-input.md)).

So the helper keeps everything but what a feature's want asks for ([the wants](../how-it-works/when-does-the-core-helper-run.md#what-a-feature-wants)). What crosses:

- a bound key's or button's press and release;
- the next press, while the pilot binds a key or button;
- the mouse in the sim's main window;
- Opus frames of a captured program's sound, while it's above the gate, the level below which nothing is sent, and for a moment after it falls below.

Every other key, button, and click stays in the helper. How it tells which do cross is in [how it reads a bound key or button](../how-it-works/how-does-the-helper-read-a-bound-key-or-button.md) and [how it reads the mouse](../how-it-works/how-does-the-helper-read-the-mouse.md).

We decided this on 2026-10-16. At the desk on 2026-10-22, a key nobody bound, pressed with a window standing in for the sim's in front, crossed nothing (`experiments/areas/core/results/2026-10-22-stage-6-bench-and-desk.txt`).

## Why the sound is encoded in the helper too

Opus at 32 kbps averages 80 bytes a 20ms frame, about 4 KB a second, where 48 kHz mono 16-bit audio is 96 KB a second, about 345 MB an hour in every recording (arithmetic). Encoding in the helper keeps the recordings small, and keeps the codec, opus-rs, a young pure-Rust port of libopus, out of the core, so a crash in it costs only the sound ([why](why-does-the-cores-input-and-audio-work-run-in-a-helper.md)).

## What it was chosen over

**Sending the helper's input to the core whole, and letting the features pick.** Each feature would see only what it wanted, but the recording would hold all of it, everything the pilot typed into a browser or a chat among it.

## What isn't built

The voice phrases, an idea for handing over control by voice, would put the microphone and a speech recognizer in the helper, so only the phrase heard would cross, and the microphone's audio would never leave it. Nor would the microphone feed the recognizer while a sound of ours played, so a recorded "you have control" reaching the microphone from the pilot's speakers couldn't open a handover. A microphone setting, beside the output device and following Windows' default unless the pilot picks one, waits with them. v1 builds none of it.
