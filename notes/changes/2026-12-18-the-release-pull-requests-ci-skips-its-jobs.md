---
title: The release pull request's CI skips its jobs
about: [architecture/releases]
date: 2026-12-18
commits: [69dd6620]
code: [.github/workflows/ci.yml]
---

CI's run on the release pull request now skips every job but `All checks passed`, which passes, so approving it on the pull request's page takes seconds and runs neither the checks nor the bench's scenarios. Before, an approval ran all 37 jobs, about 25 minutes, on what is `main`'s code with a new version, and merging the pull request runs them all again on `main`.

GitHub still holds that run for an approval, since the workflow's own token opens and updates the pull request, so the page still offers to run it. On 2026-12-18 0.6.0's was approved, and the Flight-model sync scenario failed it on a timestamp in the stand-in sim, though the same code had just passed on `main`.

`changes`, the first job in `.github/workflows/ci.yml`, runs only where `github.head_ref` isn't `release`, and every job after it needs it.

**Watch for:** a release pull request whose checks run the scenarios, which means its branch has another name than `release` (`BRANCH` in `tools/release.ts`).
