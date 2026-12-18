---
title: Does GitHub Pages answer a repeat fetch with a 304?
about: [profiles/publishing]
date: 2026-12-18
evidence: measured
seen_on: [GitHub Pages, 2026-10-16]
code: [src/platform/profile-loader/src/cache.rs, tools/bench/profiles.ts]
---

Yes. Asked again for a file it hasn't changed, with the validator it gave the first time, GitHub Pages answered "304 Not Modified" with no body. That matters because every pilot's Dual Input fetches the profiles' index from Pages each time it starts, so a start with nothing new published should cost one answer of headers.

## What was measured

Probe p01, on 2026-10-16, fetched two Pages sites, GitHub's own and an organization's, asking for gzip. It then fetched each again with each validator the first answer gave, `If-None-Match` with its ETag and `If-Modified-Since` with its date, and once more without asking for gzip.

| Site | First fetch, gzip asked | `If-None-Match` | `If-Modified-Since` | No gzip asked |
| --- | --- | --- | --- | --- |
| `pages.github.com` | 200, 3,844 bytes, ETag `W/"689c7eef-386e"` | 304, 0 bytes | 304, 0 bytes | 200, 14,446 bytes, ETag `"689c7eee-386e"` |
| `jekyll.github.io/minima/` | 200, 3,319 bytes, ETag `W/"68330611-25c7"` | 304, 0 bytes | 304, 0 bytes | 200, 9,671 bytes, ETag `"68330611-25c7"` |

Every answer carried `Cache-Control: max-age=600`. Pages compressed an answer only when asked to, and gave the compressed one a weak ETag, `W/…`, and the plain one a strong ETag.

The probe is `experiments/areas/profiles/p01-pages-conditional.mjs`, and its output is `experiments/areas/profiles/results/p01-pages-conditional-2026-10-16-18-36-43.txt`. Run it again with `node experiments/areas/profiles/p01-pages-conditional.mjs`. It needs no sim.

## What it means for a core's start

The core keeps the index and its ETag in its cache, and at each start fetches `index.json` from `profiles.dualinput.app` with that ETag as `If-None-Match` (`cache.rs`). A 304 changes nothing, and the core then fetches only the bundles its cache lacks, which is none when nothing new was published ([how a core gets the published profiles](../how-it-works/how-does-a-core-get-the-published-profiles.md)).

The core sends the ETag only with the index it came with, and only when that index names people. Dual Input 0.5.0 and older kept a copy of the index without the fields they didn't know, so an updated core fetches that copy again whole once ([what the profiles' index lists](../how-it-works/what-does-the-profiles-index-list.md)). No published index names people until a release whose builder counts credits has published, so until then a core built from today's code fetches the whole index at every start.

Stage 10's bench run, on 2026-10-24, saw a core's second start fetch only `index.json`, answered with a 304 and no body. That answer came from the bench's own stand-in for the site, in `tools/bench/profiles.ts`, which answers a matching `If-None-Match` with a 304 by design. It shows the core sends the ETag and handles the 304, not that Pages does.

## What's still unverified

- **Whether `profiles.dualinput.app` answers its own `index.json` the same way.** p01 fetched other sites' HTML pages, and nobody has measured our site. The core's fetches most likely don't ask for gzip: its HTTP client, `reqwest`, is built with its default features off in `src/apps/core/Cargo.toml`, and nothing in our code asks for compression. If so, it gets the plain answer and its strong ETag, while p01 only sent back the compressed answer's weak ETag. Fetching `https://profiles.dualinput.app/index.json` twice with no `Accept-Encoding`, the second time with the first answer's ETag, would settle both.
- **How long a cache serves the old index after a publish.** Up to 10 minutes, on top of the time Pages takes to serve a push, is our inference from `max-age=600`, not something we measured. Fetching the index every minute through a publish would show it.
