---
title: The C172's clock passes through its middle mode when a write presses its button twice
kind: finding
about: [aircraft/c172, sync/engine/readings]
date: 2026-12-17
evidence: measured
seen_on: ["MSFS 2024, version not recorded"]
---

The clock's button steps through three modes, so a write from 0 to 2 presses it twice.

- With the presses a frame apart, two playbacks sent nothing back. The middle mode lasted at most 8ms, and an `instrument()` is read every 250ms.
- With the presses 300ms apart, both playbacks read mode 1, 233ms and 236ms after the change arrived, and sent it as this pilot's change. With a crew, the two clocks would have ended apart.

[The engine now takes it for the write on its way](why-does-a-reading-on-a-write-functions-way-wait.md).

The readings are in Dual Input's repository, `record/areas/sync/results/2026-12-02-clock-middle-mode.txt`.

## History

- 2026-12-17: The title added that the reading went to the crew, which had stopped on 2026-12-02.
