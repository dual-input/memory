---
title: Tune the network from real sessions
about: [architecture/network]
date: 2026-12-18
type: question
status: new
code: [src/platform/network/src/links.rs, src/relays/relays.toml]
---

Every number the network runs on was set before any real crew flew with it, from our own probes on a few PCs and our servers. Each recording keeps what its crew's connection did, its path, its losses, and its round trip, so recordings from real flights can show whether those numbers hold. Pilots send a run's folder when we ask for it, so this waits until crews fly with Dual Input.

What to read in them:

- How many crews end up on the relay, and on what connections. Wi-Fi, two routers in a row, mobile links, and routers that give each destination its own port never went into a measurement of ours ([How often do two home PCs connect directly?](../findings/how-often-do-two-home-pcs-connect-directly.md)).
- How late relayed packets run for pilots far from Frankfurt on lossy links ([How late do packets run through the relay on a lossy connection?](../findings/how-late-do-packets-run-through-the-relay-on-a-lossy-connection.md)), and so whether a relay in North America, or one nearer pilots in Asia and Oceania, would pay for itself ([Why do we run one relay, in Frankfurt?](../decisions/why-do-we-run-one-relay-in-frankfurt.md)).
- Moves to the relay with no network change behind them, which a stall on a direct path would cause ([How fast does a connection move to the relay when its direct path dies?](../findings/how-fast-does-a-connection-move-to-the-relay-when-its-direct-path-dies.md)).
- The timers: the 5s before a link counts as lost, the 2s before a dead direct path gives way to the relay, the 30 minutes before a crew member is counted out ([When does a link count as lost, and how does it come back?](../how-it-works/when-does-a-link-count-as-lost-and-how-does-it-come-back.md)), and the 10 minutes between a core's renewals with the backend.
- How long a relayed pair takes to link again after an outage. A core always closes a lost connection and redials, since a fresh connection came back sooner on a direct path, but a relayed redial waits for the dialed core's connection to its home relay, up to about 32s on the bench, and nobody has compared that with waiting on the old connection ([How soon does data flow again after an outage?](../findings/how-soon-does-data-flow-again-after-an-outage.md)).
- The relay's cap of 2 MiB/s for each pilot, of which the bench's busiest mix takes 40% in a crew of 25, but which nobody has measured against a session sending a replay or a catch-up beside its live traffic ([How does a core send what matters first?](../how-it-works/how-does-a-core-send-what-matters-first.md)).
