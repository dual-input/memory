---
title: How does the bot work within 50 calls a run?
about: [profiles/submission-bot]
date: 2026-12-16
code: [src/bot/src/steps.ts, src/bot/src/followers.ts, src/bot/src/index.ts, src/bot/wrangler.jsonc]
---

It splits long work into steps, and each step gets a run, and 50 calls, of its own. The bot is the [submission bot](../../parts/profiles/submission-bot.md), our Discord bot, which takes changes to aircraft profiles to every pilot. It runs on Cloudflare's free plan, where one run of a program can call other sites, such as Discord and GitHub, 50 times, and the 51st call fails.

That's plenty for one submission. But some work grows with the number of profiles, submissions, or people, such as the daily check, which redraws every profile's post at a few calls each. With 12 posts, it already ran out ([how we found the limit](../findings/does-each-run-of-a-cloudflare-queue-get-50-calls-of-its-own.md)).

So whenever the bot has something to do for each of many, it puts each one in a Cloudflare Queue as a step. The queue hands them back one a run. We chose that over moving to Cloudflare's paid plan.

## The steps

| Step | Who sends it, one for each | What it does |
| --- | --- | --- |
| `post` | The daily check: each live profile and module, and each other post that hasn't ended | Makes the post if there's none, opens it if Discord closed it, and draws a live file's post again |
| `person` | A new name, a saved signature, or a change going live: its person. The daily check: everyone who picked a name or a signature | Once a change of theirs is live, writes what they picked into [`people.yaml`](how-is-who-wrote-a-profile-counted.md#names-and-signatures), if it isn't there yet |
| `rebase` | A push to `main`: each waiting submission | [Moves it onto the new `main`](how-does-the-bot-follow-the-profiles-repository.md#when-main-moves), or marks it outdated |
| `rename` | A push to `main`: each renamed file | Moves everything the bot keeps for it to the new path |
| `removal` | A push to `main`: each file taken out | Says so in its post |
| `publish` | A finished publish: each merged submission that isn't live | Takes it live if the publish holds it, or marks it if the publish failed |
| `card` | A module going live: each submission waiting for it | Draws the submission's card again |
| `ping` | A change going live, or a file taken out: that file | Updates who holds the followers' role, then pings it |
| `closing` | `/block`: each of that person's waiting submissions | Closes it |

A module is a file that several profiles share, and `main` is the branch the profiles are published from. `src/bot/src/steps.ts` holds the list and runs each step.

## What to know when you write one

- **Steps run in no set order.** So each one reads its submission or post as it is when it runs, and does nothing if that has moved on. A `rebase` does nothing for a submission withdrawn in the meantime.
- **A step that fails runs again a minute later,** up to 3 more times, and then it's dropped. Each error is in the Worker's logs at Cloudflare.
- **One step should make only a few calls.** If its own list can grow, it does part of the list and sends itself again, as `ping` does.

## How a ping gets through a long list

A profile's [followers](how-does-someone-follow-a-profile.md) are whoever reacted to its post with a bell. The bot reads that list only when it's about to ping them. It gives the profile's role on Discord to anyone new, and takes it from anyone who took their bell back. Each person is one call, and each 100 reactions read is one more.

A `ping` step plans 20 of its 50 calls for this (`PING_CALLS` in `followers.ts`). If people are left, it notes who holds the role and sends itself again. Only the last one posts the update that pings the role, so everyone gets it, once.

The other 30 calls are room for making the role, posting the update, and ending the post, and for Discord saying a call came too soon, since each new try is one more call. How soon Discord says that for role changes, we haven't measured.

## Where it runs out

- **Past about 2,000 followers of one profile, a ping gets slow.** Each step reads the whole list again, and by then reading alone takes the 20 calls, so each step changes one person's role.
- **Near 5,000, it never finishes,** since reading the list takes all 50.
- **Past about 3,000 profiles and modules, the daily check takes more than a day.** The free plan's queues allow 10,000 operations a day, and a step takes 3 ([pricing](https://developers.cloudflare.com/queues/platform/pricing/), [the free plan](https://developers.cloudflare.com/changelog/post/2026-02-04-queues-free-plan/)). The rest wait for the next day.

## History

- 2026-12-08: Each run did all its work itself, until the daily check ran out of calls.
