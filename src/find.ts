// The lookups: search, the notes that name a file, what's under a part, the items, and what rests on
// a finding. Each answers with titles, since a title is the answer and most questions end there.

import { names } from "./code.ts"
import { isDropped, isOpen, KINDS, list, marked, type Memory, named, newest, type Note, text } from "./notes.ts"

/** Two lines a note: its kind and answer, then its file, with the date the answer last changed. */
export function line(note: Note, more = ""): string {
  return `${note.kind.padEnd(12)}  ${marked(note)}\n${" ".repeat(14)}${note.file}  ${note.date}${more}`
}

export function grouped(notes: Note[]): string {
  return KINDS.map((kind) => notes.filter((n) => n.kind === kind).sort(newest))
    .filter((group) => group.length > 0)
    .map((group) => group.map((note) => line(note)).join("\n"))
    .join("\n\n")
}

const SMALL = new Set("a an and are as at be by can do does did for from has have how i if in is it its of on or so that the then there this to was what when where which who why will with".split(" "))

/** The words of a text as search compares them, so `writes`, `writing`, and `write` are one word. */
export function words(source: string): string[] {
  return (source.toLowerCase().match(/[a-z0-9]+/g) ?? [])
    .filter((word) => !SMALL.has(word))
    .map((word) => {
      const stem = word.length > 4 ? word.replace(/(?:ings?|ed|es|s|e)$/, "") : word.replace(/(?<=..)s$/, "")
      return stem.length > 2 ? stem.replace(/([b-df-hj-np-tv-z])\1$/, "$1") : word
    })
}

/**
 * Ranks notes for a question. A word counts for more in a title, a file name, or a part's other names
 * than in the text, and for more when few notes hold it.
 */
export function search(memory: Memory, query: string, pick: (note: Note) => boolean = () => true): Note[] {
  const wanted = [...new Set(words(query))]
  if (wanted.length === 0) return []
  const all = memory.all()
  const scored = all.map((note) => {
    const weights = new Map<string, number>()
    const add = (source: string, weight: number) => {
      for (const word of words(source)) weights.set(word, (weights.get(word) ?? 0) + weight)
    }
    add(note.title, 8)
    add(note.name, 6)
    for (const name of note.isPart ? [note.name] : note.about) add([name, text(memory.parts.get(name)?.header["name"]), ...list(memory.parts.get(name)?.header["also"])].join(" "), note.isPart ? 8 : 2)
    add(note.body, 1)
    add(note.code.join(" "), 1)
    add(list(note.header["commits"]).join(" "), 8)
    add(note.history.map((entry) => entry.text).join(" "), 0.5)
    return { note, weights }
  })
  const rarity = wanted.map((word) => {
    const holding = scored.filter(({ weights }) => weights.has(word)).length
    return Math.log(1 + all.length / (holding + 0.5))
  })
  return scored
    .filter(({ note }) => pick(note))
    .map(({ note, weights }) => {
      const hits = wanted.map((word, i) => {
        const weight = weights.get(word) ?? 0
        return (rarity[i] ?? 0) * (weight / (weight + 5))
      })
      const held = hits.filter((hit) => hit > 0).length / wanted.length
      return { note, score: hits.reduce((sum, hit) => sum + hit, 0) * (0.5 + held / 2) * (isDropped(note) ? 0.5 : 1) }
    })
    .filter(({ score }) => score > 0)
    .sort((x, y) => y.score - x.score)
    .map(({ note }) => note)
}

/** The notes whose `code` names a file, what explains it first and what happened to it last. */
export function forFile(memory: Memory, rel: string): Note[] {
  return memory
    .all()
    .filter((note) => note.code.some((entry) => names(entry, rel)))
    .filter((note) => note.kind !== "item" || isOpen(note))
    .sort((x, y) => (KINDS as readonly string[]).indexOf(x.kind) - (KINDS as readonly string[]).indexOf(y.kind) || newest(x, y))
}

export interface ItemFilter {
  state?: string
  type?: string
  needs?: string
  part?: string
}

/** Open items unless a state is asked for, the user's order of states first. */
export function items(memory: Memory, filter: ItemFilter): Note[] {
  const order = ["now", "next", "new", "later", "done", "dropped"]
  return [...memory.notes.values()]
    .filter((note) => note.kind === "item")
    .filter((note) => (filter.state ? text(note.header["state"]) === filter.state : isOpen(note)))
    .filter((note) => !filter.type || text(note.header["type"]) === filter.type)
    .filter((note) => !filter.needs || list(note.header["needs"]).includes(filter.needs))
    .filter((note) => !filter.part || note.about.some((name) => name === filter.part || name.startsWith(`${filter.part}/`)))
    .sort((x, y) => order.indexOf(text(x.header["state"])) - order.indexOf(text(y.header["state"])) || newest(x, y))
}

/** What to look at again when `note` turns out wrong: what names it in a header, and what its text links. */
export function resting(memory: Memory, note: Note): { rests: Note[]; links: Note[] } {
  const mentions = memory.mentions(note).sort(newest)
  return { rests: mentions.filter((other) => named(other).includes(note.name)), links: mentions.filter((other) => !named(other).includes(note.name)) }
}

/** The parts as a tree, each with what it is and how many notes it and the parts below it have. */
export function tree(memory: Memory, from?: string, depth = 0): string {
  return memory
    .below(from)
    .map((part) => {
      const count = memory.under(part.name).length
      const below = tree(memory, part.name, depth + 1)
      return `${"  ".repeat(depth)}${part.name}  ${part.title}${isDropped(part) ? " [dropped]" : ""} (${count})${below ? `\n${below}` : ""}`
    })
    .join("\n")
}
