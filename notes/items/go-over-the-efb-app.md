---
title: Go over the EFB app
about: [efb-app]
date: 2026-12-17
type: question
status: later
---

The user goes through Dual Input's app on the EFB, the tablet in the sim's cockpit, and lists what needs changing or fixing. That list is the work, and it doesn't exist yet. It's for later, after the preview's release to profile developers, and it's stage 28 in `record/areas/build/plan.md`.

A few things are already known to be unfinished, and can go on the list:

- The app is designed for a tablet held upright. On its side it's usable, but has no layout of its own.
- In an aircraft with no profile, the home page's "Learn how to build a profile" link is disabled and says "Coming soon". The docs now have a Profile authors section it could open. The link is in `src/platform/efb-shell/src/session/home-rest.tsx`.

Why each screen is the way it is now is in the notes on [the EFB app](../../parts/efb-app.md) and its parts, so check there before changing something that looks like a mistake.
