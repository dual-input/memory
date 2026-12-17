---
title: A short cut is replayed rather than caught up, since a replay brings back the pages and FMS entries no profile can read
kind: decision
about: [sync/cockpit-stream, sync/catch-up]
date: 2026-10-12
rests_on: []
---

A catch-up writes what the profile reads.
A display's page and a route typed into the FMS are in neither.
After a cut the returning cockpit still has them as they were, so playing the missed presses in order brings them up to date.

After a sim closed there's nothing to play them onto, so [that's a catch-up](what-comes-back-after-something-goes-down.md).

**Why gaps of at most 2s.**
With no gap, a press lands before its page has drawn.
With the real gaps, a 5-minute cut takes 5 minutes to replay.

**Why 30 minutes.**
A few minutes of replay beat a quick catch-up that loses the FMS, and a flight cut off for half an hour has usually ended (user, 2026-10-11).

**Why a run of lever changes collapses, but not across an event.**
Setting each lever to its newest value at once would be shorter, but a starter press would then replay against a mixture the pilot set later.

## History

- 2026-10-11: A cut ended the session for that pilot after 5 minutes, as in FS Copilot.
