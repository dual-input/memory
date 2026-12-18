---
title: Pilots upload their part of a bug report
about: [architecture/recording]
date: 2026-10-21
type: feature
status: later
---

Each pilot of a crew would upload their part of a bug report to us from the EFB app, rather than send a run's folder by hand, as they do in v1 ([why by hand](../decisions/why-does-a-pilot-send-a-bug-report-by-hand.md)). We decided on 2026-10-21 that it comes after v1. The design below is the one kept for it; none of it is built.

## The index

A small `index.json` in each run's folder would be the one record a later Dual Input reads, so the report page lists a session recorded before an update. It would list the sessions the run held, each with its ID, its start and end, the aircraft, the departure airport, the crew's display names, and whether it was uploaded. The departure airport is the `[Departure]` section's `ICAO` in the flight file the core reads at preflight.

- The session crate would tell the recording crate when a session starts, with its ID and its endpoint key; when a member joins, with their display name; when preflight ends, with the aircraft and the departure airport; and when the session ends.
- The profile loader would tell it each loaded bundle's hash and whether the bundle is local, one not published.
- The recording crate would write the index again as a job at each of those changes and at an upload, so a run that crashed keeps what it had written.
- A field added later would break no older reader, which skips what it doesn't know.

Beside it, a `key` file would hold each session's endpoint key, in raw bytes, for signing the upload. v1 writes neither file ([what each PC keeps](../how-it-works/what-does-each-pc-keep-of-its-recordings.md)).

## Uploading a part

1. The report page lists the recorded sessions from each run's index, by date, aircraft, departure airport, and crew.
2. The pilot picks one, and the recording crate gathers every run whose index names it, since a core that restarted spans several, with each run's `inputs.zst`, `log.txt`, and `index.json`, and the text of each local bundle the run loaded. A published bundle stays where it's published, under its hash, so it needn't go.
3. The edge uploads each file as a job, one request each, to `POST /v1/reports`, with the session's ID, this pilot's endpoint ID, the run's folder, the file's name, its size, and its SHA-256, all signed with Ed25519 by the session's endpoint key from the run's `key`.
4. The index records the upload, and the page shows it sent.

## What the backend admits

The [backend](../../parts/architecture/network/backend.md) would admit a part only from an endpoint that was a member of that session within the last 30 days, checking the signature against the endpoint ID itself, which is the key's public half. That needs the backend to keep a session's rows and its members' for 30 days after the later of their last renewal and their leave, which v1's backend doesn't: a leave would mark a member's row as left rather than end it, a lookup would skip members who left, and the hourly cleanup would delete a row only 30 days on. A code would stay taken those 30 days.

It would store each file in R2, Cloudflare's object storage, at `reports/<session>/<endpoint>/<run>/<file>`, with a lifecycle rule on `reports/` expiring each file after 30 days.

## Asking a missing pilot

A core that starts holding a session from the last 30 days that it hasn't uploaded would ask the backend, `POST /v1/reports/asked`, which of those sessions have a part from another endpoint, from R2's listing of each `reports/<session>/`. For each, it would offer its pilot, in a notification, to send their part too.

## On our end

`tools/reports.ts` would list the reports from R2's listing, each session with the parts uploaded and the members missing, and fetch a session's files. Its requests carry a secret the backend holds, which nobody else has. We'd delete nothing by hand: a fetched report stays until R2 expires it, so a missing pilot is still asked.

## What to know before building it

- **A Worker takes a request body of up to 100 MB on the free plan** (documented, [Workers limits](https://developers.cloudflare.com/workers/platform/limits/)). That's about 2 hours 15 minutes of a busy recording at 45 MB an hour (arithmetic), so the page would refuse a bigger file, and that one comes by hand.
- **R2's free tier and prices** (documented, [R2 pricing](https://developers.cloudflare.com/r2/pricing/)): 10 GB-month of storage and 1 million Class A operations, the class that holds writes and listings, free each month, then $0.015 a GB-month and $4.50 a million Class A operations, with no charge for the bytes downloaded. Expired files are removed within about a day of expiring (documented, [R2 object lifecycles](https://developers.cloudflare.com/r2/buckets/object-lifecycles/)).
- **An account adds an R2 subscription, through Cloudflare's checkout, before it can use R2** (documented, [R2 get started](https://developers.cloudflare.com/r2/get-started/)). Whether that needs a card on file is unknown until we subscribe.
- **Ed25519 through `crypto.subtle` in a Worker**, which Cloudflare lists, is unverified until the backend's tests run.
