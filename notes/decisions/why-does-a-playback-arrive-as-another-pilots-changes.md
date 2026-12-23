---
title: Why does a playback arrive as another pilot's changes?
about: [profile-extension/recorder, sync/cockpit-stream]
date: 2026-11-24
rests_on: []
code: [src/platform/cockpit-stream/src/lib.rs, src/platform/cockpit-stream/src/hooks.rs, src/platform/tape/src/lib.rs]
---

So that an author testing alone sees what a crew member's changes would really do. A playback enters Dual Input where another pilot's messages do, and from there it runs the same code as a shared flight. A separate path for testing could behave differently from the real one.

An author is someone writing a profile, the file that says which of an aircraft's controls Dual Input syncs. The [recorder](../../parts/profile-extension/recorder.md) records what they do in the cockpit and [plays it back](../how-it-works/how-does-the-recorder-play-a-recording-back.md). We designed it on 2026-11-23, and added the aircraft's movement the day after.

## The pretend sender

Changes travel between PCs in the [cockpit stream](../../parts/sync/cockpit-stream.md). A playback's changes enter it from a sender that doesn't exist, `PRETEND` in the code. Its pilot ID is all `f`s, which no real pilot can get. The stream orders and spaces its messages as it does anyone's, and [the sync engine](../../parts/sync/engine.md) decides how to write them.

One thing differs. Each message carries [a vector clock](why-is-the-vector-clock-the-only-record.md), the list of changes its sender had seen, and [the clock decides which of two changes wins](../how-it-works/which-of-two-changes-to-one-entry-wins.md). A played message gets this PC's clock at the moment it's applied, so it counts as made after everything that has happened in this cockpit.

Otherwise some would be skipped. Say a played press turns on an autopilot mode, and the autopilot picks a target by itself. The recorded target comes next. With a clock from when Play was pressed, the two targets would count as made at the same time, and a tie goes to the pilot flying, who here is the author. The recorded target would be lost.

## What it was chosen over

- **Recording what the sim reads.** A reading means nothing until [state sync](../../parts/sync/state-sync.md) has turned it into a change of an entry, one synced thing in the profile. The core, Dual Input's main program, does already [record its readings](../../parts/architecture/recording.md) for bug reports, but each is tied to requests made earlier in that run, so they can't be fed into another moment. The recorder keeps the stream's messages instead, which are what a crew member would have received.
- **Putting back only the controls that were recorded.** A [write function](../how-it-works/how-does-a-write-function-run.md), a profile's own code for setting a control, can look at other controls. A switch moved after Stop could then change what the playback does. With the whole cockpit put back, a second Play does the same as the first. It also costs little: it's an ordinary [catch-up](../how-it-works/how-does-a-catch-up-run.md), which skips whatever already matches. And the stream couldn't pick controls out of a catch-up, because it only carries state sync's data without reading it.
- **Giving the pretend sender control of the aircraft.** Then the recorded path would play with no special case, since a PC follows whoever has control. But the session and the apps would show a pilot who isn't there. So control stays with the author, and only [the flight model](../how-it-works/how-does-a-playback-fly-the-recorded-path.md) switches from leading to following.
- **Making the recorder part of `authoring`,** the feature of the core behind the extension's live values and Run. No feature depends on another's code, so there it couldn't record the display presses of pointer sync, another feature. The recorder is a unit of the platform instead, the layer under the features. Each feature marks what should be recorded, and the recorder doesn't know any of them by name.

The unit is called `tape` because `recording` was taken by the core's own recording, and "playback" by the audio streams of its helper program.

## What it costs

**It works only while the author is alone in the session.** The pretend sender's messages are counted in this PC's clock, and every message this PC sends carries that clock. Another pilot's PC would see them listed and wait for them, and they'd never come. So the buttons are off with a crew, and someone joining stops whatever runs.

**The stream must stop pretending before anyone joins, even after a playback has ended.** A knob can still be turning in steps at that point. The first bench run, on 2026-11-24, found that a pilot who joined then waited for good. Now every join and every unload of the profile stops it, and a message still under way counts as applied at once, so the joiner's clock covers it. That's in time only because the session raises `MemberJoined` as the new pilot's first message passes, before they can ask for a catch-up. Raised later, it would bring back the joiner who waits for good.

**It restores only what a catch-up can.** A display's page, for example, stays as it is.

**Its sender has no name.** The apps show no pilot for it, and the banner that says "Catching up with" stays quiet. But when a played change can't be written, the notice says "A pilot" where a real one's name would be.
