---
title: How is a release made?
about: [architecture/releases]
date: 2026-12-19
code: [.github/workflows/release-pr.yml, .github/workflows/release.yml, tools/release.ts, tools/lib/changes.ts, tools/lib/release.ts, tools/release.test.ts]
---

By merging one pull request on GitHub, the release pull request, which a program keeps ready with the next version number and its notes. GitHub's PCs then test, build, pack, check, and publish that version of Dual Input, and nobody does anything more.

A pull request is a page on GitHub that proposes a change to the code. Merging it puts the change into `main`, the branch every release is built from. This note is for whoever has to make a release, or finds one stuck. [Why it works this way](../decisions/why-is-a-release-made-by-merging-a-pull-request.md) is a note of its own.

## Making one

1. **Open the release pull request.** Its title is `chore(release):` and the new version, such as `chore(release): 0.6.0`. If it's marked as a draft, Claude is still writing its notes, or a run failed. Then [see below](#when-its-stuck).
2. **Read its description, and edit it there.** It's published as it stands as [the release's notes](how-are-a-releases-notes-written.md). A comment under it lists what Claude left out or couldn't confirm.
3. **Check that the last commit on `main` is green.** Then the release doesn't have to [run the bench again](../changes/2026-12-19-a-release-doesnt-run-the-bench-twice.md), our tests with whole copies of Dual Input, which saves about 20 minutes.
4. **Merge it, with a squash or a rebase,** the two ways our repository allows (its setting on GitHub, read 2026-12-24). A plain merge commit would have another title, and no release would start (from the code).

Don't merge a change to anything in `.github/workflows/` until the release is out, since that stops it.

Nobody flies the new version in the sim first ([why](how-is-dual-input-tested.md#before-a-release)). When 0.1.0 was released on 2026-11-21, building took 25 minutes and publishing 2, after the tests had passed.

## What keeps the pull request ready

On every push to `main`, the workflow `release-pr.yml` runs `node tools/release.ts pr`. It doesn't wait for the tests. It:

1. Reads every commit since the last release, and works out the next version from their titles.
2. Has Claude [add the new commits to the notes](how-are-a-releases-notes-written.md), if one of them changes what pilots run.
3. Writes the new version into the seven files that hold it (`VERSION_FILES` in `tools/lib/changes.ts`).
4. Rebuilds the branch `release` as `main` plus one commit with that change, and updates the pull request, or opens one.

So never commit to the `release` branch yourself. The next push to `main` throws your commit away.

A small GitHub App of ours, `dual-input-releases`, opens the pull request, so that [its checks turn green by themselves](../changes/2026-12-19-the-release-pull-request-is-green-by-itself.md).

### The next version

Each commit's title starts with its type, as in `fix(session): …`. The biggest change since the last release decides:

| Since the last release, there's | The version goes from 0.5.0 to | From 1.5.0 to |
| --- | --- | --- |
| A breaking change: a `!` before the title's colon, or a line that starts with `BREAKING CHANGE:` | 0.6.0 | 2.0.0 |
| A `feat`, something new | 0.6.0 | 1.6.0 |
| A `fix`, or a `perf`, which makes something faster | 0.5.1 | 1.5.1 |
| Only other types, such as `docs` or `refactor` | No release | No release |

So a commit with the wrong type gives the wrong version, or no release at all.

**Versions stay below 1.0.0 for now,** since from 1.0.0 on [the profile format is frozen](what-is-a-level-of-the-profile-format.md), and the people who write profiles are still asking for changes to it (user, 2026-11-29). No commit can lead to 1.0.0 by itself, so the release tools need a way to make it first (`nextVersion` in `tools/lib/changes.ts`).

When a pull request is squashed, its title and description become the commit's. That's another setting of our repository (user, 2026-11-21). So a `BREAKING CHANGE:` line in a pull request's description counts, and Claude reads the description when it drafts the notes.

## After the merge

[CI](what-does-ci-run.md), our checks on GitHub, runs on the merged commit. When it passes, `release.yml` starts, with three jobs. Each step stops the release if something is off.

**`build`** can read our repository, and can't write to it:

| Step | What it does | Stops when |
| --- | --- | --- |
| `start` | Checks that this commit can be released | The title and the code name different versions, this version is already published, there are no notes, [a change came in after the notes](#a-change-the-notes-dont-have), or the workflows on `main` have changed since |
| Build | Fetches the [relays' tokens](how-is-a-relay-deployed.md#how-a-release-gets-its-relay-list) from a private repository, then runs [`node tools/build.ts release`](how-is-dual-input-built.md#what-the-release-folder-holds) | Anything fails to build, or a relay has no token |
| `download` | Fetches the release before this one, to make a delta from, a file with only what changed since | It got anything but the newest published release |
| `pack` | Packs the installer with `vpk`, the packing tool of [Velopack](../decisions/why-does-dual-input-install-with-velopack.md), and puts the notes with it, and the profile extension, our add-on for VS Code | Packing fails |

**`publish`** can write to it:

| Step | What it does | Stops when |
| --- | --- | --- |
| `upload` | Deletes a draft that a failed try left, then uploads everything as a new draft, which no pilot can see | The workflows on `main` have changed since |
| `check` | Compares the draft with what was packed | A file is missing, or the list that pilots' PCs read lacks this version's whole package, or its delta when there was a release to make one from |
| `publish` | Makes the draft the newest release | |
| The last step | Starts `release-pr.yml`, for anything merged meanwhile | |

**`marketplace`** puts [the profile extension](how-is-the-profile-extension-released.md) on VS Code's Marketplace. It's a job of its own, so that trouble there never holds up the release.

From then on, each pilot's PC [finds the update by itself](how-does-an-update-arrive.md), and the profiles' repository [builds every profile again](how-is-a-profile-published.md) with the new release within the hour. The backend and the docs [don't wait for a release](how-do-the-backend-and-the-docs-go-live.md).

## What's in it on GitHub

| File | What it's for |
| --- | --- |
| `DualInput-win-Setup.exe` | The installer a new pilot downloads |
| `DualInput-<version>-full.nupkg` | The whole release, for a PC that can't use a delta |
| `DualInput-<version>-delta.nupkg` | Only what changed since the release before. 0.1.0, the first, had none |
| `releases.win.json` | The list a pilot's PC reads to find the two above |
| `RELEASES` | The same list in an older form that `vpk` still writes. Nothing of ours reads it |
| `dualinput-profiles-<version>.vsix` | The profile extension, for installing by hand |

Its text is the notes, with [a link to every change](../changes/2026-12-18-release-notes-end-with-a-link-to-every-change.md) at the end. Its tag, the name Git gives the commit it was built from, is the bare version, such as `0.5.0`.

A published version never changes, and its number is never used again. A mistake in one is fixed by the next release.

**Publish nothing else as a release in this repository.** A pilot's PC [looks at the newest 10 there](how-does-an-update-arrive.md), so others would push Dual Input's out of its sight.

## When it's stuck

Look under Actions on GitHub, at the runs of **Release pull request**, **CI**, and **Release**, in that order. The failed step's last lines say why.

| What you see | What to do |
| --- | --- |
| No release pull request, and its workflow says "nothing since … is a feat, fix, or perf" | There's nothing to release |
| It stays a draft, or none opens after a change that needs one | Look at the last run of **Release pull request**. If it failed, [see why](how-are-a-releases-notes-written.md#when-it-fails), then run it again |
| "main holds …, which isn't released yet" | The last release is still on its way, or it failed. Look at the **CI** and **Release** runs of its commit |
| CI failed on the release's commit, by chance | "Re-run failed jobs". The release starts once it passes |
| CI failed on it, or the build did, for a real reason | Merge the fix, then [release from `main`'s tip](#releasing-from-mains-tip) |
| "these reached main after the notes … were written" | [Add them to the notes](#a-change-the-notes-dont-have), then "Re-run failed jobs" |
| "main's .github/workflows/ changed after …" | [Release from `main`'s tip](#releasing-from-mains-tip) |
| "the description of #… is empty" | Write the notes there, then "Re-run failed jobs" |
| `download`, `upload`, or `check` failed | "Re-run failed jobs". `upload` deletes the half-made draft first (from the code) |
| Only `marketplace` failed | The release is out. "Re-run failed jobs" tries the Marketplace again |
| "version … is published already" | It's out, and nothing is wrong. Someone ran all the jobs again |

"Re-run failed jobs" works for 7 days after the build, as long as GitHub keeps what it packed. After that, "Re-run all jobs" builds it again (from the code).

### Releasing from `main`'s tip

Once a release's commit is on `main`, the version is taken, and no new release pull request opens until it's out. If that commit can't be released, push an empty one with the same title:

```sh
git switch main
git pull
git commit --allow-empty -m "chore(release): 0.6.0"
git push
```

CI runs on it, then the release, with the notes of the pull request you merged. The very first release was made this way too, since there was no release before it to count from.

If a fix came in between, the release stops once and names it, as below.

### A change the notes don't have

A change can reach `main` after the notes were written: one pushed just before the merge, or the fix for a failed release. It would ship with no note, and the next release's notes start after it. So `start` stops the first time and lists each one. Add what a pilot would notice to the merged pull request's description, and run the job again. It checks this only on a run's first try, so the second goes ahead whether you added anything or not.

## Trying it on your own PC

`node tools/build.ts release`, then `node tools/release.ts pack`, packs a release into `target/releases`, with no notes and [no relay of ours](how-is-a-relay-deployed.md#how-a-release-gets-its-relay-list). It needs [the .NET SDK](how-is-dual-input-built.md#setting-up-a-new-pc). Empty that folder before you pack the same version again, or `vpk` refuses (read in Velopack 1.2.161). The steps that reach GitHub run only in a workflow.

## In the code

`tools/release.ts` has a function for each step, and its first lines list them. `tools/lib/changes.ts` works out the version and writes it, and `tools/lib/release.ts` runs `vpk`, at the version of Velopack the tray app is built with. When a new file holds the version, have `setVersion` write it, and add it to `VERSION_FILES`. `tools/release.test.ts` fails if `setVersion` writes a file that isn't listed.

0.1.0's times and what it held are from its run on GitHub on 2026-11-21.

## History

- 2026-12-19: A GitHub workflow's own token opened the pull request, so someone had to approve its checks. The bench ran again on each release's commit.
- 2026-12-15: The notes were put together from a `Release-Note:` line in each commit, and `start` didn't look for changes the notes lacked.
