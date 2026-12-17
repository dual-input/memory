# Dual Input's project memory

What we know about [Dual Input](https://github.com/dual-input/dualinput), the shared cockpit for Microsoft Flight Simulator 2024: how it works, why it's built this way, what we found out about the sim and its aircraft, what happened, and what's open.
It's for whoever works on Dual Input next, an agent or a person, who wants to know how something works or to find out months later why we built it.

It's made of small notes, each of which answers one question and always shows today's answer.

## Look something up

```sh
node memory.ts search why does a toggle wait
```

| Command | Answers |
| --- | --- |
| `search <words>` | Which notes answer this? `--kind` and `--part` narrow it |
| `part`, or `part <name>` | What parts are there, and what's known about one? |
| `file <path>` | Which notes are about this file of Dual Input's code? |
| `items` | What's open? `--state`, `--type`, `--part`, `--needs` |
| `sim` | What's waiting for someone in the sim? |
| `rests <note>` | What has to be looked at again if this turns out wrong? |
| `check` | What's wrong with the notes? |
| `serve` | All of it in a browser, on http://localhost:5195. `--lan` opens it to your phone and other PCs on your network |

From Dual Input's own repository, and from any worktree of it, it's `node tools/memory.ts <command>`.

A title is the answer, so a search often ends at the titles.
Where a note and the code disagree, the code is right, and the note needs fixing.

## The notes

**One note for one question.**
The title is the answer, as a full sentence with no period.
The file is named for the question, so a link survives the day the answer flips: `why-does-settling-take-30-seconds.md` still fits if it becomes 40.

**The text shows only what holds today.**
When the answer changes, rewrite it as if it had always been so, and move what it said before to `## History`, the last section, with the date it stopped holding and why.
Never put a correction on top of the old text.

```md
## History

- 2026-10-23: The rule had four parts. On every aircraft it gave 30s, its own floor, so three of the parts did nothing.
```

**Say a thing in one note, and link to it from the others.**
A second copy is the one nobody updates.
When an answer changes, the check lists the notes that link to it, so read those again.

**Nothing is deleted.**
An answer that falls away with nothing in its place keeps its note, with `dropped:` and the date in its header, and every list says so beside its title.

**Between the header and History, write what the answer needs:** three sentences, a table, a drawing.
There's no template and no length to aim for.

### Six kinds

| `kind` | What it is |
| --- | --- |
| `overview` | What a part is and what's in it. Keep it thin: name the pieces and link to them, since detail here goes stale first |
| `how it works` | How one piece works, checked against the code |
| `decision` | Why it's this way, and what it was chosen over |
| `finding` | What we learned, and how we know |
| `item` | Anything open, from a typo to a whole feature. A plan is a big item with smaller ones under it |
| `change` | What happened: one for each piece of work that landed, with why, and what to watch for if something breaks later. It's never rewritten |

### Where they go

A note goes in `notes/`, in no folder, so no link to it ever breaks.
Link to it as `[words](its-file.md)`.

A part goes in `parts/`, and its path is its name: `parts/sync/engine.md` is the part `sync/engine`, inside `sync`.
A part exists because that file does, so when a note is about something new, add its overview first.
Anyone can, but look at `part` before you do, since it may be there under another name.
The aircraft and the sim's own features are parts too.
Keep parts narrow, and split one whose notes have become a pile.

### The header

```yaml
---
title: An aircraft counts as settled after a plain 30s, since every aircraft we measured was done by then
kind: decision
about: [sync/catch-up, sim/loading]
date: 2026-10-23
rests_on: [how-long-does-an-aircraft-restore-its-switches]
---
```

| Field | On | Says |
| --- | --- | --- |
| `title` | all | The answer. Put it in double quotes if it has `: ` in it or starts with a backtick |
| `kind` | all | One of the six |
| `about` | all but overviews | The narrowest parts it's about |
| `date` | all | The day the answer last changed |
| `code` | any | The files or folders of Dual Input's code it explains, from that repository's root. An agent that opens one of them is shown this note's title |
| `name` | overview | What people call the part |
| `also` | overview | Its other names, which search knows too |
| `replaces` | overview | The files of Dual Input's old `record/` this part took the place of. An agent that opens one is sent here |
| `evidence` | finding | `measured`, `read in files`, `documented`, or `unverified` |
| `seen_on` | finding | The version of the sim, and of the aircraft, it was seen on |
| `rests_on` | decision | The findings behind it, or `[]` |
| `type` | item | `feature`, `bug`, `upkeep`, `question`, or `check` |
| `state` | item | `new`, `later`, `next`, `now`, `done`, or `dropped` |
| `part_of` | item | The bigger item it belongs to |
| `needs` | item | What it waits for: `sim`, `crew`, or another item |
| `led_to` | item | What came of it, once it's done |
| `roadmap` | item | A line for pilots. Without one, the item never shows in public |
| `commits` | change | Its commits in Dual Input's repository |
| `dropped` | any but items and changes | The day it was dropped with nothing in its place |

File anything open as a `new` item.
Moving it on from there is the user's call: the person who runs the project decides what gets built and when.

## When to write

- **A decision, a finding, or an item:** as it happens.
- **A how-it-works note, an overview, and the change note:** by whoever wrote the code, as it lands. Before you finish, look up the files you changed with `file`, and fix every note your change made wrong.

If you contribute from outside, send the notes as a second pull request here, and link the two.

## How to write

- Use plain words, and write so it can be read once, at speed, by someone who wasn't there.
- Say what you know firsthand apart from what you don't. `evidence` covers the finding's title, so mark anything in the text that's weaker, as "(unverified)" or "(arithmetic)".
- Never invent a name, a number, a version, or a path. Say you don't know, and file a check.
- Record a decision with who made it and when where that matters, as "(user, 2026-11-17)".
- Everything here is public: no personal details, no home folder paths, and nothing from decompiled code or private files.

## The check

`node memory.ts check` runs on the notes you commit, through a Git hook.
It knows every rule above that a program can: a name or a link to nothing, a code path that isn't there, a title that changed with no line in History, a change that was rewritten, and a note that's gone.

To set this up on a new PC, clone it beside Dual Input's checkout:

```sh
git clone -c core.hooksPath=.githooks https://github.com/dual-input/memory dualinput-memory
```

It needs Node 22.18 or newer, and nothing to install.
