---
title: What CSS does Coherent GT keep?
about: [sim/coherent-gt]
date: 2026-11-01
evidence: measured
seen_on: [MSFS 2024 Steam build 26058316, the SDK's CoherentGT Debugger]
code: [tools/lib/css.ts]
---

Most older CSS, flexbox and grid among it, and little of what's newer: it keeps 304 of the 554 properties that Chromium 152, a current browser, keeps. `gap`, `inset`, `aspect-ratio`, `min()`, `:is()`, `@layer`, and `oklch()` all do nothing. The tables below list what we tried.

[Coherent GT](../../parts/sim/coherent-gt.md) is the browser engine the sim draws its [pages](../../parts/sim/pages.md) with: the menu, the toolbar, the EFB (the tablet in the cockpit), the in-game panels, and the cockpit's own displays.

**It drops what it can't read without an error.** A declaration it can't parse is gone, and so is a whole rule when it can't parse the rule's selector or at-rule. The same page looks right in a browser, so the only sign is a wrong layout in the sim. [The Coherent GT check](../how-it-works/what-does-the-coherent-gt-check-catch.md) fails our build on CSS that isn't on the kept side here.

## What to write instead

| Instead of | Write |
| --- | --- |
| `gap` in a grid | `grid-gap` |
| `gap` in a flex row | Margins between the items, with `* + *` or `:not(:first-child)` |
| `inset: 0` | `top`, `right`, `bottom`, and `left` |
| `padding-inline`, `margin-block`, and other logical properties | The physical ones, such as `padding-left` and `margin-top` |
| `aspect-ratio` | A width and a height. `-webkit-aspect-ratio` parses, but we never tried laying one out |
| `position: sticky` | `position: -webkit-sticky`, which pins [a pixel or two low](where-does-coherent-gt-lay-out-a-page-unlike-a-browser.md) |
| `justify-content: end` | `flex-end` |
| `min()`, `max()`, `clamp()` | `min-width`, `max-width`, and the same for heights |
| `dvh`, `svh` | `vh` |
| `overflow: clip` | `overflow: hidden` |
| `rgb(1 2 3 / 50%)`, `oklch()`, `color-mix()` | Hex, or `rgba(1, 2, 3, 0.5)`. For a color in a variable, `rgba(var(--t), 0.5)` with `--t: 1, 2, 3` |
| `opacity: 50%` | `opacity: 0.5` |
| `translate`, `scale`, `rotate` | `transform` |
| `:is()`, `:where()` | Each selector written out, or `:-webkit-any()`. Our build unwraps the `:is()` Tailwind writes (`tools/lib/css.ts`) |
| `:has()` | A class set from code |
| `:focus-visible` | `:focus` |
| `user-select`, `appearance`, `mask-image`, `clip-path`, `background-clip: text` | The same with `-webkit-` in front |
| `line-clamp` | `-webkit-line-clamp` |
| `text-underline-offset`, `text-decoration-thickness` | A border on an inline element, as our links have (`src/packages/ui/src/controls/link.tsx`) |
| `scrollbar-width`, `scrollbar-color` | `::-webkit-scrollbar` |
| `@media (width >= 600px)` | `@media (min-width: 600px)` |
| `conic-gradient()` | An SVG path with an arc (`src/packages/crew/src/ready.tsx`) |
| `@starting-style` | Draw the first state, then change it two frames later (`src/platform/efb-shell/src/session/guide.tsx`) |

## What it keeps and drops

"Kept" means the engine holds the declaration and, where we laid it out, puts the boxes where Chromium does. It doesn't mean it paints the same.

| | Kept | Dropped |
| --- | --- | --- |
| Colors | Hex of 3 to 8 digits; named colors, `transparent`, `currentcolor`; `rgb()`, `rgba()`, `hsl()`, and `hsla()` with commas and a bare number for the hue; `color()`; a custom property holding a color, or an RGB triplet read as `rgba(var(--t), 0.5)` | `rgb()` and `hsl()` with spaces, a hue in `deg`, an alpha as a percent, `oklch()`, `oklab()`, `lab()`, `lch()`, `hwb()`, `color-mix()`, `alpha()`, relative colors, `light-dark()`, the system colors `Canvas` and `CanvasText` |
| Spacing | `grid-gap`, `grid-row-gap`, and `grid-column-gap` in a grid; margins between flex items, with `* + *` or `:not(:first-child)` | `gap`, `row-gap`, and `column-gap`, in a grid and in a flex row, though `CSS.supports` says yes to `column-gap` |
| Flexbox | Wrapping, `order`, reversed directions, `justify-content` with `flex-start`, `flex-end`, `center`, `space-between`, `space-around`, and `space-evenly`, `align-items`, `align-self`, `align-content`, `flex` and its parts, `-webkit-box` | `justify-content: end`, which parses and packs at the start; `flex` and `flex-basis` with `content`, `min-content`, `max-content`, or `fit-content` |
| Grid | Tracks with `repeat()`, `auto-fill`, `auto-fit`, `minmax()`, `fit-content()`, and named lines; `grid-template-areas`; `grid-auto-flow: dense`; spans and negative lines; `place-items`, `place-self`, `place-content`, `justify-items`, `justify-self` | `subgrid` |
| Layout | Floats; `position`, but `sticky` only as `-webkit-sticky`; `inline-block`; `columns`; `writing-mode`; `direction`; `box-sizing`; widths of `fit-content`, `max-content`, `min-content`, and `-webkit-fill-available` | `inset` and every other logical property, such as `padding-inline` and `margin-block`; `aspect-ratio`; `display: contents`, which parses but computes as `inline`; `display: flow-root` and `ruby`; `overflow: clip`; `contain`, `content-visibility`; container queries; anchor positioning |
| Values | `calc()`, nested too; custom properties with nested fallbacks; `initial`, `inherit`, `unset`, `revert`; `!important`; `px`, `em`, `rem` at 16px, `ex`, `ch`, `%`, `vw`, `vh`, `vmin`, `vmax`, and the absolute lengths but `Q`; `deg`, `grad`, `rad`, `turn`; `s`, `ms`; `fr` | `min()`, `max()`, `clamp()`, and every other math function; `env()`; `revert-layer`; `stretch`; the newer viewport units, such as `dvh` and `svh`; container units; `lh`, `rlh`, `cap`, `ic`; the root font units but `rem` |
| At-rules | `@media` with `min-` and `max-` features, `@supports` but its `selector()`, `@keyframes`, `@-webkit-keyframes`, `@font-face`, `@import`, `@namespace`, `@page` | `@layer`, `@property`, `@container`, `@scope`, `@starting-style`, `@counter-style`, `@font-feature-values`, `@font-palette-values`, `@position-try`, `@view-transition`, `@supports selector()`, nesting, media range syntax, `not` and `or` inside a media condition, `calc()` in a media query, and `@import` with `layer()` or `supports()`, which is held but never applies |
| Selectors | Attribute selectors; the combinators; `:not()` with lists and complex selectors; `:nth-child()` with `of`; `:-webkit-any()`; `:hover`, `:focus`, `:focus-within`, `:checked`, `:disabled`, `:empty`, `:placeholder-shown`, `:dir()`, `:lang()`; `::before`, `::after`, `::placeholder`, `::selection`, `::first-letter`, `::-webkit-scrollbar`; and [more below](#more-selectors-it-keeps) | `:is()`, `:where()`, `:has()`, `:focus-visible`, `:modal`, `:popover-open`, `:user-valid`, `:user-invalid`, `::marker`, `::backdrop`, `::part()`, `::file-selector-button`, a top-level `&` |
| Effects | `border-radius`; `box-shadow`; `opacity` as a number; `filter` with every filter function; linear and radial gradients, their repeating forms, and `-webkit-gradient()`; `mix-blend-mode`; `transform` with every function, 3D too; `transition` and `animation` with `cubic-bezier()` and `steps()` | `backdrop-filter`, with or without `-webkit-`, conic gradients, the `translate`, `scale`, and `rotate` properties, `opacity` as a percent, `linear()` easing, `transition-behavior` |
| Text | The `font` shorthand, `font-variant-numeric`, `font-feature-settings`, `letter-spacing`, `text-overflow: ellipsis`, `-webkit-line-clamp`, `counter()` and `attr()` in `content` | `text-wrap`, `line-clamp`, `text-underline-offset`, `text-decoration-thickness`, `text-decoration` with a style or a color, `overflow-wrap: anywhere`, `white-space: break-spaces` and the newer `white-space` values, `font-size: xxx-large`, `font-variation-settings`, `font-palette` |
| Forms and interaction | `cursor`, `object-fit`, `will-change` | `accent-color`, `caret-color`, `field-sizing`, the values of `touch-action`, `scrollbar-width`, `scrollbar-color`, `scrollbar-gutter`, `overscroll-behavior`, `scroll-behavior`, the `scroll-snap-` properties, `color-scheme` |
| Only with `-webkit-` | `-webkit-user-select`, `-webkit-appearance`, `-webkit-aspect-ratio`, `-webkit-backface-visibility`, `-webkit-hyphens`, the `-webkit-mask-` properties, `-webkit-clip-path` with a shape, `-webkit-background-clip: text`, `-webkit-image-set()`, `-webkit-cross-fade()`, `-webkit-text-decoration-color`, `-webkit-text-decoration-line`, `-webkit-text-decoration-style`, and the others starred [below](#every-property-it-drops) | The same without the prefix, and `clip-path` with any shape or box, though `clip-path` itself parses |

**Three things parse and then do nothing,** so neither the inspector nor `CSS.supports` gives them away: `column-gap`, `justify-content: end`, and `display: contents`.

**Tailwind 4 draws nothing here,** since its output sits in `@layer`s with its colors in `oklch()`. Tailwind 3 mostly works ([how much of it](how-much-of-tailwind-3s-output-does-coherent-gt-keep.md)).

### Media queries

A rule behind a hover or pointer query applies as it would on a touch screen, while the `:hover` selector works as usual.

| | |
| --- | --- |
| Match | `screen`, `(hover: none)`, `(prefers-reduced-motion: no-preference)`, `(color-gamut: srgb)`, `(inverted-colors: none)`, `(grid: 0)`, `(-webkit-device-pixel-ratio: 1)` |
| Parse, but don't match | `print`, `speech`, `(hover: hover)`, `(any-hover: hover)`, `(pointer: fine)`, `(pointer: none)`, `(any-pointer: fine)`, `(prefers-reduced-motion: reduce)`, `(color)`, `(min-color: 1)`, `(color-index)`, `(monochrome)`, `(resolution: 1dppx)` |
| Work by the page's size | `width`, `height`, `aspect-ratio`, and `orientation`, with `min-` and `max-` where they take one |
| Don't parse | `prefers-color-scheme`, `prefers-contrast`, `prefers-reduced-transparency`, `prefers-reduced-data`, `forced-colors`, `scripting`, `dynamic-range`, `video-dynamic-range`, `update`, `overflow-block`, `overflow-inline`, `scan`, `display-mode`, ranges such as `(width >= 1px)`, `(not (…))`, `(…) or (…)`, `calc()`, and a resolution in `x` |

The SDK's debugger answers the hover and pointer ones as a PC with a mouse does ([how closely it matches the sim](how-closely-does-the-sdks-coherentgt-debugger-match-the-sim.md)).

### More selectors it keeps

`:active`, `:any-link`, `:link`, `:visited`, `:default`, `:defined`, `:enabled`, `:first-child`, `:last-child`, `:only-child`, `:first-of-type`, `:last-of-type`, `:only-of-type`, `:nth-last-child()`, `:nth-of-type()`, `:nth-last-of-type()`, `:in-range`, `:out-of-range`, `:indeterminate`, `:valid`, `:invalid`, `:optional`, `:required`, `:read-only`, `:read-write`, `:root`, `:scope`, `:target`, `:host`, `:matches()`, `:-webkit-autofill`, `::first-line`, `::slotted()`, `::-webkit-input-placeholder`, `::-webkit-slider-thumb`, `::-webkit-slider-runnable-track`, `::-webkit-progress-bar`, `::-webkit-progress-value`, `::-webkit-progress-inner-value`.

## Every property it drops

These are the 250 properties Chromium 152 keeps and Coherent GT doesn't. A star marks one it keeps with `-webkit-` in front.

- **A:** `accent-color`, `anchor-name`, `anchor-scope`, `animation-composition`, `animation-range`, `animation-range-end`, `animation-range-start`, `animation-timeline`, `animation-trigger`, `appearance`\*, `aspect-ratio`\*
- **B:** `backdrop-filter`, `backface-visibility`\*, `baseline-source`, `block-size`, `border-block`, `border-block-color`, `border-block-end`, `border-block-end-color`, `border-block-end-style`, `border-block-end-width`, `border-block-start`, `border-block-start-color`, `border-block-start-style`, `border-block-start-width`, `border-block-style`, `border-block-width`, `border-end-end-radius`, `border-end-start-radius`, `border-inline`, `border-inline-color`, `border-inline-end`, `border-inline-end-color`, `border-inline-end-style`, `border-inline-end-width`, `border-inline-start`, `border-inline-start-color`, `border-inline-start-style`, `border-inline-start-width`, `border-inline-style`, `border-inline-width`, `border-shape`, `border-start-end-radius`, `border-start-start-radius`, `box-decoration-break`\*
- **C:** `caret-animation`, `caret-color`, `caret-shape`, `color-scheme`, `column-height`, `column-wrap`, `contain`, `contain-intrinsic-block-size`, `contain-intrinsic-height`, `contain-intrinsic-inline-size`, `contain-intrinsic-size`, `contain-intrinsic-width`, `container`, `container-name`, `container-type`, `content-visibility`, `corner-block-end-shape`, `corner-block-start-shape`, `corner-bottom-shape`, `corner-bottom-left-shape`, `corner-bottom-right-shape`, `corner-end-end-shape`, `corner-end-start-shape`, `corner-inline-end-shape`, `corner-inline-start-shape`, `corner-left-shape`, `corner-right-shape`, `corner-shape`, `corner-start-start-shape`, `corner-start-end-shape`, `corner-top-shape`, `corner-top-left-shape`, `corner-top-right-shape`, `counter-set`
- **D to H:** `d`, `dynamic-range-limit`, `field-sizing`, `flex-line-count`, `font-language-override`, `font-optical-sizing`, `font-palette`, `font-size-adjust`, `font-synthesis-small-caps`, `font-synthesis-style`, `font-synthesis-weight`, `font-variant-emoji`, `font-variation-settings`, `forced-color-adjust`, `gap`, `hyphenate-character`\*, `hyphenate-limit-chars`, `hyphens`\*
- **I:** `image-orientation`, `initial-letter`\*, `inline-size`, `inset`, `inset-block`, `inset-block-end`, `inset-block-start`, `inset-inline`, `inset-inline-end`, `inset-inline-start`, `interpolate-size`, `interactivity`, `interest-delay`, `interest-delay-end`, `interest-delay-start`
- **M:** `margin-block`, `margin-block-end`, `margin-block-start`, `margin-inline`, `margin-inline-end`, `margin-inline-start`, `mask-clip`\*, `mask-composite`\*, `mask-image`\*, `mask-mode`, `mask-origin`\*, `mask-position`\*, `mask-repeat`\*, `mask-size`\*, `math-depth`, `math-shift`, `math-style`, `max-block-size`, `max-inline-size`, `min-block-size`, `min-inline-size`
- **O:** `object-view-box`, `offset`, `offset-anchor`, `offset-distance`, `offset-path`, `offset-position`, `offset-rotate`, `overflow-anchor`, `overflow-block`, `overflow-clip-margin`, `overflow-inline`, `overlay`, `overscroll-behavior`, `overscroll-behavior-block`, `overscroll-behavior-inline`, `overscroll-behavior-x`, `overscroll-behavior-y`
- **P:** `padding-block`, `padding-block-end`, `padding-block-start`, `padding-inline`, `padding-inline-end`, `padding-inline-start`, `position-anchor`, `position-area`, `position-try`, `position-try-fallbacks`, `position-try-order`, `position-visibility`, `print-color-adjust`\*
- **R:** `reading-flow`, `reading-order`, `rotate`, `row-gap`, `ruby-align`, `ruby-overhang`, `ruby-position`\*
- **S:** `scale`, `scroll-behavior`, `scroll-initial-target`, `scroll-margin`, `scroll-margin-block`, `scroll-margin-block-end`, `scroll-margin-block-start`, `scroll-margin-bottom`, `scroll-margin-inline`, `scroll-margin-inline-end`, `scroll-margin-inline-start`, `scroll-margin-left`, `scroll-margin-right`, `scroll-margin-top`, `scroll-marker-group`, `scroll-padding`, `scroll-padding-block`, `scroll-padding-block-end`, `scroll-padding-block-start`, `scroll-padding-bottom`, `scroll-padding-inline`, `scroll-padding-inline-end`, `scroll-padding-inline-start`, `scroll-padding-left`, `scroll-padding-right`, `scroll-padding-top`, `scroll-snap-align`, `scroll-snap-stop`, `scroll-snap-type`, `scroll-target-group`, `scroll-timeline`, `scroll-timeline-axis`, `scroll-timeline-name`, `scrollbar-color`, `scrollbar-gutter`, `scrollbar-width`
- **T:** `text-align-last`, `text-autospace`, `text-box`, `text-box-edge`, `text-box-trim`, `text-combine-upright`, `text-decoration-color`\*, `text-decoration-line`\*, `text-decoration-skip-ink`, `text-decoration-style`\*, `text-decoration-thickness`, `text-fit`, `text-justify`, `text-orientation`\*, `text-size-adjust`, `text-spacing-trim`, `text-underline-offset`, `text-underline-position`\*, `text-wrap`, `text-wrap-mode`, `text-wrap-style`, `timeline-scope`, `timeline-trigger`, `timeline-trigger-activation-range`, `timeline-trigger-activation-range-end`, `timeline-trigger-activation-range-start`, `timeline-trigger-active-range`, `timeline-trigger-active-range-end`, `timeline-trigger-active-range-start`, `timeline-trigger-name`, `timeline-trigger-source`, `transition-behavior`, `translate`, `trigger-scope`
- **U to W:** `user-select`\*, `view-timeline`, `view-timeline-axis`, `view-timeline-inset`, `view-timeline-name`, `view-transition-class`, `view-transition-name`, `view-transition-scope`, `white-space-collapse`, `window-drag`

## Every value it drops from a property it keeps

| Property | Dropped values |
| --- | --- |
| `-webkit-line-clamp` | `none` |
| `align-self`, `justify-self`, `place-self` | `anchor-center` |
| `all` | `revert-layer` |
| `animation-duration` | `auto` |
| `background-clip` | `text` (kept in `-webkit-background-clip`), `border-area` |
| `clear`, `float` | `inline-start`, `inline-end` |
| `clip-path` | `content-box`, `padding-box`, `border-box`, `margin-box`, `fill-box`, `stroke-box`, `view-box`, and every shape |
| `display` | `flow`, `flow-root`, `ruby`, `ruby-text` |
| `fill`, `stroke` | `context-fill`, `context-stroke` |
| `flex`, `flex-basis` | `content`, `min-content`, `max-content`, `fit-content` |
| `flex-flow`, `flex-wrap` | `balance` |
| `font` | `caption`, `icon`, `menu`, `message-box`, `small-caption`, `status-bar` |
| `font-size` | `xxx-large`, `math` |
| `grid-template-columns`, `grid-template-rows` | `subgrid` |
| `justify-items` | `legacy` |
| `line-break` | `anywhere` |
| `mask` | `left`, `center`, `right`, `top`, `bottom`, `repeat-x`, `repeat-y`, `repeat`, `space`, `no-repeat`, `fill-box`, `stroke-box`, `view-box`, `add`, `subtract`, `intersect`, `exclude`, `alpha`, `luminance`, `match-source`, `no-clip` |
| `overflow`, `overflow-x`, `overflow-y` | `clip` |
| `overflow-wrap` | `anywhere` |
| `position` | `sticky` |
| `quotes` | `auto` |
| `resize` | `block`, `inline` |
| `rx`, `ry` | `auto` |
| `text-decoration` | `solid`, `double`, `dotted`, `dashed`, `wavy`, `transparent`, `auto`, `from-font`, `spelling-error`, `grammar-error` |
| `text-transform` | `math-auto` |
| `touch-action` | `none`, `pan-x`, `pan-left`, `pan-right`, `pan-y`, `pan-up`, `pan-down`, `pinch-zoom` |
| `transform-box` | `content-box`, `stroke-box` |
| `white-space` | `collapse`, `preserve`, `preserve-breaks`, `break-spaces`, `wrap` |
| `width` | `stretch` |
| `word-break` | `auto-phrase` |
| `writing-mode` | `sideways-rl`, `sideways-lr` |

## Every function, unit, and selector it drops

- **Math functions:** `min()`, `max()`, `clamp()`, `abs()`, `sign()`, `round()`, `mod()`, `rem()`, `pow()`, `sqrt()`, `hypot()`, `exp()`, `log()`, `sin()`, `cos()`, `tan()`, `asin()`, `acos()`, `atan()`, `atan2()`, `calc-size()`.
- **Color functions:** `oklch()`, `oklab()`, `lab()`, `lch()`, `hwb()`, `color-mix()`, `light-dark()`, `alpha()`, `palette-mix()`.
- **Images:** `conic-gradient()`, `repeating-conic-gradient()`, `image()`, `image-set()`, which it keeps as `-webkit-image-set()`, and `paint()`.
- **Shapes:** `circle()`, `ellipse()`, `inset()`, `path()`, `polygon()`, `rect()`, and `xywh()` in `clip-path`; `path()` and `ray()` in `offset-path`.
- **Other functions:** `anchor()`, `anchor-size()`, `env()`, `linear()`, `scroll()`, `view()`.
- **Units:** `cap`, `ic`, `lh`, `rlh`, `rex`, `rch`, `ric`, `rcap`, `vi`, `vb`, `svw`, `svh`, `lvw`, `lvh`, `dvw`, `dvh`, `svi`, `svb`, `dvi`, `dvb`, `cqw`, `cqh`, `cqi`, `cqb`, `cqmin`, `cqmax`, `Q`, and `x` in a resolution query. `Hz` and `kHz` weren't tried.
- **Pseudo-classes:** `:active-view-transition`, `:active-view-transition-type()`, `:autofill`, `:current`, `:focus-visible`, `:fullscreen`, `:future`, `:has()`, `:host-context()`, `:is()`, `:modal`, `:open`, `:past`, `:picture-in-picture`, `:popover-open`, `:state()`, `:target-current`, `:user-invalid`, `:user-valid`, `:where()`, `:xr-overlay`.
- **Pseudo-elements:** `::backdrop`, `::checkmark`, `::cue`, `::cue()`, `::details-content`, `::file-selector-button`, `::grammar-error`, `::highlight()`, `::marker`, `::part()`, `::picker-icon`, `::picker()`, `::scroll-marker`, `::scroll-marker-group`, `::spelling-error`, `::target-text`, `::view-transition`, `::view-transition-group()`, `::view-transition-image-pair()`, `::view-transition-new()`, `::view-transition-old()`.
- **And `&`,** at the top level or nested.

## Where kept CSS still comes out differently

In the sim:

- **Whole pixels.** Boxes sit on whole pixels where Chromium gives fractions, which showed with `vw` and `space-evenly` (26px where Chromium gave 26.66).
- **Table cells.** One given a width of its own took the table's whole width, 100px where Chromium gave 30.
- **Box sizes, by page.** The menu's page and the toolbar's count padding and borders as part of a box's width (`border-box`), and the EFB's page doesn't (`content-box`), most likely through their own stylesheets. So our pages set `box-sizing` themselves.
- **Fonts, by page.** The menu's page and the toolbar's have Roboto as one family, `Roboto-Regular`, at weights 300 to 900, and Roboto Mono as `RobotoMono-Regular`. The EFB's page has a family for each weight, such as `Roboto-Bold`, and its body text is in Verdana, so text there is in Roboto only where a rule names one of those families.

In the SDK's debugger, a copy of the engine that runs without the sim, as we built our pages on 2026-11-01:

- **Buttons.** A `<button>` sizes to fit its content, so a row inside one can't stretch to its end. It also sizes by what a narrower box inside it holds, whatever that box's own width.
- **Clipped text.** A flex item takes room for all its text, however the text is clipped.
- **Shadows.** A `box-shadow` on a box rounded on one side only came out square at its corners, while a border around the same box followed them.
- **A crash.** A page with a PNG in a data URI on an `<img>` closed the debugger's window. That was one run, and we didn't repeat it.

Other notes have the rest: [where it lays out a page unlike a browser](where-does-coherent-gt-lay-out-a-page-unlike-a-browser.md), [zoom](what-does-zoom-do-to-a-page-in-coherent-gt.md), [canvas](what-does-a-canvas-draw-in-coherent-gt.md), [SVG](what-does-coherent-gt-get-wrong-in-svg.md), [font files](which-font-files-do-the-sims-pages-load.md), and [what the sim's stylesheets set around our pages](what-do-the-sims-stylesheets-set-around-our-pages.md).

## How we know

Two scripts of ours ran on 2026-10-25, with the sim at its main menu, in the menu's page (`mainUi`), the EFB's, and the toolbar's. p13 tried what our pages needed and laid it out. p14 then tried all of CSS: each property, keyword, unit, selector, and at-rule in MDN's list (mdn-data 2.37.2), with functions, values, and media queries we added, and 81 small layouts. It ran the same in Chromium 152, so "dropped" always means a current browser keeps it.

| | Tried | Kept | Dropped by Coherent GT alone | Dropped by both |
| --- | --- | --- | --- | --- |
| Properties | 602 | 304 | 250 | 48 |
| Keywords, on properties both know | 2,199 | 1,947 | 109 | 143 |
| Functions | 121 | 61 | 50 | 10 |
| Forms of a value, such as `rgb(1 2 3)` | 69 | 50 | 17 | 2 |
| Units | 53 | 25 | 28 | 0 |
| Selectors | 160 | 80 | 44 | 36 |
| At-rules | 28 | 11 | 15 | 2 |
| Media queries | 56 | 38 | 18 | 0 |

All three pages kept and dropped the same. Of the 81 layouts, 72 measured as in Chromium. The other 9 are the three `gap`s, `justify-content: end`, `space-evenly`, `subgrid`, `overflow: clip`, the table cell, and the box sizes, all above. `opacity` as a percent, `column-gap`, and `display: contents` come from p13 alone.

Everything is in `experiments/areas/architecture/`: the scripts `p13-coherent-css.mjs` and `p14-coherent-css-full.mjs`, and in `results/`, `p14-coherent-css-full-2026-10-25-09-20-25.txt`, with a `.json` beside it that has each kept item too, and `p13-coherent-css-2026-10-25-08-35-47.txt`.

**A sim update can change any of it.** To measure again, run `node experiments/areas/architecture/p14-coherent-css-full.mjs --baseline`, and open the address it prints in a current Chromium. Then run the same without `--baseline`, with the sim at the main menu.

## What we don't know

- **How it paints.** Both scripts read what the engine holds and where it puts boxes, so a kept declaration can still look different. Only a picture shows that.
- **An in-game panel's page,** where our [banner](../../parts/efb-app/banner.md) runs. Neither script ran in one, nor in a cockpit panel. We expect the same lists, since three pages gave the same, but not the same fonts or box sizes.
- **Properties of the engine's own.** Each page also lists some that no browser has, such as `-coherent-custom-effect`, which takes parameters, and `-coherent-layer-clip-aa`. We haven't tried any of them.
