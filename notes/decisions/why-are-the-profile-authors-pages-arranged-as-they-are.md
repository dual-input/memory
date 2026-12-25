---
title: Why are the profile authors' pages arranged as they are?
about: [docs, profile-extension]
date: 2026-12-16
rests_on: []
code: [docs/profile-authors/]
---

Each part serves a different moment in an author's work, in the order they get there: setting up, starting a profile, writing its entries, testing it, sending it in, and looking one thing up. A profile is the file that tells Dual Input what to sync in one aircraft, with an entry for each control, and people outside the project write most of them.

| Part of the sidebar | The author is | How it's read |
| --- | --- | --- |
| Getting started | setting up, once, up to a first entry that syncs | In order |
| Profile overview | starting a profile: the file, which aircraft it covers, and the shared entries it brings in | In order the first time |
| Entries | writing entries: how one reads and writes, how to find what to read, then a page for each field that changes how it syncs, and one of hard problems | In order the first time |
| Displays | syncing the aircraft's screens | When they get to it |
| Testing | checking that their entries sync | Again and again |
| Submitting | sending the profile to every pilot | Once it's ready |
| Reference | checking one thing in the middle of work | By looking it up |
| Use an AI tool, in no part | setting up an AI tool to help them | If they want one |

We settled this with the user between 2026-11-21 and 2026-12-14. [What did we keep out of each profile authors' page?](what-did-we-keep-out-of-each-profile-authors-page.md) has the calls for single pages.

## Why the parts are cut this way

- **How syncing works comes after Your first entry,** at the end of Getting started, because it explains what the author has just watched their entry do (user, 2026-12-07 and 2026-12-13).
- **Profile overview, Entries, and Displays were one part, Writing a profile.** Under a heading of its own, a page can be called Reading and writing with no need to say "entry" (user, 2026-12-13).
- **It's Entries, not "State entries",** though the block in the file is `state:`. That block also holds event entries, which pass on a press rather than keep a value (user, 2026-12-13).
- **Advanced techniques is one page under Entries,** not a part, because the sidebar is crowded enough (user, 2026-12-13).
- **Displays and Testing are parts with one page each.** Each way to sync a display gets a page as it comes. Testing isn't setting up, and between Displays and Submitting it makes the sidebar read write, test, submit, as the tiles on Overview do (user, 2026-12-13 and 2026-12-14).
- **Reference is last,** since it's the part nobody reads through.
- **A page about one field has two halves.** One catches the author's eye with something they can do, and the other says how it works (user, 2026-12-13).

## Why no page tours a whole profile

Most authors start with an empty file, for the aircraft they want to fly, and only the few who like to learn everything first would read another one from top to bottom (user, 2026-12-06). The pages already explain what the format can do, and Reference lists it, so a tour would say it all a third time (user, 2026-12-07). An early sample page that did walk through one read like a catalog.

## Where the examples come from

From the Cessna 172's profile and the modules it imports, because the aircraft comes with the sim and every author has it. The Baron 58P, which costs money, is used only where the Cessna has no case (user, 2026-12-06).

Since 2026-12-13 an example may also be made up, where a real one's quirks would hide the point (user). It still has to work exactly as the page says.

## They're also what AI tools read

An author's AI tool reads these pages to learn how a profile is written. [The MCP server](../how-it-works/what-can-an-ai-tool-do-through-the-mcp-server.md#what-the-ai-is-told), which connects the tool to Dual Input, points to them and carries no copy of its own. So Profile overview, Entries, and Reference have to be complete and exact, as well as quick to scan. A mistake there ends up in the profiles.

**Use an AI tool sits apart, after Reference,** so a newcomer working through the section isn't offered an AI before they know what they're doing (user, 2026-12-07). It's in no part, under a line in the sidebar where other pages apart can join it. Overview has a tile for it all the same, under "Let an AI tool help", and whether that stays is open.

## Why Reference covers one level of the format

The format grows in [levels](../how-it-works/what-is-a-level-of-the-profile-format.md), and a new release of Dual Input can add one. Reference describes the newest alone, with no menu to pick a version. If we ever took a field out, we'd change every profile that uses it as we did, so no author would need an older page (user, 2026-12-10).

It's a book to look things up in, and the user calls it a rulebook: each entry stands on its own, with what it does, how it's written, an example, and what to watch for. The sim's own variables, units, and events aren't in it. The sidebar links to Microsoft's lists of those (user, 2026-12-15). [Write the rest of the Reference](../items/write-the-rest-of-the-reference.md) has what's missing.

## The words these pages use

| We write | Not | Because |
| --- | --- | --- |
| variables and events | names | "Name" is our own word for them. Simmers and the SDK say variables and events (user, 2026-12-07) |
| instrument | gauge | It's what the sim's code calls one written in JavaScript, and what our `instrument()` does. The sim's `panel.cfg` calls them `htmlgauge`, and gauges in C++ are something else (user, 2026-12-07) |
| configuration | version | A version reads like an update's number, such as 1.0.3 (user, 2026-12-08). [What's in a profile](https://docs.dualinput.app/profile-authors/whats-in-a-profile) still says "every version of an aircraft" once |
| the link's own words, such as **Run** or **Showing all entries** | lens | VS Code calls the small links above a line lenses, and few readers know the word (user, 2026-12-08) |

The glossary was to get an entry for instrument that gives gauge as its other word. It has none yet.

## What has no page

- **The entry fields `name`, `notes`, and `variants`.** Every example shows `name`, and Notes and Variants cover the other two. A page for the fields left over was written and deleted once each field worth explaining had its own (user, 2026-12-13).
- **`seats`, `location`, and `deadband`,** which place the crew's figures. They wait for [the seat tool](../projects/seat-tool.md), since what an author writes for them is likely to change.
- **`pace`,** the time between a write's steps. Few authors need it, and one who does will be asking us why an entry doesn't work. The editor explains it on hover (user, 2026-12-13).
- **Each tool of the VS Code extension,** such as Run, the recorder, and the Sync log, beyond what Testing says of them (user, 2026-12-06).
- **[Coming from FS Copilot](../items/write-coming-from-fs-copilot.md),** which waited until the rest was written.

[Find variables and events](../items/write-find-variables-and-events.md) has its place in the sidebar, and says it's coming soon.
