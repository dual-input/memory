---
title: How do the cores agree on the session's state?
about: [session, architecture/network/channels]
date: 2026-12-19
code: [src/platform/session/src/store.rs, src/platform/session/src/lib.rs, src/engines/messages/src/session.rs, src/engines/messages/tests/keys.rs]
---

Each core holds a copy of the session's shared values, and every value carries a stamp that says which of two is the newer. So whatever order the values arrive in, every core keeps the same ones, and no PC has to be in charge.

The core is the Dual Input program on each pilot's PC. The shared values are things like each pilot's name, who's ready, and whether the flight is paused. Each is called a session key. Switches and knobs aren't among them: they go through [sync](../../parts/sync.md).

## The keys

| No. | Key | Who writes it | What it holds |
| --- | --- | --- | --- |
| 1 | `session::MEMBER` | Each member | Their name, color, and endpoint ID, which their PC is dialed by |
| 2 | `session::STATUS` | Each member | What their sim is doing, in which aircraft, how its last run ended, and their connection to each other member |
| 3 | `session::READY` | Each member | Whether they're ready, and which members they go without |
| 4 | `session::MATCH` | Each member | What [the match check](what-does-the-match-check-compare.md) compares |
| 5 | `session::PREFLIGHT` | The pilot flying | The session's aircraft, and how far [preflight](../../parts/session/preflight.md) is |
| 6 | `profiles::PIN` | The pilot flying | [Which profile the session flies](which-bundle-does-a-session-fly.md) |
| 7 | `traffic::HOST` | Anyone | [Who shares AI traffic](how-does-a-pilot-become-the-traffic-or-atc-host.md) |
| 8 | `atc_audio::HOST` | Anyone | Who shares ATC audio |
| 9 | `rate_and_pause::PAUSE` | Anyone | [Whether active pause is on](how-do-pause-and-the-simulation-rate-stay-the-same.md) |
| 10 | `rate_and_pause::RATE` | The pilot flying | The simulation rate |
| 11 | `go_to::SPOT` | The pilot flying | Where their aircraft is, for [Join](how-does-join-set-up-a-joiners-flight.md) |
| 12 | `cockpit::CAUGHT_UP` | Each member | Whether their cockpit is up to date |

Who flies isn't a numbered key. It's [a value of its own](../decisions/why-is-control-one-value.md), which every message on the session channel carries.

## Who may write a key

- **Each member** writes a copy of their own, and nobody else's. This is for what a pilot says about themselves. Going without a missing pilot is in here too, so two pilots who do it at the same moment don't overwrite each other.
- **Anyone** writes the one value the whole session has.
- **The pilot flying** alone writes the one value. The other cores drop such a value if its stamp shows that whoever wrote it wasn't flying. This is for what has to come from the PC that flies, such as the simulation rate. If anyone could write one, every feature that reads it would have to check who did.

We settled on these three on 2026-10-16.

## When two are written at once

A stamp holds three things, and two stamps are compared in this order:

1. **Who was flying,** as far as the writer knew. A value written under a newer change of control beats any written under an older one, even one written later by a PC that was cut off.
2. **A number,** one more than the highest its writer had seen on that key. So a value written by someone who had seen the other one always wins.
3. **The writer's ID.** With the same number, neither had seen the other's, and the lower pilot ID wins. [IDs are random](../decisions/why-are-sessions-and-pilots-named-by-random-ids.md), so it's chance, but every core makes the same choice.

Say James and Adam both turn on "Share my traffic" at the same moment. Both writes carry the same number, so on every PC, the pilot with the lower ID is the one who shares.

When control passes, the core of the new pilot flying writes every value that belongs to the whole session again, under its own control. So nothing the old pilot flying set while cut off can come back over it. Each member's own values stay as they are.

## How the values travel

- **A change** goes at once from the core that made it to every core it's connected to, on [the session channel](what-channels-carry-a-session.md). Nobody passes it on, and writing the value that's already there sends nothing.
- **Everything goes again on a new connection.** Its first message carries every key the sender holds, the other members' among them, and so does a second one as the connection comes up. The second is for a value that changed while the two first messages crossed. So a core that missed something while cut off gets it as soon as it's back.
- **When a member leaves,** the others drop that member's own values, and clear [any role they held](how-does-a-pilot-become-the-traffic-or-atc-host.md).
- **A core that restarted** has forgotten its own stamps. When the crew sends it an old value of its own with a higher stamp, it writes the current one again above that.

The values are small. With two pilots on the bench, which runs the cores on one PC, a first message carried 197 bytes from the joiner and 254 from the host, where we allow 4 KB. At the end of preflight all the keys took 1,073 bytes of memory, where we allow 1 MB (2026-10-23, `experiments/areas/session/results/2026-10-23-handler-timing.txt`). Each core logs both sizes in every session. It holds at most 32 members' copies of a key, more than [the 25 pilots we support](../decisions/how-many-pilots-can-a-crew-have.md), so a member's made-up messages can't fill its memory.

## How a feature adds one

1. **Name it.** Add a `Key` constant to the feature's module of the message crate, with the next free number and who writes it: `Key::new(13, Writer::Anyone)`. A role, whose value is the member who holds it, is made with `Key::role`. The test `no_two_keys_share_a_number` fails if the number is taken.
2. **Declare it** as the feature registers, after the session crate, with `.session_key(KEY)`, or `.role_key(KEY, "Share my traffic")` for a role and its switch. A key declared twice stops the core as it starts.
3. **Write it** by asking: `cx.ask(WriteKeys::one(KEY, &value))`. The session crate does the write, so a feature can put a guard on `WriteKeys` that refuses one. None does today. A key that's the pilot flying's isn't written while this pilot isn't flying.
4. **Read it** with `key(KEY)`, or `member_key(KEY, &pilot)` for a member's own, from the session crate's state. `KeyChanged` says when one changed, on this PC or another.

A key takes no code in the session crate. The cores in a session always have the same set, since [they connect only on the same build](what-does-a-connections-first-message-check.md).

## In the code

- `Key`, `Writer`, `Stamp`, and `Control` are in `src/engines/messages/src/session.rs`, and `outranks` compares two stamps.
- `take` in `src/platform/session/src/store.rs` keeps or drops a value, and its tests cover each rule above.
- In `src/platform/session/src/lib.rs`, `write_bytes` writes and sends, `keys_in` takes what arrives, `stamp_again` runs as this pilot starts flying, and `assert_own` is the restarted core's rewrite. After the values of one input are in, `settle` works out once what follows from them, such as who's in the flight.

## History

- 2026-12-19: No key said whose cockpit is up to date, so control could pass to a pilot who was [still catching up](../changes/2026-12-19-control-goes-to-a-pilot-whos-caught-up.md).
- 2026-11-04: A member's name was written once, so a new one reached the crew only in the next session. Their color wasn't in the session's keys.
