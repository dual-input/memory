---
name: Messages
also: [message crate, messages crate, protocol, wire format, JSON, ts-rs, serde, serde_json, postcard, slot, data slot, client data area, bytemuck, Pod, generated TypeScript types, stamp.ts, message hash, schema]
date: 2026-12-24
code: [src/engines/messages, tools/lib/messages.ts, .cargo/config.toml]
replaces: [record/decisions/025-messages-in-one-rust-crate.md]
---

Messages are what Dual Input's programs send each other, such as "this switch moved", from one pilot's PC to another's. Nearly all of them are defined once, in one Rust library we call the message crate, so the program that sends one and the program that reads it can't disagree about what's in it.

The crate is `src/engines/messages`. The TypeScript types that our screens and scripts use are generated from it. [A few links](../../notes/how-it-works/how-are-our-messages-defined.md#what-isnt-in-the-crate) have messages of their own outside it.

## Which links carry them

Most have the core at one end, the Dual Input program that runs a session on each pilot's PC. What a message looks like on the way depends on what reads it at the other end:

| Between | Over | As |
| --- | --- | --- |
| The core and [the programs that connect to it](core/clients.md) on the same PC, such as the EFB app | A WebSocket | JSON, which is text |
| The core and our pages in the sim, to tell them where it is | [The CommBus](../sim/commbus.md), a message channel built into the sim | JSON |
| The core and [our module inside the sim](in-the-sim.md) | Blocks of memory the sim keeps, which we call slots | Structs of a fixed size, read as they lie |
| The core and [the core helper](core/helper.md), which handles keys, the mouse, and sound | The helper's standard input and output | postcard, a compact binary format |
| Two pilots' cores | [The network](network.md) | postcard |
| The core and [the backend](network/backend.md), our server that helps pilots find each other | HTTPS | JSON |
| The core and the bench, which [tests it without the sim](testing.md) | A socket on the PC | JSON, one message a line |
| [The tray app](../tray-app.md) and [the EFB app](../efb-app.md) | A WebSocket of their own | JSON |

## Start here

- **To add or change a message:** [How are our messages defined?](../../notes/how-it-works/how-are-our-messages-defined.md)
- **To see what goes over one link:**
  - [How does a client talk to the core?](../../notes/how-it-works/how-does-a-client-talk-to-the-core.md)
  - [How does our module run a feature's routine?](../../notes/how-it-works/how-does-our-module-run-a-features-routine.md)
  - [What crosses the core helper's pipe?](../../notes/how-it-works/what-crosses-the-core-helpers-pipe.md)
  - [What channels carry a session?](../../notes/how-it-works/what-channels-carry-a-session.md) These are what goes between pilots.
  - [What does a connection's first message check?](../../notes/how-it-works/what-does-a-connections-first-message-check.md)

## Why it's this way

- [Why are messages defined in one Rust crate?](../../notes/decisions/why-are-messages-defined-in-one-rust-crate.md)
- [Why are messages between PCs packed with postcard?](../../notes/decisions/why-are-messages-between-pcs-packed-with-postcard.md)
- [Why does each program carry one version and the message crate's hash?](../../notes/decisions/why-does-each-program-carry-one-version-and-the-message-crates-hash.md) That's how two builds that would misread each other find out.
- [Why are sessions and pilots named by random IDs?](../../notes/decisions/why-are-sessions-and-pilots-named-by-random-ids.md)
- [Why is a time in a message microseconds on the sender's clock?](../../notes/decisions/why-is-a-time-in-a-message-microseconds-on-the-senders-clock.md)

## What we measured

- [How fast does a value cross between a module and a program?](../../notes/findings/how-fast-does-a-value-cross-between-a-module-and-a-program.md)
