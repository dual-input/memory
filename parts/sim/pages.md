---
name: Pages
also: [documents, document, HTML, mainUi, VCockpit, VLivery, VLogic, gauge, HTML gauge, livery painting, the inspector, 127.0.0.1:19999, CommBus, WebSocket, Origin, coui://]
date: 2026-12-18
---

Every screen the sim draws with HTML is a page of its own, also called a document: the [menu](menu.md), the toolbar, the [EFB](efb.md), each [in-game panel](in-game-panels.md), and each of a cockpit's instruments, which the sim calls gauges. Each runs in [Coherent GT](coherent-gt.md), the sim's browser engine, and each has its own set of what it can reach, such as the sim's variables, the CommBus, or a program on the same PC.

The sim's inspector, a debugger on 127.0.0.1:19999, lists every page that's open and runs JavaScript in any of them, which is how most of what's here was measured. Dual Input's code runs in four kinds of page: the EFB's, the banner's panel, the menu's, and each cockpit panel's. The notes here say what each kind of page can reach and which objects get pages at all.

## What a page can reach

- [Can a page in the sim reach a program on the same PC?](../../notes/findings/can-a-page-in-the-sim-reach-a-program-on-the-same-pc.md) Every page we tried, by WebSocket and by HTTP on 127.0.0.1.
- [Does a page's WebSocket close when the page goes?](../../notes/findings/does-a-pages-websocket-close-when-the-page-goes.md) No, so a program has to notice a page fall silent.
- [Which of the sim's pages hear the CommBus?](../../notes/findings/which-of-the-sims-pages-hear-the-commbus.md) Every one we tried but `transition`.
- [How can a script list what a panel hears on the CommBus?](../../notes/findings/how-can-a-script-list-what-a-panel-hears-on-the-commbus.md) The [CommBus](commbus.md) is a part of its own.
- [Which of the sim's pages can read an `L:` variable?](../../notes/findings/which-of-the-sims-pages-can-read-an-l-variable.md) Those with `SimVar`, which leaves out the menu's.
- [Which of the sim's pages can make the world map's requests?](../../notes/findings/which-of-the-sims-pages-can-make-the-world-maps-requests.md)
- [How does an add-on get a script into the toolbar's page?](../../notes/findings/how-does-an-add-on-get-a-script-into-the-toolbars-page.md)

## What an instrument holds

- [What does a cockpit instrument hold in its fields?](../../notes/findings/what-does-a-cockpit-instrument-hold-in-its-fields.md) A simple gauge a handful of values of its own, and a modern GPS about 149,000.

## Which objects get pages

- [Which objects does the sim run an HTML gauge on?](../../notes/findings/which-objects-does-the-sim-run-an-html-gauge-on.md) Only the pilot's own aircraft and what's attached to it.
- [Can a livery painting show a page on an object of ours?](../../notes/findings/can-a-livery-painting-show-a-page-on-an-object-of-ours.md) No, on none we found.
