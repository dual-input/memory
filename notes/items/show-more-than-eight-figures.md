---
title: Show more than eight figures
about: [figures]
date: 2026-12-19
type: feature
status: later
code: [src/engines/messages/src/avatars/slots.rs]
---

Each PC shows at most eight of the figures that stand in for pilots, while [a crew can have 25](../decisions/how-many-pilots-can-a-crew-have.md). Later we want far more than that: passengers who ride along in the cabin, which in an Airbus A320 could be almost 200 people (user, 2026-12-19). That comes much later, after the figures themselves [look good enough](../projects/better-figures.md).

The limit is memory, not frame rate. Dual Input hands all the figures to its module in the sim in [one block](../how-it-works/how-does-each-pc-draw-the-figures.md#what-figure-is-fed), and SimConnect, the sim's interface for add-ons, allows 8,192 bytes for one. The yokes' animations take about 3,200 of them, and each figure about 600. Drawing them is affordable: [180 in plain view cost about 7ms a frame](../findings/what-do-many-figures-cost-the-frame-rate.md) with every joint moving, and almost nothing out of view.

- **For a crew of 25,** a few more blocks would do, with the figures spread over them.
- **For a full cabin,** 200 figures would need about 120 KB that way. Passengers mostly sit still, so they could send and store much less than a pilot's full pose. To draw them for less too, they could be updated less often, a few at a time, with a lighter model whose seated version leaves out the legs that a seat hides. A seat map would say who sits where, and anyone with no seat would show as a head (user, 2026-10-05).

The network needs an answer of its own for a full cabin. Every pilot's PC connects to every other's, which works for 25 and wouldn't for 200. The old record has an idea for it: passengers only receive, from one of the crew's PCs or passed along from one passenger to the next (`record/areas/product/ideas.md`, "Join modes").
