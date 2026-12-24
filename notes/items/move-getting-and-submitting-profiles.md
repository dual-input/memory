---
title: Move getting and submitting profiles
about: [project-memory, profiles/submitting, profiles/submission-bot]
date: 2026-12-24
type: upkeep
status: done
project: move-the-old-record
led_to: [how-does-an-author-get-the-profiles, what-happens-when-an-author-submits-a-change, what-happens-when-a-profile-changed-while-its-author-worked, how-does-the-panel-show-an-authors-changes, when-does-vs-code-open-an-extensions-walkthrough, why-do-authors-submit-through-a-bot-instead-of-git, who-can-approve-a-change-to-a-profile, why-do-the-profiles-have-a-repository-of-their-own, how-is-who-wrote-a-profile-counted, how-does-someone-get-the-signature-they-sign-with, how-is-the-submission-bot-built, how-does-linking-discord-work, how-does-the-bot-follow-the-profiles-repository, how-does-the-bot-work-within-50-calls-a-run, does-each-run-of-a-cloudflare-queue-get-50-calls-of-its-own, what-does-the-bot-post-on-discord, how-does-someone-follow-a-profile, what-does-discord-let-a-bots-message-do, which-colors-read-in-both-of-discords-themes, submit-can-undo-a-change-after-an-undone-bring-in, a-module-in-a-subfolder-cant-be-submitted, a-module-that-never-went-live-loses-its-maker-on-discord, does-open-on-discord-land-on-the-card, opening-files-together-can-silence-the-memorys-hook]
---

An author gets the published profiles, sends a change, and sees it reviewed on Discord and go live. A bot of ours does most of it.

It's two parts now, inside [Profiles](../../parts/profiles.md): [submitting](../../parts/profiles/submitting.md), what an author meets, and the [submission bot](../../parts/profiles/submission-bot.md) behind it.

`record/areas/profiles/09-getting-and-submitting.md` is gone, and so is the profiles log, whose last 16 entries were on this. That was the last of `record/areas/profiles`. How to set the bot up is beside its code now, in [`src/bot/README.md`](https://github.com/dual-input/dualinput/blob/main/src/bot/README.md). The code's comments lost their 91 links to these pages, and six docs pages no longer name them in their sources. One link is left, in a comment in the profiles' own repository, at the top of its `.github/workflows/ci.yml`.

The check corrected 25 details, and found six facts that no note had, which are in the notes now. Reading the code for these notes also turned up three bugs, which are items now.
