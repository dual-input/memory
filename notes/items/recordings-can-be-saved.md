---
title: Recordings can be saved
about: [profile-extension/recorder]
date: 2026-12-23
type: feature
status: later
minor: true
code: [src/platform/tape/src/lib.rs]
---

A recording made with the [recorder](../../parts/profile-extension/recorder.md) can't be kept. There's one at a time, in the core's memory, and the next Record or the end of the session takes its place. An author who wants to test the same moves on another day has to make them again.

On 2026-11-23 we chose to start with one recording, and to add saving if authors need it (user). Nobody has asked yet.

A saved one would have to cope with a profile that changed since. The recording holds each entry's values as [its profile read them that day](../how-it-works/how-does-the-recorder-play-a-recording-back.md#what-a-playback-cant-show), by the entry's key.
