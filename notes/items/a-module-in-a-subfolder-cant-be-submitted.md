---
title: A module in a subfolder can't be submitted
about: [profiles/submitting, profiles/modules]
date: 2026-12-24
type: bug
status: new
minor: true
code: [src/bot/src/profile-file.ts, src/apps/profile-extension/src/profiles-folder/state.ts]
---

A module, a file several profiles share, can sit in a folder of its own under `modules/`, such as `modules/garmin/gns-430.yaml`. Profiles can import it, and the profile extension lists it among the author's changes with Submit. But the [submission bot](../../parts/profiles/submission-bot.md) refuses it with "The request didn't read.", which doesn't say what's wrong.

The bot takes only a file right inside `aircraft/` or `modules/`, named in lowercase letters, digits, `.`, `_`, and `-` (`PATH` in `profile-file.ts`). No published module is in a subfolder today. Either the bot takes them, or the extension says where a module has to be.

We found it by reading the code on 2026-12-24.
