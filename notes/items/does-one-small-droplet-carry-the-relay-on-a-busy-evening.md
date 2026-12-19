---
title: Does one small droplet carry the relay on a busy evening?
about: [architecture/network/relay]
date: 2026-12-18
type: question
status: new
---

Our relay runs on DigitalOcean's smallest droplet, with 1 vCPU and 512 MiB of memory ([Why do we run one relay, in Frankfurt?](../decisions/why-do-we-run-one-relay-in-frankfurt.md)), while every probe that measured iroh's relay ran on droplets with 2 vCPUs and 2 GiB. Nobody has seen how the small one holds up with many relayed crews at once.

The user wants us to find the limit at some point, rather than wait for an evening to show it (user, 2026-12-19). A load test would do it: Dual Input's bench builds of the core, or iroh's own clients, on a few rented droplets, sending a crew's traffic through a relay on a droplet of the same size as ours, more crews at a time until packets come late. It needs a relay of its own, so a test never slows a real session. With nobody on it, on 2026-12-19, ours used 184 of its 458 MB of memory and next to no CPU.

Otherwise the droplet's own graphs of CPU, memory, and transfer would show it once enough crews fly in an evening. If it runs short, a larger droplet costs a few dollars a month more, and changes nothing in Dual Input.
