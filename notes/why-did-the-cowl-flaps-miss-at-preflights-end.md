---
title: Why did the 58P's cowl flaps miss a catch-up write?
kind: item
about: [aircraft/baron-58p, sync/catch-up]
date: 2026-11-16
type: question
status: new
minor: true
needs: [testing]
---

They missed the write at preflight's end, in the first flight with friends.
Both were written to 16384 and still read 0 at the check.
Their two later writes in the same flight landed.

`record/areas/sync/results/2026-11-16-flight-with-friends-replayed-writes.txt` in Dual Input's repository has the readings.
