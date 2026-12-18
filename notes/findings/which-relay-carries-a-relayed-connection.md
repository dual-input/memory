---
title: Which relay carries a relayed connection?
about: [architecture/network/relay]
date: 2026-10-22
evidence: measured
seen_on: [iroh 1.3.0]
---

The home relay of the endpoint that was dialed carries both directions. So when two pilots home at different relays, whoever dials picks the relay, and the dialer's leg to it is the one that crosses the distance between them. A pilot's home relay is the relay their endpoint stays connected to, where other endpoints reach it, and an endpoint is one copy of iroh, the library Dual Input connects through.

With [one relay](../decisions/why-do-we-run-one-relay-in-frankfurt.md) today, every relayed connection runs through Frankfurt, so this decides nothing yet. With a second relay, it would decide which pilot's link to the relay is long, and how late a lossy pilot's packets run ([how late packets run through the relay](how-late-do-packets-run-through-the-relay-on-a-lossy-connection.md)).

## p05, between our droplets

p05 ran twice on 2026-10-11, between an endpoint on our Frankfurt droplet, homed at Frankfurt's relay, and one on our New York droplet, homed at New York's, with direct addresses turned off through `clear_ip_transports()` so everything went through a relay. In each run the dialer sent the flight-model stream, 20 packets a second, for 10s, then the listener sent it back for 10s. `ss` on both droplets counted each endpoint's bytes on its TCP connection to each relay:

| Who dials | Direction | Frankfurt's relay, sender sent / receiver received | New York's relay, sender sent / receiver received | Path both ends selected |
| --- | --- | --- | --- | --- |
| Frankfurt's endpoint | Frankfurt to New York | 0 B / no connection | 48,734 B / 52,334 B | New York's relay |
| | New York to Frankfurt | no connection / 0 B | 49,037 B / 51,035 B | New York's relay |
| New York's endpoint | New York to Frankfurt | 48,734 B / 52,334 B | 0 B / no connection | Frankfurt's relay |
| | Frankfurt to New York | 49,036 B / 52,690 B | no connection / 0 B | Frankfurt's relay |

- The dialer opened a second relay connection, to the dialed endpoint's home relay, in 339ms and 343ms.
- The dialed endpoint never opened the dialer's home relay, and the selected path didn't change in either run.
- The round trip through the shared relay had a median of 85ms to 88ms either way, since each endpoint sat beside its own relay.

### Why

iroh sends to another endpoint through the relay that endpoint's address names, if it already holds a connection there. Otherwise it uses a relay it holds that has heard from that endpoint, and only failing both does it open the named relay (read in iroh 1.3.0, `src/socket/transports/relay/actor.rs`, `active_relay_handle_for_endpoint`). The dialer holds no connection to the dialed endpoint's relay, so it opens one. The dialed endpoint then answers on the path it heard the dialer on, through its own home relay (inference from the selected paths).

## The stage 7 bench, between two cores

On 2026-10-22, the bench ran two Dual Input cores on one PC, each homed at a different local relay, everything relayed. The joiner dialed the host, and both directions went through the host's home relay: 124,207 and 123,987 bytes into it in 5s, and none into the other, as p05 found.

When the host's home relay was cut off from it for 60s, the link was lost, and came back 2.0s after the cut ended. The host had moved its home to the other relay in the meantime.

## How an endpoint picks its home relay

By latency, never by cost (read in iroh 1.3.0, `src/net_report.rs`):

- **It probes** at start, on a major network change, and every 5 minutes. It probes the first 5 relays in its map, which iroh orders by URL (read in iroh-relay 1.3.0, `src/relay_map.rs`), and stops once 3 have answered, or all of them if there are fewer. In between, it measures only the relay it holds a probe connection to.
- **It keeps each relay's best latency of the last 5 minutes** and homes at the fastest.
- **It moves only for a relay whose latency is under two-thirds of the current one's.**

So with two relays, each pilot would start at the nearer one, and move only when the other answers in under two-thirds of the time. A core builds its endpoint from the session's relay list only, so these are always our relays, or a group's own.

## What it would mean with a second relay

Which relay a relayed pair runs through would follow from which dial the link keeps. A joining core dials every member, and after a cut both dial and the dial from the lower endpoint ID stays ([which connection stays when both PCs dial at once](../how-it-works/which-connection-stays-when-both-pcs-dial-at-once.md)). That picks the relay by chance as far as loss goes. A lost packet's hold-up grows with the round trip on the leg that lost it, so the relay should be near whichever pilot's link loses packets, which v1's recordings will show.

## Not measured

Whether iroh ever moves a long relayed session to the other relay. Each p05 run lasted about 30s.

## Evidence

- p05: `experiments/areas/network/p05-relay-homes/`, and its results in `experiments/areas/network/results/p05-relay-homes-2026-10-11/`: `analysis.txt` from `analyze.mjs`, and `raw/`, the `ss` samples, with the droplets' addresses replaced by their station names.
- The bench: the two-relay case in `experiments/areas/network/results/2026-10-22-stage-7-bench.txt`.
