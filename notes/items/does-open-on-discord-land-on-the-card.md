---
title: Does Open on Discord land on the card in Discord's app?
about: [profiles/submitting]
date: 2026-12-24
type: test
status: new
minor: true
code: [src/apps/profile-extension/src/profiles-folder/discord.ts]
---

"Open on Discord", on a submission's page in the profile extension, opens a `discord://-/channels/<server>/<channel>/<message>` link on a PC with Discord's app. Nobody has checked that the app goes to the message, which is the submission's card, and not only to the post it's in.

To settle it, click "Open on Discord" on a waiting submission, on a PC with Discord installed. Without the app, the card opens in the browser.

We do know that the app takes `discord://` links, from [a test with an invite](../findings/can-a-link-open-a-discord-invite-in-the-discord-app.md).
