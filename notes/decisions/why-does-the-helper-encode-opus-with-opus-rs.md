---
title: Why does the helper encode Opus with opus-rs?
about: [architecture/core/helper]
date: 2026-11-16
rests_on: [which-opus-setting-keeps-atc-clear-at-the-least-cpu, how-much-cpu-does-the-core-helper-take]
code: [src/apps/core-helper/src/opus.rs, src/apps/core-helper/Cargo.toml]
---

Because it's pure Rust and builds with nothing new. Every way into libopus we found builds it through CMake, which nothing else in our build uses. And a young codec risks little here, since only ATC audio and the cues use it. Opus is the codec for speech and sound over a network that the core helper encodes ATC in and decodes it from. The core helper is the small program the core starts beside itself for the pilot's keys, buttons, mouse, and sound ([why a helper](why-does-the-cores-input-and-audio-work-run-in-a-helper.md)). opus-rs is a port of libopus 1.6, the reference implementation in C, to Rust.

We decided on opus-rs on 2026-10-16, chose Opus's Audio mode on 2026-10-23, and kept opus-rs on 2026-11-16, once its sound under loss passed.

## How the helper uses it

- **opus-rs 0.1.39, pinned exactly,** of 2026-10-20 (`opus-rs = "=0.1.39"` in `src/apps/core-helper/Cargo.toml`).
- **Behind three calls,** to encode a frame, decode one, and conceal a lost one (`src/apps/core-helper/src/opus.rs`). Only that file names the crate, so swapping in libopus changes one crate and no message.
- **The same build at both ends,** so the helper that encodes on the ATC host, the pilot who shares ATC, and the one that decodes on each other PC run the same code.
- **At 48 kHz mono, in 20ms frames, VBR,** at the bitrate ATC audio sets, 32 kbps today ([how the helper captures](../how-it-works/how-does-the-helper-capture-a-programs-sound.md)).
- **In Opus's Audio mode, at complexity 5.** Voip mode filters and emphasizes speech, and took about three times Audio mode's time to encode BeyondATC's speech, while a listener told neither from the original. Complexity sets how hard the encoder works for quality at its bitrate, not how much it sends: opus-rs's default, 9, took 193µs a frame on a tone, about 1% of a core at 50 frames a second, and 5 took 119µs, both at 105 bytes a frame ([the comparison](../findings/which-opus-setting-keeps-atc-clear-at-the-least-cpu.md)).

## What it was chosen over

**libopus, through a binding such as `opus` 0.4.0,** which binds libopus 1.6.1. `opus` 0.4.0 builds libopus through opusic-sys 0.7, whose bundled build runs CMake, and so would every build machine. Every libopus binding we found builds that way: on 2026-10-16 the dependencies crates.io lists for opusic-sys 0.7.5, libopus_sys 0.3.2, and opus-codec 0.2.0 each held `cmake`. Nothing else in our build does: our probes' `Cargo.lock` files held `cc` and `ring`, and no `cmake`.

That cost buys the reference codec itself, and we'd have paid it had opus-rs fallen short. But nothing else in Dual Input depends on ATC audio or the cues, so a fault in a young codec costs those two alone, and the three calls keep the swap small.

## What we know of opus-rs, and what we don't

- **Its claims, none of which we've checked.** On 2026-10-16 its page claimed test suites against libopus, 13 fuzz targets, loss concealment "as libopus does", and speed "competitive with C libopus". It had 53 stars and one organization maintaining it ([opus-rs](https://github.com/restsend/opus-rs)).
- **A gap its own notes name.** Its CELT packets of 5 to 6 bytes differ from libopus's at their tail and lose some SNR. CELT is the part of Opus that Audio mode codes speech in. A 32 kbps frame averages 80 bytes (arithmetic), so speech should never come out that small, and a test of the helper's checks it: on BeyondATC's speech, no frame above ATC audio's gate encodes to 6 bytes or fewer (`atc_speech_above_the_gate_encodes_to_no_frame_of_6_bytes_or_fewer` in `opus.rs`). The fixture is `src/apps/core-helper/fixtures/beyondatc.wav`, 114s holding 90s of speech, the recording of BeyondATC that the probe `experiments/areas/core/opus-quality` made in stage 6's session in the sim, on 2026-10-23, through process loopback with code of its own that captures as the helper does. It's kept as a 48 kHz 16-bit mono WAV, since its two channels matched within one 16-bit step. In the sim, none of the 3,503 frames the helper captured on 2026-10-23, nor of the 3,118 on 2026-11-16, came out that small.
- **Its issue #54,** opened against 0.1.37 on 2026-10-08 and closed on 2026-10-11, capped CELT encoded from 24 kHz input at about 20dB of SNR, and left 48 kHz input alone ([issue #54](https://github.com/restsend/opus-rs/issues/54)). The helper encodes at 48 kHz, and 0.1.39, the version we pin, closed it. By its commits on GitHub, read 2026-10-22, it also fixed about a dozen places where its decoder differed from libopus since 0.1.37.

## Why it stayed

The bench case was to send BeyondATC's speech through opus-rs with 5% of frames lost, and listen. A fault a pilot would notice was to swap in libopus.

- **2026-10-23, in Voip mode at 24 kbps,** the speech with 5% of frames lost had no fault a pilot would notice.
- **2026-11-16, in Audio mode at 32 kbps,** at KSFO in the Black Square Baron 58P on MSFS 2024, it had one, and stayed understandable throughout (`experiments/areas/core/results/2026-11-16-stage-18-helper-session.txt`). The run's own check, written to the old rule, printed that libopus goes in its place. `tools/sim/core-helper.ts` now asks whether any of it is impossible to understand.

So we changed the rule that day: ATC through opus-rs with 5% of frames lost passes while a pilot can understand it, a fault they'd hear allowed. The helper's CPU budget rose to 2% of one core the same day ([how much CPU](../findings/how-much-cpu-does-the-core-helper-take.md)). On the setting compared on 2026-10-23, libopus took several times opus-rs's time to encode, though that may be how its build was compiled. So libopus doesn't take its place.

## History

- 2026-11-16: A fault a pilot would notice in ATC with 5% of frames lost was to put libopus in opus-rs's place. That day's listen heard one, and found the speech understandable throughout, so understandable became the bar.
- 2026-10-23: The helper encoded in Opus's Voip mode, with ATC audio at 24 kbps. Audio mode took about a third of the time, and a listener told neither from the original, so the helper moved to Audio mode and ATC audio to 32 kbps.
