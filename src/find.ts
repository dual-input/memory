// The lookups: search, the notes that name a file, what's under a part, the items, and what rests on
// a finding. Each shows a note's question with its answer, since most lookups end there.

import { answer, isDropped, isMinor, isOpen, isWork, KINDS, list, marked, type Memory, named, names, newest, type Note, text, WAITS } from "./notes.ts"

/** A note's kind and title, the answer if its title is a question, and its file, with the date the answer last changed. */
export function line(note: Note, more = ""): string {
  return [`${note.kind.padEnd(12)}  ${marked(note)}`, answer(note), `${note.file}  ${note.date}${more}`].filter(Boolean).join(`\n${" ".repeat(14)}`)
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
 * than in the answer, for more there than in the rest of the text, and for more when few notes hold it.
 * With `typing`, the last word may be half typed.
 */
export function search(memory: Memory, query: string, pick: (note: Note) => boolean = () => true, typing = false): Note[] {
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
    add(answer(note), 3)
    add(note.body, 1)
    add(note.code.join(" "), 1)
    add(list(note.header["commits"]).join(" "), 8)
    add(note.history.map((entry) => entry.text).join(" "), 0.5)
    return { note, weights }
  })
  const last = typing ? wanted.at(-1) : undefined
  const weightOf = (weights: Map<string, number>, word: string) =>
    weights.get(word) ?? (word === last ? Math.max(0, ...[...weights].filter(([held]) => held.startsWith(word) || (held.length > 3 && word.startsWith(held))).map(([, weight]) => weight)) : 0)
  const rarity = wanted.map((word) => {
    const holding = scored.filter(({ weights }) => weightOf(weights, word) > 0).length
    return Math.log(1 + all.length / (holding + 0.5))
  })
  return scored
    .filter(({ note }) => pick(note))
    .map(({ note, weights }) => {
      const hits = wanted.map((word, i) => {
        const weight = weightOf(weights, word)
        return (rarity[i] ?? 0) * (weight / (weight + 5))
      })
      const held = hits.filter((hit) => hit > 0).length / wanted.length
      return { note, score: hits.reduce((sum, hit) => sum + hit, 0) * (0.5 + held / 2) * (isDropped(note) ? 0.5 : 1) }
    })
    .filter(({ score }) => score > 0)
    .sort((x, y) => y.score - x.score)
    .map(({ note }) => note)
}

/**
 * What a search box shows while its words are typed. Titles are questions, so one that has the words as
 * they're typed counts even when they're small, as `what` and `why does` are.
 */
export function asTyped(memory: Memory, query: string): Note[] {
  const typed = query.trim().toLowerCase().replace(/\s+/g, " ")
  if (!typed) return []
  const titleOf = (note: Note) => ` ${note.isPart ? text(note.header["name"]) : note.title}`.toLowerCase().replaceAll("`", "")
  const ranked = search(memory, query, undefined, true)
  const titled = memory.all().filter((note) => titleOf(note).includes(` ${typed}`))
  const starts = (note: Note) => titleOf(note).startsWith(` ${typed}`)
  const unranked = titled.filter((note) => !ranked.includes(note)).sort((x, y) => Number(starts(y)) - Number(starts(x)) || newest(x, y))
  const whole = typed.includes(" ") ? ranked.filter((note) => titled.includes(note)) : []
  return [...new Set([...whole, ...(whole.length > 0 ? unranked : []), ...ranked, ...unranked])]
}

/** The notes whose `code` names a file, what explains it first and what happened to it last. */
export function forFile(memory: Memory, rel: string): Note[] {
  return memory
    .all()
    .filter((note) => note.code.some((entry) => names(entry, rel)))
    .filter((note) => !isWork(note) || isOpen(note))
    .sort((x, y) => (KINDS as readonly string[]).indexOf(x.kind) - (KINDS as readonly string[]).indexOf(y.kind) || newest(x, y))
}

export interface ItemFilter {
  status?: string
  type?: string
  needs?: string
  part?: string
  project?: string
}

/** The statuses with what's being worked on first. */
export const FIRST = ["now", "next", "new", "later", "done", "dropped"]

/** What's being worked on first, and within a status, what's minor last. */
export function byStatus(a: Note, b: Note): number {
  const rank = (note: Note) => FIRST.indexOf(text(note.header["status"]))
  return rank(a) - rank(b) || Number(isMinor(a)) - Number(isMinor(b)) || newest(a, b)
}

/** Open items unless a status is asked for, what's being worked on first, and what's minor last in each status. */
export function items(memory: Memory, filter: ItemFilter): Note[] {
  return [...memory.notes.values()]
    .filter((note) => note.kind === "item")
    .filter((note) => (filter.status ? text(note.header["status"]) === filter.status : isOpen(note)))
    .filter((note) => !filter.type || text(note.header["type"]) === filter.type)
    .filter((note) => !filter.needs || list(note.header["needs"]).includes(filter.needs))
    .filter((note) => !filter.project || note.header["project"] === filter.project)
    .filter((note) => !filter.part || note.about.some((name) => name === filter.part || name.startsWith(`${filter.part}/`)))
    .sort(byStatus)
}

/** What an item waits for: `sim`, or `item` while another it needs is open. Nothing means it can be started. */
export function waiting(memory: Memory, note: Note): string[] {
  const needs = list(note.header["needs"]).flatMap((name) => {
    if (name in WAITS) return name
    const other = memory.notes.get(name)
    return other && isOpen(other) ? "item" : []
  })
  return [...new Set(needs)]
}

export function projects(memory: Memory): Note[] {
  return [...memory.notes.values()].filter((note) => note.kind === "project").sort(byStatus)
}

/** A project's items, how many of the ones it kept are done, and what came of them. */
export function progress(memory: Memory, project: Note): { items: Note[]; done: number; all: number; landed: Note[] } {
  const items = [...memory.notes.values()].filter((note) => note.kind === "item" && note.header["project"] === project.name).sort(byStatus)
  const kept = items.filter((item) => !isDropped(item))
  const came = items.flatMap((item) => list(item.header["led_to"])).flatMap((name) => memory.notes.get(name) ?? [])
  return { items, done: kept.filter((item) => item.header["status"] === "done").length, all: kept.length, landed: [...new Set(came)].filter((note) => !isWork(note)).sort(newest) }
}

/** What to look at again when `note` turns out wrong: what names it in a header, and what its text links. */
export function resting(memory: Memory, note: Note): { rests: Note[]; links: Note[] } {
  const mentions = memory.mentions(note).sort(newest)
  return { rests: mentions.filter((other) => named(other).includes(note.name)), links: mentions.filter((other) => !named(other).includes(note.name)) }
}

/**
 * The three groups of parts, in the order they're listed, each with what it's called wherever it is. A
 * part's folder decides its group: what Dual Input does is at the top of `parts/`, how it's built is in
 * `parts/architecture/`, and the sim and the aircraft, which it works with and isn't made of, are in
 * `parts/sim/` and `parts/aircraft/`.
 */
export const GROUPS = [
  { group: "ours", name: "Parts of Dual Input" },
  { group: "architecture", name: "Architecture" },
  { group: "outside", name: "What it works with" },
] as const

export type Group = (typeof GROUPS)[number]["group"]

export function groupOf(part: string): Group {
  return /^(aircraft|sim)(\/|$)/.test(part) ? "outside" : /^architecture(\/|$)/.test(part) ? "architecture" : "ours"
}

/** Where a part's group comes in the list, to sort parts by. */
export const rank = (part: string) => GROUPS.findIndex(({ group }) => group === groupOf(part))

export const isOutside = (part: string) => groupOf(part) === "outside"

/**
 * The parts a group lists first. Architecture's are the parts inside it, since its own overview says how
 * they fit together, and is what each of them goes back to. What it works with lists the sim first.
 */
export function tops(memory: Memory, group: Group): Note[] {
  if (group === "architecture") return memory.below("architecture")
  const parts = memory.below().filter(({ name }) => groupOf(name) === group)
  return group === "outside" ? parts.sort((a, b) => b.name.localeCompare(a.name)) : parts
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
