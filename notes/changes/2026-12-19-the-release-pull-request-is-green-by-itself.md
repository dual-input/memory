---
title: The release pull request is green by itself
about: [architecture/releases]
date: 2026-12-19
commits: [6bc98d02]
code: [.github/workflows/release-pr.yml, tools/release.ts]
---

The release pull request shows its checks as passed about a minute after it opens or changes, with nothing to approve. Before, it said "action required" every time, until someone approved its CI run by hand.

GitHub holds the CI run of a pull request that a workflow opens with its built-in token, and has no setting to change that ([documented](https://docs.github.com/en/actions/how-tos/write-workflows/choose-when-workflows-run/trigger-a-workflow), read 2026-12-19). It starts at once for a GitHub App. So a small app of ours, `dual-input-releases`, opens and updates the pull request now, with leave to write this one repository's code and pull requests. Its CI still [skips every job but the last](2026-12-18-the-release-pull-requests-ci-skips-its-jobs.md).

## How the workflow signs in as the app

No key of the app's is stored anywhere. The app's settings hold a policy, under **Credentials**, **Workload federation**, that trusts `.github/workflows/release-pr.yml` of this repository, on `main`, when it runs for a push or is started by hand or by the release workflow. GitHub vouches for the workflow, and `actions/create-github-app-token` swaps that for a token that lasts an hour. The app's client ID is in the repository's `RELEASE_APP_CLIENT_ID` variable.

We chose a separate app over the one that takes profile submissions, since that one can write the live profiles.

**Watch for:** workload federation is in public preview, so GitHub may change it ([documented](https://docs.github.com/en/enterprise-cloud@latest/actions/how-tos/secure-your-work/security-harden-deployments/workload-federation-in-github-apps), read 2026-12-19). If `Release pull request` starts failing at its sign-in step, give the app a private key, store it as a secret, and pass it to that step as `private-key`.
