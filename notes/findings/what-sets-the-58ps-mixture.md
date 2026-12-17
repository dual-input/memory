---
title: What sets the 58P's mixture?
about: [aircraft/baron-58p]
date: 2026-12-17
evidence: read in files
seen_on: [bksq-aircraft-baronpro 0.1.1]
code: [tools/test-profiles/aircraft/bksq-baronpro.yaml]
---

The aircraft's own variables do: `L:BKSQ_MixtureLeverPosition_1` for the left engine and `_2` for the right. The mixture levers set how much fuel goes to each engine for the air it takes in. Twice a second, the Black Square Baron 58P copies its own variables over the sim's standard mixture, `A:GENERAL ENG MIXTURE LEVER POSITION:1` and `:2`.

So a value written to the sim's mixture should be gone within half a second. A profile, the file that tells Dual Input how to sync an aircraft, should read and write the `L:` variables instead.

## In the profile

`mixture_1` and `mixture_2` in `tools/test-profiles/aircraft/bksq-baronpro.yaml` do this. The throttle and propeller entries just above them read the sim's standard variables, so the mixture can look like a mistake. It isn't, so don't change it to match.

## What else we know

- **The two use different scales.** When a pilot moved the left lever through its full travel on 2026-10-06, the aircraft's variable went from 0 to 1, and the sim's from 0 to about 89.4%. A value from one can't be written to the other as it is.
- **The Baron 58TC works the same way, and the plain Baron 58 doesn't.** In the same package, the plain 58's lever moves the sim's standard mixture directly. A profile that covered all three would need two kinds of mixture entry.

The A350's heading is a similar case: [its own dial overwrites the sim's value](what-sets-the-a350s-heading.md).

## What isn't known

Whether a write to the sim's mixture really is undone. We read the copying in the aircraft's files, and nobody has tried the write. To settle it, write to the sim's mixture with the engines running, and read it back for 2 seconds.

## Where to check

- The copying: `model.base\BaronProfessional_Base_INT.xml` in the aircraft's package
- The lever's travel: `experiments/areas/flight-controls/results/p01-mask-2026-10-06-18-12-56.txt`

More on this aircraft: [Baron 58P](../../parts/aircraft/baron-58p.md).
