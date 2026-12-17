// Reads the memory's files.

import { existsSync, readdirSync, readFileSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"

import { Memory, parse } from "./notes.ts"

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")

/** Every part and note as it is on disk, its path from the memory's root. */
export function sources(root = ROOT): { file: string; source: string }[] {
  return ["parts", "notes"].flatMap((folder) => {
    const at = path.join(root, folder)
    if (!existsSync(at)) return []
    return readdirSync(at, { recursive: true, withFileTypes: true })
      .filter((entry) => entry.isFile() && entry.name.endsWith(".md"))
      .map((entry) => path.join(entry.parentPath, entry.name))
      .sort()
      .map((file) => ({ file: path.relative(root, file).replaceAll("\\", "/"), source: readFileSync(file, "utf8") }))
  })
}

export function load(root = ROOT): Memory {
  return new Memory(sources(root).map(({ file, source }) => parse(file, source)))
}
