---
title: What does the match check say about the profile?
about: [profiles/loader]
date: 2026-12-18
code: [src/platform/profile-loader/src/lib.rs, src/platform/profile-loader/src/test_sessions.rs, src/engines/messages/src/profiles.rs]
---

It says, as an error, when the crew's aircraft has no profile, when a PC lacks the session's profile, or when two PCs loaded different profiles, and nothing when every PC loaded the same one. Preflight's match check compares what the crew's PCs have before they fly together. Its item for the profile gives each member one of four values: loaded, loading, no profile, or unavailable. Each PC's profile loader works out its own member's value, and the session carries it to the others in that member's `match` key.

The session's profile is the bundle the pilot flying's PC pinned ([which bundle does a session fly?](which-bundle-does-a-session-fly.md)). A bundle is a profile ready to fly, in one file named by its hash.

## The four values

`Bundle` in `messages/src/profiles.rs`, worked out by `mine` in `lib.rs`:

| Value | When |
| --- | --- |
| Loaded | This core loaded the pinned bundle. The value carries the pin, so the check can tell two different bundles apart |
| Loading | This member is in the flight, and its core is reading the pinned bundle or waiting for it to arrive |
| No profile | The pin holds none, since no profile covers the session's aircraft |
| Unavailable | The pin names a bundle this core couldn't fetch, find, or read |

A bundle that covers none of this pilot's aircraft also shows as loading, since nothing loads until the pin changes ([how does a core load the session's profile?](how-does-a-core-load-the-sessions-profile.md)).

A member has no value before the session holds a pin. They also have none while the pin names a bundle and they're out of the flight with no fetch of it failed, since leaving the flight drops a failed read. The loader then takes its value back with the session crate's `clear_match`, so a member who isn't loading anything isn't counted. Stage 10 added `clear_match`, on 2026-10-24.

## What the check shows

`compare` turns the members' values into at most one finding, and every finding is an error. The words are said from the side of the pilot reading them, so each PC can show different words for the same values. In order:

1. **Any member has no profile:** "No profile for this aircraft", with "The cockpits won't sync". It's an error even when every member shows it, since state sync and the other features that read a profile find nothing to load. The crew can still fly the session.
2. **This PC is the one that lacks the bundle:**
   - for an unpublished bundle: "James's profile for this aircraft is unpublished, so you don't have it", naming whoever loaded it;
   - otherwise: "Your PC couldn't download this aircraft's profile".

   Either comes with "Your switches, knobs, and displays won't sync".
3. **Other members lack it:**
   - one member, for this pilot's own unpublished bundle: "Adam doesn't have your unpublished profile for this aircraft";
   - one member, for someone else's: "Adam doesn't have James's unpublished profile for this aircraft";
   - one member, for a published bundle: "Adam couldn't download this aircraft's profile".

   Several members are listed as "A, B and C don't have…", with "Their switches, knobs, and displays won't sync" in place of "Adam's switches, knobs, and displays won't sync".
4. **Two members loaded different bundles:** "The pilots loaded different profiles".

A member still loading shows nothing. A bundle counts as unpublished once some member shows it loaded from a local pin. Until then, the words say "couldn't download". The names in the examples are the two the code's own tests use.

## When a value changes

Every handler of the loader ends by working out this member's value again, and the session crate writes the member's `match` key only when the value changes. So the value moves:

- to loaded on `ProfileLoaded`, so a profile that loads after its member entered the flight shows as loaded;
- to unavailable on a failed fetch or read;
- on a new pin;
- as this member enters or leaves the flight.

Entering the flight again also tries a failed fetch again, so unavailable can become loading, then loaded.

## In a test session

While the pin is a local bundle, as in a test session, the slice `profiles` also carries `test` (`slice` in `test_sessions.rs`). A slice is the state the core sends its apps. `test` holds:

- the pinned bundle's short hash, its first 7 hex digits;
- the member whose local folder it came from;
- what each member in the flight runs: loaded, with the short hash of the bundle it loaded; loading; or missing, for unavailable.

The loader reads each other member's value from their `match` key, and its own member's directly. So a member can show the bundle before the new pin for a moment after a pin changes, until their key catches up. With this, the [EFB app](../../parts/efb-app.md) shows which bundle each PC runs. How it draws that belongs to the app. [How does a test session reload the profile?](how-does-a-test-session-reload-the-profile.md) covers how a new bundle reaches every PC.

## History

- 2026-11-17: The words were, from stage 10, "No profile for this aircraft", "Couldn't get the session's profile:" followed by the members' names, and "The pilots loaded different profiles". They became the words above, said from the reader's side, from the frames' `HEADS_UP` in `experiments/areas/interface/bench/src/frames/home.tsx`.
