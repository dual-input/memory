---
name: ATC audio
also: [shared ATC, Share my ATC, ATC app, ATC host, ATC volume, air traffic control, BeyondATC, SayIntentions, transmission, jitter buffer, buffer depth]
date: 2026-12-24
code: [src/features/atc-audio, src/engines/messages/src/atc_audio.rs]
replaces: [record/areas/traffic-atc/01-traffic-and-atc.md, record/areas/traffic-atc/log.md, record/decisions/007-core-runs-audio.md, record/decisions/057-traffic-and-atc-are-two-roles.md]
---

ATC audio lets a whole crew hear one pilot's air traffic control app, such as BeyondATC. That pilot shares the sound of their app, and every other pilot hears it in their own headset, a fraction of a second later.

Only the pilot who shares needs the app. Dual Input records what the app plays and never connects to the app itself, so the others can listen to ATC but not talk to it.

Sharing AI traffic, the other aircraft in a pilot's sim, is a part of its own, [Traffic](traffic.md), with a switch of its own.

The docs show pilots how to use it, in [Sharing ATC audio](https://docs.dualinput.app/pilots/sharing-atc-audio).

## Start here

- [How does one pilot's ATC reach the others?](../notes/how-it-works/how-does-one-pilots-atc-reach-the-others.md) The whole path, from the app to the other headsets, with the known limits.
- [How far behind does shared ATC play?](../notes/findings/how-far-behind-does-shared-atc-play.md)

## Sharing it

- [Which ATC apps does Dual Input find by itself?](../notes/decisions/which-atc-apps-does-dual-input-find-by-itself.md)
- [How does a pilot become the traffic or ATC host?](../notes/how-it-works/how-does-a-pilot-become-the-traffic-or-atc-host.md)
- [Why are traffic and ATC audio two roles?](../notes/decisions/why-are-traffic-and-atc-audio-two-roles.md)
- [What do the Traffic and ATC audio tabs show, and why?](../notes/decisions/what-do-the-traffic-and-atc-audio-tabs-show.md)

## The sound

The [core helper](architecture/core/helper.md), a small program Dual Input runs on each PC, captures the sound and plays it.

- [How does the helper capture a program's sound?](../notes/how-it-works/how-does-the-helper-capture-a-programs-sound.md)
- [How does the helper play a stream or a sound?](../notes/how-it-works/how-does-the-helper-play-a-stream-or-a-sound.md)
- [Why does shared ATC wait before it plays?](../notes/decisions/why-does-shared-atc-wait-before-it-plays.md)
- [Which device does Dual Input play its sound on?](../notes/how-it-works/which-device-does-dual-input-play-its-sound-on.md)
- [Which Opus setting keeps ATC clear at the least CPU?](../notes/findings/which-opus-setting-keeps-atc-clear-at-the-least-cpu.md)
- [How much CPU does the core helper take?](../notes/findings/how-much-cpu-does-the-core-helper-take.md)

## The connection

- [How late do packets run through the relay on a lossy connection?](../notes/findings/how-late-do-packets-run-through-the-relay-on-a-lossy-connection.md) The delays that shared ATC has to put up with.
