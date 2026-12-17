---
title: Why does a switch spring back after it's set from outside?
about: [sim/input-events, aircraft/c172]
date: 2026-12-03
evidence: measured
seen_on: [MSFS 2024 12.2.282174.999, asobo_c172sp, asobo_c172sp_g1000]
code: [tools/test-profiles/aircraft/asobo-c172sp.yaml]
---

Because the aircraft thinks nobody is holding it. Some switches return by themselves when a pilot lets go, such as a test switch or the START position of an ignition key. A mouse click tells the aircraft that the switch is held, but a program that only sets its position, as Dual Input does in the other pilot's cockpit, doesn't.

On the Cessna 172's standby battery switch, the fix is to also set the variable that says it's held. Its magneto key, which starts the engine, has no tested fix yet.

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

The readings are in `record/areas/profiles/results/`: `2026-12-03-c172-standby-battery-hold.txt`, `2026-12-03-c172-standby-battery-arm.txt`, and `2026-11-29-c172-magneto-key.txt`.
