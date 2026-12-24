---
title: Who can approve a change to a profile?
about: [profiles/submitting]
date: 2026-12-16
rests_on: []
code: [src/bot/src/interactions.ts, src/bot/src/submissions.ts, src/bot/src/contributors.ts]
---

A reviewer, or anyone who has had a change to that same profile go live, and one approval is enough. A new profile needs a reviewer. A profile is the file that tells Dual Input what to sync in one aircraft, and an approved change goes to every pilot, so each one waits for an approval on our Discord server first.

| What was submitted | Who can approve it | Who can approve their own |
| --- | --- | --- |
| A new profile or module | Reviewers | Reviewers |
| A change to one that's live | Reviewers, and anyone who has had a change to it go live | Reviewers, and whoever submitted it first |

A module is a file several profiles share, such as the one for the G1000. It has approvers of its own, separate from those of the profiles that use it.

## Why these people

- **Reviewers** hold a Discord role that the user, who runs the project, gives to people they trust, and holds too. We called it "reviewer" because that's the plainest word for what they do. The submission still says "Waiting for approval", so that sending one doesn't feel like an exam.
- **Anyone who has had a change go live** can approve, so no profile has an owner whose no is a veto. People talk a disagreement out in the profile's post, and a reviewer settles it.
- **The first submitter** can approve their own changes. Only flying a profile shows whether it syncs, and often only its author flies it, so someone else's approval would add little.
- **Everyone else who has contributed** waits for another person's approval of their own changes. Otherwise someone who once fixed a typo could delete half a profile and approve it themselves.

These rights come from the bot's own record of the submissions that went live, in its `contributions` table. They don't come from [credit](../how-it-works/how-is-who-wrote-a-profile-counted.md), which counts lines: someone whose change only took lines out isn't credited, but can approve. Nor do they come from the Profile developer role, which the bot gives at someone's first live change. Profiles that were live before the bot count the user's account as their first submitter, and a renamed profile keeps its approvers.

## How an approval works

Each submission has a card in its profile's post, with an **Approve** button that works once the automated checks have passed and every module the profile needs is live. The card says who can approve it, since Discord shows the button to everyone.

1. Someone who may approve presses it, and the bot asks, in a message only they see, "Publish this submission to every pilot?" Anyone else is told who can, such as "Only a reviewer or one of this profile's contributors can approve it."
2. **Publish** approves the version the question was asked about. If the submitter has sent a new version since, it does nothing but say so, and that version needs an approval of its own.
3. The bot merges the change, and it [goes live](../how-it-works/what-happens-when-an-author-submits-a-change.md) once it's published.

An approval on GitHub counts for nothing, so approving takes no GitHub account. The user can still merge on GitHub, as the repository's admin, and the bot treats that as an approval.

A waiting submission can also end without one. Its submitter can withdraw it, and reviewers and the user can close it with a reason, which its card shows.

## When someone acts in bad faith

- **Anyone may submit, newcomers included,** since a waiting submission reaches no pilot.
- **A friend can't wave a change through,** unless they've had a change to that profile go live themselves.
- **Someone with rights publishes damage,** such as a first submitter who deletes their profile in anger. The user restores the file with git, which keeps every version, and blocks that person with `/block` on Discord.

`/block` stops someone submitting, approving, and changing the name and signature pilots see, and closes their waiting submissions. Only the user can use it, or undo it with `/unblock`. Taking a role away wouldn't be enough, since a contributor's rights don't come from one.

We made no rule about the size of a change. One that counted deleted lines could be beaten by commenting the lines out. The card doesn't show the size either, so a big deletion shows only under **Changes**, which opens the change on GitHub.

## Known limits

- **An approval isn't a test.** A change that reads well and doesn't sync goes live, until someone flies it and reports it.
- **Two contributors to one profile can approve each other's damage,** until the user restores it and blocks them.
- **A blocked person can come back with another Discord account.** The new account can submit, but it has no approval rights.
- **A blocked reviewer can still close submissions,** since Close looks only at the role (`mayClose` in `interactions.ts`). Take the role away too.
- **New modules take an approval each.** A new profile that needs them can't be approved until they're live.

## History

- 2026-12-16: `/block` stopped only submitting and approving. It now stops someone changing their name and signature too, since every pilot sees them.
- 2026-12-06: The core team was to review every change, as a pull request on GitHub. We designed these rules together with [the bot that takes submissions](why-do-authors-submit-through-a-bot-instead-of-git.md).
