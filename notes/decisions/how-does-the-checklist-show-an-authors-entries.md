---
title: How does the preflight checklist show an author's entries?
about: [efb-app/session-tab]
date: 2026-12-16
rests_on: []
code: [src/platform/efb-shell/src/session/checklist.tsx, src/features/state-sync/efb/part.tsx, src/features/state-sync/core/src/lib.rs]
---

As written, whatever their length: each row is a name, a line of dots, and a value, as an aircraft's printed checklist reads, and a name or a value an author writes needs no format to fit. The preflight checklist sits under the session card on the Session tab during preflight, the stretch before a session's flight starts, and lists what pilots should do before they start flying. Every pilot gets the same one.

How an author adds items is in the docs, at [Preflight checklist](https://docs.dualinput.app/profile-authors/preflight-checklist), what the profile's `checklist` holds is in [what a profile tells pilots](../how-it-works/what-does-a-profile-tell-pilots.md), and what a pilot sees of it beside the rest of sync is in [what a pilot sees of sync](../how-it-works/what-does-a-pilot-see-of-sync.md).

## What's on it, and in what order

The checklist's rows come from the core, Dual Input's program on the pilot's PC, which builds them as the aircraft's profile loads (`checklist` in `src/features/state-sync/core/src/lib.rs`):

1. **The counted controls**, each with its default as the value to set. These are controls whose value Dual Input can't read, so it counts their steps from that default, the control's [shadow value](../how-it-works/how-does-a-shadow-value-work.md). Each PC counts from its own aircraft, so a control that starts off its default lands off the crew's value, whoever flies.
2. **The items of the profile's `checklist:` block**, in the order the author wrote them.
3. **The items of its modules' blocks**, the shared pieces a profile imports, each module's in its own order.

An item can name the aircraft's variants it applies to, and one for another variant stays off. An item is anything pilots should do before they start flying, for the best experience in the aircraft, not only what syncing needs. The subtitle still says "Check these before you click Ready, so every cockpit starts in sync.", since most items will be about syncing well, and the words nudge pilots to do them.

The counted controls were the pilot flying's alone until 2026-12-15, when every pilot got the whole checklist ([every pilot gets the Preflight Checklist](../changes/2026-12-15-every-pilot-gets-the-preflight-checklist.md)): each PC steps a counted control from its own count, so one pilot's knob at its default says nothing about another's. With no rows at all, the checklist doesn't show.

State sync's part of the app draws it (`src/features/state-sync/efb/part.tsx`), through the slot every feature has under the card in preflight ([how a feature shows itself in the EFB app](../how-it-works/how-does-a-feature-show-itself-in-the-efb-app.md)). To a pilot whose checklist has a row, the banner's preflight summary says "Your preflight checklist is in Dual Input's EFB app".

## Why names and values need no format rules

Authors write names, values, and descriptions however they like, and Dual Input writes some rows itself, from the counted controls, where nobody can fix a long name by hand. So the rows fit any text rather than a format limiting it (`Checklist` in `src/platform/efb-shell/src/session/checklist.tsx`):

- **A value never truncates.** It takes up to half the row and wraps past that.
- **A name is cut hard at the line's edge**, with no ellipsis, and while the pointer rests on its row, it slides left to show its end, after half a second, at 50px a second, and back once the pointer leaves. It slides with Reduce motion on too, since a jump to its end would take its start away unread.
- **The dots** fill whatever room is between, and at least three always show.
- **Names and values read as written, with the first letter a capital**, so "cabin PRESS valve" reads "Cabin PRESS valve". Nothing else changes, so an author's capitals for a cockpit's labels stay.
- **An item's optional `description`** shows under its name, smaller and dimmer, at any length. An item's text is its `description`, so `notes` means one thing in a profile: what the authors' slip on home shows.
- **Each row is checked by its ID**, `state.` and the entry's key for a counted control, or `checklist.` and the item's key, so an entry and an item that share a key still check apart.

The rows are set in B612 Mono, the typeface Airbus made for its cockpit displays. Each row is at least 44px tall, so a VR controller's pointer lands on one without careful aim, and a checked row turns green, its box drawn as an avionics display draws one.

## Checking rows, and Reset checklist

Checking is up to each pilot, and Ready doesn't wait on the boxes. Reset checklist, under the rows, unchecks them all at once with no question, since nothing is lost that a pilot can't check again ([how the app confirms a dangerous action](how-does-the-app-confirm-a-dangerous-action.md)). It's disabled until a row is checked, so the list's end never moves.

We dropped clearing the checks by themselves on a reload of the flight, since a clear on a signal that wasn't a reload would take away a pilot's work. But the checks live only in the app's page, so they go whenever the checklist leaves the screen: when this pilot leaves the session's flight, a reload of the flight included, when preflight ends, and when the EFB's panel reloads.

## Its opacity while the card is open

While the session card shows whole, the whole checklist, its title and subtitle included, shows at half opacity, so a pilot new to the page takes in the crew and Ready first. It comes up to full as the card folds, in step with the fold, and at once under the pointer, so it never reads as disabled. [Why the session card folds](why-does-the-session-card-fold-as-the-page-scrolls.md) says how that works.

## What it leaves out

- **A counted control's `notes`**, which home's slip already shows with every entry's.
- **How a value displays.** A counted control's value is its default as a bare number, with no unit, no zero padding, and no switch label, such as "0" for a heading bug.
- **A late joiner**, who skips preflight and so never sees a checklist.

## Left open

- Keyboard focus on a row doesn't bring the dimmed checklist up to full, though we meant it to with the pointer ([an item](../items/the-dimmed-checklist-ignores-keyboard-focus.md)).
- Keeping the checks in the core, so a reload of the EFB's panel wouldn't lose them, went with the automatic clear.

We settled the checklist on 2026-10-30 and 2026-10-31, gave it to every pilot with authors' items on 2026-12-15, and kept counted controls' notes off it on 2026-12-16.
