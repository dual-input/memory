---
name: Core helper
also: [dualinput-core-helper.exe, helper, Raw Input, binding, take-control key, next press, mouse, audio, WASAPI, capture, process loopback, playback, sounds, cues, Opus, opus-rs, output device, pipe, wants]
date: 2026-12-18
code: [src/apps/core-helper/, src/platform/core-helper-service/, src/engines/messages/src/core_helper.rs, src/apps/core/src/edges/core_helper.rs]
---

The core helper is a small program the core starts beside itself for the work that touches Windows' input and sound: the take-control key or button a pilot bound, the mouse while they click in the sim, an ATC app's sound to share, and the [ATC](../../atc-audio.md) and cues to play. That code runs in a process of its own, so a crash there costs those features a few seconds rather than taking the core down.

The helper does only what the features want of it at the moment, and sends the core only what they asked for, so nothing else the pilot types or says reaches the core or its recording. It runs while a feature wants something: in a session, and while the pilot binds a key or picks a device.

The helper is part of [the core](../core.md).

## Start here

- [Why does the core's input and audio work run in a helper?](../../../notes/decisions/why-does-the-cores-input-and-audio-work-run-in-a-helper.md)
- [When does the core helper run?](../../../notes/how-it-works/when-does-the-core-helper-run.md)
- [What crosses the core helper's pipe?](../../../notes/how-it-works/what-crosses-the-core-helpers-pipe.md)
