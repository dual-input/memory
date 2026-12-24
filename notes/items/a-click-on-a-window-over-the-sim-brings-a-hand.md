---
title: A click on a window over the sim brings a hand
about: [figures/hands]
date: 2026-11-11
type: bug
status: new
code: [src/apps/core-helper/src/input/mouse.rs, src/apps/core-helper/src/input/windows_of.rs]
---

A click on another program's window, or on a popped-out display, lying over the sim's view brings the pilot's figure's hand toward whatever in the cockpit is behind it, for as long as the click. So does a click on the sim's own menus. In both cases, the crew sees the hand reach for a switch the pilot never touched.

The core helper, the small program that reads the mouse for the core, only checks that the sim's main window is in front and that the cursor is inside it (`crosses` in `src/apps/core-helper/src/input/mouse.rs`, and `place_if_in_front` in `windows_of.rs`). [Which presses bring a figure's hand?](../how-it-works/which-presses-bring-a-figures-hand.md#a-press-the-sims-window-didnt-get) has the rules.

## A window over the sim's view

A click on another window takes the focus from the sim, but at its press the sim still reads as in front, and only at its release does it not, so the press brings a hand ([seen in the Baron 58P on 2026-11-05](../findings/which-window-is-under-the-cursor.md#while-a-click-changes-the-window-in-front)). The release lets it go, since a left release always crosses, so the hand stays out only as long as the button is held.

**The fix:** at a press, check the window under the cursor, with `WindowFromPoint`, and let the press through only when it's the sim's main window itself. A popped-out display has the same class as the main window, `AceApp`, so the check has to compare the window and not its class.

We know the check wouldn't take clicks away from a pilot with Steam's overlay open. In two sessions in the sim on 2026-11-11, [a script read the window under the cursor and the window in front](../findings/which-window-is-under-the-cursor.md#with-steams-overlay-open) 5 times a second:

- With Steam's overlay open and the pilot clicking over the cockpit, all 34 reads gave the sim's own window. Steam draws its overlay inside the sim's window.
- With Discord and another program open too, the reads gave each of those while the cursor was over it, and 5 reads gave another program's window while the sim was still in front. That's the case the check is for.

So a click in Steam's overlay would still bring a hand, since the check can't tell it from a click on the cockpit.

## The sim's menus

The sim draws its menus inside its own window, so the helper can't tell a click on a menu from a click on the view, and the check above wouldn't help. In the Baron 58P on 2026-11-05, [a click on the top menu bar brought a hand](../findings/which-window-is-under-the-cursor.md#what-neither-check-can-tell) for as long as the click, about 1s each time, and then it let go. Earlier that day a hand stayed out over a minute with the camera menu open, which was either the focus fault fixed that day or a held press, unverified which, with no raw result kept. We don't know of a way to tell that a menu is open yet.
