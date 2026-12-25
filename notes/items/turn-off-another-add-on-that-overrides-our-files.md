---
title: Turn off another add-on that overrides our files
about: [sim/packages, architecture/in-the-sim]
date: 2026-12-25
type: feature
status: dropped
code: [src/platform/clients/src/panels.rs]
---

When another add-on replaces the same file of the sim's as Dual Input does, Dual Input would name that add-on and offer to turn it off, and back on later. We dropped it for good on 2026-12-25 (user).

The file it's mostly about is `VCockpit.js`, the script that runs in every cockpit display. FS Copilot and YourControls, two other shared-cockpit add-ons, ship one too. The sim uses only one copy, and if it isn't ours, presses on the displays don't sync.

- **Turning one off** needed a folder and settings of its own, and we didn't know how the sim treats an add-on that's off, so we'd put it off on 2026-10-18 (user).
- **Even naming the add-on** is unreliable. In one flight, our `VCockpit.js` won over FS Copilot's [against the order the sim should load them in](../findings/in-what-order-does-the-sim-mount-packages.md#dual-inputs-own-package), so on 2026-10-23 we dropped looking for such add-ons (user).

## What a pilot sees today

If no cockpit display has reached Dual Input within 10 seconds of the aircraft's profile loading, the app and the banner, Dual Input's panel at the top right of the screen, say:

> **Cockpit screens aren't syncing**
>
> Dual Input couldn't load into the cockpit's panels. Another add-on that replaces VCockpit.js is the likeliest cause.

It names no add-on. It shows only if the profile, the file that says what syncs in the aircraft, needs a cockpit display, and goes once one connects (`NO_PANEL` in `panels.rs`). The docs ask pilots to turn such add-ons off themselves, and give [a command that lists them](https://docs.dualinput.app/pilots/what-runs-on-your-pc). What they see when another file of ours loses is in [how does our package get into the Community folder?](../how-it-works/how-does-our-package-get-into-community.md#when-another-add-on-has-the-same-file)

## What would reopen it

Pilots who often run into that message and can't tell which add-on to turn off. The first thing to find out is then whether an add-on the sim lists as off is [really left out](../findings/how-does-the-sim-remember-which-add-ons-are-off.md#what-isnt-known).

## History

- 2026-12-25: It was an idea for later since 2026-10-18. Dropped, since the app already says that another add-on is the likely cause (user).
