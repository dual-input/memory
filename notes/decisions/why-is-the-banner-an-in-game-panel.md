---
title: Why is the banner an in-game panel?
about: [efb-app/banner, sim/in-game-panels]
date: 2026-10-04
rests_on: [does-simconnect-text-show-the-pilot-anything, which-objects-does-the-sim-run-an-html-gauge-on, can-a-livery-painting-show-a-page-on-an-object-of-ours, how-does-a-package-ship-a-texture-of-its-own, does-the-sim-read-a-texture-file-again-after-it-changes, how-does-code-open-an-in-game-panel, what-does-an-in-game-panel-do-to-the-cockpit-behind-it]
code: [src/sim-package/panel/InGamePanels/dualinput-banner.xml, src/sim-package/pages/banner.html, src/platform/banner]
---

Because of the ways we tried to show a pilot notifications over the cockpit, an in-game panel is the only one that draws a page of ours sharp, in screen space, and takes clicks. A text sent through SimConnect showed the pilot nothing they noticed. A panel held in front of the pilot's eye as an object of our own could carry no page, only a picture, and that picture smeared as the view moved and was cut by the cockpit. So the banner shows, and the EFB app is where the pilot does things.

The [banner](../../parts/efb-app/banner.md) is Dual Input's panel at the top right of the sim's screen, which shows a pilot its notifications as cards, and during preflight a summary of the crew. An in-game panel is the kind of window the sim's toolbar opens for add-ons over the sim's view ([in-game panels](../../parts/sim/in-game-panels.md)). We went through these ways on 2026-10-04, all in the Black Square Baron 58P on MSFS 2024 SU6, and each choice below was made that day.

## A text from SimConnect

SimConnect, the sim's interface for programs, has a call, `SimConnect_Text`, that asks the sim to show a line of text or a short menu. The sim answered two of our three texts as displayed, and the pilot, watching at each, saw none of them. The MSFS 2020 SDK calls it deprecated ([does SimConnect text show the pilot anything?](../findings/does-simconnect-text-show-the-pilot-anything.md)).

We dropped it without trying further, since an object of our own carrying an HTML gauge, the next way below, would let us decide how a notification looks and where it sits.

## A panel held in front of the pilot, as an object of ours

The idea was a pair of AR glasses: an object of our own spawned in the world, held 35cm ahead of the eye every frame by our module, drawing an HTML page.

- **No page on it.** An object of our own got no gauge, the sim's word for an HTML instrument, from its own `panel.cfg`, and an AI copy of the pilot's aircraft ran none of its cockpit gauges. The sim seems to run gauges only on the pilot's own aircraft ([which objects does the sim run an HTML gauge on?](../findings/which-objects-does-the-sim-run-an-html-gauge-on.md)). An attachment to the pilot's aircraft does run gauges, but the aircraft's own files list its attachments, and we won't add or change a file for each aircraft ([does Dual Input ever change another developer's package?](does-dual-input-ever-change-another-developers-package.md)).
- **No painting on it.** A livery painting, the page the sim draws an aircraft's tail number with, opened its page for our object but nothing it drew reached the object, on none of six kinds of object we spawned. Where paintings do show, they redraw about once every 2s and take no input ([can a livery painting show a page on an object of ours?](../findings/can-a-livery-painting-show-a-page-on-an-object-of-ours.md)).
- **A picture did show.** A texture we wrote ourselves, shipped in our package, showed the card sharp and see-through on our object ([how does a package ship a texture of its own?](../findings/how-does-a-package-ship-a-texture-of-its-own.md)). The sim reads a texture file once and keeps it, letting go somewhere between 30s and 3.5 minutes after its object is gone, so a pool of files could have carried new notifications ([does the sim read a texture file again after it changes?](../findings/does-the-sim-read-a-texture-file-again-after-it-changes.md)).

With no page on the object, it couldn't take a click, so at that point we split the job: the banner would only show notifications and the preflight summary, and the EFB app and the desktop app would take the pilot's input.

Then the pilot looked around the cockpit with the card and a banner up as pictures on the object. The text smeared while the view moved, and parts of the cockpit sometimes cut into it, since the object sits in the world, behind whatever is nearer the eye. So we parked the object for an in-game panel.

## The in-game panel

An in-game panel is drawn in screen space, over the cockpit, so it neither smears nor gets cut, and its page is ours, drawn sharp, with CSS motion. Our test panel took the pilot's clicks, and code in the EFB's page and the toolbar's opened and closed it with no click ([how does code open an in-game panel?](../findings/how-does-code-open-an-in-game-panel.md)). So the banner could carry its own buttons again.

What it costs: the sim blurs the cockpit behind every pixel a panel paints, so the banner paints nothing but its cards ([what does an in-game panel do to the cockpit behind it?](../findings/what-does-an-in-game-panel-do-to-the-cockpit-behind-it.md)), and a panel's size counts in the screen's height ([how big can an in-game panel be?](../findings/how-big-can-an-in-game-panel-be.md)). How the box came out is [why the banner is a box of opaque cards](why-is-the-banner-a-box-of-opaque-cards.md).

## The split it led to

The banner shows, and the EFB app takes the pilot's input. The split outlived its reason: once the banner was a panel that takes clicks, it kept to showing. Its cards take only the clicks that belong to them, an × or a drag to dismiss one, Dismiss all on the line below them, a click that opens the EFB app where the card is explained or acted on ([where a click on the banner opens the app](../how-it-works/where-does-a-click-on-the-banner-open-the-app.md)), and this pilot's Ready on the preflight summary. Everything else a pilot does with Dual Input is in the EFB app. The desktop app's share went too: since 2026-10-25 the tray app's window shows only its own screens ([why the EFB app is Dual Input's one full window](why-is-the-efb-app-dual-inputs-one-full-window.md)).

The banner exists so a pilot sees what needs them while the EFB is closed, and the EFB app's code is what opens it ([why the EFB app's code opens the banner and keeps it open](why-does-the-efb-apps-code-open-the-banner-and-keep-it-open.md)).

## Left open

How the banner shows in VR, and in outside views, which no run has tried.
