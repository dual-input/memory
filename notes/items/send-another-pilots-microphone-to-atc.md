---
title: Send another pilot's microphone to ATC
about: [atc-audio]
date: 2026-12-25
type: feature
status: later
needs: [sim]
code: [src/features/atc-audio/core/src/lib.rs, src/engines/messages/src/atc_audio.rs, src/apps/core-helper/src/audio.rs, src/apps/core-helper/src/input.rs]
---

Any pilot in the crew could talk to ATC, and not only the one whose ATC app everyone hears. A tester asked for it. In a real crew, the pilot who isn't flying usually works the radio, and with Dual Input that pilot can only do it if the ATC app runs on their own PC.

Today the sound goes one way. One pilot, the ATC host, shares what their ATC app plays, and [the others can only listen](../how-it-works/how-does-one-pilots-atc-reach-the-others.md#known-limits). Dual Input never connects to the app, and it doesn't use anyone's microphone.

## What it can stand on

- **Whose app it is.** The session already knows [who the ATC host is](../how-it-works/how-does-a-pilot-become-the-traffic-or-atc-host.md), so a pilot's voice has one PC to go to.
- **A way to carry speech.** ATC's sound already crosses in pieces of 20ms, made to arrive soon rather than perfectly. A voice could go the other way in the same form.
- **A key or button to talk.** Dual Input already [reads one the pilot has bound](../how-it-works/how-does-the-helper-read-a-bound-key-or-button.md), with its press and its release. A key counts only while the sim is in front, and a button on the pilot's flight hardware counts whatever is in front. It does that for taking control today.

Recording a microphone is missing. [Handing over control by voice](hand-over-control-by-voice.md) would need that too, along with a setting for [which microphone](../how-it-works/which-device-does-dual-input-play-its-sound-on.md) to use.

## What to find out

- **How each ATC service would take the voice.** VATSIM, SayIntentions, and BeyondATC would each be work of its own. Since each is one product, that work belongs in [a plugin](../decisions/why-does-v1-build-no-plugins.md), code of ours kept apart from Dual Input's own, and none is built yet. Whether one way could serve them all, such as a virtual microphone that the app listens to, is something nobody has looked at. Trying either takes the sim, an ATC app, and a second pilot.
- **Whether the delay gets in the way.** ATC already reaches the others [about 155ms to 185ms late, plus the network's delay](../findings/how-far-behind-does-shared-atc-play.md), and a voice going back would add about as much again. The last word would also reach the app after the pilot lets go of the key.

## What to decide

**When a pilot's voice goes to ATC.** Three ways are on the table:

- a push-to-talk key in Dual Input;
- a switch in Dual Input's app on the sim's tablet;
- the aircraft's own audio panel, where its profile, the file that says what syncs, covers it.

Whichever it is, a voice goes out only when its pilot chooses. The plan for handing over control by voice promises that what the microphone hears never leaves the pilot's PC. This would be the first thing in Dual Input to send it anywhere, so a pilot has to be able to tell when it does.
