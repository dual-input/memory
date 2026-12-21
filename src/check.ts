// Checks what nobody would notice by reading: a name that doesn't exist, a broken link, a code path
// that isn't there, an answer that changed with no word of what it said before.

import { execFileSync } from "node:child_process"
import os from "node:os"

import { codeExists, checkouts } from "./code.ts"
import { ROOT } from "./load.ts"
import { EVIDENCE, READERS, answer, from, isDropped, isOpen, isQuestion, isWork, FOLDERS, list, type Memory, type Note, outsideCode, parentOf, parse, plain, slug, STATUSES, takenBack, text, TYPES, WAITS } from "./notes.ts"

/** The fields each kind takes beside the ones every note has, and whether it has to have them. */
const FIELDS: Record<string, Record<string, "needed" | "optional">> = {
  overview: { name: "needed", also: "optional", replaces: "optional", code: "optional", dropped: "optional" },
  "how it works": { code: "optional", dropped: "optional" },
  decision: { rests_on: "needed", code: "optional", dropped: "optional" },
  finding: { evidence: "needed", seen_on: "needed", code: "optional", dropped: "optional" },
  item: { type: "needed", status: "needed", minor: "optional", project: "optional", needs: "optional", roadmap: "optional", led_to: "optional", code: "optional" },
  project: { status: "needed", roadmap: "optional" },
  change: { commits: "optional", for: "optional", code: "optional" },
}

export interface Finding {
  file: string
  message: string
}

/** Checks every note, or with `only`, the files it names. `base` is what the last answers are compared with. */
export function check(memory: Memory, { only, base = "HEAD" }: { only?: Set<string>; base?: string } = {}): Finding[] {
  const found: Finding[] = []
  const say = (file: string, message: string) => {
    if (!only || only.has(file)) found.push({ file, message })
  }
  const noCode = checkouts().length === 0
  const titles = new Map<string, Note>()
  const before = committed(base)

  for (const note of memory.all()) {
    const tell = (message: string) => say(note.file, message)
    for (const problem of note.problems) tell(problem)
    checkHeader(note, memory, tell, noCode)
    checkText(note, memory, tell)
    const twin = titles.get(note.title.toLowerCase())
    if (note.title && twin) tell(`its title is also ${twin.file}'s`)
    titles.set(note.title.toLowerCase(), note)
    const old = before.get(note.file)
    if (old !== undefined) checkAgainst(parse(note.file, old), note, tell)
  }
  const today = new Date().toLocaleDateString("en-CA")
  for (const [file, source] of before) {
    if (memory.at(file) || memory.notes.has(file.replace(/^.*\//, "").replace(/\.md$/, ""))) continue
    if (!takenBack(parse(file, source), written(file, base), today)) say(file, "it's gone, and no note is deleted unless it's taken back the day it was written: one whose answer no longer holds gets a new answer, or `dropped:` with the date")
  }
  return found
}

/** The day a note was first committed, through any move since, or nothing if git can't tell. */
function written(file: string, base: string): string {
  try {
    const days = execFileSync("git", ["log", "--follow", "--diff-filter=A", "--format=%cs", base, "--", file], { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] })
    return days.trim().split("\n").at(-1) ?? ""
  } catch {
    return ""
  }
}

function checkHeader(note: Note, memory: Memory, tell: (message: string) => void, noCode: boolean): void {
  if (!note.title) tell(note.isPart ? "its text doesn't start with what the part is" : "it has no `title`")
  if (!note.isPart && note.title.endsWith(".")) tell("its title ends in a period, which no title does")
  if (!note.kind) return tell(`it isn't in its kind's folder: ${Object.keys(FOLDERS).map((folder) => `notes/${folder}/`).join(", ")}`)
  if (!/^[a-z0-9-]+(\/[a-z0-9-]+)*$/.test(note.name)) tell("its file name is lowercase words joined by dashes")

  if (!/^\d{4}-\d{2}-\d{2}$/.test(note.date) || Number.isNaN(Date.parse(note.date))) tell("its `date` isn't a day, as `2026-12-17`")
  const fields = FIELDS[note.kind] ?? {}
  const every = note.isPart ? ["date"] : ["title", "about", "date"]
  for (const field of Object.keys(note.header)) {
    if (!every.includes(field) && !(field in fields)) tell(`\`${field}\` is no field of ${a(note.kind)}`)
  }
  for (const [field, how] of Object.entries(fields)) {
    if (how === "needed" && !(field in note.header)) tell(`${a(note.kind)} has \`${field}\``)
  }

  if (note.isPart) {
    for (const other of list(note.header["also"])) {
      if (plain(other) === plain(text(note.header["name"]))) tell(`\`also\` has \`${other}\`, which is its own name again`)
    }
    const parent = parentOf(note.name)
    if (parent && !memory.parts.has(parent)) tell(`the part above it, \`${parent}\`, has no overview`)
  } else {
    if (note.about.length === 0) tell("`about` names no part")
    for (const name of note.about) {
      if (!memory.parts.has(name)) tell(`it's about \`${name}\`, and parts/${name}.md doesn't exist`)
      const wide = note.about.find((other) => other.startsWith(`${name}/`))
      if (wide) tell(`it's about \`${name}\` and \`${wide}\`, where the narrower one is enough`)
    }
  }
  // A change says what was true when it landed, and is never rewritten, so a file it names may be gone.
  if (!noCode && note.kind !== "change" && !isDropped(note)) {
    for (const file of [...note.code, ...list(note.header["replaces"])]) {
      if (file.includes("\\") || file.startsWith("/") || /^[A-Za-z]:/.test(file)) tell(`\`${file}\` isn't a path from Dual Input's root, with forward slashes`)
      else if (!codeExists(file)) tell(`\`${file}\` isn't in Dual Input's code`)
    }
  }
  if ("dropped" in note.header && !/^\d{4}-\d{2}-\d{2}$/.test(text(note.header["dropped"]))) tell("`dropped` is the day it was dropped")

  const refer = (field: string, kinds: string[]) => {
    for (const name of list(note.header[field])) {
      if (field === "needs" && name in WAITS) continue
      const to = memory.notes.get(name)
      if (!to) tell(`\`${field}\` names \`${name}\`, and no note has that name`)
      else if (!kinds.includes(to.kind)) tell(`\`${field}\` names \`${name}\`, which is ${a(to.kind)}, not ${kinds.map(a).join(" or ")}`)
    }
  }
  refer("rests_on", ["finding"])
  refer("project", ["project"])
  refer("needs", ["item"])
  refer("led_to", ["decision", "finding", "change", "how it works", "item"])

  if (note.kind === "finding") {
    const evidence = text(note.header["evidence"])
    if (evidence && !(EVIDENCE as readonly string[]).includes(evidence)) tell(`its \`evidence\` is \`${evidence}\`, not one of ${EVIDENCE.join(", ")}`)
  }
  for (const reader of list(note.header["for"])) if (!(READERS as readonly string[]).includes(reader)) tell(`its \`for\` has \`${reader}\`, not one of ${READERS.join(", ")}`)
  if (isWork(note)) checkWork(note, memory, tell)
}

function checkWork(note: Note, memory: Memory, tell: (message: string) => void): void {
  const status = text(note.header["status"])
  const type = text(note.header["type"])
  if (type && !(TYPES as readonly string[]).includes(type)) tell(`its \`type\` is \`${type}\`, not one of ${TYPES.join(", ")}`)
  if (status && !(STATUSES as readonly string[]).includes(status)) tell(`its \`status\` is \`${status}\`, not one of ${STATUSES.join(", ")}`)
  if ("minor" in note.header && note.header["minor"] !== "true") tell("`minor` is `true`, and an item that isn't minor goes without it")
  if (note.kind === "item" && status === "done" && list(note.header["led_to"]).length === 0) tell("it's done, and `led_to` names nothing that came of it")
  if (status === "dropped" && note.history.length === 0) tell("it's dropped, and History doesn't say when and why")
  if (note.kind === "project" && !isOpen(note)) {
    for (const item of memory.notes.values()) {
      if (item.header["project"] === note.name && isOpen(item)) tell(`it's ${status}, and ${item.file} is still open in it`)
    }
  }
}

function checkText(note: Note, memory: Memory, tell: (message: string) => void): void {
  for (const target of note.links) {
    if (target.startsWith("../")) tell(`it links to \`${target}\`, outside the memory: name the file in code format, or link to its page on GitHub`)
    else if (/^(notes|parts)\//.test(target) && !memory.at(target)) tell(`it links to \`${target}\`, which doesn't exist`)
  }
  const lines = outsideCode(note.body.split("\n"))
  for (const [, file = "", heading = ""] of lines.join("\n").matchAll(/\]\(([^)#\s]*)#([^)\s]+)\)/g)) {
    const to = /^https?:/.test(file) ? undefined : file ? memory.at(from(note.file, file)) : note
    if (to && !outsideCode(to.body.split("\n")).some((line) => /^#{2,} /.test(line) && slug(line.replace(/^#+ /, "")) === heading)) tell(`it links to \`#${heading}\`, and ${to.file} has no such heading`)
  }
  if (lines.some((line) => /^# /.test(line))) tell("its text has a `# ` heading, where the title is the header's")
  if (note.kind !== "change" && note.history.some((entry) => note.date && entry.date > note.date)) tell("History has an entry newer than its `date`, which is when its answer last changed")
  if (note.history.some((entry, i) => i > 0 && entry.date > (note.history[i - 1]?.date ?? ""))) tell("History runs newest first")
  const whole = [note.title, note.body, ...note.history.map((entry) => entry.text)].join("\n")
  const user = os.userInfo().username
  if (new RegExp(`Users[\\\\/]${user}\\b`, "i").test(whole)) tell("it names this PC's home folder, and these notes are public")
}

function checkAgainst(old: Note, note: Note, tell: (message: string) => void): void {
  if (old.kind === "change") {
    // Its name can be made clearer, as long as its text keeps everything it said, and a file it links to can move.
    const said = (body: string) => body.replace(/\]\([^)]*\)/g, "]")
    if (!said(note.body).includes(said(old.body)) || (old.title !== note.title && !note.body.includes(old.title))) tell("a change is never rewritten: what came later goes in a note of its own, and a name that's made shorter leaves its old one in the text")
    return
  }
  if (isQuestion(note) && old.date !== note.date && note.history.length <= old.history.length) {
    tell(`its \`date\` moved from ${old.date}, which says its answer changed, and History has no new line saying what it was and why it changed`)
  }
  if (note.history.length < old.history.length) tell("History lost an entry")
}

/** Every note and part as `base` has it, by file, or none in a repository with no commit yet. */
function committed(base: string): Map<string, string> {
  const files = new Map<string, string>()
  const git = (args: string[], input?: string) => execFileSync("git", args, { cwd: ROOT, input, maxBuffer: 1 << 28, stdio: ["pipe", "pipe", "ignore"] })
  let names: string[]
  try {
    names = git(["ls-tree", "-r", "--name-only", "-z", base, "--", "notes", "parts"]).toString("utf8").split("\0").filter((name) => name.endsWith(".md"))
  } catch {
    return files
  }
  if (names.length === 0) return files
  // One call for every file, since a call each would take seconds at a few hundred notes.
  const out = git(["cat-file", "--batch"], names.map((name) => `${base}:${name}\n`).join(""))
  let at = 0
  for (const name of names) {
    const line = out.indexOf(10, at)
    const size = Number(out.toString("utf8", at, line).split(" ").at(-1))
    files.set(name, out.toString("utf8", line + 1, line + 1 + size))
    at = line + 1 + size + 1
  }
  return files
}

/**
 * The notes to read again because one they link to or rest on has a new answer, which theirs may
 * repeat or lean on. A note changed since `base` too has been looked at already.
 */
export function affected(memory: Memory, base = "HEAD"): { note: Note; by: Note }[] {
  const before = committed(base)
  const moved = (note: Note) => {
    const old = before.get(note.file)
    if (old === undefined) return false
    const was = parse(note.file, old)
    return (isQuestion(note) && was.date !== note.date) || note.history.length > was.history.length || (isDropped(note) && !isDropped(was))
  }
  const same = (note: Note) => {
    const old = before.get(note.file)
    const was = old === undefined ? undefined : parse(note.file, old)
    return was !== undefined && was.body === note.body && was.title === note.title
  }
  return memory
    .all()
    .filter(moved)
    .flatMap((by) => memory.mentions(by).filter((note) => note.kind !== "change" && same(note)).map((note) => ({ note, by })))
}

/**
 * The notes whose answer reads another way since `base` while their date stayed. Nothing but a reader
 * can tell better words from another answer, so whoever changed one is asked.
 */
export function reworded(memory: Memory, base = "HEAD"): { note: Note; was: string }[] {
  const before = committed(base)
  return memory.all().flatMap((note) => {
    const old = before.get(note.file)
    if (old === undefined || !isQuestion(note)) return []
    const was = parse(note.file, old)
    return answer(was) !== answer(note) && was.date === note.date ? [{ note, was: answer(was) }] : []
  })
}

/** The note and part files that differ from `HEAD`, for a check of one commit. */
export function changed(): Set<string> {
  try {
    const out = execFileSync("git", ["status", "--porcelain", "-z", "--untracked-files=all", "--", "notes", "parts"], { cwd: ROOT, encoding: "utf8" })
    return new Set(out.split("\0").filter(Boolean).map((line) => line.slice(3)))
  } catch {
    return new Set()
  }
}

function a(kind: string): string {
  return `${/^[aeio]/.test(kind) ? "an" : "a"} ${kind === "how it works" ? "how-it-works note" : kind}`
}
