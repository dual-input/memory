---
title: A change takes 95 bytes on the wire, and a catch-up's answer for 500 entries takes 45 KB
kind: finding
about: [sync/cockpit-stream, sync/catch-up]
date: 2026-10-25
evidence: measured
seen_on: [our development machine]
code: [src/platform/cockpit-stream/src/order.rs, src/engines/sync-engine/tests/engine.rs]
---

| | Size | Budget |
| --- | --- | --- |
| One change | 95 bytes | |
| What a PC keeps through a 30-minute cut, at 20 changes a second | 3.42 MB | 4 MB |
| A catch-up's answer, 500 entries | 44,638 bytes | 64 KB |

A lever moved 120 times in about 2s went out as 30 messages.
