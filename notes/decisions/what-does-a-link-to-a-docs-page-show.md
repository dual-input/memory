---
title: What does a link to a docs page show?
about: [docs]
date: 2026-11-29
rests_on: []
code: [src/docs-site/app, src/docs-site/lib/site.ts]
---

The page's title and its one-sentence description, with Dual Input's icon small beside them. This is the preview that a chat app or a social site draws when someone pastes a link to docs.dualinput.app (user, 2026-11-29). For example, a link to Who flies gives them:

```text
Dual Input Docs · Pilots
Who flies
Whoever wants to fly takes control, by holding a button in the EFB app or pressing a key they've bound.
```

The first line is the docs' name and the section that the page is in, or the name alone for a page in no section, such as the glossary. The apps' sky blue goes along as the color for the preview's edge.

The docs' home page is the exception. It shows the same large picture as a link to our GitHub repository.

## Why the words and not a picture

Someone who pastes a link to a page is usually answering a question. The description is [written as the page's gist](how-do-we-write-a-docs-page.md), so the preview often answers it before anyone clicks. We passed over two others:

- **The repository's large picture on every page.** It pushes the description down, and says nothing about the page.
- **A picture drawn for each page, with its title on it.** It would repeat the words right above it. It may be worth doing later if links on X matter to us, where a small picture looks lost.

## Why "Dual Input Docs"

A browser tab and a search result read "Who flies | Dual Input Docs", so you can tell a docs page from the homepage that dualinput.app will have one day. In the site's own sidebar it's only "Dual Input", beside the icon.

## What we haven't checked

How Discord and the others really draw it. Each decides that for itself, and we've only set what they're given (from the code).

## In the code

In `src/docs-site/`, `generateMetadata` in the page template, `app/(docs)/[[...slug]]/page.tsx`, sets the preview, `app/layout.tsx` the color, and `lib/site.ts` holds the name.
