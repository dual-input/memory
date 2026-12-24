---
title: Why do the profiles have a repository of their own?
about: [profiles/submitting, profiles/publishing]
date: 2026-12-08
rests_on: []
code: [tools/test-profiles, src/bot/src/github.ts]
---

Because the bot that merges authors' changes needs write access to the repository it merges into, and in Dual Input's own repository that would reach the code every pilot installs. A profile is the file that tells Dual Input what to sync in one aircraft. All of them live in [dual-input/profiles](https://github.com/dual-input/profiles), where the bot can change profiles and nothing else of ours.

## What a leaked key could do

Our [submission bot](../../parts/profiles/submission-bot.md) works through a GitHub App, which is installed on the profiles' repository alone. If its key leaked:

- **In Dual Input's repository,** it would reach every secret kept there and the code each release ships, so it could put anything into a release.
- **In the profiles' repository,** it can change profiles. Their scripts run in a [sandbox](../../parts/profiles/sandbox.md) that reaches neither the pilot's files nor the network, and git keeps every version to restore.

Nobody outside the core team has write access to either repository. That's also why GitHub can't name a profile's author as its owner: [a code owner needs write access](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners), and [a role with less](https://docs.github.com/en/organizations/managing-user-access-to-your-organizations-repositories/managing-repository-roles/about-custom-repository-roles) comes only with GitHub's Enterprise Cloud plan (documented, as of 2026-10-15).

## What else it gives us

- **Dual Input's `main` stays ours to move.** The bot merges whenever someone approves a change. In Dual Input's repository, GitHub's `main` would keep running ahead of the local one, where our work lands first.
- **Pilots get only what a release can read.** The profiles' CI builds with the profile builder of Dual Input's newest release. One built from the code on `main` could write a file no release has read yet.

## What's in it

| Where | What it is |
| --- | --- |
| `aircraft/`, `modules/` | The profiles, and the modules, the files several profiles share |
| `people.yaml` | The names and signatures people picked, which [only the bot writes](../how-it-works/how-is-who-wrote-a-profile-counted.md#names-and-signatures) |
| `LICENSE` | The MIT license |
| `.github/workflows/ci.yml` | The CI, which checks every change and [publishes](../how-it-works/how-is-a-profile-published.md) |
| The `pages` branch | The published files, served at `profiles.dualinput.app` |

The profiles' history moved here with them, so every version is there to restore, and it says who wrote each line.

## The license

The profiles are under the MIT license, which lets anyone use, change, and share what was published, us included. It has no way to take that back, so nobody can withdraw a profile that others fly and have built on. The copyright line reads "the Dual Input profile authors". Authors read what it means before they link Discord, at their first submission: their profiles become part of the community's, "for anyone to use, modify, build on, and redistribute".

It lets another app use the profiles too. We accepted that, since they work only in Dual Input's format.

## Dual Input keeps copies for its tests

`tools/test-profiles/` in Dual Input's repository holds copies of the profiles and modules that its tests, the bench, and our tools in the sim read. They change only when a test needs them to. A test that read the live Cessna 172 would fail the day someone in the community fixed it.

## Only the bot touches a waiting submission's branch

Each submission is a branch named `submission/<its ID>`. A ruleset on GitHub, "Submission branches, the bot's alone", lets only the bot's app create or push one. We added it on 2026-12-08, because a push from anyone else, such as GitHub's "Commit suggestion" or "Update branch" button, went wrong in three ways:

- The submission's card on Discord went on showing its checks running, since the results named a commit the bot didn't know.
- Approve failed, since the bot asks GitHub to merge the commit it knows.
- The pushed change was lost the next time `main` moved, when the bot built the branch again.

So a fix to a waiting submission goes in its post on Discord, for its submitter to send. The core team can also push a fix to `main` once the submission is live.

## Known limits

- **A change in Dual Input can break a live profile unnoticed,** if the copies in `tools/test-profiles/` don't use what changed. [When can a live profile use what a new release adds?](../how-it-works/when-can-a-live-profile-use-what-a-new-release-adds.md#known-limits) says what happens then.
- **The hourly check for a new release can switch itself off.** GitHub stops a public repository's scheduled workflows after 60 days with no activity ([GitHub's docs](https://docs.github.com/en/actions/managing-workflow-runs-and-deployments/managing-workflow-runs/disabling-and-enabling-a-workflow)). A release after that long a quiet isn't built with until someone turns the workflow back on or pushes a change.

## History

- 2026-12-06: The profiles lived in `profiles/` in Dual Input's own repository, whose CI published them. They moved out when we designed the bot, for the reasons above.
