---
title: Recorded cockpit changes can be played back
about: [sync/cockpit-stream]
for: [profile authors]
date: 2026-11-24
commits: [5e9b57a8]
code: [src/platform/cockpit-stream/src/lib.rs, src/platform/cockpit-stream/src/hooks.rs]
---

People who write aircraft profiles can now see what a crew member's changes would do in their cockpit, without a second pilot. The [profile extension](../../parts/profile-extension.md), our VS Code tool, records what they do in the cockpit and plays it back as if someone else had done it.

A profile is the file that says how to sync an aircraft. A playback tests it for real, since the changes take the same way through Dual Input as a crew member's: through the [cockpit stream](../../parts/sync/cockpit-stream.md), which carries changes between PCs, and the [sync engine](../../parts/sync/engine.md), which decides how to make them.

## How a playback runs

1. It puts the controls the profile syncs back as they were when the recording began, through [a catch-up](../how-it-works/how-does-a-catch-up-run.md), as a late joiner's cockpit is set. What a catch-up can't set, such as a display's page, stays as it is.
2. It plays each change at the time it was made. The aircraft flies its recorded path meanwhile.

The changes come from a pretend sender, `PRETEND` in the code. Its pilot ID is all `f`s, which no real member can have.

A played change wins over anything this PC changed before it, such as a target the autopilot set by itself during the playback. For that, each message takes this PC's [vector clock](../how-it-works/how-does-the-cockpit-stream-keep-order.md), its record of the changes it has applied, at the moment the message applies.

## Only alone in a session

The recorder works only while the pilot is alone, and someone joining stops it. The pretend sender's messages are counted in this PC's clock, which goes out with everything it sends. Another member's PC would wait for those messages, and they would never come.
