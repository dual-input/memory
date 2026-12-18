---
title: Move how a saved profile gets into the sim
about: [project-memory, profiles]
date: 2026-12-18
type: upkeep
status: done
project: move-the-old-record
led_to: [what-does-a-bundle-hold, how-does-the-builder-build-a-bundle, why-doesnt-the-core-build-bundles, why-does-the-builder-run-typescript-6-inside-quickjs-ng, can-typescripts-compiler-run-inside-quickjs-ng, why-does-the-profile-engine-parse-yaml-with-saphyr, how-is-a-profile-published, what-does-the-profiles-index-list, what-is-a-level-of-the-profile-format, when-can-a-live-profile-use-what-a-new-release-adds, does-github-pages-answer-a-repeat-fetch-with-a-304, why-do-profiles-reach-pilots-apart-from-dual-inputs-releases, why-are-profiles-published-on-github-pages, why-are-published-profiles-not-signed, why-does-a-profile-carry-no-version, how-does-a-core-get-the-published-profiles, what-is-the-local-folder, which-bundle-does-a-session-fly, how-does-a-core-load-the-sessions-profile, what-does-the-match-check-say-about-the-profile, how-does-a-test-session-reload-the-profile, what-javascript-does-a-write-function-get, what-limits-does-the-sandbox-hold-a-script-to, why-do-profiles-scripts-run-in-quickjs-ng, why-does-the-sandboxs-time-limit-count-work-not-the-clock, why-does-a-profiles-script-get-no-clock-or-random-numbers]
---

Between a profile's file and the cockpit there's a builder, a bundle, a sandbox for its scripts, a cache, and the site that published profiles come from. The docs teach authors how to test and publish, and these notes say why it works that way and what happens underneath.

Each is a part of its own now, inside [Profiles](../../parts/profiles.md): [bundles](../../parts/profiles/bundles.md), with the builder; [publishing](../../parts/profiles/publishing.md), with the site, the index, and levels; the [profile loader](../../parts/profiles/loader.md), with the cache, the local folder, the session's pin, and test sessions; and the [sandbox](../../parts/profiles/sandbox.md). They hold 25 notes, and a decision on the YAML parser went to Profiles itself.

`record/areas/profiles/02-units.md` is gone, and so is what was left of `01-format-and-delivery.md`, the sandbox, the repository, delivery, and levels, with decisions 021, 046, 047, and 065. The profiles log lost its eight entries on bundles, publishing, loading, and the sandbox, and their two raw results moved to `experiments/areas/profiles/results/`. The architecture's tentative decisions lost the sections on these, and those on the format and on a write function at its limit, whose notes were in the memory already. The code's comments lost their 75 links to these pages, and 13 docs pages name the notes in their place.

Before the pages went, an agent compared them with the notes. It found two things no note had: why the profile engine reads YAML with saphyr, which is [a decision](../decisions/why-does-the-profile-engine-parse-yaml-with-saphyr.md) now, and why the format can count a control no variable shows though no live profile does, which is a sentence in [how does a shadow value work?](../how-it-works/how-does-a-shadow-value-work.md) Writing the notes on levels also showed that two of the format's notes said an older core is never handed a bundle it would refuse. That holds only from Dual Input 1.0, since every release so far is at level 1, and both say so now.
