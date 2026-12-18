---
title: Where does a click on the banner open the app?
about: [efb-app/banner]
date: 2026-11-02
code: [src/platform/banner/src/banner.tsx, src/platform/banner/src/note.ts, src/platform/efb-shell/src/landing.ts, src/platform/efb-shell/src/sim-window.ts, src/platform/efb-shell/src/frame.tsx, src/platform/efb-shell/src/header/header.tsx, src/platform/efb-shell/src/header/raised.ts, src/platform/clients/src/apps.rs, src/engines/messages/src/clients.rs]
---

A click on a card opens the EFB, the tablet, onto Dual Input's app, on the tab or header row where that card is explained or acted on: the Session tab for control, the crew, catching up, and sync; the header's row for trouble in Dual Input's own pieces; and the Figures tab for a seat that's taken. With the core gone, the click only opens the app, wherever it was. The core is the program pilots know as the Dual Input service.

The click goes through the core, and with no core, through an `L:` variable the EFB app watches. A click on a card's × or a drag dismisses it instead ([the box](../decisions/why-is-the-banner-a-box-of-opaque-cards.md)).

## Where each card lands

The notification's raiser picks its landing when it raises it, as one of three (`Landing` in `src/engines/messages/src/clients.rs`):

| Landing | For | Because there's |
| --- | --- | --- |
| The Session tab | Control passing or refused, the lost link to the pilot flying, a takeover while away, catching up, the pause, a crewmate leaving or coming back, controls that couldn't sync, a test session's new save, and the preflight summary | The button that takes control, the crew rows, the checklist, and the differences |
| The header, opened on the row that repeats the card | The panel bridge not loading, our WASM module missing or stopped, the Windows helper down, and what the helper can't do | The same words, kept while the trouble lasts ([the header](../decisions/why-does-the-header-show-only-what-needs-the-pilot.md)) |
| The Figures tab | This pilot's camera in a seat another figure holds | How seats work ([the Figures tab](../decisions/what-does-the-figures-tab-show.md)) |

The banner adds a fourth for its own cards, `stay`: the service reconnecting or gone opens the app wherever it was, since the app's own screen then covers every tab ([without the core](../decisions/what-does-the-efb-app-show-without-the-core.md)).

The EFB app acts on the landing in `frame.tsx`. The Session tab is a tab of the platform's own. The header gets the notification's ID and opens on its row. Any other landing opens the tab whose feature part claims it, as avatars' part claims `figures` (`tab.landing` in `src/platform/efb-shell/src/part.ts`), and the Session tab if none does. [Which notifications there are](../decisions/which-notifications-show-on-the-banner.md) is a note of its own.

## Why a click carries its landing

The banner sends `clients.notification-clicked` with the card's ID and its landing, rather than the ID alone for the core to look up (`NotificationClicked` in `src/engines/messages/src/clients.rs`). Two reasons:

- **A notification can clear while the click is on its way.** A pilot who clicked asked to look, so the click still opens the EFB.
- **The preflight summary is no notification.** It's drawn by the banner from the session's slice, so the core has nothing to look up. Its click goes as `banner.preflight-summary`, landing on the Session tab.

The clients crate sends every connected EFB app the order that opens the EFB, such as `{"t":"open-efb","landing":"header","id":"sim-service.module-stopped"}` (`notification_clicked` in `src/platform/clients/src/apps.rs`). With no EFB app connected it only logs the click.

## A row that cleared on the way

The header opens only if a row with that ID is still there (`Header` in `src/platform/efb-shell/src/header/header.tsx`). So a click on trouble that ended while the click travelled opens the EFB onto the app, as it was, and no row. Each header row is the notification itself, its title and detail, with only the pill's short word the header's own (`raisedRows` in `raised.ts`).

## How the EFB opens

The EFB app opens the EFB itself, from the EFB's document (`openEfb` in `src/platform/efb-shell/src/sim-window.ts`):

1. If the EFB is closed, it calls `TOGGLE_EFB`. That call closes an open EFB too, so the app first checks a class the EFB's action bar carries exactly while the EFB is closed.
2. 300ms later, it fires `OPEN_BY_KEY` with our app's name, which opens our app wherever it sits in the EFB.

A first version that called `TOGGLE_EFB` from the banner's page closed an open EFB, as a toggle does, so the call lives in the EFB app, which can check first. With a stand-in for our app, which pressed GSX's button on the EFB's dock in place of `OPEN_BY_KEY`, the chain switched an open EFB to GSX and opened a closed one onto it, pressing the button 73ms to 240ms after each of five clicks (seen on MSFS 2024 SU6, SunRise 12.2.282174.999, 2026-10-04, in the Black Square Baron 58P; no run file). Fired by an app of ours, `TOGGLE_EFB` and then `OPEN_BY_KEY` opened the EFB onto it from closed and from another app, in an EFB of 61 apps (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-10-06, in the Baron 58P, `experiments/areas/interface/results/p09-crowded-efb-2026-10-06-18-17-46.txt`).

## A click with no core

With the service gone, no core can carry the click, and a page in the sim can't tell another page anything directly. So the banner's page adds 1 to `L:DUALINPUT_BANNER_OPEN_EFB`, and the EFB app reads it every 200ms while its own link to the core is down, opening the EFB when it changes (`useLanding` in `src/platform/efb-shell/src/landing.ts`). An `L:` variable is the one way we've found from a panel to the EFB's document. A click while the core is up but the banner's command fails takes the same path, which the EFB app hears only if its own link is down too.

The banner counts up rather than writing the time, since a value as large as a time in milliseconds read back 0 (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02, in the Baron 58P). A flight load resets the variable to 0, which never counts as a click (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-10-08, in the A2A PA-24, `experiments/areas/interface/results/p13-sim-links-2026-10-08-13-39-22.txt`). With those fixed, the core killed, and the EFB closed, a click on the card saying the service isn't running opened the EFB (seen on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02, in the Baron 58P). [How the banner's panel opens](how-does-the-banners-panel-open-and-close.md) has the other variables the two pages share.

## History

- 2026-11-02: The banner wrote the time of each click with no core into its variable, which read back 0, so the click never reached the EFB app.
