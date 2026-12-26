---
title: How does someone follow a profile?
about: [profiles/submission-bot]
date: 2026-12-08
code: [src/bot/src/followers.ts, src/bot/src/profiles/summary.ts, src/bot/src/profiles/updates.ts]
---

They react with the bell, 🔔, to the profile's card on Dual Input's Discord server, and get pinged whenever a change to it goes live. A profile is the file that tells Dual Input what to sync in one aircraft, and each one has [a post on the server](what-does-the-bot-post-on-discord.md) with its card at the top. Our [submission bot](../../parts/profiles/submission-bot.md) adds the first bell, so following takes one tap. Taking the bell back ends it.

## What pings them

- **A change goes live:** "Submission is live. Restart Dual Input to get it."
- **The profile is taken out:** "Profile taken out. Pilots lose it the next time they start the sim."

Nothing else in the post does. A new version of a submission, a comment, or a report pings no follower.

A module, a file several profiles share, has a bell and followers of its own. A change to one doesn't ping those who follow the profiles that use it, since pilots follow aircraft and needn't know what a module is (user, 2026-12-07).

## Why a bell and not a button

- **It shows each person whether they follow.** A button looks the same to everyone.
- **It shows how many do.** The forum's list has each post's reactions beside its title.

What it costs is an answer. A button could say "You're following" at once, but after a bell nothing more happens until [the role comes](#when-the-role-comes). When the user, who runs the project, tried it, they took the bell back because no role had appeared. We kept it for the count in the list (user, 2026-12-08).

It's Discord's own bell and not an emoji of ours, since a member may not be able to react with an emoji that belongs to an app. Discord also has a Follow button on every post, but that one pings for every message in it.

## Why a role for each profile

So the update mentions one role, and not a list of people. The role is named after the post, as "Cessna 172 Skyhawk · Asobo". Anyone who reacts gets it, so it carries no permissions, and ordinary members can't ping it.

## When the role comes

Discord reports a new reaction only over a connection that stays open, and the bot [holds none](how-is-the-submission-bot-built.md). So it finds out who reacted only when it has something to say:

1. It makes the role, if the profile has none yet.
2. It reads who reacted with the bell.
3. It gives the role to anyone new, and takes it from anyone who took their bell back.
4. It posts the update, which mentions the role.

With many followers, steps 2 and 3 take [several runs](how-does-the-bot-work-within-50-calls-a-run.md), and the update goes out once, after the last.

Followers stay when the profile's file is renamed. If a profile is taken out or its first submission ends, the bot takes off its own bell and leaves everyone else's, so they're pinged if it goes live later.

## Known limits

- **Nothing shows that it worked.** A new follower sees only their own reaction until the next change goes live.
- **Someone who leaves the server and comes back isn't pinged,** though their bell is still there. The bot still counts them as holding the role, so it doesn't give it again. To follow again, they take the bell back, wait until a change has gone live, and react once more. We read this in `ping`, and nobody has tried it.
- **A server holds a limited number of roles,** 250 as far as we know. When ours is full, the bot deletes the role of the profile that has gone longest without a change (`makeRole`). That profile's next change makes a role again and still pings everyone whose bell is there. We read this in the code, and no test covers it.
- **Past about 5,000 followers, a profile's ping would never go out,** and past 2,000 it's very slow. [How does the bot work within 50 calls a run?](how-does-the-bot-work-within-50-calls-a-run.md) has why.
