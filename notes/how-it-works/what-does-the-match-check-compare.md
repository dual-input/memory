---
title: What does the match check compare?
about: [session/preflight]
date: 2026-11-17
code: [src/platform/session/src/matching.rs, src/features/rate-and-pause/core/src/time.rs, src/platform/sim-service/src/aircraft.rs, src/features/avatars/core/src/lib.rs, src/engines/messages/src/session.rs]
---

Six things about the pilots' setups: where each copy of the aircraft comes from, its version, its livery, its profile, whether each PC can read its 3D model, and the date and time in each sim. It shows the crew what doesn't match, and never stops them from flying.

The crew sees the result in [preflight](../../parts/session/preflight.md), the wait before the flight starts. The docs explain [each message](https://docs.dualinput.app/pilots/preflight#differences-between-setups), and [what the Session tab shows in preflight](../decisions/what-does-the-session-tab-show-in-preflight.md) covers how the list looks.

## The six items

| No. | Item | It shows when | Level |
| --- | --- | --- | --- |
| 1 | Where the aircraft comes from | The copies are installed in different places, or in one place in packages with different names | Warning |
| 2 | The aircraft's version | Two installed copies have different versions | Error |
| | | One copy is streamed and another is installed | Warning |
| 3 | The livery | `A:LIVERY NAME`, the sim's name for it, differs | Warning |
| 4 | The profile, the file that says what syncs in the aircraft | The aircraft has none, a PC lacks it, or two PCs loaded different ones ([in full](what-does-the-match-check-say-about-the-profile.md)) | Error |
| 5 | The aircraft's 3D model | A PC [can't read its files](what-do-the-figures-do-when-a-pc-cant-read-the-aircrafts-model.md), so clicks there don't move the hand of that pilot's figure. A streamed aircraft shows nothing | Info |
| 6 | The sim's date and time | The dates differ, or the times are more than 10 minutes apart | Warning |

An error says that something will likely go wrong, and a warning that it might. An info states a limit, with nothing gone wrong.

**The aircraft itself isn't on the list.** A pilot who loads another aircraft, or another variant of it, is [out of the flight](when-is-a-pilot-in-the-flight.md), so there's nothing to compare.

Four more things are left out:

- **AI traffic.** A pilot whose sim shows other traffic than the one sharing it sees that [in the Traffic tab](../decisions/what-do-the-traffic-and-atc-audio-tabs-show.md).
- **Other add-ons that replace Dual Input's files.** Nothing searches for them.
- **Add-ons inside the aircraft.** The Baron 58P, for example, picks its GPS unit by whether the pilot has a license for TDS's GTNxi (documented in its manual, bksq-aircraft-baronpro 0.1.1, "TDS GTNxi 750 Integration"). So two pilots can pass the check with different units, and have to ask each other. A package's manifest names what it depends on, but not an optional add-on like this, so there's nothing to compare. A profile could name the packages that matter, which nobody has designed.
- **Scenery.** Whether to compare it was left open. Where two pilots' sceneries put the ground at different heights, the aircraft can float or sink on one PC, so the docs [recommend the same scenery](https://docs.dualinput.app/pilots).

## How it works

Each pilot's core, the Dual Input program on their PC, sends the crew only its own values, again whenever one changes. They're one of [the values every core holds a copy of](how-do-the-cores-agree-on-the-sessions-state.md). Each core then does the comparing for itself, so the words can take the reader's side: one pilot reads "Adam's sim is 20 minutes ahead of yours", and Adam reads "Your sim is 20 minutes ahead of James's".

- **Only pilots in the flight are compared,** and an item only once two of them have a value for it.
- **A value that isn't known yet isn't sent,** such as while the core is still looking for the aircraft's package. So nothing shows over it.
- **It isn't only for preflight.** It runs as long as the session does, so it compares a pilot who joins late too, and compares again when someone reloads the aircraft.
- **Nothing in Dual Input acts on what it finds.** The apps show it, and the crew decides. An update that only fixes textures changes the aircraft's version without touching anything Dual Input syncs, and making a pilot spend 10 minutes installing it first would only get in the way.

## The aircraft's copies

As an aircraft loads during a session, the core searches the sim's packages folders for the package that holds it. The place is Community, Community2024, or the Marketplace, which stands for both of the sim's Official folders. If two folders hold the aircraft, the core takes the one the sim prefers, Community2024 first and then Community. If none does, the copy counts as streamed.

**Why the place matters:** two stores can ship the same version with different files in it. The message names each pilot's place. When the places match and the packages don't, it says only that they differ, since a package's folder name tells a pilot little.

**Why streamed copies are special:** [a streamed copy has no version we can read](../findings/can-an-aircrafts-version-be-read.md). So:

- A streamed copy against an installed one gives one warning, that the versions can't be compared. The place adds no second line.
- Streamed copies on every PC show nothing.
- In a crew of three or more, one streamed copy hides what differs between the installed ones. The warning lists each pilot's version, but two installed copies of different versions give no error of their own.

An installed copy whose package names no version shows nothing about versions either.

## The date and time

Dual Input doesn't sync the sims' clocks. Whenever any pilot enters the flight, every PC in the flight reads its sim's date and time in UTC, so a late joiner is compared with fresh values. Nothing reads them in between. A pilot who corrects their clock still sees the warning until someone next enters the flight.

The date is compared first, so two sims a few minutes apart on either side of midnight UTC show different dates. The 10 minutes are a starting value.

## How a feature adds an item

1. **Name it.** Add a `MatchItem` constant to the feature's module of the message crate, with the next free number. The test `no_two_match_items_share_a_number` fails if it's taken.
2. **Declare it** as the feature registers, after the session crate, with `.match_item(ITEM, compare)`. `compare` gets each pilot's name and value, and which of them is the reader, or none for a reader who's out of the flight. It returns nothing, or a level, the words, and an optional note on what the difference can cause.
3. **Hand over the value** with `session::set_match` whenever it changes, and take it back with `session::clear_match` while it isn't known.

## In the code

- `differences` in `src/platform/session/src/matching.rs` runs every item's comparison. Items 1 to 3 are there too, as `compare_package`, `compare_version`, and `compare_livery`, each with its tests.
- Item 4 is in `src/platform/profile-loader/src/lib.rs`, item 5 in `src/features/avatars/core/src/lib.rs`, and item 6 in `src/features/rate-and-pause/core/src/time.rs`.
- `ROOTS` in `src/platform/sim-service/src/aircraft.rs` holds the packages folders in the order they're preferred.
- On the bench, which runs several cores on one PC, `node tools/bench.ts session` has a case for streamed copies, and `node tools/bench.ts rate-and-pause` one for sims 20 minutes apart.

## History

- 2026-11-17: A streamed copy against an installed one gave two warnings, one about the place and one about the version. The place's words also named the packages.
- 2026-10-31: Whether AI traffic would become an item was open. It got counts in the Traffic tab instead.
- 2026-10-25: An item could only be an error or a warning. The info level came with the item on the aircraft's model.
