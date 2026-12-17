---
title: Make sync work for crews of three and more
kind: item
about: [sync/cockpit-stream, sync/catch-up]
date: 2026-10-16
type: feature
state: later
---

The order, the conflict rule, and replays were designed for any number of PCs, and the stream's order is tested with three.
What's left open for a bigger crew:

- who replays a message when its sender has left and others kept it
- which pilot gets control when the one flying leaves, if some are still catching up
- two restarted cores and a third pilot, where [the rule for two](why-does-a-crashed-core-come-back-as-a-late-joiner.md) needs another look
