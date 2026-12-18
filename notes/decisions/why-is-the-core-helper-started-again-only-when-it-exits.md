---
title: Why is the core helper started again only when it exits?
about: [architecture/core/helper]
date: 2026-10-18
rests_on: []
code: [src/platform/core-helper-service/src/life.rs, src/apps/core-helper/src/pipe.rs]
---

Because a crash is what we expect to go wrong in the helper, and a crashed helper exits, while a sign of life from it could only ever catch a hang of the one thread that sends it. The core helper is the program the core starts for the pilot's keys, buttons, and mouse, and for sound. It sends no sign of life, and the core never kills one for being quiet: it starts the helper again 2s after it exits, and kills one whose first message names another build ([how](../how-it-works/when-does-the-core-helper-run.md)).

We decided this on 2026-10-18, in the design review after the core's design (decision 055).

## Why a sign of life would catch nothing

The helper writes its messages to the core from a thread of its own (`src/apps/core-helper/src/pipe.rs`), so that no other thread ever waits on the pipe. That thread would go on sending a sign of life while the input thread, or an audio thread, hung. So 8s of silence could only mean that our own writer had deadlocked, and no other hang.

## What we turned down

**A message from the helper every 2s, and a restart after 8s without one**, as decisions 010 and 019 had it. Decision 010 gives the same rule to the core's clients, the apps and pages that hold a socket to it, where it does catch what matters ([why](why-do-the-core-and-each-client-send-something-every-2s.md)). For the helper, it caught only a deadlock of our writer.

## What it costs

- **A helper that hangs without exiting** costs the take-control key, the figure's pointing, and the sound for as long as it hangs.
- **Nothing more:** starting it again every 2s adds no mechanism beyond the trouble notification after 5s, which the pilot needs either way.

## The other way

The core sends the helper no keepalive either: its standard input closing tells it the core is gone, after a crash too, so it exits.

## History

- 2026-10-18: The helper was to send a message every 2s, and the core to start again one it hadn't heard from in 8s.
