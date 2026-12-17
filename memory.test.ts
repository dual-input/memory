// Breaks notes one way at a time and expects the check to say so.
//
//   node --test memory.test.ts

import assert from "node:assert/strict"
import { execFileSync } from "node:child_process"
import { cpSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs"
import os from "node:os"
import path from "node:path"
import { after, before, test } from "node:test"
import { pathToFileURL } from "node:url"

import { names } from "./src/code.ts"
import { search, words } from "./src/find.ts"
import { Memory, parse } from "./src/notes.ts"

const HERE = import.meta.dirname
let dir: string
let code: string

const PART = "---\ntitle: A part\nkind: overview\nname: Knobs\ndate: 2026-12-01\n---\n"
const FINDING = "---\ntitle: The knob turns\nkind: finding\nabout: [knobs]\ndate: 2026-12-01\nevidence: measured\nseen_on: [MSFS 2024]\n---\n\nIt does.\n"
const DECISION = "---\ntitle: We turn the knob\nkind: decision\nabout: [knobs]\ndate: 2026-12-02\nrests_on: [does-the-knob-turn]\ncode: [src/knob.rs]\n---\n\nSince [it turns](does-the-knob-turn.md).\n\n## History\n\n- 2026-12-02: We left it alone, and nothing turned.\n"
const CHANGE = "---\ntitle: The knob was built\nkind: change\nabout: [knobs]\ndate: 2026-12-01\ncode: [src/gone.rs]\n---\n\nIt was.\n"

// The check runs as it does for a person, in a copy of this repository with notes of its own.
before(() => {
  dir = mkdtempSync(path.join(os.tmpdir(), "memory-test-"))
  code = path.join(dir, "dualinput")
  mkdirSync(path.join(code, ".git"), { recursive: true })
  mkdirSync(path.join(code, "src"), { recursive: true })
  writeFileSync(path.join(code, "src/knob.rs"), "")
  mkdirSync(path.join(dir, "memory"))
  for (const from of ["memory.ts", "src", "package.json"]) cpSync(path.join(HERE, from), path.join(dir, "memory", from), { recursive: true })
  for (const folder of ["notes", "parts"]) mkdirSync(path.join(dir, "memory", folder))
  put("parts/knobs.md", PART)
  put("notes/does-the-knob-turn.md", FINDING)
  put("notes/why-turn-the-knob.md", DECISION)
  put("notes/2026-12-01-the-knob.md", CHANGE)
  const git = (...args: string[]) => execFileSync("git", args, { cwd: path.join(dir, "memory"), stdio: "ignore" })
  git("init")
  git("add", "-A")
  git("-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-m", "start", "--no-verify")
})
after(() => rmSync(dir, { recursive: true, force: true }))

function put(file: string, text: string): void {
  writeFileSync(path.join(dir, "memory", file), text)
}

function check(): string {
  try {
    return execFileSync(process.execPath, ["memory.ts", "check"], { cwd: path.join(dir, "memory"), env: { ...process.env, DUALINPUT_CODE: code }, encoding: "utf8" })
  } catch (error) {
    return (error as { stdout: string }).stdout
  }
}

/** Puts `text` in `file`, checks, and puts `back` again. */
function broken(file: string, text: string, back: string): string {
  put(file, text)
  const said = check()
  put(file, back)
  return said
}

const decision = (from: string | RegExp, to: string) => broken("notes/why-turn-the-knob.md", DECISION.replace(from, to), DECISION)

test("notes with nothing wrong pass", () => assert.match(check(), /4 files, nothing wrong/))

test("a name that doesn't exist", () => {
  assert.match(decision("about: [knobs]", "about: [knob]"), /about `knob`, and parts\/knob\.md doesn't exist/)
  assert.match(decision("[does-the-knob-turn]", "[does-it]"), /`rests_on` names `does-it`/)
  assert.match(decision("[does-the-knob-turn]", "[2026-12-01-the-knob]"), /which is a change, not a finding/)
})

test("a broken link", () => assert.match(decision("(does-the-knob-turn.md)", "(does-it.md)"), /links to `notes\/does-it\.md`, which doesn't exist/))

test("a code path that isn't there, except in a change, which is never rewritten", () => {
  assert.match(decision("src/knob.rs", "src/knobs.rs"), /`src\/knobs\.rs` isn't in Dual Input's code/)
  assert.doesNotMatch(check(), /gone\.rs/)
})

test("an answer that changed with no word of the old one", () => {
  assert.match(decision("We turn the knob", "We leave the knob"), /its answer was "We turn the knob"/)
  const told = DECISION.replace("We turn the knob", "We leave the knob").replace("- 2026-12-02: We", "- 2026-12-02: We turned it, and it broke.\n- 2026-12-02: We")
  assert.match(broken("notes/why-turn-the-knob.md", told, DECISION), /nothing wrong/)
})

test("a new answer lists the notes that link to it, and fails nothing", () => {
  const turned = `${FINDING.replace("The knob turns", "The knob sticks")}\n## History\n\n- 2026-12-01: It turned, until it was oiled.\n`
  const said = broken("notes/does-the-knob-turn.md", turned, FINDING)
  assert.match(said, /nothing wrong/)
  assert.match(said, /why-turn-the-knob\.md, for notes\/does-the-knob-turn\.md/)
  assert.doesNotMatch(check(), /Read these again/)
})

test("a change that was rewritten", () => assert.match(broken("notes/2026-12-01-the-knob.md", CHANGE.replace("It was.", "It wasn't."), CHANGE), /never rewritten/))

test("a note that was deleted", () => {
  rmSync(path.join(dir, "memory/notes/2026-12-01-the-knob.md"))
  const said = check()
  put("notes/2026-12-01-the-knob.md", CHANGE)
  assert.match(said, /it's gone, and no note is deleted/)
})

test("a header YAML would read another way", () => {
  assert.match(decision("title: We turn the knob", "title: The knob: we turn it"), /needs double quotes/)
  assert.match(decision("rests_on", "rest_on"), /`rest_on` is no field of a decision/)
})

test("an item that's done with nothing to show for it", () => {
  const item = "---\ntitle: Turn it\nkind: item\nabout: [knobs]\ndate: 2026-12-01\ntype: feature\nstate: done\n---\n"
  put("notes/turn-it.md", item)
  const said = check()
  rmSync(path.join(dir, "memory/notes/turn-it.md"))
  assert.match(said, /`led_to` names nothing/)
})

test("a `#` inside a code block is no heading", () => {
  const note = parse("notes/a.md", `${FINDING}\n\`\`\`sh\n## History\n# a comment\n\`\`\`\n`)
  assert.equal(note.history.length, 0)
  assert.deepEqual(note.problems, [])
})

test("search finds a note by another form of its words", () => {
  const memory = new Memory([parse("parts/knobs.md", PART), parse("notes/does-the-knob-turn.md", FINDING), parse("notes/why-turn-the-knob.md", DECISION)])
  assert.deepEqual(words("writes writing write"), ["writ", "writ", "writ"])
  assert.deepEqual(search(memory, "did anything turning break").map((note) => note.name).sort(), ["does-the-knob-turn", "why-turn-the-knob"])
})

test("the hook sends an agent from an old file to the part that replaced it, once", async () => {
  const { onFile } = await import(pathToFileURL(path.join(dir, "memory/src/hook.ts")).href)
  mkdirSync(path.join(code, "record"), { recursive: true })
  writeFileSync(path.join(code, "record/knobs.md"), "")
  put("parts/knobs.md", PART.replace("name: Knobs", "name: Knobs\nreplaces: [record/knobs.md]"))
  const open = (file: string) => onFile({ session_id: path.basename(dir), tool_input: { file_path: path.join(code, file) } }, code)
  assert.match(open("record/knobs.md"), /under Knobs: start at .*knobs\.md/)
  assert.equal(open("record/knobs.md"), undefined)
  assert.match(open("src/knob.rs"), /- decision: We turn the knob/)
  put("parts/knobs.md", PART)
  rmSync(path.join(os.tmpdir(), "dualinput-memory", `${path.basename(dir)}.json`), { force: true })
})

test("a folder in `code` names the files in it", () => {
  assert.ok(names("src/engine/", "src/engine/lib.rs"))
  assert.ok(!names("src/engine/", "src/engines/lib.rs"))
})
