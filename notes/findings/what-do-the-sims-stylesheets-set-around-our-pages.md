---
title: What do the sim's stylesheets set around our pages?
about: [sim/efb, sim/in-game-panels]
date: 2026-11-02
evidence: measured
seen_on: [MSFS 2024 SunRise 12.2.282174.999, fs-base-efb 0.1.10]
code: [src/packages/ui/src/kit.css, tools/lib/sim-css.ts, tools/lib/dev-pages.ts]
---

They style bare elements, such as every `p` or every `svg`, so a page of ours that sets nothing on those elements takes the sim's look for them. In the [EFB](../../parts/sim/efb.md), nearly every element gets `text-align: left`, `h2` gets a font of its own, and every `svg` fills its box. In an [in-game panel](../../parts/sim/in-game-panels.md), every `p` gets a size and color of its own. The sim's own pages load these stylesheets, and ours sit inside those pages, so the rules reach whatever we draw.

We read all of this through the sim's inspector, its debugger on 127.0.0.1:19999, on 2026-11-02, after three things in the sim looked wrong that the SDK's CoherentGT Debugger had drawn right.

## What each stylesheet sets

| Where | Stylesheet | What it sets on bare elements | What it did to us |
| --- | --- | --- | --- |
| The EFB's page | `efb_os/Assets/reset.css` | `text-align: left` on nearly every element, with `font-size: inherit` and the rest of a reset | The failure box's title and text drew off center: the box computed `text-align: center`, and the `p`s inside it `left` |
| The EFB's page | `efb_os/efb_os.css` | `h2` in 16px white Roboto-Bold, and every `svg` at `width: 100%; height: 100%` | The hands on the portrait drew too small and too high (see below) |
| An in-game panel's page | `/SCSS/common.css` | every `p` at the size `--fontSizeParagraph` gives, with `line-height: 1` and the sim's text color | The [banner](../../parts/efb-app/banner.md)'s lines drew at about twice their size: 24px under a 12px parent, on a 1,440-line screen |

Some of what this means:

- **A centered box centers nothing in the EFB** unless each child says so, since the reset gives the child its own `text-align` rather than letting it inherit.
- **A panel's `p` size follows the screen.** `--fontSizeParagraph` was 24px on a 1,440-line screen. `tools/lib/sim-css.ts` writes it as 18px, its size on a 1,080-line screen, which is that 24px scaled to the height (inferred, not read in the sim).
- **The `svg` rule beats an `svg`'s own `width` and `height` attributes.** In a box with no size of its own, the portrait's drawing of its hands took the box's size instead of its own (measured in the second session in the sim on 2026-11-02). Coherent GT has other trouble with `svg`, which [what Coherent GT gets wrong in SVG](what-does-coherent-gt-get-wrong-in-svg.md) covers.
- **The EFB's page holds 16 stylesheets**, its own and those its apps link, so an app shares its page's rules with every other app in the EFB.

## Why the debugger didn't show it

The SDK's CoherentGT Debugger runs our pages in a build of Coherent GT with no sim, and it loads none of the sim's stylesheets. That's why it could match the sim's EFB on nearly all of the CSS we tested ([how closely the debugger matches the sim](how-closely-does-the-sdks-coherentgt-debugger-match-the-sim.md)) and still draw the banner's lines and the failure box differently. The difference was never the engine; it was the rules around the page.

## What Dual Input does about it

- **The kit's reset answers each rule.** Our [kit](../../parts/efb-app/kit.md)'s reset reaches only what's inside our root, the element with the class `dualinput-ui`, and there it gives every element `text-align: inherit`, gives `p` and the headings the inherited font, size, weight, line height, and color, and gives every `svg` `width: auto` and `height: auto`, so it keeps the size its attributes give it (`src/packages/ui/src/kit.css`). Why the reset is scoped to our root is in [why the kit listens for mouse events and asks for the keyboard itself](../decisions/why-does-the-kit-listen-for-mouse-events-and-ask-for-the-keyboard-itself.md).
- **The dev loop loads the rules under our stylesheet.** `tools/lib/sim-css.ts` restates them: `EFB_RULES` for the EFB's page and `PANEL_RULES` for a panel's. Each page the dev loop runs in the debugger names the set it sits in (`tools/lib/dev-pages.ts`): the kit's and the EFB app's take the EFB's rules, and the banner's the panel's. The page's HTML puts them in a `style` ahead of our own stylesheet, as in the sim, so the debugger shows this kind of difference before anyone opens the sim. Pages that never run in the sim, such as the tray app's window, take none.
- **A new rule found in the sim goes in both places**: restated in `sim-css.ts`, and answered in `kit.css`. The comment atop `sim-css.ts` says so.

The same session found that Coherent GT draws no tooltip for a `title` attribute: a pilot resting the mouse on a tab saw none. That's the engine, not a stylesheet, and the tab bar has no tooltips today.
