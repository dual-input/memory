---
title: How big can an in-game panel be?
about: [sim/in-game-panels]
date: 2026-11-02
evidence: measured
seen_on: [MSFS 2024 SU6, SunRise 12.2.282174.999, ChasePlane 2026.39.1.16, Flow Pro 26.33.5]
code: [src/sim-package/panel/InGamePanels/dualinput-banner.xml, src/platform/banner/src/banner.tsx, experiments/areas/interface/ingame/build.mjs]
---

At most as tall as the screen and 1.5 times as wide as the screen is tall, for a panel of ours. Every size in a panel's definition counts in percents of the screen's height, its width too, and the sim caps the width at 150% of the height. So on a screen wider than 3 to 2 our panels can't span it, though Parallel 42's panels fill the whole window, by a way we didn't find.

An in-game panel is a window an add-on shows over the sim's view during a flight ([in-game panels](../../parts/sim/in-game-panels.md)). The add-on's package defines it with an `InGamePanels.InGamePanelDefinition`, whose `defaultWidth`, `defaultHeight`, `defaultTop`, and `defaultRight` say where it opens. The 2020 template we started from takes them as percents of the screen.

## What the sizes count in

In a 2,401 by 1,360 window, our test panel p05's definition gave these pages, measured through the sim's inspector (MSFS 2024 SU6, SunRise 12.2.282174.999, 2026-10-04):

| `defaultWidth` | `defaultHeight` | `defaultTop`, `defaultRight` | Page | Where it sat |
| --- | --- | --- | --- | --- |
| 22 | 42 | 22, 1 | not measured | the right |
| 100 | 100 | 0, 0 | 1,360 by 1,360 | the left |
| 1000 | 100 | 0, 0 | 2,040 by 1,360 | the left |
| 48 | 100 | 0, 0 | 665 by 1,360 | the right |

A width of 100 came out as wide as the screen is tall, and 1000 came out at 2,040, 150% of the 1,360 height. 48 gave 665, about 49% of 1,360, so the rule holds roughly, and what makes up the rest we didn't look into.

Dual Input's banner fits the same rule later, on SunRise 12.2.282174.999 on 2026-11-02: its definition asks for 33.33 by 36.11, which opened at 480 by 520 in a 5,120 by 1,440 window and at about 438 wide in an 1,844 by 1,316 one, a third of each height.

## Where a wide panel sits

The two panels wider than the screen is tall sat at the left, though their definition said `defaultRight="0"`, and why is unknown. The 22 and 48 wide ones, opened from the toolbar, sat at the right. Opened from code instead, from the toolbar's page or the EFB's, the 48 wide column sat at the left too (seen 2026-10-04), and in a later run from the Community folder, screenshots showed its card at the left again (2026-10-09). Dual Input's banner, 33.33 wide and opened from the EFB's code, sits at the screen's right, as its definition says ([how the banner's panel opens and closes](../how-it-works/how-does-the-banners-panel-open-and-close.md)). So what puts a panel at the left we haven't pinned down.

## How Parallel 42's panels fill the window

ChasePlane's overlay and Parallel 42's Flow each reported a page, and an `ingame-ui` box, of 2,401 by 1,360, the whole window, in the same session (`experiments/areas/interface/results/p05-ingame-panel-sizes-2026-10-04.txt`). What we found differs from ours in their page, not in anything we could read of their definitions:

- Their `ingame-ui`, the sim's frame element at the top of a panel's page, carries the attributes ours does, plus the classes `no-header no-background collapsible`, `min-width="5"`, and `min-height="5"`, and has `collapsible="true"` where ours has `"false"`. Its style says `--min-width: 68px`, where ours said `NaNpx`. All three frames' style sets `width: 100vw; height: 100vh`.
- The toolbar listed theirs and ours alike as `"Detached"`.
- Their compiled definitions, such as `InGamePanels/p42-util-chaseplane-overlay.spb`, are in a binary format we couldn't read.
- Each Parallel 42 package ships `html_ui/pages/ToolBar/toolbar_interop.js`, a file the sim itself doesn't ship, so their code runs in the toolbar's page ([how an add-on gets a script into the toolbar's page](how-does-an-add-on-get-a-script-into-the-toolbars-page.md)). We found no call there that sizes a panel.
- The sim's frame script tells the sim the frame's rectangle with `Coherent.trigger("UPDATE_PANEL_RECT", this.panelID, rect.left, rect.right, rect.top, bottom)` (read in fs-base-ui 0.1.10, `html_ui/templates/ingameUi/ingameUi.js`). Whether a page can grow its panel with it is untested.

So full width would take guessing at the definition's attributes, each guess a Build and Mount, and we stopped there. Flow also ships a second panel for VR, `PANEL_FLOW_VR`, named "//42 Flow - Popout", which the toolbar listed as `"Invisible"`.

## `vh` inside a panel's page

In a panel's page, `vh` counts the panel's own height, not the screen's. Our first column, 42% of the screen's height, had its card sized in `vh` of the screen, and drew everything about 2.4 times too small (seen 2026-10-04). A page that should keep a size on screen has to scale from its own height. The banner's page draws in its own 360 by 390 pixels and scales them by the panel's height (`useBoxScale` in `src/platform/banner/src/banner.tsx`).

## A changed window

The sim works out a panel's size only as it opens. Our banner, opened in the 1,844 by 1,316 window at about 438 wide, then left open while the window went to 5,120 by 1,440, became 1,218 by 520 (measured on SunRise 12.2.282174.999, 2026-11-02). Its height followed the screen's, and its width stretched with the window's: 438.6 x 5,120 / 1,844 is 1,218. A window made smaller should leave a panel narrower than its content (unverified).

Closing and opening the panel again sizes it afresh: the same calls gave a new page at 480 by 520 ([how does code open an in-game panel?](how-does-code-open-an-in-game-panel.md)). That's what the banner does after a changed window.

## What Dual Input does with it

The banner's box is sized and placed in the screen's height, 33.33 by 36.11, 1.48 in from the right and 19.44 down (`src/sim-package/panel/InGamePanels/dualinput-banner.xml`), so it covers the same share of any screen. Why a box and not a full-height column is in [why the banner is a box of opaque cards](../decisions/why-is-the-banner-a-box-of-opaque-cards.md).

## Where to check

- `experiments/areas/interface/results/p05-ingame-panel-sizes-2026-10-04.txt`, read with the 48 wide column open beside ChasePlane's overlay and Flow. The 100 and 1000 widths weren't saved.
- The changed window: read through the inspector on 2026-11-02, with no run file.
