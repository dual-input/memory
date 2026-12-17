// Finds Dual Input's code, which the notes name by path: the `dualinput` folder beside this one,
// and every worktree made from it, since a note about new code is written before the code lands.

import { existsSync, readdirSync, readFileSync, statSync } from "node:fs"
import path from "node:path"

import { ROOT } from "./notes.ts"

let found: string[] | undefined

/** Dual Input's main checkout and its worktrees, or none on a PC that has only the memory. */
export function checkouts(): string[] {
  if (found) return found
  const main = process.env["DUALINPUT_CODE"] ?? path.join(path.dirname(ROOT), "dualinput")
  if (!existsSync(path.join(main, ".git"))) return (found = [])
  const trees = path.join(main, ".git", "worktrees")
  const others = existsSync(trees)
    ? readdirSync(trees).flatMap((name) => {
        const file = path.join(trees, name, "gitdir")
        return existsSync(file) ? [path.dirname(readFileSync(file, "utf8").trim())] : []
      })
    : []
  return (found = [main, ...others.filter(existsSync)])
}

export function codeExists(file: string): boolean {
  return checkouts().some((root) => existsSync(path.join(root, file)))
}

/**
 * `file`'s path from its checkout's root, with forward slashes, and the main checkout it belongs
 * to. A worktree's root holds a `.git` file that names the main checkout's folder for it.
 */
export function locate(file: string): { rel: string; main: string } | undefined {
  for (let dir = path.dirname(path.resolve(file)); ; dir = path.dirname(dir)) {
    const git = path.join(dir, ".git")
    if (existsSync(git)) {
      const rel = path.relative(dir, path.resolve(file)).replaceAll("\\", "/")
      if (statSync(git).isDirectory()) return { rel, main: dir }
      const home = /^gitdir: (.*)[\\/]\.git[\\/]worktrees[\\/]/.exec(readFileSync(git, "utf8"))?.[1]
      return { rel, main: home ? path.resolve(home) : dir }
    }
    if (path.dirname(dir) === dir) return undefined
  }
}

/** Whether a note's `code` entry names `rel`: the file itself, or a folder it's in. */
export function names(entry: string, rel: string): boolean {
  const at = entry.replace(/\/$/, "").toLowerCase()
  const file = rel.toLowerCase()
  return file === at || file.startsWith(`${at}/`)
}
