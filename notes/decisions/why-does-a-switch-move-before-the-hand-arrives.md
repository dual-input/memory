---
title: Why does a switch move before the figure's hand gets there?
about: [figures/hands]
date: 2026-10-17
rests_on: []
code: [src/features/avatars/routines/src/ease.rs, src/features/avatars/core/src/crew.rs, src/features/avatars/core/src/hands.rs]
---

Because a cockpit change mustn't wait on the figures. Each PC applies a change to the cockpit as soon as it arrives, and the figure's hand gets there about 0.15s later, the time its reach takes. Holding the change until the hand lands would make syncing the cockpit depend on the figures, and we keep each feature of Dual Input apart, so that removing one leaves the others whole. We decided this on 2026-10-17.

[Hands](../../parts/figures/hands.md) are the part of a pilot's figure that shows the crew what they do in the cockpit. A change to the cockpit, such as a switch flipped, reaches the other PCs on its own, as [How does a change reach the other cockpits?](../how-it-works/how-does-a-change-reach-the-other-cockpits.md) describes. The pilot's figure reaches for it through their pose, a separate message that says where each of their figure's hands is going ([What does a pilot's PC send for their figure?](../how-it-works/what-does-a-pilots-pc-send-for-their-figure.md)).

## What we chose it over

**Holding the change for the hand.** The other PC would keep the switch where it was until the figure's hand touched it, so the two would look like cause and effect. But the sync of the cockpit would then wait on the figures' messages, and a cockpit that only syncs while the figures work is one where removing the figures breaks something else. So the hand is drawn as close behind the change as it can be, and nothing in the cockpit waits for it.

## Why the gap stays small

Each PC also draws a pose the moment it arrives, rather than holding poses back to smooth them, and doesn't line them up with the sender's clock ([Why does each PC draw every figure itself?](why-does-each-pc-draw-every-figure-itself.md)). So the hand starts out as soon as it can, and the only gap left is its reach. A hand reaching out gets 95% of the way in 0.15s (`SPRING` in `src/features/avatars/routines/src/ease.rs`). That's the reach time our test figure ran with in the iniBuilds A350 on 2026-10-04, on MSFS 2024, from settings our test pilot tuned by eye ([how quickly a hand should come and go](../findings/which-hand-habits-looked-right-to-a-pilot.md#how-quickly-a-hand-should-come-and-go)).

The pilot's own hand behaves the same way. The sim acts on a click at once, so the figure's hand leaves the yoke at once too, rather than waiting for the other hand to take the yoke first. When it waited, the hand got to its switch after the switch had moved, as our test pilot saw in the Baron 58P, parked, on 2026-10-03 ([Why do the hands follow a pilot's habits?](why-do-the-hands-follow-a-pilots-habits.md)).

## What it means today

- **After a click,** the switch moves on the other PCs first, and the hand lands about 0.15s after it.
- **After a change made with no click,** from a home cockpit's switch or a key, the gap is larger. The pilot's PC waits 100ms to see whether the change came alone before it sends the hand out, so by arithmetic the hand lands about 0.25s after the switch moves ([Why does a change without a click bring the hand only after 100ms?](why-does-a-change-without-a-click-bring-the-hand-only-after-100ms.md)).
- **The figures being off changes nothing for the cockpit.** They start switched off for now, and the cockpit syncs the same either way.
- **A slower reach would widen the gap.** [Reaches for the controls look janky](../items/reaches-for-the-controls-look-janky.md) may change how the hand moves, and whatever it changes, the switch still won't wait.
