---
title: How does a client talk to the core?
about: [architecture/core/clients]
date: 2026-10-22
code: [src/engines/messages/src/clients.rs, src/platform/clients/src/lib.rs, src/platform/clients/src/sockets.rs, src/apps/core/src/edges/sockets.rs, src/engines/page-client/src/page-client.ts]
---

Over one WebSocket on 127.0.0.1 for each client, on which every message is a JSON object with a `t` tag that says what it is. The core is the Dual Input program on each pilot's PC, and a client is any program on that PC that connects to it: the EFB app, a cockpit panel, the desktop app, and the others below. The messages are defined in the message crate's `clients` module, `src/engines/messages/src/clients.rs`, as `FromClient` and `ToClient`. A feature's own bodies, a command's arguments or a `unit` message's body, are JSON inside those messages, and each feature reads them into its own types in its own module of the message crate.

How a page in the sim learns the core's port is [its own note](how-does-a-page-in-the-sim-find-and-join-the-core.md). A program outside the sim reads it from the port file ([why](../decisions/why-do-programs-outside-the-sim-find-the-core-through-a-port-file.md)).

## The messages

| `t` | Sent by | Carries |
| --- | --- | --- |
| `hello` | A client, first | Its component, its version, and the message crate's hash as its build has it. A cockpit panel adds its panel's name, such as `VCockpit66`, and its instruments' keys |
| `alive` | Both sides | Nothing. Each side sends it every 2s, whatever else it sends |
| `watch` | A client | The slices of state it shows, after its `hello` and whenever that changes |
| `state` | The core | One slice's name and its whole value |
| `command` | A client | An ID, the command's name, and its arguments |
| `answer` | The core | The command's ID, and an error if it wasn't taken |
| `unit` | Both sides | A unit's name and a body of that unit's own, such as a panel module's press, or the clients crate's order that opens the EFB onto our app |
| `load` | The core, to a cockpit panel | The panel modules to load, each with the instruments of that panel it gets |
| `stop` | The core, to a cockpit panel | The panel modules to stop |
| `none` | The core, to a cockpit panel | Nothing for this panel, after which it closes its socket |
| `bye` | The core | Nothing. The core sends it as it quits |

A slice is a piece of one feature's state, as the clients see it, and a unit is one crate of the core with its state and handlers ([how a unit uses these](how-does-a-unit-reach-the-cores-clients.md)). Which modules a cockpit panel loads belongs with the panel bridge, the code our copy of the sim's `VCockpit.js` loads into every cockpit panel ([how it loads](how-does-our-vcockpit-js-load-the-panel-bridge.md)).

A client sends nothing but its `hello` until the core has it: anything before is logged and dropped.

### The components

A `hello` names one of six components (`component` in `clients.rs`):

| Component | The client |
| --- | --- |
| `efb-app` | Our app in the sim's EFB, the tablet in the cockpit |
| `banner` | The banner's page, in the panel the EFB app's code opens in each flight of a session |
| `menu-script` | The menu script, which our copy of the sim's BlurPage brings into the sim's menu |
| `panel-bridge` | The panel bridge in a cockpit panel |
| `desktop` | The desktop app, the tray program that runs from the pilot's login |
| `profile-extension` | The profile extension's language server, `dualinput-profile-builder serve`, which the core's `authoring` feature serves |

## Something every 2s, and who closes

Each side sends `alive` every 2s from one timer, with no record of what else went to each client, and only the core closes a socket that has been quiet for 8s ([why](../decisions/why-do-the-core-and-each-client-send-something-every-2s.md)). The clients crate's 2s tick, `tick` in `src/platform/clients/src/lib.rs`, sends every client `alive` and closes each socket it hasn't heard from in 8s.

**A late tick starts the count again.** When that tick fires more than 2s late, the core itself had stopped, suspended or starved, and heard nothing in that time, while the pages went on sending into their sockets. So the tick starts each client's 8s of quiet again from that moment, and a page that kept its socket through the core's stop keeps it. On the bench, a core suspended for 12s closed no page's socket, and each fake cockpit panel's modules carried on without loading again (core log, 2026-10-22, on stage 5).

**A client keeps its socket through the core's silence.** The page client, the TypeScript every page of ours uses to reach the core (`src/engines/page-client/src/page-client.ts`), counts the core as silent once it has heard nothing for 8s, checked each second, and keeps the socket open for the core's return. The page gets that state, `silent`, and can show it. Any message from the core, not only `alive`, ends the silence.

**A panel's locks turn into a warning.** A lock is an overlay a panel module puts over a display, to keep the pilot's presses off it while another pilot's gesture plays there. Every message from the core renews a panel's visible locks, so when the core hangs, the panel bridge turns each visible lock into a warning that blocks nothing 8s to 9s after the core's last message. A socket that closes instead stops every panel module at once, and its locks go with them.

## Commands and their answers

A command's `answer` says only whether the command was taken: no error means it was. What the command led to shows in state. A join, for one, is answered at once, and its progress shows in the session's slice. A command no unit registered is answered `unknown`.

## Bye

As the core quits, the session crate asks the clients crate to send `bye` to every client before it puts out the exit ([how the core exits](how-does-the-core-start-and-exit.md)). So the apps tell a quit from a crash: the page client's state is `quit` after a `bye`, and `closed` when the socket closes without one. FS Copilot, another developer's shared-cockpit app, whose fork we worked on before Dual Input, had its panels tell a deliberate shutdown by its goodbye in the same way (FS Copilot fork, `FsCopilot.Bridge/PackageSources/HTML_UI/FsCopilot/channel.js`).

## A message that doesn't parse

It never stops the core (`text` in `src/platform/clients/src/sockets.rs`):

- **A `hello`** is read for its component, version, and hash before the rest of it, so a client of another shape, likeliest from another version, still joins and is named in the log. A client whose version or hash differs from the core's is logged with both, and the core goes on talking to it.
- **Any other message** that doesn't parse is logged with its client's component, and dropped.
- **A command whose arguments don't parse** is answered with an error, and its handler never runs.

## At the edge

The WebSocket server is in the core's edge, the part of the core that does its waiting and I/O, on tokio (`src/apps/core/src/edges/sockets.rs`). It uses tokio-websockets, which the core already had through iroh, the library its links to the crew's PCs run on.

- **It listens on 127.0.0.1 alone,** at a port Windows picks, which goes into the port file.
- **`Origin`:** a socket whose `Origin` header is neither the sim's, `coui://html_ui`, nor absent is closed with code 1008 before anything it sent is read, so nothing of it reaches the core's logic ([why](../decisions/why-does-the-core-accept-a-websocket-only-with-the-sims-origin-or-none.md)).
- **A message is at most 1 MiB,** sixteen times a message's budget of 64 KiB, so a message over budget still arrives, and the core logs a warning for one it sends, while a runaway closes the socket. tokio-websockets' own default is 64 MiB.
- **Only text is taken.** A binary message closes the socket with code 1003.
- **Socket IDs come from a counter at the edge,** carried inside each input, so a replay of a recording sees the same IDs as the run ([how an input reaches the loop](how-does-an-input-reach-the-cores-loop.md)).

## Budgets on the bench

When stage 5 built the clients on 2026-10-22, the bench's debug build of the core held every budget for them (`experiments/areas/core/results/2026-10-22-stage-5-budgets.txt`):

| What | Measured | Budget |
| --- | --- | --- |
| 20 fake cockpit panels answered with `load` or `none` after a profile loaded | 31ms | 1s |
| Messages to one panel watching a slice that changed 100 times a second | At most 20.7 a second | 30 |
| The slowest input of a run with 20 panels | 296µs, and none over 1ms | 1ms a round |
| A page connected again after a restarted core's announcement | 2ms to 3ms | 2s |
| The largest message to a fake page | None over 64 KiB | 64 KiB |
