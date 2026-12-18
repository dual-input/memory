---
name: Banner
also: [notification banner, notifications, cards, preflight summary, in-game panel, toolbar]
date: 2026-12-18
code: [src/platform/banner, src/sim-package/pages/banner.tsx, src/sim-package/pages/banner.html, src/platform/efb-shell/src/banner-panel.ts]
---

The banner is Dual Input's panel at the top right of the sim's screen, which shows a pilot what they need to see while the EFB is closed: Dual Input's notifications, as cards, and during preflight a summary of the crew and who's ready.

It's an [in-game panel](../sim/in-game-panels.md), as the sim's toolbar opens for other add-ons, holding a page of ours drawn with React and the [kit](kit.md). [Why it's an in-game panel](../../notes/decisions/why-is-the-banner-an-in-game-panel.md) at all is a note of its own. The EFB app's code [opens it](../../notes/how-it-works/how-does-the-banners-panel-open-and-close.md) in each flight of a session, and the page then shows and hides its cards itself. [Which notifications show there](../../notes/decisions/which-notifications-show-on-the-banner.md) is a note of its own, and a click on a card [opens the EFB app](../../notes/how-it-works/where-does-a-click-on-the-banner-open-the-app.md) where the card is explained or acted on.

The page is in `src/platform/banner`, its entry in `src/sim-package/pages/banner.tsx`, and the code that opens the panel in `src/platform/efb-shell/src/banner-panel.ts`. What each notification says comes from the core, from the part of Dual Input that raises it, such as [what sync says](../../notes/how-it-works/what-does-a-pilot-see-of-sync.md).
