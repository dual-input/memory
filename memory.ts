#!/usr/bin/env node
// Dual Input's project memory, from a terminal. README.md says what it is and how to write in it.

import { existsSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { parseArgs } from "node:util"

import { affected, changed, check } from "./src/check.ts"
import { checkouts, locate } from "./src/code.ts"
import { forFile, grouped, items, line, resting, search, tree } from "./src/find.ts"
import { KINDS, load, marked, type Memory, type Note } from "./src/notes.ts"

const HELP = `node memory.ts <command>

  search <words>            the notes that best answer a question, best first
                              --kind <kind>, --part <part>, --all for more than 10
  part [<part>]             every part, or what's under one
  file <path>               the notes that name a file of Dual Input's code
  items                     the open items
                              --state, --type, --part, --needs <sim, crew, or an item>
  sim                       everything waiting on the sim
  rests <note>              what to look at again if a note turns out wrong
  check                     what's wrong with the notes
                              --changed for the ones not committed yet, --base <commit>
  serve                     the browser, on http://localhost:5195
                              --lan to open it from other devices too, --port <port>`

export async function run(args: string[]): Promise<number> {
  const { values, positionals } = parseArgs({
    args,
    allowPositionals: true,
    options: {
      kind: { type: "string" },
      part: { type: "string" },
      state: { type: "string" },
      type: { type: "string" },
      needs: { type: "string" },
      base: { type: "string" },
      port: { type: "string" },
      lan: { type: "boolean" },
      all: { type: "boolean" },
      changed: { type: "boolean" },
    },
  })
  const [command, ...rest] = positionals
  const memory = load()
  const print = (text: string) => console.log(text || "Nothing.")

  switch (command) {
    case "search": {
      if (rest.length === 0) return fail("search takes words, as `search why does a toggle wait`")
      const kind = values.kind && KINDS.find((k) => k.startsWith(values.kind ?? ""))
      if (values.kind && !kind) return fail(`no kind is \`${values.kind}\`: they're ${KINDS.join(", ")}`)
      const part = values.part && partAt(memory, values.part)
      if (values.part && !part) return fail(noPart(values.part))
      const under = part ? new Set(memory.under(part.name)) : undefined
      const found = search(memory, rest.join(" "), (note) => (!kind || note.kind === kind) && (!under || under.has(note)))
      const shown = values.all ? found : found.slice(0, 10)
      print(shown.map((note) => line(note)).join("\n") + (found.length > shown.length ? `\n\n${found.length - shown.length} more with --all` : ""))
      return 0
    }
    case "part":
    case "parts": {
      const name = rest[0]
      if (!name) {
        print(tree(memory))
        return 0
      }
      const part = partAt(memory, name)
      if (!part) return fail(noPart(name))
      const below = tree(memory, part.name)
      print([`${part.name}  ${marked(part)}\n${part.file}`, below, grouped(memory.under(part.name))].filter(Boolean).join("\n\n"))
      return 0
    }
    case "file": {
      if (!rest[0]) return fail("file takes a path of Dual Input's code")
      // A path inside a checkout loses its way there, and any other is taken as one from the root.
      const at = existsSync(rest[0]) ? locate(rest[0]) : undefined
      const rel = at && checkouts()[0] === at.main ? at.rel : rest[0].replaceAll("\\", "/")
      print(forFile(memory, rel).map((note) => line(note)).join("\n"))
      return 0
    }
    case "items":
    case "sim": {
      const needs = command === "sim" ? "sim" : values.needs
      print(items(memory, { state: values.state, type: values.type, part: values.part, needs }).map((note) => line(note)).join("\n"))
      return 0
    }
    case "rests": {
      const note = rest[0] && noteAt(memory, rest[0])
      if (!note) return fail(rest[0] ? `no note is \`${rest[0]}\`` : "rests takes a note's name")
      const { rests, links } = resting(memory, note)
      print(
        [
          line(note),
          rests.length > 0 ? `Rests on it:\n${rests.map((n) => line(n)).join("\n")}` : "Nothing rests on it.",
          links.length > 0 ? `Links to it:\n${links.map((n) => line(n)).join("\n")}` : "",
        ]
          .filter(Boolean)
          .join("\n\n"),
      )
      return 0
    }
    case "check": {
      const found = check(memory, { only: values.changed ? changed() : undefined, base: values.base })
      for (const { file, message } of found) console.log(`${file}: ${message}`)
      console.log(found.length === 0 ? `${memory.all().length} files, nothing wrong.` : `\n${found.length} ${found.length === 1 ? "problem" : "problems"}.`)
      const again = affected(memory, values.base)
      if (again.length > 0) {
        console.log("\nRead these again, since each links to a note whose answer changed:")
        for (const { note, by } of again) console.log(`  ${note.file}, for ${by.file}`)
      }
      return found.length === 0 ? 0 : 1
    }
    case "serve": {
      const { serve } = await import("./src/browser.ts")
      serve(Number(values.port ?? 5195), values.lan)
      return 0
    }
    default:
      console.log(HELP)
      return command ? 1 : 0
  }
}

function fail(message: string): number {
  console.error(message)
  return 1
}

/** A part by its name, by the end of its name, or by one of its other names. */
function partAt(memory: Memory, name: string): Note | undefined {
  const asked = name.toLowerCase().replace(/^parts\//, "").replace(/\.md$/, "")
  const all = [...memory.parts.values()]
  return (
    memory.parts.get(asked) ??
    all.find((part) => part.name.endsWith(`/${asked}`)) ??
    all.find((part) => [part.header["also"] ?? []].flat().some((other) => other.toLowerCase() === asked))
  )
}

function noteAt(memory: Memory, name: string): Note | undefined {
  const asked = name.replaceAll("\\", "/").replace(/^.*\b(?:notes|parts)\//, "").replace(/\.md$/, "")
  return memory.notes.get(asked) ?? memory.parts.get(asked)
}

function noPart(name: string): string {
  return `no part is \`${name}\`: \`part\` with no name lists them`
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = await run(process.argv.slice(2))
