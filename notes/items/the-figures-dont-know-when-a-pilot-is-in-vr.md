---
title: The figures don't know when a pilot is in VR
about: [figures/hands]
date: 2026-10-25
type: question
status: later
needs: [sim]
code: [src/features/avatars/core/src/mouse.rs, src/features/avatars/core/src/ray.rs, src/apps/core-helper/src/input/windows_of.rs]
---

Dual Input can't tell that a pilot is flying in VR, so it treats their clicks as it treats a mouse on a screen, and their figure's hand may go to the wrong place. Nobody has tried a click in VR yet, so we don't know how wrong.

A figure's hand goes where the line from the pilot's camera through the cursor's place in the sim's window meets Dual Input's copy of the aircraft's 3D model ([How does Dual Input find the spot a pilot clicked?](../how-it-works/how-does-dual-input-find-the-spot-a-pilot-clicked.md)). The core helper, the small program that reads the mouse for the core, gives that place from the cursor in the sim's main window (`place_if_in_front` in `src/apps/core-helper/src/input/windows_of.rs`). In VR, the pilot aims with a controller or a pointer in the headset, and whether the cursor on the PC's screen then sits where they aimed, or anywhere that line could use, is unknown. Nothing in the code looks for VR.

Our first design for the hands said a click in VR brings no hand, but nothing can keep to that until Dual Input can tell. On 2026-10-25 we kept it a known limit for v1, since no headset was at hand to settle it. It's in [What are the figures' known limits?](../how-it-works/what-are-the-figures-known-limits.md#clicks-that-arent-in-the-cockpit).

**To answer, with a headset in the sim:**

- What tells a program that the sim is in VR, from SimConnect or from inside the sim. ChasePlane, a camera add-on, reads `globalVars.vrMode` in [the toolbar's page](../findings/how-does-an-add-on-get-a-script-into-the-toolbars-page.md), which is a place to start.
- Where the cursor's place and the camera read when the pilot clicks a switch in VR. If the line from them lands on the switch, VR may need nothing more than the check; if not, a click in VR should bring no hand.

A control moved by hardware or a key doesn't depend on the cursor, so in VR it should still bring the hand to the spot the profile gives ([How does a profile place the figures?](../how-it-works/how-does-a-profile-place-the-figures.md#where-a-control-is), and [When does a change without a click bring the hand?](../how-it-works/when-does-a-change-without-a-click-bring-the-hand.md)). That needs checking in VR too.
