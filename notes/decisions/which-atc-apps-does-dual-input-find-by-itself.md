---
title: Which ATC apps does Dual Input find by itself?
about: [atc-audio]
date: 2026-10-17
rests_on: []
code: [src/engines/messages/src/atc_audio.rs, src/features/atc-audio/core/src/lib.rs, src/features/atc-audio/efb/part.tsx, src/apps/core-helper/src/audio/programs.rs]
---

BeyondATC and SayIntentions, two air traffic control apps. When a pilot shares their ATC with the app setting on Automatic, Dual Input takes the sound of whichever of the two is running, BeyondATC first. For any other app, the pilot picks it from a list. BeyondATC has been captured in the sim, but nobody has tried SayIntentions with Dual Input yet.

## How it finds them

By the name of the app's program file, without `.exe`. The list is `AUTOMATIC` in `src/engines/messages/src/atc_audio.rs`:

1. `BeyondATC`
2. `SayIntentionsAI`

Capital letters don't matter, but otherwise the name has to match exactly. Once Dual Input is capturing one of the two, it stays with it until that app closes, even if the other starts ([how the capture works](../how-it-works/how-does-the-helper-capture-a-programs-sound.md#finding-the-program)).

We got both names on 2026-10-17, by reading which program each app's Start menu shortcut starts on our development machine. Before Dual Input, we worked on a fork of FS Copilot, another developer's shared-cockpit app, and its list had guessed `SayIntentions`, which doesn't match.

## Why only two

A wrong name fails quietly: Automatic goes on waiting for an app that never comes, and shows no warning. So an app joins the list only once someone has checked its program's name.

Our fork's list had four more, `Pilot2ATC`, `PF3`, `FSHud`, and `VoxATC`. Nobody has checked any of them, so we left them out.

**To add one,** check the name of the program that plays its sound, then change three places together: `AUTOMATIC` in `atc_audio.rs`, `AUTOMATIC` in `src/features/atc-audio/efb/part.tsx`, and the list the bench expects in `tools/bench/scenarios/atc-audio.ts`.

## With another app

The pilot starts the app, opens the ATC audio tab in the EFB app, and picks it under **Playing audio** ([what the tab shows](what-do-the-traffic-and-atc-audio-tabs-show.md#the-atc-audio-tab)).

- **The list holds programs with sound open on Windows' default output device.** An app that plays on another device isn't in it (read in the code; untested).
- **The sim is never offered,** since picking it would share all of its sound.
- **A picked app is the only one captured.** If it isn't running, Dual Input waits for it and doesn't fall back to Automatic's two. In our fork, a pick was only a preference.

## What isn't confirmed about SayIntentions

- **Its shortcut may start only a launcher.** Dual Input captures `SayIntentionsAI` and every program it starts, so a launcher that starts the part that speaks is fine. Speech from a program started some other way would be missed (inference).
- **It has worked through our fork, by pilots' reports.** Automatic there couldn't have found it under the wrong name, so those pilots had probably picked it by hand (inference).

To settle it, share ATC with SayIntentions running and have another pilot listen for a call. The tab reading "Automatic · SayIntentionsAI" doesn't settle it, since that shows as soon as Windows lets Dual Input record the program, even a silent one.
