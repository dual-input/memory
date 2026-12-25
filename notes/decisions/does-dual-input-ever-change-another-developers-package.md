---
title: Does Dual Input ever change another developer's package?
about: [sim/packages]
date: 2026-10-04
rests_on: [can-a-package-add-a-camera-view-to-an-aircraft, in-what-order-does-the-sim-mount-packages]
---

Not from its own features: none of them changes a package an add-on developer made, such as an aircraft. Only a plugin for one aircraft may change that aircraft's files, and only on the pilot's PC. Dual Input never ships a file of another developer's, changed or not. A feature that can't work any other way would take a decision of its own, which amends this one. We decided it on 2026-10-04.

A [package](../../parts/sim/packages.md) is a folder that holds one piece of the sim's content, such as an aircraft. A plugin is Dual Input code for one product, such as one aircraft, kept apart from Dual Input's own features. No plugin is built yet, so nothing in Dual Input changes another developer's package today.

## Why it came up

Several ideas reach a point where changing an aircraft's own files would solve them:

- **The pilots' figures, and Dual Input objects in the cockpit.** A model the aircraft's own files attach holds still in flight. GSX gets its seated passengers that way, by adding a section to the aircraft package's own `attached_objects.cfg` on the pilot's PC and keeping the original beside it as `attached_objects.cfg.gsx` (read in GSX Pro 4.0.19 and the Fenix A320's package).
- **Seats.** A Community package of ours that holds a copy of an aircraft's camera file, and mounts after the aircraft's package, replaces that file with ours ([can a package add a camera view to an aircraft?](../findings/can-a-package-add-a-camera-view-to-an-aircraft.md)). The package that mounts last wins the whole file ([in what order does the sim mount packages?](../findings/in-what-order-does-the-sim-mount-packages.md)).
- **Syncing the iniBuilds A350's displays.** Its module presses wherever the receiving pilot's own cursor is, so syncing them takes a patch to that module.
- **Aircraft adapters.** State such as the A220's display formats lives where only code inside the aircraft reaches it.

## What it was chosen over

- **Never changing another developer's package, in plugins too.** Then the A350's displays stay out of sync, and so does every state only a change to the aircraft could reach.
- **Changing packages wherever a feature needs it, in Dual Input's own features too.** Each feature would then carry exceptions for single aircraft, against the rule that keeps code for one product in its plugin, and break on any update to a file it changed.

Shipping a developer's file, changed or not, was never an option, since it redistributes their work.

We chose plugins because the change happens only on the pilot's PC, to a product they bought, and stays in the plugin, so removing the plugin removes it. Dual Input's own features hold the pilots' figures through our own WASM module instead, our code that runs inside the sim. What that module holds [still shakes by centimeters in flight](../findings/what-holds-an-object-still-in-a-moving-aircraft.md#uneven-frames-make-it-shake) unless every frame takes the same time.

## What it commits us to

None of this has been built, since no plugin has been.

- A plugin's change applies only to the exact file it was made for, checked by the file's hash, and does nothing on any other version of the aircraft.
- A pilot can turn off a plugin that changes their aircraft's files, in Dual Input's settings, and the stock aircraft comes back at the next sim start, since the sim reads packages when it starts.
- We write these changes ourselves, since making one takes a working knowledge of both the aircraft and Dual Input that few profile authors will have.
- **The route we expect:** while the sim is closed, Dual Input copies the aircraft's file into an overlay folder in our Community package, changes the copy there, and lets the overlay mount after the aircraft's package. Nothing of the developer's changes on disk, and removing the overlay brings back the stock aircraft.

## Still unverified

- That an overlay replaces an aircraft's file is measured only for the camera file of an aircraft installed in the Community folder. Whether it works for other files, such as a WASM module, or for Marketplace aircraft, isn't known.
- We expect files an aircraft ships encrypted to be out of reach, since we can't read them.

## The sim's own files

This is about add-on developers' packages. Our package does ship changed copies of two of the sim's own files: `VCockpit.js`, the script that runs in every cockpit display, and BlurPage, one of the menu's components. The build makes both from the sim's stock files, which `src/sim-package/stock/` keeps byte for byte (`tools/lib/stock.ts`). Those are the sim's files rather than an add-on developer's, and no decision of ours says why they're treated apart from this one. Why the BlurPage copy ships is in [why does our package ship a copy of the sim's BlurPage?](why-does-our-package-ship-a-copy-of-the-sims-blurpage.md).
