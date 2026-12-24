---
title: Does each run of a Cloudflare queue get 50 calls of its own?
about: [profiles/submission-bot]
date: 2026-12-08
evidence: measured
seen_on: [Cloudflare Workers Free plan, 2026-12-08]
code: [src/bot/src/steps.ts, src/bot/wrangler.jsonc]
---

Yes. On Cloudflare's free plan, a program can call other sites 50 times in one run, and each run a queue starts gets a fresh 50. So work that needs more can be split into steps and put in a queue, which is what our Discord bot, the [submission bot](../../parts/profiles/submission-bot.md), does ([how it works within 50 calls](../how-it-works/how-does-the-bot-work-within-50-calls-a-run.md)).

A program on Cloudflare is a Worker, and a Cloudflare Queue holds messages that a Worker takes back later, in runs of its own.

## Why we asked

On 2026-12-07, the bot's daily check had 12 posts on Discord to look after, one for each aircraft profile and each file that profiles share. In one run, it made the 10 posts that were missing, then failed to redraw 8 of them with `Error: Too many subrequests by single Worker invocation`. Each post takes several calls to GitHub and Discord.

Cloudflare's [limits](https://developers.cloudflare.com/workers/platform/limits/) are "per invocation", and they don't say whether each run of a queue's consumer, the part that takes the messages, counts as one.

## What was measured

Probe p45, on 2026-12-08, was a small Worker of its own on the free plan. One request to it made 45 calls to `https://example.com/`, then queued three steps, which came back one a run:

| Run | Calls tried | Calls made |
| --- | --- | --- |
| The request | 45 | 45 |
| Step a | 45 | 45 |
| Step b | 45 | 45 |
| Step c | 55 | 50, then the same error as the daily check's |

Together they made 185 calls, so the runs don't share a limit, and step c shows that it's exactly 50. Each step started within 4 seconds of the request.

The bot then moved to a queue. Its next daily check sent 12 steps, which ran one a run and all finished within 20 seconds.

## What it doesn't show

- **Whether calls to Cloudflare's own database and queues count.** The probe's 50 were all to an outside site.
- **What a run gets that takes several messages at once.** The probe took one message a run (`max_batch_size: 1`), and so does the bot.

## Run it again

The probe is `experiments/areas/profiles/p45-queue-budget/`, and its output is `experiments/areas/profiles/results/p45-queue-budget.txt`. It needs a Cloudflare account on the free plan:

1. Make its queue, `dualinput-p45-steps`, with `wrangler queues create`. A deploy doesn't make one.
2. Deploy the folder with `wrangler deploy`.
3. Run `wrangler tail dualinput-p45-queue-budget`, and open `/run` at the Worker's address. Each run logs how many calls it made.
