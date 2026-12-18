---
title: Why does a profile carry no version?
about: [profiles/publishing]
date: 2026-10-11
rests_on: []
code: [src/engines/profile-engine/src/index.rs, src/engines/profile-engine/src/levels.rs]
---

Because everything a version would say is worked out for the author, so none of it can be forgotten or wrong. A profile is the file that tells Dual Input what to sync in one aircraft, and its author writes no version or date in it. Instead, once it's built into a bundle, the profile ready to fly:

- **Its hash** names it: the SHA-256 of the bundle's bytes, which each core works out itself ([what does a bundle hold?](../how-it-works/what-does-a-bundle-hold.md)).
- **Its date** is when CI published it, which the profiles' index lists beside the hash ([what does the profiles' index list?](../how-it-works/what-does-the-profiles-index-list.md)).
- **Its level** says which releases of Dual Input can read it, and CI works it out from what the profile uses ([what is a level of the profile format?](../how-it-works/what-is-a-level-of-the-profile-format.md)).

A copy passed around for testing, built on an author's PC and never published, has no date and isn't in the index, so it shows as an unpublished profile in the session, with its short hash. We decided this on 2026-10-11.

## What it was chosen over

- **A version and a date each author writes.** Versions are hard for an average author. FS Copilot, an earlier shared-cockpit program, has its authors write a date in a comment in each profile, and 4 of its 56 profiles have none, as the records of fsc-editor, our editor for FS Copilot's profiles, found.
- **No version at all, with the core loading whatever is newest.** A strict loader refuses what it doesn't know, and Dual Input's does ([why does any mistake fail a profile's load?](why-does-any-mistake-fail-a-profiles-load.md)). A profile that gained a field a pilot's older release can't read would then stop loading for that pilot. Our fork of FS Copilot found this in its plan for a new `pointer:` key, which "bricks profile loading on older releases". A core has to know which bundles it can run, and the level tells it, while asking nothing of the author.

This was decided as part of decision 021: [why do profiles reach pilots apart from Dual Input's releases?](why-do-profiles-reach-pilots-apart-from-dual-inputs-releases.md)
