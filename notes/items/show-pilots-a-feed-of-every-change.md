---
title: Show pilots a feed of every change
about: [efb-app]
date: 2026-10-02
type: feature
status: dropped
---

An activity feed in Dual Input's app would list who moved which switch, as it happens. We left it out because a pilot couldn't read it: one control can report several changes at once. Turning one radio volume knob in the PA-24 [fired four events](../findings/what-does-subscribing-to-an-input-event-report.md).

Pilots hear about a single control only when it fails to sync, with a card such as "Couldn't sync Beacon" ([what does a pilot see of sync?](../how-it-works/what-does-a-pilot-see-of-sync.md)).

The full list is there for the people who write profiles, the files that say what syncs in an aircraft. It's the [Sync log](../../parts/profile-extension/sync-log.md) in VS Code, which shows each change and what Dual Input did with it.

## History

- 2026-10-02: Dropped as we chose what goes in the first version, since a pilot couldn't read it.
