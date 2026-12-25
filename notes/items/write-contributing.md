---
title: Write Contributing
about: [docs]
date: 2026-11-29
type: feature
status: later
---

This section of docs.dualinput.app will tell someone from outside how to change Dual Input's code: how to set up a PC, try a change, and get it merged. It has no pages and no folder in `docs/` yet, so the site doesn't show it.

It's for developers, who often work through an AI agent of their own. When we planned it, it was also for people who send in a profile, the file that says what to sync in one aircraft. They [submit from VS Code now](../decisions/why-do-authors-submit-through-a-bot-instead-of-git.md), with no pull request, so they don't need it.

## What it holds

We settled this on 2026-11-21 (user). Most of it is in this memory already:

| Subject | Where it is today |
| --- | --- |
| Setting up a PC, building, and running a build of your own in the sim | [Building](../../parts/architecture/building.md) |
| Checking a change, with the checks and the bench, which runs Dual Input without the sim | [Testing](../../parts/architecture/testing.md) |
| Where things are in the code, and which part may use which | [Code layout](../../parts/architecture/code-layout.md) |
| How a release ships | [Releases](../../parts/architecture/releases.md) |
| How a change gets merged | [What does CI run?](../how-it-works/what-does-ci-run.md) has the checks it has to pass. The rest isn't written down for someone from outside |
| Working in the repository with an AI agent | Not written down for someone from outside |

And the rules that a newcomer can't guess:

- [How to spell the names Dual Input shares with the sim](../how-it-works/what-names-does-dual-input-share-with-the-sim.md), and with other add-ons.
- [What Coherent GT can't do](../how-it-works/what-does-the-coherent-gt-check-catch.md). It's the browser the sim draws our pages with.
- Code that a pilot's own controls pass through has to let them through when it fails.

So settle first what these pages add to the four parts above. A short path through them, for a first change, may be enough.

## What it leaves out

- **What our agent tools' instructions say.** The section says what each tool is for and when to use it. Its own file has the instructions and changes often, so a copy here would go stale. Research on instruction files for coding agents points the same way: agents followed the instructions in them, but an overview of the code didn't help ([what does research say about writing docs?](../findings/what-does-research-say-about-writing-docs.md)).
- **Tools that only our own work uses.**
- **Single functions.** Point to the folder or the file.
- **Anything from our private record.**

## Beside the section

- **A file for GitHub.** `.github/CONTRIBUTING.md` doesn't exist. Make it one line that links to the section, because GitHub shows that file to someone who's opening a pull request.
- **The README's words.** They were to be looked over along with this section.
- **A check for the docs.** No pull request builds the site, so a page that breaks it [shows only after the merge](../how-it-works/how-do-the-backend-and-the-docs-go-live.md#the-docs). We planned a job for that in `ci.yml`.

Whether we write it with the user a page at a time, as we did the profile authors' pages, is open.
