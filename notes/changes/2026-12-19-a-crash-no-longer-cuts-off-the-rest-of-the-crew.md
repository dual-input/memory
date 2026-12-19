---
title: A crash no longer cuts off the rest of the crew
about: [sync/cockpit-stream, sync/catch-up]
for: [pilots]
date: 2026-12-19
commits: [def1c258]
code: [src/platform/cockpit-stream/src/lib.rs, src/platform/session/src/control.rs, src/platform/session/src/members.rs]
---

In a crew of three or more, when the pilot flying's Dual Input crashes and comes back, everyone keeps getting everyone's changes. Before, some of the others stopped getting them from that pilot and from whoever took over, with nothing to tell them, until they left and joined again.

A PC that comes back holding control hands it on as soon as its first connection is up, with a numbered message. The others connect a moment later and never got it, and [a PC applies nothing that comes after a message it's missing](../how-it-works/how-does-the-cockpit-stream-keep-order.md). Now a PC sends its own unconfirmed messages over each connection as it first comes up, and keeps them until everyone in the crew has confirmed them, even a pilot it hasn't reached yet.

## Two crashes at once

When Dual Input crashed on two PCs together, the first to come back could reach the other before anyone else, hear of nobody flying, and end its session, while a third pilot flew on. A PC that comes back now waits until it has heard from everyone it knows of, or 10 seconds from the first, before it decides that nobody flies, or takes control because nobody has it. That covers any number of crashes, and 10 seconds leaves room for a few tries at a connection, which come every 2 seconds.

We found both on [the bench](../findings/does-a-session-work-with-more-than-two-pilots.md), and no crew of three had flown yet.

**Watch for:** a pilot whose cockpit stops changing while the others' go on, with messages waiting in their log. It means a message went missing in some other way.
