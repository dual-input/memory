---
title: Write Find variables and events
kind: item
about: [docs]
date: 2026-12-17
type: feature
status: later
project: profile-authors-docs
code: [docs/profile-authors/find-variables-and-events.mdx]
---

To sync a switch, a profile author needs the names the aircraft uses for it: the variable that holds its position, and the event that moves it. This page shows how to find them. It's in the Profile authors section of the docs, at `docs/profile-authors/find-variables-and-events.mdx`, and says only that it's coming soon. It could wait because the first authors already know how to do this, so write it for someone who has never done it.

The plan so far is to follow one control in the Cessna 172 from the cockpit to its entry in the profile. The Behaviors window in the sim's Developer Mode shows what the control reads and does, and the live value the profile extension shows in VS Code confirms it's the right variable. A second section covers the extension's instrument inspector, for values that only a cockpit display holds. The pictures of the sim have to be taken by hand. The page also has to show how to find the path of a control's component, which `O()` needs, since we deleted the page that covered it. Git still has that one, as `docs/profile-authors/component-variables.mdx`.

Two things are open. One is how an author gets from a control to its place in the Behaviors window: FS Copilot's wiki says to point at it and press Ctrl+G, which needs checking in the sim. The other is the user's call: whether the page also covers what an AI tool needs to know about an aircraft's files, such as where they are.

The user and the agent agree a page's shape before it's written. The decisions so far are in `record/areas/docs/profile-authors-outline.md`, under "Find variables and events". Once the page is written, link to it from "Write one entry" in Your first entry.
