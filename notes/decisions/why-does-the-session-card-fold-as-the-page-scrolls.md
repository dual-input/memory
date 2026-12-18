---
title: Why does the session card fold as the page scrolls?
about: [efb-app/session-tab]
date: 2026-12-17
rests_on: [where-does-coherent-gt-lay-out-a-page-unlike-a-browser, what-does-zoom-do-to-a-page-in-coherent-gt]
code: [src/platform/efb-shell/src/session/fold.ts, src/platform/efb-shell/src/session/use-card-fold.ts, src/platform/efb-shell/src/session/fold-room.ts, src/platform/efb-shell/src/session/session-tab.tsx]
---

So that Ready stays in view while a pilot scrolls through the preflight checklist under the card. The card stays pinned at the top of the Session tab, and pinned whole it left the checklist too little room, so during preflight the first stretch of scrolling folds the whole card into one row of the crew's heads and this pilot's Ready, and past that the checklist scrolls on under the row. The fold follows the scroll a pixel at a time, as a phone app's collapsing header does, rather than snapping shut at the first scroll.

What the card and the checklist hold is in [what the Session tab shows in preflight](what-does-the-session-tab-show-in-preflight.md) and [how the checklist shows an author's entries](how-does-the-checklist-show-an-authors-entries.md).

## Why it folds rather than pinning whole

Pinned whole, the card left the checklist 143px of the page for a host with differences showing, or 71px for a joiner (measured on the frames' bench in a browser, 2026-10-30, `experiments/areas/interface/bench/src/frames/home.tsx`). Letting the card scroll away instead would take Ready and the countdown off the page just as a pilot finishes the checklist and reaches for Ready. Folded, the card keeps both in view in one row, and the checklist gets the rest of the page.

Before we settled on this, the card folded shut on the page's first 2px of scrolling and only a button opened it again. A fold that follows the scroll lets a pilot stop anywhere, and a page that moves under their own hand never jumps.

## How it folds

The card is drawn in both forms at once: the whole card in the page, and the folded row over its top, hidden until the card folds (`fold.ts`). As the page scrolls into the fold:

- **The card's content scrolls one for one with the page**, so the whole card and its row build into each other with no part racing ahead.
- **Each crew row docks as it reaches the row.** Its head stops at its place in the row and slides sideways into it over the last 64px, turning its back as it docks, so at rest the row is a line of plain colored balls. This pilot's Ready docks with their head. A row's words are gone by the time its head is halfway in, so they never run into the row above.
- **What's above this pilot's crew row**, the invite code, Leave, and the line under them, fades as it slides under the card's top edge. Everything below, such as each difference, fades on its own as it nears the docked row, so it slides under it rather than across it.
- **The checklist rises with the card's edge**, and comes up from half opacity to full as the card folds.

Each scroll sets a few dozen styles directly on the marked parts rather than rendering, so a frame's work stays small.

### A scroll, a drag, and a click

A fold is never left partway:

- **A drag scrubs it** a pixel at a time. Let go slowly inside the fold and it lands on the nearer form. Let go with a flick and the coast that would follow lands on the nearer form instead of in between, so a flick goes the whole way to one form or the other.
- **A wheel** gives no letting go, so a fold it leaves partway finishes 120ms after the scroll rests, the way the wheel was turning.
- **A click on the pill** on the card's bottom edge glides the page to the top, or to the fold's end. The pill reads as a handle to grab, as a phone's sheet grabber does, and its chevron turns over at halfway, pointing the way a press would take it.

A drag draws the fold as it goes. Everything else, a click, a landing after a drag, a wheel's rest, a flick's coast, and the flight's start, plays as one motion: what travels goes straight to its place, every part together, rather than playing the drag's sequence fast (`blendLooks`). With Reduce motion on, the fold still follows the pilot's own scroll and jumps the rest of the way where it would glide ([what Reduce motion changes](../how-it-works/what-does-reduce-motion-change.md)).

How a scroll box coasts and glides in general is in [how the apps' pages move](../how-it-works/how-do-the-apps-pages-move.md).

## The folded row's badges

Each head in the row carries a badge at its lower right, so the crew's state reads at a glance with the names gone (`BadgedHead` in `src/packages/crew/src/badged-head.tsx`):

- **A green check** once the pilot is ready.
- **A red cross** while they're out of the flight or their link is lost.
- **An empty ring** while the countdown waits on them, this pilot's own included.

Badges fade in as their head lands. The row has room for 7 heads beside Ready and the countdown, so past 7 pilots it shows 6 heads and a count of the rest, such as +3 (`ROW_HEADS` in `src/packages/crew/src/in-preflight.ts`). The banner's preflight summary shows the same row from the same code.

## Why the page keeps the card's height

As the card shrinks, an empty room under it grows by the same amount (`spacer` in `use-card-fold.ts`), so the page keeps the whole card's height and folding never changes how far the page can scroll. If it did, a fold could change the scroll, which would change the fold, and the page could fold and unfold itself in a loop.

A checklist that runs past the page by less than the fold would stop the scroll before the card had folded all the way, so the page leaves room under it to make up the difference (`roomUnder` in `fold-room.ts`). That room grows at once, and shrinks or goes only when it's off by more than a pixel. The sim's engine rounds heights on a zoomed page, so the same page can read a pixel longer or shorter once the room is there, and a room that followed every reading went back and forth between two sizes until React, the library the app is built with, gave up and took the whole app off the screen. A scroll within 1.5px of the fold's end counts as its end, since a zoomed page's scroll can stop a whole pixel short.

The room's fix held in a flight where the app had gone black, with the checklist shortened by every length from 1 to 440 pixels (measured on MSFS 2024 SunRise 12.2.282174.999, 2026-12-17, in the C172, on a tablet 575px wide). [The change](../changes/2026-12-17-the-efb-app-went-black-in-preflight.md) tells the story.

## When it folds

Only during preflight, when the checklist waits under the card. Before preflight and once the flight starts, nothing waits there, so the card doesn't fold, and the pill isn't there. The pill also hides while the page is too short to scroll, as it usually is when a profile gives the crew no checklist.

When the flight starts with the card folded, the row goes and the card unfolds by itself over 380ms.

## In the sim

The card's pin, `position: -webkit-sticky`, and the fold's clips and masks drew in the SDK's CoherentGT Debugger as they do in a browser (seen on 2026-11-01). In the sim's own EFB the card stayed pinned while folded and opened whole as the flight started (seen on MSFS 2024 SunRise 12.2.282174.999, 2026-12-17, in the C172). What the fold costs a frame there hasn't been measured.

We settled the fold on 2026-10-30 and 2026-10-31.

## History

- 2026-12-17: The room under a short checklist followed every measurement of the page, and a scroll counted as the fold's end only within a pixel of it. On a zoomed page the first could loop until the app went black, and the second left the card a pixel short of folded on Small and Medium tablets ([the change](../changes/2026-12-17-the-efb-app-went-black-in-preflight.md)).
