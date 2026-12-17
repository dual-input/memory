---
title: What happens when a write takes two presses?
about: [aircraft/c172, sync/engine/readings]
date: 2026-12-17
evidence: measured
seen_on: ["MSFS 2024, version not recorded"]
---

The control passes through a value nobody asked for, and Dual Input can read it on the way. In a test on the Cessna 172's clock, that in-between value was sent out as if the pilot had chosen it. Dual Input now [holds such a reading back](../decisions/why-does-a-reading-on-a-write-functions-way-wait.md).

The clock's top display has three modes, 0, 1, and 2, and one button that steps through them. When a crew member's clock goes from 0 to 2, the other PC has to press its own button twice, passing mode 1. The profile does this with a [write function](../how-it-works/how-does-a-write-function-run.md), a short script:

```js
(value) => {
  const presses = (value - state.clock_top_mode + 3) % 3
  if (presses > 0) {
    write(B('INSTRUMENT_CLOCK_OAT_Push')).repeat(presses)
  }
}
```

The script's presses tell Dual Input only that it's waiting for 2. Nothing says that 1 comes first.

## What was measured

On 2026-12-02, in MSFS 2024, a change from 0 to 2 was recorded in the Asobo C172SP Classic, then played back four times as a crew member's change. One PC was alone in the session. Dual Input reads this clock every 250ms.

| Playback | Gap set between presses | Second press sent after | Mode 1 sent as the pilot's change | Mode 2 read back after |
| --- | --- | --- | --- | --- |
| 1 | 1 frame | 8ms | No | 191ms |
| 2 | 1 frame | under 1ms | No | 268ms |
| 3 | 300ms | 305ms | Yes, read at 233ms | 477ms |
| 4 | 300ms | 303ms | Yes, read at 236ms | 482ms |

Times count from the change's arrival. Each stray mode 1 was sent 50ms after it was read.

## What it shows

- **A gap longer than the time between reads exposes the middle value.** With 300ms between presses, a read every 250ms will nearly always fall between them.
- **Close presses make it rare, not impossible.** Two clean playbacks don't prove it never happens. At 30 frames a second, a one-frame gap would be caught about 1 time in 8, by arithmetic.
- **The write itself worked every time.** All four playbacks ended on mode 2. In a real crew, the other pilot's clock would have taken the stray 1, leaving the two clocks apart.

The frame rate wasn't measured, so it isn't known why the one-frame presses went out closer together than the 33ms a frame takes at 30 frames a second.

The profile presses one frame apart. The 300ms gap was set only for the test, because write functions were about to gain `wait()`, which makes long gaps easy to write.

The fix is covered by engine tests that run without the sim, such as `a_reading_a_write_function_passes_waits_for_the_write_and_goes_nowhere_once_it_lands`. The log records no repeat of these playbacks with the fix in place.

## If a new value arrives between the presses

It waits until the last press has gone. A code review the same day found that a newer value used to cut the presses short while counting from where they would have ended. Going to 2 and then quickly to 0 would have left the clock on 2. This was found by reading the code, not measured.

The raw readings are in `experiments/areas/sync/results/2026-12-02-clock-middle-mode.txt`.

## History

- 2026-12-17: The title added that the reading went to the crew, which had stopped on 2026-12-02.
