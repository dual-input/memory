---
title: Say why a pilot is always on Relay
about: [architecture/network]
date: 2026-12-25
type: feature
status: later
code: [src/engines/transport/src/lib.rs, src/engines/messages/src/net.rs, src/platform/network, src/platform/efb-shell/src/session/session-side.tsx, src/platform/efb-shell/src/header/issues.tsx]
---

Dual Input would name what keeps two pilots' PCs from connecting straight to each other, and what the pilot can do about it. When they can't, everything goes through our relay, a server in between, which works but adds delay. Today the app shows that this is happening, but not why, unless it's Windows' firewall.

The user asked for this on 2026-11-26, so that a pilot who's stuck on Relay doesn't have to work through the docs' checks by hand.

## What a pilot sees today

- **In the crew list,** each crew member's connection, such as `Direct · 32ms` or `Relay · 120ms`. It gives no reason.
- **At the top of the app,** "Windows Firewall is blocking Dual Input", with a Fix button, if that's so. It's the only cause the app knows, and it shows whether or not anyone is on Relay.
- **In the docs,** [what to check if you're always on Relay](https://docs.dualinput.app/pilots/direct-vs-relay#if-youre-always-on-relay): another firewall or a VPN, a router with UPnP turned off, or a second router in the way, at home or at the internet provider. UPnP is how a program asks a router to let connections in.

The core, Dual Input's main program on each PC, [knows only which way each connection runs](../how-it-works/what-does-the-network-show-the-pilot.md) and how long it takes. Nothing tells it about the router.

## What decides it

Mostly the two routers, and no single sign is proof. [In our one test between homes](../findings/how-often-do-two-home-pcs-connect-directly.md), both friends' PCs connected directly to ours every time. With one of them, neither router answered UPnP, and ours most likely sat behind a second router at its provider. What helped was that each router kept one public port, whoever the PC talked to.

The hard case is a router that gives each destination a port of its own. Two of those can't connect directly unless one opens a port when asked, or both PCs have IPv6, and one of them does only if the other pilot's side is open enough. So "your router doesn't answer UPnP" is something to try for a pilot who is on Relay, not a fault to report to everyone.

## Where the facts could come from

**From iroh,** the library we connect through, at version 1.3.0:

- What we use of it today says which way a connection runs, its round trip and lost packets, and which relay the PC uses. It says nothing about UPnP or how the router behaves.
- It also makes a report of the network for itself, with the PC's public addresses and a guess at whether the router changes ports. A program gets that only by turning on `unstable-net-report`, which iroh leaves out of its promise not to break things between versions. We don't turn it on.
- Nobody has read what exactly that report hands over, or whether UPnP is in it. Reading iroh 1.3.0's documentation with the feature on settles it.
- To see a port change, it has to ask at least two servers. It asks only our relays, and [we run one](../decisions/why-do-we-run-one-relay-in-frankfurt.md), so we'd need a second server for this (inference).

**From checks of our own.** The program we sent to friends for that test already did both, without iroh's report (`experiments/areas/network/p03-home-networks/tester/src/checks.rs`):

- It asked the router for UPnP and its two relatives, NAT-PMP and PCP, through `portmapper`, the crate iroh itself uses. That can take up to 14 seconds.
- It asked several public servers which address and port they saw. Some were Google's and Cloudflare's, and each of them learns the pilot's IP address.

## What to decide

- **How to say whose network it is.** Two PCs connect directly together or not at all, so one PC can't tell on its own. Each could check its own network and tell the crew, which takes a new message between them. Even then the answer can be the pair, and not one of the two.
- **When to check.** A connection usually starts on Relay and moves to direct within a second, so only one that stays there is worth a check.
- **Which servers to ask,** a second one of ours or other companies'.
- **What to say when a pilot can't fix it.** A pilot can only ask their provider about a router on its side, so the app has to be able to say that all is well, only slower.

How many pilots this would help isn't known either. The recordings that come with bug reports show which way each connection ran, so they'll tell.

Checked against the code on 2026-12-25.
