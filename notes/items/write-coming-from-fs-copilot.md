---
title: Write Coming from FS Copilot
about: [docs]
date: 2026-12-17
type: feature
status: later
project: profile-authors-docs
---

FS Copilot is another shared cockpit for the sim, with aircraft profiles of its own, and some of the people who'll write profiles for Dual Input already write them for it. This docs page is for them: what carries over, and what works differently here. We left it until the rest of the Profile authors section was written, so it has no file, no place in the sidebar, and no outline yet. We once meant to call it Coming from FS Copilot or YourControls, so settle whether it also covers YourControls, another shared cockpit.

The biggest difference is what happens after a change. FS Copilot sends each change and applies it once on the other PC. Dual Input keeps a value for each control in the session, brings every cockpit to it, and tells the pilots when one doesn't follow. Displays differ too: an FS Copilot profile can list displays to ignore, while a Dual Input profile lists the ones to sync.

Describe FS Copilot by what it does, and never as having failed. Start from [How does a profile for FS Copilot or YourControls map to ours?](../findings/how-does-a-profile-for-fs-copilot-or-yourcontrols-map-to-ours.md) which matches both formats to ours, field by field, and says what looks alike but works differently, and what nobody has checked. It describes our fork of FS Copilot 1.2.1 and YourControls 2.8.16, so check a claim against the current versions before the page makes it. How each app works inside, as we read it then, is in two chapters of the old record that only Git keeps, on [FS Copilot](https://github.com/dual-input/dualinput/blob/c951b9399852/record/learn/foundations/10-01-fs-copilot.md) and [YourControls](https://github.com/dual-input/dualinput/blob/c951b9399852/record/learn/foundations/10-02-yourcontrols.md).
