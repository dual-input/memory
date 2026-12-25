---
title: What do the 58P's gauges keep to themselves?
about: [aircraft/baron-58p, sim/html-events]
date: 2026-10-17
evidence: read in files
seen_on: [bksq-aircraft-baronpro 0.1.1]
code: [tools/test-profiles/aircraft/bksq-baronpro.yaml]
---

Most of the settings on three of its instruments: the ADF receiver's modes and timer, the altitude selector's arming and armed vertical speed, and the weather radar's alert, profile, hold, track, and range. They exist only in each gauge's own JavaScript, and no variable of the sim's shows them.

The gauge changes them when one of its buttons sends it an `H:` event, a named command. In another mode, the same event can do something else entirely: the radar's hold button also refills the oxygen. So a profile, the file that tells Dual Input what to sync, has to check a gauge's mode before it sends the event to the other pilot's cockpit.

We read this in the files of Black Square's [Baron 58P](../../parts/aircraft/baron-58p.md) on 2026-10-17, without running anything. The profile reads the settings with `instrument()` ([how does Dual Input read a gauge's own JavaScript?](../how-it-works/how-does-dual-input-read-a-gauges-own-javascript.md)).

**None of these is saved,** except perhaps the radar's range, which the sim's own map holds, in code we haven't seen. Each of the others goes back to its starting value whenever the aircraft loads. Two pilots who load together start alike, so knowing the current value matters most when someone joins late or comes back.

## The ADF receiver, a KR 87

Its key is `KR87A`, and it takes these events only while it has power.

| Setting | Field | What changes it | In another mode |
| --- | --- | --- | --- |
| ANT | `antMode` | `H:adf_AntAdf` flips it | The same. It changes only a light on the display |
| BFO | `bfoMode` | `H:adf_bfo` flips it | The same, also only a light |
| What the display shows: 0 the standby frequency, 1 the flight time, 2 the elapsed time | `multiMode` | `H:adf_FltEt` goes from 0 to 1, 1 to 2, and 2 to 1. `H:adf_frqTransfert` goes back to 0 | At 0 already, `H:adf_frqTransfert` swaps the active and standby frequencies |
| The elapsed timer | `timerRunning`, `elapsedTimeSeconds` | `H:adf_SetRst` starts it, then stops it, then resets it | Ignored unless the display shows the elapsed time |

The timer counts real seconds, so it ignores the sim's rate, and it stops while the radio has no power.

## The altitude selector, a KAS 297B

Its key is `KAS297B_1|Index=1`.

| Setting | Field | What changes it | In another mode |
| --- | --- | --- | --- |
| Altitude arm | `optionalArmingMode` | `H:kas297b_ArmButton` flips it | It always disarms, but arms only when the aircraft is 100 ft or more from the selected altitude |
| Armed vertical speed, from −3,000 to 3,000 ft/min | `armedVerticalSpeed` | `H:kas297b_100_INC` and `_DEC`, and `H:kas297b_1000_INC` and `_DEC`, while the knob is pulled and the autopilot isn't holding a vertical speed | With the knob pulled and vertical speed held, they change the autopilot's target. With the knob in, they change the selected altitude |

Both also change without an event. The arming clears when vertical speed hold comes on, and the armed vertical speed copies the autopilot's target whenever that changes.

The knob's position is `L:var_VsAdjustMode`. The gauge learns whether vertical speed is held from the sim's `A:AUTOPILOT VERTICAL HOLD`. While `L:PMS50_APGA_RUNNING` is set, it asks the PMS50 add-on's `L:PMS50_APGA_ACTIVE_VERTICAL_MODE` instead, which is above 0 when it's held.

## The weather radar, an RDR 1150XL

Its key is `bksq_wradar1`, and the fields are under `weatherRadarMainMap.map`. What its buttons do depends on `L:var_radarMode`: 0 is off, 1 standby, 2 test, 3 on, 4 a page of the aircraft's systems, and 5 a page of its failures. On the last two pages, some of the same buttons repair the aircraft.

| Setting | Field | What changes it, in modes 0 to 3 | In mode 4 | In mode 5 |
| --- | --- | --- | --- | --- |
| Weather alert | `alertMode` | `H:bksq_wradar1_radarAlertToggle` flips it | Nothing | Nothing |
| Vertical profile | `verticalMode` | `H:bksq_wradar1_radarProfile` flips it, only in mode 3. `H:bksq_wradar1_radarMap` turns it off | `radarMap` repairs engine 1 | Nothing |
| Hold | `radarHold` | `H:bksq_wradar1_radarHold` flips it | Refills the oxygen | Nothing |
| Track, from −35° to 35° | `radarTrack` | `H:bksq_wradar1_radarTrackLeft` and `radarTrackRight`, 2.5° each | Left repairs engine 2, and right sets the batteries to 25.8 V | Right clears every failure |
| Range, one of ten from 4 to 160 | In the sim's own map, not the gauge | `H:bksq_wradar1_radarRangeInc` and `radarRangeDec` | Nothing | Nothing |

The gauge gets its range by calling a function, `getWeatherRange()`, on a map that the sim provides. An `instrument()` path calls nothing, and we haven't seen that map's code, so we don't know whether a field it could read holds the range.

## What the profile does with them

The copy of the profile that our tests use, `tools/test-profiles/aircraft/bksq-baronpro.yaml`, syncs nine of them as values:

| Entries | How they're written |
| --- | --- |
| `adf_ant`, `adf_bfo`, `kas_arm`, `radar_alert` | Their event, when the two cockpits differ |
| `adf_mode` | `H:adf_FltEt` as often as it takes, and `H:adf_frqTransfert` only from modes 1 and 2, so it never swaps the frequencies |
| `kas_armed_vs` | Steps of 100 ft/min, only while the knob is pulled and vertical speed isn't held |
| `radar_profile` | `radarProfile` in mode 3 turns it on, and `radarMap` in modes 0 to 3 turns it off |
| `radar_hold`, `radar_track` | Only in modes 0 to 3 |

The modes these checks need are entries too, such as `radar_mode` and `kas_vs_adjust`.

The ADF's timer syncs by its button: `adf_timer` passes on each `H:adf_SetRst`, and each PC counts for itself. So two timers can differ by the network's delay, and a pilot who joins late starts at 0.

**The radar's range doesn't sync.** Each pilot sets their own.

`kas_armed_vs` has a known fault: a following autopilot can pick a target of its own, which the gauge copies and Dual Input then sends to the crew ([a following autopilot sends its own vertical speed target](../items/a-following-autopilot-sends-its-own-targets.md)).

## Other things in its gauges

- **The COM and NAV radios' pulled knobs** need no `instrument()`. The KX 155B keeps each in its JavaScript but copies it to a variable, such as `L:COM_1_KNOB_PULLED`. It never reads the variable back, so writing it does nothing to the radio. The profile reads the variable and writes with the knob's event, `H:RADIO1_COM_Knob_Small_PUSH`. The other radios' pulled knobs are ordinary variables.
- **The KNS-81's ten waypoints** stay on each PC. The navigation radio keeps them in lists, and saves them every 60 seconds while it has power. The profile passes on its knobs and buttons as they're pressed, but never compares the waypoints themselves. The gauge's own function for loading them back also retunes NAV 3 and can overwrite a waypoint, so it's no way to set them in flight. Two other ways are untried, and both need [code of ours for this aircraft](../items/reach-what-a-profile-cant-with-code-for-one-aircraft.md): setting the gauge's three lists directly, or writing its 30 saved values with the sim's `SetStoredData` and then reloading its page, which holds no other gauge (read in its files on 2026-10-17, `experiments/areas/plugins/results/2026-10-17-baron-gauge-state.txt`).
- **The tablet's failures** are a table of 112 rows, and the only variable that shows them is a count, `L:bksq_ActiveFailures`. The profile syncs the failure rate instead. [Why does v1 build no plugins?](../decisions/why-does-v1-build-no-plugins.md) says why.
- **An engine can fail from damage too,** whatever the failure rate. The aircraft's own XML sends `K:TOGGLE_ENGINE1_FAILURE` when `L:var_engineDamage_L` reaches 100, and the same for engine 2, and never looks at the rate. The profile doesn't sync the damage.

## Seen in the sim since

- **The keys are right.** On 2026-11-23, the sim listed `KR87A`, `KAS297B_1|Index=1`, and `bksq_wradar1` among the 58P's panels, and every name in the profile was read or watched with no error (`experiments/areas/profiles/results/2026-11-23-authoring-in-the-sim.txt`).
- **The BFO syncs.** In the same run, a press of the button flipped it for a stand-in second pilot.
- **The altitude selector mostly follows.** In the recordings of a two-pilot flight on 2026-11-11, 2 of 3 writes of `kas_arm` landed and 1 never did. Of the 25 writes of `kas_armed_vs` on the two PCs, 18 landed, 5 were overtaken by a newer value, and 2 never landed (`experiments/areas/sync/results/2026-11-16-flight-with-friends-replayed-writes.txt`).

## Still unverified

[An item](../items/try-the-58ps-gauge-entries-in-every-mode.md) has these to try in the sim.

- **The checks on the ADF's and the radar's modes** haven't been tried in the sim, as far as our results show. To settle it, change each setting with two pilots connected, then again with the radar on its systems page, and see that nothing gets repaired.
- **Whether a field holds the radar's range.** The sim's map is a screen element, at `weatherRadarMainMap.map.instrument`, and the [instrument inspector](../how-it-works/how-does-the-instrument-inspector-work.md) doesn't list what's inside one. So list that element's own fields with a script in the radar's panel, before and after changing the range.
- **Whether the radar takes events without power.** Its own code doesn't check, but the sim's code around it might.

## Where we read it

In the package `bksq-aircraft-baronpro`: `KR87A.js`, `KAS297B.js`, `bksq_wradar1.js`, `KX155B.js`, `KNS81.js`, `BlackSquareTablet.js`, and the cockpit's `BaronProfessional_Base_INT.xml`. The full reading, field by field, is in `experiments/areas/plugins/results/2026-10-17-baron-gauge-state.txt`.
