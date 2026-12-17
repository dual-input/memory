---
title: How do the L-1011's fuel pumps turn on?
about: [aircraft/l-1011]
date: 2026-11-10
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, inibuilds-aircraft-l1011 1.0.8]
---

The aircraft's simulated flight engineer turns them on, after being told that a switch has moved. Clicking a fuel pump switch does two things: it moves the switch, and it sends a message called `H:FUEL`. The pump changes only when the message arrives.

So Dual Input has to do both. If it only moves the switch, the switch looks right but the pump doesn't change.

## What was read

In the files of the [iniBuilds L-1011](../../parts/aircraft/l-1011.md), version 1.0.8:

- A click on the first pump's switch flips the variable `L:SWITCH_FUEL_PUMP_1_1` and fires `H:FUEL`, an [HTML event](../../parts/sim/html-events.md), which is a message to the cockpit's panels.
- The script of the flight engineer's panel listens for `FUEL`.

## What was measured

In MSFS 2024, parked with the power on, Dual Input switched that pump off as if a second pilot had done it:

| Date | Did `H:FUEL` reach the cockpit? | Switch | Pump |
| --- | --- | --- | --- |
| 2026-11-09 | No | Off after 66ms | Still on after 10 seconds |
| 2026-11-10 | Yes | Off after 135ms | Off, logged at 132ms |

The first run wasn't meant to leave the message out. Dual Input sent it through a function of the sim's that turned out to fail. It now sends such messages [as calculator code](../decisions/why-do-events-and-presets-go-as-calculator-code.md), the sim's own scripting language, and the second run used that.

## What it shows

- **A profile must write both.** A profile is the file that says how to set an aircraft's controls. For this pump it needs a [write function](../how-it-works/how-does-a-write-function-run.md):

  ```yaml
  fuel_pump_1_1:
    name: Fuel pump 1-1
    read: L('SWITCH_FUEL_PUMP_1_1')
    write: |
      (value) => {
        write(L('SWITCH_FUEL_PUMP_1_1'), value)
        write(H('FUEL'))
      }
  ```

- **Dual Input can't notice if the message is missing.** Its [check after a write](../how-it-works/how-is-a-write-checked.md) reads the switch, which is right either way. To see the pump itself, read `A:FUELSYSTEM PUMP SWITCH:1`.

## What isn't known

- **Switching a pump on.** Both runs switched it off. The click works the same way in both directions, so switching on should too.
- **Whether the order is guaranteed.** The switch and the message [reach the sim by different routes](../how-it-works/how-does-state-sync-reach-the-sim.md). In the one run where both arrived, the pump went off as it should, so the switch had probably moved first. The logged times, 135ms and 132ms, don't show the order.
- **The other switches.** Only this pump was tested. Other switches on the engineer's panel may need messages of their own.

## Where to check

- The run of 2026-11-09: `experiments/areas/sync/results/2026-11-09-stage-14-session-reruns.txt`
- The run of 2026-11-10: `experiments/areas/sync/results/2026-11-10-stage-14-h-retest.txt`
- In the aircraft's package: `L1011_COCKPIT.behavior.xml` for the click, and `L1011_ENGINEER_PANEL.js` for the script
