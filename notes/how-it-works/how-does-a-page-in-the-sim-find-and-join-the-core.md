---
title: How does a page in the sim find and join the core?
about: [architecture/core/clients]
date: 2026-11-22
code: [src/engines/page-client/src/page-client.ts, src/engines/page-client/src/sim-env.ts, src/engines/page-client/src/core-link.ts]
---

It listens for the core's announcement on the sim's CommBus, and opens a WebSocket to the port the announcement names. The core is the Dual Input program on each pilot's PC, and every page of ours in the sim does this through `page-client`, a small TypeScript library: the EFB app, the banner, the menu script, and the panel bridge, our code in each cockpit panel. A cockpit panel is one of the web pages the sim draws a cockpit's screens and gauges in.

## The announcement

The core announces itself every 2s, and at once when a session starts or ends or a feature asks every panel back, as a CommBus event named `DUALINPUT_CORE_ANNOUNCE`. Its body is JSON, the message crate's `Announce` in `src/engines/messages/src/clients.rs`, such as `{"port":51234,"session":false,"panels":0}`:

| Field | Says |
| --- | --- |
| `port` | The port the core's WebSocket server listens on, on 127.0.0.1 |
| `session` | Whether a session runs |
| `panels` | How many times this core has asked every cockpit panel to come back, which a panel told `none` connects again for. It's not a count of panels |

[Which of the sim's pages hear the CommBus](../findings/which-of-the-sims-pages-hear-the-commbus.md) is a finding of its own, and [why the core announces itself there](../decisions/why-do-the-sims-pages-find-the-core-over-the-commbus.md) and [why cockpit panels connect only in a session](../decisions/why-do-cockpit-panels-connect-only-in-a-session.md) are decisions. Here is what a page does with what it hears.

## What a page does with it

`hear` in `page-client.ts` runs for each announcement:

- **It connects** when it has no socket, or when the announcement names a port other than its socket's, and sends its `hello` as the socket opens ([what a `hello` carries](how-does-a-client-talk-to-the-core.md)). A core that restarted listens on a new port, so its first announcement brings every page back.
- **A cockpit panel connects only to an announcement that says a session runs.** One that says no session closes a panel's socket.
- **A cockpit panel the core told `none`**, since nothing of Dual Input's runs in it ([how panels are answered](how-does-a-cockpit-panel-get-its-panel-modules.md)), closes its socket and stays closed until an announcement brings another port, another `panels` count, or says the session ended. The announcement that repeats every 2s would only bring it back to be told `none` again.
- **When its socket closes, it connects again at the next announcement,** so it needs no backoff: the announcement is its retry, every 2s at most.

On the bench in stage 5, on 2026-10-22, a page connected to a restarted core 2ms to 3ms after the bench heard the core's announcement, against a budget of 2s (`experiments/areas/core/results/2026-10-22-stage-5-budgets.txt`).

The bench can't show whether a page of ours finds the core in the sim. Its stand-in pages give the page client surroundings of their own, so the code that takes the sim's CommBus never runs there. On 2026-10-24 the bench had passed, and in the sim our menu script loaded but never joined the core. So try a change to that code in the sim. `node tools/sim/session.ts` checks it for the menu script.

## Nothing waits for a socket

`page-client` queues nothing while it has no socket open: a send then is dropped, and a command is refused at once with "no core is connected". A core that restarted comes back as a late joiner, caught up to the other cockpits from scratch ([why](../decisions/why-does-a-crashed-core-come-back-as-a-late-joiner.md)), and a press a page had kept and played into a cockpit already caught up would undo the catch-up. FS Copilot, another developer's shared-cockpit app, whose fork we worked on before Dual Input, kept up to 200 messages for at most 30s in its channel, since "stale input is worse than none" (FS Copilot fork, `FsCopilot.Bridge/PackageSources/HTML_UI/FsCopilot/channel.js`, `MAX_QUEUE` and `MAX_QUEUE_AGE_MS`). Ours keeps none.

## What the page is told

`page-client` gives its page the connection's state, `ConnectionState` in `page-client.ts`:

| State | Means |
| --- | --- |
| `no-core` | No core heard yet |
| `connected` | The socket is open and the core has the page's `hello` |
| `silent` | The socket is open, but the core has sent nothing for 8s, checked each second. Any message from the core ends it |
| `quit` | The core said `bye` as it quit |
| `closed` | The socket closed without a `bye` |

Each page shows these as its design has it. The EFB app and the banner go through `core-link.ts`, which turns them into four of its own, `connected`, `reconnecting`, `not-running`, and `closed`, and gives up reconnecting after 10s, since the desktop app restarts a crashed core 2s after it exits. The panel bridge stops every panel module when the socket closes or the core quits, and turns its visible locks into warnings while the core is silent ([why something every 2s](../decisions/why-do-the-core-and-each-client-send-something-every-2s.md)).
