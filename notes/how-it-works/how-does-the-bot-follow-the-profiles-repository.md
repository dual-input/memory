---
title: How does the bot follow the profiles' repository?
about: [profiles/submission-bot, profiles/publishing]
date: 2026-12-16
code: [src/bot/src/webhooks.ts, src/bot/src/github.ts, src/bot/src/steps.ts]
---

GitHub calls the bot each time something happens there, and the bot moves submissions along and keeps Discord up to date from what it hears. The repository is [dual-input/profiles](https://github.com/dual-input/profiles), which holds every aircraft profile, the files that tell Dual Input what to sync in each aircraft. The bot is our Discord bot, the [submission bot](../../parts/profiles/submission-bot.md), and a submission is a change someone sent through it.

So the bot doesn't mind who did something. A change merged on GitHub or pushed with git reaches Discord just as one approved there does.

## What it hears, and what it does

GitHub's calls are webhooks, and `src/bot/src/webhooks.ts` takes them all.

| What happened on GitHub | What the bot does |
| --- | --- |
| CI finished checking a submission (the job "Build and check every profile") | Shows on its card whether it passed. A result for an older version of it is ignored |
| CI finished publishing (the job "Publish to profiles.dualinput.app") | Takes each merged submission in that publish live, or marks it "Publishing failed". A canceled publish says nothing |
| A submission's pull request was merged | Counts it as approved, whoever merged it |
| A submission's pull request was closed | Closes the submission, with "Closed on GitHub by" and the GitHub name as its reason |
| Someone else opened a pull request that changes a profile | [Closes it](../decisions/why-do-authors-submit-through-a-bot-instead-of-git.md#other-pull-requests-are-closed), with a comment that points to VS Code |
| `main`, the published branch, moved | [Checks everything waiting again](#when-main-moves) |
| Someone commented on a submission, or wrote a review | Copies their words into the profile's post on Discord, with the lines they're about |

What each stage means for the author is in [what happens when an author submits a change?](what-happens-when-an-author-submits-a-change.md)

**A merged submission can go live with a later one's publish.** CI publishes one at a time, always from the newest `main`, and a publish that joins the line cancels one still waiting there. So when a publish finishes, the bot asks GitHub, for each merged submission that isn't live yet, whether the published commit contains its merge.

**Comments go one way.** The talk happens on Discord, so the copy has no link back to GitHub. A review with no words of its own brings nothing, since its comments on lines arrive one by one.

**A submission is found by its pull request's number,** never by its branch's name. Anyone can open a pull request from a copy of the repository with a branch named like a submission's, and closing that one mustn't end the real one.

## When `main` moves

For each push to `main`, the bot sends itself a [step](how-does-the-bot-work-within-50-calls-a-run.md) for each thing it may have changed:

- **Each waiting submission** is compared with `main` as it is when the step runs. If its file changed there, it's outdated. If not, the bot makes its commit again on top of the newest `main`, which runs its checks again.
- **Each renamed file** keeps what the bot has for it. Its post, its followers' role, who can approve changes to it, and its submissions all move to the new path. A submission waiting on the old path is closed, and its card says where the file went.
- **Each file taken out** gets its post updated to say so. Its followers are pinged, since pilots who fly it lose it, and the post ends.

A push that changes only `people.yaml`, [the names and signatures people picked](how-is-who-wrote-a-profile-counted.md#names-and-signatures), changes no profile, so the bot does nothing.

### How it tells a rename from a removal

GitHub lists a renamed file in a push as one file removed and another added. On that alone, the bot would tell followers their profile was gone, and its contributors could no longer approve changes to it. So when a push removes a profile, the bot asks GitHub to compare the commits before and after, where renames are marked.

A file that moves between `aircraft/` and `modules/` counts as removed and new, since the two kinds have their posts in different forums on Discord.

### When a push replaces the whole history

There's nothing to compare then. For two commits with no common ancestor, GitHub answers 404 with "No common ancestor between" them (measured on 2026-12-16, on the repository's `main` and `pages` branches). The bot takes that as "no renames", and moves each waiting submission onto the new history. The push may also list files that were removed long ago, so before the bot says a file was taken out, it checks that `main` had it just before the push.

## How the two trust each other

**GitHub signs each webhook** with a secret both sides hold. The bot answers 401 to a call whose signature doesn't match. For the rest it answers at once and does the work afterward, since GitHub waits only 10 seconds.

**The bot calls GitHub as a GitHub App,** installed on the profiles' repository alone ([why that matters](../decisions/why-do-the-profiles-have-a-repository-of-their-own.md#what-a-leaked-key-could-do)). It signs in with the App's key and gets a token that lasts an hour. It has no copy of the repository, and makes every commit through GitHub's API. Two things in `github.ts` look odd without knowing why:

- GitHub hands out the App's key in a format, PKCS#1, that a Worker can't import, so `privateKeyDer` wraps it in one it can.
- GitHub sends a file over 1 MB with no content, so `fileAt` fails on one rather than read it as empty.

**Only the bot may push to a submission's branch,** which a [ruleset on GitHub](../decisions/why-do-the-profiles-have-a-repository-of-their-own.md#only-the-bot-touches-a-waiting-submissions-branch) enforces. Otherwise CI would report on a commit the bot doesn't know, and the card wouldn't move on until the next push to `main`.

## If a card stops moving

**First check that GitHub's calls get through.** On 2026-12-08, the first submission through the live bot failed its checks, and its card went on saying "Running automated checks". The bot was answering 401 to every webhook, because its secret wasn't the one GitHub signed with. The bot's tests can't catch that, since they sign with the secret they give it. The [bot's README](https://github.com/dual-input/dualinput/blob/main/src/bot/README.md) says how to watch the bot's log and set the secret on both sides.

**Otherwise an error may have stopped the work partway.** GitHub doesn't send a webhook again once the bot has answered it. A step does run again, but if it had already moved its submission on, the second try finds nothing to do. So an error from GitHub or Discord in between leaves the rest undone, and we've accepted that. A submission that's still waiting gets put right by the next push to `main` that changes more than `people.yaml`, since that runs its checks again and redraws its card.

## Known limits

- **A comment edited or deleted on GitHub** stays on Discord as it first was.

## History

- 2026-12-16: The bot took GitHub's 404 for a replaced history as a failure. A push like that which also removed a file would have stopped with nothing done. We found it before we [rewrote the profiles' history](how-is-who-wrote-a-profile-counted.md#hashes-from-before-2026-12-17) the next day.
