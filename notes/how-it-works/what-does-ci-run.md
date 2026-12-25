---
title: What does CI run?
about: [architecture/testing, architecture/building]
date: 2026-12-19
code: [.github/workflows/, tools/ci.ts, tools/check.ts, tools/bench/order.ts]
---

All our quick checks and the whole test bench, on GitHub's own Windows PCs. It runs them for each change someone proposes to Dual Input's code, and again when the change lands. CI, short for continuous integration, is the name for checks that run by themselves like this.

A proposed change is a pull request on GitHub, and it lands when it's merged into `main`, the branch every release is built from. The [bench](how-does-the-bench-work.md) starts real copies of Dual Input on one PC, each on a stand-in for the flight simulator, and plays out what happens to pilots.

## The workflows

A workflow is a file in `.github/workflows/` that tells GitHub what to run, and when. `ci.yml` is CI. The others take over from it, or run beside it:

| Workflow | Starts | What it does |
| --- | --- | --- |
| `ci.yml`, "CI" | On every pull request, and every push to `main` | The checks and the bench, below |
| `backend.yml`, "Backend" | When CI passes on `main`, or by hand | [Deploys the backend](how-do-the-backend-and-the-docs-go-live.md) |
| `bot.yml`, "Bot" | When CI passes on `main`, or by hand | Deploys [the submission bot](how-is-the-submission-bot-built.md) |
| `release.yml`, "Release" | When CI passes on `main`, on a release's commit alone | [Builds and publishes the release](how-is-a-release-made.md) |
| `release-pr.yml`, "Release pull request" | On every push to `main`, at the end of a release, or by hand | [Keeps the next release ready](how-is-a-release-made.md#what-keeps-the-pull-request-ready) |
| `docs.yml`, "Docs" | On every push to `main`, once a day, or by hand | [Builds and deploys the docs](how-do-the-backend-and-the-docs-go-live.md) |

## The jobs of `ci.yml`

A job runs on a fresh PC of its own. A full run has 37:

| Job | What it does |
| --- | --- |
| **What changed** | Decides which of the others are needed (`node tools/ci.ts changes`) |
| **Checks: format, lint, types, unit tests** | Runs `node tools/check.ts`, the same command [a developer runs before a push](how-is-dual-input-tested.md#what-to-run-after-a-change) |
| **Build the programs the scenarios run** | Builds the bench's programs once, for all the jobs below |
| **Scenario: …**, 33 of them | Each runs one scenario, one file of the bench's tests |
| **All checks passed** | Fails if any job before it failed or was canceled |

The checks and the build start together, and the scenarios wait for the build alone. One failed scenario doesn't stop the others.

A new push to a pull request cancels the run still going for the push before, and so does a new push to `main`. Only a release's commit is safe from that, since the release starts when its run passes.

## What it skips

**A pull request that changes no code** runs only the first job and the last, so it's green in about a minute. A file isn't code if it's Markdown, or in `docs/`, `experiments/`, `.claude/`, or `.agents/`. One file outside those makes the whole pull request code. The docs site's own program, `src/docs-site/`, is code, and so are the profiles in `tools/test-profiles/`.

So three mistakes in the docs show only after the merge. A docs page that doesn't build first fails in `docs.yml`, on `main`, since no job of `ci.yml` builds the site. A broken link in an `.md` file first fails in CI's run on `main`. So does a new name for the heading `expect()` in `docs/profile-authors/functions.mdx`, which the profile extension links to and a unit test looks for. A broken link in one of the site's own pages, which are `.mdx` files, fails nowhere (all from the code).

**A push to `main`** runs everything, whatever it changed. The one exception is a release's commit, which [skips the bench when CI passed on the commit before it](../changes/2026-12-19-a-release-doesnt-run-the-bench-twice.md).

**The release pull request** [skips everything but the last job](../changes/2026-12-18-the-release-pull-requests-ci-skips-its-jobs.md), since merging it runs CI on `main` anyway. CI knows it by its branch, `release`, so don't give another branch that name.

## What a merge waits for

"All checks passed", and nothing else. `main`'s protection on GitHub names that one job, for two reasons: GitHub counts a skipped job as passed, and when the scenarios are skipped, none of them reports under its own name. A rule that named a scenario would leave a docs-only pull request waiting forever.

Everyone else's changes need a pull request. The repository's admins can push to `main` without one, which is how most of our own work goes out (user, 2026-11-20).

## How the scenarios are shared out

Each scenario is a job of its own, so a pull request shows which one failed, and it can run again alone (user, 2026-11-21). They start longest first. GitHub runs only so many jobs at once, and the run lasts until the last one ends, so a long one that started late would hold everything up. [Measured](../findings/how-long-does-ci-take.md), it's what makes one job for each scenario as quick as a few jobs with several each.

`SCENARIOS`, in `tools/bench/order.ts`, holds each one's title and its time on our development PC. A unit test fails until a new scenario is in it.

On GitHub, a missed time limit is only printed, and the scenario passes, since the PCs there share their CPU with other work. Wrong behavior still fails ([more on that](how-is-dual-input-tested.md#what-runs-only-by-hand)).

## What's kept between runs

- **The sim's SDK,** Microsoft's kit for making add-ons, until `msfs-sdk.txt` names another version. A release's build uses the same copy.
- **Rust's downloads, and the libraries of other people's it compiled.** A release's build does without these and compiles everything again.
- **npm's downloads,** in the scenarios' jobs.

Without the first two, a run takes [more than twice as long](../findings/how-long-does-ci-take.md).

Within a run, the bench's programs pass from the job that builds them to the scenarios as a file that GitHub keeps for a day.

## Why Windows

Dual Input runs only on Windows, and some of its math goes through Microsoft's C library, so a pass on another system would prove little. It also means one way to set up a PC for every job. GitHub's Windows PCs are free for a public repository. The price is slower builds than on Linux (user, 2026-10-15).

## When a run fails

"All checks passed" only says that another job failed, so look for the red one above it.

| What failed | What to do |
| --- | --- |
| **Checks** | Run `node tools/check.ts` on your PC. It stops at the first failure, so run it again after the fix. If it passes for you, look for a generated file you didn't commit |
| **Scenario: …** | The job's summary lists each failed test with its error. Run that scenario on your PC, with `node tools/bench.ts` and its file's name. If it passes there, download `bench-runs-<name>` from the run's page. It has each core's log and recording, and GitHub keeps it for 7 days. [What to look at](how-does-the-bench-work.md#when-one-fails) |
| **Build the programs the scenarios run** | Every scenario is skipped. Run `node tools/bench.ts build target/bench-programs` on your PC |
| **All checks passed,** with jobs canceled | A newer push replaced this run. Look at the newer one |

If a failure looks like chance, "Re-run failed jobs" runs only what failed. A day later the bench's programs are gone, and it takes "Re-run all jobs" (from the code).

**A failure on `main` undoes nothing.** The commit stays, but the backend and the bot aren't deployed from it. The docs still are. Fix it with the next pull request. If it was a release's commit, see [when a release is stuck](how-is-a-release-made.md#when-its-stuck).

## Changing a workflow

- **One command for each step.** In PowerShell, which GitHub uses on Windows, only the last command of a step decides whether it passed (documented, [workflow syntax](https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax)). Where a step needs more, it's a script in `tools/` that stops at its first failure.
- **Name each ready-made action by its commit,** with its version in a comment beside it, as the others are.
- **Not while a release is running.** A change to any workflow that reaches `main` then [stops the release](how-is-a-release-made.md#when-its-stuck).
- **A pull request's build gets no secrets of ours.** Its programs know [no relay of ours](how-is-a-relay-deployed.md#how-a-release-gets-its-relay-list), and the bench runs its own.

## History

- 2026-12-19: A release's commit ran the whole bench again.
- 2026-12-18: The release pull request ran every job, once someone approved its run.
- 2026-11-21: Eight jobs shared the scenarios between them, several in each.
- 2026-11-20: The bench was to run on a pull request and in a release's own build, and not on `main`. Now it runs on `main` too, and a release waits for that run rather than repeating it (user, 2026-11-20).
- 2026-10-23: The bench was also to run on each merge, and a second time in a release. Both used a setting that only partial recordings needed, and [a recording now keeps every input](../decisions/why-does-a-recording-keep-every-input.md) (user, 2026-10-23).
