// Has fresh agents write many notes at once, and others check what they wrote. It's for moving a piece of the
// old record: an agent that has read everything writes for itself, and one that has only the sources and who
// reads the notes writes for the reader. A fresh writer gets facts wrong too, so nothing it writes goes
// unchecked.
//
// It works in a folder of its own, outside any repository, so the agents see no instructions but these:
//
//   list.md     what to write, which you make. A `## ` heading starts a batch, about five notes for one agent,
//               and each note is a line: `- notes/findings/its-name.md: a finding, about [sim/loading], from ...`
//               Every writer sees the other batches' lines too, so it leaves their topics to them and links there.
//   sources/    Dual Input as its main branch is now, which this makes
//   memory/     the memory as it is now, with the new notes in it as they're written
//   before/     each new note as its writer left it
//   reports/    what each checker changed, what it couldn't confirm, and what the old pages have that no note does
//
//   missing.md  what old pages say that no note does, from `missing`
//
// Claude writes and Gemini checks, since a model of another family catches what the writer's own would pass over.
// `--model <id>`, `--checker <id>`, `--effort <level>`, and `--no-check` change that: `claude-*` runs Claude Code
// (`claude`), and Gemini / Antigravity slugs such as `gemini-4-neon-xhigh` run Antigravity CLI (`agy`).
//
// Read the reports, then copy the notes here yourself. Run again, it goes on where it stopped. A checker reads the
// old pages its batch names anyway, so its report also says what they have that no note does. `missing` asks that
// alone, for old pages that no batch names.

import { execFileSync, spawn } from "node:child_process"
import { cpSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import path from "node:path"

import { checkouts } from "./code.ts"
import { ROOT } from "./load.ts"

const WRITER = "claude-opus-5-6"
/** Checks the notes, and looks for what's missing. */
const CHECKER = "gemini-4-neon-xhigh"
/** Claude's effort. Antigravity's is in the model's name. */
const EFFORT = "xhigh"
const AT_ONCE = 2

export interface WriteOptions {
  /** Model for writing, WRITER by default, or for `missing`, CHECKER by default. */
  model?: string
  /** Model for checking. Defaults to CHECKER. */
  checker?: string
  /** Reasoning effort, for every agent of the run. Defaults to EFFORT for Claude, and to the model's own for Antigravity. */
  effort?: string
  /** Skip the checking pass, leaving raw drafts in `memory/` and `before/`. */
  noCheck?: boolean
}

/** Dual Input's folders an agent may need, without the experiments' raw logs and pictures. */
const SOURCES = ["src", "tools", "docs", "record", "experiments", ".claude", ":(exclude)*.ndjson*", ":(exclude)*.png", ":(exclude)*.webp", ":(exclude)*.jpg", ":(exclude)*.wav"]

interface Batch {
  name: string
  /** The batch's lines of the list, as they are. */
  list: string
  files: string[]
}

export async function write(folder: string, options: WriteOptions = {}): Promise<number> {
  const at = (...names: string[]) => path.join(path.resolve(folder), ...names)
  if (!existsSync(at("list.md"))) throw new Error(`${at("list.md")} isn't there. src/write.ts says what goes in it`)
  const batches = batchesIn(readFileSync(at("list.md"), "utf8"))
  if (batches.length === 0) throw new Error("list.md names no note, as `- notes/findings/its-name.md: ...`")

  gather(at())
  for (const made of ["before", "reports"]) mkdirSync(at(made), { recursive: true })

  const writer = options.model ?? WRITER
  const checker = options.checker ?? CHECKER
  const system = `# Who reads the project memory\n\n${readers()}`
  const each = async (work: (batch: Batch, number: number) => Promise<void>) => {
    const waiting = batches.map((batch, i) => [batch, i + 1] as const)
    await Promise.all(Array.from({ length: AT_ONCE }, async () => { for (let next; (next = waiting.shift()); ) await work(...next) }))
  }

  await each(async (batch, number) => {
    const kept = (file: string) => at("before", file.replaceAll("/", "--"))
    if (batch.files.every((file) => existsSync(kept(file)))) return
    const others = otherNotes(batches, batch)
    console.log(await agent(`write ${number} (${batch.name})`, writing(batch, others), system, at(), writer, options.effort))
    for (const file of batch.files) if (existsSync(at("memory", file))) cpSync(at("memory", file), kept(file))
  })
  const missing = batches.flatMap(({ files }) => files).filter((file) => !existsSync(at("memory", file)))
  if (missing.length > 0) {
    console.log(`\nNot written, so nothing is checked yet. Run this again for them:\n${missing.map((file) => `  ${file}`).join("\n")}`)
    return 1
  }
  if (options.noCheck) {
    console.log(`\nAll written (checking skipped). Drafts are in ${at("memory")} and ${at("before")}.`)
    return 0
  }
  await each(async (batch, number) => {
    if (existsSync(at("reports", `${number}.md`))) return
    console.log(await agent(`check ${number} (${batch.name})`, checking(batch, number), system, at(), checker, options.effort))
  })
  const unchecked = batches.filter((_batch, i) => !existsSync(at("reports", `${i + 1}.md`)))
  console.log(unchecked.length > 0 ? `\nNot checked: ${unchecked.map(({ name }) => name).join(", ")}. Run this again for them.` : `\nAll written and checked. Read ${at("reports")}, then copy the notes from ${at("memory")}.`)
  return unchecked.length > 0 ? 1 : 0
}

/** Looks for what old pages say that no note does, with the memory as it is here now, and writes missing.md. */
export async function missing(folder: string, pages: string[], options: WriteOptions = {}): Promise<number> {
  const at = path.resolve(folder)
  rmSync(path.join(at, "memory"), { recursive: true, force: true })
  gather(at)
  for (const page of pages) if (!existsSync(path.join(at, "sources", page))) throw new Error(`${page} isn't in the folder's sources`)
  const model = options.model ?? CHECKER
  console.log(await agent("missing", comparing(pages), `# Who reads the project memory\n\n${readers()}`, at, model, options.effort))
  return existsSync(path.join(at, "missing.md")) ? 0 : 1
}

/** Puts Dual Input's files and the memory in the agents' folder, unless they're there. */
function gather(folder: string): void {
  const at = (...names: string[]) => path.join(folder, ...names)
  const code = checkouts()[0]
  if (!code) throw new Error("the agents read Dual Input's code, so it has to be checked out beside the memory")
  if (!existsSync(at("sources"))) {
    mkdirSync(at("sources"), { recursive: true })
    execFileSync("git", ["archive", "-o", at("sources.tar"), "main", "--", ...SOURCES], { cwd: code })
    execFileSync("tar", ["-xf", at("sources.tar"), "-C", at("sources")])
    rmSync(at("sources.tar"))
    // An agent that can't find a result's picture or recording would say it wasn't kept, so it's told what was left out.
    const tree = execFileSync("git", ["ls-tree", "-r", "--name-only", "main", "--", "src", "tools", "docs", "record", "experiments", ".claude"], { cwd: code, encoding: "utf8", maxBuffer: 1 << 28 })
    const left = tree.split("\n").filter((file) => /\.ndjson|\.(png|webp|jpg|wav)$/.test(file))
    writeFileSync(at("sources", "LEFT-OUT.txt"), `These files are in Dual Input's repository, and left out of sources/ to save room:\n\n${left.join("\n")}\n`)
  }
  if (!existsSync(at("memory"))) for (const part of ["README.md", "parts", "notes"]) cpSync(path.join(ROOT, part), at("memory", part), { recursive: true })
}

export function batchesIn(list: string): Batch[] {
  return list
    .replaceAll("\r\n", "\n")
    .split(/^## /m)
    .map((part, i) => ({ name: i === 0 ? "notes" : (part.split("\n")[0] ?? "").trim(), list: (i === 0 ? part : part.slice(part.indexOf("\n") + 1)).trim() }))
    .map((batch) => ({ ...batch, files: [...batch.list.matchAll(/^- ((?:notes|parts)\/\S+\.md)/gm)].map(([, file = ""]) => file) }))
    .filter(({ files }) => files.length > 0)
}

/** The note lines other batches in `list.md` are writing, so a writer knows what belongs elsewhere and what path to link to. */
export function otherNotes(batches: Batch[], current: Batch): string[] {
  return batches
    .filter((batch) => batch !== current)
    .flatMap((batch) => batch.list.split("\n").filter((line) => /^- (?:notes|parts)\/\S+\.md/.test(line)))
}

/** Whether `model` runs through Claude Code (`claude`) rather than Antigravity CLI (`agy`). */
export function isClaude(model: string): boolean {
  return /^(claude-|opus|sonnet|haiku|fable)/.test(model)
}

/** What the README says about who reads the notes, which is all a writer is told about how to write. */
function readers(): string {
  const said = /^## Who reads the notes\n\n([\s\S]*?)(?=\n## )/m.exec(readFileSync(path.join(ROOT, "README.md"), "utf8").replaceAll("\r\n", "\n"))?.[1]
  if (!said) throw new Error("README.md has no section `Who reads the notes`, which the writers are given")
  return said.trim()
}

const ABOUT = "memory/ holds Dual Input's project memory: small notes on how it works, why, what we found out, what changed, and what's open. memory/README.md says what each kind of note is and what its header holds."

const where = () =>
  `sources/ holds Dual Input as it is today: the code (src, tools), the docs, the old record (record), which these notes replace, and the experiments. Work only inside this folder (sources/, memory/, reports/). Pictures, recordings, and sound are left out to save room, so a result that isn't here may still be kept: sources/LEFT-OUT.txt lists them. Where something disagrees with the code, the code is right. Today is ${new Date().toLocaleDateString("sv")}.`

export const writing = ({ list }: Batch, others: string[] = []) => {
  const beside =
    others.length > 0
      ? `\n\nOther agents are writing these in the same move — leave what belongs in them to them, and link to their paths where it helps:\n\n${others.join("\n")}`
      : ""
  return `${ABOUT}

Write these, in memory/:

${list}${beside}

${where()} Before you write, read what each one names, and the code it's about. Keep each note to its own question: where something belongs in another note—already in memory/ or listed above—say only what this note needs and link to it. "The user" in the record is the person who runs the project; write "we" for decisions.

The file names are fixed, and the titles are yours. Reply with one line when all are written.`
}

/** What counts as lost when an old page goes, for a check and for `missing`. */
const LOST = `Find what would be lost: anything on the pages that still holds today, that someone working on Dual Input could need, and that neither a note in memory/ nor a comment in the code says. Check against the code that it still holds before you list it. Facts about the sim or an aircraft count too, wherever in memory/ they'd go.

It isn't lost, so leave it out, when it's only:

- a plan for what's built now, or what a design changed in other documents
- a list of test cases that the tests have, or a budget that a test or bench checks
- how something used to work, or what a page used to say
- the same thing in other words, or in more detail than anyone would look for
- about something the pages share with a part of Dual Input that has no notes yet`

const EACH_LOST = "for each thing that would be lost, what it is in a sentence or two, where the old page says it (file and line), where in the code it shows or why you trust it, and which note it belongs in, or the question a new note would answer. The ones that matter most first. If there's little or nothing, say so. A short list you're sure of beats a long one."

export const checking = ({ list }: Batch, number: number) => `${ABOUT}

These were just written by someone who had read the sources:

${list}

Find out whether what they say is true, and correct what isn't, in the files. ${where()} Check how something works, numbers, dates, names in the code, what was measured and in which aircraft, what a pilot or a profile's author would see, and what a text says about the notes it links to. Check the headers too: the parts in \`about\`, the dates, and that each path in \`code\` exists.

- Change what's wrong, and only that. Keep each text's shape and its way of speaking.
- Check links to the other notes in memory/ (including sibling notes written in this move), and note in the report if a file duplicates detail that belongs in another note.
- The texts are public: take out a person's name, a PC's name, a home folder, and anything from a private record.

As you read the old pages for that, look for what the texts leave out, since the pages in record/ that the list names are about to be deleted. Read each of those whole, not only the sections named, and of a log, the entries named. ${LOST}

Then write reports/${number}.md. First, for each file, what was wrong, quoted, with the file and line that shows it and what you changed it to, and what you couldn't confirm. Then, under a heading "Missing", ${EACH_LOST} Don't write those into the texts yourself. Reply with one line when it's written.`

const comparing = (pages: string[]) => `${ABOUT}

Notes have replaced these old pages, which are about to be deleted:

${pages.map((page) => `- ${page}`).join("\n")}

${where()} Read all of those pages, and all the notes on what they're about, with the parts they're in. ${LOST}

Write missing.md: ${EACH_LOST} Reply with one line when it's written.`

/** Runs one agent in the folder, which can read and write files there and nothing else, and says how it went. */
function agent(name: string, prompt: string, system: string, cwd: string, model: string, effort?: string): Promise<string> {
  return isClaude(model) ? runClaude(name, prompt, system, cwd, model, effort) : runAgy(name, prompt, system, cwd, model, effort)
}

function runClaude(name: string, prompt: string, system: string, cwd: string, model: string, effort?: string): Promise<string> {
  const args = [
    "-p",
    "--model", model,
    "--effort", effort ?? EFFORT,
    "--setting-sources", "project",
    "--strict-mcp-config",
    "--disable-slash-commands",
    "--tools", "Read,Grep,Glob,Edit,Write",
    "--permission-mode", "acceptEdits",
    "--no-session-persistence",
    "--output-format", "json",
    "--append-system-prompt", system,
  ]
  return new Promise((resolve) => {
    const child = spawn("claude", args, { cwd, stdio: ["pipe", "pipe", "pipe"], windowsHide: true })
    let out = ""
    let err = ""
    child.stdout.on("data", (chunk) => (out += chunk))
    child.stderr.on("data", (chunk) => (err += chunk))
    child.on("error", (error) => resolve(`${name}: ${error.message}`))
    child.on("close", () => {
      try {
        const { total_cost_usd: cost, duration_ms: took, result } = JSON.parse(out) as { total_cost_usd: number; duration_ms: number; result: string }
        resolve(`${name}: $${cost.toFixed(2)}, ${(took / 60_000).toFixed(1)} min: ${result.slice(0, 200)}`)
      } catch {
        resolve(`${name}: ${(out || err).slice(0, 400)}`)
      }
    })
    child.stdin.end(prompt)
  })
}

function runAgy(name: string, prompt: string, system: string, cwd: string, model: string, effort?: string): Promise<string> {
  // Antigravity CLI loads GEMINI.md from the workspace root as its always-on rule, matching Claude's --append-system-prompt.
  writeFileSync(path.join(cwd, "GEMINI.md"), `${system}\n`)
  const settings = JSON.stringify({ permissions: { deny: ["web(*)", "mcp(*)"] } })
  const args = [
    "--model", model,
    ...(effort ? ["--effort", effort] : []),
    "--mode", "auto",
    "--disable-slash-commands",
    "--settings", settings,
    "--output-format", "json",
    "-p", prompt,
  ]
  return new Promise((resolve) => {
    const child = spawn("agy", args, { cwd, stdio: ["ignore", "pipe", "pipe"], windowsHide: true })
    let out = ""
    let err = ""
    child.stdout.on("data", (chunk) => (out += chunk))
    child.stderr.on("data", (chunk) => (err += chunk))
    child.on("error", (error) => resolve(`${name}: ${error.message}`))
    child.on("close", () => {
      try {
        const parsed = JSON.parse(out) as {
          status?: string
          duration_seconds?: number
          response?: string
          error?: string
          usage?: { input_tokens?: number; output_tokens?: number; cache_read_tokens?: number }
        }
        const mins = ((parsed.duration_seconds ?? 0) / 60).toFixed(1)
        const u = parsed.usage
        const tokens = u ? `${Math.round((u.input_tokens ?? 0) / 1000)}k in / ${((u.cache_read_tokens ?? 0) / 1e6).toFixed(2)}M cache / ${Math.round((u.output_tokens ?? 0) / 1000)}k out` : ""
        if (parsed.status !== "SUCCESS") return resolve(`${name}: ${parsed.status ?? "ERROR"} (${mins} min): ${(parsed.error || parsed.response || err).slice(0, 300)}`)
        resolve(`${name}: ${mins} min${tokens ? ` (${tokens})` : ""}: ${(parsed.response ?? "").trim().slice(0, 200)}`)
      } catch {
        resolve(`${name}: ${(out || err).slice(0, 400)}`)
      }
    })
  })
}
