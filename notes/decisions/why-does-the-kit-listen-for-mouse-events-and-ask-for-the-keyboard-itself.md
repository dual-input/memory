---
title: Why does the kit listen for mouse events and ask for the keyboard itself?
about: [efb-app/kit]
date: 2026-11-02
rests_on: [what-does-an-efb-app-get-from-the-mouse-and-keyboard, how-often-does-the-efbs-page-draw, what-do-the-sims-stylesheets-set-around-our-pages, how-does-an-app-join-the-sims-efb]
code: [src/packages/ui/src/lib/press.ts, src/packages/ui/src/lib/field.ts, src/packages/ui/src/lib/sim.ts, src/packages/ui/src/kit.css, src/platform/efb-shell/src/register.ts]
---

Because that's how the sim's EFB delivers a pilot's input: it sends mouse events and no pointer events, and its own text box asks the sim for the keyboard, which ours does too, since we haven't seen what the sim does with keys typed into a field that doesn't ask. The [kit](../../parts/efb-app/kit.md) is built around what the EFB gives an app, and not what a current browser would. These are five rules it follows, each with what the EFB showed.

Most of it comes from p19, a test app of ours called `Dual Input P19`, installed as an EFB app. It ran at the world map of MSFS 2024 on 2026-10-25 (`experiments/areas/interface/results/p19-efb-input-2026-10-25-12-22-00.txt` and `-12-28-43.txt`).

## Mouse events, never pointer events

The kit listens for `mousedown`, `mouseup`, and `click`, so in React it uses `onMouseDown` and never `onPointerDown`. In the EFB's page, `PointerEvent` doesn't exist, and a click on a box came as `mousedown`, `mouseup`, and `click`. No touch events came either, though `TouchEvent` exists there. Hover works: a box under the mouse took its `:hover` color.

Two more things in the kit follow from how the EFB handles the mouse:

- **A press shows for at least 134ms.** The EFB's page draws only 15 frames a second at the world map, so a quick click's down and up often land between two frames and `:active` never shows (measured on MSFS 2024 1.9.21, 2026-11-01, `experiments/areas/interface/results/p24-efb-scale-press-2026-11-01-16-49-26.txt`). So the kit marks the pressed element with `data-pressed` for as long as the mouse holds it, and for two of those frames at least (`showPress` in `press.ts`).
- **Whatever is inside a button takes no mouse events** (`pointer-events: none` in `kit.css`), so a press and its release land on the same element however the cursor moves between them. In the sim, a click was lost when the cursor crossed from one child of a row to another.

## Keys by `keyCode`

The kit reads which key was pressed from `keyCode`, such as 27 for Escape and 13 for Enter, and never from `key`. In the EFB, `key` came as null. A key carried `keyCode` and `charCode` instead, so A came as `keyCode` 65 on `keydown` and 97 on `keypress`.

## A text field asks the sim for its keyboard

A text field does what the EFB's own text box does (read in MSFS 2024's `efb_os.js`, the text box's `onmousedown` and `onFocusIn`), as Fenix's EFB app does too (read in fnx-aircraft-320 2.4.0.4720). Pressing the field cancels the mouse press, and the field focuses itself. When it gets the focus, it sends the sim `FOCUS_INPUT_FIELD`, and when it loses the focus, `UNFOCUS_INPUT_FIELD` (`useField` in `field.ts`, which calls `sim.ts`).

In p19, a plain field took typing without asking, but we didn't watch whether the sim also acted on those keys, so the field asks to be safe. In p23, a React field that asks this way took the letters a, b, c, in order (MSFS 2024 1.9.21, 2026-11-01, `experiments/areas/interface/results/p23-page-frameworks-efb-2026-11-01-14-44-45.txt`).

While a field holds the keyboard, the pilot's keys don't reach the sim, so the kit makes sure the keyboard always goes back:

- the field gives it back when it loses the focus and when it leaves the page;
- a press outside the EFB's view takes the focus from it;
- a field left alone for 60 seconds with no key pressed gives it back by itself;
- and `window.DUALINPUT_UI_RELEASE_KEYBOARD()` gives it back from anywhere.

Text the sim types into the field itself, through `SetInputTextFromOS`, is passed to the field as if typed. No test has seen the sim send it yet. Outside the sim, as in the profile extension's panel in VS Code, there's no `Coherent` object, so the field doesn't cancel the press and doesn't let go after a minute.

## A reset of our own, scoped to our root

A reset is the CSS that clears each browser's default styles before a page's own styles apply. The kit has its own, which reaches only what's inside our root, the element with the class `dualinput-ui` (`kit.css`). Tailwind's reset styles every element in the page, and our app shares the EFB's page with the EFB itself and its other apps, so it would have restyled them all. But some reset is needed: in p19, our test page without Tailwind's reset drew no borders, since the reset is what sets `border-style`.

The reset also undoes what the sim's own stylesheets set on bare elements around our pages. The EFB gives nearly every element `text-align: left`, the panels give every `p` its own size and color, and the EFB gives `h2` its own font, so inside our root those inherit from their parent instead (read through the sim's inspector on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02).

## The app links its own stylesheet

The EFB loads no app's stylesheet, so each app adds its own link when it's installed, as Working Title's CIVA app does through the EFB API's `loadCss` (read in MSFS 2024's `WTCivaApp.js`). In p19's run without a link, everything drew unstyled. Our app adds a link to its own `.css` file when the EFB installs it, unless one is there already (`_install` in `src/platform/efb-shell/src/register.ts`).

## Left open

Whether the sim also acts on keys typed into a field that didn't ask for the keyboard. p19 saw the keys reach the field, but didn't watch the sim.

## History

- 2026-11-02: The reset left the sim's own stylesheets' `text-align`, `p` sizes and colors, and `h2` font in place, so the banner's lines drew at about twice their size and a centered box's lines didn't center.
- 2026-11-01: A press showed only through `:active`, eased over 150ms, so a quick click often showed none, and what a button held took the mouse too, so a click was lost when the cursor crossed between them.
