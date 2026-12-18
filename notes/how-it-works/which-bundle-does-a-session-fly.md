---
title: Which bundle does a session fly?
about: [profiles/loader]
date: 2026-12-18
code: [src/platform/profile-loader/src/lib.rs, src/engines/messages/src/profiles.rs]
---

One bundle, which the pilot flying's PC chooses and writes into the session key `PIN` by its hash. It chooses a local bundle that covers the session's aircraft if there is one, or else the bundle its cached index gives its level, or else none. Every other PC in the session loads the bundle the pin names.

The pilot flying is the pilot in control of the aircraft. A session key is a value the session shares with every PC, and only certain members may write it: `PIN` only the pilot flying. A bundle is a profile ready to fly, in one file named by the SHA-256 hash of its bytes ([what a bundle holds](what-does-a-bundle-hold.md)).

## The choice

The pilot flying's profile loader takes, for the session's aircraft:

1. the newest bundle in its [local folder](what-is-the-local-folder.md) that covers the aircraft, marked as local and as coming from this pilot; or else
2. the bundle that its cached index gives this core's level, from the first profile by path whose bundle covers the aircraft, if the cache holds that bundle ([how does a core get the published profiles?](how-does-a-core-get-the-published-profiles.md)); or else
3. none, which the match check shows as "No profile for this aircraft" ([what does the match check say about the profile?](what-does-the-match-check-say-about-the-profile.md)).

The pin is a `Pin`: the bundle's hash; whether it's local, which no core fetches, since no site holds it; and for a local one, the member whose folder it came from.

The choice waits until the cache's folder and the local folder have both been listed, which takes a moment after a start. Without the wait, a bundle already on disk would first be pinned as none (stage 10, 2026-10-24).

## When the pin is written

- **Whenever the session's aircraft changes before preflight ends.** Preflight is when the crew get ready, before they start flying. The session's aircraft is the pilot flying's, which their core sets.
- **When the key holds none and a choice appears, after preflight too.** For example, the pilot flying's fetch at start finishes after the aircraft was set, or a session started in the air before the cache had the bundle.
- **To a new local bundle in a test session**, when an author saves during the flight ([how does a test session reload the profile?](how-does-a-test-session-reload-the-profile.md)).

Every write to a session key is a request that the session crate grants or refuses. A pin it refuses is asked for again in a later input.

Nothing else moves the pin. In particular, a pass of control doesn't. A new pilot flying whose cache is older keeps the session's bundle, since after a pass the key already holds one. Outside a test session, a bundle pinned at the end of preflight stays for the rest of the session. A member who leaves the flight and comes back loads the same bundle, even if CI has published a newer one in the meantime.

A pin that comes late, or a new one, still leaves the cockpits matched. Each following PC whose profile loads after preflight has ended asks the flying PC for a catch-up ([how does a catch-up run?](how-does-a-catch-up-run.md)).

## On every other PC

- It looks for the pinned hash in its cache, then in its local folder. A member whose own folder holds the same bundle loads it from there.
- If the pin names a published bundle it lacks, it fetches that bundle by its hash as soon as the pin names it, before this member is in the flight, so the bundle is there when they enter. Every bundle ever published stays on the site under its hash, so an older pin can always be fetched ([how is a profile published?](how-is-a-profile-published.md)).
- If the pin names a local bundle it lacks, it waits. The pilot flying's core sends the bundle once the pin lands, and again to each member whose link comes up, as one joins or comes back.

What each PC does with the bundle then is in [how does a core load the session's profile?](how-does-a-core-load-the-sessions-profile.md)

## Why the pilot flying's PC chooses

Every pilot in a session runs the same release of Dual Input, which the version check at join makes sure of. So two PCs' caches can differ only by when each core started, one before a publish and the other after it. One PC's choice settles which bundle to use, and the PCs never have to compare their caches. We chose this on 2026-10-16.
