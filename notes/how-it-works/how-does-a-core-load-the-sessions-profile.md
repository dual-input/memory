---
title: How does a core load the session's profile?
about: [profiles/loader]
date: 2026-12-18
code: [src/platform/profile-loader/src/lib.rs]
---

While this pilot is in the flight and their core holds the pinned bundle, the core loads it in two steps. First a job reads the file, checks it at the core's level of the format, and hashes it. Then the core's loop decodes the job's result, works out which variants this pilot's aircraft carries, resolves each block of the profile for them, and raises `ProfileLoaded`. State sync and the other features that sync read the loaded profile from there.

The core is Dual Input's program on each pilot's PC. It handles one input at a time on one loop, and anything that waits on the disk or the network runs beside the loop as a job, whose result comes back as an input. The pinned bundle is the one the pilot flying's PC chose for the session ([which bundle does a session fly?](which-bundle-does-a-session-fly.md)). Being in the flight means flying the session's aircraft in the sim, not just being a member of the session.

## The steps

1. **When it starts.** Loading starts as soon as this member is in the flight, the session holds a pin, and this core holds that bundle, in its cache or its [local folder](what-is-the-local-folder.md).
2. **The job, at the edge.** It reads the file, runs the profile engine's `read` on it at this core's level, and hashes the bytes (`checked_bundle`). It hands back the hash and the checked profile, encoded with postcard. The builder already type-checked the scripts, so `read` doesn't do that again.
3. **On the loop** (`read_back`, `on_aircraft`). The loop decodes the result. It takes this pilot's aircraft from their own status key, and the variants that aircraft carries ([which variants does an aircraft carry?](which-variants-does-an-aircraft-carry.md)). Each block is resolved for those variants, and `resolve` moves each entry's script into the result rather than copying it. Then the loop raises `ProfileLoaded`. A handler reads the result through `Profiles::loaded()`, which gives the pin, the profile's maker and model, and each block as this pilot's variants have it.

Stage 10's first run, on 2026-10-24, found `resolve` spending part of that load's time copying every entry's JavaScript. It has moved the scripts since. On 2026-11-26, state sync stopped copying the loader's profile and reads it in place. [How long does loading a profile take?](../findings/how-long-does-loading-a-profile-take.md) holds every measurement of what a load costs the core.

## What loads nothing

- **A bundle that covers none of this pilot's aircraft.** Nothing loads until the pin changes. This happens when the session's aircraft has changed and the pilot flying's core hasn't written the new pin yet.
- **A local bundle that hasn't arrived.** No site holds it, so the core waits for the pilot flying's core to send it.
- **A published bundle this core lacks.** The core waits for its fetch. If the fetch failed, the load fails until this member next enters the flight, when the fetch is tried again ([how does a core get the published profiles?](how-does-a-core-get-the-published-profiles.md)).
- **A bundle that fails its read.** Nothing loads, and the core logs why.
- **Bytes that don't match their hash.** A cached bundle that doesn't match is deleted and fetched again, and then loads. A local one fails its load. That includes one another member sent, so a bundle that changed on its way never loads.

The match check shows each of these to the crew: [what does the match check say about the profile?](what-does-the-match-check-say-about-the-profile.md)

## Unloading

The profile unloads first of anything when this member leaves the flight, when the pin changes, and when the session ends. The core raises `ProfileUnloaded` before it starts reading a new bundle. If a read is still under way, its job is cancelled. A job result for a pin or a flight that no longer holds is dropped, since the loop takes every result as an input and has to check it still applies.

## Why the read is a job

A bundle's size has no cap. Our profiles carry seats, possibly hundreds on an airliner. Parsing one on the loop would hold up every input behind it. In a job, the file read and the parse happen beside the loop, and the loop only decodes the checked result.

## What a recording keeps

The core records every input it takes, so a run can be replayed exactly. A job's result is an input, so the recording keeps the decoded profile, not just the bundle's hash. A replay runs no job: it decodes the same profile from the recording, with no file read and no fetch. That works for an unpublished bundle too, which no site holds.

So a run's folder, which a pilot sends us by hand when we ask, needs no bundle's text. The old record had left open how the folder would carry a local bundle's text. Keeping the decoded profile answers that.

We chose both, the job and the recorded result, on 2026-10-16.
