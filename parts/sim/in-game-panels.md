---
name: In-game panels
also: [toolbar, panel, InGamePanels, TOOLBAR_BUTTON_TOGGLE, toolbar icon, toolbar script, Panel.html, Detached, Invisible, ChasePlane, Flow, Parallel 42, msfs-toolbar-interop]
date: 2026-12-18
---

An in-game panel is a window an add-on shows over the sim's view during a flight, such as ChasePlane's controls or Dual Input's [banner](../efb-app/banner.md). The toolbar, the row of buttons along the top of the screen, opens and closes each one from its icon, and code in two of the sim's pages can do the same.

A panel holds a page of its own, which the sim sizes and places from the panel's definition in the add-on's package. The notes here say how a panel opens, how big it can be, what it does to the cockpit behind it, and how an add-on gets a script into the toolbar's own page, measured with probes in `experiments/areas/interface/`.

## What we found

- [How does code open an in-game panel?](../../notes/findings/how-does-code-open-an-in-game-panel.md) With the toolbar's own call, from the toolbar's page or the EFB's.
- [How big can an in-game panel be?](../../notes/findings/how-big-can-an-in-game-panel-be.md) Sized in shares of the screen's height, at most 1.5 times as wide as the screen is tall.
- [What does an in-game panel do to the cockpit behind it?](../../notes/findings/what-does-an-in-game-panel-do-to-the-cockpit-behind-it.md) It blurs what's behind every pixel it paints, and a page that lets the mouse through passes clicks to the cockpit.
- [How does an add-on get a script into the toolbar's page?](../../notes/findings/how-does-an-add-on-get-a-script-into-the-toolbars-page.md) Through markup in its panel's toolbar icon, which isn't a sim feature.
- [What do the sim's stylesheets set around our pages?](../../notes/findings/what-do-the-sims-stylesheets-set-around-our-pages.md) The panels' own stylesheet sizes every bare `p`.
- [Why is the banner an in-game panel?](../../notes/decisions/why-is-the-banner-an-in-game-panel.md) Of the ways we tried, it's the only one that draws a page of ours sharp and takes clicks.
