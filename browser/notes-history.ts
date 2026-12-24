// What each commit did to the memory's notes, for the Activity page: a note that's new, an answer that
// changed and what it said before, an item that moved on, a note that was dropped, a text that grew. It
// comes from git in the memory's own checkout, as the page asks for it while the browser is served, and
// once when the website is built, which is why the deploy fetches the whole history.

import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"

import { ROOT, sources } from "../src/load.ts"
import { isDropped, Memory, type Note, outsideCode, parse, takenBack, text } from "../src/notes.ts"

export type What =
  | { type: "new" }
  /**
   * A line in History, which says what the note said before it was rewritten, and what it says now: the first
   * passage of its text the commit changed, a sentence at a time, each marked if the commit wrote it.
   */
  | { type: "rewritten"; was: string; now: [sentence: string, written: boolean][] }
  | { type: "status"; from: string; to: string }
  /** Why, from the History line that dropping it takes, where it has one. */
  | { type: "dropped"; why: string }
  | { type: "renamed"; from: string }
  /** Any other edit, by how many characters its text grew, which is 0 for one to the header alone. */
  | { type: "edited"; grew: number }
  | { type: "gone" }

/** One note as one commit left it. */
export interface Touch {
  /** Its file today, through any later move, or as it was named then if it's gone. */
  file: string
  /** Its title then, or a part's name. */
  title: string
  /** Its kind today, or then if it's gone. Before the notes had a folder for each kind, a note had none. */
  kind: string
  /**
   * The day it's listed under, which is the commit's, but for a note's writing. That goes under the note's own `date`,
   * so a note moved from the old record goes under the day it's about, not among what happened the day it was moved.
   */
  day: string
  what: What[]
}

export interface MemoryCommit {
  hash: string
  /** When it was committed, with the committer's offset, so its first ten letters are their day. */
  at: string
  notes: Touch[]
}

/** What one commit did to one note, from its file before and after. */
export function whatChanged(file: string, before: string | undefined, after: string | undefined): What[] {
  if (after === undefined) return [{ type: "gone" }]
  if (before === undefined) return [{ type: "new" }]
  const was = parse(file, before)
  const now = parse(file, after)
  const what: What[] = []
  if (!now.isPart && was.title !== now.title) what.push({ type: "renamed", from: was.title })
  const [from, to] = [text(was.header["status"]), text(now.header["status"])]
  if (from && to && from !== to && to !== "dropped") what.push({ type: "status", from, to })
  // History runs newest first, so what this commit added is at its top.
  const added = now.history.slice(0, Math.max(0, now.history.length - was.history.length)).map((entry) => entry.text)
  if (!isDropped(was) && isDropped(now)) what.push({ type: "dropped", why: added.shift() ?? "" })
  for (const line of added) what.push({ type: "rewritten", was: line, now: changed(was.body, now.body) })
  if (what.length === 0) what.push({ type: "edited", grew: now.body.length - was.body.length })
  return what
}

/** The first passage of `now` with a sentence `was` doesn't have, a sentence at a time, each marked if it's new. */
function changed(was: string, now: string): [sentence: string, written: boolean][] {
  const before = new Set(passages(was).flatMap(sentences))
  for (const passage of passages(now)) {
    const all = sentences(passage)
    if (all.some((one) => !before.has(one))) return all.map((one) => [one, !before.has(one)])
  }
  return []
}

/** A text's paragraphs and list items, with its headings and code left out. */
function passages(body: string): string[] {
  return outsideCode(body.split("\n"))
    .join("\n")
    .split(/\n\s*\n|\n(?=\s*(?:[-*]|\d+\.) )/)
    .map((passage) => passage.replace(/^\s*(?:[-*]|\d+\.) /, "").trim())
    .filter((passage) => passage && !passage.startsWith("#"))
}

/** A passage's sentences, each on one line. A period with no space after it, as in a file name, ends none. */
const sentences = (passage: string) => passage.replace(/\s+/g, " ").split(/(?<=[.!?]["')*]*) (?=\S)/)

let last: { key: string; commits: MemoryCommit[] } | undefined

/** Every commit that touched a note or a part, newest first, but for notes taken back the day they were written, or none outside a repository. */
export function activity(root = ROOT): MemoryCommit[] {
  const git = (args: string[], input?: string) => execFileSync("git", ["-c", "core.quotePath=false", ...args], { cwd: root, input, maxBuffer: 1 << 30, stdio: ["pipe", "pipe", "ignore"] })
  let head: string
  try {
    head = git(["rev-parse", "HEAD"]).toString().trim()
  } catch {
    return []
  }
  const key = `${root} ${head}`
  if (last?.key === key) return last.commits

  // A shallow clone's oldest commit seems to add every note, since git doesn't have the one before it.
  let shallow = new Set<string>()
  try {
    shallow = new Set(readFileSync(git(["rev-parse", "--path-format=absolute", "--git-path", "shallow"]).toString().trim(), "utf8").split("\n").filter(Boolean))
  } catch {
    // A full clone has no such file.
  }

  type Row = { status: string; was?: string; file: string }
  const found: { hash: string; full: string; at: string; rows: Row[] }[] = []
  for (const line of git(["log", "--format=\x1e%h\t%H\t%cI", "--name-status", "-M", "--", "notes", "parts"]).toString("utf8").split("\n")) {
    if (line.startsWith("\x1e")) {
      const [hash = "", full = "", at = ""] = line.slice(1).split("\t")
      found.push({ hash, full, at, rows: [] })
    } else if (line.trim()) {
      // A move is `R<score>`, its old path, and its new one.
      const [status = "", from = "", to] = line.split("\t")
      if (/\.md$/.test(to ?? from)) found.at(-1)?.rows.push({ status, was: status.startsWith("A") ? undefined : from, file: to ?? from })
    }
  }

  // One call for every file before and after, since a call each would take minutes.
  const asks = found.flatMap(({ hash, rows }) => rows.flatMap(({ status, was, file }) => [...(status.startsWith("D") ? [] : [`${hash}:${file}`]), ...(was ? [`${hash}^:${was}`] : [])]))
  const out = git(["cat-file", "--batch"], asks.map((ask) => `${ask}\n`).join(""))
  const blobs = new Map<string, string>()
  for (let i = 0, at = 0; i < asks.length; i++) {
    const end = out.indexOf(10, at)
    const said = out.toString("utf8", at, end)
    if (said.endsWith(" missing")) {
      at = end + 1
      continue
    }
    const size = Number(said.split(" ").at(-1))
    blobs.set(asks[i] ?? "", out.toString("utf8", end + 1, end + 1 + size))
    at = end + 1 + size + 1
  }

  // Newest first, so by a commit's turn, the moves after it are known, and a note it touched is found where it is today.
  const today = new Memory(sources(root).map(({ file, source }) => parse(file, source)))
  const movedTo = new Map<string, string>()
  const commits: MemoryCommit[] = []
  // The day each note was first written, with the `date` it had then, and each that's gone, as it was before it went.
  const written = new Map<string, { day: string; date: string }>()
  const gone: { file: string; day: string; was: Note }[] = []
  for (const { hash, full, at, rows } of found) {
    if (shallow.has(full)) continue
    const day = at.slice(0, 10)
    const notes = rows.map(({ status, was, file }): Touch => {
      const before = was === undefined ? undefined : blobs.get(`${hash}^:${was}`)
      const after = blobs.get(`${hash}:${file}`)
      const then = parse(file, after ?? before ?? "")
      const now: Note | undefined = today.at(movedTo.get(file) ?? file)
      const touch = { file: now?.file ?? file, title: then.isPart ? text(then.header["name"]) : then.title, kind: now?.kind ?? then.kind, day, what: whatChanged(file, before, after) }
      if (touch.what.some(({ type }) => type === "new")) written.set(touch.file, { day, date: then.date })
      if (touch.what.some(({ type }) => type === "gone")) gone.push({ file: touch.file, day, was: then })
      return touch
    })
    for (const { status, was, file } of rows) if (status.startsWith("R") && was) movedTo.set(was, movedTo.get(file) ?? file)
    commits.push({ hash, at, notes })
  }
  // A note taken back the day it was written never stood as an answer, so it's left out wherever it shows.
  const away = new Set(gone.filter(({ file, day, was }) => takenBack(was, written.get(file)?.day ?? "", day)).map(({ file }) => file))
  // Edits and renames the day a note was written are part of writing it, so they're listed where its writing is.
  const listed = (touch: Touch): Touch => {
    const first = written.get(touch.file)
    const writing = first?.day === touch.day && touch.what.every(({ type }) => type === "new" || type === "edited" || type === "renamed")
    return writing && first.date && first.date < touch.day ? { ...touch, day: first.date } : touch
  }
  const kept = commits.map((commit) => ({ ...commit, notes: commit.notes.filter(({ file }) => !away.has(file)).map(listed) })).filter(({ notes }) => notes.length > 0)
  last = { key, commits: kept }
  return kept
}
