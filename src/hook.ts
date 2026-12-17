// What Claude Code shows an agent as it opens or edits one of Dual Input's files: the notes that name
// the file, each by its title, with the answer where the title is a question. tools/memory.ts in Dual Input's repository calls it from its hook.
//
// A file of the old record whose part has moved here gets a pointer to that part instead, since a
// search for a word still lands there.
//
// It stays quiet so an agent keeps reading it: each file once in a session, each note once, and
// nothing for a file no note names.

import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"

import { locate } from "./code.ts"
import { forFile } from "./find.ts"
import { load, ROOT } from "./load.ts"
import { answer, list, marked, type Memory, names, type Note, text } from "./notes.ts"

/** The older changes to a file stay out of the list, since a busy file gathers dozens. */
const CHANGES = 3

export interface Payload {
  session_id?: string
  /** A subagent has its own context, so what its parent was shown doesn't count for it. */
  agent_id?: string
  source?: string
  tool_input?: { file_path?: string }
}

export function onFile(payload: Payload, project: string): string | undefined {
  const file = payload.tool_input?.file_path
  if (!file) return undefined
  const at = locate(path.resolve(file))
  if (!at || at.main !== locate(path.join(project, "x"))?.main) return undefined

  const kept = keptAt(payload)
  const seen: { files: string[]; notes: string[] } = existsSync(kept) ? JSON.parse(readFileSync(kept, "utf8")) : { files: [], notes: [] }
  if (seen.files.includes(at.rel)) return undefined

  const memory = load()
  const all = forFile(memory, at.rel)
  const fresh = all.filter((note) => !seen.notes.includes(note.file))
  const changes = fresh.filter((note) => note.kind === "change")
  const shown = [...fresh.filter((note) => note.kind !== "change"), ...changes.slice(0, CHANGES)]
  seen.files.push(at.rel)
  seen.notes.push(...shown.map((note) => note.file))
  mkdirSync(path.dirname(kept), { recursive: true })
  writeFileSync(kept, JSON.stringify(seen))
  const moved = replaced(memory, at.rel)
  if (moved) {
    return [
      `${at.rel} is kept as it was and nobody updates it, so parts of it are out of date. What holds today is in the project memory, under ${text(moved.header["name"])}: start at ${path.join(ROOT, moved.file)}, or ask with`,
      `  node tools/memory.ts search <words>`,
      `  node tools/memory.ts part ${moved.name}`,
    ].join("\n")
  }
  if (shown.length === 0) return undefined

  const more = changes.length - CHANGES
  return [
    `Notes in the project memory about ${at.rel}. Where a title is a question, its answer as it stands follows; read the note when you need more, in ${ROOT}:`,
    ...shown.map((note) => `- ${[`${kindOf(note)}:`, marked(note), answer(note), `(${note.file})`].filter(Boolean).join(" ")}`),
    ...(more > 0 ? [`- and ${more} older ${more === 1 ? "change" : "changes"}: node tools/memory.ts file ${at.rel}`] : []),
  ].join("\n")
}

/** The part that took the place of one of the old record's files. */
function replaced(memory: Memory, rel: string): Note | undefined {
  return [...memory.parts.values()].find((part) => list(part.header["replaces"]).some((entry) => names(entry, rel)))
}

/** A compacted or cleared session has lost what it was shown, so it's shown again. */
export function onStart(payload: Payload): void {
  if (payload.source === "compact" || payload.source === "clear") rmSync(keptAt(payload), { force: true })
}

function kindOf(note: Note): string {
  return note.isPart ? `part ${note.name}` : note.kind
}

function keptAt(payload: Payload): string {
  const name = [payload.session_id ?? "none", payload.agent_id].filter(Boolean).join("-").replace(/[^\w-]/g, "")
  return path.join(os.tmpdir(), "dualinput-memory", `${name}.json`)
}
