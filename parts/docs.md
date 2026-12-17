---
title: The documentation at docs.dualinput.app, for pilots, profile authors, and developers
kind: overview
name: Docs
also: [documentation, docs site]
date: 2026-12-17
code: [docs, src/docs-site]
---

Dual Input's documentation is a website, docs.dualinput.app, for the pilots who fly with Dual Input and the people who help build it. Dual Input is a shared cockpit for Microsoft Flight Simulator 2024: two pilots on two PCs fly one aircraft, and each sees the other's switches, knobs, and displays move.

The site has a section for each kind of reader. Pilots covers using Dual Input. Profile authors covers writing and testing a profile, the file that tells Dual Input what to sync in one aircraft. How things work will explain how Dual Input is built, and for now its one page says we're still writing it. A fourth section, Contributing, is planned and has no pages yet.

The pages are `.mdx` files in `docs/`, and the site that shows them, built with Fumadocs, is in `src/docs-site/`. Each page lists the code and notes it was written from under `sources` at its top, so a change to one of those can be followed to the pages it makes wrong. Pictures of our apps are rendered from made-up sessions by `tools/screenshots.ts`, not taken by hand.

The memory so far holds only the open work on the docs. Everything else about them, such as why the sections are arranged as they are and how pages get written, is still in the project's old record, in `record/areas/docs`.
