---
title: What could recognize Dual Input's voice phrases?
about: [session/control]
date: 2026-10-17
evidence: documented
seen_on: [the projects' own pages and source code, 2026-10-17]
---

Two free programs together look best: Silero VAD to tell when someone is speaking, and sherpa-onnx to turn what they said into text. Both can run on the pilot's own PC. We know this only from reading about them. We haven't run either, and taking control by voice isn't built.

## What the phrases would do

Real crews hand over the aircraft by saying so. [The idea](../items/hand-over-control-by-voice.md) is that Dual Input listens for it: the pilot flying says "You have control", another pilot answers "I have control" within 5 seconds, and control passes. We took it out of v1 on 2026-10-17, as nice to have. Today a pilot takes control [with a button or a key](../how-it-works/how-does-a-pilot-take-control.md).

There are 14 phrases to know: "you have" or "I have", followed by "control", "controls", "the controls", "the flight controls", "the aircraft", or "the airplane", and also "your controls" and "my controls". What we looked for follows from how they'd be used:

- **It runs on the pilot's PC**, in the core helper, the small program that already handles Dual Input's keys and sound, so no one's voice leaves the PC.
- **Hearing a phrase nobody said is worse than missing one**, since it would hand over the aircraft.
- **A phrase counts only at the end of what was said.** "You have control of the radios" must do nothing.
- **Its license lets us ship it** in Dual Input's installer.

Windows' own speech recognition was out from the start, since we've found it poor in use.

## Telling speech from noise

The first program only decides whether a sound is speech, so the second isn't fed fans and keyboards. The figures are from Silero's own test, so they come from one of the contestants. They give the share of recordings with no speech in them that each program rightly called noise, on a public set and on a private one.

| Program | Public set | Private set | Our view |
| --- | --- | --- | --- |
| Silero VAD v6 | 87% | 71% | The pick. MIT license, 2.33 MB, under 1ms of work for each 32ms of sound |
| Silero VAD v5 | 61% | 44% | What sherpa-onnx's own copy seems to be |
| TEN VAD | 42% | 47% | Out: its license bars using it "in a way that competes with Agora's offerings" |
| WebRTC VAD | 0% | 15% | Out: it takes noise for speech |
| Earshot | Not tested | Not tested | Runner-up: about 95 KB and pure Rust, but only its maker's claims to go on |

sherpa-onnx can run Silero VAD itself. Its docs name versions 4 and 5, so whether it loads version 6 is something to try.

## Recognizing the phrase

sherpa-onnx (Apache-2.0) runs many speech models, and has an official Rust library that needs no CMake. Three ways to use it are worth trying:

| Model | Adds to the install | For | Against |
| --- | --- | --- | --- |
| Parakeet TDT-CTC 110M, the pick | About 154 MB, estimated | It writes down everything said, so other talk simply doesn't match a phrase. The speech it was trained on has many accents | The largest. Needs a credit (CC-BY-4.0) |
| Moonshine tiny | About 52 MB, estimated | Works the same way. MIT license | About one word in eight wrong in its makers' own tests, which used other recordings than Parakeet's, so the two can't be compared |
| Keyword spotter, the runner-up | About 28 MB, estimated | Built for fixed phrases. The only one with a published rate of false alarms: 0.025 an hour, while listening for 20 commands and catching them 86% of the time | It fires in the middle of a sentence. Its training data's terms say "non-commercial research and educational purposes", so we'd ask its makers first |

**One trap in the license:** sherpa-onnx's default download includes a text-to-speech part under the GPL (espeak-ng). We'd have to use its download without text-to-speech, and haven't tried whether the Rust library builds with it.

We ruled these out:

- **Vosk:** its last Windows build is from 2022, and it gives no rate of false alarms.
- **utter,** a rewrite of Vosk's engine: it was five weeks old.
- **Whisper:** more than a second for each phrase in Moonshine's test, and it's known to make up words when nobody speaks.
- **NVIDIA's streaming NeMo model:** its license terms.
- **Picovoice:** it needs an access key that we couldn't share in an open-source app, and it bills by the number of users.

One more to look at, outside sherpa-onnx: NVIDIA's [parakeet_realtime_eou_120m](https://huggingface.co/nvidia/parakeet_realtime_eou_120m-v1), which is trained to notice when a speaker has finished.

## How long to wait for the end

To know that a phrase ended what was said, the program has to wait through some silence, and that wait adds to the time before control passes. Existing programs wait anywhere from 0.1s to 5s. Several made for live conversation use about 0.5s, and one that uses 0.2s has a second model to judge whether the speaker is done.

A wait that's too short would cut "you have control … of the radios" in two and take the first half for a handover. How short is safe depends on how pilots pause, which only recordings can tell.

## What we couldn't find

- How much CPU Parakeet 110M or the keyword spotter takes on a desktop PC.
- How well any program limited to fixed phrases does with accents.

## What would settle it

Trying them on our own voices, with the sim, fans, and Discord running:

1. Every phrase from each of us, and at least 30 minutes of ordinary cockpit talk, to count misses and false alarms.
2. How long we pause inside a phrase, and before going on, as in "of the radios".
3. The time from the end of a phrase to its being recognized, and the CPU it takes while the sim runs.
4. How often noise alone sets off Silero VAD and Earshot.
5. Whether another pilot's voice from the speakers reaches the microphone and counts.
6. Whether sherpa-onnx loads Silero VAD v6, and builds without text-to-speech.

## Where to check

The full comparison, with a link for every figure, is in `experiments/areas/control/results/2026-10-17-recognizer-research.txt`. It ends with corrections to three of its own statements. These projects change quickly, so check their pages again before building on this:

- [sherpa-onnx](https://github.com/k2-fsa/sherpa-onnx) and [the keyword spotter's results](https://github.com/k2-fsa/icefall/blob/master/egs/gigaspeech/KWS/RESULTS.md)
- [Silero VAD](https://github.com/snakers4/silero-vad) and [its test of all four](https://github.com/snakers4/silero-vad/wiki/Quality-Metrics)
- [Parakeet TDT-CTC 110M](https://huggingface.co/nvidia/parakeet-tdt_ctc-110m) and [Moonshine](https://github.com/moonshine-ai/moonshine)
- [TEN VAD's license](https://github.com/TEN-framework/ten-vad/blob/main/LICENSE) and [Earshot](https://github.com/pykeio/earshot)

Two cues for the phrases are already sketched, in the style of [the one that plays when control passes](../decisions/why-does-a-change-of-control-play-a-cue-and-no-voice.md).
