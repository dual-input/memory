---
title: Which Opus setting keeps ATC clear at the least CPU?
about: [architecture/core/helper]
date: 2026-11-16
evidence: measured
seen_on: [BeyondATC, our development machine, 2026-10-23]
code: [src/apps/core-helper/src/opus.rs, src/features/atc-audio/core/src/lib.rs]
---

Opus's Audio mode at 32 kbps. A listener told none of the settings we tried apart from the original, and Audio mode encoded a frame in about a third of Voip mode's time. Opus is the codec the core helper encodes the ATC app's speech in, on the PC of the pilot who shares ATC, before the core sends it to the crew. The core helper is the small program the core starts beside itself for the pilot's keys, buttons, mouse, and sound. Opus has two modes for this: Voip, which filters and emphasizes speech for intelligibility, and Audio, which codes the signal as it is. Since 2026-10-23 the helper encodes in Audio mode at complexity 5, and ATC audio asks for 32 kbps ([why opus-rs](../decisions/why-does-the-helper-encode-opus-with-opus-rs.md)).

## How we compared them

On 2026-10-23, on our development machine, the probe `experiments/areas/core/opus-quality` made a lossless recording of BeyondATC, an ATC app, 114s holding 90s of speech. It captured it through process loopback with code of its own that captures as the helper does, at 48 kHz stereo float, and took 0.26% of one core to capture with no Opus at all. The probe then put the recording through each setting, mixed to mono as the helper mixes it, encoded, decoded, and brought back to the original's loudness within 0.6dB, so a listener heard the codec rather than a level. opus-rs is the Rust port of libopus the helper ships, and libopus the C reference it ports. Every row is at complexity 5:

| Setting | Sent | Encoding a frame | Of a core at 50 frames a second |
| --- | --- | --- | --- |
| opus-rs, Voip, 24 kbps, as the helper shipped then | 34.6 kbps | 141µs | 0.71% |
| opus-rs, Voip, 48 kbps | 46.9 kbps | 143µs | 0.72% |
| opus-rs, Audio, 32 kbps | 27.6 kbps | 44µs | 0.22% |
| opus-rs, Audio, 48 kbps | 41.1 kbps | 46µs | 0.23% |
| opus-rs, Audio, 64 kbps | 54.6 kbps | 50µs | 0.25% |
| libopus, Audio, 48 kbps | 41.1 kbps | 159µs | 0.80% |

Listening to each copy against the original, we told none of them apart, the shipped setting included. So the cheapest became the setting: Audio mode at 32 kbps, which sent 27.6 kbps on this speech.

The probe ran four more settings, also in the results: opus-rs in Audio mode at 48 kbps and complexity 9 took 50µs, and libopus took 338µs in Voip mode at 24 kbps, 152µs in Audio mode at 32 kbps, and 349µs in Audio mode at 48 kbps and complexity 9. That libopus took several times opus-rs's time may be how this build of it was compiled (unverified).

The core log's entry for the day gives the same rates sent, with encoding times about 5% to 20% higher: 165µs, 0.83%, for the shipped setting, 46µs to 55µs for Audio mode, and 189µs for libopus. Those times come from a run whose output wasn't kept. Either way, Audio mode took about a third of Voip mode's time.

## Why the session's own copy sounded worse

The helper's own copy of BeyondATC from that day's session in the sim had sounded processed beside BeyondATC's playback, a difference anyone could hear. But it held only the frames that crossed the gate, the level below which the helper sends nothing, decoded back to back. So every pause was cut, and each transmission spliced onto the last, where ATC audio's playback plays each frame at its stamp ([how it plays](../how-it-works/how-does-the-helper-play-a-stream-or-a-sound.md)). That the splicing, not the codec, made it sound processed is our inference, which the clean copies above support.

## Complexity

On a continuous tone at the desk on 2026-10-22, opus-rs 0.1.39 took 193µs a frame at its default complexity, 9, about 1% of a core at 50 frames a second. It took 119µs at 5, and 95µs at 3. A frame's size barely changed: 105 bytes at 9 and at 5, and 104 at 3. So the helper encodes at 5.

## Under loss

With 5% of frames lost, of BeyondATC's speech as the helper captured it in the sim:

- **Voip mode at 24 kbps,** on 2026-10-23, had no fault a pilot would notice.
- **Audio mode at 32 kbps,** on 2026-11-16, at KSFO in the Black Square Baron 58P on MSFS 2024, had one, and stayed understandable throughout. That passes ([why](../decisions/why-does-the-helper-encode-opus-with-opus-rs.md#why-it-stayed)).

## Evidence

In `experiments/areas/core/results/`:

- `2026-10-23-stage-6-session.txt`: the session in the sim in Voip mode, with its loss listen, and, at its end, the opus-quality probe's own output, its recording's capture and each setting's line. The probe's recordings and copies aren't kept, but the recording of BeyondATC is, as the helper's test fixture, `src/apps/core-helper/fixtures/beyondatc.wav`.
- `2026-10-22-stage-6-bench-and-desk.txt`: the complexities.
- `2026-11-16-stage-18-helper-session.txt`: Audio mode under loss.
