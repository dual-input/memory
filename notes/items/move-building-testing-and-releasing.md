---
title: Move building, testing, and releasing
about: [project-memory]
date: 2026-12-24
type: upkeep
status: done
project: move-the-old-record
led_to: [where-does-each-piece-of-our-code-live, what-may-each-part-of-our-code-use, why-is-our-code-a-platform-engines-and-features, why-is-dual-input-written-in-rust-and-typescript, what-does-dual-input-run-and-when, how-does-a-feature-plug-into-dual-input, why-does-a-feature-reach-another-only-through-the-platform, what-names-does-dual-input-share-with-the-sim, how-are-our-messages-defined, why-are-messages-defined-in-one-rust-crate, how-is-dual-input-tested, how-does-the-bench-work, what-does-the-stand-in-sim-do, why-does-the-bench-reach-a-core-only-from-outside, how-is-dual-input-built, why-does-one-cargo-workspace-hold-nearly-every-crate, why-does-the-build-use-one-pinned-sdk, how-is-our-package-for-the-sim-put-together, how-do-we-notice-a-sim-update-that-changes-a-file-we-copied, what-does-ci-run, how-long-does-ci-take, how-is-a-release-made, why-is-a-release-made-by-merging-a-pull-request, how-are-a-releases-notes-written, how-do-the-backend-and-the-docs-go-live, how-are-the-pictures-of-our-apps-made, how-are-our-icons-and-the-installers-splash-drawn]
---

How the code is laid out, what may use what, how it's tested without the sim, and how a release is made.

It's five parts now, under [the architecture](../../parts/architecture.md): [code layout](../../parts/architecture/code-layout.md), [messages](../../parts/architecture/messages.md), [building](../../parts/architecture/building.md), [testing](../../parts/architecture/testing.md), and [releases](../../parts/architecture/releases.md).

`record/areas/build/` and `record/areas/architecture/` hold only their plans now. The design pages, both logs, and the page of old decisions are gone, with decisions 018 and 025, and two drawings of the whole design from October 2026, `map.html` and `v1-design-map.html`, which had long been out of date. Six raw results moved to `experiments/areas/build/results/` and `experiments/areas/architecture/results/`. `AGENTS.md` and one docs page name the notes in their place.

A last look at the old decisions on sync, the session, the apps, and the core found nearly all of them told already: 25 older notes were compared with them, 14 had something added or corrected, and so did three beside them.

The check corrected 70 details, and found 15 small facts that no note had. Decision 049, on how the docs' site is built, stays for [the docs' research](move-the-docs-research.md).
