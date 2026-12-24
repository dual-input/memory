---
title: Why is a release made by merging a pull request?
about: [architecture/releases]
date: 2026-11-21
rests_on: []
code: [.github/workflows/release.yml, .github/workflows/release-pr.yml, tools/release.ts]
---

So that a person decides when a new version of Dual Input goes out and what its notes say, and nothing else depends on someone doing it right by hand (user, 2026-11-21). A pull request is a page on GitHub that proposes a change, and merging accepts it. Ours holds the next version number and the notes, so one look shows what's about to be released, and one click releases it.

[How is a release made?](../how-it-works/how-is-a-release-made.md) has the steps. This note is about why they're that way. We settled the two jobs and the checked draft on 2026-10-18, before there was any release, and the merge on 2026-11-21, the day of the first one.

## Nothing by hand but the merge

- **The version number comes from the changes themselves.** Each one's title says whether it adds something, fixes something, or breaks something, so nobody has to remember what's gone in since the last release.
- **The tests decide whether it goes out.** The release starts only once they've passed on the commit that was merged. The longest of them, the bench, may have [passed on the commit before it](../changes/2026-12-19-a-release-doesnt-run-the-bench-twice.md) instead, which holds the same code but for the version. The release doesn't run them again itself, since that would prove the same thing twice (user, 2026-11-20).
- **No flight in the sim comes first** (user, 2026-11-21). Each piece of work is tried in the sim when it's built, so a release waits for nobody. If one breaks something that only the sim shows, the next release fixes it ([more on testing](../how-it-works/how-is-dual-input-tested.md#before-a-release)).

Only the very first release, 0.1.0, was started by hand, since there was no release before it to count changes from.

## Why the job that builds can't write to our repository

Two jobs on GitHub's PCs do the work. The first builds and packs the release, and may only read our repository. The second may write to it, and only uploads, checks, and publishes what the first one made.

The packing tool is the reason. `vpk`, from [Velopack](why-does-dual-input-install-with-velopack.md), our installer, fetches the release before this one to work out what changed. It takes whatever releases GitHub lists for it, drafts among them, and GitHub lists drafts only to someone who may write (documented, [releases](https://docs.github.com/en/rest/releases/releases)). So a job that can only read never sees a draft that a failed try left behind, and can't build an update on top of a version no pilot has.

It also keeps the right to publish away from the job that runs the most code by other people: the build steps of every library we use.

## Why a draft is checked before it's published

A release's first upload is a draft, which no pilot can see. Only when it holds every file, and the list that pilots' PCs read names this version, does it go public.

We'd been caught before. The first release of fsc-editor, our earlier tool for writing profiles, came out with nothing attached. The program that published it logged "GitHub release not created" as a mere warning, and reported success.

With files missing, a release would leave new pilots with no installer and everyone else with no update, and nothing would tell us. A draft costs one more step, and a failed one can be deleted and made again.

## What `vpk` can get wrong without failing

We read its source, version 1.2.161, to find out when it reports success having done less than we asked:

| What it does | What that would mean | What we do |
| --- | --- | --- |
| `upload` without `--publish` leaves a draft, and succeeds | No pilot ever gets the release | We want the draft, and publish it ourselves after the check |
| `download` finds no earlier release, warns, and succeeds | No delta, so every pilot downloads the whole release | `download` fails unless it got the newest published one |
| `download` takes a draft for a release, if it's allowed to see one | An update built on a version nobody has | The job that builds can only read, and `download` would fail on a draft too |
| It doesn't notice that it's another version than the Velopack inside our tray app | An updater and an app that may not fit together | It's installed at the version the tray app is built with |
| It packs for 32-bit PCs unless told otherwise | The wrong kind of installer for our programs | We name `win-x64` |

GitHub hides failures in the same way. When one step runs several commands in PowerShell, only the last decides whether the step passed (documented, [workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)). Velopack's own example runs all of its commands in one step, so a failed download there would go unseen. Each of our steps runs one.

An upload that breaks off halfway does fail, but leaves half a draft, and `vpk` then refuses to use that version again. So `upload` first deletes any draft of the version it's about to make.

## What it was chosen over

- **Publishing straight away,** with `vpk upload --publish`. One step fewer, and no chance to look before pilots get it.
- **Adding to a half-made draft,** with `vpk`'s `--merge`. It refuses once the draft holds the list of files, which is uploaded near the end, so it would help only some of the time. Deleting always works.
- **Running every test again in the release.** It would take as long as the tests just did, on the same code.
- **An app with the right to change our workflows,** the files that tell GitHub what to run. See the next section.

## The limit we accept

GitHub refuses a release when its commit's workflows differ from those on `main`, the branch releases are made from, unless whoever makes it may change workflows. A workflow's own token never may (documented, [create a release](https://docs.github.com/en/rest/releases/releases#create-a-release)). So a change to a workflow that's merged while a release is running stops that release.

0.1.0 ran into it on 2026-11-21, with "Resource not accessible by integration". A new release commit on top of the change went through the same day, which confirmed the cause.

An app of our own with that right would get around it. We decided against one (user, 2026-11-21). The release now checks for it twice, once before the long build and once before the upload, and [says what to do](../how-it-works/how-is-a-release-made.md#releasing-from-mains-tip). It costs one empty commit, on the rare day it happens.

The app that opens the release pull request, `dual-input-releases`, came later and [for another reason](../changes/2026-12-19-the-release-pull-request-is-green-by-itself.md). It can't change workflows either.

## What it costs

- **Every change needs a title of the right type,** or the version comes out wrong.
- **A failed release leaves `main` with a version nobody has,** and no other release starts until that one is out. [The way out](../how-it-works/how-is-a-release-made.md#when-its-stuck) is one more commit.

## Where to check

- **What `vpk` does, and where in its source:** `experiments/areas/build/results/2026-10-18-velopack-in-ci.txt`. We read it, and ran none of it for that. The 32-bit default isn't in there, only in a comment in `tools/lib/release.ts`.
