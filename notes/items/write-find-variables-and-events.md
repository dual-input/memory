---
title: Write Find variables and events
about: [docs]
date: 2026-12-17
type: feature
status: later
project: profile-authors-docs
code: [docs/profile-authors/find-variables-and-events.mdx]
---

To sync a switch, a profile author needs the names the aircraft uses for it: the variable that holds its position, and the event that moves it. This page shows how to find them. It's in the Profile authors section of the docs, at `docs/profile-authors/find-variables-and-events.mdx`, and says only that it's coming soon.

It could wait because the first authors already know how to do this, and the few of them can ask us (user, 2026-12-09). So write it for the least experienced author, who has never done it. Someone who knows how won't open it.

The user and the agent agree a page's shape before it's written. What follows is where that stood on 2026-12-09, and all of it can change.

## Finding a control's variable and event

**The idea:** the aircraft already says what each control reads and does. [The Behaviors window](../../parts/sim/dev-mode.md#the-behaviors-window), in the sim's Developer Mode, shows it, and the live value in VS Code confirms the pick before the entry is written.

It follows one control in the Cessna 172, from the cockpit to its entry in the profile:

1. Open the Behaviors window and select the control.
2. **For `read:`,** take the variable that its code sets, or that its animation follows.
3. **For `write:`,** take its input event, or the events it fires.
4. **For `O()`,** which names a variable of one component of the cockpit, copy the component's path. This page has to teach that, because the page that did was deleted. Git still has it, as `docs/profile-authors/component-variables.mdx`.
5. Put the variable on a `read:` line and move the control. A value that never changes means the wrong variable, or a misspelled `L:`, which reads 0 with no error.

Some aircraft, such as the Baron 58P, ship their model's code as plain XML, so the same can be read in their files.

The sim's labels are in bold, as it shows them. The page needs a few pictures of the Behaviors window, which have to be taken by hand, and no tour of Developer Mode's other windows.

## Finding a value inside an instrument

A second section is for a control whose state no variable or event holds, because an instrument keeps it in its own code. The Cessna's ADF does that with its ANT/ADF mode, and its clock with what it shows. This is new even to experienced authors.

**The idea:** `instrument()` reads a value inside an instrument's code, and [the instrument inspector](../how-it-works/how-does-the-instrument-inspector-work.md), in our VS Code extension, shows an instrument's values live. You flip the control, see which value changes, and pick it.

1. **When you need it.**
2. **Finding it.** Open the inspector with "Pick from the cockpit", which shows above a `read:` line that holds an `instrument()`, or from the suggestions inside `instrument(`. Pick the instrument, which gets an outline in the sim. Flip the control, watch what changes, and click "Select value".
3. **What it wrote.** The instrument's name, or its full key where two share the name, and the path to the value.
4. **What can go wrong.** The value isn't there yet, which `.fallback()` covers. The path goes through a place in a list, such as `entries.12`, which can move. Or the value is among the common fields, which are hidden at first.

The example is the ADF's entry, as on Overview's tile, with the inspector's pictures drawn again for the Cessna. It says that `instrument()` only reads, so the write goes through an event. It leaves out how the inspector works inside, and the tool that gives an AI the same list.

## Open

- **How an author gets from a control to its place in the Behaviors window.** FS Copilot's wiki says to point at it and press Ctrl+G. We know only the window's list, so check in the sim.
- **What an AI tool needs to know about an aircraft,** which is the user's call (2026-12-14). The user wants AI tools told how to connect to the debugger of Coherent GT, the browser that draws the sim's instruments, and what it can do there; where an aircraft's files usually are; and that aircraft from the sim's Marketplace are encrypted. [The MCP server](../how-it-works/what-can-an-ai-tool-do-through-the-mcp-server.md#what-the-ai-is-told) links to the docs and holds none of their words, so this page could say it. Its `status` tool already gives the folder of the loaded aircraft's package. Use an AI tool stays vague about all this until then.

## Once it's written

- **Link to it from "Write one entry" in Your first entry,** for a reader whose aircraft doesn't have the beacon's names. "This entry works in most aircraft, so it may just work in yours too." ends there today.
- **Advanced techniques links here already,** under "Read it from the instrument", for how to find the path. So the second section has to answer that.
- **Give it new `sources`.** The placeholder lists a page of the old record, `record/learn/foundations/02-03-the-running-sim.md`, and [the site won't build](../decisions/why-do-the-docs-have-the-sections-they-do.md#how-a-page-keeps-up-with-the-code) once that's gone.
