---
title: What does Reduce motion change?
about: [efb-app]
date: 2026-12-17
code: [src/packages/ui/palette/palette.ts, src/packages/ui/src/lib/root.tsx, src/packages/ui/src/lib/popup.ts, src/packages/ui/src/motion, src/packages/crew/src/heads/held.ts, src/platform/efb-shell/src/figure/choreography.ts, src/platform/efb-shell/src/settings/settings-page.tsx]
---

With Reduce motion on, the EFB app and the banner change from one state to the next at once, with no fades or slides, and the pilots' figures in the app move in a few held poses instead of easing. Spinners, the two rings that count down, the pilot's own scrolling, and a long checklist name sliding to its end still move. The figures in the cockpit aren't affected.

It's a switch in the Settings tab's Motion section, off at first. The core keeps it as the setting `app.reduce-motion` (`REDUCE_MOTION` in `src/platform/clients/src/lib.rs`), so it holds through a restart of the sim or the Dual Input service, and both the EFB app and the banner read it from the core's settings. Nothing turns it on by itself.

## What stops, and what stays

Every transition goes, fades included, and so do the waits that were there for a fade to finish, so nothing sits still waiting for a motion that no longer plays. A popup closes at once rather than playing its way out, the start card turns into the session card in one step, a banner card appears and goes in one step, and a number that would roll like a counter's wheel just changes.

Where a page would scroll by itself, as to Settings' update section or to show a guide whole, it jumps there. The session card's fold still follows the pilot's scroll, since that's the pilot's own hand, and jumps the rest of the way where it would glide. A banner card still follows a drag, and once let go it goes, or goes back to its place, at once.

What stays:

- **Loading spinners**, since a still spinner reads as stuck.
- **The Ready countdown's ring and take control's hold ring**, since each shows time running out.
- **The pilot's own scrolling**, its coasting after a flick included.
- **A checklist name too long for its row, sliding to its end** while pointed at, since a jump there would take the name's start away before it's read.

## How it's built

Turning it on sets `data-reduce-motion` on the kit's root (`Root` in `src/packages/ui/src/lib/root.tsx`). One rule in the kit's stylesheet, `reducedMotionRule` in `src/packages/ui/palette/palette.ts`, then sets `transition: none !important` and `animation: none !important` on everything inside the root, its `::before` and `::after` too. A stylesheet's `!important` beats an inline style, so this stops motion whether a class or a `style` asked for it. A component that moves only by CSS needs no check of its own.

What has to keep moving by CSS carries `data-moves`, which the rule skips: the kit's `Spinner`, the caret in the invite code's field, and the checklist's sliding name (`src/platform/efb-shell/src/session/checklist.tsx`).

The rule can't reach two things, so that code reads `reduceMotion` from `useRoot()` itself and goes straight to where the motion ends:

- **A wait for a transition to end**, such as a popup kept on screen through its way out (`usePresence` in `src/packages/ui/src/lib/popup.ts`), a change on a page played in three steps (`useMoment`, `useReveal`, and `Room` in `src/packages/ui/src/motion/moment.tsx`), the guide's farewell, and a banner card's way in and out (`src/platform/banner/src/stack.tsx`).
- **Motion a script draws a frame at a time**, such as a scroll the page does by itself (`src/packages/ui/src/motion/scroller.ts` and `scroll-page.tsx`), the card's fold gliding open, the differences list morphing between its two forms, and the figures.

The countdown's ring and the hold ring stay for that reason: a script redraws each one's arc every frame, since Coherent GT draws no dashed SVG stroke, and neither checks the switch.

Turning the switch on or off mid-motion starts nothing: `useMoment` keeps up with every change while it's on, so turning it off doesn't replay a change from before.

## The figures' held poses

The app draws three kinds of figure: the pilot's figure standing on home, the portrait on the name and color card, and the crew's heads. [How each is drawn](how-does-the-app-draw-and-move-the-pilots-figures.md) is another note. With Reduce motion on, each snaps between a few hand-drawn poses and holds each one.

**Looking around.** A head snaps to the nearest of a grid of directions, 25° apart for home's figure and the portrait and 24° for the heads, and holds it until the cursor is a fifth of a step past halfway to the next, so a cursor resting between two doesn't flip it back and forth (`snapLook` in `src/packages/crew/src/heads/held.ts`). Each look holds at least 250ms, so a cursor swept past doesn't run it through every direction.

**Home's figure** only follows the cursor and answers Host, the code field, and Join (`MOTIONS` in `src/platform/efb-shell/src/figure/choreography.ts`):

- It stands, hands on hips, and leans toward Host, the code field, or Join while the cursor or the focus is on one.
- It crouches from the press until our servers answer, for at least 120ms, so a quick answer still shows the crouch.
- If they accept, it cheers on the spot and holds that pose until the page turns to the session, 0.4s later rather than the usual 0.9s, since there's no leap off the page to wait for.
- If they refuse, it freezes in its crouch, drops its head, folds over, and then snaps straight back to standing.
- Its breathing, its shifting, and its impatient gestures go, since small gestures read as jitter in held poses.

Every pose holds at least 100ms, so it shows for two of the EFB's frames, and a pose that holds isn't drawn again.

**The portrait** snaps to its looks the same way. When the pilot picks another color, its startle is one held pose, up with its hands off the card's edge, for those same two frames.

**The crew's heads** in preflight do what they do with motion, in held poses: a head nods once, deeply, as its pilot readies, bobs between two poses over this pilot's Ready, and turns between two sides over Leave. The angles are wider than the eased ones, since a head that snaps there and back has no travel to show the motion by.

## Why it works this way

- **The EFB draws few frames.** The EFB's page drew 15 frames a second, half the rate of the sim's other pages, at the world map (measured on MSFS 2024 1.9.21, 2026-11-01, `experiments/areas/interface/results/p24-efb-scale-press-2026-11-01-16-49-26.txt`) and in a flight in the Baron 58P (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02, `experiments/areas/interface/results/p26-frame-rate-2026-11-02-17-14-21.txt`). A 120ms fade is then about two frames and reads as a glitch, and some pilots don't like transitions at any frame rate.
- **The poses are drawn by hand.** Poses picked out of the eased motion, at its even timing, read as the same animation at a low frame rate, so the held poses are posed on their own, with the eased motion's acting.
- **The leap off the page has no held version.** With two to four poses, the motion between them was lost: from the peak to the fall, the head went 4.1 of its own widths in one step, where it goes 1.2 at most in the poses that read well (computed from the poses, 2026-12-16). With a new pose on every frame, it read as slow, so the figure cheers on the spot instead. Getting up after a refusal moves the head 2.4 widths and does read as a cut, which we kept, since by then the pilot has moved on.
- **The cockpit's figures have their own switches**, on the Figures tab, so Reduce motion leaves them alone.

The switch passed a check in the sim's own engine: it took at once, stayed on through a restart of the core, nothing faded or slid in the app or on the banner, and the held poses showed at the EFB's frame rate with none stuck. Our servers answered six Hosts in 88ms to 165ms, so the crouch lasts about its 120ms least (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-12-17, in the C172).

Reduce motion once took part in the EFB app going black: the card's turn from Host to the session, with the transition that held its height gone, could set a height a pixel short on every render until React gave up. [That's fixed](../changes/2026-12-17-the-efb-app-went-black-in-preflight.md).

## Left open

- A switch for each kind of motion, which nobody has asked for.
- If our servers ever take long to answer Host, the figure could keep leaning while it waits and crouch only once the answer comes.

## History

- 2026-12-17: The portrait's startle at a new color held for three of the EFB's frames, which read as a jump, so it holds for two ([the change](../changes/2026-12-17-a-new-color-with-reduce-motion-on.md)).
