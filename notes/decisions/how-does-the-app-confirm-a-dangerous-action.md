---
title: How does the app confirm a dangerous action?
about: [efb-app/kit]
date: 2026-10-31
rests_on: []
code: [src/packages/ui/src/surfaces/confirm.tsx, src/packages/ui/src/surfaces/popover.tsx, src/packages/ui/src/lib/popup.ts]
---

With a short question in a small popup over the button, and one button to go ahead, such as "Restart the sim?" and Restart now. There's no explanation and no Cancel: a press anywhere else, or Escape, cancels. It guards restarting the sim, leaving a session someone else is in, Join, and deleting a recording.

## How it asks

A press on the button opens the kit's popover above it, pointing at it with an arrow, or below it where there's no room above. The popover holds the question and, at its far end, the action's own button. Join's has two answers, Set up only and then Join now, in the sim's own yellow for starting a flight. How Join works is in the docs, at [Start a flight together](https://docs.dualinput.app/pilots/start-a-flight-together).

While it asks, the button that opened it looks pressed in: a solid button softens to the tinted version of its color, and one tinted already fades to 60%, so the solid color belongs to the action's own button alone.

It's the kit's `Confirm` (`src/packages/ui/src/surfaces/confirm.tsx`), on the kit's `Popover`, so every screen that draws with the kit asks the same way, the profile extension's Delete checked among them.

## Why there's no explanation and no Cancel

A simmer knows what restarting the sim or leaving a session costs, so a sentence about it would only be read past. A press outside the popover or Escape already cancels (`useDismiss` in `src/packages/ui/src/lib/popup.ts`, which reads Escape by its key code, since in the EFB a key arrives with no `key`), so a Cancel button would be a second way to do nothing that takes room beside the one that matters.

Two things keep it from going ahead by accident:

- **The popover takes the focus as it opens**, so Enter can't press the button behind it again (`PopoverContent` in `src/packages/ui/src/surfaces/popover.tsx`).
- **A second press on the button shuts it** rather than confirming (`PopoverTrigger`), so a double click asks and then stops asking.

## What it guards

| Action | Where | Question |
| --- | --- | --- |
| Restart the sim for an add-on from another version | The window's [red box](what-does-the-efb-app-show-without-the-core.md) | "Restart the sim?" |
| Restart the sim to update, when Host or Join was refused for an older version | The start card | "Restart the sim?" |
| Install and restart | Settings, under a new version | "Restart the sim?" |
| Leave, once anyone else is in the session | The session card | "Leave the session?" |
| Join, which sets up the pilot flying's flight at the world map | The pilot flying's crew row | "Join James?" |
| Delete a recording | Settings | "Delete this recording?" |

## What doesn't ask

- **Leave with nobody else in the session**, since it leaves nobody behind.
- **Take over**, on the Traffic and ATC audio tabs' sharing card, which takes sharing from the pilot who has it at once. Any pilot can take it back the same way, and a crew settles a tussle over it by talking.
- **Taking control** asks nothing, since it's a held button: a click alone does nothing, and holding it for 0.35s takes control.
- **Reset checklist**, which unchecks every row of the preflight checklist.

We settled how it asks on 2026-10-29, and what it guards on 2026-10-29, 2026-10-30, and 2026-10-31.
