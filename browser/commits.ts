// What a change's commits did to Dual Input's code, file by file, for the Changes page. It comes from git
// in Dual Input's checkout: as the page asks for it while the browser is served, and for every commit a
// change names when the website is built, one file a commit, which the page loads when it shows the change.

import { execFileSync } from "node:child_process"

import { checkouts } from "../src/code.ts"
import { colorLines } from "./colors.ts"

export interface FileChange {
  path: string
  /** A renamed file's old path. */
  from?: string
  status: "added" | "changed" | "deleted" | "renamed"
  added: number
  removed: number
  /** Its hunks, as git prints them, unless it's left out. */
  patch?: string
  /**
   * Each of the patch's lines in its language's colors, without its sign, where we color the language: a
   * piece of text alone has the text's own color, and one with a number has the commit's color of that number.
   */
  colored?: (Shown[] | null)[]
  /**
   * Why its lines are left out: a deleted file's lines say nothing, and a move of the old record deletes
   * hundreds of them. A long one would make the page slow, and GitHub shows it.
   */
  left?: "deleted" | "binary" | "long"
}

export type Shown = string | [text: string, color: number]

export interface Commit {
  hash: string
  subject: string
  files: FileChange[]
  /** The colors its lines have, as CSS, each once, since a diff in color is mostly the same few colors. */
  colors: string[]
}

/** Lines of a file's diff past which the page links to GitHub for it. */
const LONG = 1200

const HASH = /^[0-9a-f]{7,40}$/

export async function commit(hash: string): Promise<Commit | undefined> {
  const code = checkouts()[0]
  if (!code || !HASH.test(hash)) return undefined
  const git = (...args: string[]) => execFileSync("git", ["-c", "core.quotePath=false", ...args], { cwd: code, encoding: "utf8", maxBuffer: 512 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] })
  let subject: string
  try {
    subject = git("show", "-s", "--format=%s", hash).trim()
  } catch {
    // Not in this checkout, such as one that hasn't fetched it.
    return undefined
  }

  // -z keeps a path with odd characters whole, and gives a rename's two paths apart.
  const statuses = git("show", "--format=", "-M", "-z", "--name-status", hash).split("\0")
  const counts = git("show", "--format=", "-M", "-z", "--numstat", hash).split("\0")
  const files: FileChange[] = []
  for (let i = 0; i < statuses.length - 1; ) {
    const letter = statuses[i++]?.[0] ?? ""
    const from = letter === "R" ? statuses[i++] : undefined
    const path = statuses[i++] ?? ""
    files.push({ path, ...(from ? { from } : {}), status: ({ A: "added", D: "deleted", R: "renamed" } as const)[letter as "A" | "D" | "R"] ?? "changed", added: 0, removed: 0 })
  }
  // A count is `added<TAB>removed<TAB>path`, or, for a rename, the counts with an empty path and the two paths after them.
  for (let i = 0, at = 0; i < counts.length - 1 && at < files.length; at++) {
    const [added = "0", removed = "0", path = ""] = (counts[i++] ?? "").split("\t")
    if (path === "") i += 2
    const file = files[at]
    if (!file) break
    if (added === "-") file.left = "binary"
    else Object.assign(file, { added: Number(added), removed: Number(removed) })
  }

  const colors = new Map<string, number>()
  const patches = new Map<string, string>()
  for (const part of git("show", "--format=", "-M", "--no-color", "-p", hash).split(/^diff --git /m).slice(1)) {
    const path = /^\+\+\+ b\/(.*)$/m.exec(part)?.[1] ?? /^rename to (.*)$/m.exec(part)?.[1] ?? /^--- a\/(.*)$/m.exec(part)?.[1]
    const start = part.search(/^@@ /m)
    if (path !== undefined && start >= 0) patches.set(path, part.slice(start).trimEnd())
  }
  for (const file of files) {
    if (file.left) continue
    if (file.status === "deleted") file.left = "deleted"
    else if (file.added + file.removed > LONG) file.left = "long"
    else {
      const patch = patches.get(file.path)
      if (patch) {
        file.patch = patch
        const colored = await colorPatch(patch, file.path.split(".").at(-1) ?? "", colors)
        if (colored) file.colored = colored
      }
    }
  }
  return { hash, subject, files, colors: [...colors.keys()] }
}

/** Each hunk's lines colored together, without their signs, so what spans lines, such as a comment, keeps its color. */
async function colorPatch(patch: string, extension: string, colors: Map<string, number>): Promise<(Shown[] | null)[] | undefined> {
  const lines = patch.split("\n")
  const out: (Shown[] | null)[] = lines.map(() => null)
  const numbered = (color: string) => colors.get(color) ?? colors.set(color, colors.size).size - 1
  for (let start = 0; start < lines.length; ) {
    let end = start + 1
    while (end < lines.length && !lines[end]?.startsWith("@@")) end++
    const at = [...Array(end - start - 1).keys()].map((i) => start + 1 + i).filter((i) => !lines[i]?.startsWith("\\"))
    start = end
    if (at.length === 0) continue
    const colored = await colorLines(at.map((i) => (lines[i] ?? "").slice(1)), extension)
    if (!colored) return undefined
    at.forEach((i, n) => (out[i] = (colored[n] ?? []).map(([text, color]): Shown => (color ? [text, numbered(color)] : text))))
  }
  return out
}
