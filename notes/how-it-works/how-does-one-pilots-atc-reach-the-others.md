---
title: How does one pilot's ATC reach the others?
about: [atc-audio, architecture/core/helper]
date: 2026-11-16
code: [src/features/atc-audio/core/src/lib.rs, src/engines/messages/src/atc_audio.rs, tools/bench/scenarios/atc-audio.ts]
---

As sound, sent in pieces of 20ms. The sharing pilot's PC records what their air traffic control app plays and sends each piece to every other pilot's PC, which plays it after a short wait. Dual Input never connects to the app, so it can share any app that runs as a program of its own, such as BeyondATC.

The pilot who shares is called the ATC host. On each PC, two of Dual Input's programs do the work. The core talks to the other pilots' PCs, and the [core helper](../../parts/architecture/core/helper.md), a small program the core starts, captures and plays the sound.

## On the sharing pilot's PC

1. **The capture turns on** when the session names this pilot as the ATC host ([how a pilot becomes it](how-does-a-pilot-become-the-traffic-or-atc-host.md)). It runs for as long as they hold the role in a session, whether or not they're in the flight.
2. **The helper finds the app and records it** ([how](how-does-the-helper-capture-a-programs-sound.md)). It looks every 2s, so the app can start before or after the sharing does, or restart in the middle. Which app it takes is the pilot's setting, or one Dual Input [finds by itself](../decisions/which-atc-apps-does-dual-input-find-by-itself.md).
3. **It cuts the sound into 20ms frames** and packs each with Opus, a codec for speech and sound. Silence sends nothing.
4. **The core sends each frame** to every crew member whose connection is up.

A frame (`Frame` in `atc_audio.rs`) carries three things:

| Field | What it holds |
| --- | --- |
| `number` | How many frames went before it since the capture turned on. Silence takes no numbers |
| `at` | When its first sample was captured, in µs on the sharing PC's clock |
| `opus` | The sound, about 80 bytes at 32 kbps |

### A frame that's too late to send

A frame still waiting to leave the sharing PC 300ms after it was captured is dropped (`DEADLINE`). By then, the sharing pilot's readback, which the crew hears over voice chat, would overtake the call it answers.

Frames go as one-off packets, which are never resent, and only the heartbeat and the aircraft's position go ahead of them ([how a core sends what matters first](how-does-a-core-send-what-matters-first.md)). The 300ms covers only the wait on the sharing PC. What the network then delays is up to the receiving side.

## On every other PC

- **Only the ATC host's frames play.** The core drops a frame from anyone else and hands the rest to the helper.
- **Each transmission waits 60ms to 300ms before it starts,** so that frames held up on the way still make their turn. The [helper's note](how-does-the-helper-play-a-stream-or-a-sound.md#a-playback-stream) has the rule step by step, and [why it waits](../decisions/why-does-shared-atc-wait-before-it-plays.md) the reasons.
- **It plays on the device the pilot picked** for Dual Input's sound ([which device](which-device-does-dual-input-play-its-sound-on.md)).
- **Each pilot sets their own volume,** from 0% to 100%, and 100% at first. Dual Input needs this setting because it plays ATC and its own cues as one stream, so the Windows mixer can only turn them down together. A change applies to the open stream at once. At 0% the frames still arrive.

The sharing pilot hears the app itself, so Dual Input doesn't play ATC to them.

## When the sharing changes

| What happens | What the other PCs do |
| --- | --- |
| Another pilot takes over | Close the stream and open one for the new host, with a fresh decoder and buffer. Frames still arriving from the old host are dropped |
| The host's core restarts | The same. The restarted core numbers its frames from 0 again, and the PCs notice because each frame reaches them with a count of its sender's restarts. Frames from before the restart are dropped |
| The ATC app closes | Nothing. The stream stays open, and plays again once the app is back |
| Sharing stops, or the session ends | Close the stream |

## What it takes of the connection

About 7KB/s to each other pilot while ATC talks, and nothing while it's silent. On the bench, two cores on one PC joined through a local relay, with the connection's idle traffic taken off:

| Run | A frame | While ATC talks |
| --- | --- | --- |
| 2026-11-15 | 136 bytes | 6.8KB/s |
| 2026-11-16 | 141.6 bytes | 7,082 bytes a second |

The bench sends 80 bytes of sound a frame, what 32 kbps averages. The other 56 or so are the frame's number, its stamp, and the packet around it. BeyondATC's real speech came out a little smaller, at [27.6 kbps](../findings/which-opus-setting-keeps-atc-clear-at-the-least-cpu.md).

**Why not two frames to a packet?** It would save about 1.3KB/s, and make every call 20ms later. On 2026-11-15 we chose the shorter delay over the smaller bandwidth, and raised the budget to about 7KB/s. It had been 4KB/s, which counted the sound alone.

## Known limits

- **The sim's own ATC can't be shared.** It plays mixed into the rest of the sim's sound.
- **The others can only listen.** Their microphones don't reach the app, and what the sharing pilot says to ATC reaches them over the crew's voice chat, not through Dual Input.
- **A pilot who runs an ATC app of their own hears two ATCs.** Nothing looks for one on a receiving PC.
- **A call can come late** on an uneven connection ([how far behind it plays](../findings/how-far-behind-does-shared-atc-play.md)).
- **Up to 2s of a call is lost** when a direct connection between two PCs dies with no warning, before it [moves to the relay](../findings/how-fast-does-a-connection-move-to-the-relay-when-its-direct-path-dies.md).

## In the code

In `src/features/atc-audio/core/src/lib.rs`:

- `settle` follows the role, and turns the capture or the playback stream on and off.
- `captured` numbers each frame and sends it.
- `on_frame` checks who a frame is from, and opens the stream again after a restart.

The bench (`tools/bench/scenarios/atc-audio.ts`) checks that frames arrive in order, that the volume and the app setting reach the helper, and that a takeover moves the stream. It has no case for a host's core that restarts. The buffer's cases are the helper's own tests, in `src/apps/core-helper/src/audio/jitter.rs`.
