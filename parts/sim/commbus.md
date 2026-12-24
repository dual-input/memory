---
name: CommBus
also: [Communication API, comm bus, message bus, JS_LISTENER_COMM_BUS, RegisterCommBusListener, CommBus.js, COMM_BUS_WASM_CALLBACK, COMM_BUS_SIMCONNECT_CALLBACK, fsCommBusCall, fsCommBusRegister, SimConnect_CallCommBusEvent, SimConnect_SubscribeToCommBusEvent, callWasm, DUALINPUT_CORE_ANNOUNCE, A22X.Resync, event bus, EventBus, wt.eb.evt]
date: 2026-12-24
code: [src/platform/sim-service/src/announce.rs, src/engines/page-client/src/sim-env.ts, experiments/areas/commbus/]
replaces: [record/areas/commbus/log.md, record/decisions/009-sim-pages-find-core-over-commbus.md, record/decisions/011-cockpit-panels-connect-only-in-session.md]
---

The CommBus is a message channel built into the sim. An aircraft's own code, the sim's screens, and programs running beside the sim use it to send each other texts.

Each message goes out under a name, and everyone listening for that name gets it. The sender chooses which kinds of listener it reaches. Nothing is kept, so a listener that starts late has missed what came before.

## Who can send and hear

| Who | Hears with | Sends with |
| --- | --- | --- |
| A module: compiled code that runs inside the sim, such as an aircraft's systems | `fsCommBusRegister` | `fsCommBusCall` |
| A [page](pages.md): a screen the sim draws with HTML, such as a cockpit display | `RegisterCommBusListener`, then `.on` | `.callWasm` to modules, `.callSimConnect` to programs, `.callAll` to everyone |
| A program outside the sim, through [SimConnect](simconnect.md) | `SimConnect_SubscribeToCommBusEvent` | `SimConnect_CallCommBusEvent` |

These are the names in the sim's development kit. Some pages lack `RegisterCommBusListener` and need another way in:

- [Which of the sim's pages hear the CommBus?](../../notes/findings/which-of-the-sims-pages-hear-the-commbus.md) Every one we tried but `transition`.
- [How can a script list what a panel hears on the CommBus?](../../notes/findings/how-can-a-script-list-what-a-panel-hears-on-the-commbus.md) From a list the sim keeps in the panel.

## What aircraft use it for

It differs from one aircraft to the next. One sends nearly everything its displays show over it, and another doesn't use it.

- [Which aircraft keep their state on the CommBus?](../../notes/findings/which-aircraft-keep-their-state-on-the-commbus.md) Of the three we looked at, only the [A220](../aircraft/a220.md).
- [What does the A220 send on the CommBus?](../../notes/findings/what-does-the-a220-send-on-the-commbus.md)

Many modern avionics share their state over a second channel, much like this one:

- [Can our code hear an avionics event bus?](../../notes/findings/can-our-code-hear-an-avionics-event-bus.md) Yes, and send on it too.

## What Dual Input uses it for

One thing: helping our own pages find [the core](../architecture/core.md), the Dual Input program that runs beside the sim on each pilot's PC. Every 2 seconds the core announces where it can be reached and whether a session is running. A page of ours that hears this opens a direct connection to the core, a WebSocket, and everything else goes over that.

**Dual Input reads nothing that an aircraft sends on the CommBus.** We've only measured what's there.

- [Why do the sim's pages find the core over the CommBus?](../../notes/decisions/why-do-the-sims-pages-find-the-core-over-the-commbus.md)
- [Why do cockpit panels connect only in a session?](../../notes/decisions/why-do-cockpit-panels-connect-only-in-a-session.md)
- [How does a page in the sim find and join the core?](../../notes/how-it-works/how-does-a-page-in-the-sim-find-and-join-the-core.md)
- [How does our VCockpit.js load the panel bridge?](../../notes/how-it-works/how-does-our-vcockpit-js-load-the-panel-bridge.md) The panel bridge is our code in each cockpit panel, which listens there.
- [Why do all cockpit panels stay connected while authoring?](../../notes/decisions/why-do-all-cockpit-panels-stay-connected-while-authoring.md) The announcement calls them back.

What the choice of the CommBus was weighed against:

- [Can a page in the sim reach a program on the same PC?](../../notes/findings/can-a-page-in-the-sim-reach-a-program-on-the-same-pc.md)
- [Does a page's WebSocket close when the page goes?](../../notes/findings/does-a-pages-websocket-close-when-the-page-goes.md)
- [Which of the sim's pages can read an `L:` variable?](../../notes/findings/which-of-the-sims-pages-can-read-an-l-variable.md)
- [Why do programs outside the sim find the core through a port file?](../../notes/decisions/why-do-programs-outside-the-sim-find-the-core-through-a-port-file.md)
- [Why does every link between our programs end at the core?](../../notes/decisions/why-does-every-link-between-our-programs-end-at-the-core.md)

Reading an aircraft's own messages would be new work. It might have been a job for a plugin, code of ours for one aircraft, but [v1 builds no plugins](../../notes/decisions/why-does-v1-build-no-plugins.md).
