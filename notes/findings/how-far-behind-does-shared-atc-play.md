---
title: How far behind does shared ATC play?
about: [atc-audio]
date: 2026-11-15
evidence: measured
seen_on: [our fork of FS Copilot, MSFS 2024, BeyondATC, Black Square Baron 58P]
code: [src/features/atc-audio/core/src/lib.rs, src/apps/core-helper/src/audio/output.rs]
---

About 155ms to 185ms behind the air traffic control app on one PC, with the network's delay on top between two. That comes from a test tool in our fork of FS Copilot, another developer's shared-cockpit app, where ATC audio began. The tool timed part of the way and estimated the rest. Nobody has timed Dual Input's own path yet, but it has the same steps.

ATC audio plays the sound of one pilot's ATC app on every other pilot's PC ([how it gets there](../how-it-works/how-does-one-pilots-atc-reach-the-others.md)).

## On one PC

On 2026-09-06, our fork's tool captured a looping Windows ring tone and played it back. A piece took 126ms to 155ms from when it was sent until it left the speaker, averaged over 5 seconds at a time. The last 50ms of that, the output device's buffer, is the tool's setting and wasn't timed. Capturing the sound and filling a piece come before the count starts, and take about 30ms more by the tool's own estimate. That makes 155ms to 185ms for the whole way, where we had expected about 140ms:

| Step | Our fork, expected | Dual Input, by its settings |
| --- | --- | --- |
| Capturing the sound | 10ms | Not timed |
| Filling a 20ms piece | 20ms | 20ms |
| Waiting before a transmission starts | 60ms | 60ms to 300ms |
| The output device's buffer | 50ms | 40ms |

## What two PCs add

- **The way there:** the network's delay from one PC to the other.
- **A longer wait:** up to 240ms more than the 60ms, when pieces arrive unevenly ([why it waits](../decisions/why-does-shared-atc-wait-before-it-plays.md)).

So a call can play more than 300ms behind when the sharing pilot is far from our relay on a connection that loses packets. By then, their readback over voice chat overtakes it. We accepted that for the first version ([why](../decisions/why-does-dual-input-connect-through-iroh.md#the-two-conditions)).

## How whole it played

On 2026-11-15, at KSFO in the Black Square Baron 58P on MSFS 2024, Dual Input shared BeyondATC with a second pilot, a test copy of Dual Input on the same PC, through a relay running there too.

- **Every transmission played whole.** They ran from 106 to 679 pieces, about 2 to 14 seconds. No piece came late, and none had to be made up.
- **The wait stayed at its least,** 60ms.
- **It was heard, too.** With both playing on the same speakers, the copy came and went as an echo as the second pilot's volume went up and down.

This shows that the sound crosses whole. With no internet in between, it says nothing about a real connection.

**With packets lost,** our fork's test dropped 5% of them and added 80ms to 110ms of delay. Of 52 pieces lost, the codec covered for 50, and none came too late to play. BeyondATC's speech through Dual Input's own codec, with 5% lost, [stayed understandable](which-opus-setting-keeps-atc-clear-at-the-least-cpu.md#under-loss).

## What nobody has measured

- **Dual Input's own delay.** The session of 2026-11-15 meant to time it, and recorded only the pieces and the wait. To settle it on one PC, record what the output device plays and compare it with the times the pieces carry, since both come from the same Windows clock. The helper's test `a_sound_leaves_the_stream_soon_after_its_play`, in `src/apps/core-helper/src/audio/output.rs`, times a cue that way.
- **Two pilots' PCs over the internet:** how long the wait gets, and how many pieces come late. Any shared flight with an ATC app would show it, since the log and the recording of each listening PC keep both for every transmission.
- **Any ATC app but BeyondATC.**

## Evidence

- **Our fork's figures** are from our FS Copilot fork's `record/traffic-atc/docs/build/log.md`, "Stage 3: the audio path works on one machine". The log says they count from the capture, and gives the added delay as 80ms, 30ms either way. The tool's code, `record/traffic-atc/tools/AtcAudio/Program.cs` there, stamps a piece when it sends it, and only ever adds to the 80ms, so this note goes by the code.
- **BeyondATC's transmissions:** `experiments/areas/traffic-atc/results/p03-sim-session-2026-11-15.txt`, "ATC audio". It gives the range of their lengths, not how many there were.
