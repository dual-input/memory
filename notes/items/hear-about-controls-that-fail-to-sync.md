---
title: Hear about controls that fail to sync
about: [sync/engine/writes, architecture/network/backend]
date: 2026-12-25
type: feature
status: later
code: [src/features/state-sync/core/src/carry.rs, src/features/state-sync/core/src/notices.rs, src/engines/sync-engine/src/state.rs, src/backend]
---

When a switch moves in one cockpit and won't move in another, Dual Input would tell our server by itself, so we'd see which controls keep failing across many flights. Today we only hear of it when a pilot [sends us a bug report by hand](../decisions/why-does-a-pilot-send-a-bug-report-by-hand.md), and Dual Input sends nothing like this on its own.

A bug report explains one flight. This would show patterns, and pilots would get aircraft that sync better without having to report anything.

**Nothing gets built before the user has decided on its privacy.**

## Decide first: privacy

- **What would be sent.** The idea the user picked on 2026-10-04 is only this: the aircraft's package and its version, the version of its profile, and the control that failed. A profile is the file that says what syncs in an aircraft. Nothing would name the pilot, their crew, or their session.
- **An IP address comes with it.** Whatever a PC sends, the server sees the address it came from, and European privacy law (the GDPR) counts that as personal data. So this is anonymous only if the server throws the address away (unverified, legal advice settles it).
- **Whether it starts on or off.** There'd be a setting either way. If it starts off, we'd hear from few pilots. If it starts on, the law may require asking each pilot first (unverified, legal advice settles this too).

Two facts that matter for it:

- **Our server sees pilots' addresses already,** when they host or join, and about once a minute while Dual Input [checks that it can reach us](../how-it-works/what-does-the-network-show-the-pilot.md#when-it-runs). Our own code there keeps an address only when someone joins with a code, right or wrong, [to stop guessing](../how-it-works/how-does-the-backend-stop-someone-guessing-a-code.md), and deletes it once that hour is over. But Cloudflare, which runs the server, also keeps logs for us (`observability` in `src/backend/wrangler.jsonc`). Whether those hold addresses, and for how long, nobody has checked. Cloudflare's documentation or our dashboard there would say.
- **A profile someone is still writing could point to them.** Profiles [carry no version](../decisions/why-does-a-profile-carry-no-version.md), so we'd send the fingerprint of its built file. For a published profile, many pilots share the same one. A profile that's only on its author's PC has one that nobody else has (inference). Sending events for published profiles alone would avoid that.

Whatever is decided, the docs have to tell pilots what's sent.

## What it can stand on

- **Dual Input already notices.** It sets a control once, and 1.5 seconds later [looks whether it took](../how-it-works/how-is-a-write-checked.md). If not, the pilot reads "Couldn't sync Beacon", once for each control, and the log gets the control, the value we wanted, and the one we found. That place in the code, in `carry.rs`, is where an event would start.
- **It knows the aircraft and its version,** except for an aircraft that's streamed, which has no version it can read.
- **There's a server.** [Our backend](../../parts/architecture/network/backend.md), which pilots host and join through, would need one more address to send to.

## What to find out

- **How to tell a real failure.** Some alarms are false: the control was slower than 1.5 seconds, the aircraft rounded the value, or the pilot's own hardware moved it back. And a switch can look right while the system behind it did nothing. So one event says little, and a count over many flights says more.
- **How to compare counts.** A popular aircraft will send more events than a rare one, even if it works better. Without knowing how many flights had no trouble, a count can mislead (inference).
- **What else to send.** The pilot reads the same "Couldn't sync" when a value is too large, when a control has stopped syncing for the flight, or when Dual Input can't find a gauge's value. Which of these are worth an event is best chosen once real flights show what fails.

## Where it could go

- **Our own backend.** No other company would be involved. But its free plan allows 100,000 rows written a day, shared with hosting and joining. An aircraft where everything fails could use that up and keep other pilots from hosting, so events need a limit of their own.
- **A service made for this, such as Sentry.** It could collect Dual Input's own crashes as well. But one more company would see pilots' addresses.

Checked against the code on 2026-12-25.
