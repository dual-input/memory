---
title: Why did the 58P's cowl flaps miss a catch-up write?
about: [aircraft/baron-58p, sync/catch-up]
date: 2026-11-16
type: question
status: new
minor: true
needs: [sim]
---

In the first flight with friends, on 2026-11-11, one pilot's cowl flaps didn't open when Dual Input set them to match the other pilot's. Cowl flaps are the small doors that let cooling air through an engine's housing, and the [Baron 58P](../../parts/aircraft/baron-58p.md) has a control for each engine's.

It happened in the [catch-up](../../parts/sync/catch-up.md) at the end of preflight, which sets every control that differs from the pilot flying's. Both cowl flaps were written to 16384, fully open, and both still read 0 when [the write was checked](../how-it-works/how-is-a-write-checked.md) 1.5 seconds later. Dual Input doesn't try again, so the two cockpits stayed different, and the pilot was told that the controls couldn't be synced.

Each cowl flap was written twice more in the same flight, and those writes landed. The one that missed was the only one made while that pilot was following. By the later ones, they were flying. We don't know whether that matters.

The profile sets them with the key events `K:COWLFLAP1_SET` and `K:COWLFLAP2_SET`. Since 2026-11-27, key events [reach the sim another way](../decisions/why-do-events-and-presets-go-as-calculator-code.md), so first see whether it still happens: end preflight with the pilot flying's cowl flaps open and the other pilot's closed.

The readings are in `experiments/areas/sync/results/2026-11-16-flight-with-friends-replayed-writes.txt`, in Dual Input's repository.
