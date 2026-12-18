---
title: Why does the EFB app's code open the banner, and keep it open?
about: [efb-app/banner]
date: 2026-10-18
rests_on: [how-does-code-open-an-in-game-panel, how-does-an-add-on-get-a-script-into-the-toolbars-page, how-does-an-app-join-the-sims-efb, what-does-an-in-game-panel-do-to-the-cockpit-behind-it]
code: [src/platform/efb-shell/src/banner-panel.ts, src/platform/efb-shell/src/sim-window.ts, src/platform/banner/src/banner.tsx, src/platform/clients/src/apps.rs]
---

The EFB app's code opens the banner because the EFB's document is one of only two of the sim's pages we tried whose code opened an in-game panel, and the other would have meant shipping a trick that a sim update could stop. It keeps the panel open through each flight, because a page left open can show and hide its own cards, and when a card shows is the screen's business, not the core's. The core is the program pilots know as the Dual Input service.

The [banner](../../parts/efb-app/banner.md) is an in-game panel, the kind of window the sim's toolbar opens for add-ons. It opens by itself, with no click from the pilot. [How its panel opens and closes](../how-it-works/how-does-the-banners-panel-open-and-close.md) says what the code does.

## Who opens it

A panel opens with `Coherent.call("TOOLBAR_BUTTON_TOGGLE", panel, open)`. That opened and closed our panel when run in the toolbar's document and in the EFB's, and did nothing in the Baron's tablet page or in `VLogic`, a page that runs a cockpit's logic. The menu's page, `mainUi`, has no `Coherent` to call it with (seen on MSFS 2024 SU6, SunRise 12.2.282174.999, 2026-10-04, in the Black Square Baron 58P). Closing the panel destroys its page, so the code that opens it has to live in some other page.

We chose the EFB app's code over two others:

- **The core.** It can't: `Coherent` exists only inside the sim's documents. The sim's inspector on port 19999 could run the call, but it's a debugger, and we won't ship anything that leans on it.
- **A script in the toolbar's document,** loaded by our toolbar icon, as the first plan for the banner had it. It works: installed from the Community folder, it opened the panel in the same run as the EFB app's code. But it gets in through markup in our icon's SVG, which the toolbar inlines and runs, the way Parallel 42's add-ons get in. That's not a sim feature, and an update could stop it. It would also be one more piece to ship and watch.

The EFB app's code is ours anyway, and it runs from the sim's start with the EFB closed, so it's there whenever there's something to show. From our package in the Community folder, it opened the panel and closed it again 177s and again 279s after Ready to fly, and each call resolved. The toolbar listed the panel open, the inspector listed its page, and screenshots showed its card (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-10-09, in the A2A PA-24, `experiments/areas/architecture/results/p08-flight-2026-10-09-17-12-31.txt`).

So Dual Input ships no script in the toolbar's document.

## Why it stays open

We weighed two ways:

1. **Open and close the panel as the core says whether there's something to show.** Each opening loads the page again, and the core has to carry a state, whether the banner should be open, that only a screen needs.
2. **Keep it open through the flight, and let the page show and hide its own content.** An empty panel then sits open over the cockpit.

We took the second. A panel of ours left open slid a card and six notifications in and out with CSS, with no toggling of the panel (seen on MSFS 2024 SU6, SunRise 12.2.282174.999, 2026-10-04, in the Black Square Baron 58P). The panel paints nothing outside its cards, so it doesn't blur the cockpit behind its empty part, and a click below the cards, inside the panel, reached the cockpit's switch (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02, in the Baron 58P). [Why the banner is a box of opaque cards](why-is-the-banner-a-box-of-opaque-cards.md) says more on both.

## What it commits us to

- **Calling again.** A call can go unheard, so the EFB app's code calls the toolbar again every 3s until the core says a banner page has connected.
- **The pilot's close holds.** A pilot who closes the banner from its toolbar button keeps it closed until the next flight. It's their screen.
- **The core says only who's connected.** Its slice `banner` says whether a banner page's socket is open, and never whether the banner should be open.
- **One-time news doesn't wait for a page.** A notification shown once stays in the core's list for about 10s, so a page that reconnects in a moment still shows it, and one that opens at the next flight doesn't show old news.
- **The EFB app's code must run with the EFB closed**, which is why it registers to start with the EFB rather than at its first opening ([why the app registers as it does](why-does-the-efb-app-touch-the-sims-framework-only-to-register.md)).

## Left open

How the banner shows in VR, which waits for a headset.

## History

- 2026-10-18: The EFB app's code opened the panel when the core said the session had something to show, and closed it once there was nothing, each opening loading the page again (decision 012 of the old record, of 2026-10-09). That's the first of the two ways above, and we moved to the second, keeping it open (decision 056 of the old record).
