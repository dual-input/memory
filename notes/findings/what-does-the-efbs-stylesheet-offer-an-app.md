---
title: What does the EFB's stylesheet offer an app?
about: [sim/efb]
date: 2026-10-24
evidence: read in files
seen_on: [fs-base-efb 0.1.10, fs-base-ui 0.1.10, a2a-aircraft-pa24 2.1.3, MSFS 2024 SDK 1.7.3]
---

A theme of `--efb-` variables, the Roboto fonts, and the styles for the EFB's own controls, such as its buttons, text boxes, and switches, all in one stylesheet, `efb_os.css`. An app that draws those controls the way the EFB does looks like the sim's own apps with no CSS of its own, but it gets the controls themselves only by bundling the SDK's EFB API.

We read this in the sim's files on our Steam install on 2026-10-24, with no sim running. The files are Asobo's and A2A's, so this note gives their names and figures, and copies nothing from them.

## Where it is

The [EFB](../../parts/sim/efb.md)'s page is `html_ui/efb_ui/efb_os/efb_ui.html` in the sim's package `fs-base-efb`, 0.1.10 when we read it, under `steamapps\common\Limitless\Packages`. Beside it are its stylesheet, `efb_os.css`, 3,280 lines long, and its fonts.

## The theme

`efb_os.css` defines 71 custom properties and reads them 691 times. The theme is the ones named `--efb-`, among them:

| Variable | Value |
| --- | --- |
| `--efb-primary-color` | `#00b4ff` |
| `--efb-button-primary-base` | `19, 144, 227` |
| `--efb-button-important-base` | `255, 222, 3` |
| `--efb-button-emergency-background` | `236, 64, 64` |
| `--efb-full-page-background` | `30, 40, 54` |
| `--efb-border-radius` | `0px` |
| `--efb-component-transition-delay` | `0.18s` |

Most colors are bare RGB triplets, which a rule wraps in `rgba()` with an alpha of its own. That's the same form our kit's colors take, since Coherent GT, the sim's browser engine, drops the `rgb()` with spaces that Tailwind 3 writes ([how much of Tailwind 3's output Coherent GT keeps](how-much-of-tailwind-3s-output-does-coherent-gt-keep.md)).

## How it sizes itself

Every size is written for a page 516 by 716 and scaled to the EFB's real size: a length is multiplied by the page's width, `--panel-width`, over the base width, `--base-width`, which defaults to 516. Its 67 `@media` rules switch on a height of 716, a width of 516, and landscape. So the EFB's own controls grow and shrink with the tablet, as Dual Input's app does through zoom instead ([why the EFB app scales with zoom](../decisions/why-does-the-efb-app-scale-with-zoom.md), and [what size an EFB app's page is](what-size-is-an-efb-apps-page.md)).

## Its fonts

23 `@font-face` rules declare Roboto and Roboto Mono from TTF files in the package, with one family name for each weight, such as `Roboto-Regular`, `Roboto-Medium`, `Roboto-Bold`, and `RobotoMono-Regular`. For Japanese, Chinese, and Korean, its text falls back to Meiryo UI, Noto Sans SC, and Malgun. Any app in the EFB can name those families, since font names are shared by the whole page. Which font files a page in the sim can load at all is in [which font files the sim's pages load](which-font-files-do-the-sims-pages-load.md).

## The controls it styles

Its rules style the EFB's own controls by class: notifications, with 48 rules, tooltips, the status bar, buttons, text boxes, sliders, paging, circular progress, tabs, dropdowns, steppers, panels, tags, the dock, search, switches, scroll bars, text areas, accordions, timers, lists, and progress bars.

What it draws with shows what Coherent GT can draw: custom properties with fallbacks, `calc()` around `var()`, flexbox, grid with `grid-gap`, and media queries on size and orientation. It uses no `hsl()`, `oklch()`, `color-mix()`, `rem`, `vh`, `@supports`, or `@keyframes`, so it says nothing about those.

## How an app gets the controls

The stylesheet only styles classes; the controls that put them out come from code an app bundles. The SDK ships them as the EFB API, in its samples' `PackageSources\efb_api` folder, which an app installs with `npm install` ([the EFB API](https://docs.flightsimulator.com/msfs2024/retail/programming-apis/efb/electronic-flight-bag-api/)). No npm package publishes it, and our SDK 1.7.3 install had no samples. A2A's tablet app for the PA-24 does this: it defines `_Button`, `_AbstractButton`, `_DropdownButton`, `_IconButton`, and more, and puts out the `abstract-button` class `efb_os.css` styles (read in a2a-aircraft-pa24 2.1.3, `A2ATabletAppComanche250.js`).

The controls draw with the MSFS Avionics Framework, the sim's own library for its glass cockpits and tablet apps, so an app on them draws with the framework too.

## The menus' and panels' theme

The sim's menus and [in-game panels](../../parts/sim/in-game-panels.md) have a theme of their own: 201 custom properties in `html_ui/SCSS/common.css` of the package `fs-base-ui` 0.1.10, such as `--color-yellow` at `#FFD300`, `--primaryColor`, `--accentColor`, and `--filterBlur`. A panel's page loads that one, not `efb_os.css`, so the [banner](../../parts/efb-app/banner.md), which is a panel, gets neither the `--efb-` variables nor the EFB's controls' styles unless its page links `efb_os.css` itself, which no run has tried. What `common.css` sets on a panel's bare elements is in [what the sim's stylesheets set around our pages](what-do-the-sims-stylesheets-set-around-our-pages.md).

## What Dual Input took from it

Little. Our app and banner draw with a look of our own, through our [kit](../../parts/efb-app/kit.md), and use none of the EFB's controls ([why the apps look the way they do](../decisions/why-do-the-apps-look-the-way-they-do.md), and [why our screens draw with React and a kit of our own](../decisions/why-do-our-screens-draw-with-react-and-a-kit-of-our-own.md)). Our main color is `--efb-primary-color`'s hue, lightened.
