// The memory as plain text, for AI tools, which can't run the browser's page. llms.txt is the index: every
// part, with its first sentence. A part's page adds a list of its notes to what it says, and a note is its
// own file. An AI opens the index and follows the parts it needs, so what it reads grows with how deep it
// goes, and not with how much the memory holds.
//
// Both lists are made here from the notes, at each build. Neither is in the repository, so neither can fall
// behind it.

import { byStatus, OURS, OUTSIDE, tops } from "../src/find.ts"
import { isDropped, isOpen, Memory, newest, type Note, parse, text } from "../src/notes.ts"

interface File {
  file: string
  source: string
}

const ABOUT = `# Dual Input's project memory

> A repository of knowledge on Dual Input, constantly kept up to date by AI agents.

These are the parts of Dual Input and of what it works with, each with the parts inside it. Open a part to read what it is and to see every note about it. A note answers one question, with how we know the answer and what nobody has checked yet.

Where a note and [the code](https://github.com/dual-input/dualinput) disagree, the code is right.`

const LISTS: { name: string; of: (note: Note) => boolean }[] = [
  { name: "How it works", of: (note) => note.kind === "how it works" },
  { name: "Why it's this way", of: (note) => note.kind === "decision" },
  { name: "What we found out", of: (note) => note.kind === "finding" },
  { name: "What's still open", of: (note) => note.kind === "item" && isOpen(note) },
]

/** Every file the website has for AI tools. */
export function plainText(files: File[]): File[] {
  const memory = new Memory(files.map(({ file, source }) => parse(file, source)))
  return [{ file: "llms.txt", source: index(memory) }, ...files.map(({ file, source }) => ({ file, source: file.startsWith("parts/") ? source.trimEnd() + notesOf(memory, memory.at(file)!) : source }))]
}

function index(memory: Memory): string {
  const lines = (parts: Note[], depth = 0): string[] => parts.flatMap((part) => [`${"  ".repeat(depth)}${named(part)}`, ...lines(memory.below(part.name), depth + 1)])
  return `${ABOUT}\n\n## ${OURS}\n\n${lines(tops(memory, false)).join("\n")}\n\n## ${OUTSIDE}\n\n${lines(tops(memory, true)).join("\n")}\n`
}

/** The lists at the end of a part's page: the parts inside it, and every note about it that holds today. */
function notesOf(memory: Memory, part: Note): string {
  const about = [...memory.notes.values()].filter((note) => note.about.includes(part.name) && !isDropped(note))
  const lists = LISTS.map(({ name, of }) => ({ name, lines: about.filter(of).sort(name === "What's still open" ? byStatus : newest).map((note) => `- [${note.title}](/${note.file})`) }))
  return [{ name: "The parts inside it", lines: memory.below(part.name).map(named) }, ...lists]
    .filter(({ lines }) => lines.length > 0)
    .map(({ name, lines }) => `\n\n## ${name}\n\n${lines.join("\n")}`)
    .join("") + "\n"
}

const named = (part: Note) => `- [${text(part.header["name"])}](/${part.file}): ${part.title}`
