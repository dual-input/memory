---
title: Why does a switch spring back after it's set from outside?
about: [sim/input-events, aircraft/c172]
date: 2026-12-03
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, asobo_c172sp, asobo_c172sp_g1000]
code: [tools/test-profiles/aircraft/asobo-c172sp.yaml]
---

Because the aircraft thinks nobody is holding it. Some switches return by themselves when a pilot lets go, such as a test switch or the START position of an ignition key. A mouse click tells the aircraft that the switch is held, but a program that only sets its position, as Dual Input does in the other pilot's cockpit, doesn't.

On the Cessna 172's standby battery switch, the fix is to also set the variable that says it's held. Its annunciator switch is synced through what it sets rather than its position, and its gear advisory button through a far-off time to let go. Its magneto key, which starts the engine, has no tested fix yet.

## The standby battery switch

This switch is in the [C172](../../parts/aircraft/c172.md) with the G1000 screens. Its [input event](../../parts/sim/input-events.md), `B:ELECTRICAL_BATTERY_STBY_2`, reads 0 at ARM, 1 at OFF, and 2 at TEST. The variable that says it's held is `L:XMLVAR_STBYBattery_IsHeld`.

We set both from outside the sim on 2026-12-03:

| What was set | What the switch did |
| --- | --- |
| TEST alone | Went back to OFF after 414ms |
| Held to 1, then TEST | Stayed at TEST for the 3s we watched |
| Held back to 0, while at TEST | Went to OFF after 176ms |
| TEST with held at 1, OFF with held at 0, then ARM with held at 0 | Went from ARM back to OFF after 155ms |
| The same, but ARM with held at 1 | Stayed at ARM for the 1.9s we watched |

So the profile, the file that tells Dual Input how to sync each control, sets the held variable first, to 1 for TEST and ARM and to 0 for OFF:

```js
(value) => {
  write(L('XMLVAR_STBYBattery_IsHeld'), value == 1 ? 0 : 1)
  write(B('ELECTRICAL_BATTERY_STBY_2_Set', value))
}
```

### Why ARM needs it too

A pilot's switch stays at ARM without being held, and so does one set to ARM from outside, unless it was held at TEST from outside before. The cause is a timer left over from TEST, as the sim's own files show (SDK 1.8.1):

1. The switch's code runs 5 times a second. At TEST it starts a 0.1s timer, and springs the switch back once that has run out, unless the held variable is 1.
2. While the switch is held from outside, the timer runs out and stays that way. Only a spring back or a click to ARM clears it, and setting OFF from outside is neither.
3. The code also looks at the timer at ARM, finds it run out, and springs the switch to OFF.

## Other switches built the same way

The standby battery uses a template, shared code that Asobo provides for aircraft makers. In it, any switch marked as momentary springs back like this. Each can name its own held variable, and the default is `O:XMLVAR_MomentarySwitch_IsHeld`. We read this in the SDK's `Interactions_Subtemplates.xml`, under `ASOBO_GT_Interaction_LeftSingle_MultiStates_Base_2`, and have tried only the standby battery.

## The annunciator switch

The annunciator switch, in the C172 with round gauges, tests and dims the warning lights. Its input event, `B:SAFETY_Light`, reads 0 at TEST, 1 at bright, and 2 at DIM, and TEST and DIM spring back to bright.

We set it from outside on 2026-11-29:

| What was set | What the switch did |
| --- | --- |
| `SAFETY_Light_Set` with 0 or 2, once | Went back to 1 within 293ms to 403ms |
| 0, every 100ms | Flickered: 0 for 240ms to 375ms, and once for 1.1s, then 1 for 50ms to 110ms |
| 0, every frame | Stayed at 0 for the 2.3s it was sent, then went back to 1 |
| The DIM position's own preset, `B:SAFETY_LIGHT_DIM`, every frame | Flickered the lights and played the switch's motion at each write. One of us watched this |

Asobo's 2024 template for a switch like this sets a time to let go at each set, and returns the switch to rest once nobody holds the mouse and the sim's time passes it (SDK 1.8.1, `Interaction_XStates_ParametersFn.xml`). Sending it every frame isn't practical in a profile, as with the magneto key below.

The switch keeps no state of its own, though. For TEST it sends `K:ANNUNCIATOR_SWITCH_ON`, and `K:ANNUNCIATOR_SWITCH_OFF` for the others, and it sets `L:XMLVAR_WarningsAttenuated` to 1 for DIM and to 0 for the others (SDK 1.8.1, `Safety_Subtemplates.xml`, the `TEST_OFF_DIM` switch type). Neither of those springs back. So the profile syncs them as two entries and leaves the switch alone:

```yaml
annunciator_test:
  read: A('ANNUNCIATOR SWITCH', 'Bool')
  write:
    toggle: K('ANNUNCIATOR_SWITCH_TOGGLE')
annunciator_dim:
  read: L('XMLVAR_WarningsAttenuated')
  write: L('XMLVAR_WarningsAttenuated')
```

Tried from outside, both turned the test and the dimming on, and held for over 5s, while the switch stayed at 1. So the other pilot's lights test and dim for as long as the first pilot holds the switch, while their own switch stays put.

## The gear advisory button

The C172 on floats has a push button that acknowledges the gear advisory. Its input event is `B:LANDING_GEAR_ADVISORY_ACKNOWLEDGE`. Synced through it, a press reached the other pilot's cockpit, but a hold didn't.

The button is an Asobo momentary push button (SDK 1.8.1, `Interaction_XStates_ParametersFn.xml`). Each set of it writes its time to let go, `XMLVAR_LANDING_GEAR_ADVISORY_ACKNOWLEDGE_Pos_Push_Hold_Timeout`, as the sim's time plus 0.15s, and the button comes up once the sim's time passes that. A pilot holding the mouse keeps renewing it. On a press, the button's own code also sends `H:Generic_Gear_Advisory_Push`, and holds `O:SAFETY_Push_Gear_Advisory` at 1 until it comes up, as [Developer Mode](../../parts/sim/dev-mode.md)'s Behaviors window shows.

So the profile sets the button, and on a press then sets the time to let go so far off that it never comes:

```js
(value) => {
  write(B('LANDING_GEAR_ADVISORY_ACKNOWLEDGE_Set', value))
  if (value == 1) {
    wait('2 frames')
    write(
      O('GEAR_ADVISORY:FLOATERS_BOX_FLOATERS_GEARADVISORY:XMLVAR_LANDING_GEAR_ADVISORY_ACKNOWLEDGE_Pos_Push_Hold_Timeout'),
      1000000000,
    )
  }
}
```

It needs the wait because the press lands after the write that follows it, as [do writes to two variables keep their order?](../items/do-writes-to-two-variables-keep-their-order.md) has it. We tried it on 2026-12-05 in the C172SP IFD Passengers Floats:

| What was set | What the button did |
| --- | --- |
| The press, then the time to let go right after | Came up after 216ms |
| The press, 2 frames, then the time | Stayed down for the 3s we watched, with `SAFETY_Push_Gear_Advisory` at 1 |
| `_Set` with 0 | Came up, with `SAFETY_Push_Gear_Advisory` back at 0 and no second push sent |

We tried only no wait and 2 frames, so whether a shorter wait does is untested. A `wait()` also holds the crew's other changes back [while it waits](../how-it-works/when-does-a-write-wait.md).

## The magneto key

The key's input event, `B:ENGINE_MAGNETO_1`, reads 0 at OFF, 1 at RIGHT, 2 at LEFT, 3 at BOTH, and 4 at START. START runs the starter, and the key then springs back to BOTH.

We tried these on 2026-11-29 in the C172 with round gauges, with the mixture at cutoff:

| Key before | What was sent | Result |
| --- | --- | --- |
| BOTH | `K:SET_STARTER1_HELD` with 1, once | The key moved to START, and sprang back after 2.76s |
| BOTH | `K:MAGNETO1_START`, once | Sprang back after 2.69s |
| BOTH | `B:ENGINE_MAGNETO_1_START`, once | Sprang back after 3.07s |
| BOTH | `K:TOGGLE_STARTER1`, once | Sprang back after 3.15s, and the engine never turned |
| BOTH | `K:SET_STARTER_ALL_HELD` with 1, once | Nothing |
| BOTH | `B:ENGINE_MAGNETO_1_Set` with 4, every frame | Stayed at START for the 6.3s it was sent, and the starter kept turning |
| OFF | `K:SET_STARTER1_HELD` with 1, once | The starter ran until it was sent 0, 9s later, and the key stayed at OFF |

- **Running the starter directly doesn't avoid the spring.** The key's code reads the key as at START whenever both magnetos and the starter are on. At OFF the magnetos are off, so the key doesn't move. But a pilot's key passes BOTH on its way to START.
- **Sending it again now and then leaves gaps.** With `K:SET_STARTER1_HELD` sent every 500ms, on a flat battery, the starter still dropped out after about 3s, until the next one started it again.
- **Sending it every frame isn't practical in a profile.** The crew's other changes [wait](../how-it-works/when-does-a-write-wait.md) until a write has sent its last action.

### What the profile does now

It sets the key's position, and the key belongs to the pilot flying. When the other pilot's key springs back, Dual Input sees a change their PC may not send, and [puts the key back](../how-it-works/what-happens-to-a-change-a-pc-may-not-send.md) to START. By the engine's code, that should repeat about every 2.7s for as long as the pilot flying holds START, with a short break in the starter each time.

In practice, START didn't sync with the profile written this way, as noted on 2026-12-06. What the key and the starter did wasn't written down, nor whether a second pilot was there.

### What might hold it

The SDK's `Engine_Subtemplates.xml` names a held variable for the starter, `L:XMLVAR_Magneto_Starter_IsHeld`. Setting it to 1 might hold the key as it does the standby battery, but we haven't tried it.

## Where the measurements are

The readings are in `experiments/areas/profiles/results/`: `2026-12-03-c172-standby-battery-hold.txt`, `2026-12-03-c172-standby-battery-arm.txt`, `2026-11-29-c172-magneto-key.txt`, and `2026-12-05-c172-gear-advisory-hold.txt`. The annunciator switch's are `p21-held-switch-2026-11-29-17-30-58.txt`, sent every 100ms, and `p21-held-switch-2026-11-29-17-31-32.txt`, sent every frame, from the probe `experiments/areas/profiles/p21-held-switch.mjs`.
