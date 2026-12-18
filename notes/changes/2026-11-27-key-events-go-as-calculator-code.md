---
title: "`K:` events go as calculator code"
about: [sync/state-sync, sim/key-events]
for: [pilots, profile authors]
date: 2026-11-27
commits: [d6fd4871]
code: [src/platform/sim-variables/src/actions.rs]
---

Dual Input can now put on and take off the C172's covers, such as the one on its pitot tube, which had ignored it. An aircraft's profile moves many controls with `K:` events, the sim's built-in commands, and the covers ignored theirs because of the way we sent it. Every profile's `K:` events now go another way, as calculator code, the sim's own scripting language.

Before, they went through [SimConnect](../../parts/sim/simconnect.md), the sim's interface for outside programs. [The covers ignored an event sent that way](../findings/which-key-events-does-an-aircraft-ignore-through-simconnect.md), while calculator code had worked everywhere we'd tried it. Now our module, the part of Dual Input that runs inside the sim, runs the code. [Why events and presets go as calculator code](../decisions/why-do-events-and-presets-go-as-calculator-code.md) has the decision.

- **Order:** a profile's `K:` events, `H:` events and presets now go to the sim in the order the profile calls them.
- **What stayed:** the `K:` events Dual Input sends for itself, such as the ones that freeze an avatar or set the sim rate, kept their routes.

## A count in an event's name is an error

When an event takes more than one value, calculator code needs to know how many, as the `2:` in `2:COVER_SET`. The module now adds that count itself, so a profile writes `K('COVER_SET', 2, value)`.

A profile that puts the count in the name, as `K('2:COVER_SET', …)`, fails to load. Inside a write function, a profile's own JavaScript for setting a control, it fails that run. We chose an error over ignoring the count, because an author's count goes wrong as soon as they add a value.

**Watch for:** an event that worked before 2026-11-27 and doesn't now. The route changed for every profile at once, and we compared both ways only for events of the Baron 58P and the C172. On the 58P, 7 breakers and 7 circuit switches moved either way.
