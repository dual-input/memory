---
title: How does the helper play a stream or a sound?
about: [architecture/core/helper]
date: 2026-10-22
code: [src/apps/core-helper/src/audio/output.rs, src/apps/core-helper/src/audio/jitter.rs, src/apps/core-helper/src/audio/sound.rs, src/apps/core-helper/src/audio.rs, src/apps/core-helper/src/opus.rs, src/features/atc-audio/core/src/lib.rs]
---

It mixes everything it plays into one stream on the output device: each playback stream, decoded from Opus behind a buffer, and each sound, from its start. The core helper is the small program the core starts beside itself for the pilot's keys, buttons, mouse, and sound ([why a helper](../decisions/why-does-the-cores-input-and-audio-work-run-in-a-helper.md)). A playback stream is today ATC audio on the PCs of the pilots who don't share ATC: the frames another pilot's helper [captured](how-does-the-helper-capture-a-programs-sound.md) from their ATC app. A sound is a short file a feature plays, such as take-control's two cues, one when control passes and one when it's refused.

## The output stream

The helper's output thread opens one shared-mode WASAPI stream on the output device, at 48 kHz mono in 32-bit float, and lets WASAPI convert that to the device's own format (`output.rs`). Which device that is has [its own note](which-device-does-dual-input-play-its-sound-on.md). The device's buffer is 40ms, room for two of our 20ms frames. Each time the device has room, the thread mixes the samples every stream and sound has for it, scales each stream by its gain, clips the sum to full scale, and writes it.

The thread runs while any feature's sounds are on or any stream is open (`audio.rs`). Take-control's sounds are on through every session, so in a session the device stays open, and a cue plays without first waiting for it to open.

## A playback stream

The pilot sharing ATC is the ATC host. Their core sends each frame to the crew with a number, counting from the capture's start, and the stamp of its first sample on the host's clock. On each other PC, ATC audio hands the helper every frame from the ATC host, and the helper plays them behind a buffer (`jitter.rs`):

- **Frames go by the sender's number,** whatever order they arrive in. The gate on the ATC host sends nothing in silence, and silence takes no numbers.
- **A new transmission starts** when a frame's stamp is more than 30ms past what the numbers account for since the frame before: the frame before's stamp, plus 20ms for each number between. That gap is the gate's silence. Comparing with the frame before, rather than the transmission's first, means a slow drift between the two PCs' clocks over a 2-minute ATIS never splits it.
- **Each transmission waits a depth before it plays,** from its first frame's arrival. The depth is the smallest that would have played 98% of the last 500 frames received on time, between 60ms and 300ms, set at each transmission's first frame. With nothing heard yet, it's 60ms. A transmission after a pause starts from what the frames before it showed, rather than from the floor. A frame's lateness, for that history, is how long after its transmission's first frame it arrived, less 20ms for each number between.
- **Then one frame plays each 20ms,** as the device asks for samples. The device's clock paces the playing, so a sender whose clock drifts from it slowly fills or drains the buffer rather than splitting a transmission.
- **A missing number is concealed** through Opus's loss concealment, which makes up 20ms from the last packet ([the codec](../decisions/why-does-the-helper-encode-opus-with-opus-rs.md)). So is a packet that fails to decode.
- **A frame that comes after its turn is dropped,** and counted late. One that comes after its transmission has ended is dropped too, and starts no other, though its lateness still counts toward the next depth, so the depth grows to cover a delay that cut the last transmission short.
- **A transmission ends once nothing has come for 300ms,** the buffer's most. Until then, with nothing buffered, the helper conceals turn by turn, so frames that come late but within it play on. It ends sooner if the next transmission is already waiting behind it.

The rule is ATC audio's, and comes with the stream: least 60ms, most 300ms, 98%, 500 frames, and 30ms (`buffer` in `src/features/atc-audio/core/src/lib.rs`). Why those values is ATC audio's, which moves here later ([move traffic and ATC audio](../items/move-traffic-and-atc-audio.md)). The stream's gain is the ATC volume setting, from 0% to 100%. The helper mixes ATC with the sounds into its one stream, so the Windows mixer can't turn ATC down alone. When the ATC host changes, or their core restarts and numbers from 0 again, ATC audio closes the stream and opens it anew, with a fresh decoder and buffer.

At each transmission's end, the helper reports its frames played, concealed, and dropped late, and its depth, in `Played` ([what crosses the pipe](what-crosses-the-core-helpers-pipe.md)). The core logs it, and since it reaches the core as an input, the recording keeps it ([what a recording holds](what-does-a-recording-hold.md)).

The helper's tests in `jitter.rs` play frames into the buffer as a device would: a transmission plays whole at 60ms, a frame 200ms late is dropped and concealed, a run of late frames leaves the transmission playing on, a 500ms gap in the stamps makes two transmissions, a 2-minute transmission drifting 12ms from the device stays one, and with a fixed spread of delays the depth settles at their 98th percentile.

## A sound

A sound is an Ogg Opus file at 48 kHz mono, embedded in its feature's crate, as take-control's are in `src/features/take-control/core/src/sounds/`. The core sends every sound after each `Hello`, the helper's first message once it starts, and the helper decodes each one then, so a play costs no decoding (`sound.rs`, read through the `ogg` crate). A file in stereo is mixed to mono. One that doesn't decode stays silent, a bug that its feature's own tests catch.

A feature plays one with `play(id)`, and the helper mixes it in from its start, over anything already playing. A `play` while the helper isn't running is logged, "a sound wasn't played, since the core helper isn't running", and dropped (`src/platform/core-helper-service/src/lib.rs`).

Take-control's two cues are written by a test of the helper's own, `writes_take_controls_cues` in `sound.rs`, at 24 kbps. Another test checks that each is 48 kHz mono, under 0.7s, and loud enough to hear.

Keep sounds short. The core sends them all in the handler of the helper's `Hello`, each as an output, and every output's bytes go through the running hash a recording checks a replay by ([what a recording holds](what-does-a-recording-hold.md)), so each start of the helper costs the loop that hashing. On the bench in stage 6, a 10s tone of 48 KB made that `Hello` the run's slowest input, 1,953µs in a debug build, against a handler's 1ms, so the bench's tone went back to 2s, 9 KB (measured on our development machine, 2026-10-22).

### Why Ogg Opus

Size. At 24 kbps, a cue as Ogg Opus is about 30 times smaller than the same cue as 48 kHz 16-bit WAV, which is 768 kbps (arithmetic), and the core embeds every sound and sends it at each start of the helper. The helper decodes Opus already, for ATC, so a sound adds only the `ogg` crate, which reads the file's packets: pure Rust, at 11.5 million downloads across its versions when we chose it on 2026-10-16.

## Measured

At the desk on 2026-10-22 and 2026-10-23, on our development machine, playing a tone back while capturing it added 0.22% to 0.32% of one core ([how much CPU the helper takes](../findings/how-much-cpu-does-the-core-helper-take.md)). How long a play takes to come out of the device is measured by hand, with an ignored test, `a_sound_leaves_the_stream_soon_after_its_play` in `output.rs`, since its time takes in whatever else the PC is doing.

## History

- 2026-10-22: A transmission ended at the first turn with nothing buffered. The code review that day found that frames coming late but in order then ended it at their first turn and dropped the rest unheard, so it now stays open for up to 300ms with nothing coming.
