---
name: Submission bot
also: [Discord bot, the bot, dualinput-bot, bot.dualinput.app, GitHub App, webhook, webhooks, steps, queue, Cloudflare Queue, daily check, linking Discord, contributor name, /profiles name, /profiles signature, /block, bell, followers' role, Reviewer, Profile developer]
date: 2026-12-24
code: [src/bot, tools/bot.ts, tools/lib/bot-pages.ts]
---

The submission bot is Dual Input's Discord bot. It takes each change someone sends to an aircraft profile, posts it on our Discord server to be talked over and approved, and gets it to every pilot through GitHub.

A profile is the file that tells Dual Input what to sync in one aircraft. The people who write them, the authors, send their changes from VS Code, and the bot does the git for them. What an author sees of it is [submitting](submitting.md), and this part is the bot itself: a small program on Cloudflare, in `src/bot`. On Discord its name is "Dual Input", since it speaks for the project.

## How it works

- [How is the submission bot built?](../../notes/how-it-works/how-is-the-submission-bot-built.md) What calls it, what it keeps, and why it's made of the pieces it is.
- [How does linking Discord work?](../../notes/how-it-works/how-does-linking-discord-work.md) How the bot knows whose change it gets, and the two attacks linking guards against.
- [How does the bot follow the profiles' repository?](../../notes/how-it-works/how-does-the-bot-follow-the-profiles-repository.md) What it does with each thing that happens on GitHub.
- [How does the bot work within 50 calls a run?](../../notes/how-it-works/how-does-the-bot-work-within-50-calls-a-run.md) Why it splits long work into steps, and where that runs out.

[What happens when an author submits a change?](../../notes/how-it-works/what-happens-when-an-author-submits-a-change.md) follows one change through all of it.

## On Discord

- [What does the bot post on Discord?](../../notes/how-it-works/what-does-the-bot-post-on-discord.md) A post for each profile, a card for each submission, and the updates between them.
- [How does someone follow a profile?](../../notes/how-it-works/how-does-someone-follow-a-profile.md) With a bell, which gets them a ping when a change goes live.
- [Who can approve a change to a profile?](../../notes/decisions/who-can-approve-a-change-to-a-profile.md)

## What we found out

- [Does each run of a Cloudflare queue get 50 calls of its own?](../../notes/findings/does-each-run-of-a-cloudflare-queue-get-50-calls-of-its-own.md)
- [What does Discord let a bot's message do?](../../notes/findings/what-does-discord-let-a-bots-message-do.md)
- [Which colors read in both of Discord's themes?](../../notes/findings/which-colors-read-in-both-of-discords-themes.md)

## Setting it up

The bot depends on things outside Dual Input's repository: a Discord app and server, a GitHub App, and its database and queue at Cloudflare. [Its README](https://github.com/dual-input/dualinput/blob/main/src/bot/README.md) says how to make each one, and what to do when one breaks.
