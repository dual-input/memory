// The colors a note's code has: a profile's, as the profile extension gives them in VS Code and the docs
// on their pages. Dual Input's grammar and its two palettes come from the checkout beside this one, with
// Shiki, which runs the grammar, so a color changed there changes here. Without that checkout, code shows
// in one color.

import { readFileSync } from "node:fs"
import { createRequire } from "node:module"
import path from "node:path"
import { pathToFileURL } from "node:url"

import { checkouts } from "../src/code.ts"

interface Piece {
  content: string
  htmlStyle?: Record<string, string>
}

type Read = (text: string) => Piece[][]

/** What a piece of a profile stands in, since the grammar knows a key by its indent and the keys above it. */
const IN = {
  top: { above: "", indent: "" },
  state: { above: "state:\n", indent: "  " },
  entry: { above: "state:\n  entry:\n", indent: "    " },
  script: { above: "state:\n  entry:\n    write: |\n", indent: "      " },
}

async function load(): Promise<Read | undefined> {
  const root = checkouts()[0]
  if (!root) return undefined
  const extension = path.join(root, "src/apps/profile-extension")
  const json = (file: string) => JSON.parse(readFileSync(path.join(extension, file), "utf8"))
  const shiki = await import(pathToFileURL(createRequire(path.join(root, "package.json")).resolve("shiki")).href)
  const { palettes } = await import(pathToFileURL(path.join(extension, "src/palette.ts")).href)
  const both = palettes(json("package.json"))
  const theme = async (type: "light" | "dark") => {
    const base = (await shiki.bundledThemes[`github-${type}`]()).default
    return { ...base, name: type, tokenColors: [...base.tokenColors, ...both[type]] }
  }
  const grammar = json("syntaxes/dualinput-profile.tmLanguage.json")
  const highlighter = await shiki.createHighlighter({
    langs: ["javascript", { ...grammar, name: "profile", embeddedLangs: ["javascript"] }],
    themes: [await theme("light"), await theme("dark")],
  })
  return (text) => highlighter.codeToTokens(text, { lang: "profile", themes: { light: "light", dark: "dark" }, defaultColor: false }).tokens
}

const escaped = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")

function span({ content, htmlStyle = {} }: Piece): string {
  const { "--shiki-light": light, "--shiki-dark": dark } = htmlStyle
  const bold = htmlStyle["--shiki-dark-font-weight"] === "bold" ? ";font-weight:600" : ""
  return light && dark ? `<span style="color:light-dark(${light},${dark})${bold}">${escaped(content)}</span>` : escaped(content)
}

function within(read: Read, text: string, { above, indent }: { above: string; indent: string }): Piece[][] {
  const lines = read(above + text.replace(/^(?=.)/gm, indent)).slice(above.split("\n").length - 1)
  return lines.map((line) => {
    let skip = indent.length
    return line.flatMap((piece) => {
      const content = piece.content.slice(skip)
      skip = Math.max(0, skip - piece.content.length)
      return content ? [{ ...piece, content }] : []
    })
  })
}

const html = (lines: Piece[][]) => lines.map((line) => line.map(span).join("")).join("\n")

/** A whole block: an entry, some of an entry's lines, or a write function. */
function block(read: Read, text: string, lang: string): string | undefined {
  if (lang === "yaml") return html(within(read, text, /^\w+:\s*(#.*)?$/.test(text.split("\n")[0]!) ? IN.state : IN.entry))
  if (lang === "js" && /\bwrite\(/.test(text)) return html(within(read, text, IN.script))
  return undefined
}

/** Code in a sentence, when its own text says what it is: a sim name, a call, or a line of an entry. */
function inline(read: Read, text: string): string | undefined {
  // The sim writes a name after its kind, such as `K:AP_MASTER`, which takes the color names have in a profile.
  if (/^[A-Z]:/.test(text)) {
    const name = read(`state:\n  entry:\n    read: A('x')`)[2]!.find(({ content }) => content === "x")
    return name && span({ ...name, content: text })
  }
  if (text === "state:") return html(within(read, text, IN.top))
  if (/^\w+: \S/.test(text) || /^(read|write|on|watch|default|ignore):$/.test(text)) return html(within(read, text, IN.entry))
  if (/^(expect|wait|write|instrument|[A-Z])\(/.test(text)) return html(within(read, text, IN.script))
  if (/^\.(repeat|every|fallback)\(/.test(text)) return html(within(read, `write(H(''))${text}`, IN.script).map((line) => after(line, "write(H(''))".length)))
  return undefined
}

function after(line: Piece[], length: number): Piece[] {
  let skip = length
  return line.flatMap((piece) => {
    const content = piece.content.slice(skip)
    skip = Math.max(0, skip - piece.content.length)
    return content ? [{ ...piece, content }] : []
  })
}

let reading: Promise<Read | undefined> | undefined
const held = new Map<string, string | undefined>()

/** Every piece of code in the notes that has colors, as HTML, by its text. */
export async function colored(files: { source: string }[]): Promise<Record<string, string>> {
  const read = await (reading ??= load().catch((error: unknown) => {
    console.warn(`Code shows in one color: ${error instanceof Error ? error.message : String(error)}`)
    return undefined
  }))
  if (!read) return {}
  const found: Record<string, string> = {}
  const keep = (text: string, color: () => string | undefined) => {
    if (!held.has(text)) held.set(text, color())
    const made = held.get(text)
    if (made !== undefined) found[text] = made
  }
  for (const { source: written } of files) {
    const source = written.replaceAll("\r\n", "\n")
    for (const [, indent = "", lang = "", body = ""] of source.matchAll(/^( *)```(\w+)\n([\s\S]*?)\n *```$/gm)) {
      const text = body.replace(new RegExp(`^${indent}`, "gm"), "")
      keep(text, () => block(read, text, lang))
    }
    for (const [, text = ""] of source.replace(/^ *```[\s\S]*?^ *```$/gm, "").matchAll(/`([^`\n]+)`/g)) keep(text, () => inline(read, text))
  }
  return found
}
