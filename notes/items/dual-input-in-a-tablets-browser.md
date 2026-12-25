---
title: Dual Input in a tablet's browser
about: [efb-app, architecture/core/clients]
date: 2026-12-25
type: feature
status: later
code: [src/apps/core/src/edges/sockets.rs, src/engines/messages/src/clients.rs, src/engines/page-client/src/page-client.ts, src/platform/efb-shell, src/sim-package/pages/efb.tsx]
---

A pilot at home could open Dual Input's app on a real tablet beside them, and see the crew or take control there. It would be the same app that runs on the tablet inside Microsoft Flight Simulator, the EFB. Today it runs only there, and no other device can reach it.

In VR, the EFB stays the way to it, since a pilot can't see a real tablet.

## What it can stand on

- **The app already runs in an ordinary browser.** The page we develop it on shows all of it, on made-up data (`src/platform/efb-shell/dev/`). Only one file touches the sim's own framework ([why](../decisions/why-does-the-efb-app-touch-the-sims-framework-only-to-register.md)), and what the app asks of the sim, such as opening the EFB, goes through one object that this page swaps for an empty one (`NO_SIM`).
- **There's one way to talk to the core,** Dual Input's main program on the pilot's PC. Every app and page of ours [uses the same messages](../how-it-works/how-does-a-client-talk-to-the-core.md), and nothing in them depends on where the app runs. We kept it that way with a tablet in mind (user, 2026-10-15).
- **It fits its screen.** The app [scales itself](../decisions/why-does-the-efb-app-scale-with-zoom.md) to the shorter side of whatever it's on. It has no layout of its own for a tablet held sideways.

## What to find out first

**Whether it works with a finger.** The app [listens for a mouse only](../decisions/why-does-the-kit-listen-for-mouse-events-and-ask-for-the-keyboard-itself.md), and taking control means holding a button for about a third of a second. Browsers usually report a touch as a mouse click only once the finger lifts, so the hold probably won't work (unverified). Opening the development page on a tablet settles it, and shows how the rest feels. It takes no sim.

## What it needs

- **A way in from the home network.** The core [accepts connections from its own PC alone](../decisions/why-does-nothing-reach-the-core-from-beyond-the-pc.md), and opening that up was left to this item's design. Windows' firewall is in the way too: [our rule](../how-it-works/how-does-dual-input-get-its-firewall-rule.md) lets in UDP, and a browser would connect over TCP.
- **Something that serves the page.** The core serves no web pages. If the page comes from the pilot's own PC, it always has the core's version, which the app insists on.
- **A lock on that way in.** An app that's connected can do anything the EFB app can, taking control included, so other devices in the house must not get in. The idea so far is a QR code on the PC, which holds its address and a secret for the tablet. The core also [turns away web pages that aren't the sim's](../decisions/why-does-the-core-accept-a-websocket-only-with-the-sims-origin-or-none.md), so it has to learn to accept this one.
- **An address that stays the same.** The core takes a new port each time it starts. In the sim, the app hears it over a channel that only the sim's pages have.
- **A name of its own.** Each app says what it is when it connects. As `efb-app`, a tablet would be sent orders meant for the page in the sim, such as opening the EFB or turning active pause on (`src/engines/messages/src/clients.rs`).

Some of the app also belongs to the sim or the PC, so on a tablet it has to go or work differently:

- Opening and closing the banner, which the app in the sim has to keep doing alone
- Updates, the firewall warning, and Start with Windows, which come from [the tray app](../decisions/why-does-the-efb-app-talk-to-the-tray-app-directly.md) and reach only pages on that PC
- Joining with a code from the clipboard, and Learn more, which both act on the PC

## What to decide

- **What a tablet may do.** Everything, or only some of it, such as looking and taking control.
- **Whether an unencrypted connection is fine at home.** Without a certificate, the page and all it sends, the secret included, could be read by others on the same network.
- **What it shows while the sim is closed.** The core starts only once the sim does, so if the core serves the page, there's nothing to open before that. The tray app runs from login, so it could serve the page instead.

Checked against the code on 2026-12-25.
