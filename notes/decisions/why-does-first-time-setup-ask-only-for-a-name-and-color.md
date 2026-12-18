---
title: Why does first-time setup ask only for a name and a color?
about: [efb-app]
date: 2026-11-25
rests_on: []
code: [src/platform/efb-shell/src/setup, src/platform/efb-shell/src/frame.tsx, src/platform/session/src/lib.rs, src/engines/messages/src/session.rs, src/engines/messages/src/clients.rs]
---

Because a name and a color are all Dual Input needs from a new pilot before they can fly with others, and everything else setup once checked shows elsewhere in the [EFB app](../../parts/efb-app.md) anyway. The crew sees each pilot by their display name and by their figure, the simple person drawn in their color that shows where they are in the aircraft. So setup is one card, shown once, which the pilot can get through with a single press of Continue.

## The card, and when it shows

Setup is a screen of the EFB app's own, which takes the whole window, with no header and no tabs (`SetupFlow` in `src/platform/efb-shell/src/setup/setup-flow.tsx`). It opens straight onto the card, with no greeting: "How should others see you?", then the name and color card, beside a portrait of the pilot's figure whose head follows the cursor, and Continue.

It shows until the pilot has pressed Continue once. Continue saves the name, the color, and the setting `app.setup-done` in the core, Dual Input's service, which keeps every setting, and from then on the app opens on its tabs (`src/platform/efb-shell/src/frame.tsx`). It can't save an empty name, so every member of a session has one.

When the core is down, or the add-on in the sim is from another version than the core, the app shows that case's own screen in setup's place, since nothing works until it's mended. While the core reconnects, setup stays, dimmed under Reconnecting, which takes every press, so a Continue can't be lost.

The same card is on the Figures tab, where the pilot changes either later, as the line under the card says ([the Figures tab](what-does-the-figures-tab-show.md)). The room around it is there for more steps, if setup ever needs them.

## The name starts as the Windows username

The name field starts with the pilot's Windows username, which the core reads, selected, so the pilot types over it or presses Continue, and a line under the card says where it came from. The color starts at orange.

Dual Input keeps the display name and the Windows username apart once the name is set, even when they match.

## A name runs to 20 characters

A display name holds at most 20 characters, since each place the app names a pilot, such as a crew row or Join's question, has room for a short name, and a name with no limit would overflow it.

- The name fields stop there (`NAME_MAX` in `src/platform/efb-shell/src/setup/identity-card.tsx`).
- Setup cuts the Windows username to 20 before it fills the field.
- The core refuses a longer one from any app: the session crate declares its `session.name` setting as text of at most 20 characters (`src/platform/session/src/lib.rs`, from `NAME_MAX_CHARACTERS` in `src/engines/messages/src/session.rs`), and `clients.set-setting` changes nothing for a value that doesn't fit (`SettingKind` in `src/engines/messages/src/clients.rs`).

Windows holds a local account's name to the same 20: "The name of the user account can have as many as 20 characters." (read in Windows 11 Pro's `net help user`, 2026-10-29). So a username fits as it is. Whether a Microsoft account's username keeps to it too is unverified, and the cut covers it if not.

## Where the checks it dropped show now

Setup once ran four checks before the card. Each failure they could find shows somewhere a pilot sees it once setup is done, so the checks only held the pilot back from the card:

- **The PC offline, our servers out of reach, and Windows Firewall blocking Dual Input** are rows in [the header](why-does-the-header-show-only-what-needs-the-pilot.md), under the titles setup used, with Fix on the firewall's. The header reads what setup read: the core's check of what the PC reaches, and the tray app's word on the firewall rule.
- **The service down** has the window's Not running and Closed screens, which already showed in setup's place, so that check could only pass.
- **An add-on from another version** has the window's own screen, whose red box has the same title, words, and Restart the sim as setup's failure box had.

## What it leaves out

**A color of the pilot's own.** The figure in the sim takes only an index into our palette of colors, so a custom color would mean drawing a ring of hues after the palette and saving a place on it, which changes how the figures work. We set that aside on 2026-10-28.

## History

- 2026-11-25: Setup greeted the pilot for 2s, then checked "Dual Input service", "Dual Input sim add-on", "Our servers", and "Windows Firewall" one at a time, which took about 7s, and stopped at a failure. Its box offered Restart the sim for an add-on from another version, and Continue anyway for the PC offline, our servers out of reach, or the firewall, with Fix beside it for the firewall ([issue 8](https://github.com/dual-input/dualinput/issues/8)). We dropped the checks, since each failure shows elsewhere, and later the same day the greeting.
- 2026-10-25: The name field started empty, since a call of 2026-10-16 had nothing fill it from the Windows account.
