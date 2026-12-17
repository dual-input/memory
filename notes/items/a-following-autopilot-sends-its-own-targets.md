---
title: A following autopilot sends its own vertical speed target
about: [sync/engine/readings, sim/autopilot, aircraft/baron-58p]
date: 2026-11-17
type: bug
status: later
---

When the pilot flying turns on the autopilot's vertical speed mode, Dual Input turns it on in the other cockpit too. The autopilot there can then choose a climb or descent rate of its own. Dual Input takes that for a change its pilot made and sends it back, so the pilot flying's autopilot gets a target nobody chose.

We saw this in the recordings of a two-pilot flight in the [Baron 58P](../../parts/aircraft/baron-58p.md) on 2026-11-11. The mode came on twice in the following aircraft, about 8 seconds apart. Its autopilot set its target to 100 feet per minute the first time and 400 the second, probably from its own climb rate, though we haven't confirmed that. Its altitude preselector, a separate instrument called the KAS 297B, armed the same values. All of it was sent to the pilot flying, and their target became 400.

The second time, the pilot flying had just gone back to altitude hold, and [another fault](../changes/2026-11-19-writes-that-read-the-cockpit-wait-their-turn.md), fixed on 2026-11-19, turned vertical speed mode on again in the following aircraft. The first time needed no other fault, so that fix doesn't cover this bug.

[`ignore`](../how-it-works/how-does-ignore-work.md), the profile setting for side effects, doesn't help here. It only stops events, such as button presses. It was assumed that a value wouldn't need it, because both aircraft would arrive at the same one. Here each autopilot works out its own.

On 2026-11-17 we decided to leave this as a known limit of the first version. The entries are `ap_vertical_speed` and `kas_armed_vs` in the Baron's profile. The tests' copy of it is `tools/test-profiles/aircraft/bksq-baronpro.yaml`, and the published one is in a repository of its own, `dual-input/profiles`. [What happens to the 58P's autopilot while it follows?](../findings/what-happens-to-the-58ps-autopilot-while-it-follows.md) covers what else a following autopilot does.
