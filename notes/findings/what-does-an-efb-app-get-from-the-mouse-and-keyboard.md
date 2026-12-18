---
title: What does an EFB app get from the mouse and keyboard?
about: [sim/efb]
date: 2026-11-02
evidence: measured
seen_on: ["MSFS 2024, version not recorded, on 2026-10-25", MSFS 2024 1.9.21, MSFS 2024 SunRise 12.2.282174.999, Black Square Baron 58P on 2026-11-02]
code: [src/packages/ui/src/lib/press.ts, src/packages/ui/src/lib/field.ts, src/packages/ui/src/lib/sim.ts]
---

Inside an EFB app, a pilot's clicks, wheel, hover, focus, and typing all reach the app's elements, as mouse and keyboard events only: there are no pointer events and no touch events, and a key comes with `keyCode` and `charCode` but no `key`. A page put over the EFB from outside an app gets the mouse's moves and wheel but none of its presses.

Most of it comes from p19, a test app of ours, `Dual Input P19`, which a pilot clicked, scrolled, and typed into at Free flight's world map of MSFS 2024 on 2026-10-25.

## What arrives inside an app

| The pilot | What arrived |
| --- | --- |
| Clicks a box | `mousedown`, `mouseup`, and `click` on the box |
| Turns the wheel over a list with `overflow-y: auto` | `wheel` events, and the list scrolled 648px |
| Rests the mouse on a box | Its `:hover` style: the background read `rgb(42, 134, 182)`, its `:hover` color |
| Clicks a plain `input` and types abc | `focus`, then `keydown`, `keypress`, `beforeinput`, and `input` for each key, and the field held "abc", with no call to the sim |
| Clicks an `input` that asks the sim for the keyboard, and types abc | The same, with `FOCUS_INPUT_FIELD` sent on focus and `UNFOCUS_INPUT_FIELD` on blur |
| Clicks a box in a frame served from 127.0.0.1 | `mousedown`, `mouseup`, and `click` in the frame |
| Clicks the frame's `input` and types abc | "abc" in the frame, once the frame had posted `FOCUS` to the app and the app had asked the sim for the keyboard |

- **No pointer or touch events.** `PointerEvent` is undefined in the EFB's page. `TouchEvent` exists and `ontouchstart` is there, but no touch event came.
- **Keys carry `keyCode` and `charCode`.** `key` and `code` are null, so A comes as `keyCode` 65 on `keydown`, and 97 on `keypress`, with `charCode` 97.
- **A press lands where the page lays it out.** On a page scaled with CSS `zoom`, `elementFromPoint` at an element's rect times the zoom found the element itself, a switch, a select, a field, and a slider each, and at the rect alone found something else or nothing. A mouse event's position reads in the window's pixels (measured on MSFS 2024 1.9.21, 2026-11-01).
- **The EFB's status bar lets presses through** to the page below it, except on its notifications, 25px by 15px ([what size an EFB app's page is](what-size-is-an-efb-apps-page.md)).
- **Mouse events come on a 33ms grid**, while the EFB's page draws only every 66.7ms, so a quick click's down and up often fall in one frame. [How often the EFB's page draws](how-often-does-the-efbs-page-draw.md) has what that does to a press.

## The sim's keyboard and a text field

The EFB's own text box cancels the mouse press, focuses its input itself, and asks the sim for the keyboard with `Coherent.trigger("FOCUS_INPUT_FIELD", {...})`, an object with a title, a description, a default text, `is_numeric`, and `is_efb`, and lets go with `UNFOCUS_INPUT_FIELD` (read in MSFS 2024's `efb_os.js`, the text box's `onmousedown` and `onFocusIn`). Fenix's EFB app does the same, and its frame from 127.0.0.1, which has no `Coherent` of its own, posts to the app, which calls the trigger's five-argument form, a name and four more (read in fnx-aircraft-320 2.4.0.4720, `FenixSimEfbApp.js`). p19's frame did that too.

- **A plain field took typing without asking,** but nobody watched whether the sim also acted on those keys, as camera moves or key commands.
- **A field that holds the sim's keyboard gives it back on Tab:** in Dual Input's own app, with its code field focused, Tab sent the keys back to the sim, which moved the camera, and on Tab again the field still held what it had (seen on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02, in the Black Square Baron 58P).
- **`SetInputTextFromOS`**, through which the sim can type text into a field, never came in any run.

## A page put over the EFB from outside an app

p19's first run appended a panel to the EFB's page from outside, over the app area. The mouse's moves and wheel reached it, but every `mousedown` and `click` landed on the EFB's own app tiles beneath, so no field took the focus and the keys went to `BODY` (`experiments/areas/interface/results/p19-efb-input-2026-10-25-11-59-33.txt`). So a page has to be an app's view, which the EFB lays out, to take a pilot's presses.

## In Dual Input's own app

In the first session of the whole app and banner in the sim, a click on a control half under the fade at the foot of a scrolled page landed, with the tablet turned to landscape, since no page scrolled in portrait (seen on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02, in the Baron 58P). 17 real presses on a page of ours under `zoom`, 9 of them on buttons, each arrived as a click (measured on MSFS 2024 1.9.21, 2026-11-01, `p24-efb-scale-press-2026-11-01-16-49-26.txt`).

[Why the kit listens for mouse events and asks for the keyboard itself](../decisions/why-does-the-kit-listen-for-mouse-events-and-ask-for-the-keyboard-itself.md) has the rules our kit of components follows from this. Which font files load inside an app is [a note of its own](which-font-files-do-the-sims-pages-load.md).

## Left open

- Whether the sim also acts on keys typed into a field that didn't ask for the keyboard.
- How long a pilot's hand takes to reach the page's event, which the page can't see.

## Where to check

In `experiments/areas/interface/results/`:

- every step inside an app, with the triggers each field sent: `p19-efb-input-2026-10-25-12-28-43.txt`, and the run before it, unstyled, `p19-efb-input-2026-10-25-12-22-00.txt`
- the panel from outside an app: `p19-efb-input-2026-10-25-11-59-33.txt`
- hit tests under `zoom`: `p24-efb-scale-efb-2026-11-01-16-27-54.txt` and `p24-efb-scale-efb-2026-11-01-16-32-51.txt`
- real presses under `zoom`, and the 33ms grid: `p24-efb-scale-press-2026-11-01-16-49-26.txt`
