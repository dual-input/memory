---
title: How long does CI take?
about: [architecture/testing]
date: 2026-12-18
evidence: measured
seen_on: [GitHub's windows-latest runners in November and December 2026]
code: [.github/workflows/ci.yml, tools/bench/order.ts, tools/bench/budgets.ts]
---

About 25 minutes for a change to Dual Input's code, as of 2026-12-18. That's over the 20 we aim for. CI is the set of checks that GitHub runs on every proposed change before it can be merged, and [what does CI run?](../how-it-works/what-does-ci-run.md) says what's in it.

We last took it apart step by step on 2026-11-21, when it took 19 minutes. There have been 8 new scenarios since, each a file of tests for the [bench](../how-it-works/how-does-the-bench-work.md) and a job of its own. Nobody has measured where the extra minutes go.

## Each run we timed

| When | What ran | Took |
| --- | --- | --- |
| 2026-11-20 | The first run, with nothing kept from an earlier one. 8 jobs shared the bench | 47 min |
| 2026-11-21 | The same, with the SDK and the compiled libraries kept | 19 min 12 s |
| 2026-11-21 | A job for each of 25 scenarios, in alphabetical order | 22 min 33 s |
| 2026-11-21 | The same, longest scenario first, as it still is | 18 min 54 s |
| 2026-11-21 | The commit that released 0.1.0, on `main` | 15 min 42 s |
| 2026-12-18 | All 37 jobs, with 33 scenarios ([from this change](../changes/2026-12-18-the-release-pull-requests-ci-skips-its-jobs.md)) | About 25 min |

A pull request that changes no code runs only the first job and the last, which took about 20 seconds and 3.

## Where the time goes

A run is as long as its longest chain of jobs. That's the job that builds the bench's programs, and then the slowest job of the bench. The checks run beside them and end sooner. In the 19-minute run:

| | Took | Of which |
| --- | --- | --- |
| Building the bench's programs | 9 min 13 s | 6 min 42 s compiling, about 1 min each for `npm ci` and for fetching what was kept |
| The slowest job of the bench | 9 min 25 s | |
| The checks, beside those two | 10 min 8 s | 7 min 20 s in `node tools/check.ts` |

With nothing kept, `node tools/setup.ts` took 15 to 18 minutes in each of the two jobs that need it, to download the sim's SDK and compile cargo-msfs, the tool that builds our code for the sim. The checks alone took 43 minutes in that run. With both kept, `setup.ts` took 1 second.

So to make CI quicker, cut what the build job compiles, or split the longest scenario. Faster checks alone would change little (inference).

## How many jobs GitHub runs at once

It varies, and we can't count on a number. The most we saw was 6 in the first run, 8 in the second, and 14 scenarios beside the checks later on 2026-11-21. GitHub's free plan allows up to 20 (documented, [limits](https://docs.github.com/en/actions/reference/limits)).

That's why the order matters. Alphabetically, `network-outages`, the longest scenario, was the last to get a PC, and the whole run waited for its 490 seconds. Starting with the longest saved 3 minutes 39 seconds.

A job for each scenario used 5,812 seconds of PC time in all, about 1,500 more than 8 shared jobs, since each sets up its own PC. That costs us nothing, because GitHub's standard PCs are free for a public repository.

## What the bench had to change

GitHub's PCs are slower than our development PC and share their CPU with other work. They still hold the biggest scenarios, with three cores, the programs that run on each pilot's PC, and two relays, the servers between them. But a share of the bench took 8 to 10 minutes there, against about 6.5 on our PC, and 5 of the 8 failed the first time. Dual Input was right each time. The bench had expected too much of the PC, in three ways:

- **Time limits.** Four checks missed one. In three scenarios, a core spent 2.1 to 2.2ms on one input, where our limit is 1ms, with one slip of up to 2ms allowed. Building a profile took 2.7 seconds, where the limit is 2. Now a missed limit is [only printed on GitHub](../how-it-works/what-does-ci-run.md#how-the-scenarios-are-shared-out).
- **A test quicker than any pilot.** `state-sync` turned a light back off before the other pilot's core had seen it go on, so the core took it for a switch that hadn't worked. The test now waits 500ms first, as a pilot who watches the light would.
- **A test that held up its own bench.** To freeze a core, `suspend.ts` ran PowerShell and waited for it. For 8 seconds the bench's fake pages said nothing, so the core closed their connections before it was even frozen. The bench now goes on while PowerShell runs.

When you write a scenario, check times through `budget()`, leave as long between two actions as a person would, and never block the bench's own process. [How does the bench work?](../how-it-works/how-does-the-bench-work.md#writing-a-test) has the rest.

## Where to check

- **The first two runs, job by job:** `experiments/areas/build/results/2026-11-21-ci-runs.txt`.
- **A run today:** its page on GitHub, under Actions, CI, shows how long each job took.

## History

- 2026-12-18: It took about 19 minutes, with 29 jobs, just inside the 20 we aim for.
