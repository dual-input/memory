---
title: Why does v1 build no plugins?
about: [profiles]
date: 2026-10-17
rests_on: [what-do-the-58ps-gauges-keep-to-themselves]
---

Because nothing in v1, Dual Input's first release for pilots, needs one. A plugin would be code of ours for one aircraft or one add-on, for what its profile can't do. A profile is the file that tells Dual Input what to sync in an aircraft.

v1 was to have a single plugin, for Black Square's Baron 58P, to reach settings that its gauges keep only in their own JavaScript. A profile can now read those itself, so on 2026-10-17 we took plugins out of v1. We'll design them afresh when something needs code of its own, such as syncing GSX, the ground services add-on.

## What a plugin was to be

- **Code beside a profile.** It would be written in TypeScript against an interface of ours, belong to one profile, and run on every version of the aircraft that the profile covers.
- **A source of values.** It would find what the profile can't reach and hand it over as values, which the profile would sync like any variable.
- **A way to set them.** It would offer the profile a write for each value it could set. Dual Input would still decide when to write, as it does for every control.
- **Kept apart.** It would run in a JavaScript engine of its own, under its own limits.

The rule behind it is that Dual Input's own code never holds anything made for one product. Dual Input provides the mechanism, and a plugin says how one aircraft uses it.

## What profiles do in its place

The 58P plugin's job had two halves, and when we read the gauges' code, only one of them was missing from profiles:

- **Reading a setting.** A profile couldn't, since no variable shows it. Now `instrument()` names a value inside a gauge ([how does Dual Input read a gauge's own JavaScript?](../how-it-works/how-does-dual-input-read-a-gauges-own-javascript.md)).
- **Changing it.** A profile already could. Each setting changes when the gauge gets one of its own `H:` events, the commands its buttons send, and profiles send those.

The care this takes falls on the profile's author. The same event can do something else when the gauge is in another mode, as far as repairing an engine, so the profile has to check the mode first. [What do the 58P's gauges keep to themselves?](../findings/what-do-the-58ps-gauges-keep-to-themselves.md) lists each one.

## What it was chosen over

**Building the plugin interface for the 58P.** The design we had by then wasn't what we wanted plugins to be, and its one user needed only a way to read.

So v1 has no plugin interface, nothing in the profile format that names a plugin, no operations for plugins in the cockpit panels or in our module inside the sim, and no second JavaScript engine beside the profile's.

## What stays out without one

- **The failures the 58P's tablet makes.** The tablet draws them at random, so each PC draws its own. A plugin could copy the pilot flying's failures to the others, but it would have to hold the other PCs at a failure rate of 0, know who's flying, wait until each tablet is ready, and put each pilot's saved failures back afterwards. The profile syncs the failure rate instead. At 0, the tablet draws no failures on any PC, though an engine can still fail from damage. At any other rate, each PC draws its own, as it would without Dual Input.
- **The seconds on the 58P's ADF timer.** They change every frame, and Dual Input [stops syncing a value that the aircraft drives by itself](why-does-an-entry-the-aircraft-drives-stop-syncing.md). Presses of the timer's button do sync, so each PC counts for itself, and a pilot who joins late starts at 0.
- **Setting a gauge's value directly.** A profile can only send the gauge events, so a setting with no event for it can't be written.

[What can't a profile sync?](../how-it-works/what-cant-a-profile-sync.md) has the limits on every aircraft.

## What holds if plugins come after all

**A plugin's code runs only in the core,** Dual Input's main program on each pilot's PC. It never runs in the sim's cockpit panels or in our module inside the sim, and it never reaches the pilot's files or the network. When a plugin needs something done in the sim, it asks, and our own code does it. We decided this on 2026-10-08 and 2026-10-11, over two other ways:

- **Letting plugins put code in the panels and in our module.** Code for one aircraft would then run inside parts that every aircraft shares. Those parts load only when the sim starts or a panel loads, while a plugin that's only JavaScript and data can reach pilots [apart from Dual Input's releases](why-do-profiles-reach-pilots-apart-from-dual-inputs-releases.md). And with only our own code in the panels, a plugin can't break the rule that nothing of ours may block a pilot's clicks.
- **Keeping plugins in the core, but opening files and the network to them.** If someone took over the repository plugins are published from, a plugin could pass a pilot's files to someone else in the session. Guarding against that takes a signature on each plugin, made by hand with a key kept off GitHub.

Without files or the network, the worst a plugin can do is what a profile can do, which is to spoil a flight. So neither needs signing ([why are published profiles not signed?](why-are-published-profiles-not-signed.md)).

The cost is that a plugin can do only what our code offers to do for it. Anything that has to run within the sim's own frame is limited to that, such as writing given variables every frame or placing an object. The one plugin planned for v1 wasn't known to need more.

The rest is open, including what our code would offer plugins and how they'd be tested. [Does Dual Input ever change another developer's package?](does-dual-input-ever-change-another-developers-package.md) covers what a plugin could change in an aircraft's own files.

## History

- 2026-10-17: v1 was to build plugins, with the Baron 58P's as the first and only one.
