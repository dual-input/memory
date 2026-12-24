---
name: Clients
also: [client protocol, WebSocket, hello, alive, bye, slice, client state, command, unit message, notification, settings, settings.json, port file, port.json, Origin, tokio-websockets, page-client, panel bridge, VCockpit.js, panel module, cockpit panel]
date: 2026-12-18
code: [src/platform/clients/, src/engines/page-client/, src/platform/panel-bridge/, src/apps/core/src/edges/sockets.rs, src/engines/messages/src/clients.rs]
---

A client is a program on the pilot's own PC that connects to the core: the EFB app, the banner, the menu script, the panel bridge in each cockpit panel, the desktop app, and the profile extension. Each holds one WebSocket to the core and speaks one protocol of small JSON messages over it, through which it shows what the core holds and asks it to do things.

The core decides; a client shows and asks. A feature reaches its clients through slices of its state, which the core sends to the clients that show them, through commands the clients send, and through messages of its own. The pages inside the sim find the core through its announcements, and the panel bridge, which our copy of the sim's `VCockpit.js` loads into every cockpit panel, runs the features' panel modules there.

Clients are part of [the core](../core.md).

## Start here

- [How does a client talk to the core?](../../../notes/how-it-works/how-does-a-client-talk-to-the-core.md)
- [How does a unit reach the core's clients?](../../../notes/how-it-works/how-does-a-unit-reach-the-cores-clients.md)
- [How does a page in the sim find and join the core?](../../../notes/how-it-works/how-does-a-page-in-the-sim-find-and-join-the-core.md)
- [How does our VCockpit.js load the panel bridge?](../../../notes/how-it-works/how-does-our-vcockpit-js-load-the-panel-bridge.md)
- [Why do the sim's pages find the core over the CommBus?](../../../notes/decisions/why-do-the-sims-pages-find-the-core-over-the-commbus.md)
- [Why do cockpit panels connect only in a session?](../../../notes/decisions/why-do-cockpit-panels-connect-only-in-a-session.md)
