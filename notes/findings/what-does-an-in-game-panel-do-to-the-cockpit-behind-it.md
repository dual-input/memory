---
title: What does an in-game panel do to the cockpit behind it?
about: [sim/in-game-panels]
date: 2026-11-02
evidence: measured
seen_on: [MSFS 2024 SU6, SunRise 12.2.282174.999, Black Square Baron 58P]
code: [src/sim-package/pages/banner.html]
---

It blurs the cockpit behind every pixel its page paints, even a see-through one, and leaves the rest alone. A page whose empty part paints nothing and lets the mouse through shows the cockpit sharp there, and a click there reaches the cockpit's switches.

An in-game panel is a window an add-on shows over the sim's view during a flight, holding a page of its own ([in-game panels](../../parts/sim/in-game-panels.md)). Our test panel p05 was set up as ChasePlane's see-through overlay is: its frame told to paint no background, and the page, its `html` and `body`, and the frame's elements all `background: transparent` and `pointer-events: none`, with only its card taking the mouse (`experiments/areas/interface/ingame/build.mjs`). Opened from the toolbar, it sat on the right, see-through around its card.

## The blur

Under a see-through pink layer of p05's page, the instruments showed as a smooth blur, not tinted pink (seen on MSFS 2024 SU6, SunRise 12.2.282174.999, 2026-10-04, in the Black Square Baron 58P). So whatever a panel paints, the sim blurs what lies behind it, and translucency shows that blur rather than the cockpit. We know no way to turn it off.

## What of a page's background shows

- **A background on the page's `html` element never showed**, pink or otherwise.
- **A full-size element of the page did**, so anything the page draws over its whole area covers the whole panel.

So a panel that should leave the cockpit clear has to paint nothing outside the elements it means to show.

## Clicks through the empty part

They pass, with the page and the frame set to let the mouse through:

- **A click directly below the banner's cards, inside its panel, reached the cockpit's switch** (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02, in the Baron 58P).
- In the session before, the same day, a click on a cockpit switch beside the cards reached the switch too, though we didn't note whether it was inside the panel.

Whether clicks pass through a panel whose page doesn't set `pointer-events: none` we didn't try. Before these runs we had wondered whether reporting only a card's rectangle to the sim, with the frame's `UPDATE_PANEL_RECT` ([how big can an in-game panel be?](how-big-can-an-in-game-panel-be.md#how-parallel-42s-panels-fill-the-window)), would be needed to let clicks through. It isn't.

Not tried: outside views, and VR.

## What Dual Input does with it

The banner's page and frame paint nothing and let the mouse through, and only its cards take it (`src/sim-package/pages/banner.html`). Its cards are opaque, since a translucent card would show a smear of the cockpit ([why the banner is a box of opaque cards](../decisions/why-is-the-banner-a-box-of-opaque-cards.md)).

## Where to check

- The blur and the backgrounds: inspector sessions run by hand on 2026-10-04, with no run file, and the screenshots weren't kept.
- The clicks: the pilot's hand checks in the sim on 2026-11-02, with no run file.
