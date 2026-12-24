---
name: Submitting
also: [submit, Submit, submission, getting the profiles, Get Dual Input's profiles, profiles folder, profilesFolder, .dualinput, state.json, Your changes, Bring in, clash, conflict markers, merge, dualInput/merge, Outdated, walkthrough, Open in VS Code, Withdraw]
date: 2026-12-24
code: [src/apps/profile-extension/src/profiles-folder, src/apps/profile-extension/panel/src/changes.tsx, tools/profile-builder/src/serve/merge.rs, tools/profile-builder/src/serve/covers.rs, src/engines/profile-engine/src/conflict.rs]
replaces: [record/areas/profiles/09-getting-and-submitting.md]
---

Submitting is how the people who write aircraft profiles get the published ones onto their PC, and send a change to every pilot, without git. A profile is the file that tells Dual Input what to sync in one aircraft, and we call the people who write them authors.

An author gets every profile with one button in the [profile extension](../profile-extension.md), Dual Input's extension for VS Code. They edit a profile there, say what they changed, and select Submit. The change is then talked over and approved on Dual Input's Discord server, and goes live for every pilot. A change on its way is a submission, and the [submission bot](submission-bot.md) does the git and the Discord side of it.

This part is what an author meets in VS Code. The docs teach the steps, in [Install the tools](https://docs.dualinput.app/profile-authors/install-the-tools) and [Submit your profile](https://docs.dualinput.app/profile-authors/submit-your-profile).

## How it works

- [How does an author get the profiles?](../../notes/how-it-works/how-does-an-author-get-the-profiles.md) And how the files stay current afterward.
- [What happens when an author submits a change?](../../notes/how-it-works/what-happens-when-an-author-submits-a-change.md) One change from Submit to every pilot, and what can stop it.
- [What happens when a profile changed while its author worked?](../../notes/how-it-works/what-happens-when-a-profile-changed-while-its-author-worked.md) How "Bring in" merges the newer version into theirs.
- [How does the panel show an author's changes?](../../notes/how-it-works/how-does-the-panel-show-an-authors-changes.md) The tile and the pages in VS Code, and why they look as they do.
- [How does linking Discord work?](../../notes/how-it-works/how-does-linking-discord-work.md) What an author does once, before their first submission.

## Why it's this way

- [Why do authors submit through a bot instead of git?](../../notes/decisions/why-do-authors-submit-through-a-bot-instead-of-git.md)
- [Who can approve a change to a profile?](../../notes/decisions/who-can-approve-a-change-to-a-profile.md)
- [Why do the profiles have a repository of their own?](../../notes/decisions/why-do-the-profiles-have-a-repository-of-their-own.md)

## Credit

- [How is who wrote a profile counted?](../../notes/how-it-works/how-is-who-wrote-a-profile-counted.md)
- [How does someone get the signature they sign with?](../../notes/how-it-works/how-does-someone-get-the-signature-they-sign-with.md)

## What we found out

- [When does VS Code open an extension's walkthrough?](../../notes/findings/when-does-vs-code-open-an-extensions-walkthrough.md) Why ours often doesn't open after an install.

How a merged change is built and served to pilots is [publishing](publishing.md).
