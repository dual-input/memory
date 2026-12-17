// Which release each change went out in. Git knows: a change names its commits, and Dual Input's main
// branch is one line of commits with a tag on each release. So nobody marks a change as released.

import { execFileSync } from "node:child_process"

import { checkouts } from "./code.ts"
import { list, type Note } from "./notes.ts"

export interface Releases {
  /** Newest first. */
  all: { version: string; date: string }[]
  /** The version a change went out in, by its file. A change that isn't here isn't out yet. */
  of: Record<string, string>
  /** How many commits have landed since a change's last one, by its file, which orders the changes of one day. */
  since: Record<string, number>
}

/** The releases as Dual Input's checkout has them, or none on a PC without it. */
export function releases(notes: Iterable<Note>): Releases {
  const root = checkouts()[0]
  if (!root) return { all: [], of: {}, since: {} }
  try {
    return releasesIn(execFileSync("git", ["log", "main", "--format=%H %cs %D", "--decorate-refs=refs/tags/*"], { cwd: root, encoding: "utf8", maxBuffer: 1 << 28, stdio: ["ignore", "pipe", "ignore"] }), notes)
  } catch {
    return { all: [], of: {}, since: {} }
  }
}

/** The releases in a log that has each commit's hash, day, and tags on a line, newest first. */
export function releasesIn(log: string, notes: Iterable<Note>): Releases {
  const found: Releases = { all: [], of: {}, since: {} }
  // From the newest commit back, each is in the release whose tag was passed last.
  const landed: { hash: string; at: number }[] = []
  for (const line of log.split("\n")) {
    const [hash = "", date = "", ...refs] = line.split(" ")
    const version = /tag: (\d+\.\d+\.\d+)(,|$)/.exec(refs.join(" "))?.[1]
    if (version) found.all.push({ version, date })
    if (hash) landed.push({ hash, at: found.all.length - 1 })
  }
  for (const note of notes) {
    if (note.kind !== "change") continue
    const places = list(note.header["commits"]).map((short) => landed.findIndex(({ hash }) => hash.startsWith(short)))
    const last = Math.min(...places.filter((place) => place >= 0))
    if (Number.isFinite(last)) found.since[note.file] = last
    const commits = places.map((place) => landed[place]?.at)
    // It's out once its last commit is. A commit that main doesn't have leaves only its date to go by.
    const at = commits.length > 0 && commits.every((one) => one !== undefined) ? Math.min(...(commits as number[])) : found.all.findLastIndex(({ date }) => date >= note.date)
    const release = found.all[at]
    if (release) found.of[note.file] = release.version
  }
  return found
}