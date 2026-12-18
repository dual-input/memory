---
title: Profiles credit everyone who wrote them
about: [efb-app, profile-extension, docs]
for: [pilots, profile authors]
date: 2026-12-16
commits: [108ea4ff, 6bfc2250, 59595e6e, 064d278d]
code: [tools/profile-builder/src/credits.rs, src/packages/signature, src/platform/efb-shell/src/session/signatures.tsx, src/bot/src/people.ts, src/docs-site/lib/aircraft.ts]
---

Everyone who wrote part of an aircraft's profile, the file that tells Dual Input what to sync in it, is now credited for it, whoever wrote most first. They sign the profile's notes in Dual Input's app in the sim, and the docs' list of supported aircraft and the profile's post on Discord name them too.

Until now the app named nobody. The docs and Discord named whoever had submitted changes, so a one-line fix counted as much as a whole profile.

## Who gets credit

When the profiles are published, the builder goes through their Git history and counts the lines each person wrote. It puts the result in the index, the published list of profiles, and the app, the docs, and Discord all read it there.

- A changed line counts as a new one, and whoever wrote the old one keeps their credit.
- A line that's moved, indented again, or brought back by a revert counts for nobody.
- A module, a piece several profiles share, has credits of its own. Its authors don't sign the profiles that use it.
- A commit that says `Credit: none` counts for nobody. It's for changes we make to every profile at once.

## Signatures

Up to 20 people sign, the biggest share largest and in the corner, and any others are counted below. A profile with no notes shows no signatures.

Everyone has a signature from the start, picked by their account's ID. Profile authors can make their own when they link Discord at their first submission, and change it later with `/profiles signature` in Discord.

## Watch for

- **Credits that don't show yet.** The profiles are published with the builder of the newest release, and 0.5.0's doesn't count lines. Until a newer release has published them, the app shows no signatures, and the docs and Discord name whoever submitted.
- **Someone missing from the credits.** Their commit's address has to be `<account ID>@profiles.dualinput.app`. The bot that takes submissions writes it so, and `dualinput-profile-builder credits` lists the commits that have another.
- **Signatures that change by themselves.** Any change to how an ID picks one, in `src/packages/signature/src/hand.ts`, changes it for everyone who never made their own.
