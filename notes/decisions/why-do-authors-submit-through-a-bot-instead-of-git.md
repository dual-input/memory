---
title: Why do authors submit through a bot instead of git?
about: [profiles/submitting]
date: 2026-12-06
rests_on: []
code: [src/bot/src/submissions.ts, src/bot/src/webhooks.ts, src/apps/profile-extension/src/profiles-folder]
---

Because git keeps authors who aren't developers from sending a fix, and a fix nobody sends stays on one PC. A profile is the file that tells Dual Input what to sync in one aircraft, and anyone can write one or improve one. So an author edits it in VS Code and clicks **Submit**, and our Discord bot, the [submission bot](../../parts/profiles/submission-bot.md), does the git part. It opens the pull request in the profiles' repository, and merges it once someone allowed to has approved it on Discord.

[What happens when an author submits a change?](../how-it-works/what-happens-when-an-author-submits-a-change.md) follows one change all the way to pilots.

## What it's for

We want one profile for each aircraft, holding the community's best work, which every pilot gets by default.

FS Copilot, another developer's shared-cockpit app, showed us how that goes wrong. In our experience, a profile there stays its first author's. A later author has no way to improve it or to offer a better one, so the best work doesn't reach the profile most pilots use.

So nobody owns a profile in Dual Input. Anyone can send a change to any of them, [any one of several people](who-can-approve-a-change-to-a-profile.md) can approve it, and the [MIT license](why-do-the-profiles-have-a-repository-of-their-own.md#the-license) lets nobody take a profile back.

## The four rules of a submission

1. **A profile has at most one submission waiting at a time.** The bot refuses a second one from anyone else.
2. **Only its submitter can change it, and an approval counts for one version.** A version sent before the approval goes through needs an approval of its own. Once it's approved, the bot merges it at once and takes no more changes to it.
3. **Anyone can submit,** and a submission goes live once it's approved.
4. **If the profile changed while the author worked on it, those changes come into their file first.** The extension offers to [bring them in](../how-it-works/what-happens-when-a-profile-changed-while-its-author-worked.md), and the bot refuses a file that didn't start from the newest version.

Together they mean that what goes live is what its submitter sent and an approver saw, with nobody else's version slipped in before the merge.

The cost falls on anyone else who wants to change a submission that's still waiting, the core team included. They share their lines in the profile's post on Discord, and the submitter takes them in, or withdraws so the other person can submit.

## Nobody needs a GitHub account

The bot opens every pull request, so an author needs only a Discord account, which they [link once](../how-it-works/how-does-linking-discord-work.md) on each PC, before their first submission there. A change is talked over and approved in the profile's post on our Discord server. The pull request names its submitter and links there, for anyone who finds it on GitHub first.

## Other pull requests are closed

The bot closes a pull request that changes a profile or a module, a file several profiles share, unless a bot or the core team opened it. Its comment points to the [profile extension](../../parts/profile-extension.md). It leaves any other pull request open, such as a fix to the README.

A pull request from outside would skip the rules above: it has no card to approve on Discord, and it could change a file that already has a submission waiting. So an author who knows git submits through the extension too.

## The core team submits as everyone does

The core team could push to the repository, but it changes a profile through the extension, from a profiles folder like any author's. That leaves one way of working to build and to document, and the core team meets whatever an author meets.

The exception is a change to every profile at once, such as a new layout or a field the format drops. A submission changes one file, so the core team makes that kind of change in the repository, with git. In a git checkout, the extension still checks and builds profiles, but it updates no files and shows no Submit, since git does both there (`readState` in `src/apps/profile-extension/src/profiles-folder/state.ts`).

## Known limits

- **While Discord or GitHub is down, nobody can submit.** The same goes for Cloudflare, which runs the bot, though published profiles still reach pilots, since they come from GitHub Pages.
- **An author on macOS or Linux can't submit,** since the extension is [for Windows only](why-does-v1-ship-a-vs-code-extension-for-writing-profiles.md#what-it-leaves-out).

## History

- 2026-12-06: Authors were to send each change as a pull request on GitHub, from a partial clone or GitHub's own editor, and the core team was to review every one. We designed the bot to replace that, for the reasons above.
