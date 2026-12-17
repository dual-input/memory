---
title: Try docs pages without the writing guidelines
kind: item
about: [docs]
date: 2026-12-17
type: question
status: next
project: profile-authors-docs
code: [.claude/rules/docs-writing.md]
---

We want to see whether an agent writes a better docs page when it's told only who reads the page, and not how to write. Today's Profile authors pages were written with the user, a page at a time, under a long writing guide, `.claude/rules/docs-writing.md`. When this memory's notes were written, agents told only who reads them wrote clearer openings than agents given writing rules. They also got more facts wrong, so separate agents checked every claim.

To try it, pick a page we already have in `docs/profile-authors/`. Give a fresh agent its readers and its sources, without the guide or the current page, and have a separate agent check each claim against the code. Then show the user the new page beside the one we have, and decide from there.

The pages' words are the user's call, so no page changes before they've seen both. That includes whether agents draft these pages at all: on 2026-12-06 we decided they don't, because judging a draft took the user as long as the page itself, and the draft's shape kept pulling them back while they weighed other ways to arrange it.
