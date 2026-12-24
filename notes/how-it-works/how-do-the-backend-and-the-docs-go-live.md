---
title: How do the backend and the docs go live?
about: [architecture/releases, architecture/network/backend, docs]
date: 2026-12-06
code: [.github/workflows/backend.yml, .github/workflows/docs.yml, .github/workflows/bot.yml, tools/backend.ts, tools/bot.ts, src/backend/, src/docs-site/]
---

By themselves, after each change that's merged, with no new release of Dual Input. The backend, our server that finds a flight by its invite code, waits until our tests pass. The docs, the website at docs.dualinput.app, go up at once. If either fails, the version before it stays up.

Both run at Cloudflare, a company that hosts small programs and websites. A program there is called a Worker. Merging puts a change into `main`, the branch that [releases](how-is-a-release-made.md) are built from too, and a workflow is a file that tells GitHub what to run then.

| | The backend | The docs |
| --- | --- | --- |
| Address | `api.dualinput.app` | `docs.dualinput.app` |
| Code | `src/backend/` | The pages in `docs/`, and the site that shows them in `src/docs-site/` |
| Goes live | When [CI](what-does-ci-run.md), our tests on GitHub, passes on `main` | On every push to `main`, and every day at 04:41 UTC |
| Workflow | `backend.yml` | `docs.yml` |
| A newer change comes in meanwhile | The deploy that's running finishes, and the newer one follows | The deploy that's running is canceled |

[The submission bot](how-is-the-submission-bot-built.md#working-on-it), which takes new profiles, goes live as the backend does, through `bot.yml`. [The relay](how-is-a-relay-deployed.md) is deployed by hand.

## Why neither waits for a release

- **The backend has to be ahead of the pilots.** When a new version of Dual Input asks it for something new, the answer has to be there before the version is out (user, 2026-11-21).
- **The docs can be fixed at any time.** They don't wait for the tests either, since those read only [one heading](what-does-ci-run.md#what-it-skips) in all the pages, so waiting would only hold up a fix (user, 2026-11-21).

The other side of that: a docs page about a new feature is public as soon as it's merged, before the release that has the feature. We accept that (user, 2026-11-21).

## The backend

`node tools/backend.ts deploy <commit>` does three things, and stops at the first that fails:

1. **It checks that the commit is still the newest on `main`.** If not, it deploys nothing, and the newer commit's own run does it. A test run that ends late can't put an old Worker over a new one.
2. **It updates the database,** which is D1, Cloudflare's own, by running the migrations it hasn't had yet. A migration is a file of changes to the tables, in `src/backend/migrations/`.
3. **It puts the new Worker up.**

### How it still answers older releases

The backend is always `main`'s, and pilots fly on older releases. So what a release relies on never changes:

- **Every address carries a version,** such as `/v1/lookup`. To change what one takes or answers, add a new one beside it, such as `/v2/lookup`, and leave the old one.
- **The tests hold us to it.** `src/backend/test/backend.test.ts` has each request written out word for word. Once a release uses an address, its tests are never edited, only added to (user, 2026-10-22). A change that would break an older release then fails before it's merged.

### If a deploy fails

| Which step | What's running |
| --- | --- |
| The database's update | The old Worker. If several migrations were waiting, the first ones may be in already (unverified) |
| The Worker | The old Worker, on the new tables |

So write each migration so that the Worker before it still works, for example by adding a column and not renaming one (inference, we haven't had this happen). Sessions that are already flying [don't need the backend](../decisions/why-does-no-running-session-wait-on-the-backend.md), whatever state it's in.

Fix the cause, then deploy again, as below. To go back to the version before, revert the change on `main`. The tool deploys nothing but the newest commit there.

## The docs

`docs.yml` builds the site into plain files, then uploads them. Cloudflare only hands those out, and doesn't charge for that (documented, [billing](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/)).

It also runs once a day because the Supported aircraft page lists the profiles that are live, and those change in [a repository of their own](../decisions/why-do-the-profiles-have-a-repository-of-their-own.md), with no push to ours.

If the build fails, nothing is uploaded, and the site stays as it was. The backend and releases don't notice. The usual causes:

- **A page names something that's gone:** a picture, a button in a picture, a word in the glossary, or a place in our apps. The error names the page or the file.
- **The profiles' site, or the submission bot, doesn't answer.** The build asks them for the list of aircraft and who made each profile. Run it again later.

No pull request builds the site, so a page that doesn't build shows only after the merge. Before you push, run this at the repository's root:

```sh
npm run build --workspace @dualinput/docs-site
```

To see the pages as you write, use `npm run dev --workspace @dualinput/docs-site`.

The site is on Cloudflare and not on GitHub Pages because a repository gets only one site there, and ours was taken by the profiles at the time.

## Deploying by hand

On GitHub, under Actions, choose **Backend**, **Docs**, or **Bot**, then **Run workflow**, on `main`. Or from a terminal:

```sh
gh workflow run backend.yml --ref main
```

This doesn't wait for the tests, so look first whether they passed on `main`.

From your own PC, you need a token from Cloudflare in `CLOUDFLARE_API_TOKEN` and the account's ID in `CLOUDFLARE_ACCOUNT_ID`:

| For | Run |
| --- | --- |
| The backend | `node tools/backend.ts deploy <commit>`, with the 40 digits of the newest commit on `main` |
| The docs | `npm run build --workspace @dualinput/docs-site`, then `npx wrangler deploy --config src/docs-site/wrangler.jsonc` |

Check out that commit first, with no changes of your own. Both upload the files in your folder, whatever they are.

## The keys

GitHub keeps the token and the account's ID as the repository's secrets, under the same two names, and all three workflows use them. The token may edit D1 databases, Workers, and the addresses under `dualinput.app`.

If a deploy says the token or the account's ID is invalid, it may have been saved with an invisible character. PowerShell added one to each when we piped them in (seen 2026-11-21). Set them with `gh secret set <name> --body <value>`.

A deploy never makes the database. It was made once by hand, and `src/backend/wrangler.jsonc` names it.

## In the code

The three workflows are in `.github/workflows/`, and the deploys themselves are in `tools/backend.ts` and `deploy` in `tools/bot.ts`. `src/docs-site/prepare.ts` runs before the site is built, and most of its errors come from there. [Why the backend is a Worker on D1](../decisions/why-is-the-backend-a-cloudflare-worker-on-d1.md) has what it stores and what it costs.

To see whether each one is up, look at `status.dualinput.app`, which [a bot of ours keeps](../decisions/why-do-we-check-our-servers-with-a-bot-of-our-own.md).

## History

- 2026-12-06: The docs went up only on a push. The profiles moved out to their own repository, so a new one no longer came with a push to ours.
