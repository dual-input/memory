---
title: How is who wrote a profile counted?
about: [profiles/submitting, profiles/publishing]
date: 2026-12-17
code: [tools/profile-builder/src/credits.rs, tools/profile-builder/src/publish.rs, src/bot/src/people.ts, src/bot/src/contributors.ts, src/bot/src/github.ts]
---

By the lines each person wrote, counted from the profiles' Git history each time the profiles are published. A profile is the file that tells Dual Input what to sync in one aircraft, and everyone who wrote a line of one is credited for it, whoever wrote most first. Modules, the files several profiles share, are counted the same way, and their authors are credited on the module alone.

1. When someone's change goes in, [our bot](../../parts/profiles/submission-bot.md) commits it with them as the author. The commit's address is `<account ID>@profiles.dualinput.app`, which no inbox reads, and its name is the one they went by that day.
2. At each [publish](how-is-a-profile-published.md), the profile builder reads all of `main`'s history and adds up each person's lines in each file (`credits.rs`).
3. It writes the result into [the index](what-does-the-profiles-index-list.md), the published list of profiles: each file's contributors with their lines, and each person's name and signature.
4. The app in the sim, the docs' list of supported aircraft, and each profile's post on Discord show it from there.

GitHub shows no picture beside these commits, since it has one only for an address that a GitHub account holds. The address of an account of the bot's own would bring a picture, but also that account's name in place of the author's (user, 2026-12-08). It would break the count too, which goes by the address.

The bot only takes changes in and writes them to the repository, and everything that shows a credit reads the published file. So a new place to show credits needs nothing from the bot.

## Which lines count

A line counts for its author when the file holds more copies of it than it ever has. Runs of spaces are read as one, and blank lines are left out. Say Mia writes a 10-line profile, and Theo then changes one line: Mia has 10 lines, and Theo has 1.

| What someone did | Who it counts for |
| --- | --- |
| Wrote a new line, or changed one | Them. Whoever wrote the old line keeps it |
| Moved a line, or indented it again | Nobody |
| Reverted a change, or restored a deleted file | Nobody. The first authors keep their lines |
| Renamed a file | Nobody. The file keeps its credits |
| Took lines out | Nobody, and nobody loses any |
| Committed with `Credit: none` at the end of the message | Nobody. It's for a change the core team makes to every profile at once |

Of two people with as many lines, the one who wrote first comes first. The index gives the numbers, which anyone can read, but nothing of ours shows them as numbers.

Being credited isn't what lets someone approve a change. That goes by [the submissions they've had go live](../decisions/who-can-approve-a-change-to-a-profile.md).

## Names and signatures

Everyone goes by the name on their newest commit, unless they've picked another since. `people.yaml`, at the root of the profiles' repository, holds what people picked, by account ID: a name changed with `/profiles name` on Discord, [a signature they made](how-does-someone-get-the-signature-they-sign-with.md), or both.

The bot writes that file (`people.ts`), and nobody else should:

- **It adds someone only once a change of theirs is live,** so the public history names only people it credits.
- **If another commit lands on `main` first, it starts again from that commit,** and gives up after 5 tries. The bot's daily check tries again for anyone whose write failed.
- **It never creates the file.** If GitHub ever failed to find it, a new one in its place would drop everyone in it.
- **Its layout is the bot's YAML library's,** not our formatter's, so CI checks the layout of `aircraft/` and `modules/` alone.

If the file doesn't read, the profiles still publish, with the names on people's commits, and the check on `main` fails.

## Commits that credit nobody

A commit at any other address, such as one made with git under someone's own, still publishes, but it credits nobody. After each push to `main`, CI runs `dualinput-profile-builder credits`, which fails and lists every such commit, those to the README and CI among them. It names the commits and not their addresses, since CI's log is public. CI skips this check while 0.5.0 is the newest release, whose builder doesn't have it.

It reads the whole history, so one such commit fails the check at every push after it too. If you commit there with git, set your address to your account's first.

The count needs that whole history as well. The builder refuses a checkout with only the newest commits, so CI checks out with `fetch-depth: 0`. If Git fails, nothing is published, since reading that as "nobody wrote anything" would drop every credit.

## Nobody can sign as someone else

What an author writes about their change becomes a commit's message, so it mustn't be able to pass for a commit of someone else's. Two things prevent it:

- **The builder splits the history at zero bytes,** which a message can't hold and a line of a file can't start with in Git's output.
- **The bot takes every control character but line breaks out of an author's words.**

Our code review found this on 2026-12-16. Without both, a submission's words could have renamed another person and given them its lines.

## Hashes from before 2026-12-17

On 2026-12-17 we rewrote all 41 commits the repository had, so an older hash you come across isn't in `main` any more. 38 of them were from before the bot and 3 were the bot's first, and their addresses credited nobody. Each now names the user's account, that of the person who runs the project, as its author and committer. The new history ends at `0f73e4e0`, and the commit after it, `9962b6e1`, added `people.yaml` and gave CI the whole history.

- **To find an old commit's new hash,** look for the one with the same message, date, and files. Old `c75cd98e`, the first submission to go live through the bot, is now `9454b341`.
- **An old hash still opens on GitHub,** which keeps the commits of each pull request.
- **A clone from before then shares no commit with `main`,** so take a new one.

Nothing changed for pilots, since a published profile is named by the hash of its bytes, and those come from the files alone. If it ever has to be done again, this is how we did it:

1. We wrote each commit again from its own bytes with `git hash-object -t commit`, changing only the author's and committer's name and address, and the parent.
2. We checked that each had the files, dates, and message of the one it replaced.
3. We published both histories. They gave the same 16 files, and the builder credited every line of the 12 profiles and modules, where it had credited none.
4. After the push, CI passed, and the live `index.json` listed the same bundles as before.

[How does the bot follow the profiles' repository?](how-does-the-bot-follow-the-profiles-repository.md) says what the bot does when a push replaces the whole history.

## Known limits

- **Lines count by file.** Someone who moves entries from a profile into a module is credited with writing them there.
- **A file replaced under a new name, with little of the same text, starts again from nothing.** Git no longer sees it as a rename.
- **An address in the history is public for good,** since the check that names the commit runs once it's pushed.
- **Release 0.5.0's builder and older ones don't count lines.** Until a newer release has published the index, it names nobody. The docs and Discord then credit whoever submitted changes to the file.

## History

- 2026-12-16: Credit went by submissions, most first, on the docs and Discord alone, so a one-line fix counted as much as a whole profile. [Profiles credit everyone who wrote them](../changes/2026-12-16-profiles-credit-who-wrote-them.md) has what pilots and authors saw change.
