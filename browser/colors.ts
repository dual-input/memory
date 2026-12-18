// The colors a note's code has: a profile's, as the profile extension gives them in VS Code and the docs
// on their pages, and any other language's as GitHub's themes give them, which the profile's colors are
// built on. The checkout of Dual Input beside this one says how (its profile extension's src/shiki.ts),
// and has Shiki, which does the work, so a color changed there changes here. Without that checkout, code
// shows in one color.

import { createRequire } from "node:module"
import path from "node:path"
import { pathToFileURL } from "node:url"

import { checkouts } from "../src/code.ts"

interface Token {
  content: string
  htmlStyle?: Record<string, string>
}

/** Where a piece of a profile would stand in one, which the grammar needs to know. */
type Standing = "top" | "entry" | "line" | "script"
interface Read {
  /** A piece of a profile, colored as it would be where it stands in one. */
  profile: (text: string, standing: Standing) => Token[][]
  /** Code in another language, by Shiki's name for it. */
  code: (text: string, lang: string) => Token[][]
}

/** The languages code in the notes and in Dual Input's commits is in, by Shiki's names. */
const LANGS = ["javascript", "typescript", "tsx", "rust", "json", "jsonc", "toml", "yaml", "markdown", "mdx", "css", "html", "powershell", "bash", "bat", "xml", "c", "cpp", "python"]

/** Shiki's name for a language as a code block's fence names it, or a file's extension does. */
const ALIASES: Record<string, string> = { js: "javascript", mjs: "javascript", cjs: "javascript", ts: "typescript", mts: "typescript", rs: "rust", yml: "yaml", md: "markdown", ps1: "powershell", sh: "bash", shell: "bash", cmd: "bat", h: "c", hpp: "cpp", py: "python", jsx: "tsx" }
export const langOf = (name: string) => [ALIASES[name] ?? name].find((lang) => LANGS.includes(lang))

async function load(): Promise<Read | undefined> {
  const root = checkouts()[0]
  if (!root) return undefined
  const { language, themes, tokensOf } = await import(pathToFileURL(path.join(root, "src/apps/profile-extension/src/shiki.ts")).href)
  const shiki = await import(pathToFileURL(createRequire(path.join(root, "package.json")).resolve("shiki")).href)
  const { light, dark } = await themes(shiki.bundledThemes)
  const highlighter = await shiki.createHighlighter({ langs: [...LANGS, language], themes: [light, dark] })
  return {
    profile: (text, standing) => tokensOf(highlighter, text, standing),
    code: (text, lang) => highlighter.codeToTokens(text, { lang, themes: { light: light.name, dark: dark.name }, defaultColor: false }).tokens,
  }
}

const escaped = (text: string) => text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")

function span({ content, htmlStyle = {} }: Token): string {
  const { "--shiki-light": light, "--shiki-dark": dark } = htmlStyle
  const bold = htmlStyle["--shiki-dark-font-weight"] === "bold" ? ";font-weight:600" : ""
  return light && dark ? `<span style="color:light-dark(${light},${dark})${bold}">${escaped(content)}</span>` : escaped(content)
}

const html = (lines: Token[][]) => lines.map((line) => line.map(span).join("")).join("\n")

/** A whole block: an entry, some of an entry's lines, or a write function, or code in another language. */
function block(read: Read, text: string, lang: string): string | undefined {
  if (lang === "yaml") return html(read.profile(text, /^\w+:\s*(#.*)?$/.test(text.split("\n")[0] ?? "") ? "entry" : "line"))
  if (lang === "js" && /\bwrite\(/.test(text)) return html(read.profile(text, "script"))
  const known = langOf(lang)
  return known && html(read.code(text, known))
}

/** Code in a sentence, when its own text says what it is: a sim name, a call, or a line of an entry. */
function inline(read: Read, text: string): string | undefined {
  // The sim writes a name after its kind, such as `K:AP_MASTER`, which takes the color names have in a profile.
  if (/^[A-Z]:/.test(text)) {
    const name = read.profile("read: A('x')", "line")[0]?.find(({ content }) => content === "x")
    return name && span({ ...name, content: text })
  }
  if (text === "state:") return html(read.profile(text, "top"))
  if (/^\w+: \S/.test(text) || /^(read|write|on|watch|default|ignore):$/.test(text)) return html(read.profile(text, "line"))
  if (/^((expect|wait|write|instrument|[A-Z])|\.(repeat|every|fallback))\(/.test(text)) return html(read.profile(text, "script"))
  return undefined
}

let reading: Promise<Read | undefined> | undefined
const held = new Map<string, string | undefined>()

const reader = () =>
  (reading ??= load().catch((error: unknown) => {
    console.warn(`Code shows in one color: ${error instanceof Error ? error.message : String(error)}`)
    return undefined
  }))

/** A piece of a line of code and its color, as CSS, unless it has the text's own. */
export type Piece = [text: string, color?: string]

/**
 * Lines of code in their colors, one for each line it's given, or nothing in a language we don't color.
 * The lines are colored together, so a string or a comment over several of them stays one.
 */
export async function colorLines(lines: string[], lang: string): Promise<Piece[][] | undefined> {
  const read = await reader()
  const known = langOf(lang)
  if (!read || !known) return undefined
  const colored = read.code(lines.join("\n"), known).map((line) =>
    line.map(({ content, htmlStyle = {} }): Piece => {
      const { "--shiki-light": light, "--shiki-dark": dark } = htmlStyle
      const bold = htmlStyle["--shiki-dark-font-weight"] === "bold" ? ";font-weight:600" : ""
      return light && dark ? [content, `color:light-dark(${light},${dark})${bold}`] : [content]
    }),
  )
  return colored.length === lines.length ? colored : undefined
}

/** Every piece of code in the notes that has colors, as HTML, by its text. */
export async function colored(files: { source: string }[]): Promise<Record<string, string>> {
  const read = await reader()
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
