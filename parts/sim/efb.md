---
name: The EFB
also: [EFB, electronic flight bag, tablet, efb_ui.html, efb_os.js, efb_os.css, EFB API, EFB_API, BootMode, PanelSize, OPEN_BY_KEY, TOGGLE_EFB, Tablet size, Tablet orientation, MSFS Avionics Framework, msfssdk, FSComponent, "@microsoft/msfs-sdk"]
date: 2026-12-18
---

The EFB, short for electronic flight bag, is the tablet the sim gives a pilot in every flight and at Free flight's world map, which opens with the Tab key. It runs apps, the sim's own and add-ons', inside one page of the sim's, and Dual Input's [EFB app](../efb-app.md) is one of them.

An app joins the EFB through the EFB's own API, gets a share of the tablet's page to draw in, and runs there with the EFB closed too. The EFB is built on the MSFS Avionics Framework, the library Microsoft, Asobo, and Working Title wrote for the sim's glass cockpits and tablet apps. The notes here say what an app gets from the EFB, measured with test apps of ours, and the probes behind them are in `experiments/areas/interface/`.

How the EFB's page runs code, and what it can reach, is under [pages](pages.md), and what its browser engine draws, under [Coherent GT](coherent-gt.md).

## What an app gets

- [How does an app join the sim's EFB?](../../notes/findings/how-does-an-app-join-the-sims-efb.md) Through the EFB's API, and with `BootMode` 2 its code runs from the sim's start, with the EFB closed.
- [Can code open the sim's EFB onto an app?](../../notes/findings/can-code-open-the-sims-efb-onto-an-app.md) From the EFB's own page, with `TOGGLE_EFB` and then `OPEN_BY_KEY`.
- [What size is an EFB app's page?](../../notes/findings/what-size-is-an-efb-apps-page.md) About 468 by 660 of the EFB's units in portrait, at each of the tablet's sizes.
- [What does an EFB app get from the mouse and keyboard?](../../notes/findings/what-does-an-efb-app-get-from-the-mouse-and-keyboard.md) Mouse and keyboard events only, with keys by `keyCode`.
- [How often does the EFB's page draw?](../../notes/findings/how-often-does-the-efbs-page-draw.md) 15 frames a second, half the rate of the sim's other pages.

## Its styles and its framework

- [What does the EFB's stylesheet offer an app?](../../notes/findings/what-does-the-efbs-stylesheet-offer-an-app.md) A theme, the Roboto fonts, and the styles of the EFB's own controls.
- [What do the sim's stylesheets set around our pages?](../../notes/findings/what-do-the-sims-stylesheets-set-around-our-pages.md) They style bare elements, which a page of ours has to undo.
- [Does React run in the sim's EFB?](../../notes/findings/does-react-run-in-the-sims-efb.md) Yes, about as fast as the sim's own framework on the changes our screens make.
- [Can the MSFS Avionics Framework run outside the sim?](../../notes/findings/can-the-msfs-avionics-framework-run-outside-the-sim.md) Yes, but not as npm ships it.
