---
title: Move what profiles taught us about aircraft
about: [project-memory, aircraft, sim]
date: 2026-12-17
type: upkeep
status: done
project: move-the-old-record
led_to: [why-does-a-switch-spring-back-after-its-set-from-outside, can-a-program-move-the-pilots-camera-to-another-seat, can-a-program-move-the-cockpit-eye-and-leave-the-pilot-their-camera, can-a-package-add-a-camera-view-to-an-aircraft, which-seats-does-the-sim-list-for-an-aircraft, can-an-aircrafts-version-be-read, in-what-order-does-the-sim-mount-packages, can-a-program-load-a-flight-with-nobody-at-the-sim, which-versions-does-the-c172-come-in, can-the-sim-list-an-aircrafts-versions-before-one-loads, can-a-program-set-the-777s-fuel-and-payload, what-do-the-pa-24s-switches-move, what-is-a-z-variable, how-does-a-program-reach-one-components-variable, can-a-write-play-a-buttons-press-and-click, where-do-a-models-component-paths-come-from, can-calculator-code-reach-an-input-event-with-uid-in-its-name]
---

Writing profiles for real aircraft showed us things about the sim that no documentation says, such as a switch that springs back unless a second variable says it's held. Anyone who writes a profile meets the same things, and an AI tool that helps them can't guess them.

They're findings now, under the [aircraft](../../parts/aircraft.md) and [the sim](../../parts/sim.md). The aircraft log, `record/areas/aircraft/log.md`, is gone whole: what the sim showed about its camera, its seats, its packages, and loading flights with nobody there. So are the 17 entries of `record/areas/profiles/log.md` about an aircraft or the sim, from component paths and `Z:` variables to the PMDG 777's fuel. The rest of that log is about Dual Input's own tools, and stays for later pieces. The sim gained six parts, the camera, seats, packages, variables, model behaviors, and Developer Mode, and the 777 one of its own.

The raw results moved to `experiments/areas/aircraft/results/` and `experiments/areas/profiles/results/`, and the code's seven links to the aircraft log are gone.

Before the pages went, an agent compared them with the notes. It found three things no note had: the event the Baron's avionics relay breaker takes, the unit the C172's heading knob takes, and why a tolerance is a number. Each is a sentence in the note it belongs to now.
