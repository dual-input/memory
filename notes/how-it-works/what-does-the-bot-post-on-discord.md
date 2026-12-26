---
title: What does the submission bot post on Discord?
about: [profiles/submission-bot]
date: 2026-12-16
code: [src/bot/src/posts.ts, src/bot/src/profiles, src/bot/src/interactions.ts, src/bot/src/commands.ts, src/bot/dev/messages.ts, src/apps/profile-extension/src/profiles-folder/discord.ts]
---

One post for each profile, a card in that post for each change someone sends, and a short update when there's news. A profile is the file that tells Dual Input what to sync in one aircraft. People change profiles in VS Code, and the [submission bot](../../parts/profiles/submission-bot.md) brings each change to Dual Input's Discord server, where it's talked over and approved.

## The forums

The server's Profiles category has three forums:

| Forum | What it holds | Who opens a post |
| --- | --- | --- |
| Requests | Aircraft that people ask for | Everyone. The bot doesn't use it |
| Aircraft | A post for each profile | Only the bot |
| Modules | A post for each module, a file several profiles share, such as the GNS 530's | Only the bot |

- **A profile keeps one post.** Every change to it is a card there, so reports and their fixes meet in one place. Everyone can write in it.
- **Nobody opens a post by hand in Aircraft or Modules,** since the bot would have no record of it.
- **Modules have a forum of their own** (user, 2026-12-07). In a shared forum, the bot's first run made 2 posts for profiles and 10 for modules, so a pilot looking for an aircraft saw mostly modules. Tags wouldn't have fixed that, since a forum opens on all its posts until someone picks a tag.

## A profile's post

Its title is the name and the maker, as "Cessna 172 Skyhawk · Asobo", since the forum's list shows little else and two makers' aircraft can share a name. A module's title is the same, as "GNS 530 · Asobo", but one for the sim's own systems, such as fuel, has no maker and goes by its name.

The first message is the profile's card. The bot keeps it up to date:

- its name and maker
- a badge with its [status](what-does-a-profile-tell-pilots.md#maker-name-and-status), such as Partial, which is also the post's picture in the forum's list. A module has no status, so its badge says "Module"
- its contributors, [whoever wrote most first](how-is-who-wrote-a-profile-counted.md)
- on a module's, the profiles that use it, with links to their posts
- **View source**, which opens the live file on GitHub

Under it, a line says how to [follow the profile](how-does-someone-follow-a-profile.md).

The bot redraws the card when a change goes live, and the cards of all live profiles and modules once a day, at 06:00 UTC. So a module can take a day to list a profile that has just started using it.

### When nothing of it is live

The badge is then a faint icon with no status, so the list doesn't show pilots a status for a profile they can't fly.

| When | Badge | The card says |
| --- | --- | --- |
| Its first submission is waiting | An hourglass | "Not live yet. Its first submission is waiting for approval." |
| That submission was withdrawn or closed | A crossed circle | "Never went live. Its first submission was withdrawn.", or "was closed." |
| The core team took the profile out | A crossed circle | "No longer live. It was taken out of the profiles.", with its contributors and **View last version** |

In the last two, the post has ended. The bot gives it the Closed tag and closes it, which moves it under "Older Posts" at the end of the list. It isn't locked, so a submitter who disagrees with a close can answer right there, which opens it again. If someone submits the profile again, the same post opens again.

Discord also closes any post by itself after at most a week without messages. The daily check opens those again if they're live or waiting, so the open posts are the profiles that pilots can fly or that wait for approval.

## A submission's card

A submission is one change on its way to pilots. Its card says, from top to bottom:

1. **Who sent it:** "New submission by @mia", or "New profile by @mia" for a profile or a module that wasn't live when it was sent.
2. **What they changed,** in their own words.
3. **Where it stands,** with an icon, and who can approve it, the Reviewer role first. [What happens when an author submits a change?](what-happens-when-an-author-submits-a-change.md#the-stages-of-a-submission) explains each stage.
4. **What anyone can do about it,** as buttons.

| Button | What it does |
| --- | --- |
| Approve | Asks "Publish this submission to every pilot?" [Someone who may not approve](../decisions/who-can-approve-a-change-to-a-profile.md) is told who can. It's off until the checks pass, and while the submission is outdated or waits for a module |
| Changes | Opens the pull request's changes on GitHub |
| Open in VS Code | Puts the submitted version into the reader's own profiles folder. It goes through a page of ours, since [Discord won't link to VS Code](../findings/what-does-discord-let-a-bots-message-do.md#links) |
| ⋯ | Offers Withdraw to the submitter, and Close to reviewers and the user, who runs the project. Close asks for a reason, which the card then shows. Anyone else reads "No other options available." |

- **Answers are private.** Discord shows everyone the same buttons, so whoever presses one gets the answer in a message only they see.
- **The bot edits the card in place** as the submission moves on. Once it's approved or has ended, only Changes is left.
- **It leaves out the profile's name,** which the post already gives, and any count of changed lines.

## Updates

Each update is a small card of its own, so it stands apart from what people write.

| When | The update says |
| --- | --- |
| The submitter sends a new version | "@mia added changes", with their words |
| A submission goes live | "Submission is live. Restart Dual Input to get it." |
| The core team takes the profile out | "Profile taken out. Pilots lose it the next time they start the sim." |
| Someone comments on lines of the pull request on GitHub | Their GitHub name, the file, and the lines, then the lines as a colored diff and the comment |
| Someone comments on the whole pull request, or writes a review there | Their GitHub name, "commented on GitHub" or "asked for changes on GitHub", and their words |

The post gets an update only for news that everyone in it would want. A submission that's outdated or closed, or that failed to publish, says so on its card alone.

GitHub's comments come in because the talk happens in the post, and they don't link back. A long one is cut, since a message holds 4,000 characters. One that's edited or deleted on GitHub later stays as the bot first read it.

## Who gets pinged

- **The profile's followers,** when a submission goes live or the profile is taken out.
- **Nobody else.** The bot names people as Discord mentions, but sends them so that they don't ping. A new card is in between: its submitter and those who can approve it get the mention, without a sound or a push notification.

## Commands

| Command | Who sees it | What it does |
| --- | --- | --- |
| `/profiles name` | Everyone | Changes the name their profiles credit them by |
| `/profiles signature` | Everyone | Gives a private link to the page where they [make their signature](how-does-someone-get-the-signature-they-sign-with.md) |
| `/block`, `/unblock` | The server's admins | [Stops someone](../decisions/who-can-approve-a-change-to-a-profile.md#when-someone-acts-in-bad-faith) submitting and approving, or lets them again. The bot takes it only from the user |

Commands for everyone sit under `/profiles`, so they never share a name with another bot's. The user's two stand alone, since Discord hides a whole command and not one part of it.

## Working on it

- **The words and layout** are in `src/bot/src/profiles/`, and `src/bot/dev/messages.ts` has a sample of nearly every message with made-up data, though none of a review or of a comment on a whole pull request. `node tools/bot.ts preview <channel ID>` posts the samples on our server and edits them as the code changes, which is how we settled each one by eye. Its sample posts go in the real Aircraft forum.
- **The badges** are pictures, drawn by `node tools/bot.ts chips` to look like those in Dual Input's app in the sim. Their look is written out a second time in `tools/bot.ts`, so change both together.
- **What Discord allows** is in [what does Discord let a bot's message do?](../findings/what-does-discord-let-a-bots-message-do.md), and the icons' colors are in [which colors read in both of Discord's themes?](../findings/which-colors-read-in-both-of-discords-themes.md)
- **How the server is set up,** its roles and permissions included, is in [the bot's README](https://github.com/dual-input/dualinput/blob/main/src/bot/README.md).

## Known limits

- **The bot doesn't make a deleted post or card again.** Only the server's owner can delete one. The README says how to put it right.
- **"Used by" cuts long titles,** since Discord's link to a post shows about 30 characters of its title.
- **"Open on Discord" in VS Code may not land on the card.** Where Discord's app is installed, the extension opens the card there with a `discord://-/channels/` link (`linkToOpen` in `discord.ts`), and [nobody has checked](../items/does-open-on-discord-land-on-the-card.md) that the app goes to the message. Without the app, it opens in the browser.

## History

- 2026-12-16: A post named whoever had submitted changes, most submissions first. It now goes by the lines each person wrote, as the credits everywhere else do.
- 2026-12-07: Profiles and modules shared one forum, which filled up with modules.
