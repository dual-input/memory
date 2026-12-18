---
title: What crosses the core helper's pipe?
about: [architecture/core/helper]
date: 2026-11-25
code: [src/engines/messages/src/core_helper.rs, src/apps/core-helper/src/pipe.rs, src/apps/core/src/edges/core_helper.rs]
---

Messages packed with postcard, each after a 4-byte length: what the features want, sounds, and ATC frames from the core, and presses, mouse events, ATC frames, and reports from the helper. The core helper is the program the core starts for the pilot's keys, buttons, and mouse, and for sound, and its pipe is its standard input and output. Each message is a 4-byte little-endian length, then a `ToHelper`, on the helper's standard input, or a `FromHelper`, on its standard output, in postcard, at most 1 MiB. Both are defined in the message crate, in `src/engines/messages/src/core_helper.rs`.

Only what a feature asked for crosses at all ([why](../decisions/why-does-only-what-a-feature-asked-for-cross-the-helpers-pipe.md)).

## From the core

| `ToHelper` | Carries |
| --- | --- |
| `Wants` | Every want, whole, after each `Hello` and each change: the bindings that are on, each by its number and its `Input`; whether the next press, the mouse, and the sounds are on; each capture, with its programs, bitrate, gate, and hangover; each playback stream, with its buffer's rule and its gain; the output device the pilot picked, or none for Windows' default; and whether the lists are wanted |
| `Sound` | A sound's number and its Ogg Opus file, each sound once after each `Hello` |
| `Play` | A sound's number |
| `Frame` | A frame for a playback stream: its stream, its number from the sender, its stamp there, and its Opus bytes |

An `Input` is a key, by its scan code, whether it's an E0 key, and whether Ctrl, Shift, and Alt are held with it, or a button, by its device's vendor and product IDs and its number ([how the helper reads them](how-does-the-helper-read-a-bound-key-or-button.md)).

## From the helper

| `FromHelper` | Carries |
| --- | --- |
| `Hello` | Its first message, with Dual Input's version and the message crate's hash |
| `Press` | A binding's number, down or up, and its stamp |
| `NextPress` | The input pressed, a name to show it by, such as "Ctrl+F9", and its stamp |
| `Mouse` | A left or right press or release, a move, or wheel notches; the cursor's place in the sim's main window, from −1 to 1, right and up; the window's size in physical pixels; and its stamp. A right release adds how far the mouse moved while the button was held ([how](how-does-the-helper-read-the-mouse.md)) |
| `Frame` | A capture's 20ms of Opus, stamped at its first sample |
| `Capturing` | The program a capture takes, or none while it waits for one |
| `Played` | A playback stream's transmission ended: frames played, concealed, and dropped late, and the buffer's depth |
| `Lists` | The output devices and the programs that own an audio session |
| `InUse` | The output device the helper plays on, or none |
| `Failed` | A want it can't carry out, with its error |

## Why both ends can trust the layout

postcard writes an enum's variant as its position, and reads a message only into the types it was written from. That's safe here because the core starts the helper from its own folder, so the same build writes and reads every message. `Hello` stays `FromHelper`'s first variant, with its two fields, in every build, so a helper of another build is always read, and caught: the core kills it ([how](when-does-the-core-helper-run.md#starting-again)).

The same goes for numbers. The service numbers each binding, capture, playback stream, and sound in the order units register, and only the same build reads those numbers, in the helper and in a replay of a recording.

## A message that's wrong

- **A length over 1 MiB from the helper** counts as its exit: the edge kills it, and the core starts it again.
- **The helper exits** on a length over 1 MiB, or a message that doesn't parse, with a code the core logs, since only a bug in our one build sends either.
- **A `FromHelper` that doesn't parse** is logged and dropped on the loop.

## Stamps

Every stamp is µs on `QueryPerformanceCounter`, Windows' performance counter, which every program on the PC reads alike, taken in the helper as it reads the value ([why](../decisions/why-is-a-time-in-a-message-microseconds-on-the-senders-clock.md)). The stamp the core's queue puts on the input comes later, after the pipe.

## Why postcard

Every message between cores, the copies of Dual Input on the crew's PCs, is postcard already ([why](../decisions/why-are-messages-between-pcs-packed-with-postcard.md)), and the core's kernel hashes its outputs' postcard, so the pipe takes no second format.

## How much crosses

Under 200 messages a second each way: ATC's 50 frames a second, and the mouse's 62 moves a second at most, one every 16ms while the left button is held. On 2026-10-22, on our development machine (`experiments/areas/core/results/2026-10-22-stage-6-bench-and-desk.txt`):

- **On the bench,** 200 messages a second each way left the slowest input on the core's loop at 486µs, against 1ms.
- **At the desk,** with the real helper, 200 presses and releases reached the loop 108µs after the helper's stamp at the 99th percentile, against 5ms.

## History

- 2026-11-25: A bound key's `Input` had no modifiers, so a key crossed as itself whatever else was held. A setting saved before then reads as the key with none held.
