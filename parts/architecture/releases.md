---
name: Releases
also: [releasing, publish, new version, version number, release pull request, release commit, chore(release), release branch, release notes, draft release, release.ts, release.yml, release-pr.yml, dual-input-releases, vpk, Velopack, Setup.exe, nupkg, delta, releases.win.json, Marketplace, deploy, go live]
date: 2026-12-24
code: [.github/workflows/release-pr.yml, .github/workflows/release.yml, tools/release.ts, tools/lib/release.ts, tools/lib/changes.ts, tools/lib/notes.ts, .agents/skills/release-notes/]
replaces: [record/areas/build/01-the-build.md]
---

A release is a new version of Dual Input, published on GitHub, where every pilot's PC finds it and installs it by itself. One person makes it by merging one pull request, and programs of ours do the rest.

A pull request is a page on GitHub that proposes a change to the code. Merging it puts the change into `main`, the branch every release is built from.

A release holds everything a pilot installs, all at one version: the [tray app](../tray-app.md), the [core](core.md) and its [helper](core/helper.md), and [our add-on for the sim](in-the-sim.md). Beside the installer lies the [profile extension](../profile-extension.md), for people who write profiles, the files that say what to sync in each aircraft. It goes to VS Code's Marketplace too.

## You have to make one

1. On GitHub, open the pull request titled `chore(release):` and the next version. A program keeps it ready. If there's none, nothing since the last release changed what pilots run, the last release isn't out yet, or the program is still at work on the first notes, or failed at them.
2. Read its description and fix what you don't like. It's published word for word as [the release's notes](../../notes/how-it-works/how-are-a-releases-notes-written.md).
3. Wait until the checks on `main` have passed, then merge it.

[How is a release made?](../../notes/how-it-works/how-is-a-release-made.md) says what happens next, and [what to do when it gets stuck](../../notes/how-it-works/how-is-a-release-made.md#when-its-stuck).

## What goes live without one

| What | When | More |
| --- | --- | --- |
| Profiles | As soon as a change is merged in their own repository | [Why apart from releases](../../notes/decisions/why-do-profiles-reach-pilots-apart-from-dual-inputs-releases.md), and [what a new release adds for them](../../notes/how-it-works/when-can-a-live-profile-use-what-a-new-release-adds.md) |
| [The backend](network/backend.md), the server that finds a session by its code | When the checks pass on `main` | [How it goes live](../../notes/how-it-works/how-do-the-backend-and-the-docs-go-live.md) |
| [The docs](../docs.md) | At every change to `main` | The same note |
| [The submission bot](../profiles/submission-bot.md), which takes new profiles | When the checks pass on `main` | [How it's built](../../notes/how-it-works/how-is-the-submission-bot-built.md) |
| [The relay](network/relay.md), the server between two pilots who can't connect directly | By hand | [How it's deployed](../../notes/how-it-works/how-is-a-relay-deployed.md) |

## How it works

- [How is a release made?](../../notes/how-it-works/how-is-a-release-made.md)
- [How are a release's notes written?](../../notes/how-it-works/how-are-a-releases-notes-written.md) Claude drafts them, and a person edits them.
- [How is the profile extension released?](../../notes/how-it-works/how-is-the-profile-extension-released.md)
- [How does an update arrive?](../../notes/how-it-works/how-does-an-update-arrive.md) The same release, seen from a pilot's PC.
- [What does CI run?](../../notes/how-it-works/what-does-ci-run.md) CI is the set of checks that has to pass before a release is built.

## Why it's this way

- [Why is a release made by merging a pull request?](../../notes/decisions/why-is-a-release-made-by-merging-a-pull-request.md)
- [Why do releases keep their own notes?](../../notes/decisions/why-do-releases-keep-their-own-notes.md)
- [Why is the Claude Code that drafts release notes pinned?](../../notes/decisions/why-is-the-claude-code-that-drafts-release-notes-pinned.md)
- [Why does Dual Input install with Velopack?](../../notes/decisions/why-does-dual-input-install-with-velopack.md)
- [Why is Dual Input not signed?](../../notes/decisions/why-is-dual-input-not-signed.md)

## What changed lately

- [Release notes end with a link to every change](../../notes/changes/2026-12-18-release-notes-end-with-a-link-to-every-change.md)
- [The release pull request's CI skips its jobs](../../notes/changes/2026-12-18-the-release-pull-requests-ci-skips-its-jobs.md)
- [A release doesn't run the bench twice](../../notes/changes/2026-12-19-a-release-doesnt-run-the-bench-twice.md)
- [The release pull request is green by itself](../../notes/changes/2026-12-19-the-release-pull-request-is-green-by-itself.md)
