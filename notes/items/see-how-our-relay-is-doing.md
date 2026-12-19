---
title: See how our relay is doing
about: [architecture/network/relay]
date: 2026-12-19
type: feature
status: new
---

We can't see what [our relay](../../parts/architecture/network/relay.md) is doing without logging in to its server. [status.dualinput.app](https://status.dualinput.app) only says whether it answers. The user wants a way to watch it: how many people are connected, what's going on right now, and how the server is coping (user, 2026-12-19). How it should look is still to be talked through.

iroh-relay, the program the relay runs, can report numbers of its own, and we have that turned off (`enable_metrics = false` in `src/relays/deploy.ts`). Who may see them needs care, since the relay's server is open to the internet.

It would also answer [whether one small droplet is enough](does-one-small-droplet-carry-the-relay-on-a-busy-evening.md).
