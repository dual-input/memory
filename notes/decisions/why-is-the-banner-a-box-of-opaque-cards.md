---
title: Why is the banner a box of opaque cards?
about: [efb-app/banner]
date: 2026-11-02
rests_on: [how-big-can-an-in-game-panel-be, what-does-an-in-game-panel-do-to-the-cockpit-behind-it]
code: [src/platform/banner/src/stack.tsx, src/platform/banner/src/placing.ts, src/platform/banner/src/note.ts, src/platform/banner/src/note-card.tsx, src/platform/banner/src/preflight-card.tsx, src/platform/banner/src/banner.tsx, src/sim-package/panel/InGamePanels/dualinput-banner.xml, src/sim-package/pages/banner.html, src/engines/messages/src/clients.rs]
---

The banner's cards are opaque because the sim blurs whatever lies behind any pixel a panel paints, so a see-through card would show a smear of the cockpit rather than the cockpit. They sit in a box at the screen's top right, room for the preflight summary and three notifications, because when we sized it, nobody knew whether clicks pass through a panel's empty part, and a full-height column would then have blocked a third of the cockpit.

The [banner](../../parts/efb-app/banner.md) is Dual Input's in-game panel, which shows a pilot its notifications as cards, and during preflight a summary of the crew. [Which notifications show there](which-notifications-show-on-the-banner.md) and [where a click opens the app](../how-it-works/where-does-a-click-on-the-banner-open-the-app.md) are notes of their own.

## The box

The box sits 16px in from the screen's right edge and 210px down from its top, 360px wide and 390px tall on a 1,080-line screen, above the instrument panel. The sim sizes an in-game panel in percents of the screen's height, so the panel's definition asks for 33.33 by 36.11, 1.48 in from the right and 19.44 down (`src/sim-package/panel/InGamePanels/dualinput-banner.xml`), and the page draws in its own 360 by 390 pixels scaled to whatever the panel gets (`BOX` in `stack.tsx`, `useBoxScale` in `banner.tsx`). So the box covers the same share of any screen. The two files hold the same box, so they change together.

A panel's width counts in percents of the screen's height too, capped at 150% of it, so a panel of ours can't span a wide screen (measured on MSFS 2024 SU6, SunRise 12.2.282174.999, 2026-10-04, in a 2,401 by 1,360 window, `experiments/areas/interface/results/p05-ingame-panel-sizes-2026-10-04.txt`).

Only a card takes the mouse: the page and the panel's frame are set to let it through (`src/sim-package/pages/banner.html`). A click directly below the cards, inside the panel, reached the cockpit's switch (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02, in the Baron 58P). That answers the question the box was sized around, though we haven't revisited its size since.

When the sim's window changes shape, the panel opens anew, since the sim sizes a panel only as it opens and after that stretches it, which moves the box in from the corner ([how the panel opens](../how-it-works/how-does-the-banners-panel-open-and-close.md#a-changed-window)).

## Cards stack, stay, and go

- **They stack down from the top, newest first,** 8px apart, with the summary leading during preflight. The core lists notifications by ID, so the page keeps when each arrived, and one that clears and comes back is new again (`useNewestFirst` in `stack.tsx`).
- **They come and go toward the screen's edge.** A card arriving opens its room, the cards under it sliding down, and slides in 24px from the edge as it fades in. One going by its time slides 24px toward the edge as it fades, then its room shuts. With Reduce motion on, a card is there or gone at once ([what Reduce motion changes](../how-it-works/what-does-reduce-motion-change.md)).
- **Each is opaque,** the kit's card color, with its edge an inset ring and no shadow, since a shadow is translucent pixels too.
- **A one-time card stays 6s** (`ONCE_MS` in `note.ts`), paused while the pointer is on it, so it stays as the pilot reaches for it. A card whose words change starts its time over.
- **A held card whose words change** changes in place: its words fade out, it eases to the new height, and they fade in.
- **A click anywhere on a card opens the EFB app.** Its × and Ready on the summary light by themselves under the pointer, since the card's click sits in a layer beneath its content.

## A dismissed card

An × at a card's top right, always shown, dismisses it, as does dragging it right past a third of its width or flinging it faster than 0.5px a millisecond. A press turns into a drag only past 6px, so a pointer that wobbles still clicks (`DRAG` in `note-card.tsx`). A card dragged right and let go outside the panel let go (seen on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02, in the Baron 58P).

- **A held card dismissed stays hidden until its cause ends,** and shows again if the cause comes back. The page hides it by its ID and its words together (`said` in `placing.ts`), so news that moves on under the same ID, such as a catch-up turning into its end, shows again.
- **A one-time card dismissed is gone for good.**
- **Trouble in Dual Input's own pieces loses nothing,** since the EFB app's header keeps a row for it while it lasts.

## The preflight summary

During preflight, while this pilot is in the flight, the summary leads the box: the crew's heads in a row, each badged with where that pilot stands, this pilot's Ready with the countdown's ring, then a line asking the crew to avoid cockpit interactions, a line pointing to the checklist when the pilot has one, and the differences between the crew's setups, counted (`preflight-card.tsx`). It's the folded session card's row from the EFB app, drawn by the same code, so the two read alike ([the Session tab in preflight](what-does-the-session-tab-show-in-preflight.md)). The docs show it in [Preflight](https://docs.dualinput.app/pilots/preflight).

- **It has no ×.** It's the banner's whole job during preflight, it leaves when the flight starts, and the toolbar's button closes the banner.
- **It hides while our EFB app is on screen**, which shows the same crew and Ready, and comes back when the EFB closes or turns to another app. Other cards stay. With our app on screen, the summary hid (seen on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02, in the Baron 58P).
- **It shows only while the core is connected.**
- **The checklist line names no feature.** The checklist is state sync's, so the banner's entry, `src/sim-package/pages/banner.tsx`, reads state sync's slice and tells the banner whether there's a checklist. The banner's own code never names a feature.

A joiner whose pilot flying was in a flight saw the summary (seen on MSFS 2024 SunRise 12.2.282174.999, 2026-11-02, in the Baron 58P). One whose pilot flying had no sim saw an empty banner, since preflight wasn't running.

## When cards don't fit

The page measures each card from a copy laid out unseen, since how its words wrap decides its height, and then places them (`place` in `placing.ts`):

1. The oldest one-time cards leave early, for good, so they can't come back later as news.
2. If the held ones still don't fit, they keep their places by trouble, then warnings, then information, newest first within each.
3. The rest wait behind a line at the box's foot, such as "3 more", with Dismiss all.

A card coming out from behind that line arrives at the stack's foot, where the line said it was, and a new notification arrives at the top, so the cards a pilot has read stay where they were (`ordered` in `placing.ts`).

## What the core sends for a card

A card is a `Notification` from the core's slice `notifications` (`src/engines/messages/src/clients.rs`):

| Field | What the card does with it |
| --- | --- |
| `text` | Its title |
| `detail` | A line under the title |
| `pilot` | That pilot's head leads the card, in place of the level's icon |
| `out` | That pilot is out of the flight, so their head hangs dim |
| `busy` | Something happening now that ends by itself, led by a spinner |
| `once` | Shown once, for 6s, rather than held while its cause lasts |
| `list` | Each thing the card counts, one per line, such as the controls that couldn't sync |
| `level` | The icon, and the card's rank when they don't fit |
| `landing` | Where a click opens the app |

A one-time notification stays in the slice about 10s, past its card's 6s, on the core's 2s tick (`ONCE_STAYS` in `src/platform/clients/src/lib.rs`). A page that reconnects within a moment still shows it, and one that opens later, as the banner's does at the next flight, doesn't show old news. The banner keeps a card it's showing for its own 6s, whatever the core has dropped, so a pointer resting on it can outlast the slice. `ONCE_MS` and `ONCE_STAYS` grow together.

We settled the box and its cards on 2026-11-01, and hiding the summary under our app on 2026-11-02.

## Why opaque

Under a see-through pink layer of an early test panel, the instruments showed as a smooth blur, not tinted pink, and we know no way to turn the blur off (seen on MSFS 2024 SU6, SunRise 12.2.282174.999, 2026-10-04, in the Black Square Baron 58P; no run file). So a translucent pixel shows a blur, and the panel must paint nothing outside its cards.

## Why a box, not a column

The first banner was a full-height column, 48% of the screen's height wide, on the right, 665 by 1,360 in a 2,401 by 1,360 window. If clicks didn't pass through its empty part, it would have blocked a third of the cockpit, and no run had tried. The box is sized to what it holds instead. Since then, a click below the cards inside the panel did reach the cockpit, [above](#the-box).

## Left open

- How the banner shows in VR, beyond the same panel.
- The banner's page has no guard against a crash of its own, so an error there takes its cards away until the panel opens anew, as at the next flight load or a changed window, where the EFB app now [draws a broken tab again](../changes/2026-12-17-a-crash-in-the-efb-app-stays-in-its-tab.md).
