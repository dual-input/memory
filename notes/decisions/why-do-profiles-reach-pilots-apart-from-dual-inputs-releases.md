---
title: Why do profiles reach pilots apart from Dual Input's releases?
about: [profiles/publishing]
date: 2026-10-12
rests_on: []
code: [src/platform/profile-loader/src/cache.rs, src/platform/profile-loader/src/lib.rs]
---

So that a fix to a profile reaches pilots the next time they start the sim, with no new Dual Input. A profile is the file that tells Dual Input what to sync in one aircraft. It's [published](../how-it-works/how-is-a-profile-published.md) on our profiles' site whenever it changes, and each pilot's core, Dual Input's program on their PC, picks it up at its next start, which is the next time the sim starts.

## Why not in releases

Shipped inside Dual Input's releases, every fix to a profile would take a new release. A pilot installs a new Dual Input only with the sim closed, and pilots on different versions of Dual Input can't fly together. So after each fix, two pilots couldn't fly until both had closed the sim and installed it, for what may be one wrong line in one aircraft.

Apart from releases, the fix costs nobody anything: it's there at their next start, and two pilots who both start after the publish both have it.

## Why the core fetches at each start

Each core fetches the published profiles into a cache on the pilot's PC each time it starts, and loads every profile from that cache ([how does a core get the published profiles?](../how-it-works/how-does-a-core-get-the-published-profiles.md)). We chose that over fetching a profile when its aircraft loads:

- **A load never waits on the network.** The profile is already on the PC when an aircraft needs it.
- **A session can start with the aircraft already loaded.** Its profile is needed at once, with no aircraft load to hang a fetch on. A walk through a session found that a fetch at the aircraft's load missed this case.
- **A session changes no bundle midway anyway.** A session flies one bundle, the profile ready to fly, pinned by its hash ([which bundle does a session fly?](../how-it-works/which-bundle-does-a-session-fly.md)), so something newer published mid-flight would wait for the next session either way. The one exception is a test session, where an author's own save reaches the crew from the author's PC, not from the site ([how does a test session reload the profile?](../how-it-works/how-does-a-test-session-reload-the-profile.md)).

Offline, a core uses what it has cached.

## What it costs

From Dual Input 1.0, a pilot who doesn't update Dual Input keeps an older bundle, bug included. A fix that uses something only a newer release can read is published at a higher [level](../how-it-works/what-is-a-level-of-the-profile-format.md), and an older release goes on taking the newest bundle at its own level, the one from before the fix. Before 1.0, every release has been at level 1, and [when can a live profile use what a new release adds?](../how-it-works/when-can-a-live-profile-use-what-a-new-release-adds.md) says what an older release does with a profile that uses something new.

## Where it comes from

We decided this between 2026-10-08 and 2026-10-12, as decision 021, together with how the profiles are published, how they're trusted, and how they're versioned:

- [Why are profiles published on GitHub Pages?](why-are-profiles-published-on-github-pages.md)
- [Why are published profiles not signed?](why-are-published-profiles-not-signed.md)
- [Why does a profile carry no version?](why-does-a-profile-carry-no-version.md)

Decision 065 later changed who builds an author's own bundle, and had the index list only the newest bundle each level takes rather than every bundle ever published: [why doesn't the core build bundles?](why-doesnt-the-core-build-bundles.md) The rest of 021 stands.
