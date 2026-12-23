---
title: What does a pilot see of sync?
about: [sync/state-sync]
date: 2026-12-15
code: [src/features/state-sync/core/src/notices.rs, src/platform/cockpit-stream/src/lib.rs]
---

Mostly, a pilot sees the other pilot's switches, knobs, and displays move in their own cockpit, with no message. Sync speaks up in three cases: before the flight, when a control couldn't be synced, and while one cockpit catches up with another.

Messages appear as cards on the banner, a small panel at the top right of the sim's window. Clicking a card opens Dual Input's app on the EFB, the tablet in the cockpit.

## Before the flight

Preflight is the crew's shared preparation before the flight starts. Switches don't sync yet, so the banner and the app ask pilots to "Avoid unnecessary cockpit interactions until the flight starts, as some may not sync."

- **The checklist.** The app's Session tab lists what to set by hand before pressing Ready. It has the controls [whose value Dual Input can only count](how-does-a-shadow-value-work.md), each with its starting value, and anything else the author of the aircraft's profile added. Every pilot gets the same list, or none if it's empty. Ticking it is optional, and late joiners don't see it.
- **The Ready button.** It stays disabled until the aircraft [has settled](when-does-an-aircraft-count-as-settled.md), about 30 seconds after the pilot clicks the sim's Ready to fly. Pointing at it shows why.

## When a control couldn't be synced

A warning card names the control and the pilot whose cockpit it may not match:

> **Couldn't sync Beacon**
> Yours may differ from James's.

That's the pilot whose change it was, or the pilot flying if it was nobody's. If that would be the pilot reading the card, it says "the crew's".

It means one of these:

- The control [didn't show the new value](how-is-a-write-checked.md) within 1.5 seconds of being set.
- The control [stopped syncing](when-does-an-entry-stop-syncing.md) until the profile loads again.
- Its value couldn't be read from a gauge, or was too large to send.

The card doesn't say which, but the core's log does. The core is Dual Input's program on the pilot's PC.

A card stays for 6 seconds. Each control is named only once until the profile loads again, even if it fails again. Controls that fail within 6 seconds of each other share one card, such as "Couldn't sync 3 controls", with a list. The app keeps no list of them afterwards.

A pilot who isn't flying gets no card when a control that belongs to the pilot flying, such as the trim, [doesn't take its value](../decisions/why-does-a-following-machine-not-warn-about-the-pilot-flyings-entries.md).

## While a cockpit catches up

A pilot who joins late, or whose connection was cut, sees "Catching up with James" and "Anything you move in the cockpit now will be reset." If they aren't flying, their synced displays are locked under a red-orange layer, and they can't take control while they're connected to the pilot they're catching up with. Then the card changes to "Caught up with James". After a [catch-up](how-does-a-catch-up-run.md), it adds that pages and flight computer entries may still differ.

The warning about moves being reset is only true of a catch-up. After a cut connection, Dual Input usually [replays what was missed](how-does-a-replay-after-a-cut-link-work.md) instead, and during that, changes to shared controls are still sent to the crew.

The catch-up that every cockpit but the pilot flying's runs as preflight ends shows no card, though the displays lock until it's done.

## A control that moves back

If a pilot who isn't flying moves something that belongs to the pilot flying, such as the throttle, it [moves back by itself](../decisions/why-is-a-following-pilots-change-put-back.md), with no message.

Pilots also aren't told when their change [loses to another pilot's](which-of-two-changes-to-one-entry-wins.md), or when a control that Dual Input only reads differs between cockpits. People who write profiles can see all of this in [the Sync log](../../parts/profile-extension/sync-log.md) of Dual Input's VS Code extension.

## When little or nothing can sync

- **"No profile for this aircraft"** means Dual Input has no file describing its controls, so the cockpits won't sync. It's listed on the Session tab.
- **"Cockpit screens aren't syncing"** means Dual Input couldn't load into the cockpit's panels, most likely because of another add-on.

## In the code

The "Couldn't sync" card is in `src/features/state-sync/core/src/notices.rs`, and the checklist's contents are in `lib.rs` beside it. The catching-up card is `say_catching_up` in `src/platform/cockpit-stream/src/lib.rs`.
