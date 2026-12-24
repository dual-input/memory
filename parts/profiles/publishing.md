---
name: Publishing
also: [publish, profiles.dualinput.app, profiles' site, Pages site, GitHub Pages, pages branch, index.json, index, level, LEVEL, released level, builder.txt, sources.json, the profiles' CI]
date: 2026-12-18
code: [tools/profile-builder/src/publish.rs, src/engines/profile-engine/src/index.rs, src/engines/profile-engine/src/levels.rs, src/engines/profile-engine/levels, tools/lib/levels.ts]
---

Publishing is how a profile gets from the profiles' repository to every pilot. On each change, the repository's CI builds every profile into a [bundle](bundles.md) and adds it to our site, profiles.dualinput.app, where each pilot's Dual Input finds it the next time it starts.

The site is the GitHub Pages site of [dual-input/profiles](https://github.com/dual-input/profiles), served from its `pages` branch: every bundle ever published, under its hash, and an index of the ones each release should take. A profile's level says which releases can read it.

## How it works

- [How is a profile published?](../../notes/how-it-works/how-is-a-profile-published.md) What CI does on each push, and each hour.
- [What does the profiles' index list?](../../notes/how-it-works/what-does-the-profiles-index-list.md) The one file every core fetches at its start.
- [What is a level of the profile format?](../../notes/how-it-works/what-is-a-level-of-the-profile-format.md) How a bundle's level is worked out, and when a level is frozen.
- [When can a live profile use what a new release adds?](../../notes/how-it-works/when-can-a-live-profile-use-what-a-new-release-adds.md) And what an older release does with it.
- [Does GitHub Pages answer a repeat fetch with a 304?](../../notes/findings/does-github-pages-answer-a-repeat-fetch-with-a-304.md) Why a start with nothing new costs almost nothing.

## Why it's this way

- [Why do profiles reach pilots apart from Dual Input's releases?](../../notes/decisions/why-do-profiles-reach-pilots-apart-from-dual-inputs-releases.md)
- [Why are profiles published on GitHub Pages?](../../notes/decisions/why-are-profiles-published-on-github-pages.md)
- [Why are published profiles not signed?](../../notes/decisions/why-are-published-profiles-not-signed.md)
- [Why does a profile carry no version?](../../notes/decisions/why-does-a-profile-carry-no-version.md)

Authors [submit their changes](submitting.md) through the [profile extension](../profile-extension.md), and the docs say what they see, in [Submit your profile](https://docs.dualinput.app/profile-authors/submit-your-profile). What happens on a pilot's PC after publishing is the [profile loader](loader.md)'s.
