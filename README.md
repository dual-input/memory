# Dual Input's project memory

A repository of knowledge on [Dual Input](https://github.com/dual-input/dualinput), constantly kept up to date by AI agents.
It contains information about Dual Input and its systems, research results, a log of how it's built, open items, projects being worked on, and more.

For humans, a web interface is available at [memory.dualinput.app](https://memory.dualinput.app).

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
| `items` | What's open? `--status`, `--type`, `--part`, `--project`, and `--needs sim` for what waits for someone in the sim |
| `projects` | What bigger work is there, and how far is each? |
| `rests <note>` | What has to be looked at again if this turns out wrong? |
| `check` | What's wrong with the notes? |
| `serve` | All of it in a browser, as it is on your PC right now, on http://localhost:5195. `--lan` opens it to your phone and other PCs on your network |

From Dual Input's own repository, and from any worktree of it, it's `node tools/memory.ts <command>`.

Most titles are questions, and each lookup shows the answer below them, so a search often ends there.
Where a note and the code disagree, the code is right, and the note needs fixing.

## The notes

**One note for one question.**
The title is the question, and the first sentence of the text answers it, since lists show the two together.
An item, a project, or a change has a short name instead, as an issue's is: `Catch-up crawls when writes don't land`, `Does a reloaded panel keep its name?`, or `Entries can have a tolerance`.
Its text starts with what the name leaves out.
The file is named for the question too, so a link survives the day the answer flips.

**The text shows only what holds today.**
When the answer changes, rewrite it as if it had always been so, move `date` to today, and put what it said before in `## History`, the last section, with the date it stopped holding and why.
Never put a correction on top of the old text.

```md
## History

- 2026-10-23: The rule had four parts. On every aircraft it gave 30s, its own floor, so three of the parts did nothing.
```

**Say a thing in one note, and link to it from the others.**
A second copy is the one nobody updates.
When an answer changes, the check lists the notes that link to it, so read those again.

**Nothing is deleted, unless it's taken back the day it was written.**
An answer that falls away with nothing in its place keeps its note, with `dropped:` and the date in its header, and every list says so beside its title, so whoever has the same idea later finds it was tried.
A note taken back the day it was written never stood as an answer, so delete it, and whatever links to it, rather than drop it.
Where why it was taken back matters, say it in the note the work goes on in.

**Between the header and History, write what the answer needs.**
There's no template and no length to aim for.

### Seven kinds

| Kind | Folder | What it is |
| --- | --- | --- |
| overview | `parts/` | What a part is and what's in it. Its first paragraph, a sentence or two, says what the part is to someone who only met its name: its page shows that in a box, and lists show the first sentence. Keep the rest thin: name the pieces and link to them, since detail here goes stale first |
| how it works | `notes/how-it-works/` | How one piece works, checked against the code |
| decision | `notes/decisions/` | Why it's this way, and what it was chosen over |
| finding | `notes/findings/` | What we learned, and how we know |
| project | `notes/projects/` | Work that takes several items and then ends: what it's for, and what's true once it's done. Its items name it, and its page counts them and lists what came of them, so nothing in it has to be kept up |
| item | `notes/items/` | Anything open, from a typo to a feature |
| change | `notes/changes/` | What happened: one for each change someone would notice on its own, a feature or a fix, with why, and what to watch for if something breaks later. Two that land together are two changes, since each is a line in a release's notes, and a feature built over several commits is one. It's never rewritten |

### Where they go

A note goes in its kind's folder, which is what says its kind, since a note almost never becomes another one.
Its file's name is its name wherever another note's header refers to it, so no two notes share one.
Link to it by its path, as `[words](../findings/its-file.md)`, or `[words](its-file.md)` in the same folder.

A part goes in `parts/`, and its path is its name: `parts/sync/engine.md` is the part `sync/engine`, inside `sync`.
A part exists because that file does, so when a note is about something new, add its overview first.
Anyone can, but look at `part` before you do, since it may be there under another name.
Its folder decides the heading it's listed under: what Dual Input does goes at the top of `parts/`, how it's built in `parts/architecture/`, and the sim's own features and the aircraft, which are parts too, in `parts/sim/` and `parts/aircraft/`.
Keep parts narrow, and split one whose notes have become a pile.

### The header

```yaml
---
title: Why does settling take 30 seconds?
about: [sync/catch-up, sim/loading]
date: 2026-10-23
rests_on: [how-long-does-an-aircraft-restore-its-switches]
---
```

| Field | On | Says |
| --- | --- | --- |
| `title` | all but overviews | The question, or the short name of an item, a project, or a change. Put it in double quotes if it has `: ` in it or starts with a backtick |
| `about` | all but overviews | The narrowest parts it's about |
| `date` | all | The day the answer last changed, or for an item or a project, its status |
| `code` | any | The files or folders of Dual Input's code it explains, from that repository's root. An agent that opens one of them is shown this note's question and answer |
| `name` | overview | What people call the part |
| `also` | overview | Its other names, and the words for what's in it, which search finds it by |
| `evidence` | finding | `measured`, `read in files`, `documented`, or `unverified` |
| `seen_on` | finding | The version of the sim, and of the aircraft, it was seen on |
| `rests_on` | decision | The findings behind it, or `[]` |
| `type` | item | `feature`, `bug`, `upkeep`, `question`, or `test` |
| `status` | item, project | `new`, `later`, `next`, `now`, `done`, or `dropped` |
| `minor` | item | `true` when no pilot would miss it if it were never done. It's about the item alone, not its place in a queue, so it stays right as other items come and go |
| `project` | item | The project it belongs to, if any. A part says where the work is, and a project what it's for |
| `needs` | item | What it waits for: another item, or `sim`, for anything that takes someone in the sim, alone or with a second pilot on another PC. The text says what to try and with what |
| `led_to` | item | What came of it, once it's done |
| `roadmap` | item | A line for pilots. Without one, the item never shows in public |
| `commits` | change | Its commits in Dual Input's repository. The release it went out in comes from them, so nothing marks it as released |
| `for` | change | Who would notice it: `pilots`, `profile authors`, or both. Leave it out when neither would, such as for a refactor, a test, or our servers' insides. A release's page lists its changes by it, as its release notes |
| `dropped` | any but items and changes | The day it was dropped with nothing in its place |

File anything open as a `new` item.
The user, who runs the project, decides what gets built and when: `later` for not yet, `next` for picked, and `now` while someone's on it.
Move an item on when they say so, and close it once its work has landed, since they read the list to choose what's next.

## When to write

- **A decision, a finding, or an item:** as it happens.
- **A how-it-works note, an overview, and the change note:** by whoever wrote the code, as it lands. Before you finish, look up the files you changed with `file`, and fix every note your change made wrong.

If you contribute from outside, send the notes as a second pull request here, and link the two.

For many notes at once, `node memory.ts write <folder>` has fresh agents write them, through Claude Code, and others check them, through Antigravity CLI.
How to use it is at the top of `src/write.ts`.

## Who reads the notes

Developers and AI agents read these notes in the middle of a task, and have to be able to trust them.

Other people follow along too, technical or not: some are new to Dual Input, and some already fly with it and look in to see how it's coming along.
They know what Dual Input is, since the memory's front page says it, but not its parts or its words, and should be able to follow a note from its first sentence.

Everything here is public: no personal details, no home folder paths, and nothing from our private record.

## The old record

Before this memory, we kept what we knew in `record/`, a folder of long pages in Dual Input's repository. Its last pages went on 2026-12-25. [As a whole, it's in commit 80360104](https://github.com/dual-input/dualinput/tree/80360104/record), as it was on 2026-12-17.

Some notes link to a page there, and comments in Dual Input's `experiments/` name many. Don't take a page for what holds now: search the notes for that.

## The check

`node memory.ts check` runs on the notes you commit, through a Git hook.
It knows every rule above that a program can: a name or a link to nothing, a code path that isn't there, a `date` that moved with no line in History, a change that was rewritten, and a note that's gone, unless it was taken back the day it was written.

To set this up on a new PC, clone it beside Dual Input's checkout:

```sh
git clone -c core.hooksPath=.githooks https://github.com/dual-input/memory dualinput-memory
```

The lookups and the check need Node 22.18 or newer, and nothing to install.
The browser needs its packages once, with `npm install`.

A push to `main` puts the notes on memory.dualinput.app (`.github/workflows/deploy.yml`).
AI tools read them there as plain text: [llms.txt](https://memory.dualinput.app/llms.txt) lists the parts, and each part's page lists its notes.
Each deploy makes both lists from the notes, so there's nothing to update by hand (`browser/plain-text.ts`).
It also reads, from Dual Input's history, what each change's commits did to the code, which the Changes page shows beside the change (`browser/commits.ts`).
And from the memory's own history, it reads what each commit did to the notes, which the Activity page lists day by day: what's new, which answers changed and what they said before, which items moved on, and what was dropped (`browser/notes-history.ts`).
It tells a changed answer by its new line in History, and a dropped note by `dropped:` or its status, and leaves out a note that was taken back the day it was written.
It lists a new note under its own `date`, so one written later goes under the day it's about.
