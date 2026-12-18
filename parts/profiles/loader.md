---
name: Profile loader
also: [cache, profiles cache, local folder, profiles\local, profiles.local, pin, PIN, the session's profile, test session, reload, ProfileLoaded, ProfileUnloaded, BUNDLES, match check, unpublished profile]
date: 2026-12-18
code: [src/platform/profile-loader]
---

The profile loader is the part of Dual Input's core that gets profiles onto a pilot's PC and into the sim. It fetches the published profiles, keeps an author's own builds, picks the one a session flies, and loads it for the pilot's aircraft, where the features that sync read it.

It's a crate of the platform, in `src/platform/profile-loader`, and it only ever reads [bundles](bundles.md): it builds none, and every profile it loads was checked when it was built.

## The notes

- [How does a core get the published profiles?](../../notes/how-it-works/how-does-a-core-get-the-published-profiles.md) The fetch at each start, and the cache it fills.
- [What is the local folder?](../../notes/how-it-works/what-is-the-local-folder.md) Where an author's own builds go, and which one wins.
- [Which bundle does a session fly?](../../notes/how-it-works/which-bundle-does-a-session-fly.md) The pin, which the pilot flying's PC chooses.
- [How does a core load the session's profile?](../../notes/how-it-works/how-does-a-core-load-the-sessions-profile.md) From the pin to the features, and what a recording keeps.
- [What does the match check say about the profile?](../../notes/how-it-works/what-does-the-match-check-say-about-the-profile.md) What preflight shows when a PC lacks it.
- [How does a test session reload the profile?](../../notes/how-it-works/how-does-a-test-session-reload-the-profile.md) An author's save, in every cockpit within seconds.

[How long does loading a profile take?](../../notes/findings/how-long-does-loading-a-profile-take.md) has what a load costs the core. The docs show authors what a test session looks like, in [Testing](https://docs.dualinput.app/profile-authors/testing#testing-with-someone-else).
