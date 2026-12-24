---
title: Turn the figures back on
about: [figures]
date: 2026-12-17
type: upkeep
status: later
project: better-figures
needs: [the-figures-model-needs-work, the-figures-animations-go-wrong, reaches-for-the-controls-look-janky, the-figures-shake-in-flight]
code: [src/features/avatars/core/src/lib.rs, src/features/avatars/efb/part.tsx]
---

Figures show pilots where the rest of their crew are, but we turned them off by default because they looked too broken, and the Figures tab in Dual Input's app says so. Once the rest of this project is done, they go back on for everyone. This comes last.

In the code:

- In `src/features/avatars/core/src/lib.rs`, the four settings that start with `avatars.mine-` and `avatars.crew-` default to off. Make them default to on. They cover a pilot's own figure and the crew's, each inside the aircraft and on foot.
- In `src/features/avatars/efb/part.tsx`, remove `WorkInProgress`, the warning at the top of the tab, and correct the comments that say the switches start off.
- In `tools/bench/scenarios/avatars.ts`, the test "every figure starts hidden, and a switch turned on shows its own alone" expects them off, so change it, and the comment on `FIGURES_ON` with it.

Then bring the words about them up to date: [what the Figures tab shows](../decisions/what-does-the-figures-tab-show.md), and the pilots' page, `docs/pilots/figures.mdx`. That page also still has placeholders for three pictures from the sim, which were waiting for the figures' final look.
