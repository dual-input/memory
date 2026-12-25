---
title: Why does the first version leave out features, but never design?
about: [product]
date: 2026-10-17
rests_on: []
code: [src/engines/messages/src/net.rs, src/engines/messages/src/session.rs, src/platform/cockpit-stream/src/hooks.rs, src/platform/panel-bridge, src/platform/routine-host]
---

Because a feature we leave out can be added later, while a design with no room for it would have to be rebuilt first. So the first version of Dual Input did fewer things, and whatever it did was built to stay. We agreed on this on 2026-10-02.

The first version, called v1 in many notes, is what we set out to build in October 2026 and finished on 2026-11-29. The rule had three sides:

- **Whole features wait,** rather than going in half done.
- **What goes in is final,** with nothing we already planned to replace, and [the same care in every part](what-is-dual-input-for.md#the-aims).
- **What later features need from it is built with it.** For each idea we meant to build one day, we worked out what it would need, and designed for that from the start.

## How we chose what went in

Some things were never up for choice, because they are the product: moving the aircraft the same way on every PC, connecting the PCs, and [profiles](../../parts/profiles.md), the files that say what syncs in each aircraft. One aircraft was enough to start with, Black Square's Baron 58P.

On 2026-10-02 we put every other idea in one of three groups: in the first version, if it wasn't done without it; soon after; or later, with no date. An idea with a small core and a big rest was split, and each half got its own place. Hearing one pilot's ATC app went in, for example, while sending the other pilots' microphones to it was left for later.

Things moved as we learned more:

| What | Where it went | Why |
| --- | --- | --- |
| [Preflight](../../parts/session/preflight.md), where the crew gets ready together before anyone flies | In | It's better built in from the start than added later |
| [The banner](../../parts/efb-app/banner.md), which shows notifications over the sim | In | A pilot has to see one with the tablet closed |
| [The profile extension](why-does-v1-ship-a-vs-code-extension-for-writing-profiles.md), for writing profiles in VS Code | In | Test flights need a profile changed in the middle of a session |
| [Picking up the levers as control passes](../items/pick-up-the-levers-as-control-passes.md) | Out | It has to hold back a pilot's own input, too big a job for the first version |
| [Syncing the time and date](../items/sync-the-time-and-date-to-the-pilot-flyings-sim.md) | Out | The time would be out of date by the time a late joiner read it |
| [Handing over control by voice](../items/hand-over-control-by-voice.md) | Out | It's nice to have, and nothing needs it |

## What was built with later features in mind

| What we built | What it leaves room for | Where it is now |
| --- | --- | --- |
| **Channels.** Each kind of traffic between two PCs is a channel of its own, which says how its messages travel and how urgent they are | [The weather](../items/sync-the-weather.md) or [a pilot's microphone](../items/send-another-pilots-microphone-to-atc.md) can be sent without slowing down the rest | [Ten channels](../how-it-works/what-channels-carry-a-session.md), each a `Channel` in the message crate |
| **Catch-up in steps.** Bringing a late joiner's cockpit up to date is a list of steps that features add to | A feature with something of its own to bring up to date | `catch_up_step`, with [one step so far](../how-it-works/how-does-a-catch-up-run.md), for the cockpit's controls |
| **Two hosts for our code in the sim,** one in the cockpit's screens and one that runs in every frame | A feature brings its own script or routine, and the hosts stay as they are | [The panel bridge](../how-it-works/how-does-a-cockpit-panel-get-its-panel-modules.md) and [the routine host](../how-it-works/how-does-our-module-run-a-features-routine.md) |
| **Roles.** A role is a shared value that names the pilot who holds it | A pilot whose weather everyone gets, or a flight engineer | `role_key`, with [two roles today](../how-it-works/how-does-a-pilot-become-the-traffic-or-atc-host.md), for AI traffic and for ATC |
| **Kinds of member.** Each person in a session is marked as crew or passenger | [Passengers](../items/passengers-in-the-cabin.md) | `kind` in `MemberEntry`. Everyone is crew, and [control doesn't look at it yet](../how-it-works/who-flies-and-when-does-control-pass.md#who-can-take-it) |
| **One protocol** for every app and page that talks to the core, Dual Input's main program on each PC | [A tablet's browser](../items/dual-input-in-a-tablets-browser.md) | [Six kinds of client](../how-it-works/how-does-a-client-talk-to-the-core.md#the-components) use it, all on the same PC |
| **A profile format that can grow** | New blocks, as `checklist` and `notes` [were in December](../how-it-works/what-does-a-profile-tell-pilots.md) | [Levels of the format](../how-it-works/what-is-a-level-of-the-profile-format.md), which say which releases can read a profile |
| **Recordings that keep every input** | [Playing a flight back as a timeline](../items/play-a-flight-back-as-a-timeline.md) | [Every run of the core is recorded](why-does-a-recording-keep-every-input.md), with no format for a timeline yet |

[How does a feature plug into Dual Input?](../how-it-works/how-does-a-feature-plug-into-dual-input.md) is where to start when you add one.

The best test of this so far was bigger crews. The first version was meant for two pilots, and going to 25 [took fixes and no rework](how-many-pilots-can-a-crew-have.md). It didn't cover everything: each PC can show only eight figures, and [more need a change to how they reach the sim](../items/show-more-than-eight-figures.md).

## What we chose not to build ahead

Nearly everything in that table is something the first version uses itself, so every flight tests it. Three things had no use in it, and we left them out rather than build them with nothing to try them on:

- **Plugins,** code of ours for one aircraft or add-on. The one we'd planned [turned out not to be needed](why-does-v1-build-no-plugins.md), and we'll design them afresh for [the first feature that is stuck without them](../items/reach-what-a-profile-cant-with-code-for-one-aircraft.md).
- **Holding back a pilot's own input,** which taking over the levers smoothly would need. [Dual Input holds back nothing today](../../parts/sim/simconnect/masking.md). Only the groundwork is there: the core [starts with every run of the sim](why-does-the-core-start-with-every-sim-run.md) and takes its place ahead of the aircraft's own code.
- **A way in from another device,** such as a tablet. The protocol is ready for one, but [the core listens only inside the PC](why-does-nothing-reach-the-core-from-beyond-the-pc.md).

## History

- 2026-10-17: The first version was to have plugins, with places for them in the channels, in catch-up, and in both hosts in the sim. Its one plugin wasn't needed any more, so all of that left with it.
- 2026-10-15: It was to let other devices connect to the core, switched off by default. Nothing in it could have used or tested that.
