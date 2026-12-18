---
title: Why are profiles published on GitHub Pages?
about: [profiles/publishing]
date: 2026-10-24
rests_on: [does-github-pages-answer-a-repeat-fetch-with-a-304]
code: [tools/profile-builder/src/publish.rs, src/platform/profile-loader/src/lib.rs]
---

Because GitHub Pages serves every pilot for free, at a load far below its limits, from the repository the profiles already live in. Every pilot's core, Dual Input's program on their PC, fetches the published profiles from it each time it starts ([how does a core get the published profiles?](../how-it-works/how-does-a-core-get-the-published-profiles.md)). Each profile is published as a bundle, the profile ready to fly in one file named by its hash, beside an index of which bundle each release takes ([how is a profile published?](../how-it-works/how-is-a-profile-published.md)). We chose Pages on 2026-10-11, how it's published to, and that it's at an address of ours, on 2026-10-16, and the address's name on 2026-10-24.

## Pages over GitHub's API

The other way to serve files from GitHub is its REST API, which allows an address with no account 60 requests an hour. Pages has a soft limit of 100 GB a month, and a site of at most 1 GB, as GitHub documents in [GitHub Pages limits](https://docs.github.com/en/pages/getting-started-with-github-pages/github-pages-limits).

What pilots take is far below that. A pilot downloads each bundle once. FS Copilot, an earlier shared-cockpit program, has a profile for the Baron 58P of 59 KB, not counting the five modules it imports. So 1,000 pilots taking 50 bundles that size, a count we made up, take about 3 GB once, and after that only what's newly published. A start with nothing new costs one answer of headers, since Pages answers a repeat fetch of an unchanged file with a 304 and no body ([does GitHub Pages answer a repeat fetch with a 304?](../findings/does-github-pages-answer-a-repeat-fetch-with-a-304.md)). Today's core gets that only once the published index names who wrote each profile, and until then it fetches the whole index at each start, as that finding says.

## From a branch that only gains files

CI publishes by committing each new bundle and the new index to a `pages` branch, which Pages serves, and never deletes a file there. Every bundle ever published stays fetchable under its hash, which a session pinned to an older bundle needs ([which bundle does a session fly?](../how-it-works/which-bundle-does-a-session-fly.md)).

We chose the branch over a deploy from GitHub Actions. A deploy uploads the whole site as one artifact each time, so keeping every old bundle would mean fetching them all back before each publish. A branch keeps them by doing nothing.

## At an address of ours

Every release fetches from `profiles.dualinput.app`, a subdomain of ours pointed at the Pages site. A core that's never updated fetches from the address it shipped with, for as long as anyone runs it, so the address has to outlive a move off Pages. It has already outlived one move: on 2026-12-06 the profiles and their `pages` branch moved from Dual Input's own repository to one of their own, [dual-input/profiles](https://github.com/dual-input/profiles), and no core noticed.

## What the site can hold

At most 1 GB, which is about 2,000 bundles of a made-up 500 KB. Ours will be larger than FS Copilot's, since they carry more, such as the seats. How fast they come:

- FS Copilot's profiles changed 75 times in 10 months, counted in the git history of our fork of it.
- A change to a module, a piece many profiles import, publishes every profile that imports it again, so ours will publish several times that.

That still leaves years. Nothing expires a bundle yet. Only an old pin needs an old bundle, so expiring the ones nothing can pin any more waits until the site nears 1 GB.

Pages was decided as part of decision 021: [why do profiles reach pilots apart from Dual Input's releases?](why-do-profiles-reach-pilots-apart-from-dual-inputs-releases.md) The branch and the address were decided with the profile builder, and numbered with it as decision 065: [why doesn't the core build bundles?](why-doesnt-the-core-build-bundles.md)
