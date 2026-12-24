---
title: What happens when our module stops?
about: [architecture/in-the-sim, sim/freezing]
date: 2026-12-17
code: [src/platform/sim-service/src/module.rs, src/platform/sim-service/src/announce.rs, src/platform/routine-host/src/lib.rs, src/platform/routine-host/src/hold.rs, src/platform/routine-host/src/freeze.rs, src/sim-package/wasm-module/src/lib.rs, tools/bench/scenarios/sim-module.ts]
---

In a flight, the core notices within about 3 seconds and tells the pilot to restart the sim. If the pilot's aircraft was frozen, it stays frozen until preflight ends, or the pilot takes control or leaves, and then the core lets it go. Our module is the part of Dual Input that runs inside the sim as compiled code, and the core is the main program beside the sim, on each pilot's PC.

It matters because the module [freezes](../../parts/sim/freezing.md) aircraft, which stops the sim from flying them: every pilot's in preflight, and in flight every one but the pilot flying's. A module that stops can't undo that. Our record has no crash of it, so most of this comes from the code and from the bench, where our programs run with a stand-in for the sim.

## How the core knows

Once a second, the module writes a small block of memory the sim keeps, `DUALINPUT_MODULE_STATUS`. It holds a counter, the module's version, and a hash of how [its routines' data](how-does-our-module-run-a-features-routine.md#data-from-another-build) is laid out. Only the module can write it, and its own layout never changes, so any core can read any module's.

| The core calls it | When |
| --- | --- |
| Missing | It hasn't heard from the module since the sim started, or since the core did |
| Differs | The hash isn't the core's, so the module is from another build and ignores what this core sends |
| Running | The counter moves |
| Stopped | The counter has stood still for 3 seconds |

As the sim boots, Missing may only mean that it's early: [the module has come up as late as 90 seconds](../findings/when-can-a-program-connect-as-the-sim-boots.md#between-the-open-and-the-reply) after the sim's first answer.

Those 3 seconds count only while all of these hold:

- **The sim is in a flight,** past its Ready to fly screen. During a load, the module can [go quiet for almost 3 seconds](../findings/how-fast-does-a-value-cross-between-a-module-and-a-program.md) and be fine.
- **Nothing is paused.** We don't know whether the sim runs a module in each kind of [pause](../findings/what-does-each-of-the-sims-pauses-do.md).
- **A routine is running.** That's one of the module's jobs, such as `Follow`, which moves a following aircraft. With none, nothing depends on the module, and it has frozen nothing.

A stopped module whose counter moves again is Running at once.

## What the pilot sees

A notification at the trouble level, [on the banner too](../decisions/which-notifications-show-on-the-banner.md):

| Status | Its title | Below it | Raised |
| --- | --- | --- | --- |
| Stopped | "Dual Input's WASM module stopped" | "Restart the sim to fly together again." | At once |
| Missing | "Dual Input's WASM module is missing" | "Reinstall Dual Input with the sim closed to fly together again." | After 3 seconds, counted as above |
| Differs | The same as Missing | The same | At once |

It shows only while a routine is running, and goes away once the module runs or no routine does.

Missing waits because the module writes only once a second. A core that restarts in a flight would otherwise tell the pilot to reinstall a Dual Input that works, until the next write.

## What stops with it

Everything its routines do:

- A following aircraft stays frozen where it was last put.
- The other pilots' figures and their AI traffic stop moving.
- The events and presets a profile names no longer fire. Its variables still sync, since the core [sets those itself](how-does-state-sync-reach-the-sim.md).
- On the flying PC, nothing reads the aircraft any more, so [the other PCs get no samples](what-does-a-following-pc-do-when-the-samples-stop.md).

## What lets a frozen aircraft go

| What happens | Who lets it go | Seen in the sim |
| --- | --- | --- |
| Preflight ends, or the pilot takes control or leaves | The core ends the routine that froze it, and the module turns the freeze off in its next frame | Yes. When preflight ended and when the pilot left (Cessna 172, 2026-12-06), and with the pilot on foot (Baron 58P, 2026-12-17) |
| The core crashes or is killed | The module, a second after the core's last write | Yes, in the Baron, 2026-10-24. The flags read off 1.4 seconds after the core stopped, at the first look |
| The sim unloads the module | The module, as it unloads | No |
| The module stops | The core, when the last routine that freezes ends | No, only on the bench. The same three events, sent from outside the sim, did free a frozen Baron on 2026-10-03 |

When a core was killed in preflight on 2026-12-06, the aircraft was free at the first look, about 2 seconds later. The desktop app had already started a new core, which froze it again 0.54 seconds after it started. So that run can't say which of the two let it go.

**Why the core waits.** Letting go the moment the module stops would hand the pilot an aircraft that's flying, without their asking. So the core waits until the freeze would have ended anyway ([the decision](../decisions/why-does-our-module-write-the-following-aircraft.md#what-lets-the-aircraft-go-today)). It then sends the three `K:FREEZE_…_SET` events with 0. They go out in the same step that ends the routine, without a look at the flags first, so they still go out when it's Dual Input quitting that ends it.

**Why the module lets go as it unloads.** Started again in the same run of the sim, it would find the freeze on, take it for someone else's, and never turn it off.

## When nothing lets it go

The last two are [an open item](../items/a-stopped-module-can-leave-the-aircraft-frozen.md).

- **The pilot is on foot when the freeze should end.** The core sends its release to object 0, which is then the pilot and not the aircraft. That's [an open item](../items/a-stopped-module-leaves-the-aircraft-frozen-on-foot.md).
- **The freeze ends before the core has noticed.** The core sends its release only once it calls the module Stopped. A pilot who takes control in the first 3 seconds, or after the module stopped in a pause or a load, gets an aircraft that's still frozen. This follows from `end` in `module.rs`, and nobody has run into it.
- **The core stops as well.** The desktop app starts a new one, but that core has never heard from the module. So it calls it Missing rather than Stopped, and sends no release. This, too, follows from the code.

A restart of the sim clears all of them. For a developer, sending the three events with 0 from a cockpit panel's JavaScript, through the sim's inspector, also freed a frozen Baron (2026-10-24).

## What isn't known

[An item](../items/try-the-rest-of-our-modules-cases-in-the-sim.md) has these to try in the sim.

- **Whether an error in our code stops the module the way we expect.** The SDK says a module whose code hits an error is marked `DIRTY` and no longer run. Whether a panic in Rust does that is unverified. A module built to panic on purpose, loaded in the sim, would show it. The commonest causes of a panic fail the checks on the module's code.
- **Whether the release works as the sim unloads the module.** The module sends it just before it closes its connection. Reading the three flags after an unload would tell.
- **Whether the module runs in each kind of pause.** Watching its counter through each would settle it.

## In the code

`check_stall`, `end`, and `unfreeze` in `src/platform/sim-service/src/module.rs` are the core's side, and `module_notifications` in `announce.rs` what the pilot sees. `Hold` in `src/platform/routine-host/src/hold.rs` is preflight's routine, and `Freeze` in `freeze.rs` turns the flags on and off. `release` in `lib.rs` there is the one at an unload. `node tools/bench.ts sim-module` stops the module in a flight, in a pause, and in a load, and with no routine running.

For the measurements of 2026-10-24, see `p08-module-freeze-2026-10-24-09-04-50.txt` in `experiments/areas/core/results/`. On 2026-12-06 the flags were read in a cockpit panel, through the sim's inspector, and we have no output of it.

## History

- 2026-12-15: The core told the pilot the module was missing as soon as a routine ran and it had heard nothing. On the bench, a core that restarted in a flight showed that for 19ms, and in the sim it could have lasted about a second.
