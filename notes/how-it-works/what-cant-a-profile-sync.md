---
title: What can't a profile sync?
about: [profiles, sync]
date: 2026-12-18
code: [src/engines/profile-engine/src/blocks.rs, src/engines/profile-engine/src/names.rs]
---

Anything that lives only inside an aircraft's own code with no variable, event, or gauge value to reach it by, such as the pages of a display or the route in a flight computer. A profile is the file that tells Dual Input what to sync in one aircraft, and each of its entries reads one thing the sim reports and writes one way of changing it. What no entry can name, or no write form can reach, doesn't sync.

Some of these could be reached by a plugin, code of an aircraft's own that Dual Input would run beside its profile. The format keeps room for plugins, but v1, the first release for pilots, builds none.

## What no entry can sync

**State that only display or flight-computer code holds.** The Synaptic A220's display formats live in its displays' own JavaScript store, and no variable shows them. What an entry can reach there:

- `instrument(key, path)` reads a value in a gauge's JavaScript, by a dotted path from the gauge's object, such as `instrument('M803', 'topSelectorMode')` for the C172's clock. It can only be read: a write goes through the gauge's `H:` events, and a gauge with no event for a setting can't be written at all.
- Pointer sync, which plays a press on a display into the same display on the other PCs, carries presses on a display listed under `displays`. It keeps two displays the same only while they show the same page.

**Values each aircraft works out for itself from the same inputs**, such as a managed speed. These aren't synced, on the assumption that both PCs run the same aircraft and get the same answer. Where they don't, the difference goes out as a pilot's change: when the pilot flying picked vertical speed mode in the Baron 58P, the following aircraft set its own target and sent it to the crew. That's [what happens to the 58P's autopilot while it follows](../findings/what-happens-to-the-58ps-autopilot-while-it-follows.md), and it's a known limit.

**A rate knob.** Some knobs change a value for as long as they're held off center, such as the PMDG 777's baro knob, `L:CABaroKnob`, which springs back after 0.5s. Reaching a given value would take a loop that turns the knob and reads back until the cockpits agree. A write function can hold the knob for a set time with `wait()`, but it can't read back while it runs: `state` still shows the cockpit as it was when the function started.

**An aircraft's own data, outside the sim's variables.** The PMDG 777 keeps its switches in a block of bytes of its own, such as its battery switch `ELEC_Battery_Sw_ON`, laid out as only that aircraft knows. No name call reads it. A plugin would.

**A pulse shorter than one reading.** An event entry can follow a variable as a pulse, counting each rise from 0 as one press. Dual Input sees the pulse only in its readings, so a variable the aircraft sets and clears between two of them is missed. Where a pulse moves something that can be read, such as a heading, the entry reads that instead, and writes through the pulse.

## What's only partly a limit now

**A press that depends on how long it's held.** A write function can now hold a button with `wait()` between its press and its release. The C172's autopilot BARO button, which does something else on a long press, is written that way. The hold is the one the profile writes, not the one the pilot made, so a press whose effect depends on how long the pilot held it reaches the other cockpits as the profile's fixed hold. Whether the PA-24's JPI step button is one of those hasn't been tried. [Write functions can `wait()`](../changes/2026-12-02-write-functions-can-wait.md) has the rest.

## What a profile can't say

**Settings for the other PCs.** A profile can't set something on every PC but the one of the pilot flying, who has control, for the length of a session. The Baron's tablet assesses failures every 10 seconds, from failure times that each PC draws at random, so two cockpits fail differently. A failure rate of 0 on the other PCs would leave only the pilot flying's failures. The tablet's own code draws none at 0, which we read in its files and haven't tried in the sim. What a profile can do today is tell pilots: `notes` shows text on the EFB app's home page before a session, and `checklist` puts an item on every pilot's preflight checklist. Each pilot then sets it themselves.

**When the aircraft has finished loading.** A profile gives no such signal, since only an author who knew how Dual Input catches a cockpit up would fill it in right. Dual Input works it out by itself, as [why settling takes 30 seconds](../decisions/why-does-settling-take-30-seconds.md) explains.

**Which call sends an event.** A profile never names one. Every `K:` event goes as calculator code from our module in the sim, as [key events go as calculator code](../changes/2026-11-27-key-events-go-as-calculator-code.md) says.

**Where a module's controls are.** A module holds entries that many aircraft share, such as a GNS 430's. Its entries get no `location`, the point a crew member's figure reaches for, since a GNS 430 sits somewhere else in every cockpit, and the profile that imports the module can't give them one yet.

**What a plugin would add.** Without plugins there's no way to change an aircraft's own files, to share code between plugins, or to read an aircraft's own data.

Each of these waits until a profile needs it. Adding one takes a new level of the format, so no profile already written has to change.

## How we know

The examples come from reading each aircraft's files: Synaptic A220 1.0.10's `instrument.js`, PMDG 777 2.4.143's `77W_Cockpit_Behavior.xml` and SDK header, and Black Square Baron 0.1.1's `BlackSquareTablet.js`. The 58P's autopilot target was found in the recordings of a flight on 2026-11-11. That a rate knob can't be reached is from the write forms, not from an attempt in the sim.

The format's fields are listed in `src/engines/profile-engine/src/blocks.rs`, and the names it can read in `names.rs` beside it.

## History

- 2026-12-02: A press whose action depends on how long it's held fit no entry, since a write function couldn't wait between a press and its release.
