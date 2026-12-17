---
title: Recorded cockpit changes can be played back
kind: change
about: [sync/cockpit-stream]
date: 2026-11-24
commits: [5e9b57a8]
code: [src/platform/cockpit-stream/src/lib.rs, src/platform/cockpit-stream/src/hooks.rs]
---

The profile extension can record cockpit changes and play them back as if a crew member had made them.

A playback goes through the real stream and the real engine, from a sender no member can be (`PRETEND`, a pilot ID of all `f`s).
It starts with the recording's own catch-up, then each message at the time it was made.

Its messages carry this PC's clock as they apply, so they win over what this PC does meanwhile.

It's only for a pilot alone in a session: the pretend sender's count goes into this PC's clock, and another member's stream would wait for messages that never come.
