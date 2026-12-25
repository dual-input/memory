---
title: What channels carry a session?
about: [architecture/network/channels]
date: 2026-11-20
code: [src/engines/messages/src/net.rs, src/platform/network/src/hooks.rs, src/engines/messages/tests/channels.rs]
---

Ten: the heartbeat, the session channel, the cockpit stream and its clocks, avatars, the flight model, traffic's identities and its states, ATC audio, and profile bundles. Each is a numbered kind of traffic on the [connection between two pilots' PCs](how-do-the-pilots-pcs-connect.md), and each says how its messages travel. Four go on streams, which resend until every message arrives in order. Six go as one-off packets, which are sent once and never resent, since the next one makes a lost one not matter.

## The channels

From the constant in each owner's module of the message crate, `src/engines/messages/src/`. A higher priority goes first.

| No. | Channel | What it carries | Who sends it | Delivery | Priority |
| --- | --- | --- | --- | --- | --- |
| 1 | `net::HEARTBEAT` | Once a second on each connection: proof the link is alive, and a clock exchange that measures how far apart the two PCs' clocks are | Every core, while a session is open | `Newest` | 255 |
| 2 | `session::CHANNEL` | The session's keys, the values every PC in the session holds a copy of, such as each member's entry and who is flying. All of them go in each connection's first message, and each change after that | Every core | `Stream` | 255 |
| 3 | `cockpit::CHANNEL` | The cockpit stream: every cockpit change, event, and press in one order every PC agrees on, with the replay after a cut and the catch-up exchange | Every core | `Stream` | 240 |
| 4 | `cockpit::CLOCKS` | Once a second, the vector clock that says which cockpit messages this PC has applied, so the others can stop keeping them | Every core | `Newest` | 10 |
| 5 | `avatars::POSES` | Each pilot's figure, a whole pose at a time | Every core | `Newest` | 150 |
| 6 | `flight_model::SAMPLES` | The flying aircraft's position, attitude, and motion, 20 times a second, with its control surfaces and brakes | The flying machine | `Newest` | 220 |
| 7 | `traffic::IDENTITIES` | Which AI aircraft each object is: title, livery, tail, and flight number, or that it has gone | The traffic host | `Stream` | 200 |
| 8 | `traffic::STATES` | Where each AI object is, in batches of each poll's states | The traffic host | `Newest` | 100 |
| 9 | `atc_audio::FRAMES` | The ATC app's speech, 20ms of Opus a frame | The ATC host | `Deadline` | 180 |
| 10 | `profiles::BUNDLES` | A profile bundle in a test session: a member's new local one on its way to the pilot flying, or the pinned one on its way to a member who lacks it | Any core | `Stream` | 0 |

The core is the Dual Input program on each pilot's PC. The flying machine is the PC of the pilot flying, the one whose aircraft the others follow. The traffic host and the ATC host are the pilots whose AI traffic and ATC app the others get. "Who sends it" is what the sending features do, not something the channel says, as below.

`src/engines/messages/src/bench.rs` makes three more, 1001 to 1003, one of each delivery, which only the bench's test builds of the core register.

There is no catch-up channel of its own: catch-up rides the cockpit stream. The record's design had one, and the code never did.

## What a channel is

A channel is a `Channel<M>` constant made with `Channel::new` (`src/engines/messages/src/net.rs`): a number, the type `M` of its messages, a delivery, and a priority. It says nothing about who sends it or who receives it ([why](../decisions/why-does-a-channel-declare-only-its-delivery-and-priority.md)). It lives in its owner's module of the message crate, beside its message type, so both PCs read all four from the crate whose hash their [first messages compare](what-does-a-connections-first-message-check.md).

`no_two_channels_share_a_number` in `src/engines/messages/tests/channels.rs` reads every `Channel::new(` in the crate's source and fails on two with one number, which would hand one channel's messages to the other's handler. The network crate also refuses to register one number twice (`channel` in `src/platform/network/src/hooks.rs`).

## The three deliveries

| Delivery | How it travels | A lost message | A late one |
| --- | --- | --- | --- |
| `Stream` | On a QUIC stream of the sender's, every message in order | QUIC resends it, and everything behind it on that stream waits | Arrives late, never out of order |
| `Newest` | One-off packets; only the newest for each key waits to go, the key named by the message, such as a traffic batch's place in its poll | Gone; the next one replaces it | A newer one waiting replaces it before it leaves the sender |
| `Deadline` | One-off packets in a short queue, each with a deadline the message names | Gone | Dropped by the sender once its deadline passes: an ATC frame 300ms after its stamp, the delay at which a readback on Discord would overtake the call |

QUIC keeps no order between two streams, only within one. So a message that has to apply in the cockpit's order is a kind of message on the cockpit stream, not a channel of its own ([how the stream keeps order](how-does-the-cockpit-stream-keep-order.md)).

For anything else, two kinds of message should share a stream only if neither is hurt by waiting behind the other. We learned that in our fork of FS Copilot, another developer's shared-cockpit app: about 130 traffic identities reached a joining PC on its one reliable stream, and every cockpit update waited behind them (2026-09-08). So traffic's identities have a stream of their own here, below the cockpit's in priority.

A one-off channel's message type implements the message crate's `OneOff` trait, whose `wait()` gives its key or its deadline. The heartbeat, a flight sample, a pose, and a clock each name key 0, so only one of each waits per connection. A traffic batch names its place. What the sender does with these is in [how does a core send what matters first?](how-does-a-core-send-what-matters-first.md)

## Sending and receiving

A feature sends with `network::send` on a stream channel or `network::send_one_off` on a one-off one, and names its receivers each time (`To` in `src/platform/network/src/lib.rs`):

- `To::Crew`, every member whose link is up;
- `To::Member(pilot)`, one member, such as a bundle going to the one pilot who lacks it.

A feature registers a handler for each channel it receives on (`channel` in `hooks.rs`). The handler gets each message with its sender's pilot ID and restart count, and checks whether that sender may send it. Only the features above the network can read who is flying, so the network can't check. A flight sample from anyone but the pilot flying, for example, is dropped by flight-model sync, not by the network.

A message on a channel no unit registered is dropped, with a trace in the log (`links.rs`). A message that doesn't decode as its channel's type is dropped with a warning.

## On the wire

- **A stream** opens with its channel's number, 2 bytes, then carries every message in order, each with its length in front. So the receiver hands its bytes to the right handler without waiting on an announcement made somewhere else.
- **A one-off packet** starts with its channel's number, 2 bytes, then the message. The heartbeat's carries an 8-byte send stamp after it too.
- Every message is postcard ([why postcard](../decisions/why-are-messages-between-pcs-packed-with-postcard.md)).

## Three things the table doesn't show

- **The flight model carries the yoke, rudder, and toe brakes.** A sample holds the aileron, elevator, and rudder positions and both brakes the flying aircraft applied (`Snapshot` in `src/engines/messages/src/flight_model/slots.rs`). They move nearly every frame while the pilot flying hand-flies, which would flood the cockpit stream and its replay. The engine levers and the trim move far less often, so they stay entries on the cockpit stream, owned by the pilot flying.
- **The session channel's keys are each settled by a stamp,** so every PC keeps the same value of a key two pilots changed at once. [How the cores agree on the session's state](how-do-the-cores-agree-on-the-sessions-state.md#when-two-are-written-at-once) says how the stamp works.
- **Only the cockpit stream is replayed after a cut.** Everything else that must arrive is sent whole again on the new connection ([why](../decisions/why-is-the-cockpit-stream-the-only-channel-replayed.md)).

## History

- 2026-11-20: The order the one-off channels go in didn't name the clocks' channel. It now puts them last.
- 2026-10-16: Each channel declared who sends and receives it, and the vector clocks rode the heartbeat. Writing the network's units replaced both ([why](../decisions/why-does-a-channel-declare-only-its-delivery-and-priority.md)).
- 2026-10-14: Each channel declared whether it joins the cockpit's order, and one that did rode the cockpit stream tagged with its channel. Mapping the code made such messages kinds on the cockpit stream ([why](../decisions/why-does-a-channel-declare-only-its-delivery-and-priority.md)).
