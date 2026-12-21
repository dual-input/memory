// Reads every note and part, with its header, its sections, and the links between them.
//
// A note is a Markdown file named for the question it answers, in its kind's folder in notes/. A part
// is a Markdown file in parts/, whose path is the part's name, so parts/sync/engine.md is the part
// `sync/engine`.

//
// It touches no disk, since the browser's page runs it as it is. load.ts reads the files.

export const KINDS = ["overview", "how it works", "decision", "finding", "project", "item", "change"] as const
export type Kind = (typeof KINDS)[number]
/** The folder in notes/ each kind of note is in. An overview is in parts/. */
export const FOLDERS: Record<string, Kind> = { "how-it-works": "how it works", decisions: "decision", findings: "finding", projects: "project", items: "item", changes: "change" }

export const STATUSES = ["new", "later", "next", "now", "done", "dropped"] as const
export const TYPES = ["feature", "bug", "upkeep", "question", "test"] as const
export const EVIDENCE = ["measured", "read in files", "documented", "unverified"] as const
/** Who would notice a change, of the people its release notes are for. A change neither would notice names none. */
export const READERS = ["pilots", "profile authors"] as const
/** What an item can wait for besides another item. `sim` is whatever takes someone in the sim, alone or with a second pilot on another PC. */
export const WAITS = { sim: "the sim" } as const

export type Field = string | string[]

export interface Note {
  /** Its name in a header: a note's file name with no ending, or a part's path. */
  name: string
  /** Its file from the memory's root, with forward slashes. */
  file: string
  isPart: boolean
  /** Its title, or a part's first sentence, which says what the part is wherever it's listed. */
  title: string
  kind: string
  about: string[]
  date: string
  code: string[]
  /** Everything in the header, as written. */
  header: Record<string, Field>
  /** The text between the header and History. */
  body: string
  /** The History section's entries, newest first. */
  history: { date: string; text: string }[]
  /** The files the text links to, from the memory's root. */
  links: string[]
  /** What's wrong with how the file reads, before any rule about what it says. */
  problems: string[]
}

export class Memory {
  readonly notes = new Map<string, Note>()
  readonly parts = new Map<string, Note>()
  private readonly byFile = new Map<string, Note>()

  constructor(all: Note[]) {
    for (const note of all) {
      const named = note.isPart ? this.parts : this.notes
      const twin = named.get(note.name)
      if (twin) note.problems.push(`its file is named as ${twin.file} is, and a note's name is how others refer to it`)
      named.set(note.name, note)
      this.byFile.set(note.file, note)
    }
  }

  all(): Note[] {
    return [...this.parts.values(), ...this.notes.values()]
  }

  at(file: string): Note | undefined {
    return this.byFile.get(file)
  }

  /** The parts right below `name`, or the top ones. */
  below(name?: string): Note[] {
    return [...this.parts.values()].filter((p) => parentOf(p.name) === name)
  }

  /** The notes about `part` or any part below it. */
  under(part: string): Note[] {
    return [...this.notes.values()].filter((n) => n.about.some((a) => a === part || a.startsWith(`${part}/`)))
  }

  /** The notes whose header or text points at `note`, each once. */
  mentions(note: Note): Note[] {
    return this.all().filter((other) => other !== note && (other.links.includes(note.file) || named(other).includes(note.name)))
  }
}

/** The notes a header names by field, such as a decision's findings. */
export function named(note: Note): string[] {
  return ["rests_on", "project", "needs", "led_to"].flatMap((field) => list(note.header[field])).filter((name) => !(name in WAITS))
}

/** A name as it's compared with another, so `Event entries`, `event-entry`, and `event entry` are one. */
export function plain(name: string): string {
  return name.toLowerCase().replaceAll("-", " ").replace(/ies$/, "y").replace(/(?<=..)s$/, "")
}

export function parentOf(part: string): string | undefined {
  const cut = part.lastIndexOf("/")
  return cut < 0 ? undefined : part.slice(0, cut)
}

export function list(field: Field | undefined): string[] {
  return field === undefined ? [] : Array.isArray(field) ? field : [field]
}

export function text(field: Field | undefined): string {
  return typeof field === "string" ? field : ""
}

/** Whether the note's title is a question, which its text answers. An overview, work, and a change have a name instead. */
export function isQuestion(note: Note): boolean {
  return ["how it works", "decision", "finding"].includes(note.kind)
}

/**
 * The answer to a note's question, for lists to show beside it: the first sentence of its text, or
 * the first two where the first is only a "No."
 */
export function answer(note: Note): string {
  return isQuestion(note) ? opening(note.body) : ""
}

function opening(body: string): string {
  const first = split(body)[0].replace(/\s*\n\s*/g, " ").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replaceAll("**", "")
  const sentences = first.match(/.+?[.!?]["')]*(?=\s|$)/g) ?? [first]
  return ((sentences[0]?.length ?? 0) < 12 ? sentences.slice(0, 2).join("") : (sentences[0] ?? "")).trim()
}

/** A text as its first paragraph and the rest. An overview's first paragraph says what its part is, and shows apart. */
export function split(body: string): [first: string, rest: string] {
  const at = /\n\s*\n/.exec(body)
  return at ? [body.slice(0, at.index), body.slice(at.index + at[0].length)] : [body, ""]
}

/** Whether the note is about work, which has a status, where any other note has an answer. */
export function isWork(note: Note): boolean {
  return note.kind === "item" || note.kind === "project"
}

/** Whether the note's answer holds no more: work that was dropped, or any other note marked so. */
export function isDropped(note: Note): boolean {
  return isWork(note) ? note.header["status"] === "dropped" : "dropped" in note.header
}

/**
 * Whether a note that's gone on the day `gone` was taken back the day it was `written`, which lets it be deleted,
 * since it never stood as an answer: it went the day it came, or it was dropped that day.
 */
export function takenBack(note: Note, written: string, gone: string): boolean {
  const dropped = isWork(note) ? (isDropped(note) ? note.date : "") : text(note.header["dropped"])
  return written !== "" && (written === gone || dropped === written)
}

export function isOpen(note: Note): boolean {
  return isWork(note) && !["done", "dropped"].includes(text(note.header["status"]))
}

/** Whether an item is one no pilot would miss if it were never done. */
export function isMinor(note: Note): boolean {
  return note.header["minor"] === "true"
}

/** A note's title as every list shows it, with what a reader must not miss beside it. */
export function marked(note: Note): string {
  if (isWork(note)) return `${note.title} [${text(note.header["status"]) || "no status"}${isMinor(note) ? ", minor" : ""}]`
  return isDropped(note) ? `${note.title} [dropped]` : note.title
}

/** Newest first, and by title within a day. */
export function newest(a: Note, b: Note): number {
  return b.date.localeCompare(a.date) || a.title.localeCompare(b.title)
}

/** Reads one file. `file` is its path from the memory's root. */
export function parse(file: string, source: string): Note {
  const problems: string[] = []
  const lines = source.replace(/^﻿/, "").replaceAll("\r\n", "\n").split("\n")
  const isPart = file.startsWith("parts/")
  const name = isPart ? file.replace(/^parts\//, "").replace(/\.md$/, "") : file.replace(/^.*\//, "").replace(/\.md$/, "")

  let end = -1
  if (lines[0] === "---") end = lines.indexOf("---", 1)
  if (end < 0) problems.push("it has no header: the first line is `---`, and another `---` ends the header")
  const header = end < 0 ? {} : readHeader(lines.slice(1, end), problems)
  const rest = lines.slice(end + 1)

  const at = outsideCode(rest).findIndex((line) => /^## History\s*$/.test(line))
  const body = (at < 0 ? rest : rest.slice(0, at)).join("\n").trim()
  const history = at < 0 ? [] : readHistory(rest.slice(at + 1), problems)

  return {
    name,
    file,
    isPart,
    title: isPart ? opening(body) : text(header["title"]),
    kind: isPart ? "overview" : (FOLDERS[/^notes\/([^/]+)\/[^/]+$/.exec(file)?.[1] ?? ""] ?? ""),
    about: isPart ? [name] : list(header["about"]),
    date: text(header["date"]),
    code: list(header["code"]),
    header,
    body,
    history,
    links: linksIn(file, rest),
    problems,
  }
}

/** What a link calls a heading after its `#`, as GitHub makes it from the heading's words. */
export const slug = (heading: string) =>
  heading
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s_-]/gu, "")
    .trim()
    .replace(/\s/g, "-")

/** The lines with everything inside a fenced block emptied, so a `#` in an example is no heading. */
export function outsideCode(lines: string[]): string[] {
  let fence = ""
  return lines.map((line) => {
    const mark = /^\s*(`{3,}|~{3,})/.exec(line)?.[1]
    if (fence) {
      if (mark && mark[0] === fence[0] && mark.length >= fence.length) fence = ""
      return ""
    }
    if (mark) {
      fence = mark
      return ""
    }
    return line
  })
}

/**
 * Reads a header, the part of YAML every note needs: `field: value`, `field: [one, two]`, and a
 * list with one `- value` a line. GitHub reads the same header as YAML, so a value that YAML would
 * read another way, such as a title with `: ` in it, has to be in quotes.
 */
function readHeader(lines: string[], problems: string[]): Record<string, Field> {
  const header: Record<string, Field> = {}
  let open: string[] | undefined
  for (const line of lines) {
    if (!line.trim()) continue
    const item = /^\s+- (.*)$/.exec(line)
    if (item) {
      if (open) open.push(scalar(item[1] ?? "", problems))
      else problems.push(`\`${line.trim()}\` belongs to no field`)
      continue
    }
    const pair = /^([a-z_]+):(?: (.*))?$/.exec(line)
    if (!pair) {
      problems.push(`the header line \`${line}\` isn't \`field: value\``)
      continue
    }
    const [, field = "", raw = ""] = pair
    if (field in header) problems.push(`the header has \`${field}\` twice`)
    const value = raw.trim()
    open = undefined
    if (!value) header[field] = open = []
    else if (value.startsWith("[")) {
      if (!value.endsWith("]")) problems.push(`\`${field}\`'s list has no \`]\``)
      // An item may be quoted after the space that follows a comma too.
      header[field] = (value.slice(1, -1).match(/\s*(?:"[^"]*"|'[^']*'|[^,]+)/g) ?? [])
        .map((v) => v.trim())
        .filter(Boolean)
        .map((v) => scalar(v, problems))
    } else header[field] = scalar(value, problems)
  }
  return header
}

function scalar(raw: string, problems: string[]): string {
  const value = raw.trim()
  if (value.length > 1 && value.startsWith('"') && value.endsWith('"')) return value.slice(1, -1).replaceAll('\\"', '"').replaceAll("\\\\", "\\")
  if (value.length > 1 && value.startsWith("'") && value.endsWith("'")) return value.slice(1, -1).replaceAll("''", "'")
  if (/^[`@%&*!|>{}[\],?"'#]|^- |: |:$| #/.test(value)) problems.push(`\`${value}\` needs double quotes around it, since YAML reads it another way`)
  return value
}

/** A history entry is `- 2026-12-15: what it said, and why it changed`, over as many lines as it takes. */
function readHistory(lines: string[], problems: string[]): { date: string; text: string }[] {
  const entries: { date: string; text: string }[] = []
  for (const line of lines) {
    if (!line.trim()) continue
    const start = /^- (\d{4}-\d{2}-\d{2}): (.*)$/.exec(line)
    const last = entries.at(-1)
    if (start) entries.push({ date: start[1] ?? "", text: start[2] ?? "" })
    else if (/^#/.test(line)) problems.push("History is the last section, and a heading follows it")
    else if (last && /^\s/.test(line)) last.text += `\n${line.trim()}`
    else problems.push(`the History line \`${line.trim().slice(0, 60)}\` doesn't start with \`- <date>: \``)
  }
  return entries
}

function linksIn(file: string, lines: string[]): string[] {
  const found = new Set<string>()
  for (const line of outsideCode(lines)) {
    const prose = line.replace(/(`+).*?\1/g, "")
    for (const [, target = ""] of prose.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^[a-z]+:/i.test(target) || target.startsWith("#")) continue
      found.add(from(file, target))
    }
  }
  return [...found]
}

/** The file a link in `file` leads to, both from the memory's root. */
export function from(file: string, target: string): string {
  const at = file.split("/").slice(0, -1)
  for (const step of decodeURIComponent(target.split("#")[0] ?? "").split("/")) {
    if (step === ".." && at.length > 0 && at.at(-1) !== "..") at.pop()
    else if (step && step !== ".") at.push(step)
  }
  return at.join("/")
}

/** Whether a header's path names `rel`: the file itself, or a folder it's in. */
export function names(entry: string, rel: string): boolean {
  const at = entry.replace(/\/$/, "").toLowerCase()
  const file = rel.toLowerCase()
  return file === at || file.startsWith(`${at}/`)
}