---
title: How does the banner's panel open and close?
about: [efb-app/banner]
date: 2026-11-02
code: [src/platform/efb-shell/src/banner-panel.ts, src/platform/efb-shell/src/sim-window.ts, src/platform/efb-shell/src/frame.tsx, src/sim-package/pages/banner.tsx, src/platform/banner/src/banner.tsx, src/platform/clients/src/apps.rs, src/platform/clients/src/lib.rs, src/sim-package/panel/InGamePanels/dualinput-banner.xml]
---

The EFB app's code opens the banner's panel by calling the sim's toolbar as each flight of a session starts. It calls again every 3s until the core says a banner page has connected, since a call can go unheard. After that the panel stays open, and its page shows and hides its own cards. The code closes the panel once when the session ends, or when the core says goodbye. The core is the program pilots know as the Dual Input service.

The [banner](../../parts/efb-app/banner.md) is an in-game panel of ours, the kind the sim's toolbar opens for add-ons, and the EFB app's code runs even while the EFB, the tablet, is closed ([why the app registers as it does](../decisions/why-does-the-efb-app-touch-the-sims-framework-only-to-register.md)). Why the EFB app is the one that opens it, and why the panel stays open, is [a decision of its own](../decisions/why-does-the-efb-apps-code-open-the-banner-and-keep-it-open.md).

## The call, and calling again

The call is `Coherent.call("TOOLBAR_BUTTON_TOGGLE", "PANEL_DUALINPUT_BANNER", open)` from the EFB's document (`toggleBanner` in `src/platform/efb-shell/src/sim-window.ts`). The panel's ID is also in `src/sim-package/panel/InGamePanels/dualinput-banner.xml` and `src/sim-package/pages/banner.html`, so all three change together.

`BannerPanel` in `src/platform/efb-shell/src/banner-panel.ts` decides when to call. `useBannerPanel` in `frame.tsx` feeds it four things the core says: whether this pilot is in a session, whether their sim is in a flight or loading one, whether it's loading, and whether a banner page's socket is open.

- **A flight of a session starts.** In a session, with this pilot's sim loading a flight, at Ready to Fly, or flying, the code calls with `true`, once per flight.
- **It calls again every 3s** (`CALL_AGAIN_AFTER`) until a banner page connects. Nothing but the core can say whether a page came up: once, our toolbar script's first call left the panel closed with no error. A call with `true` on a panel that's already open keeps the same page at the same size, so calling too often costs nothing (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02).
- **The pilot can close it.** Once a page has connected in a flight, the panel is the pilot's. One they close from its toolbar button stays closed until the next flight.
- **The core goes away.** With the link to the core down, nothing can say a page came up, so the calls stop. They start again once the core is back.
- **Between flights** the code leaves the panel alone, and the next flight's load starts over.

Outside a load, the panel should open within 2s of the first call. In nine sessions hosted in the sim, the page connected 0.45s to 2.05s after the session started, and the first call comes up to 100ms after the start (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02, in the Baron 58P).

## A load, and a Restart

A flight load takes the banner's page down, and its socket says so only seconds later. So while a load runs, an open page settles nothing, and **the end of each load calls again**, whatever the core says. For the next 12s (`OLD_PAGE_CLOSES_WITHIN`), a page whose socket closes counts as the one the load took down, not as the pilot closing it, so the calls go on until a new page connects.

A Restart is the reason. The sim went to `Loading`, then to `ReadyToFly` 8.8s later, and the old page's socket closed 0.4s after that, 9.2s into the load (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02). The page had died around the load's start, but the core closes a socket only after 8s of quiet, so its socket outlived a load that short. Before the fix, the code took the open socket for this flight's page, heard its close as the pilot's, and left the panel closed.

After a Restart, and after a load from the world map, the banner's page connected 4.2s after Ready to Fly (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02, in the Baron 58P).

## A changed window

The sim works out a panel's size only as it opens, then stretches it as the window changes. Our panel asks for 33.33 by 36.11 in units of the screen's height. It opened in an 1,844 by 1,316 window at about 438 wide, and in a 5,120 by 1,440 window at 480 by 520. Going from the first window to the second without closing it left the panel 1,218 by 520, so our box, at the panel's left, sat about 790px in from the screen's right (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02). A window made smaller should leave the panel narrower than the box, which we haven't tried.

So the page asks for a new opening. Once the window has rested for 300ms, a page whose width over height differs by more than 1% from what it opened with raises `L:DUALINPUT_BANNER_RESIZED` (`useAskToReopen` in `src/platform/banner/src/banner.tsx`). The EFB app reads it every 500ms and calls `false`, then `true` (`reopen` in `banner-panel.ts`). Those two calls gave a new page at 480 by 520, with the second 0ms, 150ms, 500ms, or 3s after the first (same day). In the next session in the sim, a changed window took the banner back to the screen's corner.

A page that measures nothing, as it may with another window in front of the sim, asks for nothing.

## What the two pages share

The EFB app and the banner share no document, and this is no business of the core's, so they speak through `L:` variables, which both can read and write in a flight. Each name is in both pages' code, `sim-window.ts` or `landing.ts` on the app's side and `banner.tsx` on the banner's, so they change together.

| Variable | Written by | Read by | Says |
| --- | --- | --- | --- |
| `L:DUALINPUT_BANNER_RESIZED` | The banner | The EFB app, every 500ms | Open the panel anew |
| `L:DUALINPUT_BANNER_OPEN_EFB` | The banner | The EFB app, every 200ms, only while its link to the core is down | Open the EFB, for a click no core can carry ([where a click lands](where-does-a-click-on-the-banner-open-the-app.md)) |
| `L:DUALINPUT_EFB_ON_SCREEN` | The EFB app, every 500ms | The banner, every 250ms | 1 while our app is on screen in an open EFB, which hides the preflight summary |

- **An ask counts up.** The banner adds 1 to its variable for each ask, and the app acts when the value changes. A time in milliseconds would have done, but `Date.now()`, 1,793,641,814,417, written to an `L:` variable read back 0, while 7 and 123,456 read back right (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02). We didn't find where between them the limit lies.
- **A load resets them.** After a flight loads, an `L:` variable reads 0 until something writes it again (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-10-08, in the A2A PA-24, `experiments/areas/interface/results/p13-sim-links-2026-10-08-13-39-22.txt`). So 0 is never an ask (`askedAgain` in `landing.ts`), and the app reads the on-screen variable before writing it, so a load's reset gets put back.
- **The on-screen variable works.** With our app on screen, `L:DUALINPUT_EFB_ON_SCREEN` read 1 and the summary hid (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02, in the Baron 58P). Closing the EFB tells the app nothing, so it reads whether the EFB is closed from a class the EFB's action bar carries exactly then.

## The close

The code closes the panel once, with no calling again, when the session ends or the core says `bye`, since the core says nothing more after either. A panel no call opened gets no close.

## How the core learns the page is gone

Closing a panel destroys its page (seen on MSFS 2024 SU6, SunRise 12.2.282174.999, 2026-10-04, in the Black Square Baron 58P). But the sim doesn't close the page's socket: our banner's stayed open for all 35s the run watched after the panel closed, and none of the 18 sockets that run watched closed while it watched (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-10-08, in the A2A PA-24, `experiments/areas/interface/results/p15-links-coverage-2026-10-08-14-54-27.txt`).

So the core's clients crate decides. Every page and the core send each other something at least every 2s, and every 2s the crate closes a socket it hasn't heard from in 8s (`tick` in `src/platform/clients/src/lib.rs`). A closed banner's socket goes 8s to 10s after the page's last message. The crate's slice `banner` is `true` while any banner page's socket is open (`banner_open` in `src/platform/clients/src/apps.rs`), and that's what the EFB app's code watches. It says only whether a page is there, never whether the banner should be open.

If the core itself stalls for longer than a tick, as when the PC suspends it, each socket's 8s starts over, so a page that kept its socket through the stall keeps it.

## Left open

- How soon the panel opens during a flight load, before Ready to Fly, which no run has timed.
- How the banner shows in VR.

## History

- 2026-11-02: The end of a load didn't call the toolbar, and every close of a banner's socket counted as the pilot's, so after a Restart the panel stayed closed. A changed window left the banner stretched away from the corner until the next flight.
