---
title: How does a core get the published profiles?
about: [profiles/loader]
date: 2026-12-18
code: [src/platform/profile-loader/src/cache.rs, src/platform/profile-loader/src/lib.rs]
---

Each time it starts, it fetches them into a cache on the pilot's PC. First it fetches the profiles' index, then each bundle the index gives its level that the cache doesn't hold yet. The core is Dual Input's program on each pilot's PC, and it starts with every run of the sim, so a bundle published today reaches a pilot the next time they start the sim.

A bundle is a profile ready to fly, in one file named by the SHA-256 hash of its bytes ([what a bundle holds](what-does-a-bundle-hold.md)). The index, `index.json`, lists for each profile the bundle that each level of the format takes ([what the index lists](what-does-the-profiles-index-list.md)). A core takes the newest bundle at or below its own level ([levels](what-is-a-level-of-the-profile-format.md)).

Every load reads from disk, from the cache or the [local folder](what-is-the-local-folder.md), never from the network. So a load never waits on the network, and a core that's offline flies on what it has. [Why do profiles reach pilots apart from Dual Input's releases?](../decisions/why-do-profiles-reach-pilots-apart-from-dual-inputs-releases.md) explains why the core fetches at each start rather than when an aircraft loads.

## At each start

1. The core fetches `index.json` from `https://profiles.dualinput.app`, sending the ETag it kept from the last answer as `If-None-Match`. A 304 changes nothing, so a start with nothing new published costs one answer of headers ([does GitHub Pages answer a repeat fetch with a 304?](../findings/does-github-pages-answer-a-repeat-fetch-with-a-304.md)). A 200 replaces the cached index.
2. It lists the cache's folder. Then, for each profile, it fetches `bundles/<hash>.yaml` for the bundle the index gives this core's level, unless the cache already holds it.
3. It hashes each bundle's bytes as they arrive. A bundle whose hash doesn't match the name it was fetched by isn't kept.
4. Once all of these finish, a start with no session deletes the bundles nothing needs any more (below).

Each fetch runs as a job. The core handles one input at a time on its loop, and anything that waits on the disk or the network runs beside the loop as a job, whose result comes back as an input. So nothing waits on the fetches. A session that starts before they finish pins its bundle once they do ([which bundle does a session fly?](which-bundle-does-a-session-fly.md)).

## When a fetch fails

- **A fetch that failed at start** is tried again at the next Host or Join, when a session starts. This covers the index and any bundle the start was fetching. Stage 10's code review, on 2026-10-24, found that such a fetch was never tried again, so a pilot who was offline when the sim started flew with "No profile for this aircraft" until the core restarted.
- **A fetch of the bundle a session pins** that failed is tried again each time this pilot enters the flight. Until then, the match check shows that this PC couldn't download the profile ([what does the match check say about the profile?](what-does-the-match-check-say-about-the-profile.md)).
- **Offline**, the core uses its cache. A session in an aircraft whose bundle the cache lacks loads nothing on that PC until a fetch gets the bundle.

## The cache

The cache is the folder `profiles\` in the core's data folder, `%APPDATA%\DualInput\`. It holds:

- `index.json`, the index's bytes exactly as the site sent them, and `index.etag`, its ETag;
- `bundles\<hash>.yaml`, one file for each bundle it holds.

How the loader keeps it:

- **Every file is written whole.** The core writes each one under another name beside it, then renames that over the real name. So a crash leaves no half-written bundle under a hash.
- **The ETag never goes out with another index.** It's written only after the index is, and sent only with the index it came with. Stage 10's code review found that the ETag could go out with an index that had never loaded.
- **The ETag goes out only when the kept index names people.** Since 2026-12-16 the index credits who wrote each profile. Dual Input 0.5.0 and older kept the index by writing back only the fields they knew. An updated core sending that copy's ETag would get a 304, and keep a copy without the credits until the next publish. So the core now keeps the bytes as the site sent them, and fetches an index that names nobody again in full. Until a published index names people, that means a full fetch at every start ([the finding](../findings/does-github-pages-answer-a-repeat-fetch-with-a-304.md)).
- **A bundle whose bytes don't match its name is deleted and fetched again.** This applies to one found as it loads ([how does a core load the session's profile?](how-does-a-core-load-the-sessions-profile.md)). The new fetch waits for the delete to finish, since the edge runs jobs side by side, and the new file's write could otherwise land before the delete.
- **A start with no session cleans up.** Nothing else deletes a bundle that's no longer used, so without this, each one a publish replaces would stay on the pilot's PC for good. At a start with no session file, once the start's fetches have finished, and if no session is held by then, the loader deletes every cached bundle that isn't the one the index gives this core's level for some profile. That includes a bundle a newer publish replaced, a dropped profile's bundles, and the local bundles a [test session](how-does-a-test-session-reload-the-profile.md) kept. A core that restarted mid-session finds its session file and goes back into the session. That session may still pin an older bundle, so such a start deletes nothing. Nor does a start whose fetch failed.

## Pointing a core at another site

The development setting `profiles.site` names the site a core fetches from, and the release's own when it's empty. The bench points each of its cores at its own stand-in site, which serves what the builder's `publish` lays out from the test profiles in the tree. A bench core given no site fetches from a closed port on the same PC, so no bench core reaches the internet.

The release's address is `SITE_URL` in `lib.rs`, and `PROFILES_SITE` in `src/docs-site/lib/paths.ts` names the same site, so change both together. The address is a subdomain of ours, not GitHub's, so that it outlives a move off Pages ([how is a profile published?](how-is-a-profile-published.md)).

## Compared with FS Copilot

FS Copilot's app downloads every profile at once, as one zip from its own server. A failed download is tried again after 2s, with the wait doubling up to 10s. It offers a profile whose date on its server is newer than the pilot's copy, for the pilot to download by hand. Dual Input fetches only the bundles a core lacks, by hash, and never asks the pilot.
