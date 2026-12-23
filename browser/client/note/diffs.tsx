// What a change did to Dual Input's code, beside what it says: each file its commits touched, with its
// lines as git shows them. A file opens on a click, and short ones are open from the start, so a small
// change reads at a glance and a big one starts as a list of its files. Where it has a pane of its own,
// it's one card that stays where it is, and its files scroll inside it under the commit.

import { ChevronRight, GitCommitHorizontal } from "lucide-react"
import { useEffect, useState } from "react"

import { list, type Note } from "../../../src/notes.ts"
import type { Commit, FileChange, Shown } from "../../commits.ts"
import { CARD, Room } from "../kit/kit.tsx"
import { Away, AWAY, CODE } from "./note.tsx"

/** How many lines of diff show open at first, over all of a change's files. */
const OPEN = 400

/** The code first, then what's written about it, then what tools write, which nobody reads in a diff. */
const order = (file: FileChange) => (/(^|\/)(Cargo\.lock|package-lock\.json)$/.test(file.path) ? 3 : /^(record|experiments)\//.test(file.path) ? 2 : /^(src|tools)\//.test(file.path) ? 0 : 1)
const sorted = (files: FileChange[]) => files.toSorted((a, b) => order(a) - order(b))

export function Diffs({ note, className = "" }: { note: Note; className?: string }) {
  const hashes = list(note.header["commits"])
  const [commits, setCommits] = useState<(Commit | null)[]>()
  useEffect(() => {
    let live = true
    setCommits(undefined)
    // The site answers with the page itself for a commit it wasn't built with, which isn't JSON, and the others still show.
    void Promise.all(hashes.map((hash) => fetch(`/api/commits/${hash}.json`).then((response) => (response.ok ? (response.json() as Promise<Commit>) : null)).catch(() => null))).then((found) => {
      if (live) setCommits(found)
    })
    return () => {
      live = false
    }
  }, [note.file])
  if (hashes.length === 0 || !commits) return null
  // The short files are open, first come first, until the change has shown enough.
  let budget = OPEN
  const opened = new Set<FileChange>()
  for (const file of commits.flatMap((found) => sorted(found?.files ?? []))) {
    const size = file.patch?.split("\n").length ?? 0
    if (size > 0 && size <= Math.min(budget, 80) && order(file) < 3) {
      opened.add(file)
      budget -= size
    }
  }
  // One commit is the card's own name. Several each name their files inside it, and stay above them as they scroll.
  const one = hashes.length === 1
  const files = commits.flatMap((found) => found?.files ?? [])
  const [added, removed] = [files.reduce((sum, file) => sum + file.added, 0), files.reduce((sum, file) => sum + file.removed, 0)]
  return (
    <>
      {/* In a pane of its own, it has a header as tall as its neighbors', so all three start on one line. */}
      <p className="hidden h-14 shrink-0 items-center gap-2.5 px-1 text-[13px] text-muted @[88rem]:flex">
        {files.length === 1 ? "1 file changed" : `${files.length} files changed`}
        <span className="font-mono text-xs tabular-nums">
          {added > 0 && <span className="text-success">+{added}</span>}
          {added > 0 && removed > 0 && " "}
          {removed > 0 && <span className="text-trouble">−{removed}</span>}
        </span>
      </p>
      <section className={`flex min-h-0 flex-col overflow-hidden ${CARD} ${className}`}>
        <h2 className="flex h-11 shrink-0 items-center gap-2.5 border-b border-hairline px-4 text-[13px] font-medium">
          <GitCommitHorizontal className="size-4 shrink-0 text-faint" strokeWidth={1.75} />
          {one && hashes[0] ? <Named hash={hashes[0]} found={commits[0]} /> : `${hashes.length} commits`}
        </h2>
        <div className="min-h-0 @[88rem]:overflow-y-auto">
          {hashes.map((hash, i) => {
            const found = commits[i]
            return (
              <div key={hash} className="[&+&]:border-t [&+&]:border-hairline">
                {!one && (
                  <h3 className="z-20 flex h-10 items-center gap-2.5 bg-surface px-4 text-[13px] font-medium @[88rem]:sticky @[88rem]:top-0">
                    <Named hash={hash} found={found} />
                  </h3>
                )}
                {found && (
                  <ul className={one ? "py-1.5" : "pb-1.5"}>
                    {sorted(found.files).map((file) => (
                      <File key={file.path} file={file} colors={found.colors} open={opened.has(file)} under={!one} />
                    ))}
                  </ul>
                )}
              </div>
            )
          })}
        </div>
      </section>
    </>
  )
}

/** A commit by its hash and its subject, with a link to it on GitHub. */
function Named({ hash, found }: { hash: string; found: Commit | null | undefined }) {
  return (
    <>
      <span className="flex min-w-0 items-baseline gap-2.5">
        <span className="shrink-0 font-mono text-[12.5px] font-normal text-faint">{hash}</span>
        <span className="truncate">{found?.subject ?? "Not in this copy of Dual Input yet"}</span>
      </span>
      <a {...AWAY} href={`${CODE}/commit/${hash}`} className="ml-auto flex shrink-0 items-center gap-1.5 font-normal text-muted hover:text-foreground">
        GitHub <Away />
      </a>
    </>
  )
}

function File({ file, colors, open: first, under }: { file: FileChange; colors: string[]; open: boolean; under: boolean }) {
  const [open, setOpen] = useState(first)
  const cut = file.path.lastIndexOf("/") + 1
  const why = { deleted: `Deleted, ${file.removed} lines`, binary: "Not text", long: "Too long to show here" }[file.left ?? "deleted"]
  return (
    <li>
      {/* An open file's name stays at the top while its lines scroll under it, below its commit's where there are several. */}
      <div className={`z-10 bg-surface @[88rem]:sticky ${under ? "@[88rem]:top-10" : "@[88rem]:top-0"}`}>
        <button type="button" disabled={!file.patch} aria-expanded={file.patch ? open : undefined} onClick={() => setOpen(!open)} className="flex w-full items-center gap-2 px-3 py-1.5 text-left enabled:hover:bg-hover">
          <ChevronRight className={`size-3.5 shrink-0 text-faint transition-transform duration-150 ${open ? "rotate-90" : ""} ${file.patch ? "" : "invisible"}`} strokeWidth={2} />
          <span className={`min-w-0 flex-1 truncate font-mono text-[12.5px] ${file.status === "deleted" ? "text-faint line-through decoration-faint/60" : "text-faint"}`}>
            {file.path.slice(0, cut)}
            <span className={file.status === "deleted" ? "" : "text-foreground"}>{file.path.slice(cut)}</span>
            {file.from && <span> from {file.from}</span>}
          </span>
          {file.status === "added" && <span className="text-xs text-success">New</span>}
          {file.left ? (
            <span className="shrink-0 text-xs text-faint">{why}</span>
          ) : (
            <span className="shrink-0 font-mono text-xs tabular-nums">
              {file.added > 0 && <span className="text-success">+{file.added}</span>}
              {file.added > 0 && file.removed > 0 && " "}
              {file.removed > 0 && <span className="text-trouble">−{file.removed}</span>}
            </span>
          )}
        </button>
      </div>
      {file.patch && (
        <Room open={open}>
          <Lines patch={file.patch} colored={file.colored} colors={colors} />
        </Room>
      )}
    </li>
  )
}

/** A line in its colors: a piece alone has the text's own, and one with a number the commit's color of that number. */
function Colored({ pieces, colors }: { pieces: Shown[]; colors: string[] }) {
  return pieces.map((piece, i) => (typeof piece === "string" ? piece : <span key={i} style={styled(colors[piece[1]] ?? "")}>{piece[0]}</span>))
}

/** CSS as React takes it, from `color:…;font-weight:600`. */
const styled = (css: string) => Object.fromEntries(css.split(";").flatMap((rule) => {
  const [name = "", value = ""] = rule.split(/:(.*)/)
  return name ? [[name.replace(/-(\w)/g, (_, letter: string) => letter.toUpperCase()), value]] : []
}))

/** A file's hunks, each line with its number before and after, and its color for what happened to it. */
function Lines({ patch, colored, colors }: { patch: string; colored?: (Shown[] | null)[]; colors: string[] }) {
  let before = 0
  let after = 0
  const rows = patch.split("\n").flatMap((line, i) => {
    const hunk = /^@@ -(\d+)(?:,\d+)? \+(\d+)/.exec(line)
    if (hunk) {
      before = Number(hunk[1])
      after = Number(hunk[2])
      return [{ key: i, kind: "hunk", text: line.replace(/^@@.*?@@ ?/, ""), old: "", now: "" }]
    }
    if (line.startsWith("\\")) return []
    const sign = line[0]
    const kind = sign === "+" ? "added" : sign === "-" ? "removed" : "same"
    const row = { key: i, kind, text: line.slice(1), old: kind === "added" ? "" : String(before), now: kind === "removed" ? "" : String(after) }
    if (kind !== "added") before++
    if (kind !== "removed") after++
    return [row]
  })
  const tint = (kind: string) => (kind === "added" ? "bg-success/10" : kind === "removed" ? "bg-trouble/10" : kind === "hunk" ? "bg-hover text-faint" : "")
  // Wide enough for the longest line number, so every row's numbers line up.
  const number = { width: `calc(${Math.max(...rows.map(({ old, now }) => Math.max(old.length, now.length)), 1)}ch + 1rem)` }
  return (
    // A line stays whole, as in an editor, since wrapped code is hard to read. Only the code scrolls sideways: its line
    // numbers stay, in a column of their own, which lines up with the code's since every line is one row high.
    <div className="mx-3 mb-2 mt-0.5 flex overflow-hidden rounded-xl border border-hairline font-mono text-[12px] leading-[1.6]">
      <div className="shrink-0 select-none">
        {rows.map(({ key, kind, old, now }) => (
          <div key={key} className={`flex h-[1.6em] ${tint(kind)}`}>
            <span style={number} className="px-2 text-right text-faint/70">{old}</span>
            <span style={number} className="px-2 text-right text-faint/70">{now}</span>
            <span className={`w-[calc(1ch+0.25rem)] pr-1 ${kind === "added" ? "text-success" : kind === "removed" ? "text-trouble" : ""}`}>{kind === "added" ? "+" : kind === "removed" ? "−" : ""}</span>
          </div>
        ))}
      </div>
      {/* No width of its own, so its longest line never widens the file, the card, or the page: it scrolls instead. */}
      <div className="w-0 min-w-0 flex-1 overflow-x-auto">
        <div className="w-max min-w-full">
          {rows.map(({ key, kind, text }) => (
            <div key={key} className={`h-[1.6em] whitespace-pre pr-4 ${tint(kind)}`}>
              {kind === "hunk" ? text || " " : colored?.[key] ? <Colored pieces={colored[key]} colors={colors} /> : text}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
