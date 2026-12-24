---
title: Why are messages defined in one Rust crate?
about: [architecture/messages]
date: 2026-10-09
rests_on: []
code: [src/engines/messages, .cargo/config.toml]
---

Because a message that's written down twice drifts apart, and the two programs that trade it don't notice. An earlier tool of ours had its messages to the sim written in both TypeScript and C++, and only one test would have caught a difference. So nearly every message between Dual Input's programs is one type in one Rust library, the message crate, `src/engines/messages`. Our Rust programs are built with it, and our TypeScript gets types generated from it by a tool called ts-rs (user, 2026-10-09).

[How are our messages defined?](../how-it-works/how-are-our-messages-defined.md) says how to add one.

## Why a message has more than one form

One definition doesn't mean one format. Each link takes the form that both of its ends can read:

- **JSON, wherever TypeScript is at one end.** Every JavaScript engine reads it without a library, the sim's too. In the PA-24's cockpit panels, reading it took no frame time we could measure (MSFS 2024, 2026-10-08).
- **Plain structs, between the core and our module inside the sim.** The core is the Dual Input program that runs a session on each pilot's PC. [More below](#why-the-slots-hold-plain-structs).
- **Binary, between the core and its helper,** the small program that handles keys, the mouse, and sound, since that link carries sound. It's [postcard](why-are-messages-between-pcs-packed-with-postcard.md), the format that goes between pilots' PCs.

## Why ts-rs

We tried three tools that write TypeScript from Rust types. Each got the same made-up messages, shaped like ours. TypeScript's strict type check then compared what it wrote with five messages as Rust had really sent them, a reply to each, and five wrong ones that it should refuse (on our development machine, 2026-10-09).

| | ts-rs 12.0.1 | specta 2.0.0-rc.25 | typeshare 1.0.5 |
| --- | --- | --- | --- |
| Times, which are 64-bit integers | `bigint` by default, which `JSON.parse` never gives. One setting makes all of them `number` | Refused, until each field was marked | Refused, until each field was marked |
| A field that's left out when it's empty | Worked | Refused, until we picked another of its formats. It then wrote the type twice, once for each direction | Worked |
| An enum with its tag among its fields, which much of our JSON is | Worked | Worked | Refused, and we found no way around it |
| **In the end** | **All passed, with the one setting** | All passed, with both changes | With that enum left out, and so tried without the replies and one of the wrong messages, three of the five messages failed, and its file used a type that TypeScript doesn't have |

- **specta** could have done it. But it needed another format and a mark on every 64-bit field, where ts-rs needs one setting, and it was still a release candidate.
- **typeshare** would have made us change the messages to suit it.
- **Writing the types by hand** is the second copy we wanted to be rid of.

The setting has a price: a `number` is exact only up to 2^53, so [a bigger integer has to go as text](../how-it-works/how-are-our-messages-defined.md#json). In the same test, a script was sent a time of 2^53 + 1 and added 1 to it. The answer came back 2 too low.

## Why the slots hold plain structs

The core and our module pass data through slots, blocks of memory that the sim keeps for them. It's the module's only link, since a module in the sim can't open a socket. We weighed no other form for it. The module reads a struct where it lies, in every frame of the sim, with nothing to unpack.

What could go wrong is the layout. The core is a 64-bit program and the module a 32-bit one, and a struct can come out differently in each. We built the same structs for both (2026-10-09):

| | In the core's build | In the module's build |
| --- | --- | --- |
| Two structs whose fields have a fixed size, such as `u32` and `f64` | 32 and 48 bytes | The same, with every field in the same place |
| One with a `usize`, the size of a pointer | 16 bytes | 8 bytes |

So a slot's struct has only fields of a fixed size. bytemuck, the library that turns the struct into bytes, [refuses most others](../how-it-works/how-are-our-messages-defined.md#structs-in-slots) as the crate compiles.

## What it costs

- **Any edit to the crate sets two builds apart.** Each program sends [a hash of the crate](why-does-each-program-carry-one-version-and-the-message-crates-hash.md) in its first message, and even a changed comment changes it. Only developers notice, since pilots get all the programs together.
- **The generated files are committed,** and a change that comes without them fails CI.
- **It doesn't cover everything.** [A few links that the core isn't on](../how-it-works/how-are-our-messages-defined.md#what-isnt-in-the-crate) have messages of their own.

## Evidence

The test is `experiments/areas/architecture/p07-types.mjs`. Its output, with each tool's errors and the TypeScript it wrote, is `experiments/areas/architecture/results/p07-types-2026-10-09-12-06-44.txt`.
