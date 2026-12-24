---
title: A release doesn't run the bench twice
about: [architecture/releases]
date: 2026-12-19
commits: [6bc98d02]
code: [tools/ci.ts, .github/workflows/ci.yml]
---

When CI has passed on `main`, merging the release pull request no longer runs the test bench again, which makes a release about 20 minutes quicker. The release commit holds the same code as the commit before it, with a new version number in seven files, so the bench would test the same thing twice (user, 2026-12-19).

`benchPassed`, in `tools/ci.ts`, skips the bench on a release commit when both hold:

- it changes nothing but the files a new version goes in (`VERSION_FILES` in `tools/lib/changes.ts`);
- CI's run on the commit before it passed.

If that run failed, hasn't finished, or can't be read, the bench runs as before, so a release is quickest when it's merged once `main` is green. The formatting, the types, and the unit tests still run on every release commit, since a new version number can break one of those.

**Watch for:** a new file that holds the version and isn't in `VERSION_FILES`. The unit test of `setVersion` fails on it, and until it's listed, the bench runs on each release.
