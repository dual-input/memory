---
title: What does a connection's first message check?
about: [architecture/network]
date: 2026-11-02
code: [src/platform/network/src/lib.rs, src/platform/network/src/hooks.rs, src/engines/messages/src/net.rs]
---

It checks that the other PC is in the same session and runs the same build of Dual Input: the session's code, Dual Input's version, and the message crate's hash, a fingerprint of every message's shape. A connection whose first message differs on any of them is closed, with a code that says which. Until the first message passes, nothing else from that connection is used.

The check runs between two cores, the Dual Input program on each pilot's PC, as soon as [a connection between them](how-do-the-pilots-pcs-connect.md) opens. Each side sends its own first message and checks the other's.

## What it carries

The first message opens the session channel's stream, the channel that carries the session's shared state. It starts with a header the network writes:

| Field | What it is |
| --- | --- |
| Version | Dual Input's version |
| Hash | The message crate's hash, which two builds of one version can differ on |
| Code | The session's invite code, upper-cased, since a pilot may type it either way |
| Pilot ID | The sender's pilot, who keeps their ID through a restart of their core |
| Restart count | How many times the sender's core has restarted in this session |

The version and the hash come first in every release, and no release changes the header. That way a core of any other release can still read far enough to say why it refuses. A header that doesn't read at all counts as another version.

After the header comes every session key the sender holds, such as each member's entry and who is flying. The session crate fills these in. It registers the session channel as the network's one opener (`opener` in `hooks.rs`, and only one unit may register it). As each connection opens, the network asks it for its keys, and it hands them back through `network::first`. The network then puts the header in front of the keys and sends the first message at the stream's highest priority.

## The check

The receiving network reads the header itself, in this order:

1. A version other than its own closes the connection with code 11, `WRONG_VERSION`.
2. A hash other than its own closes it with code 12, `WRONG_HASH`.
3. A code other than its session's closes it with code 10, `WRONG_CODE`.

If all three match, the member's link takes the connection, unless the link already holds another one that the link's rule keeps ([which connection stays when both PCs dial at once](which-connection-stays-when-both-pcs-dial-at-once.md)). The network raises `LinkUp`, gives the keys to the session channel's handler, and then delivers whatever else has been waiting on the connection.

From then on, the network knows every message on that connection by the pilot ID and restart count the header named. A higher restart count than before means the pilot's core restarted, so its `LinkUp` doesn't count as a return, and the restarted core [comes back as a late joiner](../decisions/why-does-a-crashed-core-come-back-as-a-late-joiner.md).

The backend checks the version and the hash too, when a joiner looks up the code, before anyone dials, and names whose version is older. The first message's check covers every connection after that, including a return from a session file with no backend involved.

## Until it passes

- **One-off packets are dropped.** These are the packets sent once and never resent, such as the heartbeat and the aircraft's position. QUIC can deliver them before the first stream data.
- **Other streams wait.** Their bytes are kept in the order they arrived, then delivered once the first message has passed. QUIC keeps no order between separate streams, so a lever change on the cockpit stream could otherwise arrive before the session's state.
- **Nothing counts as hearing from the member.** The connection isn't the link's yet, so a packet on it doesn't hold off [the 5s silence that loses a link](when-does-a-link-count-as-lost-and-how-does-it-come-back.md).

So every receiver knows the session's state, and who flies, before anything that depends on them. A joiner shows in the crew only once its first message has passed. FS Copilot, another program for flying one aircraft together, counted a handshake that later failed as a member, and locked the pilot's panels for 5 minutes, until our fork of it fixed that.

## No timeout

A connection whose first message never comes stays open until it closes some other way. The design first gave it 10s. On the bench on 2026-10-22, a core that sent no first message never linked, but the 10s never ran out. The silent core had taken the host's first message, so its own link came up. It then heard nothing for 5s, since after its own first message the host sends nothing on a connection whose first message hasn't passed, and so the silent core closed that connection and redialed. A review on 2026-10-23 dropped the timeout. The bench no longer runs a core that sends no first message, since the session crate always sends one; the network crate's own tests cover a connection whose first message hasn't come yet.

## When a connection is refused

The network raises `ConnectionRefused { why }`, where `why` names the code, the version, or the hash. It raises it in two cases:

- when it refuses the other core's first message itself;
- when a connection closes with code 10, 11, or 12, because the other core refused this one. The close can overtake the first message the other core sent before it, so this core may never read the reason itself.

The session crate stops a join that is still reaching the crew, and the start card says why, in the words of the backend's refusal for the same difference. A close names no version, so a version refusal known only from a close reads as a hash refusal does: as our servers not answering. Only a refusal this core made itself, with the other core's version in hand, can say whose is older. A session already under way has no start card, so there only the log records a refusal.

## The bind

A session's endpoint, its iroh instance, binds once. The network raises `EndpointBound` when it binds, and dials every link that's waiting. It raises `BindFailed` when it doesn't, since no link can come up after that. The transport gives up on a bind after 5s ([why it has a timeout](../decisions/why-are-irohs-versions-pinned-exactly.md)). The session crate treats a Host as an attempt until `EndpointBound`, and ends the session on `BindFailed`, so the start card can say why.

## The protocol name

QUIC's handshake carries a protocol name, which both sides must give alike or the connection fails before anything is said. Dual Input's is `dualinput` (`ALPN` in `src/engines/transport/src/lib.rs`), and it stays the same in every release. A core of another release then gets as far as the first message, which tells it why it's refused.

## In the code

- `send_first` in `src/platform/network/src/lib.rs` writes the header in front of the opener's keys.
- `first_message` in `src/platform/network/src/links.rs` checks it, and `take` gives the connection to the link.
- `frames` and `one_off` in `links.rs` hold back everything else until the first message has passed.
- `Header`, the close codes, and the transport's events are in `src/engines/messages/src/net.rs`.
