---
title: A crew of 25 fits on our relay
about: [architecture/network/relay]
for: [pilots]
date: 2026-12-19
commits: [e44064b5]
code: [src/relays/relays.toml]
---

A crew of up to 25 can fly with every pilot connected through our relay. Before, with seven, a pilot flying who also shared AI traffic and ATC audio had their cockpit changes arrive 9 seconds late or more, and 25 never got through preflight.

The relay server had room. It was [the limit we set on what each pilot may send through it](../how-it-works/how-does-a-core-send-what-matters-first.md#pacing-through-a-relay), 256 KiB a second, so that nobody can crowd out the rest. The pilot flying sends a copy of everything to each of the others, and reached it alone. It's 2 MiB a second now, of which that pilot uses 40% in [a crew of 25](../decisions/how-many-pilots-can-a-crew-have.md).

Each release carries the limit its PCs keep to, so pilots get this with the release after 0.6.0.

**Watch for:** the relay's own load, now that one pilot may send it eight times as much ([does one small droplet carry the relay on a busy evening?](../items/does-one-small-droplet-carry-the-relay-on-a-busy-evening.md)).
