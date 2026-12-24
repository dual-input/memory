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

import { activity, whatChanged } from "./browser/notes-history.ts"
import { plainText } from "./browser/plain-text.ts"
import { asTyped, search, words } from "./src/find.ts"
import { answer, FOLDERS, marked, Memory, names, parse, split, takenBack } from "./src/notes.ts"
import { releasesIn } from "./src/releases.ts"
import { batchesIn, checking, isClaude, otherNotes, writing } from "./src/write.ts"

const HERE = import.meta.dirname
let dir: string
let code: string

const PART = "---\nname: Knobs\ndate: 2026-12-01\n---\n\nA [knob](../notes/changes/2026-12-01-the-knob.md) is round. It has steps.\n\nMore.\n"
const FINDING = "---\ntitle: Does the knob turn?\nabout: [knobs]\ndate: 2026-12-01\nevidence: measured\nseen_on: [MSFS 2024]\n---\n\nIt does.\n"
const DECISION = "---\ntitle: Why turn the knob?\nabout: [knobs]\ndate: 2026-12-02\nrests_on: [does-the-knob-turn]\ncode: [src/knob.rs]\n---\n\nSince [it turns](../findings/does-the-knob-turn.md).\n\n## History\n\n- 2026-12-02: We left it alone, and nothing turned.\n"
const CHANGE = "---\ntitle: The knob was built\nabout: [knobs]\ndate: 2026-12-01\ncode: [src/gone.rs]\n---\n\nIt was.\n"

// The check runs as it does for a person, in a copy of this repository with notes of its own.
before(() => {
  dir = mkdtempSync(path.join(os.tmpdir(), "memory-test-"))
  code = path.join(dir, "dualinput")
  mkdirSync(path.join(code, ".git"), { recursive: true })
  mkdirSync(path.join(code, "src"), { recursive: true })
  writeFileSync(path.join(code, "src/knob.rs"), "")
  mkdirSync(path.join(dir, "memory"))
  for (const from of ["memory.ts", "src", "package.json"]) cpSync(path.join(HERE, from), path.join(dir, "memory", from), { recursive: true })
  for (const folder of ["parts", ...Object.keys(FOLDERS).map((name) => `notes/${name}`)]) mkdirSync(path.join(dir, "memory", folder), { recursive: true })
  put("parts/knobs.md", PART)
  put("notes/findings/does-the-knob-turn.md", FINDING)
  put("notes/decisions/why-turn-the-knob.md", DECISION)
  put("notes/changes/2026-12-01-the-knob.md", CHANGE)
  // The notes were written on a day before the tests run, since one written the day it's deleted may be.
  const git = (...args: string[]) => execFileSync("git", args, { cwd: path.join(dir, "memory"), stdio: "ignore", env: { ...process.env, GIT_AUTHOR_DATE: "2026-12-01T12:00:00", GIT_COMMITTER_DATE: "2026-12-01T12:00:00" } })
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

const decision = (from: string | RegExp, to: string) => broken("notes/decisions/why-turn-the-knob.md", DECISION.replace(from, to), DECISION)

test("notes with nothing wrong pass", () => assert.match(check(), /4 files, nothing wrong/))

test("a name that doesn't exist", () => {
  assert.match(decision("about: [knobs]", "about: [knob]"), /about `knob`, and parts\/knob\.md doesn't exist/)
  assert.match(decision("[does-the-knob-turn]", "[does-it]"), /`rests_on` names `does-it`/)
  assert.match(decision("[does-the-knob-turn]", "[2026-12-01-the-knob]"), /which is a change, not a finding/)
})

test("a broken link", () => assert.match(decision("(../findings/does-the-knob-turn.md)", "(../findings/does-it.md)"), /links to `notes\/findings\/does-it\.md`, which doesn't exist/))

test("a link to a heading that isn't there", () => {
  assert.match(decision("(../findings/does-the-knob-turn.md)", "(../findings/does-the-knob-turn.md#how-far)"), /links to `#how-far`, and notes\/findings\/does-the-knob-turn\.md has no such heading/)
})

test("a code path that isn't there, except in a change, which is never rewritten", () => {
  assert.match(decision("src/knob.rs", "src/knobs.rs"), /`src\/knobs\.rs` isn't in Dual Input's code/)
  assert.doesNotMatch(check(), /gone\.rs/)
})

test("an answer that changed with no word of the old one", () => {
  const moved = DECISION.replace("date: 2026-12-02", "date: 2026-12-03").replace("Since [it turns]", "To oil it, since [it turns]")
  assert.match(broken("notes/decisions/why-turn-the-knob.md", moved, DECISION), /its `date` moved from 2026-12-02/)
  const told = moved.replace("- 2026-12-02: We", "- 2026-12-03: It was only because it turns.\n- 2026-12-02: We")
  assert.match(broken("notes/decisions/why-turn-the-knob.md", told, DECISION), /nothing wrong/)
})

test("an answer in other words is asked about, and fails nothing", () => {
  const said = decision("Since [it turns](../findings/does-the-knob-turn.md).", "Because [it turns](../findings/does-the-knob-turn.md).")
  assert.match(said, /nothing wrong/)
  assert.match(said, /in other words.*\n.*why-turn-the-knob\.md, which began "Since it turns\."/)
  assert.doesNotMatch(decision("turns](../findings/does-the-knob-turn.md).", "turns](../findings/does-the-knob-turn.md). It needs oil."), /in other words/)
})

test("a part is told by its first sentence, and has no title of its own", () => {
  assert.equal(parse("parts/knobs.md", PART).title, "A knob is round.")
  assert.deepEqual(split("One.\nTwo.\n\nMore.\n\nEnd."), ["One.\nTwo.", "More.\n\nEnd."])
  assert.match(broken("parts/knobs.md", PART.replace("name: Knobs", "title: Knobs\nname: Knobs"), PART), /`title` is no field of an overview/)
  assert.match(broken("parts/knobs.md", PART.slice(0, PART.indexOf("\n\nA [knob]")) + "\n", PART), /doesn't start with what the part is/)
})

test("the answer is the first sentence of the text, as a list can show it", () => {
  const reads = (body: string) => answer(parse("notes/findings/a.md", FINDING.replace("It does.", body)))
  assert.equal(reads("It **turns** by [a step](b.md) of 1.5°. Then it stops."), "It turns by a step of 1.5°.")
  assert.equal(reads("No. It only clicks. Nothing turns."), "No. It only clicks.")
  assert.equal(reads("In two ways: by hand, and by\nan event.\n\nMore."), "In two ways: by hand, and by an event.")
  assert.equal(answer(parse("notes/changes/2026-12-01-the-knob.md", CHANGE)), "")
})

test("a new answer lists the notes that link to it, and fails nothing", () => {
  const turned = `${FINDING.replace("It does.", "It sticks.")}\n## History\n\n- 2026-12-01: It turned, until it was oiled.\n`
  const said = broken("notes/findings/does-the-knob-turn.md", turned, FINDING)
  assert.match(said, /nothing wrong/)
  assert.match(said, /why-turn-the-knob\.md, for notes\/findings\/does-the-knob-turn\.md/)
  assert.doesNotMatch(check(), /Read these again/)
})

test("a change that was rewritten", () => assert.match(broken("notes/changes/2026-12-01-the-knob.md", CHANGE.replace("It was.", "It wasn't."), CHANGE), /never rewritten/))

test("a change can get a shorter name if its text keeps the old one", () => {
  const named = (first: string) => CHANGE.replace("The knob was built", "A knob").replace("It was.", `${first}It was.`)
  assert.match(broken("notes/changes/2026-12-01-the-knob.md", named("The knob was built.\n\n"), CHANGE), /nothing wrong/)
  assert.match(broken("notes/changes/2026-12-01-the-knob.md", named(""), CHANGE), /leaves its old one in the text/)
})

test("a note outside its kind's folder, and two with one name", () => {
  assert.match(broken("notes/a-knob.md", FINDING, FINDING), /it isn't in its kind's folder: notes\/how-it-works\//)
  rmSync(path.join(dir, "memory/notes/a-knob.md"))
  put("notes/items/does-the-knob-turn.md", "---\ntitle: Turn it\nabout: [knobs]\ndate: 2026-12-01\ntype: bug\nstatus: new\n---\n")
  const said = check()
  rmSync(path.join(dir, "memory/notes/items/does-the-knob-turn.md"))
  assert.match(said, /its file is named as notes\/(findings|items)\/does-the-knob-turn\.md is/)
})

test("a note that was deleted", () => {
  rmSync(path.join(dir, "memory/notes/changes/2026-12-01-the-knob.md"))
  const said = check()
  put("notes/changes/2026-12-01-the-knob.md", CHANGE)
  assert.match(said, /it's gone, and no note is deleted/)
})

test("a header YAML would read another way", () => {
  assert.match(decision("title: Why turn the knob?", "title: The knob: why turn it?"), /needs double quotes/)
  assert.match(decision("rests_on", "rest_on"), /`rest_on` is no field of a decision/)
})

test("an item that's done with nothing to show for it", () => {
  const item = "---\ntitle: Turn it\nabout: [knobs]\ndate: 2026-12-01\ntype: feature\nstatus: done\n---\n"
  put("notes/items/turn-it.md", item)
  const said = check()
  rmSync(path.join(dir, "memory/notes/items/turn-it.md"))
  assert.match(said, /`led_to` names nothing/)
})

test("an item is minor or goes without the mark", () => {
  const item = (mark: string) => parse("notes/items/a.md", `---\ntitle: Turn it\nabout: [knobs]\ndate: 2026-12-01\ntype: bug\nstatus: new\n${mark}---\n`)
  assert.equal(marked(item("minor: true\n")), "Turn it [new, minor]")
  assert.equal(marked(item("")), "Turn it [new]")
  put("notes/items/a-no.md", "---\ntitle: Turn it\nabout: [knobs]\ndate: 2026-12-01\ntype: bug\nstatus: new\nminor: false\n---\n")
  const said = check()
  rmSync(path.join(dir, "memory/notes/items/a-no.md"))
  assert.match(said, /`minor` is `true`/)
})

test("an item can be renamed with no word of its old name", () => {
  const item = "---\ntitle: The knob was turned by hand\nabout: [knobs]\ndate: 2026-12-01\ntype: bug\nstatus: new\n---\n"
  put("notes/items/a-turned-knob.md", item)
  execFileSync("git", ["add", "-A"], { cwd: path.join(dir, "memory"), stdio: "ignore" })
  execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-m", "item", "--no-verify"], { cwd: path.join(dir, "memory"), stdio: "ignore" })
  assert.match(broken("notes/items/a-turned-knob.md", item.replace("The knob was turned by hand", "Knob turned by hand"), item), /nothing wrong/)
})

test("a note taken back the day it was written may be deleted", () => {
  // The item the test before this one committed was written today.
  rmSync(path.join(dir, "memory/notes/items/a-turned-knob.md"))
  const said = check()
  put("notes/items/a-turned-knob.md", "---\ntitle: The knob was turned by hand\nabout: [knobs]\ndate: 2026-12-01\ntype: bug\nstatus: new\n---\n")
  assert.doesNotMatch(said, /a-turned-knob\.md: it's gone/)
  // One dropped the day it was written may be deleted any day after, and one dropped later may not.
  const dropped = (on: string) => parse("notes/decisions/d.md", DECISION.replace("date: 2026-12-02", `date: 2026-12-02\ndropped: ${on}`))
  assert.ok(takenBack(dropped("2026-12-02"), "2026-12-02", "2026-12-20"))
  assert.ok(!takenBack(dropped("2026-12-05"), "2026-12-02", "2026-12-20"))
  assert.ok(!takenBack(parse("notes/decisions/d.md", DECISION), "2026-12-02", "2026-12-20"))
  assert.ok(!takenBack(parse("notes/decisions/d.md", DECISION), "", ""))
})

test("a project that's finished with an item still open", () => {
  const project = (status: string) => `---\ntitle: Better knobs\nabout: [knobs]\ndate: 2026-12-01\nstatus: ${status}\n---\n`
  put("notes/projects/better-knobs.md", project("now"))
  put("notes/items/a-loose-knob.md", "---\ntitle: A knob is loose\nabout: [knobs]\ndate: 2026-12-01\ntype: bug\nstatus: new\nproject: better-knobs\n---\n")
  const going = check()
  put("notes/projects/better-knobs.md", project("done"))
  const done = check()
  for (const file of ["projects/better-knobs", "items/a-loose-knob"]) rmSync(path.join(dir, `memory/notes/${file}.md`))
  assert.match(going, /nothing wrong/)
  assert.match(done, /it's done, and notes\/items\/a-loose-knob\.md is still open in it/)
})

test("a `#` inside a code block is no heading", () => {
  const note = parse("notes/findings/a.md", `${FINDING}\n\`\`\`sh\n## History\n# a comment\n\`\`\`\n`)
  assert.equal(note.history.length, 0)
  assert.deepEqual(note.problems, [])
})

test("search finds a note by another form of its words", () => {
  const memory = new Memory([parse("parts/knobs.md", PART), parse("notes/findings/does-the-knob-turn.md", FINDING), parse("notes/decisions/why-turn-the-knob.md", DECISION)])
  assert.deepEqual(words("writes writing write"), ["writ", "writ", "writ"])
  assert.deepEqual(search(memory, "did anything turning break").map((note) => note.name).sort(), ["does-the-knob-turn", "why-turn-the-knob"])
})

test("a search box finds a title by its small words, and by a half-typed one", () => {
  const memory = new Memory([parse("parts/knobs.md", PART), parse("notes/findings/does-the-knob-turn.md", FINDING), parse("notes/decisions/why-turn-the-knob.md", DECISION)])
  const found = (query: string) => asTyped(memory, query).map((note) => note.name)
  assert.deepEqual(found("wh"), ["why-turn-the-knob"])
  assert.deepEqual(found("does the"), ["does-the-knob-turn"])
  assert.equal(found("kno").length, 3)
  assert.deepEqual(found("zebra"), [])
})

test("the hook sends an agent from an old file to the part that replaced it, once", async () => {
  const { onFile } = await import(pathToFileURL(path.join(dir, "memory/src/hook.ts")).href)
  mkdirSync(path.join(code, "record"), { recursive: true })
  writeFileSync(path.join(code, "record/knobs.md"), "")
  put("parts/knobs.md", PART.replace("name: Knobs", "name: Knobs\nreplaces: [record/knobs.md]"))
  const open = (file: string) => onFile({ session_id: path.basename(dir), tool_input: { file_path: path.join(code, file) } }, code)
  assert.match(open("record/knobs.md"), /under Knobs: start at .*knobs\.md/)
  assert.equal(open("record/knobs.md"), undefined)
  assert.match(open("src/knob.rs"), /- decision: Why turn the knob\? Since it turns\. \(notes\//)
  put("parts/knobs.md", PART)
  rmSync(path.join(os.tmpdir(), "dualinput-memory", `${path.basename(dir)}.json`), { force: true })
})

test("a folder in `code` names the files in it", () => {
  assert.ok(names("src/engine/", "src/engine/lib.rs"))
  assert.ok(!names("src/engine/", "src/engines/lib.rs"))
})

test("an AI tool finds every part from the index, and every note from its part's page", () => {
  const item = (status: string) => `---\ntitle: The knob ${status}\nabout: [knobs]\ndate: 2026-12-01\ntype: bug\nstatus: ${status}\n---\n\nIt sticks.\n`
  const served = new Map(
    plainText([
      { file: "parts/knobs.md", source: PART },
      { file: "parts/knobs/steps.md", source: PART.replace("Knobs", "Steps") },
      { file: "notes/findings/does-the-knob-turn.md", source: FINDING },
      { file: "notes/decisions/why-turn-the-knob.md", source: DECISION },
      { file: "notes/items/open.md", source: item("new") },
      { file: "notes/items/done.md", source: item("done") },
    ]).map(({ file, source }) => [file, source]),
  )
  assert.match(served.get("llms.txt") ?? "", /^- \[Knobs\]\(\/parts\/knobs\.md\): A knob is round\.\n {2}- \[Steps\]\(\/parts\/knobs\/steps\.md\): A knob is round\.$/m)
  const page = served.get("parts/knobs.md") ?? ""
  for (const file of ["parts/knobs/steps.md", "notes/findings/does-the-knob-turn.md", "notes/decisions/why-turn-the-knob.md", "notes/items/open.md"]) assert.ok(page.includes(`](/${file})`), file)
  assert.ok(!page.includes("notes/items/done.md"))
  assert.equal(served.get("notes/findings/does-the-knob-turn.md"), FINDING)
})

test("a quoted item after a comma keeps its comma", () => {
  const note = parse("notes/findings/f.md", '---\ntitle: F?\nabout: [knobs]\ndate: 2026-12-01\nevidence: measured\nseen_on: [MSFS 2024, "baron, version not recorded"]\n---\n\nYes.\n')
  assert.deepEqual(note.header["seen_on"], ["MSFS 2024", "baron, version not recorded"])
  assert.deepEqual(note.problems, [])
})

test("a list of notes to write, in batches", () => {
  const batches = batchesIn("- notes/findings/one.md: a finding\n\n## Doors\n\nAll from the log.\n\n- notes/findings/two.md: a finding\n- parts/sim/doors.md: the part\n\n## Empty\n\nNothing here.\n")
  assert.deepEqual(batches.map(({ name, files }) => [name, files]), [["notes", ["notes/findings/one.md"]], ["Doors", ["notes/findings/two.md", "parts/sim/doors.md"]]])
  assert.match(batches[1]?.list ?? "", /^All from the log\./)
  assert.deepEqual(otherNotes(batches, batches[0]!), ["- notes/findings/two.md: a finding", "- parts/sim/doors.md: the part"])
  assert.deepEqual(otherNotes(batches, batches[1]!), ["- notes/findings/one.md: a finding"])
  assert.match(writing(batches[0]!, otherNotes(batches, batches[0]!)), /Other agents are writing these in the same move[\s\S]*notes\/findings\/two\.md/)
  assert.doesNotMatch(writing(batches[0]!, []), /Other agents are writing/)
  // A check looks both ways: whether the notes are true, and what the old pages have that they don't.
  assert.match(checking(batches[1]!, 2), /notes\/findings\/two\.md[\s\S]*Find out whether what they say is true[\s\S]*Find what would be lost[\s\S]*reports\/2\.md[\s\S]*"Missing"/)
  assert.equal(isClaude("claude-opus-5-6"), true)
  assert.equal(isClaude("gemini-4-neon-xhigh"), false)
})

test("what a commit did to a note, for the Activity page", () => {
  const file = "notes/decisions/why-turn-the-knob.md"
  assert.deepEqual(whatChanged(file, undefined, DECISION), [{ type: "new" }])
  assert.deepEqual(whatChanged(file, DECISION, undefined), [{ type: "gone" }])
  assert.deepEqual(whatChanged(file, DECISION, DECISION.replace("Since", "Only since")), [{ type: "edited", grew: 5 }])
  // A new line in History is what it said before, and dropping it takes one that says why.
  const rewritten = DECISION.replace("date: 2026-12-02", "date: 2026-12-03").replace("## History\n", "## History\n\n- 2026-12-03: It turned the other way.")
  assert.deepEqual(whatChanged(file, DECISION, rewritten), [{ type: "rewritten", was: "It turned the other way.", now: [] }])
  // What it says now is the first passage the commit changed, with each sentence it wrote marked.
  assert.deepEqual(whatChanged(file, DECISION, rewritten.replace("turn.md).", "turn.md). It turns both ways.")), [
    { type: "rewritten", was: "It turned the other way.", now: [["Since [it turns](../findings/does-the-knob-turn.md).", false], ["It turns both ways.", true]] },
  ])
  const dropped = DECISION.replace("date: 2026-12-02", "date: 2026-12-02\ndropped: 2026-12-03").replace("## History\n", "## History\n\n- 2026-12-03: Nothing turns it now.")
  assert.deepEqual(whatChanged(file, DECISION, dropped), [{ type: "dropped", why: "Nothing turns it now." }])
  const item = (status: string, title = "The knob sticks") => `---\ntitle: ${title}\nabout: [knobs]\ndate: 2026-12-01\ntype: bug\nstatus: ${status}\n---\n\nIt does.\n`
  assert.deepEqual(whatChanged("notes/items/sticks.md", item("later"), item("now", "The knob sticks when cold")), [
    { type: "renamed", from: "The knob sticks" },
    { type: "status", from: "later", to: "now" },
  ])
  // The test's own repository started with every note, and a test before this one committed an item. The newest comes first.
  const commits = activity(path.join(dir, "memory"))
  assert.equal(commits.length, 2)
  assert.deepEqual(commits[0]?.notes, [{ file: "notes/items/a-turned-knob.md", title: "The knob was turned by hand", kind: "item", day: "2026-12-01", what: [{ type: "new" }] }])
  assert.deepEqual(commits[1]?.notes.map(({ file, kind, what }) => [file, kind, what[0]?.type]).sort(), [
    ["notes/changes/2026-12-01-the-knob.md", "change", "new"],
    ["notes/decisions/why-turn-the-knob.md", "decision", "new"],
    ["notes/findings/does-the-knob-turn.md", "finding", "new"],
    ["parts/knobs.md", "overview", "new"],
  ])
  // A note goes under its own day with the edits that finish writing it, and what happens to it after goes under the day it happens.
  const now = commits[0]?.at.slice(0, 10)
  const save = (text: string) => {
    put("notes/items/a-turned-knob.md", text)
    execFileSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.com", "commit", "-am", "edit", "--no-verify"], { cwd: path.join(dir, "memory"), stdio: "ignore" })
  }
  save(`${item("new", "The knob was turned by hand")}\nBy hand.\n`)
  save(`${item("done", "The knob was turned by hand")}\nBy hand.\n`)
  const later = activity(path.join(dir, "memory")).slice(0, 3).map(({ notes }) => [notes[0]?.what[0]?.type, notes[0]?.day])
  assert.deepEqual(later, [["status", now], ["edited", "2026-12-01"], ["new", "2026-12-01"]])
})

test("the release a change went out in", () => {
  const log = "dddd 2026-12-04 \ncccc 2026-12-03 tag: 0.2.0\nbbbb 2026-12-02 \naaaa 2026-12-01 tag: 0.1.0\n"
  const change = (name: string, date: string, commits: string) => parse(`notes/changes/${name}.md`, `---\ntitle: T\nabout: [knobs]\ndate: ${date}\n${commits}---\n\nIt was.\n`)
  const { all, of, since } = releasesIn(log, [change("one", "2026-12-01", "commits: [aaa]\n"), change("both", "2026-12-02", "commits: [aaa, bbb]\n"), change("new", "2026-12-04", "commits: [ccc, ddd]\n"), change("unnamed", "2026-12-02", "")])
  assert.deepEqual(all.map(({ version }) => version), ["0.2.0", "0.1.0"])
  assert.deepEqual(since, { "notes/changes/one.md": 3, "notes/changes/both.md": 2, "notes/changes/new.md": 0 })
  // One with a commit that isn't out yet isn't out, and one that names no commit goes by its date.
  assert.deepEqual(of, { "notes/changes/one.md": "0.1.0", "notes/changes/both.md": "0.2.0", "notes/changes/unnamed.md": "0.2.0" })
})
