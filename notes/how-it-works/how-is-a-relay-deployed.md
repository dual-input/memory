---
title: How is a relay deployed?
about: [architecture/network/relay]
date: 2026-12-19
code: [src/relays/, src/platform/network/build.rs]
---

By hand, with `node src/relays/deploy.ts <region>`, which installs n0's own build of iroh-relay on the relay's server over SSH, writes its configuration, restarts it, and waits for it to answer. What each relay is and what it admits come from two files: `src/relays/relays.toml` in this repository, and the relay's tokens in a private one. Each release's default relay list compiles in from the same two.

[The relay](../../parts/architecture/network/relay.md) is the server that carries a session's traffic when two pilots' PCs can't connect directly. We run [one, in Frankfurt](../decisions/why-do-we-run-one-relay-in-frankfurt.md).

## Where each relay is written down

- **`src/relays/relays.toml`** lists each relay once: its region (`fra`), its URL (`https://fra.relay.dualinput.app`), and its cap, the bytes a second one pilot may send through it (2,097,152, which is 2 MiB/s).
- **The tokens** live in the private repository `dual-input/relay-tokens`, in `tokens.toml`, each relay's tokens newest first under its region, as `fra = ["newest", "older"]`. They stay out of Dual Input's repository because it's public: a token read out of a release's program takes reverse engineering, where a public file would hand it to anyone. Developers trusted with the tokens get access to that repository, and adding or retiring a token is a commit there.

## How a release gets its relay list

The network crate's build script, `src/platform/network/build.rs`, reads `relays.toml` and the `tokens.toml` in the clone that `DUALINPUT_RELAY_TOKENS` names, and compiles `DEFAULT_RELAYS`: each relay's URL, its newest token, and its cap. A release's build job checks that repository out.

- A build with the variable stops when a relay has no token, so no release ships a relay it can't use.
- A build without it, a developer's or a pull request's, compiles the list with no tokens. Its cores reach no relay of ours until a setting names one, and the bench runs its own relays.

`src/platform/network/tests/relays.rs` checks both.

## What the deploy script does

`src/relays/deploy.ts` reads the tokens from the same clone `DUALINPUT_RELAY_TOKENS` names, and the address Let's Encrypt writes to about certificates from `DUALINPUT_RELAY_CONTACT`, since no file in the repository may hold an email address. For each region named, it:

1. **Reaches the server** as root over SSH with the developer's own key. The server is a droplet running Ubuntu 24.04 whose host name already points at it, with TCP 80 and 443 and UDP 7842 open.
2. **Keeps the running iroh-relay and configuration** as the previous ones.
3. **Installs iroh-relay 1.3.0,** n0's own Linux build from iroh's GitHub release, checked against its SHA-256, unless that version is already there. It's the version Dual Input pins ([why iroh's versions are pinned exactly](../decisions/why-are-irohs-versions-pinned-exactly.md)).
4. **Writes the relay's configuration** from its entries: HTTPS on 443, QUIC address discovery on UDP 7842 (which tells each endpoint its public address), `access.shared_token` with all of the relay's tokens, and `limits.client.rx.bytes_per_second` with its cap. `node src/relays/deploy.ts render <region>` prints it without deploying.
5. **Installs it as a systemd service and restarts it.**
6. **Waits up to 60s for `/ping`** to answer over HTTPS with a certificate Node trusts. `/ping` answers anyone, with no token.

If the install fails, or `/ping` doesn't answer in time, the script puts the previous iroh-relay and configuration back and restarts the relay, when the server had a previous configuration, and prints the relay's last 20 log lines either way.

iroh-relay keeps its own certificate, ordered from Let's Encrypt once it runs and renewed by itself (its `LetsEncrypt` certificate mode). So a relay whose DNS or port 443 is wrong runs but never answers.

## A new token goes in this order

1. Add the token to `tokens.toml`, newest first, keeping the old one, in a clone of `relay-tokens`.
2. Deploy every relay from that clone, so each lists both tokens.
3. Then push the commit to `relay-tokens`.

A release builds in the newest token `relay-tokens` holds as soon as a release commit merges, so a token pushed first could reach pilots before any relay admits it. A relay keeps listing the old token until the releases that carry it are out of use, and then a deploy retires it.

## Why a deploy waits for a quiet hour

iroh-relay reads its tokens only when it starts, so every change restarts it. A restart drops every relayed connection through it until a redial lands. That redial waits for the dialed core's connection to its home relay to come back, as long as 23.8s after an outage in p07 ([how soon data flows again after an outage](../findings/how-soon-does-data-flow-again-after-an-outage.md)). With one relay, that's every relayed session at once. Sessions on a direct path don't notice.

## When a relay is deployed

Rarely:

- a token added or retired;
- a new iroh-relay, when we raise the pinned iroh, which goes to the relays before the release that carries it;
- a new cap;
- a new region.

The certificate needs no deploy.

## The first deploy, to Frankfurt

On 2026-11-21, `node src/relays/deploy.ts fra` reached `dualinput-relay-fra`, a $4 droplet in fra1 with 1 vCPU and 512 MiB on Ubuntu 24.04. The release's archive passed its SHA-256 check, the service started, and the script reported `fra answers at https://fra.relay.dualinput.app`. The relay's certificate came from Let's Encrypt for `fra.relay.dualinput.app`, valid to 2027-02-18, and `/ping` answered 200 with an empty body.

`relay-tokens` got its first commit that day: one token for `fra`, 32 random bytes as hex, which the relay's configuration lists and each release since builds in.

## History

- 2026-12-19: The cap was 262,144 bytes a second, 256 KiB/s.
