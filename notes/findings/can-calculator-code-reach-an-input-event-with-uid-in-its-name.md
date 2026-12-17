---
title: Can calculator code reach an input event with `[UID]` in its name?
about: [sim/input-events, sim/calculator-code, aircraft/c172]
date: 2026-12-02
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, asobo_c172sp]
code: [src/sim-package/wasm-module/src/aircraft.rs, src/engines/profile-engine/src/names.rs, src/engines/sync-engine/src/script.rs, experiments/areas/profiles/p23-uid-input-events.mjs]
---

Yes, spelled `[UID]` or `[uid]`. The C172 Classic's ADF radio, a KR87, names its [input events](../../parts/sim/input-events.md) with a literal `[UID]` in them, as `AS87_FREQUENCY_MHZ_[UID]`, and [calculator code](../../parts/sim/calculator-code.md), the sim's scripting language, read and set them in both spellings.

SimConnect, the sim's interface for outside programs, lists the name with `[UID]`, while the aircraft's own code writes `[uid]`. Dual Input's module inside the sim sends each `B:` write as calculator code, so this decides whether such a control can sync at all.

Measured on 2026-12-02 in a C172SP Classic Passengers flight with its engine running, running the code from another program's module inside the sim:

- **Both spellings set the knob.** `1410000 (>B:AS87_FREQUENCY_MHZ_[UID]_Set)` and `1420000 (>B:AS87_FREQUENCY_MHZ_[uid]_Set)` each set `A:ADF STANDBY FREQUENCY:1` to the value, and fired the aircraft's own `K:ADF_STBY_SET` with it in BCD, 336592896 (`0x14100000`) and 337641472 (`0x14200000`), so the knob's own code ran.
- **Both spellings read it.** `(B:AS87_FREQUENCY_MHZ_[UID], Number)` read the value either way, and SimConnect's input event read it within 800ms.
- **A wrong name says nothing.** An input event no aircraft has read 0, and took a write with no error.

A first run, in a flight that hadn't loaded properly, gave the same, except that the input event read one write behind, through SimConnect and through calculator code alike.

## What Dual Input does

The module sends an event's name with `[` and `]` in it, beside letters, digits, and `_ - . :` (`plain` in `src/sim-package/wasm-module/src/aircraft.rs`), and fires nothing for an empty name or one with any other character, so the checker refuses such a name in a profile at load, with the code `sent-name`, and the sync engine one a write function builds as it runs (`sent_name_problem` in `src/engines/profile-engine/src/names.rs`). A module from before 2026-12-02, which only development builds carried, still drops bracketed names without a word.

## Where the runs are

The probe is `experiments/areas/profiles/p23-uid-input-events.mjs`, and its two runs are in `results/` there, `p23-uid-input-events-2026-12-02-11-27-56.txt` and `p23-uid-input-events-2026-12-02-11-36-36.txt`. The second is the one this rests on. Its "main bus" reads `A:ELECTRICAL MAIN BUS VOLTAGE`, which read 0 V in this aircraft while `A:ELECTRICAL BUS VOLTAGE:1` read 28 V.
