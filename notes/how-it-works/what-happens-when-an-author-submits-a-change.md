---
title: What happens when an author submits a change?
about: [profiles/submitting, profiles/submission-bot]
date: 2026-12-08
code: [src/apps/profile-extension/src/profiles-folder/author.ts, src/apps/profile-extension/src/profiles-folder/bot.ts, src/bot/src/submissions.ts, src/bot/src/webhooks.ts, src/bot/src/interactions.ts, src/bot/src/profiles/card.ts, src/bot/src/profile-file.ts, tools/profile-builder/src/serve/covers.rs]
---

Our Discord bot turns it into a pull request, automated checks test it, someone approves it on Discord, and it's published to every pilot. The change is to a profile, the file that tells Dual Input what to sync in one aircraft, or to a module, a file that several profiles share. Its author sends it from VS Code with Submit, in the [profile extension](../../parts/profile-extension.md), and from then on it's a submission.

The short version:

1. The author writes what they changed and selects **Submit**.
2. The [submission bot](../../parts/profiles/submission-bot.md) opens a pull request in the profiles' repository, and posts a card for it in the profile's post on Dual Input's Discord server.
3. The repository's CI builds and checks every profile with the change in it.
4. Someone who may approve it selects **Approve** on the card, and the bot merges it.
5. CI publishes it, and the card says **Live**. Pilots get it the next time they start the sim.

The docs show authors the steps in [Submit your profile](https://docs.dualinput.app/profile-authors/submit-your-profile). [Why do authors submit through a bot instead of git?](../decisions/why-do-authors-submit-through-a-bot-instead-of-git.md) has the reasons and the rules.

## What Submit does

The extension saves the file, which formats it, and changes Windows line ends to `\n`, since CI refuses a file that isn't in the formatter's layout. Then it sends the bot the file, the hash of the version the author started from, and their words. The button says "Submitting…" until the bot answers, and a second press does nothing.

The bot then:

1. records the submission, which holds the file against any other
2. commits the change on a branch of its own, `submission/<id>`, with the submitter as the commit's author
3. opens the pull request
4. posts the card in the profile's post, which it opens first for a new profile

If a step fails, the bot undoes the ones before it.

One submission is one file. A profile and a new module it uses are two submissions, each with its own card and approval (user, 2026-12-07).

### What the bot refuses

| When | It says |
| --- | --- |
| The author hasn't [linked Discord](how-does-linking-discord-work.md) | "Link Discord first." |
| We blocked them | "This account can't submit." |
| They left the Discord server | "Rejoin Dual Input's Discord to submit." |
| The file is over 512 KB or has a name the bot doesn't take, or their words are missing or over 2,000 characters | "The request didn't read." |
| The file isn't YAML, or a profile lacks its `name`, `maker`, or a valid `status` | What's wrong, as "the profile has no `name`" |
| Someone else's submission of the file is waiting | "Someone else's submission of this file is waiting." |
| Their own submission of it is already approved | "This submission was approved and is going live. Send your changes once it's live." |
| They didn't start from the newest version | "The file changed since you started working on it." |

An author rarely sees these, since the panel offers Submit only when nothing it knows of is in the way ([how does the panel show an author's changes?](how-does-the-panel-show-an-authors-changes.md)). After a refusal, the extension looks again at what changed, and shows the bot's sentence only if the file's page shows nothing new.

## The stages of a submission

The card and the author's panel show the same stage. In brackets is the state the bot's database holds, from which `stageOf` in `card.ts` works the stage out.

| The card says | Meaning | What comes next |
| --- | --- | --- |
| Waiting for modules (`waiting`) | A module it imports has a submission of its own that isn't live yet | The module goes live |
| Running automated checks (`waiting`) | CI is building and checking every profile | The checks finish |
| Automated checks failed (`waiting`) | "See what failed" opens the checks on GitHub | The submitter sends a new version |
| Waiting for approval (`waiting`) | The checks passed | Someone approves it |
| Outdated (`stale`) | The file changed on `main`, the repository's published branch, after it was sent | The submitter [brings in those changes](what-happens-when-a-profile-changed-while-its-author-worked.md#when-a-submission-is-outdated) and sends it again |
| Approved by @reviewer, "Publishing…" (`approved`) | The bot is merging it, or it's merged and CI is publishing it | The publish finishes |
| Publishing failed (`unpublished`) | It's merged, but the publish failed | Any later publish that succeeds takes it live |
| Live (`live`) | Every pilot gets it | |
| Withdrawn by, Closed by (`withdrawn`, `closed`) | It ended without going live | |

Approve works only at "Waiting for approval".

**The checks** build every profile with the builder from Dual Input's newest release, refuse two profiles that cover one aircraft, and refuse a file that isn't in the formatter's layout ([how is a profile published?](how-is-a-profile-published.md#what-ci-does)). Only a result for the submission's newest commit counts.

**A new version** comes from its submitter alone, with "Add changes". It replaces the branch's one commit, the checks run again, and the profile's post says what changed. An approval counts for one version, so a new version needs its own.

**Approving** asks "Publish this submission to every pilot?" first. Then the bot merges the pull request by rebasing, so `main` gets one commit with the submitter as its author. If GitHub refuses the merge, the submission goes back to waiting. A pull request the core team merges on GitHub counts as approved. [Who can approve a change to a profile?](../decisions/who-can-approve-a-change-to-a-profile.md) says who may.

## Going live

A submission is live once a publish that holds its merge succeeds. It needn't be the publish its own merge started, since a newer one publishes everything on `main`. Then:

- The card says "Live", the profile's post shows the new version, and [its followers](how-does-someone-follow-a-profile.md) are pinged.
- The submitter counts as a contributor to the file, which lets them approve others' changes to it, and gets the Profile developer role at their first.
- In the author's own folder, the next check makes the live version the one their file starts from ([how does an author get the profiles?](how-does-an-author-get-the-profiles.md#how-the-files-stay-current)).
- Its branch stays on GitHub. The bot deletes one only when a submission is withdrawn or closed, or a Submit fails partway, so an old `submission/` branch doesn't mean that something is waiting.

How pilots' PCs pick it up is in [how does a core get the published profiles?](how-does-a-core-get-the-published-profiles.md)

## What happens to the other waiting submissions

When a change is merged into `main`, the bot goes through every submission still waiting, before the merged one is even live:

- **If `main` changed its file,** it becomes Outdated. Only a change made outside the submissions can do that, since a file has one submission at a time.
- **Otherwise,** the bot moves it onto the new `main`, and its checks run again, so they always test what would go live.

This is how a profile gets past "Waiting for modules": the module's merge puts the module on `main`, and the profile's checks run with it there.

A push that only changes `people.yaml`, which holds the names and signatures people picked, moves none. If the core team renames a file, its waiting submission is closed, and the card says where the file went.

## A new profile

A new profile is a new file in `aircraft\`, started from [the new profile snippet](which-snippets-does-the-extension-offer.md), and Submit sends it like any other. There's no command for making one (user, 2026-12-06).

Two profiles may cover different aircraft of one package, such as one for each Baron, since aircraft that differ enough may want files of their own (user, 2026-12-06). But two can't cover the same aircraft, so the editor shows the error `variant-covered` on the variant's path as the author types:

- **when another profile in the folder covers it**, with a link to that profile
- **when a waiting submission covers it**, as "Mia's submission covers this aircraft and is waiting", with a link to its card. A profile that's already live never gets this one, so a fix to it goes ahead.

The bot doesn't check this itself. The rule for when two paths can cover one aircraft is about 300 lines of the profile engine, and a copy in the bot would have to agree with it for good. Running the engine inside the bot would mean adding WebAssembly for one check (user, 2026-12-07). So if two authors submit profiles for one aircraft at the same time, both get in. The first goes live, the second is moved onto it, and its checks fail on its card.

## Ending one early

- **Withdraw**, by its submitter, from the panel's or the card's ⋯ menu. It asks nothing, since Submit sends it again.
- **Close**, by a reviewer or the person who runs Dual Input, on the card, with a reason the card shows.

Both work only before approval. The pull request closes and its branch is deleted. In the author's panel the file reads as ready to submit again.

## Opening a submission in VS Code

"Open in VS Code" on a card puts the submission's newest version into the reader's own profiles folder, and asks before it replaces changes of theirs. It's for a submitter on another PC, who can go on working on it, and for a reviewer who wants to fly it first. Anyone but its submitter can change their copy but not submit it, so they share their edits in the profile's post.

## Seen working

On 2026-12-08, a change to the C172 went from its card to Live through the real bot, server, and repository, with a script standing in for the extension (`experiments/areas/profiles/p46-bot-exit.mjs`). Its first version failed the checks for its layout. The second passed them, which the script saw 49 seconds after it was sent, and it was approved and went live.

## Known limits

- **Approving doesn't test a profile.** One that reads well but doesn't sync goes live, until someone reports it.
- **Bad news pings nobody.** A submission that's outdated, or whose publish failed, shows it only on its card and in the author's panel, and one a reviewer closed only on its card (user, 2026-12-07). Nobody tells the core team of a failed publish either. As far as we know, GitHub writes only to whoever started the run, and that's the bot. We accept that until a failure goes unnoticed (user, 2026-12-07).
- **A module in a subfolder [can't be submitted](../items/a-module-in-a-subfolder-cant-be-submitted.md).** The engine imports `modules/garmin/gns-430.yaml`, and the panel lists it as changed, but the bot takes only a file right inside `aircraft/` or `modules/`, named in lowercase letters, digits, `.`, `_`, and `-`. Any other gets "The request didn't read." (`PATH` in `profile-file.ts`).
- **A profile with new modules waits for each of them** to be approved and go live first.
- **A new release can fail every submission's checks,** if one live profile no longer builds with it, since the checks build them all ([when can a live profile use what a new release adds?](when-can-a-live-profile-use-what-a-new-release-adds.md)).

## Working on it

- `CHANGEABLE` in `submissions.ts` says when a submitter can send a new version, and the panel's `changes.tsx` has its own copy, so change both together. The same goes for `Stage` in `card.ts` and in the panel's `view.ts`.
- The bot knows CI's two jobs by name, "Build and check every profile" and "Publish to profiles.dualinput.app". Renaming one in the profiles' `ci.yml` means changing `webhooks.ts` too.
- How the bot hears from GitHub is in [how does the bot follow the profiles' repository?](how-does-the-bot-follow-the-profiles-repository.md), and what it writes on Discord is in [what does the bot post on Discord?](what-does-the-bot-post-on-discord.md)

## History

- 2026-12-07: The bot was also to refuse a new profile whose aircraft a waiting submission covers. We left that to the editor and CI, for the reasons above.
