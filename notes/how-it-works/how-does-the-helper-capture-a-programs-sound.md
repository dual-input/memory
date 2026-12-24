---
title: How does the helper capture a program's sound?
about: [architecture/core/helper]
date: 2026-11-25
code: [src/apps/core-helper/src/audio/capture.rs, src/apps/core-helper/src/audio/programs.rs, src/apps/core-helper/src/audio/gate.rs, src/apps/core-helper/src/clock.rs, src/features/atc-audio/core/src/lib.rs]
---

Through WASAPI's process loopback, which records one program's sound and nothing else on the PC. The helper finds the first program on its list that's running, captures it, and sends the core 20ms Opus frames only while the sound is above a gate. The core helper is the small program the core starts beside itself for the pilot's keys, buttons, mouse, and sound ([why a helper](../decisions/why-does-the-cores-input-and-audio-work-run-in-a-helper.md)). Today only ATC audio asks for a capture. ATC audio is the feature that plays one pilot's ATC app, such as BeyondATC, in the other pilots' headsets, and the capture runs on the PC of the pilot who shares ATC, the ATC host.

ATC audio picks which programs to capture, the bitrate, the gate, and the hangover, and the helper carries them out. This note covers the helper's part, with today's values from the code. What happens to a frame once it leaves this PC is in [how one pilot's ATC reaches the others](how-does-one-pilots-atc-reach-the-others.md), and why those programs in [which ATC apps Dual Input finds by itself](../decisions/which-atc-apps-does-dual-input-find-by-itself.md).

## Finding the program

A capture names a list of programs, each by its file's name without `.exe`, such as `BeyondATC` (`Capture` in `src/engines/messages/src/core_helper.rs`). A capture runs on a thread of its own (`capture.rs`):

- **It looks every 2s until one runs.** While none of the programs named is running, the helper reports that it captures nothing and looks again 2s later.
- **It takes the first on the list that's running,** and of that program's processes, the oldest, with its process tree. A program's later processes are its children, so capturing the tree takes their sound with it (`find_first` in `programs.rs`). FS Copilot's capture does the same. FS Copilot is another developer's shared-cockpit app, whose fork we worked on before Dual Input.
- **It goes through `wasapi`'s `new_application_loopback_client`,** the crate's way into process loopback.
- **It names the program only once Windows streams its sound.** The helper sends `Capturing` with the program's name after the stream has started, and with none as soon as the capture ends. A pilot who picks an ATC app that Windows won't capture sees only the warning, never a name that looks like it works ([what a failed want shows](when-does-the-core-helper-run.md#a-want-the-helper-cant-carry-out)).
- **It watches the process.** A loopback whose program has exited doesn't fail. It goes on delivering silence at −90dBFS (decibels below the loudest sound a sample can hold), with no error, as FS Copilot found. So the helper holds a handle on the process, checks it at least every 100ms, and once the process has gone, looks for the program again.

A capture that Windows refuses is reported as `Failed`, with the program's name, and the helper tries again 2s later.

## Putting the mixer's level back

Windows applies a program's level in the volume mixer before the capture. A pilot who turns BeyondATC down to hear the sim better would otherwise turn it down for the whole crew. So the helper divides the level back out, by up to 10 times, +20dB (`MOST_GAIN` in `capture.rs`). In the FS Copilot fork, we measured that Windows applies it with a test tone on 2026-09-06, and found it holding with BeyondATC in a live flight.

The helper reads the level through the audio session's `ISimpleAudioVolume`, which `wasapi` 0.25.0 doesn't wrap, so it calls it through the `windows` crate (`MixerLevel` in `programs.rs`). It reads the level again each second. Walking the audio sessions makes a device and its session manager anew each time, so it keeps the session's handle once found, and while it has none, as for a program that hasn't played yet, looks again every 2s. It looks only among the sessions on Windows' default output device, so a program playing on another device is captured at its mixer's level (read in the code; untested).

## The format

The capture asks WASAPI for 48 kHz stereo in 32-bit float, with WASAPI's conversion on, the format our probe p02 captured a program in at the level it played, on 2026-10-08. The helper then mixes the two channels to mono, as their mean, and multiplies by the mixer's gain.

## The gate and the frames

The helper cuts the sound into 20ms frames, 960 samples at 48 kHz, and measures each one's level, its RMS in dBFS (`gate.rs`):

- **A frame crosses only while its level is above the gate.** So silence costs no encoding as well as nothing sent: the helper encodes a frame only once the gate lets it through.
- **The gate stays open for the hangover** after the level falls below, so a pause between words doesn't cut the speech up.
- **The frame before an onset crosses with it,** held back in case the next frame is loud, so the start of a word isn't clipped.
- **Each frame that crosses is encoded** as one Opus frame at the capture's bitrate, VBR ([which codec](../decisions/why-does-the-helper-encode-opus-with-opus-rs.md)).

FS Copilot's capture gates the same way.

## Today's values

From ATC audio's crate (`src/features/atc-audio/core/src/lib.rs`):

| Value | Today | Where it came from |
| --- | --- | --- |
| Bitrate | 32 kbps, VBR | FS Copilot's VBR, at 32 kbps where FS Copilot's was 24, since the helper encodes in Opus's Audio mode ([which setting](../findings/which-opus-setting-keeps-atc-clear-at-the-least-cpu.md)); we chose it on 2026-10-23 |
| Gate | −50dBFS | FS Copilot's |
| Hangover | 300ms, 15 frames | FS Copilot's |
| Programs | The ATC app setting's one program, or, when it's empty, Automatic's list, `BeyondATC` then `SayIntentionsAI` (`AUTOMATIC` in `src/engines/messages/src/atc_audio.rs`) | ATC audio's |

## Each frame's stamp

A frame's stamp is when its first sample was captured, in µs on Windows' performance counter, the clock every program on the PC reads alike ([why that clock](../decisions/why-is-a-time-in-a-message-microseconds-on-the-senders-clock.md)). WASAPI gives each packet it delivers the counter's value at that packet's first sample, in 100ns units, which the helper divides by 10 (`from_wasapi` in `clock.rs`). The helper gathers packets until it has a frame. A frame that starts with a packet gets that packet's stamp. A frame that starts partway through a packet gets the frame before's stamp plus 20ms.

## Measured

At the desk on 2026-10-22, on our development machine, with a program of the desk tool's own playing a tone at −20dBFS (`experiments/areas/core/results/2026-10-22-stage-6-bench-and-desk.txt`):

- **A program that exited and started again** had the capture stop, then attach again.
- **At 30% in the Windows mixer,** its frames came at its level at 100%, −26.2dBFS.
- **Both sit 6dB below the −20dBFS the program played,** a mono program on a stereo device, for a reason we haven't found.

In the sim, the helper captured BeyondATC on 2026-10-23, 3,503 frames crossing the gate, and on 2026-11-16, 3,118 (`experiments/areas/core/results/2026-10-23-stage-6-session.txt` and `2026-11-16-stage-18-helper-session.txt`). What the capture costs is in [how much CPU the helper takes](../findings/how-much-cpu-does-the-core-helper-take.md).

## Open

- **Whether process loopback captures on Windows 10.** Microsoft documents it from build 20348, and OBS runs it from version 2004, build 19041 (FS Copilot fork, `record/traffic-atc/docs/01-design.md`, "Capturing"). Nobody has tried the helper on Windows 10.
- **Whether WASAPI converts a process loopback's format.** The helper's first build was to settle it, and didn't. It asks for 48 kHz stereo float with conversion on and gets frames at the right level, but every PC it has run on may already mix at that format, and no test of the helper's checks a capture at all, since its tests run with no device. Its own comment still calls it unverified.
- **Whether WASAPI gives the counter's value with each read** of a process loopback. The helper takes the value from every read and stamps by it, but nothing checks the value it gets, so this is unsettled too.
