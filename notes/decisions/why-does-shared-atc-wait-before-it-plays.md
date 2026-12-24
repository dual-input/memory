---
title: Why does shared ATC wait before it plays?
about: [atc-audio, architecture/core/helper]
date: 2026-10-18
rests_on: [how-late-do-packets-run-through-the-relay-on-a-lossy-connection, how-far-behind-does-shared-atc-play]
code: [src/features/atc-audio/core/src/lib.rs, src/engines/messages/src/atc_audio.rs, src/apps/core-helper/src/audio/jitter.rs]
---

Because the sound comes from another pilot's PC in pieces of 20ms, and they don't arrive evenly. A short wait before a transmission starts gives the late pieces time to arrive before their turn. The wait is between 60ms and 300ms, and Dual Input picks it at the start of each transmission from how late the pieces before it came.

A transmission here is one stretch of talk on the air traffic control app that a pilot shares, with silence before and after it. This note is about why the wait works as it does. [How the helper plays a stream](../how-it-works/how-does-the-helper-play-a-stream-or-a-sound.md#a-playback-stream) has the rule step by step. We settled the range on 2026-10-17, and how the wait is picked on 2026-10-18.

## Why wait at all

A piece that arrives after its turn can't be played anymore, so the codec makes up 20ms of sound in its place. The more of a call is made up, the less of it is what the controller said.

Pieces run latest when two PCs reach each other through our relay and one of them loses packets. The relay loses nothing, but a lost packet holds up everything behind it. With 3% of packets lost and the relay 97ms to 131ms away, 6% to 11% of the pieces came more than 170ms late, and the slowest 1% came 337ms to 534ms late ([how late packets run](../findings/how-late-do-packets-run-through-the-relay-on-a-lossy-connection.md)).

## Why 60ms at least

It's three pieces, and it worked before. ATC audio began in our fork of FS Copilot, another developer's shared-cockpit app, with a fixed wait of 60ms. In our test there, with 5% of packets lost and 80ms to 110ms of delay added, no piece came too late.

A fixed 60ms isn't enough on a bad connection, though. On the relay runs above, it would have missed at least those 6% to 11%.

## Why 300ms at most

The crew also hears the sharing pilot over voice chat. About 300ms after the controller speaks, that pilot's readback overtakes the call, so the others would hear the answer before the question ends. A longer wait would save a few more pieces and make that worse.

At 300ms, somewhat more than 1% of the pieces would still have been missed on the worst relay runs.

The wait counts from when a transmission's first piece arrives, so what the capture and the network took comes on top of it. At the full 300ms, a call is already past that line. We accepted that for a pilot far from the relay on a connection that loses packets ([why](why-does-dual-input-connect-through-iroh.md#the-two-conditions)).

The sharing PC keeps to the same line: it drops a piece that hasn't left 300ms after it was captured.

## Why it's picked at the start, and held

Changing the wait in the middle of a transmission would stretch the speech. Between two transmissions there's only silence, so a change there can't be heard.

The wait is the smallest that would have played 98% of the last 500 pieces on time, which is 10 seconds of talk. So a call after a pause starts from what the connection has just shown, and not from 60ms again. With nothing heard yet, it's 60ms.

## Why each piece carries a time

To tell a pause from a delay. Each piece has a number, but silence sends nothing and takes no numbers, so the numbers run straight on through a pause. The number alone can't say whether the next piece is late or whether the controller stopped talking.

So each piece also carries the time it was captured. If that's more than 30ms past what the numbers account for, there was a pause, and a new transmission starts. Our fork sent only the numbers, and a late piece of one transmission could end up at the front of the next.

## What would change the numbers

The 60ms, the 300ms, and the 98% are starting values, to be tuned from real sessions between pilots' PCs. After each transmission, the PC that played it logs how many pieces it played, made up, and dropped as late, and the wait it had picked, and the recording keeps that too.

- **Many late pieces at a wait of 300ms** would be a reason to look at the 300ms again.
- **Waits that sit at 60ms with nothing late** would be a reason to try a shorter one.

So far there are only [transmissions played on one PC](../findings/how-far-behind-does-shared-atc-play.md#how-whole-it-played), which all sat at 60ms with nothing late.
