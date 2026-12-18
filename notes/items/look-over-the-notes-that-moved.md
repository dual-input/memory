---
title: Look over the notes that moved
about: [project-memory]
date: 2026-12-17
type: upkeep
status: later
project: move-the-old-record
---

Agents move the old record into this memory while the user does other things, so nobody reads the new notes before they go in. Other agents check their facts, but that doesn't say whether a note is clear, or worth having. This is where the user catches up, now and then or at the end.

Each piece adds a line below when it lands, with its new notes and anything worth a closer look. Take a line out once the user has looked. Close this with the project, if nothing is left.

## To look over

- **Sync's old pages**, 2026-12-17: [What sets the 58P's mixture?](../findings/what-sets-the-58ps-mixture.md), [Which autopilot events does the 58P take?](../findings/which-autopilot-events-does-the-58p-take.md), and a paragraph each in [How is a write checked?](../how-it-works/how-is-a-write-checked.md) and [How long does an aircraft restore its switches?](../findings/how-long-does-an-aircraft-restore-its-switches.md) That the aircraft copies its mixture over the sim's was read in its files, and nobody has tried the write.
- **What profiles taught us about aircraft**, 2026-12-17: [Why does a switch spring back after it's set from outside?](../findings/why-does-a-switch-spring-back-after-its-set-from-outside.md) first, from trying out the way of working. It couldn't say how the magneto key's START failed to sync, since nobody wrote that down, and it now has the annunciator switch and the gear advisory button too. Then 16 more, under six new parts of [the sim](../../parts/sim.md) and one for the [PMDG 777](../../parts/aircraft/777.md):
  - The [camera](../../parts/sim/camera.md), three notes from the probes for seating a crew member, which Dual Input doesn't do. That ChasePlane's API listens on every network interface is only in the old log, and the line that Dual Input mustn't depend on ChasePlane is the user's of 2026-10-04, which the record didn't have.
  - [Seats](../../parts/sim/seats.md) and [packages](../../parts/sim/packages.md): which seats the sim lists, an aircraft's version, the order packages mount in, and the C172's 19 versions. [Which versions does the C172 come in?](../findings/which-versions-does-the-c172-come-in.md) found that the test copy of its profile covers fewer floats and skis presets than the published one.
  - [Loading a flight with nobody at the sim](../findings/can-a-program-load-a-flight-with-nobody-at-the-sim.md), and [what the PA-24's switches move](../findings/what-do-the-pa-24s-switches-move.md), whose beacon switched off on an event some program had hidden, which one we never found.
  - [Variables](../../parts/sim/variables.md), [model behaviors](../../parts/sim/model-behaviors.md), and [Developer Mode](../../parts/sim/dev-mode.md): `Z:` variables, reaching a component's `O:` variable, a button's press and click, and where component paths come from.
  - The 777's [fuel and payload](../findings/can-a-program-set-the-777s-fuel-and-payload.md). Its checker found that when a write of the fuel module never lands on a following PC, nobody is told.
  - [`[UID]` input events](../findings/can-calculator-code-reach-an-input-event-with-uid-in-its-name.md), in the C172's ADF radio.
- **The profile format**, 2026-12-18: a new part, [Profiles](../../parts/profiles.md), with 22 notes, a finding on the A350, and an item:
  - Why the format is the way it is: YAML with JavaScript, names that only name, a required `write` and `wrap`, one block for both kinds of entry, one strict checker, and one layout. [Why does every profile have one layout?](../decisions/why-does-every-profile-have-one-layout.md) gives reasons for the order of the top-level keys that the record gave, and none for an entry's fields, where it gave none. [Why doesn't the extension write entries from a click?](../decisions/why-doesnt-the-extension-write-entries-from-a-click.md) rests on fsc-editor's tries, from before Dual Input.
  - [What fails a profile's load?](../how-it-works/what-fails-a-profiles-load.md) lists every error and warning by its code, and [what can't a profile sync?](../how-it-works/what-cant-a-profile-sync.md) checks the old page's known limits against what came since.
  - [Variants](../../parts/profiles/variants.md) and [modules](../../parts/profiles/modules.md), four notes and three. The old aircraft picker's plan for variants predates patterns, so [its item](the-aircraft-picker-loads-a-profiles-first-folder.md) asks for it to be decided again.
  - [Names](../how-it-works/what-can-a-profile-name.md), why [`A()` takes a unit](../decisions/why-does-a-always-take-a-unit.md), and [`.fallback()`](../decisions/why-can-an-instrument-read-take-a-fallback.md); then [displays](../how-it-works/which-displays-does-a-profile-sync.md), [seats and locations](../how-it-works/how-does-a-profile-place-the-figures.md), and [what pilots read](../how-it-works/what-does-a-profile-tell-pilots.md). On `flawless`, the record said both that a maintainer checks it and that it rests on the author's word for now, and the note says the second, the later.
  - [The A350's battery preset](../findings/does-the-a350s-battery-set-preset-set-its-value.md) was read in its files, and nobody has tried it.
  - What a core of an older release reads of each new field is left out of the notes, and stays in `01-format-and-delivery.md` for the piece that moves levels. `parts/profiles.md` names that page in `replaces`, so an agent that opens it is sent to Profiles, though its delivery half isn't there yet.
- **The flight model**, 2026-12-18: 29 notes, which [the flight model](../../parts/flight-model.md)'s overview lists, with three new parts of the sim, [freezing](../../parts/sim/freezing.md), [time and pause](../../parts/sim/time-and-pause.md), and [masking](../../parts/sim/simconnect/masking.md). Start with [When does a PC lead, and when does it follow?](../how-it-works/when-does-a-pc-lead-and-when-does-it-follow.md)
  - The comparison found one thing no note had: Working Title's avionics turn the sim's bank and pitch holds back on in the next frame, now in [the 58P's handover item](the-58p-banks-and-trims-by-itself-after-a-handover.md).
  - [Why is a time in a message microseconds on the sender's clock?](../decisions/why-is-a-time-in-a-message-microseconds-on-the-senders-clock.md) is about every message, and sits under the flight model only until the architecture's parts land.
  - The masking findings are for two ideas nobody built, and several findings give the 58P as version 0.1.1 where their raw results don't record a version, taken from runs on the same days.
- **The network**, 2026-12-18: 33 notes under [the network](../../parts/architecture/network.md) and its channels, relay, and backend, the first parts under [Architecture](../../parts/architecture.md). Start with [How do the pilots' PCs connect?](../how-it-works/how-do-the-pilots-pcs-connect.md) Two items came of it, on the Frankfurt droplet's size and on tuning from real sessions.
  - [How much CPU does the network take?](../findings/how-much-cpu-does-the-network-take.md) was written from the comparison, and checked against the bench results by the agent alone.
  - [What does the network show the pilot?](../how-it-works/what-does-the-network-show-the-pilot.md) follows the code where the old page said the check comes back 5s after any server fails to answer.
  - [Why do we check our servers with a bot of our own?](../decisions/why-do-we-check-our-servers-with-a-bot-of-our-own.md) is under the network until the status bot has a part.
  - `01-between-machines.md` stays in the old record, with the sections the session and the flight model still lean on.
